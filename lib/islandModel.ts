import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bridge, bridgeY, isBlossom, lanterns, paths, radius, riverWidth, riverX, sites, trees, type SiteId } from './island';

type XYZ = [number, number, number];
const ink = 0x302b34, tile = 0x47404b, ivory = 0xfff9e8, plum = 0x760757, bronze = 0xc99c69;
const sand = 0xdfcdb4, timber = 0x936349, plumLight = 0xb76e99, stone = 0xaba0a0;
const tau = Math.PI * 2;

export class Model {
  parts: T.BufferGeometry[] = [];
  add(geometry: T.BufferGeometry, color: number, position: XYZ, rotation: XYZ = [0,0,0]) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)));
    g.translate(...position);
    const tint = new T.Color(color);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i);
    g.setAttribute('color', new T.BufferAttribute(colors, 3));
    this.parts.push(g);
  }
  box(size: XYZ, pos: XYZ, color: number, rotation?: XYZ) {
    this.add(new T.BoxGeometry(...size), color, pos, rotation);
  }
  drum(top: number, bottom: number, h: number, pos: XYZ, color: number, n = 32, rotation?: XYZ) {
    this.add(new T.CylinderGeometry(top, bottom, h, n), color, pos, rotation);
  }
  oval(size: XYZ, pos: XYZ, color: number, detail = 1) {
    this.add(new T.IcosahedronGeometry(1, detail).scale(...size), color, pos);
  }
  bar(a: XYZ, b: XYZ, width: number, color: number) {
    const axis = new T.Vector3(...b).sub(new T.Vector3(...a));
    const pos = new T.Vector3(...a).addScaledVector(axis, .5);
    const g = new T.CylinderGeometry(width, width, axis.length(), 7);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0), axis.normalize()));
    this.add(g, color, pos.toArray());
  }
  mesh(material: T.Material) {
    const geometry = mergeGeometries(this.parts);
    this.parts.forEach(g => g.dispose());
    this.parts = [];
    const mesh = new T.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}

function roof(m: Model, y: number, w: number, d: number, height: number, color: number) {
  const point = (u: number, v: number, side: number): XYZ => {
    const r = .11 + .89 * v;
    const hw = r * w / 2, hd = r * d / 2;
    const h = y + height * ((1 - v) ** 2 + .19 * v ** 3 * u ** 4);
    return [[u * hw,h,hd],[hw,h,-u * hd],[-u * hw,h,-hd],[-hw,h,u * hd]][side] as XYZ;
  };
  for (let side = 0; side < 4; side++) {
    const face: number[] = [];
    for (let i = 0; i < 16; i++) {
      const u = i / 8 - 1;
      for (let j = 0; j < 6; j++) {
        const v = j / 6;
        const a = point(u,v,side), b = point(u+.125,v,side);
        const c = point(u,v+1/6,side), e = point(u+.125,v+1/6,side);
        face.push(...a,...c,...b,...b,...c,...e);
        if (i % 2 === 0) m.bar(a,c,i === 0 ? .034 : .016, i === 0 ? ink : tile);
        if (j === 5) m.bar(c,e,.042,ink);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(face,3));
    m.add(g, color, [0,0,0]);
  }
  m.box([w*.15,.1,d*.15],[0,y+height,0],ink);
}

function house(m: Model, w: number, d: number, y: number, h: number, color: number) {
  m.box([w,h,d],[0,y+h/2,0],ivory);
  m.box([w+.25,.12,d+.25],[0,y+.06,0],color);
  m.box([w+.16,.14,d+.16],[0,y+h,0],ink);
  for (const side of [-1,1]) {
    for (let i=0; i<5; i++) m.box([.075,h,.08],[w*(i/4-.5),y+h/2,side*(d/2+.02)],color);
    for (let i=0; i<3; i++) {
      const z = (i-1)*d*.27;
      m.box([.04,h*.58,d*.21],[side*w/2,y+h*.54,z],ink);
      m.box([.05,.04,d*.21],[side*w/2,y+h*.56,z],bronze);
    }
    m.box([w*.39,h*.6,.05],[0,y+h*.55,side*d/2],ink);
    for (let k=-3; k<=3; k++) m.box([.03,h*.59,.03],[k*w*.05,y+h*.55,side*(d/2+.04)],bronze);
  }
}

function lantern(m: Model, x: number, y: number, z: number) {
  m.bar([x,y-.38,z],[x,y+.14,z],.014,ink);
  m.oval([.12,.18,.12],[x,y-.15,z],plumLight);
  m.drum(.065,.065,.04,[x,y-.34,z],bronze);
}

function building(id: SiteId) {
  const m = new Model();
  if (id === 'projects') {
    for (let i=0; i<3; i++) m.box([2.96-i*.18,.12,2.4-i*.18],[0,.06+i*.12,.12],i===2 ? timber : sand);
    house(m,2.25,1.65,.35,1.04,timber);
    roof(m,1.43,3.32,2.7,.75,tile);
    house(m,1.48,1.12,1.89,.68,plum);
    roof(m,2.57,2.45,2,.68,ink);
    m.drum(.008,.07,.36,[0,3.39,0],bronze,12);
    for (const sign of [-1,1]) {
      lantern(m,sign*1.27,1.42,.99);
      m.box([.49,.72,.13],[sign*.83,.87,.9],ink);
      for (let j=0; j<3; j++) {
        m.box([.51,.036,.19],[sign*.83,.51+j*.245,.92],timber);
        for (let k=0; k<6; k++) m.box([.053,.16+.032*((k+j)%2),.1],[sign*.83+(k-2.5)*.074,.63+j*.245,.99],[plumLight,sand,ivory,bronze,plum][(j*2+k)%5]);
      }
    }
  } else if (id === 'intro') {
    m.drum(1.24,1.38,.25,[0,.125,0],sand);
    m.drum(1.06,1.06,1.58,[0,1,0],ivory);
    m.drum(1.25,1.25,.14,[0,1.8,0],ink);
    m.drum(.89,1,.51,[0,2.08,0],ivory);
    m.drum(.99,.99,.08,[0,2.35,0],bronze);
    for (let i=0;i<16;i++) {
      const a = i*tau/16;
      const x = Math.sin(a), z = Math.cos(a);
      m.box([.155,.83,.04],[x*1.06,1.13,z*1.06],ink,[0,a,0]);
      m.bar([x*1.2,1.86,z*1.2],[x*1.2,2.16,z*1.2],.018,timber);
    }
    m.add(new T.TorusGeometry(1.2,.023,6,40),timber,[0,2.16,0],[Math.PI/2,0,0]);
    m.add(new T.SphereGeometry(.98,32,12,0,tau,0,Math.PI/2),plum,[0,2.38,0]);
    for (const x of [-.17,.17]) m.add(new T.TorusGeometry(.97,.035,6,32,Math.PI),bronze,[x,2.38,0],[0,Math.PI/2,0]);
    m.bar([0,2.67,0],[.68,3.61,1.03],.195,ink);
    m.bar([.6,3.5,.9],[.71,3.66,1.08],.245,bronze);
    m.bar([.71,3.66,1.08],[.72,3.68,1.1],.19,ink);
    m.box([.52,.89,.12],[0,.67,1.05],timber);
  } else if (id === 'blog') {
    m.box([3,.18,2.3],[0,.09,.2],timber);
    house(m,2.22,1.46,.18,1.05,timber);
    roof(m,1.28,3.22,2.36,.86,tile);
    for (let i=-2; i<=2; i++) m.box([.275,.39,.035],[i*.29,1,.94],plum);
    m.drum(.12,.12,.03,[0,1,.972],ivory,20,[Math.PI/2,0,0]);
    for (const x of [-1.18,1.18]) lantern(m,x,1.28,.86);
    m.box([2.26,.09,.33],[0,.6,.99],sand);
    for (const x of [-.8,-.45,.55]) m.drum(.073,.04,.105,[x,.69,1.01],ivory,12);
    for (const x of [-.64,.64]) {
      m.drum(.06,.13,.32,[x,.16,1.56],timber);
      m.drum(.23,.22,.09,[x,.36,1.56],bronze);
    }
  } else {
    house(m,1.83,1.38,.03,1.22,timber);
    m.box([2.21,.16,1.72],[0,1.31,0],plum);
    m.box([1.07,1.09,1.07],[0,1.91,0],ivory);
    for (let i=0;i<4;i++) {
      const a = i*Math.PI/2;
      const pos = (r: number): XYZ => [Math.sin(a)*r,1.99,Math.cos(a)*r];
      m.drum(.32,.32,.07,pos(.53),ink,24,[Math.PI/2,0,-a]);
      m.drum(.268,.268,.08,pos(.54),ivory,24,[Math.PI/2,0,-a]);
      m.bar(pos(.59),[Math.sin(a)*.59,2.19,Math.cos(a)*.59],.026,ink);
      m.bar(pos(.59),[Math.sin(a)*.59+Math.cos(a)*.14,1.94,Math.cos(a)*.59-Math.sin(a)*.14],.025,ink);
    }
    m.drum(.06,1.07,.83,[0,2.87,0],tile,4,[0,Math.PI/4,0]);
    m.oval([.09,.12,.09],[0,3.32,0],bronze);
    m.box([.87,.51,.05],[0,.77,.8],plum);
    for (const x of [-.4,.4]) m.bar([x,.98,.84],[0,.7,.84],.025,ivory);
    m.box([.45,.88,.44],[1.28,.44,.6],plum);
    m.drum(.24,.24,.48,[1.28,.88,.6],plum,16,[Math.PI/2,0,0]);
    m.box([.33,.08,.05],[1.28,.84,.82],ink);
  }
  return m;
}

function grove(m: Model, x: number, z: number, s: number, blossom: boolean, seed: number) {
  const bark = 0x483340;
  const base: XYZ = [x,0,z], elbow: XYZ = [x+.09*s,.49*s,z-.05*s], bend: XYZ = [x-.05*s,.94*s,z];
  m.bar(base,elbow,.083*s,bark);
  m.bar(elbow,bend,.062*s,bark);
  for (let i=0; i<5; i++) {
    const a = i*2.411+seed;
    m.bar([x,.18*s,z],[x+.21*s*Math.cos(a),0,z+.21*s*Math.sin(a)],.042*s,bark);
    const r = (4-i)*.131*s;
    const y = (.77+.19*i)*s;
    const end: XYZ = [x+Math.cos(a)*r,y,z+Math.sin(a)*r];
    const fork: XYZ = [x+Math.cos(a)*(r*.54-.07),y-.18*s,z+Math.sin(a)*r*.54];
    m.bar(i<2?elbow:bend,fork,.039*s,bark);
    m.bar(fork,end,.027*s,bark);
    const crown = (.414-i*.023)*s;
    const colors = blossom ? [0xa34668,0xd67a8c,0xe497a2,0xf8b4b0,0xffcfbd] : [0x332a40,0x48374d,0x584255,0x64495c,0x876173];
    for (let j=0;j<5;j++) {
      const b = a+j*2.41, k = j===0 ? 0 : .68;
      const tx = end[0]+Math.cos(b)*k*crown, tz = end[2]+Math.sin(b)*k*crown;
      const ty = y+Math.sin(1.77*j)*.15*crown;
      if (j>0) m.bar(fork,[tx,ty,tz],.014*s,bark);
      m.oval([crown*(j===0?.92:.55),crown*(blossom?.43:.23),crown*.59],[tx,ty,tz],colors[j===0?0:(i+j)%4+1],j===0?1:0);
    }
  }
}

function garden() {
  const m = new Model();
  for (const sign of [-1,1]) {
    const shore = new T.Shape();
    const boundary = (z: number) => Math.sqrt(Math.max(0,radius**2-z**2));
    const depth = radius - .02;
    for (let i=0; i<=120; i++) {
      const angle = Math.asin(depth/radius)*(i/60-1);
      const z = radius * Math.sin(angle);
      const x = sign*boundary(z);
      if (i === 0) shore.moveTo(x,-z); else shore.lineTo(x,-z);
    }
    for (let i=100; i>=0; i--) {
      const z = depth*(i/50-1);
      const x = riverX(z) + sign*riverWidth(z);
      shore.lineTo(sign*Math.min(sign*x,boundary(z)),-z);
    }
    shore.closePath();
    m.add(new T.ExtrudeGeometry(shore,{depth:.52,bevelEnabled:false}),0xd6af86,[0,-.52,0],[-Math.PI/2,0,0]);
    for (let i=0;i<51;i++) {
      const z = -11.5+i*.46;
      const x = riverX(z)+sign*riverWidth(z);
      const h = .21 + .11*Math.sin(i*2.07)**2;
      m.oval([.21,h,.345],[x,-.19,z],i%3 ? 0x967978 : stone,0);
      if (i%3!==1 && Math.abs(z)>1.15) {
        m.oval([.19,.12,.27],[x+sign*.15,.036,z],i%2 ? 0xb96952 : 0xb3835d,0);
        for (let j=-1;j<=1;j++) m.bar([x,.04,z],[x+sign*j*.075,.19+.11*Math.sin(i+j)**2,z+j*.07],.013,0xefbb73);
      }
    }
  }
  for (const line of paths.slice(0,-1)) {
    for (let j=1; j<line.length; j++) {
      const [x,z] = line[j-1], dx = line[j][0]-x, dz = line[j][1]-z;
      const length = Math.hypot(dx,dz), angle = Math.atan2(dx,dz);
      const count = Math.ceil(length/.55);
      for (let i=0; i<count; i++) {
        const t = (i+.5)/count, offset = .065*Math.sin(i*2.7+j);
        const sx = x+t*dx+offset*Math.cos(angle), sz = z+t*dz-offset*Math.sin(angle);
        const c = [0xecdabe,0xe3cdb3,0xf1dbb7,0xe8cfac][(i+j)%4];
        m.box([1.04+.08*Math.cos(i*3),.045,length/count-.014],[sx,-.005+.001*j,sz],c,[0,angle+offset*.47,0]);
        for (const side of [-1,1]) {
          const w = side*.647;
          if ((i+j+side)%4) m.box([.174,.041,length/count*.79],[sx+w*Math.cos(angle),-.01,sz-w*Math.sin(angle)],sand,[0,angle-offset,0]);
        }
      }
    }
  }
  for (let i=-12; i<=12; i++) {
    const step = bridge.length/12, x = i*step, y = bridgeY(x);
    m.box([step+.002,.133,bridge.width*2+.12],[x,y-.043,0],i%2 ? 0xa86040 : 0xb56b47,[0,0,-Math.atan(1.28*x/bridge.length**2)]);
    for (const z of [-bridge.width,bridge.width]) {
      if (i<12) {
        m.bar([x,y-.06,z],[x+step,bridgeY(x+step)-.06,z],.103,0x61223c);
        for (const h of [.18,.488]) m.bar([x,y+h,z],[x+step,bridgeY(x+step)+h,z],h>.3?.048:.024,0x91214c);
      }
      if (i%3===0) {
        m.box([.114,.79,.114],[x,y+.21,z],0x751739);
        m.drum(.078,.077,.047,[x,y+.58,z],bronze,10);
        m.oval([.066,.083,.066],[x,y+.65,z],bronze);
      } else m.bar([x,y,z],[x,y+.48,z],.021,0x851a3c);
    }
  }
  trees.forEach(([x,z,s],i) => {
    grove(m,x,z,s,isBlossom(i),i);
    for (let j=0; j<8; j++) {
      const a = 2.39996*j+i, r = .49+.58*Math.sin(j*1.7)**2;
      const h = .23+.29*Math.cos(j*2.14)**2;
      m.oval([.49,h,.42],[x+Math.cos(a)*r,.02,z+Math.sin(a)*r],[0x986049,0xb45856,0xc37c50,0x976681,0x796174][(i+j)%5],j%2);
    }
  });
  for (let i=0;i<146;i++) {
    const a = 2.39996*i, r = 11.57+.47*Math.cos(i*1.4)**2;
    const x = Math.cos(a)*r,z = Math.sin(a)*r;
    if (Math.abs(x-riverX(z))>1.47) m.oval([.58,.32+.17*Math.sin(i),.55],[x,-.08,z],i%2 ? 0x866a68 : stone,0);
  }
  const blades: number[][] = [[],[],[],[]];
  for (let i=0; i<3300; i++) {
    const a = i*2.399963, r = Math.sqrt((i+.1)/3300)*11.94;
    const x = Math.cos(a)*r, z = Math.sin(a)*r;
    if (Math.abs(x-riverX(z)) < riverWidth(z)+.09) continue;
    const road = paths.some(path => path.some(([px,pz],j) => {
      if (!j) return false;
      const dx = path[j-1][0]-px, dz = path[j-1][1]-pz;
      const t = T.MathUtils.clamp(((x-px)*dx+(z-pz)*dz)/(dx**2+dz**2),0,1);
      return (x-px-dx*t)**2+(z-pz-dz*t)**2 < .47;
    }));
    if (road) continue;
    for (let j=0; j<6; j++) {
      const phi = j*tau/6 + a, dx = Math.cos(phi), dz = Math.sin(phi);
      const h = .045+.14*Math.sin(i*.28+j*1.8)**2;
      blades[(i+j)%4].push(x+dx*.03-dz*.026,0,z+dz*.03+dx*.026, x+dx*.03+dz*.026,0,z+dz*.03-dx*.026, x+dx*.125,h,z+dz*.125);
    }
  }
  blades.forEach((points,i) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    m.add(g,[0xc18b56,0xecba78,0xb47052,0xf2d193][i],[0,0,0]);
  });
  return m;
}

function lampPost() {
  const m = new Model();
  m.drum(.119,.159,.168,[0,.084,0],stone,8);
  m.drum(.045,.072,1.24,[0,.62,0],0x5a3442,8);
  m.box([.354,.063,.354],[0,1.079,0],tile);
  m.box([.26,.37,.26],[0,1.284,0],0xffd591);
  for (const dx of [-.133,.133]) for (const dz of [-.133,.133]) m.box([.026,.37,.026],[dx,1.284,dz],timber);
  m.drum(.074,.363,.18,[0,1.55,0],tile,4,[0,Math.PI/4,0]);
  m.oval([.056,.077,.056],[0,1.68,0],bronze);
  return m;
}

export function makeIsland(scene: T.Scene, dark: boolean) {
  const material = new T.MeshStandardMaterial({ vertexColors:true, roughness:.88, side:T.DoubleSide });
  scene.add(garden().mesh(material));
  const lamp = lampPost().mesh(material);
  const lamps = lanterns.map(([x,z]) => {
    const mesh = lamp.clone();
    mesh.position.set(x,0,z);
    scene.add(mesh);
    return mesh;
  });
  const places = sites.map(site => {
    const mesh = building(site.id).mesh(material.clone());
    mesh.position.set(site.x,0,site.z);
    mesh.rotation.y = site.angle;
    mesh.scale.setScalar(site.scale);
    mesh.name = site.id;
    scene.add(mesh);
    return mesh;
  });
  const boat = new Model();
  boat.drum(.38,.25,.18,[0,0,0],timber,6,[0,Math.PI/6,0]);
  boat.box([.4,.06,.48],[0,.09,.04],sand);
  boat.add(new T.CylinderGeometry(.28,.28,.28,16,1,false,0,Math.PI),ink,[0,.12,.045],[Math.PI/2,0,0]);
  boat.bar([.02,.19,.27],[.39,-.025,.63],.016,bronze);
  boat.oval([.4,.009,.055],[.02,-.06,-.48],ivory);
  const skiff = boat.mesh(material);
  skiff.scale.set(1.2,1.36,2.13);
  skiff.castShadow = false;
  scene.add(skiff);
  const key = new T.DirectionalLight(dark ? 0xd2bcff : 0xffe7c2, dark ? 1.09 : 2.16);
  key.position.set(-12,15,-7);
  key.castShadow = true;
  Object.assign(key.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:43});
  key.shadow.camera.updateProjectionMatrix();
  const size = window.innerWidth < 740 ? 1024 : 2048;
  key.shadow.mapSize.set(size,size);
  key.shadow.normalBias = .016;
  key.shadow.bias = -.0002;
  scene.add(key, new T.HemisphereLight(dark?0xa691df:0xfff8f2, dark?0x725489:0xe6b5bf, dark?1.12:1.87));
  return {
    places, lamps,
    animate(time: number, active: SiteId | null, player: T.Vector3, camera: T.Vector3) {
      const dx = camera.x-player.x, dz = camera.z-player.z;
      for (const light of lamps) {
        const rx = light.position.x-player.x, rz = light.position.z-player.z;
        const t = T.MathUtils.clamp((rx*dx+rz*dz)/(dx*dx+dz*dz),0,1);
        const clearance = light.visible ? .47 : .55;
        light.visible = t===0 || (rx-t*dx)**2+(rz-t*dz)**2 > clearance**2;
      }
      const z = -5.69 + Math.sin(time*.23)*2.78;
      skiff.position.set(riverX(z),-.144+.021*Math.sin(time*2.3),z);
      skiff.rotation.set(.038*Math.sin(time*3), Math.atan(.3312*Math.cos(z*.46)),.041*Math.cos(time*1.9));
      for (const obj of places) {
        const light = obj.material as T.MeshStandardMaterial;
        light.emissive.setHex(obj.name === active ? 0x542039 : 0);
      }
    },
    dispose() {
      key.shadow.dispose();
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
