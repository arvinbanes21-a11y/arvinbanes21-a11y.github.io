'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

// Flame tongues rising out of the hero's bottom-right corner, back to front:
// base centre, base width, height and how far the tip leans left (viewBox units, base on y = 600).
const TONGUES = [
  [480, 200, 560, -110],
  [585, 150, 430, -40],
  [360, 160, 420, -90],
  [425, 150, 330, -60],
  [250, 130, 280, -70],
  [540, 120, 260, -30],
  [330, 110, 200, -40],
  [160, 100, 170, -50],
] as const;
const B = 600;

// One tongue: the left edge swells out, then narrows into a tip that flicks to the left; the right
// edge falls back in an S to the base.
const tongue = (bx: number, w: number, h: number, lean: number, base = B) => {
  const [L, R, T, tx] = [bx - w / 2, bx + w / 2, base - h, bx + lean];
  return `M${L},${base} C${L - w * 0.25},${base - h * 0.3} ${tx - w * 0.55},${base - h * 0.55} ${tx - w * 0.2},${base - h * 0.78}
    C${tx - w * 0.05},${base - h * 0.88} ${tx - w * 0.25},${base - h * 0.95} ${tx - w * 0.35},${T}
    C${tx + w * 0.15},${T + h * 0.12} ${tx + w * 0.25},${base - h * 0.62} ${bx + w * 0.2},${base - h * 0.4}
    C${R + w * 0.05},${base - h * 0.25} ${R + w * 0.1},${base - h * 0.1} ${R},${base} Z`;
};
// The Saffron line: a smaller flame of the same shape inside the tongue, like a carved inlay.
// Left open at the base, so it rises out of the tongue rather than sitting on a line.
const inlay = (bx: number, w: number, h: number, lean: number) => tongue(bx + w * 0.06, w * 0.42, h * 0.62, lean * 0.62, B - h * 0.04).replace(/ Z$/, '');

/** A carved-relief fire in the hero's bottom-right corner: cream on cream, embossed, with a Saffron
 *  line along each tongue. After the opener it sprouts tongue by tongue, then only sways slowly.
 *  With reduced motion it is simply there. */
export default function HeroFlame() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current!;
    const flames = svg.querySelectorAll('.flame');
    const lines = svg.querySelectorAll('.flame-line');
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(flames, { scaleY: 0, scaleX: 0.6, transformOrigin: '50% 100%' });
      gsap.set(lines, { strokeDashoffset: 1 });
      const tl = gsap.timeline({ paused: true });
      tl.to(flames, { scaleY: 1, scaleX: 1, duration: 1.1, ease: 'power3.out', stagger: 0.09 })
        .to(lines, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out', stagger: 0.09 }, 0.35);
      // Then it only breathes: each tongue leans a little on its own slow beat.
      tl.add(() => {
        flames.forEach((flame, i) =>
          gsap.to(flame, { rotate: i % 2 ? 2 : -2.5, skewX: i % 2 ? -2 : 2, duration: 3.2 + (i % 3) * 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 })
        );
        gsap.to(lines, { opacity: 0.55, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.4 });
      });
      const play = () => tl.play();
      if (document.documentElement.classList.contains('splash')) addEventListener('splashdone', play, { once: true });
      else play();
      return () => {
        removeEventListener('splashdone', play);
        gsap.killTweensOf(flames);
        gsap.killTweensOf(lines);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox="0 0 600 600"
      preserveAspectRatio="xMaxYMax meet"
      className="hero-flame pointer-events-none absolute bottom-0 right-0 z-[1] w-[62vw] max-w-[640px] md:w-[46vw]"
    >
      <defs>
        {/* Lit from the top left: the relief is lighter there and falls into a warm shade. */}
        <linearGradient id="flame-relief" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fdf9f3" />
          <stop offset="1" stopColor="#ebdfcd" />
        </linearGradient>
      </defs>
      {TONGUES.map(([bx, w, h, lean], i) => (
        <g key={i} className="flame">
          <path d={tongue(bx, w, h, lean)} fill="url(#flame-relief)" />
          <path className="flame-line" d={inlay(bx, w, h, lean)} pathLength={1} strokeDasharray="1" fill="none" stroke="#ffb012" strokeWidth="1.75" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}
