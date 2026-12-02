import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, unwrapApiResponse } from '../../../../core/api/apiClient';
import type { DiscoverFilters } from '../../domain/entities/DiscoverFilters';

export interface BackendDiscoverProfile {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  bio: string | null;
  country: string;
  district: string | null;
  city: string | null;
  religion: string;
  race: string;
  caste: string | null;
  maritalStatus: string;
  jobTitle: string;
  joinedAt: string;
  isGold: boolean;
  photos: string[];
  interests: string[];
  isVerified: boolean;
}

export interface BackendDiscoverResult {
  items: BackendDiscoverProfile[];
  totalCount: number;
  totalPages: number;
  page: number;
  pageSize: number;
}

export interface DiscoverQueryArgs {
  filters: DiscoverFilters;
  page: number;
  pageSize: number;
}

/** ASP.NET Core's default [FromQuery] model binder needs a repeated key per array item
 * (genders=male&genders=female), not the comma-joined form RTK Query's `params` option would
 * produce via URLSearchParams — so the query string is built by hand here. */
function buildQueryString({ filters, page, pageSize }: DiscoverQueryArgs): string {
  const params = new URLSearchParams();
  params.set('sortBy', filters.sortBy);
  params.set('minAge', String(filters.ageRange[0]));
  params.set('maxAge', String(filters.ageRange[1]));
  filters.genders.forEach((gender) => params.append('genders', gender));
  if (filters.country) params.set('country', filters.country);
  if (filters.district) params.set('district', filters.district);
  if (filters.city) params.set('city', filters.city);
  filters.religions.forEach((religion) => params.append('religions', religion));
  filters.races.forEach((race) => params.append('races', race));
  filters.castes.forEach((caste) => params.append('castes', caste));
  filters.maritalStatuses.forEach((status) => params.append('maritalStatuses', status));
  if (filters.jobTitle) params.set('jobTitle', filters.jobTitle);
  params.set('onlyForeign', String(filters.onlyForeign));
  params.set('onlyGold', String(filters.onlyGold));
  params.set('onlyWithPhotos', String(filters.onlyWithPhotos));
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));
  return params.toString();
}

export const discoverHttpApi = createApi({
  reducerPath: 'discoverHttpApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    getDiscoverProfiles: builder.query<BackendDiscoverResult, DiscoverQueryArgs>({
      query: (args) => `/discover?${buildQueryString(args)}`,
      transformResponse: unwrapApiResponse<BackendDiscoverResult>,
    }),
  }),
});

export const { useGetDiscoverProfilesQuery: useGetDiscoverProfilesHttpQuery } = discoverHttpApi;
