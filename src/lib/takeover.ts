import { gsap } from 'gsap';

// The alter ego's entrance and exit, in the site's own glitch language: the page slices and jerks,
// Pantone Saffron bars slam across and cover the screen, a title flickers on while the words swap
// underneath, then the bars slice away. Rare on purpose, so it can afford the drama.

const BARS = 7;

/** Slice frames for the page, as fractions of the screen cut from the top and bottom (clip-path
 *  insets on <main> are in page pixels, so they are worked out against the viewport each frame). */
const FRAMES = [
  { cut: [0, 0.55], shift: '-14px 0' },
  { cut: [0.45, 0], shift: '12px 0' },
  { cut: [0.2, 0.35], shift: '-6px 0' },
];

function slice(page: HTMLElement, frame?: (typeof FRAMES)[number]) {
  if (!frame) {
    page.style.clipPath = page.style.translate = '';
    return;
  }
  const r = page.getBoundingClientRect();
  const [top, bottom] = frame.cut;
  page.style.clipPath = `inset(${Math.max(0, innerHeight * top - r.top)}px 0 ${Math.max(0, r.bottom - innerHeight * (1 - bottom))}px 0)`;
  page.style.translate = frame.shift;
}

export function takeover({ title, kicker, long = true }: { title: string; kicker: string; long?: boolean }, swap: () => void) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();

  const root = document.createElement('div');
  root.className = 'takeover';
  root.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < BARS; i++) {
    const bar = document.createElement('i');
    bar.style.flexGrow = String(0.4 + Math.random() * 1.6);
    root.append(bar);
  }
  const label = document.createElement('p');
  label.className = 'takeover-title';
  label.innerHTML = `<strong></strong><span></span>`;
  label.querySelector('strong')!.textContent = title;
  label.querySelector('span')!.textContent = kicker;
  root.append(label);
  document.body.append(root);

  const bars = Array.from(root.querySelectorAll('i'));
  const page = document.querySelector('main');
  const glitch = (tl: gsap.core.Timeline, at: number) => {
    if (!page) return;
    FRAMES.forEach((f, i) => tl.call(() => slice(page, f), [], at + i * 0.06));
    tl.call(() => slice(page), [], at + FRAMES.length * 0.06);
  };
  const hold = long ? 0.55 : 0.25;

  const tl = gsap.timeline({
    onComplete: () => {
      root.remove();
      if (page) slice(page);
    },
  });
  glitch(tl, 0);
  tl.fromTo(bars, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.3, ease: 'power3.in', stagger: { each: 0.03, from: 'random' } }, 0.12);
  // Under full cover: the words swap, and the title stamps on in hard flicker steps.
  tl.call(swap, [], 0.5);
  [1, 0, 1, 0.35, 1].forEach((opacity, k) => tl.set(label, { opacity }, 0.48 + k * 0.04));
  tl.set(label, { opacity: 0 }, 0.68 + hold);
  tl.to(bars, { scaleX: 0, transformOrigin: '100% 50%', duration: 0.36, ease: 'power3.out', stagger: { each: 0.03, from: 'random' } }, 0.7 + hold);
  glitch(tl, 0.78 + hold);
}
