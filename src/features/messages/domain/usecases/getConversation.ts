import type { MessageRepository } from '../repositories/MessageRepository';

export function createGetConversation(repository: MessageRepository) {
  return function getConversation(profileId: string) {
    return repository.getConversation(profileId);
  };
}
