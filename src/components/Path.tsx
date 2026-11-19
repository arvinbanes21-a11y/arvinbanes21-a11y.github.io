'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import DiagonalEdge from '@/components/DiagonalEdge';
import { certs, timeline, type Cert } from '@/content/site';

export default function Path() {
  const railRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const previewImg = useRef<HTMLImageElement>(null);

  // Pointing at a cert pops up its image beside the cursor (mouse only; a tap opens the PDF).
  // Positioned straight from the event, no React state, so following the cursor never re-renders.
  const place = (e: React.PointerEvent) => {
    const el = preview.current;
    if (!el) return;
    const x = Math.min(Math.max(e.clientX, 182), window.innerWidth - 182);
    el.style.translate = `${x}px ${e.clientY}px`;
    // Too near the top of the screen to fit above the cursor: show it below instead.
    const tall = (el.firstElementChild as HTMLElement).offsetHeight || 280;
    if (e.clientY < tall + 40) el.dataset.below = '';
    else delete el.dataset.below;
  };
  const show = (cert: Cert) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !cert.image || !preview.current || !previewImg.current) return;
    previewImg.current.src = cert.image;
    place(e);
    preview.current.dataset.on = '';
  };
  const hide = () => {
    if (preview.current) delete preview.current.dataset.on;
  };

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
            <li key={cert.title} onPointerEnter={show(cert)} onPointerMove={place} onPointerLeave={hide} className="border-t border-navy/15 py-5">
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
        <div className="w-[340px] -translate-x-1/2 -translate-y-[calc(100%+20px)] group-data-[below]:translate-y-5">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, src set on hover */}
          <img
            ref={previewImg}
            alt=""
            width={960}
            height={741}
            className="mx-auto h-auto max-h-[min(440px,60vh)] w-auto max-w-full origin-bottom scale-95 rounded-lg opacity-0 shadow-[0_2px_6px_rgba(8,32,82,0.12),0_24px_48px_-12px_rgba(8,32,82,0.35)] ring-1 ring-navy/10 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[below]:origin-top group-data-[on]:scale-100 group-data-[on]:opacity-100 motion-reduce:scale-100"
          />
        </div>
      </div>
      <DiagonalEdge to="navy" />
    </section>
  );
}
