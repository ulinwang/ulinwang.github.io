'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useUiPrefs } from './UiPrefs';
import { BookCover, Motif } from './BookArt';
import type { ProjectMeta } from '@/lib/content';

export default function Bookshelf({ projects: all, series = '' }: { projects: ProjectMeta[]; series?: string }) {
  const { lang, t } = useUiPrefs();
  const groups = new Map(all.filter(p => p.series).map(p => [p.series.toLowerCase(),p.series]));
  const projects = series ? all.filter(p => p.series.toLowerCase()===series.toLowerCase()) : all;
  const [selected, setSelected] = useState(Math.max(0,projects.findIndex(p => p.featured)));
  const [index, showIndex] = useState(false);
  const rack = useRef<HTMLDivElement>(null);
  const current = projects[selected];
  const title = (p: ProjectMeta) => lang==='zh'?p.title:p.titleEn;
  function browse(i: number) {
    const n = (i+projects.length)%projects.length;
    setSelected(n);
    const link = rack.current?.querySelectorAll('a')[n];
    if (link) link.scrollIntoView({block:'nearest',inline:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  return <main className="library">
    <div className="library-head"><h1 className="page-title">{t.nav.projects}<sup>{String(projects.length).padStart(2,'0')}</sup></h1>
      <div className="view-toggle">
        <button aria-pressed={!index} onClick={() => showIndex(false)}>{lang==='zh'?'书架':'Shelf'}</button>
        <button aria-pressed={index} onClick={() => showIndex(true)}>{lang==='zh'?'目录':'Index'}</button>
      </div>
    </div>
    {groups.size>0 && <nav className="book-groups" aria-label={lang==='zh'?'作品系列':'Collections'}>
      <Link href="/projects" aria-current={!series?'page':undefined}>{lang==='zh'?'全部':'All'}</Link>
      {[...groups].map(([slug,label]) => <Link key={slug} href={`/projects/series/${slug}`} aria-current={series.toLowerCase()===slug?'page':undefined}>
        {label} <sup>{all.filter(p => p.series.toLowerCase()===slug).length}</sup>
      </Link>)}
    </nav>}
    {index ? <ol className="book-index">{projects.map((p,i) => <li key={p.slug} data-tone={p.tone}>
      <Link href={`/projects/${p.slug}`} onMouseEnter={() => setSelected(i)}><i>{String(p.order).padStart(2,'0')}</i><span>{title(p)}</span><span>↗</span></Link>
    </li>)}</ol> : current && <>
      <div className="rack-scroll" ref={rack}>
        <div className="rack" style={{ '--spines':projects.length-1 } as React.CSSProperties}>
          {projects.map((p,i) => <Link key={p.slug} href={`/projects/${p.slug}`} className="volume" data-pointer="open"
            aria-label={title(p)} data-tone={p.tone} data-current={selected===i}
            style={{ '--height':[1,.94,.9,1,.93,.98,.95,.88][i%8], '--stagger':`${i*.055}s` } as React.CSSProperties}
            onMouseEnter={e => { if (matchMedia('(hover:hover)').matches && e.buttons===0) setSelected(i); }}
            onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setSelected(i); }}
            onTransitionEnd={e => {
              if (e.target!==e.currentTarget || e.propertyName!=='width' || selected!==i) return;
              const r = e.currentTarget.getBoundingClientRect();
              if (r.left<0 || r.right>innerWidth) e.currentTarget.scrollIntoView({ block:'nearest',inline:'center',behavior:'smooth' });
            }}
            onKeyDown={e => {
              if (e.key!=='ArrowRight' && e.key!=='ArrowLeft') return;
              e.preventDefault();
              const next = (i+(e.key==='ArrowLeft'?-1:1)+projects.length)%projects.length;
              rack.current?.querySelectorAll('a')[next]?.focus();
            }}>
            <span className="binding" aria-hidden><i>{String(p.order).padStart(2,'0')}</i><strong>{lang==='zh'?p.spine:p.spineEn}</strong><Motif slug={p.slug} /></span>
            <BookCover project={p}/>
          </Link>)}
        </div>
      </div>
      <div className="book-note">
        <div className="book-browse">
          <button aria-label={t.prev} onClick={() => browse(selected-1)}>←</button>
          <span>{String(selected+1).padStart(2,'0')} / {String(projects.length).padStart(2,'0')}</span>
          <button aria-label={t.next} onClick={() => browse(selected+1)}>→</button>
        </div>
        <div key={current.slug} className="book-caption" aria-live="polite">
          <Link href={`/projects/${current.slug}`}>{title(current)}</Link>
          <p>{lang==='zh'?current.description:current.descriptionEn}</p>
        </div>
        <Link className="side-link" href={`/projects/${current.slug}`}>{t.open} ↗</Link>
      </div>
    </>}
  </main>;
}
