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
import { colors, typography } from '../../theme';
import {
  BackButton,
  GradientButton,
  Screen,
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
      const isOnboarded = data?.data?.user?.isOnboarded ?? data?.user?.isOnboarded;
      const dest = isOnboarded === true ? 'Main' : 'ProfileSetup';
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
      const isOnboarded = data?.data?.user?.isOnboarded ?? data?.user?.isOnboarded;
      const dest = isOnboarded === true ? 'Main' : 'ProfileSetup';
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

  const heading =
    loginMethod === 'phone' ? (phase === 'phone' ? 'Enter phone.' : 'Verify OTP.') : 'Sign in.';

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.container}>
          <ScrollView
            contentContainerStyle={styles.inner}
            bounces={false}
            keyboardShouldPersistTaps="handled"
          >
            <BackButton onPress={handleBack} />

            <Text style={styles.eyebrow}>Exclusive Circle</Text>
            <Text style={styles.title}>{heading}</Text>

            {/* Method toggle */}
            <View style={styles.methodToggle}>
              <TouchableOpacity
                style={[styles.methodTab, loginMethod === 'phone' && styles.methodTabActive]}
                onPress={() => switchMethod('phone')}
                activeOpacity={0.8}
              >
                <Text style={[styles.methodTabText, loginMethod === 'phone' && styles.methodTabTextActive]}>
                  Mobile
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.methodTab, loginMethod === 'email' && styles.methodTabActive]}
                onPress={() => switchMethod('email')}
                activeOpacity={0.8}
              >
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

                <Text style={styles.fieldLabel}>MOBILE NUMBER</Text>
                <TouchableOpacity
                  style={styles.inputField}
                  onPress={() => phoneRef.current?.focus()}
                  activeOpacity={1}
                >
                  <Text style={styles.countryCode}>{COUNTRY_CODE}</Text>
                  <View style={styles.phSep} />
                  <TextInput
                    ref={phoneRef}
                    style={styles.inputText}
                    value={phone}
                    onChangeText={t => setPhone(t.replace(/[^0-9\s]/g, '').slice(0, 13))}
                    placeholder="98765 43210"
                    placeholderTextColor={colors.goldText}
                    keyboardType="phone-pad"
                    returnKeyType="done"
                    onSubmitEditing={sendOTP}
                    autoFocus
                  />
                </TouchableOpacity>

                <Text style={styles.helper}>No passwords. We send a 6-digit code to sign you in.</Text>

                <GradientButton
                  title={loading ? 'Sending…' : 'Send code'}
                  onPress={loading ? undefined : sendOTP}
                  disabled={loading}
                  style={styles.cta}
                />
              </>
            )}

            {loginMethod === 'phone' && phase === 'otp' && (
              <>
                <Text style={styles.sub}>
                  Code sent to{' '}
                  <Text style={styles.subStrong}>{COUNTRY_CODE} {phone}</Text>
                  {' · '}
                  <Text style={styles.linkText} onPress={handleResend}>Change</Text>
                </Text>

                <TextInput
                  ref={otpRef}
                  style={styles.otpInput}
                  value={otp}
                  onChangeText={t => setOtp(t.replace(/\D/g, '').slice(0, OTP_LENGTH))}
                  keyboardType="number-pad"
                  maxLength={OTP_LENGTH}
                  placeholder="······"
                  placeholderTextColor={colors.goldText}
                  autoFocus
                />

                {countdown > 0 ? (
                  <Text style={styles.resend}>
                    Resend in <Text style={styles.linkText}>0:{String(countdown).padStart(2, '0')}</Text>
                  </Text>
                ) : (
                  <Text style={styles.resend} onPress={handleResend}>
                    Didn't get it? <Text style={styles.linkText}>Resend OTP</Text>
                  </Text>
                )}

                <GradientButton
                  title={loading ? 'Verifying…' : 'Verify'}
                  onPress={loading ? undefined : verifyOTP}
                  disabled={loading}
                  style={styles.cta}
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
                  <TextInput
                    ref={emailRef}
                    style={styles.inputText}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor={colors.goldText}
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
                  <TextInput
                    ref={passwordRef}
                    style={styles.inputText}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="min. 6 characters"
                    placeholderTextColor={colors.goldText}
                    secureTextEntry={!showPassword}
                    returnKeyType="done"
                    onSubmitEditing={signInWithEmail}
                  />
                  <Text style={styles.eyeToggle} onPress={() => setShowPassword(v => !v)}>
                    {showPassword ? 'Hide' : 'Show'}
                  </Text>
                </TouchableOpacity>

                <GradientButton
                  title={loading ? 'Signing in…' : 'Sign in'}
                  onPress={loading ? undefined : signInWithEmail}
                  disabled={loading}
                  style={styles.cta}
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
                  <Text style={styles.outlineBtnText}>Create account</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  inner: {
    padding: 28,
    paddingTop: 12,
    paddingBottom: 40,
  },
  eyebrow: {
    fontFamily: typography.body,
    marginTop: 22,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  title: {
    fontFamily: typography.display,
    fontSize: 30,
    fontWeight: '500',
    color: colors.ink,
    marginTop: 10,
  },
  sub: {
    fontFamily: typography.body,
    fontSize: 14,
    color: 'rgba(32,33,30,0.5)',
    lineHeight: 22,
    marginTop: 6,
  },
  subStrong: { color: colors.ink, fontWeight: '600' },
  linkText: { color: '#B4643E', fontWeight: '600' },

  // Method toggle
  methodToggle: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 24,
  },
  methodTab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.12)',
    backgroundColor: colors.card,
  },
  methodTabActive: {
    backgroundColor: colors.dark,
    borderColor: colors.dark,
  },
  methodTabText: {
    fontFamily: typography.body,
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.ink,
  },
  methodTabTextActive: { color: colors.cream },

  fieldLabel: {
    fontFamily: typography.body,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.6,
    color: 'rgba(32,33,30,0.55)',
    marginTop: 26,
  },

  // Shared input field
  inputField: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.12)',
    borderRadius: 13,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  inputText: {
    fontFamily: typography.body,
    flex: 1,
    fontSize: 15,
    color: colors.ink,
    padding: 0,
  },
  eyeToggle: {
    fontFamily: typography.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.goldText,
  },
  helper: {
    fontFamily: typography.body,
    fontSize: 12,
    color: 'rgba(32,33,30,0.45)',
    lineHeight: 19,
    marginTop: 12,
  },

  // Phone-specific
  countryCode: {
    fontFamily: typography.body,
    fontSize: 14,
    color: colors.goldText,
    fontWeight: '700',
  },
  phSep: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(32,33,30,0.12)',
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
    backgroundColor: 'rgba(32,33,30,0.12)',
  },
  dividerLabel: {
    fontFamily: typography.body,
    fontSize: 10,
    color: 'rgba(32,33,30,0.4)',
    letterSpacing: 2,
  },
  outlineBtn: {
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.18)',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  outlineBtnText: {
    fontFamily: typography.body,
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },

  // OTP
  otpInput: {
    fontFamily: typography.body,
    marginTop: 20,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.12)',
    borderRadius: 14,
    paddingVertical: 14,
    fontSize: 26,
    fontWeight: '600',
    color: colors.ink,
    textAlign: 'center',
    letterSpacing: 14,
    width: 190,
    alignSelf: 'center',
  },
  resend: {
    fontFamily: typography.body,
    textAlign: 'center',
    fontSize: 12,
    color: 'rgba(32,33,30,0.45)',
    marginTop: 10,
  },

  cta: { marginTop: 24 },
});
