import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';

import type { ConversationSummary } from '../../domain/entities/ConversationSummary';
import type { ConversationThread, Message } from '../../domain/entities/Message';
import { createGetConversation } from '../../domain/usecases/getConversation';
import { createGetConversations } from '../../domain/usecases/getConversations';
import { createSendMessage } from '../../domain/usecases/sendMessage';
import { HttpMessageRepository } from '../repositories/HttpMessageRepository';

export const messageRepository = new HttpMessageRepository();

const getConversation = createGetConversation(messageRepository);
const sendMessage = createSendMessage(messageRepository);
const getConversations = createGetConversations(messageRepository);

/** Loads the page of messages before `before` (a message id) — not cached; the hook keeps it. */
export const getOlderMessages = (profileId: string, before: string) => getConversation(profileId, before);

export const messagesApi = createApi({
  reducerPath: 'messagesApi',
  baseQuery: fakeBaseQuery<Error>(),
  tagTypes: ['Conversation', 'Conversations'],
  endpoints: (builder) => ({
    getConversations: builder.query<ConversationSummary[], void>({
      queryFn: async () => ({ data: await getConversations() }),
      providesTags: ['Conversations'],
    }),

    /** The newest page of a conversation (older pages are loaded on demand, see useConversation). */
    getConversation: builder.query<ConversationThread, string>({
      queryFn: async (profileId) => ({ data: await getConversation(profileId) }),
      providesTags: (_result, _error, profileId) => [{ type: 'Conversation', id: profileId }],
    }),

    sendMessage: builder.mutation<Message, { profileId: string; text: string }>({
      queryFn: async ({ profileId, text }) => ({ data: await sendMessage(profileId, text) }),
      async onQueryStarted({ profileId }, { dispatch, queryFulfilled }) {
        const { data: message } = await queryFulfilled;
        dispatch(
          messagesApi.util.updateQueryData('getConversation', profileId, (draft) => {
            draft.messages.push(message);
          })
        );
      },
      // Refetches the thread so any message the other party sent in the meantime shows up too,
      // and refreshes the conversation list's last-message preview.
      invalidatesTags: (_result, _error, { profileId }) => [{ type: 'Conversation', id: profileId }, 'Conversations'],
    }),
  }),
});

export const { useGetConversationQuery, useSendMessageMutation, useGetConversationsQuery } = messagesApi;
