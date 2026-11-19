'use client';

import { useEffect, useRef, useState } from 'react';
import { profile } from '@/content/site';

const HANDLE = 'aervinn_21';
const PROFILE_URL = 'https://www.instagram.com/aervinn_21/';
const PHOTO = '/about-portrait.jpg';
// Arvin's own pop-out edit: the photo as a rectangle with his head breaking out of the top, on a
// transparent canvas. The window shows the rectangle; the head layer shows the head above it.
const POPOUT = '/about-popout.png';
// The person alone, cut from POPOUT at the same size, so the binary can sit behind his body.
const BODY = '/about-body.png';
// GODSPEED in binary, one letter (8 bits) per row, read out like a spec sheet: thin mono bits with
// the decoded letter beside each row in the display face, so GODSPEED also reads straight down.
const ROWS = Array.from('GODSPEED', (c) => [c.charCodeAt(0).toString(2).padStart(8, '0'), c]);
const words = 'pointer-events-none absolute right-[5%] top-[4%] bottom-[4%] flex flex-col justify-between select-none text-[9cqw] md:text-[min(9cqw,calc((100dvh_-_277px_-_17cqw)*0.0975))]';
const bits = 'font-mono text-[0.42em] tracking-[0.18em] text-[#FFF8EC] [text-shadow:0_1px_3px_rgba(8,32,82,0.45)]';
const letter = 'w-[0.8em] text-center font-display leading-none';
// On desktop the words also shrink with the photo when a short screen trims it (globals.css .post-frame),
// so the eight rows always fit inside it.

const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, on: boolean) => {
    try {
      if (on) localStorage.setItem(k, '1');
      else localStorage.removeItem(k);
    } catch {}
  },
};

const icon = 'h-6 w-6 fill-none stroke-navy stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]';
const press = 'transition-transform duration-150 ease-out active:scale-[0.88]';

/** Arvin's photo as a working social post, after his reference: his head breaking out over the top
 *  of the frame and GODSPEED in gold binary on the photo, behind his body. Like, repost and save are remembered on the
 *  visitor's device; share sends his Instagram link. Generic post chrome, no brand. */
export default function ProfilePost() {
  const [liked, setLiked] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState('');
  const [pop, setPop] = useState(0);
  const lastTap = useRef(0);

  useEffect(() => {
    setLiked(store.get('post-liked') === '1');
    setReposted(store.get('post-reposted') === '1');
    setSaved(store.get('post-saved') === '1');
  }, []);

  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(''), 2500);
    return () => clearTimeout(t);
  }, [status]);

  const toggleLike = (next = !liked) => {
    setLiked(next);
    store.set('post-liked', next);
  };

  // Double-tap the photo to like it, as in the app.
  const onPhotoTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 320) {
      toggleLike(true);
      setPop((p) => p + 1);
      lastTap.current = 0;
    } else lastTap.current = now;
  };

  const toggleRepost = () => {
    setReposted(!reposted);
    store.set('post-reposted', !reposted);
    setStatus(reposted ? 'Repost removed' : 'Reposted');
  };

  const toggleSave = () => {
    setSaved(!saved);
    store.set('post-saved', !saved);
    setStatus(saved ? 'Removed from saved' : 'Saved');
  };

  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ title: `${HANDLE} on Instagram`, url: PROFILE_URL });
      await navigator.clipboard.writeText(PROFILE_URL);
      setStatus('Link copied');
    } catch {}
  };

  return (
    <figure aria-label={`Photo of ${profile.name}`} className="relative mx-auto flow-root w-full max-w-[560px] [container-type:inline-size] md:mx-0 md:max-w-[min(560px,max(340px,calc((100dvh_-_92px)*0.7)))]">
      <div className="relative mt-[17cqw] w-full rounded-[16px] [@container(min-width:540px)]:w-[86%] bg-white shadow-[0_1px_2px_rgba(8,32,82,0.08),0_12px_24px_-8px_rgba(8,32,82,0.18),0_44px_70px_-22px_rgba(8,32,82,0.38)]">
        <div className="relative z-20 flex items-center gap-2 px-3 py-3 [@container(min-width:540px)]:gap-2.5 [@container(min-width:540px)]:px-3.5">
          <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label={`${HANDLE} on Instagram`} className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
            <img src={PHOTO} alt="" width={720} height={1115} className="h-8 w-8 rounded-full object-cover [@container(min-width:540px)]:h-9 [@container(min-width:540px)]:w-9 object-[50%_30%] ring-2 ring-[#FFB012] ring-offset-2 ring-offset-white" />
          </a>
          <div className="min-w-0 flex-1 leading-tight">
            <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[13px] font-semibold hover:opacity-70">
              {HANDLE}
              <svg viewBox="0 0 24 24" aria-label="Verified" className="h-3.5 w-3.5 shrink-0 fill-[#3897f0]">
                <path d="M12 1.5l2.6 1.9 3.2-.2 1 3 2.7 1.8-.9 3.1.9 3.1-2.7 1.8-1 3-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3-2.7-1.8.9-3.1-.9-3.1 2.7-1.8 1-3 3.2.2z" />
                <path d="M7.8 12.2l2.8 2.8 5.6-5.6" className="fill-none stroke-white stroke-[2.2]" />
              </svg>
            </a>
            <p className="hidden truncate text-[11px] text-navy/60 [@container(min-width:540px)]:block">Iloilo, Philippines</p>
          </div>
          <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" className={`rounded-md bg-navy px-3.5 py-1.5 text-[12px] font-semibold text-cream ${press}`}>
            Follow
          </a>
          <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 fill-navy"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
        </div>

        {/* The photo window, cut at the neck; the cutout above it lets his head rise out of the frame. */}
        <div className="relative">
          <div onClick={onPhotoTap} className="post-frame relative cursor-pointer select-none overflow-hidden bg-navy/5 [touch-action:manipulation]">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
            <img src={POPOUT} alt={`${profile.name} on a beach in Iloilo`} width={1448} height={1086} draggable={false} className="post-photo" />
            {pop > 0 && (
              <svg key={pop} viewBox="0 0 24 24" aria-hidden className="heart-pop absolute left-1/2 top-1/2 h-24 w-24 fill-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.3)]">
                <path d="M12 20.5s-7.5-4.6-9.2-9.3C1.7 8 3.8 4.5 7.3 4.5c2 0 3.4 1.1 4.7 2.8 1.3-1.7 2.7-2.8 4.7-2.8 3.5 0 5.6 3.5 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3z" />
              </svg>
            )}
          </div>
          {/* GODSPEED in binary on the photo, after his reference: solid gold behind his body, spilling past
              the post's edge, and the same letters as outlines in front of him so they still read. */}
          <p aria-hidden className={`${words} z-[5] text-[#FFB012]`}>
            {ROWS.map(([b, c], i) => (
              <span key={i} className="flex items-center justify-end gap-[0.35em]">
                <span className={`${bits} opacity-90`}>{b}</span>
                <span className={letter}>{c}</span>
              </span>
            ))}
          </p>
          <div aria-hidden className="post-body pointer-events-none absolute inset-0 z-[6] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
            <img src={BODY} alt="" width={1448} height={1086} draggable={false} className="post-photo" />
          </div>
          <p aria-hidden className={`${words} z-[7] text-[#FFB012]`}>
            {ROWS.map(([b, c], i) => (
              <span key={i} className="flex items-center justify-end gap-[0.35em]">
                <span className={`${bits} opacity-40`}>{b}</span>
                <span className={`${letter} text-transparent [-webkit-text-stroke:1.5px_#FFB012]`}>{c}</span>
              </span>
            ))}
          </p>
          <div aria-hidden className="post-head pointer-events-none absolute inset-0 z-30">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
            <img src={POPOUT} alt="" width={1448} height={1086} draggable={false} className="post-photo" />
          </div>
        </div>

        <div className="px-3.5 pb-3.5 pt-3">
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => toggleLike()} aria-label={liked ? 'Unlike' : 'Like'} aria-pressed={liked} className={press}>
              <svg viewBox="0 0 24 24" className={`${icon} ${liked ? '!fill-[#ed4956] !stroke-[#ed4956]' : ''}`}><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.7 8 3.8 4.5 7.3 4.5c2 0 3.4 1.1 4.7 2.8 1.3-1.7 2.7-2.8 4.7-2.8 3.5 0 5.6 3.5 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3z" /></svg>
            </button>
            <button type="button" onClick={toggleRepost} aria-label={reposted ? 'Undo repost' : 'Repost'} aria-pressed={reposted} className={press}>
              <svg viewBox="0 0 24 24" className={`${icon} ${reposted ? '!stroke-[#1fa463] !stroke-[2.2]' : ''}`}><path d="M17 2.5l3 3-3 3M4 11.5v-2a4 4 0 0 1 4-4h12M7 21.5l-3-3 3-3M20 12.5v2a4 4 0 0 1-4 4H4" /></svg>
            </button>
            <button type="button" onClick={share} aria-label="Share" className={press}>
              <svg viewBox="0 0 24 24" className={icon}><path d="M21.5 3 10 13.5M21.5 3l-7 18-4.5-7.5L2.5 9z" /></svg>
            </button>
            <button type="button" onClick={toggleSave} aria-label={saved ? 'Remove from saved' : 'Save'} aria-pressed={saved} className={`ml-auto ${press}`}>
              <svg viewBox="0 0 24 24" className={`${icon} ${saved ? '!fill-navy' : ''}`}><path d="M19 21l-7-5.5L5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1z" /></svg>
            </button>
          </div>

          <p className="mt-2 text-[13px] font-semibold">
            {liked && reposted ? 'Liked and reposted by you' : liked ? 'Liked by you' : reposted ? 'Reposted by you' : 'Be the first to like this'}
          </p>
          <p className="mt-1 text-[13px]">
            <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold">{HANDLE}</a> Recharging before the next build.
          </p>
          <p className="mt-2 text-[10px] uppercase tracking-[0.06em] text-navy/50" aria-live="polite">{status || 'November 2026'}</p>
        </div>
      </div>
    </figure>
  );
}
