import { safeSessionStorage } from './safeStorage';

const BOOKING_DRAFT_KEY = 'rio-booking-draft';

export function readBookingDraft() {
  const savedDraft = safeSessionStorage.getItem(BOOKING_DRAFT_KEY);
  if (!savedDraft) return null;

  try {
    const draft = JSON.parse(savedDraft);
    return draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : null;
  } catch {
    safeSessionStorage.removeItem(BOOKING_DRAFT_KEY);
    return null;
  }
}

export function writeBookingDraft(draft) {
  safeSessionStorage.setItem(BOOKING_DRAFT_KEY, JSON.stringify(draft));
}

export function clearBookingDraft() {
  safeSessionStorage.removeItem(BOOKING_DRAFT_KEY);
}

