// src/components/common/index.js
// Shared primitive components used across all screens

import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { colors, spacing, radius } from '../../theme';

// ─── GradientButton ──────────────────────────────────────────────────────────
// Simulates the rose gradient CTA button (LinearGradient swap-in ready)
export function GradientButton({ title, onPress, style, textStyle }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={[styles.gradBtn, style]}
    >
      <Text style={[styles.gradBtnText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
}

// ─── MonoText ─────────────────────────────────────────────────────────────────
export function MonoText({ children, style }) {
  return <Text style={[styles.mono, style]}>{children}</Text>;
}

// ─── SectionLabel ─────────────────────────────────────────────────────────────
export function SectionLabel({ children, style }) {
  return <MonoText style={[styles.sectionLabel, style]}>{children}</MonoText>;
}

// ─── FieldLabel ───────────────────────────────────────────────────────────────
export function FieldLabel({ children }) {
  return <MonoText style={styles.fieldLabel}>{children}</MonoText>;
}

// ─── FieldBox ─────────────────────────────────────────────────────────────────
export function FieldBox({ children, active, style }) {
  return (
    <View style={[styles.fieldBox, active && styles.fieldBoxActive, style]}>
      {typeof children === 'string'
        ? <Text style={styles.fieldBoxText}>{children}</Text>
        : children}
    </View>
  );
}

// ─── BackButton ───────────────────────────────────────────────────────────────
export function BackButton({ onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.backBtn}>
      <Text style={styles.backBtnText}>←</Text>
    </TouchableOpacity>
  );
}

// ─── IconButton ───────────────────────────────────────────────────────────────
export function IconButton({ icon, badge, onPress, style }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.iconBtn, style]}>
      <Text style={{ fontSize: 16 }}>{icon}</Text>
      {badge != null && (
        <View style={styles.badge}>
          <MonoText style={styles.badgeText}>{badge}</MonoText>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── AvatarBox ────────────────────────────────────────────────────────────────
export function AvatarBox({ emoji, size = 50, borderRadius = 16, colors: bgColors, bordered, style }) {
  const bg = bgColors ? bgColors[0] : colors.bg3;
  return (
    <View style={[
      styles.avatarBox,
      { width: size, height: size, borderRadius, backgroundColor: bg },
      bordered && styles.avatarBordered,
      style,
    ]}>
      <Text style={{ fontSize: size * 0.44 }}>{emoji}</Text>
    </View>
  );
}

// ─── TabBar ───────────────────────────────────────────────────────────────────
export function TabBar({ active, onPress }) {
  const tabs = [
    { key: 'Chats',   icon: '💬' },
    { key: 'Explore', icon: '🔍' },
    { key: 'Profile', icon: '👤' },
  ];
  return (
    <View style={styles.tabBar}>
      {tabs.map(t => (
        <TouchableOpacity
          key={t.key}
          style={styles.tab}
          onPress={() => onPress?.(t.key)}
        >
          <Text style={styles.tabIcon}>{t.icon}</Text>
          <MonoText style={[styles.tabLabel, active === t.key && styles.tabLabelActive]}>
            {t.key.toUpperCase()}
          </MonoText>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── StatusBar row ────────────────────────────────────────────────────────────
export function FakeStatusBar() {
  return (
    <View style={styles.statusBar}>
      <MonoText style={styles.statusText}>9:41</MonoText>
      <MonoText style={styles.statusText}>●●●</MonoText>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  gradBtn: {
    backgroundColor: colors.rose,
    borderRadius: radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  gradBtnText: {
    color: colors.black,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 2,
  },
  mono: {
    fontFamily: 'monospace',
  },
  sectionLabel: {
    fontSize: 9,
    letterSpacing: 2,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  fieldLabel: {
    fontSize: 10,
    letterSpacing: 2,
    color: colors.muted,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  fieldBox: {
    backgroundColor: colors.bg3,
    borderWidth: 1.5,
    borderColor: colors.border2,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  fieldBoxActive: {
    borderColor: colors.rose,
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  fieldBoxText: {
    color: colors.white,
    fontSize: 14,
  },
  backBtn: {
    width: 38,
    height: 38,
    backgroundColor: colors.bg3,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  backBtnText: {
    color: colors.rose,
    fontSize: 16,
  },
  iconBtn: {
    width: 36,
    height: 36,
    backgroundColor: colors.bg3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    backgroundColor: colors.rose,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.bg,
  },
  badgeText: {
    fontSize: 8,
    color: colors.black,
    fontWeight: '700',
  },
  avatarBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBordered: {
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
    paddingTop: 10,
    paddingBottom: 20,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  tabIcon: {
    fontSize: 20,
    color: colors.muted2,
  },
  tabLabel: {
    fontSize: 9,
    color: colors.muted2,
    letterSpacing: 1,
    fontFamily: 'monospace',
  },
  tabLabelActive: {
    color: colors.rose,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 6,
  },
  statusText: {
    fontSize: 10,
    color: colors.muted,
  },
});
