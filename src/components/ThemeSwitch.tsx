'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { setAlter, useAlter } from '@/lib/alter';
import { takeover } from '@/lib/takeover';
import { getOptimizedPortraitUrl } from '@/lib/media';
import { alter as ego } from '@/content/alter';

const TRAVEL = 18; // how far the knob slides from off to on (46px track, 24px knob, 2px inset)
const EGG = 48; // drag this far past "on" and the alter ego takes over...
const EGG_MIN = 16; // ...or less on a phone, where the switch sits near the screen's edge
const TAP = 4; // a press that moves less than this is a tap
const STRETCH = 0.35; // how much of the overshoot the track gives (rubber band)
const MAX_STRETCH = 14;
const GREEN = '#34C759';
const GOLD = '#FFB012';

/** Dark mode as an iOS-style switch. Light first: dark is only ever the visitor's own choice,
 *  remembered on their device (layout.tsx restores it before the first paint). The easter egg:
 *  drag the knob on past the end, and the site's words turn into Arvin's alter ego until the
 *  switch goes off or the page reloads. ArrowRight while on does the same from the keyboard. */
export default function ThemeSwitch() {
  const alter = useAlter();
  const [dark, setDark] = useState(false);
  const track = useRef<HTMLSpanElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; from: number; egg: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const busy = useRef(false); // a takeover is playing: ignore the switch until it ends

  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);

  const setTheme = (nextDark: boolean, nextAlter: boolean) => {
    if (busy.current) return;
    try {
      if (nextDark) localStorage.setItem('theme', 'dark');
      else localStorage.removeItem('theme');
    } catch {}
    // flushSync, so the crossfade's new snapshot already has the swapped words in it.
    const apply = () =>
      flushSync(() => {
        document.documentElement.classList.toggle('dark', nextDark);
        setAlter(nextAlter);
        setDark(nextDark);
      });
    // Into or out of the alter ego: the full takeover, with the swap hidden under its cover.
    if (nextAlter !== alter) {
      busy.current = true;
      setTimeout(() => (busy.current = false), 1600);
      if (nextAlter) navigator.vibrate?.([12, 60, 24]);
      takeover(nextAlter ? { title: 'Alter ego', kicker: 'Unlocked' } : { title: 'Reality', kicker: 'Restored', long: false }, apply);
      return;
    }
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(apply);
    else apply();
  };

  // While dragging, the knob and track follow the pointer directly; on release they hand back
  // to the classes and React's styles.
  const place = (pos: number, extra: number, egg: boolean) => {
    if (!track.current || !knob.current) return;
    track.current.style.transition = knob.current.style.transition = 'none';
    track.current.style.width = `calc(100% + ${extra}px)`;
    track.current.style.backgroundColor = egg ? GOLD : pos > TRAVEL / 2 ? GREEN : '';
    knob.current.style.transform = `translateX(${pos + extra}px)`;
  };
  const release = (on: boolean) => {
    if (!track.current || !knob.current) return;
    track.current.style.transition = knob.current.style.transition = '';
    track.current.style.width = track.current.style.backgroundColor = '';
    knob.current.style.transform = `translateX(${on ? TRAVEL : 0}px)`;
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    // Warm the alter portrait, so the ID card has it ready when the takeover lifts.
    if (!alter) new Image().src = getOptimizedPortraitUrl(ego.portraitUrl);
    const from = dark ? TRAVEL : 0;
    // The finger can only go as far as the screen's edge: ask for no more overshoot than fits.
    const room = from + innerWidth - 2 - e.clientX - TRAVEL;
    drag.current = { x: e.clientX, from, egg: Math.min(EGG, Math.max(EGG_MIN, room - 6)), moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > TAP) d.moved = true;
    if (!d.moved) return;
    const raw = d.from + dx;
    const over = Math.max(0, raw - TRAVEL);
    place(Math.min(Math.max(raw, 0), TRAVEL), Math.min(over * STRETCH, MAX_STRETCH), over >= d.egg);
  };
  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return; // a tap: the click handler toggles
    dragged.current = true;
    const raw = d.from + e.clientX - d.x;
    if (raw - TRAVEL >= d.egg) {
      release(true);
      setTheme(true, true);
    } else {
      const on = raw > TRAVEL / 2;
      release(on);
      setTheme(on, on && alter);
    }
  };
  const onPointerCancel = () => {
    drag.current = null;
    release(dark);
  };

  const onClick = () => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    setTheme(!dark, false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' && dark && !alter) setTheme(true, true);
    else if (e.key === 'ArrowLeft' && dark) setTheme(false, false);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={onClick}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      className="relative h-7 w-[46px] shrink-0 touch-none select-none rounded-full"
    >
      {/* Off: a quiet tint of the nav's own text colour, so it reads on cream and on navy. */}
      <span
        ref={track}
        aria-hidden
        className="absolute inset-y-0 left-0 w-full rounded-full transition-[background-color,width] duration-[250ms] ease-out motion-reduce:transition-none"
        style={{ backgroundColor: alter ? GOLD : dark ? GREEN : 'color-mix(in srgb, currentColor 22%, transparent)' }}
      />
      <span
        ref={knob}
        aria-hidden
        className="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.2),0_0_1px_rgba(0,0,0,0.25)] transition-transform duration-[250ms] ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(${dark ? TRAVEL : 0}px)` }}
      />
    </button>
  );
}
