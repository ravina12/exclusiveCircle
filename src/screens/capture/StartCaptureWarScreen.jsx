// src/screens/capture/StartCaptureWarScreen.jsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { colors, radius } from '../../theme';
import { MonoText, GradientButton, FieldLabel } from '../../components/common';

const GOLD = '#E8B84B';

export default function StartCaptureWarScreen({ navigation }) {
  const [prompt, setPrompt]     = useState('');
  const [launched, setLaunched] = useState(false);

  const handleLaunch = () => {
    if (!prompt.trim()) return;
    setLaunched(true);
    setTimeout(() => navigation?.navigate('CaptureWar'), 1200);
  };

  return (
    <View style={s.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* Back */}
        <TouchableOpacity onPress={() => navigation?.goBack()} style={s.backBtn}>
          <Text style={s.backText}>←</Text>
        </TouchableOpacity>

        {/* Hero */}
        <View style={s.hero}>
          <View style={s.heroIconBox}>
            <Text style={s.heroIcon}>⚔</Text>
          </View>
          <Text style={s.heroTitle}>Start a Capture War</Text>
          <Text style={s.heroSub}>Challenge your circle to a 48-hour photo battle</Text>
        </View>

        {/* Prompt field */}
        <View style={s.fieldGroup}>
          <FieldLabel>CHALLENGE PROMPT</FieldLabel>
          <View style={[s.promptBox, prompt.length > 0 && s.promptBoxActive]}>
            <TextInput
              style={s.promptInput}
              placeholder="e.g. Best sunset you saw today..."
              placeholderTextColor={colors.muted2}
              value={prompt}
              onChangeText={setPrompt}
              multiline
              maxLength={120}
            />
            <MonoText style={s.counter}>{prompt.length}/120</MonoText>
          </View>
        </View>

        {/* Timeline */}
        <View style={s.card}>
          <MonoText style={s.cardTitle}>WAR TIMELINE</MonoText>
          <View style={s.timelineItem}>
            <View style={[s.dot, { backgroundColor: colors.rose }]} />
            <View style={s.timelineText}>
              <MonoText style={s.timelinePhase}>PHASE 1 · UPLOAD</MonoText>
              <Text style={s.timelineDesc}>Members upload one photo · 24 hours</Text>
            </View>
          </View>
          <View style={s.timelineConnector} />
          <View style={s.timelineItem}>
            <View style={[s.dot, { backgroundColor: GOLD }]} />
            <View style={s.timelineText}>
              <MonoText style={[s.timelinePhase, { color: GOLD }]}>PHASE 2 · VOTING</MonoText>
              <Text style={s.timelineDesc}>Circle votes on submissions · 24 hours</Text>
            </View>
          </View>
          <View style={s.timelineConnector} />
          <View style={s.timelineItem}>
            <View style={[s.dot, { backgroundColor: colors.white }]} />
            <View style={s.timelineText}>
              <MonoText style={[s.timelinePhase, { color: colors.white }]}>PHASE 3 · RESULTS</MonoText>
              <Text style={s.timelineDesc}>Winner announced · AP awarded</Text>
            </View>
          </View>
        </View>

        {/* Rules */}
        <View style={s.card}>
          <MonoText style={s.cardTitle}>RULES</MonoText>
          {[
            'Each member submits one photo only',
            'Uploads are hidden until voting begins',
            'You cannot vote for your own capture',
            'Winner earns +10 Activity Points',
            'Only one active war per circle at a time',
          ].map((rule, i) => (
            <View key={i} style={s.ruleRow}>
              <Text style={s.ruleDot}>◆</Text>
              <Text style={s.ruleText}>{rule}</Text>
            </View>
          ))}
        </View>

        {/* Launch */}
        {launched ? (
          <View style={s.launchingCard}>
            <Text style={s.launchingIcon}>⚔</Text>
            <MonoText style={s.launchingText}>LAUNCHING WAR...</MonoText>
          </View>
        ) : (
          <GradientButton
            title="⚔  LAUNCH WAR"
            onPress={handleLaunch}
            style={!prompt.trim() && s.btnDisabled}
          />
        )}
        <MonoText style={s.launchHint}>Circle members will be notified immediately</MonoText>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: 20, paddingVertical: 24, gap: 20 },

  backBtn: {
    width: 38, height: 38, backgroundColor: colors.bg3,
    borderRadius: 10, borderWidth: 1, borderColor: colors.border2,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 8,
  },
  backText: { color: colors.rose, fontSize: 18 },

  hero:       { alignItems: 'center', gap: 10 },
  heroIconBox: {
    width: 64, height: 64, borderRadius: 20,
    backgroundColor: colors.roseDim2,
    borderWidth: 1.5, borderColor: colors.rose,
    alignItems: 'center', justifyContent: 'center',
  },
  heroIcon:  { fontSize: 28 },
  heroTitle: { fontSize: 22, color: colors.white, fontWeight: '700', textAlign: 'center' },
  heroSub:   { fontSize: 13, color: colors.muted, textAlign: 'center' },

  fieldGroup: { gap: 8 },
  promptBox: {
    backgroundColor: colors.bg3,
    borderWidth: 1.5, borderColor: colors.border2,
    borderRadius: radius.md, padding: 14, gap: 8,
  },
  promptBoxActive: {
    borderColor: colors.rose,
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 4,
  },
  promptInput: {
    color: colors.white, fontSize: 14, lineHeight: 22,
    minHeight: 70, textAlignVertical: 'top',
  },
  counter: { fontSize: 9, color: colors.muted, textAlign: 'right' },

  card: {
    backgroundColor: colors.bg2, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: 16, gap: 0,
  },
  cardTitle: { fontSize: 9, color: colors.muted, letterSpacing: 2, marginBottom: 14 },

  timelineItem:      { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  dot:               { width: 10, height: 10, borderRadius: 5, marginTop: 3, flexShrink: 0 },
  timelineText:      { flex: 1, gap: 2, paddingBottom: 2 },
  timelinePhase:     { fontSize: 9, color: colors.rose, letterSpacing: 1.5 },
  timelineDesc:      { fontSize: 12, color: colors.white },
  timelineConnector: { width: 1.5, height: 14, backgroundColor: colors.border2, marginLeft: 4, marginVertical: 4 },

  ruleRow:  { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 8 },
  ruleDot:  { fontSize: 8, color: colors.rose, marginTop: 3 },
  ruleText: { fontSize: 12, color: colors.white, flex: 1 },

  btnDisabled:   { opacity: 0.4 },
  launchingCard: {
    height: 56, backgroundColor: colors.bg3,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.rose,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  launchingIcon: { fontSize: 18 },
  launchingText: { fontSize: 14, color: colors.rose, letterSpacing: 2 },
  launchHint:    { textAlign: 'center', fontSize: 9, color: colors.muted, letterSpacing: 0.5 },
});
