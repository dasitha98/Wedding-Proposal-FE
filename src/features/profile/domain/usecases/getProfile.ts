import type { ProfileRepository } from '../repositories/ProfileRepository';

export function createGetProfile(repository: ProfileRepository) {
  return function getProfile(profileId: string) {
    return repository.getProfile(profileId);
  };
}
