import About from '@/components/About';
import Hero from '@/components/Hero';
import Path from '@/components/Path';
import WorkList from '@/components/WorkList';

export default function Home() {
  return (
    <main>
      <Hero />
      <WorkList />
      <About />
      <Path />
      <section id="contact" data-tone="navy" className="h-[100dvh] bg-navy" />
    </main>
  );
}
