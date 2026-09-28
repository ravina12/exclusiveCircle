// src/screens/auth/SplashScreen.jsx
import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, Easing,
} from 'react-native';
import { colors, typography } from '../../theme';
import { CrownIcon, Screen } from '../../components/common';
import { getStoredTokens, clearTokens, isSessionExpired, updateLastActive } from '../../services/authStorage';
import { refreshAccessToken, authStore } from '../../services/api';

export default function SplashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const barAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();

    // Loading bar sweep
    Animated.loop(
      Animated.sequence([
        Animated.timing(barAnim, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: false }),
        Animated.timing(barAnim, { toValue: 0, duration: 0, useNativeDriver: false }),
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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount only
  }, []);

  const barWidth = barAnim.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0%', '80%', '0%'] });

  return (
    <Screen dark>
      <View style={styles.container}>
        <Animated.View style={[styles.inner, { opacity: fadeAnim }]}>
          <View style={{ flex: 1.1 }} />

          <CrownIcon size={46} color={colors.gold} />

          <Text style={styles.wordmark}>Exclusive Circle</Text>
          <Text style={styles.tagline}>A quieter kind of circle</Text>
          <Text style={styles.quote}>Make things with the few people who get you.</Text>

          <View style={{ flex: 1.4 }} />

          <View style={styles.barTrack}>
            <Animated.View style={[styles.barFill, { width: barWidth }]} />
          </View>
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark,
    alignItems: 'center',
  },
  inner: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 44,
  },
  wordmark: {
    fontFamily: typography.display,
    fontSize: 33,
    fontWeight: '500',
    color: colors.cream,
    marginTop: 20,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  tagline: {
    fontFamily: typography.body,
    marginTop: 16,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2.6,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  quote: {
    fontFamily: typography.displayItalic,
    fontStyle: 'italic',
    marginTop: 30,
    fontSize: 21,
    color: 'rgba(245,242,234,0.72)',
    lineHeight: 32,
    maxWidth: 250,
    textAlign: 'center',
  },
  barTrack: {
    width: 110,
    height: 2,
    backgroundColor: 'rgba(245,242,234,0.12)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.gold,
    borderRadius: 2,
  },
});
