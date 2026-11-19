'use client';

import ProfilePost from '@/components/ProfilePost';
import ScrollReveal from '@/components/ScrollReveal';
import { profile, skillCategories } from '@/content/site';
import { useAlter } from '@/lib/alter';
import { alter as ego } from '@/content/alter';

export default function About() {
  // The alter ego (the dark mode switch's easter egg) swaps the words, never the layout.
  const alter = useAlter();
  const bio = alter ? ego.bio : profile.bio;
  const services = alter ? ego.services : profile.services;
  const skills = alter ? ego.skillCategories : skillCategories;
  return (
    <section id="about" data-tone="cream" className="pb-24 pt-40">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-4 md:grid-cols-[1.05fr_1fr] md:px-10">
        <div>
          <h2 data-intro="view" className="font-display uppercase text-[clamp(44px,7vw,88px)] leading-none tracking-[-0.02em]">About</h2>
          {/* Pinned below the nav until the About section ends; ProfilePost sizes itself to fit the screen. */}
          <div className="mt-8 md:sticky md:top-[76px]">
            <ProfilePost />
          </div>
        </div>
        <div>
          {bio.map((paragraph, index) => (
            <ScrollReveal key={index} delay={index * 120}>
              <p
                className={
                  index === 0
                    ? 'max-w-[34ch] text-[clamp(20px,2.2vw,28px)] leading-snug'
                    : 'mt-6 max-w-[60ch] text-lg text-navy/75'
                }
              >
                {paragraph}
              </p>
            </ScrollReveal>
          ))}

          <h3 className="mt-20 font-display uppercase text-3xl">What I can build for you</h3>
          <ul className="mt-6 border-b border-navy/15">
            {services.map((service) => (
              <li key={service} className="border-t border-navy/15 py-4 text-lg">
                {service}
              </li>
            ))}
          </ul>

          <div className="mt-20 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {skills.map(({ category, skills }) => (
              <div key={category}>
                <h3 className="text-sm font-semibold">{category}</h3>
                <p className="mt-2 text-navy/75">{skills.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
