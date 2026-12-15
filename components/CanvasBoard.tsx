'use client';

import { useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from 'react';
import { useUiPrefs } from './UiPrefs';

interface Point { x: number; y: number }
interface Bounds extends Point { w: number; h: number }
type Command = 'plus' | 'minus' | 'reset' | 'previous' | 'next' | 'all' | number;
export type BoardHandle = { reveal: (index: number) => void };

function bounds(items: Bounds[]): Bounds {
  const x = Math.min(...items.map(p => p.x)), y = Math.min(...items.map(p => p.y));
  const w = Math.max(...items.map(p => p.x+p.w))-x;
  const h = Math.max(...items.map(p => p.y+p.h))-y;
  return { x,y,w,h };
}

export default function CanvasBoard({ children, page, ref }: { children: ReactNode; page: RefObject<number | null>; ref: Ref<BoardHandle> }) {
  const { lang, t } = useUiPrefs();
  const viewport = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const percent = useRef<HTMLOutputElement>(null);
  const commands = useRef<(action: Command) => void>(() => {});
  const overview = useRef<SVGSVGElement>(null);
  const tracker = useRef<SVGRectElement>(null);
  const recover = useRef<HTMLButtonElement>(null);
  const navigator = useRef<HTMLDetailsElement>(null);
  const [outline, setOutline] = useState<string[]>([]);
  const [selected, setSelected] = useState(1);
  const mapTitle = lang==='zh'?'画布导航':'Canvas map';
  const fitTitle = lang==='zh'?'全览':'Fit all';
  const number = (i:number) => String(i).padStart(2,'0');
  function goToPage(index:number) {
    navigator.current!.open=false;
    viewport.current!.focus({preventScroll:true});
    commands.current(index);
  }
  useImperativeHandle(ref, () => ({ reveal: index => {
    commands.current(index);
    board.current?.children[index]?.querySelector<HTMLButtonElement>('[data-preview]')?.focus({preventScroll:true});
  }}), []);
  useLayoutEffect(() => {
    const view = viewport.current!, plane = board.current!;
    const nodes = Array.from(plane.children) as HTMLElement[];
    const mini = overview.current!, windowBox = tracker.current!, menu = navigator.current!;
    const diagram = mini.querySelector('g')!;
    setOutline(nodes.map((node,i) => {
      if (i===0) return lang==='zh'?'封面':'Cover';
      if (i===1) return lang==='zh'?'项目简介':'Overview';
      const text=node.querySelector('img')?.alt || node.querySelector('h2,h3,h4,p')?.textContent || node.textContent;
      return text?.trim().slice(0,96) || (lang==='zh'?'正文':'Text');
    }));
    const marks = nodes.map((_, i) => {
      const mark = document.createElementNS('http://www.w3.org/2000/svg','rect');
      mark.setAttribute('rx','14');
      mark.dataset.kind = i===0?'cover':nodes[i].querySelector('img')?'image':'text';
      diagram.append(mark);
      return mark;
    });
    function position(node: SVGRectElement, r: Bounds) {
      node.setAttribute('x',String(r.x)); node.setAttribute('y',String(r.y));
      node.setAttribute('width',String(r.w)); node.setAttribute('height',String(r.h));
    }
    let pose = { x:0,y:0,k:1 }, rects: Bounds[] = [];
    let current = Math.min(nodes.length-1,page.current ?? 1), last = -1, manual = page.current!==null;
    let w = 0, h = 0, animation = 0, moved = false;
    const pointers = new Map<number,Point>();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const closest = (x: number,y: number) => {
      let best=0, score=Infinity;
      rects.forEach((r,i) => {
        const dx=Math.max(0,r.x-x,x-r.x-r.w), dy=Math.max(0,r.y-y,y-r.y-r.h);
        if (dx*dx+dy*dy<score) { score=dx*dx+dy*dy; best=i; }
      });
      return best;
    };
    const paint = (track=false) => {
      plane.style.transform = `translate3d(${pose.x}px,${pose.y}px,0) scale(${pose.k})`;
      view.style.backgroundPosition = `${pose.x}px ${pose.y}px`;
      view.style.backgroundSize = `${36*pose.k}px ${36*pose.k}px`;
      const text = `${Math.round(pose.k*100)}%`;
      if (percent.current!.value!==text) percent.current!.value=text;
      const area = { x:-pose.x/pose.k, y:-pose.y/pose.k, w:w/pose.k, h:h/pose.k };
      position(windowBox,area);
      if (track) current=closest(area.x+area.w/2,area.y+area.h/2);
      if (last!==current) {
        if (last>=0) marks[last].removeAttribute('data-active');
        marks[current].dataset.active='';
        setSelected(current);
        last=current;
      }
      page.current=manual?current:null;
      const offscreen=!rects.some(r=>r.x+r.w>area.x && r.y+r.h>area.y && r.x<area.x+area.w && r.y<area.y+area.h);
      if (recover.current!.hidden===offscreen) recover.current!.hidden=!offscreen;
    };
    let zoomTarget = 0;
    const stop = () => { cancelAnimationFrame(animation); zoomTarget=0; };
    const glide = (final: typeof pose, duration: number, track=false) => {
      cancelAnimationFrame(animation);
      if (!duration || reduced.matches || document.hidden) { pose=final; zoomTarget=0; paint(track); return; }
      const start = performance.now(), initial = pose;
      const tick = (now: number) => {
        const f = Math.max(0,Math.min(1,1-(now-start)/duration))**3;
        pose = { x:final.x+f*(initial.x-final.x), y:final.y+f*(initial.y-final.y), k:final.k+f*(initial.k-final.k) };
        paint(track);
        if (f>0) animation=requestAnimationFrame(tick);
        else zoomTarget=0;
      };
      animation=requestAnimationFrame(tick);
    };
    const frame = (target: Bounds, max: number, immediate=false, top=false) => {
      stop();
      const gutter = target.w>700 && w>=740 ? Math.min(144,w*.096) : 44;
      const k = Math.max(.025,Math.min(max,(w-gutter)/target.w,(h-52)/target.h));
      const margin = top ? Math.min(44,h*.06) : (h-target.h*k)/2;
      glide({x:(w-target.w*k)/2-target.x*k,y:margin-target.y*k,k},immediate?0:390);
    };
    function home(immediate=false) {
      current = 1;
      manual = false;
      const narrow=w<740 || h<345;
      const spread=w<1160 ? 2 : 4;
      frame(narrow ? rects[1] : bounds(rects.slice(0,spread)),1.12,immediate,narrow);
    }
    function layout() {
      const oldW=w, oldH=h, old=rects[current];
      w = view.clientWidth; h = view.clientHeight;
      const ends = [-12, -48, 16];
      rects = nodes.map((node,i) => {
        const col = i===0 ? 0 : w<740 || i<=2 ? 1 : i===3 ? 2 : ends.indexOf(Math.min(...ends));
        const itemWidth=node.offsetWidth, itemHeight=node.offsetHeight;
        const offset = col===1 ? (438-itemWidth)/2 : i===0?32:0;
        const x = [0,420,916][col]+offset, y = ends[col];
        ends[col] += itemHeight+42;
        return { x,y,w:itemWidth,h:itemHeight };
      });
      rects.forEach(({x,y},i)=>{
        nodes[i].style.left=`${x}px`;
        nodes[i].style.top=`${y}px`;
      });
      const full=bounds(rects), pad=Math.max(full.w,full.h)*.04;
      mini.setAttribute('viewBox',`${full.x-pad} ${full.y-pad} ${full.w+2*pad} ${full.h+2*pad}`);
      rects.forEach((r,i) => position(marks[i],r));
      if (!manual) home(true);
      else if (!old || (oldW<740)!==(w<740)) frame(rects[current],1.35,true);
      else if (w!==oldW || h!==oldH || old.x!==rects[current].x || old.y!==rects[current].y) {
        stop();
        pose.x+=(w-oldW)/2+(old.x-rects[current].x)*pose.k;
        pose.y+=(h-oldH)/2+(old.y-rects[current].y)*pose.k;
        paint();
      }
    }
    plane.dataset.ready='';
    const observer = new ResizeObserver(layout);
    observer.observe(view);
    nodes.forEach(n => observer.observe(n));
    layout();
    function zoom(center: Point, multiplier: number, animate=false, to=center) {
      manual=true;
      const base = animate && zoomTarget ? zoomTarget : pose.k;
      const k = Math.max(.025,Math.min(3.5,base*multiplier));
      zoomTarget = animate ? k : 0;
      glide({x:to.x-(center.x-pose.x)*k/pose.k,y:to.y-(center.y-pose.y)*k/pose.k,k},animate?195:0,true);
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
        paint(true);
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
      paint(true);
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
      paint(true);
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
      if (typeof command==='number') {
        if (!rects[command]) return;
        current=command;
      } else current=(current+rects.length+(command==='next'?1:-1))%rects.length;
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
      paint(true);
    }
    const focus = (e: FocusEvent) => {
      if (e.target===view || !(e.target instanceof Element) || !e.target.matches(':focus-visible')) return;
      const i=nodes.findIndex(node => node.contains(e.target as Node));
      if (i>=0) { current=i; manual=true; frame(rects[i],1,true); }
    };
    const listeners = new AbortController();
    const {signal} = listeners;
    mini.addEventListener('mousedown',e => e.preventDefault(),{signal});
    mini.addEventListener('click',e => {
      const matrix=mini.getScreenCTM();
      if (!matrix) return;
      const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
      goToPage(closest(point.x,point.y));
    },{signal});
    menu.addEventListener('toggle',() => {
      if (!menu.open) return;
      stop();
      const list=menu.querySelector('nav')!;
      const selected=list.querySelector<HTMLElement>('[aria-current]');
      if (selected) list.scrollTop=selected.offsetTop+(selected.offsetHeight-list.clientHeight)/2;
    },{signal});
    const dismiss = (e:Event) => {
      if (menu.open && e.target instanceof Node && !menu.contains(e.target)) menu.open=false;
    };
    document.addEventListener('pointerdown',dismiss,{signal});
    document.addEventListener('focusin',dismiss,{signal});
    document.addEventListener('keydown',e => {
      if (menu.open && e.key==='Escape') {
        menu.open=false;
        menu.querySelector('summary')!.focus({preventScroll:true});
      }
    },{signal});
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
    return () => { stop(); observer.disconnect(); listeners.abort(); diagram.replaceChildren(); };
  }, [lang,page]);
  return <>
    <div className="board-area">
      <div className="paper-viewport" data-pointer="drag" tabIndex={0} role="region" aria-label={t.drag} aria-keyshortcuts="PageUp PageDown Home" ref={viewport}>
        <div className="paper-plane" ref={board}>{children}</div>
      </div>
      <button hidden className="board-recover" ref={recover} onClick={() => { commands.current('all'); viewport.current?.focus({ preventScroll:true }); }}>↖　{lang==='zh'?'回到作品':'Find my way back'}</button>
    </div>
    <div className="board-tools">
      <details ref={navigator} className="board-map">
        <summary title={mapTitle}>
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M2 2h6v10H2zM12 2h6v5h-6zM12 11h6v7h-6zM2 16h6"/></svg>
          <span className="sr-only">{mapTitle}</span><span>{outline.length?`${number(selected+1)}/${number(outline.length)}`:'–/–'}</span>
        </summary>
        <div className="board-overview">
          <svg ref={overview} className="board-diagram" aria-hidden="true"><g/><rect ref={tracker} vectorEffect="non-scaling-stroke"/></svg>
          <nav aria-label={mapTitle}>
            {outline.map((label,i) => <button key={i} title={label} aria-current={selected===i?'step':undefined} onClick={()=>goToPage(i)}>
              <small>{number(i+1)}</small><span>{label}</span>
            </button>)}
          </nav>
        </div>
      </details>
      <p>{t.drag}</p>
      <div className="board-strip">
        <button onClick={() => commands.current('previous')} aria-label={t.prev}>←</button>
        <button onClick={() => commands.current('next')} aria-label={t.next}>→</button>
        <button onClick={() => commands.current('minus')} aria-label={t.minus}>−</button>
        <output ref={percent}>100%</output>
        <button onClick={() => commands.current('plus')} aria-label={t.plus}>+</button>
        <button onClick={() => commands.current('all')} title={fitTitle} aria-label={fitTitle}>
          <span>{fitTitle}</span><svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><path d="M2 7V2h5m6 0h5v5m0 6v5h-5m-6 0H2v-5"/></svg>
        </button>
        <button onClick={() => commands.current('reset')} title={t.reset} aria-label={t.reset}>
          <span>{t.reset}</span><svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 3v5h5M2.5 8a7.5 7.5 0 1 1 .7 6"/></svg>
        </button>
      </div>
    </div>
  </>;
}
