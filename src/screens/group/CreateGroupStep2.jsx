// src/screens/group/CreateGroupStep2.jsx  (Quiz Builder)
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { colors, typography } from '../../theme';
import {
  BackButton, GradientButton, StepDots, CloseIcon, Screen,
} from '../../components/common';
import { createCircle, suggestQuestions } from '../../services/api';
import { reconnectSocket } from '../../services/socket';

const MAX_QUESTIONS = 8;
const OPTION_SLOTS = 4;

const blankQuestion = () => ({
  id: `q${Date.now()}${Math.random()}`,
  text: '',
  options: Array(OPTION_SLOTS).fill(''),
  correct: null,
});

// Drop empty option slots and re-map correctIndex onto what's left.
function toPayload(q) {
  const kept = q.options
    .map((text, i) => ({ text: text.trim(), i }))
    .filter(o => o.text);
  return {
    question: q.text.trim(),
    options: kept.map(o => o.text),
    correctIndex: kept.findIndex(o => o.i === q.correct),
  };
}

function validate(questions) {
  if (!questions.length) return 'Add at least one question.';
  for (let n = 0; n < questions.length; n++) {
    const p = toPayload(questions[n]);
    const label = `Question ${n + 1}`;
    if (!p.question) return `${label} needs text.`;
    if (p.options.length < 2) return `${label} needs at least 2 options.`;
    if (p.correctIndex < 0) return `${label}: tap the dot beside the answer you're looking for.`;
  }
  return null;
}

function QuestionCard({ q, index, onChange, onDeleteQuestion }) {
  const setOption = (i, text) =>
    onChange(index, { options: q.options.map((o, j) => (j === i ? text : o)) });

  return (
    <View style={styles.qCard}>
      <View style={styles.qCardHeader}>
        <Text style={styles.qNum}>QUESTION {String(index + 1).padStart(2, '0')}</Text>
        <TouchableOpacity onPress={() => onDeleteQuestion(index)} hitSlop={8}>
          <CloseIcon size={11} color="rgba(32,33,30,0.45)" />
        </TouchableOpacity>
      </View>

      {/* Question text */}
      <TextInput
        style={[styles.qInput, styles.qText]}
        value={q.text}
        onChangeText={text => onChange(index, { text })}
        placeholder="Type your question here…"
        placeholderTextColor="rgba(32,33,30,0.35)"
        multiline
      />

      <View style={styles.optList}>
        {q.options.map((opt, i) => (
          <View key={i} style={styles.optRow}>
            <TouchableOpacity onPress={() => onChange(index, { correct: i })} hitSlop={6}>
              <View style={[styles.optDot, q.correct === i && styles.optDotSel]}>
                {q.correct === i && <View style={styles.optDotFill} />}
              </View>
            </TouchableOpacity>
            <TextInput
              style={styles.optText}
              value={opt}
              onChangeText={text => setOption(i, text)}
              placeholder={`Option ${String.fromCharCode(65 + i)}${i >= 2 ? ' (optional)' : ''}`}
              placeholderTextColor="rgba(32,33,30,0.35)"
            />
          </View>
        ))}
      </View>

      <Text style={styles.optHint}>
        2 to 4 options. Tap the dot beside the right answer — only you can see it.
      </Text>
    </View>
  );
}

export default function CreateGroupStep2({ navigation, route }) {
  const draft = route?.params?.draft ?? {};
  const [questions, setQuestions] = useState([blankQuestion()]);
  const [suggesting, setSuggesting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const updateQuestion = (idx, patch) =>
    setQuestions(qs => qs.map((q, i) => (i === idx ? { ...q, ...patch } : q)));

  const deleteQuestion = idx =>
    setQuestions(qs => qs.filter((_, i) => i !== idx));

  const addQuestion = () => {
    if (questions.length >= MAX_QUESTIONS) return;
    setQuestions(qs => [...qs, blankQuestion()]);
  };

  const suggest = async () => {
    const room = MAX_QUESTIONS - questions.filter(q => q.text.trim()).length;
    if (room <= 0) return;
    setSuggesting(true);
    try {
      const list = await suggestQuestions({
        topic: draft.name,
        interests: draft.interestNames,
        count: Math.min(5, room),
      });
      const suggested = (list ?? []).map(s => ({
        ...blankQuestion(),
        text: s.question,
        options: [...s.options, ...Array(OPTION_SLOTS).fill('')].slice(0, OPTION_SLOTS),
        correct: s.correctIndex,
      }));
      if (!suggested.length) {
        Alert.alert('No suggestions', 'Try again, or write your own.');
        return;
      }
      // Replace untouched blank cards, keep anything the creator already wrote.
      setQuestions(qs => [...qs.filter(q => q.text.trim()), ...suggested].slice(0, MAX_QUESTIONS));
    } catch (e) {
      Alert.alert('Suggestions unavailable', e.message);
    } finally {
      setSuggesting(false);
    }
  };

  const submit = async () => {
    const problem = validate(questions);
    if (problem) {
      Alert.alert('Almost there', problem);
      return;
    }
    setSubmitting(true);
    try {
      const circle = await createCircle({
        name: draft.name,
        description: draft.description,
        photo: draft.photo,
        interestIds: draft.interestIds,
        questions: questions.map(toPayload),
      });
      reconnectSocket(); // join the new circle's chat room
      navigation?.reset?.({
        index: 1,
        routes: [
          { name: 'Main' },
          { name: 'GroupChat', params: { circleId: circle.id, groupName: circle.name } },
        ],
      });
    } catch (e) {
      Alert.alert('Could not create circle', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <BackButton onPress={() => navigation?.goBack()} />
            <StepDots count={2} activeIndex={1} style={styles.stepDots} />
            <Text style={styles.stepCount}>2 / 2</Text>
          </View>

          <Text style={styles.eyebrow}>{draft.name ?? 'New circle'}</Text>
          <Text style={styles.title}>Write the quiz.</Text>
          <Text style={styles.sub}>
            Personal taste, not trivia. For each question, mark the one answer you're looking for.
          </Text>

          <TouchableOpacity style={styles.aiBtn} onPress={suggest} disabled={suggesting}>
            {suggesting
              ? <ActivityIndicator color={colors.goldText} />
              : <Text style={styles.aiBtnText}>✦ Suggest questions with AI</Text>}
          </TouchableOpacity>

          {questions.map((q, i) => (
            <QuestionCard key={q.id} q={q} index={i} onChange={updateQuestion} onDeleteQuestion={deleteQuestion} />
          ))}

          {/* Add question CTA */}
          <TouchableOpacity style={styles.addBtn} onPress={addQuestion}>
            <Text style={styles.addBtnText}>+ Add question · {questions.length} of {MAX_QUESTIONS}</Text>
          </TouchableOpacity>

          {submitting ? (
            <ActivityIndicator color={colors.gold} style={styles.submitting} />
          ) : (
            <GradientButton title="Open the circle" onPress={submit} style={styles.submitBtn} />
          )}
        </ScrollView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  inner: { padding: 28, paddingTop: 12, paddingBottom: 30 },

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

  aiBtn: {
    paddingVertical: 12,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: 'rgba(199,162,76,0.08)',
    alignItems: 'center',
    marginBottom: 16,
  },
  aiBtnText: { fontFamily: typography.body, fontSize: 12.5, fontWeight: '600', color: colors.goldText },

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
  optText: {
    fontFamily: typography.body, flex: 1, fontSize: 13.5, color: colors.ink,
    paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(32,33,30,0.08)',
  },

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

  submitBtn: { marginBottom: 32 },
  submitting: { paddingVertical: 16, marginBottom: 32 },
});
