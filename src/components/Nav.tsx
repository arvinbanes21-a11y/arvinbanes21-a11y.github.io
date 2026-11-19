'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useMagnet } from '@/hooks/useMagnet';
import { setNavTone, type Tone } from '@/lib/navTone';
import { profile } from '@/content/site';

function NavLink({ href, label, className = '', external = false }: { href: string; label: string; className?: string; external?: boolean }) {
  const ref = useMagnet<HTMLAnchorElement>();
  return (
    <a
      ref={ref}
      href={href}
      className={`nav-link ${className}`}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {label}
    </a>
  );
}

// Light first: dark mode is only ever the visitor's own choice, remembered on their device.
// The class itself is set before the first paint by the script in layout.tsx.
function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);

  const toggle = () => {
    const next = !dark;
    const apply = () => {
      document.documentElement.classList.toggle('dark', next);
      setDark(next);
    };
    try {
      if (next) localStorage.setItem('theme', 'dark');
      else localStorage.removeItem('theme');
    } catch {}
    // A soft crossfade where the browser can do it; otherwise, and with reduced motion, an instant swap.
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(apply);
    else apply();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="press -mr-2 grid h-9 w-9 place-items-center rounded"
    >
      <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  );
}

export default function Nav() {
  const pathname = usePathname();

  // Match the nav to whichever section sits under its top strip.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('section[data-tone]'));
    // The observer only says something crossed the strip; ask which section is under the nav's
    // centre line, since entry order and edge-touching neighbours make entries unreliable.
    const sync = () => {
      const under = sections.find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= 32 && bottom > 32;
      });
      setNavTone((under?.dataset.tone as Tone) ?? 'cream');
    };
    sync();
    // A 1px strip on that line, so the observer fires exactly when a section edge crosses it.
    // Its bottom margin depends on the viewport height, so rebuild it on resize.
    let observer: IntersectionObserver | undefined;
    const watch = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(sync, { rootMargin: `-32px 0px ${33 - innerHeight}px 0px` });
      sections.forEach((section) => observer!.observe(section));
    };
    watch();
    addEventListener('resize', watch);
    return () => {
      observer?.disconnect();
      removeEventListener('resize', watch);
    };
  }, [pathname]);

  return (
    <header className="site-nav fixed inset-x-0 top-0 z-50">
      <nav className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 md:px-10" aria-label="Main">
        <a href="/#top" className="font-display uppercase text-2xl leading-none">
          Arvin
        </a>
        <div className="flex items-center gap-6 text-sm font-medium md:gap-8">
          <NavLink href="/#work" label="Work" />
          <NavLink href="/#about" label="About" className="hidden sm:inline-block" />
          <NavLink href="/#contact" label="Contact" />
          <NavLink href={profile.resumeUrl} label="Résumé" className="hidden sm:inline-block" external />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
