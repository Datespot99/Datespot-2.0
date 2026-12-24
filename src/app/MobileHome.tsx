import React, { useEffect, useRef, useState } from 'react';
import { SLOT_REFUND } from './plans';
import useEmblaCarousel from 'embla-carousel-react';
import { useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronRight, HelpCircle, X } from 'lucide-react';

type Review = { photo: string; name: string; area: string; text: string };

function useSlider() {
  const reduced = useReducedMotion();
  const [ref, api] = useEmblaCarousel({
    loop: true, align: 'center', duration: reduced ? 0 : 24,
  });
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!api) return;
    const sync = () => setActive(api.selectedScrollSnap());
    sync();
    api.on('select', sync).on('reInit', sync);
    return () => { api.off('select', sync).off('reInit', sync); };
  }, [api]);
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    if (e.key === 'ArrowLeft') api?.scrollPrev();
    else api?.scrollNext();
  }
  return { ref, api, active, onKeyDown };
}

function Gallery({ images }: { images: string[] }) {
  const { ref, api, active, onKeyDown } = useSlider();
  return (
    <section aria-label="Group screenshots" aria-roledescription="carousel" className="ds-gallery">
      <div ref={ref} className="overflow-hidden" onKeyDown={onKeyDown} tabIndex={0}>
        <div className="flex touch-pan-y items-center">
          {images.map((src, i) => {
            const current = active === i;
            const prev = (active + images.length - 1) % images.length === i;
            return (
              <div className="ds-shot" key={src}>
                <div className="ds-frame" data-position={current ? 'current' : prev ? 'previous' : 'next'}>
                  <img src={src + '?v=5'} alt={i === 0 ? 'Datespot Telegram group profile' : `Datespot preview ${i + 1}`}
                    width={1170} height={2532} draggable={false}
                    loading={i < 2 || i === images.length - 1 ? 'eager' : 'lazy'} />
                  {!current && <button type="button" tabIndex={-1} onClick={() => api?.scrollTo(i)}
                    aria-label={`Show screenshot ${i + 1}`} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="ds-dots" aria-label="Choose group screenshot" role="group">
        {images.map((src, i) => (
          <button type="button" key={src} onClick={() => api?.scrollTo(i)}
            aria-label={`Show preview ${i + 1}`} aria-current={i === active ? 'true' : undefined}>
            <span />
          </button>
        ))}
      </div>
    </section>
  );
}

// Use a modal dialog for focus containment, Escape and focus restoration on close.
function InfoSheet({ title, children, onDismiss }: {
  title: string; children: React.ReactNode; onDismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog ref={ref} className="ds-sheet" aria-labelledby="ds-sheet-title"
      onCancel={onDismiss} onClick={e => { if (e.target === e.currentTarget) onDismiss(); }}>
      <div className="ds-sheet-content">
        <div className="sticky top-0 flex items-center justify-between bg-white py-2">
          <h2 id="ds-sheet-title" className="ds-heading">{title}</h2>
          <button type="button" className="grid size-11 place-items-center rounded-full" aria-label="Close" onClick={onDismiss}>
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function ReviewCard({ review, excerpt }: { review: Review; excerpt?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="ds-review">
      <figcaption>
        <span className="ds-initials" aria-hidden="true">
          {failed ? review.name.split(' ').map(word => word[0]).join('') :
            <img src={review.photo} alt="" width={32} height={32} loading="lazy"
              className="size-8 rounded-full object-cover" draggable={false} onError={() => setFailed(true)} />}
        </span>
        <strong>{review.name}</strong>
        <span className="ds-area">· {review.area}</span>
        <span className="ds-quotes" aria-hidden="true">“</span>
      </figcaption>
      <blockquote>{excerpt ?? review.text}</blockquote>
    </figure>
  );
}

function MemberReviews({ reviews, onOpen }: { reviews: Review[]; onOpen: () => void }) {
  const { ref, active, onKeyDown } = useSlider();
  return (
    <section className="ds-reviews" id="reviews" aria-labelledby="member-reviews-heading">
      <div className="flex items-center justify-between gap-2">
        <h2 className="ds-heading" id="member-reviews-heading">Member reviews</h2>
        <button className="ds-all" type="button" aria-haspopup="dialog" onClick={onOpen}>
          View all {reviews.length} <ChevronRight size={17} strokeWidth={3} />
        </button>
      </div>
      <div className="mt-1 overflow-hidden rounded-2xl" ref={ref} onKeyDown={onKeyDown}
        tabIndex={0} role="group" aria-roledescription="carousel" aria-label="Swipe or use arrow keys to read reviews">
        <div className="flex gap-3 touch-pan-y" aria-live="polite">
          {reviews.map((review, i) => {
            const sentences = review.text.match(/[^.!?]+[.!?]+/g);
            const excerpt = (i === 0 ? sentences?.at(-1) : sentences?.[0])?.trim();
            return (
              <div key={review.name} className="min-w-0 flex-[0_0_100%]" aria-hidden={active !== i}>
                <ReviewCard review={review} excerpt={excerpt} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function MobileHome({ images, reviews, onJoin }: {
  images: string[]; reviews: Review[]; onJoin: () => void;
}) {
  const [sheet, setSheet] = useState<'reviews' | 'guide' | null>(null);
  return (
    <>
      <header className="ds-home">
        <div className="ds-brand">
          <img src="/datespot-logo.webp" alt="" width={36} height={36} />Datespot
          <a href="#faq" aria-label="Frequently asked questions"><HelpCircle size={26} strokeWidth={2.1} /></a>
        </div>
        <h1>Meet Women in<br /><span>Bangalore</span></h1>
        <p className="ds-subtitle">Private Telegram Group. Since 2022</p>
        <Gallery images={images} />
        <div className="ds-actions">
          <button type="button" onClick={onJoin} aria-haspopup="dialog" className="ds-join">
            Join Now <ArrowRight size={25} strokeWidth={2.9} />
          </button>
          <div className="ds-links">
            <button type="button" aria-haspopup="dialog" onClick={() => setSheet('guide')}>How it works</button>
            <span aria-hidden="true">·</span><a href="/refund/">Refund policy</a>
          </div>
        </div>
      </header>
      <MemberReviews reviews={reviews} onOpen={() => setSheet('reviews')} />
      {sheet === 'reviews' && (
        <InfoSheet title="Member reviews" onDismiss={() => setSheet(null)}>
          <div className="grid gap-3">{reviews.map(review => <ReviewCard key={review.name} review={review} />)}</div>
        </InfoSheet>
      )}
      {sheet === 'guide' && (
        <InfoSheet title="How it works" onDismiss={() => setSheet(null)}>
          <ol className="list-decimal space-y-3 pl-5 text-[15px] font-medium leading-relaxed">
            <li>Choose a membership plan. Datespot is for adults aged 18 and over.</li>
            <li>Pay the plan amount using UPI and select your payment screenshot.</li>
            <li>Enter your details to open Telegram. An admin checks payments manually.</li>
          </ol>
          <p className="mt-4 text-sm text-slate-600">{SLOT_REFUND}. <a href="/refund/" className="underline">Refund policy</a></p>
        </InfoSheet>
      )}
    </>
  );
}
