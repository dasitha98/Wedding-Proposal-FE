import type { ProfileRepository } from '../repositories/ProfileRepository';

export function createGetMyProfile(repository: ProfileRepository) {
  return function getMyProfile(userId: string, fallbackName: string) {
    return repository.getMyProfile(userId, fallbackName);
  };
}
