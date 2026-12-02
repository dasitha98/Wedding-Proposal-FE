import { useGetSentRequestsQuery } from '../../data/api/requestsApi';

export function useSentRequests() {
  const query = useGetSentRequestsQuery();

  return {
    requests: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}
