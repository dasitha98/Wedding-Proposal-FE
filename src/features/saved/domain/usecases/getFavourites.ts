import type { SavedRepository } from '../repositories/SavedRepository';

export function createGetFavourites(repository: SavedRepository) {
  return function getFavourites() {
    return repository.getFavourites();
  };
}
