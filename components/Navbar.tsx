'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUiPrefs } from './UiPrefs';
import { useLayoutEffect, useRef } from 'react';
import { sites, type Island } from '@/lib/island';
import Landmark from './Landmark';

export function Mark() {
  return <svg viewBox="0 0 52 48" fill="currentColor" aria-hidden>
    <path d="M1 36 16 5l14 31H18v6h-4v-6ZM27 24l9-15 15 27H38v6h-4v-6h-1Z" />
    <circle cx="25" cy="11" r="5.5" fill="var(--mint)" />
  </svg>;
}

export default function Navbar({ island }: { island: Island }) {
  const pathname = usePathname();
  const { lang, theme, t, setLang, setTheme, visited, guideOpen, setGuideOpen } = useUiPrefs();
  const guide = useRef<HTMLDialogElement>(null);
  const en = lang === 'en';
  const label = en ? 'Island guide' : '游岛手册';
  useLayoutEffect(() => {
    if (guideOpen) guide.current?.showModal();
    else guide.current?.close();
  }, [guideOpen]);
  const dark = theme === 'dark';
  if (pathname === '/world') return null;
  return (
    <>
    <a className="skip-content" href="#main">{en?'Skip to content':'跳至正文'}</a>
    <header className="masthead">
      <Link href="/" className="wordmark" aria-label={t.home} data-magnet><Mark />{island.en.name}</Link>
      <nav aria-label={lang === 'zh' ? '主导航' : 'Main navigation'}>
        {Object.entries(t.nav).map(([id, title]) => (
          <Link key={id} href={`/${id}`} data-magnet aria-current={pathname.split('/')[1] === id ? 'page' : undefined}>{title}</Link>
        ))}
      </nav>
      <div className="switches">
        <button className="guide-toggle" data-magnet aria-haspopup="dialog" aria-label={label} title={label} onClick={() => setGuideOpen(true)}>
          <svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinejoin="round" aria-hidden>
            <path d="M3 4q5-2 9 1 4-3 9-1v15q-4-2-9 1-4-3-9-1ZM12 5v15"/><path d="M15 3v7l2-1.5 2 1.5V3Z" fill="var(--mint)" stroke="none"/>
          </svg>
          <span>{label}</span>
        </button>
        <button data-magnet aria-label={lang === 'zh' ? 'Switch to English' : '切换到中文'} onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}>{lang === 'zh' ? 'EN' : '中文'}</button>
        <button data-magnet aria-label={dark ? t.light : t.dark} title={dark ? t.light : t.dark} onClick={() => setTheme(dark ? 'light' : 'dark')}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
    <dialog className="island-guide" aria-labelledby="guide-title" ref={guide} onClose={() => setGuideOpen(false)} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="guide-paper">
        <div className="guide-heading">
          <h2 id="guide-title">{label}</h2>
          <button onClick={() => guide.current?.close()} aria-label={en?'Close guide':'合上手册'}>×</button>
        </div>
        <p>{en ? 'Visit each place to collect its postmark.' : '每到一处，手册就会多一枚邮戳。'}</p>
        {guideOpen && <nav aria-label={label}>{sites.map(({ id }, i) => <Link key={id} href={`/${id}`} prefetch={false} onClick={() => guide.current?.close()}>
          <span className="stamp"><Landmark id={id}/>
            {visited.includes(id) && <span className="visit-mark" style={{ animationDelay: `${i*65}ms` }}>{en?'VISITED':'已到访'}</span>}
          </span>
          <strong>{island[lang][id]}</strong><small>{t.nav[id]} ↗</small>
        </Link>)}</nav>}
        <div className="guide-foot"><span>{en?'Postmarks':'已收集'}　{visited.length} / {sites.length}</span>
          <Link href="/world" className="side-link" onClick={() => guide.current?.close()}>{t.back} ↗</Link>
        </div>
      </div>
    </dialog>
    </>
  );
}
