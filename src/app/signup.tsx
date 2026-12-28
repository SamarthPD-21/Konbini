import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { K } from '@/constants/konbini';
import {
  authErrorMessage,
  hasErrors,
  validateAuthForm,
  type AuthFormErrors,
  type AuthFormValues,
  type AuthMode,
} from '@/lib/auth-form';
import { missingConfigMessage, supabase } from '../../utils/supabase';

const EMPTY_FORM: AuthFormValues = { fullName: '', email: '', password: '', confirmPassword: '' };

type FieldProps = TextInputProps & { label: string; error?: string };

// Label + input + accessible error text, used for every field.
function Field({ label, error, ...input }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...input}
        style={[styles.input, error ? styles.inputError : null]}
        placeholderTextColor={K.muted}
        accessibilityLabel={label}
        accessibilityHint={error}
      />
      {error ? (
        <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

export default function SignupScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [values, setValues] = useState<AuthFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<AuthFormErrors>({});
  const params = useLocalSearchParams<{ notice?: string }>();
  // Set by profile logout when this device was signed out but the server could not be reached.
  const [notice, setNotice] = useState(
    params.notice === 'revoke-failed'
      ? 'Signed out on this device. The server could not be reached, so the old session could not be revoked remotely; it will expire on its own.'
      : '',
  );
  const [formError, setFormError] = useState('');
  const [pending, setPending] = useState(false);
  // Synchronous lock: a second tap in the same frame sees it before React re-renders with pending=true.
  const inFlight = useRef(false);

  const isSignup = mode === 'signup';

  const update = (key: keyof AuthFormValues) => (text: string) => {
    setValues((prev) => ({ ...prev, [key]: text }));
    setNotice('');
    setFormError('');
  };

  // Switching modes keeps name/email but wipes passwords, errors and any notice.
  const switchMode = () => {
    if (pending) return;
    setFormError('');
    setMode((m) => (m === 'signup' ? 'signin' : 'signup'));
    setValues((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    setErrors({});
    setNotice('');
  };

  const clearPasswords = () =>
    setValues((prev) => ({ ...prev, password: '', confirmPassword: '' }));

  const submit = async () => {
    if (inFlight.current) return; // ignore repeated taps while a request is pending
    const found = validateAuthForm(mode, values);
    setErrors(found);
    setNotice('');
    setFormError('');
    if (hasErrors(found)) return;
    if (!supabase) {
      setFormError(missingConfigMessage);
      return;
    }

    inFlight.current = true;
    setPending(true);
    const email = values.email.trim();
    try {
      // The password goes only to Supabase Auth; it is never stored in our own tables or logged.
      const { data, error } = isSignup
        ? await supabase.auth.signUp({
            email,
            password: values.password,
            options: { data: { full_name: values.fullName.trim() } },
          })
        : await supabase.auth.signInWithPassword({ email, password: values.password });

      if (error) {
        setFormError(authErrorMessage(error.message));
        return;
      }
      // A user object is NOT a login. Only a real session counts as signed in.
      if (data.session) {
        clearPasswords();
        router.replace('/profile');
        return;
      }
      clearPasswords();
      setNotice(
        isSignup
          ? 'Account created, but there is no session yet. Check your inbox to confirm your email, then sign in.'
          : 'Sign-in did not return a session. Please try again.',
      );
    } catch (err) {
      setFormError(authErrorMessage(err instanceof Error ? err.message : 'network'));
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  };

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          <View style={styles.hero}>
            <Text style={styles.heroKanji}>{isSignup ? '入会' : '会員'}</Text>
            <Text style={styles.title}>
              {isSignup ? 'Join Konbini Campus' : 'Welcome back, senpai'}
            </Text>
            <Text style={styles.subtitle}>
              {isSignup
                ? 'Create your student account to keep your profile close.'
                : 'Sign in with your campus email.'}
            </Text>
          </View>

          {/* Mode switch */}
          <View style={styles.segment} accessibilityRole="tablist">
            {(['signup', 'signin'] as const).map((m) => (
              <Pressable
                key={m}
                style={[styles.segmentButton, mode === m && styles.segmentActive]}
                onPress={() => mode !== m && switchMode()}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === m }}
                accessibilityLabel={m === 'signup' ? 'Create account mode' : 'Sign in mode'}>
                <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>
                  {m === 'signup' ? 'Create account' : 'Sign in'}
                </Text>
              </Pressable>
            ))}
          </View>

          {isSignup && (
            <Field
              label="Full name"
              placeholder="Aiko Tanaka"
              value={values.fullName}
              onChangeText={update('fullName')}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              error={errors.fullName}
            />
          )}
          <Field
            label="Email"
            placeholder="senpai@campus.edu"
            value={values.email}
            onChangeText={update('email')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            error={errors.email}
          />
          <Field
            label="Password"
            placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
            value={values.password}
            onChangeText={update('password')}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            textContentType={isSignup ? 'newPassword' : 'password'}
            error={errors.password}
          />
          {isSignup && (
            <Field
              label="Confirm password"
              placeholder="Type it once more"
              value={values.confirmPassword}
              onChangeText={update('confirmPassword')}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              error={errors.confirmPassword}
              returnKeyType="done"
              onSubmitEditing={submit}
            />
          )}

          {formError ? (
            <Text
              style={styles.formError}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite">
              {formError}
            </Text>
          ) : null}

          {notice ? (
            <Text style={styles.notice} accessibilityLiveRegion="polite">
              {notice}
            </Text>
          ) : null}

          <Pressable
            style={({ pressed }) => [
              styles.submit,
              pressed && styles.submitPressed,
              pending && styles.submitPending,
            ]}
            onPress={submit}
            disabled={pending}
            accessibilityRole="button"
            accessibilityState={{ disabled: pending, busy: pending }}
            accessibilityLabel={isSignup ? 'Create account' : 'Sign in'}>
            {pending ? (
              <View style={styles.pendingRow}>
                <ActivityIndicator color={K.paper} />
                <Text style={styles.submitText}>
                  {isSignup ? '  Creating account…' : '  Signing in…'}
                </Text>
              </View>
            ) : (
              <Text style={styles.submitText}>{isSignup ? 'Create account' : 'Sign in'}</Text>
            )}
          </Pressable>

          <Pressable onPress={switchMode} accessibilityRole="button" style={styles.switchLink}>
            <Text style={styles.switchText}>
              {isSignup ? 'Already a member? Sign in' : 'New here? Create an account'}
            </Text>
          </Pressable>

          <Pressable onPress={goBack} accessibilityRole="button" style={styles.backLink}>
            <Text style={styles.backText}>‹ Back to the store</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: K.washi },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 48 },
  hero: { alignItems: 'center', marginBottom: 18 },
  heroKanji: {
    fontSize: 30,
    fontWeight: '900',
    color: K.paper,
    backgroundColor: K.vermilion,
    borderRadius: 14,
    overflow: 'hidden',
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  title: { fontSize: 24, fontWeight: '900', color: K.ink, marginTop: 12, textAlign: 'center' },
  subtitle: { fontSize: 14, color: K.muted, marginTop: 6, textAlign: 'center' },
  segment: {
    flexDirection: 'row',
    backgroundColor: K.cream,
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
  },
  segmentButton: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  segmentActive: { backgroundColor: K.sumi },
  segmentText: { fontWeight: '800', color: K.muted },
  segmentTextActive: { color: K.gold },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '800', color: K.ink, marginBottom: 6 },
  input: {
    backgroundColor: K.paper,
    borderWidth: 1.5,
    borderColor: K.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: K.ink,
  },
  inputError: { borderColor: K.vermilion },
  error: { color: K.vermilionDark, fontSize: 12, fontWeight: '700', marginTop: 5 },
  notice: {
    backgroundColor: K.cream,
    borderLeftWidth: 4,
    borderLeftColor: K.gold,
    borderRadius: 8,
    padding: 12,
    color: K.ink,
    marginBottom: 12,
  },
  submit: {
    backgroundColor: K.vermilion,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  submitPressed: { backgroundColor: K.vermilionDark },
  submitPending: { opacity: 0.75 },
  pendingRow: { flexDirection: 'row', alignItems: 'center' },
  formError: {
    backgroundColor: '#FBE4E2',
    borderLeftWidth: 4,
    borderLeftColor: K.vermilion,
    borderRadius: 8,
    padding: 12,
    color: K.vermilionDark,
    fontWeight: '700',
    marginBottom: 12,
  },
  submitText: { color: K.paper, fontSize: 16, fontWeight: '900' },
  switchLink: { alignItems: 'center', marginTop: 16 },
  switchText: { color: K.vermilion, fontWeight: '800' },
  backLink: { alignItems: 'center', marginTop: 14 },
  backText: { color: K.muted, fontWeight: '700' },
});
