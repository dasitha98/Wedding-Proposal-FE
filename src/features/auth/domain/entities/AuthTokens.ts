import type { AuthUser } from './AuthUser';

export interface AuthTokens {
  /** Short-lived token sent with authenticated requests. */
  accessToken: string;
  /** Long-lived token used to silently obtain a new access token. */
  refreshToken: string;
}

export interface AuthSession {
  user: AuthUser;
  tokens: AuthTokens;
}
