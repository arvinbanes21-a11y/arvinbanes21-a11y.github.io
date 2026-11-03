import { notFound } from 'next/navigation';
import { projects, getProject } from '@/content/site';

// Static export (GitHub Pages) needs every project page pre-built.
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default function ProjectPage({ params }: { params: { slug: string } }) {
  const project = getProject(params.slug);
  if (!project) notFound();
  return (
    <main>
      <h1 className="font-serif">{project.title}</h1>
    </main>
  );
}
