// ─── ExclusiveCircle · Midnight Rose Design System ───────────────────────────

export const colors = {
  // Backgrounds (darkest → lightest)
  bg:      '#110A10',
  bg2:     '#160D14',
  bg3:     '#200D18',
  bg4:     '#2B1124',
  bg5:     '#351530',

  // Rose accent
  rose:     '#D4537E',
  rose2:    '#ED93B1',
  rose3:    '#F7C5D8',
  roseDim:  'rgba(212,83,126,0.12)',
  roseDim2: 'rgba(212,83,126,0.22)',
  roseGlow: 'rgba(212,83,126,0.35)',

  // Text
  white:   '#F9EEF3',
  muted:   '#8A6070',
  muted2:  '#3D1F2E',

  // Borders
  border:  'rgba(212,83,126,0.12)',
  border2: 'rgba(212,83,126,0.25)',
  border3: 'rgba(212,83,126,0.45)',

  // Misc
  black:    '#1A0010',
  facebook: '#C2185B',
};

export const gradients = {
  rose:  ['#D4537E', '#ED93B1', '#D4537E'],
  rose2: ['#D4537E', '#8B1A40'],
};

// Avatar background pairs
export const avatarGradients = {
  g1: ['#2a0a1a', '#5a1035'],
  g2: ['#0a001a', '#1a003a'],
  g3: ['#1a000a', '#3a0018'],
  g4: ['#1a0010', '#3a001a'],
  g5: ['#180010', '#2a0020'],
};

export const typography = {
  display: 'serif',          // Cormorant Garamond — load via expo-font or react-native-google-fonts
  body:    'sans-serif',     // Inter
  mono:    'monospace',      // Space Mono
};

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 22, xxl: 28, xxxl: 40,
};

export const radius = {
  sm: 8, md: 12, lg: 16, xl: 22, xxl: 28, pill: 999,
};
