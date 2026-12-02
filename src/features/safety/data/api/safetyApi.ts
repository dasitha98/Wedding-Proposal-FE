import { createApi } from '@reduxjs/toolkit/query/react';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';

import { baseQueryWithReauth, transformApiError, unwrapApiResponse, type ApiResponse } from '../../../../core/api/apiClient';
import type { BackendProfileSummary } from '../../../../shared/types/BackendProfileSummary';
import { toProfileSummary } from '../../../../shared/types/toProfileSummary';
import type { ProfileSummary } from '../../../../shared/types/ProfileSummary';
import { discoverApi } from '../../../discover/data/api/discoverApi';
import { discoverHttpApi } from '../../../discover/data/api/discoverHttpApi';
import { messagesApi } from '../../../messages/data/api/messagesApi';
import { messagesHttpApi } from '../../../messages/data/api/messagesHttpApi';
import { profileApi } from '../../../profile/data/api/profileApi';
import { profileHttpApi } from '../../../profile/data/api/profileHttpApi';
import { requestsApi } from '../../../requests/data/api/requestsApi';
import { requestsHttpApi } from '../../../requests/data/api/requestsHttpApi';
import { savedApi } from '../../../saved/data/api/savedApi';
import { savedHttpApi } from '../../../saved/data/api/savedHttpApi';
import type { ReportInput } from '../../domain/Report';

export interface BlockedProfile {
  profile: ProfileSummary;
  blockedAt: string;
}

interface BackendBlockedProfile {
  profile: BackendProfileSummary;
  blockedAt: string;
}

function okOrThrow(response: ApiResponse<undefined>) {
  if (!response.success) throw new Error(response.error ?? 'Request failed.');
}

/** A block (or unblock) changes what almost every screen shows — Discover, the profile itself,
 * requests, saved and conversations — so every cached list is refreshed. Both the domain and the
 * http layer are invalidated, since the domain layer reads through the http layer's cache. */
function refreshEverythingAfterSafetyChange(dispatch: ThunkDispatch<unknown, unknown, UnknownAction>) {
  dispatch(discoverApi.util.resetApiState());
  dispatch(discoverHttpApi.util.resetApiState());
  dispatch(profileHttpApi.util.invalidateTags(['Profile', 'MyProfile']));
  dispatch(profileApi.util.invalidateTags(['Profile', 'MyProfile']));
  dispatch(messagesHttpApi.util.invalidateTags(['Conversation', 'Conversations']));
  dispatch(messagesApi.util.invalidateTags(['Conversation', 'Conversations']));
  dispatch(requestsHttpApi.util.invalidateTags(['Requests']));
  dispatch(requestsApi.util.invalidateTags(['SentRequests', 'ReceivedRequests']));
  dispatch(savedHttpApi.util.invalidateTags(['Favourites']));
  dispatch(savedApi.util.invalidateTags(['Favourites']));
}

export const safetyApi = createApi({
  reducerPath: 'safetyApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Blocked'],
  endpoints: (builder) => ({
    getBlocked: builder.query<BlockedProfile[], void>({
      query: () => '/blocks',
      transformResponse: (response: ApiResponse<BackendBlockedProfile[]>) =>
        unwrapApiResponse(response).map((b) => ({ profile: toProfileSummary(b.profile), blockedAt: b.blockedAt })),
      transformErrorResponse: transformApiError,
      providesTags: ['Blocked'],
    }),

    block: builder.mutation<void, string>({
      query: (profileId) => ({ url: `/blocks/${profileId}`, method: 'POST' }),
      transformResponse: okOrThrow,
      transformErrorResponse: transformApiError,
      invalidatesTags: ['Blocked'],
      async onQueryStarted(_profileId, { dispatch, queryFulfilled }) {
        await queryFulfilled;
        refreshEverythingAfterSafetyChange(dispatch);
      },
    }),

    unblock: builder.mutation<void, string>({
      query: (profileId) => ({ url: `/blocks/${profileId}`, method: 'DELETE' }),
      transformResponse: okOrThrow,
      transformErrorResponse: transformApiError,
      invalidatesTags: ['Blocked'],
      async onQueryStarted(_profileId, { dispatch, queryFulfilled }) {
        await queryFulfilled;
        refreshEverythingAfterSafetyChange(dispatch);
      },
    }),

    report: builder.mutation<{ id: string; blocked: boolean }, ReportInput>({
      query: (body) => ({ url: '/reports', method: 'POST', body }),
      transformResponse: unwrapApiResponse<{ id: string; blocked: boolean }>,
      transformErrorResponse: transformApiError,
      invalidatesTags: (_result, _error, { block }) => (block ? ['Blocked'] : []),
      async onQueryStarted({ block }, { dispatch, queryFulfilled }) {
        await queryFulfilled;
        if (block) refreshEverythingAfterSafetyChange(dispatch);
      },
    }),
  }),
});

export const { useGetBlockedQuery, useBlockMutation, useUnblockMutation, useReportMutation } = safetyApi;
