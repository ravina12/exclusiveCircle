// src/screens/auth/SplashScreen.jsx
import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, Easing,
} from 'react-native';
import { colors } from '../../theme';
import { MonoText } from '../../components/common';
import { getStoredTokens, clearTokens, isSessionExpired, updateLastActive } from '../../services/authStorage';
import { refreshAccessToken, authStore } from '../../services/api';

export default function SplashScreen({ navigation }) {
  const barAnim   = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(1)).current;
  const glowAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Loading bar sweep
    Animated.loop(
      Animated.sequence([
        Animated.timing(barAnim, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: false }),
        Animated.timing(barAnim, { toValue: 0, duration: 0, useNativeDriver: false }),
      ])
    ).start();

    // Ring pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(ringScale, { toValue: 1.04, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(ringScale, { toValue: 1,    duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    // Glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.4, duration: 2000, useNativeDriver: true }),
      ])
    ).start();

    // Session check — runs in parallel with the 2.5s splash animation
    let cancelled = false;

    const checkSession = async () => {
      try {
        const { refreshToken, lastActiveAt } = await getStoredTokens();

        if (!refreshToken || isSessionExpired(lastActiveAt)) {
          if (refreshToken) await clearTokens();
          return 'Onboarding';
        }

        const fresh = await refreshAccessToken();
        authStore.setToken(fresh);
        await updateLastActive();
        return 'Main';
      } catch {
        return 'Onboarding';
      }
    };

    Promise.all([checkSession(), new Promise(r => setTimeout(r, 2500))])
      .then(([dest]) => {
        if (!cancelled) navigation?.reset?.({ index: 0, routes: [{ name: dest }] });
      });

    return () => { cancelled = true; };
  }, []);

  const barWidth = barAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0%', '80%', '0%'] });

  return (
    <View style={styles.container}>
      {/* Rings */}
      <Animated.View style={[styles.ring, styles.ring1, { transform: [{ scale: ringScale }] }]} />
      <Animated.View style={[styles.ring, styles.ring2, { transform: [{ scale: ringScale }], opacity: 0.7 }]} />
      <Animated.View style={[styles.ring, styles.ring3, { transform: [{ scale: ringScale }], opacity: 0.5 }]} />

      {/* Glow */}
      <Animated.View style={[styles.glow, { opacity: glowAnim }]} />

      {/* Logo */}
      <View style={styles.logoWrap}>
        <View style={styles.emblem}>
          <Text style={styles.emblemIcon}>⭕</Text>
        </View>
        <View style={styles.wordmarkWrap}>
          <Text style={styles.wordmark}>EXCLUSIVE{'\n'}CIRCLE</Text>
          <MonoText style={styles.tagline}>EARN YOUR PLACE</MonoText>
        </View>
      </View>

      {/* Loading bar */}
      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, { width: barWidth }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ring1: { width: 180, height: 180 },
  ring2: { width: 280, height: 280, borderColor: 'rgba(212,83,126,0.08)' },
  ring3: { width: 380, height: 380, borderColor: 'rgba(212,83,126,0.05)' },
  glow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(212,83,126,0.12)',
  },
  logoWrap: {
    alignItems: 'center',
    gap: 20,
    zIndex: 2,
  },
  emblem: {
    width: 88,
    height: 88,
    backgroundColor: colors.bg3,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: colors.border3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 10,
  },
  emblemIcon: { fontSize: 40 },
  wordmarkWrap: { alignItems: 'center', gap: 6 },
  wordmark: {
    fontSize: 34,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 3,
    textAlign: 'center',
    lineHeight: 38,
  },
  tagline: {
    fontSize: 12,
    letterSpacing: 6,
    color: colors.rose,
    marginTop: 4,
  },
  barTrack: {
    marginTop: 64,
    width: 110,
    height: 2,
    backgroundColor: colors.bg4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.rose,
    borderRadius: 2,
  },
});
