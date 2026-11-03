import About from '@/components/About';
import ContactForm from '@/components/ContactForm';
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
      <ContactForm />
    </main>
  );
}
