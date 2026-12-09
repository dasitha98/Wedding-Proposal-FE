import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, transformApiError, unwrapApiResponse } from '../../../../core/api/apiClient';
import type { BackendProfileSummary } from '../../../../shared/types/BackendProfileSummary';

export interface BackendMessage {
  id: string;
  text: string;
  senderUserId: string;
  sentAt: string;
  isRead: boolean;
}

export interface BackendConversationThread {
  messages: BackendMessage[];
  hasMore: boolean;
  isOtherPartyOnline: boolean;
  otherPartyLastActiveLabel: string;
  otherPartyLastReadAt: string | null;
}

export interface BackendConversationSummary {
  profileId: string;
  otherParty: BackendProfileSummary;
  lastMessageText: string | null;
  lastMessageAt: string | null;
  isLastMessageMine: boolean;
  isLastMessageRead: boolean;
  unreadCount: number;
  isLocked: boolean;
}

export const MESSAGE_PAGE_SIZE = 30;

export const messagesHttpApi = createApi({
  reducerPath: 'messagesHttpApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Conversation', 'Conversations'],
  endpoints: (builder) => ({
    getConversation: builder.query<BackendConversationThread, { profileId: string; before?: string }>({
      query: ({ profileId, before }) => ({
        url: `/messages/conversations/${profileId}`,
        params: before ? { before, limit: MESSAGE_PAGE_SIZE } : { limit: MESSAGE_PAGE_SIZE },
      }),
      transformResponse: unwrapApiResponse<BackendConversationThread>,
      transformErrorResponse: transformApiError,
      providesTags: (_result, _error, { profileId }) => [{ type: 'Conversation', id: profileId }],
    }),

    sendMessage: builder.mutation<BackendMessage, { profileId: string; text: string }>({
      query: ({ profileId, text }) => ({ url: `/messages/conversations/${profileId}`, method: 'POST', body: { text } }),
      transformResponse: unwrapApiResponse<BackendMessage>,
      transformErrorResponse: transformApiError,
      invalidatesTags: (_result, _error, { profileId }) => [{ type: 'Conversation', id: profileId }, 'Conversations'],
    }),

    getConversations: builder.query<BackendConversationSummary[], void>({
      query: () => '/messages/conversations',
      transformResponse: unwrapApiResponse<BackendConversationSummary[]>,
      transformErrorResponse: transformApiError,
      providesTags: ['Conversations'],
    }),
  }),
});

export const {
  useGetConversationQuery: useGetConversationHttpQuery,
  useSendMessageMutation: useSendMessageHttpMutation,
  useGetConversationsQuery: useGetConversationsHttpQuery,
} = messagesHttpApi;
