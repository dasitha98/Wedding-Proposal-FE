import { useGetReceivedRequestsQuery } from '../../data/api/requestsApi';

// No push transport yet, so a light poll picks up requests the other party sends/accepts
// in the meantime — also what drives the Requests tab badge count.
const POLLING_INTERVAL_MS = 30000;

export function useReceivedRequests() {
  const query = useGetReceivedRequestsQuery(undefined, { pollingInterval: POLLING_INTERVAL_MS });

  return {
    requests: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}
