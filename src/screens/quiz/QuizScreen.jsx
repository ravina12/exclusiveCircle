// src/screens/quiz/QuizScreen.jsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
} from 'react-native';
import { colors, spacing, radius } from '../../theme';
import { MonoText, GradientButton, FakeStatusBar } from '../../components/common';

const QUESTIONS = [
  {
    id: 'q1',
    text: 'Which club holds the most PL titles?',
    options: ['Arsenal FC', 'Manchester United', 'Manchester City', 'Liverpool FC'],
    difficulty: 'Medium',
    correct: 1,
  },
];

export default function QuizScreen({ navigation, route }) {
  const groupName = route?.params?.groupName ?? 'Premier League Nerds';
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(1); // pre-selected for static demo

  const q = QUESTIONS[0];
  const letters = ['A', 'B', 'C', 'D'];
  const totalQ = 8;
  const attemptNum = 1;

  return (
    <View style={styles.container}>
      <FakeStatusBar />

      {/* Progress header */}
      <View style={styles.progressHeader}>
        <View style={styles.progressMeta}>
          <MonoText style={styles.qCounter}>Q {currentQ + 1} of {totalQ}</MonoText>
          <View style={styles.attemptPill}>
            <MonoText style={styles.attemptText}>Attempt {attemptNum}/3</MonoText>
          </View>
        </View>
        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${((currentQ + 1) / totalQ) * 100}%` }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.inner} bounces={false}>
        {/* Group tag */}
        <View style={styles.groupTag}>
          <MonoText style={styles.groupTagText}>⚽ {groupName}</MonoText>
        </View>

        {/* Question */}
        <Text style={styles.question}>{q.text}</Text>

        {/* Options */}
        <View style={styles.options}>
          {q.options.map((opt, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.optRow, selected === i && styles.optRowSelected]}
              onPress={() => setSelected(i)}
              activeOpacity={0.8}
            >
              <View style={[styles.optLetter, selected === i && styles.optLetterSelected]}>
                <MonoText style={[styles.optLetterText, selected === i && styles.optLetterTextSel]}>
                  {letters[i]}
                </MonoText>
              </View>
              <Text style={[styles.optText, selected === i && styles.optTextSel]}>{opt}</Text>
              {selected === i && <View style={styles.selectedDot} />}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <MonoText style={styles.difficultyLabel}>● {q.difficulty}</MonoText>
        <TouchableOpacity
          style={styles.nextBtn}
          onPress={() => navigation?.goBack()}
          activeOpacity={0.85}
        >
          <Text style={styles.nextBtnText}>NEXT →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  progressHeader: {
    paddingHorizontal: 22,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  qCounter: { fontSize: 11, color: colors.muted },
  attemptPill: {
    backgroundColor: colors.bg3,
    borderWidth: 1,
    borderColor: colors.border2,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  attemptText: { fontSize: 9, color: colors.rose },
  progressTrack: {
    height: 3,
    backgroundColor: colors.bg4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.rose,
    borderRadius: 2,
  },

  inner: { padding: 22, paddingTop: 20 },

  groupTag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.roseDim,
    borderWidth: 1,
    borderColor: colors.border2,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 18,
  },
  groupTagText: { fontSize: 11, color: colors.rose },

  question: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 30,
    marginBottom: 24,
  },

  options: { gap: 10 },
  optRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.bg2,
    borderRadius: 10,
    padding: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optRowSelected: {
    borderColor: colors.rose,
    backgroundColor: colors.roseDim,
  },
  optLetter: {
    width: 22, height: 22, borderRadius: 7,
    backgroundColor: colors.bg4,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border,
    flexShrink: 0,
  },
  optLetterSelected: {
    backgroundColor: colors.rose,
    borderColor: colors.rose,
  },
  optLetterText: { fontSize: 10, color: colors.muted },
  optLetterTextSel: { color: colors.black },
  optText: { flex: 1, fontSize: 12, color: colors.white },
  optTextSel: { color: colors.white, fontWeight: '500' },
  selectedDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.rose, flexShrink: 0,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingBottom: 28,
    paddingTop: 12,
  },
  difficultyLabel: { fontSize: 11, color: colors.rose },
  nextBtn: {
    backgroundColor: colors.rose,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: radius.lg,
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  nextBtnText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 2,
    color: colors.black,
  },
});
