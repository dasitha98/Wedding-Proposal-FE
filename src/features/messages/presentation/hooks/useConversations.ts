import { useGetConversationsQuery } from '../../data/api/messagesApi';

// No push transport yet — a light poll keeps the list (and its unread badges) reasonably
// fresh, matching the approach used elsewhere (useConversation, useReceivedRequests).
const POLLING_INTERVAL_MS = 30000;

export function useConversations() {
  const query = useGetConversationsQuery(undefined, { pollingInterval: POLLING_INTERVAL_MS });

  return {
    conversations: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
  };
}
