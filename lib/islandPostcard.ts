import { characters, type Character } from './characters';
import type { Letter } from './islandLetters';
import type { IslandCopy } from './island';
import { origin } from './site';

export const imprints: Record<Letter['mark'],string> = {
  sprout:'M12 20v-7C12 6 5 6 3 6c0 5 3 9 9 8 0-9 5-11 10-11 0 5-2 10-10 10M5 20q7-4 14 0',
  graph:'M6 7l11-3 2 12-12 4-1-13ZM7 20 17 4M9 7a3 3 0 1 0-6 0 3 3 0 0 0 6 0M21 16a2.5 2.5 0 1 0-5 0 2.5 2.5 0 1 0 5 0',
  cloud:'M13 18H6a4 4 0 1 1 0-8 6 6 0 0 1 12 0 4 4 0 1 1 0 8h-4a4 4 0 1 1 1-7.8c3.5 1.2 1.5 5.7-.9 3.9',
  music:'M9 17.5a3.3 2.5 0 1 1-6.6 0 3.3 2.5 0 1 1 6.6 0V6l11-3v12a3.3 2.5 0 1 1-6.6 0 3.3 2.5 0 1 1 6.6 0M9 9l11-3',
};

export function printPostcard(frame: HTMLCanvasElement, copy: IslandCopy, zh: boolean, id: Character, letters: Letter[], flying: boolean) {
  const card=document.createElement('canvas');
  const portrait=frame.height>frame.width;
  const width=portrait?1200:1800, margin=width*.0275;
  const w=width-2*margin;
  const ratio=Math.min(1.94,Math.max(.63,frame.width/frame.height));
  const h=Math.round(w/ratio);
  card.width=width;
  card.height=Math.round(margin+h+width*(portrait?.3:.217));
  const ctx=card.getContext('2d');
  if (!ctx) return null;
  const day=new Date();
  const date=[day.getFullYear(),day.getMonth()+1,day.getDate()].map(n=>String(n).padStart(2,'0')).join('.');
  const traveler=characters.find(c=>c.id===id)!;
  const font='Manrope, "Noto Sans SC Display", "PingFang SC", sans-serif';
  ctx.fillStyle='#fbf5e7';
  ctx.fillRect(0,0,width,card.height);
  const scale=Math.max(w/frame.width,h/frame.height);
  ctx.drawImage(frame,(frame.width-w/scale)*.5,(frame.height-h/scale)*.5,w/scale,h/scale,margin,margin,w,h);
  ctx.translate(0,margin+h);
  ctx.scale(width/1000,width/1000);
  const bottom=portrait?300:217;
  const sea='#19443f';
  const title=zh?`来自${copy.title}`:`From ${copy.title}`;
  ctx.fillStyle=sea;
  ctx.font=`740 ${portrait?60:48}px ${font}`;
  ctx.fillText(title,32,portrait?83:64,602);
  ctx.font=`550 ${portrait?28:21}px ${font}`;
  ctx.fillText(`${date}   /   ${zh?traveler.zh:traveler.en}   /   ${flying?(zh?'空中邮路':'By air'):(zh?'徒步环岛':'On foot')}`,34,portrait?130:101,594);
  ctx.strokeStyle=sea;
  ctx.lineWidth=1.8;
  ctx.setLineDash([3,6]);
  ctx.beginPath(); ctx.moveTo(32,bottom-64); ctx.lineTo(968,bottom-64); ctx.stroke();
  ctx.setLineDash([]);
  ctx.font=`650 ${portrait?24:18}px ${font}`;
  ctx.fillText(copy.name,34,bottom-23,228);
  ctx.textAlign='right';
  ctx.fillText(new URL(origin).host,966,bottom-23);
  ctx.textAlign='left';
  if (letters.length) {
    letters.forEach((letter,i)=>{
      ctx.save();
      ctx.translate(656+i*77,portrait?104:75);
      ctx.rotate((i%2?1:-1)*.08);
      ctx.fillStyle=letter.ink;
      ctx.fillRect(-30,-40,60,80);
      ctx.fillStyle='#fbf5e7';
      for (let j=-4;j<=4;j++) for (const s of [-1,1]) {
        ctx.beginPath(); ctx.arc(30*s,j*9,2.35,0,Math.PI*2); ctx.fill();
        if (j>=-3 && j<=3) { ctx.beginPath();ctx.arc(j*9,s*40,2.35,0,Math.PI*2);ctx.fill(); }
      }
      ctx.strokeStyle=sea; ctx.lineWidth=1.2; ctx.strokeRect(-23,-32,46,64);
      ctx.translate(-22,-22); ctx.scale(44/24,44/24);
      ctx.lineCap='round'; ctx.lineJoin='round'; ctx.lineWidth=1.65;
      ctx.stroke(new Path2D(imprints[letter.mark]));
      ctx.restore();
    });
  }
  ctx.save();
  ctx.translate(885,portrait?132:88);
  ctx.rotate(-.19);
  ctx.strokeStyle=ctx.fillStyle='#be412cc7';
  ctx.lineWidth=2;
  for (const r of [54,60]) { ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.stroke(); }
  ctx.textAlign='center';
  ctx.font=`800 16px ${font}`;
  ctx.fillText(zh?'友林岛邮局':'YOULIN',0,-21);
  ctx.font=`700 12px ${font}`;
  ctx.fillText(date,0,34);
  ctx.lineWidth=3;
  ctx.stroke(new Path2D('M-30 0L30 -14 10 19 -6 7 -13 14 -12 5ZM-12 5L30 -14 -6 7'));
  for (let i=-1;i<=1;i++) ctx.stroke(new Path2D(`M-58 ${i*8} q-14 7-30 0t-30 0t-30 0`));
  ctx.restore();
  return card;
}
