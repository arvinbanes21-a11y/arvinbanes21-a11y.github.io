'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { profile } from '@/content/site';
import { addComment, cleanComment, like, likeCount, listComments, postApiReady, timeAgo, unlike, type PostComment } from '@/lib/postApi';

const HANDLE = 'aervinn_21';
const PROFILE_URL = 'https://www.instagram.com/aervinn_21/';
const PHOTO = '/about-portrait.jpg';
// Arvin's own pop-out edit: the photo as a rectangle with his head breaking out of the top, on a
// transparent canvas. The window shows the rectangle; the head layer shows the head above it.
const POPOUT = '/about-popout.png';
const COOLDOWN_MS = 30_000;

const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string | null) => {
    try {
      if (v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch {}
  },
};

// Until the database is set up, comments are kept on the visitor's own device so the box still works.
const localComments = (): PostComment[] => {
  try {
    return JSON.parse(store.get('post-comments') ?? '[]');
  } catch {
    return [];
  }
};
function saveLocal(name: string, body: string): PostComment {
  const c = { id: Date.now(), name, body, created_at: new Date().toISOString() };
  store.set('post-comments', JSON.stringify([...localComments(), c].slice(-50)));
  return c;
}

function visitorId() {
  let id = store.get('post-visitor');
  if (!id) store.set('post-visitor', (id = crypto.randomUUID()));
  return id;
}

const icon = 'h-6 w-6 fill-none stroke-navy stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]';
const press = 'transition-transform duration-150 ease-out active:scale-[0.88]';

/** Arvin's photo as a working social post, after his reference: CARPE DIEM in gold behind it and his
 *  head breaking out over the top of the frame. Likes and comments are shared through Supabase when
 *  its keys are set (see supabase/post.sql); saves stay on the visitor's device. Generic post
 *  chrome, no brand. */
export default function ProfilePost() {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likes, setLikes] = useState<number | null>(null);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [knownName, setKnownName] = useState(false);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const [pop, setPop] = useState(0);
  const lastTap = useRef(0);
  const lastPost = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);

  // The comment icon opens the comments and puts the cursor in the box, or in the name field first.
  const startComment = () => {
    setOpen(true);
    (knownName || name.trim() ? input : nameInput).current?.focus();
  };

  useEffect(() => {
    setLiked(store.get('post-liked') === '1');
    setSaved(store.get('post-saved') === '1');
    setName(store.get('post-name') ?? '');
    setKnownName(Boolean(store.get('post-name')));
    if (!postApiReady) return setComments(localComments());
    likeCount().then(setLikes, () => {});
    listComments().then(setComments, () => {});
  }, []);

  const toggleLike = async (force?: boolean) => {
    const next = force ?? !liked;
    if (next === liked) return;
    setLiked(next);
    store.set('post-liked', next ? '1' : null);
    if (!postApiReady) return;
    setLikes((n) => (n ?? 0) + (next ? 1 : -1));
    try {
      await (next ? like(visitorId()) : unlike(visitorId()));
    } catch {
      setLiked(!next);
      store.set('post-liked', next ? null : '1');
      setLikes((n) => (n ?? 0) + (next ? -1 : 1));
    }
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

  const toggleSave = () => {
    setSaved(!saved);
    store.set('post-saved', saved ? null : '1');
  };

  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ title: `${HANDLE} on Instagram`, url: PROFILE_URL });
      await navigator.clipboard.writeText(PROFILE_URL);
      setStatus('Link copied');
    } catch {}
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if ((e.currentTarget.elements.namedItem('website') as HTMLInputElement).value) return; // a bot filled the hidden field
    const comment = cleanComment(name, text);
    if (!comment) return setStatus(name.trim() ? 'Write a comment first' : 'Add your name first');
    const wait = COOLDOWN_MS - (Date.now() - lastPost.current);
    if (wait > 0) return setStatus(`Wait ${Math.ceil(wait / 1000)}s before posting again`);
    setStatus('Posting…');
    try {
      const saved = postApiReady ? await addComment(comment.name, comment.body) : saveLocal(comment.name, comment.body);
      lastPost.current = Date.now();
      store.set('post-name', comment.name);
      setKnownName(true);
      setComments((c) => [...c, saved]);
      setText('');
      setOpen(true);
      setStatus('');
    } catch {
      setStatus('Could not post. Try again in a moment.');
    }
  };

  useEffect(() => {
    if (!status || status === 'Posting…') return;
    const t = setTimeout(() => setStatus(''), 3000);
    return () => clearTimeout(t);
  }, [status]);

  const shown = open ? comments : comments.slice(-2);

  return (
    <figure aria-label={`Photo of ${profile.name}`} className="relative mx-auto w-full max-w-[560px] pt-[33%] [container-type:inline-size] md:mx-0">
      {/* CARPE DIEM behind the card, wider than it so the letters peek out */}
      <p aria-hidden className="pointer-events-none absolute right-0 top-0 select-none text-right font-display uppercase leading-[0.82] tracking-[-0.01em] text-[#FFB012] text-[40cqw]">
        CAR
        <br />
        PE_D
        <br />
        IEM
      </p>

      <div className="relative w-full rounded-[16px] sm:w-[86%] bg-white shadow-[0_1px_2px_rgba(8,32,82,0.08),0_12px_24px_-8px_rgba(8,32,82,0.18),0_44px_70px_-22px_rgba(8,32,82,0.38)]">
        <div className="relative z-20 flex items-center gap-2 px-3 py-3 sm:gap-2.5 sm:px-3.5">
          <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label={`${HANDLE} on Instagram`} className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
            <img src={PHOTO} alt="" width={720} height={1115} className="h-8 w-8 rounded-full object-cover sm:h-9 sm:w-9 object-[50%_30%] ring-2 ring-[#FFB012] ring-offset-2 ring-offset-white" />
          </a>
          <div className="min-w-0 flex-1 leading-tight">
            <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[13px] font-semibold hover:opacity-70">
              {HANDLE}
              <svg viewBox="0 0 24 24" aria-label="Verified" className="h-3.5 w-3.5 shrink-0 fill-[#3897f0]">
                <path d="M12 1.5l2.6 1.9 3.2-.2 1 3 2.7 1.8-.9 3.1.9 3.1-2.7 1.8-1 3-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3-2.7-1.8.9-3.1-.9-3.1 2.7-1.8 1-3 3.2.2z" />
                <path d="M7.8 12.2l2.8 2.8 5.6-5.6" className="fill-none stroke-white stroke-[2.2]" />
              </svg>
            </a>
            <p className="hidden truncate text-[11px] text-navy/60 sm:block">Iloilo, Philippines</p>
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
          <div aria-hidden className="post-head pointer-events-none absolute inset-0 z-30">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
            <img src={POPOUT} alt="" width={1448} height={1086} draggable={false} className="post-photo [filter:drop-shadow(0_5px_5px_rgba(8,32,82,0.3))_drop-shadow(10px_18px_22px_rgba(8,32,82,0.22))]" />
          </div>
        </div>

        <div className="px-3.5 pb-3.5 pt-3">
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => toggleLike()} aria-label={liked ? 'Unlike' : 'Like'} aria-pressed={liked} className={press}>
              <svg viewBox="0 0 24 24" className={`${icon} ${liked ? '!fill-[#ed4956] !stroke-[#ed4956]' : ''}`}><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.7 8 3.8 4.5 7.3 4.5c2 0 3.4 1.1 4.7 2.8 1.3-1.7 2.7-2.8 4.7-2.8 3.5 0 5.6 3.5 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3z" /></svg>
            </button>
            <button type="button" onClick={startComment} aria-label="Comment" className={press}>
              <svg viewBox="0 0 24 24" className={icon}><path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.5-4.4A8.4 8.4 0 1 1 20.5 11.6z" /></svg>
            </button>
            <button type="button" onClick={share} aria-label="Share" className={press}>
              <svg viewBox="0 0 24 24" className={icon}><path d="M21.5 3 10 13.5M21.5 3l-7 18-4.5-7.5L2.5 9z" /></svg>
            </button>
            <button type="button" onClick={toggleSave} aria-label={saved ? 'Remove from saved' : 'Save'} aria-pressed={saved} className={`ml-auto ${press}`}>
              <svg viewBox="0 0 24 24" className={`${icon} ${saved ? '!fill-navy' : ''}`}><path d="M19 21l-7-5.5L5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1z" /></svg>
            </button>
          </div>

          <p className="mt-2 text-[13px] font-semibold" aria-live="polite">
            {postApiReady && likes !== null ? `${likes.toLocaleString()} ${likes === 1 ? 'like' : 'likes'}` : liked ? 'Liked by you' : 'Be the first to like this'}
          </p>
          <p className="mt-1 text-[13px]">
            <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" className="font-semibold">{HANDLE}</a> Recharging before the next build.
          </p>

              {comments.length > 2 && (
                <button type="button" onClick={() => setOpen(!open)} className="mt-1 text-[13px] text-navy/55">
                  {open ? 'Hide comments' : `View all ${comments.length} comments`}
                </button>
              )}
              {shown.length > 0 && (
                <ul className={`mt-1 space-y-1 ${open ? 'max-h-[220px] overflow-y-auto pr-1' : ''}`}>
                  {shown.map((c) => (
                    <li key={c.id} className="break-words text-[13px]">
                      <b>{c.name}</b> {c.body} <span className="text-[11px] text-navy/45">{timeAgo(c.created_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <form onSubmit={submit} className="mt-3 border-t border-navy/10 pt-3">
                <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
                {!knownName && (
                  <input ref={nameInput} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Your name" aria-label="Your name" className="mb-2 w-full bg-transparent text-[13px] outline-none placeholder:text-navy/40" />
                )}
                <div className="flex items-center gap-2">
                  <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Add a comment…" aria-label="Add a comment" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-navy/40" />
                  <button type="submit" disabled={!text.trim()} className="text-[13px] font-semibold text-[#3897f0] disabled:opacity-40">Post</button>
                </div>
              </form>
          <p className="mt-2 text-[10px] uppercase tracking-[0.06em] text-navy/50" aria-live="polite">{status || 'November 2026'}</p>
        </div>
      </div>
    </figure>
  );
}
