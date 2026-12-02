import { useRemoveFavouriteMutation } from '../../data/api/savedApi';

export function useRemoveFavourite() {
  const [removeFavourite, { isLoading }] = useRemoveFavouriteMutation();

  return {
    mutate: (profileId: string) => void removeFavourite(profileId),
    isPending: isLoading,
  };
}
