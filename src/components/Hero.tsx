'use client';

import { useCallback, useEffect, useRef, type Ref } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AdaptiveLanyard from '@/components/AdaptiveLanyard';
import Splash from '@/components/Splash';
import { useMagnet } from '@/hooks/useMagnet';
import { usePerformanceProfile } from '@/hooks/usePerformanceProfile';
import { setNavTone } from '@/lib/navTone';
import { flicker, glitchFrame, GLITCH_FRAMES } from '@/lib/intro';
import { profile } from '@/content/site';
import { useAlter } from '@/lib/alter';
import { alter as ego } from '@/content/alter';

// Stable reference: the card texture is rebuilt whenever this array changes identity.
const CARD_BACK = [profile.currently];
const CARD_BACK_ALTER = [ego.currently];
const PANEL_ROTATE = -35;
// Phones: the lanyard canvas fills the whole hero so the strap hangs from the top edge, not mid-air.
// A wider view keeps the card the size it was in its old 62vh box, raised so the card stays low,
// and shifted so the strap runs down the right of the name.
const PHONE_CAMERA = { position: [-1.25, -0.8, 20] as [number, number, number], fov: 36 };

const buttonClass = 'inline-block rounded px-7 py-3.5 text-sm font-semibold';
// The signature recording, played at twice Arvin's pen speed: how long it takes to write
// (123 frames at 60 fps), and how long the finished signature stays before fading.
const SIGNATURE_WRITES = 2.05;
const SIGNATURE_STAYS = 1;

// The hero words, drawn twice: navy under the dive panel, and a cream copy above it clipped to
// the panel's shape, so the words change colour as the edge sweeps across instead of vanishing.
// While the opener plays they wait hidden (data-splash-hide): the opener hands the name over, and
// the rest flickers on (data-splash-follow).
function HeroText({ inverse = false, contactRef, nameRef }: { inverse?: boolean; contactRef?: Ref<HTMLAnchorElement>; nameRef?: Ref<HTMLHeadingElement> }) {
  const alter = useAlter();
  return (
    <>
      <h1 ref={nameRef} data-splash-hide data-alias="ゴッドスピード" className="hero-name glitch-ghost relative breathe-scale font-display uppercase text-[clamp(56px,8vw,112px)] leading-[1.06] tracking-[-0.02em]">
        {profile.name}
      </h1>
      {/* Arvin signing, from a screen recording with the background keyed out: it writes itself
          in once when the hero is on screen, tucked into the name, then fades and gives its space
          back. The hero effect sets the source, so it never plays unseen. Both copies get the same
          one and share its animation; the cream copy recolours the navy ink with a filter.
          Reduced motion skips it entirely. */}
      <picture className="signature relative -mt-[clamp(26px,4.4vw,62px)] ml-[clamp(48px,9vw,150px)] block w-[clamp(220px,30vw,420px)] motion-reduce:hidden">
        <img
          alt=""
          width={720}
          height={300}
          className={`block aspect-[720/300] h-auto w-full [&:not([src])]:invisible ${inverse ? '[filter:invert(1)_saturate(0.3)_brightness(1.07)]' : ''}`}
        />
      </picture>
      <p data-splash-hide data-splash-follow className="mt-4 max-w-[30ch] text-lg motion-reduce:mt-7 md:text-xl">{alter ? ego.headline : profile.headline}</p>
      <div data-splash-hide data-splash-follow className="mt-10 flex items-center gap-8">
        {inverse ? (
          <>
            <span className={`${buttonClass} bg-cream text-navy`}>Contact</span>
            <span className="link-underline text-sm font-semibold">Résumé</span>
          </>
        ) : (
          <>
            <a ref={contactRef} href="#contact" className={`press ${buttonClass} bg-navy text-cream focus-visible:outline-navy`}>
              Contact
            </a>
            <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="link-underline text-sm font-semibold">
              Résumé
            </a>
          </>
        )}
      </div>
    </>
  );
}

export default function Hero() {
  const alter = useAlter();
  const { isMobile } = usePerformanceProfile();
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const turnRef = useRef(0);
  const contactRef = useMagnet<HTMLAnchorElement>();
  const nameRef = useRef<HTMLHeadingElement>(null);

  // The opener has landed the name: the headline and buttons flicker on (both copies in step),
  // and the signature may start writing.
  const onSplashDone = useCallback(() => {
    const tl = gsap.timeline();
    const items = Array.from(sectionRef.current!.querySelectorAll('[data-splash-follow]'));
    flicker(tl, items.slice(0, items.length / 2), 0.05);
    flicker(tl, items.slice(items.length / 2), 0.05);
    tl.set(items, { clearProps: 'opacity' });
    dispatchEvent(new Event('splashdone'));
  }, []);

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
    // Clip the cream copy to the panel: its four corners, from its centre, size and fixed rotation.
    const clipCopy = () => {
      // Unmounting reverts the timeline, which updates once more after React has cleared the refs.
      if (!panelRef.current || !copyRef.current) return;
      const panel = panelRef.current.getBoundingClientRect();
      const copy = copyRef.current.getBoundingClientRect();
      const half = panelRef.current.offsetWidth / 2;
      const cx = panel.left + panel.width / 2 - copy.left;
      const cy = panel.top + panel.height / 2 - copy.top;
      const angle = (PANEL_ROTATE * Math.PI) / 180;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(
        ([u, v]) => `${cx + half * (u * cos - v * sin)}px ${cy + half * (u * sin + v * cos)}px`
      );
      copyRef.current.style.clipPath = `polygon(${corners.join(',')})`;
    };
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(panelRef.current, { xPercent: -50, yPercent: -50, rotate: PANEL_ROTATE, x: '-150vmax', y: '200vmax', visibility: 'visible' });
      const tl = gsap.timeline({
        // Touch scrolling already carries its own momentum; smoothing on top of it made the
        // panel trail the finger, so phones follow the scroll directly.
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: '+=100%', pin: true, scrub: ScrollTrigger.isTouch === 1 ? true : 0.6 },
        // On the timeline, not the trigger: this runs every scrub frame, so the turn and
        // the nav tone follow the smoothed panel rather than the raw scroll position.
        onUpdate: () => {
          if (!sectionRef.current) return; // unmounting: see clipCopy
          const progress = tl.progress();
          turnRef.current = gsap.utils.clamp(0, 1, (progress - 0.2) / 0.6);
          clipCopy();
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
      tl.to(panelRef.current, { x: 0, y: 0, ease: 'none' }, 0);
      // A refresh can move things without a timeline update; re-clip once it settles.
      ScrollTrigger.addEventListener('refresh', clipCopy);
      // The pin adds a screen of scroll above every later section, so a deep link like /#work
      // that the browser already jumped to lands one screen short. Build the pin now, then re-jump.
      const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) {
        ScrollTrigger.refresh();
        target.scrollIntoView();
      }
      return () => {
        ScrollTrigger.removeEventListener('refresh', clipCopy);
        if (copyRef.current) copyRef.current.style.clipPath = '';
      };
    });
    // The signature is an entrance: it writes itself in, stays a moment, fades, then its space
    // closes so the hero settles exactly as it is without it (the headline's gap ends at the same
    // 28px as mt-7). The image only gets its source here, as a fresh blob URL each time: a
    // play-once image the browser already played (a reload, coming back from a case study)
    // would otherwise sit on its last frame. And it waits for the page to be on screen, so it
    // never writes itself in, or fades, in a background tab.
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const pictures = sectionRef.current!.querySelectorAll('.signature');
      const imgs = sectionRef.current!.querySelectorAll<HTMLImageElement>('.signature img');
      const settle = { height: 0, marginTop: 12 };
      let exit: gsap.core.Timeline | undefined;
      let url = '';
      let cancelled = false;
      const play = () => {
        // Not while the page is in the background, nor before the opener has handed over.
        if (document.hidden || document.documentElement.classList.contains('splash')) return;
        document.removeEventListener('visibilitychange', play);
        removeEventListener('splashdone', play);
        imgs[0].addEventListener(
          'load',
          () => {
            exit = gsap
              .timeline({ delay: SIGNATURE_WRITES + SIGNATURE_STAYS, onComplete: () => ScrollTrigger.refresh() })
              .to(pictures, { autoAlpha: 0, duration: 0.5, ease: 'power1.inOut' })
              .to(pictures, { ...settle, duration: 0.6, ease: 'power2.inOut' });
          },
          { once: true }
        );
        imgs.forEach((img) => (img.src = url));
      };
      fetch('/signature.png')
        .then((response) => response.blob())
        .then((blob) => {
          if (cancelled) return;
          url = URL.createObjectURL(blob);
          document.addEventListener('visibilitychange', play);
          addEventListener('splashdone', play);
          play();
        })
        // No signature to show: give its space back straight away.
        .catch(() => gsap.set(pictures, settle));
      return () => {
        cancelled = true;
        document.removeEventListener('visibilitychange', play);
        removeEventListener('splashdone', play);
        exit?.revert();
        gsap.set(pictures, { clearProps: 'height,marginTop' });
        imgs.forEach((img) => img.removeAttribute('src'));
        if (url) URL.revokeObjectURL(url);
      };
    });
    // The name changes form for a beat every 6s: a slice glitch cuts both copies to ゴッドスピード
    // and back. It starts once the opener has handed over, and only runs while the hero is on
    // screen and the page is visible.
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const names = Array.from(sectionRef.current!.querySelectorAll<HTMLElement>('.hero-name'));
      const alias = (on: boolean) => () => names.forEach((n) => n.toggleAttribute('data-alias-on', on));
      const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 4.46 });
      [
        [0.02, true],
        [1.42, false],
      ].forEach(([at, on]) => {
        const t = at as number;
        GLITCH_FRAMES.forEach((frame, i) => tl.call(() => glitchFrame(names, frame), [], t + i * 0.04));
        tl.call(alias(on as boolean), [], t + 0.04).call(() => glitchFrame(names), [], t + 0.12);
      });
      let started = false;
      let onScreen = true;
      const sync = () => (started && onScreen && !document.hidden ? tl.resume() : tl.pause());
      const observer = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      });
      observer.observe(sectionRef.current!);
      document.addEventListener('visibilitychange', sync);
      let wait: gsap.core.Tween | undefined;
      const begin = () => {
        removeEventListener('splashdone', begin);
        wait = gsap.delayedCall(3, () => {
          started = true;
          sync();
        });
      };
      if (document.documentElement.classList.contains('splash')) addEventListener('splashdone', begin);
      else begin();
      return () => {
        removeEventListener('splashdone', begin);
        document.removeEventListener('visibilitychange', sync);
        observer.disconnect();
        wait?.kill();
        tl.kill();
        glitchFrame(names);
        alias(false)();
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <section ref={sectionRef} id="top" data-tone="cream" className="min-h-[100svh] overflow-clip">
        <div
          ref={panelRef}
          aria-hidden
          className="tone-fixed pointer-events-none invisible absolute left-1/2 top-1/2 z-[2] h-[300vmax] w-[300vmax] bg-navy"
        />
        {/* From md up, no z-index on the grid or the text wrapper: the navy text stays under the
            sweeping panel, the cream copy and the card above it. */}
        <div className="relative mx-auto grid min-h-[100svh] max-w-[1200px] grid-cols-1 content-start gap-6 px-4 pt-24 md:static md:grid-cols-[1.15fr_0.85fr] md:content-normal md:items-center md:px-10 md:pt-0">
          {/* Phones: the text sits above the full-height lanyard canvas, so the strap passes behind it. */}
          <div className="relative z-[4] md:z-auto">
            <HeroText contactRef={contactRef} nameRef={nameRef} />
            <div
              ref={copyRef}
              aria-hidden
              className="tone-fixed pointer-events-none absolute inset-0 z-[2] text-cream [clip-path:inset(50%)]"
            >
              <HeroText inverse />
            </div>
          </div>
          <div className="absolute inset-0 z-[3] md:relative md:inset-auto md:h-[100dvh]">
            <AdaptiveLanyard
              key={isMobile ? 'phone' : 'wide'}
              {...(isMobile ? PHONE_CAMERA : {})}
              frontImage={alter ? ego.portraitUrl : profile.portraitUrl} backLines={alter ? CARD_BACK_ALTER : CARD_BACK} turnRef={turnRef} />
          </div>
        </div>
      </section>
      <Splash target={nameRef} onDone={onSplashDone} />
    </>
  );
}
