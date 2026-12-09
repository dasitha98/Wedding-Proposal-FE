import { Platform } from 'react-native';

import { fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

import { secureTokenStorage } from '../storage/secureTokenStorage';
import { sessionExpired, tokensRefreshed } from './sessionEvents';
import type { RootState } from '../../app/store/store';

/**
 * Dev-only default: the Android emulator can't reach the host machine via `localhost` (it
 * needs the special 10.0.2.2 alias), while iOS simulator/web can. Production builds should
 * always set EXPO_PUBLIC_API_BASE_URL explicitly.
 */
export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (configured) return configured;

  const devHost = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
  return `http://${devHost}:5056/api`;
}

/** Origin only (no /api suffix) — for resolving the relative URIs the backend returns for
 * uploaded media (e.g. profile photos), since those are served as static files, not via /api. */
function getApiOrigin(): string {
  return getApiBaseUrl().replace(/\/api\/?$/, '');
}

export function resolveMediaUrl(uri: string): string {
  if (/^(https?:|data:|blob:|file:)/i.test(uri)) return uri;
  return `${getApiOrigin()}${uri.startsWith('/') ? '' : '/'}${uri}`;
}

/** Inverse of resolveMediaUrl — strips this API's own origin back off before persisting a
 * photo URI, so the stored value stays a portable relative path instead of baking in
 * whichever dev host happened to serve it (e.g. 10.0.2.2 on Android). */
export function toRelativeMediaUrl(uri: string): string {
  const origin = getApiOrigin();
  return uri.startsWith(origin) ? uri.slice(origin.length) : uri;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  errorCode?: string;
}

/** Thrown by transformErrorResponse below so every failed call surfaces a real Error (existing
 * `catch (err) { err instanceof Error ? err.message : ... }` call sites keep working unchanged)
 * while still exposing the backend's errorCode for callers that need to branch on it (e.g.
 * EMAIL_NOT_VERIFIED redirecting to the OTP screen instead of just showing text). */
export class ApiRequestError extends Error {
  code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.code = code;
  }
}

/** transformResponse for a successful (2xx) call — unwraps the backend's envelope. */
export function unwrapApiResponse<T>(response: ApiResponse<T>): T {
  if (!response.success || response.data === undefined) {
    throw new Error(response.error ?? 'Request failed.');
  }
  return response.data;
}

/** transformErrorResponse for a failed (non-2xx) call — RTK Query only runs transformResponse
 * on success, so without this every failed call would reject with the raw FetchBaseQueryError
 * instead of the backend's actual message/errorCode. */
export function transformApiError(error: FetchBaseQueryError): ApiRequestError {
  const body = error.data as ApiResponse<unknown> | undefined;
  return new ApiRequestError(body?.error ?? 'Something went wrong. Please try again.', body?.errorCode);
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: getApiBaseUrl(),
  prepareHeaders: (headers, { getState }) => {
    const accessToken = (getState() as RootState).auth.tokens?.accessToken;
    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }
    return headers;
  },
});

type RefreshedTokens = { accessToken: string; refreshToken: string };

/**
 * The refresh currently in progress, shared by every request that hits a 401 meanwhile. The
 * server rotates refresh tokens and only honours each one once, so letting two requests
 * refresh in parallel made the slower one fail and sign the user out.
 */
let refreshInFlight: Promise<RefreshedTokens | null> | null = null;

/**
 * Wraps every authenticated request with silent-refresh-on-401. `/auth/*` requests are
 * excluded from the retry (they're either public — login/register/refresh itself — or a
 * 401 there isn't recoverable by refreshing) to avoid a refresh loop.
 */
export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  const url = typeof args === 'string' ? args : args.url;
  if (result.error?.status === 401 && !url.startsWith('/auth/')) {
    const refreshToken = (api.getState() as RootState).auth.tokens?.refreshToken;

    if (refreshToken) {
      refreshInFlight ??= (async (): Promise<RefreshedTokens | null> => {
        const refreshResult = await rawBaseQuery(
          { url: '/auth/refresh', method: 'POST', body: { refreshToken } },
          api,
          extraOptions
        );
        const refreshBody = refreshResult.data as ApiResponse<RefreshedTokens> | undefined;

        if (refreshBody?.success && refreshBody.data) {
          const tokens = { accessToken: refreshBody.data.accessToken, refreshToken: refreshBody.data.refreshToken };
          api.dispatch(tokensRefreshed(tokens));
          await secureTokenStorage.saveTokens(tokens);
          return tokens;
        }

        api.dispatch(sessionExpired());
        await secureTokenStorage.clear();
        return null;
      })().finally(() => {
        refreshInFlight = null;
      });

      if (await refreshInFlight) {
        result = await rawBaseQuery(args, api, extraOptions);
      }
    } else {
      api.dispatch(sessionExpired());
    }
  }

  return result;
};

/**
 * Whether a failure carries the backend errorCode `code`. Works for a thrown ApiRequestError
 * and for the serialized form RTK Query stores when a queryFn throws (it keeps `code`).
 */
export function hasApiErrorCode(error: unknown, code: string): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
}
