import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';

import type { ConnectionRequest } from '../../domain/entities/ConnectionRequest';
import { createAcceptRequest } from '../../domain/usecases/acceptRequest';
import { createCancelRequest } from '../../domain/usecases/cancelRequest';
import { createDeclineRequest } from '../../domain/usecases/declineRequest';
import { createGetReceivedRequests } from '../../domain/usecases/getReceivedRequests';
import { createGetSentRequests } from '../../domain/usecases/getSentRequests';
import { HttpRequestsRepository } from '../repositories/HttpRequestsRepository';

export const requestsRepository = new HttpRequestsRepository();

const getSentRequests = createGetSentRequests(requestsRepository);
const getReceivedRequests = createGetReceivedRequests(requestsRepository);
const acceptRequest = createAcceptRequest(requestsRepository);
const declineRequest = createDeclineRequest(requestsRepository);
const cancelRequest = createCancelRequest(requestsRepository);

export const requestsApi = createApi({
  reducerPath: 'requestsApi',
  baseQuery: fakeBaseQuery<Error>(),
  tagTypes: ['SentRequests', 'ReceivedRequests'],
  endpoints: (builder) => ({
    getSentRequests: builder.query<ConnectionRequest[], void>({
      queryFn: async () => ({ data: await getSentRequests() }),
      providesTags: ['SentRequests'],
    }),

    getReceivedRequests: builder.query<ConnectionRequest[], void>({
      queryFn: async () => ({ data: await getReceivedRequests() }),
      providesTags: ['ReceivedRequests'],
    }),

    acceptRequest: builder.mutation<ConnectionRequest, string>({
      queryFn: async (requestId) => ({ data: await acceptRequest(requestId) }),
      invalidatesTags: ['ReceivedRequests'],
    }),

    declineRequest: builder.mutation<ConnectionRequest, string>({
      queryFn: async (requestId) => ({ data: await declineRequest(requestId) }),
      invalidatesTags: ['ReceivedRequests'],
    }),

    cancelSentRequest: builder.mutation<null, string>({
      // RTK Query's queryFn rejects `{ data: undefined }` as an invalid result, so a void
      // usecase result is normalized to `null` here.
      queryFn: async (profileId) => {
        await cancelRequest(profileId);
        return { data: null };
      },
      invalidatesTags: ['SentRequests'],
    }),
  }),
});

export const {
  useGetSentRequestsQuery,
  useGetReceivedRequestsQuery,
  useAcceptRequestMutation,
  useDeclineRequestMutation,
  useCancelSentRequestMutation,
} = requestsApi;
