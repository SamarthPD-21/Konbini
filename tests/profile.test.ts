import assert from 'node:assert/strict';
import { test } from 'node:test';

import { displayName, formatJoined, initialsOf } from '../src/lib/profile.ts';

test('initials from full name, single name, email, or nothing', () => {
  assert.equal(initialsOf('Aiko Tanaka', 'a@b.dev'), 'AT');
  assert.equal(initialsOf('  kenji   mori  sato ', undefined), 'KS');
  assert.equal(initialsOf('aiko', undefined), 'AI');
  assert.equal(initialsOf(undefined, 'yuki@campus.edu'), 'YU');
  assert.equal(initialsOf('   ', ''), '会');
  assert.equal(initialsOf(42, undefined), '会');
});

test('missing or junk metadata falls back safely', () => {
  assert.equal(displayName(undefined), 'Konbini member');
  assert.equal(displayName('  '), 'Konbini member');
  assert.equal(displayName({ evil: true }), 'Konbini member');
  assert.equal(displayName(' Aiko Tanaka '), 'Aiko Tanaka');
});

test('joined date formats or says Unknown', () => {
  assert.match(formatJoined('2026-12-28T10:00:00Z'), /2026/);
  assert.equal(formatJoined(undefined), 'Unknown');
  assert.equal(formatJoined('not-a-date'), 'Unknown');
});
