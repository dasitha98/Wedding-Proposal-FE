import type { MyProfileUpdateInput, ProfileRepository } from '../repositories/ProfileRepository';

export function createUpdateMyProfile(repository: ProfileRepository) {
  return function updateMyProfile(userId: string, input: MyProfileUpdateInput) {
    return repository.updateMyProfile(userId, input);
  };
}
