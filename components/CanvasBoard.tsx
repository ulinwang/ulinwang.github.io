'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useUiPrefs } from './UiPrefs';

interface Point { x: number; y: number }
interface Bounds extends Point { w: number; h: number }
type Command = 'plus' | 'minus' | 'reset' | 'previous' | 'next' | 'all';

function bounds(items: Bounds[]): Bounds {
  const x = Math.min(...items.map(p => p.x)), y = Math.min(...items.map(p => p.y));
  const w = Math.max(...items.map(p => p.x+p.w))-x;
  const h = Math.max(...items.map(p => p.y+p.h))-y;
  return { x,y,w,h };
}

export default function CanvasBoard({ children }: { children: ReactNode }) {
  const { lang, t } = useUiPrefs();
  const viewport = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const percent = useRef<HTMLOutputElement>(null);
  const commands = useRef<(action: Command) => void>(() => {});
  useLayoutEffect(() => {
    const view = viewport.current!, plane = board.current!;
    const nodes = Array.from(plane.children) as HTMLElement[];
    let pose = { x:0,y:0,k:1 }, rects: Bounds[] = [], current = 1, manual = false;
    let w = 0, h = 0, animation = 0, moved = false;
    const pointers = new Map<number,Point>();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const paint = () => {
      plane.style.transform = `translate3d(${pose.x}px,${pose.y}px,0) scale(${pose.k})`;
      view.style.backgroundPosition = `${pose.x}px ${pose.y}px`;
      view.style.backgroundSize = `${36*pose.k}px ${36*pose.k}px`;
      percent.current!.value = `${Math.round(pose.k*100)}%`;
    };
    let zoomTarget = 0;
    const stop = () => { cancelAnimationFrame(animation); zoomTarget=0; };
    const glide = (final: typeof pose, duration: number) => {
      cancelAnimationFrame(animation);
      if (!duration || reduced.matches || document.hidden) { pose=final; zoomTarget=0; paint(); return; }
      const start = performance.now(), initial = pose;
      const tick = (now: number) => {
        const f = Math.max(0,Math.min(1,1-(now-start)/duration))**3;
        pose = { x:final.x+f*(initial.x-final.x), y:final.y+f*(initial.y-final.y), k:final.k+f*(initial.k-final.k) };
        paint();
        if (f>0) animation=requestAnimationFrame(tick);
        else zoomTarget=0;
      };
      animation=requestAnimationFrame(tick);
    };
    const frame = (target: Bounds, max: number, immediate=false, top=false) => {
      stop();
      const k = Math.max(.05,Math.min(max,(w-44)/target.w,(h-52)/target.h));
      const margin = top ? Math.min(44,h*.06) : (h-target.h*k)/2;
      glide({x:(w-target.w*k)/2-target.x*k,y:margin-target.y*k,k},immediate?0:390);
    };
    function home(immediate=false) {
      current = 1;
      manual = false;
      frame(w<740 ? rects[1] : bounds(rects.slice(0,4)),1.12,immediate,w<740);
    }
    function layout() {
      const oldW=w, oldH=h;
      w = view.clientWidth; h = view.clientHeight;
      const ends = [-12, -48, 16];
      rects = nodes.map((node,i) => {
        const col = i===0 ? 0 : w<740 || i<=2 ? 1 : i===3 ? 2 : ends.indexOf(Math.min(...ends));
        const offset = col===1 ? (438-node.offsetWidth)/2 : i===0?32:0;
        const x = [0,420,916][col]+offset, y = ends[col];
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;
        ends[col] += node.offsetHeight + 42;
        return { x,y,w:node.offsetWidth,h:node.offsetHeight };
      });
      if (!manual) home(true);
      else if ((oldW<740)!==(w<740)) frame(rects[current],1.12,true,w<740);
      else if (w!==oldW || h!==oldH) { stop(); pose.x+=(w-oldW)/2; pose.y+=(h-oldH)/2; paint(); }
    }
    const observer = new ResizeObserver(layout);
    observer.observe(view);
    nodes.forEach(n => observer.observe(n));
    layout();
    function zoom(center: Point, multiplier: number, animate=false, to=center) {
      manual=true;
      const base = animate && zoomTarget ? zoomTarget : pose.k;
      const k = Math.max(.05,Math.min(3.5,base*multiplier));
      zoomTarget = animate ? k : 0;
      glide({x:to.x-(center.x-pose.x)*k/pose.k,y:to.y-(center.y-pose.y)*k/pose.k,k},animate?195:0);
    }
    let vx=0, vy=0, stamp=0, pinched=false;
    const coast = () => {
      if (reduced.matches || Math.hypot(vx,vy)<.08) return;
      let prev=performance.now();
      const tick = (now: number) => {
        const dt=Math.max(0,Math.min(40,now-prev));
        const decay=Math.exp(-dt/145);
        pose.x+=vx*145*(1-decay);
        pose.y+=vy*145*(1-decay);
        vx*=decay; vy*=decay;
        prev=now;
        paint();
        if (Math.hypot(vx,vy)>.015) animation=requestAnimationFrame(tick);
      };
      animation=requestAnimationFrame(tick);
    };
    const local = (e: MouseEvent) => {
      const r = view.getBoundingClientRect();
      return { x:e.clientX-r.left, y:e.clientY-r.top };
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      if (pointers.size) return;
      const unit = e.deltaMode===1 ? 16 : e.deltaMode===2 ? h : 1;
      const x=e.deltaX*unit, y=e.deltaY*unit;
      if (e.ctrlKey || e.metaKey) return zoom(local(e),Math.exp(-Math.max(-.45,Math.min(.45,y*.008))));
      stop();
      manual=true;
      const horizontal = e.shiftKey && !x;
      pose.x-=horizontal?y:x;
      pose.y-=horizontal?0:y;
      paint();
    };
    function down(e: PointerEvent) {
      if (e.button!==0 || pointers.size>=2) return;
      stop();
      pointers.set(e.pointerId,local(e));
      vx=vy=0;
      stamp=e.timeStamp;
      moved=pinched=pointers.size===2;
      if (pinched || !(e.target as Element).closest('a,button')) view.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      const previous=pointers.get(e.pointerId);
      if (!previous) return;
      const next=local(e), dx=next.x-previous.x, dy=next.y-previous.y;
      if (!moved && Math.hypot(dx,dy)<5) return;
      if (!view.hasPointerCapture(e.pointerId)) view.setPointerCapture(e.pointerId);
      view.dataset.pointer='held';
      manual=moved=true;
      pointers.set(e.pointerId,next);
      if (pointers.size===2) {
        const other=[...pointers.values()].find(p => p!==next)!;
        const distance=(p: Point) => Math.max(6,Math.hypot(p.x-other.x,p.y-other.y));
        const center=(p: Point) => ({ x:(other.x+p.x)/2, y:(other.y+p.y)/2 });
        zoom(center(previous),distance(next)/distance(previous),false,center(next));
        return;
      }
      const dt=Math.max(8,e.timeStamp-stamp);
      const smooth=(old: number,d: number) => Math.max(-2,Math.min(2,.45*old+.55*d/dt));
      vx=smooth(vx,dx); vy=smooth(vy,dy);
      stamp=e.timeStamp;
      pose.x+=dx;
      pose.y+=dy;
      paint();
    }
    function up(e: PointerEvent) {
      if (e.type==='lostpointercapture' && e.target!==view) return;
      if (!pointers.delete(e.pointerId) || pointers.size) return;
      view.dataset.pointer='drag';
      if (e.type!=='pointerup') return;
      if (moved) {
        if (!pinched && e.timeStamp-stamp<75) coast();
        return;
      }
      if ((e.target as Element).closest('a,button')) return;
      const point=local(e);
      const x=(point.x-pose.x)/pose.k, y=(point.y-pose.y)/pose.k;
      const i=rects.findIndex(b=>x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h);
      if (i<0) return;
      current=i;
      manual=true;
      const preview=nodes[i].querySelector<HTMLButtonElement>('[data-preview]');
      if (preview) preview.click();
      else frame(rects[i],1.55);
    }
    const guard = (e: MouseEvent) => {
      if (moved && e.detail) { e.preventDefault(); e.stopPropagation(); }
    };
    const doubleClick = (e: MouseEvent) => {
      if (moved || (e.target!==view && e.target!==plane)) return;
      zoom(local(e),e.shiftKey?1/1.65:1.65,true);
    };
    commands.current = command => {
      if (command==='reset') return home();
      manual=true;
      if (command==='all') return frame(bounds(rects),1.12);
      if (command==='plus' || command==='minus') return zoom({x:w/2,y:h/2},command==='plus'?1.22:1/1.22,true);
      current=(current+rects.length+(command==='next'?1:-1))%rects.length;
      frame(rects[current],1.35);
    };
    function keydown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const direction: Record<string,Command> = { '+':'plus','=':'plus','-':'minus','0':'reset', Home:'reset', PageUp:'previous',PageDown:'next' };
      if (direction[e.key]) { e.preventDefault(); commands.current(direction[e.key]); return; }
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      manual=true;
      cancelAnimationFrame(animation);
      if (e.key==='ArrowUp') pose.y+=64;
      if (e.key==='ArrowDown') pose.y-=64;
      if (e.key==='ArrowLeft') pose.x+=64;
      if (e.key==='ArrowRight') pose.x-=64;
      paint();
    }
    const focus = (e: FocusEvent) => {
      if (e.target===view || !(e.target instanceof Element) || !e.target.matches(':focus-visible')) return;
      const i=nodes.findIndex(node => node.contains(e.target as Node));
      if (i>=0) { current=i; manual=true; frame(rects[i],1,true); }
    };
    const listeners = new AbortController();
    const {signal} = listeners;
    view.addEventListener('wheel',wheel,{passive:false,signal});
    view.addEventListener('pointerdown',down,{signal});
    window.addEventListener('pointermove',move,{signal});
    window.addEventListener('pointerup',up,{signal});
    window.addEventListener('pointercancel',up,{signal});
    window.addEventListener('blur',() => { pointers.clear(); view.dataset.pointer='drag'; stop(); },{signal});
    view.addEventListener('lostpointercapture',up,{signal});
    view.addEventListener('click',guard,{capture:true,signal});
    view.addEventListener('dblclick',doubleClick,{signal});
    view.addEventListener('dragstart',e => e.preventDefault(),{signal});
    view.addEventListener('keydown',keydown,{signal});
    view.addEventListener('focusin',focus,{signal});
    return () => { stop(); observer.disconnect(); listeners.abort(); };
  }, [lang]);
  return <>
    <div className="paper-viewport" data-pointer="drag" tabIndex={0} role="region" aria-label={t.drag} ref={viewport}>
      <div className="paper-plane" ref={board}>{children}</div>
    </div>
    <div className="board-tools">
      <p>{t.drag}</p>
      <div className="board-strip">
        <button onClick={() => commands.current('previous')} aria-label={t.prev}>←</button>
        <button onClick={() => commands.current('next')} aria-label={t.next}>→</button>
        <button onClick={() => commands.current('minus')} aria-label={t.minus}>−</button>
        <output ref={percent}>100%</output>
        <button onClick={() => commands.current('plus')} aria-label={t.plus}>+</button>
        <button onClick={() => commands.current('all')}>{lang==='zh'?'全览':'Fit all'}</button>
        <button onClick={() => commands.current('reset')}>{t.reset}</button>
      </div>
    </div>
  </>;
}
