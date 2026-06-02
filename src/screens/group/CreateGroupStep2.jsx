// src/screens/group/CreateGroupStep2.jsx  (Quiz Builder)
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { colors, spacing, radius } from '../../theme';
import {
  BackButton, GradientButton, MonoText, FakeStatusBar,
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
  const letters = ['A', 'B', 'C', 'D'];
  const isEmpty = !q.text;

  return (
    <View style={styles.qCard}>
      <View style={styles.qCardHeader}>
        <MonoText style={styles.qNum}>Q {String(index + 1).padStart(2, '0')}</MonoText>
        <TouchableOpacity onPress={() => onDeleteQuestion(index)}>
          <Text style={styles.qDel}>🗑</Text>
        </TouchableOpacity>
      </View>

      {/* Question text */}
      <View style={[styles.qInput, isEmpty && styles.qInputEmpty]}>
        <Text style={isEmpty ? styles.qPlaceholder : styles.qText}>
          {isEmpty ? 'Type your question here...' : q.text}
        </Text>
      </View>

      <MonoText style={styles.optsLabel}>Options — tap ✓ to mark correct</MonoText>

      {q.options.map((opt, i) => (
        <TouchableOpacity
          key={i}
          style={[styles.optRow, q.correct === i && styles.optRowCorrect]}
          onPress={() => onSetCorrect(index, i)}
        >
          <View style={[styles.optLetter, q.correct === i && styles.optLetterCorrect]}>
            <MonoText style={[styles.optLetterText, q.correct === i && styles.optLetterTextCorrect]}>
              {letters[i]}
            </MonoText>
          </View>
          <Text style={[styles.optText, isEmpty && styles.optTextEmpty]}>
            {opt}
          </Text>
          {q.correct === i && (
            <Text style={styles.correctTick}>✓</Text>
          )}
        </TouchableOpacity>
      ))}

      <MonoText style={styles.optHint}>
        {q.correct !== null ? '✓ = Correct answer' : 'Tap an option to mark as correct'}
      </MonoText>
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
      <FakeStatusBar />
      <ScrollView contentContainerStyle={styles.inner} bounces={false}>
        <BackButton onPress={() => navigation?.goBack()} />

        {/* Step progress */}
        <View style={styles.steps}>
          <View style={[styles.step, styles.stepDone]} />
          <View style={[styles.step, styles.stepActive]} />
          <View style={[styles.step, styles.stepIdle]} />
          <View style={[styles.step, styles.stepIdle]} />
        </View>

        <Text style={styles.title}>Quiz{'\n'}<Text style={styles.accent}>Builder.</Text></Text>
        <Text style={styles.sub}>Step 2 of 4 — Add 8 questions. Mark one correct answer each.</Text>

        {questions.map((q, i) => (
          <QuestionCard key={q.id} q={q} index={i} onSetCorrect={setCorrect} onDeleteQuestion={deleteQuestion} />
        ))}

        {/* Add question CTA */}
        <TouchableOpacity style={styles.addBtn} onPress={addQuestion}>
          <MonoText style={styles.addBtnText}>＋ ADD QUESTION ({questions.length}/8)</MonoText>
        </TouchableOpacity>

        <GradientButton
          title="NEXT: REVIEW →"
          onPress={() => navigation?.goBack()}
          style={{ marginBottom: 32 }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  inner: { padding: spacing.xxl, paddingTop: spacing.xxxl },
  steps: { flexDirection: 'row', gap: 5, marginBottom: 24 },
  step: { flex: 1, height: 3, borderRadius: 2 },
  stepDone:   { backgroundColor: colors.rose },
  stepActive: { backgroundColor: colors.rose2, shadowColor: colors.rose, shadowOffset:{width:0,height:0}, shadowOpacity:0.4, shadowRadius:5, elevation:3 },
  stepIdle:   { backgroundColor: colors.bg4 },
  title: { fontSize: 38, fontWeight: '700', color: colors.white, marginBottom: 4 },
  accent: { color: colors.rose },
  sub: { fontSize: 12, color: colors.muted, marginBottom: 24 },

  qCard: {
    backgroundColor: colors.bg3,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  qCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  qNum: { fontSize: 10, color: colors.rose, letterSpacing: 1 },
  qDel: { fontSize: 12, color: colors.muted },
  qInput: {
    backgroundColor: colors.bg2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  qInputEmpty: {},
  qText: { fontSize: 12, color: colors.white },
  qPlaceholder: { fontSize: 12, color: colors.muted2 },
  optsLabel: {
    fontSize: 9,
    letterSpacing: 2,
    color: colors.muted,
    textTransform: 'uppercase',
    marginBottom: 7,
  },
  optRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.bg2,
    borderRadius: 10,
    padding: 8,
    paddingHorizontal: 10,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optRowCorrect: {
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
  optLetterCorrect: {
    backgroundColor: colors.rose,
    borderColor: colors.rose,
  },
  optLetterText: { fontSize: 10, color: colors.muted },
  optLetterTextCorrect: { color: colors.black },
  optText: { flex: 1, fontSize: 12, color: colors.white },
  optTextEmpty: { color: colors.muted2 },
  correctTick: { color: colors.rose, fontSize: 14 },
  optHint: {
    fontSize: 10, color: colors.muted2,
    textAlign: 'right', marginTop: -3, marginBottom: 0,
  },

  addBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: colors.roseDim,
    borderWidth: 1.5,
    borderColor: colors.border2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  addBtnText: { fontSize: 11, letterSpacing: 1, color: colors.rose },
});
