import type { SavedRepository } from '../repositories/SavedRepository';

export function createRemoveFavourite(repository: SavedRepository) {
  return function removeFavourite(profileId: string) {
    return repository.removeFavourite(profileId);
  };
}
