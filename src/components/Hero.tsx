'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AdaptiveLanyard from '@/components/AdaptiveLanyard';
import Star from '@/components/Star';
import { useMagnet } from '@/hooks/useMagnet';
import { setNavTone } from '@/lib/navTone';
import { profile } from '@/content/site';

// Stable reference: the card texture is rebuilt whenever this array changes identity.
const CARD_BACK = [profile.currently];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const turnRef = useRef(0);
  const contactRef = useMagnet<HTMLAnchorElement>();

  // The dive: pin the hero for one screen while a diagonal navy edge sweeps across
  // the cream (the palette board) and the ID card turns to show its back.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    // Whether the rotated panel now sits under the nav's centre. Portrait screens get
    // covered later than landscape ones, so a fixed progress threshold would be wrong.
    const panelUnderNav = (box: DOMRect) => {
      const panel = panelRef.current!;
      const half = panel.offsetWidth / 2;
      const local = new DOMMatrix(getComputedStyle(panel).transform)
        .inverse()
        .transformPoint(new DOMPoint(innerWidth / 2 - box.left - panel.offsetLeft - half, 32 - box.top - panel.offsetTop - half));
      return Math.abs(local.x) <= half && Math.abs(local.y) <= half;
    };
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(panelRef.current, { xPercent: -50, yPercent: -50, rotate: -35, x: '-150vmax', y: '200vmax', visibility: 'visible' });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: '+=100%', pin: true, scrub: 0.6 },
        // On the timeline, not the trigger: this runs every scrub frame, so the turn and
        // the nav tone follow the smoothed panel rather than the raw scroll position.
        onUpdate: () => {
          const progress = tl.progress();
          turnRef.current = gsap.utils.clamp(0, 1, (progress - 0.2) / 0.6);
          // What the nav's section observer reads for the hero when scrolling back into it.
          sectionRef.current!.dataset.tone = progress >= 1 ? 'navy' : 'cream';
          // Refreshes re-render the timeline against a temporarily reverted layout, and once the
          // hero is past the nav the observer owns the tone. (isRefreshing is missing from GSAP's typings.)
          if ((ScrollTrigger as unknown as { isRefreshing?: boolean }).isRefreshing) return;
          const box = sectionRef.current!.getBoundingClientRect();
          if (box.bottom <= 32) return;
          setNavTone(panelUnderNav(box) ? 'navy' : 'cream');
        },
      });
      tl
        .to(panelRef.current, { x: 0, y: 0, ease: 'none' }, 0)
        .to(textRef.current, { opacity: 0, y: -40, ease: 'none', duration: 0.4 }, 0.3);
      // The pin adds a screen of scroll above every later section, so a deep link like /#work
      // that the browser already jumped to lands one screen short. Build the pin now, then re-jump.
      const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) {
        ScrollTrigger.refresh();
        target.scrollIntoView();
      }
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} id="top" data-tone="cream" className="min-h-[100dvh] overflow-clip">
      <div
        ref={panelRef}
        aria-hidden
        className="pointer-events-none invisible absolute left-1/2 top-1/2 z-[2] h-[300vmax] w-[300vmax] bg-navy"
      />
      {/* No z-index here: the text stays under the sweeping panel, the card above it. */}
      <div className="mx-auto grid min-h-[100dvh] max-w-[1200px] grid-cols-1 items-center gap-6 px-4 pt-24 md:grid-cols-[1.15fr_0.85fr] md:px-10 md:pt-0">
        <div ref={textRef}>
          <h1 className="breathe-scale font-serif text-[clamp(56px,9vw,128px)] leading-[0.95] tracking-[-0.02em]">
            {profile.name}
            <Star twinkle className="ml-2 align-top" />
          </h1>
          <p className="mt-7 max-w-[30ch] text-lg md:text-xl">{profile.headline}</p>
          <div className="mt-10 flex items-center gap-8">
            <a
              ref={contactRef}
              href="#contact"
              className="press inline-block rounded bg-navy px-7 py-3.5 text-sm font-semibold text-cream focus-visible:outline-navy"
            >
              Contact
            </a>
            <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="link-underline text-sm font-semibold">
              Résumé
            </a>
          </div>
        </div>
        <div className="relative z-[3] h-[62vh] md:h-[100dvh]">
          <AdaptiveLanyard frontImage={profile.portraitUrl} backLines={CARD_BACK} turnRef={turnRef} />
        </div>
      </div>
    </section>
  );
}
