'use client';

import Link from 'next/link';
import { useUiPrefs } from '@/components/UiPrefs';
import Landscape from '@/components/Landscape';

export default function MissingPage() {
  const { lang, t } = useUiPrefs();
  return <main id="main" tabIndex={-1} className="missing-page">
    <Landscape />
    <div>
      <p>404</p>
      <h1 className="page-title">{lang==='zh'?'这条小路到头了':'End of the trail'}</h1>
      <p>{lang==='zh'?'没有找到这个页面。可以回岛上看看，或直接去书屋。':'This page could not be found. Return to the island or head straight to the library.'}</p>
      <nav><Link className="side-link" href="/world">← {t.back}</Link><Link className="side-link" href="/projects">{t.nav.projects} ↗</Link></nav>
    </div>
  </main>;
}
