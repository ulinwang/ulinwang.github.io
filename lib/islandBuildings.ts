import * as T from 'three';
import type { SiteId } from './island';
import { Model, type XYZ } from './islandShapes';

const cream = 0xfff4d5, amber = 0xffbf46, oak = 0xad633d, cocoa = 0x673e38;
const teal = 0x258e83, pine = 0x13575e, blue = 0x4974be, navy = 0x214069, coral = 0xe55741;
const glass = 0x589099, brass = 0xe69d37, porthole = 0xffdb89, skylight = 0xffcf70;
const warmLight = new T.Color(0xffbd5c).multiplyScalar(3.6);
const evening = new Map([[glass,warmLight],[porthole,warmLight],[skylight,warmLight]]);
const flat: XYZ = [Math.PI/2,0,0];

function doorway(m: Model, x: number, y: number, z: number, frame: number, door: number) {
  m.arch(.77,1.26,.08,[x,y,z],frame);
  m.arch(.62,1.18,.04,[x,y,z+.082],door);
  m.drum(.192,.192,.032,[x,y+.854,z+.146],frame,32,flat);
  m.drum(.149,.149,.027,[x,y+.854,z+.161],porthole,32,flat);
  m.box([.31,.029,.031],[x,y+.854,z+.174],frame);
  m.box([.028,.31,.031],[x,y+.854,z+.175],frame);
  m.soft([.33,.084,.048],[x,y+.395,z+.155],frame,.019);
  m.oval([.049,.049,.056],[x+.22,y+.535,z+.172],amber,2);
  m.soft([.94,.106,.39],[x,y-.012,z+.19],cream,.042);
}

function awning(m: Model, y: number, z: number, width: number, color: number) {
  const segment = width/11;
  for (let i=-5; i<=5; i++) {
    const c = i%2 ? color : cream;
    m.soft([segment+.008,.1,.53],[i*segment,y,z+.2],c,.032,[.43,0,0]);
    m.oval([segment*.51,.125,.054],[i*segment,y-.112,z+.432],c,2);
  }
}

function planter(m: Model, x: number, y: number, z: number) {
  m.drum(.155,.106,.218,[x,y+.109,z],0xd8784d,16);
  m.drum(.17,.17,.058,[x,y+.203,z],0xffb273,16);
  for (let i=-1;i<=1;i++) {
    const h = y+.348-.044*i*i;
    m.oval([.093,.136,.097],[x+i*.096,h,z],i ? 0x318461 : 0x75b746,1,[0,0,-i*.62]);
    m.oval([.054,.052,.054],[x+i*.117,h+.085,z+.046],i ? 0xff8780 : amber);
  }
}

function sideWindows(m: Model, w: number, y: number, frame: number) {
  for (const side of [-1,1]) {
    const a = side*Math.PI/2;
    for (const z of [-.376,.376]) {
      m.arch(.51,.855,.058,[side*(w-.018),y,z],frame,a);
      m.arch(.409,.743,.032,[side*(w+.043),y+.06,z],glass,a);
      m.box([.04,.71,.038],[side*(w+.092),y+.42,z],cream);
      m.box([.04,.042,.432],[side*(w+.092),y+.455,z],cream);
      m.soft([.212,.085,.625],[side*(w+.049),y,z],oak,.027);
    }
  }
}

function library(m: Model) {
  m.soft([2.95,.18,2.35],[0,.09,.092],oak,.083);
  m.soft([2.86,.087,2.32],[0,.19,.093],0xffcb89,.04);
  m.soft([2.52,1.71,1.84],[0,1.052,0],0xffd18c,.115);
  m.soft([2.59,.22,1.917],[0,.33,0],0xe7955c,.066);
  const gable = new T.Shape();
  gable.moveTo(-1.25,1.715);
  gable.lineTo(0,3.219);
  gable.lineTo(1.25,1.715);
  gable.closePath();
  m.add(new T.ExtrudeGeometry(gable,{depth:1.737,bevelSize:.045,bevelThickness:.042,bevelSegments:3}),0xffd18c,[0,0,-.868]);
  const pitch = .768;
  for (const side of [-1,1]) {
    const tilt: XYZ = [0,0,-side*pitch];
    m.soft([2.286,.105,2.28],[side*.784,2.486,0],pine,.045,tilt);
    m.soft([2.235,.19,2.215],[side*.833,2.595,0],cream,.062,tilt);
    for (const f of [-1,1]) {
      m.box([2.173,.018,.022],[side*.833,2.596,f*1.106],0xd3aa70,tilt);
      m.box([.098,.29,.242],[side*1.608,1.889,f*.754],brass,tilt);
    }
    m.soft([2.424,.14,2.39],[side*.838,2.756,0],teal,.066,tilt);
    for (let j=-3;j<=3;j++) m.soft([2.36,.043,.07],[side*.902,2.804,j*.31],0x3bad96,.021,tilt);
    const x = side*.831;
    m.soft([.65,.904,.102],[x,.865,.946],cocoa,.042);
    for (let j=0;j<3;j++) {
      m.soft([.685,.043,.225],[x,.456+j*.28,1.008],oak,.02);
      for (let k=0;k<6;k++) {
        const h = .171+.07*Math.sin(k*3.99+j)**2;
        const spine = x+(k-2.5)*.093;
        m.box([.081,h,.123],[spine,.48+j*.28+h/2,1.036],[0x78d4b1,coral,amber,cream,blue,0xf89a6e][(j*2+k)%6]);
        if (k%2) m.box([.075,.015,.012],[spine,.52+j*.28,1.098],cream);
      }
    }
    planter(m,side*1.244,.227,1.065);
    m.bar([side*1.194,1.695,1.255],[side*1.194,1.417,1.255],.024,cocoa);
    m.oval([.093,.114,.093],[side*1.194,1.349,1.255],0xffe090,2);
    m.drum(.056,.103,.091,[side*1.194,1.463,1.255],pine,18);
  }
  m.bar([0,3.526,-1.201],[0,3.526,1.201],.126,pine,24);
  m.oval([.128,.128,.069],[0,3.526,1.212],amber,3);
  m.soft([.409,.982,.409],[.954,2.874,-.492],0xd6754b,.062);
  m.soft([.485,.159,.481],[.954,3.348,-.492],0xffac6b,.049);
  m.soft([.32,.023,.304],[.954,3.432,-.492],cocoa,.011);
  for (const h of [2.976,3.142]) m.soft([.415,.038,.424],[.954,h,-.492],0xf59861,.018);
  for (const sign of [-1,1]) {
    m.drum(.393,.393,.116,[0,2.242,sign*.966],pine,48,flat);
    m.ring(.39,.04,[0,2.242,sign*1.035],amber);
    for (const side of [-1,1]) {
      m.soft([.232,.313,.043],[side*.125,2.235,sign*1.044],cream,.021,[0,0,side*.19]);
      m.box([.15,.023,.024],[side*.127,2.282,sign*1.067],teal,[0,0,side*.19]);
      m.box([.128,.023,.024],[side*.129,2.212,sign*1.067],teal,[0,0,side*.19]);
    }
  }
  doorway(m,0,.225,.911,cocoa,teal);
  m.soft([1.165,.117,.36],[0,.083,1.337],0xeaa360,.037);
  sideWindows(m,1.26,.485,cream);
  awning(m,1.625,.943,2.38,coral);
}

function observatory(m: Model) {
  m.drum(1.22,1.362,.215,[0,.108,0],0x6b89b7,44);
  m.drum(1.111,1.145,1.52,[0,.959,0],cream,48);
  m.drum(1.166,1.166,.161,[0,.286,0],0x7ab6de,48);
  m.drum(1.278,1.278,.184,[0,1.744,0],navy,48);
  m.drum(1.278,1.278,.052,[0,1.788,0],amber,48);
  m.drum(.98,1.012,.51,[0,2.069,0],0x95cbe2,48);
  for (let i=0;i<16;i++) {
    const a = i*Math.PI/8;
    const p = (radius: number, y: number): XYZ => [Math.sin(a)*radius,y,Math.cos(a)*radius];
    if (i%2===0 && i) {
      m.arch(.39,.756,.061,p(1.114,.65),blue,a);
      m.arch(.292,.652,.042,p(1.179,.693),skylight,a);
      m.box([.313,.042,.03],p(1.241,1.043),navy,[0,a,0]);
    }
    m.bar(p(1.19,1.83),p(1.19,2.149),.022,navy);
    if (i%2===1) m.oval([.052,.052,.052],p(1.19,2.165),amber);
  }
  m.ring(1.19,.032,[0,2.149,0],brass,flat);
  m.drum(1.052,1.052,.114,[0,2.355,0],navy,48);
  m.add(new T.SphereGeometry(1.018,40,20,0,2*Math.PI,0,Math.PI/2),blue,[0,2.373,0]);
  for (let i=0;i<5;i++) m.add(new T.TorusGeometry(1.017,.024,8,36,Math.PI),0x85c1ed,[0,2.372,0],[0,i*Math.PI/5,0]);
  m.oval([.098,.11,.098],[0,3.394,0],amber,2);
  m.bar([0,2.684,0],[.751,3.591,1.12],.263,navy,30);
  m.bar([.438,3.213,.655],[.714,3.55,1.065],.28,cream,30);
  m.bar([.695,3.524,1.034],[.795,3.647,1.185],.322,amber,32);
  m.bar([.791,3.64,1.182],[.812,3.667,1.212],.245,navy,32);
  m.oval([.062,.051,.054],[.732,3.773,1.212],0x9ff5ff,2);
  doorway(m,0,.181,1.111,navy,blue);
  for (const side of [-1,1]) planter(m,side*.617,.156,1.044);
}

function cafe(m: Model) {
  m.soft([2.841,.154,2.222],[0,.077,.169],oak,.075);
  m.soft([2.408,1.239,1.78],[0,.744,0],0xffc15a,.143);
  m.soft([2.655,.222,2.019],[0,1.372,0],cocoa,.106);
  m.soft([2.696,.234,2.055],[0,1.499,0],0xfe9c39,.115);
  m.soft([1.937,.736,.142],[0,.813,.886],cocoa,.055);
  m.soft([1.793,.526,.112],[0,.83,.964],glass,.045);
  for (const x of [-.451,.451]) m.box([.047,.615,.15],[x,.815,.983],cream);
  awning(m,1.335,.941,2.382,amber);
  m.soft([2.191,.108,.408],[0,.558,1.102],0xf4af73,.052);
  for (const x of [-.564,0,.564]) {
    m.drum(.088,.058,.138,[x,.673,1.13],cream,18);
    m.drum(.073,.073,.015,[x,.741,1.13],cocoa,18);
    m.ring(.043,.014,[x+.086,.692,1.13],cream);
  }
  for (const side of [-1,1]) {
    m.drum(.071,.126,.296,[side*.338,.148,1.423],oak,18);
    m.soft([.343,.107,.314],[side*.338,.335,1.423],coral,.051);
    planter(m,side*1.185,.145,1.046);
  }
  sideWindows(m,1.204,.335,cocoa);
  m.oval([.717,.097,.614],[0,1.656,0],cream,4);
  m.drum(.498,.341,.519,[0,1.962,0],cream,36);
  m.ring(.494,.047,[0,2.21,0],cream,flat);
  m.drum(.453,.453,.018,[0,2.204,0],cocoa,36);
  m.ring(.214,.066,[.49,1.989,0],cream);
  m.oval([.129,.173,.054],[0,1.972,.421],oak,3,[-.29,0,-.36]);
  m.bar([-.048,1.834,.43],[.048,2.103,.51],.019,cream);
}

function postOffice(m: Model) {
  m.soft([2.217,.181,1.975],[0,.096,0],oak,.084);
  m.soft([2.008,1.26,1.761],[0,.766,0],0xffd5ad,.124);
  m.soft([2.314,.304,2.065],[0,1.402,0],coral,.135);
  m.soft([2.014,.116,1.865],[0,1.584,0],0xff9063);
  m.soft([1.168,1.115,1.168],[0,2.13,0],cream,.108);
  m.soft([1.362,.155,1.351],[0,2.665,0],coral,.071);
  m.add(new T.SphereGeometry(.638,32,16,0,Math.PI*2,0,Math.PI/2),coral,[0,2.678,0]);
  m.oval([.107,.134,.107],[0,3.32,0],amber,3);
  for (let i=0;i<4;i++) {
    const a = i*Math.PI/2;
    const pos = (r: number): XYZ => [Math.sin(a)*r,2.107,Math.cos(a)*r];
    m.drum(.391,.391,.073,pos(.595),cocoa,32,[Math.PI/2,0,-a]);
    m.drum(.333,.333,.032,pos(.644),cream,32,[Math.PI/2,0,-a]);
    m.bar(pos(.681),[Math.sin(a)*.681,2.353,Math.cos(a)*.681],.029,navy);
    m.bar(pos(.681),[Math.sin(a)*.681+Math.cos(a)*.177,2.039,Math.cos(a)*.681-Math.sin(a)*.177],.029,navy);
    m.oval([.05,.05,.05],pos(.687),coral);
  }
  sideWindows(m,1.004,.361,coral);
  doorway(m,-.45,.15,.876,cocoa,coral);
  m.soft([.814,.584,.099],[.457,.805,.906],coral,.047);
  m.soft([.711,.475,.078],[.457,.808,.961],cream,.032);
  for (const side of [-1,1]) m.bar([.457+side*.341,1.032,1.009],[.457,.728,1.009],.024,coral);
  m.oval([.064,.064,.029],[.457,.754,1.035],coral,2);
  m.soft([.418,.813,.408],[1.177,.409,.777],coral,.108);
  m.drum(.236,.236,.456,[1.177,.744,.777],coral,24,flat);
  m.soft([.317,.072,.051],[1.177,.727,1.008],cocoa,.026);
  m.soft([.218,.108,.042],[1.177,.481,.978],cream,.02);
}

export function building(id: SiteId, dark: boolean) {
  const model = new Model(dark ? evening : undefined);
  const makers = { projects:library, intro:observatory, blog:cafe, about:postOffice };
  makers[id](model);
  return model;
}
