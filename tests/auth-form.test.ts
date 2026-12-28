import assert from 'node:assert/strict';
import { test } from 'node:test';

import { hasErrors, validateAuthForm, type AuthFormValues } from '../src/lib/auth-form.ts';

const form = (v: Partial<AuthFormValues>): AuthFormValues => ({
  fullName: '', email: '', password: '', confirmPassword: '', ...v,
});
const good = form({ fullName: 'Aiko Tanaka', email: 'aiko@campus.edu', password: 'onigiri-88', confirmPassword: 'onigiri-88' });

test('blank and malformed emails are blocked in both modes', () => {
  for (const mode of ['signup', 'signin'] as const) {
    assert.ok(validateAuthForm(mode, { ...good, email: '' }).email);
    assert.ok(validateAuthForm(mode, { ...good, email: '   ' }).email);
    assert.ok(validateAuthForm(mode, { ...good, email: 'aiko@campus' }).email);
    assert.ok(validateAuthForm(mode, { ...good, email: 'aiko campus.edu' }).email);
  }
});

test('email and name are trimmed for validation', () => {
  assert.equal(hasErrors(validateAuthForm('signup', { ...good, email: '  aiko@campus.edu ', fullName: ' Aiko ' })), false);
  assert.ok(validateAuthForm('signup', { ...good, fullName: '   ' }).fullName);
});

test('signup: short password and mismatched confirmation are blocked', () => {
  assert.ok(validateAuthForm('signup', { ...good, password: 'short7!', confirmPassword: 'short7!' }).password);
  assert.ok(validateAuthForm('signup', { ...good, confirmPassword: 'onigiri-89' }).confirmPassword);
  assert.ok(validateAuthForm('signup', { ...good, confirmPassword: '' }).confirmPassword);
});

test('password is never trimmed: a trailing space makes the confirmation differ', () => {
  assert.ok(validateAuthForm('signup', { ...good, confirmPassword: 'onigiri-88 ' }).confirmPassword);
});

test('sign-in needs only email + password, no confirmation and no name', () => {
  const errors = validateAuthForm('signin', form({ email: 'aiko@campus.edu', password: 'x' }));
  assert.equal(hasErrors(errors), false);
  assert.ok(validateAuthForm('signin', form({ email: 'aiko@campus.edu' })).password);
});

test('a fully valid signup has no errors', () => {
  assert.deepEqual(validateAuthForm('signup', good), {});
});

import { authErrorMessage } from '../src/lib/auth-form.ts';

test('auth errors map to short friendly text', () => {
  assert.equal(authErrorMessage('Invalid login credentials'), 'Wrong email or password.');
  assert.match(authErrorMessage('User already registered'), /already exists/);
  assert.match(authErrorMessage('TypeError: Failed to fetch'), /Network request failed/);
});
