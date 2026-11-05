import './globals.css';
import { Metadata } from 'next';
import { Anton, Archivo } from 'next/font/google';
import { profile } from '@/content/site';
import Nav from '@/components/Nav';

// Tall condensed caps for headings and a plain grotesk for text.
const display = Anton({ weight: '400', subsets: ['latin'], variable: '--font-display', display: 'swap' });
const sans = Archivo({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export const metadata: Metadata = {
  title: `${profile.name} | AI-powered web and mobile apps`,
  description: profile.headline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <div className="breath-shade" aria-hidden />
        <div className="grain" aria-hidden />
        <Nav />
        {children}
      </body>
    </html>
  );
}
