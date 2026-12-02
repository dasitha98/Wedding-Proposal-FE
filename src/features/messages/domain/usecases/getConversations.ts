import type { MessageRepository } from '../repositories/MessageRepository';

export function createGetConversations(repository: MessageRepository) {
  return function getConversations() {
    return repository.getConversations();
  };
}
