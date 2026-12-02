// Palette is restricted to gold (#FEC416), white, black, and red (errors only).
// Every other token below is a tint/shade of one of those four, not a new hue.
export const colors = {
  primary: '#FEC416',
  primaryDark: '#B2890F',
  secondary: '#FEDC73',
  accent: '#000000',

  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: 'rgba(0, 0, 0, 0.04)',
  stripeAlt: 'rgba(0, 0, 0, 0.03)',

  text: '#000000',
  textMuted: 'rgba(0, 0, 0, 0.55)',
  textInverse: '#FFFFFF',
  onPrimary: '#000000',

  border: 'rgba(0, 0, 0, 0.15)',
  overlay: 'rgba(0, 0, 0, 0.55)',
  photoPlaceholder: '#262626',

  success: '#FEC416',
  danger: '#D32F2F',
  star: '#FEC416',

  gradients: {
    primary: ['#FEDC73', '#FEC416'] as const,
    card: ['transparent', 'rgba(0,0,0,0.85)'] as const,
  },
} as const;
