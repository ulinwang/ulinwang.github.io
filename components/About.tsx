'use client';

import Link from 'next/link';
import { useUiPrefs } from './UiPrefs';
import { Mark } from './Navbar';
import type { SiteAbout } from '@/lib/content';

export default function About({ body, bodyEn, email, github, xhs }: SiteAbout) {
  const { t, lang } = useUiPrefs();
  return <main className="contact">
    <div className="letter">
      <div className="postage" aria-hidden><Mark /><span>友 林</span></div>
      <svg className="postmark" viewBox="0 0 220 110" aria-hidden stroke="currentColor" fill="none" strokeWidth="1.7">
        <circle cx="52" cy="55" r="48"/><circle cx="52" cy="55" r="42"/>
        {[30,40,50,60,70].map(y => <path key={y} d={`M85 ${y}q16-9 32 0t32 0t32 0t32 0`}/>)}
        <path d="M22 51h60M22 61h60"/><text x="52" y="42" fill="currentColor" stroke="none" fontSize="14" textAnchor="middle">2026</text>
      </svg>
      <h1 className="page-title">{lang==='zh'?'给我写信':'Get in touch'}</h1>
      <div className="prose" dangerouslySetInnerHTML={{ __html:lang==='zh'?body:bodyEn }}/>
      <a className="address" href={`mailto:${email}`} data-pointer="open">{email} ↗</a>
      <div className="contact-links">
        <a href={github} target="_blank" rel="noreferrer">GitHub ↗</a>
        {xhs && <a href={xhs} target="_blank" rel="noreferrer">{lang==='zh'?'小红书':'Rednote'} ↗</a>}
        <Link href="/world">← {t.back}</Link>
      </div>
    </div>
  </main>;
}
