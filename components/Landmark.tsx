import type { SiteId } from '@/lib/island';

const palette = {
  projects: ['#ade0e6','#158979','#104f55','#f9ca69'],
  intro: ['#b2cfe7','#3975ad','#223e6b','#f7bc55'],
  blog: ['#ffdaa0','#cb672f','#823d28','#fab842'],
  about: ['#f7c6b9','#d85242','#923139','#fff2a5'],
};

function Trees({ x, y, scale }: { x: number; y: number; scale: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-22 0Q-28-33-17-41Q-10-46-6-34Q3-81 15-68T21 0" fill="#398874"/>
    <path d="M-21-5Q-21-46-16-40L-9-13Q-8-49 8-69L6-6" fill="#73b783"/>
    <path d="M9-44V2M9-18l8-10M-14-22l2 24" stroke="#24544c" strokeWidth="3" fill="none"/>
  </g>;
}

export default function Landmark({ id }: { id: SiteId }) {
  const [sky, roof, shadow, trim] = palette[id];
  return <svg className="landmark-art" viewBox="0 0 240 190" aria-hidden="true" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path fill={sky} d="M0 0h240v190H0z"/>
    <circle cx="53" cy="47" r="26" fill="#ffefaa"/>
    <path d="M-8 73h74Q64 59 46 61Q38 39 20 52L9 64Q-3 60-8 73Zm173-8h74q-2-10-15-10-5-17-22-11-9 2-10 13-16-5-27 8Z" fill="#fffcf0"/>
    <path d="M0 121Q32 83 91 126Q149 151 240 95V190H0" fill="#84bda0"/>
    <path d="M0 138q47-37 125-4 68-33 115-9v65H0" fill="#b3d78e"/>
    <Trees x={42} y={146} scale={.82}/><Trees x={201} y={146} scale={1}/>
    <path d="M0 152Q100 129 240 150V190H0" fill="#92c679"/>
    <path d="M121 148q-36 22-3 42h41q-47-26-20-42" fill="#f6d28f"/>
    <ellipse cx="117" cy="150" rx="88" ry="7" fill="#173939" opacity=".18"/>
    <g fill="#fff2cc">
      <path d="M65 150V95l57-35 57 35v55Z"/>
      <path d="M65 150V95l15-7v62Z" fill={shadow} opacity=".26"/>
      <path d="M107 150v-23a15 15 0 0 1 30 0v23" fill={shadow}/>
      <path d="M111 150v-22a11 11 0 0 1 22 0v22" fill={roof}/>
      <circle cx="127" cy="136" r="2.2" fill={trim}/>
      {[84,160].map(x=><g key={x} transform={`translate(${x} 114)`}>
        <path d="M-8 21V8a8 8 0 0 1 16 0v13Z" fill={shadow}/>
        <path d="M-4 17V8a4 4 0 0 1 8 0v9" fill={trim}/>
        <path d="M-9 11H9M0 1v18" stroke={shadow} strokeWidth="2"/>
      </g>)}
      {id==='projects' && <>
        <path d="M65 104V48q33-6 57 18 21-22 57-18v56q-38-8-57 3-19-11-57-3" fill={shadow}/>
        <path d="M68 94V56q28 0 54 18 21-19 54-18v38q-33-5-54 9-21-14-54-9"/>
        <path d="M60 91V42q35-3 62 20 24-23 62-20v49q-32-7-62 9-27-17-62-9" fill={roof}/>
        <path d="M122 62v38q29-17 62-9V42q-37-1-62 20" fill={shadow} opacity=".45"/>
        <path d="M76 50q18 1 34 12m25-1q14-10 33-11" stroke={trim} strokeWidth="2.8"/>
        <path d="M148 56l14-3v57l-7-6-7 10" fill="#ed5144"/>
      </>}
      {id==='intro' && <>
        <path d="M68 95a54 54 0 0 1 108 0" fill={roof}/>
        <path d="M122 41q-29 19-29 54H69q0-43 53-54" fill="#a5dbed"/>
        <path d="M132 43q21 12 21 52h23q-1-42-44-52" fill={shadow}/>
        <path d="M121 42q27 23 18 51" stroke={shadow} strokeWidth="12"/>
        <g transform="rotate(-32 133 72)">
          <path d="M126 64h38v17h-38Z" fill={shadow}/><path d="M153 60h42v25h-42Z"/>
          <path d="M153 76h42v9h-42Z" fill={trim}/><rect x="188" y="56" width="10" height="33" rx="3" fill={shadow}/>
        </g>
        <path d="M60 95h124v9H60Z" fill={shadow}/><path d="M65 96h111" stroke={trim} strokeWidth="3"/>
      </>}
      {id==='blog' && <>
        <path d="M154 48q32-7 19 15-4 7-21 8" stroke="#fff6db" strokeWidth="8"/>
        <path d="M86 41q2 43 35 43 31 0 37-43"/>
        <ellipse cx="122" cy="42" rx="36" ry="7"/><ellipse cx="121" cy="43" rx="31" ry="4" fill={shadow}/>
        <path d="M116 31q-13-9 0-18m13 18q-7-5 0-11" stroke="white" strokeWidth="3.5"/>
        <path d="M55 99l13-21h108l13 21" fill={trim}/>
        {Array.from({length:9},(_,i)=><path key={i} d={`M${68+i*12} 78h12l${-13+(i+1)*26/9} 21q-7.45 15-14.89 0Z`} fill={i%2?'#fff0cc':roof}/>)}
      </>}
      {id==='about' && <>
        <path d="M55 102 68 75h108l13 27" fill={roof}/>
        <path d="M95 98V52h54v46"/><path d="M88 56l34-34 34 34Z" fill={roof}/>
        <circle cx="122" cy="74" r="16" fill="#fffcf2" stroke={shadow} strokeWidth="4"/>
        <path d="M122 64v10l7 5" stroke={shadow} strokeWidth="2.8"/>
        <path d="M55 101h134" stroke={shadow} strokeWidth="5"/>
        <path d="M190 152v-21h17v21m-21-21a12 12 0 0 1 25 0" fill={roof}/><path d="M193 132h11" stroke={shadow} strokeWidth="3"/>
      </>}
      <path d="M101 151h42m-47 5h52" stroke="#f9e8bf" strokeWidth="4"/>
      <path d="m16 160 5 2m18 14 6-4m17-12 8 3m-15 20 4-1m110-16 5 2m11 11 5-3m22-10 7-2" stroke="#fff0ac" strokeWidth="3"/>
      <path d="M16 33q6-3 10 3 4-6 10-3m41-11q5-2 8 2 3-4 8-2" stroke="#24444d" strokeWidth="2" fill="none"/>
    </g>
  </svg>;
}
