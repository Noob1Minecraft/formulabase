export type Attempt = { id: string; correct: boolean; at: string };
export type Preferences = {
  favorites: string[];
  attempts: Attempt[];
  total: number;
  latest: Record<string, boolean>;
  pro: boolean;
  dark: boolean;
  storageAvailable: boolean;
};
export const initialPreferences: Preferences = {
  favorites: [],
  attempts: [],
  total: 0,
  latest: {},
  pro: false,
  dark: false,
  storageAvailable: true,
};
const validId = (s: string) => /^q(?:[1-9]|1\d|2[0-4])$/.test(s);
export function sanitizePreferences(value: unknown): Preferences {
  if (!value || typeof value !== 'object') return initialPreferences;
  const v = value as Partial<Preferences>;
  const attempts = Array.isArray(v.attempts)
    ? v.attempts.filter(
        (a): a is Attempt =>
          !!a &&
          typeof a.id === 'string' &&
          validId(a.id) &&
          typeof a.correct === 'boolean' &&
          typeof a.at === 'string',
      )
    : [];
  const latest: Record<string, boolean> = {};
  if (v.latest && typeof v.latest === 'object')
    for (const [id, correct] of Object.entries(v.latest))
      if (validId(id) && typeof correct === 'boolean') latest[id] = correct;
  for (const a of attempts) latest[a.id] = a.correct;
  return {
    favorites: Array.isArray(v.favorites)
      ? v.favorites.filter((s): s is string => typeof s === 'string').slice(0, 100)
      : [],
    attempts: attempts.slice(-1000),
    total:
      typeof v.total === 'number' && Number.isSafeInteger(v.total) && v.total >= attempts.length
        ? v.total
        : attempts.length,
    latest,
    pro: v.pro === true,
    dark: v.dark === true,
    storageAvailable: true,
  };
}
export function addAttempt(v: Preferences, id: string, correct: boolean): Preferences {
  return {
    ...v,
    total: v.total + 1,
    latest: { ...v.latest, [id]: correct },
    attempts: [...v.attempts, { id, correct, at: new Date().toISOString() }].slice(-1000),
  };
}
