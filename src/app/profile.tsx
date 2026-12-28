import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { K } from '@/constants/konbini';

// A17 placeholder: reached only after Supabase returned a real session. The protected profile arrives in A18.
export default function ProfileScreen() {
  const router = useRouter();
  return (
    <View style={styles.center}>
      <Text style={styles.kanji}>会員</Text>
      <Text style={styles.title}>Signed in</Text>
      <Text style={styles.body}>Your profile details open here in the next step, senpai.</Text>
      <Pressable style={styles.button} onPress={() => router.replace('/')} accessibilityRole="button">
        <Text style={styles.buttonText}>Back to the store</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28, backgroundColor: K.washi },
  kanji: { fontSize: 48, fontWeight: '900', color: K.vermilion },
  title: { fontSize: 24, fontWeight: '800', color: K.ink, marginTop: 8 },
  body: { fontSize: 15, color: K.muted, marginTop: 10, textAlign: 'center' },
  button: { marginTop: 20, backgroundColor: K.vermilion, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 },
  buttonText: { color: K.paper, fontWeight: '800' },
});
