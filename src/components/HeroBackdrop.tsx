'use client';

import { useEffect, useRef } from 'react';

// Soft branches that follow the swirls out of the bottom-right corner (in the image's own
// 1654×951 coordinates): up the right edge and along the bottom. They reveal the image as they grow.
const SPROUTS = [
  'M1654 951C1640 600 1660 300 1600 0',
  'M1654 951C1560 800 1600 600 1520 450S1560 150 1460 60',
  'M1654 951C1500 850 1400 700 1420 540',
  'M1654 951C1300 951 900 951 560 951',
  'M1654 951C1400 900 1200 800 1000 870S700 880 520 930',
];

/** The hero's backdrop: white silk with gilded swirls in the bottom-right corner. Once the opener
 *  has landed, the swirls sprout out of that corner, the silk fills in, and then it all holds still. */
export default function HeroBackdrop() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const grow = () => ref.current?.setAttribute('data-grow', '');
    if (!document.documentElement.classList.contains('splash')) return grow();
    addEventListener('splashdone', grow, { once: true });
    return () => removeEventListener('splashdone', grow);
  }, []);

  return (
    <svg ref={ref} aria-hidden className="hero-backdrop" viewBox="0 0 1654 951" preserveAspectRatio="xMaxYMax slice">
      <defs>
        <filter id="sprout-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="28" />
        </filter>
        <mask id="sprout-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1654" height="951">
          <rect className="sprout-fill" width="1654" height="951" fill="#fff" />
          <g filter="url(#sprout-soft)" fill="none" stroke="#fff" strokeWidth="300" strokeLinecap="round">
            {SPROUTS.map((d, i) => (
              <path key={i} className="sprout" d={d} pathLength={1} style={{ animationDelay: `${i * 0.12}s` }} />
            ))}
          </g>
        </mask>
      </defs>
      <image href="/hero-backdrop.webp" width="1654" height="951" mask="url(#sprout-mask)" />
    </svg>
  );
}
