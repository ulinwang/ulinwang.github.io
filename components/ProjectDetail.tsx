'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLayoutEffect, useRef, useState } from 'react';
import { libraryPath, libraryView } from '@/lib/library';
import type { ProjectMeta, projectSheets } from '@/lib/content';
import { useUiPrefs } from './UiPrefs';
import { BookCover } from './BookArt';
import CanvasBoard, { type BoardHandle } from './CanvasBoard';
import ProjectViewer from './ProjectViewer';

export default function ProjectDetail({ project, sheets, related, note }: {
  note?: { slug:string; zh:string; en:string };
  project: ProjectMeta;
  sheets: Record<'zh' | 'en', Awaited<ReturnType<typeof projectSheets>>>;
  related?: ProjectMeta;
}) {
  const { t, lang } = useUiPrefs();
  const [reading, setReading] = useState(false);
  const en = lang==='en';
  const title = en?project.titleEn:project.title;
  const board = useRef<BoardHandle>(null);
  const [active, setActive] = useState<number | null>(null);
  const position = useRef<number | null>(null);
  const article = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (!reading || !article.current || position.current===null) return;
    const target=article.current.children[position.current];
    if (target && position.current>1) target.scrollIntoView({block:'center'});
  },[reading]);
  function toggleReading() {
    if (reading && article.current) {
      const nodes=Array.from(article.current.children).slice(0,-1);
      const middle=innerHeight*.48;
      const i=nodes.findIndex((node,i) => i>0 && node.getBoundingClientRect().bottom>middle);
      position.current=window.scrollY<15?null:i<0?nodes.length-1:i;
    }
    window.scrollTo(0,0);
    setReading(!reading);
  }
  const photos = sheets[lang].flatMap((sheet,i) => sheet.photo ? [{ ...sheet.photo, page:i+2 }] : []);
  function dismissViewer(index:number) {
    setActive(null);
    if (index===active) return;
    const page=photos[index].page;
    position.current=page;
    if (!reading) return board.current?.reveal(page);
    const section=article.current?.children[page];
    section?.scrollIntoView({block:'center'});
    section?.querySelector<HTMLButtonElement>('[data-preview]')?.focus({preventScroll:true});
  }
  const [origin, setOrigin] = useState({ view:libraryView(null), series:project.series, island:false });
  useLayoutEffect(() => {
    const params = new URLSearchParams(location.search);
    setOrigin({ view:libraryView(params.get('from')), series:!params.has('from') || params.get('collection')==='1' ? project.series : '', island:params.get('from')==='world' });
  },[project.series]);
  const shelf = origin.island ? '/world' : libraryPath(origin.series,origin.view,project.slug);
  const back = origin.island ? (en?'Back to the island':'返回小岛') : origin.view==='discover' ? (en?'Back to Discover':'返回发现') : origin.view==='index' ? (en?'Back to index':'返回目录') : t.shelf;
  const contents = <>
    <div className="paper-cover"><BookCover project={project}/></div>
    <div className="paper-title">
      <h1>{title}</h1>
      <p>{en?project.descriptionEn:project.description}</p>
      <small>{(en?project.tagsEn:project.tags).join('　/　')}</small>
      {project.link && <a href={project.link} target="_blank" rel="noreferrer">{t.source} ↗</a>}
      {related && <Link href={`/projects/${related.slug}`}>{en?'Related work':'关联项目'} · {en?related.spineEn:related.spine} →</Link>}
      {note && <Link href={`/blog/${note.slug}`}>{en?'Field note':'项目笔记'} · {note[lang]} →</Link>}
    </div>
    {sheets[lang].map(({ html, photo },i) => <section key={i} className="paper-section" data-pointer={photo && !reading?'open':undefined}>
      {photo ? <div className="prose"><Image src={photo.src} width={photo.width} height={photo.height} alt={photo.caption}
        sizes={reading?'(max-width: 800px) 90vw, 740px':'(max-width: 740px) 90vw, 500px'} draggable={false}/></div> :
        <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />}
      {photo ? <button className="image-expand" data-preview aria-haspopup="dialog"
        aria-label={`${en?'Enlarge':'放大查看'} ${photo.caption}`} onClick={() => {
          position.current=i+2;
          setActive(photos.findIndex(item => item.page===i+2));
        }}>
        {photo.caption || (en?'View image':'查看图片')} <span aria-hidden>↗</span>
      </button> : <span className="folio">{String(i+1).padStart(2,'0')}</span>}
    </section>)}
  </>;
  return <main id="main" tabIndex={-1} className={reading?'reader':'canvas-page'} data-tone={project.tone}>
    <div className="project-top">
      <Link href={shelf}>← {back}</Link>
      <span>{en?project.spineEn:project.spine}</span>
      <button onClick={toggleReading}>{reading?t.canvas:t.read}</button>
    </div>
    {reading ? <article className="reading-paper" ref={article}>{contents}
      <nav className="reading-end" aria-label={en?'Keep exploring':'继续浏览'}><Link className="side-link" href={shelf}>← {back}</Link>
        {related && <Link className="side-link" href={`/projects/${related.slug}`}>{en?related.spineEn:related.spine} →</Link>}
      </nav>
    </article> : <CanvasBoard key={project.slug} ref={board} page={position}>{contents}</CanvasBoard>}
    {active!==null && <ProjectViewer photos={photos} start={active} onDismiss={dismissViewer}/>}
  </main>;
}
