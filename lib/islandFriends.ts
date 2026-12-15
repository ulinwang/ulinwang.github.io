import * as T from 'three';
import { riverX, type Point } from './island';
import { Model } from './islandShapes';
import { terrainY } from './islandTravel';
import type { makeIsland } from './islandModel';
import type { islandAudio } from './islandAudio';

type Audio = ReturnType<typeof islandAudio>;
const { lerp, smoothstep, smootherstep }=T.MathUtils;

function heart(parent: T.Object3D) {
  const shape=new T.Shape();
  shape.moveTo(0,-.125);
  shape.bezierCurveTo(-.31,.068,-.084,.204,0,.088);
  shape.bezierCurveTo(.084,.204,.31,.068,0,-.125);
  const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.024,bevelThickness:.016,bevelSize:.012,bevelSegments:2,curveSegments:8}),new T.MeshBasicMaterial({color:0xff6675}));
  mesh.visible=false;
  parent.add(mesh);
  return (at: T.Vector3, camera: T.Camera, age: number, reduced: boolean)=>{
    mesh.visible=age>=0 && age<1.6;
    if (!mesh.visible) return;
    mesh.position.copy(at);
    mesh.position.y+=reduced?.81:.59+.58*age;
    mesh.quaternion.copy(camera.quaternion);
    mesh.scale.setScalar(reduced?1:smoothstep(age,0,.18)*(1-smoothstep(age,1.02,1.6))*(1.1+.14*Math.sin(age*12)));
  };
}

export function makeGull(parent: T.Group, night: boolean, audio: Audio, following: boolean) {
  const m=new Model(), white=0xfff9e9, gray=0x8caabe, navy=0x244255, red=0xef5545, yellow=0xffa826;
  const material=new T.MeshLambertMaterial({vertexColors:true,emissive:night?0x443630:0x140e05});
  m.oval([.189,.159,.248],[0,.176,0],[0xe3e5d6,white],3);
  m.oval([.205,.189,.188],[0,.346,.078],white,4);
  m.oval([.089,.043,.085],[0,.321,.262],yellow,2);
  m.oval([.16,.034,.15],[0,.498,.118],navy,2);
  m.drum(.13,.149,.069,[0,.528,.057],0x418aad,16);
  m.oval([.154,.036,.145],[0,.566,.058],0x68b7c8,2);
  m.box([.097,.055,.022],[0,.54,.199],white);
  m.oval([.018,.012,.012],[0,.543,.212],yellow);
  for(const s of [-1,1]) {
    m.bar([0,.531,.213],[s*.045,.56,.213],.005,navy,5);
    m.oval([.021,.03,.019],[s*.103,.369,.235],navy,2);
    m.oval([.007,.009,.006],[s*.104,.379,.251],white);
    m.oval([.03,.014,.014],[s*.142,.319,.202],0xffaf90,2,[0,s*.57,0]);
    m.oval([.055,.022,.076],[s*.079,.024,.061],yellow,1);
    m.oval([.054,.034,.166],[s*.047,.207,-.206],gray,1,[.42,-s*.22,0]);
  }
  m.ring(.164,.032,[0,.232,.065],red,[Math.PI/2,0,0]);
  m.oval([.041,.024,.169],[.142,.229,-.153],red,2,[.134,-.37,0]);
  const bird=m.mesh(material);
  bird.castShadow=false;
  parent.add(bird);
  const feather=new Model();
  feather.oval([.157,.046,.135],[.119,0,0],gray,2);
  for(let j=0;j<3;j++) feather.oval([.148-j*.018,.033,.054],[.269-j*.013,.004,.066-j*.078],j?navy:0x577b91,2,[0,.03+j*.29,0]);
  const right=feather.mesh(material), left=right.clone();
  left.scale.x=-1;
  right.castShadow=left.castShadow=false;
  right.position.set(.13,.215,0);
  left.position.set(-.13,.215,0);
  bird.add(right,left);
  const home=new T.Vector3(-1.52,.062,1.94), destination=new T.Vector3();
  const love=heart(parent);
  let age=10, initialized=false, flank=1;
  return {
    bird,
    get following() { return following; },
    standAside(facing: number, yaw: number) { flank=Math.sin(facing-yaw)>0?-1:1; },
    call() {
      following=!following;
      flank=1;
      audio.whistle(false);
      age=0;
    },
    animate(time: number, dt: number, player: T.Vector3, yaw: number, flight: number, reduced: boolean, camera: T.PerspectiveCamera) {
      if (age<.43 && age+dt>=.43) audio.whistle(true);
      age+=dt;
      if (following) {
        const near=flank*(1.04+1.12*flight)*T.MathUtils.clamp(camera.aspect/.61,.8,1);
        const x=player.x+near*Math.cos(yaw), z=player.z+near*Math.sin(yaw);
        destination.set(x,Math.max(player.y,terrainY(x,z))+.69+.16*flight+.084*Math.sin(3.25*time),z);
      } else destination.copy(home);
      const p=bird.position;
      const travel=Math.hypot(destination.x-p.x,destination.z-p.z);
      const airborne=following || travel>.09 || p.y>home.y+.07;
      if (!initialized || reduced) { p.copy(destination); initialized=true; }
      else {
        const k=1-Math.exp(-(travel>3?2.25:7)*dt);
        p.lerp(destination,k);
        if (following) {
          const gap=Math.hypot(player.x-p.x,player.z-p.z);
          p.y=Math.max(p.y,player.y+1.61-1.04*smoothstep(gap,.24,.83));
        }
        if (travel>1.7) p.y=Math.max(p.y,Math.min(4.2,travel-.98)*smoothstep(age,0,.53));
      }
      const face=following && flight>.2 ? Math.PI-yaw : Math.atan2(player.x-p.x,player.z-p.z);
      const aim=!following && travel>.3 ? Math.atan2(home.x-p.x,home.z-p.z) : face;
      const turn=aim-bird.rotation.y;
      bird.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(reduced || !dt?1:1-Math.exp(-dt*8));
      bird.rotation.z=.067*Math.sin(time*3.8);
      bird.rotation.x=.05*Math.sin(4*time)+(age<.95 && !reduced?.33*Math.sin(age*10):0);
      const beat=airborne?.19+.71*Math.sin(time*18.4): -1.09+.073*Math.sin(3*time);
      right.rotation.z=beat;
      left.rotation.z=-beat;
      love(p,camera,age-.43,reduced);
    },
  };
}

export function makeDuckFeeding(parent: T.Group, model: ReturnType<typeof makeIsland>, audio: Audio) {
  const {duckling,wake}=model;
  const corn=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xffdc60}),7);
  corn.visible=corn.frustumCulled=false;
  parent.add(corn);
  const love=heart(parent), detail=new T.Object3D(), previous=new T.Vector3();
  const source=new T.Vector3(), food=new T.Vector3(), start=new T.Vector3();
  let age=20, arrive=0, side=1;
  function position(out: T.Vector3, time: number, t: number) {
    const angle=time*.291;
    let z=-4.284+Math.sin(angle)*2.84, offset=.37*Math.cos(angle);
    if (t<arrive+3.4) {
      const approach=smootherstep(t,.24,arrive), leave=smootherstep(t,arrive+1.15,arrive+3.4);
      z=lerp(lerp(start.z,food.z,approach),z,leave);
      offset=lerp(lerp(start.x-riverX(start.z),-side*.14,approach),offset,leave);
    }
    out.set(riverX(z)+offset,-.184+.018*Math.sin(time*2.39),z);
  }
  return {
    get eating() { return age<arrive+.91; },
    feed(p: Point,reduced: boolean) {
      start.copy(duckling.position);
      side=p.x>riverX(p.z)?1:-1;
      source.set(p.x-side*.273,.55,p.z);
      food.set(riverX(p.z)+side*.32,-.206,p.z);
      arrive=reduced?.28:Math.max(1.29,.44+Math.abs(p.z-start.z)*.47);
      age=0;
    },
    animate(time: number, dt: number, camera: T.Camera, reduced: boolean) {
      if (age<arrive && age+dt>=arrive) audio.peep();
      if (age<.77 && age+dt>=.77 && arrive>.77) audio.plop();
      age+=dt;
      const t=reduced && age<arrive+3.4 ? (age<1.9?arrive:arrive+3.4) : age;
      const p=duckling.position;
      position(p,time,t);
      position(previous,time-.033,t-.033);
      const peck=age-arrive;
      const heading=t<arrive+.95 && t>=arrive-.18 ? side*Math.PI/2 : Math.atan2(p.x-previous.x,p.z-previous.z);
      const turn=heading-duckling.rotation.y;
      duckling.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(reduced || !dt?1:1-Math.exp(-dt*10));
      duckling.rotation.x=.064*Math.sin(time*3)+(peck>=0 && peck<.9 && !reduced?.68*Math.sin(peck*10.47)**2:0);
      duckling.rotation.z=.083*Math.cos(time*1.9);
      for (let i=0;i<wake.count;i++) {
        const phase=(time*.64+i/3)%1, lag=phase*.38;
        position(detail.position,time-lag,t-lag);
        detail.position.y=-.223;
        detail.rotation.set(-Math.PI/2,0,0);
        detail.scale.set(.23+.39*phase,.24+.26*phase,1);
        detail.updateMatrix();
        wake.setMatrixAt(i,detail.matrix);
      }
      wake.instanceMatrix.needsUpdate=true;
      corn.visible=age>=.23 && peck<.68;
      if (corn.visible) {
        for (let i=0;i<corn.count;i++) {
          const f=reduced?1:T.MathUtils.clamp((age-.23-.014*i)/.54,0,1);
          const size=.045*(1-smoothstep(peck,.05*i,.05*i+.36));
          detail.position.lerpVectors(source,food,f);
          detail.position.y+=3.7*f*(1-f)+.012*Math.sin(5*time+i);
          detail.position.x+=.122*f*Math.cos(i*2.4);
          detail.position.z+=.178*f*Math.sin(i*2.4);
          detail.scale.set(size,size*.82,size);
          detail.updateMatrix();
          corn.setMatrixAt(i,detail.matrix);
        }
        corn.instanceMatrix.needsUpdate=true;
      }
      love(p,camera,peck-.28,reduced);
    },
    dispose() { corn.dispose(); },
  };
}
