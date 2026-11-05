import ScrollReveal from '@/components/ScrollReveal';
import Star from '@/components/Star';
import { profile, skillCategories } from '@/content/site';

export default function About() {
  return (
    <section id="about" data-tone="cream" className="pb-24 pt-40">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-4 md:grid-cols-[0.8fr_1.2fr] md:px-10">
        <h2 className="self-start font-display uppercase text-[clamp(44px,7vw,88px)] leading-none tracking-[-0.02em] md:sticky md:top-28">About</h2>
        <div>
          {profile.bio.map((paragraph, index) => (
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
            {profile.services.map((service) => (
              <li key={service} className="flex items-baseline gap-3 border-t border-navy/15 py-4 text-lg">
                <Star className="shrink-0" />
                {service}
              </li>
            ))}
          </ul>

          <div className="mt-20 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {skillCategories.map(({ category, skills }) => (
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
