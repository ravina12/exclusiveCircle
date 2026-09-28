// src/screens/capture/UploadPhaseScreen.jsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../theme';
import { BackButton, GradientButton, AvatarBox, CameraIcon, CheckIcon, LockIcon, Screen } from '../../components/common';

const OTHERS_SUBMITTED = [
  { id: '2', g: 1 },
  { id: '3', g: 2 },
  { id: '4', g: 3 },
];

export default function UploadPhaseScreen({ navigation }) {
  const [photoReady, setPhotoReady] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    setTimeout(() => navigation?.goBack(), 1400);
  };

  return (
    <Screen dark>
      <View style={s.root}>
        {/* Header */}
        <View style={s.header}>
          <BackButton dark onPress={() => navigation?.goBack()} />
          <View style={{ flex: 1 }}>
            <Text style={s.headerLabel}>Upload phase</Text>
            <Text style={s.headerTimer}>23:14:06 remaining</Text>
          </View>
          <View style={s.timerPill}>
            <Text style={s.timerPillText}>24H</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

          {/* Prompt banner */}
          <View style={s.promptBanner}>
            <Text style={s.promptBannerLabel}>CHALLENGE</Text>
            <Text style={s.promptBannerText}>"Best sunset you saw today"</Text>
          </View>

          {/* Upload area */}
          <View style={s.section}>
            <Text style={s.sectionLabel}>YOUR CAPTURE</Text>

            {!photoReady ? (
              <TouchableOpacity style={s.uploadBox} onPress={() => setPhotoReady(true)} activeOpacity={0.75}>
                <CameraIcon size={32} color="rgba(245,242,234,0.4)" />
                <Text style={s.uploadTitle}>Tap to choose a photo</Text>
                <Text style={s.uploadSub}>or take a new one</Text>
                <View style={s.uploadBtnPill}>
                  <Text style={s.uploadBtnText}>Select photo</Text>
                </View>
              </TouchableOpacity>
            ) : (
              <View style={s.previewBox}>
                <AvatarBox gradientIndex={0} size={220} style={s.photoPlaceholder} />
                <TouchableOpacity onPress={() => setPhotoReady(false)} style={s.changePhotoRow}>
                  <Text style={s.changePhotoText}>Change photo</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Others (locked until voting) */}
          <View style={s.section}>
            <Text style={s.sectionLabel}>OTHER SUBMISSIONS · {OTHERS_SUBMITTED.length} of 7</Text>
            <View style={s.othersRow}>
              {OTHERS_SUBMITTED.map(m => (
                <View key={m.id} style={s.blurCard}>
                  <AvatarBox gradientIndex={m.g} size={72} borderRadius={14} style={StyleSheet.absoluteFill} />
                  <View style={s.blurOverlay}>
                    <LockIcon size={16} color="rgba(245,242,234,0.6)" />
                  </View>
                </View>
              ))}
              <View style={[s.blurCard, s.blurCardMore]}>
                <Text style={s.moreCount}>+4</Text>
                <Text style={s.moreLabel}>more</Text>
              </View>
            </View>
            <View style={s.hiddenNote}>
              <LockIcon size={12} />
              <Text style={s.hiddenNoteText}>Revealed when voting begins</Text>
            </View>
          </View>

          {/* Submit */}
          {submitted ? (
            <View style={s.successCard}>
              <CheckIcon size={22} color={colors.gold} />
              <Text style={s.successText}>Capture submitted!</Text>
              <Text style={s.successSub}>Returning to war hub…</Text>
            </View>
          ) : (
            <>
              <GradientButton
                title="Submit capture"
                onPress={handleSubmit}
                disabled={!photoReady}
              />
              {!photoReady && (
                <Text style={s.submitHint}>Select a photo first</Text>
              )}
            </>
          )}

        </ScrollView>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.dark },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14,
    borderBottomWidth: 1, borderBottomColor: 'rgba(245,242,234,0.08)',
  },
  headerLabel:   { fontFamily: typography.body, fontSize: 11, color: colors.gold, letterSpacing: 2, fontWeight: '600' },
  headerTimer:   { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.5)', marginTop: 1 },
  timerPill: {
    backgroundColor: 'rgba(199,162,76,0.15)', borderRadius: 999,
    borderWidth: 1, borderColor: colors.gold,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  timerPillText: { fontFamily: typography.body, fontSize: 9, color: colors.gold, fontWeight: '600' },

  scroll: { paddingHorizontal: 16, paddingVertical: 20, gap: 20 },

  promptBanner: {
    backgroundColor: colors.darkSheet, borderRadius: 13,
    borderWidth: 1, borderColor: 'rgba(245,242,234,0.08)',
    borderLeftWidth: 3, borderLeftColor: colors.gold,
    padding: 12, gap: 3,
  },
  promptBannerLabel: { fontFamily: typography.body, fontSize: 8, color: colors.gold, letterSpacing: 2, fontWeight: '600' },
  promptBannerText:  { fontFamily: typography.display, fontSize: 15, color: colors.cream, fontStyle: 'italic' },

  section:      { gap: 10 },
  sectionLabel: { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.45)', letterSpacing: 2, fontWeight: '600' },

  uploadBox: {
    borderWidth: 1.5, borderColor: 'rgba(245,242,234,0.15)', borderStyle: 'dashed',
    borderRadius: 16, padding: 36,
    alignItems: 'center', gap: 8,
    backgroundColor: colors.darkSheet,
  },
  uploadTitle:   { fontFamily: typography.body, fontSize: 15, color: colors.cream, fontWeight: '600', marginTop: 6 },
  uploadSub:     { fontFamily: typography.body, fontSize: 10, color: 'rgba(245,242,234,0.5)' },
  uploadBtnPill: {
    marginTop: 8, borderWidth: 1, borderColor: colors.gold,
    borderRadius: 999, paddingHorizontal: 18, paddingVertical: 7,
  },
  uploadBtnText: { fontFamily: typography.body, fontSize: 10, color: colors.gold, letterSpacing: 1.5, fontWeight: '600' },

  previewBox: {
    borderRadius: 16, borderWidth: 1.5, borderColor: colors.gold,
    overflow: 'hidden', backgroundColor: colors.darkSheet,
  },
  photoPlaceholder: { width: '100%', height: 220, borderRadius: 0 },
  changePhotoRow:{
    padding: 12, alignItems: 'center',
    borderTopWidth: 1, borderTopColor: 'rgba(245,242,234,0.1)',
  },
  changePhotoText:{ fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.5)', letterSpacing: 1.5, fontWeight: '600' },

  othersRow:     { flexDirection: 'row', gap: 10 },
  blurCard: {
    width: 72, height: 72, borderRadius: 14,
    overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(245,242,234,0.1)', backgroundColor: colors.darkSheet,
  },
  blurOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(20,18,14,0.45)',
    alignItems: 'center', justifyContent: 'center',
  },
  blurCardMore:  { backgroundColor: colors.darkSheet },
  moreCount:     { fontFamily: typography.body, fontSize: 18, color: 'rgba(245,242,234,0.5)', fontWeight: '700' },
  moreLabel:     { fontFamily: typography.body, fontSize: 8, color: 'rgba(245,242,234,0.35)' },
  hiddenNote: {
    flexDirection: 'row', gap: 6, alignItems: 'center',
    backgroundColor: colors.darkSheet, borderRadius: 10,
    borderWidth: 1, borderColor: 'rgba(245,242,234,0.08)', padding: 10,
  },
  hiddenNoteText: { fontFamily: typography.body, fontSize: 10, color: 'rgba(245,242,234,0.5)', flex: 1 },

  successCard: {
    backgroundColor: colors.darkSheet, borderRadius: 16,
    borderWidth: 1.5, borderColor: colors.gold,
    padding: 24, alignItems: 'center', gap: 6,
  },
  successText:  { fontFamily: typography.body, fontSize: 14, color: colors.gold, letterSpacing: 1, fontWeight: '600' },
  successSub:   { fontFamily: typography.body, fontSize: 10, color: 'rgba(245,242,234,0.5)' },

  submitHint:  { fontFamily: typography.body, textAlign: 'center', fontSize: 9, color: 'rgba(245,242,234,0.45)' },
});
