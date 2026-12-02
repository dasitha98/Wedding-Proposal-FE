import { createAction } from '@reduxjs/toolkit';

import type { AuthTokens } from '../../features/auth/domain/entities/AuthTokens';

/**
 * Plain (non-thunk) actions shared between apiClient's re-auth wrapper and authSlice.
 * Kept in their own leaf module so apiClient never has to import authSlice (which itself
 * depends on apiClient via authApi) — avoids a module import cycle.
 */
export const sessionExpired = createAction('auth/sessionExpired');
export const tokensRefreshed = createAction<AuthTokens>('auth/tokensRefreshed');
