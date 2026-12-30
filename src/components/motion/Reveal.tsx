import React, { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'left' | 'none';
  className?: string;
  as?: 'div' | 'section' | 'article' | 'header';
}

export function Reveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
  as = 'div',
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const directionClass =
    direction === 'left'
      ? 'reveal-left'
      : direction === 'none'
      ? 'reveal-none'
      : '';

  const style: CSSProperties = {
    '--reveal-delay': `${delay}ms`,
  } as CSSProperties;

  const combinedClass = `reveal-base ${directionClass} ${visible ? 'is-visible' : ''} ${className}`.trim();

  if (as === 'section') {
    return (
      <section ref={ref} style={style} className={combinedClass}>
        {children}
      </section>
    );
  }
  if (as === 'article') {
    return (
      <article ref={ref} style={style} className={combinedClass}>
        {children}
      </article>
    );
  }
  if (as === 'header') {
    return (
      <header ref={ref} style={style} className={combinedClass}>
        {children}
      </header>
    );
  }
  return (
    <div
      ref={(node) => {
        ref.current = node;
      }}
      style={style}
      className={combinedClass}
    >
      {children}
    </div>
  );
}
