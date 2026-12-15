import type { ProjectMeta } from '@/lib/content';
import { useUiPrefs } from './UiPrefs';

export function Motif({ slug }: { slug: string }) {
  const range = (n: number) => Array.from({length:n},(_,i) => i);
  const motifs: Record<string,() => React.ReactNode> = {
    'kimi-careers': () => <><circle cx="100" cy="100" r="47"/>{range(12).map(i => <rect key={i} width="16" height="25" x="92" y="9" transform={`rotate(${i*30} 100 100)`} fill={i%3===0?'currentColor':'none'}/>)}</>,
    'kimi-claw': () => <g strokeWidth="4"><rect x="19" y="46" width="162" height="108" rx="5"/><path d="m20 49 80 62 80-62M20 153l57-59m46 0 57 59"/></g>,
    'kimi-annual-report': () => <>{range(9).map(i => <ellipse key={i} cx="100" cy="100" rx={10*i+3} ry="83"/>)}<circle cx="100" cy="100" r="18" fill="currentColor"/></>,
    'kimi-spring': () => <>{range(13).map(i => <circle key={i} cx="100" cy="100" r={37+i*4}/>)}<circle cx="100" cy="100" r="8" fill="currentColor"/></>,
    'kimi-seo': () => range(7).map(i => <g key={i} transform={`translate(${i*9} ${i*10})`}><path d="M26 109V20H122V30"/><path d="M26 109 36 109"/>{i===6 && <path d="M122 30V109H36M40 40H108M40 54H108M40 68H82"/>}</g>),
    poly: () => range(18).map(i => <ellipse key={i} cx="100" cy="100" rx="86" ry="39" transform={`rotate(${i*10} 100 100)`}/>),
    'defi-twinmarket': () => range(16).map(i => <path key={i} d={`M${10+i*6} 15 Q${14+i*6} ${186-i*6} 188 ${191-i*6}`}/>),
    'sis-nova': () => range(12).map(i => <path key={i} d="M100 100 83 28 100 8 117 28Z" transform={`rotate(${i*30} 100 100)`} fill={i%2?'currentColor':'none'}/>),
    'sis-knowledge-navigator': () => range(8).map(i => <g key={i} transform={`rotate(${i*45} 100 100)`}><circle cx="100" cy="22" r="10" fill="currentColor"/><path d="M100 22 155 155H45L100 22V100"/></g>),
    stdkg: () => range(10).map(i => <path key={i} d={`M18 ${54+i*10}l82-39 82 39-82 39Z`} strokeWidth="2.6"/>),
    'llm-literature-recommendation': () => range(14).map(i => <rect key={i} x="30" y="28" width="86" height="125" transform={`rotate(${i*5-25} 92 133)`}/>),
    'cultural-heritage-kg': () => range(5).map(i => <path key={i} transform={`translate(0 ${i*11-20})`} d="M10 120h118a36 36 0 1 0-36-36h-46a18 18 0 1 1 18-18M64 146h102a19 19 0 1 0 0-38" strokeWidth="2.25"/>),
    kimusic: () => range(35).map(i => { const h=10+70*Math.abs(Math.sin(i*.17)*Math.cos(i*.39)); return <path key={i} d={`M${15+i*5} ${(100-h).toFixed(3)}v${(h*2).toFixed(3)}`} strokeWidth="3"/>; }),
  };
  return <svg className="motif" viewBox="0 0 200 200" stroke="currentColor" strokeWidth="1.45" fill="none" aria-hidden>{(Object.hasOwn(motifs,slug) ? motifs[slug] : motifs.poly)()}</svg>;
}

export function BookCover({ project }: { project: ProjectMeta }) {
  const { lang } = useUiPrefs();
  const label = lang==='zh'?project.spine:project.spineEn;
  return <span className="book-cover" data-tone={project.tone} aria-hidden>
    <span className="cover-label" data-long={label.length>10}>{label}</span>
    {project.cover ? <span className="cover-image" style={{backgroundImage:`url(${JSON.stringify(project.cover)})`}} /> : <Motif slug={project.slug}/>}
    <span className="imprint"><span>{lang==='zh'?'王友林':'UlinWang'}</span><i>{String(project.order).padStart(2,'0')}</i></span>
  </span>;
}
