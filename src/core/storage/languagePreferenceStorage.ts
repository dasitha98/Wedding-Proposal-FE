import { Platform } from 'react-native';

import * as SecureStore from 'expo-secure-store';

const LANGUAGE_KEY = 'app.language';

// expo-secure-store has no web equivalent, so this falls back to localStorage there —
// same trade-off already accepted for auth tokens in secureTokenStorage.ts.
const isWeb = Platform.OS === 'web';

export const languagePreferenceStorage = {
  async load(): Promise<string | null> {
    if (isWeb) return globalThis.localStorage?.getItem(LANGUAGE_KEY) ?? null;
    return SecureStore.getItemAsync(LANGUAGE_KEY);
  },

  async save(languageCode: string): Promise<void> {
    if (isWeb) {
      globalThis.localStorage?.setItem(LANGUAGE_KEY, languageCode);
      return;
    }
    await SecureStore.setItemAsync(LANGUAGE_KEY, languageCode);
  },
};
