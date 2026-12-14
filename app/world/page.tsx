import { getIsland } from '@/lib/content';
import World from '@/components/World';

export const metadata = { title: '探索友林岛 — 王友林' };

export default function WorldPage() {
  return <World island={getIsland()} />;
}
