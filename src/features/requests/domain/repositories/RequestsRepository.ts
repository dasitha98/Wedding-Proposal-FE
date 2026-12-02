import type { ConnectionRequest } from '../entities/ConnectionRequest';

export interface RequestsRepository {
  getSent(): Promise<ConnectionRequest[]>;
  getReceived(): Promise<ConnectionRequest[]>;
  accept(requestId: string): Promise<ConnectionRequest>;
  decline(requestId: string): Promise<ConnectionRequest>;
  cancel(profileId: string): Promise<void>;
}
