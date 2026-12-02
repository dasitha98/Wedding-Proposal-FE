import type { ConversationSummary } from '../entities/ConversationSummary';
import type { Message } from '../entities/Message';

export interface MessageRepository {
  getConversation(profileId: string): Promise<Message[]>;
  sendMessage(profileId: string, text: string): Promise<Message>;
  getConversations(): Promise<ConversationSummary[]>;
}
