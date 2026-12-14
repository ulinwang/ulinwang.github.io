import * as T from 'three';
import { lanterns, sites } from './island';
import { Model } from './islandShapes';

const tau = Math.PI * 2;

function balloon(dark: boolean) {
  const m = new Model();
  for (let i=0;i<12;i++) {
    const a = tau*i/12;
    m.oval([.538,1.391,.538],[.701*Math.sin(a),.061,.701*Math.cos(a)],i%2?0xfff3cd:0xf7774e,3);
  }
  m.oval([1.146,1.484,1.146],[0,.03,0],0xffdb78,4);
  m.drum(.62,.342,.41,[0,-1.394,0],0xe2553d);
  m.drum(.341,.261,.433,[0,-2.217,0],0xb36a39,12);
  m.drum(.365,.365,.076,[0,-2.015,0],0xffc667,12);
  for (const x of [-.2,.2]) for (const z of [-.2,.2]) m.bar([x,-2.042,z],[x*1.34,-1.516,z*1.34],.024,0x674036);
  const mesh = m.mesh(new T.MeshStandardMaterial({vertexColors:true,transparent:true,fog:false,roughness:.9}));
  mesh.castShadow = mesh.receiveShadow = false;
  if (dark) mesh.material.emissive.set(0x472313);
  return mesh;
}

function sky(dark: boolean) {
  const uniforms = {
    horizon: {value:new T.Color(dark?0x726ca5:0xfff2ce)},
    zenith: {value:new T.Color(dark?0x112751:0x5bbafb)},
    sun: {value:new T.Color(dark?0xfff4cc:0xffcf68)},
    night: {value:dark?1:0},
    time: {value:0},
    daylight: {value:1},
    paper: {value:new T.Color(dark?0x12212d:0xfcfaf4)},
  };
  const material = new T.ShaderMaterial({
    uniforms, side:T.BackSide, depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main() {
        dir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      }`,
    fragmentShader:`varying vec3 dir;
      uniform vec3 horizon, zenith, sun;
      uniform float night, time, daylight;
      uniform vec3 paper;
      float random(vec2 p) {return fract(sin(dot(p,vec2(41.11,289.57)))*43758.5);}
      float puff(vec2 p,vec2 middle,vec2 scale) {
        return 1.-smoothstep(.945,1.,length((p-middle)/scale));
      }
      float cloudBank(float angle,float h,float count,float altitude) {
        float x = angle*count;
        float k = random(vec2(mod(floor(x),count),altitude));
        vec2 p = vec2(fract(x)-.5,(h-altitude-.14*k)*1.68)/(.52+.48*k);
        float base = puff(p,vec2(0.),vec2(.355,.047));
        float a = puff(p,vec2(-.138,.045),vec2(.137,.082));
        float b = puff(p,vec2(.029,.07),vec2(.158,.132));
        float c = puff(p,vec2(.177,.033),vec2(.106,.071));
        return max(max(a,b),max(base,c));
      }
      void main() {
        vec3 d = normalize(dir);
        float h = max(d.y,0.0);
        vec3 col = mix(horizon,zenith,pow(smoothstep(0.0,0.61,h),0.34));
        float solar = length(d-normalize(vec3(0.294,0.31,-1.0)));
        col += mix(vec3(.35,.26,.09),vec3(.14,.13,.19),night)*exp(-solar*7.0);
        if(night>0.5){
          vec2 cells = d.xz*135.0;
          float star = random(floor(cells));
          float point = 1.0-smoothstep(0.01,0.12,length(fract(cells)-0.5));
          col += vec3(0.88,0.96,0.94)*point*step(0.87,star)*smoothstep(0.05,0.45,h)*(0.8+0.2*sin(2.0*time+star*64.0));
        }
        col = mix(col,sun,1.0-smoothstep(.079,.081,solar));
        float a = atan(d.x,d.z)/6.283185;
        float farCloud = cloudBank(a+time*.00053,h,14.,.08);
        float nearCloud = cloudBank(a+time*.0011+.29,h,8.,.206);
        vec3 vapor = mix(vec3(1.,.989,.914),vec3(.196,.216,.416),night);
        col = mix(col,vapor,max(farCloud*.54,nearCloud*.91)*(1.-.63*night));
        gl_FragColor = vec4(mix(paper,col,daylight),1.0);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(94,48,32),material);
  dome.renderOrder = -10;
  return dome;
}

function mountains(dark: boolean) {
  const positions: number[] = [], colors: number[] = [];
  const palette = dark ? [0x4e5692,0x364676,0x223c5c] : [0x9bbcd9,0x72c1c9,0x5bb5a3];
  for (let layer=0; layer<3; layer++) {
    const r = 65 - 18*layer;
    const ink = new T.Color(palette[layer]);
    const base = new T.Color(dark?0x3f5885:0xd1efdb);
    const section = (i: number) => {
      const a = tau*i/640;
      const x = r*Math.sin(a), z = -r*Math.cos(a);
      const ripple = .061*Math.sin(a*7+2.6*layer)+.048*Math.sin(a*14-layer*2)+.011*Math.cos(a*29+layer);
      const height = r*(.182-.044*layer + ripple)*(1-.56*Math.exp(-46*(Math.cos(a-.21)-1)**2));
      return [x, height, z];
    };
    for (let i=0; i<640; i++) {
      const p = section(i), q = section(i+1);
      const shade = ink.clone().lerp(base,.083*(1+Math.sin(i*.19+layer)));
      positions.push(...p, p[0],-1,p[2], ...q, ...q, p[0],-1,p[2], q[0],-1,q[2]);
      for (const color of [shade,base,shade,shade,base,base]) colors.push(color.r,color.g,color.b);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return new T.Mesh(geometry,new T.MeshBasicMaterial({ vertexColors:true, side:T.DoubleSide, fog:false }));
}

function water(dark: boolean) {
  const material = new T.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      deep: { value: new T.Color(dark?0x12396b:0x1daebc) },
      light: { value: new T.Color(dark?0x5083a3:0x8ae6eb) },
      gleam: { value: new T.Color(dark?0xc0edff:0xfffeea) },
      origin: { value: new T.Vector2() },
      reach: { value: 150 },
    },
    vertexShader:`varying vec3 pos;
      void main() {
        pos = (modelMatrix * vec4(position,1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(pos,1.0);
      }`,
    fragmentShader:`varying vec3 pos;
      uniform vec3 light, deep, gleam;
      uniform vec2 origin;
      uniform float time, reach;
      void main() {
        float edge = reach - distance(pos.xz,origin);
        if (edge < 0.) discard;
        vec3 dir = normalize(pos-cameraPosition);
        vec2 p = pos.xz;
        float wave = sin(27.0*p.y+time*1.46+1.2*sin(p.x*4.0+time*.39)) + 0.57*sin(p.y*45.0-time*1.9+p.x*1.92) + .3*cos(p.x*9.82+p.y*6.0-time);
        float reflection = pow(max(0.0,dot(normalize(dir.xz),normalize(vec2(.25,-1.0)))),42.0);
        vec3 col = mix(deep, light, pow(1.0-abs(dir.y),2.3)*.91+.067*wave);
        col = mix(col,gleam,smoothstep(1.48-reflection,1.85-reflection*.87,wave)*.87);
        col = mix(col,light,smoothstep(13.0,42.0,distance(cameraPosition,pos)));
        col = mix(col,vec3(.13,.95,.62),1.-smoothstep(0.,.28,edge));
        gl_FragColor = vec4(col,1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(160,160),material);
  mesh.rotation.x = -Math.PI/2;
  mesh.position.y = -.23;
  return mesh;
}

function lights(dark: boolean) {
  const positions: number[] = [];
  for (const [x,z] of lanterns) positions.push(x,1.28,z);
  for (const place of sites) {
    for (const sign of [-1,1]) {
      const [u,y,v] = place.id==='projects' ? [sign*1.194,1.349,1.255] :
        place.id==='intro' ? [sign*.872,1.04,.872] :
        place.id==='blog' ? [sign*.657,.83,1.023] : [sign*1.082,.751,.376];
      positions.push(place.x+place.scale*(u*Math.cos(place.angle)+v*Math.sin(place.angle)),place.scale*y,place.z+place.scale*(v*Math.cos(place.angle)-u*Math.sin(place.angle)));
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  const material = new T.ShaderMaterial({
    transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    uniforms:{ brightness:{value:dark?1:.11}, height:{value:1} },
    vertexShader:`uniform float height;
      void main() {
        vec4 p = modelViewMatrix*vec4(position,1.0);
        p.xyz -= normalize(p.xyz)*.21;
        gl_Position = projectionMatrix*p;
        gl_PointSize = min(400.0,height*1.6/max(.2,-p.z));
      }`,
    fragmentShader:`uniform float brightness;
      void main() {
        float d = length(gl_PointCoord-vec2(.5));
        gl_FragColor = vec4(1.,.72,.29,brightness*(.92*exp(-d*11.0)+.34*(1.0-smoothstep(.069,.121,d))));
      }`,
  });
  return new T.Points(geometry,material);
}

export function makeEnvironment(scene: T.Scene, dark: boolean) {
  scene.fog = new T.FogExp2(dark?0x405785:0xd3efef, dark?.049:.037);
  const dome = sky(dark), lake = water(dark), glow = lights(dark), aerostat = balloon(dark);
  const leaf = new T.SphereGeometry(1,5,3).scale(.032,.007,.017);
  const petals = new T.InstancedMesh(leaf,new T.MeshBasicMaterial({color:dark?0xffde85:0xffc1a6}),157);
  petals.frustumCulled = false;
  const transform = new T.Object3D();
  const birds = new T.Group();
  const wing = new T.BufferGeometry();
  wing.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.48,.138,0,-.19,.144,0,0,0,0,.19,.144,0,.48,.138,0],3));
  const feather = new T.MeshBasicMaterial({color:dark?0xeffbf7:0x181b1a,side:T.DoubleSide,fog:false});
  for (let i=0;i<7;i++) {
    const swallow = new T.Mesh(wing,feather);
    swallow.position.set(i*1.06,.33*Math.sin(i*2.46),-.32*i);
    swallow.rotation.z = .32*Math.sin(i*2.45);
    swallow.scale.setScalar(.53+.16*Math.cos(i));
    birds.add(swallow);
  }
  const ridges = mountains(dark);
  scene.add(dome, ridges, lake, glow, petals, birds, aerostat);
  return {
    dome, ridges, lake, glow, petals, birds, fog:scene.fog,
    resize(height: number) { glow.material.uniforms.height.value = height; },
    animate(time: number, camera: T.Camera, lamps: T.Mesh[]) {
      const points = glow.geometry.getAttribute('position');
      lamps.forEach((lamp,i) => {
        const y = lamp.visible ? 1.28 : -50;
        if (Math.abs(points.getY(i) - y) > .001) {
          points.setY(i,y);
          points.needsUpdate = true;
        }
      });
      dome.position.copy(camera.position);
      dome.material.uniforms.time.value = time;
      lake.material.uniforms.time.value = time;
      aerostat.material.opacity = T.MathUtils.smoothstep(dome.material.uniforms.daylight.value,.69,1);
      aerostat.position.set(11.4+Math.sin(time*.074)*3.5,9.85+.539*Math.sin(time*.412),-22);
      aerostat.rotation.z = .053*Math.sin(time*.46);
      birds.position.set(-5+Math.sin(.07*time)*14,5.1+.48*Math.sin(.16*time),-18);
      birds.children.forEach((bird,i) => { bird.scale.y = .54*Math.sin(time*3.8+i)+.32; });
      for (let i=0; i<petals.count; i++) {
        const a = i*2.39996;
        const t = time*(.16+.041*(i%5));
        transform.position.set((i*4.17+t*.75)%23-11.5+.25*Math.sin(t*2+a),5.9-((t+13.49*i)%6), (i*8.649)%23-11.5+Math.cos(t+a)*.37);
        transform.rotation.set(t*3+a,a+t*.6,a+Math.sin(3*t));
        transform.updateMatrix();
        petals.setMatrixAt(i,transform.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    },
    dispose() { glow.geometry.dispose(); glow.material.dispose(); petals.dispose(); },
  };
}
