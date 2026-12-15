'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import type { projectSheets } from '@/lib/content';
import { useUiPrefs } from './UiPrefs';

type Photo = NonNullable<Awaited<ReturnType<typeof projectSheets>>[number]['photo']>;

export function photoAnchor(image: Photo, rect: DOMRect, x?: number, y?: number) {
  const center={ x:.5, y:.5 };
  if (x===undefined || y===undefined || !rect.width || !rect.height) return center;
  const scale=Math.min(rect.width/image.width,rect.height/image.height);
  const u=.5+(x-rect.left-rect.width/2)/(image.width*scale);
  const v=.5+(y-rect.top-rect.height/2)/(image.height*scale);
  return u<0 || u>1 || v<0 || v>1 ? center : { x:u, y:v };
}

export default function ProjectViewer({ photos, start, onDismiss }: {
  photos: Photo[];
  start: number;
  onDismiss: (index: number) => void;
}) {
  const { lang, t } = useUiPrefs();
  const en = lang==='en';
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const point = useRef({ x:.5, y:.5 });
  const drag = useRef<{ id:number; x:number; y:number; left:number; top:number } | null>(null);
  const swipe = useRef<{ x:number; y:number } | null>(null);
  const moved = useRef(false);
  const [index, setIndex] = useState(start);
  const [zoomed, setZoomed] = useState(false);
  const [loaded, setLoaded] = useState('');
  const [failed, setFailed] = useState('');
  const image = photos[index];
  const zoomLabel = zoomed ? (en?'Fit image':'适应窗口') : (en?'Actual size':'原尺寸查看');
  useLayoutEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);
  useLayoutEffect(() => {
    const area=frame.current!;
    area.scrollLeft=zoomed ? image.width*point.current.x-area.clientWidth/2 : 0;
    area.scrollTop=zoomed ? image.height*point.current.y-area.clientHeight/2 : 0;
  }, [zoomed,image.width,image.height]);
  function turn(step:number) {
    if (photos.length===1) return;
    drag.current=swipe.current=null;
    setZoomed(false);
    setIndex(i => (i+step+photos.length)%photos.length);
  }
  function toggleZoom(x?:number, y?:number) {
    if (loaded!==image.src || failed===image.src) return;
    point.current=photoAnchor(image,frame.current!.getBoundingClientRect(),x,y);
    setZoomed(!zoomed);
  }
  return <dialog className="photo-viewer" ref={dialog} aria-label={en?'Project images':'作品图片'}
    onClose={() => onDismiss(index)} onKeyDown={e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
        if (zoomed && frame.current?.contains(e.target as Node)) return;
        e.preventDefault();
        turn(e.key==='ArrowLeft'?-1:1);
      }
    }} onClick={e => { if (e.target===e.currentTarget) dialog.current?.close(); }}>
    <div className="photo-toolbar">
      <output>{index+1} / {photos.length}</output>
      <button className="photo-scale" aria-label={zoomLabel} title={zoomLabel} aria-pressed={zoomed}
        disabled={loaded!==image.src || failed===image.src} onClick={() => toggleZoom()}>{zoomed?(en?'Fit':'适应'):'1:1'}</button>
      <a href={image.src} target="_blank" rel="noreferrer">{en?'Open original':'查看原图'} ↗</a>
      <button aria-label={en?'Close':'关闭'} onClick={() => dialog.current?.close()}>×</button>
    </div>
    <div className="photo-frame" ref={frame} data-zoomed={zoomed || undefined} aria-busy={loaded!==image.src && failed!==image.src}
      onTouchStart={e => {
        const p=e.touches[0];
        swipe.current=!zoomed && e.touches.length===1 ? {x:p.clientX,y:p.clientY} : null;
      }} onTouchCancel={() => { swipe.current=null; }} onTouchEnd={e => {
        const start=swipe.current;
        swipe.current=null;
        if (!start || e.touches.length || (window.visualViewport?.scale ?? 1)>1) return;
        const dx=e.changedTouches[0].clientX-start.x, dy=e.changedTouches[0].clientY-start.y;
        if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.4) {
          moved.current=true;
          turn(dx<0?1:-1);
        }
      }}>
      {failed===image.src ? <p role="status">{en?'Could not load the image. Try opening the original.':'图片加载失败，请尝试查看原图。'}</p> :
        <button className="photo-stage" style={zoomed?{width:image.width,height:image.height}:undefined}
          aria-label={`${zoomLabel} ${image.caption}`} aria-pressed={zoomed}
          onPointerDown={e => {
            moved.current=false;
            if (!zoomed || e.pointerType!=='mouse' || e.button!==0) return;
            const area=frame.current!;
            drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,left:area.scrollLeft,top:area.scrollTop};
            e.currentTarget.setPointerCapture(e.pointerId);
          }} onPointerMove={e => {
            const from=drag.current;
            if (!from || from.id!==e.pointerId) return;
            const dx=e.clientX-from.x, dy=e.clientY-from.y;
            if (!moved.current && Math.hypot(dx,dy)<4) return;
            moved.current=true;
            frame.current!.scrollTo(from.left-dx,from.top-dy);
          }} onLostPointerCapture={() => { drag.current=null; }}
          onClick={e => {
            if (!e.detail) toggleZoom();
            else if (!moved.current && (window.visualViewport?.scale ?? 1)<=1) toggleZoom(e.clientX,e.clientY);
          }}>
          <Image key={image.src} src={image.src} alt={image.caption} unoptimized width={image.width} height={image.height} loading="eager" draggable={false}
            onLoad={() => setLoaded(image.src)} onError={() => { setZoomed(false); setFailed(image.src); }} />
        </button>}
    </div>
    <div className="photo-caption">
      {photos.length>1 && <button aria-label={t.prev} onClick={() => turn(-1)}>←</button>}
      <p aria-live="polite">{image.caption}</p>
      {photos.length>1 && <button aria-label={t.next} onClick={() => turn(1)}>→</button>}
    </div>
  </dialog>;
}
