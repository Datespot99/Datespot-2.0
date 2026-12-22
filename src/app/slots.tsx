import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { FULL_SLOTS, type PlanId, type PlanSlots } from './plans';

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

/** Monthly (₹399) slots stay closed until this moment: 1 Jan 2027, 12:00 AM IST (= 31 Dec 2026, 18:30 UTC). */
export const MONTHLY_REOPEN_AT = Date.UTC(2026, 11, 31, 18, 30, 0);

/** Live countdown to the monthly plan reopening. `closed` turns false once the time is reached. */
export function useMonthlyReopen() {
  const [now, setNow] = useState(() => Date.now());
  const closed = now < MONTHLY_REOPEN_AT;
  useEffect(() => {
    if (!closed) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [closed]);
  const left = Math.max(0, MONTHLY_REOPEN_AT - now);
  const d = Math.floor(left / 86400000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const hms = `${pad(Math.floor(left / 3600000) % 24)}:${pad(Math.floor(left / 60000) % 60)}:${pad(Math.floor(left / 1000) % 60)}`;
  return { closed, label: d > 0 ? `${d}d ${hms}` : hms };
}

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

function validCount(value: unknown): value is number {
  return Number.isInteger(value) && typeof value === 'number' && value >= 0;
}

function toPlanSlots(value: SlotReply['plans']): PlanSlots | null {
  if (!value || !validCount(value.monthly) || !validCount(value.six) || !validCount(value.year)) return null;
  return { monthly: value.monthly, six: value.six, year: value.year };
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

const STORED_SLOTS_KEY = 'ds_last_known_plan_slots_v2';

function lastKnownSlots(): PlanSlots {
  try {
    const saved = localStorage.getItem(STORED_SLOTS_KEY);
    if (saved) {
      const parsed = toPlanSlots(JSON.parse(saved));
      if (parsed) return parsed;
    }
  } catch {
    // Storage may be unavailable in private browsing.
  }
  return FULL_SLOTS;
}

function rememberSlots(slots: PlanSlots) {
  try { localStorage.setItem(STORED_SLOTS_KEY, JSON.stringify(slots)); }
  catch { /* Cache is optional; the server remains authoritative. */ }
}

export function SlotsProvider({ children }: { children: React.ReactNode }) {
  // Show the last confirmed counts, or the full monthly quotas before the first server reply.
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

  // Keep the monthly plan sold out until it reopens, whatever the server reports.
  const [monthlyClosed, setMonthlyClosed] = useState(() => Date.now() < MONTHLY_REOPEN_AT);
  useEffect(() => {
    if (!monthlyClosed) return;
    const id = window.setInterval(() => {
      if (Date.now() >= MONTHLY_REOPEN_AT) setMonthlyClosed(false);
    }, 1000);
    return () => window.clearInterval(id);
  }, [monthlyClosed]);
  const shownSlots = useMemo<PlanSlots>(() => (monthlyClosed ? { ...slots, monthly: 0 } : slots), [slots, monthlyClosed]);

  return <SlotsContext.Provider value={{ slots: shownSlots, isLive, refresh, setConfirmedSlots }}>{children}</SlotsContext.Provider>;
}

export function useSlots(): SlotContextValue {
  const value = useContext(SlotsContext);
  if (!value) throw new Error('useSlots must be used inside SlotsProvider');
  return value;
}
