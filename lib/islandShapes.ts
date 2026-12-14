import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type XYZ = [number, number, number];
const spheres = new Map<number,T.BufferGeometry>();

export class Model {
  parts: T.BufferGeometry[] = [];
  constructor(private readonly palette?: ReadonlyMap<number,T.Color>) {}
  add(geometry: T.BufferGeometry, color: number, position: XYZ, rotation?: XYZ) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute('uv');
    if (!g.hasAttribute('normal')) g.computeVertexNormals();
    if (rotation) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)));
    g.translate(...position);
    const tint = this.palette?.get(color) ?? new T.Color(color);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i=0; i<colors.length; i+=3) tint.toArray(colors,i);
    g.setAttribute('color', new T.BufferAttribute(colors,3));
    this.parts.push(g);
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
  oval(size: XYZ, pos: XYZ, color: number, detail = 1, rotation?: XYZ) {
    if (!spheres.has(detail)) spheres.set(detail,new T.IcosahedronGeometry(1,detail));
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
