// src/screens/auth/OnboardingScreen.jsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, spacing, radius } from '../../theme';
import { FakeStatusBar } from '../../components/common';

export default function OnboardingScreen({ navigation }) {
  const goTo = method => navigation?.navigate?.('OTPVerify', { method });

  return (
    <View style={styles.container}>
      <FakeStatusBar />

      {/* Ambient glows */}
      <View style={styles.glow1} />
      <View style={styles.glow2} />

      {/* Logo area */}
      <View style={styles.artArea}>
        <Text style={styles.artIcon}>⭕</Text>
        <Text style={styles.logoName}>EXCLUSIVE</Text>
        <Text style={styles.logoSub}>CIRCLE</Text>
      </View>

      {/* Bottom card */}
      <View style={styles.card}>
        {/* Progress dots */}
        <View style={styles.dots}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
        </View>

        <Text style={styles.heading}>
          Join Your{'\n'}<Text style={styles.headingAccent}>Circle.</Text>
        </Text>
        <Text style={styles.sub}>
          Quiz-gated groups of 8. Earn your spot. Build your circle.
        </Text>

        {/* Phone CTA — primary */}
        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={() => goTo('phone')}
          activeOpacity={0.85}
        >
          <Text style={styles.btnIcon}>📱</Text>
          <Text style={styles.btnPrimaryText}>Continue with Phone</Text>
          <View style={styles.arrowPill}>
            <Text style={styles.arrowText}>→</Text>
          </View>
        </TouchableOpacity>

        {/* OR divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerLabel}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Email CTA — secondary */}
        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={() => goTo('email')}
          activeOpacity={0.85}
        >
          <Text style={styles.btnIcon}>✉️</Text>
          <Text style={styles.btnSecondaryText}>Continue with Email</Text>
          <View style={styles.arrowPillGhost}>
            <Text style={styles.arrowTextGhost}>→</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => goTo('phone')} style={styles.signinRow}>
          <Text style={styles.signinText}>
            Already a member?{' '}
            <Text style={styles.signinLink}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  glow1: {
    position: 'absolute',
    top: -80,
    left: '50%',
    marginLeft: -160,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(212,83,126,0.10)',
  },
  glow2: {
    position: 'absolute',
    top: 120,
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(212,83,126,0.05)',
  },
  artArea: {
    flex: 0.65,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  artIcon: {
    fontSize: 110,
    opacity: 0.6,
    marginBottom: 8,
  },
  logoName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 8,
    opacity: 0.9,
  },
  logoSub: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.rose,
    letterSpacing: 6,
    opacity: 0.8,
  },
  card: {
    paddingHorizontal: spacing.xxl,
    paddingTop: 16,
    paddingBottom: 36,
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.muted2,
  },
  dotActive: {
    width: 24,
    borderRadius: 4,
    backgroundColor: colors.rose,
  },
  heading: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.white,
    textAlign: 'center',
    lineHeight: 42,
    marginBottom: 10,
  },
  headingAccent: { color: colors.rose },
  sub: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
    paddingHorizontal: 8,
  },

  // Primary phone button
  btnPrimary: {
    width: '100%',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.rose,
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
    marginBottom: 0,
  },
  btnPrimaryText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.black,
    letterSpacing: 0.5,
  },
  arrowPill: {
    width: 26,
    height: 26,
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 13,
    color: colors.black,
    fontWeight: '700',
  },

  // OR divider
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: 14,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border2,
  },
  dividerLabel: {
    fontSize: 10,
    color: colors.muted,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },

  // Secondary email button
  btnSecondary: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderColor: colors.border3,
    backgroundColor: colors.bg3,
  },
  btnSecondaryText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.white,
  },
  arrowPillGhost: {
    width: 26,
    height: 26,
    backgroundColor: colors.roseDim,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowTextGhost: {
    fontSize: 13,
    color: colors.rose,
    fontWeight: '700',
  },

  btnIcon: {
    fontSize: 18,
    width: 24,
    textAlign: 'center',
  },
  signinRow: {
    marginTop: 18,
  },
  signinText: {
    fontSize: 11,
    color: colors.muted,
  },
  signinLink: { color: colors.rose },
});
