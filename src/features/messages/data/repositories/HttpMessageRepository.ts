import { getDispatch, getRootState } from '../../../../app/store/storeRef';
import { toProfileSummary } from '../../../../shared/types/toProfileSummary';
import { messagesHttpApi, type BackendConversationSummary, type BackendMessage } from '../api/messagesHttpApi';
import type { ConversationSummary } from '../../domain/entities/ConversationSummary';
import type { ConversationThread, Message } from '../../domain/entities/Message';
import type { MessageRepository } from '../../domain/repositories/MessageRepository';

function toMessage(backend: BackendMessage): Message {
  const currentUserId = getRootState().auth.user?.id;
  return {
    id: backend.id,
    text: backend.text,
    sender: backend.senderUserId === currentUserId ? 'me' : 'them',
    sentAt: backend.sentAt,
    isRead: backend.isRead,
  };
}

function toConversationSummary(backend: BackendConversationSummary): ConversationSummary {
  return {
    profileId: backend.profileId,
    profile: toProfileSummary(backend.otherParty),
    lastMessageText: backend.lastMessageText,
    lastMessageAt: backend.lastMessageAt,
    isLastMessageMine: backend.isLastMessageMine,
    isLastMessageRead: backend.isLastMessageRead,
    unreadCount: backend.unreadCount,
    isLocked: backend.isLocked,
  };
}

export class HttpMessageRepository implements MessageRepository {
  async getConversation(profileId: string, before?: string): Promise<ConversationThread> {
    // forceRefetch: the domain-level query decides when to refetch (polling, invalidation);
    // the http-level cache must not answer that with a stale copy.
    const thread = await getDispatch()(
      messagesHttpApi.endpoints.getConversation.initiate({ profileId, before }, { forceRefetch: true, subscribe: false })
    ).unwrap();
    return {
      messages: thread.messages.map(toMessage),
      hasMore: thread.hasMore,
      isOtherPartyOnline: thread.isOtherPartyOnline,
      otherPartyLastActiveLabel: thread.otherPartyLastActiveLabel,
    };
  }

  async sendMessage(profileId: string, text: string): Promise<Message> {
    const message = await getDispatch()(
      messagesHttpApi.endpoints.sendMessage.initiate({ profileId, text })
    ).unwrap();
    return toMessage(message);
  }

  async getConversations(): Promise<ConversationSummary[]> {
    const conversations = await getDispatch()(
      messagesHttpApi.endpoints.getConversations.initiate(undefined, { forceRefetch: true, subscribe: false })
    ).unwrap();
    return conversations.map(toConversationSummary);
  }
}
