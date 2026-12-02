import { useCancelRequestMutation } from '../../data/api/profileApi';

export function useCancelRequest(profileId: string) {
  const [cancelRequest, { isLoading }] = useCancelRequestMutation();

  return {
    mutate: () => void cancelRequest(profileId),
    mutateAsync: () => cancelRequest(profileId).unwrap(),
    isPending: isLoading,
  };
}
