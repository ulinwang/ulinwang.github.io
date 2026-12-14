'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useEntrance } from './IslandEntrance';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { sites, type Island, type Point, type SiteId } from '@/lib/island';
import type { mountIsland } from '@/lib/islandScene';
import { savedCharacter, rememberCharacter, type Character } from '@/lib/characters';
import CharacterPicker from './CharacterPicker';
import { useUiPrefs } from './UiPrefs';
import IslandMap, { PlaceIcon } from './IslandMap';
import { Mark } from './Navbar';
import Landscape from './Landscape';

function Compass({ zh }: { zh: boolean }) {
  const directions = zh ? ['北','东北','东','东南','南','西南','西','西北'] : ['N','NE','E','SE','S','SW','W','NW'];
  return <div className="world-compass" aria-hidden><div data-bearings="">
    {Array.from({length:17},(_,i) => <span key={i} style={{ left: (i-8)*72 }}>{directions[i%8]}</span>)}
  </div></div>;
}

function Stick({ label, move }: { label: string; move: (x: number,y: number) => void }) {
  const pointer = useRef<number | null>(null);
  const update = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointer.current!==event.pointerId) return;
    const node = event.currentTarget, rect = node.getBoundingClientRect();
    const dx = (event.clientX-rect.left-rect.width/2)/(rect.width*.34);
    const dy = (event.clientY-rect.top-rect.height/2)/(rect.height*.34);
    const length = Math.max(1,Math.hypot(dx,dy));
    node.style.setProperty('--stick-x',`${dx/length*34}%`);
    node.style.setProperty('--stick-y',`${dy/length*34}%`);
    move(dx/length,dy/length);
  };
  const release = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerId!==pointer.current) return;
    event.currentTarget.style.removeProperty('--stick-x');
    event.currentTarget.style.removeProperty('--stick-y');
    pointer.current = null;
    move(0,0);
  };
  return <div className="world-stick" role="group" aria-label={label}
    onPointerDown={event => {
      if (pointer.current!==null) return;
      pointer.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      update(event);
    }} onPointerMove={update} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} />;
}

export default function World({ island }: { island: Island }) {
  const { lang, theme, t, setTheme, setLang } = useUiPrefs();
  const labels = island[lang];
  const zh = lang==='zh', dark = theme==='dark';
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLElement>(null);
  const entrance = useEntrance();
  const [unfolding, setUnfolding] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  const scene = useRef<ReturnType<typeof mountIsland> | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [active, select] = useState<SiteId | null>(null);
  const [nearby, setNearby] = useState<SiteId | null>(null);
  const [character, setCharacter] = useState<Character>('bear');
  useEffect(() => { setCharacter(savedCharacter()); },[]);
  const [route, setRoute] = useState<Point[]>([]);
  const [invalid, setInvalid] = useState(false);
  const [full, setFull] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const router = useRouter();
  const toggleMap = useCallback(() => {
    const dialog = panel.current;
    if (!dialog) return;
    if (dialog.open) dialog.close();
    else {
      setInvalid(false);
      select(null);
      scene.current?.pause(true);
      dialog.showModal();
    }
  },[]);
  useLayoutEffect(() => {
    let disposed = false;
    const exhibit = entrance.current;
    entrance.current = null;
    const element = exhibit?.renderer.domElement ?? document.createElement('canvas');
    element.tabIndex = -1;
    element.dataset.pointer = 'drag';
    stage.current!.prepend(element);
    if (exhibit) {
      const {cx,cy,size} = exhibit.view;
      Object.assign(element.style,{width:`${size}px`,height:`${size}px`,left:`calc(${cx*100}% - ${size/2}px)`,top:`calc(${cy*100}% - ${size/2}px)`});
    }
    const arrived = () => {
      element.tabIndex = 0;
      setUnfolding(false);
    };
    const release = () => {
      if (scene.current) scene.current.dispose();
      else exhibit?.dispose();
      scene.current = null;
      element.remove();
    };
    const fallback = () => {
      if (disposed) return;
      disposed = true;
      release();
      setUnfolding(false);
      setStatus('fallback');
    };
    setRoute([]);
    setNearby(null);
    select(null);
    setUnfolding(!!exhibit);
    setStatus('loading');
    element.addEventListener('webglcontextlost',fallback);
    import('@/lib/islandScene').then(({mountIsland}) => {
      if (disposed) return;
      element.removeAttribute('style');
      scene.current = mountIsland(element,dark,{
        select, visit: id => router.push(`/${id}`), near: setNearby, route: setRoute, arrived,
      },exhibit);
      if (panel.current?.open) scene.current.pause(true);
      setStatus('ready');
    }).catch(error => {
      if (!disposed) console.warn('3D scene unavailable',error);
      fallback();
    });
    return () => {
      element.removeEventListener('webglcontextlost',fallback);
      if (!disposed && exhibit && !scene.current) {
        element.remove();
        entrance.current = exhibit;
        queueMicrotask(() => {
          if (entrance.current !== exhibit) return;
          entrance.current = null;
          exhibit.dispose();
        });
      } else if (!disposed) release();
      disposed = true;
    };
  },[dark,router,entrance]);
  useEffect(() => {
    stage.current?.querySelector('canvas')?.setAttribute('aria-label',zh?'方向键或 WASD 行走，按住 Shift 奔跑，空格跳跃，M 查看地图':'Move with WASD or arrows, hold Shift to run, Space to jump, M for the map.');
  },[zh,status]);
  useEffect(() => scene.current?.highlight(active),[active,status]);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.code==='KeyM' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat) {
        event.preventDefault();
        scene.current?.skip();
        toggleMap();
      }
    };
    setCanFullscreen(!!document.fullscreenEnabled);
    const onFull = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange',onFull);
    window.addEventListener('keydown',shortcut);
    return () => {
      window.removeEventListener('keydown',shortcut);
      document.removeEventListener('fullscreenchange',onFull);
    };
  },[toggleMap]);

  const ready = status==='ready', fallback = status==='fallback';
  const mapProps = { labels, active: active ?? nearby, select, route };
  const fullTitle = full ? (zh?'退出全屏':'Exit fullscreen') : (zh?'全屏探索':'Fullscreen');
  const resetTitle = zh?'回到出发点':'Back to start';
  const jumpTitle = zh?'跳跃':'Jump';
  const closeTitle = zh?'关闭地图':'Close map';
  const atlas = <div className="atlas-content">
    <IslandMap {...mapProps} walk={ready ? point => {
      if (scene.current?.walkTo(point)) panel.current?.close();
      else setInvalid(true);
    } : undefined}/>
    <div className="atlas-guide">
      <h2>{labels.title}</h2>
      <p aria-live="polite">{fallback ? (zh?'当前设备使用平面地图导航':'Use the map on this device') :
        invalid ? (zh?'这里无法通行，请选择岸边空地或桥面。':'Choose open ground or the bridge.') : t.choose}</p>
      <nav aria-label={t.map}>{sites.map(site => <Link key={site.id} href={`/${site.id}`} data-place={site.id} data-active={mapProps.active===site.id}
        onMouseEnter={() => select(site.id)} onMouseLeave={() => select(null)} onFocus={() => select(site.id)} onBlur={() => select(null)}>
        <PlaceIcon id={site.id}/>{t.nav[site.id]}<span aria-hidden>↗</span>
      </Link>)}</nav>
      {ready && <small><i aria-hidden/>{zh?'你的位置':'You are here'}</small>}
    </div>
  </div>;

  return <main ref={root} className="world" data-status={status} data-unfolding={unfolding || undefined}
    onMouseDown={event => {
      if (event.target instanceof Element && event.target.closest('button') && !panel.current?.open) event.preventDefault();
    }}>
    <section ref={stage} className="island-stage" aria-label={labels.title}>
      {status==='loading' && !unfolding && <div className="island-poster" role="status"><Landscape />{zh?'正在进入小岛…':'Arriving on the island…'}</div>}
      {sites.map(site => <Link href={`/${site.id}`} key={site.id} className="floating-label" data-place={site.id} data-active={mapProps.active===site.id}
        onMouseEnter={() => select(site.id)} onMouseLeave={() => select(null)} onFocus={() => select(site.id)} onBlur={() => select(null)}>
        <i><PlaceIcon id={site.id}/></i><span>{labels[site.id]}</span>
      </Link>)}
    </section>
    <nav className="world-actions" aria-label={zh?'探索设置':'Exploration settings'}>
      <Link className="world-button" href="/" title={t.home} aria-label={t.home} data-magnet><Mark/></Link>
      <button className="world-button" aria-label={zh?'Switch to English':'切换到中文'} data-magnet onClick={() => setLang(zh?'en':'zh')}>{zh?'EN':'中文'}</button>
      <button className="world-button" title={dark?t.light:t.dark} aria-label={dark?t.light:t.dark} data-magnet onClick={() => setTheme(dark?'light':'dark')}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor"/></svg>
      </button>
      {ready && <CharacterPicker current={character} zh={zh} choose={id => {
        scene.current?.setCharacter(id);
        rememberCharacter(id);
        setCharacter(id);
        stage.current?.querySelector('canvas')?.focus({preventScroll:true});
      }}/>}
      {canFullscreen && <button className="world-button" title={fullTitle} aria-label={fullTitle} data-magnet onClick={() => {
        const change = full ? document.exitFullscreen() : root.current?.requestFullscreen();
        change?.catch(() => setCanFullscreen(false));
      }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><path d={full?'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'} /></svg>
      </button>}
    </nav>
    {unfolding && ready && <button className="skip-flight" onClick={() => scene.current?.skip()}>
      {zh?'跳过动画':'Skip intro'}<svg viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinejoin="round" aria-hidden><path d="M4 4l9 6-9 6zM16 4v12"/></svg>
    </button>}
    <Compass zh={zh} />
    {fallback ? atlas : <>
      <aside className="world-minimap" aria-label={t.map}>
        <IslandMap {...mapProps} expand={toggleMap}/>
        <button onClick={toggleMap} className="world-button map-toggle" aria-label={t.map} aria-haspopup="dialog" title={`${t.map} (M)`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden><path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6 2V5"/></svg>
        </button>
        <h1>{labels.title}</h1>
      </aside>
      <dialog ref={panel} className="world-atlas" aria-label={t.map} onClose={() => {
        scene.current?.pause(false);
        stage.current?.querySelector('canvas')?.focus({ preventScroll:true });
        select(null);
      }}
        onClick={event => { if (event.target===event.currentTarget) event.currentTarget.close(); }}>
        <button className="world-button atlas-close" title={closeTitle} aria-label={closeTitle} onClick={toggleMap}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="m5 5 14 14M5 19 19 5"/></svg>
        </button>
        {atlas}
      </dialog>
      {ready && <>
        <Stick label={zh?'行走摇杆':'Movement joystick'} move={(x,y) => scene.current?.joystick(x,y)} />
        <button className="world-button world-jump" aria-label={jumpTitle} aria-keyshortcuts="Space"
          onPointerDown={event => {
            if (event.button!==0) return;
            event.preventDefault();
            scene.current?.jump();
          }} onClick={event => { if (!event.detail) scene.current?.jump(); }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 16V3m-6 6 6-6 6 6M5 18c-1.2.4-2 1-2 1.5C3 21 7 22 12 22s9-1 9-2.5c0-.5-.8-1.1-2-1.5" />
          </svg>
        </button>
        <div className="world-hints">
          {nearby ? <Link className="world-enter" href={`/${nearby}`}><kbd>E</kbd>{zh?'进入':'Enter '}{labels[nearby]}<span>↗</span></Link> : <>
            <span><kbd>W A S D</kbd>{zh?'移动':'Walk'}</span>
            <span className="run-key"><kbd>Shift</kbd>{zh?'奔跑':'Run'}</span>
            <button className="jump-key" aria-keyshortcuts="Space" onClick={() => scene.current?.jump()}><kbd>{zh?'空格':'Space'}</kbd>{jumpTitle}</button>
            <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/></svg>{t.rotate}</span>
            <button onClick={toggleMap}><kbd>M</kbd>{zh?'地图':'Map'}</button>
            <small>{zh?'拖动环顾 · 点地面行走':'Drag to look · Tap to walk'}</small>
          </>}
        </div>
        <button className="world-button world-reset" title={`${resetTitle} (0)`} aria-label={resetTitle} onClick={() => scene.current?.reset()} data-magnet>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden><path d="M4.7 8a8.3 8.3 0 1 1-.8 6M4 3v6h6"/><circle cx="12" cy="12" r="2"/></svg>
        </button>
      </>}
    </>}
  </main>;
}
