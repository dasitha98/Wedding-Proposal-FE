import type { ProfileRepository } from '../repositories/ProfileRepository';

export function createSendRequest(repository: ProfileRepository) {
  return function sendRequest(profileId: string) {
    return repository.sendRequest(profileId);
  };
}
