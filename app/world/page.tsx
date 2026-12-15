import { getIsland, getProjects } from '@/lib/content';
import { islandLetters } from '@/lib/islandLetters';
import World from '@/components/World';

export const metadata = { title: '探索友林岛 — 王友林' };

export default function WorldPage() {
  return <World island={getIsland()} letters={islandLetters(getProjects())} />;
}
