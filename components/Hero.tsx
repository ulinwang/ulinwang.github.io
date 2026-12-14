'use client';

import Link from 'next/link';
import { useRef } from 'react';
import type { Island } from '@/lib/island';
import { useUiPrefs } from './UiPrefs';
import Landscape from './Landscape';

export default function Hero({ island }: { island: Island }) {
  const { lang, t } = useUiPrefs();
  const copy = island[lang];
  const main = useRef<HTMLElement>(null);
  return <main className="landing" ref={main} onPointerMove={e => {
    if (e.pointerType !== 'mouse') return;
    main.current?.style.setProperty('--mx', String((e.clientX / innerWidth - 0.5) * 2));
    main.current?.style.setProperty('--my', String((e.clientY / innerHeight - 0.5) * 2));
  }}>
    <div className="identity">
      <h1 aria-label={copy.name}>{Array.from(copy.name).map((char, i) => <span aria-hidden key={i} style={{ animationDelay: `${0.08 * i}s` }}>{char}</span>)}<i aria-hidden>友<br />林</i></h1>
      <p>{copy.role}</p>
      <div className="gate-links">
        <Link className="enter" href="/world" data-magnet>{copy.enter}<span aria-hidden>→</span></Link>
        <Link className="side-link" href="/projects">{lang === 'zh' ? '直接看作品' : t.nav.projects} ↗</Link>
      </div>
    </div>
    <Link className="moongate" href="/world" aria-label={copy.enter} data-pointer="open" tabIndex={-1}><Landscape /></Link>
    <div className="landing-foot"><span><b aria-hidden>◉</b>{copy.location}　UTC+8</span><span>{lang === 'zh' ? '个人作品集' : 'Portfolio'}　© {new Date().getFullYear()}</span></div>
  </main>;
}
