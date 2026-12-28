import { isAuthRetryableFetchError, type User } from '@supabase/supabase-js';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { K } from '@/constants/konbini';
import { useCart } from '@/context/CartContext';
import { displayName, formatJoined, initialsOf } from '@/lib/profile';
import { missingConfigMessage, supabase } from '../../utils/supabase';

// Exactly one of these is on screen. Private details exist only inside `ready`.
type ProfileState =
  | { status: 'checking' }
  | { status: 'ready'; user: User }
  | { status: 'network'; message: string } // offline / server unreachable → Retry
  | { status: 'invalid'; message: string } // expired, revoked or unknown session → Sign In
  | { status: 'config' };

type LoadResult = { attempt: number; state: ProfileState };

const isNetworkError = (err: unknown) =>
  isAuthRetryableFetchError(err) || (err instanceof Error && /fetch|network/i.test(err.message));

export default function ProfileScreen() {
  const router = useRouter();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const { clearCart } = useCart();
  // While our own logout runs, the SIGNED_OUT listener must not navigate: logout() decides where to go.
  const loggingOut = useRef(false);

  // If the session ends while this screen exists (logout, revoked refresh token), drop the
  // verified user immediately and leave. Private data must not stay on screen.
  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setResult(null);
        if (!loggingOut.current) router.replace('/signup');
      }
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  // Re-verify every time the screen gains focus (first open, Back navigation, deep link),
  // not only on first mount.
  useFocusEffect(
    useCallback(() => {
      const client = supabase;
      if (!client) return;
      let active = true; // cleanup flag: never update this screen after it unmounts
      const finish = (state: ProfileState) => {
        if (active) setResult({ attempt, state });
      };

      const check = async () => {
        try {
          // 1) Local session? No session = guest → go to the form (replace, so Back can't return here).
          const { data: sessionData, error: sessionError } = await client.auth.getSession();
          if (!active) return;
          if (sessionError) throw sessionError;
          if (!sessionData.session) {
            router.replace('/signup');
            return;
          }

          // 2) Ask the Auth server who this really is (getSession alone only reads local storage).
          const { data, error } = await client.auth.getUser();
          if (!active) return;
          if (error || !data.user) {
            if (error && isNetworkError(error)) {
              finish({ status: 'network', message: 'Could not reach the account server.' });
            } else {
              finish({
                status: 'invalid',
                message: 'Your session has expired or is no longer valid. Please sign in again.',
              });
            }
            return;
          }
          finish({ status: 'ready', user: data.user });
        } catch (err) {
          if (!active) return;
          finish(
            isNetworkError(err)
              ? { status: 'network', message: 'Could not reach the account server.' }
              : {
                  status: 'invalid',
                  message: 'Your session could not be verified. Please sign in again.',
                },
          );
        }
      };

      void check();
      return () => {
        active = false;
      };
    }, [attempt, router]),
  );

  // Local sign-out. This SDK removes the session from the device BEFORE it asks the server to revoke
  // the refresh token, so success is judged by "is there still a session here?", not by `error` alone.
  const logout = async () => {
    const client = supabase;
    if (!client || signingOut) return;
    loggingOut.current = true;
    setSigningOut(true);
    setLogoutError('');
    try {
      let revokeFailed = false;
      try {
        const { error } = await client.auth.signOut({ scope: 'local' });
        revokeFailed = Boolean(error);
      } catch {
        revokeFailed = true;
      }
      const { data } = await client.auth.getSession();
      if (data.session) {
        // Nothing was removed: do not pretend it worked.
        setLogoutError('Could not sign out. You are still signed in. Please try again.');
        return;
      }
      clearCart(); // also done by CartProvider on SIGNED_OUT; kept explicit here
      router.replace(
        revokeFailed ? { pathname: '/signup', params: { notice: 'revoke-failed' } } : '/signup',
      );
    } finally {
      loggingOut.current = false;
      setSigningOut(false);
    }
  };

  // A result from an older attempt is ignored, so Retry never shows the previous user while loading.
  const state: ProfileState = !supabase
    ? { status: 'config' }
    : result && result.attempt === attempt
      ? result.state
      : { status: 'checking' };

  const goHome = () => router.replace('/');

  if (state.status === 'checking') {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={K.vermilion} size="large" />
        <Text style={styles.body}>Checking your account…</Text>
      </View>
    );
  }

  if (state.status === 'config') {
    return (
      <View style={styles.center}>
        <Text style={styles.kanji}>錯誤</Text>
        <Text style={styles.title}>Not configured</Text>
        <Text style={styles.body}>{missingConfigMessage}</Text>
      </View>
    );
  }

  if (state.status === 'network') {
    return (
      <View style={styles.center}>
        <Text style={styles.kanji}>圏外</Text>
        <Text style={styles.title}>You seem to be offline</Text>
        <Text style={styles.body}>{state.message} Check your connection and try again.</Text>
        <Pressable
          style={styles.button}
          onPress={() => setAttempt((a) => a + 1)}
          accessibilityRole="button">
          <Text style={styles.buttonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (state.status === 'invalid') {
    return (
      <View style={styles.center}>
        <Text style={styles.kanji}>期限</Text>
        <Text style={styles.title}>Please sign in again</Text>
        <Text style={styles.body}>{state.message}</Text>
        <Pressable
          style={styles.button}
          onPress={() => router.replace('/signup')}
          accessibilityRole="button">
          <Text style={styles.buttonText}>Sign In</Text>
        </Pressable>
      </View>
    );
  }

  const { user } = state;
  const fullName = user.user_metadata?.full_name;

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.avatar} accessibilityLabel="Profile initials">
            <Text style={styles.avatarText}>{initialsOf(fullName, user.email)}</Text>
          </View>
          <Text style={styles.name} testID="profile-name">
            {displayName(fullName)}
          </Text>
          <Text style={styles.email} testID="profile-email">
            {user.email ?? 'No email on file'}
          </Text>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>会員 Member since</Text>
            <Text style={styles.rowValue}>{formatJoined(user.created_at)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>店 Home store</Text>
            <Text style={styles.rowValue}>Hostel Gate Konbini</Text>
          </View>
        </View>

        <Pressable style={styles.button} onPress={goHome} accessibilityRole="button">
          <Text style={styles.buttonText}>Back to the store</Text>
        </Pressable>

        {logoutError ? (
          <Text style={styles.logoutError} accessibilityRole="alert">
            {logoutError}
          </Text>
        ) : null}
        <Pressable
          style={[styles.logout, signingOut && styles.logoutPending]}
          onPress={logout}
          disabled={signingOut}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          accessibilityState={{ disabled: signingOut, busy: signingOut }}>
          {signingOut ? (
            <ActivityIndicator color={K.vermilion} />
          ) : (
            <Text style={styles.logoutText}>Sign out · ログアウト</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: K.washi },
  content: { padding: 20, alignItems: 'stretch' },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    backgroundColor: K.washi,
  },
  kanji: { fontSize: 48, fontWeight: '900', color: K.vermilion },
  title: { fontSize: 22, fontWeight: '800', color: K.ink, marginTop: 8, textAlign: 'center' },
  body: { fontSize: 15, color: K.muted, marginTop: 10, textAlign: 'center' },
  card: {
    backgroundColor: K.paper,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: K.border,
    padding: 22,
    alignItems: 'center',
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: K.vermilion,
    borderWidth: 3,
    borderColor: K.gold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: K.paper, fontSize: 30, fontWeight: '900', letterSpacing: 1 },
  name: { fontSize: 22, fontWeight: '900', color: K.ink, marginTop: 12 },
  email: { fontSize: 14, color: K.muted, marginTop: 4 },
  divider: { alignSelf: 'stretch', height: 1, backgroundColor: K.border, marginVertical: 16 },
  row: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  // Label keeps its width; the value takes the rest and wraps right-aligned (no overlap at 320 px).
  rowLabel: { color: K.muted, fontWeight: '700', flexShrink: 0, marginRight: 12 },
  rowValue: { color: K.ink, fontWeight: '800', flex: 1, textAlign: 'right' },
  button: {
    marginTop: 20,
    backgroundColor: K.vermilion,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 13,
    alignItems: 'center',
  },
  buttonText: { color: K.paper, fontWeight: '800' },
  logout: {
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: K.vermilion,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutPending: { opacity: 0.6 },
  logoutText: { color: K.vermilion, fontWeight: '800' },
  logoutError: {
    marginTop: 14,
    backgroundColor: '#FBE4E2',
    borderLeftWidth: 4,
    borderLeftColor: K.vermilion,
    borderRadius: 8,
    padding: 12,
    color: K.vermilionDark,
    fontWeight: '700',
  },
});
