'use client';
import { useSyncExternalStore } from 'react';
import {
  initialPreferences as initial,
  sanitizePreferences as sanitize,
  addAttempt,
  type Preferences,
} from '../lib/preferences';
let current = initial;
let loaded = false;
const listeners = new Set<() => void>();
function read() {
  try {
    return sanitize(JSON.parse(localStorage.getItem('formulabase-v1') || 'null'));
  } catch {
    return { ...initial, storageAvailable: false };
  }
}
function snapshot() {
  if (!loaded && typeof window !== 'undefined') {
    current = read();
    loaded = true;
  }
  return current;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === 'formulabase-v1' || event.key === null) {
      current = read();
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}
function update(change: (v: Preferences) => Preferences) {
  current = change(snapshot());
  try {
    localStorage.setItem('formulabase-v1', JSON.stringify(current));
    current = { ...current, storageAvailable: true };
  } catch {
    current = { ...current, storageAvailable: false };
  }
  listeners.forEach((l) => l());
}
export function usePreferences() {
  const value = useSyncExternalStore(subscribe, snapshot, () => initial);
  return {
    value,
    toggleFavorite: (id: string) =>
      update((v) => ({
        ...v,
        favorites: v.favorites.includes(id)
          ? v.favorites.filter((s) => s !== id)
          : [...v.favorites, id],
      })),
    toggleTheme: () => update((v) => ({ ...v, dark: !v.dark })),
    togglePro: () => update((v) => ({ ...v, pro: !v.pro })),
    record: (id: string, correct: boolean) => update((v) => addAttempt(v, id, correct)),
    reset: () => update((v) => ({ ...initial, dark: v.dark })),
  };
}
