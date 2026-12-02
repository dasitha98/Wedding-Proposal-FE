import type { ProfileRepository } from '../repositories/ProfileRepository';

export function createToggleFavourite(repository: ProfileRepository) {
  return function toggleFavourite(profileId: string) {
    return repository.toggleFavourite(profileId);
  };
}
