import { getDispatch } from '../../../../app/store/storeRef';
import { toProfileSummary } from '../../../../shared/types/toProfileSummary';
import type { ConnectionRequest, ConnectionRequestStatus } from '../../domain/entities/ConnectionRequest';
import type { RequestsRepository } from '../../domain/repositories/RequestsRepository';
import { requestsHttpApi, type BackendConnectionRequest } from '../api/requestsHttpApi';

function toConnectionRequest(backend: BackendConnectionRequest): ConnectionRequest {
  return {
    id: backend.requestId,
    profile: toProfileSummary(backend.otherParty),
    status: backend.status as ConnectionRequestStatus,
    createdAt: backend.createdAt,
    message: backend.message,
  };
}

export class HttpRequestsRepository implements RequestsRepository {
  async getSent(): Promise<ConnectionRequest[]> {
    const requests = await getDispatch()(requestsHttpApi.endpoints.getSentRequests.initiate()).unwrap();
    return requests.map(toConnectionRequest);
  }

  async getReceived(): Promise<ConnectionRequest[]> {
    const requests = await getDispatch()(requestsHttpApi.endpoints.getReceivedRequests.initiate()).unwrap();
    return requests.map(toConnectionRequest);
  }

  async accept(requestId: string): Promise<ConnectionRequest> {
    const request = await getDispatch()(requestsHttpApi.endpoints.acceptRequest.initiate(requestId)).unwrap();
    return toConnectionRequest(request);
  }

  async decline(requestId: string): Promise<ConnectionRequest> {
    const request = await getDispatch()(requestsHttpApi.endpoints.declineRequest.initiate(requestId)).unwrap();
    return toConnectionRequest(request);
  }

  async cancel(profileId: string): Promise<void> {
    await getDispatch()(requestsHttpApi.endpoints.cancelSentRequest.initiate(profileId)).unwrap();
  }
}
