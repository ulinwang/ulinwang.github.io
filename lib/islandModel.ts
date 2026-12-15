import * as T from 'three';
import { bridge, bridgeY, isBlossom, lanterns, pier, radius, riverWidth, riverX, sites, trees, type SiteId } from './island';
import { makeCoast } from './islandCoast';
import { blossom, flower, grove, lilyPad } from './islandPlants';
import { roadDistance, shadeGround } from './islandGround';
import { Model, type XYZ } from './islandShapes';
import { building } from './islandBuildings';

const tau = Math.PI*2;
const cream = 0xffedbc, honey = 0xeb9d52, wood = 0x965537, pine = 0x1e6564, gold = 0xffc34a;
const stones = [0xd2b28b,0xe8c697,0xb89779,0xffdeb4];
const shrubs = [0x368650,0x7fbf50,0x59a84f,0xa0ce50,0x469969];

function banks(m: Model) {
  let surface = 0;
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
    const g = m.add(new T.ExtrudeGeometry(shore,{depth:.53,bevelEnabled:false}),0xffffff,[0,-.52,0],[-Math.PI/2,0,0]);
    surface += g.attributes.position.count;
  }
  for (const sign of [-1,1]) {
    for (let i=0;i<51;i++) {
      const z = -11.5+i*.46;
      const x = riverX(z)+sign*riverWidth(z);
      const h = .19+.135*Math.sin(i*2.07)**2;
      m.oval([.215+.067*Math.sin(3*i),h,.34],[x,-.187,z],[0x927b67,stones[i%4]],1,[0,i*.35,.12*sign]);
      m.oval([.121,.085,.153],[x-sign*.214,-.211,z+.142],[0x897264,stones[(i+1)%4]],1);
      if (Math.abs(z)<1.15) continue;
      if (i%3!==1) {
        m.oval([.19,.106,.259],[x+sign*.148,.013,z],[0x287451,shrubs[i%5]]);
        for (let j=-1;j<=1;j++) {
          const height = .147+.203*Math.sin(i+j)**2;
          const top: XYZ = [x+sign*j*.092,height,z+j*.117];
          if (i%4===0 && j!==1) {
            m.bar([x,.021,z],top,.011,0x539341,5);
            m.oval([.031,.084,.031],top,wood);
          } else {
            m.oval([.027,height*.54,.047],[(x+top[0])/2,height*.51,z+j*.067],[0x197450,0x9dd64c],1,[j*.52,0,-sign*.37*j]);
          }
        }
      } else {
        const u = x-sign*.494;
        lilyPad(m,[u,-.215,z],.17,0x429e74,i+sign);
        m.oval([.088,.015,.094],[u-sign*.184,-.21,z-.143],0x7ac365);
        if (i%2) blossom(m,[u,-.191,z],.109,0xffb6ce,[0,1,.24]);
      }
    }
  }
  for (let i=0;i<146;i++) {
    const a = 2.39996*i, r = 11.57+.47*Math.cos(i*1.4)**2;
    const x = Math.cos(a)*r, z = Math.sin(a)*r;
    if (x>10 && Math.abs(z-pier.z)<pier.width+.48) continue;
    if (Math.abs(x-riverX(z))>1.47) m.oval([.58,.26+.143*Math.sin(i),.55],[x,-.096,z],stones[i%4]);
  }
  return surface;
}

function footbridge(m: Model) {
  for (let i=-12; i<=12; i++) {
    const step = bridge.length/12, x = i*step, y = bridgeY(x);
    m.soft([step+.001,.133,bridge.width*2+.12],[x,y-.043,0],i%2 ? 0xd98144 : honey,.019,[0,0,-Math.atan(1.28*x/bridge.length**2)]);
    for (const z of [-bridge.width,bridge.width]) {
      const tilt=Math.atan(1.28*x/bridge.length**2);
      m.drum(.021,.017,.011,[x,y+.023,z*.823],0x714733,8,[0,0,-tilt]);
      if (i<12) {
        m.bar([x,y-.06,z],[x+step,bridgeY(x+step)-.06,z],.101,wood);
        for (const h of [.204,.503]) m.bar([x,y+h,z],[x+step,bridgeY(x+step)+h,z],h>.3?.054:.026,h>.3?pine:cream);
      }
      if (i%3===0) {
        m.drum(.068,.078,.698,[x,y+.22,z],pine,12);
        m.drum(.08,.08,.069,[x,y+.473,z],honey,12);
        m.oval([.083,.087,.083],[x,y+.604,z],[0xbf602b,0xffdb70],1);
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
  for (let i=0; i<1650; i++) {
    const a = i*2.399963, r = Math.sqrt((i+.1)/1650)*11.86;
    const x = Math.cos(a)*r, z = Math.sin(a)*r;
    if (Math.abs(x-riverX(z)) < riverWidth(z)+.09 || sites.some(s => (x-s.x)**2+(z-s.z)**2<s.radius**2)) continue;
    const d = roadDistance(x,z);
    if (d<.69) continue;
    if (d<.84 && i%2) m.oval([.092,.041,.067],[x,.013,z],stones[i%4],0,[0,a,0]);
    if (i%13===0) {
      flower(m,x,z,.165+.113*Math.sin(i)**2,[0xfffbe6,0xff877d,0xffda55,0xfffeed][(i/13)%4]);
      if (d>.92) flower(m,x+.127,z-.112,.139,0xfff9db);
    }
    if (i%43===0) {
      m.drum(.043,.063,.156,[x,.078,z],cream,8);
      m.oval([.125,.084,.125],[x,.167,z],0xe95f39,2);
      for (const u of [-.046,.046]) m.oval([.024,.023,.024],[x+u,.22,z+.048],cream);
    }
    for (let j=0; j<3; j++) {
      const phi = j*tau/3+a, dx = Math.cos(phi), dz = Math.sin(phi);
      const h = .064+.081*Math.sin(i*.28+j*1.8)**2;
      const root = [x,.008,z], mid = [x+dx*.05,h*.87,z+dz*.05];
      const left = [mid[0]-dz*.039,h*.56,mid[2]+dx*.039];
      const right = [mid[0]+dz*.039,h*.56,mid[2]-dx*.039];
      const tip = [x+dx*.126,h,z+dz*.126];
      blades[(i+j)%4].push(...root,...left,...mid,...mid,...left,...tip,...root,...mid,...right,...right,...mid,...tip);
    }
  }
  blades.forEach((points,i) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    m.add(g,[0x4a9b51,[0x96d454,0xcfeb65,0x79c468,0xc2e873][i]],[0,0,0]);
  });
}

function woodland(material: T.MeshStandardMaterial) {
  const models = [0,1,3,2].map((seed,i) => {
    const tree = new Model();
    grove(tree,0,0,1,i>=2,seed);
    return tree.mesh(material).geometry;
  });
  const vertices = models.reduce((n,g) => n+g.attributes.position.count,0);
  const indices = models.reduce((n,g) => n+g.index!.count,0);
  const forest = new T.BatchedMesh(trees.length,vertices,indices,material);
  forest.castShadow = forest.receiveShadow = true;
  forest.sortObjects = false;
  const types = models.map(g => {
    const id = forest.addGeometry(g);
    g.dispose();
    return id;
  });
  const instances = trees.map((_,i) => forest.addInstance(types[(isBlossom(i)?2:0)+(i%3?1:0)]));
  const matrix = new T.Matrix4(), scale = new T.Vector3(), rotation = new T.Euler(0,0,0,'ZXY');
  function sway(i: number, tilt: number, growth=1) {
    const [x,z,s]=trees[i];
    rotation.set(tilt*.42,i*2.39996,tilt);
    matrix.makeRotationFromEuler(rotation).scale(scale.setScalar(s*growth)).setPosition(x,0,z);
    forest.setMatrixAt(instances[i],matrix);
  }
  function grow(front: number, x: number, z: number) {
    trees.forEach(([tx,tz],i) => {
      const t = T.MathUtils.smoothstep(front-Math.hypot(tx-x,tz-z),.42,5.1);
      sway(i,0,Math.max(.001,t));
      forest.setVisibleAt(instances[i],t>0);
    });
  }
  const sight=new T.Line3(), crown=new T.Vector3(), point=new T.Vector3();
  const treeVisible=(i: number)=>forest.getVisibleAt(instances[i]);
  function clearView(player: T.Vector3, camera: T.Vector3) {
    sight.start.copy(player);
    sight.start.y+=.9;
    sight.end.copy(camera);
    trees.forEach(([x,z,s],i)=>{
      crown.set(x,1.16*s,z);
      const t=sight.closestPointToPointParameter(crown,true);
      sight.at(t,point).sub(crown);
      const radius=s*(treeVisible(i)?.69:.73);
      const visible=t<.18 || point.x**2+point.z**2+1.55*point.y**2>radius**2;
      if (visible!==treeVisible(i)) forest.setVisibleAt(instances[i],visible);
    });
  }
  grow(Infinity,0,0);
  forest.computeBoundingSphere();
  return { forest,grow,sway,clearView,treeVisible };
}

function garden(material: T.MeshStandardMaterial, dark: boolean) {
  const m = new Model();
  const surface = banks(m);
  footbridge(m);
  meadow(m);
  trees.forEach(([x,z],i) => {
    for (let j=0; j<6; j++) {
      const a = 2.39996*j+i, r = .439+.471*Math.sin(j*1.7)**2;
      const h = .169+.26*Math.cos(j*2.14)**2;
      const sx = x+Math.cos(a)*r, sz = z+Math.sin(a)*r;
      m.oval([.421,h,.369],[sx,.027,sz],[0x226f52,shrubs[(i+j)%5]],1);
      if (j%2===0) blossom(m,[sx,h+.015,sz+.096],.108,i%2 ? cream : 0xff8963);
      if (isBlossom(i) && roadDistance(sx,sz)<1.8) {
        for (let k=0;k<3;k++) {
          const dx = Math.cos(k*1.87+a), dz = Math.sin(k*1.87+a);
          m.oval([.047,.009,.029],[sx+dx*.49,.02,sz+dz*.49],k?0xffac93:0xffd3bd,0,[0,a+k,0]);
        }
      }
    }
  });
  const terrain = m.mesh(material);
  shadeGround(terrain,surface,dark);
  return terrain;
}

function lampPost() {
  const m = new Model();
  m.drum(.15,.164,.057,[0,.039,0],0x12434a,12);
  m.drum(.084,.129,.148,[0,.135,0],pine,12);
  m.drum(.041,.068,.896,[0,.638,0],pine,12);
  for (const h of [.202,.274,.961,1.037]) m.drum(.078,.078,.032,[0,h,0],honey,12);
  m.drum(.156,.063,.107,[0,1.103,0],pine,12);
  m.drum(.159,.145,.029,[0,1.156,0],gold,12);
  m.oval([.168,.194,.168],[0,1.287,0],[0xffad3d,0xfff9bb],2);
  for (let i=0;i<4;i++) {
    const a = i*tau/4+.785;
    const p = (r: number,y: number): XYZ => [Math.cos(a)*r,y,Math.sin(a)*r];
    m.curve([p(.129,1.147),p(.168,1.284),p(.157,1.425)],.014,pine,5,5);
  }
  m.drum(.186,.211,.044,[0,1.426,0],0x12434a,16);
  m.drum(.051,.194,.115,[0,1.497,0],pine,16);
  m.oval([.043,.058,.043],[0,1.574,0],gold,1);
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

export function makeIsland(scene: T.Scene, dark: boolean, bookshop: T.Mesh<T.BufferGeometry,T.MeshStandardMaterial> | undefined, ground: T.Texture) {
  const material = new T.MeshStandardMaterial({ vertexColors:true, roughness:.81, side:T.DoubleSide });
  const terrain = garden(material.clone(),dark);
  terrain.material.map = ground;
  const { forest,grow,sway,clearView,treeVisible } = woodland(material);
  scene.add(terrain,forest);
  const coast=makeCoast(scene,dark,material);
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
  const steam = new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:dark?0xdfe5ff:0xfffaf2,transparent:true,opacity:dark?.26:.55,depthWrite:false}),10);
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
  Object.assign(key.shadow.camera,{left:-13,right:14,top:17,bottom:-13,near:1,far:43});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = .018;
  key.shadow.bias = -.00018;
  const skyLight = new T.HemisphereLight(dark?0xa5bcff:0xe9f7ff, dark?0xc490a5:0xffdfbd, dark?1.15:1.83);
  scene.add(key,skyLight);
  function obscures(light: T.Mesh, target: T.Vector3, camera: T.Vector3) {
    const dx=camera.x-target.x, dz=camera.z-target.z;
    const rx=light.position.x-target.x, rz=light.position.z-target.z;
    const t=T.MathUtils.clamp((rx*dx+rz*dz)/Math.max(.001,dx*dx+dz*dz),0,1);
    const clearance=light.visible?.47:.55;
    return t>0 && (rx-t*dx)**2+(rz-t*dz)**2<clearance**2;
  }
  return {
    places, lamps, terrain, coast, grow, sway, treeVisible, duckling, key, skyLight, steam, wake,
    animate(time: number, active: SiteId | null, player: T.Vector3, camera: T.Vector3, opening=false) {
      if (!opening) clearView(player,camera);
      const byDuck=player.z<-1.35 && player.distanceToSquared(duckling.position)<10;
      for (const light of lamps) {
        light.visible=!obscures(light,player,camera) && !(byDuck && obscures(light,duckling.position,camera));
      }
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
      terrain.material.map?.dispose();
      wake.dispose();
      steam.dispose();
      const materials = new Set<T.Material>();
      scene.traverse(obj => {
        if (obj instanceof T.Mesh) {
          if (obj instanceof T.BatchedMesh) obj.dispose();
          else obj.geometry.dispose();
          materials.add(obj.material);
        }
      });
      materials.forEach(m => m.dispose());
    },
  };
}
