import type { Metadata } from 'next';
import { profile } from '@/content/site';

export const metadata: Metadata = { title: `Page not found | ${profile.name}` };

// GitHub Pages serves this for any dead link, including the old site's /about/ page.
export default function NotFound() {
  return (
    <main>
      <section data-tone="cream" className="flex min-h-[100dvh] items-center">
        <div className="mx-auto w-full max-w-[1200px] px-4 md:px-10">
          <h1 data-intro="load" className="font-display uppercase text-[clamp(44px,7vw,96px)] leading-[0.98] tracking-[-0.02em]">
            Page not found
          </h1>
          <p data-intro-follow className="mt-6 max-w-[40ch] text-xl text-navy/75">
            This link may be from my old site. Everything now lives on one page.
          </p>
          <a
            data-intro-follow
            href="/"
            className="press mt-10 inline-block rounded bg-navy px-7 py-3.5 text-sm font-semibold text-cream focus-visible:outline-navy"
          >
            Back to home
          </a>
        </div>
      </section>
    </main>
  );
}
