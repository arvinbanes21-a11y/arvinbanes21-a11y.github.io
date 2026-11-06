'use client';

import { useEffect, useRef, useState, type ComponentProps, type ComponentType } from 'react';
import { useRouter } from 'next/navigation';
import FolderJs from '@/components/Folder';
import { projects } from '@/content/site';

// The vendored folder is plain JS, so TypeScript reads every prop without a default as required.
const Folder = FolderJs as unknown as ComponentType<Partial<ComponentProps<typeof FolderJs>>>;

/** The projects as papers in a folder (React Bits' Folder): click it open, click a paper to zoom
 *  it, click the zoomed paper again to open its case study. The list under it stays the plain route. */
export default function WorkFolder() {
  const router = useRouter();
  // Null until mounted: the folder works out its colours on a canvas, so it only renders in the
  // browser (a server render would ship its default blue, and hydration keeps it).
  const [wide, setWide] = useState<boolean | null>(null);
  // Mirrors the folder's own zoom toggle, so a second click on the same paper navigates.
  const zoomed = useRef(-1);

  useEffect(() => {
    const query = matchMedia('(min-width: 640px)');
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  // The same height as the folder (tab + body at this size), so nothing moves when it appears.
  return (
    <div className="h-[167px] sm:h-[294px]">
      {wide !== null && (
        <Folder
          label="Projects"
          color="#1f3d7a"
          paperColor="#f8f0e5"
          theme="dark"
          size={wide ? 1.5 : 0.85}
          layout={wide ? 'spread' : 'stack'}
          onOpenChange={() => (zoomed.current = -1)}
          onItemClick={(_: unknown, index: number) => {
            if (zoomed.current === index) router.push(`/work/${projects[index].slug}/`);
            zoomed.current = zoomed.current === index ? -1 : index;
          }}
        >
          {projects.map((project) => (
            <div key={project.slug} className="flex h-full flex-col p-[calc(5px*var(--folder-scale))] text-navy">
              <img
                src={project.coverImage}
                alt=""
                draggable={false}
                loading="lazy"
                className="pointer-events-none aspect-[4/3] w-full rounded-[calc(3px*var(--folder-scale))] object-cover"
              />
              <p className="mt-[calc(6px*var(--folder-scale))] font-display uppercase leading-[1.1] text-[calc(9px*var(--folder-scale))]">
                {project.title}
              </p>
              <p className="mt-auto text-[calc(6px*var(--folder-scale))] opacity-60">{project.year}</p>
            </div>
          ))}
        </Folder>
      )}
    </div>
  );
}
