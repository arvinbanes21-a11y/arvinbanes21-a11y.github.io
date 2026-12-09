'use client';

import { useEffect, useRef, useState, type ComponentProps, type ComponentType, type ReactNode, type SyntheticEvent } from 'react';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import FolderJs from '@/components/Folder';
import { projectsIn, type Category } from '@/content/site';
import { glitchFrame, GLITCH_FRAMES } from '@/lib/intro';
import { useAlter } from '@/lib/alter';
import { alter as ego } from '@/content/alter';

// The vendored folder is plain JS, so TypeScript reads every prop without a default as required.
const Folder = FolderJs as unknown as ComponentType<Partial<ComponentProps<typeof FolderJs>>>;
const pad = (n: number) => String(n).padStart(2, '0');
const FOLDERS: { category: Category; label: string }[] = [
  { category: 'web', label: 'Webs' },
  { category: 'app', label: 'Apps' },
  { category: 'game', label: 'Games' },
];
// The paper an empty folder holds, and what the panel shows for it.
const SOON = 'soon';
const slugOf = (paper: Element | null) => paper?.querySelector<HTMLElement>('[data-slug]')?.dataset.slug ?? null;

/** Three folders of projects (React Bits' Folder): Webs, Apps and Games, with one panel beside
 *  them. Hovering (or focusing, or tapping) a paper selects it: a Saffron outline marks it and
 *  the panel shows it. Click a folder open, click a paper to zoom it, click it again for its case study. */
export default function WorkFolder({ heading }: { heading: ReactNode }) {
  const alter = useAlter();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Null until mounted: the folder works out its colours on a canvas, so it only renders in the
  // browser (a server render would ship its default blue, and hydration keeps it).
  const [wide, setWide] = useState<boolean | null>(null);
  const [active, setActive] = useState(projectsIn('web')[0].slug);
  // One folder open at a time.
  const [open, setOpen] = useState<Category | null>(null);
  // Mirrors the folders' own zoom toggle, so a second click on the same paper navigates.
  const zoomed = useRef<string | null>(null);

  // Scattering on hover needs a mouse and room to fan out; phones and tablets tap a stack open.
  // (wide is only true after mount, so matchMedia never runs on the server.)
  const scatter = wide === true && matchMedia('(hover: hover)').matches;
  const all = FOLDERS.flatMap(({ category, label }) => projectsIn(category).map((p, i, list) => ({ p, label, i, n: list.length })));
  useEffect(() => {
    const query = matchMedia('(min-width: 640px)');
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  // The selected paper wears the outline (the papers are the folders' own DOM, so mark it there).
  useEffect(() => {
    rootRef.current?.querySelectorAll('.folder-item').forEach((el) => el.toggleAttribute('data-active', slugOf(el) === active));
  }, [active, wide, open]);

  // A new selection: the panel title cuts in with the site's slice glitch.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const title = titleRef.current!;
    const tl = gsap.timeline();
    GLITCH_FRAMES.forEach((frame, i) => tl.call(() => glitchFrame([title], frame), [], i * 0.04));
    tl.call(() => glitchFrame([title]), [], 0.12);
    return () => {
      tl.kill();
      glitchFrame([title]);
    };
  }, [active]);

  // The paper under the pointer (or focus) is the selection. With a mouse the folders scatter
  // their papers on hover, so the one under the pointer is never hidden behind another.
  const select = (event: SyntheticEvent) => {
    const slug = slugOf((event.target as Element).closest?.('[data-folder-item]'));
    if (slug) setActive(slug);
  };

  return (
    // The heading sits right over the folders, with just the room their opened papers rise into;
    // from xl the panel stands beside the pair.
    <div className="grid items-start gap-16 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
      {heading}
      {/* Each slot is the folder's own height at this size, so nothing moves when they appear. */}
      <div ref={rootRef} className="mt-24 flex justify-center gap-2 sm:gap-8">
        {FOLDERS.map(({ category, label }) => {
          const list = projectsIn(category);
          return (
            // The open folder's scattered papers reach over its neighbours, so it sits above them.
            <div key={category} className={`relative h-[94px] sm:h-[167px] ${open === category ? 'z-10' : ''}`} onPointerMove={select} onFocus={select}>
              {wide !== null && (
                <Folder
                  label={label}
                  labelOn="front"
                  color="#1f3d7a"
                  paperColor="#f8f0e5"
                  theme="dark"
                  size={wide ? 0.85 : 0.48}
                  layout={scatter ? 'spread' : 'stack'}
                  openOn={scatter ? 'hover' : 'click'}
                  open={open === category}
                  onOpenChange={(value: boolean) => {
                    setOpen(value ? category : null);
                    zoomed.current = null;
                  }}
                  onItemClick={(_: unknown, index: number) => {
                    const slug = list[index]?.slug ?? SOON;
                    setActive(slug);
                    if (slug !== SOON && zoomed.current === slug) {
                      // A game opens its own site to play; everything else opens its case study.
                      const live = list[index]?.category === 'game' ? list[index]?.liveUrl : undefined;
                      if (live) window.open(live, '_blank', 'noopener');
                      else router.push(`/work/${slug}/`);
                    }
                    zoomed.current = zoomed.current === slug ? null : slug;
                  }}
                >
                  {list.length
                    ? list.map((p) => (
                        <div key={p.slug} data-slug={p.slug} className="flex h-full flex-col p-[calc(5px*var(--folder-scale))] text-navy">
                          <img
                            src={p.coverImage}
                            alt=""
                            draggable={false}
                            loading="lazy"
                            className="pointer-events-none aspect-[4/3] w-full rounded-[calc(3px*var(--folder-scale))] object-cover"
                          />
                          <p className="mt-[calc(6px*var(--folder-scale))] font-display uppercase leading-[1.1] text-[calc(9px*var(--folder-scale))]">
                            {p.title}
                          </p>
                          <p className="mt-auto text-[calc(6px*var(--folder-scale))] opacity-60">{p.year}</p>
                        </div>
                      ))
                    : [
                        <div key={SOON} data-slug={SOON} className="flex h-full items-center justify-center text-navy">
                          <p className="font-display uppercase text-[calc(12px*var(--folder-scale))]">Coming soon</p>
                        </div>,
                      ]}
                </Folder>
              )}
            </div>
          );
        })}
      </div>
      </div>

      {/* Every entry sits in the same grid cell and only the selected one shows, so the panel is
          always as tall as its tallest entry: nothing around it moves when the selection changes. */}
      <div className="work-panel grid" aria-live="polite">
        {all.map(({ p, label, i, n }) => (
          <div key={p.slug} className={`[grid-area:1/1] ${p.slug === active ? '' : 'invisible'}`}>
            <p className="text-sm tabular-nums text-cream/50">
              {label} · {pad(i + 1)} / {pad(n)}
            </p>
            <img src={p.coverImage} alt="" width={520} height={390} loading="lazy" className="mt-4 aspect-[16/9] w-full rounded object-cover" />
            <h3 ref={p.slug === active ? titleRef : undefined} className="mt-6 font-display uppercase leading-[1.05] text-[clamp(28px,3vw,40px)]">
              {p.title}
            </h3>
            <p className="mt-3 text-cream/75">{alter ? ego.projects[p.slug].outcome : p.outcome}</p>
            <p className="mt-4 text-sm text-cream/50">
              {alter ? ego.projects[p.slug].role : p.role} · {p.year}
            </p>
            <p className="mt-1 text-sm text-cream/50">{p.stack.join(', ')}</p>
            {p.category === 'game' && p.liveUrl && (
              <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="link-underline mt-6 inline-block text-sm font-semibold">
                Visit the site →
              </a>
            )}
          </div>
        ))}
        <div className={`[grid-area:1/1] ${active === SOON ? '' : 'invisible'}`}>
          <p className="text-sm text-cream/50">Games</p>
          <h3 ref={active === SOON ? titleRef : undefined} className="mt-4 font-display uppercase leading-[1.05] text-[clamp(28px,3vw,40px)]">
            Coming soon
          </h3>
          <p className="mt-3 text-cream/75">Games are in the works. This folder fills up as they ship.</p>
        </div>
      </div>
    </div>
  );
}
