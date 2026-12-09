import { createApi } from '@reduxjs/toolkit/query/react';

import { baseQueryWithReauth, transformApiError, unwrapApiResponse, type ApiResponse } from '../../../../core/api/apiClient';

export interface BackendAuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isEmailVerified: boolean;
}

export interface BackendAuthResponse {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  user: BackendAuthUser;
}

export interface BackendRegisterResponse {
  email: string;
  otpExpiresInSeconds: number;
  resendAvailableInSeconds: number;
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    register: builder.mutation<
      BackendRegisterResponse,
      { firstName: string; lastName: string; email: string; password: string }
    >({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      transformResponse: unwrapApiResponse<BackendRegisterResponse>,
      transformErrorResponse: transformApiError,
    }),

    verifyRegistrationOtp: builder.mutation<BackendAuthResponse, { email: string; code: string }>({
      query: (body) => ({ url: '/auth/register/verify', method: 'POST', body }),
      transformResponse: unwrapApiResponse<BackendAuthResponse>,
      transformErrorResponse: transformApiError,
    }),

    resendRegistrationOtp: builder.mutation<BackendRegisterResponse, { email: string }>({
      query: (body) => ({ url: '/auth/register/resend', method: 'POST', body }),
      transformResponse: unwrapApiResponse<BackendRegisterResponse>,
      transformErrorResponse: transformApiError,
    }),

    login: builder.mutation<BackendAuthResponse, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      transformResponse: unwrapApiResponse<BackendAuthResponse>,
      transformErrorResponse: transformApiError,
    }),

    refresh: builder.mutation<BackendAuthResponse, { refreshToken: string }>({
      query: (body) => ({ url: '/auth/refresh', method: 'POST', body }),
      transformResponse: unwrapApiResponse<BackendAuthResponse>,
      transformErrorResponse: transformApiError,
    }),

    revoke: builder.mutation<void, { refreshToken: string }>({
      query: (body) => ({ url: '/auth/revoke', method: 'POST', body }),
      transformResponse: (response: ApiResponse<undefined>) => {
        if (!response.success) throw new Error(response.error ?? 'Failed to sign out.');
      },
      transformErrorResponse: transformApiError,
    }),

    requestPasswordResetOtp: builder.mutation<
      { otpExpiresInSeconds: number; resendAvailableInSeconds: number },
      { email: string }
    >({
      query: (body) => ({ url: '/auth/password-reset/request', method: 'POST', body }),
      transformResponse: unwrapApiResponse<{ otpExpiresInSeconds: number; resendAvailableInSeconds: number }>,
      transformErrorResponse: transformApiError,
    }),

    verifyPasswordResetOtp: builder.mutation<{ resetToken: string }, { email: string; code: string }>({
      query: (body) => ({ url: '/auth/password-reset/verify', method: 'POST', body }),
      transformResponse: unwrapApiResponse<{ resetToken: string }>,
      transformErrorResponse: transformApiError,
    }),

    resetPassword: builder.mutation<void, { resetToken: string; newPassword: string }>({
      query: (body) => ({ url: '/auth/password-reset/confirm', method: 'POST', body }),
      transformResponse: (response: ApiResponse<undefined>) => {
        if (!response.success) throw new Error(response.error ?? 'Failed to reset password.');
      },
      transformErrorResponse: transformApiError,
    }),

    // Changing the password ends every existing session server-side and returns a new one.
    changePassword: builder.mutation<BackendAuthResponse, { currentPassword: string; newPassword: string }>({
      query: (body) => ({ url: '/auth/change-password', method: 'POST', body }),
      transformResponse: unwrapApiResponse<BackendAuthResponse>,
      transformErrorResponse: transformApiError,
    }),

    updateAccount: builder.mutation<
      BackendAuthUser,
      { firstName: string; lastName: string; email: string; currentPassword?: string }
    >({
      query: (body) => ({ url: '/auth/account', method: 'PUT', body }),
      transformResponse: unwrapApiResponse<BackendAuthUser>,
      transformErrorResponse: transformApiError,
    }),

    getAccountInfo: builder.query<{ hasPassword: boolean }, void>({
      query: () => '/users/me',
      transformResponse: unwrapApiResponse<{ hasPassword: boolean }>,
      transformErrorResponse: transformApiError,
    }),

    /** Permanently deletes the signed-in account. `password` is required unless the account
     * only signs in with Google (getAccountInfo().hasPassword === false). */
    deleteAccount: builder.mutation<void, { password?: string }>({
      query: (body) => ({ url: '/users/me/delete', method: 'POST', body }),
      transformResponse: (response: ApiResponse<undefined>) => {
        if (!response.success) throw new Error(response.error ?? 'Failed to delete your account.');
      },
      transformErrorResponse: transformApiError,
    }),

    googleAuthStart: builder.mutation<{ authorizationUrl: string; state: string }, { redirectUri: string }>({
      query: (body) => ({ url: '/auth/google/start', method: 'POST', body }),
      transformResponse: unwrapApiResponse<{ authorizationUrl: string; state: string }>,
      transformErrorResponse: transformApiError,
    }),

    googleAuthCallback: builder.mutation<BackendAuthResponse, { code: string; state: string }>({
      query: (body) => ({ url: '/auth/google/callback', method: 'POST', body }),
      transformResponse: unwrapApiResponse<BackendAuthResponse>,
      transformErrorResponse: transformApiError,
    }),
  }),
});

export const {
  useRegisterMutation,
  useVerifyRegistrationOtpMutation,
  useResendRegistrationOtpMutation,
  useLoginMutation,
  useRefreshMutation,
  useRevokeMutation,
  useRequestPasswordResetOtpMutation,
  useVerifyPasswordResetOtpMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useUpdateAccountMutation,
  useGoogleAuthStartMutation,
  useGoogleAuthCallbackMutation,
  useGetAccountInfoQuery,
  useDeleteAccountMutation,
} = authApi;
