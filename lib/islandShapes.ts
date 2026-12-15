import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type XYZ = [number, number, number];
type Tint = number | readonly [number,number];
const spheres = new Map<number,T.BufferGeometry>();

export function aura(color: number) {
  const gradient = new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{ tint:{value:new T.Color(color)}, alpha:{value:1} },
    vertexShader:`varying vec2 vUv;
      void main(){
        vUv = uv;
        #include <begin_vertex>
        #include <project_vertex>
      }`,
    fragmentShader:`varying vec2 vUv; uniform vec3 tint; uniform float alpha;
      void main(){
        float r=length(vUv-.5)*2.;
        gl_FragColor=vec4(tint,alpha*pow(max(0.,1.-r*r),3.));
        #include <colorspace_fragment>
      }`,
  });
  return new T.Mesh(new T.PlaneGeometry(1,1),gradient);
}

export class Model {
  parts: T.BufferGeometry[] = [];
  constructor(private readonly palette?: ReadonlyMap<number,T.Color>) {}
  add(g: T.BufferGeometry, color: Tint, position: XYZ, rotation?: XYZ) {
    g.deleteAttribute('uv');
    if (!g.hasAttribute('normal')) g.computeVertexNormals();
    if (rotation) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)));
    g.translate(...position);
    const points = g.attributes.position;
    if (!g.index) {
      const indices = points.count>65535 ? new Uint32Array(points.count) : new Uint16Array(points.count);
      for (let i=0;i<indices.length;i++) indices[i]=i;
      g.setIndex(new T.BufferAttribute(indices,1));
    }
    const colors = new Float32Array(points.count*3);
    if (typeof color==='number') {
      const tint = this.palette?.get(color) ?? new T.Color(color);
      for (let i=0;i<colors.length;i+=3) tint.toArray(colors,i);
    } else {
      const low = new T.Color(color[0]), high = new T.Color(color[1]), tint = new T.Color();
      g.computeBoundingBox();
      const { min,max } = g.boundingBox!;
      const height = max.y-min.y || 1;
      for (let i=0;i<points.count;i++) tint.lerpColors(low,high,(points.getY(i)-min.y)/height).toArray(colors,3*i);
    }
    g.setAttribute('color', new T.BufferAttribute(colors,3));
    this.parts.push(g);
    return g;
  }
  box(size: XYZ, pos: XYZ, color: number, rotation?: XYZ) {
    this.add(new T.BoxGeometry(...size),color,pos,rotation);
  }
  soft(size: XYZ, pos: XYZ, color: number, radius = .055, rotation?: XYZ) {
    this.add(new RoundedBoxGeometry(...size, radius>.09 ? 3 : 1, radius),color,pos,rotation);
  }
  drum(top: number, bottom: number, h: number, pos: XYZ, color: number, n = 32, rotation?: XYZ) {
    this.add(new T.CylinderGeometry(top,bottom,h,n),color,pos,rotation);
  }
  curve(points: XYZ[], width: number, color: Tint, steps = 12, sides = 7) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    this.add(new T.TubeGeometry(path,steps,width,sides),color,[0,0,0]);
  }
  oval(size: XYZ, pos: XYZ, color: Tint, detail = 1, rotation?: XYZ) {
    if (!spheres.has(detail)) {
      const source = new T.IcosahedronGeometry(1,detail);
      source.deleteAttribute('uv');
      spheres.set(detail,mergeVertices(source,1e-5));
      source.dispose();
    }
    this.add(spheres.get(detail)!.clone().scale(...size),color,pos,rotation);
  }
  bar(a: XYZ, b: XYZ, width: number, color: number, segments = 9) {
    const axis = new T.Vector3(...b).sub(new T.Vector3(...a));
    const pos = new T.Vector3(...a).addScaledVector(axis,.5);
    const g = new T.CylinderGeometry(width,width,axis.length(),segments);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
    this.add(g,color,pos.toArray());
  }
  ring(radius: number, tube: number, pos: XYZ, color: number, rotation?: XYZ) {
    this.add(new T.TorusGeometry(radius,tube,8,32),color,pos,rotation);
  }
  arch(width: number, height: number, depth: number, pos: XYZ, color: number, angle = 0) {
    const r = width/2;
    const profile = new T.Shape();
    profile.moveTo(-r,0);
    profile.lineTo(r,0);
    profile.absarc(0,height-r,r,0,Math.PI,false);
    profile.closePath();
    this.add(new T.ExtrudeGeometry(profile,{depth,curveSegments:10,bevelThickness:.012,bevelSize:.012,bevelSegments:2}),color,pos,[0,angle,0]);
  }
  mesh<M extends T.Material>(material: M) {
    const geometry = mergeGeometries(this.parts);
    this.parts.forEach(g => g.dispose());
    this.parts = [];
    const mesh = new T.Mesh(geometry,material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}
