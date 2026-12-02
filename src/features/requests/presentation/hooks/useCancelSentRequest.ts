import { useCancelSentRequestMutation } from '../../data/api/requestsApi';

export function useCancelSentRequest() {
  const [cancelRequest, { isLoading }] = useCancelSentRequestMutation();

  return {
    mutate: (profileId: string) => void cancelRequest(profileId),
    isPending: isLoading,
  };
}
