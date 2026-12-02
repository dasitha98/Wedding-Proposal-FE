import { useAcceptRequestMutation } from '../../data/api/requestsApi';

export function useAcceptRequest() {
  const [acceptRequest, { isLoading }] = useAcceptRequestMutation();

  return {
    mutate: (requestId: string) => void acceptRequest(requestId),
    isPending: isLoading,
  };
}
