'use client';

import type { ReactNode } from 'react';

interface SmoothAnchorProps {
  targetId: string;
  className?: string;
  children: ReactNode;
}

/** In-page link that scrolls smoothly (instantly with reduced motion). */
export function SmoothAnchor({ targetId, className, children }: SmoothAnchorProps) {
  return (
    <a
      href={`#${targetId}`}
      className={className}
      onClick={(e) => {
        const target = document.getElementById(targetId);
        if (!target) return;
        e.preventDefault();
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      }}
    >
      {children}
    </a>
  );
}
