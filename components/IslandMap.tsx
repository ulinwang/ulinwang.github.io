import Link from 'next/link';
import type { CSSProperties } from 'react';
import { beacon, bridge, isBlossom, islet, lookout, mapCenter, mapRadius, paths, pier, radius, riverWidth, riverX, sites, trees, type IslandCopy, type Point, type SiteId } from '@/lib/island';
import { useUiPrefs } from './UiPrefs';
import type { Letter } from '@/lib/islandLetters';

const symbols: Record<SiteId, string> = {
  projects: 'M12 6C9 4 5 4 2.6 4.8V19c3-1 6.4-.7 9.4 1 3-1.7 6.4-2 9.4-1V4.8C19 4 15 4 12 6V20M5.5 9l3.5.6M5.5 13l3.5.6',
  intro: 'M3 15h18M5 15v-3a7 7 0 0 1 14 0v3M8 15v-3c0-3 1-6 4-7M4 19h16M15.5 8l4.8-4.8m-1-1 2 2M12 3v2',
  blog: 'M3 9h14v4a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 10h2.5a2.8 2.8 0 0 1 0 5.6H17M2 21h17M7 6c-2-2 .5-2 0-4m5 4c-2-2 .5-2 0-4',
  about: 'M3 5h18v14H3zM3 6l9 7 9-7M3 19l6-7m6 0 6 7',
};

export function PlaceIcon({ id }: { id: SiteId }) {
  return <svg aria-hidden viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={symbols[id]} /></svg>;
}

const bank = (side: number) => Array.from({length:101},(_,i) => {
  const z = (i/50-1)*radius*side;
  return `${(riverX(z)+side*riverWidth(z)).toFixed(4)},${z.toFixed(4)}`;
}).join(' ');
const river = bank(1)+' '+bank(-1);
const span=2*mapRadius;
const position = (point: Point) => ({ left:`${((point.x-mapCenter)/span+.5)*100}%`, top:`${(point.z/span+.5)*100}%` });
const coordinates = { '--map-span':span, '--map-center':mapCenter } as CSSProperties;

export type MapProps = {
  labels: IslandCopy;
  active: SiteId | null;
  select: (id: SiteId | null) => void;
  route: Point[];
  letters: Letter[];
  expand?: () => void;
  walk?: (p: Point) => void;
  light?: () => void;
};

export default function IslandMap({ labels, active, select, route, letters, expand, walk, light }: MapProps) {
  const { lang } = useUiPrefs();
  const compact = !!expand;
  const goal = route[route.length-1];
  const beaconLabel=lang==='zh' ? (light?'去点亮灯塔':'飞往灯塔') : (light?'Go light the beacon':'Fly to the lighthouse');
  return <div className="island-map" data-compact={compact} style={coordinates}>
    <svg className="map-paper" viewBox={`${mapCenter-mapRadius} ${-mapRadius} ${span} ${span}`} aria-hidden>
      <circle cx={mapCenter} r={mapRadius} fill="var(--map-water)" />
      {!compact && <g fill="none" stroke="var(--map-road)" strokeLinecap="round" strokeWidth=".085" opacity=".55">
        {[[11,-11],[14,-7],[-2,-14],[2,14.5],[10,11],[16,6.5],[-6,12]].map(([x,z])=><path key={x} transform={`translate(${x} ${z})`} d="M-1 0q.5.35 1 0 .5.35 1 0m-1.5.45q.5.35 1 0"/>)}
      </g>}
      {[12.32,12.62].map(r => <circle key={r} r={r} fill="none" stroke="var(--map-land)" strokeWidth=".05"/>)}
      <circle r={radius} fill="var(--map-land)" stroke="var(--map-edge)" strokeWidth=".13" />
      <circle r="10.95" fill="none" stroke="var(--map-edge)" strokeWidth=".06" strokeDasharray=".18 .23" />
      <polygon points={river} stroke="var(--map-edge)" strokeWidth=".12" fill="var(--map-water)" />
      {!compact && Array.from({length:34},(_,i) => {
        const z = ((i*7.492)%21.74)-10.87;
        const x = riverX(z)+.67*Math.sin(i*2.53);
        return <path key={i} d={`M${(x-.32).toFixed(4)} ${z.toFixed(4)}h${(.4+.36*Math.sin(i)**2).toFixed(4)}`} stroke="var(--map-road)" opacity=".46" strokeWidth=".064" strokeLinecap="round"/>;
      })}
      {paths.map((path,i) => <polyline key={i} points={path.map(p => p.join(',')).join(' ')} fill="none" stroke="var(--map-road)" strokeWidth=".93" strokeLinecap="round" strokeLinejoin="round"/>)}
      <g transform={`translate(${islet.x} ${islet.z})`}>
        <circle r={islet.radius+.48} fill="none" stroke="var(--map-land)" strokeWidth=".07"/>
        <circle r={islet.radius} fill="var(--map-land)" stroke="var(--map-edge)" strokeWidth=".18"/>
        <path d="M-2.6.5 Q-1 1.2.6 0" fill="none" stroke="var(--map-road)" strokeWidth=".86"/>
      </g>
      <rect x={pier.start} y={pier.z-pier.width} width={pier.end-pier.start} height={pier.width*2} rx=".12" fill="var(--map-bridge)" stroke="var(--map-rail)" strokeWidth=".13"/>
      {Array.from({length:6},(_,i)=><path key={i} d={`M${pier.start+(i+1)*(pier.end-pier.start)/7} ${pier.z-pier.width}v${pier.width*2}`} stroke="var(--map-rail)" strokeWidth=".064"/>)}
      <g transform={`translate(${beacon.x} ${beacon.z}) scale(${compact?1.31:1})`} stroke="#304758" strokeWidth=".125" strokeLinejoin="round">
        <ellipse cy="1.62" rx="1.49" ry=".39" fill="var(--map-edge)" stroke="none"/>
        <path d="M-1 1.52h2L.65-.87h-1.3Z" fill="#fff6da"/>
        <path d="M-.88.68H.88L.77-.08H-.77Z" fill="#ed6951" stroke="none"/>
        <path d="M-1-.79h2m-1.54-.03v-.96H.54v.96" fill="#ffcf68"/>
        <path d="M-.8-1.78 0-2.4l.8.62Z" fill="#ed6951"/>
        <path d="M-.25 1.52v-.45a.25.25 0 0 1 .5 0v.45" fill="#304758"/>
      </g>
      <rect x={-bridge.length} y={-bridge.width} width={bridge.length*2} height={bridge.width*2} rx=".18" fill="var(--map-bridge)" stroke="var(--map-rail)" strokeWidth=".13" />
      {Array.from({length:9},(_,i) => <path key={i} d={`M${bridge.length*(i-4)/5} -.87v1.74`} stroke="var(--map-rail)" strokeWidth=".055"/>)}
      {trees.map(([x,z,s],i) => <g key={i} transform={`translate(${x} ${z}) scale(${s*.34})`} fill={isBlossom(i)?'var(--map-blossom)':'var(--map-pine)'}>
        <ellipse cy=".35" rx="1.05" ry=".83" fill="var(--map-edge)" opacity=".42"/>
        <circle r=".91"/><circle cx=".55" cy="-.36" r=".61"/><circle cx="-.56" cy="-.25" r=".57"/>
        <circle cx="-.18" cy="-.55" r=".62"/><circle cx="-.32" cy="-.57" r=".449" fill="white" opacity=".25"/>
      </g>)}
      {sites.map(site => <rect key={site.id} width="3.3" height="2.7" rx=".16" x="-1.65" y="-1.35" transform={`translate(${site.x} ${site.z}) rotate(${-site.angle*180/Math.PI})`} fill="var(--map-edge)" />)}
      <polyline data-route="" fill="none" stroke="var(--accent)" strokeWidth=".21" strokeDasharray=".33 .28" strokeLinecap="round" />
      {goal && <circle cx={goal.x} cy={goal.z} r=".37" fill="var(--accent)" stroke="var(--card)" strokeWidth=".15"/>}
    </svg>
    <span aria-hidden className="map-north">N</span>
    {expand ? <button type="button" className="map-expand" aria-label={lang==='zh'?'展开地图':'Expand map'} onClick={expand} aria-haspopup="dialog" /> :
      walk && <div className="map-walk" aria-hidden onClick={event => {
        const rect = event.currentTarget.getBoundingClientRect();
        walk({ x:mapCenter+((event.clientX-rect.left)/rect.width-.5)*span, z:((event.clientY-rect.top)/rect.height-.5)*span });
      }}/>}
    {!compact && walk && <button className="map-beacon" style={position(beacon)} aria-label={beaconLabel} title={beaconLabel} onClick={light ?? (()=>walk(lookout))}>
      <span>{lang==='zh'?'灯塔':'Lighthouse'}</span>
    </button>}
    {sites.map(site => <Link key={site.id} href={`/${site.id}`} className="location-pin" data-place={site.id} aria-label={labels[site.id]} title={labels[site.id]}
      data-active={active===site.id} style={position(site)}
      onFocus={() => select(site.id)} onBlur={() => select(null)} onMouseEnter={() => select(site.id)} onMouseLeave={() => select(null)}>
      <span><PlaceIcon id={site.id}/></span>{!compact && <strong>{labels[site.id]}</strong>}
    </Link>)}
    {letters.map(letter=>{
      const style={...position(letter),background:letter.ink};
      const label=lang==='zh'?`去收信，${letter.zh}`:`Find mail, ${letter.en}`;
      return compact ? <span className="map-seal" style={style} key={letter.slug} aria-hidden/> :
        <button className="map-seal" key={letter.slug} style={style} aria-label={label} title={label} onClick={()=>walk?.(letter)}><PlaceIcon id="about"/></button>;
    })}
    <div className="map-player" aria-hidden>
      <div className="view-cone" />
      <svg viewBox="0 0 26 26" width="26" height="26"><path d="M13 1.8 23 23 13 18 3 23Z" fill="var(--mint)" stroke="var(--on-mint)" strokeWidth="2.1" strokeLinejoin="round" /></svg>
    </div>
  </div>;
}
