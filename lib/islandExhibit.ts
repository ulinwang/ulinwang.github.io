import * as T from 'three';
import { sites } from './island';
import { flower, grove } from './islandModel';
import { building } from './islandBuildings';
import { Model } from './islandShapes';
import { makeCharacter } from './islandTraveler';
import { savedCharacter } from './characters';

export const library = sites.find(site => site.id==='projects')!;
const { damp, clamp } = T.MathUtils;
function plinth() {
  const m = new Model();
  m.drum(3.025,3.087,.119,[0,-.059,0],0x9dcc60,96);
  m.add(new T.TorusGeometry(3.016,.076,8,96),0x97c757,[0,-.077,0],[Math.PI/2,0,0]);
  m.drum(3.08,2.985,.195,[0,-.218,0],0xe39256,96);
  m.drum(2.985,2.872,.103,[0,-.367,0],0xffcc87,96);
  m.drum(2.872,2.77,.085,[0,-.461,0],0x206867,96);
  for (let i=0;i<4;i++) m.soft([1.138,.069,.224],[0,.004,2.129+i*.234],i%2 ? 0xffdc98 : 0xffe7b6,.034);
  for (const sign of [-1,1]) {
    grove(m,sign*2.373,sign===1?-.735:.474,sign===1?1.168:1.412,sign===-1,sign*.61);
    for (let i=0;i<13;i++) {
      const a = i*2.4, x = sign*(2.089+.393*Math.cos(a)), z = .337+Math.sin(a)*.379+i*.087;
      if (x*x+z*z<7.6) m.oval([.316,.238+.156*Math.sin(a*1.5),.336],[x,.052,z],[0x4da64e,0x81bf45,0x287955][i%3],2);
    }
    for (let i=0;i<6;i++) flower(m,sign*(1.208+.648*Math.sin(i*2.661)),1.88+.438*Math.sin(i*1.47),.251+.076*Math.cos(i),i%2 ? 0xff8269 : 0xfffcef);
  }
  return m.mesh(new T.MeshStandardMaterial({ vertexColors:true, roughness:.78, side:T.DoubleSide }));
}

function aura(color: number) {
  const gradient = new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{ tint:{value:new T.Color(color)}, alpha:{value:1} },
    vertexShader:`varying vec2 vUv;
      void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader:`varying vec2 vUv; uniform vec3 tint; uniform float alpha;
      void main(){
        float r=length(vUv-.5)*2.;
        gl_FragColor=vec4(tint,alpha*pow(max(0.,1.-r*r),3.));
        #include <colorspace_fragment>
      }`,
  });
  return new T.Mesh(new T.PlaneGeometry(1,1),gradient);
}

export function mountExhibit(host: HTMLElement, dark: boolean) {
  const renderer = new T.WebGLRenderer({ antialias:true, alpha:false });
  const canvas = renderer.domElement;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(31,1,.037,125);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bg = dark ? 0x12212d : 0xfcfaf4;
  renderer.setClearColor(bg);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const bookshop = building(library.id,dark).mesh(new T.MeshStandardMaterial({ vertexColors:true, roughness:.81, side:T.DoubleSide }));
  bookshop.position.set(library.x,0,library.z);
  bookshop.rotation.y = library.angle;
  bookshop.scale.setScalar(library.scale);
  const decor = new T.Group();
  decor.position.copy(bookshop.position);
  decor.rotation.y = library.angle;
  const base = plinth();
  const traveler = makeCharacter(savedCharacter());
  traveler.group.position.set(.512,.043,2.261);
  traveler.group.rotation.y = Math.PI+.294;
  traveler.group.scale.setScalar(.938);
  const contact = aura(0x41261a);
  contact.position.set(.512,.048,2.261);
  contact.scale.set(1.082,.73,1);
  contact.material.uniforms.alpha.value = .47;
  contact.rotation.x = -Math.PI/2;
  base.add(traveler.group,contact);
  const shadow = aura(0x231d21);
  shadow.rotation.x = -Math.PI/2;
  shadow.position.y = -.74;
  shadow.scale.set(8.3,6.1,1);
  shadow.material.uniforms.alpha.value = dark ? .76 : .22;
  const sun = new T.Mesh(new T.CircleGeometry(1.362,96),new T.MeshBasicMaterial({color:dark?0xffedb2:0xffd472, fog:false}));
  const haze = aura(0xffc35e);
  haze.scale.setScalar(6.6);
  const rim = new T.DirectionalLight(dark?0x88b6ff:0xffeba2,1.82);
  rim.position.set(2.8,5,-4.3);
  const fill = new T.DirectionalLight(dark?0xffdab6:0xfff3dc,1.58);
  fill.position.set(-5,7,3);
  fill.castShadow = true;
  fill.shadow.mapSize.set(1024,1024);
  Object.assign(fill.shadow.camera,{left:-4,right:4,top:5,bottom:-3,near:.2,far:17});
  fill.shadow.camera.updateProjectionMatrix();
  fill.shadow.normalBias = .009;
  fill.shadow.bias = -.0003;
  fill.target = rim.target = decor;
  const ambient = new T.HemisphereLight(dark?0xb8ceff:0xe8f7ff,dark?0xcf998b:0xffdcaf,1.78);
  const glows = [-1,1].map(side => {
    const glow = aura(0xffbd53);
    glow.position.set(side*1.194,1.349,1.373).multiplyScalar(library.scale);
    glow.scale.setScalar(1.56);
    return glow;
  });
  decor.add(base,shadow,rim,fill,ambient,...glows);
  scene.add(bookshop,decor,sun,haze);
  const view = { cx:.5, cy:.5, size:1, yaw:0, pitch:0, distance:0, y:1.84 };
  let x=0, y=0, tx=0, ty=0, glow=0, hover=0, time=0, previous=0, frame=0;
  let stopped=false;
  const center = new T.Vector3(library.x,0,library.z);
  const forward = new T.Vector3();
  const local = new T.Quaternion().copy(decor.quaternion).invert();
  function draw(now: number) {
    frame = 0;
    const dt = previous ? Math.min((now-previous)/1000,.06) : 0;
    previous = now;
    if (!reduced.matches) time += dt;
    x = reduced.matches ? 0 : damp(x,tx,4.4,dt);
    y = reduced.matches ? 0 : damp(y,ty,4.4,dt);
    glow = reduced.matches ? hover : damp(glow,hover,6,dt);
    view.yaw = -library.angle-.49-.15*Math.sin(time*.55)-x*.24;
    view.pitch = .297+.016*Math.cos(time*.76)+y*.066;
    view.distance = 14.26-(reduced.matches ? 0 : glow*.36);
    view.y = 1.79+.045*Math.sin(time*1.27);
    center.y = view.y;
    camera.rotation.set(-view.pitch,-view.yaw,0,'YXZ');
    camera.getWorldDirection(forward);
    camera.position.copy(center).addScaledVector(forward,-view.distance);
    sun.position.set(2.016,2.029,-2.92).applyQuaternion(camera.quaternion).add(center);
    sun.quaternion.copy(camera.quaternion);
    haze.position.copy(sun.position).addScaledVector(forward,.05);
    haze.quaternion.copy(camera.quaternion);
    haze.material.uniforms.alpha.value = (dark?.24:.09)+glow*.13;
    rim.intensity = 1.88+.31*Math.sin(time*1.7)+glow*1.6;
    for (const light of glows) {
      light.material.uniforms.alpha.value = .38+glow*.32+.07*Math.sin(time*2.4);
      light.quaternion.multiplyQuaternions(local,camera.quaternion);
    }
    traveler.animate(time,0,dt,reduced.matches,0,0,0);
    renderer.render(scene,camera);
    if (!stopped && !document.hidden && !reduced.matches) frame=requestAnimationFrame(draw);
  }
  function measure() {
    const rect = host.getBoundingClientRect();
    view.cx = (rect.x+rect.width/2)/innerWidth;
    view.cy = (rect.y+rect.height/2)/innerHeight;
    view.size = Math.max(1,rect.width);
  }
  function refresh() {
    if (stopped) return;
    cancelAnimationFrame(frame);
    previous = 0;
    measure();
    renderer.setSize(view.size,view.size,false);
    draw(performance.now());
  }
  const link = host.parentElement!;
  const events = new AbortController();
  const {signal} = events;
  const highlight = (e: Event) => {
    hover = Number(e.type==='pointerenter' || e.type==='focus');
    if (reduced.matches || document.hidden) draw(performance.now());
  };
  for (const type of ['pointerenter','pointerleave','focus','blur']) link.addEventListener(type,highlight,{signal});
  window.addEventListener('pointermove',event => {
    if (event.pointerType!=='mouse') return;
    tx = clamp((event.clientX-view.cx*innerWidth)/view.size*2,-1,1);
    ty = clamp((event.clientY-view.cy*innerHeight)/view.size*2,-1,1);
  },{signal,passive:true});
  window.addEventListener('scroll',measure,{signal,passive:true});
  window.addEventListener('resize',measure,{signal});
  document.addEventListener('visibilitychange',refresh,{signal});
  reduced.addEventListener('change',refresh,{signal});
  const observer = new ResizeObserver(refresh);
  observer.observe(host);
  host.append(canvas);
  refresh();
  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    events.abort();
    observer.disconnect();
    canvas.remove();
  }
  function clearDecor() {
    traveler.dispose();
    for (const part of [base,contact,shadow,sun,haze,...glows]) {
      part.geometry.dispose();
      part.material.dispose();
    }
    fill.shadow.dispose();
    decor.removeFromParent();
    haze.removeFromParent();
    sun.removeFromParent();
  }
  return {
    renderer, bookshop, view, stop, clearDecor,
    transfer(world: T.Scene) {
      world.add(decor,sun,haze);
      const intensity=rim.intensity, opacity=haze.material.uniforms.alpha.value;
      return (fade: number) => {
        base.scale.setScalar(Math.max(.001,1-fade));
        base.position.y = -.68*fade;
        shadow.visible = fade<.1;
        sun.scale.setScalar(1-fade);
        haze.material.uniforms.alpha.value = opacity*(1-fade);
        rim.intensity = intensity*(1-fade);
        fill.intensity = 1.58*(1-fade);
        ambient.intensity = 1.78*(1-fade);
        for (const glow of glows) glow.scale.setScalar(1.56*(1-fade));
        decor.visible = sun.visible = haze.visible = fade<1;
      };
    },
    dispose() {
      stop();
      clearDecor();
      bookshop.geometry.dispose();
      bookshop.material.dispose();
      renderer.dispose();
    },
  };
}

export type Exhibit = ReturnType<typeof mountExhibit>;
