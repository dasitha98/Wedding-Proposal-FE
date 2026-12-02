import { useDeclineRequestMutation } from '../../data/api/requestsApi';

export function useDeclineRequest() {
  const [declineRequest, { isLoading }] = useDeclineRequestMutation();

  return {
    mutate: (requestId: string) => void declineRequest(requestId),
    isPending: isLoading,
  };
}
