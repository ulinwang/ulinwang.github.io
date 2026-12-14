import { useId } from 'react';

function Pine({ x, y, s }: { x: number; y: number; s: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="currentColor">
    <path d="M-15 0 Q7-18 -3-57 L-11-87 Q-17-115 4-147 Q-6-111-3-92 L7-62 Q18-19 6 1Z" />
    <path d="M0-48q-8-23-44-29M-6-84q19-18 53-17M-6-107q-14-15-29-13M1-69l12-7 33 5" fill="none" stroke="currentColor" strokeWidth="4" />
    {[[0,-144,37],[-33,-119,32],[38,-102,39],[-49,-80,42],[40,-73,27],[8,-130,21]].map(([cx,cy,r]) => <g key={cy} transform={`translate(${cx} ${cy})`}>
      <ellipse rx={r} ry={r * 0.23} />
      {Array.from({ length: 11 }, (_, i) => <ellipse key={i} cx={r * (i - 5) / 5.7} cy={-Math.sin(i * 0.31) * r * 0.19} rx={r * 0.21} ry={r * (0.13 + (i % 4) / 27)} />)}
    </g>)}
  </g>;
}

function Pavilion() {
  return <g fill="currentColor">
    <path d="M-68 0H68v-6H-68zM-56-6H56v-7H-56z" />
    {[-46,-26,25,45].map(x => <path key={x} d={`M${x}-8v-58h5v58Z`} />)}
    <path d="M-57-53H57v-7H-57ZM-46-19H50v-2H-46Z" />
    <path d="M0-119C-12-87-53-65-88-78Q-84-66-71-63H71Q84-66 88-78C57-64 14-86 0-119Z" />
    <g fill="none" stroke="var(--sky)" strokeWidth="1.2">
      {[-65,-50,-35,-20,20,35,50,65].map(x => <path key={x} d={`M0-111 Q${x * 0.33}-78 ${x}-66`} />)}
    </g>
    <path d="M-1-124h2v17h-2Z" /><circle cy="-121" r="3" />
    {[-60,60].map(x => <g key={x} transform={`translate(${x} -51)`}><path d="M0-13v31" stroke="currentColor" strokeWidth="2"/><ellipse rx="6" ry="9" fill="var(--accent)" /></g>)}
  </g>;
}

export default function Landscape() {
  const uid = useId().replace(/:/g, '');
  return <svg viewBox="0 0 720 720" aria-hidden className="landscape">
    <defs>
      <clipPath id={`moon${uid}`}><circle cx="360" cy="360" r="319" /></clipPath>
      <pattern id={`hatch${uid}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0V5" stroke="currentColor" strokeWidth="1.35" /></pattern>
      <linearGradient id={`mist${uid}`} x1="0" x2="0" y1="0" y2="1"><stop stopColor="currentColor" stopOpacity=".42"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></linearGradient>
      <path id={`ridge${uid}`} d="M-28 440 80 267Q102 239 132 259L166 289 232 211Q248 194 265 213L325 278 349 258Q357 252 368 265L430 322 501 277 542 306 692 210 754 503H-28Z" />
    </defs>
    <g className="aperture" clipPath={`url(#moon${uid})`}>
      <path d="M0 0h720v720H0z" fill="var(--sky)" />
      <g className="far">
        <circle className="rising-sun" cx="405" cy="226" r="99" fill="var(--accent)" />
        <g className="clouds" fill="var(--sky)"><path d="M65 185q78-2 105-11 32-16 62-2 35 13 160 13Q218 190 65 185ZM428 247q41-2 78-10 21-9 42-3 24 12 139 13Z" /></g>
        <path d="M-20 330 128 202 144 218 215 164 259 198 292 167 384 270 422 253 497 310 580 206 720 264V458H-20Z" fill="var(--sky)" />
        <path d="M-20 330 128 202 144 218 215 164 259 198 292 167 384 270 422 253 497 310 580 206 720 264V458H-20Z" fill={`url(#mist${uid})`} opacity=".45" />
        <use href={`#ridge${uid}`} fill="var(--sky)" />
        <use href={`#ridge${uid}`} fill={`url(#mist${uid})`} />
        <use href={`#ridge${uid}`} fill={`url(#hatch${uid})`} opacity=".32" />
        <path d="M-20 240Q147 355 217 302Q271 289 325 325L436 380Q537 285 595 308L732 237V458H-20Z" fill="var(--sky)" />
        <path d="M-20 240Q147 355 217 302Q271 289 325 325L436 380Q537 285 595 308L732 237V458H-20Z" fill={`url(#mist${uid})`} />
      </g>
      <g className="swallows" stroke="currentColor" fill="none" strokeLinecap="round">
        <path d="M234 142q14-1 21 9 3-12 16-18M192 151q10 0 14 6 2-7 10-11M277 113q7-2 12 4 3-7 12-9" strokeWidth="3" />
      </g>
      <g className="middle">
        <Pine x={556} y={358} s={0.72} /><Pine x={614} y={373} s={1.08} />
        <g transform="translate(467 368) scale(.78)"><Pavilion /></g>
        <path d="M315 415q102-18 114-53l94 1Q562 327 703 348v72Z" fill="currentColor" />
        <g fill="none" stroke="var(--sky)" strokeWidth="2"><path d="M380 403h255m-231-11h88m44 0h119m-235-11h111" /></g>
        <path d="M0 414H720V720H0Z" fill="var(--sky)" />
        <path d="M94 460Q315 261 548 460v22h-76a135 94 0 0 0 -270 0H94Z" fill="currentColor" />
        <path d="M104 437Q320 243 545 438" stroke="currentColor" strokeWidth="4" fill="none"/>
        {Array.from({length:21},(_,i) => { const k = i / 20; return <rect key={i} x={102 + k * 440} y={430 - 387 * k * (1-k)} width="4.5" height="28" fill="currentColor" />; })}
        <g transform="translate(302 331)" fill="currentColor"><circle cy="-9" r="5"/><path d="M-3-4h6l6 25H-10ZM-1 12l-6 14h3l5-9 6 8h3L6 13Z"/><path d="M-7 7 6-20" stroke="currentColor" strokeWidth="2"/><path d="M-19-27Q8-46 26-7Z" fill="var(--accent)"/></g>
        <path d="M125 486H201a135 91 0 0 0 271 0h76Q316 679 125 486" fill={`url(#mist${uid})`} opacity=".45" />
        {Array.from({length:64},(_,i) => <path key={i} d={`M${(i * 113) % 696} ${427 + (i * 31) % 221}h${14 + (i*37) % 150}`} stroke="currentColor" strokeWidth={i % 3 + .5} opacity=".22" />)}
        <path d="M0 478h245m185 0h264M193 491h122m130 3h201" stroke="currentColor" fill="none" strokeWidth="2" />
      </g>
      <g className="near" fill="currentColor">
        <path d="M-10 337q120 0 164 99l110 51H-10Zm730 44q-94 28-124 61l-99 37h223Z" />
        <Pine x={88} y={450} s={1.45} /><Pine x={150} y={450} s={0.93} />
        <path d="M0 511q105-37 184 46t208 94l336-172v250H0Z" opacity=".13" />
        <path d="M0 566q84-53 171 18t232 89l122-59 195-82v175H0Z" />
        <g className="boat"><path d="M344 561q61 8 117-5l-21 14h-74Z"/><path d="M380 559q14-33 40-1Zm41-3 28-40" stroke="currentColor" strokeWidth="2.2"/><circle cx="438" cy="531" r="4.2"/><path d="m436 536-12 19h18l-2-19Z"/><path d="M336 576h147m-105 7h54" stroke="currentColor" fill="none" /></g>
      </g>
    </g>
    <circle cx="360" cy="360" r="319" fill="none" stroke="currentColor" strokeOpacity=".24" />
    <circle className="orbit" cx="360" cy="360" r="336" fill="none" stroke="currentColor" strokeOpacity=".42" strokeDasharray="1470 641" />
    <circle cx="696" cy="360" r="5.5" fill="var(--accent)" />
  </svg>;
}
