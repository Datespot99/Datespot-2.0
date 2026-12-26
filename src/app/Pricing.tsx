import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Lock, CalendarClock, Send, ShieldCheck } from 'lucide-react';
import { PLANS, SLOT_REFUND, formatINR, type Plan, type PlanId } from './plans';
import { useSlots } from './slots';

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

// One price and one availability figure per term. Never switch to a different
// price automatically if the selected plan sells out while the sheet is open.
function CompactPicker({ onChoose }: { onChoose: (id: PlanId) => void }) {
  const { slots } = useSlots();
  const [picked, setPicked] = useState<PlanId>(() =>
    PLANS.find(p => p.recommended && slots[p.id] > 0)?.id ??
    PLANS.find(p => slots[p.id] > 0)?.id ?? 'six'
  );
  const plan = PLANS.find(p => p.id === picked)!;
  const soldOut = slots[picked] <= 0;

  return (
    <div className="ds-plans">
      <h2 id="pricing-heading">
        <img src="/datespot-logo.webp" alt="" width={34} height={34} />
        Choose your plan
      </h2>
      <p className="ds-plan-sub">Subject to availability, Full group access</p>
      <div role="radiogroup" aria-labelledby="pricing-heading" className="ds-options">
        {PLANS.map(p => {
          const left = Math.min(slots[p.id], p.monthlySlots);
          const out = left <= 0;
          const selected = !out && picked === p.id;
          return (
            <label className="ds-option" key={p.id}>
              <input type="radio" name="membership" value={p.id} checked={selected} disabled={out}
                onChange={() => setPicked(p.id)} />
              <span className="ds-check" aria-hidden="true">
                {selected && <Check size={14} strokeWidth={3.5} />}
              </span>
              <span className="ds-period">
                <span>{p.duration}{p.recommended && !out && <small>Popular</small>}</span>
                <span>{out ? 'Sold out this month' : left + (left === 1 ? ' slot left' : ' slots left')}</span>
              </span>
              <span className="ds-cost">
                <strong>{formatINR(p.amount)}</strong>
                {p.savings && !out && <span title="Compared with monthly payments">Save {formatINR(p.savings)}</span>}
              </span>
            </label>
          );
        })}
      </div>
      <p className="ds-refund"><ShieldCheck size={17} aria-hidden="true" />{SLOT_REFUND}</p>
      <button type="button" className="ds-continue" disabled={soldOut}
        onClick={() => onChoose(picked)} aria-live="polite">
        {soldOut ? 'Sold out this month' : <>Continue · {formatINR(plan.amount)} <ArrowRight size={22} strokeWidth={2.5} /></>}
      </button>
      <div className="ds-policy">
        <Lock size={15} aria-hidden="true" /> Pay with UPI <span aria-hidden="true">·</span>
        <a href="/refund/">Refund policy</a>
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
        className={`mt-5 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-extrabold transition-all enabled:hover:-translate-y-0.5 enabled:active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50`}
        style={hero
          ? { background: BLUE, color: '#FFFFFF', boxShadow: '0 10px 24px -8px rgba(25,68,241,.7)' }
          : { background: 'transparent', color: c.ink, border: `1.5px solid ${theme.isDark ? 'rgba(255,255,255,.3)' : 'rgba(10,10,10,.8)'}` }}>
        {soldOut ? 'Sold out this month' : <>Get {plan.name} <ArrowRight className="h-4 w-4" /></>}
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
        <strong>{SLOT_REFUND}</strong> ·{' '}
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
      {wide ? <PremiumGrid theme={theme} onChoose={onChoose} /> : <CompactPicker onChoose={onChoose} />}
    </section>
  );
}

