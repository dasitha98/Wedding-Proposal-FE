import { getDispatch } from '../../../../app/store/storeRef';
import { authApi, type BackendAuthResponse, type BackendAuthUser } from '../api/authApi';
import type { AuthUser } from '../../domain/entities/AuthUser';
import type { AuthSession, AuthTokens } from '../../domain/entities/AuthTokens';
import type {
  AuthRepository,
  SignInInput,
  SignUpInput,
  UpdateAccountInput,
} from '../../domain/repositories/AuthRepository';

function toAuthUser(user: BackendAuthUser): AuthUser {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
  };
}

function toAuthSession(response: BackendAuthResponse): AuthSession {
  return {
    user: toAuthUser(response.user),
    tokens: { accessToken: response.accessToken, refreshToken: response.refreshToken },
  };
}

export class HttpAuthRepository implements AuthRepository {
  async signIn({ email, password }: SignInInput): Promise<AuthSession> {
    const response = await getDispatch()(authApi.endpoints.login.initiate({ email, password })).unwrap();
    return toAuthSession(response);
  }

  async signUp({ firstName, lastName, email, password }: SignUpInput) {
    return getDispatch()(
      authApi.endpoints.register.initiate({ firstName, lastName, email, password })
    ).unwrap();
  }

  async verifyRegistrationOtp(email: string, code: string): Promise<AuthSession> {
    const response = await getDispatch()(authApi.endpoints.verifyRegistrationOtp.initiate({ email, code })).unwrap();
    return toAuthSession(response);
  }

  async resendRegistrationOtp(email: string) {
    return getDispatch()(authApi.endpoints.resendRegistrationOtp.initiate({ email })).unwrap();
  }

  async signOut(refreshToken: string): Promise<void> {
    await getDispatch()(authApi.endpoints.revoke.initiate({ refreshToken })).unwrap();
  }

  async refreshSession(refreshToken: string): Promise<AuthTokens> {
    const response = await getDispatch()(authApi.endpoints.refresh.initiate({ refreshToken })).unwrap();
    return { accessToken: response.accessToken, refreshToken: response.refreshToken };
  }

  async requestPasswordResetOtp(email: string) {
    return getDispatch()(authApi.endpoints.requestPasswordResetOtp.initiate({ email })).unwrap();
  }

  async verifyPasswordResetOtp(email: string, code: string) {
    return getDispatch()(authApi.endpoints.verifyPasswordResetOtp.initiate({ email, code })).unwrap();
  }

  async resetPassword(resetToken: string, newPassword: string): Promise<void> {
    await getDispatch()(authApi.endpoints.resetPassword.initiate({ resetToken, newPassword })).unwrap();
  }

  async changePassword(_accessToken: string, currentPassword: string, newPassword: string): Promise<AuthSession> {
    // Authorization header is injected by apiClient's prepareHeaders from the store's current
    // tokens, so the explicit accessToken parameter (kept for interface parity with the old
    // mock) isn't needed here.
    const response = await getDispatch()(authApi.endpoints.changePassword.initiate({ currentPassword, newPassword })).unwrap();
    return toAuthSession(response);
  }

  async updateAccount(_accessToken: string, input: UpdateAccountInput): Promise<AuthUser> {
    const response = await getDispatch()(authApi.endpoints.updateAccount.initiate(input)).unwrap();
    return toAuthUser(response);
  }

  async startGoogleSignIn(redirectUri: string): Promise<{ authorizationUrl: string; state: string }> {
    return getDispatch()(authApi.endpoints.googleAuthStart.initiate({ redirectUri })).unwrap();
  }

  async completeGoogleSignIn(code: string, state: string): Promise<AuthSession> {
    const response = await getDispatch()(authApi.endpoints.googleAuthCallback.initiate({ code, state })).unwrap();
    return toAuthSession(response);
  }
}
