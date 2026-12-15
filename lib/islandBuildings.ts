import * as T from 'three';
import type { SiteId } from './island';
import { Model, type XYZ } from './islandShapes';
import { blossom } from './islandPlants';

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
  for (const side of [-1,1]) {
    m.box([.018,.483,.014],[x+side*.143,y+.32,z+.124],frame);
    m.box([.104,.037,.022],[x-.269,y+.393+side*.228,z+.14],brass);
  }
  m.soft([.33,.084,.048],[x,y+.395,z+.155],brass,.019);
  m.box([.255,.028,.016],[x,y+.399,z+.177],cocoa);
  m.drum(.067,.067,.022,[x+.222,y+.535,z+.144],frame,18,flat);
  m.oval([.049,.049,.056],[x+.22,y+.535,z+.172],amber,2);
  m.soft([.94,.106,.39],[x,y-.012,z+.19],cream,.042);
}

function awning(m: Model, y: number, z: number, width: number, color: number) {
  const segment = width/11;
  const fabric=new T.Shape();
  fabric.moveTo(-.044,.166);
  fabric.quadraticCurveTo(.124,-.046,.445,-.062);
  fabric.lineTo(.445,-.122);
  fabric.quadraticCurveTo(.107,-.104,-.044,.099);
  fabric.closePath();
  for (let i=-5; i<=5; i++) {
    const c = i%2 ? color : cream;
    m.add(new T.ExtrudeGeometry(fabric,{depth:segment-.012,curveSegments:7,bevelThickness:.006,bevelSize:.007,bevelSegments:1}),c,[(i+.5)*segment-.006,y,z],[0,-Math.PI/2,0]);
    m.oval([segment*.505,.119,.037],[i*segment,y-.122,z+.421],c,2);
  }
  for (const side of [-1,1]) {
    const x=side*(width/2-.04);
    m.bar([x,y-.32,z],[x,y-.137,z+.386],.019,brass,7);
  }
}

function planter(m: Model, x: number, y: number, z: number) {
  m.drum(.155,.106,.218,[x,y+.109,z],0xd8784d,16);
  m.drum(.17,.17,.058,[x,y+.203,z],0xffb273,16);
  for (let i=-1;i<=1;i++) {
    const h = y+.348-.044*i*i;
    m.oval([.093,.136,.097],[x+i*.096,h,z],i ? 0x318461 : 0x75b746,1,[0,0,-i*.62]);
    blossom(m,[x+i*.117,h+.083,z+.081],.086,i ? 0xff7772 : 0xfff2af,[i*.31,.43,.86]);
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

function backWindows(m: Model, z: number, y: number, frame: number) {
  for (const x of [-.45,.45]) {
    m.arch(.596,.734,.046,[x,y,z],frame,Math.PI);
    m.arch(.496,.64,.03,[x,y+.043,z-.049],glass,Math.PI);
    m.box([.036,.63,.029],[x,y+.36,z-.088],cream);
    m.box([.509,.033,.027],[x,y+.396,z-.088],cream);
    m.soft([.71,.091,.221],[x,y,z-.075],oak,.033);
    for (const side of [-1,1]) {
      m.oval([.145,.12,.105],[x+side*.119,y+.111,z-.133],[pine,0x91c74d],1);
      blossom(m,[x+side*.105,y+.176,z-.215],.082,0xff9467,[0,.4,-1]);
    }
  }
}

function bookCover(m: Model, side: number, pitch: number) {
  const tilt: XYZ=[0,0,-side*pitch];
  const c=Math.cos(pitch), s=Math.sin(pitch);
  const at=(u: number,v: number,h=.075): XYZ=>[side*(.838+u*c+h*s),2.756-u*s+h*c,v];
  m.soft([2.424,.14,2.39],at(0,0,0),teal,.066,tilt);
  m.soft([.056,.03,2.32],at(-.95,0),pine,.015,tilt);
  const gilt=0xffcd6a;
  for (const end of [-1,1]) {
    m.box([1.821,.012,.018],at(.119,end*1.014),gilt,tilt);
    m.box([.018,.012,2.04],at(.12+end*.91,0),gilt,tilt);
    m.curve([at(.812,end*1.014),at(.87,end*.874),at(1.03,end*.798)],.01,gilt,7,5);
    m.oval([.041,.02,.041],at(.947,end*.934),brass,1,tilt);
    m.box([.205,.036,.155],at(1.079,end*1.084),brass,tilt);
  }
  const line=(points: XYZ[])=>{ for (let j=1;j<points.length;j++) m.bar(points[j-1],points[j],.014,gilt,6); };
  for (const [u,v,r] of [[.12,.325,.29],[.17,.027,.235]]) {
    line([at(u+r,v+r*.49),at(u-r,v),at(u+r,v-r*.49),at(u+r,v+r*.49)]);
    line([at(u+r,v),at(u+r+.106,v)]);
  }
  m.oval([.069,.021,.069],at(-.112,.096),0xa4edcd,2,tilt);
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
      for (const offset of [-.04,.012,.058]) {
        m.box([2.164,.012,.016],[side*(.833+offset*.695),2.595+offset*.72,f*1.106],0xcfa765,tilt);
      }
      m.soft([.16,.34,.206],[side*1.61,1.914,f*.932],brass,.026,tilt);
      m.oval([.038,.036,.04],[side*1.708,2.009,f*.937],amber,1);
    }
    bookCover(m,side,pitch);
    m.bar([side*1.624,1.831,-1.129],[side*1.624,1.831,1.129],.053,pine,12);
    m.curve([[side*1.585,1.824,-.794],[side*1.352,1.659,-.794],[side*1.31,1.386,-.794],[side*1.31,.354,-.794],[side*1.44,.254,-.794]],.039,brass,15);
    const x = side*.831;
    m.soft([.65,.904,.102],[x,.865,.946],cocoa,.042);
    for (let j=0;j<3;j++) {
      m.soft([.685,.043,.225],[x,.456+j*.28,1.008],oak,.02);
      let left=x-.293;
      for (let k=0;k<6;k++) {
        const n=(k+2*j+side+1)%6, w=[.068,.103,.077,.094,.111,.079][n];
        const h=.157+.072*Math.sin(n*3.99+j)**2, z=1.04+.008*Math.cos(n*3);
        const spine=left+w/2, bottom=.48+j*.28;
        m.box([w,h,.118],[spine,bottom+h/2,z],[0x78d4b1,coral,amber,cream,blue,0xf89a6e][n]);
        m.box([w*.81,.006,.09],[spine,bottom+h,z],cream);
        if (n%3!==2) for (const dy of [.034,h-.036]) m.box([w*.88,.009,.009],[spine,bottom+dy,z+.061],n===3?brass:cream);
        left+=w+.009;
      }
    }
    planter(m,side*1.244,.227,1.065);
    m.bar([side*1.194,1.695,1.255],[side*1.194,1.417,1.255],.024,cocoa);
    m.oval([.093,.114,.093],[side*1.194,1.349,1.255],0xffe090,2);
    m.drum(.056,.103,.091,[side*1.194,1.463,1.255],pine,18);
  }
  m.bar([0,3.526,-1.201],[0,3.526,1.201],.126,pine,24);
  for (const end of [-1,1]) m.bar([0,3.526,end*.732],[0,3.526,end*.822],.133,brass,20);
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
  backWindows(m,-.909,.638,teal);
  awning(m,1.625,.943,2.38,coral);
  const bookmark = new T.Shape();
  bookmark.moveTo(0,0);
  bookmark.lineTo(.212,0);
  bookmark.lineTo(.212,-.521);
  bookmark.lineTo(.106,-.412);
  bookmark.lineTo(0,-.521);
  bookmark.closePath();
  m.add(new T.ExtrudeGeometry(bookmark,{depth:.035,bevelEnabled:false}),coral,[.771,2.672,1.156],[0,0,-.11]);
  m.oval([.048,.048,.017],[.891,2.543,1.19],amber,2);
  for (const side of [-1,1]) {
    const vine = new T.CatmullRomCurve3([new T.Vector3(side*1.631,1.831,1.076),new T.Vector3(side*1.273,1.702,1.15),new T.Vector3(side*1.319,1.173,1.09),new T.Vector3(side*1.238,.857,1.103)]);
    m.add(new T.TubeGeometry(vine,14,.016,6),pine,[0,0,0]);
    for (let j=0;j<9;j++) {
      const p = vine.getPointAt(j/9), s = j%2?1:-1;
      m.oval([.093,.043,.054],[p.x+s*.061,p.y,p.z],[pine,0x85c14f],1,[0,0,s*.59]);
      if (j%3===1) blossom(m,[p.x,p.y,p.z+.051],.063,cream);
    }
  }
}

function observatory(m: Model) {
  m.drum(1.22,1.362,.215,[0,.108,0],0x6b89b7,44);
  m.drum(1.111,1.145,1.52,[0,.959,0],cream,48);
  m.drum(1.166,1.166,.161,[0,.286,0],0x7ab6de,48);
  m.drum(1.278,1.278,.184,[0,1.744,0],navy,48);
  m.drum(1.291,1.291,.052,[0,1.788,0],amber,48);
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
  for (let i=0;i<40;i++) {
    const a = i*Math.PI/20;
    m.box([.021,i%5?.044:.091,.021],[Math.sin(a)*1.053,2.35,Math.cos(a)*1.053],i%5?cream:amber,[0,a,0]);
    if (i%4!==0) continue;
    const h = i%8?.38:.612, r = Math.sqrt(1.018**2-h*h);
    const center: XYZ = [Math.sin(a)*r,2.373+h,Math.cos(a)*r];
    m.oval([.026,.102,.026],center,amber,1,[0,a,0]);
    m.oval([.067,.024,.028],center,amber,1,[0,a,0]);
  }
  const scope = (t: number): XYZ => [t*.812,2.684+t*.983,t*1.212];
  m.bar(scope(0),scope(.66),.263,navy,30);
  m.bar(scope(.554),scope(.904),.28,cream,30);
  for (const t of [.559,.65,.844]) m.bar(scope(t),scope(t+.02),.294,t===.65?blue:brass,32);
  m.bar(scope(.865),scope(.98),.322,amber,32);
  m.bar(scope(.976),scope(1),.269,navy,32);
  const lens = new T.SphereGeometry(1,28,14).scale(.221,.221,.055);
  lens.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(.812,.983,1.212).normalize()));
  m.add(lens,[0x28458b,0x55cbea],scope(1));
  m.oval([.052,.052,.046],[.746,3.784,1.235],0xe4fbff,2);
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
  for (const x of [-.74,.74]) {
    m.drum(.133,.108,.022,[x,.623,1.144],cream,18);
    m.drum(.088,.058,.138,[x,.701,1.133],cream,18);
    m.drum(.073,.073,.015,[x,.767,1.133],cocoa,18);
    m.ring(.043,.014,[x+.086,.712,1.133],cream);
    m.oval([.024,.028,.014],[x,.704,1.208],oak,1,[0,0,-.44]);
  }
  m.soft([.728,.042,.26],[0,.633,1.133],cream,.021);
  for (const x of [-.198,.184]) {
    for (let j=-2;j<=2;j++) {
      const h = .092-.013*j*j;
      m.oval([.058,h,h*1.17],[x+j*.061,.674+.004*h,1.119+j*j*.022],[0xb35822,0xffbd50],2,[0,-j*.34,0]);
    }
  }
  for (const x of [-.656,.656]) {
    m.bar([x,1.284,1.039],[x,1.001,1.039],.009,cocoa);
    m.oval([.048,.059,.048],[x,.95,1.043],porthole,2);
    m.drum(.036,.093,.075,[x,1.014,1.043],pine,16);
  }
  backWindows(m,-.883,.416,cocoa);
  for (const side of [-1,1]) {
    m.drum(.071,.126,.296,[side*.338,.148,1.423],oak,18);
    m.soft([.343,.107,.314],[side*.338,.335,1.423],coral,.051);
    planter(m,side*1.185,.145,1.046);
  }
  sideWindows(m,1.204,.335,cocoa);
  m.oval([.717,.097,.614],[0,1.656,0],cream,4);
  m.drum(.498,.341,.519,[0,1.962,0],cream,36);
  m.ring(.494,.047,[0,2.21,0],cream,flat);
  m.drum(.453,.453,.018,[0,2.204,0],oak,36);
  for (let i=0;i<4;i++) {
    for (const side of [-1,1]) m.oval([.151-i*.019,.009,.069],[side*(.104-.013*i),2.214,-.18+i*.12],cream,2,[0,side*.47,0]);
  }
  m.bar([0,2.215,-.29],[0,2.215,.29],.016,cream);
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
    m.ring(.349,.022,pos(.649),amber,[0,a,0]);
    for (let hour=0;hour<12;hour++) {
      const angle = hour*Math.PI/6, dx = .281*Math.sin(angle);
      const point = pos(.664);
      point[0] += dx*Math.cos(a);
      point[1] += .281*Math.cos(angle);
      point[2] -= dx*Math.sin(a);
      m.box([.025,hour%3?.041:.069,.016],point,hour%3?brass:coral,[0,a,-angle]);
    }
    m.bar(pos(.681),[Math.sin(a)*.681,2.353,Math.cos(a)*.681],.029,navy);
    m.bar(pos(.681),[Math.sin(a)*.681+Math.cos(a)*.177,2.039,Math.cos(a)*.681-Math.sin(a)*.177],.029,navy);
    m.oval([.05,.05,.05],pos(.687),coral);
  }
  sideWindows(m,1.004,.361,coral);
  backWindows(m,-.876,.38,coral);
  for (const side of [-1,1]) {
    m.bar([side*.936,.296,.814],[side*.936,1.241,.814],.058,coral);
    m.bar([side*.865,1.122,.914],[side*.865,1.262,.914],.034,brass);
    for (let i=0;i<5;i++) m.box([.044,.066,.022],[.457+side*(.023+.073*i),.562,1.004],i%2?blue:coral,[0,0,-.34]);
  }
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
