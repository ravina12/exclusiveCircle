// ─── Exclusive Circle · icon set ──────────────────────────────────────────
// Exact <path>/<circle>/<rect> data lifted from the design mockup's inline SVGs.

import React from 'react';
import Svg, {
  Path, Rect, Circle, Defs, RadialGradient, Stop,
} from 'react-native-svg';

// Soft radial glow used behind headline content on dark screens
// (mirrors the design's `radial-gradient(circle, rgba(gold,.a), transparent 65%)`).
export function RadialGlow({ width = 360, height = 360, color = '199,162,76', opacity = 0.28, style }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 100 100" style={style}>
      <Defs>
        <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={`rgb(${color})`} stopOpacity={opacity} />
          <Stop offset="65%" stopColor={`rgb(${color})`} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100" height="100" fill="url(#glow)" />
    </Svg>
  );
}

export function CrownIcon({ size = 20, color = '#C7A24C' }) {
  const h = size * (20 / 24);
  return (
    <Svg width={size} height={h} viewBox="0 0 24 20">
      <Path d="M2 14.5 L2 6 L7 9.5 L12 2.5 L17 9.5 L22 6 L22 14.5 Z" fill={color} />
      <Rect x="2" y="16.4" width="20" height="2.4" rx="1.2" fill={color} />
    </Svg>
  );
}

export function BackIcon({ size = 16, color = '#20211E', strokeWidth = 2 }) {
  const w = size * (10 / 17);
  return (
    <Svg width={w} height={size} viewBox="0 0 10 17">
      <Path d="M8.5 1.5L2 8.5l6.5 7" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function SearchIcon({ size = 16, color = 'rgba(32,33,30,0.4)' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Circle cx="7" cy="7" r="5" fill="none" stroke={color} strokeWidth="1.6" />
      <Path d="M11 11l3.5 3.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </Svg>
  );
}

export function PlusIcon({ size = 20, color = '#F5F2EA', strokeWidth = 2.2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function SendIcon({ size = 15, color = '#F5F2EA' }) {
  const w = size * (14 / 16);
  return (
    <Svg width={w} height={size} viewBox="0 0 14 16">
      <Path d="M7 14.5v-12M2 7.5l5-5.5 5 5.5" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function AttachIcon({ size = 16, color = 'rgba(32,33,30,0.5)' }) {
  const w = size * (20 / 17);
  return (
    <Svg width={w} height={size} viewBox="0 0 20 17">
      <Rect x="1" y="1" width="18" height="15" rx="3" fill="none" stroke={color} strokeWidth="1.5" />
      <Circle cx="7" cy="6.5" r="1.8" fill={color} />
      <Path d="M1 13l5-4 4 3 4-4.5 5 5.5" fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </Svg>
  );
}

export function HeartIcon({ size = 16, color = '#F5F2EA', filled = false, fillColor = 'rgba(20,18,14,0.3)' }) {
  const w = size * (24 / 22);
  return (
    <Svg width={w} height={size} viewBox="0 0 24 22">
      <Path
        d="M12 20.5C6 16 2 12.5 2 8.2 2 5.3 4.2 3 7 3c1.9 0 3.7 1 5 2.6C13.3 4 15.1 3 17 3c2.8 0 5 2.3 5 5.2 0 4.3-4 7.8-10 12.3z"
        fill={filled ? color : fillColor}
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChatTabIcon({ size = 22, color = 'rgba(32,33,30,0.35)' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 6a3 3 0 013-3h10a3 3 0 013 3v8a3 3 0 01-3 3H9l-4 4v-4a3 3 0 01-1-2.2z" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    </Svg>
  );
}

export function ExploreTabIcon({ size = 22, color = 'rgba(32,33,30,0.35)' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="9" fill="none" stroke={color} strokeWidth="1.8" />
      <Path d="M15.5 8.5l-2 5-5 2 2-5z" fill={color} />
    </Svg>
  );
}

export function ProfileTabIcon({ size = 22, color = 'rgba(32,33,30,0.35)' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth="1.8" />
      <Path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

export function CloseIcon({ size = 13, color = '#F5F2EA', strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14">
      <Path d="M2 2l10 10M12 2L2 12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function KebabIcon({ size = 16, color = 'rgba(32,33,30,0.55)' }) {
  const h = size * (4 / 16);
  return (
    <Svg width={size} height={h} viewBox="0 0 16 4">
      <Circle cx="2" cy="2" r="1.8" fill={color} />
      <Circle cx="8" cy="2" r="1.8" fill={color} />
      <Circle cx="14" cy="2" r="1.8" fill={color} />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 14, color = 'rgba(32,33,30,0.3)' }) {
  const w = size * (8 / 14);
  return (
    <Svg width={w} height={size} viewBox="0 0 8 14">
      <Path d="M1 1l6 6-6 6" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CheckIcon({ size = 20, color = '#F5F2EA', strokeWidth = 2.5 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M5 12.5l4.5 4.5L19 7.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function LockIcon({ size = 12, color = 'rgba(32,33,30,0.45)' }) {
  const h = size * (14 / 12);
  return (
    <Svg width={size} height={h} viewBox="0 0 12 14">
      <Rect x="1" y="6" width="10" height="7" rx="2" fill="none" stroke={color} strokeWidth="1.4" />
      <Path d="M3.5 6V4.5a2.5 2.5 0 015 0V6" fill="none" stroke={color} strokeWidth="1.4" />
    </Svg>
  );
}

export function MembersIcon({ size = 18, color = '#2E4A44' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="9" cy="8" r="3.4" stroke={color} strokeWidth="1.7" />
      <Path d="M3 19c1.2-3 3.5-4.5 6-4.5s4.8 1.5 6 4.5M17 6v6M20 9h-6" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    </Svg>
  );
}

export function CameraIcon({ size = 20, color = 'rgba(32,33,30,0.4)' }) {
  const h = size * (20 / 24);
  return (
    <Svg width={size} height={h} viewBox="0 0 24 20">
      <Path d="M4 8a2 2 0 012-2h1.5l1-1.5h5l1 1.5H18a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2z" stroke={color} strokeWidth="1.6" fill="none" />
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.6" fill="none" />
    </Svg>
  );
}
