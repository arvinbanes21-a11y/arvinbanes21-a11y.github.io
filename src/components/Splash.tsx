'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { gsap } from 'gsap';
import { profile } from '@/content/site';
import { band, centreOffset, PANTONE_YELLOW, seeded, splitLetters } from '@/lib/intro';

const NAME = profile.name.toUpperCase();
const ROW = `${NAME} ${NAME} ${NAME}`;
const CREAM = '#f8f0e5';
const NAVY = '#082052';
const navy = { backgroundColor: NAVY, color: CREAM };
// The slice glitch's yellow ghosts, in the lockup's own pixels (it is at about 0.6 scale then).
const Y = PANTONE_YELLOW;
const OPENER_GHOSTS = [`16px 0 ${Y}`, `-14px 0 ${Y}, 22px 0 ${Y}`, `9px 0 ${Y}`];
const cream = { backgroundColor: CREAM, color: NAVY };
const yellow = { backgroundColor: PANTONE_YELLOW, color: NAVY };

// Loose bars scattered around the frame while the letters are in pieces. Seeded, so the server
// render and the browser agree on where they sit.
const rand = seeded(2024);
const BITS = Array.from({ length: 18 }, () => ({
  left: `${Math.round(rand() * 92)}%`,
  top: `${Math.round(rand() * 92)}%`,
  width: `${Math.round(8 + rand() * 70)}px`,
  height: `${Math.round(4 + rand() * 14)}px`,
}));

/** The opener: giant rows of the name slide across, the screen cuts between navy and cream, the
 *  letters break apart and come back together as a small lockup, which glitches and then flies
 *  home to the hero heading. Only on the home page, from the top, with motion allowed: the head
 *  script in the layout decides that before the first paint (the `splash` class on <html>). */
export default function Splash({ target, onDone }: { target: RefObject<HTMLElement>; onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains('splash')) return;
    // On a connection slow enough that the failsafe has already shown the page, don't hide it again.
    if (performance.now() > 3500) {
      html.classList.remove('splash');
      doneRef.current();
      return;
    }
    html.classList.add('splash-armed');
    const root = rootRef.current!;
    const lock = lockRef.current!;
    const q = gsap.utils.selector(root);
    let tl: gsap.core.Timeline | undefined;
    let split: ReturnType<typeof splitLetters> | undefined;
    let cancelled = false;

    const listen = (on: boolean) =>
      (['pointerdown', 'keydown', 'wheel', 'touchmove'] as const).forEach((type) =>
        on ? addEventListener(type, skip, { passive: true }) : removeEventListener(type, skip)
      );
    const finish = () => {
      if (cancelled) return;
      cancelled = true;
      listen(false);
      split?.restore();
      html.classList.remove('splash', 'splash-armed');
      doneRef.current();
    };
    // Any input skips straight to the page.
    const skip = () => (tl ? tl.progress(1) : finish());
    listen(true);

    const start = () => {
      if (cancelled) return;
      // A reload that brought the page back mid-scroll: no opener, straight to the page.
      if (scrollY > 0) return finish();
      // The lockup is laid out exactly like the hero heading, at its spot, so landing is a swap.
      const box = target.current!.getBoundingClientRect();
      Object.assign(lock.style, {
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${target.current!.offsetWidth}px`,
      });
      const home = centreOffset(box, innerWidth, innerHeight);
      split = splitLetters(nameRef.current!);
      const letters = split.letters;
      const order = gsap.utils.shuffle([...letters]);
      const last = order.pop()!;
      const rows = q('.splash-row');
      const rowLetters = rows.flatMap((row) => Array.from(row.querySelectorAll('span')));
      const bits = q('.splash-bit');
      const bar = q('.splash-bar');

      tl = gsap.timeline({ onComplete: finish, defaults: { ease: 'none' } });
      tl.set(root, navy, 0)
        .set(q('.splash-crop'), { autoAlpha: 0 }, 0)
        .set([bits, bar], { autoAlpha: 0 }, 0)
        .set(lock, { x: home.x, y: home.y, scale: 0.55, autoAlpha: 0 }, 0)
        // Giant rows drift past in opposite directions; the lower one is upside down.
        .fromTo(rows[0], { xPercent: -8 }, { xPercent: -26, duration: 1.15, ease: 'power1.inOut' }, 0)
        .fromTo(rows[1], { xPercent: -30 }, { xPercent: -12, duration: 1.15, ease: 'power1.inOut' }, 0)
        // Cut to cream: one word, cropped huge.
        .set(root, cream, 0.42)
        .set(rows, { autoAlpha: 0 }, 0.42)
        .set(q('.splash-crop'), { autoAlpha: 1 }, 0.42)
        .fromTo(q('.splash-crop'), { xPercent: 0 }, { xPercent: -12, duration: 0.4, ease: 'power2.out' }, 0.42)
        // Back to navy and the rows.
        .set(root, navy, 0.82)
        .set(q('.splash-crop'), { autoAlpha: 0 }, 0.82)
        .set(rows, { autoAlpha: 1 }, 0.82)
        // Cream again: the rows break into fragments and scattered bars.
        .set(root, cream, 1.12)
        .set(bits, { autoAlpha: 1 }, 1.12);
      [1.12, 1.22, 1.32, 1.42].forEach((t, i) => {
        tl!
          .set(
            rowLetters,
            {
              clipPath: () => (rand() < 0.35 ? 'inset(0 0 100% 0)' : band(Math.random)),
            },
            t
          )
          .set(
            bits,
            {
              x: () => gsap.utils.random(-60, 60) * (i + 1),
              y: () => gsap.utils.random(-20, 20),
            },
            t
          );
      });
      tl.to(rows[0], { xPercent: '-=6', duration: 0.45, ease: 'power2.in' }, 1.12)
        .to(rows[1], { xPercent: '+=6', duration: 0.45, ease: 'power2.in' }, 1.12)
        // Navy: the small lockup assembles, piece by piece, behind a leading bar.
        .set(root, navy, 1.58)
        .set([rows, bits], { autoAlpha: 0 }, 1.58)
        .set(lock, { autoAlpha: 1 }, 1.58)
        .set(letters, { visibility: 'hidden' }, 1.58)
        .set(bar, { autoAlpha: 1 }, 1.58)
        .fromTo(bar, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 0.16, ease: 'power4.out' }, 1.58)
        .to(
          bar,
          {
            scaleX: 0,
            transformOrigin: 'right center',
            duration: 0.2,
            ease: 'power4.in',
          },
          1.78
        );
      order.forEach((letter, i) => {
        const t = 1.62 + i * 0.035;
        tl!.set(letter, { visibility: 'visible', clipPath: band(Math.random) }, t).set(letter, { clipPath: 'inset(0% 0 0% 0)' }, t + 0.07);
      });
      // The slice glitch throws the Pantone Saffron ghost, wider than elsewhere: the lockup is scaled down.
      OPENER_GHOSTS.forEach((ghost, i) => tl!.set(nameRef.current, { '--glitch-ghost': ghost }, 2.44 + i * 0.04));
      // A hard cut to Pantone Saffron; the last letter drops in from its strokes.
      tl.set(root, yellow, 2.0)
        .set(last, { visibility: 'visible', clipPath: 'inset(0 0 70% 0)' }, 2.04)
        .set(last, { clipPath: 'inset(0 0 35% 0)' }, 2.1)
        .set(last, { clipPath: 'inset(0% 0 0% 0)' }, 2.16)
        .set(root, navy, 2.24)
        .to(lock, { scale: 0.6, duration: 0.18, ease: 'power2.out' }, 2.24)
        // Slice glitch, then cut to the page and send the name home.
        .set(lock, { clipPath: 'inset(0 0 52% 0)', x: home.x - 14 }, 2.44)
        .set(lock, { clipPath: 'inset(46% 0 0 0)', x: home.x + 12 }, 2.48)
        .set(lock, { clipPath: 'inset(18% 0 34% 0)', x: home.x - 6 }, 2.52)
        .set(lock, { clipPath: 'inset(0% 0 0% 0)', x: home.x }, 2.56)
        .set(nameRef.current, { '--glitch-ghost': 'none' }, 2.56)
        // Back to plain text before the flight, so it lands set exactly like the heading.
        .call(() => split!.restore(), [], 2.56)
        .set(root, { backgroundColor: 'transparent', color: NAVY }, 2.6)
        .to(lock, { x: 0, y: 0, scale: 1, duration: 0.55, ease: 'power4.inOut' }, 2.6)
        .set(root, { autoAlpha: 0 }, 3.15);
    };

    // Wait for the display face, or the lockup would be measured in the fallback font.
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(start);
    return () => {
      // React's development double run tears the effect down before the fonts have even loaded:
      // leave the opener armed for the second run. Once it has started, a teardown means the page
      // is going away, so finish it.
      if (tl) {
        tl.kill();
        finish();
      } else {
        cancelled = true;
        listen(false);
        html.classList.remove('splash-armed');
      }
    };
  }, [target]);

  return (
    <div ref={rootRef} aria-hidden className="splash-screen tone-fixed pointer-events-none fixed inset-0 z-[55] overflow-hidden bg-navy text-cream">
      {[0, 1].map((i) => (
        <p
          key={i}
          className={`splash-row absolute left-0 whitespace-nowrap font-display uppercase leading-[0.8] text-[34vh] ${
            i ? 'bottom-[4vh] rotate-180' : 'top-[4vh]'
          }`}
        >
          {Array.from(ROW).map((ch, j) => (ch === ' ' ? ' ' : <span key={j}>{ch}</span>))}
        </p>
      ))}
      <p className="splash-crop invisible absolute left-[-6vw] top-1/2 -translate-y-1/2 whitespace-nowrap font-display uppercase leading-none text-[88vh]">
        {NAME.split(' ')[0]}
      </p>
      {BITS.map((style, i) => (
        <span key={i} className="splash-bit invisible absolute bg-current" style={i % 3 ? style : { ...style, background: PANTONE_YELLOW }} />
      ))}
      <div ref={lockRef} className="invisible fixed origin-center">
        <span className="splash-bar invisible absolute -left-[6%] bottom-[12%] h-[10%] w-[40%]" style={{ background: PANTONE_YELLOW }} />
        <p ref={nameRef} className="glitch-ghost breathe-scale font-display uppercase text-[clamp(56px,8vw,112px)] leading-[1.06] tracking-[-0.02em]">
          {profile.name}
        </p>
      </div>
    </div>
  );
}
