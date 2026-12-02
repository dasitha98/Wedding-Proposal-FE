import { useCallback, useEffect, useMemo, useState } from 'react';

import { getOlderMessages, useGetConversationQuery } from '../../data/api/messagesApi';
import type { Message } from '../../domain/entities/Message';

// No push transport (WebSocket/SignalR) yet, so new messages, read ticks and presence are picked
// up via a short poll of the newest page instead of appearing instantly.
const POLLING_INTERVAL_MS = 5000;

/**
 * The newest page comes from the (polled) query; older pages, loaded on demand as the user
 * scrolls up, are kept locally and stitched in front of it.
 */
export function useConversation(profileId: string) {
  const query = useGetConversationQuery(profileId, { pollingInterval: POLLING_INTERVAL_MS });
  const [olderMessages, setOlderMessages] = useState<Message[]>([]);
  const [olderHasMore, setOlderHasMore] = useState<boolean | null>(null);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [loadOlderError, setLoadOlderError] = useState<string | null>(null);

  // A different conversation starts from scratch.
  useEffect(() => {
    setOlderMessages([]);
    setOlderHasMore(null);
    setLoadOlderError(null);
  }, [profileId]);

  const latest = query.data?.messages;

  const messages = useMemo(() => {
    if (!latest) return olderMessages;
    const latestIds = new Set(latest.map((m) => m.id));
    return [...olderMessages.filter((m) => !latestIds.has(m.id)), ...latest];
  }, [olderMessages, latest]);

  // Until an older page has been fetched, "more" is whatever the newest page said.
  const hasMore = olderHasMore ?? query.data?.hasMore ?? false;

  const loadOlder = useCallback(async () => {
    const oldest = messages[0];
    if (!oldest || !hasMore || isLoadingOlder) return;

    setIsLoadingOlder(true);
    setLoadOlderError(null);
    try {
      const page = await getOlderMessages(profileId, oldest.id);
      setOlderMessages((current) => [...page.messages, ...current]);
      setOlderHasMore(page.hasMore);
    } catch (err) {
      setLoadOlderError(err instanceof Error ? err.message : 'Could not load earlier messages.');
    } finally {
      setIsLoadingOlder(false);
    }
  }, [messages, hasMore, isLoadingOlder, profileId]);

  return {
    messages,
    hasMore,
    loadOlder,
    isLoadingOlder,
    loadOlderError,
    isOtherPartyOnline: query.data?.isOtherPartyOnline ?? false,
    otherPartyLastActiveLabel: query.data?.otherPartyLastActiveLabel ?? '',
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
