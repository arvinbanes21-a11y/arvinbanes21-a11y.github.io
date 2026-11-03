import { profile } from '@/content/site';

export default function Home() {
  return (
    <main>
      <h1 className="font-serif">{profile.name}</h1>
    </main>
  );
}
