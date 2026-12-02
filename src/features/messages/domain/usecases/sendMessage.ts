import type { MessageRepository } from '../repositories/MessageRepository';

export function createSendMessage(repository: MessageRepository) {
  return function sendMessage(profileId: string, text: string) {
    return repository.sendMessage(profileId, text);
  };
}
