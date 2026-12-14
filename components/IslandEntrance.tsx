'use client';

import { createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { usePathname } from 'next/navigation';
import type { Exhibit } from '@/lib/islandExhibit';

const Entrance = createContext<RefObject<Exhibit | null> | null>(null);

export function useEntrance() {
  return useContext(Entrance)!;
}

export default function IslandEntrance({ children }: { children: ReactNode }) {
  const next = useRef<Exhibit | null>(null);
  const path = usePathname();
  useEffect(() => {
    if (path !== '/world') {
      next.current?.dispose();
      next.current = null;
    }
  }, [path]);
  return <Entrance.Provider value={next}>{children}</Entrance.Provider>;
}
