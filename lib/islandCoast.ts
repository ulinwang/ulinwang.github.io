import * as T from 'three';
import { beacon, islet, pier, pierY } from './island';
import { aura, Model, type XYZ } from './islandShapes';
import { blossom } from './islandPlants';

const { smoothstep, lerp }=T.MathUtils;
const tau=Math.PI*2, flat: XYZ=[Math.PI/2,0,0];
const iron=0x254959, bronze=0xbc7541, brass=0xffb746, chalk=0xfff4d6, red=0xe65337;
const lensHeight=4.15;

function boardwalk() {
  const m=new Model();
  const length=pier.end-pier.start, count=20, step=length/count;
  const timber=[0xefaf68,0xd68c50,0xe59b5c,0xeaa86a,0xe39a4d];
  for (let i=0;i<count;i++) {
    const x=pier.start+(i+.5)*step, y=pierY(x);
    const angle=Math.atan((pierY(x+step/2)-pierY(x-step/2))/step);
    m.soft([step-.006,.128,pier.width*2+.12+.026*Math.sin(i*2)],[x,y-.046,pier.z],timber[i%5],.015,[0,0,angle]);
    for (const side of [-1,1]) {
      const z=pier.z+side*(pier.width-.15);
      m.drum(.017,.014,.008,[x,y+.019,z],bronze,7);
      if (i%3===1) m.oval([.013,.004,.19],[x+.052,y+.018+angle*.052,z-side*.36],0xc37c42,0);
    }
  }
  const bays=4;
  for (const side of [-1,1]) {
    const z=pier.z+side*pier.width;
    for (let i=0;i<=bays;i++) {
      const x=pier.start+i*length/bays, y=pierY(x);
      m.drum(.084,.103,y+1.043,[x,y/2+.058,z],0x995f40,12);
      m.drum(.101,.102,.135,[x,y+.478,z],iron,14);
      m.drum(.091,.101,.033,[x,y+.561,z],brass,14);
      m.drum(.064,.064,.012,[x,y+.579,z],0xffcc85,12);
      m.drum(.108,.112,.104,[x,y-.093,z],iron,12);
      for (let j=0;j<3;j++) m.drum(.096,.096,.03,[x,y+.337+j*.033,z],j===1?0xddab6d:chalk,12);
      if (i===bays) continue;
      const next=x+length/bays, nextY=pierY(next);
      m.bar([x,y-.113,z],[next,nextY-.113,z],.091,0x764933,8);
      m.bar([x,y-.43,z],[next,nextY-.098,z],.048,bronze,7);
      const rope=(t: number): XYZ=>[lerp(x,next,t),lerp(y,nextY,t)+.376-.125*Math.sin(t*Math.PI),z];
      m.curve([rope(0),rope(.25),rope(.5),rope(.75),rope(1)],.026,[0xd69959,0xffedb5],10,7);
    }
  }
  return m;
}

function shore() {
  const m=new Model();
  const {x,z,y,radius:r}=islet;
  m.drum(r-.11,r+.1,.55,[x,y-.41,z],0xac8563,54);
  m.drum(r,r-.1,.116,[x,y-.148,z],0xcdd970,54);
  m.add(new T.CylinderGeometry(r-.079,r,.093,54,1,true),0x9ec259,[x,y-.046,z]);
  const lawn=m.add(new T.RingGeometry(0,r-.079,54,13),0xffffff,[x,y,z],[-Math.PI/2,0,0]);
  const {position,color}=lawn.attributes;
  const meadow=new T.Color(0xb8da70), shadow=new T.Color(0x4d9c61), grass=new T.Color();
  for (let i=0;i<position.count;i++) {
    const px=position.getX(i), pz=position.getZ(i);
    const fringe=smoothstep(Math.hypot(px-x,pz-z),2.48,r);
    const contact=1-smoothstep(Math.hypot(px-beacon.x,pz-beacon.z),1.12,1.95);
    const patches=.09*(1+Math.sin(4*px+pz)*Math.cos(3*pz+.7*px));
    grass.copy(meadow).lerp(shadow,.66*fringe+.83*contact+patches);
    color.setXYZ(i,grass.r,grass.g,grass.b);
  }
  for (let i=0;i<42;i++) {
    const a=i*tau/42, dx=Math.cos(a), dz=Math.sin(a);
    if (dx<0 && Math.abs(r*dz+z-pier.z)<pier.width+.42) continue;
    const h=.282+.21*Math.sin(i*2.15)**2, d=r+.05+.124*Math.cos(i*1.6);
    const px=x+d*dx, pz=z+d*dz;
    m.oval([.47,h,.39],[px,-.097,pz],[0x586974,i%3?0xcbb294:0xffdcab],1,[.07,-a,.14*Math.sin(i)]);
    if (i%3) m.oval([.22,.19,.31],[px+.389*dx,-.219,pz+.389*dz],[0x566578,0xe1bc9c],1,[0,-a,.19]);
    if (i%5===2 || i%5===3) continue;
    const bx=x+dx*(r-.22), bz=z+dz*(r-.22);
    m.oval([.24,.13+.147*Math.cos(i)**2,.38],[bx,y,bz],[0x28745b,i%2?0x7eba50:0xa6c951],1,[0,-a,.14]);
    for (let j=-1;j<=1;j++) {
      const py=y+.27+.14*Math.cos(i+j)**2;
      const tip: XYZ=[bx+j*.104,py,bz+j*.115];
      m.bar([bx,y,bz],tip,.012,0x448449,5);
      blossom(m,tip,.075,j===0?0xffba44:chalk,[-dx,.96,-dz]);
    }
  }
  for (let i=0;i<6;i++) {
    const t=i/6, px=lerp(pier.end+.19,beacon.x-.84,t), pz=lerp(pier.z,beacon.z+.63,t)+.13*Math.sin(Math.PI*t);
    m.soft([.342,.054,.92-.12*Math.sin(i*3.67)],[px,y-.014,pz],i%2?0xf9d79b:0xffe8b9,.026,[0,t*.51,0]);
  }
  m.drum(1.416,1.46,.095,[beacon.x,y-.031,beacon.z],0xf5d394,44);
  return m;
}

function lighthouse(dark: boolean) {
  const glass=0x326978;
  const m=new Model(dark?new Map([[glass,new T.Color(0xffb74b).multiplyScalar(3.1)]]):undefined);
  const at=(a: number,r: number,y: number): XYZ=>[Math.sin(a)*r,y,Math.cos(a)*r];
  m.drum(1.108,1.2,.195,[0,.106,0],iron,44);
  m.drum(1.033,1.108,.087,[0,.247,0],bronze,44);
  m.drum(1.068,1.045,.048,[0,.302,0],brass,44);
  const taper=(y: number)=>1.043-y*.113;
  for (const [bottom,top,color] of [[.31,1.58,chalk],[1.58,2.44,red],[2.44,3.48,chalk]]) {
    m.drum(taper(top),taper(bottom),top-bottom,[0,(bottom+top)/2,0],color,48);
  }
  m.arch(.814,1.38,.235,[0,.113,.806],iron);
  m.arch(.671,1.292,.055,[0,.124,1.042],0x24958e);
  for (const side of [-1,1]) {
    m.box([.015,.57,.016],[side*.107,.459,1.101],0x186063);
    m.box([.092,.042,.035],[-.263,.56+side*.224,1.11],brass);
  }
  m.oval([.045,.045,.058],[.217,.634,1.124],brass,2);
  m.soft([.91,.13,.33],[0,.067,1.102],chalk,.03);
  const windowAt=(a: number,y: number,r: number,depth: number)=>{
    const n=new T.Vector3(Math.sin(a),0,Math.cos(a));
    const center=new T.Vector3(...at(a,depth,y));
    const circle=(size: number,offset: number,color: number)=>m.bar(center.clone().addScaledVector(n,offset-.091).toArray(),center.clone().addScaledVector(n,offset).toArray(),size,color,24);
    circle(r+.043,.01,iron);
    circle(r,.036,brass);
    circle(r-.032,.042,glass);
    const pane=at(a,depth+.052,y);
    m.box([2*r-.042,.024,.021],pane,iron,[0,a,0]);
    m.box([.025,2*r-.042,.022],pane,iron,[0,a,0]);
  };
  windowAt(0,1.054,.182,1.1);
  for (let j=0;j<4;j++) {
    const a=j*tau/4;
    if (j) windowAt(a,1.05,.232,taper(1.05)+.043);
    windowAt(a+.76,2.01,.176,taper(2.01)+.032);
    windowAt(a,2.922,.188,taper(2.922)+.022);
  }
  m.drum(.738,.69,.093,[0,3.388,0],red,40);
  m.drum(.971,.737,.169,[0,3.5,0],iron,40);
  m.drum(1.019,1.019,.073,[0,3.617,0],brass,40);
  m.drum(1.031,1.031,.062,[0,3.681,0],iron,40);
  for (let i=0;i<16;i++) {
    const a=i*tau/16;
    m.bar(at(a,.933,3.705),at(a,.933,4.077),.019,iron,6);
    if (i%2===0) m.bar(at(a,.696,3.152),at(a,.94,3.582),.035,iron,7);
  }
  for (const y of [3.88,4.078]) m.ring(.933,y>4?.025:.013,[0,y,0],y>4?brass:iron,flat);
  m.drum(.619,.63,.159,[0,3.786,0],red,24);
  m.drum(.571,.596,.057,[0,3.885,0],brass,24);
  for (let i=0;i<10;i++) {
    const a=(i+.5)*tau/10;
    m.bar(at(a,.524,3.87),at(a,.524,4.544),.034,iron,8);
    m.bar(at(a,.68,4.644),at(a,.111,5.095),.022,0xb73529,7);
  }
  m.drum(.689,.632,.104,[0,4.53,0],iron,36);
  m.drum(.73,.72,.048,[0,4.6,0],brass,36);
  m.drum(.103,.724,.48,[0,4.859,0],red,30);
  m.oval([.109,.101,.109],[0,5.103,0],brass,2);
  m.bar([0,5.1,0],[0,5.544,0],.025,iron);
  m.oval([.054,.058,.054],[0,5.553,0],brass);
  m.bar([-.403,5.372,0],[.369,5.372,0],.021,brass);
  m.drum(.01,.105,.214,[.359,5.372,0],brass,4,[0,0,-Math.PI/2]);
  for (const side of [-1,1]) m.box([.194,.087,.039],[-.331,5.372+side*.056,0],red,[0,0,-side*.42]);
  return m;
}

function searchlight() {
  const volume=new T.CylinderGeometry(1.06,.135,9.2,24,1,true);
  volume.translate(0,4.6,0).rotateZ(-Math.PI/2);
  const material=new T.ShaderMaterial({
    transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    uniforms:{ strength:{value:0} },
    vertexShader:`varying float edge, distanceAlong;
      void main() {
        vec4 p=modelViewMatrix*vec4(position,1.);
        edge=dot(normalize(normalMatrix*normal),normalize(-p.xyz));
        distanceAlong=uv.y;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying float edge, distanceAlong;
      uniform float strength;
      void main() {
        float falloff=(1.-smoothstep(.03,.99,distanceAlong))*smoothstep(.03,.72,edge);
        gl_FragColor=vec4(1.,.78,.38,falloff*strength);
      }`,
  });
  return new T.Mesh(volume,material);
}

export function makeCoast(scene: T.Scene, dark: boolean, material: T.MeshStandardMaterial) {
  const walk=boardwalk().mesh(material), rock=shore().mesh(material), tower=lighthouse(dark).mesh(material);
  const land=new T.Group();
  tower.position.set(beacon.x,islet.y,beacon.z);
  tower.rotation.y=-1.08;
  const light=new T.Group();
  light.position.set(beacon.x,islet.y+lensHeight,beacon.z);
  const glass=new T.Mesh(new T.CylinderGeometry(.513,.513,.63,10,1,true,Math.PI/10),new T.MeshPhongMaterial({
    color:0x95eee0,specular:0xeaffff,shininess:36,transparent:true,opacity:dark?.16:.29,depthWrite:false,
  }));
  glass.rotation.y=tower.rotation.y;
  glass.position.y=.049;
  const lens=new Model();
  lens.oval([.235,.256,.235],[0,.042,0],0xffedaf,3);
  for (let i=-3;i<=3;i++) lens.drum(.278-i*i*.009,.278-i*i*.009,.035,[0,.042+i*.064,0],0xffba47,24);
  const bulb=lens.mesh(new T.MeshBasicMaterial({vertexColors:true}));
  bulb.castShadow=bulb.receiveShadow=false;
  const glow=aura(0xffcb59), beam=searchlight();
  glow.material.blending=T.AdditiveBlending;
  glow.renderOrder=3;
  beam.renderOrder=2;
  const pivot=new T.Group();
  pivot.add(beam);
  beam.rotation.z=-.147;
  light.add(glass,bulb,glow,pivot);
  land.add(rock,tower,light);
  scene.add(walk,land);
  let age=9;
  const signal=new T.Vector3();
  return {
    signal,
    reveal(deck: number, island: number) {
      walk.visible=deck>0;
      walk.position.y=(deck-1)*1.23;
      land.visible=island>0;
      land.scale.y=Math.max(.001,island);
      land.position.y=(island-1)*.64;
    },
    light() { age=0; },
    reset() { age=9; },
    animate(dt: number, camera: T.Camera, reduced: boolean) {
      age=Math.min(9,age+dt);
      const power=(reduced?1:smoothstep(age,.12,.96))*(1-smoothstep(age,5.6,7.3));
      const angle=reduced?.94:2.43-.925*age;
      signal.set(Math.cos(angle),Math.sin(angle),power);
      pivot.rotation.y=-angle;
      beam.visible=power>.002;
      beam.material.uniforms.strength.value=power*(dark?.49:.39);
      glow.quaternion.copy(camera.quaternion);
      glow.position.set(0,0,.604).applyQuaternion(camera.quaternion);
      glow.scale.setScalar((dark?1.86:1.09)+power*1.7);
      glow.material.uniforms.alpha.value=(dark?.37:.08)+.63*power;
      bulb.material.color.setScalar((dark?1.17:.71)+1.16*power);
    },
  };
}
