import { useEffect, useRef, useState } from 'react';
import { characters, type Character } from '@/lib/characters';

function Portrait({ id }: { id: Character }) {
  const cat = id==='cat', frog = id==='frog';
  const fur = cat?'#ffb451':frog?'#fff4d5':'#cf8047';
  return <svg viewBox="0 0 44 44" aria-hidden stroke="#482c26" strokeWidth="1.7" strokeLinejoin="round" fill={fur}>
    {cat ? <path d="M6 20 7 5l13 8h4l13-8 1 15"/> : [-1,1].map(s => <circle key={s} cx={22+12*s} cy={14} r={7.5}/>)}
    <path d="M7 16C11 11 15 10 22 10S33 11 37 16C48 32 36 38 22 38S-4 32 7 16Z"/>
    {id==='bear' && <path fill="#7fc878" strokeWidth="1.2" d="M22 11Q10 12 13 3Q21 3 22 9Q24 2 32 5Q31 12 22 11Z"/>}
    {cat && <path stroke="#c25e23" strokeWidth="3" strokeLinecap="round" d="m16 13 1 3m5-4v5m6-4-1 3"/>}
    {frog && <ellipse cx="22" cy="8" rx="10" ry="4" fill="#68cf9e"/>}
    {[-1,1].map(s => <g key={s} stroke="none">
      {frog && <circle cx={22+s*12} cy="14" r="6"/>}
      <ellipse cx={22+s*(frog?12:8)} cy={frog?15:22} rx={frog?3:2} ry={frog?3.6:2.6} fill="#422a26"/>
      <ellipse cx={22+s*12} cy={frog?23:27} rx="3.4" ry="1.8" fill="#ff957f"/>
    </g>)}
    {frog ? <path d="M14 26Q22 34 30 26" fill="none"/> : <><ellipse cx="22" cy="28" rx="8" ry="6" stroke="none" fill="#fff1d5"/><path d="M20 25h4l-2 2zM18 29q2 2 4-1 2 3 4 1" fill="#422a26"/></>}
  </svg>;
}

export default function CharacterPicker({ current, zh, choose }: { current: Character; zh: boolean; choose: (id: Character) => void }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const label = zh?'切换角色':'Switch character';
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!trigger.current?.parentElement?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown',outside);
    return () => document.removeEventListener('pointerdown',outside);
  },[open]);
  return <div className="character-picker" onKeyDown={e => {
    if (open && e.key==='Escape') { e.preventDefault(); setOpen(false); trigger.current?.focus(); }
  }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
    <button type="button" ref={trigger} className="world-button" aria-label={label} title={label} aria-expanded={open}
      onClick={() => { trigger.current?.focus({preventScroll:true}); setOpen(!open); }}><Portrait id={current}/></button>
    {open && <div className="character-list" role="group" aria-label={label}>
      {characters.map(c => <button key={c.id} aria-pressed={current===c.id} onClick={() => { setOpen(false); choose(c.id); }}>
        <Portrait id={c.id}/>{zh?c.zh:c.en}{current===c.id && <span aria-hidden>✓</span>}
      </button>)}
    </div>}
  </div>;
}
