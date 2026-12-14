'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUiPrefs } from './UiPrefs';
import type { SiteAbout } from '@/lib/content';

export default function Footer({ github, email, xhs }: Pick<SiteAbout, 'github' | 'email' | 'xhs'>) {
  const { lang, t } = useUiPrefs();
  const path = usePathname();
  if (['/', '/world', '/about'].includes(path) || /^\/projects\/[^/]+$/.test(path)) return null;
  return <footer className="colophon">
    <Link href="/world">← {t.back}</Link>
    <a href={github} rel="noreferrer" target="_blank">GitHub ↗</a>
    {xhs && <a href={xhs} rel="noreferrer" target="_blank">{lang === 'zh' ? '小红书' : 'Rednote'} ↗</a>}
    <a href={`mailto:${email}`}>{email}</a>
  </footer>;
}
