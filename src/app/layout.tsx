import './globals.css';
import { Metadata } from 'next';
import { Instrument_Serif, Montserrat } from 'next/font/google';
import { profile } from '@/content/site';
import Nav from '@/components/Nav';

const serif = Instrument_Serif({ weight: '400', subsets: ['latin'], variable: '--font-serif', display: 'swap' });
const sans = Montserrat({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export const metadata: Metadata = {
  title: `${profile.name} | AI-powered web and mobile apps`,
  description: profile.headline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <div className="breath-shade" aria-hidden />
        <div className="grain" aria-hidden />
        <Nav />
        {children}
      </body>
    </html>
  );
}
