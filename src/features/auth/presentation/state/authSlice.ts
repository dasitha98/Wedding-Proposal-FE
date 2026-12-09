import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { sessionExpired, tokensRefreshed } from '../../../../core/api/sessionEvents';
import { secureTokenStorage } from '../../../../core/storage/secureTokenStorage';
import { isJwtExpired } from '../../../../shared/utils/jwt';
import { HttpAuthRepository } from '../../data/repositories/HttpAuthRepository';
import type { AuthSession, AuthTokens } from '../../domain/entities/AuthTokens';
import type { AuthUser } from '../../domain/entities/AuthUser';
import type { SignInInput, SignUpInput, UpdateAccountInput } from '../../domain/repositories/AuthRepository';
import type { RootState } from '../../../../app/store/store';

export const authRepository = new HttpAuthRepository();

type AuthStatus = 'checking' | 'signedOut' | 'signedIn';

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  tokens: AuthTokens | null;
  /** True for the one session right after signUp(), until the new profile is completed or skipped. */
  justSignedUp: boolean;
}

const initialState: AuthState = {
  status: 'checking',
  user: null,
  tokens: null,
  justSignedUp: false,
};

type HydrateResult = { status: 'signedOut' } | { status: 'signedIn'; user: AuthUser; tokens: AuthTokens };

export const hydrate = createAsyncThunk<HydrateResult>('auth/hydrate', async () => {
  try {
    const stored = await secureTokenStorage.load<AuthUser>();
    if (!stored) {
      return { status: 'signedOut' };
    }

    const tokens: AuthTokens = isJwtExpired(stored.accessToken)
      ? await authRepository.refreshSession(stored.refreshToken)
      : stored;

    await secureTokenStorage.save({ ...tokens, user: stored.user });
    return { status: 'signedIn', tokens, user: stored.user };
  } catch {
    // Corrupt/unreadable storage, or the refresh token has expired —
    // fall back to a clean signed-out state rather than hanging on
    // "checking" forever.
    await secureTokenStorage.clear().catch(() => {});
    return { status: 'signedOut' };
  }
});

export const signIn = createAsyncThunk('auth/signIn', async (input: SignInInput) => {
  const session = await authRepository.signIn(input);
  await secureTokenStorage.save({ ...session.tokens, user: session.user });
  return session;
});

/** Registers the account and sends an OTP; does not sign the user in yet — the caller should
 * navigate to the OTP screen and call verifyRegistrationOtp with the code. */
export const signUp = createAsyncThunk('auth/signUp', async (input: SignUpInput) => {
  return authRepository.signUp(input);
});

export const verifyRegistrationOtp = createAsyncThunk(
  'auth/verifyRegistrationOtp',
  async ({ email, code }: { email: string; code: string }) => {
    const session = await authRepository.verifyRegistrationOtp(email, code);
    await secureTokenStorage.save({ ...session.tokens, user: session.user });
    return session;
  }
);

export const resendRegistrationOtp = createAsyncThunk('auth/resendRegistrationOtp', async (email: string) => {
  return authRepository.resendRegistrationOtp(email);
});

/** Fetches the Google authorization URL + state for a new sign-in attempt. Doesn't touch auth
 * state itself (the user isn't signed in yet) — GoogleSignInButton drives the browser
 * round-trip with the result, then dispatches completeGoogleSignIn. */
export const startGoogleSignIn = createAsyncThunk('auth/startGoogleSignIn', async (redirectUri: string) => {
  return authRepository.startGoogleSignIn(redirectUri);
});

export const completeGoogleSignIn = createAsyncThunk(
  'auth/completeGoogleSignIn',
  async ({ code, state }: { code: string; state: string }) => {
    const session = await authRepository.completeGoogleSignIn(code, state);
    await secureTokenStorage.save({ ...session.tokens, user: session.user });
    return session;
  }
);

export const signOut = createAsyncThunk<void, void, { state: RootState }>(
  'auth/signOut',
  async (_arg, { getState }) => {
    const { tokens } = getState().auth;
    if (tokens) {
      await authRepository.signOut(tokens.refreshToken).catch(() => {});
    }
    await secureTokenStorage.clear().catch(() => {});
  }
);

// The server signs out every existing session (including this device's old tokens) when the
// password changes, and hands back a fresh session that must replace the stored one.
export const changePassword = createAsyncThunk<
  AuthSession,
  { currentPassword: string; newPassword: string },
  { state: RootState }
>('auth/changePassword', async ({ currentPassword, newPassword }, { getState }) => {
  const { tokens } = getState().auth;
  if (!tokens) throw new Error('You need to be signed in to change your password.');
  const session = await authRepository.changePassword(tokens.accessToken, currentPassword, newPassword);
  await secureTokenStorage.save({ ...session.tokens, user: session.user });
  return session;
});

export const updateAccount = createAsyncThunk<AuthUser, UpdateAccountInput, { state: RootState }>(
  'auth/updateAccount',
  async (input, { getState }) => {
    const { tokens } = getState().auth;
    if (!tokens) throw new Error('You need to be signed in to update your account.');
    const user = await authRepository.updateAccount(tokens.accessToken, input);
    await secureTokenStorage.save({ ...tokens, user });
    return user;
  }
);

function applySession(state: AuthState, session: AuthSession) {
  state.user = session.user;
  state.tokens = session.tokens;
  state.status = 'signedIn';
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearJustSignedUp: (state) => {
      state.justSignedUp = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrate.fulfilled, (state, action: PayloadAction<HydrateResult>) => {
        if (action.payload.status === 'signedOut') {
          state.status = 'signedOut';
        } else {
          state.status = 'signedIn';
          state.user = action.payload.user;
          state.tokens = action.payload.tokens;
        }
      })
      .addCase(signIn.fulfilled, (state, action) => {
        applySession(state, action.payload);
      })
      .addCase(completeGoogleSignIn.fulfilled, (state, action) => {
        applySession(state, action.payload);
      })
      .addCase(verifyRegistrationOtp.fulfilled, (state, action) => {
        applySession(state, action.payload);
        state.justSignedUp = true;
      })
      .addCase(signOut.pending, (state) => {
        // Flip to signedOut immediately so the UI always reacts to the tap — cleanup in the
        // thunk is best-effort and must never be able to block or undo that.
        state.status = 'signedOut';
        state.user = null;
        state.tokens = null;
        state.justSignedUp = false;
      })
      .addCase(changePassword.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
      })
      .addCase(updateAccount.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(tokensRefreshed, (state, action) => {
        state.tokens = action.payload;
      })
      .addCase(sessionExpired, (state) => {
        // Fired by apiClient's re-auth wrapper when a refresh attempt fails (e.g. the
        // refresh token itself expired) — same terminal state as an explicit signOut.
        state.status = 'signedOut';
        state.user = null;
        state.tokens = null;
        state.justSignedUp = false;
      });
  },
});

export const { clearJustSignedUp } = authSlice.actions;
export const authReducer = authSlice.reducer;
