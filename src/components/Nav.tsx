'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useMagnet } from '@/hooks/useMagnet';
import { setNavTone, type Tone } from '@/lib/navTone';
import { profile } from '@/content/site';
import ThemeSwitch from '@/components/ThemeSwitch';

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
          <ThemeSwitch />
        </div>
      </nav>
    </header>
  );
}
