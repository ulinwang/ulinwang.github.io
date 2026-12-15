import * as T from 'three';
import { sites } from './island';
import type { makeIsland } from './islandModel';
import type { makeEnvironment } from './islandEnvironment';
import type { Exhibit } from './islandExhibit';

const { lerp, smoothstep, smootherstep, degToRad, radToDeg } = T.MathUtils;
const duration = 3.85;

export function startOpening(exhibit: Exhibit, scene: T.Scene, model: ReturnType<typeof makeIsland>, env: ReturnType<typeof makeEnvironment>, player: T.Group, renderer: T.WebGLRenderer) {
  const { view,bookshop } = exhibit;
  const { terrain,places,lamps,key,skyLight,duckling } = model;
  const { dome,ridges,lake,glow,petals,birds,fog } = env;
  const fadeExhibit = exhibit.transfer(scene);
  const origin = bookshop.position;
  const water = lake.material.uniforms;
  lake.material.defines.ISLAND_REVEAL = 1;
  water.origin.value.set(origin.x,origin.z);
  const front = {value:0};
  const ground = terrain.material;
  const growing = ground.clone();
  growing.onBeforeCompile = program => {
    program.uniforms.front = front;
    program.uniforms.origin = water.origin;
    const shared = 'uniform float front; uniform vec2 origin; varying vec2 axis;\n';
    program.vertexShader = shared + program.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      axis = position.xz-origin;
      float growth = smoothstep(0.,2.6,front-length(axis));
      transformed.y = min(0.,position.y) + max(0.,position.y)*growth;
    `);
    program.fragmentShader = shared + program.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      float edge = front-length(axis);
      if(edge<0.) discard;
    `).replace('#include <opaque_fragment>',`
      outgoingLight = mix(outgoingLight,vec3(.13,.95,.62),1.-smoothstep(0.,.29,edge));
      #include <opaque_fragment>
    `);
  };
  terrain.material = growing;
  const keyIntensity = key.intensity, fillIntensity = skyLight.intensity, density = fog.density;
  const duckScale = duckling.scale.clone();
  const target = new T.Vector3(), direction = new T.Vector3();
  let shadowsReady = false;
  function reveal(time: number) {
    const release = smoothstep(time,.36,.98);
    fadeExhibit(release);
    key.intensity = keyIntensity*release;
    skyLight.intensity = fillIntensity*release+.5*Math.sin(Math.PI*smoothstep(time,.47,3.24));
    const reach = -1+26*smoothstep(time,.21,2.14);
    if (front.value!==reach) model.grow(reach,origin.x,origin.z);
    front.value = reach;
    water.reach.value = -1+Math.max(0,front.value)*1.16+128*smoothstep(time,1.45,2.66);
    dome.material.uniforms.daylight.value = smoothstep(time,.64,2.36);
    fog.density = density*smoothstep(time,1.97,3.57);
    ridges.visible = time>3.08;
    ridges.material.transparent = true;
    ridges.material.opacity = smoothstep(time,3.08,3.79);
    ridges.scale.y = .46+.54*ridges.material.opacity;
    const arrival = (obj: T.Object3D) => front.value-Math.hypot(obj.position.x-origin.x,obj.position.z-origin.z);
    places.forEach((building,i) => {
      if (building===bookshop) return;
      const progress = smoothstep(arrival(building),.8,7.5);
      building.visible = progress>0;
      building.scale.setScalar(sites[i].scale*progress);
    });
    for (const lamp of lamps) lamp.scale.setScalar(Math.max(.001,smoothstep(arrival(lamp),.45,3.2)));
    model.coast.reveal(smoothstep(reach,15.8,20),smoothstep(reach,19.8,25));
    duckling.scale.copy(duckScale).multiplyScalar(smoothstep(time,1,1.58));
    player.scale.setScalar(smoothstep(time,1.33,1.96));
    glow.visible = time>1.96;
    env.insects.visible = petals.visible = birds.visible = model.steam.visible = model.wake.visible = time>2.08;
    if (time>1.97 && !shadowsReady) {
      renderer.shadowMap.needsUpdate = true;
      shadowsReady = true;
    }
  }
  return {
    duration,
    animate(time: number, camera: T.PerspectiveCamera, width: number, height: number, distance: number, fov: number) {
      reveal(time);
      const center = smootherstep(time,0,1.06);
      const pan = smootherstep(time,.16,2.03);
      const fly = smootherstep(time,1.85,duration);
      const turn = smootherstep(time,.1,3.54);
      const overview = Math.max(28,21.2/camera.aspect);
      const radius = lerp(lerp(view.distance,overview,pan),distance,fly);
      const pitch = lerp(lerp(view.pitch,.92,pan),-camera.rotation.x,smootherstep(time,2.55,duration));
      const yaw = lerp(view.yaw,-camera.rotation.y,turn);
      camera.getWorldDirection(direction);
      target.copy(camera.position).addScaledVector(direction,distance);
      target.set(lerp(origin.x*(1-pan),target.x,fly),lerp(lerp(view.y,.74,pan),target.y,fly),lerp(origin.z*(1-pan),target.z,fly));
      camera.rotation.set(-pitch,-yaw,0,'YXZ');
      camera.getWorldDirection(direction);
      camera.position.copy(target).addScaledVector(direction,-radius);
      const initial = radToDeg(2*Math.atan(Math.tan(degToRad(31)*.5)*height/view.size));
      const wide = lerp(52,69,Math.max(0,1-camera.aspect)*1.5);
      camera.fov = lerp(lerp(initial,wide,smoothstep(time,.03,1.82)),fov,fly);
      camera.setViewOffset(width,height,(.5-view.cx)*width*(1-center),(.5-view.cy)*height*(1-center),width,height);
      camera.updateMatrixWorld();
    },
    finish(camera: T.PerspectiveCamera) {
      reveal(duration);
      camera.clearViewOffset();
      terrain.material = ground;
      delete lake.material.defines.ISLAND_REVEAL;
      lake.material.needsUpdate = true;
      ridges.material.transparent = false;
      growing.dispose();
      exhibit.clearDecor();
      renderer.shadowMap.needsUpdate = true;
    },
  };
}
