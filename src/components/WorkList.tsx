import DiagonalEdge from '@/components/DiagonalEdge';
import WorkFolder from '@/components/WorkFolder';

export default function WorkList() {
  return (
    <section id="work" data-tone="navy" className="bg-navy pb-48 pt-32 text-cream">
      <div className="mx-auto max-w-[1200px] px-4 md:px-10">
        <WorkFolder
          heading={
            <h2 data-intro="view" className="font-display uppercase text-[clamp(44px,7vw,88px)] leading-none tracking-[-0.02em]">
              Developed projects
            </h2>
          }
        />
      </div>
      <DiagonalEdge to="cream" />
    </section>
  );
}
