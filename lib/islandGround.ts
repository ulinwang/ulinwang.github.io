import * as T from 'three';
import { bridge, lanterns, paths, radius, riverWidth, riverX, sites, trees } from './island';

const crossing = paths[paths.length-1];
const lanes = [...paths.slice(0,-1), ...crossing.map(([x,z]) => [[x,z],[Math.sign(x)*bridge.length,z]])];
const segments = lanes.flatMap(line => line.slice(1).map(([x,z],i) => {
  const dx = line[i][0]-x, dz = line[i][1]-z;
  return { x,z,dx,dz, lengthSquared:dx*dx+dz*dz };
}));

export function roadDistance(x: number, z: number) {
  let nearest = Infinity;
  for (const s of segments) {
    const a = x-s.x, b = z-s.z;
    const t = T.MathUtils.clamp((a*s.dx+b*s.dz)/s.lengthSquared,0,1);
    nearest = Math.min(nearest,(a-t*s.dx)**2+(b-t*s.dz)**2);
  }
  return Math.sqrt(nearest);
}

export function paintGround(night: boolean, compact: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = compact ? 1024 : 1536;
  const ctx = canvas.getContext('2d')!;
  const span = 2*radius, scale = canvas.width/span;
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
  let seed = 2028;
  const random = () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0)/4294967296);
  function wash(x: number, z: number, size: number, color: string) {
    const paint = ctx.createRadialGradient(x,z,0,x,z,size);
    paint.addColorStop(0,color);
    paint.addColorStop(1,color.slice(0,7)+'00');
    ctx.fillStyle = paint;
    ctx.fillRect(x-size,z-size,2*size,2*size);
  }
  function dab(x: number, z: number, r: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x,z,r,r*(.39+.39*random()),random()*Math.PI,0,Math.PI*2);
    ctx.fill();
  }
  ctx.fillStyle = '#9bce68';
  ctx.fillRect(-radius,-radius,span,span);
  for (let i=0;i<375;i++) {
    const x = (random()-.5)*span, z = (random()-.5)*span;
    wash(x,z,.26+random()*1.33,i%2?'#4caa7488':'#dbea6788');
  }
  for (let i=0;i<3100;i++) {
    const x = (random()-.5)*span, z = (random()-.5)*span;
    dab(x,z,.026+.078*random(),i%3?'#e7f78958':'#5aab5777');
    dab(x+.074,z+.09,.035,'#faffbc67');
  }
  for (const side of [-1,1]) for (let i=-23;i<=23;i++) {
    const z = i*.5;
    wash(riverX(z)+side*riverWidth(z),z,.78,'#238778b0');
  }
  const route = new Path2D();
  for (const line of lanes) {
    route.moveTo(line[0][0],line[0][1]);
    for (const [x,z] of line.slice(1)) route.lineTo(x,z);
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [width,color] of [[1.36,'#8eb958'],[1.27,'#dfae69'],[1.19,'#f6ce8c']] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(route);
  }
  const paving = ['#ffdf9f','#ffe5b0','#f9d594','#ffe3ac','#ffda95'];
  for (let j=-21;j<=21;j++) for (let i=-15;i<=15;i++) {
    const x = (i+(j%2)*.5)*.72+.09*Math.cos(j*2.1), z = j*.49+.058*Math.sin(1.9*x);
    const d = roadDistance(x,z);
    if (d>.59) continue;
    const size = 1-.58*T.MathUtils.smoothstep(d,.26,.63);
    ctx.save();
    ctx.translate(x,z);
    ctx.rotate((random()-.5)*.22);
    ctx.scale(size,size);
    const w = .28+random()*.049, h = .165+random()*.046;
    const block = new Path2D();
    block.moveTo(-w+.09,-h);
    block.quadraticCurveTo(w,-h-.034,w,-h+.094);
    block.quadraticCurveTo(w+.023,h-.008,w-.087,h);
    block.quadraticCurveTo(-w,h+.039,-w,h-.078);
    block.quadraticCurveTo(-w-.047,-h,-w+.09,-h);
    ctx.fillStyle = '#e8ba7b';
    ctx.fill(block);
    ctx.translate(0,-.029);
    ctx.fillStyle = paving[Math.floor(random()*paving.length)];
    ctx.fill(block);
    ctx.restore();
  }
  for (let i=0;i<4200;i++) {
    const x = (random()-.5)*span, z = (random()-.5)*span;
    const d = roadDistance(x,z);
    if (d<.56) dab(x,z,.014+random()*.029,i%2?'#c48a4655':'#fff8ce9c');
    else if (d<.83) dab(x,z,.032+random()*.067,i%3?'#fdd38b':'#b2d966');
  }
  for (const [x,z,s] of trees) wash(x,z,.68*s,'#276645c9');
  for (const site of sites) wash(site.x,site.z,site.radius*1.44,'#704134ba');
  if (night) {
    ctx.fillStyle = '#11163663';
    ctx.fillRect(-radius,-radius,span,span);
    ctx.globalCompositeOperation = 'lighter';
    for (const [x,z] of lanterns) wash(x,z,1.47,'#ff9328bd');
    for (const site of sites) {
      const reach = site.scale*1.27;
      wash(site.x+Math.sin(site.angle)*reach,site.z+Math.cos(site.angle)*reach,1.95,'#ff993fdd');
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  for (const [x,z] of lanterns) wash(x,z,.34,'#593524c9');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-radius,-radius,.5,.5);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.flipY = false;
  texture.anisotropy = 4;
  return texture;
}

export function shadeGround(terrain: T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>, count: number, night: boolean) {
  const { position,color } = terrain.geometry.attributes;
  const uv = new T.BufferAttribute(new Uint16Array(position.count*2),2,true);
  for (let i=0;i<count;i++) {
    uv.setXY(i,.5+position.getX(i)/(radius*2),.5+position.getZ(i)/(radius*2));
    const gain = position.getY(i)<0 ? .43 : night ? 2.23 : 1;
    color.setXYZ(i,gain,gain,gain);
  }
  terrain.geometry.setAttribute('uv',uv);
}
