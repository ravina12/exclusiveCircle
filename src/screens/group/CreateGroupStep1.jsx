// src/screens/group/CreateGroupStep1.jsx  (Circle details)
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, Alert,
} from 'react-native';
import { colors, typography } from '../../theme';
import {
  BackButton, GradientButton, FieldLabel, TextField, TextAreaField, StepDots, CameraIcon, Pill, Screen,
} from '../../components/common';
import { fetchInterests } from '../../services/api';
import { pickAndUpload, getOptimisedUrl } from '../../services/cloudinaryService';

const MAX_INTERESTS = 5;

export default function CreateGroupStep1({ navigation }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [interests, setInterests] = useState([]); // flat [{ id, name }]
  const [selected, setSelected] = useState([]); // interest ids

  useEffect(() => {
    fetchInterests()
      .then(groups => setInterests(groups.flatMap(g => g.tags)))
      .catch(e => Alert.alert('Could not load interests', e.message));
  }, []);

  const uploadPhoto = async () => {
    setUploading(true);
    const result = await pickAndUpload('group', false);
    setUploading(false);
    if (result.success) setPhoto(result.url);
    else if (!result.cancelled) Alert.alert('Upload failed', result.error ?? 'Please try again.');
  };

  const toggleInterest = id =>
    setSelected(sel => {
      if (sel.includes(id)) return sel.filter(x => x !== id);
      if (sel.length >= MAX_INTERESTS) return sel;
      return [...sel, id];
    });

  const canContinue = name.trim() && description.trim() && photo && selected.length > 0 && !uploading;

  const next = () => {
    const selectedNames = interests.filter(i => selected.includes(i.id)).map(i => i.name);
    navigation?.navigate?.('CreateGroup2', {
      draft: {
        name: name.trim(),
        description: description.trim(),
        photo,
        interestIds: selected,
        interestNames: selectedNames,
      },
    });
  };

  return (
    <Screen>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.inner} bounces={false} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <BackButton onPress={() => navigation?.goBack()} />
            <StepDots count={2} activeIndex={0} style={styles.stepDots} />
            <Text style={styles.stepCount}>1 / 2</Text>
          </View>

          <Text style={styles.eyebrow}>New circle</Text>
          <Text style={styles.title}>Name your circle.</Text>
          <Text style={styles.sub}>One clear thing, not five — the name should say it.</Text>

          {/* Circle photo (required) */}
          <TouchableOpacity style={styles.coverUpload} onPress={uploadPhoto} disabled={uploading}>
            {uploading ? (
              <ActivityIndicator color={colors.gold} />
            ) : photo ? (
              <Image source={{ uri: getOptimisedUrl(photo, 160, 160) }} style={styles.coverImage} />
            ) : (
              <>
                <CameraIcon size={22} />
                <Text style={styles.uploadHint}>Photo</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.field}>
            <FieldLabel>CIRCLE NAME</FieldLabel>
            <TextField
              value={name}
              onChangeText={setName}
              placeholder="Premier League Nerds"
              maxLength={60}
            />
          </View>

          <View style={styles.field}>
            <FieldLabel>DESCRIPTION</FieldLabel>
            <TextAreaField
              value={description}
              onChangeText={setDescription}
              placeholder="Only real fans pass the quiz. 8 spots. No casuals."
              maxLength={300}
            />
          </View>

          <View style={styles.field}>
            <FieldLabel>INTERESTS · {selected.length} of {MAX_INTERESTS}</FieldLabel>
            <View style={styles.tagWrap}>
              {interests.map(i => (
                <Pill
                  key={i.id}
                  label={i.name}
                  selected={selected.includes(i.id)}
                  onPress={() => toggleInterest(i.id)}
                />
              ))}
            </View>
          </View>

          <GradientButton
            title="Next: set quiz"
            onPress={next}
            disabled={!canContinue}
            style={styles.nextBtn}
          />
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
  title: { fontFamily: typography.display, fontSize: 28, fontWeight: '500', color: colors.ink, marginTop: 10 },
  sub: { fontFamily: typography.body, fontSize: 14, color: 'rgba(32,33,30,0.5)', lineHeight: 21, marginTop: 6, marginBottom: 24 },

  coverUpload: {
    width: 80, height: 80, borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.15)', borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 4,
    marginBottom: 20,
    overflow: 'hidden',
  },
  coverImage: { width: '100%', height: '100%' },
  uploadHint: { fontFamily: typography.body, fontSize: 10, fontWeight: '600', color: 'rgba(32,33,30,0.45)' },

  field: { marginBottom: 14 },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  nextBtn: { marginTop: 12, marginBottom: 32 },
});
