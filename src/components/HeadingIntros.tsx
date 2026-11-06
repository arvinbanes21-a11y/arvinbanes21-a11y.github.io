'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { band, flicker, splitLetters } from '@/lib/intro';

const FULL = 'inset(0% 0 0% 0)';

/** The heading intro, the opener's moves at heading size: a block of the heading's own colour cuts
 *  across, the letters come in as fragments and lock, a quick slice glitch, then the text under it
 *  flickers on. Headings opt in with data-intro="load" (on arrival) or "view" (once, when scrolled
 *  to); data-intro-follow marks the text in the same section that comes in after. */
export default function HeadingIntros() {
  const pathname = usePathname();

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('intro-armed');
    const timelines: gsap.core.Timeline[] = [];

    const play = (el: HTMLElement) => {
      const scope = el.closest('section, main') ?? el.parentElement!;
      const follow = Array.from(scope.querySelectorAll<HTMLElement>('[data-intro-follow]:not([data-intro-done])'));
      const { letters, restore } = splitLetters(el);
      const bar = document.createElement('span');
      bar.className = 'intro-bar';
      bar.setAttribute('aria-hidden', '');
      const position = el.style.position;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.append(bar);
      gsap.set(letters, { visibility: 'hidden' });
      follow.forEach((f) => (f.style.opacity = '0'));
      [el, ...follow].forEach((e) => e.setAttribute('data-intro-done', ''));

      const glitch = (clip: string, shift: string) => () => Object.assign(el.style, { clipPath: clip, translate: shift });
      const tl = gsap.timeline({
        onComplete: () => {
          restore();
          bar.remove();
          Object.assign(el.style, { position, clipPath: '', translate: '' });
        },
      });
      tl.fromTo(bar, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 0.18, ease: 'power4.in' }, 0)
        .set(letters, { visibility: 'visible', clipPath: () => band(Math.random) }, 0.18)
        .to(
          bar,
          {
            scaleX: 0,
            transformOrigin: 'right center',
            duration: 0.22,
            ease: 'power4.out',
          },
          0.18
        )
        .set(letters, { clipPath: () => (Math.random() < 0.3 ? FULL : band(Math.random)) }, 0.26)
        .set(letters, { clipPath: () => band(Math.random) }, 0.34)
        .set(letters, { clipPath: FULL }, 0.42)
        .call(glitch('inset(0 0 55% 0)', '-10px 0'), [], 0.46)
        .call(glitch('inset(45% 0 0 0)', '8px 0'), [], 0.5)
        .call(glitch('inset(20% 0 35% 0)', '-4px 0'), [], 0.54)
        .call(glitch('', ''), [], 0.58);
      flicker(tl, follow, 0.5);
      if (follow.length) tl.set(follow, { clearProps: 'opacity' });
      timelines.push(tl);
    };

    const headings = Array.from(document.querySelectorAll<HTMLElement>('[data-intro]:not([data-intro-done])'));
    // On arrival: a frame later, so React's double effect run in development doesn't eat it.
    const frame = requestAnimationFrame(() => headings.filter((h) => h.dataset.intro === 'load').forEach(play));
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          play(entry.target as HTMLElement);
        }),
      { rootMargin: '0px 0px -12% 0px' }
    );
    headings.filter((h) => h.dataset.intro === 'view').forEach((h) => observer.observe(h));

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      timelines.forEach((tl) => tl.progress(1));
    };
  }, [pathname]);

  return null;
}
