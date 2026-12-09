import type { AuthUser } from '../entities/AuthUser';
import type { AuthSession, AuthTokens } from '../entities/AuthTokens';

export interface SignInInput {
  email: string;
  password: string;
}

export interface SignUpInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface UpdateAccountInput {
  firstName: string;
  lastName: string;
  email: string;
  /** Required by the server when `email` changes. */
  currentPassword?: string;
}

export interface AuthRepository {
  signIn(input: SignInInput): Promise<AuthSession>;

  /** Creates the (unverified) account and emails an OTP; no session is issued yet — call
   * verifyRegistrationOtp with the code the user receives to complete sign-up and sign in. */
  signUp(input: SignUpInput): Promise<{ email: string; otpExpiresInSeconds: number; resendAvailableInSeconds: number }>;
  /** Verifies the registration OTP and, on success, signs the new account in. */
  verifyRegistrationOtp(email: string, code: string): Promise<AuthSession>;
  resendRegistrationOtp(email: string): Promise<{ otpExpiresInSeconds: number; resendAvailableInSeconds: number }>;

  signOut(refreshToken: string): Promise<void>;
  refreshSession(refreshToken: string): Promise<AuthTokens>;

  /** Updates the signed-in user's name/email. Returns the updated user. */
  updateAccount(accessToken: string, input: UpdateAccountInput): Promise<AuthUser>;

  /** Sends a one-time code to the given email and returns how long it stays valid. */
  requestPasswordResetOtp(email: string): Promise<{ otpExpiresInSeconds: number; resendAvailableInSeconds: number }>;
  /** Verifies the OTP and returns a short-lived token authorizing a single password reset. */
  verifyPasswordResetOtp(email: string, code: string): Promise<{ resetToken: string }>;
  resetPassword(resetToken: string, newPassword: string): Promise<void>;

  /** Ends every other session server-side; resolves with the caller's fresh session. */
  changePassword(accessToken: string, currentPassword: string, newPassword: string): Promise<AuthSession>;

  /** Starts a backend-driven Google OIDC Authorization Code + PKCE sign-in: the backend
   * generates and holds the PKCE verifier/nonce server-side and returns the Google
   * authorization URL to open plus the `state` that identifies this attempt. */
  startGoogleSignIn(redirectUri: string): Promise<{ authorizationUrl: string; state: string }>;

  /** Completes a Google sign-in with the authorization code + state Google redirected back
   * with, exchanging them (server-side) for an app session. */
  completeGoogleSignIn(code: string, state: string): Promise<AuthSession>;
}
