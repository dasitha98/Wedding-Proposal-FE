import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { languagePreferenceStorage } from '../../core/storage/languagePreferenceStorage';
import i18n from './i18n';
import { DEFAULT_LANGUAGE, isLanguageCode, type LanguageCode } from './languages';

interface LanguageState {
  language: LanguageCode;
}

const initialState: LanguageState = {
  language: DEFAULT_LANGUAGE,
};

/** Applies the saved preference, or DEFAULT_LANGUAGE (English) if none was saved yet — the
 * app never auto-switches based on device locale, only on an explicit choice via
 * LanguageSelector. Call once at startup. */
export const hydrateLanguage = createAsyncThunk('language/hydrate', async () => {
  const stored = await languagePreferenceStorage.load();
  const language = stored && isLanguageCode(stored) ? stored : DEFAULT_LANGUAGE;
  await i18n.changeLanguage(language);
  return language;
});

export const setLanguage = createAsyncThunk('language/set', async (language: LanguageCode) => {
  await i18n.changeLanguage(language);
  await languagePreferenceStorage.save(language);
  return language;
});

const languageSlice = createSlice({
  name: 'language',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateLanguage.fulfilled, (state, action) => {
        state.language = action.payload;
      })
      .addCase(setLanguage.fulfilled, (state, action) => {
        state.language = action.payload;
      });
  },
});

export const languageReducer = languageSlice.reducer;
