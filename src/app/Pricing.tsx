import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Lock, CalendarClock, Clock, Send, ShieldCheck } from 'lucide-react';
import { PLANS, formatINR, type Plan, type PlanId } from './plans';
import { useSlots, useMonthlyReopen } from './slots';

export type PricingTheme = { DARK: string; MUTED: string; CARD_BG: string; isDark: boolean };

const BLUE = '#1944F1';
const perMonth = (plan: Plan) => {
  const months = plan.id === 'monthly' ? 1 : plan.id === 'six' ? 6 : 12;
  return Math.round(plan.amount / months);
};

function useColors(theme: PricingTheme) {
  const d = theme.isDark;
  return {
    ink: theme.DARK,
    sub: theme.MUTED,
    line: d ? 'rgba(255,255,255,.12)' : 'rgba(10,10,10,.12)',
    surface: d ? '#0F0F12' : '#FFFFFF',
    soft: d ? 'rgba(255,255,255,.05)' : 'rgba(10,10,10,.04)',
    blueText: d ? '#8FA8FF' : BLUE,
  };
}

// ─── Mobile: one compact selectable list + a single confirm button ───────────
function CompactPicker({ theme, onChoose }: { theme: PricingTheme; onChoose: (id: PlanId) => void }) {
  const { slots } = useSlots();
  const c = useColors(theme);
  const firstOpen = PLANS.find(p => slots[p.id] > 0)?.id ?? 'six';
  const [picked, setPicked] = useState<PlanId>(slots.six > 0 ? 'six' : firstOpen);
  const plan = PLANS.find(p => p.id === picked)!;
  const soldOut = slots[picked] <= 0;
  const reopen = useMonthlyReopen();

  const accent = '#096BEB';
  return (
    <div>
      <h2 id="pricing-heading" className="pr-8 text-[clamp(23px,7vw,30px)] font-extrabold leading-tight tracking-tight" style={{ color: c.ink }}>Choose your plan</h2>
      <p className="mt-1.5 text-base font-medium" style={{ color: c.sub }}>All plans include full group access.</p>

      <div role="radiogroup" aria-labelledby="pricing-heading" className="mt-6 flex flex-col gap-3">
        {PLANS.map(p => {
          const left = Math.min(slots[p.id], p.monthlySlots);
          const out = left <= 0;
          const timed = p.id === 'monthly' && reopen.closed;
          const on = picked === p.id;
          return (
            <button key={p.id} type="button" role="radio" aria-checked={on} disabled={out && !timed} onClick={() => setPicked(p.id)}
              className="flex min-h-19 items-center gap-2 rounded-2xl bg-white px-3 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 min-[370px]:gap-4 min-[370px]:px-4"
              style={{ backgroundColor: on ? '#EAF4FF' : '#fff', boxShadow: on ? `inset 0 0 0 2px ${accent}` : 'inset 0 0 0 1px #C2CDDC' }}>
              <span className="size-5 shrink-0 rounded-full border-2 bg-white"
                style={{ borderColor: on ? accent : '#8492A9', borderWidth: on ? 6 : 2 }} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="text-base font-extrabold min-[370px]:text-lg">{p.name}</span>
                  {p.recommended && (
                    <span className="rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: accent }}>Popular</span>
                  )}
                </span>
                <span className="mt-0.5 block text-sm font-semibold" style={{ color: c.sub }}>
                  {out ? (timed ? 'Sold out · reopens 1 Jan' : 'Sold out this month')
                    : p.savings ? `Save ${formatINR(p.savings)}` : `${p.duration} of access`}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-xl font-extrabold leading-tight">{formatINR(p.amount)}</span>
                {!out && <span className="block text-[11px] font-semibold" style={{ color: c.sub }}>{left} slots left</span>}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm font-medium" style={{ color: c.sub }}>Savings compared with monthly payments.</p>
      <button type="button" disabled={soldOut} onClick={() => onChoose(picked)}
        className="mt-6 flex min-h-14 w-full flex-wrap items-center justify-center gap-2 rounded-[18px] px-3 py-3 font-extrabold text-white enabled:active:scale-[.98] disabled:cursor-not-allowed"
        style={{ background: soldOut ? '#EAF4FF' : accent, color: soldOut ? '#114CB0' : '#fff' }}>
        {soldOut
          ? (picked === 'monthly' && reopen.closed
            ? <><Clock size={16} /> New slots open in <span className="tabular-nums">{reopen.label}</span></>
            : 'Sold out this month')
          : <>Continue · {formatINR(plan.amount)} <ArrowRight size={20} /></>}
      </button>
      <div className="mt-4 text-center text-sm font-semibold" style={{ color: c.sub }}>
        <Lock size={15} className="mr-1.5 inline align-text-bottom" /> Pay with UPI ·{' '}
        <a href="/refund/" className="underline underline-offset-2">Refund policy</a>
        <p className="mt-1 text-xs font-medium">Non-refundable once the link is delivered</p>
      </div>
    </div>
  );
}

// ─── Desktop: three premium cards ─────────────────────────────────────────────
function PremiumCard({ plan, theme, onChoose, index }: {
  plan: Plan; theme: PricingTheme; onChoose: (id: PlanId) => void; index: number;
}) {
  const { slots } = useSlots();
  const c = useColors(theme);
  const left = Math.min(slots[plan.id], plan.monthlySlots);
  const soldOut = left <= 0;
  const reopen = useMonthlyReopen();
  const timed = soldOut && plan.id === 'monthly' && reopen.closed;
  const pct = Math.round((left / plan.monthlySlots) * 100);
  const hero = !!plan.recommended;
  const unit = plan.id === 'monthly' ? 'per month' : plan.id === 'six' ? 'for 6 months' : 'for 12 months';
  const bullets = [
    'Private Telegram community access',
    `Full access for ${plan.duration}`,
    'Link delivered right after payment',
  ];

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      aria-label={`${plan.name} plan, ${formatINR(plan.amount)}`}
      className="relative flex flex-col rounded-3xl p-7"
      style={{
        background: hero
          ? (theme.isDark ? 'linear-gradient(180deg, rgba(25,68,241,.22), rgba(25,68,241,.05) 55%, #0F0F12)' : 'linear-gradient(180deg, rgba(25,68,241,.09), #FFFFFF 55%)')
          : c.surface,
        border: `1px solid ${hero ? BLUE : c.line}`,
        boxShadow: hero ? '0 24px 60px -24px rgba(25,68,241,.55)' : 'none',
      }}>
      <div className="flex h-7 items-center justify-between">
        <span className="text-[11px] font-extrabold uppercase tracking-[.18em]" style={{ color: hero ? c.blueText : c.sub }}>{plan.name}</span>
        {hero && <span className="rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white" style={{ background: BLUE }}>Most popular</span>}
      </div>

      <div className="mt-5 flex items-baseline gap-2">
        <span className="text-[52px] font-black leading-none tracking-tight" style={{ color: c.ink }}>{formatINR(plan.amount)}</span>
      </div>
      <p className="mt-1.5 text-sm font-medium" style={{ color: c.sub }}>{unit}</p>
      <div className="mt-3 flex h-6 items-center gap-2 text-[13px] font-bold">
        {plan.original && plan.savings ? (
          <>
            <s className="font-medium" style={{ color: c.sub }}>{formatINR(plan.original)}</s>
            <span className="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold"
              style={{ background: 'rgba(25,68,241,.14)', color: c.blueText }}>Save ₹{plan.savings}</span>
          </>
        ) : (
          <span style={{ color: c.sub }}>Flexible, month to month</span>
        )}
      </div>

      <div className="my-6 h-px w-full" style={{ background: c.line }} />

      <ul className="flex flex-col gap-3">
        {bullets.map(b => (
          <li key={b} className="flex items-center gap-3 text-[14.5px] font-medium" style={{ color: c.ink }}>
            <Check className="h-4 w-4 shrink-0" strokeWidth={3} style={{ color: BLUE }} /> {b}
          </li>
        ))}
        <li className="flex items-center gap-3 text-[14.5px] font-medium" style={{ color: c.ink }}>
          <Check className="h-4 w-4 shrink-0" strokeWidth={3} style={{ color: BLUE }} /> About ₹{perMonth(plan)} per month
        </li>
      </ul>

      <div className="mt-auto pt-7" role="status" aria-live="polite">
        <div className="mb-2 flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-1.5" style={{ color: c.sub }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: soldOut ? '#EF4444' : '#22C55E' }} /> Slots this month
          </span>
          <span style={{ color: c.ink }}>{soldOut ? 'Sold out' : `${left} / ${plan.monthlySlots} left`}</span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full" style={{ background: c.soft }}>
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: BLUE }} />
        </div>
      </div>

      <button type="button" disabled={soldOut} onClick={() => onChoose(plan.id)}
        className={`mt-5 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-extrabold transition-all enabled:hover:-translate-y-0.5 enabled:active:translate-y-0 disabled:cursor-not-allowed ${timed ? '' : 'disabled:opacity-50'}`}
        style={timed
          ? { background: theme.isDark ? 'rgba(25,68,241,.16)' : 'rgba(25,68,241,.08)', color: theme.isDark ? '#FFFFFF' : BLUE, border: `1.5px solid ${BLUE}` }
          : hero
          ? { background: BLUE, color: '#FFFFFF', boxShadow: '0 10px 24px -8px rgba(25,68,241,.7)' }
          : { background: 'transparent', color: c.ink, border: `1.5px solid ${theme.isDark ? 'rgba(255,255,255,.3)' : 'rgba(10,10,10,.8)'}` }}>
        {timed
          ? <><Clock className="h-4 w-4" /> New slots open in <span className="tabular-nums">{reopen.label}</span></>
          : soldOut ? 'Sold out this month' : <>Get {plan.name} <ArrowRight className="h-4 w-4" /></>}
      </button>
    </motion.article>
  );
}

function PremiumGrid({ theme, onChoose }: { theme: PricingTheme; onChoose: (id: PlanId) => void }) {
  const c = useColors(theme);
  const trust = [
    { icon: ShieldCheck, label: 'Secure UPI payment' },
    { icon: Send, label: 'Instant Telegram link' },
    { icon: CalendarClock, label: 'Slots refresh monthly' },
  ];
  return (
    <div className="px-9 pb-7 pt-9">
      <div className="mb-8 flex items-end justify-between gap-8 pr-10">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[.22em]" style={{ color: c.blueText }}>Membership</p>
          <h2 id="pricing-heading" className="mt-2 text-[40px] font-black leading-none tracking-tight" style={{ color: c.ink }}>Choose your plan</h2>
          <p className="mt-3 text-[15px] font-medium" style={{ color: c.sub }}>Pick a plan, pay with UPI and join the Datespot Telegram group.</p>
        </div>
        <ul className="flex shrink-0 items-center gap-5">
          {trust.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2 text-[12.5px] font-bold" style={{ color: c.sub }}>
              <Icon className="h-4 w-4" style={{ color: BLUE }} /> {label}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid grid-cols-3 gap-5">
        {PLANS.map((plan, i) => <PremiumCard key={plan.id} plan={plan} theme={theme} onChoose={onChoose} index={i} />)}
      </div>
      <p className="mt-6 text-center text-xs font-medium" style={{ color: c.sub }}>
        Prices in INR. Fees are non-refundable once the Telegram link is delivered.{' '}
        <a href="/refund/" className="font-bold underline" style={{ color: c.blueText }}>Refund policy</a>
        {' · '}
        <a href="/terms/" className="font-bold underline" style={{ color: c.blueText }}>Terms</a>
      </p>
    </div>
  );
}

export default function PricingSection({ theme, onChoose, wide }: {
  theme: PricingTheme; onChoose: (id: PlanId) => void; wide?: boolean; sheet?: boolean;
}) {
  return (
    <section id="pricing" aria-labelledby="pricing-heading">
      {wide ? <PremiumGrid theme={theme} onChoose={onChoose} /> : <CompactPicker theme={theme} onChoose={onChoose} />}
    </section>
  );
}
