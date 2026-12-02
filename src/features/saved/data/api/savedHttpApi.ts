import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, unwrapApiResponse } from '../../../../core/api/apiClient';
import type { BackendProfileSummary } from '../../../../shared/types/BackendProfileSummary';

export const savedHttpApi = createApi({
  reducerPath: 'savedHttpApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Favourites'],
  endpoints: (builder) => ({
    getFavourites: builder.query<BackendProfileSummary[], void>({
      query: () => '/profiles/favourites',
      transformResponse: unwrapApiResponse<BackendProfileSummary[]>,
      providesTags: ['Favourites'],
    }),

    removeFavourite: builder.mutation<void, string>({
      query: (profileId) => ({ url: `/profiles/${profileId}/favourite`, method: 'POST' }),
      invalidatesTags: ['Favourites'],
    }),
  }),
});

export const {
  useGetFavouritesQuery: useGetFavouritesHttpQuery,
  useRemoveFavouriteMutation: useRemoveFavouriteHttpMutation,
} = savedHttpApi;
