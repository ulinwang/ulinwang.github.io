import * as T from 'three';
import { Model } from './islandModel';

const plum = 0x72004f, silk = 0xfff1d7, ink = 0x261d30, gold = 0xe7b471, skin = 0xffc797;
const tau = Math.PI * 2;

export function makeTraveler(scene: T.Scene) {
  const group = new T.Group();
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide });
  const piece = (m: Model, parent: T.Object3D, x = 0, y = 0, z = 0) => {
    const mesh = m.mesh(material);
    mesh.position.set(x,y,z);
    mesh.castShadow = false;
    parent.add(mesh);
    return mesh;
  };
  const clothing = new Model();
  clothing.drum(.093,.181,.33,[0,.446,0],0x44203f,18);
  clothing.drum(.185,.186,.019,[0,.285,0],gold,18);
  clothing.drum(.126,.096,.173,[0,.596,0],silk,18);
  clothing.drum(.096,.155,.183,[0,.431,0],silk,18);
  clothing.drum(.107,.112,.06,[0,.514,0],plum,18);
  clothing.drum(.077,.079,.08,[0,.698,0],skin,12);
  clothing.oval([.131,.142,.126],[0,.823,-.025],skin,2);
  clothing.oval([.144,.153,.142],[0,.854,.001],ink,2);
  clothing.oval([.079,.074,.075],[.001,.995,.045],ink);
  clothing.drum(.065,.065,.024,[0,.955,.03],gold,18);
  clothing.oval([.068,.127,.047],[0,.737,.09],ink);
  clothing.bar([-.131,.926,.078],[.117,.987,.068],.009,gold);
  clothing.oval([.036,.035,.032],[-.116,.931,.079],plum);
  clothing.bar([-.12,.913,.082],[-.125,.818,.087],.005,gold);
  clothing.oval([.014,.022,.016],[-.125,.818,.087],gold);
  for (const sign of [-1,1]) {
    clothing.oval([.022,.087,.044],[sign*.113,.816,-.072],ink);
    clothing.oval([.008,.013,.006],[sign*.049,.791,-.14],ink);
    clothing.bar([0,.576,-.108],[sign*.093,.689,-.05],.014,plum);
  }
  clothing.oval([.132,.044,.128],[0,.667,0],plum);
  clothing.bar([.092,.656,.08],[-.121,.484,.084],.013,0x683933);
  clothing.box([.15,.125,.08],[-.11,.456,.094],0x7c4638,[0,-.22,.14]);
  clothing.box([.152,.042,.087],[-.114,.486,.096],0xb36b44,[0,-.22,.14]);
  clothing.oval([.015,.014,.014],[-.12,.464,.141],gold);
  const body = piece(clothing,group);
  const legs = [-1,1].map(side => {
    const thigh = new Model();
    thigh.drum(.058,.039,.182,[0,-.09,0],ink,10);
    const joint = piece(thigh,group,side*.064,.397,0);
    const shin = new Model();
    shin.drum(.041,.032,.178,[0,-.089,0],ink,10);
    shin.drum(.044,.043,.083,[0,-.116,0],0x482738,10);
    shin.drum(.046,.046,.014,[0,-.073,0],gold,10);
    shin.oval([.049,.038,.082],[0,-.182,-.025],ink);
    const ankle = piece(shin,joint,0,-.177,0);
    return { joint, ankle };
  });
  const sleeve = new Model();
  sleeve.oval([.062,.088,.069],[-.012,-.056,0],silk);
  sleeve.drum(.054,.076,.149,[0,-.158,-.01],silk,12,[.15,0,0]);
  sleeve.drum(.077,.077,.02,[0,-.232,-.021],plum,12,[.15,0,0]);
  sleeve.oval([.031,.045,.033],[0,-.259,-.034],skin);
  const arm = piece(sleeve,body,-.13,.644,0);
  const grip = new Model();
  grip.bar([.115,.64,0],[.17,.511,.018],.062,silk);
  grip.bar([.165,.504,.018],[.213,.613,-.119],.065,silk);
  grip.bar([.205,.595,-.093],[.215,.617,-.125],.066,plum);
  grip.oval([.039,.043,.04],[.227,.636,-.144],skin);
  piece(grip,body);
  const parasol = new Model();
  parasol.drum(.012,.013,.839,[0,.307,0],0x623e2b,10);
  parasol.drum(.019,.018,.15,[0,-.045,0],gold,10);
  const count = 28;
  const tip = (i: number, r: number, y: number): [number,number,number] => [Math.sin(i*tau/count)*r,y,Math.cos(i*tau/count)*r];
  for (let i=0; i<count; i++) {
    const a = tip(i,.548,.496), b = tip(i+1,.548,.496);
    const middle = tip(i,.348,.608), next = tip(i+1,.348,.608);
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([0,.682,0, ...middle,...next, ...middle,...a,...b, ...b,...next,...middle],3));
    parasol.add(g,i%2 ? 0x990963 : 0x850655,[0,0,0]);
    parasol.bar([0,.685,0],middle,.0035,0xd36d92);
    parasol.bar(middle,a,.0035,0xd36d92);
    parasol.bar(a,b,.006,gold);
    if (i%2===0) parasol.bar([0,.382,0],middle,.005,gold);
  }
  parasol.drum(.019,.04,.069,[0,.705,0],gold,12);
  const umbrella = piece(parasol,body,.227,.636,-.144);
  umbrella.rotation.order = 'ZXY';
  umbrella.rotation.z = -.265;
  const scarf = new Model();
  scarf.box([.058,.014,.303],[0,0,.147],plum);
  scarf.box([.06,.014,.024],[0,0,.278],gold);
  const ribbon = piece(scarf,body,-.08,.656,.09);
  ribbon.rotation.y = -.53;
  const shadow = new T.Mesh(new T.CircleGeometry(.227,32), new T.MeshBasicMaterial({color:0x331d34,transparent:true,opacity:.25,depthWrite:false}));
  shadow.rotation.x = -Math.PI/2;
  shadow.position.y = .009;
  shadow.scale.y = .64;
  group.add(shadow);
  scene.add(group);
  let step = 0;
  let weight = 0;
  return {
    group,
    animate(time: number, distance: number, dt: number, reduced: boolean) {
      step += distance * 7.3;
      weight = T.MathUtils.damp(weight, distance > .0001 ? 1 : 0, 15, dt);
      const swing = weight * Math.sin(step);
      for (let i=0; i<2; i++) {
        const phase = step + i*Math.PI;
        legs[i].joint.rotation.x = weight * (.56*Math.sin(phase) + .14);
        legs[i].ankle.rotation.x = -weight * (.1 + .65*Math.max(0,Math.cos(phase)));
      }
      body.position.y = .024*weight*Math.cos(2*step) + (reduced ? 0 : .006*Math.sin(time*2.2));
      body.rotation.y = swing*.074;
      body.rotation.x = -weight*.055;
      arm.rotation.x = -.52*swing + .11;
      ribbon.rotation.x = .97 - weight*.64 + .085*Math.sin(time*3.2);
      umbrella.rotation.x = .16 + .04*swing;
      umbrella.rotation.z = -.265 + .026*Math.sin(time*1.6);
    },
  };
}
