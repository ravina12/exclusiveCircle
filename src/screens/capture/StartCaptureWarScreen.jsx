// src/screens/capture/StartCaptureWarScreen.jsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { colors, typography } from '../../theme';
import { BackButton, GradientButton, CrownIcon, RadialGlow, Screen } from '../../components/common';

export default function StartCaptureWarScreen({ navigation }) {
  const [prompt, setPrompt]     = useState('');
  const [launched, setLaunched] = useState(false);

  const handleLaunch = () => {
    if (!prompt.trim()) return;
    setLaunched(true);
    setTimeout(() => navigation?.navigate('CaptureWar'), 1200);
  };

  return (
    <Screen dark>
      <View style={s.root}>
        <RadialGlow width={360} height={360} style={s.glow} />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

          <View style={s.header}>
            <BackButton dark onPress={() => navigation?.goBack()} />
            <Text style={s.eyebrow}>Set the prompt</Text>
            <View style={{ width: 36 }} />
          </View>

          {/* Hero */}
          <View style={s.hero}>
            <CrownIcon size={40} />
            <Text style={s.heroTitle}>Start a Capture War</Text>
            <Text style={s.heroSub}>Challenge your circle to a 48-hour photo battle</Text>
          </View>

          {/* Prompt field */}
          <View style={s.fieldGroup}>
            <Text style={s.fieldLabel}>CHALLENGE PROMPT</Text>
            <View style={[s.promptBox, prompt.length > 0 && s.promptBoxActive]}>
              <TextInput
                style={s.promptInput}
                placeholder="e.g. Best sunset you saw today…"
                placeholderTextColor="rgba(245,242,234,0.3)"
                value={prompt}
                onChangeText={setPrompt}
                multiline
                maxLength={120}
              />
              <Text style={s.counter}>{prompt.length}/120</Text>
            </View>
          </View>

          {/* Timeline */}
          <View style={s.card}>
            <Text style={s.cardTitle}>WAR TIMELINE</Text>
            <View style={s.timelineItem}>
              <View style={[s.dot, { backgroundColor: colors.gold }]} />
              <View style={s.timelineText}>
                <Text style={s.timelinePhase}>PHASE 1 · UPLOAD</Text>
                <Text style={s.timelineDesc}>Members upload one photo · 24 hours</Text>
              </View>
            </View>
            <View style={s.timelineConnector} />
            <View style={s.timelineItem}>
              <View style={[s.dot, { backgroundColor: colors.teal }]} />
              <View style={s.timelineText}>
                <Text style={[s.timelinePhase, { color: colors.teal }]}>PHASE 2 · VOTING</Text>
                <Text style={s.timelineDesc}>Circle votes on submissions · 24 hours</Text>
              </View>
            </View>
            <View style={s.timelineConnector} />
            <View style={s.timelineItem}>
              <View style={[s.dot, { backgroundColor: colors.cream }]} />
              <View style={s.timelineText}>
                <Text style={[s.timelinePhase, { color: colors.cream }]}>PHASE 3 · RESULTS</Text>
                <Text style={s.timelineDesc}>Winner announced · AP awarded</Text>
              </View>
            </View>
          </View>

          {/* Rules */}
          <View style={s.card}>
            <Text style={s.cardTitle}>RULES</Text>
            {[
              'Each member submits one photo only',
              'Uploads are hidden until voting begins',
              'You cannot vote for your own capture',
              'Winner earns +10 Activity Points',
              'Only one active war per circle at a time',
            ].map((rule, i) => (
              <View key={i} style={s.ruleRow}>
                <View style={s.ruleDot} />
                <Text style={s.ruleText}>{rule}</Text>
              </View>
            ))}
          </View>

          {/* Launch */}
          {launched ? (
            <View style={s.launchingCard}>
              <Text style={s.launchingText}>Launching war…</Text>
            </View>
          ) : (
            <GradientButton
              title="Launch war"
              onPress={handleLaunch}
              disabled={!prompt.trim()}
            />
          )}
          <Text style={s.launchHint}>Circle members will be notified immediately</Text>

        </ScrollView>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.dark },
  glow:   { position: 'absolute', top: -90, left: '50%', marginLeft: -180 },
  scroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 34, gap: 20 },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: {
    fontFamily: typography.body,
    fontSize: 10.5, fontWeight: '600', letterSpacing: 2.2,
    textTransform: 'uppercase', color: colors.gold,
  },

  hero:       { alignItems: 'center', gap: 10, marginTop: 6 },
  heroTitle: { fontFamily: typography.display, fontSize: 24, color: colors.cream, fontWeight: '500', textAlign: 'center', marginTop: 6 },
  heroSub:   { fontFamily: typography.body, fontSize: 13.5, color: 'rgba(245,242,234,0.6)', textAlign: 'center' },

  fieldGroup: { gap: 8 },
  fieldLabel: { fontFamily: typography.body, fontSize: 11, fontWeight: '600', letterSpacing: 1.6, color: 'rgba(245,242,234,0.55)' },
  promptBox: {
    backgroundColor: 'rgba(245,242,234,0.06)',
    borderWidth: 1.5, borderColor: 'rgba(199,162,76,0.25)',
    borderRadius: 14, padding: 14, gap: 8,
  },
  promptBoxActive: { borderColor: 'rgba(199,162,76,0.6)' },
  promptInput: {
    fontFamily: typography.body,
    color: colors.cream, fontSize: 14, lineHeight: 22,
    minHeight: 70, textAlignVertical: 'top',
  },
  counter: { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.4)', textAlign: 'right' },

  card: {
    backgroundColor: colors.darkSheet, borderRadius: 16,
    borderWidth: 1, borderColor: 'rgba(245,242,234,0.08)', padding: 16,
  },
  cardTitle: { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.45)', letterSpacing: 2, marginBottom: 14 },

  timelineItem:      { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  dot:               { width: 10, height: 10, borderRadius: 5, marginTop: 3, flexShrink: 0 },
  timelineText:      { flex: 1, gap: 2, paddingBottom: 2 },
  timelinePhase:     { fontFamily: typography.body, fontSize: 9, color: colors.gold, letterSpacing: 1.5 },
  timelineDesc:      { fontFamily: typography.body, fontSize: 12, color: colors.cream },
  timelineConnector: { width: 1.5, height: 14, backgroundColor: 'rgba(245,242,234,0.15)', marginLeft: 4, marginVertical: 4 },

  ruleRow:  { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 8 },
  ruleDot:  { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.gold, marginTop: 7 },
  ruleText: { fontFamily: typography.body, fontSize: 12, color: colors.cream, flex: 1 },

  launchingCard: {
    height: 56, backgroundColor: 'rgba(245,242,234,0.06)',
    borderRadius: 14, borderWidth: 1, borderColor: colors.gold,
    alignItems: 'center', justifyContent: 'center',
  },
  launchingText: { fontFamily: typography.body, fontSize: 14, color: colors.gold, letterSpacing: 2 },
  launchHint:    { fontFamily: typography.body, textAlign: 'center', fontSize: 9, color: 'rgba(245,242,234,0.4)', letterSpacing: 0.5 },
});
