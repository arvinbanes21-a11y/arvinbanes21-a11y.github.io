'use client';

import { useEffect, useRef, useState, type ComponentProps, type ComponentType, type PointerEvent, type SyntheticEvent } from 'react';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import FolderJs from '@/components/Folder';
import { projects } from '@/content/site';
import { glitchFrame, GLITCH_FRAMES } from '@/lib/intro';

// The vendored folder is plain JS, so TypeScript reads every prop without a default as required.
const Folder = FolderJs as unknown as ComponentType<Partial<ComponentProps<typeof FolderJs>>>;
const pad = (n: number) => String(n).padStart(2, '0');

/** The projects as papers in a folder (React Bits' Folder), with a panel beside it. Hovering (or
 *  focusing, or tapping) a paper selects it: it gets a Saffron outline and its details show in the
 *  panel. Click the folder open, click a paper to zoom it, click the zoomed paper for its case study. */
export default function WorkFolder() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Null until mounted: the folder works out its colours on a canvas, so it only renders in the
  // browser (a server render would ship its default blue, and hydration keeps it).
  const [wide, setWide] = useState<boolean | null>(null);
  const [active, setActive] = useState(0);
  // Mirrors the folder's own zoom toggle, so a second click on the same paper navigates.
  const zoomed = useRef(-1);
  const project = projects[active];

  useEffect(() => {
    const query = matchMedia('(min-width: 640px)');
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  // The selected paper wears the outline (the papers are the folder's own DOM, so mark it there).
  useEffect(() => {
    rootRef.current?.querySelectorAll('.folder-item').forEach((el, i) => el.toggleAttribute('data-active', i === active));
  }, [active, wide]);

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

  // A focused (or, open, hovered) paper is the one under it.
  const select = (event: SyntheticEvent) => {
    const paper = (event.target as Element).closest?.('[data-folder-item]');
    if (paper) setActive(Number(paper.getAttribute('data-folder-item')));
  };
  // Closed, the papers overlap and only the front ones can be hit, so the pointer picks the paper
  // whose centre is nearest across: the one the folder's own peek is already lifting.
  const hover = (event: PointerEvent) => {
    const root = rootRef.current!;
    if (root.querySelector('.folder-root[data-open]')) return select(event);
    const stage = root.querySelector('.folder-stage')?.getBoundingClientRect();
    if (!stage || event.clientX < stage.left || event.clientX > stage.right || event.clientY < stage.top || event.clientY > stage.bottom) return;
    let best = -1;
    let gap = Infinity;
    root.querySelectorAll('.folder-item').forEach((paper, i) => {
      const box = paper.getBoundingClientRect();
      const d = Math.abs(box.left + box.width / 2 - event.clientX);
      if (d < gap) [best, gap] = [i, d];
    });
    if (best >= 0) setActive(best);
  };

  return (
    <div className="grid items-center gap-12 pb-16 pt-40 sm:py-28 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      {/* The same height as the folder (tab + body at this size), so nothing moves when it appears. */}
      <div ref={rootRef} className="flex h-[167px] justify-center sm:h-[245px]" onPointerMove={hover} onFocus={select}>
        {wide !== null && (
          <Folder
            label="Projects"
            color="#1f3d7a"
            paperColor="#f8f0e5"
            theme="dark"
            size={wide ? 1.25 : 0.85}
            layout={wide ? 'spread' : 'stack'}
            onOpenChange={() => (zoomed.current = -1)}
            onItemClick={(_: unknown, index: number) => {
              setActive(index);
              if (zoomed.current === index) router.push(`/work/${projects[index].slug}/`);
              zoomed.current = zoomed.current === index ? -1 : index;
            }}
          >
            {projects.map((p) => (
              <div key={p.slug} className="flex h-full flex-col p-[calc(5px*var(--folder-scale))] text-navy">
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
            ))}
          </Folder>
        )}
      </div>

      <div className="work-panel" aria-live="polite">
        <p className="text-sm tabular-nums text-cream/50">
          {pad(active + 1)} / {pad(projects.length)}
        </p>
        <img
          src={project.coverImage}
          alt=""
          width={520}
          height={390}
          className="mt-4 aspect-[16/9] w-full rounded object-cover"
        />
        <h3 ref={titleRef} className="mt-6 font-display uppercase leading-[1.05] text-[clamp(28px,3vw,40px)]">
          {project.title}
        </h3>
        <p className="mt-3 text-cream/75">{project.outcome}</p>
        <p className="mt-4 text-sm text-cream/50">
          {project.role} · {project.year}
        </p>
        <p className="mt-1 text-sm text-cream/50">{project.stack.join(', ')}</p>
        <a href={`/work/${project.slug}/`} className="link-underline mt-6 inline-block text-sm font-semibold">
          View case study →
        </a>
      </div>
    </div>
  );
}
