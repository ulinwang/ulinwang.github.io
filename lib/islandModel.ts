import * as T from 'three';
import { bridge, bridgeY, isBlossom, lanterns, paths, radius, riverWidth, riverX, sites, trees, type SiteId } from './island';
import { Model, type XYZ } from './islandShapes';
import { building } from './islandBuildings';

const tau = Math.PI*2;
const cream = 0xffedbc, honey = 0xeb9d52, wood = 0x965537, pine = 0x1e6564, gold = 0xffc34a;
const stones = [0xd2b28b,0xe8c697,0xb89779,0xffdeb4];
const shrubs = [0x368650,0x7fbf50,0x59a84f,0xa0ce50,0x469969];

export function grove(m: Model, x: number, z: number, s: number, blossom: boolean, seed: number) {
  const bark = 0x995a39;
  const tone = blossom ? [0xe5685d,0xff9282,0xffb191,0xffc29f] : seed%3 ? [0x28855c,0x48ab69,0x6abd60,0x96d066] : [0x236f58,0x339960,0x59b061,0x77c458];
  const p = (dx: number, y: number, dz: number): XYZ => [x+dx*s,y*s,z+dz*s];
  m.drum(.059*s,.096*s,1.04*s,p(0,.52,0),bark,13);
  for (let i=0;i<4;i++) {
    const a = seed+i*Math.PI/2;
    const dx = Math.cos(a), dz = Math.sin(a);
    m.bar(p(0,.187,0),p(dx*.163,.012,dz*.163),.048*s,bark);
    m.bar(p(0,.61+i*.063,0),p(dx*.278,1.017+i*.072,dz*.278),.044*s,bark);
    const h = .975+.158*Math.sin(a*2.41)**2;
    m.oval([s*.354,s*.343,s*.362],p(dx*.257,h,dz*.257),tone[i%2+1],2);
    if (!blossom && i%2===0) {
      for (let j=-1;j<2;j+=2) {
        const fruit = p(dx*.558+j*.113*dz,h+j*.096,dz*.558-j*.113*dx);
        m.oval([s*.066,s*.072,s*.066],fruit,j===1?0xff8b2d:gold,2);
        m.oval([s*.039,s*.021,s*.018],[fruit[0]+.025*s,fruit[1]+.066*s,fruit[2]],pine,1,[0,0,.51]);
      }
    } else if (blossom) {
      m.oval([s*.113,s*.105,s*.101],p(dx*.538,h+.162,dz*.538),tone[3]);
      m.oval([s*.065,s*.061,s*.062],p(dx*.559-.121*dz,h+.082,dz*.559+.121*dx),tone[3]);
    }
  }
  m.oval([.393*s,.305*s,.393*s],p(0,.907,0),tone[0],2);
  m.oval([.427*s,(seed%3 ? .432 : .576)*s,.431*s],p(.038,1.318,0),tone[2],3);
  m.oval([.285*s,.304*s,.288*s],p(-.19,1.357,.118),tone[3],2);
}

export function flower(m: Model, x: number, z: number, height: number, color: number) {
  const r = height*.236;
  m.bar([x,0,z],[x,height,z],.012,0x509647,5);
  for (let i=0;i<5;i++) {
    const a = tau*i/5, dx = Math.cos(a)*r, dz = Math.sin(a)*r;
    m.oval([r*.88,r*.64,r*.88],[x+dx,height-dz*.52,z+dz],color,0);
  }
  m.oval([r*.79,r*.72,r*.79],[x,height+r*.39,z+r*.22],gold);
}

function banks(m: Model) {
  for (const sign of [-1,1]) {
    const shore = new T.Shape();
    const boundary = (z: number) => Math.sqrt(Math.max(0,radius**2-z**2));
    const depth = radius-.02;
    for (let i=0; i<=120; i++) {
      const z = radius*Math.sin(Math.asin(depth/radius)*(i/60-1));
      const x = sign*boundary(z);
      if (i===0) shore.moveTo(x,-z); else shore.lineTo(x,-z);
    }
    for (let i=100; i>=0; i--) {
      const z = depth*(i/50-1);
      const x = riverX(z)+sign*riverWidth(z);
      shore.lineTo(sign*Math.min(sign*x,boundary(z)),-z);
    }
    shore.closePath();
    m.add(new T.ExtrudeGeometry(shore,{depth:.52,bevelEnabled:false}),0xa6ce66,[0,-.52,0],[-Math.PI/2,0,0]);
    for (let i=0;i<51;i++) {
      const z = -11.5+i*.46;
      const x = riverX(z)+sign*riverWidth(z);
      const h = .19+.135*Math.sin(i*2.07)**2;
      m.oval([.225,h,.365],[x,-.191,z],stones[i%4]);
      if (Math.abs(z)<1.15) continue;
      if (i%3!==1) {
        m.oval([.19,.129,.27],[x+sign*.148,.013,z],shrubs[i%5]);
        for (let j=-1;j<=1;j++) {
          const top: XYZ = [x+sign*j*.085,.177+.18*Math.sin(i+j)**2,z+j*.082];
          m.bar([x,.021,z],top,.014,0x539341,5);
          if (i%4===0) m.oval([.031,.084,.031],top,wood);
        }
      } else {
        m.oval([.155,.019,.126],[x-sign*.47,-.213,z],0x59ba80);
        m.oval([.088,.015,.094],[x-sign*.64,-.21,z-.143],0x7ac365);
        if (i%2) m.oval([.061,.055,.059],[x-sign*.47,-.186,z],0xff93a3);
      }
    }
  }
  for (let i=0;i<146;i++) {
    const a = 2.39996*i, r = 11.57+.47*Math.cos(i*1.4)**2;
    const x = Math.cos(a)*r, z = Math.sin(a)*r;
    if (Math.abs(x-riverX(z))>1.47) m.oval([.58,.26+.143*Math.sin(i),.55],[x,-.096,z],stones[i%4]);
  }
}

function footpaths(m: Model) {
  const tiles = [0xffdf9e,0xf8d390,0xffe7ad,0xf5cb85];
  for (const line of paths.slice(0,-1)) {
    for (let j=1; j<line.length; j++) {
      const [x,z] = line[j-1], dx = line[j][0]-x, dz = line[j][1]-z;
      const length = Math.hypot(dx,dz), angle = Math.atan2(dx,dz);
      const count = Math.ceil(length/.55);
      m.box([1.218,.048,length+.095],[x+dx/2,-.02,z+dz/2],0xe0ad70,[0,angle,0]);
      for (let i=0; i<count; i++) {
        const t = (i+.5)/count, offset = .052*Math.sin(i*2.7+j);
        const sx = x+t*dx+offset*Math.cos(angle), sz = z+t*dz-offset*Math.sin(angle);
        const c = tiles[(i+j)%4];
        m.soft([1.208+.107*Math.cos(i*3),.155,length/count-.006],[sx,-.056+.0008*j,sz],c,.077,[0,angle+offset*.31,0]);
        const w = (i%2 ? -1 : 1)*.73;
        m.oval([.105,.029,.068],[sx+w*Math.cos(angle),0,sz-w*Math.sin(angle)],c);
      }
    }
  }
  for (let i=-12; i<=12; i++) {
    const step = bridge.length/12, x = i*step, y = bridgeY(x);
    m.soft([step+.001,.133,bridge.width*2+.12],[x,y-.043,0],i%2 ? 0xd98144 : honey,.019,[0,0,-Math.atan(1.28*x/bridge.length**2)]);
    for (const z of [-bridge.width,bridge.width]) {
      if (i<12) {
        m.bar([x,y-.06,z],[x+step,bridgeY(x+step)-.06,z],.101,wood);
        for (const h of [.204,.503]) m.bar([x,y+h,z],[x+step,bridgeY(x+step)+h,z],h>.3?.054:.026,h>.3?pine:cream);
      }
      if (i%3===0) {
        m.drum(.068,.078,.698,[x,y+.22,z],pine,12);
        m.drum(.08,.08,.069,[x,y+.473,z],honey,12);
        m.oval([.083,.087,.083],[x,y+.604,z],gold,2);
        if (i<12) {
          const point = (u: number): XYZ => [x+step*3*u,y+.424+u*(bridgeY(x+step*3)-y)-.084*Math.sin(Math.PI*u),z+Math.sign(z)*.063];
          for (let j=0;j<6;j++) m.bar(point(j/6),point((j+1)/6),.009,cream,5);
          for (const u of [.25,.5,.75]) {
            const [px,py,pz] = point(u);
            const tri = new T.BufferGeometry();
            tri.setAttribute('position',new T.Float32BufferAttribute([...point(u-.097),...point(u+.097),px,py-.16,pz+Math.sign(z)*.042],3));
            m.add(tri,[0xff7252,cream,0x4bd9b0,gold][(i+12+u*4)%4],[0,0,0]);
          }
        }
      }
    }
  }
}

function meadow(m: Model) {
  const blades: number[][] = [[],[],[],[]];
  for (let i=0; i<2500; i++) {
    const a = i*2.399963, r = Math.sqrt((i+.1)/2500)*11.86;
    const x = Math.cos(a)*r, z = Math.sin(a)*r;
    if (Math.abs(x-riverX(z)) < riverWidth(z)+.09 || sites.some(s => (x-s.x)**2+(z-s.z)**2<s.radius**2)) continue;
    const road = paths.some(path => path.some(([px,pz],j) => {
      if (!j) return false;
      const dx = path[j-1][0]-px, dz = path[j-1][1]-pz;
      const t = T.MathUtils.clamp(((x-px)*dx+(z-pz)*dz)/(dx**2+dz**2),0,1);
      return (x-px-dx*t)**2+(z-pz-dz*t)**2 < .49;
    }));
    if (road) continue;
    if (i%14===0) flower(m,x,z,.14+.083*Math.sin(i)**2,[0xfffbe6,0xff8b6d,0xffc43a,0xfffeed][(i/14)%4]);
    if (i%43===0) {
      m.drum(.043,.063,.156,[x,.078,z],cream,8);
      m.oval([.125,.084,.125],[x,.167,z],0xe95f39,2);
      for (const u of [-.046,.046]) m.oval([.024,.023,.024],[x+u,.22,z+.048],cream);
    }
    for (let j=0; j<4; j++) {
      const phi = j*tau/4 + a, dx = Math.cos(phi), dz = Math.sin(phi);
      const h = .041+.085*Math.sin(i*.28+j*1.8)**2;
      blades[(i+j)%4].push(x+dx*.03-dz*.026,0,z+dz*.03+dx*.026, x+dx*.03+dz*.026,0,z+dz*.03-dx*.026, x+dx*.105,h,z+dz*.105);
    }
  }
  blades.forEach((points,i) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    m.add(g,[0x77b951,0xc3df61,0x69b34c,0xd3e780][i],[0,0,0]);
  });
}

function garden(material: T.MeshStandardMaterial, unfolding: boolean) {
  const m = new Model();
  banks(m);
  footpaths(m);
  meadow(m);
  const forest = new Model();
  const roots: { x:number; z:number; count:number }[] = [];
  trees.forEach(([x,z,s],i) => {
    const start = forest.parts.length;
    grove(forest,x,z,s,isBlossom(i),i);
    if (unfolding) roots.push({x,z,count:forest.parts.slice(start).reduce((n,g) => n+g.attributes.position.count,0)});
    for (let j=0; j<6; j++) {
      const a = 2.39996*j+i, r = .439+.471*Math.sin(j*1.7)**2;
      const h = .169+.26*Math.cos(j*2.14)**2;
      m.oval([.421,h,.369],[x+Math.cos(a)*r,.027,z+Math.sin(a)*r],shrubs[(i+j)%5],1);
    }
  });
  m.parts.push(...forest.parts);
  const terrain = m.mesh(material);
  if (unfolding) {
    const anchors = new T.BufferAttribute(new Float32Array(terrain.geometry.attributes.position.count*2),2);
    let end = anchors.count;
    for (const {x,z,count} of roots.reverse()) {
      for (let i=end-count;i<end;i++) anchors.setXY(i,x,z);
      end -= count;
    }
    terrain.geometry.setAttribute('treeRoot',anchors);
  }
  return terrain;
}

function lampPost() {
  const m = new Model();
  m.drum(.107,.151,.181,[0,.091,0],pine,14);
  m.drum(.041,.073,1.149,[0,.575,0],pine,14);
  for (const h of [.18,1.037]) m.drum(.085,.085,.057,[0,h,0],honey,16);
  m.drum(.16,.073,.101,[0,1.103,0],pine,18);
  m.oval([.183,.209,.183],[0,1.287,0],0xffdf81,3);
  m.oval([.209,.085,.209],[0,1.459,0],pine,2);
  m.oval([.053,.07,.053],[0,1.562,0],gold,2);
  return m;
}

function duck() {
  const m = new Model();
  m.oval([.281,.204,.398],[0,.042,0],gold,3);
  m.oval([.207,.208,.205],[0,.281,.211],0xffdc59,3);
  m.oval([.126,.044,.098],[0,.251,.401],0xff7936,2);
  m.oval([.128,.092,.168],[0,.125,-.307],gold,2,[.56,0,0]);
  for (const side of [-1,1]) {
    m.oval([.021,.028,.021],[side*.112,.309,.378],0x392934,2);
    m.oval([.091,.113,.218],[side*.236,.052,-.055],0xffe785,2);
  }
  return m;
}

export function makeIsland(scene: T.Scene, dark: boolean, bookshop: T.Mesh<T.BufferGeometry,T.MeshStandardMaterial> | undefined, unfolding: boolean) {
  const material = new T.MeshStandardMaterial({ vertexColors:true, roughness:.81, side:T.DoubleSide });
  const terrain = garden(material,unfolding);
  scene.add(terrain);
  const lamp = lampPost().mesh(material);
  const lamps = lanterns.map(([x,z]) => {
    const mesh = lamp.clone();
    mesh.position.set(x,0,z);
    scene.add(mesh);
    return mesh;
  });
  const places = sites.map(site => {
    const mesh = site.id==='projects' && bookshop ? bookshop : building(site.id,dark).mesh(material.clone());
    mesh.position.set(site.x,0,site.z);
    mesh.rotation.y = site.angle;
    mesh.scale.setScalar(site.scale);
    mesh.name = site.id;
    scene.add(mesh);
    return mesh;
  });
  const duckling = duck().mesh(material);
  duckling.castShadow = false;
  scene.add(duckling);
  const wake = new T.InstancedMesh(new T.RingGeometry(.96,1,44),new T.MeshBasicMaterial({color:dark?0x8cccf7:0xf1ffff, transparent:true, opacity:.62, depthWrite:false}),3);
  const steam = new T.InstancedMesh(new T.IcosahedronGeometry(1,2),new T.MeshBasicMaterial({color:dark?0xdfe5ff:0xfffaf2,transparent:true,opacity:dark?.26:.55,depthWrite:false}),10);
  wake.frustumCulled = steam.frustumCulled = false;
  const puffs = places.filter(p => p.name==='projects' || p.name==='blog').map(p => ({
    origin: p.localToWorld(p.name==='projects' ? new T.Vector3(.954,3.446,-.492) : new T.Vector3(0,2.24,0)),
    scale: p.name==='projects' ? 1 : .68,
  }));
  const detail = new T.Object3D();
  scene.add(wake,steam);
  const key = new T.DirectionalLight(dark ? 0xb7c9ff : 0xffefcf, dark ? 1.48 : 2.26);
  key.position.set(-10,16,7);
  key.castShadow = true;
  Object.assign(key.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:43});
  key.shadow.camera.updateProjectionMatrix();
  const size = window.innerWidth < 740 ? 1024 : 2048;
  key.shadow.mapSize.set(size,size);
  key.shadow.normalBias = .018;
  key.shadow.bias = -.00018;
  const skyLight = new T.HemisphereLight(dark?0x97b1ff:0xe6f4ff, dark?0xc490a5:0xffdfbd, dark?1.12:1.83);
  scene.add(key,skyLight);
  return {
    places, lamps, terrain, duckling, key, skyLight, steam, wake,
    animate(time: number, active: SiteId | null, player: T.Vector3, camera: T.Vector3) {
      const dx = camera.x-player.x, dz = camera.z-player.z;
      for (const light of lamps) {
        const rx = light.position.x-player.x, rz = light.position.z-player.z;
        const t = T.MathUtils.clamp((rx*dx+rz*dz)/(dx*dx+dz*dz),0,1);
        const clearance = light.visible ? .47 : .55;
        light.visible = t===0 || (rx-t*dx)**2+(rz-t*dz)**2 > clearance**2;
      }
      const angle = time*.291;
      const z = -4.284+Math.sin(angle)*2.84;
      const swimZ = 2.84*Math.cos(angle), swimX = .3312*Math.cos(z*.46)*swimZ-.37*Math.sin(angle);
      duckling.position.set(riverX(z)+.37*Math.cos(angle),-.184+.018*Math.sin(time*2.39),z);
      duckling.rotation.set(.064*Math.sin(time*3),Math.atan2(swimX,swimZ),.083*Math.cos(time*1.9));
      for (let i=0;i<wake.count;i++) {
        const phase = (time*.64+i/3)%1, past = angle-phase*.38;
        const pz = -4.284+Math.sin(past)*2.84;
        detail.position.set(riverX(pz)+.37*Math.cos(past),-.223,pz);
        detail.rotation.set(-Math.PI/2,0,0);
        detail.scale.set(.23+.39*phase,.24+.26*phase,1);
        detail.updateMatrix();
        wake.setMatrixAt(i,detail.matrix);
      }
      wake.instanceMatrix.needsUpdate = true;
      puffs.forEach(({origin,scale},j) => {
        for (let i=0;i<5;i++) {
          const u = (time*(j?.41:.27)+i/5)%1;
          const r = scale*(.075+.19*u)*Math.sin(Math.PI*u)**.5;
          detail.position.set(origin.x+scale*(.84*u*u+.064*Math.sin(time*1.8+5*u)),origin.y+1.54*u*scale,origin.z+.13*u);
          detail.rotation.set(0,0,-u*.6);
          detail.scale.set(r*1.32,r,r);
          detail.updateMatrix();
          steam.setMatrixAt(5*j+i,detail.matrix);
        }
      });
      steam.instanceMatrix.needsUpdate = true;
      for (const obj of places) obj.material.emissive.setHex(obj.name===active ? 0x5b4323 : 0);
    },
    dispose() {
      key.shadow.dispose();
      wake.dispose();
      steam.dispose();
      const materials = new Set<T.Material>();
      scene.traverse(obj => {
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose();
          materials.add(obj.material);
        }
      });
      materials.forEach(m => m.dispose());
    },
  };
}
