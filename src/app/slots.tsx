import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { PUBLIC_SLOTS, type PlanId, type PlanSlots } from './plans';

// Same deployed Apps Script endpoint used by lead and screenshot submissions.
export const SHEET_URL = 'https://script.google.com/macros/s/AKfycbw0jK19ZFHyodAQBnho4xbSX7hg2qa9MTy6n1XIM0edHc_VxX2J6eno-2COBwAmN1dccg/exec';

type SlotReply = { plans?: Partial<Record<PlanId, number>>; status?: 'saved' | 'error' | 'pending'; message?: string };
type SlotContextValue = {
  slots: PlanSlots;
  isLive: boolean;
  refresh: () => Promise<void>;
  setConfirmedSlots: (plans: PlanSlots) => void;
};

const SlotsContext = createContext<SlotContextValue | null>(null);

function requestStatus(params: Record<string, string>, timeoutMs = 6500): Promise<SlotReply> {
  if (!SHEET_URL) return Promise.reject(new Error('Slot service is temporarily unavailable'));
  return new Promise((resolve, reject) => {
    // Apps Script JSONP avoids CORS while exposing ONLY the public per-plan counts
    // and an opaque receipt status; names, phones and images are never returned.
    const key = '__dsSlots_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    const callbacks = window as unknown as Record<string, ((response: SlotReply) => void) | undefined>;
    const script = document.createElement('script');
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error('Slots service timed out'));
    }, timeoutMs);
    const cleanup = () => {
      window.clearTimeout(timeout);
      script.remove();
      delete callbacks[key];
    };
    callbacks[key] = (response: SlotReply) => {
      cleanup();
      resolve(response);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error('Slots service unavailable'));
    };
    const url = new URL(SHEET_URL);
    Object.entries({ ...params, callback: key, _: String(Date.now()) }).forEach(([k, v]) => url.searchParams.set(k, v));
    script.src = url.toString();
    document.head.appendChild(script);
  });
}

/** Record a new member in the existing Google Sheets Leads tab. The deployed
 * Apps Script doGet handler accepts name + phone and appends the lead. no-cors is
 * required because Apps Script does not provide browser CORS headers. */
export async function registerMember(member: { name: string; phone: string }): Promise<void> {
  const url = new URL(SHEET_URL);
  url.searchParams.set('name', member.name);
  url.searchParams.set('phone', member.phone);
  url.searchParams.set('_', String(Date.now()));
  await fetch(url.toString(), { method: 'GET', mode: 'no-cors', cache: 'no-store', credentials: 'omit' });
}

function validCount(value: unknown): value is number {
  return Number.isInteger(value) && typeof value === 'number' && value >= 0;
}

function toPlanSlots(value: SlotReply['plans']): PlanSlots | null {
  if (!value || !validCount(value.monthly) || !validCount(value.six) || !validCount(value.year)) return null;
  // Bound the first response, polling, cached values and payment receipts alike.
  // A lower count from the slot service (including zero) always wins.
  return {
    monthly: Math.min(value.monthly, PUBLIC_SLOTS.monthly),
    six: Math.min(value.six, PUBLIC_SLOTS.six),
    year: Math.min(value.year, PUBLIC_SLOTS.year),
  };
}

/** The backend explicitly refused the upload (for example the plan sold out). */
export class UploadRejectedError extends Error {}

const sleep = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));

/**
 * Waits for the backend to confirm a screenshot and returns the fresh per-plan counts.
 * Google Apps Script can be slow, so a slow or failed status request is NOT treated as a
 * failed upload: only an explicit rejection from the backend throws. If no confirmation
 * arrives in time the screenshot has still been delivered, so this resolves with null and
 * the counts refresh on the next poll. Also resolves null if an older script is deployed.
 */
export async function waitForScreenshotReceipt(id: string, maxMs = 40000, perRequestMs = 15000): Promise<PlanSlots | null> {
  const deadline = Date.now() + maxMs;
  while (Date.now() < deadline) {
    try {
      const response = await requestStatus({ action: 'upload-status', id }, perRequestMs);
      if (response.status === 'error') throw new UploadRejectedError(response.message || 'Upload was not accepted');
      if (response.status === 'saved') return toPlanSlots(response.plans);
    } catch (err) {
      if (err instanceof UploadRejectedError) throw err;
      // Transient network or timeout problem: keep waiting.
    }
    await sleep(700);
  }
  return null;
}

function slotsStorageKey() {
  // Count caches expire with the backend's IST month boundary.
  const month = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 7);
  return 'ds_public_plan_slots_v3_' + month;
}

function lastKnownSlots(): PlanSlots {
  try {
    const saved = localStorage.getItem(slotsStorageKey());
    if (saved) {
      const parsed = toPlanSlots(JSON.parse(saved));
      if (parsed) return parsed;
    }
  } catch {
    // Storage may be unavailable in private browsing.
  }
  return PUBLIC_SLOTS;
}

function rememberSlots(slots: PlanSlots) {
  try { localStorage.setItem(slotsStorageKey(), JSON.stringify(slots)); }
  catch { /* Cache is optional; the server remains authoritative. */ }
}

export function SlotsProvider({ children }: { children: React.ReactNode }) {
  // Show the last confirmed counts, or the released quotas before the first server reply.
  const [slots, setSlots] = useState<PlanSlots>(lastKnownSlots);
  const [isLive, setIsLive] = useState(false);
  const requestVersion = useRef(0);

  const refresh = useCallback(async () => {
    const version = ++requestVersion.current;
    try {
      const response = await requestStatus({ action: 'slots' });
      const plans = toPlanSlots(response.plans);
      if (!plans) throw new Error('Invalid slots response');
      if (version !== requestVersion.current) return;
      setSlots(plans);
      rememberSlots(plans);
      setIsLive(true);
    } catch {
      if (version !== requestVersion.current) return;
      // Keep showing the last known counts if the service is temporarily offline.
      setIsLive(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30000);
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [refresh]);

  const setConfirmedSlots = useCallback((plans: PlanSlots) => {
    // Invalidate earlier status requests that might return a stale count.
    requestVersion.current++;
    setSlots(plans);
    rememberSlots(plans);
    setIsLive(true);
  }, []);

  return <SlotsContext.Provider value={{ slots, isLive, refresh, setConfirmedSlots }}>{children}</SlotsContext.Provider>;
}

export function useSlots(): SlotContextValue {
  const value = useContext(SlotsContext);
  if (!value) throw new Error('useSlots must be used inside SlotsProvider');
  return value;
}
