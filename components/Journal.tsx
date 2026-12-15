'use client';

import Link from 'next/link';
import type { Post } from '@/lib/content';
import { useUiPrefs } from './UiPrefs';
import { Motif } from './BookArt';
import Landmark from './Landmark';
import { CloudStudy, MarketStudy } from './FieldNotes';

type Summary = Omit<Post,'body'|'bodyEn'>;

function Vignette({ post }: { post: Summary }) {
  return <div className="vignette" aria-hidden style={post.cover ? { backgroundImage:`url(${JSON.stringify(post.cover)})` } : undefined}>
    {!post.cover && <Motif slug={post.related || 'llm-literature-recommendation'} />}
  </div>;
}

export function Journal({ posts }: { posts: Summary[] }) {
  const { lang,t } = useUiPrefs();
  return <main id="main" tabIndex={-1} className="journal">
    <header className="journal-heading">
      <div><h1 className="page-title">{t.nav.blog}</h1>
        <p>{lang==='zh'?'写下做产品和研究时，值得多看一眼的问题。':'Notes on the questions I keep coming back to while building products and doing research.'}</p>
      </div>
      <div className="journal-stamp" aria-hidden><div className="stamp"><Landmark id="blog"/></div></div>
    </header>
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

export function JournalEntry({ post, html, book, next }: { post: Summary; html: { zh: string; en: string }; book?: { zh: string; en: string }; next?: Pick<Post,'slug'|'title'|'titleEn'> }) {
  const { lang,t } = useUiPrefs();
  return <main id="main" tabIndex={-1} className="entry">
    <Link href="/blog" className="side-link">← {t.nav.blog}</Link>
    <article>
      <header><Vignette post={post} /><time dateTime={post.date}>{post.date.replaceAll('-','.')}</time>
        <h1>{lang==='zh'?post.title:post.titleEn}</h1>
      </header>
      <div className="prose" dangerouslySetInnerHTML={{__html:html[lang]}} />
      {post.interactive==='market' && <MarketStudy/>}
      {post.interactive==='clouds' && <CloudStudy/>}
    </article>
    <nav className="article-links" aria-label={lang==='zh'?'继续阅读':'Keep reading'}>
      {book && <Link href={`/projects/${post.related}`}><small>{t.open} ↗</small>{book[lang]}</Link>}
      {next && <Link href={`/blog/${next.slug}`}><small>{lang==='zh'?'下一篇':'Next post'} →</small>{lang==='zh'?next.title:next.titleEn}</Link>}
    </nav>
  </main>;
}
