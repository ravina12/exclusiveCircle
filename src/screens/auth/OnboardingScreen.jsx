// src/screens/auth/OnboardingScreen.jsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../theme';
import { CrownIcon, Screen } from '../../components/common';

export default function OnboardingScreen({ navigation }) {
  const goTo = method => navigation?.navigate?.('OTPVerify', { method });

  return (
    <Screen dark>
      <View style={styles.container}>
        <View style={{ flex: 1.1 }} />

        <CrownIcon size={46} color={colors.gold} />
        <Text style={styles.wordmark}>Exclusive Circle</Text>
        <Text style={styles.tagline}>A quieter kind of circle</Text>
        <Text style={styles.quote}>Quiz-gated circles of eight. Earn your spot.</Text>

        <View style={{ flex: 1.4 }} />

        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={() => goTo('phone')}
          activeOpacity={0.85}
        >
          <Text style={styles.btnPrimaryText}>Continue with Phone</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={() => goTo('email')}
          activeOpacity={0.85}
        >
          <Text style={styles.btnSecondaryText}>Continue with Email</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => goTo('phone')} style={styles.signinRow}>
          <Text style={styles.signinText}>Already a member? Sign in</Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark,
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 24,
    paddingTop: 16,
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
    maxWidth: 260,
    textAlign: 'center',
  },

  btnPrimary: {
    width: '100%',
    backgroundColor: colors.gold,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  btnPrimaryText: {
    fontFamily: typography.body,
    color: colors.dark,
    fontWeight: '600',
    fontSize: 15,
  },

  btnSecondary: {
    width: '100%',
    marginTop: 12,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(245,242,234,0.2)',
    alignItems: 'center',
  },
  btnSecondaryText: {
    fontFamily: typography.body,
    color: 'rgba(245,242,234,0.8)',
    fontWeight: '600',
    fontSize: 14,
  },

  signinRow: { marginTop: 18, padding: 6 },
  signinText: {
    fontFamily: typography.body,
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(245,242,234,0.55)',
  },
});
