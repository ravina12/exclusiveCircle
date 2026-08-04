// src/screens/group/CreateGroupStep2.jsx  (Quiz Builder)
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { colors, typography } from '../../theme';
import {
  BackButton, GradientButton, StepDots, CloseIcon,
} from '../../components/common';

const INITIAL_QUESTIONS = [
  {
    id: 'q1',
    text: 'Who won the 2023 Premier League title?',
    options: ['Arsenal', 'Manchester City', 'Liverpool', 'Chelsea'],
    correct: 1,
  },
  {
    id: 'q2',
    text: '',
    options: ['Option A', 'Option B', 'Option C', 'Option D'],
    correct: null,
  },
];

function QuestionCard({ q, index, onSetCorrect, onDeleteQuestion }) {
  const isEmpty = !q.text;

  return (
    <View style={styles.qCard}>
      <View style={styles.qCardHeader}>
        <Text style={styles.qNum}>QUESTION {String(index + 1).padStart(2, '0')}</Text>
        <TouchableOpacity onPress={() => onDeleteQuestion(index)} hitSlop={8}>
          <CloseIcon size={11} color="rgba(32,33,30,0.45)" />
        </TouchableOpacity>
      </View>

      {/* Question text */}
      <View style={styles.qInput}>
        <Text style={isEmpty ? styles.qPlaceholder : styles.qText}>
          {isEmpty ? 'Type your question here…' : q.text}
        </Text>
      </View>

      <View style={styles.optList}>
        {q.options.map((opt, i) => (
          <TouchableOpacity
            key={i}
            style={styles.optRow}
            onPress={() => onSetCorrect(index, i)}
          >
            <View style={[styles.optDot, q.correct === i && styles.optDotSel]}>
              {q.correct === i && <View style={styles.optDotFill} />}
            </View>
            <Text style={[styles.optText, isEmpty && styles.optTextEmpty]}>
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.optHint}>
        2 to 4 options. Tap the dot beside the right answer — only you can see it.
      </Text>
    </View>
  );
}

export default function CreateGroupStep2({ navigation }) {
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);

  const setCorrect = (qIdx, optIdx) => {
    setQuestions(qs =>
      qs.map((q, i) => i === qIdx ? { ...q, correct: optIdx } : q)
    );
  };

  const deleteQuestion = (idx) =>
    setQuestions(qs => qs.filter((_, i) => i !== idx));

  const addQuestion = () => {
    if (questions.length >= 8) return;
    setQuestions(qs => [...qs, {
      id: `q${Date.now()}`,
      text: '',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correct: null,
    }]);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.inner} bounces={false}>
        <View style={styles.header}>
          <BackButton onPress={() => navigation?.goBack()} />
          <StepDots count={4} activeIndex={1} style={styles.stepDots} />
          <Text style={styles.stepCount}>2 / 4</Text>
        </View>

        <Text style={styles.eyebrow}>Premier League Nerds</Text>
        <Text style={styles.title}>Write the quiz.</Text>
        <Text style={styles.sub}>
          Personal taste, not trivia. For each question, mark the one answer you're looking for.
        </Text>

        {questions.map((q, i) => (
          <QuestionCard key={q.id} q={q} index={i} onSetCorrect={setCorrect} onDeleteQuestion={deleteQuestion} />
        ))}

        {/* Add question CTA */}
        <TouchableOpacity style={styles.addBtn} onPress={addQuestion}>
          <Text style={styles.addBtnText}>+ Add question · {questions.length} of 8</Text>
        </TouchableOpacity>

        <GradientButton
          title="Open the circle"
          onPress={() => navigation?.goBack()}
          style={{ marginBottom: 32 }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  inner: { padding: 28, paddingTop: 56, paddingBottom: 30 },

  header: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 36 },
  stepDots: { flex: 1 },
  stepCount: { fontFamily: typography.body, fontSize: 12, fontWeight: '600', color: 'rgba(32,33,30,0.45)' },

  eyebrow: {
    fontFamily: typography.body,
    fontSize: 10.5, fontWeight: '600', letterSpacing: 2.4,
    textTransform: 'uppercase', color: colors.gold, marginTop: 30,
  },
  title: { fontFamily: typography.display, fontSize: 26, fontWeight: '500', color: colors.ink, marginTop: 6 },
  sub: { fontFamily: typography.body, fontSize: 13, color: 'rgba(32,33,30,0.5)', lineHeight: 20, marginTop: 6, marginBottom: 20 },

  qCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#20211E', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 1,
  },
  qCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  qNum: { fontFamily: typography.body, fontSize: 10, fontWeight: '600', letterSpacing: 1.2, color: colors.gold },
  qInput: {
    backgroundColor: colors.bg,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.1)',
    borderRadius: 11,
    paddingHorizontal: 14, paddingVertical: 11,
    marginBottom: 12,
  },
  qText: { fontFamily: typography.body, fontSize: 14, color: colors.ink },
  qPlaceholder: { fontFamily: typography.body, fontSize: 14, color: 'rgba(32,33,30,0.35)' },

  optList: { gap: 8 },
  optRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optDot: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: 'rgba(32,33,30,0.2)',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  optDotSel: { borderColor: colors.gold },
  optDotFill: { width: 11, height: 11, borderRadius: 5.5, backgroundColor: colors.gold },
  optText: { fontFamily: typography.body, flex: 1, fontSize: 13.5, color: colors.ink },
  optTextEmpty: { color: 'rgba(32,33,30,0.35)' },

  optHint: { fontFamily: typography.body, fontSize: 11, color: 'rgba(32,33,30,0.4)', marginTop: 8 },

  addBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.2)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  addBtnText: { fontFamily: typography.body, fontSize: 12.5, fontWeight: '600', color: 'rgba(32,33,30,0.55)' },
});
