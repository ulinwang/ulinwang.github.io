import * as T from 'three';
import { aura, Model, type XYZ } from './islandShapes';
import { terrainY } from './islandTravel';
import { lilyPad } from './islandPlants';
import { savedCharacter, type Character } from './characters';
import type { Gesture } from './islandActivities';

const cheek = 0xff9978, dark = 0x41242a, gold = 0xffbd45;
const outfits = {
  bear: { fur:0xc47539, snout:0xffdfa5, paw:0xab572a, scarf:0xf05435, mint:0x55cca2, trim:0x17685d },
  cat: { fur:0xffac48, snout:0xfff3d5, paw:0xffefd5, scarf:0x2186ce, mint:0x86c6ed, trim:0x214979 },
  frog: { fur:0xfff6d8, snout:0xfffdf0, paw:0x74cba9, scarf:0xffad26, mint:0xff975d, trim:0xb34235 },
};

export function makeCharacter(id: Character, night = false) {
  const { fur, snout, paw, scarf, mint, trim } = outfits[id];
  const cat = id==='cat', frog = id==='frog';
  const group = new T.Group();
  const material = new T.MeshStandardMaterial({ vertexColors:true, roughness:.81 });
  if (night) material.color.setRGB(1.8,1.57,1.34);
  const piece = (parent: T.Object3D, pos: XYZ, sculpt: (m: Model) => void) => {
    const m = new Model();
    sculpt(m);
    const mesh = m.mesh(material);
    mesh.position.set(...pos);
    mesh.castShadow = false;
    parent.add(mesh);
    return mesh;
  };
  const body = piece(group,[0,.429,0],m => {
    m.oval([.277,.316,.226],[0,0,0],fur,5);
    m.oval([.182,.213,.064],[0,-.018,-.171],snout,4);
    m.oval([.086,.081,.101],[0,-.152,.179],paw,3);
    for (const side of [-1,1]) {
      m.bar([side*.195,.168,.188],[side*.196,.155,-.158],.039,trim,14);
      m.bar([side*.196,.155,-.158],[side*.209,-.028,-.142],.031,mint,12);
      m.oval([.034,.038,.019],[side*.206,.017,-.169],gold,2);
    }
    m.oval([.304,.098,.252],[0,.206,0],scarf,5);
    const edge = cat?0x5ab9ef:frog?0xffd766:0xff794b;
    m.curve([[-.263,.174,-.076],[-.167,.152,-.174],[-.044,.14,-.217],[.144,.151,-.194],[.26,.175,-.105]],.026,edge,19);
    m.oval([.084,.071,.079],[-.164,.163,-.192],edge,3);
    m.oval([.045,.045,.021],[-.167,.162,-.262],trim,3);
    m.oval([.036,.036,.016],[-.167,.162,-.274],gold,3);
    m.oval([.012,.009,.006],[-.159,.174,-.289],0xfff6d6,1);
  });
  const tail = cat ? piece(body,[0,-.167,.207],m => {
    const curve = new T.CatmullRomCurve3([[0,0,0],[.15,-.022,.212],[.36,.022,.253],[.424,.204,.254],[.35,.269,.243]].map(p => new T.Vector3(...p)));
    const segments = 32;
    const tube = m.add(new T.TubeGeometry(curve,segments,.061,14).toNonIndexed(),fur,[0,0,0]);
    const stripes = new T.Color(0xd56528), tip = new T.Color(snout);
    const color = tube.attributes.color, step = color.count/segments;
    for (let i=0;i<segments;i++) {
      if (i<26 && i%9>2) continue;
      const shade = i>=26 ? tip : stripes;
      for (let j=0;j<step;j++) color.setXYZ(i*step+j,shade.r,shade.g,shade.b);
    }
    m.oval([.061,.061,.061],curve.getPoint(1).toArray(),snout,3);
  }) : null;
  const pack = piece(body,[0,.009,.229],m => {
    if (cat) {
      m.oval([.203,.157,.097],[0,.034,.019],trim,4);
      m.oval([.199,.148,.097],[0,.035,.058],mint,4);
      m.oval([.136,.087,.045],[.01,.028,.13],snout,3);
      m.drum(.085,.018,.108,[-.144,.027,.137],snout,3,[0,0,Math.PI/2]);
      m.oval([.019,.019,.011],[.079,.042,.17],dark,2);
      return;
    }
    m.soft([.424,.39,.212],[0,0,0],trim,.104);
    m.soft([.393,.363,.186],[0,.008,.038],mint,.091);
    const flap = frog?0xffc280:0x91e6bb;
    m.soft([.392,.178,.097],[0,.096,.111],flap,.047);
    m.soft([.273,.13,.077],[0,-.076,.132],trim,.038);
    m.soft([.234,.091,.052],[0,-.079,.157],mint,.024);
    m.soft([.068,.12,.042],[0,.044,.168],0xae623a,.02);
    m.oval([.032,.032,.014],[0,.035,.193],gold,2);
    m.curve([[-.18,.086,.14],[-.145,.026,.16],[0,.021,.164],[.145,.026,.16],[.18,.086,.14]],.008,trim,14);
    for (const side of [-1,1]) {
      m.oval([.048,.084,.046],[side*.202,-.073,.021],mint,3);
      for (let i=0;i<3;i++) m.box([.022,.007,.006],[side*(.069+i*.034),.043,.161],snout);
    }
    m.bar([-.092,-.06,.186],[.092,-.06,.186],.007,trim,6);
    m.oval([.012,.023,.008],[.073,-.08,.194],gold,2);
    m.bar([-.205,.142,.02],[-.205,-.015,.02],.045,snout,12);
    m.drum(.041,.041,.014,[-.205,.147,.02],0xba7548,12);
    m.drum(.026,.026,.016,[-.205,.15,.02],snout,12);
    m.drum(.047,.047,.027,[-.205,.065,.02],scarf,12);
  });
  const ribbon = piece(body,[-.181,.15,-.199],m => {
    m.soft([.086,.209,.046],[0,-.081,0],scarf,.022);
    m.box([.087,.024,.048],[0,-.135,0],0xffc06d);
  });
  const head = piece(body,[0,.482,-.013],m => {
    for (const side of [-1,1]) {
      if (frog) {
        m.oval([.163,.163,.16],[side*.234,.209,-.099],fur,5);
        m.oval([.094,.051,.052],[side*.329,.02,.171],paw,3,[0,side*.44,0]);
        m.oval([.016,.013,.012],[side*.05,-.012,-.341],0x98745f,2);
      } else if (cat) {
        const tilt: XYZ = [0,0,-side*.36];
        m.drum(.022,.17,.322,[side*.284,.284,0],fur,16,tilt);
        m.drum(.006,.113,.202,[side*.293,.269,-.063],0xff8d78,12,tilt);
        m.oval([.023,.075,.02],[side*.076,.233,-.241],0xcb5829,3,[.64,-side*.13,-side*.28]);
        for (const y of [-.106,-.054]) m.bar([side*.244,y,-.276],[side*.448,y+(y<-.08?-.045:.032),-.242],.008,0x9d4d32);
      } else {
        m.oval([.141,.151,.104],[side*.292,.223,.018],paw,4);
        m.oval([.129,.142,.086],[side*.293,.227,-.012],fur,4);
        m.oval([.087,.097,.032],[side*.299,.23,-.084],0xf2a16c,3);
        m.oval([.044,.014,.015],[side*.152,.108,-.291],paw,2,[0,-side*.28,side*.16]);
      }
      m.oval([.06,.031,.017],[side*.251,-.078,-.261],cheek,3,[0,-side*.49,0]);
    }
    const face = new T.IcosahedronGeometry(1,10);
    const { position, normal } = face.attributes;
    for (let i=0;i<position.count;i++) {
      const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
      const width = 1-.082*y;
      position.setXYZ(i,x*width,y,z*width);
      const ny = y*width+.082*(1-y*y);
      const length = Math.hypot(x,ny,z);
      normal.setXYZ(i,x/length,ny/length,z/length);
    }
    const coat: [number,number] = frog ? [0xf5d4a9,0xfffbe8] : cat ? [0xe97b32,0xffbf5f] : [0x914423,0xdf8c47];
    m.add(face.scale(.402,frog?.278:.342,.339),coat,[0,.018,0]);
    if (frog) {
      for (const side of [-1,1]) {
        let start: XYZ = [0,-.113,-.31];
        for (let i=1;i<=9;i++) {
          const u = i/9;
          const end: XYZ = [side*.155*u,-.113+.045*u*u,-.31+.002*u*u];
          m.bar(start,end,.011,dark);
          start = end;
        }
      }
      return;
    }
    if (cat) {
      m.oval([.029,.093,.026],[0,.227,-.26],0xcb5829,3,[.67,0,0]);
      for (const s of [-1,1]) m.oval([.127,.098,.063],[s*.094,-.105,-.294],snout,4);
    }
    m.oval([.177,.115,.077],[0,-.09,-.311],snout,5);
    m.oval([.057,.04,.032],[0,-.047,-.39],dark,4);
    m.oval([.017,.008,.008],[.015,-.033,-.419],0xffe9c8,2);
    m.bar([0,-.064,-.388],[0,-.096,-.389],.008,dark);
    for (const side of [-1,1]) {
      let from: XYZ = [0,-.096,-.389];
      for (let i=1;i<=6;i++) {
        const t = i/6;
        const to: XYZ = [side*t*.061,-.096-.023*Math.sin(t*Math.PI),-.389+t*t*.005];
        m.bar(from,to,.0078,dark);
        from = to;
      }
    }
  });
  const eyes = piece(head,frog?[0,.212,-.251]:[0,.005,-.311],m => {
    for (const side of [-1,1]) {
      const x = side*(frog?.234:.155), r = frog?1.68:1;
      m.oval([.04*r,.052*r,.027*r],[x,0,0],[0x753c28,0x261928],4,[0,-side*.268,0]);
      m.oval([.029*r,.039*r,.017*r],[x,.004*r,-.013*r],0x321e24,3);
      m.oval([.012*r,.014*r,.009*r],[x+.009*r,.017*r,-.028*r],0xfffbee,2);
      m.oval([.006*r,.006*r,.005*r],[x-.012*r,-.012*r,-.028*r],0xffd39b,1);
    }
  });
  const sprout = piece(head,[0,frog?.31:.337,0],m => {
    if (frog) {
      m.oval([.16,.036,.143],[0,.019,0],0x359d74,4);
      lilyPad(m,[0,.05,0],.22,0x76cb79,2.48);
      for (let i=0;i<5;i++) {
        const a = i*Math.PI*.4;
        m.oval([.043,.027,.045],[.089+.053*Math.cos(a),.082,.053*Math.sin(a)],0xffb0bc,2);
      }
      m.oval([.04,.039,.04],[.089,.092,0],gold,2);
      return;
    }
    if (cat) {
      for (const s of [-1,1]) m.oval([.034,.077,.043],[s*.024,.013,0],fur,3,[0,0,.56+s*.23]);
      return;
    }
    m.curve([[0,0,0],[.004,.046,0],[-.012,.103,-.002]],.014,trim,7);
    m.oval([.105,.044,.058],[-.092,.127,.001],[0x358937,0x91ce48],3,[0,-.18,-.484]);
    m.oval([.087,.038,.055],[.057,.108,0],[0x66ac2b,0xc3db4f],3,[0,.16,.341]);
    m.curve([[-.144,.155,-.052],[-.081,.12,-.057],[-.019,.096,-.039]],.005,0xcbe877,5,5);
    m.curve([[.003,.092,-.037],[.061,.104,-.056],[.114,.127,-.031]],.005,0xecf28a,5,5);
  });
  const limbs = [-1,1].map(side => {
    const arm = piece(body,[side*.254,.082,-.012],m => {
      m.oval([.096,.168,.102],[0,-.089,0],fur,4);
      m.oval([.094,.102,.094],[0,-.19,-.012],paw,4);
      m.oval([.048,.043,.017],[0,-.209,-.098],cat?0xff998a:frog?0xbff292:0xffb77d,3);
      for (const i of [-1,0,1]) m.oval([.014,.017,.011],[i*.033,-.151+i*i*.008,-.096],snout,2);
    });
    const leg = piece(group,[side*.137,.27,0],m => {
      m.oval([.108,.139,.107],[0,-.074,0],fur,4);
      m.oval([.118,.103,.147],[0,-.167,-.034],paw,4);
      m.oval([.068,.054,.029],[0,-.177,-.157],0xf4ab69,3);
    });
    return {arm,leg,side};
  });
  let step = 0, weight = 0;
  return {
    group,
    animate(time: number, distance: number, dt: number, reduced: boolean, lift: number, speed: number, impact: number, flight = 0, gesture?: Gesture) {
      const tuck = T.MathUtils.smoothstep(lift,0,.46);
      const bend = Math.sin((1-impact)*Math.PI)*impact;
      step += distance*7.26*(1-tuck);
      weight = reduced ? Number(distance>0) : T.MathUtils.damp(weight,distance>.0001 ? 1 : 0,16,dt);
      const stride = weight*(1-tuck), swing = stride*Math.sin(step);
      const breathe = reduced ? 0 : Math.sin(time*2.53);
      const rest = (1-weight)*(1-tuck);
      const wave = reduced || gesture ? 0 : rest*T.MathUtils.smoothstep(Math.cos(time*1.176+.36),.28,.91);
      const blink = Math.min((time+.52)%3.61,(time+1.63)%5.73);
      eyes.scale.y = reduced ? 1 : .061+.939*T.MathUtils.smoothstep(Math.abs(blink-.078),.004,.077);
      body.position.y = .429+.046*stride*Math.sin(step)**2+.009*breathe-.105*bend;
      body.rotation.set(-.128*stride-.083*tuck-.165*bend,.089*swing,.054*swing+.049*wave);
      if (tail) tail.rotation.set(.18*breathe-.24*tuck,.34*Math.sin(time*3.1)+.18*swing,.43*breathe);
      if (frog) body.position.y += stride*.05*Math.sin(step)**2;
      pack.rotation.x = -.083+.104*stride*Math.cos(step*2)-.064*tuck*speed;
      head.rotation.set(.027*breathe+.045*stride*Math.cos(2*step)+tuck*speed*.043,rest*.12*Math.sin(time*1.097),-.073*wave-.024*swing);
      sprout.rotation.z = .145*breathe+.151*swing-.21*bend;
      sprout.rotation.x = .25*stride+.105*tuck*speed;
      ribbon.rotation.z = -.72-.12*breathe-.25*stride;
      ribbon.rotation.x = -.13-.184*breathe+.29*stride+.13*tuck*speed;
      for (const {arm,leg,side} of limbs) {
        const greet = side===1 ? wave : 0;
        arm.rotation.order = 'ZXY';
        arm.rotation.x = .12-.813*swing*side+.45*tuck+.21*greet;
        arm.rotation.z = side*(.269+1.73*tuck+greet*(1.988+.245*Math.sin(12*time))+.151*bend-flight*(.46+.13*breathe));
        leg.rotation.x = .74*swing*side+tuck*(1-flight)*(side===1?.96:-.57)+.395*bend;
        leg.position.y = .27+.056*Math.max(0,side*Math.cos(step))*stride+.04*tuck-.053*bend;
        leg.rotation.z = side*(.041+.224*tuck+.247*bend-.18*flight);
      }
      if (!gesture || reduced || tuck) return;
      const {action,age}=gesture;
      const ease=(end: number)=>T.MathUtils.smoothstep(age,0,.2)*(1-T.MathUtils.smoothstep(age,end-.29,end));
      if (action==='tune') {
        const beat=Math.sin(age*Math.PI/.23), w=ease(2.14);
        body.rotation.z+=beat*.23*w;
        head.rotation.z-=beat*.13*w;
        body.position.y+=.052*w*beat**2;
        for (const {arm,leg,side} of limbs) {
          arm.rotation.z+=side*w*(1.41+side*beat*.69);
          leg.rotation.x+=.71*w*Math.max(0,side*beat);
        }
      } else if (action==='feed') {
        const w=ease(.97);
        body.rotation.x-=.31*w;
        limbs[1].arm.rotation.x+=w*(1.22+.72*Math.sin(6*age));
        head.rotation.x-=.17*ease(1.56);
      } else if (action==='fruit' || action==='petals') {
        const press=ease(.86), push=press*(.81-.19*Math.cos(22*age));
        body.rotation.x-=.53*push;
        head.rotation.x+=.55*ease(1.52);
        for (const {arm,side} of limbs) {
          arm.rotation.x+=1.91*press;
          arm.rotation.z-=side*.25*press;
        }
      } else {
        const w=ease(1.31);
        if (action==='beacon') head.rotation.x+=.4*ease(5.38);
        head.rotation.z-=.16*w;
        if (frog || cat) {
          for (const {arm,side} of limbs) arm.rotation.z+=side*w*(frog?2:1.28);
        } else limbs[1].arm.rotation.z+=(2.06+.39*Math.sin(16*age))*w;
      }
    },
    dispose() {
      group.traverse(object => { if (object instanceof T.Mesh) object.geometry.dispose(); });
      material.dispose();
    },
  };
}

export function makeTraveler(scene: T.Scene, dark: boolean) {
  const group = new T.Group();
  let id = savedCharacter();
  let character = makeCharacter(id,dark);
  group.add(character.group);
  const shadow = aura(dark?0x160f27:0x462617);
  const ripple = new T.Mesh(new T.RingGeometry(.353,.379,48),new T.MeshBasicMaterial({color:0xfff5c3,transparent:true,depthWrite:false,side:T.DoubleSide}));
  const contact = new T.Group();
  contact.add(shadow,ripple);
  contact.rotation.order = 'ZXY';
  contact.rotation.x = -Math.PI/2;
  scene.add(group,contact);
  return {
    group, contact,
    change(next: Character) {
      if (next===id) return;
      const replacement = makeCharacter(next,dark);
      character.group.removeFromParent();
      character.dispose();
      character = replacement;
      group.add(character.group);
      id = next;
    },
    animate(time: number, distance: number, dt: number, reduced: boolean, lift: number, speed: number, impact: number, flight = 0, gesture?: Gesture) {
      const { x,y,z } = group.position;
      contact.position.set(x,y-lift+.015,z);
      contact.rotation.z = Math.atan((terrainY(x+.06,z)-terrainY(x-.06,z))/.12);
      contact.visible = group.visible;
      const size = 1.24+lift*.24;
      shadow.scale.set(size,size*.71,1);
      shadow.material.uniforms.alpha.value = .49/(1+lift*2.5);
      ripple.visible = impact>0;
      ripple.scale.setScalar(1.72-impact);
      ripple.material.opacity = impact*.75;
      const greeting=gesture && (gesture.action==='call' || gesture.action==='bye' || gesture.action==='beacon') && !reduced && !lift ? gesture.age : 0;
      character.group.rotation.y=id==='cat'?Math.PI*2*T.MathUtils.smootherstep(greeting,.17,1.09):0;
      const hop=(greeting%.575)/.575;
      character.group.position.y=id==='frog' && greeting<1.15 ? 1.24*hop*(1-hop) : 0;
      character.animate(time,distance,dt,reduced,lift,speed,impact,flight,gesture);
    },
  };
}
