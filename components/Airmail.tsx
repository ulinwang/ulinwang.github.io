'use client';

import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { PlaceIcon } from './IslandMap';
import { useUiPrefs } from './UiPrefs';
import type { mountIsland } from '@/lib/islandScene';
import type { Character } from '@/lib/characters';
import type { IslandCopy } from '@/lib/island';
import type { Letter } from '@/lib/islandLetters';
import { imprints, printPostcard } from '@/lib/islandPostcard';

type Props = {
  scene: RefObject<ReturnType<typeof mountIsland> | null>;
  labels: IslandCopy;
  character: Character;
  flying: boolean;
  letters: Letter[];
  found: string[];
  delivery: Letter | null;
  dismiss: () => void;
  replay: () => void;
};

function Stamp({ letter }: { letter: Letter }) {
  return <svg className="air-stamp" viewBox="0 0 44 53" fill="none" aria-hidden>
    <rect x="1.5" y="1.5" width="41" height="50" fill={letter.ink} stroke={letter.ink} strokeWidth="3" strokeDasharray="2.6 3"/>
    <rect x="5.5" y="6" width="33" height="41" stroke="currentColor" opacity=".66"/>
    <path d={imprints[letter.mark]} transform="translate(7 9) scale(1.25)" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M14 41h16" stroke="currentColor" strokeWidth="1.5"/>
  </svg>;
}

function Camera() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden><path d="M4 6.5h3.5L9 4h6l1.5 2.5H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>;
}

function Preview({ image, zh, close }: { image: HTMLCanvasElement; zh: boolean; close: ()=>void }) {
  const holder=useRef<HTMLDivElement>(null);
  const [url,setUrl]=useState('');
  useLayoutEffect(()=>{
    const box=holder.current!;
    box.replaceChildren(image);
    let active=true, link='';
    image.toBlob(blob=>{
      if (!active) return;
      link=blob?URL.createObjectURL(blob):image.toDataURL('image/png');
      setUrl(link);
    },'image/png');
    return ()=>{
      active=false;
      if (link) URL.revokeObjectURL(link);
      box.replaceChildren();
    };
  },[image]);
  return <section className="postcard-sheet">
    <div ref={holder} role="img" aria-label={zh?'用当前视角拍下的小岛明信片':'A postcard of your current island view'}/>
    <footer>
      <button onClick={close}>{zh?'重新取景':'Reframe'}</button>
      <a download={`youlin-island-${Date.now()}.png`} href={url || undefined} aria-disabled={!url}>{url?(zh?'保存明信片':'Save postcard'):(zh?'正在冲印…':'Printing…')} <span>↓</span></a>
    </footer>
  </section>;
}

export default function Airmail({ scene, labels, character, flying, letters, found, delivery, dismiss, replay }: Props) {
  const {lang}=useUiPrefs();
  const zh=lang==='zh';
  const [sound,setSound]=useState(false);
  const [error,setError]=useState('');
  const [view,setView]=useState<'letters' | HTMLCanvasElement | null>(null);
  const panel=useRef<HTMLDialogElement>(null);
  const notice=useRef<HTMLElement>(null);
  const inbox=useRef<HTMLButtonElement>(null);
  const camera=useRef<HTMLButtonElement>(null);
  const complete=found.length===letters.length && letters.length>0;
  const mailTitle=zh?'岛上来信':'Island letters';
  const shotTitle=zh?'拍一张明信片':'Make a postcard';
  const soundTitle=sound?(zh?'关闭声音':'Mute sound'):(zh?'开启声音':'Enable sound');
  const flyTitle=flying?(zh?'降落':'Land'):(zh?'纸飞机':'Paper plane');
  const latest=useRef(dismiss);
  const stamps=found.flatMap(slug=>letters.filter(letter=>letter.slug===slug));
  useLayoutEffect(()=>{ latest.current=dismiss; });
  useEffect(()=>{
    if (!delivery) return;
    const id=window.setTimeout(()=>{
      if (!notice.current?.matches(':hover,:focus-within')) latest.current();
    },9000);
    return ()=>window.clearTimeout(id);
  },[delivery]);
  useEffect(()=>{
    if (!error) return;
    const hide=window.setTimeout(()=>setError(''),4000);
    return ()=>window.clearTimeout(hide);
  },[error]);
  useEffect(()=>{
    function shortcut(event: KeyboardEvent) {
      if (event.metaKey || event.altKey || event.ctrlKey || event.repeat || document.querySelector('dialog[open]')) return;
      const trigger=event.code==='KeyL'?inbox:event.code==='KeyP'?camera:null;
      if (trigger?.current) { event.preventDefault(); trigger.current.click(); }
    }
    window.addEventListener('keydown',shortcut);
    return ()=>window.removeEventListener('keydown',shortcut);
  },[]);
  useLayoutEffect(()=>{
    if (!view || !panel.current) return;
    scene.current?.pause(true);
    panel.current.showModal();
  },[view,scene]);
  function close() { panel.current?.close(); }
  function tour() {
    if (!complete) return;
    dismiss();
    close();
    scene.current?.pause(false);
    scene.current?.flyRoute(stamps);
  }
  function photograph() {
    const frame=scene.current?.photograph();
    const image=frame && printPostcard(frame,labels,zh,character,stamps,flying);
    if (!image) { setError(zh?'相机尚未就绪，请稍后再试。':'The camera is warming up. Try again in a moment.'); return; }
    dismiss();
    setView(image);
  }
  const project=(letter: Letter)=>`/projects/${letter.slug}?from=world`;
  const title=(letter: Letter)=>(zh?letter.title:letter.titleEn).split(' — ')[0];
  return <>
    <div className="air-tools" role="group" aria-label={zh?'游岛工具':'Island tools'}>
      {letters.length>0 && <button ref={inbox} aria-label={`${mailTitle} ${found.length}/${letters.length}`} aria-haspopup="dialog" title={`${mailTitle} (L)`} aria-keyshortcuts="L" onClick={()=>{ dismiss(); setView('letters'); }}>
        <PlaceIcon id="about"/><span>{zh?'来信':'Mail'}</span><b>{found.length}/{letters.length}</b>
      </button>}
      <button ref={camera} aria-label={shotTitle} title={`${shotTitle} (P)`} aria-haspopup="dialog" aria-keyshortcuts="P" onClick={photograph}><Camera/></button>
      <button title={soundTitle} aria-label={soundTitle} aria-pressed={sound} onClick={()=>{
        const on=!!scene.current?.toggleSound();
        if (!on && !sound) setError(zh?'当前设备暂不支持音效。':'Sound is unavailable on this device.');
        setSound(on);
      }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden><path d="M3 9h4l5-4v14l-5-4H3z"/><path d={sound?'M16 8q4 4 0 8m3-11q7 7 0 14':'m16 10 5 5m0-5-5 5'}/></svg></button>
    </div>
    <button className="air-launch world-button" title={`${flyTitle} (F)`} aria-label={flying?flyTitle:zh?'驾驶纸飞机':'Fly a paper plane'} aria-keyshortcuts="F" onClick={()=>scene.current?.toggleFlight()}>
      <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden><path d={flying?'M3 20h18M12 3v12M6 9l6 6 6-6':'M2 10 22 3l-6 18-5-7-4 3v-5L2 10ZM7 12 22 3 11 14'}/></svg>
      <span>{flyTitle}</span><kbd>F</kbd>
    </button>
    {error && <div className="air-error" role="status">{error}</div>}
    {delivery && <aside key={delivery.slug} className="air-notice" ref={notice} aria-live="polite">
      <Link href={project(delivery)}><Stamp letter={delivery}/><div>
        <small>{complete?(zh?'来信已集齐':'All letters found'):(zh?`收到第 ${found.length} 封信`:`Letter ${found.length} of ${letters.length}`)}</small>
        <strong>{title(delivery)} <span>↗</span></strong>
        <p>{zh?delivery.description:delivery.descriptionEn}</p>
      </div></Link>
      {complete && <button className="air-reprise" onClick={tour}>{zh?'重飞我的邮路':'Fly my route'} ↗</button>}
      <button className="air-dismiss" aria-label={zh?'收起来信':'Dismiss letter'} onClick={dismiss}>×</button>
    </aside>}
    <dialog className="mail-dialog" ref={panel} aria-label={view==='letters'?mailTitle:shotTitle} data-photo={view && view!=='letters' || undefined}
      onClick={event=>{ if (event.target===panel.current) close(); }}
      onClose={()=>{ setView(null); scene.current?.pause(false); panel.current?.closest('.world')?.querySelector('canvas')?.focus({preventScroll:true}); }}>
      <button className="world-button atlas-close" aria-label={zh?'关闭':'Close'} onClick={close}>×</button>
      {view==='letters'?<section className="air-book">
        <header><h2>{mailTitle}</h2><b>{found.length} / {letters.length}</b></header>
        <p>{complete?(zh?'按收信顺序重飞一遍。开启声音，听每封信的旋律，途中可以随时拍明信片。':'Retrace your route in the order you found the letters. Turn on sound to hear each one, or make a postcard in flight.'):
          (zh?'靠近带翅膀的信封，收下友林的作品。步行或坐纸飞机都可以。':'Find the winged envelopes to discover Youlin’s work. Walk or take the paper plane.')}</p>
        {complete && <button className="air-reprise" onClick={tour}>{zh?'重飞我的邮路':'Fly my route'} ↗</button>}
        <ol>{letters.map(letter=>{
          const read=found.includes(letter.slug);
          const label=read?title(letter):zh?letter.zh:letter.en;
          const content=<><Stamp letter={letter}/><div><strong>{label}</strong>{read && <p>{zh?letter.description:letter.descriptionEn}</p>}</div><span>{read?'↗':flying?(zh?'飞过去':'Fly there'):(zh?'带我去':'Take me')}</span></>;
          return <li key={letter.slug} data-opened={read}>{read?<Link href={project(letter)}>{content}</Link>:
            <button onClick={()=>{
              if (scene.current?.walkTo(letter)) close();
              else { close(); setError(zh?'请在落地后再试一次。':'Try again after landing.'); }
            }}>{content}</button>}</li>;
        })}</ol>
        <footer><Link href="/projects">{zh?'全部作品':'All work'} ↗</Link>{complete?<button onClick={()=>{ replay(); close(); }}>{zh?'再玩一轮':'Play again'} ↻</button>:<span>{zh?'点相机制作明信片':'Use the camera to make a postcard'}</span>}</footer>
      </section>:view && <Preview image={view} zh={zh} close={close}/>}
    </dialog>
  </>;
}
