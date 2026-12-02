import { useGetFavouritesQuery } from '../../data/api/savedApi';

export function useFavourites() {
  const query = useGetFavouritesQuery();

  return {
    profiles: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}
