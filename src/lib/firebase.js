import { getApps, initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firestore rules: to be provided by the user.

const FIREBASE_CONFIG_STORAGE_KEY = '37.8x_firebase_config';

export const REQUIRED_FIREBASE_KEYS = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
];

/**
 * Parses either a raw JSON object or a Firebase Console snippet such as:
 * `const firebaseConfig = { apiKey: "...", ... };`
 */
export function parseFirebaseConfigInput(rawInput) {
  const text = (rawInput || '').trim();
  if (!text) {
    return {
      config: null,
      error: 'Please paste your Firebase config object or snippet.',
    };
  }

  // Strip JS single-line and block comments while keeping URLs like https:// intact.
  const withoutComments = text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

  const configAssignMatch = withoutComments.match(
    /firebaseConfig\s*=\s*(\{[\s\S]*?\})/
  );

  let objectBlock = '';
  if (configAssignMatch) {
    objectBlock = configAssignMatch[1];
  } else {
    const firstBrace = withoutComments.indexOf('{');
    const lastBrace = withoutComments.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      objectBlock = withoutComments.slice(firstBrace, lastBrace + 1);
    }
  }

  if (!objectBlock) {
    return {
      config: null,
      error:
        'Could not find a config object `{ ... }`. Paste the raw JSON or the `const firebaseConfig = { ... }` snippet from Firebase Console.',
    };
  }
  let parsed = null;

  // 1. Try strict JSON first.
  try {
    parsed = JSON.parse(objectBlock);
  } catch {
    // 2. Fallback: extract key-value pairs from JS object literal syntax.
    parsed = {};
    const pairPattern =
      /["']?([a-zA-Z0-9_]+)["']?\s*:\s*(?:"([^"]*)"|'([^']*)')/g;
    let match;
    while ((match = pairPattern.exec(objectBlock)) !== null) {
      const key = match[1];
      const value = (match[2] ?? match[3] ?? '').trim();
      if (key && value) {
        parsed[key] = value;
      }
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      config: null,
      error: 'Invalid Firebase config format.',
    };
  }

  const normalized = {};
  const missing = [];

  for (const key of REQUIRED_FIREBASE_KEYS) {
    const val = typeof parsed[key] === 'string' ? parsed[key].trim() : '';
    if (!val) {
      missing.push(key);
    } else {
      normalized[key] = val;
    }
  }

  if (typeof parsed.measurementId === 'string' && parsed.measurementId.trim()) {
    normalized.measurementId = parsed.measurementId.trim();
  }

  if (missing.length > 0) {
    return {
      config: null,
      error: `Missing required Firebase field(s): ${missing.join(', ')}.`,
    };
  }

  return { config: normalized, error: '' };
}

export function getSavedFirebaseConfig() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const hasAll = REQUIRED_FIREBASE_KEYS.every(
      (key) => typeof parsed?.[key] === 'string' && parsed[key].trim() !== ''
    );
    return hasAll ? parsed : null;
  } catch {
    return null;
  }
}

export function saveFirebaseConfig(config) {
  window.localStorage.setItem(FIREBASE_CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export function resetFirebaseConfig() {
  window.localStorage.removeItem(FIREBASE_CONFIG_STORAGE_KEY);
}

const savedConfig = getSavedFirebaseConfig();

let app = null;
let db = null;
let initError = '';

if (savedConfig) {
  try {
    app = getApps().length > 0 ? getApps()[0] : initializeApp(savedConfig);
    db = getFirestore(app);
  } catch (error) {
    console.error('[37.8x firebase] Initialization failed:', error);
    initError = error?.message || 'Failed to initialize Firebase.';
    app = null;
    db = null;
  }
}

export const isFirebaseConfigured = Boolean(app && db);
export const firebaseInitError = initError;
export { app, db };
