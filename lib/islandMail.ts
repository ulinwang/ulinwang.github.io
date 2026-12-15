import * as T from 'three';
import { aura, Model, type XYZ } from './islandShapes';
import type { Letter } from './islandLetters';
import { bridge, islet, onPier } from './island';
import { terrainY } from './islandTravel';
import { paperBoat } from './islandSea';
import type { islandAudio } from './islandAudio';

const { smoothstep, lerp }=T.MathUtils;
const paper=0xfff9df, gold=0xffcb55, ink=0x233e47;
function envelope(letter: Letter) {
  const m=new Model(), seal=Number('0x'+letter.ink.slice(1));
  m.soft([.68,.444,.113],[0,0,0],0xbb7042,.036);
  m.soft([.66,.426,.108],[0,.006,.019],paper,.037);
  for (const s of [-1,1]) {
    m.bar([0,-.045,.075],[s*.31,.177,.075],.015,0xe29d63);
    m.bar([s*.085,.013,.073],[s*.308,-.182,.073],.009,0xe8b674);
    for(let i=0;i<3;i++) m.soft([.039,.064,.022],[s*.295,.11-i*.107,.073],i%2?0x4286ae:0xef6442,.006,[0,0,-.34]);
  }
  const front: XYZ=[Math.PI/2,0,0];
  m.drum(.127,.135,.051,[0,-.032,.103],seal,32,front);
  m.ring(.117,.006,[0,-.032,.131],paper);
  if (letter.mark==='graph') {
    const nodes: XYZ[]=[[-.064,.009,.144],[.056,.03,.144],[.052,-.085,.144],[-.036,-.071,.144]];
    nodes.forEach((p,i)=>{m.oval([.02,.02,.014],p,ink); m.bar(p,nodes[(i+1)%4],.007,ink);});
    m.bar(nodes[1],nodes[3],.006,ink);
  } else if (letter.mark==='music') {
    for (const s of [-1,1]) {
      m.oval([.034,.024,.014],[s*.044-.01,-.067+s*.012,.143],ink,2,[0,0,.42]);
      m.bar([s*.044+.014,-.06+s*.012,.143],[s*.044+.014,.02+s*.012,.143],.009,ink);
    }
    m.bar([-.03,.008,.143],[.058,.032,.143],.014,ink);
  } else if (letter.mark==='cloud') {
    m.curve([[-.066,-.062,.146],[-.075,-.024,.146],[-.04,-.017,.146],[-.008,.026,.146],[.031,.016,.146],[.043,-.012,.146],[.075,-.03,.146],[.059,-.061,.146],[0,-.064,.146],[-.013,-.031,.146],[.016,-.033,.146]],.011,ink,28);
  } else {
    m.bar([0,-.102,.143],[0,-.019,.143],.009,ink);
    for(const s of [-1,1]) m.oval([.049,.023,.013],[s*.035,-.014+s*.009,.143],ink,2,[0,0,s*.59]);
  }
  return m;
}

function pinwheel(color: number) {
  const m=new Model();
  for(let i=0;i<5;i++) {
    const a=i*Math.PI*.4;
    m.oval([.118,.058,.029],[.123*Math.cos(a),.123*Math.sin(a),0],i%2?paper:color,2,[0,.46,a+.29]);
  }
  m.oval([.055,.055,.04],[0,0,.03],gold,2);
  return m;
}

function motes(scene: T.Scene) {
  const total=96;
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({side:T.DoubleSide}),total);
  mesh.frustumCulled=mesh.visible=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);
  const o=new T.Object3D(), tint=new T.Color();
  const pool=Array.from({length:total},()=>({p:new T.Vector3(),v:new T.Vector3(),life:0,span:1,shade:0,size:0}));
  let cursor=0;
  function scatter(source: T.Vector3, count: number, color: number, dust=false) {
    for(let i=0;i<count;i++) {
      const bit=pool[cursor];
      cursor=(cursor+1)%total;
      const a=Math.random()*Math.PI*2, r=(.42+Math.random())*(dust?.68:count>35?3.7:1.99);
      bit.p.copy(source);
      bit.p.y+=dust?.03:.19;
      bit.v.set(Math.cos(a)*r,(.7+Math.random())*(dust?.74:count>35?3.5:2),Math.sin(a)*r);
      bit.life=bit.span=dust?.24+Math.random()*.13:.66+Math.random()*(count>35?1.35:.53);
      bit.shade=dust?color:[paper,color,gold,0x7ff4cd,0xff8b7d][i%5];
      bit.size=(dust?.046:.086)*(.52+Math.random());
    }
  }
  return {
    scatter,
    step(dt: number) {
      let n=0;
      for(const bit of pool) {
        if (bit.life<=0) continue;
        bit.life-=dt;
        bit.v.y-=dt*6.1;
        bit.p.addScaledVector(bit.v,dt);
        const t=bit.life/bit.span, s=bit.size*smoothstep(t,0,.39);
        o.position.copy(bit.p);
        o.rotation.set(11*t,bit.p.z+7*t,bit.p.x+16*t);
        o.scale.set(s,s*.57,1);
        o.updateMatrix();
        mesh.setMatrixAt(n,o.matrix);
        mesh.setColorAt(n++,tint.setHex(bit.shade));
      }
      mesh.visible=n>0;
      mesh.count=n;
      if (n) { mesh.instanceMatrix.needsUpdate=true; mesh.instanceColor!.needsUpdate=true; }
    },
    dispose() { mesh.dispose(); },
  };
}

export function makeMail(scene: T.Scene, letters: Letter[], found: string[], dark: boolean, audio: ReturnType<typeof islandAudio>, receive: (letter: Letter) => void) {
  const group=new T.Group();
  group.visible=false;
  scene.add(group);
  const bits=motes(scene);
  const wing=new Model();
  for (let i=0;i<3;i++) wing.oval([.14-i*.03,.034,.029],[.104-i*.023,.088-i*.063,0],paper,2,[0,0,.51-i*.13]);
  const mat=new T.MeshLambertMaterial({vertexColors:true,emissive:dark?0x413122:0x171004});
  const feathers=wing.mesh(mat);
  const spots=letters.map((letter,i)=>{
    const color=Number('0x'+letter.ink.slice(1));
    const body=envelope(letter).mesh(mat);
    const wings=[-1,1].map(s=>{
      const w=feathers.clone();
      w.position.set(.323*s,.02,-.015);
      w.scale.x=s;
      w.castShadow=false;
      body.add(w);
      return w;
    });
    const light=aura(dark?0xffce68:0xffed9d);
    light.scale.set(1.89,1.67,1);
    light.position.z=-.18;
    body.add(light);
    const wheel=pinwheel(color).mesh(mat);
    const x=letter.x+Math.sign(letter.x)*.64, z=letter.z-.28;
    wheel.position.set(x,.427,z);
    const stem=new Model();
    stem.bar([x,0,z],[x,.428,z],.018,0x368458);
    stem.oval([.125,.046,.061],[x+.087,.158,z],0x6aae4d,1,[0,0,.58]);
    const stalk=stem.mesh(mat);
    const marker=aura(0x683912);
    marker.rotation.x=-Math.PI*.5;
    marker.scale.set(1.06,.59,1);
    marker.position.set(letter.x,.022,letter.z);
    marker.material.uniforms.alpha.value=.37;
    body.castShadow=wheel.castShadow=stalk.castShadow=false;
    const boat=paperBoat(color,dark);
    group.add(body,wheel,stalk,marker,boat);
    return {letter,body,light,wings,wheel,stalk,marker,boat,color,opened:found.includes(letter.slug),age:2,phase:2.37*i};
  });
  const sphere=new T.Sphere();
  const hit=new T.Vector3();
  let steps=0, last: Letter | null=null;
  return {
    pick(ray: T.Ray, limit: number) {
      let target: Letter | null=null;
      for (const spot of spots) {
        if (spot.opened || !spot.body.visible || !group.visible) continue;
        sphere.center.copy(spot.body.position);
        sphere.radius=.47*spot.body.scale.x;
        if (!ray.intersectSphere(sphere,hit)) continue;
        const distance=ray.origin.distanceTo(hit);
        if (distance<limit) { target=spot.letter; limit=distance; }
      }
      return target;
    },
    hover(letter: Letter | null) { last=letter; },
    replay() { spots.forEach(spot=>{ spot.opened=false; }); },
    revisit(letter: Letter, player: T.Vector3, reduced: boolean) {
      const index=letters.indexOf(letter);
      if (index<0) return;
      audio.chime(index,false);
      if (!reduced) bits.scatter(player,32,spots[index].color);
    },
    animate(time: number, dt: number, player: T.Vector3, camera: T.Camera, moved: number, lift: number, flight: number, land: boolean, reduced: boolean) {
      group.visible=true;
      if (!lift) {
        steps+=moved;
        if (steps>.433 || land) {
          const wood=onPier(player.x,player.z) || (Math.abs(player.z)<bridge.width && Math.abs(player.x)<=bridge.length);
          audio.step(wood,land);
          if (!reduced) bits.scatter(player,land?15:moved>dt*3?5:2,wood?0xffdfa7:0xffefbf,true);
          steps=0;
        }
      }
      for (const [i,spot] of spots.entries()) {
        const {letter,body,phase,wings,wheel,stalk,light,marker,boat}=spot;
        const d=Math.hypot(player.x-letter.x,player.z-letter.z);
        const t=time*2.38+phase;
        if (!spot.opened && (moved>0 || land) && d<.86+flight*.42) {
          spot.opened=true;
          spot.age=reduced?2:0;
          const complete=spots.every(s=>s.opened);
          if (!reduced) bits.scatter(body.position,complete?85:26,spot.color);
          audio.chime(i,complete);
          receive(letter);
        }
        spot.age+=dt;
        wheel.visible=stalk.visible=boat.visible=spot.opened;
        if (spot.opened) {
          const a=i*Math.PI/2+.18+time*.047;
          const excursion=(islet.x+islet.radius+1.25-14.52)*Math.exp(9*(Math.cos(a)-1));
          const r=14.52+.34*Math.sin(3*a)+excursion;
          const slope=1.02*Math.cos(3*a)-excursion*9*Math.sin(a);
          boat.position.set(Math.cos(a)*r,-.228+.009*Math.sin(t),Math.sin(a)*r);
          boat.rotation.set(0,Math.PI-a+Math.atan2(slope,r),.032*Math.sin(t),'YXZ');
          boat.scale.setScalar(smoothstep(spot.age,0,1));
          wheel.rotation.set(0,Math.atan2(camera.position.x-wheel.position.x,camera.position.z-wheel.position.z),time*(1.15+Math.max(0,2.4-d)*2.62),'YXZ');
          wheel.scale.setScalar(smoothstep(spot.age,.06,.53));
          stalk.scale.y=smoothstep(spot.age,0,.27);
        }
        const a=spot.opened?smoothstep(spot.age,0,.46):0;
        body.visible=a<1;
        marker.visible=!spot.opened;
        if (!body.visible) continue;
        const y=terrainY(letter.x,letter.z)+lerp(1.04,7.54,flight)+.099*Math.sin(t);
        body.position.set(lerp(letter.x,player.x,a),lerp(y,player.y+.74,a)+.68*Math.sin(a*Math.PI),lerp(letter.z,player.z,a));
        body.quaternion.copy(camera.quaternion);
        body.rotateZ(.115*Math.sin(t*.76)+a*3.3);
        body.rotateY(.285*Math.sin(t*.81));
        body.scale.setScalar((1-a)*(1+flight*.56)*(last===letter?1.23:1));
        light.material.uniforms.alpha.value=.59+.12*Math.sin(t);
        const flutter=.32*Math.sin(t*3.3);
        wings[0].rotation.z=-flutter;
        wings[1].rotation.z=flutter;
      }
      bits.step(dt);
    },
    dispose:bits.dispose,
  };
}
