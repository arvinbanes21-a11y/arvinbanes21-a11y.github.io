import DiagonalEdge from '@/components/DiagonalEdge';
import ScrollReveal from '@/components/ScrollReveal';
import WorkFolder from '@/components/WorkFolder';
import { projects } from '@/content/site';

export default function WorkList() {
  return (
    <section id="work" data-tone="navy" className="bg-navy pb-48 pt-32 text-cream">
      <div className="mx-auto max-w-[1200px] px-4 md:px-10">
        <h2 data-intro="view" className="font-display uppercase text-[clamp(44px,7vw,88px)] leading-none tracking-[-0.02em]">Selected work</h2>
        <div className="flex justify-center pb-16 pt-40 sm:py-28">
          <WorkFolder />
        </div>
        <ul className="border-b border-cream/20">
          {projects.map((project, index) => (
            <li key={project.slug}>
              <ScrollReveal delay={index * 80}>
                <a
                  href={`/work/${project.slug}/`}
                  className="work-row grid grid-cols-[minmax(0,1fr)_88px] items-center gap-x-6 border-t border-cream/20 py-8 md:grid-cols-[minmax(0,1fr)_260px] md:gap-x-12 md:py-10"
                >
                  <div>
                    <h3 className="work-title font-display uppercase text-[clamp(28px,4vw,52px)] leading-[1.05]">{project.title}</h3>
                    <p className="mt-3 max-w-[52ch] text-cream/75">{project.outcome}</p>
                    <p className="mt-4 text-sm text-cream/50">
                      {project.stack.join(', ')} · {project.year}
                    </p>
                  </div>
                  <div className="work-cover aspect-[4/3] overflow-hidden rounded">
                    <img
                      src={project.coverImage}
                      alt=""
                      width={520}
                      height={390}
                      loading="lazy"
                      decoding="async"
                      className="breathe-drift h-full w-full object-cover"
                    />
                  </div>
                </a>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
      <DiagonalEdge to="cream" />
    </section>
  );
}
