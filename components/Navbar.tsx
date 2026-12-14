'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUiPrefs } from './UiPrefs';
import type { Island } from '@/lib/island';

export function Mark() {
  return <svg viewBox="0 0 52 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" aria-hidden>
    <path d="M4 33 16 7l12 26H4Zm17 0L34 3l13 30H21ZM16 20v20m18-23v23M4 40h44" />
  </svg>;
}

export default function Navbar({ island }: { island: Island }) {
  const pathname = usePathname();
  const { lang, theme, t, setLang, setTheme } = useUiPrefs();
  const dark = theme === 'dark';
  if (pathname === '/world') return null;
  return (
    <header className="masthead">
      <Link href="/" className="wordmark" aria-label={t.home} data-magnet><Mark />{island.en.name}</Link>
      <nav aria-label={lang === 'zh' ? '主导航' : 'Main navigation'}>
        {Object.entries(t.nav).map(([id, title]) => (
          <Link key={id} href={`/${id}`} data-magnet aria-current={pathname.split('/')[1] === id ? 'page' : undefined}>{title}</Link>
        ))}
      </nav>
      <div className="switches">
        <button data-magnet aria-label={lang === 'zh' ? 'Switch to English' : '切换到中文'} onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>{lang === 'zh' ? 'EN' : '中文'}</button>
        <button data-magnet aria-label={dark ? t.light : t.dark} title={dark ? t.light : t.dark} onClick={() => setTheme(dark ? 'light' : 'dark')}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  );
}
