import { useEffect } from 'react';
import type { RefObject } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Updates a horizontal progress hairline's scaleX transform directly on scroll
 * without triggering React re-renders.
 */
export function useScrollProgressBar(barRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      el.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [barRef]);
}

/**
 * Writes normalized viewport scroll progress (-1..1) into `--scroll-p` on the
 * target container element for smooth CSS transform parallax with zero re-renders.
 */
export function useScrollParallaxVar(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      el.style.setProperty('--scroll-p', '0');
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = Math.max(window.innerHeight, 1);
      // Center of hero relative to viewport top, normalized around initial position
      const progress = (rect.top / vh) * -1;
      const clamped = Math.max(-1, Math.min(1, progress));
      el.style.setProperty('--scroll-p', clamped.toFixed(4));
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [containerRef]);
}
