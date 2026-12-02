import type { RequestsRepository } from '../repositories/RequestsRepository';

export function createCancelRequest(repository: RequestsRepository) {
  return function cancelRequest(profileId: string) {
    return repository.cancel(profileId);
  };
}
