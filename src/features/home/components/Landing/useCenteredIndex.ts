'use client';

import { useRef, useState } from 'react';

/**
 * For a horizontal scroll-snap track: which child is closest to the centre.
 * Drives the small dot indicators under mobile card scrollers.
 */
export function useCenteredIndex<T extends HTMLElement>() {
  const trackRef = useRef<T>(null);
  const [index, setIndex] = useState(0);

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let bestDistance = Infinity;
    Array.from(track.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const distance = Math.abs(el.offsetLeft + el.offsetWidth / 2 - center);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    });
    setIndex(best);
  };

  return { trackRef, index, onScroll };
}
