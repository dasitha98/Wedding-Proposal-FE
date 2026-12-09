import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, unwrapApiResponse } from '../../../../core/api/apiClient';
import type { AccessState } from '../../domain/entities/ProfileAccess';
import type {
  AssetsStatus,
  EducationStatus,
  Gender,
  IncomeRange,
  JobStatus,
  LifestyleHabit,
  ManagedBy,
  MaritalStatus,
  QualificationStatus,
  RelationshipStatus,
  SiblingRelationship,
} from '../../domain/entities/ProfileEnums';

export interface BackendPhoto {
  uri: string;
  isBlurred: boolean;
}

/** A photo as viewed: a private photo the viewer may not see arrives locked, with no uri. */
export interface BackendViewedPhoto {
  uri: string | null;
  isBlurred: boolean;
  isLocked: boolean;
}

export interface BackendProfileAccess {
  viewerIsPaid: boolean;
  details: AccessState;
  privatePhotos: AccessState;
  contact: AccessState;
  messaging: AccessState;
}

export interface BackendBasicInfo {
  gender: Gender;
  race: string;
  religion: string;
  caste: string;
  dateOfBirthMasked: string;
  maritalStatus: MaritalStatus;
  heightLabel: string;
}

export interface BackendEducation {
  qualification: EducationStatus;
  qualificationStatus: QualificationStatus;
}

export interface BackendProfession {
  jobStatus: JobStatus;
  occupation: string;
  incomeRange: IncomeRange;
}

export interface BackendResidency {
  city: string;
  district: string;
  country: string;
}

export interface BackendSibling {
  relationship: SiblingRelationship;
  maritalStatus: MaritalStatus;
  occupation: string | null;
}

export interface BackendFamily {
  fatherOccupation: string | null;
  motherOccupation: string | null;
  siblingCount: number;
  siblings: BackendSibling[];
}

export interface BackendLifestyle {
  smoking: LifestyleHabit;
  alcohol: LifestyleHabit;
}

export interface BackendAssets {
  status: AssetsStatus;
}

export interface BackendVerification {
  phoneVerified: boolean;
  emailVerified: boolean;
  identityVerified: boolean;
  photoVerified: boolean;
  professionVerified: boolean;
  educationVerified: boolean;
}

export interface BackendProfileResponse {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  photos: BackendViewedPhoto[];
  age: number;
  city: string;
  lastActiveLabel: string;
  managedBy: ManagedBy | null;
  isFavourite: boolean;
  relationshipStatus: RelationshipStatus;
  basicInfo: BackendBasicInfo;
  education: BackendEducation;
  profession: BackendProfession;
  residency: BackendResidency;
  family: BackendFamily | null;
  lifestyle: BackendLifestyle | null;
  assets: BackendAssets | null;
  hobbies: string[];
  interests: string[];
  verification: BackendVerification;
  aboutMe: string | null;
  isGold: boolean;
  isOnline: boolean;
  isBlocked: boolean;
  contactPhoneNumber: string | null;
  showContactToConnections: boolean | null;
  access: BackendProfileAccess;
}

export interface BackendUpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  managedBy?: ManagedBy;
  aboutMe?: string;
  hobbies?: string[];
  interests?: string[];
  photos?: BackendPhoto[];
  basicInfo?: Partial<Omit<BackendBasicInfo, 'dateOfBirthMasked'>>;
  education?: Partial<BackendEducation>;
  profession?: Partial<BackendProfession>;
  residency?: Partial<BackendResidency>;
  family?: {
    fatherOccupation?: string;
    motherOccupation?: string;
    siblingCount?: number;
    siblings?: { relationship: SiblingRelationship; maritalStatus: MaritalStatus; occupation?: string }[];
  };
  lifestyle?: Partial<BackendLifestyle>;
  assets?: Partial<BackendAssets>;
  contact?: { phoneNumber?: string; showToConnections?: boolean };
}

export const profileHttpApi = createApi({
  reducerPath: 'profileHttpApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Profile', 'MyProfile'],
  endpoints: (builder) => ({
    getProfile: builder.query<BackendProfileResponse, string>({
      query: (profileId) => `/profiles/${profileId}`,
      transformResponse: unwrapApiResponse<BackendProfileResponse>,
      providesTags: (_result, _error, profileId) => [{ type: 'Profile', id: profileId }],
    }),

    getMyProfile: builder.query<BackendProfileResponse, void>({
      query: () => '/profiles/me',
      transformResponse: unwrapApiResponse<BackendProfileResponse>,
      providesTags: ['MyProfile'],
    }),

    updateMyProfile: builder.mutation<BackendProfileResponse, BackendUpdateProfileRequest>({
      query: (body) => ({ url: '/profiles/me', method: 'PUT', body }),
      transformResponse: unwrapApiResponse<BackendProfileResponse>,
      invalidatesTags: ['MyProfile'],
    }),

    uploadPhoto: builder.mutation<{ uri: string }, FormData>({
      query: (formData) => ({ url: '/profiles/me/photos', method: 'POST', body: formData }),
      transformResponse: unwrapApiResponse<{ uri: string }>,
    }),

    sendRequest: builder.mutation<BackendProfileResponse, string>({
      query: (profileId) => ({ url: `/profiles/${profileId}/requests`, method: 'POST' }),
      transformResponse: unwrapApiResponse<BackendProfileResponse>,
      invalidatesTags: (_result, _error, profileId) => [{ type: 'Profile', id: profileId }],
    }),

    cancelRequest: builder.mutation<BackendProfileResponse, string>({
      query: (profileId) => ({ url: `/profiles/${profileId}/requests`, method: 'DELETE' }),
      transformResponse: unwrapApiResponse<BackendProfileResponse>,
      invalidatesTags: (_result, _error, profileId) => [{ type: 'Profile', id: profileId }],
    }),

    toggleFavourite: builder.mutation<BackendProfileResponse, string>({
      query: (profileId) => ({ url: `/profiles/${profileId}/favourite`, method: 'POST' }),
      transformResponse: unwrapApiResponse<BackendProfileResponse>,
      invalidatesTags: (_result, _error, profileId) => [{ type: 'Profile', id: profileId }],
    }),
  }),
});

export const {
  useGetProfileQuery: useGetProfileHttpQuery,
  useGetMyProfileQuery: useGetMyProfileHttpQuery,
  useUpdateMyProfileMutation: useUpdateMyProfileHttpMutation,
  useUploadPhotoMutation,
  useSendRequestMutation: useSendRequestHttpMutation,
  useCancelRequestMutation: useCancelRequestHttpMutation,
  useToggleFavouriteMutation: useToggleFavouriteHttpMutation,
} = profileHttpApi;
