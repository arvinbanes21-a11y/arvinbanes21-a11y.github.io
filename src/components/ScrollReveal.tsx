'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePerformanceProfile } from '@/hooks/usePerformanceProfile';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number; // delay in ms
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number; // distance in px
  duration?: number; // duration in ms
  threshold?: number; // intersection threshold (0 - 1)
  blur?: boolean;
}

export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  distance = 16,
  duration = 700,
  threshold = 0.12,
  blur = false,
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef<HTMLDivElement>(null);
  const performanceProfile = usePerformanceProfile();
  const shouldAnimate = performanceProfile.ready && !performanceProfile.prefersReducedMotion && performanceProfile.tier !== 'static';
  const shouldBlur = blur && !performanceProfile.isMobile && !performanceProfile.hasCoarsePointer;

  useEffect(() => {
    if (!performanceProfile.ready) return;

    if (!shouldAnimate || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (domRef.current) {
            observer.unobserve(domRef.current);
          }
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    const currentEl = domRef.current;
    if (currentEl) {
      observer.observe(currentEl);
    }

    return () => {
      observer.disconnect();
    };
  }, [performanceProfile.ready, shouldAnimate, threshold]);

  // Server HTML and no-JS visitors see content; it only hides once it is about to animate in.
  const hidden = performanceProfile.ready && shouldAnimate && !isVisible;
  const offset = {
    up: `0, ${distance}px`,
    down: `0, -${distance}px`,
    left: `${distance}px, 0`,
    right: `-${distance}px, 0`,
    none: '0, 0',
  }[direction];

  return (
    <div
      ref={domRef}
      style={{
        transform: hidden ? `translate3d(${offset}, 0)` : undefined,
        opacity: hidden ? 0 : undefined,
        filter: hidden && shouldBlur ? 'blur(8px)' : undefined,
        // Hiding is instant; only the reveal animates.
        transition: isVisible && shouldAnimate
          ? `transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, opacity ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms${shouldBlur ? `, filter ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms` : ''}`
          : undefined,
        willChange: hidden ? 'transform, opacity' : undefined,
      }}
      className={className}
    >
      {children}
    </div>
  );
}
