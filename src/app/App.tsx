import React, { useState, useEffect, useRef } from 'react';
import MobileHome from './MobileHome';
import { useSlider } from './useSlider';
import { SlotsProvider, useSlots } from './slots';
import PricingSheet from './PricingSheet';
import PaymentModal from './PaymentModal';
import { PLANS, SLOT_REFUND, formatINR, type PlanId } from './plans';
import { loadMember, saveMember } from './member';
import { registerMember } from './slots';

import { motion, AnimatePresence, animate, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import {
  Play, Pause, Users, X, Star, Mic, Upload, CheckCircle, Loader2,
  MessageCircle, ArrowRight, Sparkles, Flame, Copy,
  ExternalLink, Phone, MapPin, Shield, Zap,
  Heart, Camera, UserCheck, Tv2, BellRing,
  Lock, Headphones, ChevronDown,
  CreditCard, Send, Sun, Moon,
  Video, Coffee, Wallet, Headset, ShieldCheck, GalleryHorizontalEnd, TimerOff, BotOff,
  Maximize2, Minimize2,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import toast, { Toaster } from 'react-hot-toast';
import chatAvatar   from '../imports/photo_1_2026-09-07_13-39-47.jpg';
import galleryImg1  from '../imports/Screenshot_2026_08_10_21_56_20_91_948cd9899890cbd5c2798760b2b95377.jpg';
import galleryImg2  from '../imports/Screenshot_2026_08_10_21_56_34_83_948cd9899890cbd5c2798760b2b95377.jpg';
import galleryImg3  from '../imports/Screenshot_2026_08_10_21_57_02_74_948cd9899890cbd5c2798760b2b95377.jpg';
import galleryImg4  from '../imports/Screenshot_2026_08_10_22_02_08_82_948cd9899890cbd5c2798760b2b95377.jpg';
import galleryImg5  from '../imports/shrutiofficial33742026_07_30_18_12_09480ecd4d_c145_474a_9f72_efe03c792136.jpg';
import galleryImg6  from '../imports/RDT_20260727_235755726733947940243856.jpg';
import adminPhoto   from '../imports/photo_2_2026-09-07_13-39-48.jpg';
import proofPayment from '../imports/Screenshot_20260709_004939_PhonePe.jpg';
import proofReview1 from '../imports/Screenshot_2024-09-29-20-43-34-268_com.facebook.katana.jpg';
import proofReview2 from '../imports/Screenshot_2024_10_16_12_09_16_54_f598e1360c96b5a5aa16536c303cff92.jpg';
import proofReview3 from '../imports/Screenshot_2025_02_04_11_05_01_43_f598e1360c96b5a5aa16536c303cff92.jpg';
import faq4Audio from '../imports/faq4-bangalore-girls.mp3.mp3';
import faq5Audio from '../imports/faq5-how-to-join.mp3.mp3';

const B1        = '#1944F1';
const B2        = '#0F2DBB';
const ACCENT    = '#FFD700';
const HERO_GRAD = B1;

const LOWEST_PRICE = formatINR(Math.min(...PLANS.map(p => p.amount)));

// ─── Theme system ─────────────────────────────────────────────────────────────
const DARK_THEME = {
  PAGE_BG:  '#000000',
  DARK:     '#F5F3F3',
  MUTED:    '#7A88AA',
  CARD_BG:  '#0D0D0D',
  BORDER:   'rgba(255,255,255,0.07)',
  QUOTE:    '#C0C8E8',
  DOT_BG: '#000000',
};
const LIGHT_THEME = {
  PAGE_BG:  'var(--background)',
  DARK:     '#08122A',
  MUTED:    '#5A6899',
  CARD_BG:  '#FFFFFF',
  BORDER:   'rgba(25,68,241,0.12)',
  QUOTE:    '#1A2A60',
  DOT_BG: '#F5F3F3',
};
type TTheme = typeof DARK_THEME & { isDark: boolean };
const ThemeCtx = React.createContext<{ theme: TTheme; toggle: () => void }>({
  theme: { ...DARK_THEME, isDark: true }, toggle: () => {},
});
const useT = (): TTheme => React.useContext(ThemeCtx).theme;
const MOBILE_LIGHT = { ...LIGHT_THEME, MUTED: '#52617A', BORDER: '#D6DFEC' };
const MOBILE_DARK = {
  ...DARK_THEME, PAGE_BG: '#0a1120', CARD_BG: '#131e32', DARK: '#f2f6ff',
  MUTED: '#afbed6', BORDER: '#293953',
};
function ThemeProvider({ children, mobile }: { children: React.ReactNode; mobile: boolean }) {
  const isNight = () => { const h = new Date().getHours(); return h < 6 || h >= 20; };
  const [isDark, setIsDark] = useState(() => {
    // Storage can be blocked by browser privacy settings; don't fail on startup.
    try {
      const s = localStorage.getItem('ds_theme');
      return s ? s === 'dark' : !mobile && isNight();
    } catch {
      return !mobile && isNight();
    }
  });
  const toggle = () => setIsDark(p => {
    try { localStorage.setItem('ds_theme', !p ? 'dark' : 'light'); }
    catch { /* Theme persistence is optional. */ }
    return !p;
  });
  const palette = mobile ? (isDark ? MOBILE_DARK : MOBILE_LIGHT) : (isDark ? DARK_THEME : LIGHT_THEME);
  const theme = { ...palette, isDark };
  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>;
}

function ThemeToggle({ inline = false }: { inline?: boolean }) {
  const { theme, toggle } = React.useContext(ThemeCtx);
  return (
    <motion.button
      type="button" aria-label={theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggle} whileTap={{ scale: 0.9 }}
      className={inline ? 'ds-theme-button' : 'fixed top-3 right-3 z-50 w-8 h-8 rounded-full flex items-center justify-center shadow-lg'}
      style={{ background: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(25,68,241,0.06)', border: `1px solid ${theme.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(25,68,241,0.2)'}` }}>
      {theme.isDark
        ? <Sun size={inline ? 21 : 16} aria-hidden="true" style={{ color: '#FFD700' }} />
        : <Moon size={inline ? 21 : 16} aria-hidden="true" style={{ color: '#1944F1' }} />}
    </motion.button>
  );
}

const PAGE_BG = DARK_THEME.PAGE_BG;
const DARK    = DARK_THEME.DARK;
const MUTED   = DARK_THEME.MUTED;
const CARD_BG = DARK_THEME.CARD_BG;
const DOT_BG  = DARK_THEME.DOT_BG;

const INCLUDED = [
  { icon: Lock, label: 'Private Telegram group access' },
  { icon: Video, label: 'Daily chats, voice and video calls' },
  { icon: MapPin, label: 'Connect with women in Karnataka' },
  { icon: Coffee, label: 'Meetups when you both agree' },
  { icon: Wallet, label: 'One price for the full membership' },
  { icon: Headset, label: 'Direct support from admins' },
];

const EXCLUDED = [
  { icon: ShieldCheck, title: 'Fake or AI profiles', text: 'Admins personally check each woman’s profile.' },
  { icon: GalleryHorizontalEnd, title: 'Endless swiping', text: 'Meet people through daily group chats.' },
  { icon: TimerOff, title: 'Waiting for a match', text: 'Start a conversation as soon as you join.' },
  { icon: BotOff, title: 'Automated replies', text: 'An admin answers your questions directly.' },
];

function MembershipDetails() {
  const T = useT();
  const { ref, api, active, onKeyDown, reduced } = useSlider();
  const panel = useRef<HTMLDivElement>(null);
  const visible = useInView(panel, { amount: 0.5 });
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const rotating = !reduced && visible && !hovered && !dragging && !focused;

  useEffect(() => {
    if (!api) return;
    const down = () => setDragging(true);
    const up = () => setDragging(false);
    api.on('pointerDown', down).on('pointerUp', up);
    return () => { api.off('pointerDown', down).off('pointerUp', up); };
  }, [api]);

  // Give each message a full reading interval after a swipe or manual selection.
  useEffect(() => {
    if (!api || !rotating) return;
    const timer = window.setTimeout(() => api.scrollNext(), 4500);
    return () => window.clearTimeout(timer);
  }, [api, active, rotating]);

  return (
    <div className="ds-membership mx-auto grid max-w-5xl grid-cols-1 gap-6 pt-6 md:grid-cols-2 md:gap-8 md:px-8 md:pt-0 md:pb-12"
      data-dark={T.isDark} style={{ color: T.DARK }}>
      <section aria-labelledby="included">
        <h2 id="included" className="ds-heading">What you <span>get</span></h2>
        <ul className="ds-benefits">
          {INCLUDED.map(({ icon: Icon, label }) => (
            <li key={label}>
              <span className="ds-feature-icon"><Icon size={19} strokeWidth={2.15} aria-hidden="true" /></span>
              {label}
            </li>
          ))}
        </ul>
      </section>
      <section className="flex min-w-0 flex-col" aria-labelledby="excluded" aria-roledescription="carousel">
        <h2 id="excluded" className="ds-heading">What you <span>won't get</span></h2>
        <div ref={panel} className="ds-spotlight"
          onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true); }}
          onPointerLeave={() => setHovered(false)}
          onFocus={event => setFocused(event.target.matches(':focus-visible'))}
          onBlur={() => setFocused(false)}
          onKeyDown={onKeyDown}>
          <div ref={ref} className="my-auto min-w-0 overflow-hidden" tabIndex={0} role="group"
            aria-label="Swipe or use the arrow keys to change messages">
            <ul className="flex touch-pan-y" aria-live={rotating ? 'off' : 'polite'}>
              {EXCLUDED.map(({ icon: Icon, title, text }, i) => (
                <li key={title} aria-hidden={i !== active}>
                  <div className="flex items-center justify-between">
                    <span className="ds-spotlight-icon"><Icon size={25} strokeWidth={2.2} aria-hidden="true" /></span>
                    <span className="ds-spotlight-index" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')} / {String(EXCLUDED.length).padStart(2, '0')}
                    </span>
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="ds-spotlight-nav">
            {EXCLUDED.map(({ title }, i) => (
              <button key={title} type="button" aria-label={`Show message ${i + 1}: ${title}`}
                aria-current={i === active ? 'true' : undefined} onClick={() => api?.scrollTo(i)}>
                <span />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// Start on the white member list, flanked by the dark profile and the group chat.
const IMAGES = [3, 4, 5, 6, 1, 2].map(n => `/New%20Image%20${n}.PNG`);
const VIDEOS   = ['https://player.vimeo.com/video/1182421154', 'https://player.vimeo.com/video/1182421156'];
const QUESTIONS = ['Is this genuine?', 'How much is entry fee?', 'Refunds available?', 'Genuine Bangalore girls?', 'How to join?'];
const AUDIO_FILES = [null, null, null, faq4Audio, faq5Audio];
const REVIEWS = [
  { name: 'Rahul M.',       area: 'Koramangala', text: 'Way better than any dating app I have tried. Met two amazing women so far, both real and verified.' },
  { name: 'Vikram Shetty.', area: 'Indiranagar',  text: 'Finally ondhu genuine group sikthu. Admin is very responsive and the crowd is legit. Genuinely recommend.' },
  { name: 'Karan D.',       area: 'HSR Layout',   text: 'Real girls, real chats. Nothing like the fake bots on Tinder or Bumble. Worth every rupee.' },
  { name: 'Aditya P.',      area: 'Whitefield',   text: "Was skeptical at first but it's 100% worth it. The voice call feature is a great way to vibe before meeting." },
  { name: 'Rohan Gowda.',   area: 'JP Nagar',     text: 'Already arranged a meet within my first week. Active group, daily new faces. Super recommend bro.' },
  { name: 'Suresh Naik.',   area: 'Marathahalli', text: 'Met my current girlfriend here lol. Very organised, zero spam and the admin actually screens people.' },
  { name: 'Arjun K.',       area: 'Jayanagar',    text: 'The group is always active, quality women from Bangalore.' },
  { name: 'Dev Menon.',     area: 'BTM Layout',   text: 'Three meets in two months. The vibe here is very different from regular apps — feels real and personal.' },
  { name: 'Sagar R.',       area: 'Electronic City', text: 'Legit group. Admin does proper verification so you know everyone is genuine. No nonsense.' },
  { name: 'Nikhil T.',      area: 'Yelahanka',    text: 'Joined on a friend\'s suggestion and I\'m glad I did. Active daily, good conversations and easy to arrange meets.' },
];

// ─── Diwali ornaments ─────────────────────────────────────────────
function Diya({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2c2 2.6 2.6 4.4 0 6.6C9.4 6.4 10 4.6 12 2z" fill="#FF9F1C" />
      <path d="M12 4.6c.9 1.2 1.1 2 0 3-1.1-1-.9-1.8 0-3z" fill="#FFD700" />
      <path d="M2.5 13h19c0 4.2-4 7.5-9.5 7.5S2.5 17.2 2.5 13z" fill="#D9480F" />
      <rect x="2.5" y="11.6" width="19" height="2" rx="1" fill="#F59E0B" />
    </svg>
  );
}

function DiwaliOrnaments() {
  return (
    <div className="flex items-center justify-center gap-2" aria-hidden="true">
      <Diya />
      <Sparkles className="w-3.5 h-3.5" style={{ color: '#FFD700' }} />
      <Diya size={26} />
      <Sparkles className="w-3.5 h-3.5" style={{ color: '#FFD700' }} />
      <Diya />
    </div>
  );
}

// ─── Glassmorphic blob ────────────────────────────────────────────────────────
function GlassBlob({ size, top, left, right, bottom, rotate = 0, rx = '62% 38% 70% 30% / 45% 55% 45% 55%' }: {
  size: number; top?: string | number; left?: string | number;
  right?: string | number; bottom?: string | number; rotate?: number; rx?: string;
}) {
  return (
    <div style={{
      position: 'absolute', width: size, height: size, top, left, right, bottom,
      background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(10px)',
      border: '1.5px solid rgba(255,255,255,0.3)', borderRadius: rx,
      transform: `rotate(${rotate}deg)`, pointerEvents: 'none',
    }} />
  );
}

// ─── Group Preview Slider ─────────────────────────────────────────────────────
/** Displays the original 1170 × 2532 PNG without downscaling it into a phone mockup. */
function PreviewLightbox({ src, index, total, onClose }: { src: string; index: number; total: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const imageArea = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      if (element.open) element.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog ref={dialog} aria-label="Group screenshot viewer"
      className="fixed inset-0 m-0 max-w-none max-h-none border-0 p-0 text-white"
      style={{ width: '100vw', height: '100dvh', background: '#080b15' }}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center justify-between gap-3 px-3 py-3 sm:px-6"
          style={{ paddingTop: 'max(12px, env(safe-area-inset-top))', borderBottom: '1px solid rgba(255,255,255,.14)' }}>
          <span className="text-sm font-bold">Group screenshot {index + 1} / {total}</span>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => { setZoomed(value => !value); imageArea.current?.scrollTo(0, 0); }}
              className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-xs font-bold">
              {zoomed ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              {zoomed ? 'Fit screen' : 'Zoom in'}
            </button>
            <button type="button" autoFocus onClick={onClose} aria-label="Close screenshot viewer"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div ref={imageArea} className="min-h-0 flex-1 overflow-auto p-2 sm:p-4"
          style={{ display: 'flex', alignItems: zoomed ? 'flex-start' : 'center', justifyContent: zoomed ? 'flex-start' : 'center' }}>
          <img src={src + '?v=5'} alt={'Full-resolution group screenshot ' + (index + 1)}
            draggable={false}
            style={{ flexShrink: 0, width: zoomed ? 1170 : 'auto', height: zoomed ? 'auto' : '100%', maxWidth: zoomed ? 'none' : '100%', objectFit: 'contain' }} />
        </div>
      </div>
    </dialog>
  );
}

// Keep one mounted phone per PNG. All transforms use the same continuous
// position so rapid navigation can reverse mid-transition without remounting.
function previewOffset(index: number, position: number) {
  const n = IMAGES.length;
  return index - position - n * Math.round((index - position) / n);
}

function PreviewPhone({ index, current, position, spread, onSelect }: {
  index: number;
  current: number;
  position: MotionValue<number>;
  spread: MotionValue<number>;
  onSelect: () => void;
}) {
  const offset = useTransform(position, value => previewOffset(index, value));
  // Move wide at the midpoint so the two bezels pass one another cleanly.
  const x = useTransform(() => {
    const d = offset.get();
    const t = Math.min(Math.abs(d), 1);
    const arc = t + 0.36 * Math.sin(Math.PI * t);
    return Math.sign(d) * spread.get() * arc;
  });
  const rotate = useTransform(offset, [-2, -1, 0, 1, 2], [-12, -7, 0, 7, 12]);
  const scale = useTransform(offset, [-2, -1, 0, 1, 2], [.70, .835, 1, .835, .70]);
  const y = useTransform(offset, [-2, -1, 0, 1, 2], [20, 9, 0, 9, 20]);
  const opacity = useTransform(offset, [-1.8, -1, 1, 1.8], [0, 1, 1, 0]);
  const veil = useTransform(offset, [-1.8, -1, 0, 1, 1.8], [.7, .38, 0, .38, .7]);
  const zIndex = useTransform(offset, d => Math.round(100 - Math.abs(d) * 30));
  const active = index === current;
  const visible = Math.abs(previewOffset(index, current)) <= 1;
  const T = useT();

  return (
    <motion.button type="button" onClick={onSelect}
      tabIndex={active ? 0 : -1} aria-hidden={!visible}
      aria-label={(active ? 'Enlarge group screenshot ' : 'Show Group preview ') + (index + 1)}
      className="absolute rounded-[34px] p-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
      style={{
        x, y, rotate, scale, opacity, zIndex,
        width: 219, height: 454, outlineColor: B1,
        pointerEvents: visible ? 'auto' : 'none', cursor: active ? 'zoom-in' : 'pointer',
        background: 'linear-gradient(125deg, #f6f8fc, #8e99ab 28%, #e7ebf2 56%, #808b9b 83%, #f7f8fb)',
        border: '1px solid #8794a2',
        boxShadow: '0 20px 42px -15px rgba(12,29,72,.32), 0 5px 12px -5px rgba(12,29,72,.18), inset 0 0 0 1px #ffffff90',
      }}>
      <span className="block h-full w-full rounded-[30px] bg-black p-[4px]">
        <img src={IMAGES[index] + '?v=5'} draggable={false}
          alt={active ? 'Group preview ' + (index + 1) : ''}
          width={1170} height={2532} decoding="async"
          className="block h-full w-full rounded-[26px] object-contain" />
      </span>
      <motion.span aria-hidden="true" className="absolute inset-0 rounded-[33px] pointer-events-none"
        style={{ opacity: veil, background: T.isDark ? '#0c1429' : '#eef3ff' }} />
    </motion.button>
  );
}

function GroupPreviewSlider() {
  const T = useT();
  const reduced = useReducedMotion();
  const [target, setTarget] = useState(0);
  const current = ((target % IMAGES.length) + IMAGES.length) % IMAGES.length;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { amount: 0.35 });
  const position = useMotionValue(0);
  const spread = useMotionValue(110);
  const nav = (step: number) => setTarget(previous => previous + step);
  const select = (index: number) => setTarget(previous => previous + previewOffset(index, previous));

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const fit = () => spread.set(Math.min(135, Math.max(48, (node.clientWidth - 220) / 2)));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    return () => observer.disconnect();
  }, [spread]);

  useEffect(() => {
    if (reduced) {
      position.set(target);
      return;
    }
    const distance = Math.abs(target - position.get());
    if (!distance) return;
    const animation = animate(position, target, {
      duration: Math.min(.95, .64 + .15 * (distance - 1)),
      ease: [.38, .02, .16, 1],
    });
    return () => animation.stop();
  }, [target, position, reduced]);

  useEffect(() => {
    if (reduced || hovered || focused || !inView || expanded !== null) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setTarget(previous => previous + 1);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [target, reduced, hovered, focused, inView, expanded]);

  const control = 'flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-offset-2 motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95';
  return (
    <section aria-label="Group Preview" aria-roledescription="carousel" className="mx-auto max-w-5xl py-3"
      onFocusCapture={event => setFocused(event.target.matches(':focus-visible'))}
      onBlurCapture={() => setFocused(false)}
      onKeyDown={event => {
        if (expanded !== null || event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const next = event.key === 'ArrowRight';
          if (stage.current?.contains(event.target as Node)) {
            const label = next ? 'Next preview' : 'Previous preview';
            event.currentTarget.querySelector<HTMLButtonElement>('button[aria-label="' + label + '"]')?.focus({ preventScroll: true });
          }
          nav(next ? 1 : -1);
        }
      }}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-xl lg:text-3xl font-extrabold tracking-tight" style={{ color: T.DARK }}>
            <Users className="h-5 w-5" style={{ color: B1 }} /> Group Preview
          </h2>
          <p className="ml-7 mt-1 text-xs font-medium" style={{ color: T.MUTED }}>See what's inside the group</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="mr-1 text-xs font-bold tabular-nums" style={{ color: T.MUTED }}>{current + 1} / {IMAGES.length}</span>
          <button type="button" aria-label="Previous preview" className={control + ' border'}
            style={{ color: T.isDark ? '#b1c4ff' : B1, borderColor: T.isDark ? '#394261' : '#cbd6fb' }} onClick={() => nav(-1)}>
            <ArrowRight className="h-4 w-4 rotate-180" />
          </button>
          <button type="button" aria-label="Next preview" className={control}
            style={{ background: B1, color: '#fff' }} onClick={() => nav(1)}>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div ref={stage} className="relative isolate flex h-[488px] items-center justify-center"
        onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        style={{ background: 'radial-gradient(ellipse closest-side, rgba(62,110,255,.14), transparent)' }}>
        {IMAGES.map((src, i) => (
          <PreviewPhone key={src} index={i} current={current} position={position} spread={spread}
            onSelect={() => i === current ? setExpanded(i) : select(i)} />
        ))}
      </div>
      <div className="relative mt-2 flex items-center justify-center gap-2" role="group" aria-label="Preview navigation">
        {IMAGES.map((src, i) => (
          <button key={src} type="button" onClick={() => select(i)}
            aria-label={'Show Group image ' + (i + 1)} aria-current={i === current ? 'true' : undefined}
            className="flex h-8 items-center justify-center rounded-full focus-visible:outline-offset-2"
            style={{ width: 24 }}>
            <motion.span className="block h-[5px] rounded-full" initial={false}
              animate={{ width: current === i ? 24 : 9, backgroundColor: current === i ? B1 : T.isDark ? '#495376' : '#c6d1ef' }}
              transition={{ duration: reduced ? 0 : .36, ease: 'easeInOut' }} />
          </button>
        ))}
      </div>
      <button type="button" className="mx-auto mt-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium hover:underline"
        style={{ color: T.MUTED }} onClick={() => setExpanded(current)}>
        <Maximize2 size={13} /> Enlarge screenshot
      </button>
      {expanded !== null && <PreviewLightbox src={IMAGES[expanded]} index={expanded} total={IMAGES.length} onClose={() => setExpanded(null)} />}
    </section>
  );
}

// ─── Stats Row ────────────────────────────────────────────────────────────────
function StatsRow({ onJoin }: { onJoin: () => void }) {
  const [idx, setIdx] = useState(0);
  const items = [
    { value: '100+', label: 'Members', icon: Users, c1: B1, c2: B2 },
    { value: 'Daily', label: 'Active', icon: Zap, c1: '#10B981', c2: '#34D399' },
    { value: '100%', label: 'Verified', icon: Shield, c1: '#8B5CF6', c2: '#C084FC' },
    { value: '18+', label: 'Content', icon: Flame, c1: '#EF4444', c2: '#F97316' },
  ];
  useEffect(() => {
    const t = setInterval(() => setIdx(p => (p + 1) % items.length), 2400);
    return () => clearInterval(t);
  }, []);

  return (
    null
  );
}

// Member photo gallery — photos supplied by the Datespot team.
const MEMBER_PHOTOS = [
  "/356808247_2019454628401768_4031109463594714357_n.jpg",
  "/468028788_1932965163850195_1586026386361468904_n.jpg",
  "/703844530_122099136147329700_7299003614957604277_n.jpg",
  "/783510658_122123138145123723_4475087462369270598_n.jpg",
  "/796996411_4330493380430715_8968024873129364303_n.jpg",
  "/893114966_122269297298266719_4219188307620275945_n.jpg"
] as const;

function ReviewsStrip() {
  const T = useT();
  const [current, setCurrent] = useState(0);
  const touchX = useRef<number | null>(null);
  const total = MEMBER_PHOTOS.length;
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setCurrent(i => (i + 1) % total), 4300);
    return () => window.clearInterval(timer);
  }, [total]);
  const move = (offset: number) => setCurrent(i => (i + offset + total) % total);
  const review = REVIEWS[current];
  return (
    <section className="py-5" aria-labelledby="member-reviews-heading">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 id="member-reviews-heading" className="text-xl font-extrabold" style={{ color: T.DARK }}>What Members Say</h2>
          <p className="text-[11px] mt-0.5 font-medium" style={{ color: T.MUTED }}>Reviews from Bangalore</p>
        </div>
        <span className="text-[11px] font-bold" style={{ color: B1 }}>{current + 1} / {total}</span>
      </div>
      <div className="relative rounded-2xl p-4 shadow-sm overflow-hidden"
        style={{ background: T.CARD_BG, border: `1px solid ${B1}33` }}
        onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={e => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1); touchX.current = null; }}>
        <AnimatePresence mode="wait">
          <motion.div key={current} initial={{ opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -22 }} transition={{ duration: .26 }}>
            <div className="flex gap-0.5 mb-3">
              {Array.from({ length: 5 }, (_, j) => <Star key={j} className="w-3.5 h-3.5 fill-current" style={{ color: '#F59E0B' }} />)}
            </div>
            <p className="text-sm leading-relaxed font-medium mb-4 pr-1" style={{ color: T.QUOTE }}>&ldquo;{review.text}&rdquo;</p>
            <div className="flex items-center gap-3">
              <img src={MEMBER_PHOTOS[current]} alt="Reviewer profile" loading="lazy"
                className="w-11 h-11 rounded-full object-cover object-center shrink-0"
                style={{ border: `2px solid ${B1}40` }} />
              <div>
                <div className="text-sm font-extrabold" style={{ color: T.DARK }}>{review.name}</div>
                <div className="text-[11px] flex items-center gap-1" style={{ color: T.MUTED }}>
                  <MapPin className="w-3 h-3" />{review.area}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="flex items-center justify-between mt-4 pt-3" style={{ borderTop: '1px solid rgba(25,68,241,.12)' }}>
          <button type="button" onClick={() => move(-1)} aria-label="Previous review"
            className="text-xs font-bold px-2 py-1" style={{ color: B1 }}>‹ Previous</button>
          <div className="flex items-center gap-1.5">
            {MEMBER_PHOTOS.map((_, i) => <button type="button" key={i} onClick={() => setCurrent(i)}
              aria-label={`Review ${i + 1}`} className="h-1.5 rounded-full transition-all"
              style={{ width: i === current ? 19 : 6, background: i === current ? B1 : '#B9C8E8' }} />)}
          </div>
          <button type="button" onClick={() => move(1)} aria-label="Next review"
            className="text-xs font-bold px-2 py-1" style={{ color: B1 }}>Next ›</button>
        </div>
      </div>
    </section>
  );
}

// ─── Animated Stats ───────────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1600) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        setVal(Math.round(t * target));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, duration]);
  return { val, ref };
}

function StatsSection() {
  const T = useT();
  const s1 = useCountUp(548); const s2 = useCountUp(467); const s3 = useCountUp(1000); const s4 = useCountUp(95);
  const stats = [
    { ref: s1.ref, val: s1.val, suffix: '+', label: 'Members', c1: B1, c2: '#FF6B35' },
    { ref: s2.ref, val: s2.val, suffix: '',  label: 'Online Today', c1: '#10B981', c2: '#34D399' },
    { ref: s3.ref, val: s3.val, suffix: '+', label: 'Successful Joins', c1: '#EC4899', c2: '#FF1F4B' },
    { ref: s4.ref, val: s4.val, suffix: '%', label: 'Positive Reviews', c1: '#F59E0B', c2: '#FCD34D' },
  ];
  return (
    <section className="py-5">
      <div className="grid grid-cols-2 gap-2.5">
        {stats.map((s, i) => (
          null
        ))}
      </div>
    </section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────
function HowItWorks({ onJoin }: { onJoin: () => void }) {
  const T = useT();
  const steps = [
    { icon: CreditCard, label: 'Choose a Plan', desc: `Plans from ${LOWEST_PRICE} via UPI`, c1: B1, c2: '#FF6B35' },
    { icon: Send,       label: 'Join Datespot', desc: 'Receive the Telegram group link instantly', c1: '#10B981', c2: '#34D399' },
    { icon: Heart,      label: 'Start Dating',  desc: 'Chat, call & meet verified women', c1: '#EC4899', c2: '#F97316' },
  ];
  return (
    <section className="py-5">
      <div className="mb-4">
        <h2 className="font-extrabold text-xl" style={{ color: T.DARK, letterSpacing: '-0.03em' }}>How It Works</h2>
        <p className="text-xs font-semibold mt-0.5" style={{ color: T.MUTED }}>3 simple steps</p>
      </div>
      <div className="relative">
        <div className="absolute left-[22px] top-6 bottom-6 w-[2px] opacity-20 rounded-full" style={{ background: HERO_GRAD }} />
        <div className="flex flex-col gap-3">
          {steps.map((st, i) => {
            const Icon = st.icon;
            return (
              <motion.div key={i}
                initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="flex items-center gap-4 rounded-2xl px-4 py-3.5 relative"
                style={{ background: T.CARD_BG, border: `1px solid ${T.BORDER}`, boxShadow: T.isDark ? 'none' : '0 1px 8px rgba(0,0,0,0.06)' }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${st.c1}` }}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-sm" style={{ color: T.DARK }}>{st.label}</div>
                  <div className="text-[11px] font-medium mt-0.5" style={{ color: T.MUTED }}>{st.desc}</div>
                </div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full" style={{ background: `${st.c1}18`, color: st.c1 }}>
                  Step {i + 1}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── Why Trust ────────────────────────────────────────────────────────────────
function WhyTrust() {
  const T = useT();
  const cards = [
    { icon: UserCheck,  title: 'Manual Profile Verification', desc: 'Every member is verified by admin before getting access.', c1: B1, c2: '#FF6B35' },
    { icon: Users,      title: 'Active Bangalore Community',  desc: '548+ real members from Bangalore, active daily.', c1: '#10B981', c2: '#34D399' },
    { icon: Shield,     title: 'No Fake Profiles Policy',     desc: 'Instant removal of any fake or spam profiles.', c1: '#8B5CF6', c2: '#C084FC' },
    { icon: Headphones, title: 'Direct Admin Support',        desc: 'Get help from Subhash directly, fast response guaranteed.', c1: '#EC4899', c2: '#F97316' },
  ];
  return (
    null
  );
}

// ─── Meet the Admin ───────────────────────────────────────────────────────────
function MeetAdmin() {
  const T = useT();
  const badges = ['5+ Years Community Experience', 'Personally Verified Members', 'Fast Support'];
  return (
    null
  );
}

// ─── Trust Proof ──────────────────────────────────────────────────────────────
function TrustProof() {
  const T = useT();
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const dragStart = useRef(0);

  const proofCards = [
    { img: proofReview1, label: 'Member Review',     emoji: '⭐', color: '#F59E0B',
      review: REVIEWS[2] },
    { img: proofReview2, label: 'Community Active',  emoji: '💬', color: B1,
      review: REVIEWS[4] },
    { img: proofReview3, label: 'Real Testimonial',  emoji: '🔥', color: '#EC4899',
      review: REVIEWS[6] },
  ];

  useEffect(() => {
    const t = setInterval(() => { setDirection(1); setCurrent(p => (p + 1) % proofCards.length); }, 3800);
    return () => clearInterval(t);
  }, []);

  const goTo = (i: number, d: number) => { setDirection(d); setCurrent(i); };

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? '55%' : '-55%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? '-55%' : '55%', opacity: 0 }),
  };

  const c = proofCards[current];
  const r = c.review;

  return (
    <section className="py-3">
      <div className="flex items-center justify-between mb-3">
        <div className="border-l-[3px] pl-3" style={{ borderColor: B1 }}>
          <h2 className="font-extrabold text-lg" style={{ color: T.DARK, letterSpacing: '-0.03em' }}>Proof It Works</h2>
          <p className="text-[11px] font-semibold mt-0.5" style={{ color: T.MUTED }}>Real activity, real results</p>
        </div>
        <span className="text-xs font-extrabold px-3 py-1.5 rounded-full" style={{ color: B1, background: T.isDark ? 'rgba(90,70,255,.16)' : '#EEECFF' }}>
          {current + 1} / {proofCards.length}
        </span>
      </div>

      <div className="relative select-none"
        onTouchStart={e => { dragStart.current = e.touches[0].clientX; }}
        onTouchEnd={e => { const dx = dragStart.current - e.changedTouches[0].clientX; if (Math.abs(dx) > 40) dx > 0 ? goTo((current + 1) % proofCards.length, 1) : goTo((current - 1 + proofCards.length) % proofCards.length, -1); }}>
        <AnimatePresence custom={direction} mode="wait">
          <motion.div key={current} custom={direction} variants={variants}
            initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            className="w-full min-h-[205px] sm:min-h-[230px] rounded-2xl overflow-hidden flex items-center gap-3 sm:gap-6 p-3 sm:p-5"
            style={{ background: T.CARD_BG, border: '1px solid rgba(105,86,244,.18)', boxShadow: T.isDark ? 'none' : '0 4px 18px rgba(50,40,120,.06)' }}>

            {/* Screenshot spotlight: original evidence, without a phone frame or crop. */}
            <div className="w-[47%] sm:w-[49%] h-[170px] sm:h-[195px] shrink-0 flex items-center justify-center rounded-2xl p-1.5 sm:p-2"
              style={{ background: T.isDark ? 'rgba(255,255,255,.05)' : '#FAF9FF', border: '1px solid rgba(105,86,244,.13)' }}>
              <img src={c.img} alt={c.label} loading="lazy"
                className="block w-full h-full object-contain rounded-xl"
                style={{ filter: 'drop-shadow(0 4px 10px rgba(30,20,90,.10))' }} />
            </div>

            <div className="min-w-0 flex-1 py-1">
              <div className="flex gap-0.5 mb-2" aria-label="5 out of 5 stars">
                {[...Array(5)].map((_, j) => <Star key={j} className="w-3 h-3 fill-current" style={{ color: '#F59E0B' }} />)}
              </div>
              <p className="text-[12px] sm:text-sm leading-relaxed font-semibold mb-3" style={{ color: T.QUOTE }}>"{r.text}"</p>
              <p className="text-[11px] sm:text-xs font-bold" style={{ color: T.MUTED }}>— {r.name}</p>
              <span className="text-[9px] font-semibold inline-block mt-1.5" style={{ color: B1 }}>{c.emoji} {c.label}</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex justify-center items-center gap-2 mt-3" aria-label="Select testimonial">
        {proofCards.map((_, i) => (
          <button key={i} onClick={() => goTo(i, i > current ? 1 : -1)}
            aria-label={`Show proof ${i + 1}`} aria-current={i === current ? 'true' : undefined}
            className="rounded-full transition-all duration-300 p-1"
          ><span className="block rounded-full" style={{ width: 7, height: 7, background: i === current ? B1 : (T.isDark ? 'rgba(255,255,255,0.3)' : '#B9B9CE') }} /></button>
        ))}
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

// Member-attributed FAQ responses supplied by the Datespot team.
const MEMBER_FAQ = [
  {
    "q": "Is Datespot genuine?",
    "a": "Yes it's genuine using it since last one year & met many beautiful women",
    "by": "Lohith gowda"
  },
  {
    "q": "Can I speak to someone before joining?",
    "a": "You can speak with admins before joining, but they won't directly let you speak with girls before joining",
    "by": "Mohan Kumar"
  },
  {
    "q": "How does joining works?",
    "a": "Pay entry fee and upload screenshot it will automatically redirects you to telegram. Pay madbekadre tension aguthe madidmale maja baruthe adu bare vishya :)",
    "by": "Rajesh"
  },
  {
    "q": "Are members verified?",
    "a": "Yep everyone are real girls that's the best part of this group",
    "by": "Arun aru"
  },
  {
    "q": "Is the membership fee refundable?",
    "a": SLOT_REFUND + ". If you paid and didn’t get a slot, message an admin within 7 days of payment.",
    "by": "Datespot"
  },
  {
    "q": "Is this worth trying? Can i get dating or even more then that?",
    "a": "Deffiently Worth varma worth!!, this is more then dating and you will realise once you joined.",
    "by": "Rajesh"
  }
];
function FAQ() {
  const T = useT();
  const [open, setOpen] = useState<number | null>(null);
  const items = MEMBER_FAQ;

  return (
    <section className="py-3" aria-labelledby="trust-faq-heading">
      <div className="mb-2">
        <h2 id="trust-faq-heading" className="ds-heading" style={{ color: T.DARK }}>Frequently Asked Questions</h2>
        <p className="text-sm mt-1 font-semibold" style={{ color: T.MUTED }}>Answers from members and Datespot</p>
      </div>
      <div className="rounded-2xl overflow-hidden" style={{ background: T.CARD_BG, border: '1px solid rgba(25,68,241,.18)' }}>
        {items.map((item, i) => (
          <div key={item.q} style={{ borderBottom: i === items.length - 1 ? 'none' : '1px solid rgba(125,130,170,.14)' }}>
            <button type="button" className="w-full flex min-h-12 items-center justify-between gap-2 text-left px-3.5 py-3"
              aria-expanded={open === i} aria-controls={`trust-faq-answer-${i}`}
              onClick={() => setOpen(open === i ? null : i)}>
              <span className="text-sm font-bold" style={{ color: T.DARK }}>{item.q}</span>
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} style={{ color: T.isDark ? '#88baff' : B1 }} />
            </button>
            {open === i && (
              <div id={`trust-faq-answer-${i}`} className="px-3.5 pb-3 text-sm leading-relaxed" style={{ color: T.MUTED }}>
                <p className="italic">&ldquo;{item.a}&rdquo;</p>
                <p className="font-extrabold mt-1.5" style={{ color: T.isDark ? '#88baff' : B1 }}>~ {item.by}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      <div id="telegram-support" className="mt-2.5 rounded-2xl px-3.5 py-3 flex flex-col gap-2.5"
        style={{ background: T.isDark ? 'rgba(25,68,241,.10)' : '#F1F4FF', border: '1px solid rgba(25,68,241,.16)' }}>
        <div>
          <p className="text-[12px] font-extrabold" style={{ color: T.DARK }}>Need help before joining?</p>
        </div>
        <a href="https://t.me/subhash8055g" target="_blank" rel="noopener noreferrer"
          aria-label="Contact Datespot admin on Telegram"
          className="group inline-flex flex-nowrap items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-white text-[12px] font-extrabold w-full whitespace-nowrap shadow-md transition-transform active:scale-[0.98]"
          style={{ background: 'linear-gradient(110deg, #149DDD 0%, #1944F1 90%)', boxShadow: '0 4px 12px rgba(25,68,241,.18)' }}>
          <img src="/admin-contact.webp" alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-full border border-white/70 object-cover" />
          <span>Contact admin</span>
          <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
        </a>
      </div>
    </section>
  );
}

// Small status pill under the main CTA: total slots still open this month across all plans.
function SlotsCounter({ onBlue = false, compact = false }: { onBlue?: boolean; compact?: boolean }) {
  const T = useT();
  const { slots } = useSlots();
  const total = slots.monthly + slots.six + slots.year;
  return (
    <div role="status" aria-live="polite"
      className="inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold leading-4"
      style={onBlue ? {
        color: '#FFFFFF',
        background: 'rgba(52,211,153,0.10)',
        border: '1px solid rgba(52,211,153,0.28)',
      } : {
        color: T.DARK,
        background: T.isDark ? 'rgba(25,68,241,0.10)' : 'rgba(25,68,241,0.06)',
        border: '1px solid rgba(25,68,241,0.24)',
      }}>
      <span className="relative flex h-1.5 w-1.5 shrink-0">
        {onBlue && <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" style={{ background: '#34D399' }} />}
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: onBlue ? '#34D399' : T.isDark ? '#88baff' : B1 }} />
      </span>
      <strong className="font-extrabold" style={{ color: onBlue ? '#FFFFFF' : T.isDark ? '#88baff' : B1 }}>{total}</strong>
      <span className="whitespace-nowrap">{total === 0 || onBlue || compact ? 'slots left this month' : 'slots left this month across all plans'}</span>
    </div>
  );
}

// ─── Sticky CTA ───────────────────────────────────────────────────────────────
function StickyCTA({ onJoin }: { onJoin: () => void }) {
  const T = useT();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const support = document.getElementById('telegram-support');
      const rect = support?.getBoundingClientRect();
      // Hide the sticky join CTA while the Telegram support card is on screen.
      const supportVisible = !!rect && rect.top < window.innerHeight - 90 && rect.bottom > 0;
      // Also hide it while the pricing cards themselves are on screen.
      const pricingRect = document.getElementById('pricing')?.getBoundingClientRect();
      const pricingVisible = !!pricingRect && pricingRect.top < window.innerHeight * 0.6 && pricingRect.bottom > 120;
      setVisible(window.scrollY > 300 && !supportVisible && !pricingVisible);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-5 pt-2"
          style={{ background: T.isDark ? '#000000' : '#F5F3F3' }}>
          <motion.button
            onClick={onJoin}
            whileTap={{ scale: 0.97 }}
            className="relative w-full max-w-md mx-auto block rounded-2xl overflow-hidden"
            style={{ background: HERO_GRAD, boxShadow: `0 6px 28px ${B1}60` }}>
            {/* Shimmer sweep */}
            <motion.div className="absolute inset-0 pointer-events-none"
              animate={{ x: ['-100%', '160%'] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
              style={{ background: 'rgba(255,255,255,0.14)', width: '60%' }} />
            <div className="relative flex items-center justify-center gap-2 py-3.5 px-3 whitespace-nowrap">
              <span className="font-extrabold text-white text-[clamp(11px,3.3vw,15px)] tracking-tight shrink-0">Join Datespot · from {LOWEST_PRICE}</span>
              <ArrowRight className="w-4 h-4 text-white shrink-0" />
            </div>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Required first-visit sign-up ─────────────────────────────────────────────
function SignupGate({ children }: { children: React.ReactNode }) {
  const [member, setMember] = useState(() => loadMember());
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isAdult, setIsAdult] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Existing visitors who completed the old local-only gate are synced once too.
  useEffect(() => {
    if (!member) return;
    const key = 'ds_sheet_signup_v1_' + member.phone;
    try { if (localStorage.getItem(key) === '1') return; } catch { /* continue */ }
    let active = true;
    void registerMember(member).then(() => {
      if (!active) return;
      try { localStorage.setItem(key, '1'); } catch { /* optional marker */ }
    }).catch(() => { /* retry on the next visit */ });
    return () => { active = false; };
  }, [member]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, ' ');
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanName.length < 2) { setError('Enter your name.'); return; }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) { setError('Enter a valid 10-digit mobile number.'); return; }
    if (!isAdult) { setError('Please confirm you are 18 or older.'); return; }
    const details = { name: cleanName, phone: cleanPhone };
    setSubmitting(true);
    setError('');
    try {
      await registerMember(details);
      try { localStorage.setItem('ds_sheet_signup_v1_' + cleanPhone, '1'); } catch { /* optional marker */ }
      saveMember(details);
      setMember(details);
    } catch {
      setError('Could not save your details. Check your internet connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (member) return <>{children}</>;

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-8"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-[#fdfdfd] p-6 shadow-lg sm:p-8"
        aria-labelledby="signup-heading">
        <div className="mb-6 flex items-center justify-center gap-3">
          <img src="/datespot-logo.webp" alt="" className="h-11 w-11 rounded-xl object-cover" />
          <span className="text-2xl font-extrabold tracking-tight text-slate-900">Datespot</span>
        </div>
        <div className="mb-6 text-center">
          <h1 id="signup-heading" className="text-2xl font-extrabold tracking-tight text-slate-900">Welcome! Let’s get started</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">Enter your details to continue to Datespot.</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-slate-700">Your name</span>
            <input type="text" autoComplete="name" required maxLength={80} value={name}
              onChange={event => setName(event.target.value)} placeholder="Enter your name"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-slate-700">Mobile number</span>
            <span className="flex overflow-hidden rounded-xl border border-slate-300 focus-within:border-blue-500">
              <span className="border-r border-slate-200 bg-slate-50 px-3 py-3 text-sm font-bold text-slate-600">+91</span>
              <input type="tel" inputMode="numeric" autoComplete="tel-national" required maxLength={10} value={phone}
                onChange={event => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                className="min-w-0 flex-1 px-3 py-3 text-sm text-slate-900 outline-none" />
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={isAdult} onChange={event => setIsAdult(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#1944F1]" />
            I confirm that I am 18 years or older.
          </label>
          {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
          <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold text-white shadow-md disabled:cursor-wait disabled:opacity-70"
            style={{ background: B1 }}>
            {submitting ? 'Saving your details…' : 'Continue'} <ArrowRight className="h-4 w-4" />
          </button>
          <p className="text-center text-xs leading-relaxed text-slate-400">
            By continuing, you agree to our <a href="/terms/" className="underline">Terms</a> and <a href="/privacy/" className="underline">Privacy Policy</a>.
          </p>
        </form>
      </section>
    </main>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
// ─── Mobile app-style home (mobile only; desktop uses DesktopVersion) ────────
// Start with the compact excerpt shown in the design. The sheet keeps all six original reviews.
const MOBILE_REVIEWS = [3, 0, 1, 2, 4, 5].map(index => ({
  ...REVIEWS[index], photo: MEMBER_PHOTOS[index],
}));

function MobileApp() {
  const T = useT();
  useEffect(() => {
    const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"][media="(max-width: 767px)"]');
    if (!bar) return;
    const previous = bar.content;
    bar.content = T.isDark ? T.PAGE_BG : '#f8f8f8';
    return () => { bar.content = previous; };
  }, [T.isDark, T.PAGE_BG]);
  const [selectedPlan, setSelectedPlan] = useState<PlanId | null>(null);
  const [showPricing, setShowPricing] = useState(false);
  const openPricing = () => setShowPricing(true);
  const choosePlan = (id: PlanId) => { setShowPricing(false); setSelectedPlan(id); };

  return (
    <div className={`ds-mobile relative min-h-screen overflow-x-clip ${T.isDark ? 'dark' : ''}`}
      style={{ color: T.DARK, backgroundColor: T.PAGE_BG, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <MobileHome themeToggle={<ThemeToggle inline />} images={IMAGES} reviews={MOBILE_REVIEWS} onJoin={openPricing} />
      <div className="mx-auto max-w-md px-4">
        <MembershipDetails />
        <section className="mt-6 rounded-[18px] border p-4" style={{ background: T.CARD_BG, borderColor: T.BORDER }}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold" style={{ color: T.MUTED }}>Plans from</div>
              <strong className="text-2xl font-extrabold">{LOWEST_PRICE}</strong> / month
            </div>
            <button type="button" onClick={openPricing} className="flex items-center gap-2 rounded-2xl bg-[#096beb] px-4 py-3 font-bold text-white">
              Join now <ArrowRight size={18} />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: T.BORDER }}>
            <SlotsCounter compact />
          </div>
        </section>
        <div id="faq" className="pt-6"><FAQ /></div>
        <SiteFooter />
      </div>

      <AnimatePresence>
        {showPricing && <PricingSheet key="pricing" theme={T} onChoose={choosePlan} onClose={() => setShowPricing(false)} />}
        {selectedPlan && <PaymentModal planId={selectedPlan} onClose={() => setSelectedPlan(null)} />}
      </AnimatePresence>

      <Toaster position="top-center" toastOptions={{
        style: { background: T.CARD_BG, color: T.DARK, borderRadius: '14px', fontSize: '13px', fontWeight: '700', border: `1px solid ${B1}4D`, boxShadow: `0 8px 24px ${B1}40` },
      }} />
    </div>
  );
}

export default function App() {
  // Deter long-press image saving and desktop right-click downloads.
  // This does not prevent screenshots or direct access to public image URLs.
  useEffect(() => {
    const preventImageMenu = (event: MouseEvent) => {
      if (event.target instanceof HTMLImageElement) event.preventDefault();
    };
    const preventImageDrag = (event: DragEvent) => {
      if (event.target instanceof HTMLImageElement) event.preventDefault();
    };
    document.addEventListener('contextmenu', preventImageMenu);
    document.addEventListener('dragstart', preventImageDrag);
    return () => {
      document.removeEventListener('contextmenu', preventImageMenu);
      document.removeEventListener('dragstart', preventImageDrag);
    };
  }, []);
  // Determine the layout before the first render, not in an effect after paint.
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', checkMobile);
    checkMobile();
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <ThemeProvider mobile={isMobile}>
      <style>{`img {
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        user-select: none;
        -webkit-user-drag: none;
      }`}</style>
      <SlotsProvider>
        <SignupGate>
          {isMobile ? <MobileApp /> : <DesktopWrapper />}
        </SignupGate>
      </SlotsProvider>
    </ThemeProvider>
  );
}

function DesktopWrapper() {
  const [selectedPlan, setSelectedPlan] = useState<PlanId | null>(null);
  const [showPricing, setShowPricing] = useState(false);
  const T = useT();
  return (
    <>
      <DesktopVersion onOpenPricing={() => setShowPricing(true)} />
      <AnimatePresence>{showPricing && <PricingSheet theme={T} wide onChoose={id => { setShowPricing(false); setSelectedPlan(id); }} onClose={() => setShowPricing(false)} />}</AnimatePresence>
      {selectedPlan && <PaymentModal planId={selectedPlan} onClose={() => setSelectedPlan(null)} />}
    </>
  );
}


/* Desktop-only hero. The mobile screen is rendered by MobileApp and is not affected. */
function DesktopHero() {
  const T = useT();

  return (
    <section className="relative max-w-7xl mx-auto px-8 lg:px-12 xl:pl-[205px] pt-12 lg:pt-16 pb-5">
      <div className="grid grid-cols-2 gap-6 lg:gap-12 xl:gap-16 items-center">
        {/* Desktop-only Karnataka outline; red/yellow are used only on the border. */}
        <div className="hidden xl:flex items-center justify-center absolute left-[10px] top-[75px] w-[175px] h-[330px] pointer-events-none" aria-hidden="true">
          <svg viewBox="0 0 270 440" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="karnatakaBorder" x1="110" y1="0" x2="130" y2="440" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F7D000" />
                <stop offset="52%" stopColor="#F7D000" />
                <stop offset="53%" stopColor="#E31B23" />
                <stop offset="100%" stopColor="#E31B23" />
              </linearGradient>
            </defs>
            <path d="M183 12 L192 24 L188 39 L202 47 L198 60 L206 74 L195 87 L199 104 L187 114 L190 131 L179 141 L181 158 L170 170 L174 189 L163 204 L170 219 L163 233 L172 250 L189 246 L203 257 L216 254 L227 269 L241 270 L248 287 L237 303 L224 309 L219 326 L202 332 L193 348 L176 351 L168 371 L149 379 L142 398 L121 405 L113 420 L94 414 L82 398 L65 391 L57 374 L43 369 L38 347 L27 335 L31 318 L21 301 L26 285 L19 269 L27 251 L18 235 L27 217 L24 199 L33 182 L28 165 L40 151 L37 134 L51 124 L48 110 L65 99 L76 102 L89 89 L105 94 L116 81 L134 79 L142 64 L158 61 L164 44 L176 40 L173 26 Z"
              stroke="url(#karnatakaBorder)" strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M122 225c-14 0-25 11-25 25 0 19 25 43 25 43s25-24 25-43c0-14-11-25-25-25Z" fill="#6D28D9"/>
            <circle cx="122" cy="250" r="8" fill="white"/>
            <text x="122" y="322" textAnchor="middle" fill="currentColor" fontSize="22" fontWeight="700">Karnataka</text>
          </svg>
        </div>
        <div className="min-w-0">
          <div className="inline-flex items-center rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-widest mb-7"
            style={{ color: B1, background: T.isDark ? 'rgba(25,68,241,.13)' : '#FFFFFF', border: '1px solid rgba(25,68,241,.22)' }}>
            Datespot · Bangalore
          </div>
          <h1 className="font-black leading-[1.1] mb-7"
            style={{ color: T.DARK, fontSize: 'clamp(36px,4.1vw,60px)', letterSpacing: '-0.05em' }}>
            Meet people. <span style={{ color: B1 }}>Make connections.</span>
          </h1>
          <p className="text-base lg:text-lg leading-relaxed max-w-lg mb-8" style={{ color: T.MUTED }}>
            Discover a Telegram community with group chats, voice calls and opportunities to meet in person.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
            {[
              { label: 'Group chats', icon: Users },
              { label: 'Voice calls', icon: Mic },
              { label: 'Direct meets', icon: MapPin },
            ].map(item => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-2.5 text-xs lg:text-sm font-bold"
                  style={{ color: T.DARK }}>
                  <span className="w-9 h-9 rounded-xl inline-flex items-center justify-center"
                    style={{ background: T.isDark ? 'rgba(25,68,241,.22)' : '#E8EEFF' }}>
                    <Icon className="w-4 h-4" style={{ color: B1 }} />
                  </span>
                  {item.label}
                </div>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <GroupPreviewSlider />
        </div>
      </div>
    </section>
  );
}

/* Desktop-only FAQ, deliberately separate from the mobile FAQ component. */
function DesktopFAQ() {
  const T = useT();
  const [open, setOpen] = useState<number | null>(0);
  const items = MEMBER_FAQ;
  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold mb-2" style={{ color: T.DARK, letterSpacing: '-0.03em' }}>Frequently Asked Questions</h2>
        <p className="text-base font-medium" style={{ color: T.MUTED }}>Answers from members and Datespot</p>
      </div>
      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={item.q} className="rounded-2xl overflow-hidden"
            style={{ background: T.CARD_BG, border: '1px solid ' + (open === i ? B1 + '66' : T.BORDER) }}>
            <button type="button" className="w-full flex items-center justify-between gap-6 px-6 py-5 text-left"
              aria-expanded={open === i} aria-controls={'desktop-faq-answer-' + i}
              onClick={() => setOpen(prev => prev === i ? null : i)}>
              <span className="font-bold text-base" style={{ color: T.DARK }}>{item.q}</span>
              <ChevronDown className={'w-5 h-5 shrink-0 transition-transform ' + (open === i ? 'rotate-180' : '')}
                style={{ color: B1 }} />
            </button>
            {open === i && (
              <div id={'desktop-faq-answer-' + i} className="px-6 pb-5 -mt-1 text-sm leading-relaxed"
                style={{ color: T.MUTED }}>
                <p className="italic">&ldquo;{item.a}&rdquo;</p>
                <p className="font-extrabold mt-2" style={{ color: B1 }}>~ {item.by}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Desktop Version ──────────────────────────────────────────────────────────
function DesktopVersion({ onOpenPricing }: {
  onOpenPricing: () => void;
}) {
  const T = useT();
  return (
    <div className="min-h-screen w-full relative ds-wallpaper" style={{ backgroundColor: T.PAGE_BG, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <ThemeToggle />
      <DesktopHero />

      {/* Join CTA: opens the pricing popup */}
      <section className="relative max-w-7xl mx-auto px-8 pt-10 pb-16 text-center isolate">
        <div aria-hidden="true" className="pointer-events-none absolute -z-10 rounded-[50%]"
          style={{ width: '92%', height: 230, left: '4%', top: 115,
            background: T.isDark ? 'rgba(25,68,241,.075)' : 'rgba(25,68,241,.045)' }} />
        <h2 className="font-black text-4xl mb-2" style={{ color: T.DARK, letterSpacing: '-0.04em' }}>Ready to Join?</h2>
        <div className="flex items-baseline gap-3 justify-center mb-5">
          <span className="text-lg font-bold" style={{ color: T.MUTED }}>Plans from</span>
          <span className="font-black text-5xl leading-none" style={{ color: B1 }}>{LOWEST_PRICE}</span>
        </div>
        <button type="button" onClick={onOpenPricing}
          className="w-full max-w-[360px] rounded-2xl font-extrabold text-white text-base inline-flex items-center justify-center gap-3 px-10 py-4 transition-transform hover:scale-[1.02] active:scale-[.98]"
          style={{ background: B1, boxShadow: '0 8px 22px rgba(25,68,241,.18)' }}>
          Join Datespot Now <ArrowRight className="w-5 h-5" />
        </button>
        <div className="mt-3"><SlotsCounter /></div>
      </section>

      <MembershipDetails />

      {/* Admin + Why Trust side by side */}
      <section className="max-w-5xl mx-auto px-8 pb-12 grid grid-cols-2 gap-8">
        <MeetAdmin />
        <WhyTrust />
      </section>

      {/* Proof It Works */}
      <section className="max-w-3xl mx-auto px-8 pb-12">
        <TrustProof />
      </section>

      {/* Reviews grid — original review text with the new member-photo avatars. */}
      <section className="max-w-5xl mx-auto px-8 pb-12">
        <div className="text-center mb-8">
          <h2 className="font-extrabold text-3xl mb-1" style={{ color: T.DARK, letterSpacing: '-0.03em' }}>What Members Say</h2>
          <p className="text-base font-medium" style={{ color: T.MUTED }}>Real reviews from Bangalore</p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {REVIEWS.slice(0, MEMBER_PHOTOS.length).map((review, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.07 }}
              className="rounded-2xl p-5 relative overflow-hidden"
              style={{ background: T.CARD_BG, border: `1.5px solid ${B1}18`, boxShadow: T.isDark ? 'none' : '0 1px 8px rgba(0,0,0,0.06)' }}>
              <div className="absolute top-0 left-0 w-1 h-full rounded-l-2xl" style={{ background: B1 }} />
              <div className="flex gap-0.5 mb-2 ml-1">
                {Array.from({ length: 5 }, (_, j) => <Star key={j} className="w-2.5 h-2.5 fill-current" style={{ color: '#F59E0B' }} />)}
              </div>
              <p className="text-sm leading-relaxed mb-3 font-medium ml-1" style={{ color: T.QUOTE }}>&ldquo;{review.text}&rdquo;</p>
              <div className="flex items-center gap-2 ml-1">
                <img src={MEMBER_PHOTOS[i]} alt="Reviewer profile" loading="lazy"
                  className="w-9 h-9 rounded-full object-cover object-center shrink-0"
                  style={{ border: `2px solid ${B1}40` }} />
                <div>
                  <div className="font-bold text-xs" style={{ color: T.DARK }}>{review.name}</div>
                  <div className="text-[10px] font-semibold flex items-center gap-0.5" style={{ color: T.MUTED }}>
                    <MapPin className="w-2.5 h-2.5" />{review.area}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-8 pb-12">
        <DesktopFAQ />
      </section>

      {/* Desktop Telegram support — same admin contact as mobile */}
      <section className="max-w-3xl mx-auto px-8 pb-12">
        <div className="rounded-2xl px-6 py-6 flex items-center justify-between gap-6"
          style={{ background: T.isDark ? 'rgba(25,68,241,.10)' : '#F1F4FF', border: '1px solid rgba(25,68,241,.16)' }}>
          <div>
            <h2 className="text-xl font-extrabold" style={{ color: T.DARK }}>Need help before joining?</h2>
            <p className="text-sm mt-1" style={{ color: T.MUTED }}>Reach out to our team directly on Telegram</p>
          </div>
          <a href="https://t.me/subhash8055g" target="_blank" rel="noopener noreferrer"
            aria-label="Contact Datespot admin on Telegram"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-white text-sm font-extrabold transition-transform hover:scale-[1.03] active:scale-[.98]"
            style={{ background: 'linear-gradient(110deg, #149DDD 0%, #1944F1 90%)', boxShadow: '0 4px 12px rgba(25,68,241,.18)' }}>
            <img src="/admin-contact.webp" alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-full border border-white/70 object-cover" />
            <span>Contact admin</span>
          </a>
        </div>
      </section>

      <SiteFooter />

      <AnimatePresence>
      </AnimatePresence>
      <Toaster position="top-center" toastOptions={{
        style: { background: T.CARD_BG, color: T.DARK, borderRadius: '14px', fontSize: '14px', fontWeight: '700', border: `1px solid ${B1}30`, boxShadow: `0 8px 24px ${B1}40` },
      }} />
    </div>
  );
}

// ─── Chat Overlay ─────────────────────────────────────────────────────────────
type Message = { id: string; sender: 'bot' | 'user'; type: 'text' | 'audio' | 'button'; content: string; time: string; audioSrc?: string; };

function ChatOverlay({ onClose, onOpenPayment }: { onClose: () => void; onOpenPayment: () => void }) {
  const [messages, setMessages] = useState<Message[]>([{
    id: '1', sender: 'bot', type: 'text',
    content: "Hi! I'm Komal. Tap a question to hear my answer!",
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }]);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);

  const handleAsk = (q: string, index: number) => {
    const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', type: 'text', content: q, time: t }]);
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const msgs: Message[] = [{ id: (Date.now() + 1).toString(), sender: 'bot', type: 'audio', content: '',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), audioSrc: AUDIO_FILES[index] ?? undefined }];
      if (q === 'How to join?') msgs.push({ id: (Date.now() + 2).toString(), sender: 'bot', type: 'button', content: 'Join now',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
      setMessages(prev => [...prev, ...msgs]);
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0" onClick={onClose} />
      <motion.div
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="relative w-full max-w-md mx-auto h-[82vh] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden"
        style={{ background: CARD_BG }}>
        <div className="p-3.5 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(25,68,241,0.15)', background: PAGE_BG }}>
          <div className="relative">
            <img src={chatAvatar} alt="Komal" className="w-10 h-10 rounded-full object-cover border-2" style={{ borderColor: B1 }} />
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-white rounded-full" />
          </div>
          <div className="flex-1">
            <div className="font-bold text-sm" style={{ color: DARK }}>Komal</div>
            <div className="text-[10px] font-semibold" style={{ color: B1 }}>Admin · Online now</div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full" style={{ background: 'rgba(25,68,241,0.07)' }}>
            <X className="w-4 h-4" style={{ color: MUTED }} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5" style={{ background: PAGE_BG }}>
          {messages.map(msg => (
            <div key={msg.id} className={`flex gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              {msg.sender === 'bot' && msg.type !== 'button' && (
                <img src={chatAvatar} alt="Komal" className="w-6 h-6 rounded-full object-cover shrink-0 mt-1" />
              )}
              <div className={`max-w-[78%] flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                {msg.type === 'button' ? (
                  <button onClick={() => { toast.success('Showing plans...'); onClose(); setTimeout(() => onOpenPayment(), 300); }}
                    className="px-5 py-2.5 rounded-2xl text-white font-bold text-xs active:scale-95 transition-transform shadow-md"
                    style={{ background: HERO_GRAD }}>
                    See plans from {LOWEST_PRICE}
                  </button>
                ) : (
                  <div className="px-3.5 py-2.5 text-xs shadow-sm"
                    style={msg.sender === 'user'
                      ? { background: HERO_GRAD, color: 'white', borderRadius: '18px 18px 4px 18px' }
                      : { background: '#050A1A', color: DARK, border: '1px solid rgba(25,68,241,0.2)', borderRadius: '18px 18px 18px 4px' }}>
                    {msg.type === 'text' ? <p>{msg.content}</p> : <VoiceMessageBubble audioSrc={msg.audioSrc} isUser={msg.sender === 'user'} />}
                    <div className="text-[8px] mt-1 opacity-40">{msg.time}</div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-2">
              <img src={chatAvatar} alt="Komal" className="w-6 h-6 rounded-full object-cover shrink-0" />
              <div className="px-3.5 py-2.5 rounded-2xl flex gap-0.5 shadow-sm" style={{ background: '#050A1A', border: '1px solid rgba(25,68,241,0.2)' }}>
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: B1 }}
                    animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="p-4" style={{ background: CARD_BG, borderTop: '1px solid rgba(25,68,241,0.15)' }}>
          <p className="text-[9px] font-bold mb-2.5 text-center uppercase tracking-widest" style={{ color: MUTED }}>Tap to ask</p>
          <div className="space-y-1.5">
            {QUESTIONS.map((q, i) => (
              <button key={i} onClick={() => handleAsk(q, i)}
                className="w-full px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold transition-all active:scale-[0.98]"
                style={{ background: '#050A1A', border: '1.5px solid rgba(25,68,241,0.2)', color: DARK }}>
                {q}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Voice Message Bubble ─────────────────────────────────────────────────────
function VoiceMessageBubble({ audioSrc, isUser }: { audioSrc?: string; isUser?: boolean }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnd  = () => setIsPlaying(false);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnd);
    return () => { audio.removeEventListener('timeupdate', onTime); audio.removeEventListener('loadedmetadata', onMeta); audio.removeEventListener('ended', onEnd); };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) { audio.pause(); } else { audio.play(); toast.success('Playing...'); }
    setIsPlaying(!isPlaying);
  };

  const fmt = (t: number) => (!t || isNaN(t)) ? '0:00' : `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const waveColor = isUser ? 'rgba(255,255,255,0.9)' : B1;
  const waveFade  = isUser ? 'rgba(255,255,255,0.3)' : `${B1}30`;

  return (
    <div className="flex items-center gap-2 min-w-[155px]">
      <audio ref={audioRef} src={audioSrc} preload="metadata" />
      <button onClick={toggle} className="w-8 h-8 rounded-full flex items-center justify-center active:scale-95 transition-transform shrink-0"
        style={{ background: isUser ? 'rgba(255,255,255,0.25)' : `${B1}18` }}>
        {isPlaying
          ? <Pause className="w-3.5 h-3.5 fill-current" style={{ color: isUser ? 'white' : B1 }} />
          : <Play  className="w-3.5 h-3.5 fill-current ml-0.5" style={{ color: isUser ? 'white' : B1 }} />}
      </button>
      <div className="flex-1">
        <div className="flex items-center gap-0.5 h-4">
          {[...Array(16)].map((_, i) => (
            <div key={i} className="w-0.5 rounded-full transition-all"
              style={{ height: `${Math.max(20, i % 3 === 0 ? 55 : i % 2 === 0 ? 80 : 35)}%`, background: (i / 16) * 100 <= progress ? waveColor : waveFade }} />
          ))}
        </div>
        <span className="text-[8px] font-mono mt-0.5 block opacity-50">{fmt(isPlaying ? currentTime : duration)}</span>
      </div>
      <Mic className="w-3 h-3 opacity-35 shrink-0" style={{ color: isUser ? 'white' : B1 }} />
    </div>
  );
}

// ─── Footer with legal links (shared by mobile and desktop) ──────────────────
function SiteFooter() {
  const T = useT();
  const links = [
    { href: '/privacy/', label: 'Privacy Policy' },
    { href: '/refund/', label: 'Refund Policy' },
    { href: '/terms/', label: 'Terms of Use' },
  ];
  return (
    <footer className="mx-auto max-w-7xl px-4 pb-24 pt-8 text-center md:px-8 md:pb-8" style={{ borderTop: '1px solid rgba(25,68,241,0.2)' }}>
      <nav aria-label="Social media" className="mb-3 flex flex-wrap items-center justify-center gap-3">
        <a href="https://t.me/subhash8055g" target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition-colors hover:bg-blue-500/10"
          style={{ color: T.isDark ? '#88baff' : B1 }}>
          <Send className="h-4 w-4" aria-hidden="true" /> Telegram
        </a>
      </nav>
      <nav aria-label="Legal" className="mb-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
        {links.map(l => (
          <a key={l.href} href={l.href} className="text-xs font-bold underline-offset-2 hover:underline" style={{ color: T.isDark ? '#88baff' : B1 }}>{l.label}</a>
        ))}
      </nav>
      <p className="text-xs font-semibold leading-relaxed" style={{ color: T.MUTED }}>
        © 2026 Datespot Bangalore · 18+ only · Pay by UPI
      </p>
    </footer>
  );
}
