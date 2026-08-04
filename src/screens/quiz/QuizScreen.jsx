// src/screens/quiz/QuizScreen.jsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';
import { colors, typography } from '../../theme';
import { BackButton, GradientButton } from '../../components/common';

const QUESTIONS = [
  {
    id: 'q1',
    text: 'Which club holds the most PL titles?',
    options: ['Arsenal FC', 'Manchester United', 'Manchester City', 'Liverpool FC'],
    correct: 1,
  },
];

export default function QuizScreen({ navigation, route }) {
  const groupName = route?.params?.groupName ?? 'Premier League Nerds';
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(1); // pre-selected for static demo

  const q = QUESTIONS[0];
  const keys = ['A', 'B', 'C', 'D'];
  const totalQ = 5;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <BackButton onPress={() => navigation?.goBack()} />
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${((currentQ + 1) / totalQ) * 100}%` }]} />
        </View>
        <Text style={styles.qCounter}>{currentQ + 1} / {totalQ}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.inner} bounces={false}>
        <Text style={styles.eyebrow}>{groupName}</Text>
        <Text style={styles.question}>{q.text}</Text>

        <View style={styles.options}>
          {q.options.map((opt, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.optRow, selected === i && styles.optRowSelected]}
              onPress={() => setSelected(i)}
              activeOpacity={0.85}
            >
              <View style={[styles.optKey, selected === i && styles.optKeySelected]}>
                <Text style={[styles.optKeyText, selected === i && styles.optKeyTextSel]}>
                  {keys[i]}
                </Text>
              </View>
              <Text style={styles.optText}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <GradientButton
          title="Continue"
          onPress={() => navigation?.goBack()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 24,
    paddingTop: 66,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(32,33,30,0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.gold,
    borderRadius: 999,
  },
  qCounter: { fontFamily: typography.body, fontSize: 13, fontWeight: '600', color: 'rgba(32,33,30,0.55)' },

  inner: { padding: 24, paddingTop: 34 },

  eyebrow: {
    fontFamily: typography.body,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.gold,
  },

  question: {
    fontFamily: typography.display,
    fontSize: 25,
    fontWeight: '500',
    color: colors.ink,
    lineHeight: 32,
    marginTop: 10,
  },

  options: { gap: 11, marginTop: 26 },
  optRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 15,
    borderWidth: 2,
    borderColor: 'rgba(32,33,30,0.1)',
  },
  optRowSelected: {
    borderColor: colors.gold,
  },
  optKey: {
    width: 30, height: 30, borderRadius: 10,
    backgroundColor: 'rgba(32,33,30,0.06)',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  optKeySelected: { backgroundColor: colors.gold },
  optKeyText: { fontFamily: typography.body, fontSize: 13, fontWeight: '600', color: 'rgba(32,33,30,0.5)' },
  optKeyTextSel: { color: colors.dark },
  optText: { fontFamily: typography.body, flex: 1, fontSize: 14.5, fontWeight: '500', color: colors.ink, lineHeight: 20 },

  footer: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    paddingTop: 12,
  },
});
