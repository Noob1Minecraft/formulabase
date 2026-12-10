import { it, expect } from 'vitest';
import { sanitizePreferences, addAttempt } from '../src/lib/preferences';
it('preserves lifetime count and latest results beyond history limit', () => {
  let v = sanitizePreferences(null);
  v = addAttempt(v, 'q2', true);
  for (let i = 0; i < 1001; i++) v = addAttempt(v, 'q1', false);
  expect(v.attempts).toHaveLength(1000);
  expect(v.total).toBe(1002);
  expect(v.latest.q2).toBe(true);
  expect(sanitizePreferences(JSON.parse(JSON.stringify(v))).latest.q2).toBe(true);
});
it('migrates old records and tolerates corrupt data', () => {
  expect(
    sanitizePreferences({ attempts: [{ id: 'q2', correct: true, at: '2026-12-10' }] }).latest.q2,
  ).toBe(true);
  expect(
    sanitizePreferences({ favorites: [2, 'pythagoras'], attempts: [null, {}], latest: null }),
  ).toMatchObject({ favorites: ['pythagoras'], attempts: [], total: 0, latest: {} });
});
