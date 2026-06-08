// src/screens/profile/EditProfileScreen.jsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, Image, Platform,
  ActionSheetIOS, KeyboardAvoidingView,
} from 'react-native';
import { colors, spacing, radius } from '../../theme';
import { MonoText, FakeStatusBar } from '../../components/common';
import { fetchInterests, updateProfile } from '../../services/api';
import { pickAndUpload, getOptimisedUrl } from '../../services/cloudinaryService';

const GENDERS = [
  { id: 'man',       label: 'Man',        emoji: '👨' },
  { id: 'woman',     label: 'Woman',      emoji: '👩' },
  { id: 'nonbinary', label: 'Non-binary', emoji: '🧑' },
  { id: 'other',     label: 'Other',      emoji: '✨' },
];

const GENDER_API_VALUE = {
  man: 'Man', woman: 'Woman', nonbinary: 'Non-binary', other: 'Other',
};

const GENDER_FROM_API = {
  'Man': 'man', 'Woman': 'woman', 'Non-binary': 'nonbinary', 'Other': 'other',
};

export default function EditProfileScreen({ navigation, route }) {
  const profile = route.params?.profile ?? {};

  const [displayName, setDisplayName]   = useState(profile.displayName ?? '');
  const [bio, setBio]                   = useState(profile.bio ?? '');
  const [gender, setGender]             = useState(GENDER_FROM_API[profile.gender] ?? '');
  const [photoUrl, setPhotoUrl]         = useState(profile.profilePhoto ?? null);
  const [interests, setInterests]       = useState(
    (profile.interests ?? []).map(i => (typeof i === 'string' ? i : i.id)),
  );

  const [interestCategories, setInterestCategories] = useState([]);
  const [interestsLoading, setInterestsLoading]     = useState(false);
  const [photoUploading, setPhotoUploading]         = useState(false);
  const [saving, setSaving]                         = useState(false);

  useEffect(() => {
    setInterestsLoading(true);
    fetchInterests()
      .then(setInterestCategories)
      .catch(() => {})
      .finally(() => setInterestsLoading(false));
  }, []);

  const handlePhotoPress = () => {
    if (photoUploading) return;
    const options = ['Take Photo', 'Choose from Gallery', 'Cancel'];
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options, cancelButtonIndex: 2 },
        index => { if (index !== 2) uploadPhoto(index === 0); },
      );
    } else {
      Alert.alert('Profile Photo', 'Choose an option', [
        { text: 'Take Photo',           onPress: () => uploadPhoto(true) },
        { text: 'Choose from Gallery',  onPress: () => uploadPhoto(false) },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  const uploadPhoto = async (fromCamera) => {
    setPhotoUploading(true);
    const result = await pickAndUpload('avatar', fromCamera);
    setPhotoUploading(false);
    if (result.success) {
      setPhotoUrl(result.url);
    } else if (!result.cancelled) {
      Alert.alert('Upload failed', result.error ?? 'Please try again.');
    }
  };

  const toggleInterest = (tag) => {
    setInterests(prev => {
      if (prev.includes(tag.id)) return prev.filter(x => x !== tag.id);
      if (prev.length >= 5) return prev;
      return [...prev, tag.id];
    });
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert('Required', 'Display name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        displayName: displayName.trim(),
        ...(bio.trim() && { bio: bio.trim() }),
        ...(gender && { gender: GENDER_API_VALUE[gender] }),
        ...(photoUrl && { profilePhoto: photoUrl }),
        ...(interests.length > 0 && { interests }),
      };
      await updateProfile(payload);
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err.message ?? 'Could not save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <FakeStatusBar />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <MonoText style={styles.title}>EDIT PROFILE</MonoText>
        <TouchableOpacity
          onPress={handleSave}
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          activeOpacity={0.8}
          disabled={saving}
        >
          {saving
            ? <ActivityIndicator color={colors.black} size="small" />
            : <MonoText style={styles.saveBtnText}>SAVE</MonoText>
          }
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Photo */}
        <TouchableOpacity style={styles.photoWrap} onPress={handlePhotoPress} activeOpacity={0.8}>
          <View style={styles.photo}>
            {photoUploading ? (
              <ActivityIndicator color={colors.white} size="large" />
            ) : photoUrl ? (
              <Image source={{ uri: getOptimisedUrl(photoUrl, 200, 200) }} style={styles.photoImg} />
            ) : (
              <Text style={{ fontSize: 36 }}>🧑</Text>
            )}
          </View>
          <View style={styles.photoEditBadge}>
            <Text style={{ fontSize: 10, color: colors.white }}>✏</Text>
          </View>
          <MonoText style={styles.photoHint}>TAP TO CHANGE</MonoText>
        </TouchableOpacity>

        {/* Display Name */}
        <MonoText style={styles.fieldLabel}>DISPLAY NAME</MonoText>
        <View style={styles.inputWrap}>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your display name..."
            placeholderTextColor={colors.muted}
            selectionColor={colors.rose}
          />
        </View>

        {/* Bio */}
        <MonoText style={styles.fieldLabel}>BIO</MonoText>
        <View style={[styles.inputWrap, styles.inputWrapTall]}>
          <TextInput
            style={[styles.input, styles.inputMulti]}
            value={bio}
            onChangeText={setBio}
            placeholder="Tell your circles who you are..."
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            selectionColor={colors.rose}
          />
        </View>

        {/* Gender */}
        <MonoText style={styles.fieldLabel}>GENDER</MonoText>
        <View style={styles.genderGrid}>
          {GENDERS.map(g => {
            const sel = gender === g.id;
            return (
              <TouchableOpacity
                key={g.id}
                style={[styles.genderCard, sel && styles.genderCardSel]}
                onPress={() => setGender(g.id)}
                activeOpacity={0.75}
              >
                <Text style={styles.genderEmoji}>{g.emoji}</Text>
                <Text style={[styles.genderLabel, sel && styles.genderLabelSel]}>{g.label}</Text>
                {sel && <View style={styles.genderDot} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Interests */}
        <MonoText style={styles.fieldLabel}>INTERESTS</MonoText>
        <MonoText style={styles.interestCount}>{interests.length} / 5 selected</MonoText>
        {interestsLoading ? (
          <ActivityIndicator color={colors.rose} style={{ marginTop: 16 }} />
        ) : (
          interestCategories.map(cat => (
            <View key={cat.id} style={styles.catSection}>
              <Text style={styles.catTitle}>{cat.label}</Text>
              <View style={styles.tagRow}>
                {cat.tags.map(tag => {
                  const sel = interests.includes(tag.id);
                  return (
                    <TouchableOpacity
                      key={tag.id}
                      onPress={() => toggleInterest(tag)}
                      style={[styles.tag, sel && styles.tagSel]}
                      activeOpacity={0.75}
                    >
                      <Text style={[styles.tagText, sel && styles.tagTextSel]}>{tag.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  backBtn: {
    width: 40, height: 40,
    backgroundColor: colors.bg3,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { color: colors.rose, fontSize: 18, fontWeight: '600' },
  title: { fontSize: 11, color: colors.white, letterSpacing: 2 },
  saveBtn: {
    backgroundColor: colors.rose,
    borderRadius: radius.sm,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minWidth: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnDisabled: { backgroundColor: colors.bg4 },
  saveBtnText: { fontSize: 11, color: colors.black, fontWeight: '700', letterSpacing: 1.5 },

  scroll: { paddingHorizontal: spacing.xxl, paddingTop: spacing.lg },

  photoWrap: { alignItems: 'center', marginBottom: spacing.xxl },
  photo: {
    width: 90, height: 90, borderRadius: 28,
    backgroundColor: colors.rose,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.bg,
    overflow: 'hidden',
  },
  photoImg: { width: '100%', height: '100%', borderRadius: 25 },
  photoEditBadge: {
    position: 'absolute',
    top: 68, left: '55%',
    width: 24, height: 24, borderRadius: 8,
    backgroundColor: colors.rose,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.bg,
  },
  photoHint: { fontSize: 9, color: colors.muted, letterSpacing: 2, marginTop: 8 },

  fieldLabel: {
    fontSize: 9, color: colors.muted, letterSpacing: 2,
    marginBottom: 8, marginTop: spacing.lg,
  },
  inputWrap: {
    backgroundColor: colors.bg3,
    borderWidth: 1.5, borderColor: colors.rose,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15, shadowRadius: 8,
    elevation: 3,
  },
  inputWrapTall: { paddingTop: spacing.sm, paddingBottom: spacing.sm },
  input: { fontSize: 16, fontWeight: '500', color: colors.white, paddingVertical: 14 },
  inputMulti: {
    fontSize: 14, lineHeight: 22,
    paddingVertical: 4, height: 80,
    textAlignVertical: 'top',
  },

  genderGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  genderCard: {
    width: '47%', paddingVertical: 16, paddingHorizontal: 14,
    borderRadius: radius.xl, backgroundColor: colors.bg3,
    borderWidth: 1.5, borderColor: colors.border2,
    alignItems: 'center', gap: 6, position: 'relative',
  },
  genderCardSel: {
    borderColor: colors.rose, backgroundColor: colors.roseDim2,
    shadowColor: colors.rose, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 5,
  },
  genderEmoji: { fontSize: 26 },
  genderLabel: { fontSize: 13, fontWeight: '600', color: colors.muted },
  genderLabelSel: { color: colors.rose2 },
  genderDot: {
    position: 'absolute', top: 8, right: 8,
    width: 8, height: 8, borderRadius: 4, backgroundColor: colors.rose,
  },

  interestCount: { fontSize: 10, color: colors.muted, letterSpacing: 1.5, marginBottom: 12 },
  catSection: { marginBottom: 20 },
  catTitle: { fontSize: 13, fontWeight: '700', color: colors.white, marginBottom: 10 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: radius.pill, borderWidth: 1.5,
    borderColor: colors.border2, backgroundColor: colors.bg3,
  },
  tagSel: {
    backgroundColor: colors.roseDim2, borderColor: colors.rose,
    shadowColor: colors.rose, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 3,
  },
  tagText: { fontSize: 12, color: colors.muted },
  tagTextSel: { color: colors.rose2, fontWeight: '600' },
});
