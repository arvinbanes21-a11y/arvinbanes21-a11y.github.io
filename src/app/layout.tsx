import './globals.css';
import { Metadata } from 'next';
import { Anton, Archivo, Dela_Gothic_One, JetBrains_Mono } from 'next/font/google';
import { profile } from '@/content/site';
import PageWaves from '@/components/PageWaves';
import Nav from '@/components/Nav';
import HeadingIntros from '@/components/HeadingIntros';

// Tall condensed caps for headings and a plain grotesk for text.
const display = Anton({ weight: '400', subsets: ['latin'], variable: '--font-display', display: 'swap' });
const sans = Archivo({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
// A heavy gothic for the hero name's katakana alias. Not preloaded: only its katakana chunk loads.
// A thin mono for the binary readout on the About photo. Not preloaded: it is only decoration.
const mono = JetBrains_Mono({ weight: '300', subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });
const jp = Dela_Gothic_One({ weight: '400', variable: '--font-jp', display: 'swap', preload: false });

export const metadata: Metadata = {
  title: `${profile.name} | AI-powered web and mobile apps`,
  description: profile.headline,
};

// Runs before the first paint: `js` lets the intros hide what they are about to bring in, and
// `splash` arms the opener, only on the home page from the top with motion allowed. The opener
// ends at the top of the page, so a reload doesn't restore the old scroll position under it.
const INTRO_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');if(location.pathname==='/'&&!location.hash&&matchMedia('(prefers-reduced-motion: no-preference)').matches){d.classList.add('splash');history.scrollRestoration='manual'}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable} ${jp.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body>
        <PageWaves />
        <div className="breath-shade" aria-hidden />
        <div className="grain" aria-hidden />
        <Nav />
        {children}
        <HeadingIntros />
      </body>
    </html>
  );
}
