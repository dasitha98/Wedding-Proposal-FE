import type { DiscoverFilters } from '../../domain/entities/DiscoverFilters';
import { useGetDiscoverProfilesQuery } from '../../data/api/discoverApi';
import { DISCOVER_PAGE_SIZE } from './useDiscoverPagination';

export function useDiscoverProfiles(filters: DiscoverFilters, page: number) {
  const query = useGetDiscoverProfilesQuery({ filters, page, pageSize: DISCOVER_PAGE_SIZE });

  return {
    profiles: query.data?.items ?? [],
    totalPages: query.data?.totalPages ?? 1,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
