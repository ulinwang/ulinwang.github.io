import * as T from 'three';
import { bridge, mapCenter, mapRadius, spawn, type Point } from './island';
import { standable, obstacles, terrainY } from './islandTravel';
import { Model, type XYZ } from './islandShapes';
import type { Letter } from './islandLetters';

const { damp, clamp, smoothstep, lerp } = T.MathUtils;
const range = mapRadius-1;
export const inFlightRange = (p: Point) => Math.hypot(p.x-mapCenter,p.z)<=range+.001;

export function landingZone(p: Point) {
  const clear = (x: number, z: number) => standable(x,z) && (Math.abs(x)<bridge.length && Math.abs(z)<.48 ||
    obstacles.every(o => (x-o.x)**2+(z-o.z)**2 > (o.radius+(o.height>2?.52:.18))**2));
  if (clear(p.x,p.z)) return { x:p.x, z:p.z };
  for (let r=.22;r<=range;r+=.22) {
    for (let i=0;i<36;i++) {
      const a=i*Math.PI/18, x=p.x+r*Math.sin(a), z=p.z+r*Math.cos(a);
      if (clear(x,z)) return {x,z};
    }
  }
  return {x:spawn.x,z:spawn.z};
}

function foldedPaper(dark: boolean) {
  const m = new Model();
  const paper = 0xfff9dd, mint = 0x46cead, red = 0xf8654b, blue = 0x23546b;
  function facet(a: XYZ, b: XYZ, c: XYZ, color: number) {
    const face = new T.BufferGeometry();
    face.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));
    m.add(face,color,[0,0,0]);
  }
  const nose: XYZ = [0,.064,-1.94];
  for (const s of [-1,1]) {
    const spine: XYZ = [s*.115,0,.63], keel: XYZ = [0,-.32,.72];
    const edge = (t: number): XYZ => [s*(.115+1.38*t),.182*t,.63+.37*t];
    facet(nose,keel,spine,0xd39e69);
    facet(nose,spine,edge(.58),paper);
    facet(nose,edge(.58),edge(.82),0xffefc4);
    facet(nose,edge(.82),edge(.87),red);
    facet(nose,edge(.87),edge(.915),paper);
    facet(nose,edge(.915),edge(1),mint);
    facet(nose,edge(1),[s*1.56,.405,1.07],blue);
    m.bar(nose,edge(1),.012,0xfffce9,5);
    m.bar(nose,spine,.009,0xd5af7e,5);
    for (let i=0;i<3;i++) m.box([.115,.012,.045],[s*(.31+i*.18),.044+i*.023,.55+i*.046],i%2?red:blue,[0,-s*.26,s*.12]);
  }
  m.drum(.158,.158,.012,[.77,.114,.174],red,32,[0,0,.128]);
  m.drum(.098,.098,.016,[.77,.12,.174],paper,32,[0,0,.128]);
  m.drum(.055,.055,.02,[.77,.125,.174],mint,20,[0,0,.128]);
  const wing=m.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:dark?0x382b24:0x140f08}));
  wing.castShadow=false;
  wing.visible=false;
  return wing;
}

function streamer(scene: T.Scene, side: number) {
  const n=22, geometry=new T.BufferGeometry();
  const strip = new T.BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage);
  const indices: number[]=[];
  for(let i=0;i<2*(n-1);i+=2) indices.push(i,i+1,i+2,i+1,i+2,i+3);
  geometry.setIndex(indices);
  geometry.setAttribute('position',strip);
  const mesh = new T.Mesh(geometry,new T.MeshBasicMaterial({color:side<0?0xff7962:0x7cffe0,side:T.DoubleSide,transparent:true,opacity:.88,depthWrite:false}));
  mesh.frustumCulled=mesh.visible=false;
  scene.add(mesh);
  const line=Array.from({length:n},()=>new T.Vector3());
  const tip=new T.Vector3(), behind=new T.Vector3();
  return (wing: T.Mesh, dt: number, time: number, reduced: boolean) => {
    if (!wing.visible || reduced) { mesh.visible=false; return; }
    tip.set(side*1.46,.18,.98).applyMatrix4(wing.matrixWorld);
    behind.set(0,0,.049).applyQuaternion(wing.parent!.quaternion);
    const k=1-Math.exp(-dt*24);
    for (let i=n-1;i>=0;i--) {
      const point=line[i], t=i/(n-1);
      if (!mesh.visible || !i) point.copy(tip);
      else point.lerp(line[i-1],k).addScaledVector(behind,k);
      const w=(1-t*.91)*.042, y=point.y+t*(.122*Math.sin(7*time-6*t)-.14);
      strip.setXYZ(i*2,point.x-w,y+w,point.z+w);
      strip.setXYZ(i*2+1,point.x+w,y-w,point.z-w);
    }
    mesh.visible=true;
    strip.needsUpdate=true;
  };
}

export function mailRoute(origin: Point, letters: Letter[]) {
  const points=[origin,...letters,{x:-1.45,z:10.13}].map(p=>new T.Vector3(p.x,0,p.z));
  if (points[0].distanceTo(points[1])<2) points.splice(1,0,new T.Vector3(0,0,-5.5));
  const curve=new T.CatmullRomCurve3(points);
  const segments=points.length-1, lead=segments-letters.length-1;
  const path=curve.getPoints(segments*10).map(({x,z})=>({x,z}));
  const position=new T.Vector3();
  let progress=0;
  return {
    path,position,
    get done() { return progress>=segments; },
    get index() { return Math.floor(10*progress); },
    get yaw() { return .42*Math.sin(progress*1.33)+.11; },
    advance(dt: number) {
      const old=Math.floor(progress);
      progress=Math.min(segments,progress+dt/2.96);
      const t=progress-old;
      const eased=old+t-.36*Math.sin(2*Math.PI*t)/(2*Math.PI);
      curve.getPoint(eased/segments,position);
      return Math.floor(progress)>old ? letters[old-lead] : undefined;
    },
  };
}

export function makeFlight(scene: T.Scene, traveler: T.Group, pose: typeof spawn, dark: boolean, restored: boolean) {
  const wing=foldedPaper(dark);
  traveler.add(wing);
  const streamers=[streamer(scene,-1),streamer(scene,1)];
  const velocity=new T.Vector2();
  let start={x:pose.x,z:pose.z}, end=start;
  let roll=0, surge=0, base=0, progress=Number(restored);
  const state = {
    flying:restored, level:progress, height:0, speed:0,
    get moving() { return progress!==Number(state.flying); },
    get landing() { return end; },
    toggle(currentLift: number) {
      state.flying=!state.flying;
      if (!progress) base=currentLift;
      if (!state.flying) {
        base=state.speed=0;
        start={ x:pose.x,z:pose.z };
        end=landingZone(pose);
        velocity.set(0,0);
      }
    },
    reset() {
      state.flying=false;
      base=progress=state.level=state.height=state.speed=surge=roll=0;
      velocity.set(0,0);
    },
    boost() { if (state.flying) surge=1; },
    trace(dx: number, dz: number, dt: number) {
      velocity.set(dx/(dt||1),dz/(dt||1));
      state.speed=velocity.length();
    },
    advance(dt: number, reduced: boolean, time: number) {
      const was=progress;
      progress=reduced ? Number(state.flying) : clamp(progress+(state.flying?1:-1)*dt/1.32,0,1);
      state.level=smoothstep(progress,0,1);
      if (!state.flying && was>0) {
        const t=1-smoothstep(progress,.67,1);
        pose.x=lerp(start.x,end.x,t);
        pose.z=lerp(start.z,end.z,t);
      }
      if (!progress) base=0;
      state.height=lerp(base,6.9-terrainY(pose.x,pose.z)+.125*Math.sin(time*1.86),state.level);
      surge=Math.max(0,surge-dt*.77);
      return was>0 && !progress;
    },
    move(dt: number, dx: number, dz: number, fast: boolean, target: boolean, reduced: boolean) {
      const oldX=pose.x, oldZ=pose.z, length=Math.hypot(dx,dz);
      const throttle=smoothstep(state.level,.81,1);
      const speed=throttle*((fast?8.8:5.75)+surge*3);
      const scale=target?Math.min(speed/(length||1),4.8):speed/Math.max(1,length);
      const lag=target?12:5.4;
      velocity.x=reduced?dx*scale:damp(velocity.x,dx*scale,lag,dt);
      velocity.y=reduced?dz*scale:damp(velocity.y,dz*scale,lag,dt);
      if (target && length<.072 && throttle>0) {
        pose.x+=dx; pose.z+=dz;
        velocity.set(0,0);
      } else {
        pose.x+=velocity.x*dt; pose.z+=velocity.y*dt;
        const r=Math.hypot(pose.x-mapCenter,pose.z);
        if (r>range) { pose.x=mapCenter+(pose.x-mapCenter)*range/r; pose.z*=range/r; }
      }
      state.speed=velocity.length();
      return Math.hypot(pose.x-oldX,pose.z-oldZ);
    },
    animate(time: number, dt: number, facing: number, reduced: boolean) {
      const k=state.level;
      wing.visible=k>0;
      const across=velocity.x*Math.cos(facing)+velocity.y*Math.sin(facing);
      roll=reduced ? 0 : damp(roll,clamp(-across*.18,-.51,.51)+.04*Math.sin(time*2),6,dt);
      traveler.rotation.set(k*(reduced?0:.035*Math.cos(time*2.17)-state.speed*.016+.133*(1-k)),-facing,k*roll,'YXZ');
      if (wing.visible) {
        const open=smoothstep(k,0,.38);
        wing.scale.set(open,open,smoothstep(k,0,.15));
        wing.updateWorldMatrix(true,false);
      }
      for(const update of streamers) update(wing,dt,time,reduced);
    },
  };
  return state;
}
