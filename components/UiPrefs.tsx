'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { sites, type SiteId } from '@/lib/island';
import { ui, type Lang, type Theme, type UiDict } from '@/lib/i18n';

interface UiPrefs {
  visited: SiteId[];
  guideOpen: boolean;
  setGuideOpen: (open: boolean) => void;
  lang: Lang;
  theme: Theme;
  t: UiDict;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
}

const Context = createContext<UiPrefs>({
  visited: [], guideOpen:false, setGuideOpen:()=>{}, lang: 'zh', theme: 'light', t: ui.zh, setLang: () => {}, setTheme: () => {},
});

export function useUiPrefs() {
  return useContext(Context);
}

export default function UiPrefsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [visited, setVisited] = useState<SiteId[]>([]);
  const [guideOpen, setGuideOpen] = useState(false);
  useEffect(() => {
    setGuideOpen(false);
    const key = 'island-visits';
    const place = document.querySelector('.missing-page') ? undefined : sites.find(site => site.id === pathname.split('/')[1])?.id;
    const sync = () => {
      let saved: string[] = [];
      try { saved = (localStorage.getItem(key) || '').split(','); } catch {}
      const ids = sites.map(site => site.id).filter(id => id === place || saved.includes(id));
      if (place && !saved.includes(place)) {
        try { localStorage.setItem(key, ids.join(',')); } catch {}
      }
      setVisited(previous => ids.every(id=>previous.includes(id)) ? previous : [...new Set([...previous, ...ids])]);
    };
    const onStorage = (event: StorageEvent) => { if (event.key === key) sync(); };
    sync();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [pathname]);
  const [lang, changeLang] = useState<Lang>('zh');
  const [theme, changeTheme] = useState<Theme>('light');
  useEffect(() => {
    const { dataset } = document.documentElement;
    if (dataset.lang === 'en') changeLang('en');
    if (dataset.theme === 'dark') changeTheme('dark');
  }, []);

  const setLang = (next: Lang) => {
    changeLang(next);
    document.documentElement.dataset.lang = next;
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    try { localStorage.setItem('ui-lang', next); } catch {}
  };
  const setTheme = (next: Theme) => {
    changeTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('ui-theme', next); } catch {}
  };

  return <Context.Provider value={{ visited, guideOpen, setGuideOpen, lang, theme, t: ui[lang], setLang, setTheme }}>{children}</Context.Provider>;
}
