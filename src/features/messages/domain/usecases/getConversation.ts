import type { MessageRepository } from '../repositories/MessageRepository';

export function createGetConversation(repository: MessageRepository) {
  return function getConversation(profileId: string, before?: string) {
    return repository.getConversation(profileId, before);
  };
}
