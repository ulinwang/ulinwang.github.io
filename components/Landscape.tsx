import { useId } from 'react';

function Tree({ x, y, scale, bloom = false }: { x: number; y: number; scale: number; bloom?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cy="1" rx="59" ry="10" fill="#52985b" opacity=".6"/>
    <path d="M-15 0Q-6-60-12-125L12-122Q6-58 17 0Z" fill="#945536"/>
    <g fill={bloom?'#f58a78':'#3f9d65'}>
      <circle cx="-34" cy="-104" r="54"/><circle cx="33" cy="-108" r="56"/>
      <circle cy="-154" r="63" fill={bloom?'#ffad8d':'#71be62'}/>
    </g>
    <ellipse cx="-29" cy="-180" rx="25" ry="15" transform="rotate(-30 -29 -180)" fill="#fff6d7" opacity=".31"/>
    {[-1,1].map(s => <g key={s} transform={`translate(${45*s} ${-106+s*14})`}>
      <circle r="12" fill={bloom?'#ffcf9f':'#ffb633'}/><circle cx="-4" cy="-4" r="3" fill="#ffeeae"/>
    </g>)}
  </g>;
}

function Bookshop() {
  return <g transform="translate(357 438)">
    <path d="M-124 0V-152L0-275 124-152V0Z" fill="#ffc87d"/>
    <rect x="71" y="-259" width="38" height="82" rx="6" fill="#c96543"/>
    <rect x="66" y="-267" width="48" height="14" rx="5" fill="#f08f56"/>
    <path d="M-148-132 0-277 148-132" fill="none" stroke="#145b59" strokeWidth="34" strokeLinejoin="round"/>
    <path d="M-151-142 0-287 151-142" fill="none" stroke="#ffe5a6" strokeWidth="16" strokeLinejoin="round"/>
    <path d="M-155-149 0-300 155-149" fill="none" stroke="#288e80" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cy="-191" r="39" fill="#195452" stroke="#eea836" strokeWidth="7"/>
    <path d="M-24-210 0-204 24-210V-178L0-172-24-178Z" fill="#fff5cf"/>
    <path d="M0-204v32m-18-28 12 3m-12 5 12 3m24-11-12 3m12 5-12 3" fill="none" stroke="#195452" strokeWidth="3"/>
    <path d="M-33 0V-71a33 33 0 0 1 66 0V0Z" fill="#348e80" stroke="#653c31" strokeWidth="9"/>
    <circle cy="-68" r="17" fill="#ffd572" stroke="#653c31" strokeWidth="4"/>
    <path d="M0-85v34m-17-17h34" stroke="#653c31" strokeWidth="4"/>
    <circle cx="21" cy="-32" r="5" fill="#ffca53"/>
    <rect x="-137" y="-8" width="274" height="17" rx="8" fill="#ae623d"/>
    {[-1,1].map(side => <g key={side} transform={`translate(${83*side} -99)`}>
      <rect x="-31" width="62" height="87" rx="5" fill="#713d2f"/>
      {[0,1,2].map(row => <g key={row} transform={`translate(-25 ${row*26+6})`}>
        {[0,1,2,3,4].map(i => <rect key={i} x={i*10} y={(i+row)%2*5} width="8" height={20-(i+row)%2*5} rx="1" fill={['#79d9b7','#ff7c5e','#ffdf91','#7bb5ef','#fff3d3'][(i+row)%5]}/>)}
        <rect x="-7" y="20" width="64" height="4" fill="#ca8454"/>
      </g>)}
    </g>)}
    <path d="M-120-133H120L132-103H-132Z" fill="#ed573d"/>
    {Array.from({length:11},(_,i) => <path key={i} d={`M${(i-5.5)*21.82}-133h22L${(i-4.5)*24}-103a12 12 0 0 1-24 0Z`} fill={i%2?'#fff2ca':'#e85741'}/>)}
  </g>;
}

function Bear() {
  return <g transform="translate(417 437)">
    <ellipse cy="95" rx="59" ry="11" fill="#77452d" opacity=".28"/>
    <rect x="-51" y="25" width="102" height="47" rx="17" fill="#237a68"/>
    <g fill="#a8572d">
      <ellipse cx="-21" cy="80" rx="17" ry="18"/><ellipse cx="21" cy="80" rx="17" ry="18"/>
      <ellipse cx="43" cy="54" rx="15" ry="24" transform="rotate(-23 43 54)"/>
      <ellipse cx="-48" cy="36" rx="15" ry="26" transform="rotate(-47 -48 36)"/>
    </g>
    <ellipse cy="48" rx="41" ry="39" fill="#c5783e"/>
    <ellipse cy="56" rx="26" ry="25" fill="#ffdda5"/>
    <rect x="-45" y="19" width="90" height="20" rx="10" fill="#ee4926"/>
    <path d="M29 27 54 56 43 66 22 32" fill="#f45d34"/>
    {[-1,1].map(s => <g key={s} transform={`translate(${s*44} -41)`}>
      <circle r="22" fill="#ad5d30"/><circle r="13" fill="#ef9760"/>
    </g>)}
    <rect x="-60" y="-59" width="120" height="89" rx="43" fill="#c5783e"/>
    <path d="M0-56v-17" stroke="#1e695b" strokeWidth="5"/>
    <path d="M0-67Q-31-65-29-85Q-3-88 0-67" fill="#549f45"/><path d="M0-67Q26-62 28-80Q2-84 0-67" fill="#91c841"/>
    {[-1,1].map(s => <g key={s} transform={`translate(${23*s} -14)`}>
      <ellipse rx="6" ry="8" fill="#41242a"/><circle cx="-2" cy="-2" r="2" fill="white"/>
      <ellipse cx={s*13} cy="12" rx="8" ry="4" fill="#ff9c76"/>
    </g>)}
    <ellipse cy="3" rx="25" ry="17" fill="#ffdfa5"/>
    <ellipse cy="-4" rx="8" ry="6" fill="#41242a"/>
    <path d="M0 0v4m-10 0q5 6 10 0 5 6 10 0" fill="none" stroke="#41242a" strokeWidth="2.7" strokeLinecap="round"/>
  </g>;
}

export default function Landscape() {
  const id = useId().replace(/:/g,'');
  return <svg viewBox="0 0 720 720" aria-hidden className="landscape">
    <defs><clipPath id={`island${id}`}><circle cx="360" cy="360" r="332"/></clipPath></defs>
    <g className="aperture" clipPath={`url(#island${id})`}>
      <path d="M0 0h720v720H0z" fill="var(--sky)"/>
      <circle className="rising-sun" cx="486" cy="170" r="88" fill="#ffda78"/>
      <g className="clouds" fill="#fffaf1">
        <path d="M62 217a45 29 0 0 1 48-28 49 49 0 0 1 97 0 58 30 0 0 1 63 28Z"/>
        <path d="M457 234a34 23 0 0 1 37-27 38 38 0 0 1 74 2 51 29 0 0 1 55 25Z"/>
      </g>
      <g className="swallows" stroke="#27515e" fill="none" strokeLinecap="round" strokeWidth="5">
        <path d="M239 114q13-2 21 9 3-12 16-18M198 139q10 0 14 6 2-7 10-11"/>
      </g>
      <path d="M0 324Q76 216 243 307T489 325Q657 251 720 305V416H0Z" fill="#69bcb1"/>
      <path d="M0 383H720V720H0Z" fill="#52c4d5"/>
      <ellipse cx="350" cy="479" rx="318" ry="91" fill="#df9859"/>
      <ellipse cx="350" cy="454" rx="318" ry="93" fill="#afd470"/>
      <Tree x={135} y={444} scale={1.08} bloom/><Tree x={592} y={430} scale={1.04}/>
      <path d="M298 544l33-114h58l25 115Z" fill="#ffdf94"/>
      <Bookshop/>
      {[132,207,266,520,584].map((x,i) => <g key={x} transform={`translate(${x} ${463+i%3*22})`}>
        <path d="M0 0v14" stroke="#598243" strokeWidth="4"/>
        <circle r="10" fill={i%2?'#ff7d6e':'#fffbe3'}/><circle r="4" fill="#ffc345"/>
      </g>)}
      <Bear/>
      <g className="wavelets" fill="none" stroke="#cef8fb" strokeWidth="7" strokeLinecap="round"><path d="M129 586h77m25 0h31m58 67h65m-97-25h31m108-35h65m16 27h51m-188-42h39"/></g>
      <g className="duckling"><ellipse cx="355" cy="611" rx="35" ry="21" fill="#ffbf46"/><circle cx="375" cy="591" r="20" fill="#ffdb64"/><circle cx="382" cy="588" r="3.5" fill="#643d2c"/><ellipse cx="396" cy="596" rx="11" ry="4" fill="#ef6f32"/><ellipse cx="348" cy="611" rx="17" ry="10" fill="#ffe991"/></g>
    </g>
  </svg>;
}
