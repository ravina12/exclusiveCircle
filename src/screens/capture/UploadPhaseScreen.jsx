// src/screens/capture/UploadPhaseScreen.jsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors, radius, avatarGradients } from '../../theme';
import { MonoText, GradientButton } from '../../components/common';

const OTHERS_SUBMITTED = [
  { id: '2', letter: 'R', bg: avatarGradients.g2[0] },
  { id: '3', letter: 'S', bg: avatarGradients.g3[0] },
  { id: '4', letter: 'M', bg: avatarGradients.g4[0] },
];

export default function UploadPhaseScreen({ navigation }) {
  const [photoReady, setPhotoReady] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => navigation?.goBack(), 1400);
  };

  return (
    <View style={s.root}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={s.backBtn}>
          <Text style={s.backText}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <MonoText style={s.headerLabel}>📷 UPLOAD PHASE</MonoText>
          <MonoText style={s.headerTimer}>23:14:06 remaining</MonoText>
        </View>
        <View style={s.timerPill}>
          <MonoText style={s.timerPillText}>24H</MonoText>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* Prompt banner */}
        <View style={s.promptBanner}>
          <MonoText style={s.promptBannerLabel}>⚔ CHALLENGE</MonoText>
          <Text style={s.promptBannerText}>"Best sunset you saw today"</Text>
        </View>

        {/* Upload area */}
        <View style={s.section}>
          <MonoText style={s.sectionLabel}>YOUR CAPTURE</MonoText>

          {!photoReady ? (
            <TouchableOpacity style={s.uploadBox} onPress={() => setPhotoReady(true)} activeOpacity={0.75}>
              <Text style={s.uploadIcon}>📷</Text>
              <Text style={s.uploadTitle}>Tap to choose a photo</Text>
              <MonoText style={s.uploadSub}>or take a new one</MonoText>
              <View style={s.uploadBtnPill}>
                <MonoText style={s.uploadBtnText}>SELECT PHOTO</MonoText>
              </View>
            </TouchableOpacity>
          ) : (
            <View style={s.previewBox}>
              <View style={s.photoPlaceholder}>
                <Text style={s.photoEmoji}>🌅</Text>
                <MonoText style={s.photoLabel}>Photo Selected</MonoText>
              </View>
              <TouchableOpacity onPress={() => setPhotoReady(false)} style={s.changePhotoRow}>
                <MonoText style={s.changePhotoText}>CHANGE PHOTO</MonoText>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Others (blurred) */}
        <View style={s.section}>
          <MonoText style={s.sectionLabel}>OTHER SUBMISSIONS  {OTHERS_SUBMITTED.length} of 7</MonoText>
          <View style={s.othersRow}>
            {OTHERS_SUBMITTED.map(m => (
              <View key={m.id} style={s.blurCard}>
                <View style={[s.blurOverlay, { backgroundColor: m.bg }]}>
                  <Text style={s.lockIcon}>🔒</Text>
                </View>
                <MonoText style={s.blurLetter}>{m.letter}</MonoText>
              </View>
            ))}
            <View style={[s.blurCard, s.blurCardMore]}>
              <MonoText style={s.moreCount}>+4</MonoText>
              <MonoText style={s.moreLabel}>more</MonoText>
            </View>
          </View>
          <View style={s.hiddenNote}>
            <Text style={s.hiddenNoteIcon}>🔒</Text>
            <MonoText style={s.hiddenNoteText}>Revealed when voting begins</MonoText>
          </View>
        </View>

        {/* Submit */}
        {submitted ? (
          <View style={s.successCard}>
            <Text style={s.successCheck}>✓</Text>
            <MonoText style={s.successText}>CAPTURE SUBMITTED!</MonoText>
            <MonoText style={s.successSub}>Returning to war hub...</MonoText>
          </View>
        ) : (
          <>
            <GradientButton
              title="✓  SUBMIT CAPTURE"
              onPress={handleSubmit}
              style={!photoReady && s.btnDisabled}
            />
            {!photoReady && (
              <MonoText style={s.submitHint}>Select a photo first</MonoText>
            )}
          </>
        )}

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: {
    width: 34, height: 34, backgroundColor: colors.bg3,
    borderRadius: 10, borderWidth: 1, borderColor: colors.border2,
    alignItems: 'center', justifyContent: 'center',
  },
  backText:      { color: colors.rose, fontSize: 16 },
  headerLabel:   { fontSize: 11, color: colors.rose, letterSpacing: 2 },
  headerTimer:   { fontSize: 9, color: colors.muted, marginTop: 1 },
  timerPill: {
    backgroundColor: colors.roseDim, borderRadius: radius.pill,
    borderWidth: 1, borderColor: colors.rose,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  timerPillText: { fontSize: 9, color: colors.rose },

  scroll: { paddingHorizontal: 16, paddingVertical: 20, gap: 20 },

  promptBanner: {
    backgroundColor: colors.bg2, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border2,
    borderLeftWidth: 3, borderLeftColor: colors.rose,
    padding: 12, gap: 3,
  },
  promptBannerLabel: { fontSize: 8, color: colors.rose, letterSpacing: 2 },
  promptBannerText:  { fontSize: 13, color: colors.white, fontStyle: 'italic' },

  section:      { gap: 10 },
  sectionLabel: { fontSize: 9, color: colors.muted, letterSpacing: 2 },

  uploadBox: {
    borderWidth: 1.5, borderColor: colors.border2, borderStyle: 'dashed',
    borderRadius: radius.lg, padding: 36,
    alignItems: 'center', gap: 8,
    backgroundColor: colors.bg2,
  },
  uploadIcon:    { fontSize: 44, marginBottom: 6 },
  uploadTitle:   { fontSize: 15, color: colors.white, fontWeight: '600' },
  uploadSub:     { fontSize: 10, color: colors.muted },
  uploadBtnPill: {
    marginTop: 8, borderWidth: 1, borderColor: colors.rose,
    borderRadius: radius.pill, paddingHorizontal: 18, paddingVertical: 7,
  },
  uploadBtnText: { fontSize: 10, color: colors.rose, letterSpacing: 1.5 },

  previewBox: {
    borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.rose,
    overflow: 'hidden', backgroundColor: colors.bg2,
  },
  photoPlaceholder: {
    height: 220, alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#1a0a1a',
  },
  photoEmoji:    { fontSize: 64 },
  photoLabel:    { fontSize: 11, color: colors.rose, letterSpacing: 1 },
  changePhotoRow:{
    padding: 12, alignItems: 'center',
    borderTopWidth: 1, borderTopColor: colors.border2,
  },
  changePhotoText:{ fontSize: 9, color: colors.muted, letterSpacing: 1.5 },

  othersRow:     { flexDirection: 'row', gap: 10 },
  blurCard: {
    width: 72, height: 72, borderRadius: 14,
    overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border2, backgroundColor: colors.bg3,
  },
  blurOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center', justifyContent: 'center', opacity: 0.55,
  },
  lockIcon:      { fontSize: 22 },
  blurLetter:    { fontSize: 9, color: colors.muted, zIndex: 1 },
  blurCardMore:  { backgroundColor: colors.bg3 },
  moreCount:     { fontSize: 18, color: colors.muted, fontWeight: '700' },
  moreLabel:     { fontSize: 8, color: colors.muted2 },
  hiddenNote: {
    flexDirection: 'row', gap: 6, alignItems: 'center',
    backgroundColor: colors.bg3, borderRadius: radius.sm,
    borderWidth: 1, borderColor: colors.border, padding: 10,
  },
  hiddenNoteIcon: { fontSize: 12 },
  hiddenNoteText: { fontSize: 10, color: colors.muted, flex: 1 },

  successCard: {
    backgroundColor: colors.bg2, borderRadius: radius.lg,
    borderWidth: 1.5, borderColor: colors.rose,
    padding: 24, alignItems: 'center', gap: 6,
  },
  successCheck: { fontSize: 28, color: colors.rose },
  successText:  { fontSize: 14, color: colors.rose, letterSpacing: 2 },
  successSub:   { fontSize: 10, color: colors.muted },

  btnDisabled: { opacity: 0.35 },
  submitHint:  { textAlign: 'center', fontSize: 9, color: colors.muted },
});
