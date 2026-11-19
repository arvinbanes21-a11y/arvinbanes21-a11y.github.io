import type { Tone } from '@/lib/navTone';

/**
 * The next section's color cutting diagonally into the bottom of this one, like the palette board.
 * Place as the last child of a section; it overhangs into the next section, which shares its color.
 */
export default function DiagonalEdge({ to }: { to: Tone }) {
  return (
    <div
      aria-hidden
      className={`breathe-tilt pointer-events-none absolute -bottom-16 left-[-20%] z-[1] h-40 w-[140%] ${to === 'cream' ? 'tone-page bg-cream' : 'tone-fixed bg-navy'}`}
    />
  );
}
