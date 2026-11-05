import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Star from '@/components/Star';
import { profile, projects, getProject, getNextProject } from '@/content/site';

// Static export (GitHub Pages) needs every project page pre-built; anything else is the 404 page.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const project = getProject(params.slug);
  return project ? { title: `${project.title} | ${profile.name}`, description: project.outcome } : {};
}

export default function ProjectPage({ params }: { params: { slug: string } }) {
  const project = getProject(params.slug);
  if (!project) notFound();
  const next = getNextProject(project.slug);
  const story = [
    ['Problem', project.problem],
    ['What I built', project.built],
    ['Result', project.result],
  ];
  const links = [
    ['Visit the live site', project.liveUrl],
    ['View the code', project.githubUrl],
  ].filter((link): link is [string, string] => Boolean(link[1]));

  return (
    <main>
      <section data-tone="cream" className="pb-24 pt-32">
        <div className="mx-auto max-w-[1200px] px-4 md:px-10">
          <a href="/#work" className="nav-link text-sm font-medium">
            ← All work
          </a>
          <h1 className="mt-10 max-w-[18ch] font-display uppercase text-[clamp(44px,7vw,96px)] leading-[0.98] tracking-[-0.02em]">
            {project.title}
          </h1>
          <p className="mt-6 max-w-[40ch] text-xl text-navy/75">{project.outcome}</p>

          <dl className="mt-12 grid gap-6 border-y border-navy/15 py-6 text-sm sm:grid-cols-[1fr_1fr_2fr]">
            {[
              ['Role', project.role],
              ['Year', project.year],
              ['Stack', project.stack.join(', ')],
            ].map(([term, detail]) => (
              <div key={term}>
                <dt className="text-navy/60">{term}</dt>
                <dd className="mt-1 font-medium">{detail}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-20 space-y-14">
            {story.map(([label, text]) => (
              <div key={label} className="grid gap-3 md:grid-cols-[240px_minmax(0,1fr)] md:gap-12">
                <h2 className="font-display uppercase text-3xl">{label}</h2>
                <p className="max-w-[60ch] text-lg text-navy/80">{text}</p>
              </div>
            ))}
          </div>

          {links.length > 0 && (
            <ul className="mt-14 flex flex-wrap gap-x-8 gap-y-3 md:ml-[288px]">
              {links.map(([label, url]) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="link-underline font-semibold">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-24 space-y-6">
            {project.images.map((src, index) => (
              <img
                key={src}
                src={src}
                alt={`${project.title}, image ${index + 1}`}
                width={1200}
                height={800}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="w-full rounded"
              />
            ))}
          </div>
        </div>
      </section>

      <section data-tone="navy" className="bg-navy py-24 text-cream">
        <a href={`/work/${next.slug}/`} className="work-row mx-auto block max-w-[1200px] px-4 md:px-10">
          <span className="text-sm text-cream/60">Next project</span>
          <span className="work-title mt-3 block font-display uppercase text-[clamp(36px,6vw,80px)] leading-none">
            {next.title}
            <Star twinkle className="ml-3 align-top" />
          </span>
        </a>
      </section>
    </main>
  );
}
