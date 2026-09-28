// src/screens/quiz/QuizScreen.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { colors, typography } from '../../theme';
import { BackButton, GradientButton, OutlineButton, Screen } from '../../components/common';
import { getCircleQuestions, applyToCircle } from '../../services/api';
import { reconnectSocket } from '../../services/socket';

const KEYS = ['A', 'B', 'C', 'D'];

export default function QuizScreen({ navigation, route }) {
  const circleId = route?.params?.circleId;
  const groupName = route?.params?.groupName ?? 'Circle';

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({}); // questionId → selectedIndex
  const [currentQ, setCurrentQ] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null); // { message, alreadyMember }

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = await getCircleQuestions(circleId);
      setQuestions(qs ?? []);
      setAnswers({});
      setCurrentQ(0);
    } catch (e) {
      setError({ message: e.message, alreadyMember: e.status === 409 && /already a member/i.test(e.message) });
    } finally {
      setLoading(false);
    }
  }, [circleId]);

  useEffect(() => { load(); }, [load]);

  const openChat = () => navigation?.replace?.('GroupChat', { circleId, groupName });

  const q = questions[currentQ];
  const selected = q ? answers[q.id] : undefined;
  const isLast = currentQ === questions.length - 1;

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await applyToCircle(
        circleId,
        questions.map(x => ({ questionId: x.id, selectedIndex: answers[x.id] })),
      );
      if (res?.result === 'joined') {
        reconnectSocket(); // join the new circle's chat room
        Alert.alert('Welcome in', `You scored ${res.score}/${questions.length}. You're now part of ${groupName}.`, [
          { text: 'Open chat', onPress: openChat },
        ]);
      } else if (res?.result === 'failed') {
        Alert.alert(
          'Not quite',
          `You scored ${res.score} — you need ${res.passMark}. ${res.triesLeft} ${res.triesLeft === 1 ? 'try' : 'tries'} left.`,
          [{ text: 'Try again', onPress: () => { setAnswers({}); setCurrentQ(0); } }],
        );
      } else if (res?.result === 'cooldown') {
        const until = res.cooldownEndsAt ? new Date(res.cooldownEndsAt).toLocaleString() : 'later';
        Alert.alert('Out of tries', `You can try again after ${until}.`, [
          { text: 'OK', onPress: () => navigation?.goBack() },
        ]);
      }
    } catch (e) {
      Alert.alert('Could not submit', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const onContinue = () => {
    if (selected === undefined) return;
    if (isLast) submit();
    else setCurrentQ(i => i + 1);
  };

  const onBack = () => {
    if (currentQ > 0) setCurrentQ(i => i - 1);
    else navigation?.goBack();
  };

  const total = questions.length || 1;

  return (
    <Screen>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <BackButton onPress={onBack} />
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${((currentQ + 1) / total) * 100}%` }]} />
          </View>
          <Text style={styles.qCounter}>{questions.length ? `${currentQ + 1} / ${questions.length}` : ''}</Text>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.gold} style={styles.state} />
        ) : error ? (
          <View style={styles.state}>
            <Text style={styles.eyebrow}>{groupName}</Text>
            <Text style={styles.stateText}>{error.message}</Text>
            {error.alreadyMember ? (
              <GradientButton title="Open chat" onPress={openChat} style={styles.stateBtn} />
            ) : (
              <OutlineButton title="Go back" onPress={() => navigation?.goBack()} style={styles.stateBtn} />
            )}
          </View>
        ) : (
          <>
            <ScrollView contentContainerStyle={styles.inner} bounces={false}>
              <Text style={styles.eyebrow}>{groupName}</Text>
              <Text style={styles.question}>{q?.question}</Text>

              <View style={styles.options}>
                {q?.options.map((opt, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[styles.optRow, selected === i && styles.optRowSelected]}
                    onPress={() => setAnswers(a => ({ ...a, [q.id]: i }))}
                    activeOpacity={0.85}
                  >
                    <View style={[styles.optKey, selected === i && styles.optKeySelected]}>
                      <Text style={[styles.optKeyText, selected === i && styles.optKeyTextSel]}>
                        {KEYS[i]}
                      </Text>
                    </View>
                    <Text style={styles.optText}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
              {submitting ? (
                <ActivityIndicator color={colors.gold} style={styles.submitting} />
              ) : (
                <GradientButton
                  title={isLast ? 'Submit answers' : 'Continue'}
                  onPress={onContinue}
                  disabled={selected === undefined}
                />
              )}
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 24,
    paddingTop: 22,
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

  state: { flex: 1, padding: 24, paddingTop: 34 },
  stateText: {
    fontFamily: typography.display,
    fontSize: 22,
    color: colors.ink,
    lineHeight: 30,
    marginTop: 10,
  },
  stateBtn: { marginTop: 24 },
  submitting: { paddingVertical: 16 },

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
    paddingBottom: 12,
    paddingTop: 12,
  },
});
