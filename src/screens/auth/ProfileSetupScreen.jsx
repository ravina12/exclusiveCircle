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
import { colors, spacing, radius } from '../../theme';
import { FakeStatusBar, MonoText } from '../../components/common';
import { fetchInterests, updateProfile } from '../../services/api';
import { pickAndUpload, getOptimisedUrl } from '../../services/cloudinaryService';

// ─── Steps ────────────────────────────────────────────────────────────────────
const STEPS = [
  {
    id: 'name',
    emoji: '👋',
    question: "What's your\nname?",
    hint: 'This is how your circles will know you.',
    placeholder: 'Your display name...',
  },
  {
    id: 'dob',
    emoji: '🎂',
    question: "When's your\nbirthday?",
    hint: 'You must be 18 or older to join.',
    isDob: true,
  },
  {
    id: 'gender',
    emoji: '🪞',
    question: 'How do you\nidentify?',
    hint: 'This helps us personalise your experience.',
    isGender: true,
  },
  {
    id: 'photo',
    emoji: '📸',
    question: 'Add your\nbest photo.',
    hint: 'A profile photo is required to join. Show your circles who you are.',
    isPhoto: true,
  },
  {
    id: 'bio',
    emoji: '💬',
    question: 'A little\nabout you.',
    hint: 'Keep it short and interesting.',
    placeholder: 'Tell your circles who you are...',
    multiline: true,
  },
  {
    id: 'interests',
    emoji: '🎯',
    question: 'What are\nyou into?',
    hint: 'Pick things that match you. You can always add more later.',
    isInterests: true,
  },
];

// ─── Gender options ───────────────────────────────────────────────────────────
const GENDERS = [
  { id: 'man', label: 'Man', emoji: '👨' },
  { id: 'woman', label: 'Woman', emoji: '👩' },
  { id: 'nonbinary', label: 'Non-binary', emoji: '🧑' },
  { id: 'other', label: 'Other', emoji: '✨' },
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <FakeStatusBar />

      {/* ── Progress bar ── */}
      <View style={styles.progressRow}>
        {STEPS.map((s, i) => (
          <View
            key={s.id}
            style={[
              styles.progSeg,
              i < step && styles.progDone,
              i === step && styles.progActive,
              i > step && styles.progIdle,
            ]}
          />
        ))}
      </View>

      {/* ── Top nav ── */}
      <View style={styles.topNav}>
        <TouchableOpacity
          onPress={goBack}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <MonoText style={styles.stepCount}>
          {step + 1} / {STEPS.length}
        </MonoText>
      </View>

      {/* ── Step content ── */}
      <Animated.View style={[styles.body, { opacity: fadeAnim }]}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.emoji}>{current.emoji}</Text>
          <Text style={styles.question}>{current.question}</Text>
          <Text style={styles.hint}>{current.hint}</Text>

          {/* ── Plain text input ── */}
          {!current.isDob &&
            !current.isGender &&
            !current.isPhoto &&
            !current.isInterests && (
              <View
                style={[
                  styles.inputWrap,
                  current.multiline && styles.inputWrapTall,
                ]}
              >
                {current.prefix && (
                  <Text style={styles.inputPrefix}>{current.prefix}</Text>
                )}
                <TextInput
                  style={[styles.input, current.multiline && styles.inputMulti]}
                  placeholder={
                    current.prefix
                      ? current.placeholder?.replace('@', '')
                      : current.placeholder
                  }
                  placeholderTextColor={colors.muted}
                  value={current.id === 'bio' ? values.bio : values.name}
                  onChangeText={text =>
                    setValues(v => ({ ...v, [current.id]: text }))
                  }
                  autoFocus
                  multiline={!!current.multiline}
                  numberOfLines={current.multiline ? 4 : 1}
                  returnKeyType={current.multiline ? 'default' : 'done'}
                  onSubmitEditing={current.multiline ? undefined : goNext}
                  selectionColor={colors.rose}
                />
              </View>
            )}

          {/* ── Date of Birth ── */}
          {current.isDob && (
            <>
              <View style={styles.dobRow}>
                {/* Day */}
                <View style={styles.dobField}>
                  <TextInput
                    style={styles.dobInput}
                    placeholder="DD"
                    placeholderTextColor={colors.muted}
                    keyboardType="number-pad"
                    maxLength={2}
                    value={values.dob.day}
                    onChangeText={handleDobDay}
                    autoFocus
                    selectionColor={colors.rose}
                  />
                  <MonoText style={styles.dobLabel}>DAY</MonoText>
                </View>

                <Text style={styles.dobSep}>/</Text>

                {/* Month */}
                <View style={styles.dobField}>
                  <TextInput
                    ref={monthRef}
                    style={styles.dobInput}
                    placeholder="MM"
                    placeholderTextColor={colors.muted}
                    keyboardType="number-pad"
                    maxLength={2}
                    value={values.dob.month}
                    onChangeText={handleDobMonth}
                    selectionColor={colors.rose}
                  />
                  <MonoText style={styles.dobLabel}>MONTH</MonoText>
                </View>

                <Text style={styles.dobSep}>/</Text>

                {/* Year */}
                <View style={[styles.dobField, styles.dobFieldWide]}>
                  <TextInput
                    ref={yearRef}
                    style={styles.dobInput}
                    placeholder="YYYY"
                    placeholderTextColor={colors.muted}
                    keyboardType="number-pad"
                    maxLength={4}
                    value={values.dob.year}
                    onChangeText={handleDobYear}
                    selectionColor={colors.rose}
                  />
                  <MonoText style={styles.dobLabel}>YEAR</MonoText>
                </View>
              </View>
            </>
          )}

          {/* ── Gender ── */}
          {current.isGender && (
            <View style={styles.genderGrid}>
              {GENDERS.map(g => {
                const sel = values.gender === g.id;
                return (
                  <TouchableOpacity
                    key={g.id}
                    style={[styles.genderCard, sel && styles.genderCardSel]}
                    onPress={() => setValues(v => ({ ...v, gender: g.id }))}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.genderEmoji}>{g.emoji}</Text>
                    <Text
                      style={[styles.genderLabel, sel && styles.genderLabelSel]}
                    >
                      {g.label}
                    </Text>
                    {sel && <View style={styles.genderDot} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* ── Photo ── */}
          {current.isPhoto && (
            <TouchableOpacity
              style={styles.photoCard}
              activeOpacity={0.8}
              onPress={handlePhotoPress}
            >
              {photoUploading ? (
                <ActivityIndicator color={colors.rose} size="large" />
              ) : photoUrl ? (
                <>
                  <Image
                    source={{ uri: getOptimisedUrl(photoUrl, 600, 600) }}
                    style={styles.photoImage}
                  />
                  <View style={styles.photoOverlay}>
                    <MonoText style={styles.photoChangeLabel}>TAP TO CHANGE</MonoText>
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.photoPlus}>＋</Text>
                  <MonoText style={styles.photoLabel}>TAP TO UPLOAD</MonoText>
                </>
              )}
            </TouchableOpacity>
          )}

          {/* ── Interests with categories ── */}
          {current.isInterests && (
            <>
              {interestsLoading ? (
                <ActivityIndicator
                  color={colors.rose}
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
              {!interestsLoading && (
                <MonoText style={styles.interestCount}>
                  {values.interests.length} / 5 selected
                </MonoText>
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
            <ActivityIndicator color={colors.black} />
          ) : (
            <Text
              style={[
                styles.continueBtnText,
                !canContinue() && styles.continueBtnTextDisabled,
              ]}
            >
              {isLast ? 'FINISH  ✓' : 'CONTINUE  →'}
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
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  // Progress
  progressRow: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: spacing.xl,
    paddingTop: 6,
    paddingBottom: 4,
  },
  progSeg: { flex: 1, height: 3, borderRadius: 2 },
  progDone: { backgroundColor: colors.rose },
  progActive: {
    backgroundColor: colors.rose2,
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 4,
  },
  progIdle: { backgroundColor: colors.muted2 },

  // Top nav
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    backgroundColor: colors.bg3,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { color: colors.rose, fontSize: 18, fontWeight: '600' },
  stepCount: { fontSize: 11, color: colors.muted, letterSpacing: 1.5 },

  // Body
  body: { flex: 1 },
  scroll: {
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xl,
    paddingBottom: 20,
  },

  emoji: { fontSize: 48, marginBottom: spacing.lg },
  question: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 46,
    marginBottom: 10,
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 20,
    marginBottom: spacing.xxl,
  },

  // Text input
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg3,
    borderWidth: 1.5,
    borderColor: colors.rose,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  inputWrapTall: {
    alignItems: 'flex-start',
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  inputPrefix: {
    fontSize: 20,
    color: colors.rose,
    fontWeight: '700',
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 20,
    fontWeight: '500',
    color: colors.white,
    paddingVertical: 16,
  },
  inputMulti: {
    fontSize: 16,
    lineHeight: 24,
    paddingVertical: 4,
    height: 110,
    textAlignVertical: 'top',
  },

  // Date of birth
  dobRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dobField: {
    flex: 1,
    backgroundColor: colors.bg3,
    borderWidth: 1.5,
    borderColor: colors.rose,
    borderRadius: radius.lg,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  dobFieldWide: { flex: 1.6 },
  dobInput: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.white,
    textAlign: 'center',
    width: '100%',
    padding: 0,
  },
  dobLabel: {
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  dobSep: {
    fontSize: 28,
    color: colors.muted2,
    fontWeight: '300',
    marginBottom: 18,
  },

  // Gender
  genderGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  genderCard: {
    width: '47%',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: radius.xl,
    backgroundColor: colors.bg3,
    borderWidth: 1.5,
    borderColor: colors.border2,
    alignItems: 'center',
    gap: 8,
    position: 'relative',
  },
  genderCardSel: {
    borderColor: colors.rose,
    backgroundColor: colors.roseDim2,
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  genderEmoji: { fontSize: 32 },
  genderLabel: { fontSize: 15, fontWeight: '600', color: colors.muted },
  genderLabelSel: { color: colors.rose2 },
  genderDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.rose,
  },

  // Photo
  photoCard: {
    height: 280,
    borderRadius: radius.xl,
    backgroundColor: colors.bg3,
    borderWidth: 2,
    borderColor: colors.border3,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    overflow: 'hidden',
  },
  photoPlus: { fontSize: 52, color: colors.rose, fontWeight: '300' },
  photoLabel: { fontSize: 11, color: colors.muted, letterSpacing: 2 },
  photoImage: {
    width: '100%',
    height: '100%',
    borderRadius: radius.xl,
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  photoChangeLabel: { fontSize: 11, color: colors.white, letterSpacing: 2 },

  // Interests with categories
  catSection: { marginBottom: 24 },
  catTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border2,
    backgroundColor: colors.bg3,
  },
  tagSel: {
    backgroundColor: colors.roseDim2,
    borderColor: colors.rose,
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  tagText: { fontSize: 13, color: colors.muted },
  tagTextSel: { color: colors.rose2, fontWeight: '600' },
  interestCount: {
    marginTop: 8,
    marginBottom: 8,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 1.5,
  },

  // Footer CTA
  footer: {
    paddingHorizontal: spacing.xxl,
    paddingBottom: 36,
    paddingTop: 12,
  },
  continueBtn: {
    backgroundColor: colors.rose,
    borderRadius: radius.lg,
    paddingVertical: 17,
    alignItems: 'center',
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 8,
  },
  continueBtnDisabled: {
    backgroundColor: colors.bg4,
    shadowOpacity: 0,
    elevation: 0,
  },
  continueBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.black,
    letterSpacing: 2,
  },
  continueBtnTextDisabled: {
    color: colors.muted,
  },

  skipBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipBtnText: {
    fontSize: 13,
    color: colors.muted,
    letterSpacing: 0.5,
  },
});
