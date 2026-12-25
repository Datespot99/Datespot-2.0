import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle, CreditCard, Copy, ExternalLink, Loader2, Send, Upload, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import { SHEET_URL, UploadRejectedError, useSlots, waitForScreenshotReceipt } from './slots';
import { PLAN_BY_ID, formatINR, type PlanId } from './plans';
import { loadMember, saveMember, type Member } from './member';

const B1 = '#1944F1';
const UPI_ID = 'BHARATPE2R0S0C1D6V46619@unitype';

type Step = 'pay' | 'details' | 'saving' | 'success';

export default function PaymentModal({ planId, onClose }: { planId: PlanId; onClose: () => void }) {
  const plan = PLAN_BY_ID[planId];
  const { slots, setConfirmedSlots, refresh } = useSlots();
  const upiUrl = `upi://pay?pa=${UPI_ID}&pn=Datespot&am=${plan.amount}&cu=INR&tn=${encodeURIComponent('Datespot ' + plan.name)}`;

  const [step, setStep] = useState<Step>('pay');
  const [tab, setTab] = useState<'qr' | 'upi'>('qr');
  const [error, setError] = useState('');
  const saved = useRef(loadMember()).current;
  const [name, setName] = useState(saved?.name ?? '');
  const [phone, setPhone] = useState(saved?.phone ?? '');
  const [isAdult, setIsAdult] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(true);
  const fileRef = useRef<File | null>(null);
  const uploadId = useRef(crypto.randomUUID());

  // Refresh the live count when the popup opens so a sold-out plan is caught before payment.
  useEffect(() => { void refresh(); }, [refresh]);

  /**
   * The screenshot is never uploaded or stored; it is only used as a "I have paid" step.
   * A short verifying screen is shown, the sign-up details are recorded with the plan
   * (which also takes one slot), and the Telegram link is opened. Payments are checked
   * manually later.
   */
  const upload = async (member: Member) => {
    setError('');
    setStep('saving');
    try {
      const body = JSON.stringify({
        action: 'screenshot', uploadId: uploadId.current, plan: plan.id,
        name: member.name, phone: member.phone,
      });
      // Apps Script web apps do not answer CORS preflights, so send a simple text/plain POST.
      const send = () => fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
      try { await send(); } catch { await sleep(800); await send(); }

      // Show "verifying" for at least 1.8s; wait at most ~5s in total for the slot count.
      const [fresh] = await Promise.all([waitForScreenshotReceipt(uploadId.current, 5000, 4000), sleep(1800)]);
      if (fresh) {
        setConfirmedSlots(fresh);
        setRemaining(fresh[plan.id]);
        setConfirmed(true);
      } else {
        setConfirmed(false);
        void refresh();
      }
      setStep('success');
      window.setTimeout(() => window.location.assign(plan.telegramLink), 1600);
    } catch (err) {
      const rejected = err instanceof UploadRejectedError;
      setError(rejected
        ? err.message
        : err instanceof TypeError
          ? 'No internet connection. Please check your network and try again.'
          : 'Something went wrong. Please try again.');
      setStep(rejected ? 'pay' : 'details');
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please choose an image screenshot.'); return; }
    fileRef.current = file;
    // Details are asked only now, after the payment screenshot is chosen.
    setStep('details');
  };

  const handleDetails = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, ' ');
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanName.length < 2) { setError('Enter your name.'); return; }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) { setError('Enter a valid 10-digit mobile number.'); return; }
    if (!isAdult) { setError('Please confirm you are 18 or older.'); return; }
    saveMember({ name: cleanName, phone: cleanPhone });
    void upload({ name: cleanName, phone: cleanPhone });
  };

  const soldOut = slots[plan.id] <= 0;
  const busy = step === 'saving' || step === 'success';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-lg">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0"
        onClick={busy ? undefined : onClose} />
      <motion.div role="dialog" aria-modal="true" aria-label={`Join Datespot ${plan.name} plan`}
        initial={{ scale: 0.95, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 320 }}
        className="relative max-h-[92dvh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-[#131e32]">
        {!busy && (
          <button onClick={onClose} aria-label="Close" className="absolute right-2.5 top-2.5 z-20 rounded-full p-2 hover:bg-gray-100 dark:hover:bg-slate-700">
            <X className="h-4 w-4 text-gray-400 dark:text-slate-400" />
          </button>
        )}

        <div className="flex items-center gap-2.5 px-4 pb-2 pt-3.5">
          <img src="/datespot-logo.webp" alt="Datespot logo" className="h-8 w-8 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold leading-none text-gray-900 dark:text-slate-50">{plan.name} plan</div>
            <div className="mt-1 text-[10.5px] font-medium text-gray-400 dark:text-slate-400">{plan.duration} access</div>
          </div>
          <div className="mr-7 shrink-0 text-right">
            <div className="text-2xl font-extrabold leading-none text-[#1944f1] dark:text-blue-300">{formatINR(plan.amount)}</div>
            {plan.original && <div className="mt-0.5 text-[11px] font-semibold text-gray-400 dark:text-slate-400 line-through">{formatINR(plan.original)}</div>}
          </div>
        </div>

        <div className="px-4 pb-4">
          {step === 'pay' && (soldOut ? (
            <div className="py-8 text-center">
              <p className="font-bold text-gray-900 dark:text-slate-50">{plan.name} is sold out for this month</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-slate-300">Slots refresh at the start of every month. Please pick another plan.</p>
              <button onClick={onClose} className="mt-4 rounded-xl px-5 py-2.5 text-sm font-bold text-white" style={{ background: B1 }}>Back to plans</button>
            </div>
          ) : (
            <>
              <div className="mb-2 flex rounded-xl bg-[#f1f4fa] p-1 dark:bg-slate-800">
                {(['qr', 'upi'] as const).map(t => (
                  <button key={t} onClick={() => setTab(t)} className="flex-1 rounded-lg py-1.5 text-xs font-bold transition-all"
                    style={tab === t ? { background: B1, color: '#FFFFFF' } : { color: 'var(--ds-muted, #64748b)' }}>
                    {t === 'qr' ? 'Scan QR' : 'UPI ID'}
                  </button>
                ))}
              </div>
              <AnimatePresence mode="wait">
                {tab === 'qr' ? (
                  <motion.div key="qr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="mb-1 flex items-center justify-center rounded-xl p-3" style={{ background: '#F8FAFC' }}>
                      <QRCodeSVG value={upiUrl} size={148} level="H" />
                    </div>
                    <p className="mb-2 flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      <CreditCard className="h-3 w-3" style={{ color: B1 }} /> Scan to pay. {formatINR(plan.amount)} is pre-filled.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div key="upi" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-3">
                    <div className="rounded-2xl bg-[#f8fafc] p-4 dark:bg-slate-800">
                      <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">UPI ID</p>
                      <p className="mb-4 break-all font-mono text-sm font-bold text-gray-800 dark:text-slate-100">{UPI_ID}</p>
                      <div className="flex gap-2">
                        <button onClick={() => { void navigator.clipboard.writeText(UPI_ID); toast.success('Copied!'); }}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white py-3 text-sm font-bold active:scale-95"
                          style={{ border: `1.5px solid ${B1}`, color: B1 }}><Copy className="h-3.5 w-3.5" /> Copy</button>
                        <a href={upiUrl} onClick={() => toast.success('Opening UPI app...')}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-3 text-sm font-bold text-white active:scale-95"
                          style={{ background: B1 }}><ExternalLink className="h-3.5 w-3.5" /> Pay {formatINR(plan.amount)}</a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="ds-upi-apps dark:text-slate-300">
                <img className="dark:rounded-md dark:bg-white" src="/upi-apps-accepted.webp" width={130} height={27}
                  alt="Paytm, Google Pay and PhonePe" />
                <span>All UPI apps are accepted</span>
              </div>
              <div className="pt-2" style={{ borderTop: `1px solid ${B1}12` }}>
                <p className="mb-2 text-center text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  After paying, upload your payment screenshot to continue.
                </p>
                {error && <p role="alert" className="mb-2 text-center text-xs font-semibold text-red-600 dark:text-red-300">{error}</p>}
                <input type="file" id="ss-upload" className="hidden" accept="image/*" onChange={handleFile} />
                <label htmlFor="ss-upload" className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white active:scale-95"
                  style={{ background: B1 }}><Upload className="h-4 w-4" /> Upload Payment Screenshot</label>
              </div>
            </>
          ))}

          {step === 'details' && (
            <form className="space-y-3 py-3" onSubmit={handleDetails}>
              <div className="text-center">
                <h2 className="text-base font-extrabold text-gray-900 dark:text-slate-50">Almost done</h2>
                <p className="mt-1 text-xs text-gray-500 dark:text-slate-300">Enter your details to get your Telegram link.</p>
              </div>
              <input aria-label="Your name" type="text" autoComplete="name" required maxLength={80} value={name}
                onChange={e => setName(e.target.value)} placeholder="Your name"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 dark:text-slate-50 outline-none focus:border-blue-500" />
              <div className="flex items-center overflow-hidden rounded-xl border border-gray-300 focus-within:border-blue-500">
                <span className="border-r border-gray-200 bg-gray-50 dark:bg-slate-800 px-3 py-3 text-sm font-bold text-gray-600 dark:text-slate-300">+91</span>
                <input aria-label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" required maxLength={10} value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="Mobile number"
                  className="min-w-0 flex-1 px-3 py-3 text-sm text-gray-900 dark:text-slate-50 outline-none" />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-slate-200">
                <input type="checkbox" checked={isAdult} onChange={e => setIsAdult(e.target.checked)} className="h-4 w-4 accent-[#1944F1]" />
                I am 18 years or older
              </label>
              {error && <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-300">{error}</p>}
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white" style={{ background: B1 }}>
                Get my Telegram link <ArrowRight className="h-4 w-4" />
              </button>
              <p className="text-center text-[10px] text-gray-400 dark:text-slate-400">
                By continuing you agree to our <a href="/terms/" className="underline">Terms</a> and <a href="/privacy/" className="underline">Privacy Policy</a>.
              </p>
            </form>
          )}

          {step === 'saving' && (
            <div className="py-8 text-center" role="status">
              <Loader2 className="mx-auto mb-3 h-9 w-9 animate-spin" style={{ color: B1 }} />
              <p className="font-bold text-gray-900 dark:text-slate-50">Verifying your payment...</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-slate-300">Just a moment. Please don&apos;t close this page.</p>
            </div>
          )}

          {step === 'success' && (
            <div className="py-6 text-center" role="status">
              <CheckCircle className="mx-auto mb-3 h-10 w-10" style={{ color: B1 }} />
              <p className="font-bold text-gray-900 dark:text-slate-50">Payment received. Welcome to Datespot!</p>
              {confirmed && remaining !== null && (
                <p className="mx-auto mt-3 w-fit rounded-xl px-3 py-1.5 text-xs font-bold" style={{ background: '#EEF2FF', color: B1 }}>
                  {plan.name} slots left this month: {remaining} / {plan.monthlySlots}
                </p>
              )}
              <p className="mb-4 mt-3 text-xs text-gray-500 dark:text-slate-300">Opening Telegram... if it doesn&apos;t open, use the button below.</p>
              <a href={plan.telegramLink} className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white" style={{ background: B1 }}>
                <Send className="h-4 w-4" /> Open {plan.name} Telegram Group <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

const sleep = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));
