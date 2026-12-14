import Hero from '@/components/Hero';
import { getIsland } from '@/lib/content';

export default function Home() {
  return <Hero island={getIsland()} />;
}
