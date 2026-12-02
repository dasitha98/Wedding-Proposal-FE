import type { Gender } from './Profile';
import { MAX_AGE, MIN_AGE, type MaritalStatus, type SortOption } from './FilterOptions';

export type { Gender, MaritalStatus, SortOption };

export interface DiscoverFilters {
  sortBy: SortOption;
  ageRange: [number, number];
  genders: Gender[];
  /** null means any country. */
  country: string | null;
  /** Only applied when country is Sri Lanka. null means any district. */
  district: string | null;
  /** Only applied when country is Sri Lanka and a district is selected. null means any city. */
  city: string | null;
  /** Empty means any religion. */
  religions: string[];
  /** Empty means any race. */
  races: string[];
  /** Empty means any caste. */
  castes: string[];
  /** Empty means any marital status. */
  maritalStatuses: MaritalStatus[];
  /** null means no job title filter. Matched as a case-insensitive substring. */
  jobTitle: string | null;
  /** Only show profiles based outside Sri Lanka. */
  onlyForeign: boolean;
  /** Only show paid/Gold-tier profiles. */
  onlyGold: boolean;
  /** Only show profiles that have at least one photo. */
  onlyWithPhotos: boolean;
}

export const DEFAULT_FILTERS: DiscoverFilters = {
  sortBy: 'newest',
  ageRange: [MIN_AGE, MAX_AGE],
  genders: ['male', 'female'],
  country: null,
  district: null,
  city: null,
  religions: [],
  races: [],
  castes: [],
  maritalStatuses: [],
  jobTitle: null,
  onlyForeign: false,
  onlyGold: false,
  onlyWithPhotos: false,
};
