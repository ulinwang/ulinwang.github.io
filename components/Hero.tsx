'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useEntrance } from './IslandEntrance';
import type { Exhibit } from '@/lib/islandExhibit';
import type { Island } from '@/lib/island';
import { useUiPrefs } from './UiPrefs';
import Landscape from './Landscape';
import Landmark from './Landmark';

function LocalTime({ location }: { location: string }) {
  const [time, setTime] = useState('');
  useEffect(() => {
    const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Shanghai', timeStyle: 'medium' });
    const update = () => setTime(clock.format(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  const [hours, minutes] = time.split(':').map(Number);
  return <span className="local-time">
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
      <circle cx="12" cy="12" r="11" fill="var(--mint)" />
      <g stroke="var(--on-mint)" strokeWidth="1.7" strokeLinecap="round">
        <path d="M12 12V7" transform={`rotate(${time ? hours*30+minutes/2 : 0} 12 12)`} />
        <path d="M12 12V4" transform={`rotate(${time ? minutes*6 : 0} 12 12)`} />
      </g>
    </svg>
    {location} <time dateTime={time || undefined}>{time || 'UTC+8'}</time>
  </span>;
}

export default function Hero({ island }: { island: Island }) {
  const { lang, t, theme, visited, setGuideOpen } = useUiPrefs();
  const copy = island[lang];
  const stage = useRef<HTMLSpanElement>(null);
  const entrance = useEntrance();
  const [fallback, setFallback] = useState(false);
  const [departing, setDeparting] = useState(false);
  const router = useRouter();
  const enter = (event: { preventDefault: () => void }) => {
    if (fallback || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    setDeparting(true);
  };
  useEffect(() => {
    if (!departing) return;
    void import('@/lib/islandScene').catch(() => {});
    const delay = window.setTimeout(() => router.push('/world'),240);
    return () => window.clearTimeout(delay);
  },[departing,router]);
  useLayoutEffect(() => {
    let cancelled = false;
    let model: Exhibit | undefined;
    const host = stage.current!;
    const failed = () => {
      model?.dispose();
      model = undefined;
      if (!cancelled) setFallback(true);
    };
    setFallback(false);
    entrance.current?.dispose();
    entrance.current = null;
    import('@/lib/islandExhibit').then(({ mountExhibit }) => {
      if (cancelled) return;
      model = mountExhibit(host,theme==='dark');
      model.renderer.domElement.addEventListener('webglcontextlost',failed);
    }).catch(failed);
    return () => {
      cancelled = true;
      if (!model) return;
      model.renderer.domElement.removeEventListener('webglcontextlost',failed);
      model.stop();
      entrance.current = model;
    };
  },[theme,entrance]);
  return <main id="main" tabIndex={-1} className="landing" data-departing={departing || undefined}>
    <div className="identity">
      <h1 key={copy.name} aria-label={copy.name} style={{ '--letters': Array.from(copy.name).length } as React.CSSProperties}>
        {Array.from(copy.name).map((char, i) => <span aria-hidden key={i} style={{ animationDelay: `${i * .065}s` }}>{char}</span>)}
      </h1>
      <p>{copy.role}</p>
      <div className="gate-links">
        <Link className="enter" href="/world" onNavigate={enter} data-magnet>{copy.enter}<span aria-hidden>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 12h17m-7-7 7 7-7 7" /></svg>
        </span></Link>
        <Link className="side-link" href="/projects">{lang === 'zh' ? '直接看作品' : t.nav.projects} <span aria-hidden>↗</span></Link>
      </div>
    </div>
    <Link className="moongate" href="/world" onNavigate={enter} aria-label={lang==='zh' ? `展开${copy.title}` : `Unfold ${copy.title}`} data-pointer="open">
      <span ref={stage} className="exhibit" aria-hidden />
      {fallback ? <Landscape /> : <span className="exhibit-poster" aria-hidden><span className="stamp"><Landmark id="projects"/></span></span>}
      <span className="exhibit-caption" aria-hidden>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M8 3H3v5m9-5h5v5M3 12v5h5m9-5v5h-5"/><circle cx="10" cy="10" r="2" fill="currentColor" stroke="none"/></svg>
        {lang==='zh' ? `点击展开${copy.title}` : `Unfold ${copy.title}`}
      </span>
    </Link>
    <div className="landing-foot">
      <LocalTime location={copy.location} />
      <button type="button" className="guide-shortcut" aria-haspopup="dialog" onClick={() => setGuideOpen(true)}>
        <span aria-hidden>{Array.from({ length: 4 }, (_, i) => <i key={i} data-filled={i<visited.length || undefined}/>)}</span>
        {lang==='zh'?'游岛手册':'Island guide'} <span className="sr-only">{visited.length}/4</span> ↗
      </button>
    </div>
  </main>;
}
