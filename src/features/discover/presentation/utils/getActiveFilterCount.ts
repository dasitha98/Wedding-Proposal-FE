import { DEFAULT_FILTERS, type DiscoverFilters } from '../../domain/entities/DiscoverFilters';

export function getActiveFilterCount(filters: DiscoverFilters): number {
  let count = 0;

  const [defaultMin, defaultMax] = DEFAULT_FILTERS.ageRange;
  if (filters.ageRange[0] !== defaultMin || filters.ageRange[1] !== defaultMax) {
    count += 1;
  }

  if (filters.genders.length !== DEFAULT_FILTERS.genders.length) {
    count += 1;
  }

  if (filters.country !== null) {
    count += 1;
  }

  if (filters.district !== null) {
    count += 1;
  }

  if (filters.city !== null) {
    count += 1;
  }

  if (filters.religions.length > 0) {
    count += 1;
  }

  if (filters.races.length > 0) {
    count += 1;
  }

  if (filters.castes.length > 0) {
    count += 1;
  }

  if (filters.maritalStatuses.length > 0) {
    count += 1;
  }

  if (filters.jobTitle !== null && filters.jobTitle.trim() !== '') {
    count += 1;
  }

  if (filters.onlyForeign) {
    count += 1;
  }

  if (filters.onlyGold) {
    count += 1;
  }

  if (filters.onlyWithPhotos) {
    count += 1;
  }

  return count;
}
