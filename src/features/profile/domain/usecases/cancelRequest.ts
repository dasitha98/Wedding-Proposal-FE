import type { ProfileRepository } from '../repositories/ProfileRepository';

export function createCancelRequest(repository: ProfileRepository) {
  return function cancelRequest(profileId: string) {
    return repository.cancelRequest(profileId);
  };
}
