// Wspólne narzędzia do brył oraz otoczenie: drzewa, skały, kapliczka, watra.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
let seed=20261217;
export const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const jitter=(g,a)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=k=>{const s=Math.sin(Math.round(x*99)*12.9+Math.round(y*99)*78.2+Math.round(z*99)*37.7+k)*43758.5;return(s-Math.floor(s)-.5)*a};p.setXYZ(i,x+h(1),y+h(2),z+h(3))}return g};
// p(bryła, kolor, [x,y,z], [obroty], skala, kolor górą)
export function p(g,c,pos=[0,0,0],rot=[0,0,0],s=1,top){
  g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');
  const k=new T.Color(c),k2=new T.Color(top||c),a=g.attributes.position,n=a.count,col=new Float32Array(n*3);
  g.computeBoundingBox();const{min,max}=g.boundingBox,t=new T.Color();
  for(let i=0;i<n;i++){t.copy(k).lerp(k2,(a.getY(i)-min.y)/(max.y-min.y||1));col.set([t.r,t.g,t.b],i*3)}
  g.setAttribute('color',new T.BufferAttribute(col,3));
  const m=new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s));
  return g.applyMatrix4(m);
}
export const join=l=>{const g=mergeGeometries(l);g.computeVertexNormals();return g};
const cone=(r,h,n=6)=>new T.ConeGeometry(r,h,n),cyl=(a,b,h,n=7)=>new T.CylinderGeometry(a,b,h,n),box=(x,y,z)=>new T.BoxGeometry(x,y,z),ball=(r,w=8,h=6)=>new T.SphereGeometry(r,w,h),ico=(r,d=0)=>new T.IcosahedronGeometry(r,d);
// --- otoczenie
const R6=()=>rnd()*6.28;
export const props={
  fir:()=>join([p(cyl(.13,.2,1),'#2e2018',[0,.5,0]),...[[1.25,1.5,1.35],[1.05,1.4,2.2],[.8,1.3,3],[.5,1.2,3.75]].map(([r,h,y],i)=>p(jitter(cone(r,h,9),.16),['#16231f','#1b2b25','#22352c','#2b4034'][i],[0,y,0],[0,R6(),0],1,['#263b30','#2c4436','#36503d','#476449'][i]))]),
  beech:()=>join([p(cyl(.1,.2,1.9),'#4b4340',[0,.95,0]),p(cyl(.05,.09,1),'#4b4340',[.28,1.75,0],[0,0,-.7]),p(cyl(.05,.09,1),'#4b4340',[-.28,1.7,.1],[0,0,.75]),...[[0,3.1,0,.8],[.8,2.6,.2,.62],[-.75,2.5,-.15,.66],[.15,2.65,-.75,.6],[-.1,2.35,.72,.56],[.55,3.05,-.45,.5],[-.5,3.05,.4,.52],[.6,2.2,.62,.42],[-.65,2.1,.5,.4]].map(([x,y,z,s],i)=>p(jitter(ico(s,1),.34*s),'#3f2015',[x,y,z],[0,0,0],1,['#93502a','#a8622e','#7c3f23'][i%3]))]),
  dead:()=>join([p(cyl(.07,.2,2.4),'#4d4645',[0,1.2,0],[.05,0,.06]),...[[.7,2.1,.8],[-.6,1.8,.9],[.4,2.5,.6],[-.4,2.45,.55]].map(([z,y,h],i)=>p(cyl(.02,.06,h*1.2),'#625a56',[-Math.sin(z)*.5,y+.2,(i%2-.5)*.3],[0,0,z]))]),
  rock:()=>join([p(jitter(ico(.8,1),.3),'#34343c',[0,.25,0],[0,0,0],[1.1,.85,1],'#63646d')]),
  grass:()=>join([...Array(7)].map((_,i)=>{const a=i*.9,r=.05+.16*rnd();return p(cone(.028,.4+rnd()*.35,3),'#3d3a22',[Math.cos(a)*r,.22,Math.sin(a)*r],[Math.sin(a)*.3,0,-Math.cos(a)*.3],1,i%3?'#a58a45':'#c9a95a')})),
  fern:()=>join([...Array(6)].map((_,i)=>p(cone(.1,.7,3),'#2b3521',[Math.cos(i*1.05)*.26,.2,Math.sin(i*1.05)*.26],[Math.sin(i*1.05)*1.05,0,-Math.cos(i*1.05)*1.05],[1,1,.4],i%2?'#8a4f26':'#57633a'))),
  stone:()=>join([p(jitter(ico(.22,0),.08),'#4a4a52',[0,.05,0],[0,0,0],[1,.6,1],'#7a7a80')]),
  cross:()=>join([p(box(.13,1.7,.13),'#3b2a20',[0,.8,0],[.05,0,.07]),p(box(.85,.11,.11),'#453124',[0,1.25,0],[.05,0,.07]),p(jitter(ico(.5,0),.1),'#3a3230',[0,0,.5],[0,0,0],[.8,.3,1.3])]),
  thorn:()=>join([...Array(7)].map((_,i)=>p(cone(.14,2+rnd()*1.2,5),'#1c1216',[(i-3)*.28,.9,(i%2-.5)*.4],[(rnd()-.5)*.7,0,(rnd()-.5)*1.1],1,'#6c2a22'))),
  root:()=>join([...Array(5)].map((_,i)=>p(jitter(cone(.2,1.9,5),.06),'#2c2018',[Math.cos(i*1.26)*.55,.7,Math.sin(i*1.26)*.55],[Math.sin(i*1.26)*-.35,0,Math.cos(i*1.26)*.35],1,'#8b6a3f'))),
  shrine:()=>join([p(jitter(cyl(.6,.75,.35,8),.08),'#55555c',[0,.12,0]),p(cyl(.1,.13,1.5),'#59402a',[0,1,0]),p(box(.8,.9,.1),'#5b3b25',[0,2.05,-.22]),p(box(.1,.9,.55),'#6b4528',[.4,2.05,0]),p(box(.1,.9,.55),'#6b4528',[-.4,2.05,0]),p(box(.9,.1,.6),'#6b4528',[0,1.6,0]),p(cone(.85,.65,4),'#2e1d17',[0,2.8,0],[0,Math.PI/4,0]),p(box(.06,.6,.06),'#e0bd80',[0,3.35,0]),p(box(.34,.06,.06),'#e0bd80',[0,3.42,0]),p(cone(.13,.45,7),'#9b8c78',[0,1.88,.02]),p(ball(.08,6,5),'#d3c1a0',[0,2.14,.02]),...[-.26,.26].map(x=>p(cyl(.035,.04,.2,6),'#e9ddc0',[x,1.75,.1]))]),
  watra:()=>join([...Array(9)].map((_,i)=>p(jitter(ico(.22,0),.07),'#45454d',[Math.cos(i*.7)*.95,.1,Math.sin(i*.7)*.95],[0,0,0],1,'#6f6f76')).concat([...Array(6)].map((_,i)=>p(cyl(.07,.09,1.35,6),'#221711',[Math.cos(i*1.05)*.26,.5,Math.sin(i*1.05)*.26],[Math.sin(i*1.05)*-.55,0,Math.cos(i*1.05)*.55],1,'#4d3322')))),
  hut:()=>join([...[-1,1].map(d=>p(box(3.2,.12,2.3),'#2b211c',[0,1.15,d*.75],[d*.85,0,0],1,'#4d3a2c')),p(box(2.9,1.2,.1),'#2a1d16',[0,.6,-.6]),p(box(.1,1.6,1.9),'#33241b',[-1.4,.8,0]),...[-1.5,1.5].map(x=>p(cyl(.06,.08,2.6),'#4d3828',[x,1.2,0],[0,0,x*.03]))]),
  fence:()=>join([...[-1,0,1].map(i=>p(cyl(.05,.07,1.1,5),'#3f2e22',[i*.9,.5,0],[0,0,rnd()*.3-.15])),p(cyl(.035,.04,2.2,5),'#4b3729',[0,.75,.05],[0,0,1.52]),p(cyl(.035,.04,2.1,5),'#443125',[0,.4,-.05],[0,0,1.62])])
};
