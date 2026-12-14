import * as T from 'three';
import { sites, spawn, type Point, type SiteId } from './island';
import { makeIsland } from './islandModel';
import { makeTraveler } from './islandTraveler';
import type { Character } from './characters';
import { makeEnvironment } from './islandEnvironment';
import type { Exhibit } from './islandExhibit';
import { startOpening } from './islandOpening';
import { obstacles, planWalk, standable, terrainY } from './islandTravel';

type Events = {
  select: (id: SiteId | null) => void;
  visit: (id: SiteId) => void;
  near: (id: SiteId | null) => void;
  route: (path: Point[]) => void;
  arrived: () => void;
};
const { clamp, damp } = T.MathUtils;
const cameraKey = 'island-walk-v1';
const controls = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
const rotateTo = (current: number, angle: number, speed: number, dt: number) =>
  current + Math.atan2(Math.sin(angle-current), Math.cos(angle-current)) * (1 - Math.exp(-speed*dt));

function restore() {
  try {
    const view = JSON.parse(sessionStorage.getItem(cameraKey) || 'null');
    if (view && Object.keys(spawn).every(k => Number.isFinite(view[k])) && standable(view.x, view.z)) {
      return { x: view.x, z: view.z, yaw: view.yaw, pitch: clamp(view.pitch,-.19,.91), distance: clamp(view.distance,1.8,5.1) } as typeof spawn;
    }
  } catch {}
  return null;
}

function followDistance(point: Point, dx: number, dz: number, distance: number) {
  for (const obstacle of obstacles) {
    if (obstacle.height < 2) continue;
    const x = obstacle.x-point.x, z = obstacle.z-point.z;
    const along = x*dx+z*dz;
    if (along <= 0) continue;
    const across = x*dz-z*dx;
    const r = obstacle.radius + (obstacle.radius>1 ? .22 : .06);
    if (Math.abs(across) < r) distance = Math.min(distance, along-Math.sqrt(r*r-across*across)-.1);
  }
  return Math.max(.065, distance);
}

export function mountIsland(canvas: HTMLCanvasElement, dark: boolean, events: Events, exhibit: Exhibit | null) {
  const container = canvas.parentElement!;
  const world = container.parentElement!;
  const labels = sites.map(site => container.querySelector<HTMLElement>(`[data-place="${site.id}"]`)!);
  const bearings = world.querySelector<HTMLElement>('[data-bearings]')!;
  const trails = world.querySelectorAll<SVGPolylineElement>('[data-route]');
  const context = canvas.getContext('webgl2', { alpha:false, antialias:true });
  if (!context) throw new Error('WebGL 2 unavailable');
  const renderer = exhibit?.renderer ?? new T.WebGLRenderer({ canvas, context, antialias:true, alpha:false });
  const pixelRatio = Math.min(devicePixelRatio, innerWidth < 760 ? 1.55 : 1.4);
  renderer.setPixelRatio(pixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const model = makeIsland(scene,dark,exhibit?.bookshop,!!exhibit && !reduced.matches);
  const environment = makeEnvironment(scene,dark);
  const traveler = makeTraveler(scene,dark);
  const camera = new T.PerspectiveCamera(58,1,.037,125);
  camera.rotation.order = 'YXZ';
  const destination = new T.Mesh(new T.RingGeometry(.142,.186,48),new T.MeshBasicMaterial({color:0x56f6bc,side:T.DoubleSide}));
  const pulse = new T.Mesh(new T.RingGeometry(.17,.193,48),new T.MeshBasicMaterial({color:0xfffbe7,transparent:true,depthWrite:false,side:T.DoubleSide}));
  destination.add(pulse);
  destination.rotation.x = -Math.PI/2;
  destination.visible = false;
  scene.add(destination);

  const last = exhibit ? null : restore();
  const startingView = () => ({ ...spawn, yaw: container.clientWidth < container.clientHeight ? .048 : spawn.yaw });
  const pose = last ?? startingView();
  let opening = exhibit && !reduced.matches ? startOpening(exhibit,scene,model,environment,traveler.group,renderer) : null;
  if (!opening) {
    exhibit?.clearDecor();
    events.arrived();
  }
  let entering = !exhibit && !last && !reduced.matches && !document.hidden;
  let width = 1, height = 1, frame = 0, elapsed = 0, previous = 0, fov = 60;
  let paused = false, disposed = false;
  let distance = pose.distance, facing = pose.yaw+Math.PI;
  let airborne = false, footY = terrainY(pose.x,pose.z), verticalSpeed = 0, impact = 0;
  let hovered: SiteId | null = null, nearby: SiteId | null = null;
  let route: Point[] = [];
  const keyboard = new Set<string>();
  const stick = new T.Vector2();
  const anchor = new T.Vector3();
  const pointers = new Map<number, T.Vector2>();
  let tap: { x: number; y: number } | null = null;

  function schedule() {
    if (!frame && !paused && !document.hidden && !disposed) frame = requestAnimationFrame(draw);
  }
  function skip() {
    if (!opening) return;
    camera.fov = fov;
    opening.finish(camera);
    opening = null;
    events.arrived();
    schedule();
  }
  function stopWalk() {
    if (!route.length) return;
    route = [];
    destination.visible = false;
    events.route([]);
  }
  function walkTo(point: Point) {
    const path = planWalk(pose,point);
    if (!path.length) return false;
    entering = false;
    route = path;
    events.route([...route]);
    destination.visible = true;
    destination.position.set(point.x,terrainY(point.x,point.z)+.058,point.z);
    schedule();
    return true;
  }
  function joystick(x: number, y: number) {
    stick.set(x,y);
    if (x || y) { entering = false; stopWalk(); }
    schedule();
  }
  function jump() {
    if (paused || airborne || disposed) return;
    entering = false;
    airborne = true;
    world.dataset.airborne = '';
    footY = terrainY(pose.x,pose.z);
    verticalSpeed = 4.5;
    impact = 0;
    schedule();
  }
  function updateJump(dt: number, ground: number) {
    impact = Math.max(0,impact-dt/.28);
    if (airborne) {
      const gravity = 14.6;
      footY += (verticalSpeed - gravity*dt*.5)*dt;
      verticalSpeed -= gravity*dt;
      if (footY <= ground && verticalSpeed < 0) {
        airborne = false;
        delete world.dataset.airborne;
        verticalSpeed = 0;
        impact = reduced.matches ? 0 : 1;
      }
    }
    if (!airborne) footY = ground;
    return Math.max(0,footY-ground);
  }
  function move(dt: number) {
    const pressed = (key: string) => Number(keyboard.has(key));
    pose.yaw += (pressed('ArrowRight')-pressed('ArrowLeft'))*dt*1.94;
    const strafe = pressed('KeyD')-pressed('KeyA') + stick.x;
    const forward = pressed('KeyW')-pressed('KeyS') + pressed('ArrowUp')-pressed('ArrowDown') - stick.y;
    let dx = Math.cos(pose.yaw)*strafe+Math.sin(pose.yaw)*forward;
    let dz = Math.sin(pose.yaw)*strafe-Math.cos(pose.yaw)*forward;
    const running = keyboard.has('ShiftLeft') || keyboard.has('ShiftRight');
    world.toggleAttribute('data-running',running && !!(strafe || forward || route.length));
    let step = dt * (running ? 3.85 : 2.17);
    const target = route[0];
    if (target) {
      dx = target.x-pose.x;
      dz = target.z-pose.z;
      if (!reduced.matches) pose.yaw = rotateTo(pose.yaw,Math.atan2(dx,-dz),4.3,dt);
    }
    const length = Math.hypot(dx,dz);
    if (!length && !target) return 0;
    step = target ? Math.min(step,length) : step*Math.min(1,length);
    const x = pose.x + dx*step/(length || 1), z = pose.z + dz*step/(length || 1);
    const oldX = pose.x, oldZ = pose.z;
    if (standable(x,z)) { pose.x = x; pose.z = z; }
    else if (standable(x,pose.z)) pose.x = x;
    else if (standable(pose.x,z)) pose.z = z;
    const moved = Math.hypot(pose.x-oldX,pose.z-oldZ);
    if (moved > 0) facing = rotateTo(facing,Math.atan2(dx,-dz),18,dt);
    if (target && Math.hypot(target.x-pose.x,target.z-pose.z)<.001) {
      route.shift();
      destination.visible = !!route.length;
      events.route([...route]);
    } else if (target && dt && moved < .00001) stopWalk();
    return moved;
  }
  let previousTrail = '';
  function updateView(dt: number) {
    const intro = entering ? Math.max(0,1-elapsed/1.64)**3 : 0;
    if (!intro) entering = false;
    const yaw = pose.yaw - .16*intro;
    const pitch = pose.pitch + .24*intro + .116*clamp((1-camera.aspect)*2,0,1);
    const ground = terrainY(pose.x,pose.z);
    const lift = updateJump(dt,ground);
    const backX = -Math.sin(yaw), backZ = Math.cos(yaw);
    const desired = followDistance(pose,backX,backZ,pose.distance+1.14*intro);
    distance = !dt || reduced.matches || desired < distance ? desired : damp(distance,desired,7,dt);
    const eye = ground+.945+(reduced.matches ? 0 : lift*.22);
    const x = pose.x + backX*distance*Math.cos(pitch), z = pose.z + backZ*distance*Math.cos(pitch);
    camera.position.set(x, Math.max(terrainY(x,z)+.38,eye+distance*Math.sin(pitch)), z);
    camera.rotation.set(-pitch,-yaw,0,'YXZ');
    camera.updateMatrixWorld();
    traveler.group.position.set(pose.x,ground+.019+lift,pose.z);
    traveler.group.rotation.y = -facing;
    traveler.group.visible = distance>1.25;
    if (opening) return lift;
    const trail = route.length ? [pose,...route].map(p => `${p.x},${p.z}`).join(' ') : '';
    if (trail !== previousTrail) {
      trails.forEach(line => line.setAttribute('points',trail));
      previousTrail = trail;
    }
    world.style.setProperty('--player-x',String(pose.x));
    world.style.setProperty('--player-z',String(pose.z));
    world.style.setProperty('--player-yaw',`${yaw}rad`);
    world.style.setProperty('--player-facing',`${facing}rad`);
    bearings.style.transform = `translateX(${-Math.atan2(Math.sin(yaw),Math.cos(yaw))*288/Math.PI}px)`;
    const next = sites.find(site => Math.hypot(pose.x-site.x,pose.z-site.z) < site.radius+1.35)?.id ?? null;
    if (nearby !== next) { nearby = next; events.near(next); }
    sites.forEach((site,i) => {
      anchor.set(site.x,site.height+.1,site.z).project(camera);
      const sx = (anchor.x+1)*width*.5, sy = (1-anchor.y)*height*.5;
      const node = labels[i];
      const margin = width<680 ? 40 : 64;
      const hide = anchor.z>1 || anchor.z<0 || sx<margin || sx>width-margin || sy<74 || sy>height-100 ||
        (sx < (width<680 ? 166 : 248) && sy < (width<680 ? 185 : 245));
      node.style.visibility = hide ? 'hidden' : 'visible';
      if (!hide) node.style.transform = `translate3d(${sx}px,${sy}px,0) translate(-50%,-100%)`;
    });
    return lift;
  }
  function draw(now: number) {
    frame = 0;
    const dt = previous ? clamp((now-previous)/1000,0,opening ? .12 : .05) : 0;
    previous = now;
    elapsed += dt;
    if (opening && elapsed>=opening.duration) skip();
    const moved = move(dt);
    const time = reduced.matches ? 0 : elapsed;
    const lift = updateView(dt);
    traveler.animate(time,moved,dt,reduced.matches,lift,verticalSpeed,impact);
    model.animate(time,hovered ?? nearby,traveler.group.position,camera.position);
    if (opening) {
      opening.animate(elapsed,camera,width,height,distance,fov);
      traveler.contact.visible = elapsed>1.6;
    }
    environment.animate(time,camera,model.lamps);
    if (destination.visible) {
      const phase = time%1;
      pulse.scale.setScalar(1+phase*1.26);
      pulse.material.opacity = 1-phase;
    }
    renderer.render(scene,camera);
    if (!reduced.matches || airborne || impact || keyboard.size || route.length || stick.lengthSq()) schedule();
  }
  function resize() {
    width = Math.max(1,container.clientWidth);
    height = Math.max(1,container.clientHeight);
    camera.aspect = width/height;
    fov = clamp(60/Math.min(1,camera.aspect**.5),60,80);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    environment.resize(height*pixelRatio);
    if (document.hidden && !paused) draw(performance.now());
    else schedule();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  const ray = new T.Raycaster();
  const floor = new T.Plane(new T.Vector3(0,1,0),0);
  const location = new T.Vector3();
  function hit(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
    return (ray.intersectObjects(model.places,false)[0]?.object.name as SiteId | undefined) ?? null;
  }
  function zoom(factor: number) {
    entering = false;
    pose.distance = clamp(pose.distance*factor,1.8,5.1);
    schedule();
  }
  function onWheel(e: WheelEvent) {
    if (paused || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    zoom(Math.exp(clamp(e.deltaY,-125,125)*.0016));
  }
  function onDown(e: PointerEvent) {
    if (paused || e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    entering = false;
    pointers.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));
    tap = pointers.size === 1 ? { x:e.clientX, y:e.clientY } : null;
  }
  function onMove(e: PointerEvent) {
    if (paused) return;
    const from = pointers.get(e.pointerId);
    if (!from) {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      const id = hit(e);
      canvas.dataset.pointer = id ? 'open' : 'drag';
      if (id) canvas.dataset.site = id;
      else delete canvas.dataset.site;
      events.select(id);
      return;
    }
    const to = new T.Vector2(e.clientX,e.clientY);
    if (tap && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<5) return;
    tap = null;
    events.select(null);
    delete canvas.dataset.site;
    canvas.dataset.pointer = 'held';
    if (pointers.size===2) {
      const other = [...pointers.values()].find(p => p!==from)!;
      zoom(from.distanceTo(other)/Math.max(1,to.distanceTo(other)));
    } else {
      stopWalk();
      const k = e.pointerType === 'mouse' ? .005 : .008;
      pose.yaw -= (to.x-from.x)*k;
      pose.pitch = clamp(pose.pitch - (to.y-from.y)*k*.67,-.19,.91);
    }
    from.copy(to);
    schedule();
  }
  function release(e: PointerEvent) {
    pointers.delete(e.pointerId);
    tap = null;
    canvas.dataset.pointer = 'drag';
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  }
  function onUp(e: PointerEvent) {
    const clicked = tap && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<6;
    release(e);
    if (!clicked || paused) return;
    const id = hit(e);
    if (id) return events.visit(id);
    floor.constant = 0;
    if (!ray.ray.intersectPlane(floor,location)) return;
    for (let i=0; i<3; i++) {
      floor.constant = -terrainY(location.x,location.z);
      ray.ray.intersectPlane(floor,location);
    }
    walkTo({ x:location.x,z:location.z });
  }
  function leave() { if (!pointers.size) events.select(null); }
  function reset() {
    entering = false;
    stopWalk();
    airborne = false;
    delete world.dataset.airborne;
    verticalSpeed = impact = 0;
    Object.assign(pose,startingView());
    distance = pose.distance;
    facing = pose.yaw+Math.PI;
    schedule();
  }
  function onKey(e: KeyboardEvent) {
    if (paused || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (opening && (controls.has(e.code) || ['Space','Escape','Digit0','Equal','Minus'].includes(e.code))) {
      skip();
      if (e.code==='Escape') return;
    }
    if (e.code==='Space') {
      if (e.target instanceof HTMLElement && e.target.matches('button:focus-visible, input, textarea, [contenteditable]')) return;
      e.preventDefault();
      if (!e.repeat) jump();
    }
    else if (e.code==='KeyE' && nearby && !e.repeat) events.visit(nearby);
    else if (e.code==='Digit0') reset();
    else if (e.code==='Escape') stopWalk();
    else if (e.code==='Equal' || e.code==='Minus') zoom(e.code==='Equal'?.85:1.18);
    else if (controls.has(e.code)) {
      e.preventDefault();
      if (!e.code.startsWith('Shift') && e.target instanceof HTMLButtonElement) canvas.focus({ preventScroll:true });
      keyboard.add(e.code);
      entering = false;
      if (!e.code.startsWith('Shift')) stopWalk();
      schedule();
    }
  }
  function keyUp(e: KeyboardEvent) { if (keyboard.delete(e.code)) schedule(); }
  function releaseInput() {
    world.removeAttribute('data-running');
    keyboard.clear(); stick.set(0,0); tap = null;
    for (const id of pointers.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    pointers.clear();
    canvas.dataset.pointer = 'drag';
  }
  function visibility() {
    previous = 0;
    if (document.hidden || paused) {
      cancelAnimationFrame(frame); frame = 0;
      releaseInput();
    } else schedule();
  }
  function onMotion() { entering = false; skip(); schedule(); }
  const listeners = new AbortController();
  const { signal } = listeners;
  canvas.addEventListener('pointerdown',onDown,{signal});
  canvas.addEventListener('pointermove',onMove,{signal});
  canvas.addEventListener('pointerup',onUp,{signal});
  canvas.addEventListener('pointercancel',release,{signal});
  canvas.addEventListener('pointerleave',leave,{signal});
  canvas.addEventListener('wheel',onWheel,{passive:false,signal});
  window.addEventListener('keydown',onKey,{signal});
  window.addEventListener('keyup',keyUp,{signal});
  window.addEventListener('blur',releaseInput,{signal});
  document.addEventListener('visibilitychange',visibility,{signal});
  reduced.addEventListener('change',onMotion,{signal});
  resize();
  if (!document.hidden) { cancelAnimationFrame(frame); draw(performance.now()); }
  return {
    walkTo, joystick, jump, reset, skip,
    setCharacter(id: Character) { traveler.change(id); schedule(); },
    pause(open: boolean) { paused = open; visibility(); },
    highlight(id: SiteId | null) { hovered = id; schedule(); },
    dispose() {
      disposed = true;
      delete world.dataset.airborne;
      try { sessionStorage.setItem(cameraKey,JSON.stringify(pose)); } catch {}
      cancelAnimationFrame(frame);
      observer.disconnect();
      listeners.abort();
      opening?.finish(camera);
      environment.dispose();
      model.dispose();
      renderer.dispose();
    },
  };
}
