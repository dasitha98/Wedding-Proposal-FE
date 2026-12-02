import type { RequestsRepository } from '../repositories/RequestsRepository';

export function createAcceptRequest(repository: RequestsRepository) {
  return function acceptRequest(requestId: string) {
    return repository.accept(requestId);
  };
}
