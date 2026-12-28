// Pure form rules for the account screen (no React, so tests/auth-form.test.ts can run them in Node).

export type AuthMode = 'signup' | 'signin';

export type AuthFormValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthFormErrors = Partial<Record<keyof AuthFormValues, string>>;

export const MIN_PASSWORD_LENGTH = 8;

// "something@something.tld", no spaces: reasonable, not RFC-perfect. The server has the final say.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Valid signup:  name (trimmed) non-empty, email matches, password ≥ 8, confirm === password.
 * Valid sign-in: email matches, password non-empty (length is the server's business on login).
 * Name and email are judged trimmed; the password is NEVER trimmed or altered.
 */
export function validateAuthForm(mode: AuthMode, values: AuthFormValues): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const email = values.email.trim();

  if (mode === 'signup' && values.fullName.trim() === '') {
    errors.fullName = 'Please enter your full name.';
  }

  if (email === '') {
    errors.email = 'Email is required.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email, e.g. senpai@campus.edu.';
  }

  if (values.password === '') {
    errors.password = 'Password is required.';
  } else if (mode === 'signup' && values.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (mode === 'signup') {
    if (values.confirmPassword === '') {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (values.confirmPassword !== values.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  return errors;
}

export const hasErrors = (errors: AuthFormErrors) => Object.keys(errors).length > 0;

// Short, non-technical messages for common Supabase Auth errors. Never echoes credentials.
export function authErrorMessage(message: string): string {
  if (/invalid login credentials/i.test(message)) return 'Wrong email or password.';
  if (/already registered|already exists/i.test(message)) {
    return 'An account with this email already exists. Try signing in.';
  }
  if (/email not confirmed/i.test(message)) return 'Please confirm your email first, then sign in.';
  if (/password should be|weak password/i.test(message)) return 'That password is too weak. Try a longer one.';
  if (/rate limit|too many/i.test(message)) return 'Too many attempts. Wait a minute and try again.';
  if (/fetch|network/i.test(message)) return 'Network request failed. Check your connection and try again.';
  return message;
}
