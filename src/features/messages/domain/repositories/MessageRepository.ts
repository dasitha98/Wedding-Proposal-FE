import type { ConversationSummary } from '../entities/ConversationSummary';
import type { ConversationThread, Message } from '../entities/Message';

export interface MessageRepository {
  /** The newest page, or — with `before` (a message id) — the page of older messages before it. */
  getConversation(profileId: string, before?: string): Promise<ConversationThread>;
  sendMessage(profileId: string, text: string): Promise<Message>;
  getConversations(): Promise<ConversationSummary[]>;
}
