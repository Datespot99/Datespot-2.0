import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import PricingSection, { type PricingTheme } from './Pricing';
import type { PlanId } from './plans';

/** Pricing popup: a bottom sheet on phones and a centred dialog on desktop. */
export default function PricingSheet({ theme, wide, onClose, onChoose }: {
  theme: PricingTheme; wide?: boolean; onClose: () => void; onChoose: (id: PlanId) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return (
    <div className={`fixed inset-0 z-50 flex ${wide ? 'items-center justify-center p-6' : 'items-end justify-center'}`}>
      <motion.div className={`absolute inset-0 backdrop-blur-sm ${wide ? 'bg-black/70' : 'bg-white/50'}`}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div role="dialog" aria-modal="true" aria-label="Choose your plan"
        initial={wide ? { opacity: 0, scale: 0.95, y: 20 } : { y: '100%' }}
        animate={wide ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
        exit={wide ? { opacity: 0, scale: 0.95 } : { y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 320 }}
        className={`relative w-full overflow-y-auto ${wide ? 'max-h-[94vh] max-w-6xl rounded-[32px]' : 'ds-wallpaper max-h-[92dvh] max-w-md rounded-t-[24px] shadow-2xl overscroll-contain'}`}
        style={{
          backgroundColor: !wide ? '#FFF' : theme.isDark ? '#08080A' : '#F7F7F8',
          border: `1px solid ${theme.isDark ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'}`,
        }}>
        <button onClick={onClose} aria-label="Close plans"
          className={`absolute z-10 flex items-center justify-center rounded-full ${wide ? 'right-5 top-5 size-8' : 'right-2 top-2 size-11'}`}
          style={{ background: !wide ? 'transparent' : theme.isDark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.06)', color: theme.DARK }}>
          <X size={wide ? 16 : 22} />
        </button>
        {!wide && <div className="mx-auto mt-2.5 h-1 w-10 rounded-full" style={{ background: theme.MUTED, opacity: 0.4 }} />}
        <div className={wide ? '' : 'px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-6'}>
          <PricingSection theme={theme} onChoose={onChoose} wide={wide} sheet />
        </div>
      </motion.div>
    </div>
  );
}
