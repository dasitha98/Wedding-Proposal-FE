import { useState } from 'react';

import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useTranslation } from 'react-i18next';

import { useAppDispatch } from '../../../../app/store/hooks';
import { startGoogleSignIn } from '../state/authSlice';
import { GradientButton } from './GradientButton';

WebBrowser.maybeCompleteAuthSession();

// The app's own deep link, not Google's — Google redirects here once the user has
// authenticated, and this app instance (not a browser) picks the redirect back up. Must be
// listed in the backend's Google:AllowedRedirectUris and, for a standalone/dev-client build,
// match the `scheme` registered in app.json.
const REDIRECT_URI = AuthSession.makeRedirectUri({ path: 'auth/google' });

interface GoogleSignInButtonProps {
  /** Called with the authorization code + state once Google has redirected back successfully.
   * The caller is responsible for exchanging these with the backend (see authSlice's
   * completeGoogleSignIn thunk) — this component only drives the browser round-trip. */
  onAuthCode: (code: string, state: string) => void;
  onError: (message: string) => void;
}

function extractCallbackParams(redirectUrl: string): { code?: string; state?: string; error?: string } {
  const queryStart = redirectUrl.indexOf('?');
  if (queryStart === -1) return {};
  const params = new URLSearchParams(redirectUrl.slice(queryStart + 1));
  return {
    code: params.get('code') ?? undefined,
    state: params.get('state') ?? undefined,
    error: params.get('error') ?? undefined,
  };
}

export function GoogleSignInButton({ onAuthCode, onError }: GoogleSignInButtonProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [isStarting, setIsStarting] = useState(false);

  const handlePress = async () => {
    setIsStarting(true);
    try {
      // Step 1: ask the backend to start the attempt. It generates and holds the PKCE
      // verifier + nonce server-side and hands back only an authorization URL and a `state`.
      const { authorizationUrl, state: expectedState } = await dispatch(startGoogleSignIn(REDIRECT_URI)).unwrap();

      // Step 2: let the user authenticate with Google in a system browser tab, then wait for
      // it to redirect back to REDIRECT_URI.
      const result = await WebBrowser.openAuthSessionAsync(authorizationUrl, REDIRECT_URI);

      if (result.type !== 'success') {
        // User cancelled/dismissed — not an error worth surfacing.
        return;
      }

      const { code, state, error } = extractCallbackParams(result.url);
      if (error) {
        onError(t('auth.signIn.googleFailedTitle'));
        return;
      }
      if (!code || !state || state !== expectedState) {
        // A missing/mismatched state means this redirect didn't originate from the request we
        // just made — reject it rather than continuing (CSRF protection on the client side, on
        // top of the backend's own state check).
        onError(t('auth.signIn.googleFailedTitle'));
        return;
      }

      onAuthCode(code, state);
    } catch {
      onError(t('auth.signIn.googleFailedTitle'));
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <GradientButton
      variant="outline"
      icon="logo-google"
      label={t('auth.signIn.continueWithGoogle')}
      onPress={handlePress}
      isLoading={isStarting}
    />
  );
}
