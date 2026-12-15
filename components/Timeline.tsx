'use client';

import { useUiPrefs } from './UiPrefs';

interface Entry {
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  period: string;
  zh: string;
  en: string;
}

export default function Timeline({ section, entries }: { section: 'experience' | 'education'; entries: Entry[] }) {
  const { lang, t } = useUiPrefs();
  return <section className="history" id={section}>
    <h2>{t[section]}</h2>
    <div>{entries.map(item => <article key={item.period+item.title}>
      <div><p>{item.period}</p><h3>{lang==='zh' ? item.title : item.titleEn}</h3>
      <h4>{lang==='zh' ? item.subtitle : item.subtitleEn}</h4></div>
      <div className="prose" dangerouslySetInnerHTML={{ __html:item[lang] }} />
    </article>)}</div>
  </section>;
}
