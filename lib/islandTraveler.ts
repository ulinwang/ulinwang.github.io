import * as T from 'three';
import { Model, type XYZ } from './islandShapes';
import { terrainY } from './islandTravel';
import { savedCharacter, type Character } from './characters';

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
    m.oval([.305,.098,.251],[0,.201,0],scarf,5);
    m.oval([.084,.071,.079],[-.164,.163,-.192],cat?0x5ab9ef:0xff7542,3);
  });
  const tail = cat ? piece(body,[0,-.167,.207],m => {
    const curve = new T.CatmullRomCurve3([[0,0,0],[.15,-.022,.212],[.36,.022,.253],[.424,.204,.254],[.35,.269,.243]].map(p => new T.Vector3(...p)));
    const points = curve.getPoints(18);
    points.forEach((v,i) => {
      const color = i>14 ? snout : i%6<2 ? 0xd56528 : fur;
      m.oval([.062,.062,.062],v.toArray(),color,2);
      if (i) m.bar(points[i-1].toArray(),v.toArray(),.061,color,12);
    });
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
    m.soft([.392,.178,.097],[0,.096,.111],0x91e6bb,.047);
    m.soft([.273,.13,.077],[0,-.076,.132],trim,.038);
    m.soft([.234,.091,.052],[0,-.079,.157],0x72d8a2,.024);
    m.soft([.068,.114,.042],[0,.028,.168],0xae623a,.02);
    m.oval([.039,.039,.022],[0,.049,.192],gold,2);
    for (const side of [-1,1]) m.oval([.048,.084,.046],[side*.202,-.073,.021],mint,3);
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
    m.add(face.scale(.402,frog?.278:.342,.339),fur,[0,.018,0]);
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
      m.oval([.038*r,.051*r,.026*r],[x,0,0],dark,4,[0,-side*.268,0]);
      m.oval([.012*r,.014*r,.009*r],[x+.008,.017*r,-.023*r],0xfffbee,2);
    }
  });
  const sprout = piece(head,[0,frog?.31:.337,0],m => {
    if (frog) {
      m.oval([.221,.039,.183],[0,.02,0],0x359d74,4);
      m.oval([.197,.032,.163],[0,.039,0],0x87d785,4);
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
    m.bar([0,0,0],[-.012,.103,-.002],.015,trim);
    m.oval([.105,.044,.058],[-.092,.127,.001],0x5dad45,3,[0,-.18,-.484]);
    m.oval([.087,.038,.055],[.057,.108,0],0x99cc47,3,[0,.16,.341]);
  });
  const limbs = [-1,1].map(side => {
    const arm = piece(body,[side*.254,.082,-.012],m => {
      m.oval([.096,.168,.102],[0,-.089,0],fur,4);
      m.oval([.094,.102,.094],[0,-.19,-.012],paw,4);
      m.oval([.048,.043,.017],[0,-.209,-.098],0xffb77d,3);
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
    animate(time: number, distance: number, dt: number, reduced: boolean, lift: number, speed: number, impact: number) {
      const tuck = T.MathUtils.smoothstep(lift,0,.46);
      const bend = Math.sin((1-impact)*Math.PI)*impact;
      step += distance*7.26*(1-tuck);
      weight = reduced ? Number(distance>0) : T.MathUtils.damp(weight,distance>.0001 ? 1 : 0,16,dt);
      const stride = weight*(1-tuck), swing = stride*Math.sin(step);
      const breathe = reduced ? 0 : Math.sin(time*2.53);
      const rest = (1-weight)*(1-tuck);
      const wave = reduced ? 0 : rest*T.MathUtils.smoothstep(Math.cos(time*1.176+.36),.28,.91);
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
        arm.rotation.z = side*(.269+1.73*tuck+greet*(1.988+.245*Math.sin(12*time))+.151*bend);
        leg.rotation.x = .74*swing*side+tuck*(side===1?.96:-.57)+.395*bend;
        leg.position.y = .27+.056*Math.max(0,side*Math.cos(step))*stride+.04*tuck-.053*bend;
        leg.rotation.z = side*(.041+.224*tuck+.247*bend);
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
  const shadow = new T.Mesh(new T.CircleGeometry(.366,40),new T.MeshBasicMaterial({color:0x362219,transparent:true,opacity:.25,depthWrite:false}));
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
    animate(time: number, distance: number, dt: number, reduced: boolean, lift: number, speed: number, impact: number) {
      const { x,y,z } = group.position;
      contact.position.set(x,y-lift+.015,z);
      contact.rotation.z = Math.atan((terrainY(x+.06,z)-terrainY(x-.06,z))/.12);
      contact.visible = group.visible;
      shadow.scale.setScalar(1-lift*.27);
      shadow.scale.y *= .697;
      shadow.material.opacity = .26/(1+lift*2);
      ripple.visible = impact>0;
      ripple.scale.setScalar(1.72-impact);
      ripple.material.opacity = impact*.75;
      character.animate(time,distance,dt,reduced,lift,speed,impact);
    },
  };
}
