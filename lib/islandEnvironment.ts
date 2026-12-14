import * as T from 'three';
import { lanterns, sites } from './island';

const tau = Math.PI * 2;

function sky(dark: boolean) {
  const uniforms = {
    horizon: {value:new T.Color(dark?0xa17e9c:0xffe1bf)},
    zenith: {value:new T.Color(dark?0x211b43:0xaaa2bc)},
    sun: {value:new T.Color(dark?0xffe7cf:0xb23763)},
    night: {value:dark?1:0},
    time: {value:0},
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
      uniform float night, time;
      float random(vec2 p) {return fract(sin(dot(p,vec2(41.11,289.57)))*43758.5);}
      void main() {
        vec3 d = normalize(dir);
        float h = max(d.y,0.0);
        vec3 col = mix(horizon,zenith,pow(smoothstep(0.01,0.76,h),0.56));
        float solar = length(d-normalize(vec3(0.25,0.249,-1.0)));
        col += mix(vec3(0.13,0.058,0.042),vec3(0.19,0.12,0.16),night)*exp(-solar*5.5);
        if(night>0.5){
          vec2 cells = d.xz*135.0;
          float star = random(floor(cells));
          float point = 1.0-smoothstep(0.01,0.12,length(fract(cells)-0.5));
          col += vec3(0.88,0.78,0.6)*point*step(0.87,star)*smoothstep(0.05,0.45,h)*(0.8+0.2*sin(2.0*time+star*64.0));
        }
        col = mix(col,sun,mix(0.91,1.0,night)*(1.0-smoothstep(0.096,0.098,solar)));
        float a = atan(d.x,d.z)+time*0.007;
        float clouds = sin(122.0*h+sin(9.0*a)+0.56*sin(18.0*a)) + 0.53*sin(63.0*h-4.0*a)+0.26*sin(210.0*h+7.0*a);
        col = mix(col,horizon,smoothstep(1.23,1.64,clouds)*0.59*(1.0-smoothstep(0.21,0.45,h)));
        gl_FragColor = vec4(col,1.0);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(94,48,32),material);
  dome.renderOrder = -10;
  return dome;
}

function mountains(dark: boolean) {
  const positions: number[] = [], colors: number[] = [];
  const palette = dark ? [0x675778,0x493f64,0x332b50] : [0xd2a7a0,0xb78688,0x82627b];
  for (let layer=0; layer<3; layer++) {
    const r = 65 - 18*layer;
    const ink = new T.Color(palette[layer]);
    const base = new T.Color(dark?0x8a708e:0xffe3ca);
    const section = (i: number) => {
      const a = tau*i/640;
      const x = r*Math.sin(a), z = -r*Math.cos(a);
      const ripple = .052*Math.sin(a*7+2.6*layer) + .04*Math.sin(a*14-layer*2) + .018*Math.cos(a*32+layer) + .012*Math.sin(a*58+layer) + .004*Math.sin(a*120);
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
      deep: { value: new T.Color(dark?0x39305a:0x916c86) },
      light: { value: new T.Color(dark?0x8b6e9b:0xf5c9af) },
      gleam: { value: new T.Color(dark?0xffdfba:0xfff3cd) },
    },
    vertexShader:`varying vec3 pos;
      void main() {
        pos = (modelMatrix * vec4(position,1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(pos,1.0);
      }`,
    fragmentShader:`varying vec3 pos;
      uniform vec3 light, deep, gleam;
      uniform float time;
      void main() {
        vec3 dir = normalize(pos-cameraPosition);
        vec2 p = pos.xz;
        float wave = sin(27.0*p.y+time*1.46+1.2*sin(p.x*4.0+time*.39)) + 0.57*sin(p.y*45.0-time*1.9+p.x*1.92) + .3*cos(p.x*9.82+p.y*6.0-time);
        float reflection = pow(max(0.0,dot(normalize(dir.xz),normalize(vec2(.25,-1.0)))),42.0);
        vec3 col = mix(deep, light, pow(1.0-abs(dir.y),2.3)*.91+.067*wave);
        col = mix(col,gleam,smoothstep(1.48-reflection,1.85-reflection*.87,wave)*.87);
        col = mix(col,light,smoothstep(13.0,42.0,distance(cameraPosition,pos)));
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
      const u = sign*(place.id==='projects'?1.27:place.id==='blog'?1.18:.38);
      const v = place.id==='intro'?1.04:place.id==='projects'?.99:.86;
      positions.push(place.x + place.scale*(u*Math.cos(place.angle)+v*Math.sin(place.angle)),place.scale*(place.id==='projects'?1.27:1.1),place.z + place.scale*(v*Math.cos(place.angle)-u*Math.sin(place.angle)));
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  const material = new T.ShaderMaterial({
    transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    uniforms:{ brightness:{value:dark?1:.42}, height:{value:1} },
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
        gl_FragColor = vec4(1.0,.56,.22,brightness*(.9*exp(-d*9.0)+.36*(1.0-smoothstep(.065,.108,d))));
      }`,
  });
  return new T.Points(geometry,material);
}

export function makeEnvironment(scene: T.Scene, dark: boolean) {
  scene.fog = new T.FogExp2(dark?0x786488:0xffdcc5, dark?.057:.051);
  const dome = sky(dark), lake = water(dark), glow = lights(dark);
  const leaf = new T.SphereGeometry(1,5,3).scale(.029,.006,.015);
  const petals = new T.InstancedMesh(leaf,new T.MeshBasicMaterial({color:dark?0xffc291:0xf9a5ab}),215);
  petals.frustumCulled = false;
  const transform = new T.Object3D();
  const birds = new T.Group();
  const wing = new T.BufferGeometry();
  wing.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.48,.138,0,-.19,.144,0,0,0,0,.19,.144,0,.48,.138,0],3));
  const feather = new T.MeshBasicMaterial({color:dark?0xffdfc8:0x472c45,side:T.DoubleSide,fog:false});
  for (let i=0;i<7;i++) {
    const swallow = new T.Mesh(wing,feather);
    swallow.position.set(i*1.06,.33*Math.sin(i*2.46),-.32*i);
    swallow.rotation.z = .32*Math.sin(i*2.45);
    swallow.scale.setScalar(.53+.16*Math.cos(i));
    birds.add(swallow);
  }
  scene.add(dome, mountains(dark), lake, glow, petals, birds);
  return {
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
