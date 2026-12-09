import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, unwrapApiResponse } from '../../../../core/api/apiClient';
import type { BackendProfileSummary } from '../../../../shared/types/BackendProfileSummary';

export interface BackendConnectionRequest {
  requestId: string;
  otherParty: BackendProfileSummary;
  status: string;
  createdAt: string;
  message: string;
}

export const requestsHttpApi = createApi({
  reducerPath: 'requestsHttpApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Requests'],
  endpoints: (builder) => ({
    getSentRequests: builder.query<BackendConnectionRequest[], void>({
      query: () => '/profiles/requests/sent',
      transformResponse: unwrapApiResponse<BackendConnectionRequest[]>,
      providesTags: ['Requests'],
    }),

    getReceivedRequests: builder.query<BackendConnectionRequest[], void>({
      query: () => '/profiles/requests/received',
      transformResponse: unwrapApiResponse<BackendConnectionRequest[]>,
      providesTags: ['Requests'],
    }),

    acceptRequest: builder.mutation<BackendConnectionRequest, string>({
      query: (requestId) => ({ url: `/profiles/requests/${requestId}/accept`, method: 'POST' }),
      transformResponse: unwrapApiResponse<BackendConnectionRequest>,
      invalidatesTags: ['Requests'],
    }),

    declineRequest: builder.mutation<BackendConnectionRequest, string>({
      query: (requestId) => ({ url: `/profiles/requests/${requestId}/decline`, method: 'POST' }),
      transformResponse: unwrapApiResponse<BackendConnectionRequest>,
      invalidatesTags: ['Requests'],
    }),

    // Cancelling a sent request reuses the existing profiles/{id}/requests DELETE endpoint,
    // keyed by the other party's profile id (not the request id) — see ProfilesController.
    cancelSentRequest: builder.mutation<void, string>({
      query: (profileId) => ({ url: `/profiles/${profileId}/requests`, method: 'DELETE' }),
      invalidatesTags: ['Requests'],
    }),
  }),
});

export const {
  useGetSentRequestsQuery: useGetSentRequestsHttpQuery,
  useGetReceivedRequestsQuery: useGetReceivedRequestsHttpQuery,
  useAcceptRequestMutation: useAcceptRequestHttpMutation,
  useDeclineRequestMutation: useDeclineRequestHttpMutation,
  useCancelSentRequestMutation: useCancelSentRequestHttpMutation,
} = requestsHttpApi;
