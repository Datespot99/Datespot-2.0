// Single source of truth for the three membership plans.
// Slot caps are per calendar month (IST) and are enforced by google-apps-script/Code.gs.
export type PlanId = 'monthly' | 'six' | 'year';

export type Plan = {
  id: PlanId;
  name: string;
  tagline: string;
  amount: number;       // price actually charged, in INR
  original?: number;    // crossed-out price
  savings?: number;     // INR off
  duration: string;     // access period, shown on the card
  monthlySlots: number; // slots available per month
  telegramLink: string; // joining link opened after a successful submission
  recommended?: boolean;
};

export const PLANS: Plan[] = [
  {
    id: 'monthly', name: 'Monthly', tagline: 'Try Datespot for a month.',
    amount: 399, duration: '1 month', monthlySlots: 25,
    telegramLink: 'https://t.me/+l2ftLGzTv1w5MTBl',
  },
  {
    id: 'six', name: '6 Months', tagline: 'Save more, stay longer.',
    amount: 999, original: 2394, savings: 1395, duration: '6 months', monthlySlots: 50,
    telegramLink: 'https://t.me/+oFzv_8FsXsM1YzA1', recommended: true,
  },
  {
    id: 'year', name: 'One Year', tagline: 'Lowest price per month.',
    amount: 1999, original: 4788, savings: 2789, duration: '12 months', monthlySlots: 100,
    telegramLink: 'https://t.me/+g_5HvOxp_kE5NTM1',
  },
];

export const PLAN_BY_ID: Record<PlanId, Plan> = {
  monthly: PLANS[0], six: PLANS[1], year: PLANS[2],
};

export type PlanSlots = Record<PlanId, number>;
export const FULL_SLOTS: PlanSlots = { monthly: 25, six: 50, year: 100 };

export const formatINR = (value: number) => `₹${value.toLocaleString('en-IN')}`;
