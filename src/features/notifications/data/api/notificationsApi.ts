import { createApi } from '@reduxjs/toolkit/query/react';

import { type ApiResponse, baseQueryWithReauth, unwrapApiResponse } from '../../../../core/api/apiClient';
import type { NotificationPage } from '../../domain/entities/AppNotification';

const PAGE_SIZE = 30;

/**
 * The backend's NotificationResponse already matches the AppNotification entity field for
 * field (ids as strings, enum as camelCase), so no mapping layer is needed here.
 */
export const notificationsApi = createApi({
  reducerPath: 'notificationsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Notifications'],
  endpoints: (builder) => ({
    getNotifications: builder.query<NotificationPage, void>({
      query: () => `/notifications?limit=${PAGE_SIZE}`,
      transformResponse: unwrapApiResponse<NotificationPage>,
      providesTags: ['Notifications'],
    }),

    getUnreadCount: builder.query<number, void>({
      query: () => '/notifications/unread-count',
      transformResponse: (response: ApiResponse<{ unreadCount: number }>) => unwrapApiResponse(response).unreadCount,
      providesTags: ['Notifications'],
    }),

    markRead: builder.mutation<void, string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: 'POST' }),
      invalidatesTags: ['Notifications'],
    }),

    markAllRead: builder.mutation<void, void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST' }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkReadMutation,
  useMarkAllReadMutation,
} = notificationsApi;
