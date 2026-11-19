'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import DiagonalEdge from '@/components/DiagonalEdge';
import { certs as realCerts, timeline as realTimeline, type Cert } from '@/content/site';
import { useAlter } from '@/lib/alter';
import { alter as ego } from '@/content/alter';

export default function Path() {
  const alter = useAlter();
  const timeline = alter ? ego.timeline : realTimeline;
  const certs = alter ? ego.certs : realCerts;
  const railRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const previewImg = useRef<HTMLImageElement>(null);

  const anchor = useRef<HTMLElement | null>(null);

  // Pointing at a cert pops up its image, held still and centered over that cert's text. Mouse
  // only; a tap opens the PDF. Positioned directly, no React state.
  const place = () => {
    const el = preview.current, li = anchor.current;
    if (!el || !li) return;
    // The text's own box (title and issuer line), not the full-width row.
    const text = Array.from(li.children, (c) => c.getBoundingClientRect());
    const left = Math.min(...text.map((r) => r.left)), right = Math.max(...text.map((r) => r.right));
    const top = Math.min(...text.map((r) => r.top)), bottom = Math.max(...text.map((r) => r.bottom));
    const half = ((el.firstElementChild as HTMLElement).offsetHeight || 280) / 2;
    // Kept on screen: clear of the 64px nav and the bottom edge.
    const x = Math.min(Math.max((left + right) / 2, 182), window.innerWidth - 182);
    const y = Math.min(Math.max((top + bottom) / 2, 72 + half), window.innerHeight - 8 - half);
    el.style.translate = `${x}px ${y}px`;
  };
  const show = (cert: Cert) => (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !cert.image || !preview.current || !previewImg.current) return;
    anchor.current = e.currentTarget;
    previewImg.current.src = cert.image;
    place();
    preview.current.dataset.on = '';
  };
  const hide = () => {
    anchor.current = null;
    if (preview.current) delete preview.current.dataset.on;
  };

  // A pop-up held over its cert would drift away from it on scroll, so scrolling closes it.
  useEffect(() => {
    window.addEventListener('scroll', hide, { passive: true });
    return () => window.removeEventListener('scroll', hide);
  }, []);

  // The rail draws itself as you read down it. Without motion it is simply there.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: railRef.current, start: 'top 70%', end: 'bottom 70%', scrub: 0.6 } }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section data-tone="cream" className="pb-48 pt-24">
      <div className="mx-auto max-w-[1200px] px-4 md:px-10">
        <h2 data-intro="view" className="font-display uppercase text-[clamp(44px,7vw,88px)] leading-none tracking-[-0.02em]">Path</h2>

        <div ref={railRef} className="relative mt-16">
          <span ref={lineRef} aria-hidden className="absolute bottom-2 left-[4px] top-2 w-px origin-top bg-navy" />
          <ol className="space-y-14">
            {timeline.map((item) => (
              <li key={item.period + item.role} className="relative grid gap-1 pl-10 md:grid-cols-[200px_minmax(0,1fr)] md:gap-10 md:pl-12">
                <span
                  aria-hidden
                  className={`absolute left-0 top-[0.4em] h-[9px] w-[9px] rounded-full bg-navy ${item.now ? 'breathe-pulse ring-4 ring-navy/20' : ''}`}
                />
                <p className="text-sm text-navy/60">
                  {item.period}
                  {item.now && <span className="ml-2 font-semibold text-navy">Now</span>}
                </p>
                <div>
                  <h3 className="font-display uppercase text-[clamp(24px,2.6vw,32px)] leading-tight">{item.role}</h3>
                  <p className="mt-1 text-sm font-semibold">{item.org}</p>
                  <p className="mt-3 max-w-[60ch] text-navy/75">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <h3 className="mt-28 font-display uppercase text-3xl">Certifications</h3>
        <ul className="mt-6 grid border-b border-navy/15 sm:grid-cols-2 sm:gap-x-12">
          {certs.map((cert) => (
            <li key={cert.title} onPointerEnter={show(cert)} onPointerLeave={hide} className="border-t border-navy/15 py-5">
              {cert.url ? (
                <a href={cert.url} target="_blank" rel="noopener noreferrer" className="link-underline font-medium">
                  {cert.title}
                </a>
              ) : (
                <span className="font-medium">{cert.title}</span>
              )}
              <p className="mt-1 text-sm text-navy/60">
                {cert.issuer} · {cert.date}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div ref={preview} aria-hidden className="group pointer-events-none fixed left-0 top-0 z-50">
        <div className="w-[340px] -translate-x-1/2 -translate-y-1/2">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, src set on hover */}
          <img
            ref={previewImg}
            // Re-placed once loaded: a portrait cert is taller than the one shown before it.
            onLoad={place}
            alt=""
            width={960}
            height={741}
            className="mx-auto h-auto max-h-[min(440px,60vh)] w-auto max-w-full scale-95 rounded-lg opacity-0 shadow-[0_2px_6px_rgba(8,32,82,0.12),0_24px_48px_-12px_rgba(8,32,82,0.35)] ring-1 ring-navy/10 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[on]:scale-100 group-data-[on]:opacity-100 motion-reduce:scale-100"
          />
        </div>
      </div>
      <DiagonalEdge to="navy" />
    </section>
  );
}
