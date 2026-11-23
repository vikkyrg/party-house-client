/**
 * safeStorage.js
 *
 * Safe wrapper around Web Storage (sessionStorage / localStorage) to prevent
 * unhandled QuotaExceededError / DOMException 22 ("The quota has been exceeded.")
 * which occurs in iOS Safari (particularly Private Browsing mode, full storage,
 * or embedded WebViews).
 *
 * Provides a fallback in-memory store so that get/set/remove operations succeed
 * transparently without crashing the application or interrupting the booking flow.
 */

const memorySessionStore = new Map();
const memoryLocalStore = new Map();

function getMemoryStore(type) {
  return type === 'localStorage' ? memoryLocalStore : memorySessionStore;
}

export function safeGetItem(key, type = 'sessionStorage') {
  try {
    if (typeof window !== 'undefined' && window[type]) {
      const item = window[type].getItem(key);
      if (item !== null) return item;
    }
  } catch (err) {
    // Safari Private Browsing or security policy can throw on read
  }
  return getMemoryStore(type).get(key) ?? null;
}

export function safeSetItem(key, value, type = 'sessionStorage') {
  const stringValue = String(value);
  try {
    if (typeof window !== 'undefined' && window[type]) {
      window[type].setItem(key, stringValue);
      return;
    }
  } catch (err) {
    // Catch DOMException 22 / QuotaExceededError / NS_ERROR_DOM_QUOTA_REACHED
  }
  getMemoryStore(type).set(key, stringValue);
}

export function safeRemoveItem(key, type = 'sessionStorage') {
  try {
    if (typeof window !== 'undefined' && window[type]) {
      window[type].removeItem(key);
    }
  } catch (err) {
    // Ignore error
  }
  getMemoryStore(type).delete(key);
}

export const safeSessionStorage = {
  getItem: (key) => safeGetItem(key, 'sessionStorage'),
  setItem: (key, val) => safeSetItem(key, val, 'sessionStorage'),
  removeItem: (key) => safeRemoveItem(key, 'sessionStorage'),
  clear: () => {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.clear();
      }
    } catch {}
    memorySessionStore.clear();
  },
};

export const safeLocalStorage = {
  getItem: (key) => safeGetItem(key, 'localStorage'),
  setItem: (key, val) => safeSetItem(key, val, 'localStorage'),
  removeItem: (key) => safeRemoveItem(key, 'localStorage'),
  clear: () => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.clear();
      }
    } catch {}
    memoryLocalStore.clear();
  },
};

