'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './landing.module.css';

const COUNT_DURATION_MS = 1600;

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Ease-out count from 0 to the element's `data-count` value. */
function countUp(el: HTMLElement) {
  const raw = el.dataset.count ?? '0';
  const to = Number(raw);
  const decimals = (raw.split('.')[1] ?? '').length;
  if (prefersReducedMotion()) {
    el.textContent = raw;
    return;
  }
  const t0 = performance.now();
  const step = (t: number) => {
    const p = Math.min(1, (t - t0) / COUNT_DURATION_MS);
    const eased = 1 - Math.pow(1 - p, 4);
    el.textContent = (to * eased).toFixed(decimals);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Page wrapper that owns the landing's motion, mirroring the reference HTML:
 * - sets `data-loaded` after first paint (hero entrance + background settle)
 * - one IntersectionObserver for every `[data-r]` descendant: adds `data-in`
 *   and starts any `[data-count]` counters inside it.
 * Sections stay server components; they only carry data attributes.
 */
export function LandingMotion({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const frame = requestAnimationFrame(() => root.setAttribute('data-loaded', ''));

    // Numbers are server-rendered with their final value (crawlers, no-JS);
    // reset them so the count-up starts from zero.
    if (!prefersReducedMotion()) {
      root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        el.textContent = '0';
      });
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target as HTMLElement;
          target.setAttribute('data-in', '');
          target.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
          io.unobserve(target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
    );
    root.querySelectorAll('[data-r]').forEach((el) => io.observe(el));

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root}>
      {children}
    </div>
  );
}
