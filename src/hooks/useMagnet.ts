'use client';

import { useEffect, useRef } from 'react';
import { usePerformanceProfile } from '@/hooks/usePerformanceProfile';

/**
 * Leans an element up to `strength` px toward a mouse cursor while hovered.
 * Uses the `translate` property so it composes with CSS `transform` (e.g. :active scale).
 */
export function useMagnet<T extends HTMLElement>(strength = 4) {
  const ref = useRef<T>(null);
  const { ready, hasCoarsePointer, prefersReducedMotion } = usePerformanceProfile();

  useEffect(() => {
    const el = ref.current;
    if (!el || !ready || hasCoarsePointer || prefersReducedMotion) return;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2 * strength;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2 * strength;
      el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    };
    const leave = () => {
      el.style.translate = '';
    };

    el.style.transition = 'translate 250ms cubic-bezier(0.23, 1, 0.32, 1), transform 160ms ease-out';
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.style.translate = '';
      el.style.transition = '';
    };
  }, [ready, hasCoarsePointer, prefersReducedMotion, strength]);

  return ref;
}
