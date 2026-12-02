import { getDispatch, getRootState } from '../../../../app/store/storeRef';
import { toProfileSummary } from '../../../../shared/types/toProfileSummary';
import { messagesHttpApi, type BackendConversationSummary, type BackendMessage } from '../api/messagesHttpApi';
import type { ConversationSummary } from '../../domain/entities/ConversationSummary';
import type { Message } from '../../domain/entities/Message';
import type { MessageRepository } from '../../domain/repositories/MessageRepository';

function toMessage(backend: BackendMessage): Message {
  const currentUserId = getRootState().auth.user?.id;
  return {
    id: backend.id,
    text: backend.text,
    sender: backend.senderUserId === currentUserId ? 'me' : 'them',
    sentAt: backend.sentAt,
  };
}

function toConversationSummary(backend: BackendConversationSummary): ConversationSummary {
  return {
    profileId: backend.profileId,
    profile: toProfileSummary(backend.otherParty),
    lastMessageText: backend.lastMessageText,
    lastMessageAt: backend.lastMessageAt,
    isLastMessageMine: backend.isLastMessageMine,
    unreadCount: backend.unreadCount,
  };
}

export class HttpMessageRepository implements MessageRepository {
  async getConversation(profileId: string): Promise<Message[]> {
    const messages = await getDispatch()(messagesHttpApi.endpoints.getConversation.initiate(profileId)).unwrap();
    return messages.map(toMessage);
  }

  async sendMessage(profileId: string, text: string): Promise<Message> {
    const message = await getDispatch()(
      messagesHttpApi.endpoints.sendMessage.initiate({ profileId, text })
    ).unwrap();
    return toMessage(message);
  }

  async getConversations(): Promise<ConversationSummary[]> {
    const conversations = await getDispatch()(messagesHttpApi.endpoints.getConversations.initiate()).unwrap();
    return conversations.map(toConversationSummary);
  }
}
