'use client';

import Link from 'next/link';
import type { Post } from '@/lib/content';
import { useUiPrefs } from './UiPrefs';
import { Motif } from './BookArt';

type Summary = Omit<Post,'body'|'bodyEn'>;

function Vignette({ post }: { post: Summary }) {
  return <div className="vignette" aria-hidden style={post.cover ? { backgroundImage:`url(${JSON.stringify(post.cover)})` } : undefined}>
    {!post.cover && <Motif slug={post.related || 'llm-literature-recommendation'} />}
  </div>;
}

export function Journal({ posts }: { posts: Summary[] }) {
  const { lang,t } = useUiPrefs();
  return <main className="journal">
    <h1 className="page-title">{t.nav.blog}</h1>
    {posts.length===0 && <p>{lang==='zh'?'还没有公开的文章。':'No published posts yet.'}</p>}
    <ol>{posts.map(post => <li key={post.slug}>
      <Link href={`/blog/${post.slug}`}>
        <time dateTime={post.date}>{post.date.replaceAll('-','.')}</time>
        <div><h2>{lang==='zh'?post.title:post.titleEn}</h2><p>{lang==='zh'?post.description:post.descriptionEn}</p></div>
        <Vignette post={post} />
        <span aria-hidden>↗</span>
      </Link>
    </li>)}</ol>
  </main>;
}

export function JournalEntry({ post, html, book }: { post: Summary; html: { zh: string; en: string }; book?: { zh: string; en: string } }) {
  const { lang,t } = useUiPrefs();
  return <main className="entry">
    <Link href="/blog" className="side-link">← {t.nav.blog}</Link>
    <article>
      <header><Vignette post={post} /><time dateTime={post.date}>{post.date.replaceAll('-','.')}</time>
        <h1>{lang==='zh'?post.title:post.titleEn}</h1>
      </header>
      <div className="prose" dangerouslySetInnerHTML={{__html:html[lang]}} />
    </article>
    {book && <Link className="side-link" href={`/projects/${post.related}`}>{t.open} · {book[lang]} →</Link>}
  </main>;
}
