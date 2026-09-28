// src/screens/auth/ProfileSetupScreen.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  ActivityIndicator,
  Alert,
  Image,
  ActionSheetIOS,
} from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { StepDots, BackButton, CheckIcon, PlusIcon, LockIcon, Screen } from '../../components/common';
import { fetchInterests, updateProfile } from '../../services/api';
import { pickAndUpload, getOptimisedUrl } from '../../services/cloudinaryService';

// ─── Steps ────────────────────────────────────────────────────────────────────
const STEPS = [
  {
    id: 'name',
    eyebrow: 'Your name',
    question: 'What do friends\ncall you?',
    hint: 'This is how your circles will know you.',
    placeholder: 'e.g. Aarav',
  },
  {
    id: 'dob',
    eyebrow: 'Your birthdate',
    question: 'When were\nyou born?',
    hint: "We ask once. It never shows anywhere — used only to keep circles age-appropriate.",
    isDob: true,
  },
  {
    id: 'gender',
    eyebrow: 'Your identity',
    question: 'How do you\nidentify?',
    hint: 'Optional — it shows on your profile only if you turn it on in Settings.',
    isGender: true,
  },
  {
    id: 'photo',
    eyebrow: 'Your face',
    question: 'Add a face\nto the name.',
    hint: 'Circles are eight real people — a real face helps.',
    isPhoto: true,
  },
  {
    id: 'bio',
    eyebrow: 'In your words',
    question: 'A line about\nyou.',
    hint: 'It sits under your name — keep it human.',
    placeholder: 'Chasing light in Bandra. Film over filters.',
    multiline: true,
  },
  {
    id: 'interests',
    eyebrow: 'Your interests',
    question: 'What are you\ninto?',
    hint: 'Pick up to 5.',
    isInterests: true,
  },
];

// ─── Gender options ───────────────────────────────────────────────────────────
const GENDERS = [
  { id: 'man', label: 'Man' },
  { id: 'woman', label: 'Woman' },
  { id: 'nonbinary', label: 'Non-binary' },
  { id: 'other', label: 'Other' },
];

const GENDER_API_VALUE = {
  man: 'Man',
  woman: 'Woman',
  nonbinary: 'Non-binary',
  other: 'Other',
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function ProfileSetupScreen({ navigation }) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState({
    name: '',
    bio: '',
    gender: '',
    dob: { day: '', month: '', year: '' },
    interests: [],
  });
  const [interestCategories, setInterestCategories] = useState([]);
  const [interestsLoading, setInterestsLoading] = useState(false);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const monthRef = useRef(null);
  const yearRef = useRef(null);

  useEffect(() => {
    console.log('ProfileSetupScreen mounted, fetching interests...');
    let cancelled = false;
    setInterestsLoading(true);
    fetchInterests()
      .then(cats => {
        if (!cancelled) setInterestCategories(cats);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setInterestsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  // ── Validation ──
  const canContinue = () => {
    if (current.id === 'name') return values.name.trim().length > 0;
    if (current.id === 'dob') {
      const { day, month, year } = values.dob;
      return day.length > 0 && month.length > 0 && year.length === 4;
    }
    if (current.id === 'gender') return values.gender.length > 0;
    if (current.id === 'photo') return !!photoUrl;
    return true;
  };

  const canSkip = () => current.id === 'bio' || current.id === 'interests';

  const goSkip = () => {
    if (isLast) {
      submitProfile();
      return;
    }
    animateStep();
    setStep(s => s + 1);
  };

  // ── Navigation ──
  const animateStep = () => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const goNext = () => {
    if (!canContinue()) return;
    if (isLast) {
      submitProfile();
      return;
    }
    animateStep();
    setStep(s => s + 1);
  };

  const submitProfile = async () => {
    setSubmitting(true);
    try {
      const { day, month, year } = values.dob;
      const payload = {
        displayName: values.name,
        dateOfBirth: `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`,
        gender: GENDER_API_VALUE[values.gender] ?? values.gender,
        ...(values.bio.trim() && { bio: values.bio.trim() }),
        ...(values.photo && { profilePhoto: values.photo }),
        ...(values.interests.length > 0 && { interests: values.interests }),
      };
      await updateProfile(payload);
      navigation?.reset?.({ index: 0, routes: [{ name: 'Main' }] });
    } catch (err) {
      Alert.alert('Error', err.message ?? 'Could not save profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const goBack = () => {
    if (step === 0) {
      navigation?.goBack?.();
      return;
    }
    animateStep();
    setStep(s => s - 1);
  };

  // ── DOB helpers ──
  const handleDobDay = text => {
    const clean = text.replace(/\D/g, '').slice(0, 2);
    setValues(v => ({ ...v, dob: { ...v.dob, day: clean } }));
    if (clean.length === 2) monthRef.current?.focus();
  };
  const handleDobMonth = text => {
    const clean = text.replace(/\D/g, '').slice(0, 2);
    setValues(v => ({ ...v, dob: { ...v.dob, month: clean } }));
    if (clean.length === 2) yearRef.current?.focus();
  };
  const handleDobYear = text => {
    const clean = text.replace(/\D/g, '').slice(0, 4);
    setValues(v => ({ ...v, dob: { ...v.dob, year: clean } }));
  };

  // ── Photo helpers ──
  const handlePhotoPress = () => {
    if (photoUploading) return;
    const options = ['Take Photo', 'Choose from Gallery', 'Cancel'];
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options, cancelButtonIndex: 2 },
        index => { if (index !== 2) uploadPhoto(index === 0); },
      );
    } else {
      Alert.alert('Add Photo', 'Choose an option', [
        { text: 'Take Photo', onPress: () => uploadPhoto(true) },
        { text: 'Choose from Gallery', onPress: () => uploadPhoto(false) },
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
      setValues(v => ({ ...v, photo: result.url }));
    } else if (!result.cancelled) {
      Alert.alert('Upload failed', result.error ?? 'Please try again.');
    }
  };

  // ── Interest helpers ──
  const toggleInterest = tag =>
    setValues(v => {
      if (v.interests.includes(tag.id))
        return { ...v, interests: v.interests.filter(x => x !== tag.id) };
      if (v.interests.length >= 5) return v;
      return { ...v, interests: [...v.interests, tag.id] };
    });

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* ── Top nav ── */}
        <View style={styles.topNav}>
          <BackButton onPress={goBack} />
          <StepDots count={STEPS.length} activeIndex={step} style={styles.stepDots} />
          <Text style={styles.stepCount}>{step + 1} / {STEPS.length}</Text>
        </View>

        <Text style={styles.eyebrow}>{current.eyebrow}</Text>

        {/* ── Step content ── */}
        <Animated.View style={[styles.body, { opacity: fadeAnim }]}>
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            bounces={false}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.question}>{current.question}</Text>
            <Text style={styles.hint}>{current.hint}</Text>

            {/* ── Plain text input ── */}
            {!current.isDob &&
              !current.isGender &&
              !current.isPhoto &&
              !current.isInterests && (
                <>
                  <Text style={styles.fieldLabel}>{current.id.toUpperCase()}</Text>
                  <View
                    style={[
                      styles.inputWrap,
                      current.multiline && styles.inputWrapTall,
                    ]}
                  >
                    <TextInput
                      style={[styles.input, current.multiline && styles.inputMulti]}
                      placeholder={current.placeholder}
                      placeholderTextColor={colors.goldText}
                      value={current.id === 'bio' ? values.bio : values.name}
                      onChangeText={text =>
                        setValues(v => ({ ...v, [current.id]: text }))
                      }
                      autoFocus
                      multiline={!!current.multiline}
                      numberOfLines={current.multiline ? 4 : 1}
                      returnKeyType={current.multiline ? 'default' : 'done'}
                      onSubmitEditing={current.multiline ? undefined : goNext}
                      selectionColor={colors.gold}
                    />
                  </View>
                </>
              )}

            {/* ── Date of Birth ── */}
            {current.isDob && (
              <>
                <View style={styles.dobRow}>
                  {/* Day */}
                  <View style={styles.dobField}>
                    <Text style={styles.dobLabel}>DAY</Text>
                    <TextInput
                      style={styles.dobInput}
                      placeholder="DD"
                      placeholderTextColor={colors.goldText}
                      keyboardType="number-pad"
                      maxLength={2}
                      value={values.dob.day}
                      onChangeText={handleDobDay}
                      autoFocus
                      selectionColor={colors.gold}
                    />
                  </View>

                  {/* Month */}
                  <View style={styles.dobField}>
                    <Text style={styles.dobLabel}>MONTH</Text>
                    <TextInput
                      ref={monthRef}
                      style={styles.dobInput}
                      placeholder="MM"
                      placeholderTextColor={colors.goldText}
                      keyboardType="number-pad"
                      maxLength={2}
                      value={values.dob.month}
                      onChangeText={handleDobMonth}
                      selectionColor={colors.gold}
                    />
                  </View>

                  {/* Year */}
                  <View style={[styles.dobField, styles.dobFieldWide]}>
                    <Text style={styles.dobLabel}>YEAR</Text>
                    <TextInput
                      ref={yearRef}
                      style={styles.dobInput}
                      placeholder="YYYY"
                      placeholderTextColor={colors.goldText}
                      keyboardType="number-pad"
                      maxLength={4}
                      value={values.dob.year}
                      onChangeText={handleDobYear}
                      selectionColor={colors.gold}
                    />
                  </View>
                </View>
                <View style={styles.privacyRow}>
                  <LockIcon />
                  <Text style={styles.privacyText}>
                    Your birthdate stays private — it's used only to keep circles age-appropriate.
                  </Text>
                </View>
              </>
            )}

            {/* ── Gender ── */}
            {current.isGender && (
              <View style={styles.genderRow}>
                {GENDERS.map(g => {
                  const sel = values.gender === g.id;
                  return (
                    <TouchableOpacity
                      key={g.id}
                      style={[styles.genderPill, sel && styles.genderPillSel]}
                      onPress={() => setValues(v => ({ ...v, gender: g.id }))}
                      activeOpacity={0.75}
                    >
                      <Text style={[styles.genderPillText, sel && styles.genderPillTextSel]}>
                        {g.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* ── Photo ── */}
            {current.isPhoto && (
              <View style={styles.photoWrap}>
                <TouchableOpacity
                  style={[styles.photoCircle, photoUrl && styles.photoCircleFilled]}
                  activeOpacity={0.85}
                  onPress={handlePhotoPress}
                >
                  {photoUploading ? (
                    <ActivityIndicator color={colors.gold} />
                  ) : photoUrl ? (
                    <>
                      <Image
                        source={{ uri: getOptimisedUrl(photoUrl, 300, 300) }}
                        style={styles.photoImage}
                      />
                      <View style={styles.photoCheckBadge}>
                        <CheckIcon size={18} />
                      </View>
                    </>
                  ) : (
                    <PlusIcon size={30} color="rgba(32,33,30,0.4)" />
                  )}
                </TouchableOpacity>
                <Text style={styles.photoLabel}>
                  {photoUrl ? 'Tap to change' : 'Add photo'}
                </Text>
              </View>
            )}

            {/* ── Interests with categories ── */}
            {current.isInterests && (
              <>
                <View style={styles.interestCountRow}>
                  <Text style={styles.interestCountText}>
                    {values.interests.length} of 5 selected
                  </Text>
                </View>
                {interestsLoading ? (
                  <ActivityIndicator
                    color={colors.gold}
                    style={{ marginTop: 32 }}
                  />
                ) : (
                  interestCategories.map(cat => (
                    <View key={cat.id} style={styles.catSection}>
                      <Text style={styles.catTitle}>{cat.label}</Text>
                      <View style={styles.tagRow}>
                        {cat.tags.map(tag => {
                          const sel = values.interests.includes(tag.id);
                          return (
                            <TouchableOpacity
                              key={tag.id}
                              onPress={() => toggleInterest(tag)}
                              style={[styles.tag, sel && styles.tagSel]}
                              activeOpacity={0.75}
                            >
                              <Text
                                style={[styles.tagText, sel && styles.tagTextSel]}
                              >
                                {tag.name}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  ))
                )}
              </>
            )}
          </ScrollView>
        </Animated.View>

        {/* ── Continue / Skip buttons ── */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.continueBtn,
              (!canContinue() || submitting) && styles.continueBtnDisabled,
            ]}
            onPress={goNext}
            activeOpacity={0.85}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.dark} />
            ) : (
              <Text style={styles.continueBtnText}>
                {isLast ? 'Finish' : 'Continue'}
              </Text>
            )}
          </TouchableOpacity>
          {canSkip() && (
            <TouchableOpacity
              onPress={goSkip}
              activeOpacity={0.7}
              style={styles.skipBtn}
            >
              <Text style={styles.skipBtnText}>Skip for now</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  // Top nav
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: spacing.xl,
    paddingTop: 12,
    minHeight: 36,
  },
  stepDots: { flex: 1 },
  stepCount: { fontFamily: typography.body, fontSize: 12, fontWeight: '600', color: 'rgba(32,33,30,0.45)' },
  eyebrow: {
    fontFamily: typography.body,
    marginTop: 22,
    marginHorizontal: spacing.xl,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: colors.gold,
  },

  // Body
  body: { flex: 1 },
  scroll: {
    paddingHorizontal: spacing.xl,
    paddingTop: 10,
    paddingBottom: 20,
  },

  question: {
    fontFamily: typography.display,
    fontSize: 28,
    fontWeight: '500',
    color: colors.ink,
    marginTop: 10,
  },
  hint: {
    fontFamily: typography.body,
    fontSize: 14,
    color: 'rgba(32,33,30,0.5)',
    lineHeight: 22,
    marginTop: 6,
    marginBottom: 26,
  },

  fieldLabel: {
    fontFamily: typography.body,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.6,
    color: 'rgba(32,33,30,0.55)',
    marginBottom: 8,
  },

  // Text input
  inputWrap: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.12)',
    borderRadius: 13,
    paddingHorizontal: spacing.lg,
  },
  inputWrapTall: {
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  input: {
    fontFamily: typography.body,
    fontSize: 15,
    color: colors.ink,
    paddingVertical: 14,
  },
  inputMulti: {
    fontSize: 14.5,
    lineHeight: 21,
    paddingVertical: 4,
    height: 90,
    textAlignVertical: 'top',
  },

  // Date of birth
  dobRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dobField: {
    gap: 8,
  },
  dobFieldWide: { flex: 0 },
  dobInput: {
    fontFamily: typography.body,
    width: 64,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.12)',
    borderRadius: 13,
    paddingVertical: 14,
    fontSize: 16,
    textAlign: 'center',
    color: colors.ink,
  },
  dobLabel: {
    fontFamily: typography.body,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.6,
    color: 'rgba(32,33,30,0.55)',
  },
  privacyRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
    alignItems: 'flex-start',
  },
  privacyText: {
    fontFamily: typography.body,
    flex: 1,
    fontSize: 12,
    color: 'rgba(32,33,30,0.5)',
    lineHeight: 18,
  },

  // Gender
  genderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genderPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.12)',
    backgroundColor: colors.card,
  },
  genderPillSel: {
    backgroundColor: colors.dark,
    borderColor: colors.dark,
  },
  genderPillText: { fontFamily: typography.body, fontSize: 13.5, fontWeight: '500', color: colors.ink },
  genderPillTextSel: { color: colors.cream },

  // Photo
  photoWrap: { alignItems: 'center', marginTop: 38 },
  photoCircle: {
    width: 116, height: 116, borderRadius: 58,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.15)',
    backgroundColor: colors.card,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  photoCircleFilled: { borderColor: colors.gold },
  photoImage: { width: '100%', height: '100%' },
  photoCheckBadge: {
    position: 'absolute', inset: 0,
    backgroundColor: 'rgba(32,33,30,0.35)',
    alignItems: 'center', justifyContent: 'center',
  },
  photoLabel: {
    fontFamily: typography.body,
    fontSize: 12.5, fontWeight: '500',
    color: 'rgba(32,33,30,0.5)', marginTop: 12,
  },

  // Interests with categories
  interestCountRow: { alignItems: 'flex-end', marginTop: -18, marginBottom: 12 },
  interestCountText: { fontFamily: typography.body, fontSize: 12.5, fontWeight: '600', color: colors.gold },
  catSection: { marginBottom: 24 },
  catTitle: {
    fontFamily: typography.body,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.gold,
    marginBottom: 10,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.12)',
    backgroundColor: colors.card,
  },
  tagSel: {
    backgroundColor: colors.dark,
    borderColor: colors.dark,
  },
  tagText: { fontFamily: typography.body, fontSize: 13.5, fontWeight: '500', color: colors.ink },
  tagTextSel: { color: colors.cream },

  // Footer CTA
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 16,
    paddingTop: 12,
  },
  continueBtn: {
    backgroundColor: colors.gold,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  continueBtnDisabled: {
    opacity: 0.5,
  },
  continueBtnText: {
    fontFamily: typography.body,
    fontSize: 15,
    fontWeight: '600',
    color: colors.dark,
  },

  skipBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipBtnText: {
    fontFamily: typography.body,
    fontSize: 13,
    color: 'rgba(32,33,30,0.5)',
  },
});
