// src/screens/group/CreateGroupStep1.jsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { colors, typography } from '../../theme';
import {
  BackButton, GradientButton, FieldLabel, FieldBox, StepDots, CameraIcon,
} from '../../components/common';

export default function CreateGroupStep1({ navigation }) {
  const [visibility, setVisibility] = useState('public');

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.inner} bounces={false}>
        <View style={styles.header}>
          <BackButton onPress={() => navigation?.goBack()} />
          <StepDots count={4} activeIndex={0} style={styles.stepDots} />
          <Text style={styles.stepCount}>1 / 4</Text>
        </View>

        <Text style={styles.eyebrow}>New circle</Text>
        <Text style={styles.title}>Name your circle.</Text>
        <Text style={styles.sub}>One clear thing, not five — the name should say it.</Text>

        {/* Cover upload */}
        <TouchableOpacity style={styles.coverUpload}>
          <CameraIcon size={22} />
          <Text style={styles.uploadHint}>Cover</Text>
        </TouchableOpacity>

        <View style={styles.field}>
          <FieldLabel>CIRCLE NAME</FieldLabel>
          <FieldBox>Premier League Nerds</FieldBox>
        </View>

        <View style={styles.field}>
          <FieldLabel>DESCRIPTION</FieldLabel>
          <FieldBox style={styles.descBox}>
            <Text style={styles.descText}>
              Only real fans pass the quiz. 8 spots. No casuals.
            </Text>
          </FieldBox>
        </View>

        <View style={styles.field}>
          <FieldLabel>CATEGORY</FieldLabel>
          <FieldBox style={styles.rowBox}>
            <Text style={styles.boxText}>Sports</Text>
            <Text style={styles.chevron}>⌄</Text>
          </FieldBox>
        </View>

        <View style={styles.field}>
          <FieldLabel>VISIBILITY</FieldLabel>
          <View style={styles.visRow}>
            <TouchableOpacity
              style={[styles.visBtn, visibility === 'public' && styles.visBtnActive]}
              onPress={() => setVisibility('public')}
            >
              <Text style={[styles.visBtnText, visibility === 'public' && styles.visBtnTextActive]}>
                Public
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.visBtn, visibility === 'private' && styles.visBtnActive]}
              onPress={() => setVisibility('private')}
            >
              <Text style={[styles.visBtnText, visibility === 'private' && styles.visBtnTextActive]}>
                Private
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <GradientButton
          title="Next: set quiz"
          onPress={() => navigation?.navigate?.('CreateGroup2')}
          style={{ marginTop: 12, marginBottom: 32 }}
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
  title: { fontFamily: typography.display, fontSize: 28, fontWeight: '500', color: colors.ink, marginTop: 10 },
  sub: { fontFamily: typography.body, fontSize: 14, color: 'rgba(32,33,30,0.5)', lineHeight: 21, marginTop: 6, marginBottom: 24 },

  coverUpload: {
    width: 80, height: 80, borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.15)', borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 4,
    marginBottom: 20,
  },
  uploadHint: { fontFamily: typography.body, fontSize: 10, fontWeight: '600', color: 'rgba(32,33,30,0.45)' },

  field: { marginBottom: 14 },
  descBox: { height: 68, alignItems: 'flex-start' },
  descText: { fontFamily: typography.body, fontSize: 13, color: 'rgba(32,33,30,0.55)', lineHeight: 19 },
  rowBox: { justifyContent: 'space-between' },
  boxText: { fontFamily: typography.body, fontSize: 15, color: colors.ink },
  chevron: { color: colors.gold, fontSize: 16 },

  visRow: { flexDirection: 'row', gap: 8 },
  visBtn: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.12)',
    borderRadius: 13, paddingVertical: 13, alignItems: 'center',
  },
  visBtnActive: { backgroundColor: colors.dark, borderColor: colors.dark },
  visBtnText: { fontFamily: typography.body, fontSize: 13, fontWeight: '500', color: colors.ink },
  visBtnTextActive: { color: colors.cream, fontWeight: '600' },
});
