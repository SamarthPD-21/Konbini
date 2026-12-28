import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Only the project URL + publishable key belong here. Never the database password or a secret/service-role key.
// When either value is missing the client is null, and screens show a readable configuration error instead of crashing.
export const supabase = url && key ? createClient(url, key) : null;

export const missingConfigMessage =
  'Supabase is not configured. Copy .env.example to .env and add your project URL and publishable key.';

// Turn low-level request errors into something a student can act on.
export function friendlyError(message: string): string {
  if (/fetch|network/i.test(message)) {
    return 'Network request failed. Check your connection (or the Supabase URL) and try again.';
  }
  return message;
}
