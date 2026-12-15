import * as T from 'three';
import { Model, type XYZ } from './islandShapes';

export function skerries(dark: boolean) {
  const m=new Model();
  const pine=0x328875, sand=0xffdf98, red=0xe75c44, milk=0xfff8dd;
  for (let i=0;i<9;i++) {
    const a=i*.698+.49+.18*Math.sin(i*4.52), r=23+5.8*Math.sin(1.67*i);
    const x=Math.cos(a)*r, z=Math.sin(a)*r, w=Math.max(i===5?1.68:.72,1.3+.72*Math.cos(i*3.15)+.49*Math.sin(i));
    m.oval([w*1.31,.29,w], [x,-.265,z],sand,2);
    m.oval([w*1.15,.48,w*.88],[x,-.168,z],[0x548855,0xbacf7a],2);
    for(let j=0;j<5;j++) {
      const b=j*2.225+i;
      m.oval([.5,.36+.19*Math.sin(i+j),.36],[x+w*1.22*Math.cos(b),-.14,z+w*Math.sin(b)],[0x566f68,0xb6b8a0],1,[.1,b,.16]);
    }
    if (i===0 || i===5) {
      m.drum(.57,.65,.36,[x,.397,z],0x34525a,18);
      for (let j=0;j<4;j++) m.drum(.51-j*.049,.559-j*.049,.654,[x,.87+j*.65,z],j%2?milk:red,16);
      m.drum(.59,.53,.135,[x,3.208,z],0x294255,24);
      m.drum(.36,.36,.56,[x,3.48,z],0xffce54,12);
      for(let j=0;j<6;j++) m.bar([x+.36*Math.cos(1.047*j),3.18,z+.36*Math.sin(1.047*j)],[x+.36*Math.cos(1.047*j),3.81,z+.36*Math.sin(1.047*j)],.043,0x20303c);
      m.drum(.06,.521,.41,[x,3.97,z],red,12);
      m.oval([.108,.142,.108],[x,4.169,z],0xf2bb58);
    } else {
      for(let j=0;j<(w>1?3:1);j++) {
        const h=.81+.25*Math.sin(i*1.6+j), dx=x+Math.sin(3.6*j+i)*w*.51, dz=z+Math.sin(2.34*j-i)*w*.47;
        m.drum(.09,.14,.91,[dx,.48,dz],0x735342,8);
        for(let k=0;k<3;k++) m.drum(.052,(.8-.122*k)*h,1.32*h,[dx,.36+(.74+.58*k)*h,dz],k===2?0x59a769:pine,8);
      }
    }
  }
  const mesh=m.mesh(new T.MeshLambertMaterial({vertexColors:true,emissive:dark?0x070c16:0x0b130f}));
  mesh.castShadow=mesh.receiveShadow=false;
  return mesh;
}

export function paperBoat(color: number, dark: boolean) {
  const m=new Model();
  const triangle=(a: XYZ,b: XYZ,c: XYZ,tint: number)=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));
    m.add(g,tint,[0,0,0]);
  };
  for(const s of [-1,1]) {
    triangle([0,1.13,0],[.41*s,.11,-.46],[.41*s,.11,.46],s>0?0xfff5d8:0xffdbab);
    for(const t of [-1,1]) {
      triangle([0,.71,t*1.24],[s*.414,.35,0],[s*.29,-.135,t*.73],color);
      triangle([s*.29,-.135,t*.73],[s*.414,.35,0],[s*.29,-.135,0],s>0?0xfff4d5:0xeac48c);
      m.bar([0,.71,t*1.24],[s*.414,.35,0],.031,0xfffadd,6);
    }
    m.curve([[s*.29,.019,-.27],[s*.53,.019,.41],[s*.89,.02,1.41],[s*1.38,.02,2.41]],.031,0xf1ffff,10,4);
    m.bar([s*.61,.019,1.46],[s*1.04,.02,2.32],.023,0xd2fbfe,5);
  }
  const boat=m.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:dark?0x271b0d:0x120c07}));
  boat.castShadow=boat.receiveShadow=false;
  return boat;
}
