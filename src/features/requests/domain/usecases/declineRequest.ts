import type { RequestsRepository } from '../repositories/RequestsRepository';

export function createDeclineRequest(repository: RequestsRepository) {
  return function declineRequest(requestId: string) {
    return repository.decline(requestId);
  };
}
