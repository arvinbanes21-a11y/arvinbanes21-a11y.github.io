'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

// Soft white embossed waves with thin gold edges, pinned behind the whole page (Arvin's design).
// i: its place in the settle-in order; dx/dy: where it settles in from.
type Wave = { i: number; dx?: string; dy?: string; d: string; ridge?: boolean };

const WAVES: Wave[] = [
  // Top left: the long S-ridge, then the bowl inside it.
  { i: 0, dx: '-4%', dy: '-4%', d: 'M-40,-40 L615,-40 C570,5 520,35 480,62 C430,100 390,135 330,155 C260,178 170,180 110,205 C50,230 10,290 -40,340 Z' },
  { i: 1, dx: '-4%', dy: '-4%', d: 'M-40,-40 L445,-40 C420,10 390,40 340,68 C270,105 180,118 110,112 C60,108 10,90 -40,70 Z' },
  // Top: double scallop and the soft ridge running to the top-right corner.
  { i: 2, dy: '-6%', d: 'M790,-40 C860,50 980,110 1090,112 C1200,112 1310,50 1370,-40 Z' },
  { i: 3, dy: '-6%', d: 'M850,-40 C900,20 960,60 1070,82 C1160,95 1240,60 1300,-40 Z' },
  { i: 4, dx: '3%', dy: '-4%', ridge: true, d: 'M560,222 C760,160 980,128 1180,96 C1320,72 1440,42 1545,8' },
  // Curls down the right edge, tips pointing left.
  { i: 5, dx: '5%', d: 'M1540,95 C1538,55 1556,22 1590,8 C1610,0 1630,-4 1700,-10 L1700,330 C1690,250 1650,160 1600,120 C1580,104 1560,96 1540,95 Z' },
  { i: 5, dx: '5%', ridge: true, d: 'M1600,28 C1650,110 1660,210 1610,320' },
  { i: 6, dx: '5%', d: 'M1414,147 C1440,122 1490,112 1525,128 C1575,150 1640,170 1700,178 L1700,410 C1620,395 1540,345 1500,275 C1470,222 1482,172 1414,147 Z' },
  { i: 6, dx: '5%', ridge: true, d: 'M1500,150 C1560,190 1600,260 1690,300' },
  { i: 7, dx: '5%', d: 'M1497,415 C1502,395 1525,383 1560,381 C1595,380 1625,388 1700,420 L1700,620 C1640,600 1590,560 1560,510 C1535,468 1535,430 1497,415 Z' },
  { i: 7, dx: '5%', ridge: true, d: 'M1560,405 C1600,430 1630,480 1695,505' },
  // Back swell rising from the bottom, cresting at the right.
  { i: 8, dx: '3%', dy: '5%', d: 'M500,990 C600,900 720,850 850,810 C960,775 1060,725 1180,690 C1290,658 1380,655 1440,625 C1500,628 1482,588 1468,574 C1456,563 1440,560 1425,560 C1430,528 1455,505 1495,501 C1535,498 1570,512 1596,538 C1630,565 1670,580 1700,590 L1700,990 Z' },
  { i: 8, dx: '3%', dy: '5%', ridge: true, d: 'M860,880 C1010,800 1180,760 1330,720 C1440,690 1520,640 1560,575' },
  { i: 8, dx: '3%', dy: '5%', ridge: true, d: 'M1000,930 C1120,860 1260,790 1400,770 C1500,755 1580,690 1640,640' },
  // Lower-right swell and the small comma curl above it.
  { i: 9, dx: '4%', dy: '4%', d: 'M1250,832 C1320,848 1420,848 1485,808 C1525,782 1535,745 1570,722 C1600,703 1630,700 1700,696 L1700,990 L1100,990 C1140,910 1190,850 1250,832 Z' },
  { i: 9, dx: '4%', dy: '4%', ridge: true, d: 'M1230,951 C1330,900 1450,900 1540,850 C1600,815 1630,780 1690,765' },
  { i: 10, dx: '-3%', dy: '4%', d: 'M1305,680 C1318,660 1345,652 1368,663 C1388,673 1390,700 1368,722 C1366,702 1350,690 1328,694 C1280,704 1230,760 1150,800 C1200,740 1260,700 1305,680 Z' },
  // Front swell from the bottom left, curling over at its crest.
  { i: 11, dy: '6%', d: 'M170,990 C210,900 280,835 400,818 C500,806 560,840 620,880 C670,912 730,928 775,902 C805,885 815,860 850,838 C900,805 950,768 1000,746 C1030,728 1075,724 1105,740 C1132,755 1130,790 1100,812 C1100,785 1080,768 1050,770 C1000,775 960,830 930,900 C920,930 915,960 915,990 Z' },
  { i: 11, dy: '6%', ridge: true, d: 'M280,951 C330,890 420,860 520,880 C600,896 660,935 760,945' },
  { i: 12, dy: '6%', d: 'M908,902 C925,870 965,852 1010,852 C1060,852 1120,880 1180,990 L880,990 C885,950 895,925 908,902 Z' },
];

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
 *  opener has landed, the waves settle in back to front, the gold edges draw on, and one light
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
      <svg viewBox="0 0 1654 951" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="pw-bg" cx="42%" cy="46%" r="75%">
            <stop offset="0" stopColor="#fdfbf9" />
            <stop offset="1" stopColor="#f6efeb" />
          </radialGradient>
          <linearGradient id="pw-paper" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="#fefdfc" />
            <stop offset="1" stopColor="#f6efea" />
          </linearGradient>
          <linearGradient id="pw-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c79a3e" stopOpacity="0" />
            <stop offset=".14" stopColor="#b98a34" />
            <stop offset=".5" stopColor="#f1d98f" />
            <stop offset=".86" stopColor="#c79a3e" />
            <stop offset="1" stopColor="#c79a3e" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="pw-ridge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fdfbfa" stopOpacity="0" />
            <stop offset=".25" stopColor="#fdfbfa" />
            <stop offset=".75" stopColor="#fdfbfa" />
            <stop offset="1" stopColor="#fdfbfa" stopOpacity="0" />
          </linearGradient>
          {/* A white highlight above each edge, a warm shadow below it. */}
          <filter id="pw-relief" x="-15%" y="-25%" width="130%" height="160%" colorInterpolationFilters="sRGB">
            <feDropShadow dx="-2" dy="-3" stdDeviation="4" floodColor="#fff" floodOpacity=".9" />
            <feDropShadow dx="4" dy="9" stdDeviation="12" floodColor="#b39c8a" floodOpacity=".24" />
          </filter>
        </defs>
        <rect width="1654" height="951" fill="url(#pw-bg)" />
        {WAVES.map((w, k) => (
          <path key={k} className={w.ridge ? 'pw-wave pw-ridge' : 'pw-wave'} style={vars({ '--i': w.i, '--dx': w.dx, '--dy': w.dy })} d={w.d} />
        ))}
        {GOLD.map((d, i) => (
          <path key={i} className="pw-gold" pathLength={1} style={vars({ '--i': i })} d={d} />
        ))}
      </svg>
      <div className="pw-sheen" />
    </div>
  );
}
