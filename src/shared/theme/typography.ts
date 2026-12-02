import type { TextStyle } from 'react-native';

export const typography = {
  h1: { fontSize: 28, fontWeight: '800', lineHeight: 34 } satisfies TextStyle,
  h2: { fontSize: 22, fontWeight: '700', lineHeight: 28 } satisfies TextStyle,
  body: { fontSize: 15, fontWeight: '400', lineHeight: 20 } satisfies TextStyle,
  bodyStrong: { fontSize: 15, fontWeight: '600', lineHeight: 20 } satisfies TextStyle,
  caption: { fontSize: 13, fontWeight: '500', lineHeight: 16 } satisfies TextStyle,
} as const;
