import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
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
  hasErrors,
  validateAuthForm,
  type AuthFormErrors,
  type AuthFormValues,
  type AuthMode,
} from '@/lib/auth-form';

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
  const [notice, setNotice] = useState('');

  const isSignup = mode === 'signup';

  const update = (key: keyof AuthFormValues) => (text: string) => {
    setValues((prev) => ({ ...prev, [key]: text }));
    setNotice('');
  };

  // Switching modes keeps name/email but wipes passwords, errors and any notice.
  const switchMode = () => {
    setMode((m) => (m === 'signup' ? 'signin' : 'signup'));
    setValues((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    setErrors({});
    setNotice('');
  };

  const submit = () => {
    const found = validateAuthForm(mode, values);
    setErrors(found);
    if (hasErrors(found)) {
      setNotice('');
      return;
    }
    // A16 checkpoint: the form is valid, but NOTHING is authenticated yet (Supabase Auth arrives in A17).
    setNotice(
      isSignup
        ? 'Form looks good! Account creation is not connected yet.'
        : 'Form looks good! Sign-in is not connected yet.',
    );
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
            <Text style={styles.title}>{isSignup ? 'Join Konbini Campus' : 'Welcome back, senpai'}</Text>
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

          {notice ? (
            <Text style={styles.notice} accessibilityLiveRegion="polite">
              {notice}
            </Text>
          ) : null}

          <Pressable
            style={({ pressed }) => [styles.submit, pressed && styles.submitPressed]}
            onPress={submit}
            accessibilityRole="button"
            accessibilityLabel={isSignup ? 'Create account' : 'Sign in'}>
            <Text style={styles.submitText}>{isSignup ? 'Create account' : 'Sign in'}</Text>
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
  submitText: { color: K.paper, fontSize: 16, fontWeight: '900' },
  switchLink: { alignItems: 'center', marginTop: 16 },
  switchText: { color: K.vermilion, fontWeight: '800' },
  backLink: { alignItems: 'center', marginTop: 14 },
  backText: { color: K.muted, fontWeight: '700' },
});
