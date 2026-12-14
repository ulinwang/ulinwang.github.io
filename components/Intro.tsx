'use client';

import { useUiPrefs } from './UiPrefs';
import Landscape from './Landscape';

export default function Intro({ htmlZh, htmlEn }: { htmlZh: string; htmlEn: string }) {
  const { lang, t } = useUiPrefs();
  return <section className="profile-opening">
    <div>
      <h1 className="page-title">{t.nav.intro}</h1>
      <div className="prose" dangerouslySetInnerHTML={{ __html: lang==='zh' ? htmlZh : htmlEn }} />
    </div>
    <div className="profile-illustration"><Landscape /></div>
  </section>;
}
