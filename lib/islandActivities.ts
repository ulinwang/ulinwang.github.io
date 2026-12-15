import { beacon, bridge, isBlossom, islet, lookout, riverWidth, riverX, trees, type Point } from './island';
import { standable } from './islandTravel';

export type Activity = { kind:'gull' | 'duck' | 'bridge' | 'beacon' } | { kind:'tree'; index:number };
export type Action = 'call' | 'bye' | 'feed' | 'tune' | 'petals' | 'fruit' | 'beacon';
export type Gesture = { action: Action; age: number };
export const excursions: Activity[] = [
  {kind:'duck'}, {kind:'bridge'},
  {kind:'tree',index:2}, {kind:'tree',index:15},
];

export function actionFor(target: Activity, following: boolean): Action {
  switch (target.kind) {
    case 'duck': return 'feed';
    case 'bridge': return 'tune';
    case 'beacon': return 'beacon';
    case 'tree': return isBlossom(target.index) ? 'petals' : 'fruit';
    case 'gull': return following ? 'bye' : 'call';
  }
}

const bird: Activity={kind:'gull'}, duck: Activity={kind:'duck'}, music: Activity={kind:'bridge'}, light: Activity={kind:'beacon'};
const groves: Activity[]=trees.map((_,index)=>({kind:'tree',index}));
export function nearbyActivity(p: Point, flying: boolean): Activity {
  if (flying) return bird;
  if (Math.hypot(p.x-islet.x,p.z-islet.z)<=islet.radius) return light;
  if (Math.abs(p.x)<=bridge.length && Math.abs(p.z)<bridge.width) return music;
  if (p.z<=-1.5 && p.z>=-8.5 && Math.abs(p.x-riverX(p.z))<riverWidth(p.z)+1.36) return duck;
  let nearest=bird, distance=1.54;
  trees.forEach(([x,z],i)=>{
    const d=Math.hypot(x-p.x,z-p.z);
    if (d<distance) { nearest=groves[i]; distance=d; }
  });
  return nearest;
}

export function beaconView(p: Point) {
  const facing=Math.atan2(beacon.x-p.x,p.z-beacon.z);
  return {facing,yaw:facing-.59,pitch:-.055};
}

export function approach(p: Point, target: Activity): Point | null {
  if (target.kind==='gull') return p;
  const near=nearbyActivity(p,false);
  if (target.kind==='beacon') return near.kind==='beacon' ? p : lookout;
  if (target.kind==='duck') {
    if (near.kind==='duck') return p;
    const z=-2.4, bank=p.x>riverX(p.z)?1:-1;
    return {x:riverX(z)+bank*(riverWidth(z)+.74),z};
  }
  if (target.kind==='bridge') return near.kind==='bridge'?p:{x:0,z:0};
  if (target.kind!=='tree') return null;
  const [x,z,s]=trees[target.index];
  if (Math.hypot(x-p.x,z-p.z)<1.18) return p;
  const bearing=Math.atan2(p.z-z,p.x-x);
  for (const r of [.57+.124*s,1.22,1.45]) {
    for (let i=0;i<24;i++) {
      const a=bearing+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12;
      const px=x+r*Math.cos(a), pz=z+r*Math.sin(a);
      if (standable(px,pz)) return {x:px,z:pz};
    }
  }
  return null;
}
