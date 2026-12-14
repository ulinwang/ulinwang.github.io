'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLayoutEffect, useRef, useState } from 'react';
import { libraryPath, libraryView } from '@/lib/library';
import type { ProjectMeta, projectSheets } from '@/lib/content';
import { useUiPrefs } from './UiPrefs';
import { BookCover } from './BookArt';
import CanvasBoard from './CanvasBoard';

export default function ProjectDetail({ project, sheets, related }: {
  project: ProjectMeta;
  sheets: Record<'zh' | 'en', Awaited<ReturnType<typeof projectSheets>>>;
  related?: ProjectMeta;
}) {
  const { t, lang } = useUiPrefs();
  const [reading, setReading] = useState(false);
  const en = lang==='en';
  const title = en?project.titleEn:project.title;
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const photos = sheets[lang].flatMap(sheet => sheet.photo ? [sheet.photo] : []);
  const image = active===null ? null : photos[active];
  const turn = (step: number) => setActive(i => i===null ? null : (i+step+photos.length)%photos.length);
  const [origin, setOrigin] = useState({ view:libraryView(null), series:project.series });
  useLayoutEffect(() => {
    const params = new URLSearchParams(location.search);
    setOrigin({ view:libraryView(params.get('from')), series:!params.has('from') || params.get('collection')==='1' ? project.series : '' });
  },[project.series]);
  const shelf = libraryPath(origin.series,origin.view,project.slug);
  const back = origin.view==='discover' ? (en?'Back to Discover':'返回发现') : origin.view==='index' ? (en?'Back to index':'返回目录') : t.shelf;
  const contents = <>
    <div className="paper-cover"><BookCover project={project}/></div>
    <div className="paper-title">
      <h1>{title}</h1>
      <p>{en?project.descriptionEn:project.description}</p>
      <small>{(en?project.tagsEn:project.tags).join('　/　')}</small>
      {project.link && <a href={project.link} target="_blank" rel="noreferrer">{t.source} ↗</a>}
      {related && <Link href={`/projects/${related.slug}`}>{en?'Related work':'关联项目'} · {en?related.spineEn:related.spine} →</Link>}
    </div>
    {sheets[lang].map(({ html, photo },i) => <section key={i} className="paper-section" data-pointer={photo && !reading?'open':undefined}>
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      {photo ? <button className="image-expand" data-preview aria-haspopup="dialog"
        aria-label={`${en?'Enlarge':'放大查看'} ${photo.caption}`} onClick={() => {
          setActive(photos.indexOf(photo));
          dialog.current?.showModal();
        }}>
        {photo.caption || (en?'View image':'查看图片')} <span aria-hidden>↗</span>
      </button> : <span className="folio">{String(i+1).padStart(2,'0')}</span>}
    </section>)}
  </>;
  return <main className={reading?'reader':'canvas-page'} data-tone={project.tone}>
    <div className="project-top">
      <Link href={shelf}>← {back}</Link>
      <span>{en?project.spineEn:project.spine}</span>
      <button onClick={() => { setReading(!reading); window.scrollTo(0,0); }}>{reading?t.canvas:t.read}</button>
    </div>
    {reading ? <article className="reading-paper">{contents}</article> : <CanvasBoard key={project.slug}>{contents}</CanvasBoard>}
    {photos.length>0 && <dialog className="photo-viewer" ref={dialog} aria-label={en?'Project images':'作品图片'}
      onClose={() => setActive(null)} onKeyDown={e => {
        if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
          e.preventDefault();
          turn(e.key==='ArrowLeft'?-1:1);
        }
      }} onClick={e => { if (e.target===e.currentTarget) dialog.current?.close(); }}>
      <div className="photo-toolbar">
        <output>{(active ?? 0)+1} / {photos.length}</output>
        {image && <a href={image.src} target="_blank" rel="noreferrer">{en?'Full size':'查看原图'} ↗</a>}
        <button aria-label={en?'Close':'关闭'} onClick={() => dialog.current?.close()}>×</button>
      </div>
      {image && <>
        <a className="photo-frame" href={image.src} target="_blank" rel="noreferrer">
          <Image key={image.src} src={image.src} alt={image.caption} unoptimized fill loading="eager" />
        </a>
        <div className="photo-caption">
          {photos.length>1 && <button aria-label={t.prev} onClick={() => turn(-1)}>←</button>}
          <p aria-live="polite">{image.caption}</p>
          {photos.length>1 && <button aria-label={t.next} onClick={() => turn(1)}>→</button>}
        </div>
      </>}
    </dialog>}
  </main>;
}
