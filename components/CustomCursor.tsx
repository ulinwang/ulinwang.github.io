'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function CustomCursor() {
  const ring = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => {
    const node = ring.current!;
    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0;
    let magnet: HTMLElement | null = null;
    const draw = () => {
      x += (tx - x) * 0.28;
      y += (ty - y) * 0.28;
      node.style.transform = `translate3d(${x}px,${y}px,0)`;
      frame = Math.abs(x - tx) + Math.abs(y - ty) > 0.1 ? requestAnimationFrame(draw) : 0;
    };
    const reset = () => {
      if (magnet) magnet.style.removeProperty('translate');
      magnet = null;
    };
    const hide = () => {
      reset();
      node.hidden = true;
      delete document.documentElement.dataset.follower;
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const move = (e: PointerEvent) => {
      if (!media.matches || e.pointerType !== 'mouse') return hide();
      if (!(e.target instanceof Element)) return hide();
      const element = e.target;
      const target = element.closest<HTMLElement>('a,button,[data-pointer]');
      const mode = element.closest('[data-pointer="held"]') ? 'held' : target?.dataset.pointer;
      const island = target?.matches('.island-stage canvas');
      if (element.closest('dialog,input,textarea,select,[contenteditable=true]') || (mode==='held' && !island)) return hide();
      if (element.closest('.prose') && !element.closest('.paper-plane')) return hide();
      if (node.hidden) document.documentElement.dataset.follower = '';
      const next = target?.hasAttribute('data-magnet') ? target : null;
      if (next !== magnet) reset();
      tx = e.clientX;
      ty = e.clientY;
      if (next) {
        magnet = next;
        const r = next.getBoundingClientRect();
        const dx = tx - r.left - r.width / 2, dy = ty - r.top - r.height / 2;
        next.style.translate = `${dx * 0.13}px ${dy * 0.18}px`;
        tx -= dx * 0.36;
        ty -= dy * 0.36;
      }
      if (node.hidden || island) { x = tx; y = ty; node.hidden = false; }
      node.dataset.mode = island ? (mode==='open'?'visit':mode==='held'?'orbit':'walk') : mode || (target ? 'link' : 'point');
      node.dataset.site = target?.dataset.site ?? '';
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const listeners = new AbortController();
    for (const type of ['pointermove','pointerdown','pointerup','pointerover'] as const) {
      window.addEventListener(type,move,{passive:true,signal:listeners.signal});
    }
    window.addEventListener('pointercancel',hide,{signal:listeners.signal});
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('scroll', hide, { passive: true, capture: true });
    window.addEventListener('keydown', hide, { signal: listeners.signal });
    media.addEventListener('change', hide);
    return () => {
      hide();
      listeners.abort();
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('scroll', hide, true);
      media.removeEventListener('change', hide);
    };
  }, [path]);
  return <div className="follower" ref={ring} hidden aria-hidden>
    <svg className="trail-pointer trail-walk" viewBox="0 0 36 36" fill="none" stroke="#fffef6" strokeWidth="2.2" strokeLinecap="round">
      <ellipse cx="18" cy="18" rx="12" ry="7.5" stroke="#1f433e" strokeWidth="4" opacity=".48"/>
      <ellipse cx="18" cy="18" rx="12" ry="7.5"/><circle cx="18" cy="18" r="3.2" fill="#94f7c1" stroke="#1b3d36" strokeWidth="1.4"/>
    </svg>
    <svg className="trail-pointer trail-visit" viewBox="0 0 36 36" stroke="#193035" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M18 33S5 23 5 15a13 13 0 1 1 26 0c0 8-13 18-13 18Z" fill="currentColor"/>
      <path className="trail-arrow" d="M13 20 23 10m-10 0h10v10" strokeWidth="2.3" fill="none"/>
      <path className="trail-envelope" d="M10 10h16v11H10ZM10 10l8 6 8-6" fill="none"/>
      <path className="trail-paw" d="M13 19q5-10 10 0c1.6 4-3 2-5 2s-6.6 2-5-2ZM11 13l1 1m3-5 .4 1.2m5.2 0L21 9m3 5 1-1" strokeLinecap="round" fill="#193035" strokeWidth="2.8"/>
    </svg>
    <svg className="trail-pointer trail-orbit" viewBox="0 0 36 36" stroke="#fffef6" strokeWidth="2.2" fill="none" strokeLinejoin="round">
      <path d="M4 18C4 7 27 7 32 16l-1-7m1 7-7-1M32 20C31 30 8 30 4 20l1 7m-1-7 7 1"/>
    </svg>
  </div>;
}
