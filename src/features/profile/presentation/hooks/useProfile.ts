import { useEffect, useState } from 'react';

import { useGetProfileQuery } from '../../data/api/profileApi';

export function useProfile(profileId: string) {
  // While a request is pending, poll so the other person accepting (or sending their own
  // request back, which the backend treats as a mutual match) shows up without a manual refresh.
  const [pollingInterval, setPollingInterval] = useState(0);

  const query = useGetProfileQuery(profileId, { pollingInterval });

  useEffect(() => {
    setPollingInterval(query.data?.relationshipStatus === 'sent' ? 3000 : 0);
  }, [query.data?.relationshipStatus]);

  return {
    profile: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
