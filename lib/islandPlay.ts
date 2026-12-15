import * as T from 'three';
import { beacon, bridge, bridgeY, isBlossom, islet, riverX, trees, type Point } from './island';
import { actionFor, beaconView, type Activity, type Gesture } from './islandActivities';
import { makeGull, makeDuckFeeding } from './islandFriends';
import { Model } from './islandShapes';
import type { makeIsland } from './islandModel';
import type { islandAudio } from './islandAudio';

type Audio = ReturnType<typeof islandAudio>;
type Island = ReturnType<typeof makeIsland>;
const {smoothstep,clamp}=T.MathUtils;

function harvest(parent: T.Group, model: Island, audio: Audio) {
  const rose=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({emissive:0x673841}),52);
  const m=new Model();
  m.oval([.109,.112,.109],[0,0,0],[0xf55a14,0xffc331],2);
  m.oval([.068,.02,.035],[.036,.112,0],0x64ae47,1,[0,.23,.49]);
  const orange=m.mesh(new T.MeshLambertMaterial({vertexColors:true,emissive:0x361a06}));
  const fruit=new T.InstancedMesh(orange.geometry,orange.material,9);
  const tint=new T.Color();
  for (let i=0;i<rose.count;i++) rose.setColorAt(i,tint.setHex([0xff8da8,0xffb7ac,0xffecde,0xffd8e8][i%4]));
  for (const mesh of [rose,fruit]) {
    mesh.frustumCulled=mesh.visible=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parent.add(mesh);
  }
  const transform=new T.Object3D();
  let index=-1, age=0;
  function stop() {
    if (index>=0) model.sway(index,0);
    index=-1;
    rose.visible=fruit.visible=false;
  }
  return {
    shake(i: number) {
      stop();
      index=i;
      age=-.21;
      audio.rustle();
    },
    animate(dt: number, reduced: boolean) {
      if (index<0) return;
      age+=dt;
      if (age<0) return;
      if (age>4.16) { stop(); return; }
      if (age<1.6 || age-dt<1.6) model.sway(index,reduced?0:.145*Math.sin(21*age)*Math.exp(-2.62*age)*(1-smoothstep(age,1,1.6)));
      const [x,z,s]=trees[index], flowers=isBlossom(index);
      const mesh=flowers?rose:fruit;
      mesh.visible=true;
      for (let i=0;i<mesh.count;i++) {
        const a=i*2.39996+index, t=reduced?2.95:Math.max(0,age-(i%9)*.063);
        const u=.5+.5*Math.sin(i*5.03);
        const height=s*(.85+.31*u);
        let r=.25*s+.139*Math.cos(i*1.37), y=0;
        if (flowers) {
          r+=t*(.26+.32*u)+.235*Math.sin(a+3.8*t);
          y=Math.max(.045,height-t*(.92+.43*u));
          transform.rotation.set(a+t*3.4,a-t*2,t*3.2);
        } else {
          const fall=Math.sqrt(height/4.2), since=t-fall;
          if (!reduced && since>=0 && since<dt && i%3===0) audio.plop();
          r+=Math.min(t,1.6)*(.22+.41*u);
          y=.131+(since<0?height-4.2*t*t:.36*Math.abs(Math.sin(9*since))*Math.exp(-2.96*since));
          transform.rotation.set(a*.11,0,Math.min(t,1.6)*4);
        }
        const k=smoothstep(t,0,.12)*(1-smoothstep(age,3.1+.48*u,4.14));
        transform.position.set(x+r*Math.cos(a),y,z+r*Math.sin(a));
        if (flowers) transform.scale.set(.11*k,.024*k,.058*k);
        else transform.scale.setScalar(k);
        transform.updateMatrix();
        mesh.setMatrixAt(i,transform.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    },
    stop,
    dispose() { rose.dispose(); fruit.dispose(); },
  };
}

function musicBridge(parent: T.Group, audio: Audio) {
  const colors=[0xff785a,0xffac46,0xffdd70,0xa8e775,0x72efc5,0x6eddee,0x8fbbff,0xcaa6ff,0xff9cbc];
  const tune=[0,2,4,5,7,6,4,2,8];
  const m=new Model();
  m.oval([.095,.069,.049],[-.036,0,0],0xffffff,2,[0,0,.37]);
  m.bar([.039,0,0],[.039,.289,0],.019,0xffffff,8);
  m.curve([[.039,.289,0],[.146,.228,0],[.131,.132,0]],.021,0xffffff,7,5);
  const note=m.mesh(new T.MeshBasicMaterial({vertexColors:true}));
  const notes=new T.InstancedMesh(note.geometry,note.material,9);
  const keys=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,opacity:.84,depthWrite:false}),9);
  parent.add(notes,keys);
  const transform=new T.Object3D(), tint=new T.Color();
  const ages=colors.map(()=>2);
  const width=bridge.length/4;
  for (const mesh of [notes,keys]) {
    mesh.frustumCulled=mesh.visible=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    colors.forEach((color,i)=>mesh.setColorAt(i,tint.setHex(color)));
  }
  let last=-1, beat=0, next=tune.length;
  function play(index: number) {
    ages[index]=0;
    audio.plank(index);
  }
  return {
    start() { beat=-.24; next=0; },
    get busy() { return notes.visible; },
    stop() { next=tune.length; last=-1; ages.fill(2); },
    animate(dt: number, player: T.Vector3, grounded: boolean, camera: T.Camera, reduced: boolean) {
      const on=grounded && Math.abs(player.z)<bridge.width && Math.abs(player.x)<=bridge.length;
      const index=on?clamp(Math.round(player.x/width)+4,0,8):-1;
      if (next===tune.length && index!==last && index>=0) play(index);
      last=index;
      if (next<tune.length) {
        beat+=dt;
        if (beat>=.23*next) play(tune[next++]);
      }
      const visible=ages.some(age=>age<1.15);
      keys.visible=notes.visible=visible;
      if (!visible) return;
      for (let i=0;i<ages.length;i++) {
        const age=ages[i]+=dt, x=(i-4)*width, y=bridgeY(x);
        const fade=1-smoothstep(age,.24,.73);
        transform.position.set(x,y+.043,0);
        transform.rotation.set(0,0,-Math.atan(1.28*x/bridge.length**2));
        transform.scale.set(.199*fade,.012*fade,1.78*fade);
        transform.updateMatrix();
        keys.setMatrixAt(i,transform.matrix);
        transform.position.set(x,y+(reduced?.81:.29+1.53*age),i%2?.49:-.49);
        transform.quaternion.copy(camera.quaternion);
        transform.rotateZ(.18*Math.sin(i+age*6));
        transform.scale.setScalar(1.22*(1-smoothstep(age,.59,1.13)));
        transform.updateMatrix();
        notes.setMatrixAt(i,transform.matrix);
      }
      notes.instanceMatrix.needsUpdate=keys.instanceMatrix.needsUpdate=true;
    },
    dispose() { notes.dispose(); keys.dispose(); },
  };
}

export function makePlay(scene: T.Scene, model: Island, audio: Audio, dark: boolean, following: boolean) {
  const group=new T.Group();
  scene.add(group);
  const gull=makeGull(group,dark,audio,following), duck=makeDuckFeeding(group,model,audio);
  const grove=harvest(group,model,audio), instrument=musicBridge(group,audio);
  const sphere=new T.Sphere(), trunk=new T.Box3(), point=new T.Vector3();
  let gesture: Gesture | undefined, active=0;
  let focus: {facing:number; yaw:number; pitch:number} | undefined;
  return {
    get following() { return gull.following; },
    get gesture() { return gesture; },
    get focus() { return focus; },
    get busy() { return active>0 || instrument.busy; },
    release() { gesture=focus=undefined; },
    reset() { gesture=focus=undefined; grove.stop(); instrument.stop(); model.coast.reset(); },
    begin(target: Activity, p: Point, yaw: number, reduced: boolean) {
      if (gesture && gesture.age<.43) return false;
      if (target.kind==='duck' && duck.eating) return false;
      const action=actionFor(target,gull.following);
      gesture={action,age:0};
      active=7.5;
      focus={yaw,pitch:.25,facing:yaw+Math.PI};
      if (target.kind==='tree') {
        const [x,z]=trees[target.index];
        const facing=Math.atan2(x-p.x,p.z-z);
        const offset=Math.sin(yaw-facing)>0?1.08:-1.08;
        focus={facing,yaw:facing+offset,pitch:.01};
        grove.shake(target.index);
      } else if (target.kind==='duck') {
        const side=riverX(p.z)>p.x?1:-1;
        focus={facing:side*Math.PI/2,yaw:side*.9,pitch:.42};
        duck.feed(p,reduced);
      } else if (target.kind==='beacon') {
        focus=beaconView(p);
        model.coast.light();
        audio.beacon();
      } else if (target.kind==='bridge') {
        const angle=Math.round(yaw/Math.PI)*Math.PI;
        const view=angle+clamp(yaw-angle,-.34,.34);
        focus={yaw:view,pitch:.43,facing:view+Math.PI};
        instrument.start();
      } else gull.call();
      if (target.kind==='tree' || target.kind==='duck') gull.standAside(focus.facing,focus.yaw);
      return true;
    },
    pick(ray: T.Ray, player: T.Vector3, limit: number, flying: boolean) {
      let target: Activity | null=null;
      function nearer(contact: T.Vector3 | null) {
        if (!contact) return false;
        const distance=ray.origin.distanceTo(contact);
        if (distance>=limit) return false;
        limit=distance;
        return true;
      }
      function hit(x: number, y: number, z: number, radius: number) {
        sphere.center.set(x,y,z);
        sphere.radius=radius;
        return nearer(ray.intersectSphere(sphere,point));
      }
      const bird=gull.bird.position, d=model.duckling.position;
      if (hit(player.x,player.y+.89,player.z,.42) || hit(player.x,player.y+.44,player.z,.28)) target={kind:'gull'};
      if (hit(bird.x,bird.y+.27,bird.z,.366)) target={kind:'gull'};
      trunk.min.set(beacon.x-.86,islet.y,beacon.z-.86);
      trunk.max.set(beacon.x+.86,beacon.height-.4,beacon.z+.86);
      if (nearer(ray.intersectBox(trunk,point))) target={kind:'beacon'};
      if (!flying) {
        if (hit(d.x,d.y+.19,d.z,.414)) target={kind:'duck'};
        trees.forEach(([x,z,s],index)=>{
          if (!model.treeVisible(index)) return;
          const r=Math.max(.24,s*.11);
          trunk.min.set(x-r,0,z-r);
          trunk.max.set(x+r,s*.81,z+r);
          const stem=nearer(ray.intersectBox(trunk,point));
          if (hit(x,s*1.08,z,s*.53) || stem) target={kind:'tree',index};
        });
      }
      return target;
    },
    animate(time: number, dt: number, player: T.Vector3, camera: T.PerspectiveCamera, yaw: number, flight: number, grounded: boolean, reduced: boolean, opening: boolean) {
      group.visible=!opening;
      model.coast.animate(dt,camera,reduced);
      duck.animate(time,dt,camera,reduced);
      if (opening) return;
      active=Math.max(0,active-dt);
      if (gesture) {
        gesture.age+=dt;
        if (gesture.age>.84) focus=undefined;
        const duration=gesture.action==='beacon'?5.6:gesture.action==='tune'?2.15:1.62;
        if (gesture.age>duration && !(gesture.action==='feed' && duck.eating)) gesture=undefined;
      }
      gull.animate(time,dt,player,yaw,flight,reduced,camera);
      grove.animate(dt,reduced);
      instrument.animate(dt,player,grounded,camera,reduced);
    },
    dispose() { duck.dispose(); grove.dispose(); instrument.dispose(); },
  };
}
