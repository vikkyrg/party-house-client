import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { safeGetItem, safeSetItem, safeRemoveItem, safeSessionStorage, safeLocalStorage } from './safeStorage';

describe('safeStorage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    safeSessionStorage.clear();
    safeLocalStorage.clear();
  });

  it('reads and writes to window.sessionStorage when available', () => {
    safeSessionStorage.setItem('test-key', 'hello');
    expect(safeSessionStorage.getItem('test-key')).toBe('hello');
    expect(window.sessionStorage.getItem('test-key')).toBe('hello');
  });

  it('gracefully handles QuotaExceededError in Safari Private Browsing without throwing', () => {
    // Simulate Safari Private Browsing quota error
    const quotaError = new DOMException('The quota has been exceeded.', 'QuotaExceededError');
    vi.spyOn(window.sessionStorage, 'setItem').mockImplementation(() => {
      throw quotaError;
    });

    expect(() => {
      safeSessionStorage.setItem('booking-hold', 'hold-xyz-123');
    }).not.toThrow();

    // In-memory fallback still holds the value
    expect(safeSessionStorage.getItem('booking-hold')).toBe('hold-xyz-123');
  });

  it('gracefully handles storage access exceptions during getItem or removeItem', () => {
    vi.spyOn(window.sessionStorage, 'getItem').mockImplementation(() => {
      throw new DOMException('SecurityError', 'SecurityError');
    });

    expect(() => safeSessionStorage.getItem('random-key')).not.toThrow();
    expect(safeSessionStorage.getItem('random-key')).toBeNull();
  });

  it('removes items from both window storage and in-memory fallback', () => {
    safeSessionStorage.setItem('delete-me', 'val');
    expect(safeSessionStorage.getItem('delete-me')).toBe('val');

    safeSessionStorage.removeItem('delete-me');
    expect(safeSessionStorage.getItem('delete-me')).toBeNull();
  });
});
