import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';

import type { ProfileSummary } from '../../../../shared/types/ProfileSummary';
import { createGetFavourites } from '../../domain/usecases/getFavourites';
import { createRemoveFavourite } from '../../domain/usecases/removeFavourite';
import { HttpSavedRepository } from '../repositories/HttpSavedRepository';

export const savedRepository = new HttpSavedRepository();

const getFavourites = createGetFavourites(savedRepository);
const removeFavourite = createRemoveFavourite(savedRepository);

export const savedApi = createApi({
  reducerPath: 'savedApi',
  baseQuery: fakeBaseQuery<Error>(),
  tagTypes: ['Favourites'],
  endpoints: (builder) => ({
    getFavourites: builder.query<ProfileSummary[], void>({
      queryFn: async () => ({ data: await getFavourites() }),
      providesTags: ['Favourites'],
    }),

    removeFavourite: builder.mutation<null, string>({
      // RTK Query's queryFn rejects `{ data: undefined }` as an invalid result, so a void
      // usecase result is normalized to `null` here.
      queryFn: async (profileId) => {
        await removeFavourite(profileId);
        return { data: null };
      },
      invalidatesTags: ['Favourites'],
    }),
  }),
});

export const { useGetFavouritesQuery, useRemoveFavouriteMutation } = savedApi;
