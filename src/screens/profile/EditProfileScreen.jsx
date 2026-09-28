// src/screens/profile/EditProfileScreen.jsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, Image, Platform,
  ActionSheetIOS, KeyboardAvoidingView,
} from 'react-native';
import { colors, typography } from '../../theme';
import { BackButton, PlusIcon, CheckIcon, Screen } from '../../components/common';
import { fetchInterests, updateProfile } from '../../services/api';
import { pickAndUpload, getOptimisedUrl } from '../../services/cloudinaryService';

const GENDERS = [
  { id: 'man',       label: 'Man' },
  { id: 'woman',     label: 'Woman' },
  { id: 'nonbinary', label: 'Non-binary' },
  { id: 'other',     label: 'Other' },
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
    <Screen>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <BackButton onPress={() => navigation.goBack()} />
          <TouchableOpacity onPress={handleSave} disabled={saving} activeOpacity={0.7}>
            {saving
              ? <ActivityIndicator color={colors.gold} size="small" />
              : <Text style={styles.doneText}>Done</Text>
            }
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Edit profile.</Text>

          {/* Photo */}
          <View style={styles.photoWrap}>
            <TouchableOpacity style={styles.photoCircle} onPress={handlePhotoPress} activeOpacity={0.85}>
              {photoUploading ? (
                <ActivityIndicator color={colors.gold} />
              ) : photoUrl ? (
                <>
                  <Image source={{ uri: getOptimisedUrl(photoUrl, 200, 200) }} style={styles.photoImg} />
                  <View style={styles.photoCheckBadge}>
                    <CheckIcon size={18} />
                  </View>
                </>
              ) : (
                <PlusIcon size={26} color="rgba(32,33,30,0.4)" />
              )}
            </TouchableOpacity>
            <Text style={styles.photoHint} onPress={handlePhotoPress}>
              {photoUrl ? 'Change photo' : 'Add photo'}
            </Text>
          </View>

          {/* Display Name */}
          <Text style={styles.fieldLabel}>NAME</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your name"
              placeholderTextColor={colors.goldText}
              selectionColor={colors.gold}
            />
          </View>

          {/* Bio */}
          <Text style={styles.fieldLabel}>BIO</Text>
          <View style={[styles.inputWrap, styles.inputWrapTall]}>
            <TextInput
              style={[styles.input, styles.inputMulti]}
              value={bio}
              onChangeText={setBio}
              placeholder="A line about you"
              placeholderTextColor={colors.goldText}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              selectionColor={colors.gold}
            />
          </View>

          {/* Gender */}
          <Text style={styles.fieldLabel}>GENDER</Text>
          <View style={styles.pillRow}>
            {GENDERS.map(g => {
              const sel = gender === g.id;
              return (
                <TouchableOpacity
                  key={g.id}
                  style={[styles.pill, sel && styles.pillSel]}
                  onPress={() => setGender(g.id)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.pillText, sel && styles.pillTextSel]}>{g.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Interests */}
          <View style={styles.interestHeader}>
            <Text style={styles.fieldLabel}>INTERESTS</Text>
            <Text style={styles.interestCount}>{interests.length} of 5 selected</Text>
          </View>
          {interestsLoading ? (
            <ActivityIndicator color={colors.gold} style={{ marginTop: 16 }} />
          ) : (
            interestCategories.map(cat => (
              <View key={cat.id} style={styles.catSection}>
                <Text style={styles.catTitle}>{cat.label}</Text>
                <View style={styles.pillRow}>
                  {cat.tags.map(tag => {
                    const sel = interests.includes(tag.id);
                    return (
                      <TouchableOpacity
                        key={tag.id}
                        onPress={() => toggleInterest(tag)}
                        style={[styles.pill, sel && styles.pillSel]}
                        activeOpacity={0.75}
                      >
                        <Text style={[styles.pillText, sel && styles.pillTextSel]}>{tag.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))
          )}

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            activeOpacity={0.85}
            disabled={saving}
          >
            {saving
              ? <ActivityIndicator color={colors.dark} />
              : <Text style={styles.saveBtnText}>Save changes</Text>
            }
          </TouchableOpacity>

          <View style={{ height: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 8,
  },
  doneText: { fontFamily: typography.body, fontSize: 14, fontWeight: '600', color: colors.gold, padding: 4 },

  scroll: { paddingHorizontal: 22, paddingTop: 8 },
  title: { fontFamily: typography.display, fontSize: 28, fontWeight: '500', color: colors.ink },

  photoWrap: { alignItems: 'center', marginVertical: 18 },
  photoCircle: {
    width: 96, height: 96, borderRadius: 48,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.15)',
    backgroundColor: colors.card,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  photoImg: { width: '100%', height: '100%' },
  photoCheckBadge: {
    position: 'absolute', inset: 0,
    backgroundColor: 'rgba(32,33,30,0.35)',
    alignItems: 'center', justifyContent: 'center',
  },
  photoHint: { fontFamily: typography.body, fontSize: 12.5, fontWeight: '600', color: colors.gold, marginTop: 10 },

  fieldLabel: {
    fontFamily: typography.body,
    fontSize: 11, fontWeight: '600', letterSpacing: 1.6,
    color: 'rgba(32,33,30,0.55)', marginTop: 18, marginBottom: 8,
  },
  inputWrap: {
    backgroundColor: colors.card,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.12)',
    borderRadius: 13, paddingHorizontal: 16,
  },
  inputWrapTall: { paddingTop: 8, paddingBottom: 8 },
  input: { fontFamily: typography.body, fontSize: 15, color: colors.ink, paddingVertical: 13 },
  inputMulti: { fontSize: 14.5, lineHeight: 21, paddingVertical: 4, height: 76, textAlignVertical: 'top' },

  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    paddingHorizontal: 15, paddingVertical: 9, borderRadius: 999,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.12)', backgroundColor: colors.card,
  },
  pillSel: { backgroundColor: colors.dark, borderColor: colors.dark },
  pillText: { fontFamily: typography.body, fontSize: 13, fontWeight: '500', color: colors.ink },
  pillTextSel: { color: colors.cream },

  interestHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 18 },
  interestCount: { fontFamily: typography.body, fontSize: 12, fontWeight: '600', color: colors.gold },

  catSection: { marginBottom: 18 },
  catTitle: {
    fontFamily: typography.body,
    fontSize: 10.5, fontWeight: '600', letterSpacing: 2,
    textTransform: 'uppercase', color: colors.gold, marginBottom: 10,
  },

  saveBtn: {
    backgroundColor: colors.gold,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 26,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { fontFamily: typography.body, fontSize: 15, fontWeight: '600', color: colors.dark },
});
