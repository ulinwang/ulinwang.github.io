export type Box = { x:number; y:number; w:number; h:number };
export type LabelBox = Box & { visible:boolean };

function overlaps(x: number, y: number, w: number, h: number, b: Box) {
  return b.w>0 && b.h>0 && x<b.x+b.w+9 && x+w+9>b.x && y<b.y+b.h+9 && y+h+9>b.y;
}

export function placeLabel(sx: number, sy: number, width: number, height: number, hud: Box[], labels: LabelBox[], index: number) {
  const {w,h}=labels[index];
  const bottom=height-(width<701 && (sx<155 || sx>width-100) ? 148 : 82);
  if (sx<0 || sx>width || sy<12 || sy>bottom || w>width-16) return null;
  const x=Math.round(Math.max(8,Math.min(width-w-8,sx-w/2)));
  const start=Math.round(sy-h);
  let y=Math.max(10,start);
  for (const box of hud) {
    if (overlaps(x,y,w,h,box)) y=box.y+box.h+10;
  }
  if (y-start>Math.min(114,height*.18) || y+h>bottom) return null;
  for (let i=0;i<index;i++) {
    const other=labels[i];
    if (other.visible && overlaps(x,y,w,h,other)) return null;
  }
  return {x,y};
}
