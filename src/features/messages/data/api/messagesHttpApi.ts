import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, unwrapApiResponse } from '../../../../core/api/apiClient';
import type { BackendProfileSummary } from '../../../../shared/types/BackendProfileSummary';

export interface BackendMessage {
  id: string;
  text: string;
  senderUserId: string;
  sentAt: string;
}

export interface BackendConversationSummary {
  profileId: string;
  otherParty: BackendProfileSummary;
  lastMessageText: string | null;
  lastMessageAt: string | null;
  isLastMessageMine: boolean;
  unreadCount: number;
}

export const messagesHttpApi = createApi({
  reducerPath: 'messagesHttpApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Conversation', 'Conversations'],
  endpoints: (builder) => ({
    getConversation: builder.query<BackendMessage[], string>({
      query: (profileId) => `/messages/conversations/${profileId}`,
      transformResponse: unwrapApiResponse<BackendMessage[]>,
      providesTags: (_result, _error, profileId) => [{ type: 'Conversation', id: profileId }],
    }),

    sendMessage: builder.mutation<BackendMessage, { profileId: string; text: string }>({
      query: ({ profileId, text }) => ({ url: `/messages/conversations/${profileId}`, method: 'POST', body: { text } }),
      transformResponse: unwrapApiResponse<BackendMessage>,
      invalidatesTags: (_result, _error, { profileId }) => [{ type: 'Conversation', id: profileId }, 'Conversations'],
    }),

    getConversations: builder.query<BackendConversationSummary[], void>({
      query: () => '/messages/conversations',
      transformResponse: unwrapApiResponse<BackendConversationSummary[]>,
      providesTags: ['Conversations'],
    }),
  }),
});

export const {
  useGetConversationQuery: useGetConversationHttpQuery,
  useSendMessageMutation: useSendMessageHttpMutation,
  useGetConversationsQuery: useGetConversationsHttpQuery,
} = messagesHttpApi;
