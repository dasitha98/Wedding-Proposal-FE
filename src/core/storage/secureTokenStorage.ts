import { Platform } from 'react-native';

import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'auth.accessToken';
const REFRESH_TOKEN_KEY = 'auth.refreshToken';
const USER_KEY = 'auth.user';

export interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

export interface StoredSession<TUser> extends StoredTokens {
  user: TUser;
}

// expo-secure-store has no Keychain/Keystore equivalent on web, so it
// falls back to localStorage there. This is a meaningfully weaker
// guarantee (readable by any script on the page) — acceptable for this
// demo/mock backend, but a production web client should keep the access
// token in memory only and rely on an httpOnly cookie for the refresh
// token instead.
const isWeb = Platform.OS === 'web';

async function getItem(key: string): Promise<string | null> {
  if (isWeb) return globalThis.localStorage?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (isWeb) {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  if (isWeb) {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const secureTokenStorage = {
  async save<TUser>(session: StoredSession<TUser>): Promise<void> {
    await Promise.all([
      setItem(ACCESS_TOKEN_KEY, session.accessToken),
      setItem(REFRESH_TOKEN_KEY, session.refreshToken),
      setItem(USER_KEY, JSON.stringify(session.user)),
    ]);
  },

  async saveTokens(tokens: StoredTokens): Promise<void> {
    await Promise.all([
      setItem(ACCESS_TOKEN_KEY, tokens.accessToken),
      setItem(REFRESH_TOKEN_KEY, tokens.refreshToken),
    ]);
  },

  async load<TUser>(): Promise<StoredSession<TUser> | null> {
    const [accessToken, refreshToken, userJson] = await Promise.all([
      getItem(ACCESS_TOKEN_KEY),
      getItem(REFRESH_TOKEN_KEY),
      getItem(USER_KEY),
    ]);

    if (!accessToken || !refreshToken || !userJson) return null;

    try {
      return { accessToken, refreshToken, user: JSON.parse(userJson) as TUser };
    } catch {
      return null;
    }
  },

  async clear(): Promise<void> {
    await Promise.all([
      deleteItem(ACCESS_TOKEN_KEY),
      deleteItem(REFRESH_TOKEN_KEY),
      deleteItem(USER_KEY),
    ]);
  },
};
