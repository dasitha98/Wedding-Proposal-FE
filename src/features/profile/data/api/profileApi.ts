import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';

import type { Profile } from '../../domain/entities/Profile';
import type { MyProfileUpdateInput } from '../../domain/repositories/ProfileRepository';
import { createCancelRequest } from '../../domain/usecases/cancelRequest';
import { createGetMyProfile } from '../../domain/usecases/getMyProfile';
import { createGetProfile } from '../../domain/usecases/getProfile';
import { createSendRequest } from '../../domain/usecases/sendRequest';
import { createToggleFavourite } from '../../domain/usecases/toggleFavourite';
import { createUpdateMyProfile } from '../../domain/usecases/updateMyProfile';
import { HttpProfileRepository } from '../repositories/HttpProfileRepository';

export const profileRepository = new HttpProfileRepository();

const getProfile = createGetProfile(profileRepository);
const getMyProfile = createGetMyProfile(profileRepository);
const updateMyProfile = createUpdateMyProfile(profileRepository);
const toggleFavourite = createToggleFavourite(profileRepository);
const sendRequest = createSendRequest(profileRepository);
const cancelRequest = createCancelRequest(profileRepository);

export const profileApi = createApi({
  reducerPath: 'profileApi',
  baseQuery: fakeBaseQuery<Error>(),
  tagTypes: ['Profile', 'MyProfile'],
  endpoints: (builder) => ({
    getProfile: builder.query<Profile, string>({
      queryFn: async (profileId) => ({ data: await getProfile(profileId) }),
      providesTags: (_result, _error, profileId) => [{ type: 'Profile', id: profileId }],
    }),

    getMyProfile: builder.query<Profile, { userId: string; fallbackName: string }>({
      queryFn: async ({ userId, fallbackName }) => ({ data: await getMyProfile(userId, fallbackName) }),
      providesTags: (_result, _error, { userId }) => [{ type: 'MyProfile', id: userId }],
    }),

    updateMyProfile: builder.mutation<Profile, { userId: string; input: MyProfileUpdateInput }>({
      queryFn: async ({ userId, input }) => ({ data: await updateMyProfile(userId, input) }),
      invalidatesTags: (_result, _error, { userId }) => [{ type: 'MyProfile', id: userId }],
    }),

    toggleFavourite: builder.mutation<Profile, string>({
      queryFn: async (profileId) => ({ data: await toggleFavourite(profileId) }),
      invalidatesTags: (_result, _error, profileId) => [{ type: 'Profile', id: profileId }],
    }),

    sendRequest: builder.mutation<Profile, string>({
      queryFn: async (profileId) => ({ data: await sendRequest(profileId) }),
      invalidatesTags: (_result, _error, profileId) => [{ type: 'Profile', id: profileId }],
    }),

    cancelRequest: builder.mutation<Profile, string>({
      queryFn: async (profileId) => ({ data: await cancelRequest(profileId) }),
      invalidatesTags: (_result, _error, profileId) => [{ type: 'Profile', id: profileId }],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
  useToggleFavouriteMutation,
  useSendRequestMutation,
  useCancelRequestMutation,
} = profileApi;
