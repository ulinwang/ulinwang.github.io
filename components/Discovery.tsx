'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLayoutEffect, useRef } from 'react';
import type { ProjectMeta } from '@/lib/content';
import { Motif } from './BookArt';
import { useUiPrefs } from './UiPrefs';

const wrap = (n: number, count: number) => (n%count+count)%count;
const shortest = (n: number, count: number) => wrap(n+count/2,count)-count/2;
const number = (n: number) => String(n).padStart(2,'0');

type Props = {
  projects: ProjectMeta[];
  selected: number;
  select: (index: number) => void;
  href: (project: ProjectMeta) => string;
};

export default function Discovery({ projects, selected, select, href }: Props) {
  const { lang, t } = useUiPrefs();
  const zh = lang==='zh';
  const track = useRef<HTMLDivElement>(null);
  const go = useRef<(n: number) => void>(() => {});
  const initial = useRef(selected);
  const current = projects[selected], count = projects.length;
  const title = (p: ProjectMeta) => zh?p.title:p.titleEn;
  useLayoutEffect(() => {
    const root = track.current!;
    const posters = Array.from(root.querySelectorAll('a'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let position = initial.current, goal = position, frame = 0, last = 0, step = 1;
    let pointer: number | null = null, start = 0, prev = 0, velocity = 0, stamp = 0, dragged = false;
    let wheelEnd = 0;
    const paint = () => {
      posters.forEach((node,i) => {
        const delta = count<5 ? i-position : shortest(i-position,count);
        const distance = Math.abs(delta), edge = Math.min(1,distance);
        const x = Math.sign(delta)*(edge*.86+Math.max(0,distance-1)*.61);
        const y = [-18,16,-15,17][i%4]*edge;
        node.style.transform = `translate3d(${x*100-50}%,${y-50}%,0) scale(${1-.46*edge})`;
        node.style.opacity = String(Math.max(0,Math.min(1,(2.5-distance)*2)));
        node.style.visibility = distance>=2.5?'hidden':'visible';
        node.style.zIndex = String(100-Math.round(distance*20));
      });
    };
    const measure = () => { step = Math.max(1,posters[0].offsetWidth*.86); paint(); };
    const resize = new ResizeObserver(measure);
    resize.observe(root);
    measure();
    const tick = (now: number) => {
      const dt = Math.min(60,now-last);
      last = now;
      position += (goal-position)*(1-Math.exp(-dt/88));
      if (Math.abs(goal-position)<.001 || reduced.matches) position=goal;
      paint();
      frame = position===goal ? 0 : requestAnimationFrame(tick);
    };
    const limit = (n: number) => count<5 ? Math.max(0,Math.min(count-1,n)) : n;
    const settle = (target: number) => {
      goal = limit(Math.round(target));
      select(wrap(goal,count));
      if (!frame) { last=performance.now(); frame=requestAnimationFrame(tick); }
    };
    go.current = i => {
      clearTimeout(wheelEnd);
      wheelEnd=0;
      settle(count<5 ? i : position+shortest(i-position,count));
    };
    const interrupt = () => {
      clearTimeout(wheelEnd);
      wheelEnd=0;
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const down = (e: PointerEvent) => {
      if (e.button!==0 || pointer!==null || count<2) return;
      interrupt();
      pointer=e.pointerId;
      prev=start=e.clientX;
      velocity=0;
      stamp=e.timeStamp;
      dragged=false;
    };
    const move = (e: PointerEvent) => {
      if (pointer!==e.pointerId || (!dragged && Math.abs(e.clientX-start)<6)) return;
      if (!dragged) {
        root.setPointerCapture(pointer);
        root.dataset.pointer='held';
        dragged=true;
      }
      const dx = (prev-e.clientX)/step;
      velocity = velocity*.42+.58*dx/Math.max(8,e.timeStamp-stamp);
      position = limit(position+dx);
      stamp = e.timeStamp;
      prev = e.clientX;
      paint();
    };
    const up = (e: PointerEvent) => {
      if (pointer!==e.pointerId) return;
      pointer=null;
      root.dataset.pointer='drag';
      const flick = !reduced.matches && dragged && e.timeStamp-stamp<95 && e.type==='pointerup' ? Math.max(-1.4,Math.min(1.4,velocity*132)) : 0;
      settle(position+flick);
    };
    const click = (e: MouseEvent) => {
      if (dragged && e.detail) { e.preventDefault(); e.stopPropagation(); }
      dragged=false;
    };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || count<2 || pointer!==null) return;
      const horizontal = Math.abs(e.deltaX)>Math.abs(e.deltaY);
      if (!horizontal && !e.shiftKey) return;
      e.preventDefault();
      if (!horizontal) {
        if (!wheelEnd) settle(goal+Math.sign(e.deltaY));
        clearTimeout(wheelEnd);
        wheelEnd=window.setTimeout(() => { wheelEnd=0; },145);
        return;
      }
      interrupt();
      position=limit(position+e.deltaX/step);
      paint();
      wheelEnd=window.setTimeout(() => { wheelEnd=0; settle(position); },95);
    };
    const listeners = new AbortController();
    const { signal } = listeners;
    root.addEventListener('pointerdown',down,{signal});
    window.addEventListener('pointermove',move,{signal});
    window.addEventListener('pointerup',up,{signal});
    window.addEventListener('pointercancel',up,{signal});
    window.addEventListener('blur',() => {
      if (pointer===null) return;
      pointer=null;
      root.dataset.pointer='drag';
      settle(position);
    },{signal});
    root.addEventListener('click',click,{signal,capture:true});
    root.addEventListener('wheel',wheel,{signal,passive:false});
    return () => { interrupt(); resize.disconnect(); listeners.abort(); };
  },[count,select]);

  return <section className="discovery" aria-label={zh?'发现作品':'Discover projects'} aria-roledescription={zh?'轮播':'carousel'} onKeyDown={e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    go.current(e.key==='Home'?0:e.key==='End'?count-1:selected+(e.key==='ArrowLeft'?-1:1));
    track.current?.focus({preventScroll:true});
  }}>
    <div ref={track} className="discovery-track" data-pointer="drag" tabIndex={0}
      aria-label={zh?'左右拖动或按方向键浏览，回车打开作品':'Drag or use arrow keys to browse, Enter to open'}
      onKeyDown={e => { if (e.key==='Enter' && e.target===e.currentTarget) track.current?.querySelector<HTMLAnchorElement>('[aria-current]')?.click(); }}>
      {projects.map((p,i) => <Link key={p.slug} draggable={false} href={href(p)} prefetch={false} className="poster" data-tone={p.tone}
        aria-label={title(p)} aria-current={i===selected?'true':undefined} tabIndex={-1} data-pointer={i===selected?'open':'link'}
        onNavigate={event => { if (i!==selected) { event.preventDefault(); go.current(i); } }}>
        <span className="poster-art">
          {p.preview ? <>
            {p.spread.map((src,k) => <span className="poster-leaf" key={k}><Image src={src} alt="" fill sizes="(max-width: 800px) 32vw, 20vw" draggable={false}/></span>)}
            <Image src={p.preview} alt="" fill sizes="(max-width: 800px) 70vw, 40vw" draggable={false} />
          </> : <><Motif slug={p.slug}/><strong>{zh?p.spine:p.spineEn}</strong></>}
        </span>
        <span className="poster-code"><span>{number(i+1)}</span>{zh?p.spine:p.spineEn}</span>
      </Link>)}
    </div>
    <div className="discovery-control">
      <div className="book-browse">
        <button aria-label={zh?'上一个作品':'Previous project'} onClick={() => go.current(selected-1)}>←</button>
        <span>{number(selected+1)} / {number(count)}</span>
        <button aria-label={zh?'下一个作品':'Next project'} onClick={() => go.current(selected+1)}>→</button>
      </div>
      <div className="discovery-rail" role="group" aria-label={zh?'快速定位':'Jump to project'}>
        {projects.map((p,i) => <button key={p.slug} data-tone={p.tone} title={title(p)} aria-label={title(p)} aria-pressed={selected===i} onClick={() => go.current(i)}/>)}
      </div>
      <Link className="side-link" href={href(current)}>{t.open} ↗</Link>
    </div>
    <div className="discovery-caption" key={current.slug} aria-live="polite">
      <Link href={href(current)}>{title(current)}</Link>
      <p>{zh?current.description:current.descriptionEn}</p>
    </div>
  </section>;
}
