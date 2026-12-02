import { useToggleFavouriteMutation } from '../../data/api/profileApi';

export function useFavourite(profileId: string) {
  const [toggleFavourite, { isLoading }] = useToggleFavouriteMutation();

  return {
    mutate: () => void toggleFavourite(profileId),
    mutateAsync: () => toggleFavourite(profileId).unwrap(),
    isPending: isLoading,
  };
}
