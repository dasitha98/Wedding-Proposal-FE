import { useEffect, useState } from 'react';

export const DISCOVER_PAGE_SIZE = 14;

/** Page state only — filtering/sorting/pagination all happen server-side now, so this hook no
 * longer slices a client-held array. Still owns "reset to page 1 whenever filters change". */
export function useDiscoverPagination(resetKey: unknown) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [resetKey]);

  return { page, setPage };
}
