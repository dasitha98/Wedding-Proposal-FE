export type LanguageCode = 'en' | 'si' | 'ta';

export interface LanguageOption {
  code: LanguageCode;
  englishName: string;
  nativeName: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', englishName: 'English', nativeName: 'English' },
  { code: 'si', englishName: 'Sinhala', nativeName: 'සිංහල' },
  { code: 'ta', englishName: 'Tamil', nativeName: 'தமிழ்' },
];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export function isLanguageCode(value: string): value is LanguageCode {
  return LANGUAGES.some((language) => language.code === value);
}
