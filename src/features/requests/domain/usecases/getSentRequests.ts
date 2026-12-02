import type { RequestsRepository } from '../repositories/RequestsRepository';

export function createGetSentRequests(repository: RequestsRepository) {
  return function getSentRequests() {
    return repository.getSent();
  };
}
