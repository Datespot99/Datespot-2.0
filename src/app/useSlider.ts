import { useEffect, useState, type KeyboardEvent } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { useReducedMotion } from 'motion/react';

export function useSlider() {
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
  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    if (e.key === 'ArrowLeft') api?.scrollPrev();
    else api?.scrollNext();
  }
  return { ref, api, active, onKeyDown, reduced };
}
