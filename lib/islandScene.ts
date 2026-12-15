import * as T from 'three';
import { lookout, pier, sites, spawn, type Point, type SiteId } from './island';
import { makeIsland } from './islandModel';
import { placeLabel, type Box } from './islandLabels';
import { paintGround } from './islandGround';
import { makeTraveler } from './islandTraveler';
import type { Character } from './characters';
import { makeEnvironment } from './islandEnvironment';
import type { Exhibit } from './islandExhibit';
import { startOpening } from './islandOpening';
import { sightBlocks, planWalk, standable, terrainY } from './islandTravel';
import { makeFlight, inFlightRange, mailRoute } from './islandFlight';
import { makeMail } from './islandMail';
import { islandAudio } from './islandAudio';
import { makePlay } from './islandPlay';
import { actionFor, approach, beaconView, nearbyActivity, type Action, type Activity } from './islandActivities';
import type { Letter } from './islandLetters';

type Events = {
  select: (id: SiteId | null) => void;
  visit: (id: SiteId) => void;
  near: (id: SiteId | null) => void;
  route: (path: Point[]) => void;
  arrived: () => void;
  flying: (enabled: boolean) => void;
  cue: (action: Action, performing: boolean) => void;
  letters: Letter[];
  found: string[];
  receive: (letter: Letter) => void;
};
const { clamp, damp } = T.MathUtils;
const cameraKey = 'island-walk-v1';
const lookoutPitch=beaconView(lookout).pitch;
const controls = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);
const rotateTo = (current: number, angle: number, speed: number, dt: number) =>
  current + Math.atan2(Math.sin(angle-current), Math.cos(angle-current)) * (1 - Math.exp(-speed*dt));

function restore() {
  try {
    const view = JSON.parse(sessionStorage.getItem(cameraKey) || 'null');
    const flying=view?.flying===true;
    if (view && Object.keys(spawn).every(k => Number.isFinite(view[k])) && (flying ? inFlightRange(view) : standable(view.x, view.z))) {
      return { x: view.x, z: view.z, yaw: view.yaw, pitch: clamp(view.pitch,-.19,.91), distance: clamp(view.distance,1.8,5.1), flying, watching:view.watching===true && !flying && nearbyActivity(view,false).kind==='beacon', following:view.following===true, facing:Number.isFinite(view.facing)?Number(view.facing):view.yaw+Math.PI };
    }
  } catch {}
  return null;
}

function followDistance(point: Point, dx: number, dz: number, distance: number) {
  for (const obstacle of sightBlocks) {
    const x = obstacle.x-point.x, z = obstacle.z-point.z;
    const along = x*dx+z*dz;
    if (along <= 0) continue;
    const across = x*dz-z*dx;
    const r = obstacle.radius + (obstacle.radius>1 ? .22 : .06);
    if (Math.abs(across) < r) distance = Math.min(distance, along-Math.sqrt(r*r-across*across)-.1);
  }
  return Math.max(.065, distance);
}

function landingView(p: Point, yaw: number, distance: number) {
  const clearance=Math.min(2.85,distance);
  for (let i=0;i<=24;i++) {
    const angle=yaw+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12;
    if (followDistance(p,-Math.sin(angle),Math.cos(angle),clearance)>=clearance) return angle;
  }
  return yaw;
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
  const compact = innerWidth<760;
  const targetRatio = () => Math.min(devicePixelRatio,container.clientWidth<760?1.55:1.4,Math.max(1,Math.sqrt(2300000/(container.clientWidth*container.clientHeight))));
  let pixelRatio = targetRatio();
  let windowSeconds=0, samples=0, fastWindows=0;
  renderer.setPixelRatio(pixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const model = makeIsland(scene,dark,exhibit?.bookshop,paintGround(dark,compact));
  const resolution = compact ? 1024 : 2048;
  model.key.shadow.mapSize.set(resolution,resolution);
  const environment = makeEnvironment(scene,dark);
  environment.lake.material.uniforms.signal.value=model.coast.signal;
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
  const startingView = () => ({ ...spawn, yaw: container.clientWidth < container.clientHeight ? .153 : spawn.yaw });
  const pose: typeof spawn = last ?? startingView();
  const audio = islandAudio();
  const play = makePlay(scene,model,audio,dark,!!last?.following);
  let pending: (()=>void) | null=null;
  let lastCue: Action | undefined, lastPerforming=false;
  const flight = makeFlight(scene,traveler.group,pose,dark,!!last?.flying);
  const mail = makeMail(scene,events.letters,events.found,dark,audio,letter=>{
    flight.boost();
    events.receive(letter);
  });
  events.flying(flight.flying);
  let opening = exhibit && !reduced.matches ? startOpening(exhibit,scene,model,environment,traveler.group,renderer) : null;
  if (!opening) {
    exhibit?.clearDecor();
    events.arrived();
  }
  let entering = !exhibit && !last && !reduced.matches && !document.hidden;
  let width = 1, height = 1, frame = 0, elapsed = 0, previous = 0, fov = 60;
  let paused = false, disposed = false;
  let distance = pose.distance, facing = last?.facing ?? pose.yaw+Math.PI;
  let watching=!!last?.watching, framing=Number(watching);
  let landingYaw: number | null=null;
  let airborne = false, footY = terrainY(pose.x,pose.z), verticalSpeed = 0, impact = 0;
  let hovered: SiteId | null = null, nearby: SiteId | null = null;
  let route: Point[] = [];
  let tour: ReturnType<typeof mailRoute> | null=null;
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
    pending=null;
    watching=false;
    play.release();
    if (!route.length && !tour) return;
    if (tour) { tour=null; flight.trace(0,0,0); }
    route = [];
    destination.visible = false;
    events.route([]);
    schedule();
  }
  function walkTo(point: Point) {
    if (!flight.flying && flight.moving) return false;
    const path = flight.flying ? (inFlightRange(point)?[point]:[]) : planWalk(pose,point);
    if (!path.length) return false;
    stopWalk();
    entering = false;
    route = path;
    events.route([...route]);
    destination.visible = true;
    destination.position.set(point.x,terrainY(point.x,point.z)+.058,point.z);
    schedule();
    return true;
  }
  function interact(target=nearbyActivity(pose,flight.flying)) {
    if (opening || disposed) return false;
    if (flight.flying && target.kind!=='gull') return target.kind==='beacon' && walkTo(lookout);
    if (airborne || flight.moving) {
      stopWalk();
      pending=()=>interact(target);
      schedule();
      return true;
    }
    const spot=approach(pose,target);
    if (!spot) return false;
    if (spot!==pose) {
      if (!walkTo(spot)) return false;
      pending=()=>play.begin(target,pose,pose.yaw,reduced.matches);
      return true;
    }
    entering=false;
    if (route.length || tour) stopWalk();
    if (paused && play.gesture?.action===actionFor(target,play.following)) return true;
    const started=play.begin(target,pose,pose.yaw,reduced.matches);
    schedule();
    return started;
  }
  function updateAction(dt: number, moved: number) {
    if (pending && !route.length && !airborne && !flight.moving) {
      const resume=pending;
      pending=null;
      resume();
    }
    if (moved && !route.length && !flight.flying && !play.focus) play.release();
    const focus=play.focus;
    if (focus && !flight.flying && !airborne && !keyboard.size && !stick.lengthSq()) {
      facing=reduced.matches ? focus.facing : rotateTo(facing,focus.facing,11,dt);
      if (play.gesture?.action!=='call' && play.gesture?.action!=='bye') {
        const yaw=landingView(pose,focus.yaw,pose.distance);
        pose.yaw=reduced.matches ? yaw : rotateTo(pose.yaw,yaw,7,dt);
        pose.pitch=reduced.matches ? focus.pitch : damp(pose.pitch,focus.pitch,7,dt);
      }
    }
    const hint=play.gesture?.action ?? actionFor(nearbyActivity(pose,flight.flying),play.following);
    if (hint!==lastCue || !!play.gesture!==lastPerforming) {
      lastCue=hint;
      lastPerforming=!!play.gesture;
      events.cue(hint,lastPerforming);
    }
  }
  function toggleFlight() {
    if (paused || disposed || opening || flight.moving) return;
    entering=false;
    stopWalk();
    flight.toggle(airborne ? Math.max(0,footY-terrainY(pose.x,pose.z)) : 0);
    airborne=false;
    delete world.dataset.airborne;
    verticalSpeed=impact=0;
    if (flight.flying) audio.launch();
    else {
      watching=Math.hypot(flight.landing.x-lookout.x,flight.landing.z-lookout.z)<.62;
      const yaw=watching ? beaconView(flight.landing).yaw : pose.yaw;
      landingYaw=landingView(flight.landing,yaw,pose.distance);
    }
    events.flying(flight.flying);
    schedule();
  }
  function flyRoute(letters: Letter[]) {
    if (!letters.length || paused || disposed || opening) return;
    stopWalk();
    if (!flight.flying && flight.moving) {
      Object.assign(pose,flight.landing);
      landingYaw=null;
      flight.reset();
    }
    if (!flight.flying) toggleFlight();
    tour=mailRoute(pose,letters);
    route=tour.path.slice(1);
    events.route(route);
    schedule();
  }
  function followRoute(dt: number) {
    if (!tour || flight.moving) return 0;
    const previousIndex=tour.index;
    const letter=tour.advance(dt);
    const dx=tour.position.x-pose.x, dz=tour.position.z-pose.z;
    pose.x=tour.position.x;
    pose.z=tour.position.z;
    flight.trace(dx,dz,dt);
    if (dx || dz) facing=rotateTo(facing,Math.atan2(dx,-dz),7.5,dt);
    if (!reduced.matches) {
      pose.yaw=rotateTo(pose.yaw,tour.yaw,1.7,dt);
      pose.pitch=damp(pose.pitch,.16,1.65,dt);
      pose.distance=damp(pose.distance,4.62,1.58,dt);
    }
    if (letter) mail.revisit(letter,traveler.group.position,reduced.matches);
    if (tour.done) stopWalk();
    else if (previousIndex!==tour.index) route=tour.path.slice(tour.index+1);
    return Math.hypot(dx,dz);
  }
  function joystick(x: number, y: number) {
    stick.set(x,y);
    if (x || y) { entering = false; stopWalk(); }
    schedule();
  }
  function jump() {
    if (paused || disposed) return;
    if (airborne || flight.flying) return toggleFlight();
    if (flight.moving) return;
    audio.jump();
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
    if (tour) return followRoute(dt);
    if (landingYaw!==null) {
      pose.yaw=flight.moving && !reduced.matches?rotateTo(pose.yaw,landingYaw,5.5,dt):landingYaw;
      if (!flight.moving) landingYaw=null;
    }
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
    let moved=0;
    if (flight.flying) {
      moved=flight.move(dt,dx,dz,running,!!target,reduced.matches);
      if (length || flight.moving) facing=rotateTo(facing,length?Math.atan2(dx,-dz):pose.yaw,6.4,dt);
    } else {
      if (flight.moving || (!length && !target)) return 0;
      step = target ? Math.min(step,length) : step*Math.min(1,length);
      const x = pose.x + dx*step/(length || 1), z = pose.z + dz*step/(length || 1);
      const oldX = pose.x, oldZ = pose.z;
      if (standable(x,z)) { pose.x = x; pose.z = z; }
      else if (standable(x,pose.z)) pose.x = x;
      else if (standable(pose.x,z)) pose.z = z;
      moved = Math.hypot(pose.x-oldX,pose.z-oldZ);
      if (moved > 0) facing = rotateTo(facing,Math.atan2(dx,-dz),18,dt);
    }
    if (target && Math.hypot(target.x-pose.x,target.z-pose.z)<.001) {
      route.shift();
      destination.visible = !!route.length;
      events.route([...route]);
    } else if (target && !flight.moving && moved < Math.min(.00001,step*.01)) stopWalk();
    return moved;
  }
  let previousTrail = '';
  let lastX = NaN, lastZ = NaN, lastYaw = NaN, lastFacing = NaN;
  const boxes = labels.map(() => ({ x:0, y:0, w:100, h:34, visible:false }));
  const map = world.querySelector<HTMLElement>('.world-minimap')!;
  const actions = world.querySelector<HTMLElement>('.world-actions')!;
  const compass = world.querySelector<HTMLElement>('.world-compass')!;
  let hud: Box[] = [];
  function measureOverlay() {
    hud = [compass,actions,map].map(element => {
      const box=element.getBoundingClientRect();
      const extra=element===map?36:element===actions && (width<=700 || matchMedia('(pointer:coarse)').matches)?54:0;
      return { x:Math.round(box.x), y:Math.round(box.y), w:Math.round(box.width), h:Math.round(box.height)+extra };
    });
    labels.forEach((label, i) => {
      boxes[i].w = label.offsetWidth;
      boxes[i].h = label.offsetHeight;
    });
    schedule();
  }
  function updateView(dt: number) {
    const intro = entering ? Math.max(0,1-elapsed/1.64)**3 : 0;
    if (!intro) entering = false;
    const yaw = pose.yaw - .16*intro;
    const air = flight.level;
    if (play.gesture?.action==='beacon') watching=true;
    const crossing=route.at(-1)===lookout && !flight.flying && !reduced.matches;
    const wide=watching ? 1-air : crossing ? T.MathUtils.smoothstep(pose.x,pier.start-1,pier.end)*.75 : 0;
    framing=reduced.matches || !dt ? wide : damp(framing,wide,3.6,dt);
    const tilt=T.MathUtils.lerp(pose.pitch+.24*intro,clamp(.785+pose.pitch*.78,.49,1.36),air)+.116*clamp((1-camera.aspect)*2,0,1);
    const pitch=T.MathUtils.lerp(tilt,lookoutPitch,framing);
    const ground = terrainY(pose.x,pose.z);
    const lift = air ? flight.height : updateJump(dt,ground);
    const backX = -Math.sin(yaw), backZ = Math.cos(yaw);
    const retreat=T.MathUtils.lerp(pose.distance+1.14*intro,6.04,framing);
    const desired = T.MathUtils.lerp(followDistance(pose,backX,backZ,retreat),pose.distance*1.96+1.52,T.MathUtils.smoothstep(air,.07,.94));
    distance = !dt || reduced.matches || desired < distance ? desired : damp(distance,desired,7,dt);
    const tight=(1-air)*(1-T.MathUtils.smoothstep(distance,.08,1.92));
    const eye = ground+.945+1.1*framing+(air ? lift+air*.23 : reduced.matches ? 0 : lift*.22);
    const reach=distance*Math.cos(pitch)-air*.49;
    const rise=distance*Math.sin(pitch)+tight*2.35;
    const side=.74*framing;
    const x = pose.x + backX*reach + backZ*side, z = pose.z + backZ*reach - backX*side;
    camera.position.set(x,Math.max(terrainY(x,z)+.38,eye+rise),z);
    camera.rotation.set(tight ? -Math.atan2(rise,Math.max(.01,reach)) : -pitch,-yaw,0,'YXZ');
    camera.updateMatrixWorld();
    traveler.group.position.set(pose.x,ground+.019+lift,pose.z);
    traveler.group.visible = true;
    if (opening) return lift;
    const trail = route.length ? [pose,...route].map(p => `${p.x},${p.z}`).join(' ') : '';
    if (trail !== previousTrail) {
      trails.forEach(line => line.setAttribute('points',trail));
      previousTrail = trail;
    }
    if (pose.x!==lastX || pose.z!==lastZ) {
      lastX=pose.x; lastZ=pose.z;
      world.style.setProperty('--player-x',String(lastX));
      world.style.setProperty('--player-z',String(lastZ));
    }
    if (facing!==lastFacing) {
      lastFacing=facing;
      world.style.setProperty('--player-facing',`${facing}rad`);
    }
    if (yaw!==lastYaw) {
      lastYaw = yaw;
      world.style.setProperty('--player-yaw',`${yaw}rad`);
      bearings.style.transform = `translateX(${-Math.atan2(Math.sin(yaw),Math.cos(yaw))*288/Math.PI}px)`;
    }
    const next = air ? null : sites.find(site => Math.hypot(pose.x-site.x,pose.z-site.z) < site.radius+1.35)?.id ?? null;
    if (nearby !== next) { nearby = next; events.near(next); }
    sites.forEach((site,i) => {
      anchor.set(site.x,site.height+.1,site.z).project(camera);
      const sx = (anchor.x+1)*width*.5, sy = (1-anchor.y)*height*.5;
      const node = labels[i];
      const box = boxes[i];
      const position = anchor.z>1 || anchor.z<0 ? null : placeLabel(sx,sy,width,height,hud,boxes,i);
      if (box.visible!==!!position) node.style.visibility = position ? 'visible' : 'hidden';
      if (position && (!box.visible || box.x!==position.x || box.y!==position.y)) {
        box.x = position.x;
        box.y = position.y;
        node.style.transform = `translate3d(${box.x}px,${box.y}px,0)`;
      }
      box.visible = !!position;
    });
    return lift;
  }
  function draw(now: number) {
    frame = 0;
    const dt = previous ? clamp((now-previous)/1000,0,opening ? .12 : .05) : 0;
    previous = now;
    elapsed += dt;
    if (opening && elapsed>=opening.duration) skip();
    const time = reduced.matches ? 0 : elapsed;
    const landed=flight.advance(dt,reduced.matches,time);
    if (landed) impact=reduced.matches?0:1;
    const moved = move(dt);
    const wasJumping=airborne;
    if (!opening) updateAction(dt,moved);
    const lift = updateView(dt);
    play.animate(time,dt,traveler.group.position,camera,pose.yaw,flight.level,!airborne && !flight.flying && !flight.moving,reduced.matches,!!opening);
    traveler.animate(time,moved,dt,reduced.matches,lift,verticalSpeed,impact,flight.level,play.gesture);
    flight.animate(time,dt,facing,reduced.matches);
    if (!opening) {
      mail.animate(time,dt,traveler.group.position,camera,moved,lift,flight.level,landed || (wasJumping && !airborne),reduced.matches);
      audio.wind(flight.speed,flight.level);
    }
    model.animate(time,hovered ?? nearby,traveler.group.position,camera.position,!!opening);
    if (opening) {
      opening.animate(elapsed,camera,width,height,distance,fov);
      traveler.contact.visible = elapsed>1.6;
    }
    if (!opening) environment.fog.density=T.MathUtils.lerp(dark?.046:.032,dark?.029:.017,flight.level);
    environment.animate(time,camera,model.lamps);
    if (destination.visible) {
      const phase = time%1;
      pulse.scale.setScalar(1+phase*1.26);
      pulse.material.opacity = 1-phase;
    }
    if (!opening && !reduced.matches && dt>0) adaptQuality(dt);
    renderer.render(scene,camera);
    if (!reduced.matches || airborne || impact || play.busy || keyboard.size || route.length || stick.lengthSq()) schedule();
  }
  function setResolution(ratio: number) {
    if (renderer.getPixelRatio()===ratio) return;
    renderer.setPixelRatio(ratio);
    environment.resize(height*ratio);
  }
  function adaptQuality(dt: number) {
    windowSeconds+=dt;
    samples++;
    if (windowSeconds<1.55) return;
    const average=windowSeconds/samples, maximum=targetRatio();
    fastWindows=average<.0176?fastWindows+1:0;
    if (average>.0225) pixelRatio=Math.max(Math.min(1,maximum),pixelRatio-.2);
    else if (fastWindows>=5) {
      pixelRatio=Math.min(maximum,pixelRatio+.1);
      fastWindows=0;
    }
    setResolution(pixelRatio);
    samples=windowSeconds=0;
  }
  function resize() {
    width = Math.max(1,container.clientWidth);
    height = Math.max(1,container.clientHeight);
    measureOverlay();
    camera.aspect = width/height;
    fov = clamp(60/Math.min(1,camera.aspect**.5),60,80);
    camera.fov = fov;
    camera.updateProjectionMatrix();
    pixelRatio=targetRatio();
    samples=windowSeconds=fastWindows=0;
    renderer.setDrawingBufferSize(width,height,pixelRatio);
    environment.resize(height*pixelRatio);
    if (document.hidden && !paused) draw(performance.now());
    else schedule();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  const overlays = new ResizeObserver(measureOverlay);
  for (const element of [map,actions,compass,...labels]) overlays.observe(element);

  const ray = new T.Raycaster();
  const floor = new T.Plane(new T.Vector3(0,1,0),0);
  const location = new T.Vector3();
  function hit(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera);
    const building=ray.intersectObjects(model.places,false)[0];
    const limit=building?.distance ?? Infinity;
    const letter=mail.pick(ray.ray,limit);
    if (letter) return letter;
    return play.pick(ray.ray,traveler.group.position,limit,flight.flying) ?? (building?.object.name as SiteId | undefined) ?? null;
  }
  function zoom(factor: number) {
    watching=false;
    if (play.gesture?.action==='beacon') play.release();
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
      const item = hit(e);
      const id=typeof item==='string'?item:null;
      const pointed=item && typeof item==='object' && 'kind' in item;
      mail.hover(item && typeof item==='object' && 'slug' in item ? item : null);
      canvas.dataset.pointer = item ? 'open' : 'drag';
      if (item) canvas.dataset.site = id ?? (pointed?'play':'letter');
      else delete canvas.dataset.site;
      events.select(id);
      if (reduced.matches) schedule();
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
    const item = hit(e);
    mail.hover(null);
    if (typeof item==='string') return events.visit(item);
    if (item && 'kind' in item) { interact(item); return; }
    if (item) { walkTo(item); return; }
    floor.constant = 0;
    if (!ray.ray.intersectPlane(floor,location)) return;
    for (let i=0; i<3; i++) {
      floor.constant = -terrainY(location.x,location.z);
      ray.ray.intersectPlane(floor,location);
    }
    walkTo({ x:location.x,z:location.z });
  }
  function leave() {
    if (pointers.size) return;
    mail.hover(null);
    events.select(null);
    delete canvas.dataset.site;
    if (reduced.matches) schedule();
  }
  function reset() {
    entering = false;
    stopWalk();
    play.reset();
    flight.reset();
    landingYaw=null;
    events.flying(false);
    airborne = false;
    delete world.dataset.airborne;
    verticalSpeed = impact = 0;
    Object.assign(pose,startingView());
    framing=0;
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
    else if (e.code==='KeyR' && !e.repeat && !route.length && !play.gesture) interact();
    else if (e.code==='KeyF' && !e.repeat) toggleFlight();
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
    audio.pause(document.hidden || paused);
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
    walkTo, stopWalk, joystick, jump, reset, skip, toggleFlight, flyRoute, interact,
    toggleSound: audio.toggle,
    replay() { reset(); mail.replay(); schedule(); },
    photograph() {
      if (disposed || opening || paused || context.isContextLost()) return null;
      const frame=document.createElement('canvas');
      const ratio=Math.min(3,2048/Math.max(width,height));
      frame.width=Math.floor(width*ratio);
      frame.height=Math.floor(height*ratio);
      const ctx=frame.getContext('2d');
      if (!ctx) return null;
      const marker=destination.visible;
      try {
        destination.visible=false;
        setResolution(ratio);
        renderer.render(scene,camera);
        ctx.drawImage(canvas,0,0);
        audio.shutter();
        return frame;
      } catch { return null; }
      finally {
        destination.visible=marker;
        setResolution(pixelRatio);
        renderer.render(scene,camera);
      }
    },
    setCharacter(id: Character) { traveler.change(id); schedule(); },
    pause(open: boolean) { paused = open; visibility(); },
    highlight(id: SiteId | null) { hovered = id; schedule(); },
    dispose() {
      disposed = true;
      delete world.dataset.airborne;
      try { sessionStorage.setItem(cameraKey,JSON.stringify({...pose,facing,watching,following:play.following,flying:flight.flying || flight.moving})); } catch {}
      cancelAnimationFrame(frame);
      observer.disconnect();
      overlays.disconnect();
      listeners.abort();
      opening?.finish(camera);
      audio.dispose();
      play.dispose();
      mail.dispose();
      environment.dispose();
      model.dispose();
      renderer.dispose();
    },
  };
}
