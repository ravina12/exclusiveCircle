// ─── Exclusive Circle · shared UI primitives ──────────────────────────────
import React, { useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, TextInput, StatusBar, Platform, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import {
  colors, spacing, radius, typography, border, shadow, avatarGradients,
} from '../../theme';
import { BackIcon, ChevronRightIcon } from './icons';

export * from './icons';

// ─── Screen root ──────────────────────────────────────────────────────────
// Every screen renders inside this. The background bleeds under the status
// bar / notch and Android nav buttons, while content is padded by the real
// safe-area insets. `edges` picks which sides get inset padding — tab screens
// pass ['top'] since the tab bar already handles the bottom inset.
// `dark` switches status-bar icons to light for dark-surface screens.
export function Screen({ children, style, edges = ['top', 'bottom'], dark = false }) {
  useFocusEffect(
    useCallback(() => {
      StatusBar.setBarStyle(dark ? 'light-content' : 'dark-content', true);
      if (Platform.OS === 'android') {
        StatusBar.setTranslucent(true);
        StatusBar.setBackgroundColor('transparent');
      }
    }, [dark]),
  );

  return (
    <SafeAreaView
      edges={edges}
      style={[{ flex: 1, backgroundColor: dark ? colors.dark : colors.bg }, style]}
    >
      {children}
    </SafeAreaView>
  );
}

// ─── Text primitives ──────────────────────────────────────────────────────
export function MonoText({ children, style }) {
  return <Text style={[styles.body, style]}>{children}</Text>;
}

// Small gold uppercase eyebrow label (e.g. "EXPLORE", "YOUR CIRCLES")
export function SectionLabel({ children, style }) {
  return <Text style={[styles.eyebrow, style]}>{children}</Text>;
}
export const SectionEyebrow = SectionLabel;

export function FieldLabel({ children, style }) {
  return <Text style={[styles.fieldLabel, style]}>{children}</Text>;
}

// ─── Buttons ───────────────────────────────────────────────────────────────
// Flat gold pill CTA. Kept the historic export name `GradientButton` so every
// screen's import keeps working even though the design uses a flat fill.
export function GradientButton({ title, onPress, style, textStyle, disabled }) {
  return (
    <TouchableOpacity
      onPress={disabled ? undefined : onPress}
      activeOpacity={0.85}
      style={[styles.primaryBtn, disabled && styles.primaryBtnDisabled, style]}
    >
      <Text style={[styles.primaryBtnText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}
export const PrimaryButton = GradientButton;

export function OutlineButton({ title, onPress, style, textStyle, tone = 'ink' }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.outlineBtn, tone === 'clay' && styles.outlineBtnClay, style]}
    >
      <Text style={[styles.outlineBtnText, tone === 'clay' && styles.outlineBtnTextClay, textStyle]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Pill / chip ────────────────────────────────────────────────────────────
export function Pill({ label, selected, onPress, style, textStyle }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[styles.pill, selected && styles.pillSelected, style]}
    >
      <Text style={[styles.pillText, selected && styles.pillTextSelected, textStyle]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Field box (kept for CreateGroupStep1's static display fields) ─────────
export function FieldBox({ children, active, style }) {
  return (
    <View style={[styles.fieldBox, style]}>
      {typeof children === 'string'
        ? <Text style={styles.fieldBoxText}>{children}</Text>
        : children}
    </View>
  );
}

// ─── Text inputs ─────────────────────────────────────────────────────────
export function TextField({ style, inputStyle, ...props }) {
  return (
    <View style={[styles.inputWrap, style]}>
      <TextInput
        placeholderTextColor={colors.goldText}
        style={[styles.input, inputStyle]}
        {...props}
      />
    </View>
  );
}

export function TextAreaField({ style, inputStyle, rows = 3, ...props }) {
  return (
    <View style={[styles.inputWrap, styles.inputWrapTall, style]}>
      <TextInput
        placeholderTextColor={colors.goldText}
        style={[styles.input, styles.inputMulti, inputStyle]}
        multiline
        numberOfLines={rows}
        textAlignVertical="top"
        {...props}
      />
    </View>
  );
}

// ─── Card ───────────────────────────────────────────────────────────────────
export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ─── Avatar (warm gradient placeholder, no photo) ──────────────────────────
// Pass `uri` to show a photo; falls back to the gradient placeholder.
export function AvatarBox({ size = 50, borderRadius = 16, gradientIndex = 0, style, circular, uri }) {
  const g = avatarGradients[gradientIndex % avatarGradients.length];
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[
          { width: size, height: size, borderRadius: circular ? size / 2 : borderRadius, backgroundColor: g[0] },
          style,
        ]}
      />
    );
  }
  return (
    <LinearGradient
      colors={g}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        { width: size, height: size, borderRadius: circular ? size / 2 : borderRadius },
        style,
      ]}
    />
  );
}
export const Avatar = AvatarBox;

// ─── Buttons: circular icon / back ─────────────────────────────────────────
export function BackButton({ onPress, dark, style }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.backCircle, dark && styles.backCircleDark, style]}>
      <BackIcon color={dark ? colors.cream : colors.ink} />
    </TouchableOpacity>
  );
}
export const BackCircleButton = BackButton;

export function IconButton({ icon, badge, onPress, style }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.iconBtn, style]}>
      {icon}
      {badge != null && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Settings row ───────────────────────────────────────────────────────────
export function SettingsRow({ label, sub, onPress, danger, style }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={[styles.settingsRow, style]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingsLabel, danger && styles.settingsLabelDanger]}>{label}</Text>
        {!!sub && <Text style={styles.settingsSub}>{sub}</Text>}
      </View>
      <ChevronRightIcon color={danger ? 'rgba(180,100,62,0.5)' : undefined} />
    </TouchableOpacity>
  );
}

// ─── Step / progress dots (segmented bar used across setup + create flows) ─
export function StepDots({ count, activeIndex, style }) {
  return (
    <View style={[styles.stepDotsRow, style]}>
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.stepSeg,
            i < activeIndex && styles.stepSegDone,
            i === activeIndex && styles.stepSegActive,
          ]}
        />
      ))}
    </View>
  );
}

// Retired — design assumes the real OS status bar + safe-area padding.
// Kept as a no-op so any stray import doesn't break the build.
export function FakeStatusBar() {
  return null;
}

// Stable gradient index from an id string, so placeholder colours don't shuffle.
export function gradientFor(id = '') {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h) % avatarGradients.length;
}

// ─── Styles ───────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  body: { fontFamily: typography.body, color: colors.ink },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.6,
    color: 'rgba(32,33,30,0.55)',
    marginBottom: 8,
  },

  primaryBtn: {
    backgroundColor: colors.gold,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnDisabled: { opacity: 0.5 },
  primaryBtnText: {
    fontFamily: typography.body,
    color: colors.dark,
    fontSize: 15,
    fontWeight: '600',
  },

  outlineBtn: {
    borderWidth: 1.5,
    borderColor: border.strong,
    borderRadius: radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  outlineBtnClay: { borderColor: 'rgba(180,100,62,0.4)' },
  outlineBtnText: { fontFamily: typography.body, fontSize: 14.5, fontWeight: '600', color: colors.ink },
  outlineBtnTextClay: { color: colors.clay },

  pill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: border.medium,
    backgroundColor: colors.card,
  },
  pillSelected: {
    backgroundColor: colors.dark,
    borderColor: colors.dark,
  },
  pillText: { fontFamily: typography.body, fontSize: 13.5, fontWeight: '500', color: colors.ink },
  pillTextSelected: { color: colors.cream },

  fieldBox: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: border.medium,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  fieldBoxText: { fontFamily: typography.body, color: colors.ink, fontSize: 15 },

  inputWrap: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: border.medium,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  inputWrapTall: { paddingTop: spacing.sm, paddingBottom: spacing.sm },
  input: { fontFamily: typography.body, fontSize: 15, color: colors.ink, paddingVertical: 14 },
  inputMulti: { fontSize: 14.5, lineHeight: 21, paddingVertical: 4, height: 76, textAlignVertical: 'top' },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    ...shadow.cardSoft,
  },

  backCircle: {
    width: 36, height: 36, borderRadius: 18,
    borderWidth: 1.5, borderColor: border.strong,
    alignItems: 'center', justifyContent: 'center',
  },
  backCircleDark: { borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.1)' },

  iconBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  badge: {
    position: 'absolute', top: -3, right: -3,
    minWidth: 16, height: 16, paddingHorizontal: 3,
    backgroundColor: colors.gold, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.bg,
  },
  badgeText: { fontFamily: typography.body, fontSize: 9, color: colors.dark, fontWeight: '700' },

  settingsRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: border.hair,
  },
  settingsLabel: { fontFamily: typography.body, fontSize: 14, fontWeight: '500', color: colors.ink },
  settingsLabelDanger: { color: colors.clay },
  settingsSub: { fontFamily: typography.body, fontSize: 11.5, color: 'rgba(32,33,30,0.45)', marginTop: 1 },

  stepDotsRow: { flexDirection: 'row', gap: 6, flex: 1 },
  stepSeg: { flex: 1, height: 4, borderRadius: 999, backgroundColor: border.medium },
  stepSegDone: { backgroundColor: colors.gold },
  stepSegActive: { backgroundColor: colors.gold },
});
