import React, { useState, useEffect, useRef } from 'react';
import { SlotsProvider, useSlots, useMonthlyReopen } from './slots';
import PricingSheet from './PricingSheet';
import PaymentModal from './PaymentModal';
import { PLANS, formatINR, type PlanId } from './plans';

import { motion, AnimatePresence } from 'motion/react';
import {
  Play, Pause, Users, X, Star, Mic, Upload, CheckCircle, Loader2,
  MessageCircle, ArrowRight, Sparkles, Flame, Copy,
  ExternalLink, Phone, MapPin, Shield, Zap, Clock,
  Heart, Camera, UserCheck, Tv2, BellRing,
  Lock, Headphones, ChevronDown,
  CreditCard, Send, Sun, Moon,
  Home as HomeIcon, Tag, HelpCircle, Maximize2, Minimize2,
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
  PAGE_BG:  '#F5F3F3',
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
// Dot-grid page background (white dots on dark, blue dots on light)
const dotGridStyle = (T: TTheme): React.CSSProperties => ({
  backgroundColor: '#FFFFFF',
  backgroundImage: 'none',
});

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const isNight = () => { const h = new Date().getHours(); return h < 6 || h >= 20; };
  const [isDark, setIsDark] = useState(() => {
    // Storage can be blocked by browser privacy settings; don't fail on startup.
    try {
      const s = localStorage.getItem('ds_theme');
      return s ? s === 'dark' : isNight();
    } catch {
      return isNight();
    }
  });
  const toggle = () => setIsDark(p => {
    try { localStorage.setItem('ds_theme', !p ? 'dark' : 'light'); }
    catch { /* Theme persistence is optional. */ }
    return !p;
  });
  const theme = { ...(isDark ? DARK_THEME : LIGHT_THEME), isDark };
  return <ThemeCtx.Provider value={{ theme, toggle }}>{children}</ThemeCtx.Provider>;
}

function ThemeToggle() {
  const { theme, toggle } = React.useContext(ThemeCtx);
  return (
    <motion.button
      onClick={toggle} whileTap={{ scale: 0.9 }}
      className="fixed top-3 right-3 z-50 w-8 h-8 rounded-full flex items-center justify-center shadow-lg"
      style={{ background: theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(25,68,241,0.06)', border: `1px solid ${theme.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(25,68,241,0.2)'}` }}>
      {theme.isDark
        ? <Sun className="w-4 h-4" style={{ color: '#FFD700' }} />
        : <Moon className="w-4 h-4" style={{ color: '#1944F1' }} />}
    </motion.button>
  );
}

const PAGE_BG = DARK_THEME.PAGE_BG;
const DARK    = DARK_THEME.DARK;
const MUTED   = DARK_THEME.MUTED;
const CARD_BG = DARK_THEME.CARD_BG;
const DOT_BG  = DARK_THEME.DOT_BG;

const FEAT: { icon: React.ElementType; title: string; desc: string; badge?: string; c1: string; c2: string }[] = [
  { icon: MessageCircle, title: 'Daily Chatting', desc: 'Chat with active members every day', c1: '#3B82F6', c2: '#06B6D4' },
  { icon: Phone, title: 'Video & Voice calls', desc: 'Connect face-to-face or by voice', c1: '#FF6B6B', c2: '#FF8E53' },
  { icon: MapPin, title: 'Real meets', desc: 'Meet people in real life', c1: '#10B981', c2: '#34D399' },
  { icon: Users, title: 'Genuine Community', desc: 'Be part of a genuine community', c1: '#8B5CF6', c2: '#A78BFA' },
  { icon: Shield, title: 'Friendly admins to help you', desc: 'Our admins are here when you need help', c1: '#F59E0B', c2: '#FBBF24' },
];

const IMAGES   = ['/New%20Image%201.PNG', '/New%20Image%202.PNG', '/New%20Image%203.PNG', '/New%20Image%204.PNG', '/New%20Image%205.PNG', '/New%20Image%206.PNG'];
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
type PreviewCategory = 'Group';
const PREVIEW_CATEGORIES: PreviewCategory[] = ['Group'];
const PREVIEW_IMAGES: Record<PreviewCategory, string[]> = {
  "Group": [
    "/New%20Image%201.PNG",
    "/New%20Image%202.PNG",
    "/New%20Image%203.PNG",
    "/New%20Image%204.PNG",
    "/New%20Image%205.PNG",
    "/New%20Image%206.PNG",
  ],
};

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

function GroupPreviewSlider({ mobile = false }: { mobile?: boolean }) {
  const [category, setCategory] = useState<PreviewCategory>('Group');
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const T = useT();
  const images = PREVIEW_IMAGES[category];
  const selectCategory = (next: PreviewCategory) => {
    setCategory(next);
    setCurrent(0);
  };
  const nav = (step: number) => {
    if (!images.length) return;
    setCurrent(i => (i + step + images.length) % images.length);
  };

  useEffect(() => {
    if (isPaused || expanded !== null || images.length <= 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setCurrent(i => (i + 1) % images.length);
    }, 4800);
    return () => window.clearInterval(id);
  }, [category, images.length, isPaused, expanded]);

  // Crossfade the screenshots inside fixed phone frames; avoid sliding full images out of the phone.
  const imageTransition = { duration: 0.25, ease: 'easeInOut' as const };
  const tabIcons = { Group: Users };
  return (
    <section className={mobile ? 'py-6' : 'py-3'}>
      <div className={mobile ? 'w-full' : 'max-w-5xl mx-auto'}>
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="min-w-0">
            <h2 className={mobile ? 'font-extrabold text-xl' : 'font-extrabold text-3xl'} style={{ color: T.DARK, letterSpacing: '-0.03em' }}>
              <Users className="w-5 h-5 inline-block align-middle mr-1.5" style={{ color: B1 }} /> Group Preview
            </h2>
            <p className="text-xs font-medium mt-1 ml-7" style={{ color: T.MUTED }}>See what's inside the group</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-black mr-1" style={{ color: B1 }}>{images.length ? current + 1 : 0} / {images.length}</span>
            <button type="button" aria-label="Previous preview" disabled={!images.length} onClick={() => nav(-1)}
              className="w-8 h-8 rounded-full border flex items-center justify-center disabled:opacity-35" style={{ borderColor: B1, color: B1 }}>
              <ArrowRight className="w-4 h-4 rotate-180" />
            </button>
            <button type="button" aria-label="Next preview" disabled={!images.length} onClick={() => nav(1)}
              className="w-8 h-8 rounded-full text-white flex items-center justify-center disabled:opacity-35" style={{ background: B1 }}>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative flex items-center justify-center" style={{ minHeight: mobile ? 408 : 478 }}
          onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)} onBlurCapture={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)} onTouchEnd={() => setIsPaused(false)}>
          {images.length ? (
            <div className="relative w-full flex items-center justify-center" style={{ height: mobile ? 408 : 478 }}>
              <div className="absolute w-[80%] max-w-[460px] h-[78%] rounded-full blur-3xl opacity-10" style={{ background: B1 }} />
              {[-2, -1, 1, 2].map(offset => {
                if (images.length <= Math.abs(offset)) return null;
                const distance = Math.abs(offset);
                const index = (current + offset + images.length) % images.length;
                return (
                  <button type="button" key={category + offset} onClick={() => nav(offset)}
                    aria-label={`Show ${category} preview ${index + 1}`}
                    className="absolute rounded-[27px] shadow-xl p-[3px]"
                    style={{ height: mobile ? 306 : 354, width: mobile ? 150 : 172,
                      left: '50%', top: '50%', zIndex: 3 - distance,
                      transform: `translate(-50%, -50%) translateX(${offset * (mobile ? 49 : 60)}px) rotate(${offset * 7}deg) scale(${1 - distance * .08})`,
                      opacity: distance > 1 ? .20 : .36,
                      filter: distance > 1 ? 'blur(4px)' : 'blur(2px)',
                      background: 'linear-gradient(125deg, #e9edf2, #7f8897 40%, #ecf0f5 75%, #7e8896)',
                      border: '1px solid #778292' }}>
                    <div className="relative w-full h-full overflow-hidden rounded-[23px] bg-black p-[3px]">
                      <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-white">
                        <AnimatePresence initial={false}>
                          <motion.img key={category + index} src={`${images[index]}?v=5`} alt="" loading="eager"
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            transition={imageTransition}
                            className="absolute inset-0 w-full h-full object-cover" />
                        </AnimatePresence>
                        <div className="absolute top-[5px] left-1/2 -translate-x-1/2 w-[34%] h-[10px] bg-black rounded-full z-10" />
                        <div className="absolute bottom-[5px] left-1/2 -translate-x-1/2 w-[30%] h-[3px] bg-white/80 rounded-full z-10" />
                      </div>
                    </div>
                  </button>
                );
              })}
              {/* iPhone 18 Pro-inspired titanium frame, Dynamic Island and edge-to-edge screen. */}
              <div className="relative rounded-[32px] shadow-2xl p-[4px]" style={{
                height: mobile ? 390 : 454, width: mobile ? 189 : 219,
                zIndex: 5, background: 'linear-gradient(125deg, #f2f4f7 2%, #8a95a3 26%, #d9dfe7 55%, #7c8898 80%, #f2f4f7 100%)',
                border: '1px solid #8794a2',
                boxShadow: '0 20px 45px rgba(12,29,72,.24), inset 0 0 0 1px rgba(255,255,255,.6)',
              }}>
                <div className="relative w-full h-full overflow-hidden rounded-[28px] bg-black p-[3px]">
                  <div className="relative w-full h-full overflow-hidden rounded-[25px] bg-white">
                    <AnimatePresence initial={false}>
                      <motion.img key={category + current} src={`${images[current]}?v=5`}
                        loading="eager"
                        alt={`${category} preview ${current + 1}`}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={imageTransition}
                        draggable={false}
                        className="absolute inset-0 w-full h-full object-contain" />
                    </AnimatePresence>
                    <div aria-hidden="true" className="absolute top-[6px] left-1/2 -translate-x-1/2 w-[34%] h-[13px] rounded-full bg-black z-10 flex justify-end items-center pr-[7px]">
                      <span className="w-[4px] h-[4px] rounded-full bg-slate-700" />
                    </div>
                    <div aria-hidden="true" className="absolute bottom-[7px] left-1/2 -translate-x-1/2 w-[34%] h-[4px] rounded-full bg-white/85 shadow-sm z-10" />
                  </div>
                </div>
                <button type="button" onClick={() => setExpanded(current)} aria-label={'Enlarge group screenshot ' + (current + 1)}
                  className="absolute inset-0 z-20 cursor-zoom-in rounded-[32px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: B1 }} />
                <div aria-hidden="true" className="absolute -right-[3px] top-[74px] w-[3px] h-[31px] rounded-r bg-slate-500" />
                <div aria-hidden="true" className="absolute -left-[3px] top-[65px] w-[3px] h-[23px] rounded-l bg-slate-500" />
              </div>
            </div>
          ) : (
            <div className="text-center px-6 py-8 rounded-2xl border border-dashed max-w-sm"
              style={{ borderColor: `${B1}55`, color: T.MUTED }}>
              <Sparkles className="w-8 h-8 mx-auto mb-3" style={{ color: B1 }} />
              <p className="font-bold" style={{ color: T.DARK }}>{category} gallery coming soon</p>
              <p className="text-xs mt-1">Photos for this section will be added shortly.</p>
            </div>
          )}
        </div>

        {images.length > 0 && (
          <div className="flex items-center justify-center gap-1.5 mt-1" aria-label="Image position">
            {images.map((_, i) => (
              <button key={i} type="button" onClick={() => setCurrent(i)}
                aria-label={`Show ${category} image ${i + 1}`} aria-current={i === current ? 'true' : undefined}
                className="rounded-full transition-all duration-300"
                style={{ width: i === current ? 18 : 6, height: 6,
                  background: i === current ? B1 : (T.isDark ? '#47547D' : '#C5D2F9') }} />
            ))}
          </div>
        )}

        <p className="mt-2 flex items-center justify-center gap-1 text-[11px] font-medium" style={{ color: T.MUTED }}>
          <Maximize2 className="h-3 w-3" /> Click screenshot to enlarge
        </p>
        {expanded !== null && <PreviewLightbox src={images[expanded]} index={expanded} total={images.length} onClose={() => setExpanded(null)} />}

        {/* Only Group previews remain, so show one compact pill instead of an empty segmented bar. */}
        <div role="tablist" aria-label="Preview categories" className="flex justify-center mt-3">
          {PREVIEW_CATEGORIES.map(item => {
            const Icon = tabIcons[item];
            const active = category === item;
            return <button key={item} type="button" role="tab" aria-selected={active}
              onClick={() => selectCategory(item)}
              className="min-w-[132px] flex items-center justify-center gap-2 rounded-full py-2.5 px-5 font-extrabold whitespace-nowrap transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ fontSize: 11, letterSpacing: '-0.025em',
                background: active ? 'linear-gradient(135deg, #1944F1, #355CFF)' : 'transparent',
                color: active ? '#fff' : T.DARK,
                boxShadow: active ? '0 4px 14px rgba(25,68,241,.24)' : 'none' }}>
              <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={active ? 2.5 : 2} />
              <span>{item}</span>
            </button>;
          })}
        </div>
      </div>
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
    "a": "No i seen that they refund only in group services money, entry fee is non refundable",
    "by": "Kalyan Shetty"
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
        <h2 id="trust-faq-heading" className="text-base font-extrabold" style={{ color: T.DARK }}>Frequently Asked Questions</h2>
        <p className="text-[10px] mt-0.5 font-bold" style={{ color: T.MUTED }}>Answered by our Group members</p>
      </div>
      <div className="rounded-2xl overflow-hidden" style={{ background: T.CARD_BG, border: '1px solid rgba(25,68,241,.18)' }}>
        {items.map((item, i) => (
          <div key={item.q} style={{ borderBottom: i === items.length - 1 ? 'none' : '1px solid rgba(125,130,170,.14)' }}>
            <button type="button" className="w-full flex items-center justify-between gap-2 text-left px-3.5 py-2.5"
              aria-expanded={open === i} aria-controls={`trust-faq-answer-${i}`}
              onClick={() => setOpen(open === i ? null : i)}>
              <span className="text-[11.5px] sm:text-sm font-bold" style={{ color: T.DARK }}>{item.q}</span>
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} style={{ color: B1 }} />
            </button>
            {open === i && (
              <div id={`trust-faq-answer-${i}`} className="px-3.5 pb-3 text-[11px] sm:text-xs leading-relaxed" style={{ color: T.MUTED }}>
                <p className="italic">&ldquo;{item.a}&rdquo;</p>
                <p className="font-extrabold mt-1.5" style={{ color: B1 }}>~ {item.by}</p>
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
          aria-label="Chat with Datespot support on Telegram before joining"
          className="group inline-flex flex-nowrap items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-white text-[12px] font-extrabold w-full whitespace-nowrap shadow-md transition-transform active:scale-[0.98]"
          style={{ background: 'linear-gradient(110deg, #149DDD 0%, #1944F1 90%)', boxShadow: '0 4px 12px rgba(25,68,241,.18)' }}>
          <Send className="w-4 h-4 shrink-0" />
          <span>Chat on Telegram</span>
          <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
        </a>
      </div>
    </section>
  );
}

// Small status pill under the main CTA: total slots still open this month across all plans.
function MonthlyReopenChip() {
  const T = useT();
  const { closed, label } = useMonthlyReopen();
  if (!closed) {
    return (
      <span className="flex shrink-0 items-center gap-1 text-[10.5px] font-bold" style={{ color: T.MUTED }}>
        <Shield className="h-3 w-3" style={{ color: '#34D399' }} /> Verified · UPI
      </span>
    );
  }
  return (
    <span className="flex shrink-0 flex-col items-end leading-tight" aria-label={`Monthly plan reopens in ${label}`}>
      <span className="text-[9.5px] font-bold uppercase tracking-[0.1em]" style={{ color: T.MUTED }}>Monthly opens in</span>
      <span className="flex items-center gap-1 text-[12px] font-extrabold tabular-nums text-white">
        <Clock className="h-3 w-3" style={{ color: '#8FA8FF' }} />{label}
      </span>
    </span>
  );
}

function SlotsCounter({ onBlue = false }: { onBlue?: boolean }) {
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
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: onBlue ? '#34D399' : B1 }} />
      </span>
      <strong className="font-extrabold" style={{ color: onBlue ? '#FFFFFF' : B1 }}>{total}</strong>
      <span className="whitespace-nowrap">{total === 0 || onBlue ? 'slots left this month' : 'slots left this month across all plans'}</span>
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

// ─── App ──────────────────────────────────────────────────────────────────────
// ─── Mobile app-style home (mobile only; desktop uses DesktopVersion) ────────
const APP_THEME: TTheme = { ...DARK_THEME, PAGE_BG: '#05070D', CARD_BG: '#0D1120', DOT_BG: '#05070D', MUTED: '#9AA6C8', isDark: true };
const ADMIN_TELEGRAM = 'https://t.me/subhash8055g';
const SHOT_W = 232;
const SHOT_H = Math.round(SHOT_W * 2532 / 1170);
const SHOT_GAP = 12;

/** Group media first: a swipeable row of real group screenshots over a blurred backdrop. */
function MobileHeroMedia() {
  const ref = useRef<HTMLDivElement>(null);
  
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const step = SHOT_W + SHOT_GAP;
  const media = IMAGES;

  const go = (i: number) => ref.current?.scrollTo({ left: i * step, behavior: 'smooth' });
  useEffect(() => {
    if (paused || expanded !== null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) go((active + 1) % media.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [active, paused, media.length, expanded]);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[590px] overflow-hidden" aria-hidden="true">
        {media.map((src, i) => (
          <img key={src} src={`${src}?v=5`} alt=""
            className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-700"
            style={{ opacity: i === active ? 0.55 : 0, filter: 'blur(22px) saturate(1.3)', transform: 'scale(1.25)' }} />
        ))}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,.15) 0%, rgba(255,255,255,.05) 40%, #FFFFFF 100%)' }} />
      </div>

      <div className="relative flex items-center justify-center gap-2.5 pt-[max(14px,env(safe-area-inset-top))] pb-3">
        <img src="/datespot-logo.webp" alt="" width={28} height={28} className="h-7 w-7 rounded-lg" />
        <span className="text-[17px] font-extrabold tracking-tight text-slate-900">Datespot</span>
      </div>

      <div ref={ref} className="relative flex overflow-x-auto pb-1 pt-1"
        style={{ gap: SHOT_GAP, paddingInline: `calc(50% - ${SHOT_W / 2}px)`, scrollSnapType: 'x mandatory', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
        onScroll={e => setActive(Math.max(0, Math.min(media.length - 1, Math.round(e.currentTarget.scrollLeft / step))))}
        onTouchStart={() => setPaused(true)} onTouchEnd={() => window.setTimeout(() => setPaused(false), 4000)}>
        {media.map((src, i) => (
          <button key={src} type="button" onClick={() => setExpanded(i)} aria-label={'Enlarge group screenshot ' + (i + 1)}
            className="shrink-0 overflow-hidden rounded-[26px] cursor-zoom-in transition-opacity duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ width: SHOT_W, height: SHOT_H, scrollSnapAlign: 'center',
              border: '1px solid rgba(15,23,42,.12)', boxShadow: '0 18px 40px -16px rgba(0,0,0,.8)',
              opacity: i === active ? 1 : 0.55 }}>
            <img src={src + '?v=5'} alt={'Datespot group chat preview ' + (i + 1)}
              width={SHOT_W} height={SHOT_H} loading={i === 0 ? 'eager' : 'lazy'} draggable={false}
              className="block h-full w-full object-contain" />
          </button>
        ))}
      </div>

      <div className="relative mt-2 flex justify-center gap-1.5" aria-hidden="true">
        {media.map((_, i) => (
          <span key={i} className="h-1.5 rounded-full transition-all"
            style={{ width: i === active ? 18 : 6, background: i === active ? '#1944F1' : 'rgba(15,23,42,.2)' }} />
        ))}
      </div>
      <p className="relative mt-2 flex items-center justify-center gap-1 text-xs font-semibold text-slate-700">
        <Maximize2 className="h-3 w-3" /> Tap screenshot to enlarge
      </p>
      {expanded !== null && <PreviewLightbox src={media[expanded]} index={expanded} total={media.length} onClose={() => setExpanded(null)} />}

    </div>
  );
}

/** Reviews with the member's photo beside each one. */
function MobileReviews() {
  const T = useT();
  const items = MEMBER_PHOTOS.map((photo, i) => ({ photo, ...REVIEWS[i] }));
  return (
    <section id="reviews" className="pt-7" aria-labelledby="member-reviews-heading">
      <div className="px-4">
        <h2 id="member-reviews-heading" className="text-lg font-extrabold" style={{ color: T.DARK, letterSpacing: '-0.03em' }}>What members say</h2>
        <div className="mt-2.5 flex items-center gap-3">
          <div className="flex">
            {items.map((m, i) => (
              <img key={m.photo} src={m.photo} alt="" aria-hidden="true" loading="lazy"
                className="h-9 w-9 rounded-full object-cover object-center"
                style={{ border: '2px solid #05070D', marginLeft: i === 0 ? 0 : -10 }} />
            ))}
          </div>
          <span className="text-xs font-semibold" style={{ color: T.MUTED }}>Reviews from Bangalore</span>
        </div>
      </div>
      <div className="mt-3 flex gap-3 overflow-x-auto px-4 pb-1"
        style={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'none', scrollPaddingInline: 16 }}>
        {items.map(m => (
          <figure key={m.name} className="m-0 flex w-[272px] shrink-0 flex-col rounded-3xl p-4"
            style={{ scrollSnapAlign: 'start', background: T.CARD_BG, border: '1px solid rgba(255,255,255,.08)' }}>
            <div className="flex items-center gap-3">
              <img src={m.photo} alt={`${m.name}, Datespot member`} loading="lazy" className="h-11 w-11 shrink-0 rounded-full object-cover object-center"
                style={{ border: `2px solid ${B1}66` }} />
              <figcaption className="min-w-0">
                <div className="truncate text-sm font-extrabold" style={{ color: T.DARK }}>{m.name}</div>
                <div className="flex items-center gap-1 text-[11px] font-medium" style={{ color: T.MUTED }}><MapPin className="h-3 w-3" />{m.area}</div>
              </figcaption>
            </div>
            <div className="mt-3 flex gap-0.5" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }, (_, j) => <Star key={j} className="h-3.5 w-3.5 fill-current" style={{ color: '#F59E0B' }} />)}
            </div>
            <blockquote className="m-0 mt-2 text-[13.5px] font-medium leading-relaxed" style={{ color: T.QUOTE }}>&ldquo;{m.text}&rdquo;</blockquote>
          </figure>
        ))}
      </div>
    </section>
  );
}

/** Floating app tab bar. The round centre button opens a chat with the admin on Telegram. */
function MobileNav({ onPlans, plansOpen }: { onPlans: () => void; plansOpen: boolean }) {
  const [section, setSection] = useState<'home' | 'reviews' | 'faq'>('home');
  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.45;
      const top = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
      setSection(top('faq') < line ? 'faq' : top('reviews') < line ? 'reviews' : 'home');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const tab = (key: string, label: string, Icon: React.ElementType, on: boolean, onClick: () => void) => (
    <button type="button" key={key} onClick={onClick} aria-label={label} aria-current={on ? 'page' : undefined}
      className="flex h-[50px] w-[58px] flex-col items-center justify-center gap-0.5 rounded-2xl text-[10px] font-bold"
      style={{ color: on ? '#FFFFFF' : '#9AA6C8', background: on ? 'rgba(255,255,255,.1)' : 'transparent' }}>
      <Icon className="h-[21px] w-[21px]" strokeWidth={2.1} />{label}
    </button>
  );
  return (
    <nav aria-label="Main" className="fixed inset-x-0 z-40 mx-auto flex h-[66px] max-w-[362px] items-center justify-between rounded-full px-2"
      style={{ bottom: 'max(14px, env(safe-area-inset-bottom))', left: 14, right: 14, background: 'rgba(16,20,36,.94)', border: '1px solid rgba(255,255,255,.1)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', boxShadow: '0 12px 30px -10px rgba(0,0,0,.7)' }}>
      {tab('home', 'Home', HomeIcon, section === 'home' && !plansOpen, () => window.scrollTo({ top: 0, behavior: 'smooth' }))}
      {tab('reviews', 'Reviews', Star, section === 'reviews' && !plansOpen, () => jump('reviews'))}
      <a href={ADMIN_TELEGRAM} target="_blank" rel="noopener noreferrer" aria-label="Message the admin on Telegram"
        className="flex h-[52px] w-[52px] items-center justify-center rounded-full text-white"
        style={{ background: '#229ED9', boxShadow: '0 8px 22px -6px rgba(34,158,217,.8)' }}>
        <Send className="h-6 w-6" style={{ marginLeft: -2, marginTop: 1 }} strokeWidth={2.2} />
      </a>
      {tab('plans', 'Plans', Tag, plansOpen, onPlans)}
      {tab('faq', 'FAQ', HelpCircle, section === 'faq' && !plansOpen, () => jump('faq'))}
    </nav>
  );
}

function MobileApp() {
  const T = APP_THEME;
  const [selectedPlan, setSelectedPlan] = useState<PlanId | null>(null);
  const [showPricing, setShowPricing] = useState(false);
  const [showChat,    setShowChat]    = useState(false);
  const openPricing = () => setShowPricing(true);
  const choosePlan = (id: PlanId) => { setShowPricing(false); setSelectedPlan(id); };

  return (
    <ThemeCtx.Provider value={{ theme: T, toggle: () => {} }}>
    <div className="min-h-screen w-full relative overflow-x-hidden pb-28"
      style={{ background: T.PAGE_BG, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* Group media first, headline underneath like a caption */}
      <header>
        <MobileHeroMedia />
        <div className="relative px-4 pt-3 text-center">
          <h1 className="m-0 whitespace-nowrap font-extrabold text-white" style={{ fontSize: 'clamp(17px, 5.7vw, 25px)', letterSpacing: '-0.04em', lineHeight: 1.15 }}>
            Meet &amp; Date Karnataka women
          </h1>
          <p className="mt-1 text-xs font-medium" style={{ color: T.MUTED }}>Private Telegram community in Bangalore · 18+ only</p>
          <motion.button type="button" onClick={openPricing} whileTap={{ scale: 0.97 }}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white text-[15px] font-extrabold"
            style={{ color: '#05070D' }}>
            Join now · from {LOWEST_PRICE} <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      </header>

      <div className="mx-auto max-w-md">
        <MobileReviews />

        {/* Join now */}
        <section className="px-4 pt-6">
          <div className="relative overflow-hidden rounded-3xl p-4"
            style={{ background: T.CARD_BG, border: '1px solid rgba(255,255,255,.08)', boxShadow: '0 14px 34px -22px rgba(25,68,241,.8)' }}>
            <div aria-hidden="true" className="pointer-events-none absolute -left-10 -top-12 h-36 w-36 rounded-full blur-3xl" style={{ background: 'rgba(25,68,241,.45)' }} />
            <div className="relative flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-[0.12em]" style={{ color: T.MUTED }}>Plans from</div>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="text-[34px] font-black leading-none text-white" style={{ letterSpacing: '-0.04em' }}>{LOWEST_PRICE}</span>
                  <span className="text-xs font-bold" style={{ color: T.MUTED }}>/ month</span>
                </div>
              </div>
              <motion.button type="button" onClick={openPricing} whileTap={{ scale: 0.97 }}
                className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white pl-5 pr-4 text-sm font-extrabold"
                style={{ color: '#05070D' }}>
                Join now <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
            <div className="relative mt-3.5 flex items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'rgba(255,255,255,.08)' }}>
              <SlotsCounter onBlue />
              <MonthlyReopenChip />
            </div>
          </div>
        </section>

        {/* What You Get */}
        <section className="px-4 pt-7">
          <h2 className="mb-3 text-lg font-extrabold" style={{ color: T.DARK, letterSpacing: '-0.03em' }}>What you get</h2>
          <div className="grid grid-cols-2 gap-2">
            {FEAT.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="flex items-center gap-2.5 rounded-2xl px-3 py-3"
                  style={{ background: T.CARD_BG, border: '1px solid rgba(255,255,255,.08)' }}>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" style={{ background: f.c1 }}>
                    <Icon className="text-white" style={{ width: 17, height: 17 }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[12.5px] font-bold leading-tight" style={{ color: T.DARK }}>
                      {f.title}
                      {f.badge && <span className="rounded-full px-1.5 text-[8px] font-black" style={{ background: `${f.c1}22`, color: f.c1 }}>{f.badge}</span>}
                    </div>
                    <div className="mt-0.5 text-[10.5px] font-medium leading-tight" style={{ color: T.MUTED }}>{f.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div id="faq" className="px-4 pt-6"><FAQ /></div>

        <SiteFooter />
      </div>

      <MobileNav onPlans={openPricing} plansOpen={showPricing} />

      <AnimatePresence>
        <AnimatePresence>{showPricing && <PricingSheet theme={T} onChoose={choosePlan} onClose={() => setShowPricing(false)} />}</AnimatePresence>
        {selectedPlan && <PaymentModal planId={selectedPlan} onClose={() => setSelectedPlan(null)} />}
        {showChat    && <ChatOverlay onClose={() => setShowChat(false)} onOpenPayment={openPricing} />}
      </AnimatePresence>

      <Toaster position="top-center" toastOptions={{
        style: { background: T.CARD_BG, color: T.DARK, borderRadius: '14px', fontSize: '13px', fontWeight: '700', border: `1px solid ${B1}4D`, boxShadow: `0 8px 24px ${B1}40` },
      }} />
    </div>
    </ThemeCtx.Provider>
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
    <ThemeProvider>
      <style>{`img {
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        user-select: none;
        -webkit-user-drag: none;
      }`}</style>
      <SlotsProvider>
        {isMobile ? <MobileApp /> : <DesktopWrapper />}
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
  const [category, setCategory] = useState<PreviewCategory>('Group');
  const images = PREVIEW_IMAGES[category];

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

        {/* Use the original layered mobile mockup on desktop as well. */}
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
        <p className="text-base font-medium" style={{ color: T.MUTED }}>Answered by our Group members</p>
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
    <div className="min-h-screen w-full relative" style={{ ...dotGridStyle(T), fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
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

      {/* What You Get — row list */}
      <section className="max-w-5xl mx-auto px-8 pb-12">
        <div className="text-center mb-10">
          <h2 className="font-extrabold text-4xl mb-2" style={{ color: T.DARK, letterSpacing: '-0.04em' }}>What You Get</h2>
          <p className="text-lg font-medium" style={{ color: T.MUTED }}>Everything inside the group, from day one</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {FEAT.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div key={i}
                initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                className="flex items-center gap-4 rounded-2xl px-5 py-4"
                style={{ background: T.CARD_BG, border: `1px solid ${f.c1}22`, boxShadow: T.isDark ? 'none' : '0 1px 8px rgba(0,0,0,0.05)' }}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${f.c1}` }}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-sm" style={{ color: T.DARK }}>{f.title}</div>
                  <div className="text-xs font-medium mt-0.5" style={{ color: T.MUTED }}>{f.desc}</div>
                </div>
                {f.badge && (
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full shrink-0"
                    style={{ background: `${f.c1}22`, color: f.c1, border: `1px solid ${f.c1}40` }}>
                    {f.badge}
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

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
            aria-label="Contact Datespot support on Telegram"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-white text-sm font-extrabold transition-transform hover:scale-[1.03] active:scale-[.98]"
            style={{ background: 'linear-gradient(110deg, #149DDD 0%, #1944F1 90%)', boxShadow: '0 4px 12px rgba(25,68,241,.18)' }}>
            <Send className="w-4 h-4" /> Contact on Telegram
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
      <nav aria-label="Legal" className="mb-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
        {links.map(l => (
          <a key={l.href} href={l.href} className="text-xs font-bold underline-offset-2 hover:underline" style={{ color: B1 }}>{l.label}</a>
        ))}
      </nav>
      <p className="text-xs font-semibold leading-relaxed" style={{ color: T.MUTED }}>
        © 2026 Datespot Bangalore · 18+ only · Pay by UPI · Support on Telegram
      </p>
    </footer>
  );
}
