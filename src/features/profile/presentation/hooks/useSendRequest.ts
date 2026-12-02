import { useSendRequestMutation } from '../../data/api/profileApi';

export function useSendRequest(profileId: string) {
  const [sendRequest, { isLoading }] = useSendRequestMutation();

  return {
    mutate: () => void sendRequest(profileId),
    mutateAsync: () => sendRequest(profileId).unwrap(),
    isPending: isLoading,
  };
}
