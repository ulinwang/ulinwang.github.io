'use client';

import Link from 'next/link';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Discovery from './Discovery';
import { libraryPath, libraryView, views, type LibraryView } from '@/lib/library';
import { useUiPrefs } from './UiPrefs';
import { BookCover, Motif } from './BookArt';
import type { ProjectMeta } from '@/lib/content';

export default function Bookshelf({ projects: all, series = '' }: { projects: ProjectMeta[]; series?: string }) {
  const { lang, t } = useUiPrefs();
  const groups = new Map(all.filter(p => p.series).map(p => [p.series.toLowerCase(),p.series]));
  const projects = useMemo(() => series ? all.filter(p => p.series.toLowerCase()===series.toLowerCase()) : all,[all,series]);
  const first = Math.max(0,projects.findIndex(p => p.featured));
  const illustrated = projects.findIndex(p => p.featured && p.preview);
  const [selected, setSelected] = useState(first);
  const [view, setView] = useState<LibraryView>('shelf');
  const visited = useRef(false);
  const rack = useRef<HTMLDivElement>(null);
  const names = lang==='zh' ? { shelf:'书架',discover:'发现',index:'目录' } : { shelf:'Shelf',discover:'Discover',index:'Index' };
  useLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = libraryView(params.get('view'));
    const chosen = projects.findIndex(p => p.slug===params.get('work'));
    visited.current=next==='discover' || chosen>=0;
    setView(next);
    setSelected(chosen>=0 ? chosen : next==='discover' && illustrated>=0 ? illustrated : first);
  },[projects,first,illustrated]);
  const change = useCallback((next: LibraryView, i: number) => {
    setView(next);
    setSelected(i);
    const url = new URL(window.location.href);
    if (next==='shelf') url.searchParams.delete('view');
    else url.searchParams.set('view',next);
    if (projects[i]) url.searchParams.set('work',projects[i].slug);
    if (url.href!==window.location.href) history.replaceState(null,'',url);
  },[projects]);
  const discover = useCallback((i: number) => change('discover',i),[change]);
  const projectHref = (p: ProjectMeta) => {
    const base = `/projects/${p.slug}`;
    if (view==='shelf' && (!p.series || series)) return base;
    return `${base}?from=${view}${series?'&collection=1':''}`;
  };
  const current = projects[selected];
  useLayoutEffect(() => {
    if (view!=='shelf') return;
    const frame=requestAnimationFrame(() => {
      const node = rack.current?.querySelector<HTMLElement>('[data-current="true"]');
      if (node && rack.current) rack.current.scrollLeft=node.offsetLeft+(node.offsetWidth-rack.current.clientWidth)/2;
    });
    return () => cancelAnimationFrame(frame);
  },[view,series]);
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
        {views.map(mode => <button key={mode} aria-pressed={view===mode} onClick={() => {
          if (mode!==view) change(mode,mode==='discover' && !visited.current && selected===first && illustrated>=0 ? illustrated : selected);
          if (mode==='discover') visited.current=true;
        }}>{names[mode]}</button>)}
      </div>
    </div>
    {groups.size>0 && <nav className="book-groups" aria-label={lang==='zh'?'作品系列':'Collections'}>
      <Link href={libraryPath('',view)} aria-current={!series?'page':undefined}>{lang==='zh'?'全部':'All'}</Link>
      {[...groups].map(([slug,label]) => <Link key={slug} href={libraryPath(slug,view)} aria-current={series.toLowerCase()===slug?'page':undefined}>
        {label} <sup>{all.filter(p => p.series.toLowerCase()===slug).length}</sup>
      </Link>)}
    </nav>}
    {view==='index' ? <ol className="book-index">{projects.map((p,i) => <li key={p.slug} data-tone={p.tone}>
      <Link href={projectHref(p)} onMouseEnter={() => setSelected(i)}><i>{String(p.order).padStart(2,'0')}</i><span>{title(p)}</span><span>↗</span></Link>
    </li>)}</ol> : view==='discover' && current ? <Discovery key={series} projects={projects} selected={selected} select={discover} href={projectHref}/> : current && <>
      <div className="rack-scroll" ref={rack}>
        <div className="rack" style={{ '--spines':projects.length-1 } as React.CSSProperties}>
          {projects.map((p,i) => <Link key={p.slug} href={projectHref(p)} className="volume" data-pointer="open"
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
          <Link href={projectHref(current)}>{title(current)}</Link>
          <p>{lang==='zh'?current.description:current.descriptionEn}</p>
        </div>
        <Link className="side-link" href={projectHref(current)}>{t.open} ↗</Link>
      </div>
    </>}
  </main>;
}
