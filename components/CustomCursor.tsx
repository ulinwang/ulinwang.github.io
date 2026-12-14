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
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const move = (e: PointerEvent) => {
      if (!media.matches || e.pointerType !== 'mouse') return hide();
      const target = (e.target as Element).closest<HTMLElement>('a,button,[data-pointer]');
      if (target?.dataset.pointer === 'held') return hide();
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
      if (node.hidden) { x = tx; y = ty; node.hidden = false; }
      node.dataset.mode = target?.dataset.pointer || (target ? 'link' : 'point');
      if (!frame) frame = requestAnimationFrame(draw);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('scroll', hide, { passive: true });
    media.addEventListener('change', hide);
    return () => {
      hide();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('scroll', hide);
      media.removeEventListener('change', hide);
    };
  }, [path]);
  return <div className="follower" ref={ring} hidden aria-hidden />;
}
