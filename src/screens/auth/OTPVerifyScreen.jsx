// src/screens/auth/OTPVerifyScreen.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  getAuth,
  signInWithPhoneNumber,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from '@react-native-firebase/auth';
import { verifyFirebaseToken } from '../../services/api';
import { colors, spacing, radius } from '../../theme';
import {
  BackButton,
  GradientButton,
  MonoText,
  FakeStatusBar,
} from '../../components/common';

const COUNTRY_CODE = '+91';
const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export default function OTPVerifyScreen({ navigation, route }) {
  const initialMethod = route?.params?.method || 'phone';

  const [loginMethod, setLoginMethod] = useState(initialMethod);
  const [phase, setPhase] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [countdown, setCountdown] = useState(0);

  const phoneRef = useRef(null);
  const otpRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const switchMethod = method => {
    setLoginMethod(method);
    setPhase('phone');
    setOtp('');
    setEmail('');
    setPassword('');
    setConfirmation(null);
    clearInterval(timerRef.current);
    setCountdown(0);
  };

  const startCountdown = () => {
    setCountdown(RESEND_SECONDS);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  // ── Phone auth ────────────────────────────────────────────────────────────
  const sendOTP = async () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      Alert.alert('Invalid Number', 'Please enter a valid 10-digit phone number.');
      return;
    }
    setLoading(true);
    try {
      const result = await signInWithPhoneNumber(getAuth(), `${COUNTRY_CODE}${digits}`);
      setConfirmation(result);
      setPhase('otp');
      setOtp('');
      startCountdown();
      setTimeout(() => otpRef.current?.focus(), 300);
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    if (otp.length < OTP_LENGTH) {
      Alert.alert('Incomplete OTP', 'Please enter all 6 digits.');
      return;
    }
    setLoading(true);
    try {
      const credential = await confirmation.confirm(otp);
      const idToken = await credential.user.getIdToken();
      const data = await verifyFirebaseToken(idToken);
      const isNewUser = data?.isNewUser ?? data?.data?.isNewUser;
      const dest = isNewUser === false ? 'Main' : 'ProfileSetup';
      navigation?.reset?.({ index: 0, routes: [{ name: dest }] });
    } catch (e) {
      const isWrongCode = e.code === 'auth/invalid-verification-code' || e.code === 'auth/code-expired';
      if (isWrongCode) {
        Alert.alert('Wrong Code', 'The code you entered is incorrect. Please try again.');
        setOtp('');
        otpRef.current?.focus();
      } else {
        Alert.alert('Error', e.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    if (countdown > 0) return;
    setPhase('phone');
    setConfirmation(null);
    setOtp('');
    clearInterval(timerRef.current);
    setTimeout(() => phoneRef.current?.focus(), 300);
  };

  // ── Email auth ────────────────────────────────────────────────────────────
  const signInWithEmail = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(getAuth(), email.trim(), password);
      const idToken = await credential.user.getIdToken();
      const data = await verifyFirebaseToken(idToken);
      const isNewUser = data?.isNewUser ?? data?.data?.isNewUser;
      const dest = isNewUser === false ? 'Main' : 'ProfileSetup';
      navigation?.reset?.({ index: 0, routes: [{ name: dest }] });
    } catch (e) {
      const notFound =
        e.code === 'auth/user-not-found' ||
        e.code === 'auth/invalid-credential' ||
        e.code === 'auth/invalid-email';
      if (notFound) {
        Alert.alert(
          'Account Not Found',
          'No account found with this email. Would you like to create one?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Create Account', onPress: createEmailAccount },
          ],
        );
      } else {
        Alert.alert('Sign In Failed', e.message || 'Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const createEmailAccount = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(getAuth(), email.trim(), password);
      const idToken = await credential.user.getIdToken();
      await verifyFirebaseToken(idToken);
      navigation?.reset?.({ index: 0, routes: [{ name: 'ProfileSetup' }] });
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  };

  // ── Navigation ────────────────────────────────────────────────────────────
  const handleBack = () => {
    if (loginMethod === 'phone' && phase === 'otp') {
      setPhase('phone');
      setOtp('');
    } else {
      navigation?.goBack();
    }
  };

  const titleMain =
    loginMethod === 'phone' ? (phase === 'phone' ? 'Enter\n' : 'Verify\n') : 'Sign\n';
  const titleAccent =
    loginMethod === 'phone' ? (phase === 'phone' ? 'Phone.' : 'OTP.') : 'In.';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
        <FakeStatusBar />
        <ScrollView
          contentContainerStyle={styles.inner}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          <BackButton onPress={handleBack} />

          <Text style={styles.title}>
            {titleMain}
            <Text style={styles.accent}>{titleAccent}</Text>
          </Text>

          {/* Method toggle */}
          <View style={styles.methodToggle}>
            <TouchableOpacity
              style={[styles.methodTab, loginMethod === 'phone' && styles.methodTabActive]}
              onPress={() => switchMethod('phone')}
              activeOpacity={0.8}
            >
              <Text style={styles.methodTabIcon}>📱</Text>
              <Text style={[styles.methodTabText, loginMethod === 'phone' && styles.methodTabTextActive]}>
                Phone
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.methodTab, loginMethod === 'email' && styles.methodTabActive]}
              onPress={() => switchMethod('email')}
              activeOpacity={0.8}
            >
              <Text style={styles.methodTabIcon}>✉️</Text>
              <Text style={[styles.methodTabText, loginMethod === 'email' && styles.methodTabTextActive]}>
                Email
              </Text>
            </TouchableOpacity>
          </View>

          {/* ── Phone flow ── */}
          {loginMethod === 'phone' && phase === 'phone' && (
            <>
              <Text style={styles.sub}>
                We'll send a 6-digit verification code to your number.
              </Text>

              <TouchableOpacity
                style={styles.inputField}
                onPress={() => phoneRef.current?.focus()}
                activeOpacity={1}
              >
                <Text style={styles.flag}>🇮🇳</Text>
                <MonoText style={styles.countryCode}>{COUNTRY_CODE}</MonoText>
                <View style={styles.phSep} />
                <TextInput
                  ref={phoneRef}
                  style={styles.inputText}
                  value={phone}
                  onChangeText={t => setPhone(t.replace(/[^0-9\s]/g, '').slice(0, 13))}
                  placeholder="98765 43210"
                  placeholderTextColor={colors.muted}
                  keyboardType="phone-pad"
                  returnKeyType="done"
                  onSubmitEditing={sendOTP}
                  autoFocus
                />
              </TouchableOpacity>

              <GradientButton
                title={loading ? 'SENDING…' : 'SEND OTP'}
                onPress={loading ? undefined : sendOTP}
                style={loading ? styles.btnDisabled : undefined}
              />
            </>
          )}

          {loginMethod === 'phone' && phase === 'otp' && (
            <>
              <Text style={styles.sub}>
                We sent a 6-digit code to{'\n'}
                <Text style={styles.subStrong}>{COUNTRY_CODE} {phone}</Text>
              </Text>

              <Text style={styles.enterLabel}>Enter the 6-digit OTP</Text>

              <TextInput
                ref={otpRef}
                style={styles.otpInput}
                value={otp}
                onChangeText={t => setOtp(t.replace(/\D/g, '').slice(0, OTP_LENGTH))}
                keyboardType="number-pad"
                maxLength={OTP_LENGTH}
                placeholder="· · · · · ·"
                placeholderTextColor={colors.muted}
                autoFocus
              />

              {countdown > 0 ? (
                <Text style={styles.resend}>
                  Resend in{' '}
                  <Text style={styles.resendLink}>0:{String(countdown).padStart(2, '0')}</Text>
                </Text>
              ) : (
                <TouchableOpacity onPress={handleResend}>
                  <Text style={styles.resend}>
                    Didn't get it?{' '}
                    <Text style={styles.resendLink}>Resend OTP</Text>
                  </Text>
                </TouchableOpacity>
              )}

              <GradientButton
                title={loading ? 'VERIFYING…' : 'VERIFY OTP'}
                onPress={loading ? undefined : verifyOTP}
                style={[{ marginTop: 8 }, loading ? styles.btnDisabled : null]}
              />
            </>
          )}

          {/* ── Email flow ── */}
          {loginMethod === 'email' && (
            <>
              <Text style={styles.sub}>
                Sign in or create a new account with your email address.
              </Text>

              <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
              <TouchableOpacity
                style={styles.inputField}
                onPress={() => emailRef.current?.focus()}
                activeOpacity={1}
              >
                <Text style={styles.inputIcon}>✉️</Text>
                <TextInput
                  ref={emailRef}
                  style={styles.inputText}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={colors.muted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  autoFocus
                />
              </TouchableOpacity>

              <Text style={styles.fieldLabel}>PASSWORD</Text>
              <TouchableOpacity
                style={styles.inputField}
                onPress={() => passwordRef.current?.focus()}
                activeOpacity={1}
              >
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  ref={passwordRef}
                  style={styles.inputText}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="min. 6 characters"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!showPassword}
                  returnKeyType="done"
                  onSubmitEditing={signInWithEmail}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(v => !v)}
                  style={styles.eyeBtn}
                >
                  <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </TouchableOpacity>

              <GradientButton
                title={loading ? 'SIGNING IN…' : 'SIGN IN'}
                onPress={loading ? undefined : signInWithEmail}
                style={loading ? styles.btnDisabled : undefined}
              />

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerLabel}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity
                style={styles.outlineBtn}
                onPress={loading ? undefined : createEmailAccount}
                activeOpacity={0.8}
              >
                <Text style={styles.outlineBtnText}>CREATE ACCOUNT</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  inner: {
    padding: spacing.xxl,
    paddingTop: spacing.xl,
    paddingBottom: 40,
  },
  title: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 46,
    marginBottom: 10,
  },
  accent: { color: colors.rose },
  sub: {
    fontSize: 12,
    color: colors.muted,
    lineHeight: 18,
    marginBottom: 24,
  },
  subStrong: {
    color: colors.white,
    fontWeight: '600',
  },

  // Method toggle
  methodToggle: {
    flexDirection: 'row',
    backgroundColor: colors.bg3,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border2,
    padding: 4,
    marginBottom: 28,
    gap: 4,
  },
  methodTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: radius.md,
    gap: 6,
  },
  methodTabActive: {
    backgroundColor: colors.roseDim2,
    borderWidth: 1,
    borderColor: colors.border3,
  },
  methodTabIcon: { fontSize: 14 },
  methodTabText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.muted,
    fontFamily: 'monospace',
  },
  methodTabTextActive: { color: colors.rose2 },

  // Shared input field
  inputField: {
    backgroundColor: colors.bg3,
    borderWidth: 1.5,
    borderColor: colors.border2,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  inputText: {
    flex: 1,
    fontSize: 14,
    color: colors.white,
    padding: 0,
  },
  inputIcon: {
    fontSize: 16,
    width: 22,
    textAlign: 'center',
  },
  eyeBtn: { padding: 4 },
  eyeIcon: { fontSize: 14 },

  // Phone-specific
  flag: { fontSize: 20 },
  countryCode: {
    fontSize: 14,
    color: colors.rose,
    fontWeight: '700',
  },
  phSep: {
    width: 1,
    height: 20,
    backgroundColor: colors.border2,
  },

  // Email-specific
  fieldLabel: {
    fontSize: 10,
    color: colors.muted,
    fontFamily: 'monospace',
    letterSpacing: 2,
    marginBottom: 8,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border2,
  },
  dividerLabel: {
    fontSize: 10,
    color: colors.muted,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  outlineBtn: {
    borderWidth: 1.5,
    borderColor: colors.border3,
    borderRadius: radius.lg,
    paddingVertical: 14,
    alignItems: 'center',
  },
  outlineBtnText: {
    color: colors.rose2,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
  },

  // OTP
  enterLabel: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 12,
    marginBottom: 14,
  },
  otpInput: {
    backgroundColor: colors.bg3,
    borderWidth: 1.5,
    borderColor: colors.rose,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: 22,
    color: colors.white,
    textAlign: 'center',
    letterSpacing: 10,
    marginBottom: 20,
  },
  resend: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.muted,
    marginBottom: 20,
  },
  resendLink: { color: colors.rose },
  btnDisabled: { opacity: 0.6 },
});
