// src/screens/group/CreateGroupStep1.jsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { colors, spacing, radius } from '../../theme';
import {
  BackButton, GradientButton, FieldLabel, FieldBox, MonoText, FakeStatusBar,
} from '../../components/common';

export default function CreateGroupStep1({ navigation }) {
  const [visibility, setVisibility] = useState('public');

  return (
    <View style={styles.container}>
      <FakeStatusBar />
      <ScrollView contentContainerStyle={styles.inner} bounces={false}>
        <BackButton onPress={() => navigation?.goBack()} />

        {/* Step progress */}
        <View style={styles.steps}>
          <View style={[styles.step, styles.stepActive]} />
          <View style={[styles.step, styles.stepIdle]} />
          <View style={[styles.step, styles.stepIdle]} />
          <View style={[styles.step, styles.stepIdle]} />
        </View>

        <Text style={styles.title}>Create{'\n'}<Text style={styles.accent}>Group.</Text></Text>
        <Text style={styles.sub}>Step 1 of 4 — Group Identity</Text>

        {/* Cover upload */}
        <TouchableOpacity style={styles.coverUpload}>
          <Text style={{ fontSize: 24 }}>📸</Text>
          <MonoText style={styles.uploadHint}>COVER</MonoText>
        </TouchableOpacity>

        <View style={styles.field}>
          <FieldLabel>Group Name</FieldLabel>
          <FieldBox active>Premier League Nerds</FieldBox>
        </View>

        <View style={styles.field}>
          <FieldLabel>Description</FieldLabel>
          <FieldBox style={styles.descBox}>
            <Text style={styles.descText}>
              Only real fans pass the quiz. 8 spots. No casuals.
            </Text>
          </FieldBox>
        </View>

        <View style={styles.field}>
          <FieldLabel>Category</FieldLabel>
          <FieldBox style={styles.rowBox}>
            <Text style={styles.boxText}>⚽ Sports</Text>
            <Text style={styles.chevron}>▾</Text>
          </FieldBox>
        </View>

        <View style={styles.field}>
          <FieldLabel>Visibility</FieldLabel>
          <View style={styles.visRow}>
            <TouchableOpacity
              style={[styles.visBtn, visibility === 'public' && styles.visBtnActive]}
              onPress={() => setVisibility('public')}
            >
              <Text style={[styles.visBtnText, visibility === 'public' && styles.visBtnTextActive]}>
                🌐 Public
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.visBtn, visibility === 'private' && styles.visBtnActive]}
              onPress={() => setVisibility('private')}
            >
              <Text style={[styles.visBtnText, visibility === 'private' && styles.visBtnTextActive]}>
                🔒 Private
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <GradientButton
          title="NEXT: SET QUIZ →"
          onPress={() => navigation?.navigate?.('CreateGroup2')}
          style={{ marginTop: 8, marginBottom: 32 }}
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
  coverUpload: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: colors.bg3,
    borderWidth: 2, borderColor: colors.border3, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 2,
    marginBottom: 20,
  },
  uploadHint: { fontSize: 9, color: colors.muted, letterSpacing: 1 },
  field: { marginBottom: 14 },
  descBox: { height: 68, alignItems: 'flex-start' },
  descText: { fontSize: 12, color: colors.muted2 },
  rowBox: { justifyContent: 'space-between' },
  boxText: { fontSize: 14, color: colors.white },
  chevron: { color: colors.rose },
  visRow: { flexDirection: 'row', gap: 8 },
  visBtn: {
    flex: 1,
    backgroundColor: colors.bg3,
    borderWidth: 1.5,
    borderColor: colors.border2,
    borderRadius: radius.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  visBtnActive: {
    backgroundColor: colors.roseDim,
    borderColor: colors.rose,
  },
  visBtnText: { fontSize: 12, color: colors.muted },
  visBtnTextActive: { color: colors.rose2, fontWeight: '500' },
});
