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
    const frame = (target: Bounds, max: number, immediate=false) => {
      cancelAnimationFrame(animation);
      const k = Math.max(.08,Math.min(max,(w-44)/target.w,(h-52)/target.h));
      const final = { x:(w-target.w*k)/2-target.x*k, y:(h-target.h*k)/2-target.y*k, k };
      if (immediate || reduced.matches || document.hidden) { pose=final; paint(); return; }
      const start = performance.now(), initial = {...pose};
      const tick = (now: number) => {
        const f = Math.max(0,1-(now-start)/460)**4;
        pose = { x:final.x+f*(initial.x-final.x), y:final.y+f*(initial.y-final.y), k:final.k+f*(initial.k-final.k) };
        paint();
        if (f>0) animation=requestAnimationFrame(tick);
      };
      animation=requestAnimationFrame(tick);
    };
    function home(immediate=false) {
      current = 1;
      manual = false;
      frame(w<740 ? rects[1] : bounds(rects.slice(0,4)),1.12,immediate);
    }
    function layout() {
      const oldW=w, oldH=h;
      w = view.clientWidth; h = view.clientHeight;
      const ends = [-12, -48, 16];
      rects = nodes.map((node,i) => {
        const col = i===0 ? 0 : i<=2 ? 1 : i===3 ? 2 : ends.indexOf(Math.min(...ends));
        const x = [0,420,916][col] + (i===0?32:0), y = ends[col];
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;
        ends[col] += node.offsetHeight + 42;
        return { x,y,w:node.offsetWidth,h:node.offsetHeight };
      });
      if (!manual) home(true);
      else if (w!==oldW || h!==oldH) { pose.x+=(w-oldW)/2; pose.y+=(h-oldH)/2; paint(); }
    }
    const observer = new ResizeObserver(layout);
    observer.observe(view);
    nodes.forEach(n => observer.observe(n));
    layout();
    function zoom(center: Point, multiplier: number) {
      cancelAnimationFrame(animation);
      manual=true;
      const k = Math.max(.08,Math.min(3.5,pose.k*multiplier));
      pose = { x:center.x-(center.x-pose.x)*k/pose.k, y:center.y-(center.y-pose.y)*k/pose.k, k };
      paint();
    }
    const local = (e: MouseEvent) => {
      const r = view.getBoundingClientRect();
      return { x:e.clientX-r.left, y:e.clientY-r.top };
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom(local(e),Math.exp(-e.deltaY*(e.deltaMode===1?.04:.0018)));
    };
    function down(e: PointerEvent) {
      if (e.button!==0 || (e.target as Element).closest('a,button')) return;
      cancelAnimationFrame(animation);
      pointers.set(e.pointerId,local(e));
      view.setPointerCapture(e.pointerId);
      view.dataset.pointer='held';
      moved=pointers.size>1;
    }
    function move(e: PointerEvent) {
      const previous=pointers.get(e.pointerId);
      if (!previous) return;
      const next=local(e), dx=next.x-previous.x, dy=next.y-previous.y;
      if (!moved && Math.hypot(dx,dy)<4) return;
      manual=moved=true;
      pointers.set(e.pointerId,next);
      if (pointers.size===2) {
        const other=[...pointers.values()].find(p => p!==next)!;
        const distance=(p: Point) => Math.hypot(p.x-other.x,p.y-other.y);
        const d=distance(previous);
        if (d>0) zoom({ x:(other.x+previous.x)/2, y:(other.y+previous.y)/2 }, distance(next)/d);
      }
      pose.x+=dx/pointers.size;
      pose.y+=dy/pointers.size;
      paint();
    }
    function up(e: PointerEvent) {
      if (!pointers.delete(e.pointerId)) return;
      if (pointers.size===0) view.dataset.pointer='drag';
      if (moved || e.type!=='pointerup') return;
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
    commands.current = command => {
      if (command==='reset') return home();
      manual=true;
      if (command==='all') return frame(bounds(rects),1.12);
      if (command==='plus' || command==='minus') return zoom({x:w/2,y:h/2},command==='plus'?1.22:1/1.22);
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
    view.addEventListener('wheel',wheel,{passive:false});
    view.addEventListener('pointerdown',down);
    view.addEventListener('pointermove',move);
    view.addEventListener('pointerup',up);
    view.addEventListener('pointercancel',up);
    view.addEventListener('lostpointercapture',up);
    view.addEventListener('keydown',keydown);
    view.addEventListener('focusin',focus);
    return () => {
      cancelAnimationFrame(animation);
      observer.disconnect();
      view.removeEventListener('wheel',wheel);
      view.removeEventListener('pointerdown',down);
      view.removeEventListener('pointermove',move);
      view.removeEventListener('pointerup',up);
      view.removeEventListener('pointercancel',up);
      view.removeEventListener('lostpointercapture',up);
      view.removeEventListener('keydown',keydown);
      view.removeEventListener('focusin',focus);
    };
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
