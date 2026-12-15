'use client';

import { useUiPrefs } from './UiPrefs';
import Landmark from './Landmark';

export default function Intro({ htmlZh, htmlEn, resume }: { htmlZh: string; htmlEn: string; resume: string }) {
  const { lang, t } = useUiPrefs();
  return <section className="profile-opening">
    <div>
      <h1 className="page-title">{t.nav.intro}</h1>
      <nav aria-label={t.nav.intro} className="profile-nav">
        <a href="#experience">{t.experience} ↓</a>
        <a href="#education">{t.education} ↓</a>
      </nav>
      <div className="prose" dangerouslySetInnerHTML={{ __html: lang==='zh' ? htmlZh : htmlEn }} />
      {resume && <a className="resume-link" href={resume} download="Youlin-Wang-CV-ZH.pdf" type="application/pdf" hrefLang="zh-CN">
        <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
        {lang==='zh'?'下载简历':'Download CV'}<small>{lang==='zh'?'中文 PDF':'PDF in Chinese'}</small>
      </a>}
    </div>
    <div className="profile-illustration" aria-hidden><div className="stamp"><Landmark id="intro"/></div></div>
  </section>;
}
