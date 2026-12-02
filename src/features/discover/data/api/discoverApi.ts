import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';

import { resolveMediaUrl } from '../../../../core/api/apiClient';
import type { DiscoverFilters, MaritalStatus } from '../../domain/entities/DiscoverFilters';
import type { Profile } from '../../domain/entities/Profile';
import { discoverHttpApi, type BackendDiscoverProfile } from './discoverHttpApi';

export interface DiscoverPage {
  items: Profile[];
  totalCount: number;
  totalPages: number;
}

function toProfile(backend: BackendDiscoverProfile): Profile {
  return {
    id: backend.id,
    name: backend.name,
    age: backend.age,
    gender: backend.gender,
    bio: backend.bio ?? '',
    country: backend.country,
    district: backend.district ?? undefined,
    city: backend.city ?? undefined,
    religion: backend.religion,
    race: backend.race,
    caste: backend.caste ?? undefined,
    maritalStatus: backend.maritalStatus as MaritalStatus,
    jobTitle: backend.jobTitle,
    joinedAt: backend.joinedAt,
    isGold: backend.isGold,
    photos: backend.photos.map(resolveMediaUrl),
    interests: backend.interests,
    isVerified: backend.isVerified,
  };
}

/** Thin adapter over discoverHttpApi: maps the wire shape to the FE Profile entity and keeps
 * the same reducerPath/hook name the presentation layer already depends on. */
export const discoverApi = createApi({
  reducerPath: 'discoverApi',
  baseQuery: fakeBaseQuery<Error>(),
  endpoints: (builder) => ({
    getDiscoverProfiles: builder.query<DiscoverPage, { filters: DiscoverFilters; page: number; pageSize: number }>({
      async queryFn(args, api) {
        const result = await api
          .dispatch(discoverHttpApi.endpoints.getDiscoverProfiles.initiate(args))
          .unwrap()
          .then(
            (data) => ({
              data: {
                items: data.items.map(toProfile),
                totalCount: data.totalCount,
                totalPages: data.totalPages,
              } satisfies DiscoverPage,
            }),
            (error: unknown) => ({ error: error instanceof Error ? error : new Error('Failed to load profiles.') })
          );
        return result;
      },
    }),
  }),
});

export const { useGetDiscoverProfilesQuery } = discoverApi;
