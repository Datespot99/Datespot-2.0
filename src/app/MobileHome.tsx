import React, { useEffect, useRef, useState } from 'react';
import { useSlider } from './useSlider';
import { useInView } from 'motion/react';
import { ArrowRight, ChevronRight, X } from 'lucide-react';

type Review = { photo: string; name: string; area: string; text: string };

function Gallery({ images, fullImages }: { images: string[]; fullImages: string[] }) {
  const { ref, api, active, onKeyDown } = useSlider();
  return (
    <section aria-label="Group screenshots" aria-roledescription="carousel" className="ds-gallery">
      <div ref={ref} className="ds-gallery-window" onKeyDown={onKeyDown} tabIndex={0}>
        <div className="ds-gallery-track">
          {images.map((src, i) => {
            const current = active === i;
            const prev = (active + images.length - 1) % images.length === i;
            return (
              <div className="ds-shot" key={src}>
                <div className="ds-frame" data-position={current ? 'current' : prev ? 'previous' : 'next'}>
                  <img src={src}
                    onError={event => { if (!event.currentTarget.dataset.fallback) { event.currentTarget.dataset.fallback = 'true'; event.currentTarget.src = fullImages[i] + '?v=6'; } }} alt={i === 0 ? 'Datespot Telegram member list' : `Datespot preview ${i + 1}`}
                    width={600} height={1298} draggable={false} decoding="async" loading="eager"
                    fetchPriority={i === 0 ? 'high' : 'auto'} />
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
        <div className="sticky top-0 flex items-center justify-between bg-white py-2 dark:bg-[#131e32]">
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

function MemberReviews({ reviews, onOpen, paused }: { reviews: Review[]; onOpen: () => void; paused: boolean }) {
  const { ref, api, active, onKeyDown, reduced } = useSlider();
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section, { amount: 0.5 });
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const rotating = !!api && !reduced && visible && !paused && !dragging && !focused && !hovered;
  useEffect(() => {
    if (!api) return;
    const down = () => setDragging(true);
    const up = () => setDragging(false);
    api.on('pointerDown', down).on('pointerUp', up);
    return () => { api.off('pointerDown', down).off('pointerUp', up); };
  }, [api]);
  useEffect(() => {
    if (!api || !rotating || reviews.length < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) api.scrollNext();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [api, rotating, reviews.length]);
  return (
    <section ref={section} className="ds-reviews" id="reviews" aria-labelledby="member-reviews-heading"
      onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={event => setFocused(event.target.matches(':focus-visible'))}
      onBlurCapture={() => setFocused(false)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="ds-heading" id="member-reviews-heading">Member reviews</h2>
        <button className="ds-all" type="button" aria-haspopup="dialog" onClick={onOpen}>
          View all {reviews.length} <ChevronRight size={17} strokeWidth={3} />
        </button>
      </div>
      <div className="mt-1 overflow-hidden rounded-2xl" ref={ref} onKeyDown={onKeyDown}
        tabIndex={0} role="group" aria-roledescription="carousel" aria-label="Swipe or use arrow keys to read reviews">
        <div className="flex gap-3 touch-pan-y" aria-live={rotating ? 'off' : 'polite'}>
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

export default function MobileHome({ images, fullImages, reviews, onJoin, themeToggle, paused }: {
  images: string[]; fullImages: string[]; reviews: Review[]; onJoin: () => void; themeToggle: React.ReactNode; paused: boolean;
}) {
  const [sheet, setSheet] = useState(false);
  return (
    <>
      <header className="ds-home">
        <div className="ds-intro">
          <img className="ds-skyline" src="/bangalore-skyline.webp" alt="" width={1536} height={1024} draggable={false} />
          <div className="ds-brand">
            <img src="/datespot-logo.webp" alt="" width={36} height={36} />Datespot
            {themeToggle}
          </div>
          <h1>Meet Women in<br />
            <span>Bangalore
              <svg className="ds-swoosh" viewBox="0 0 152 18" aria-hidden="true" fill="none"
                stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
                <path d="M2 15Q80 -2 150 3M46 15Q99 5 139 9" />
              </svg>
              <svg className="ds-flight" viewBox="0 0 102 58" aria-hidden="true" fill="none">
                <path d="M2 50C22 58 55 43 49 24C47 16 41 14 37 21C29 13 22 22 26 29C36 45 59 45 76 23"
                  stroke="currentColor" strokeDasharray="3 3.4" strokeWidth="1.65" strokeLinecap="round" />
                <path d="M71 11 98 2Q101 1 100 5L94 29Q93 32 90 30L81 22 77 25 77 18 94 7 74 15 71 14Q68 12 71 11Z"
                  fill="currentColor" />
              </svg>
            </span>
          </h1>
          <p className="ds-subtitle">Chat, Call &amp; Connect!!</p>
        </div>
        <Gallery images={images} fullImages={fullImages} />
        <div className="ds-actions">
          <button type="button" onClick={onJoin} aria-haspopup="dialog" className="ds-join">
            Join Now <ArrowRight size={25} strokeWidth={2.9} />
          </button>
        </div>
      </header>
      <MemberReviews reviews={reviews} onOpen={() => setSheet(true)} paused={paused || sheet} />
      {sheet && (
        <InfoSheet title="Member reviews" onDismiss={() => setSheet(false)}>
          <div className="grid gap-3">{reviews.map(review => <ReviewCard key={review.name} review={review} />)}</div>
        </InfoSheet>
      )}

    </>
  );
}

