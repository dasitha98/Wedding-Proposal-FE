import type { RequestsRepository } from '../repositories/RequestsRepository';

export function createGetReceivedRequests(repository: RequestsRepository) {
  return function getReceivedRequests() {
    return repository.getReceived();
  };
}
