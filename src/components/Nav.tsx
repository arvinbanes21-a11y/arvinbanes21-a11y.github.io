'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Star from '@/components/Star';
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

export default function Nav() {
  const pathname = usePathname();

  // Match the nav to whichever section sits under its top strip.
  useEffect(() => {
    setNavTone('cream');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setNavTone((entry.target as HTMLElement).dataset.tone as Tone);
        }
      },
      { rootMargin: '0px 0px -95% 0px' }
    );
    document.querySelectorAll('section[data-tone]').forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <header className="site-nav fixed inset-x-0 top-0 z-50">
      <nav className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 md:px-10" aria-label="Main">
        <a href="/#top" className="font-serif text-2xl leading-none">
          Arvin<Star className="ml-1 align-super" />
        </a>
        <div className="flex items-center gap-6 text-sm font-medium md:gap-8">
          <NavLink href="/#work" label="Work" />
          <NavLink href="/#about" label="About" className="hidden sm:inline-block" />
          <NavLink href="/#contact" label="Contact" />
          <NavLink href={profile.resumeUrl} label="Résumé" className="hidden sm:inline-block" external />
        </div>
      </nav>
    </header>
  );
}
