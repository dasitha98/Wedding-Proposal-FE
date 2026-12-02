import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en';
import si from './locales/si';
import ta from './locales/ta';
import { DEFAULT_LANGUAGE } from './languages';

export const resources = {
  en: { translation: en },
  si: { translation: si },
  ta: { translation: ta },
};

void i18next.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: {
    // React already escapes rendered text — double-escaping would mangle punctuation.
    escapeValue: false,
  },
});

export default i18next;
