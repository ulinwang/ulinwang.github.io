'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
  const hover = useRef<number>(0);
  const touch = useRef(false);
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = projects.map((p,i)=>({p,i})).filter(({p})=>{
    const words=[p.title,p.titleEn,p.description,p.descriptionEn,p.spine,p.spineEn,p.series,...p.tags,...p.tagsEn].join(' ').toLowerCase();
    return terms.every(term=>words.includes(term));
  });
  useEffect(() => () => window.clearTimeout(hover.current),[view,series]);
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
    window.clearTimeout(hover.current);
    change('shelf',n);
    const link = rack.current?.querySelectorAll('a')[n];
    if (link) link.scrollIntoView({block:'nearest',inline:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  return <main id="main" tabIndex={-1} className="library">
    <div className="library-head"><h1 className="page-title">{t.nav.projects}<sup>{String(projects.length).padStart(2,'0')}</sup></h1>
      <div className="view-toggle" role="group" aria-label={lang==='zh'?'浏览方式':'View projects as'}>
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
    {!projects.length ? <p className="index-empty">{lang==='zh'?'这层书架还没有作品。':'No works on this shelf yet.'}</p> : view==='index' ? <div className="index-body">
      <div className="index-search" role="search">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input ref={search} type="search" aria-label={lang==='zh'?'搜索作品':'Search projects'} placeholder={lang==='zh'?'按标题、关键词或技术搜索':'Search by title, topic or tool'} value={query} onChange={e=>setQuery(e.target.value)}/>
        <output aria-live="polite">{matches.length} / {projects.length}</output>
      </div>
      {matches.length===0 && <div className="index-empty">{lang==='zh'?'没有匹配的作品。':'No matches.'} <button className="side-link" onClick={()=>{setQuery('');search.current?.focus();}}>{lang==='zh'?'清空搜索':'Clear search'}</button></div>}
      <ol className="book-index">{matches.map(({p,i}) => <li key={p.slug} data-tone={p.tone}>
        <Link prefetch={false} href={projectHref(p)} onNavigate={()=>change('index',i)} onFocus={()=>setSelected(i)} onMouseEnter={() => setSelected(i)}>
          <i>{String(p.order).padStart(2,'0')}</i><span>{title(p)}<small>{(lang==='zh'?p.tags:p.tagsEn).slice(0,3).join('　/　')}</small></span><Motif slug={p.slug}/><span aria-hidden>↗</span>
        </Link>
      </li>)}</ol>
    </div> : view==='discover' && current ? <Discovery key={series} projects={projects} selected={selected} select={discover} href={projectHref}/> : current && <>
      <div className="rack-scroll" ref={rack}>
        <div className="rack" style={{ '--spines':projects.length-1 } as React.CSSProperties}>
          {projects.map((p,i) => <Link key={p.slug} prefetch={false} href={projectHref(p)} className="volume" data-pointer={i===selected?'open':'link'}
            aria-label={title(p)} data-tone={p.tone} data-current={selected===i}
            style={{ '--height':[1,.94,.9,1,.93,.98,.95,.88][i%8], '--stagger':`${i*.055}s` } as React.CSSProperties}
            onPointerEnter={e => {
              window.clearTimeout(hover.current);
              if (e.pointerType==='mouse' && !e.buttons && i!==selected) hover.current=window.setTimeout(()=>setSelected(i),110);
            }}
            onPointerLeave={()=>window.clearTimeout(hover.current)}
            onPointerDown={e=>{ touch.current=e.pointerType==='touch'||e.pointerType==='pen'; }}
            onClick={e=>{
              window.clearTimeout(hover.current);
              if (touch.current && e.detail && selected!==i) { e.preventDefault(); browse(i); }
              touch.current=false;
            }}
            onNavigate={()=>change('shelf',i)}
            onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setSelected(i); }}
            onTransitionEnd={e => {
              if (e.target!==e.currentTarget || e.propertyName!=='width' || selected!==i) return;
              const r = e.currentTarget.getBoundingClientRect();
              if (r.left<0 || r.right>innerWidth) e.currentTarget.scrollIntoView({ block:'nearest',inline:'center',behavior:'smooth' });
            }}
            onKeyDown={e => {
              if (!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
              e.preventDefault();
              const next = e.key==='Home'?0:e.key==='End'?projects.length-1:(i+(e.key==='ArrowLeft'?-1:1)+projects.length)%projects.length;
              rack.current?.querySelectorAll('a')[next]?.focus();
            }}>
            <span className="binding" aria-hidden><i>{String(p.order).padStart(2,'0')}</i><strong>{lang==='zh'?p.spine:p.spineEn}</strong><Motif slug={p.slug} /></span>
            <BookCover project={p}/>
          </Link>)}
        </div>
      </div>
      <p className="shelf-hint">{lang==='zh'?'左右滑动选书，轻点封面打开画布':'Swipe to browse. Tap a cover to open.'}</p>
      <div className="book-note">
        <div className="book-browse">
          <button aria-label={t.prev} onClick={() => browse(selected-1)}>←</button>
          <span>{String(selected+1).padStart(2,'0')} / {String(projects.length).padStart(2,'0')}</span>
          <button aria-label={t.next} onClick={() => browse(selected+1)}>→</button>
        </div>
        <div key={current.slug} className="book-caption" aria-live="polite">
          <Link prefetch={false} href={projectHref(current)} onNavigate={()=>change('shelf',selected)}>{title(current)}</Link>
          <p>{lang==='zh'?current.description:current.descriptionEn}</p>
        </div>
        <Link className="side-link" prefetch={false} href={projectHref(current)} onNavigate={()=>change('shelf',selected)}>{t.open} ↗</Link>
      </div>
    </>}
  </main>;
}
