import Hero from '@/components/Hero';
import WorkList from '@/components/WorkList';

export default function Home() {
  return (
    <main>
      <Hero />
      <WorkList />
      <section id="about" data-tone="cream" className="h-[100dvh]" />
    </main>
  );
}
