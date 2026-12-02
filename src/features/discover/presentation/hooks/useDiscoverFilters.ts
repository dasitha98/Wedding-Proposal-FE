import { useState } from 'react';

import { DEFAULT_FILTERS, type DiscoverFilters } from '../../domain/entities/DiscoverFilters';

export function useDiscoverFilters() {
  const [filters, setFilters] = useState<DiscoverFilters>(DEFAULT_FILTERS);

  return { filters, setFilters };
}
