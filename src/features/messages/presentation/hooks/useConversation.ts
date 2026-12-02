import { useGetConversationQuery } from '../../data/api/messagesApi';

// No push transport (WebSocket/SignalR) yet, so new messages from the other party are picked
// up via a short poll instead of appearing instantly. A real-time upgrade would replace this.
const POLLING_INTERVAL_MS = 5000;

export function useConversation(profileId: string) {
  const query = useGetConversationQuery(profileId, { pollingInterval: POLLING_INTERVAL_MS });

  return {
    messages: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
