// ─── Exclusive Circle · design system ─────────────────────────────────────
// Values extracted 1:1 from the "Exclusive Circle" Claude Design mockup.

import { Platform } from 'react-native';

export const colors = {
  // Ivory surface (default app background)
  bg:    '#F5F2EA',
  card:  '#FFFFFF',
  bgT:   'rgba(245,242,234,0.97)', // translucent — sticky headers / tab bar

  // Dark surface (splash, capture flow, "set the prompt")
  dark:      '#20211E',
  darkSheet: '#262722',
  cream:     '#F5F2EA', // text on dark

  // Ink (primary text on ivory) — use inkA(alpha) for translucent ink
  ink:  '#20211E',

  // Accents
  gold:      '#C7A24C',
  goldHover: '#D4B05F',
  goldText:  '#8a6a2f',
  teal:      '#2E4A44',
  clay:      '#B4643E', // danger / destructive

  // Misc
  liveGreen: '#7FA86F',
  white:     '#FFFFFF',
  black:     '#20211E', // alias so old "colors.black" callers stay dark-ink, not literal #000
};

// rgba(ink, alpha) helper — mirrors the design's `rgba(var(--inkA), N)` pattern
export const inkA = (alpha) => `rgba(32,33,30,${alpha})`;
// rgba(cream, alpha) helper — for translucent text/borders on dark screens
export const creamA = (alpha) => `rgba(245,242,234,${alpha})`;
// rgba(gold, alpha)
export const goldA = (alpha) => `rgba(199,162,76,${alpha})`;

export const border = {
  hair:   inkA(0.06),
  light:  inkA(0.08),
  soft:   inkA(0.1),
  medium: inkA(0.12),
  strong: inkA(0.15),
  bold:   inkA(0.18),
};

// Warm diagonal gradients used for avatar / cover placeholders (no photo).
// Each entry is [start, mid, end] for react-native-linear-gradient, angled ~150deg.
export const avatarGradients = [
  ['#33261c', '#b4643e', '#e3bd8d'], // amber
  ['#1c2b27', '#2e4a44', '#9fb49a'], // teal
  ['#2b201a', '#8a5a3a', '#d9b48c'], // coffee
  ['#20272b', '#3d5a63', '#a9c3c0'], // slate
  ['#2a231b', '#7a6234', '#cdb571'], // olive gold
  ['#2e1f1a', '#a05c3a', '#e0c09a'], // clay
  ['#2b120d', '#a63a24', '#e8926a'], // rust
  ['#1a2028', '#33506e', '#9db8cf'], // dusk blue
];

export const gradients = {
  avatar: avatarGradients,
};

// ─── Typography ─────────────────────────────────────────────────────────────
// Both families ship as single variable TTFs (see assets/fonts). Android's
// bare-RN font linking resolves fontFamily by *file name*; iOS resolves it by
// the font's internal family name — the two don't match for these variable
// fonts, so we select per-platform. Because neither engine exposes the
// variable weight axis via RN's `fontWeight` style, every weight renders as
// each file's baked-in default instance (Regular for the upright files).
export const typography = {
  display: Platform.select({ ios: 'Newsreader 16pt', android: 'Newsreader', default: 'Newsreader' }),
  displayItalic: Platform.select({ ios: 'Newsreader 16pt Italic', android: 'Newsreader-Italic', default: 'Newsreader-Italic' }),
  body: Platform.select({ ios: 'Instrument Sans', android: 'InstrumentSans', default: 'InstrumentSans' }),
  bodyItalic: Platform.select({ ios: 'Instrument Sans Italic', android: 'InstrumentSans-Italic', default: 'InstrumentSans-Italic' }),
};

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 22, xxl: 28, xxxl: 40,
};

export const radius = {
  sm: 10, md: 13, lg: 14, xl: 16, xxl: 20, xxxl: 24, pill: 999,
};

export const shadow = {
  card: {
    shadowColor: '#20211E', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  cardSoft: {
    shadowColor: '#20211E', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 1,
  },
  float: {
    shadowColor: '#20211E', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3, shadowRadius: 24, elevation: 10,
  },
  tile: {
    shadowColor: '#20211E', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1, shadowRadius: 16, elevation: 4,
  },
};
