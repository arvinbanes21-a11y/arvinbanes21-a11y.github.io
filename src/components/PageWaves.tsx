'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

// Soft white embossed waves with thin gold edges, pinned behind the whole page (Arvin's design).
// The waves themselves are a static image (public/page-waves.svg): their blurred relief is costly
// to draw, so the browser draws it once and the intro only moves that image as one layer. The gold
// edges stay here, as plain strokes, so they can draw on.
const GOLD = [
  'M1540,95 C1538,55 1556,22 1590,8 C1610,0 1630,-4 1665,-6',
  'M1414,147 C1440,122 1490,112 1525,128 C1545,138 1556,152 1558,168',
  'M1497,415 C1502,395 1525,383 1560,381 C1595,380 1625,388 1665,405',
  'M1425,560 C1430,528 1455,505 1495,501 C1535,498 1570,512 1596,538',
  'M1305,680 C1318,660 1345,652 1368,663 C1388,673 1390,700 1368,722',
  'M1250,832 C1320,848 1420,848 1485,808 C1525,782 1535,745 1570,722 C1600,703 1630,700 1665,698',
  'M1000,746 C1030,728 1075,724 1105,740 C1132,755 1130,790 1100,812',
  'M908,902 C925,870 965,852 1010,852 C1030,852 1045,856 1058,862',
  'M600,890 C660,918 730,928 775,902 C805,885 815,860 850,838',
];

const vars = (v: Record<string, string | number | undefined>) => v as CSSProperties;

/** The page's backdrop, pinned behind every section while the content scrolls over it. Once the
 *  opener has landed, the waves settle in, the gold edges draw on, and one light
 *  sweeps across; then it holds still. The navy sections and the hero's navy sweep cover it. */
export default function PageWaves() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const play = () => ref.current?.setAttribute('data-play', '');
    if (!document.documentElement.classList.contains('splash')) return play();
    addEventListener('splashdone', play, { once: true });
    return () => removeEventListener('splashdone', play);
  }, []);

  return (
    <div ref={ref} aria-hidden className="page-waves">
      {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG, no optimisation to gain */}
      <img className="pw-waves" src="/page-waves.svg" alt="" decoding="async" fetchPriority="low" />
      {/* Same view and crop as the image, so the gold lands on the wave edges. */}
      <svg viewBox="0 0 1654 951" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pw-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c79a3e" stopOpacity="0" />
            <stop offset=".14" stopColor="#b98a34" />
            <stop offset=".5" stopColor="#f1d98f" />
            <stop offset=".86" stopColor="#c79a3e" />
            <stop offset="1" stopColor="#c79a3e" stopOpacity="0" />
          </linearGradient>
        </defs>
        {GOLD.map((d, i) => (
          <path key={i} className="pw-gold" pathLength={1} style={vars({ '--i': i })} d={d} />
        ))}
      </svg>
      <div className="pw-sheen" />
    </div>
  );
}
