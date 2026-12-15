import * as T from 'three';
import { Model, type XYZ } from './islandShapes';

const tau = 2*Math.PI;
const bark = 0x91492f, pine = 0x237557, gold = 0xffb328;

function petals() {
  const vertices: number[] = [];
  for (let i=0;i<5;i++) {
    const angle = i*tau/5;
    const p = (width: number, length: number, lift: number): XYZ => [
      Math.cos(angle)*length-Math.sin(angle)*width,
      Math.sin(angle)*length+Math.cos(angle)*width,lift,
    ];
    const base = p(0,.09,0), mid = p(0,.58,.29);
    const rim = [p(-.3,.46,.07),p(-.33,.82,.17),p(-.18,1,.25),p(.18,1,.25),p(.33,.82,.17),p(.3,.46,.07)];
    for (let j=0;j<rim.length-1;j++) vertices.push(...mid,...rim[j+1],...rim[j]);
    vertices.push(...base,...mid,...rim[0],...base,...rim[5],...mid);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  return geometry;
}
const bloom = petals();

export function blossom(m: Model, pos: XYZ, r: number, color: number, normal: XYZ = [0,.6,.8]) {
  const n = new T.Vector3(...normal).normalize();
  const orientation = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),n);
  m.add(bloom.clone().scale(r,r,r).applyQuaternion(orientation),color,pos);
  const center = new T.Vector3(...pos).addScaledVector(n,r*.19);
  m.oval([r*.31,r*.31,r*.31],center.toArray(),gold,0);
}

export function flower(m: Model, x: number, z: number, height: number, color: number) {
  const r = height*.456, a = x*12+z*7;
  const dx = Math.sin(a)*r*.34;
  m.bar([x,0,z],[x+dx,height,z],.009,0x509647,5);
  for (const s of [-1,1]) {
    m.oval([r*.6,r*.18,r*.32],[x+dx*.5+s*r*.41,height*(.43+.09*s),z],s>0?0x74b93f:0x38895a,0,[0,0,.6*s]);
  }
  blossom(m,[x+dx,height,z],r,color,[.72*Math.cos(a),.75,.65*Math.sin(a)+.37]);
}

function crown(m: Model, pos: XYZ, size: XYZ, tint: [number,number], phase: number) {
  const g = new T.SphereGeometry(1,13,8);
  const points = g.attributes.position;
  for (let i=0;i<points.count;i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
    const r = 1+.108*Math.sin(6*x+phase)*Math.cos(6*z-1.7*phase)*Math.sin(5*y+.6)+.062*Math.cos(7*z+3*y+phase);
    points.setXYZ(i,x*r,y*r,z*r);
  }
  g.computeVertexNormals();
  const normals = g.attributes.normal;
  const normal = new T.Vector3(), radial = new T.Vector3();
  for (let i=0;i<points.count;i++) {
    normal.fromBufferAttribute(normals,i).lerp(radial.fromBufferAttribute(points,i),.36).normalize();
    normals.setXYZ(i,normal.x,normal.y,normal.z);
  }
  m.add(g.scale(...size),tint,pos);
}

export function grove(m: Model, x: number, z: number, s: number, pink: boolean, seed: number) {
  const tone = pink ? [0xc94b58,0xef7369,0xff9a86,0xffc6a9] : seed%3 ? [0x17694c,0x329859,0x77c75a,0xbdda61] : [0x145e50,0x238b61,0x53b668,0xacda62];
  const p = (dx: number, y: number, dz: number): XYZ => [x+dx*s,y*s,z+dz*s];
  const lean = .047*Math.sin(seed*2.1);
  const trunk = new T.CylinderGeometry(.052,.086,1,12,6);
  const v = trunk.attributes.position;
  for (let i=0;i<v.count;i++) {
    const t = v.getY(i)+.5;
    const w = 1+.54*Math.exp(-t*16);
    v.setXYZ(i,v.getX(i)*w+lean*Math.sin(t*5),t,v.getZ(i)*w+.022*t*t);
  }
  trunk.computeVertexNormals();
  m.add(trunk.scale(s,s,s),[0x69352c,0xb46b3c],p(0,0,0));
  for (let i=0;i<5;i++) {
    const a = seed+i*tau/5, dx = Math.cos(a), dz = Math.sin(a);
    const h = .962+.146*Math.sin(a*2.41)**2;
    const u = .283+.038*Math.cos(seed+i*3.1);
    m.oval([s*.115,s*.043,s*.046],p(dx*.094,.057,dz*.094),bark,0,[0,-a,-.48]);
    m.curve([p(lean*.4,.36+.055*i,.01),p(dx*.19,.589+i*.061,dz*.19),p(dx*u,h,dz*u)],.036*s,[bark,0x753d2f],5,6);
    const tint = i%2===0 ? 0 : 1;
    crown(m,p(lean+dx*u,h,dz*u),[s*.323,s*.294,s*.319],[tone[tint],tone[tint+2]],a);
    for (const side of [-1,1]) {
      const offset = .085*side;
      const at = (r: number,y: number,t: number): XYZ => p(lean+dx*(u+r)-dz*t,h+y,dz*(u+r)+dx*t);
      const y = -.075+side*.094;
      if (pink) {
        blossom(m,at(.304,y*.74,offset),.073*s,side>0?0xffe7ce:0xffbcad,[dx,y*3,dz]);
        if (side===1) blossom(m,at(.288,.125,.023),.043*s,0xfff4d9,[dx,.53,dz]);
      } else if (i%2===0) {
        m.oval([s*.064,s*.07,s*.064],at(.291,y,offset),[0xf26a22,0xffd34d],1);
        m.oval([s*.019,s*.013,s*.014],at(.347,y+.02,offset),0xffefa4,0);
      }
      m.oval([s*.057,s*.015,s*.031],at(.271,y+.071,offset+.045),pink?0xffac86:pine,0,[0,-a-1.1,.55]);
    }
    const y = .22+i*.067;
    m.oval([s*.024,s*.009,s*.005],p(dx*.076+lean*Math.sin(5*y),y,dz*.076),0x824531,0,[0,Math.PI/2-a,.26]);
  }
  crown(m,p(lean,1.235,0),[.445*s,(seed%3 ? .436 : .55)*s,.441*s],[tone[0],tone[2]],seed);
  crown(m,p(-.174,1.354,.118),[.298*s,.329*s,.283*s],[tone[1],tone[3]],seed+2);
  for (let i=0;i<5;i++) {
    const a = seed+2.4*i, dx = Math.sin(a), dz = Math.cos(a);
    m.oval([.157*s,.148*s,.161*s],p(dx*.31,1.32+.111*Math.sin(i*6.9),dz*.31),[tone[1],tone[3]],1);
    if (pink) blossom(m,p(dx*.457,1.35+.111*Math.sin(i*6.9),dz*.457),s*.062,0xffe9d2,[dx,.3,dz]);
  }
}

export function lilyPad(m: Model, pos: XYZ, r: number, color: number, angle: number) {
  const pad = new T.CylinderGeometry(r,.96*r,.014,22,1,false,.24,tau-.48);
  m.add(pad,color,pos,[0,angle,0]);
  for (let j=1;j<=5;j++) {
    const a = angle+j*tau/6;
    const tip: XYZ = [pos[0]+r*.83*Math.sin(a),pos[1]+.009,pos[2]+r*.83*Math.cos(a)];
    m.bar([pos[0],pos[1]+.009,pos[2]],tip,.004,0xc8eb84,4);
  }
}
