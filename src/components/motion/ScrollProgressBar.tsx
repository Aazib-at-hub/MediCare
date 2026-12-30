import { useRef } from 'react';
import { useScrollProgressBar } from '../../hooks/useScrollMotion';

/**
 * Crisp 2px deep emerald scroll progress hairline mounted inside the sticky header.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);
  useScrollProgressBar(barRef);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-emerald-brand will-change-transform"
      style={{ transform: 'scaleX(0)' }}
    />
  );
}
