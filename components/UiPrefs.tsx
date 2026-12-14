'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { ui, type Lang, type Theme, type UiDict } from '@/lib/i18n';

interface UiPrefs {
  lang: Lang;
  theme: Theme;
  t: UiDict;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
}

const Context = createContext<UiPrefs>({
  lang: 'zh', theme: 'light', t: ui.zh, setLang: () => {}, setTheme: () => {},
});

export function useUiPrefs() {
  return useContext(Context);
}

export default function UiPrefsProvider({ children }: { children: React.ReactNode }) {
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

  return <Context.Provider value={{ lang, theme, t: ui[lang], setLang, setTheme }}>{children}</Context.Provider>;
}
