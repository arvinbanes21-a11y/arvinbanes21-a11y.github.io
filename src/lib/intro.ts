// Small helpers shared by the opening splash and the heading intros.

/** A repeatable random stream (mulberry32), so server and client render the same fragments. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A horizontal strip of a letter: what a fragment shows before it assembles. At least 15% stays visible. */
export function band(rand: () => number) {
  const top = Math.round(rand() * 70);
  const bottom = Math.round(rand() * (85 - top));
  return `inset(${top}% 0 ${bottom}% 0)`;
}

/** How far a box must move to sit in the middle of the viewport. */
export function centreOffset(box: { left: number; top: number; width: number; height: number }, vw: number, vh: number) {
  return { x: vw / 2 - (box.left + box.width / 2), y: vh / 2 - (box.top + box.height / 2) };
}

/** Wraps each letter under `el` in a span so it can be fragmented, and gives back a way to put the
 *  original text nodes back exactly (React keeps references to them). */
export function splitLetters(el: HTMLElement) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  const letters: HTMLSpanElement[] = [];
  const swaps = nodes.map((node) => {
    const parts = Array.from(node.data).map((ch) => {
      if (/\s/.test(ch)) return document.createTextNode(ch);
      const span = document.createElement('span');
      span.textContent = ch;
      letters.push(span);
      return span;
    });
    node.replaceWith(...parts);
    return { node, parts };
  });
  const restore = () =>
    swaps.forEach(({ node, parts }) => {
      if (!parts[0]?.parentNode) return;
      parts[0].parentNode.replaceChild(node, parts[0]);
      parts.slice(1).forEach((p) => p.parentNode?.removeChild(p));
    });
  return { letters, restore };
}

/** Stepped flicker on: each element blinks in hard opacity steps, 80ms after the one before. */
export function flicker(tl: gsap.core.Timeline, els: Element[], at: number) {
  els.forEach((el, i) => {
    const t = at + i * 0.08;
    (el as HTMLElement).style.opacity = '0';
    [1, 0, 1, 0.35, 1].forEach((opacity, k) => tl.set(el, { opacity }, t + k * 0.04));
  });
}

/** Pantone Saffron 14-1064 TPG: the accent that flashes only while text glitches. */
export const PANTONE_YELLOW = '#FFB012';

/** The slice glitch, three hard frames: each crops a band, nudges it sideways, and throws a yellow
 *  ghost of the letters the other way (read by CSS as --glitch-ghost, a text-shadow). */
export const GLITCH_FRAMES = [
  { clip: 'inset(0 0 55% 0)', shift: '-10px 0', ghost: `9px 0 ${PANTONE_YELLOW}` },
  { clip: 'inset(45% 0 0 0)', shift: '8px 0', ghost: `-8px 0 ${PANTONE_YELLOW}` },
  { clip: 'inset(20% 0 35% 0)', shift: '-4px 0', ghost: `5px 0 ${PANTONE_YELLOW}` },
];

/** Puts elements on a glitch frame, or back to clean with no frame. */
export function glitchFrame(els: HTMLElement[], frame?: (typeof GLITCH_FRAMES)[number]) {
  els.forEach(({ style }) => {
    style.clipPath = frame?.clip ?? '';
    style.translate = frame?.shift ?? '';
    if (frame) style.setProperty('--glitch-ghost', frame.ghost);
    else style.removeProperty('--glitch-ghost');
  });
}
