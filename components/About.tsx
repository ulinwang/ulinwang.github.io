'use client';

import Link from 'next/link';
import { useUiPrefs } from './UiPrefs';
import { useEffect, useRef, useState } from 'react';
import Landmark from './Landmark';
import type { SiteAbout } from '@/lib/content';

export default function About({ body, bodyEn, email, github, xhs }: SiteAbout) {
  const { t, lang } = useUiPrefs();
  const [result,setResult]=useState<'copied'|'select'|null>(null);
  const address=useRef<HTMLSpanElement>(null);
  const zh=lang==='zh';
  useEffect(()=>{
    if (!result) return;
    const timeout=window.setTimeout(()=>setResult(null),3600);
    return ()=>clearTimeout(timeout);
  },[result]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setResult('copied');
    } catch {
      if (!address.current) return;
      const selection=window.getSelection();
      selection?.selectAllChildren(address.current);
      setResult('select');
    }
  }
  return <main id="main" tabIndex={-1} className="contact">
    <div className="letter">
      <div className="postage stamp" aria-hidden><Landmark id="about"/></div>
      <svg className="postmark" viewBox="0 0 220 110" aria-hidden stroke="currentColor" fill="none" strokeWidth="1.7">
        <circle cx="52" cy="55" r="48"/><circle cx="52" cy="55" r="42"/>
        {[30,40,50,60,70].map(y => <path key={y} d={`M85 ${y}q16-9 32 0t32 0t32 0t32 0`}/>)}
        <path d="M22 51h60M22 61h60"/><text x="52" y="42" fill="currentColor" stroke="none" fontSize="14" textAnchor="middle">{new Date().getFullYear()}</text>
      </svg>
      <h1 className="page-title">{lang==='zh'?'给我写信':'Get in touch'}</h1>
      <div className="prose" dangerouslySetInnerHTML={{ __html:lang==='zh'?body:bodyEn }}/>
      <a className="address" href={`mailto:${email}`} data-pointer="open"><span ref={address}>{email}</span> ↗</a>
      <div className="copy-line"><button onClick={copy}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><rect x="7" y="7" width="10" height="11" rx="2"/><path d="M4 13H3V2h10v2"/></svg>
        {zh?'复制邮箱':'Copy email'}</button>
        <span role="status">{result==='copied'?(zh?'邮箱已复制':'Email copied'):result==='select'?(zh?'请手动复制选中的地址':'Copy the selected address manually'):''}</span>
      </div>
      <div className="contact-links">
        <a href={github} target="_blank" rel="noreferrer">GitHub ↗</a>
        {xhs && <a href={xhs} target="_blank" rel="noreferrer">{lang==='zh'?'小红书':'Rednote'} ↗</a>}
        <Link href="/world">← {t.back}</Link>
      </div>
    </div>
  </main>;
}
