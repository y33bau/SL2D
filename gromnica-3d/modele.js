// Modele z prostych brył: postacie na stawach, drzewa, skały, kapliczka, watra.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
let seed=20261217;
export const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const jitter=(g,a)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=k=>{const s=Math.sin(Math.round(x*99)*12.9+Math.round(y*99)*78.2+Math.round(z*99)*37.7+k)*43758.5;return(s-Math.floor(s)-.5)*a};p.setXYZ(i,x+h(1),y+h(2),z+h(3))}return g};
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
// kępy futra na elipsoidzie, włosem w dół
function fur(n,[rx,ry,rz],[x,y,z],len,cols,w=.09,from=-.8,to=1){
  const l=[],up=new T.Vector3(0,1,0),q=new T.Quaternion(),e=new T.Euler();
  for(let i=0;i<n;i++){const v=from+(to-from)*(i+.5)/n,a=i*2.39996,r=Math.sqrt(Math.max(0,1-v*v)),d=new T.Vector3(Math.cos(a)*r,v,Math.sin(a)*r);
    const o=new T.Vector3(d.x,d.y*.4-.75,d.z).normalize();q.setFromUnitVectors(up,o);e.setFromQuaternion(q);
    const L=len*(.75+rnd()*.5);l.push(p(cone(w*(.8+rnd()*.5),L,4),cols[i%cols.length],[x+d.x*rx+o.x*L*.3,y+d.y*ry+o.y*L*.3,z+d.z*rz+o.z*L*.3],[e.x,e.y,e.z]))}
  return l;
}
const blade=()=>{const s=new T.Shape();s.moveTo(0,-.09);s.quadraticCurveTo(.2,-.1,.34,-.31);s.quadraticCurveTo(.48,0,.36,.3);s.quadraticCurveTo(.2,.1,0,.09);return new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false})};

// --- postacie: korpus, głowa, ręce, nogi; każda część obraca się w stawie
function rig(mat,{hip,body,head,armL,armR,legs,sh,neck,leg,tool}){
  const root=new T.Group(),B=new T.Group(),mk=(l,par,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);if(l){const m=new T.Mesh(join(l),mat);m.castShadow=true;g.add(m)}par.add(g);return g};
  root.add(B);B.position.y=hip;const bm=new T.Mesh(join(body),mat);bm.castShadow=true;B.add(bm);
  const r={root,body:B,head:mk(head,B,0,neck[1],neck[0]),aL:mk(armL,B,sh[0],sh[1],0),aR:mk(armR,B,-sh[0],sh[1],0),lL:mk(legs(),root,leg,hip,0),lR:mk(legs(),root,-leg,hip,0),hip};
  if(tool){r.tool=mk(tool.parts,r.aR,tool.at[0],tool.at[1],tool.at[2])}
  return r;
}
const eyes=(r,c,x,y,z,s)=>{const m=new T.MeshBasicMaterial({color:c,fog:false});for(const d of[-1,1]){const e=new T.Mesh(ball(s,6,4),m);e.position.set(d*x,y,z);r.head.add(e)}r.eyes=m};
export function kat(mat,glowMat){
  const G=['#85868c','#6a6b73','#9c9b9c','#5a5962'];
  const r=rig(mat,{hip:.82,sh:[.4,.56],neck:[.03,.8],leg:.16,
    body:[p(cyl(.3,.46,.72,10),'#37323a',[0,-.12,0],[0,0,0],1,'#4b444a'),p(cyl(.34,.3,.5,9),'#54494a',[0,.4,0]),p(cyl(.325,.325,.09,10),'#5c3b22',[0,.16,0]),p(box(.12,.12,.05),'#c39a51',[0,.16,.32]),
      ...fur(30,[.44,.2,.35],[0,.6,0],.34,G,.11,-.7,.9),...fur(16,[.42,.3,.4],[0,0,-.04],.36,G,.1,-.95,-.2),
      p(cone(.4,.95,7),'#7c1c1a',[0,.22,-.24],[.16,0,0],[1,1,.45],'#a52a22')],
    head:[p(ball(.27,9,7),'#9c2420',[0,.12,-.03],[0,0,0],[1,1.08,1.05],'#bb342a'),p(cone(.19,.4,7),'#a82a23',[0,.3,-.22],[-1.05,0,0]),p(new T.TorusGeometry(.215,.055,5,12),'#7f1a19',[0,.1,.13],[-.1,0,0],[1,1.12,1]),
      p(ball(.2,8,6),'#8d6234',[0,.1,.13],[0,0,0],[.95,1.1,.72],'#c0905a'),p(cone(.06,.15,4),'#6f4824',[0,.07,.3],[1.5,0,0]),p(cone(.065,.17,4),'#b08048',[.13,.32,.13],[0,0,-.25]),p(cone(.065,.17,4),'#b08048',[-.13,.32,.13],[0,0,.25]),
      p(box(.075,.03,.03),'#140b08',[.075,.13,.265],[0,0,.2]),p(box(.075,.03,.03),'#140b08',[-.075,.13,.265],[0,0,-.2]),
      p(cone(.14,.44,6),'#8f8d8a',[0,-.2,.16],[Math.PI-.12,0,0],[1,1,.65],'#c9c6bf')],
    armL:[p(cyl(.1,.085,.5),'#5b5054',[0,-.25,0]),p(ball(.09,6,5),'#4a2f20',[0,-.54,0]),
      p(cyl(.36,.36,.06,14),'#5d3d25',[.13,-.36,.03],[0,0,Math.PI/2],1,'#7b5331'),p(new T.TorusGeometry(.36,.035,5,16),'#8b8d93',[.13,-.36,.03],[0,Math.PI/2,0]),p(ball(.1,7,5),'#a5a7ad',[.17,-.36,.03],[0,0,0],[.6,1,1])],
    armR:[p(cyl(.1,.085,.5),'#5b5054',[0,-.25,0]),p(ball(.09,6,5),'#4a2f20',[0,-.54,0])],
    legs:()=>[p(cyl(.12,.1,.6),'#2c262b',[0,-.32,0]),p(box(.17,.2,.32),'#2b1c14',[0,-.71,.05])],
    tool:{at:[0,-.54,0],parts:[p(cyl(.03,.035,1.25,6),'#6b4526',[0,0,.32],[Math.PI/2,0,0]),p(blade(),'#8e949c',[0,-.06,.82],[0,-Math.PI/2,-Math.PI/2],1.15,'#dde1e6')]}});
  // latarnia z gromnicą: przy pasie albo uniesiona w lewej ręce
  const lan=()=>{const g=new T.Group(),m=new T.Mesh(join([p(cyl(.1,.12,.04,6),'#4a3722',[0,-.28,0]),p(cone(.13,.12,6),'#4a3722',[0,-.02,0]),...[0,1,2].map(i=>p(cyl(.012,.012,.24,4),'#6f5532',[Math.cos(i*2.1)*.1,-.16,Math.sin(i*2.1)*.1])),p(new T.TorusGeometry(.05,.012,4,8),'#8d6f43',[0,.08,0])]),mat);m.castShadow=false;const f=new T.Mesh(cone(.055,.17,6),glowMat);f.position.y=-.16;g.add(m,f);return g};
  r.belt=lan();r.belt.position.set(.3,.12,.22);r.body.add(r.belt);r.held=lan();r.held.position.set(0,-.6,.05);r.aL.add(r.held);
  return r;
}
export function bladnik(mat){const c=['#6f7c88','#525d6a','#8c969d'];const r=rig(mat,{hip:.95,sh:[.3,.6],neck:[.16,.78],leg:.12,
  body:[p(cyl(.2,.4,1.05,8),'#3a434f',[0,-.2,0],[0,0,0],1,'#69757f'),p(cyl(.27,.2,.5,8),'#69757f',[0,.45,.04],[.25,0,0]),...fur(18,[.32,.25,.3],[0,.55,0],.45,c,.09,-.8,.8),...fur(14,[.36,.2,.36],[0,-.5,0],.5,c,.1,-.6,.2)],
  head:[p(ball(.2,8,6),'#2a2f38',[0,.1,0],[0,0,0],[1,1.15,1],'#56606b'),p(cone(.19,.5,6),'#56606b',[0,.28,-.17],[-.9,0,0]),p(ball(.15,7,5),'#d8d4c4',[0,.06,.1],[0,0,0],[.85,1.2,.7]),p(box(.1,.07,.04),'#17120f',[0,-.06,.2])],
  armL:[p(cyl(.06,.045,.85),'#7f8a92',[0,-.42,0]),...[-1,0,1].map(i=>p(cone(.028,.34,4),'#d8d4c4',[i*.05,-1,.02],[Math.PI,0,i*.15]))],armR:[p(cyl(.06,.045,.85),'#7f8a92',[0,-.42,0]),...[-1,0,1].map(i=>p(cone(.028,.34,4),'#d8d4c4',[i*.05,-1,.02],[Math.PI,0,i*.15]))],
  legs:()=>[p(cyl(.06,.04,.95),'#4a535d',[0,-.47,0])]});eyes(r,'#9fe4ff',.06,.1,.2,.032);return r}
export function owczarz(mat){const c=['#cfc6b0','#b3a88f','#e0d9c6','#988d78'];const r=rig(mat,{hip:.9,sh:[.42,.6],neck:[.06,.86],leg:.17,
  body:[p(cyl(.33,.5,.95,9),'#6b6150',[0,-.15,0]),p(cyl(.36,.33,.5,9),'#8d8269',[0,.45,0]),...fur(44,[.46,.55,.42],[0,.25,0],.28,c,.12,-.9,.95),p(cyl(.36,.36,.1,9),'#6b2d20',[0,.05,0])],
  head:[p(ball(.21,8,6),'#d6ccb2',[0,.08,.02],[0,0,0],[.9,1.15,1]),p(box(.17,.2,.2),'#c4b99c',[0,-.05,.18],[.2,0,0]),p(cyl(.5,.54,.05,12),'#211a1b',[0,.24,0],[.1,0,0]),p(cyl(.2,.27,.26,9),'#2b2223',[0,.36,0],[.1,0,0]),...[-1,1].map(d=>p(new T.TorusGeometry(.17,.05,5,9,4.2),'#8c7a5a',[d*.27,.05,0],[0,Math.PI/2,d*.2]))],
  armL:[p(cyl(.11,.09,.62),'#a89d85',[0,-.3,0]),p(ball(.09,6,5),'#6d5a45',[0,-.64,0])],armR:[p(cyl(.11,.09,.62),'#a89d85',[0,-.3,0]),p(ball(.09,6,5),'#6d5a45',[0,-.64,0])],
  legs:()=>[p(cyl(.12,.1,.7),'#4a3c30',[0,-.36,0]),p(box(.18,.2,.34),'#2a1d16',[0,-.8,.05])],
  tool:{at:[0,-.64,0],parts:[p(cyl(.035,.045,2.7,6),'#6c4a2b',[0,0,.55],[Math.PI/2,0,0]),p(new T.TorusGeometry(.2,.04,5,10,4.4),'#7b5633',[0,.2,1.9],[0,Math.PI/2,0])]}});eyes(r,'#ffce5c',.08,.1,.2,.034);return r}
export function wypalony(mat,ember){const c=['#262022','#39302f','#171315'];const r=rig(mat,{hip:.95,sh:[.6,.72],neck:[.14,.98],leg:.24,
  body:[p(jitter(cyl(.52,.46,1,8),.1),'#1d181a',[0,.45,0],[0,0,0],1,'#3a3130'),p(cyl(.46,.55,.5,8),'#2c1f1b',[0,-.15,0]),...fur(20,[.6,.35,.5],[0,.85,0],.26,c,.16,-.4,.9),p(cyl(.1,.13,.35,6),'#140f10',[.3,1.15,-.25],[-.4,0,-.3])],
  head:[p(jitter(ico(.26,1),.07),'#2a2324',[0,.06,0],[0,0,0],1,'#4a3d3b'),p(box(.3,.1,.2),'#1a1516',[0,-.12,.1])],
  armL:[p(jitter(cyl(.17,.15,.85,7),.06),'#2b2324',[0,-.4,0]),p(jitter(ico(.2,0),.05),'#191416',[0,-.88,0])],armR:[p(jitter(cyl(.17,.15,.85,7),.06),'#2b2324',[0,-.4,0]),p(jitter(ico(.2,0),.05),'#191416',[0,-.88,0])],
  legs:()=>[p(cyl(.17,.15,.75),'#231c1d',[0,-.38,0]),p(box(.28,.22,.42),'#141011',[0,-.85,.05])],
  tool:{at:[0,-.88,0],parts:[p(cyl(.05,.06,1.5,6),'#3c281b',[0,0,.5],[Math.PI/2,0,0]),p(jitter(cyl(.25,.28,.75,8),.05),'#221a19',[0,0,1.2],[0,0,0],1,'#51392c')]}});
  const g=[];for(let i=0;i<11;i++){const a=i*.62-1.7,y=.1+(i%4)*.23;g.push(p(box(.035,.22,.03),'#fff',[Math.sin(a)*.53,y,Math.cos(a)*.53],[0,a,(i%3-1)*.6]))}const m=new T.Mesh(join(g),ember);r.body.add(m);eyes(r,'#ff8a2e',.1,.08,.23,.045);return r}
export function czuhajster(mat){const c=['#7f8a5f','#5f6b47','#a3a37c','#48523a','#c2bd9a'];const r=rig(mat,{hip:1.55,sh:[1,1.35],neck:[.35,1.75],leg:.42,
  body:[p(jitter(cyl(.95,.72,1.7,10),.16),'#39412f',[0,.8,0]),p(jitter(ico(.78,1),.14),'#333a2a',[0,0,0]),...fur(120,[1.02,1.05,.85],[0,.85,0],.75,c,.2,-.95,.98),...[[-.4,1.75,-.45],[.5,1.6,-.5],[0,1.9,-.55]].map(([x,y,z],i)=>p(cone(.1,.7+i*.15,5),'#5b4631',[x,y,z],[-.5,0,-x*.8]))],
  head:[p(jitter(ico(.45,1),.08),'#5a5038',[0,.1,0],[0,0,0],[1,1.15,1]),p(box(.5,.14,.22),'#3d3526',[0,.22,.32],[.2,0,0]),p(cone(.1,.34,5),'#6d5f43',[0,.06,.5],[1.7,0,0]),...fur(34,[.42,.5,.36],[0,-.15,.1],.75,['#d9d3b7','#b9b391','#8f8f6b'],.11,-.95,.1),...fur(22,[.45,.45,.45],[0,.2,-.08],.5,c,.13,.1,.95),
    ...[-1,1].flatMap(d=>[p(cyl(.05,.1,.8,5),'#b59f78',[d*.45,.7,-.05],[0,0,-d*.55]),p(cyl(.025,.06,.5,5),'#cbb78f',[d*.78,1.05,0],[.3,0,-d*.1]),p(cyl(.025,.055,.45,5),'#cbb78f',[d*.52,.95,.14],[.7,0,d*.2])])],
  armL:[p(jitter(cyl(.26,.22,1.55,7),.08),'#4a4a33',[0,-.75,0]),...fur(30,[.3,.75,.3],[0,-.6,0],.5,c,.14,-.9,.95),p(jitter(ico(.33,0),.07),'#574b34',[0,-1.65,0])],armR:[p(jitter(cyl(.26,.22,1.55,7),.08),'#4a4a33',[0,-.75,0]),...fur(30,[.3,.75,.3],[0,-.6,0],.5,c,.14,-.9,.95),p(jitter(ico(.33,0),.07),'#574b34',[0,-1.65,0])],
  legs:()=>[p(jitter(cyl(.33,.28,1.3,7),.08),'#454a32',[0,-.65,0]),...fur(22,[.36,.6,.36],[0,-.6,0],.45,c,.15,-.9,.8),p(jitter(box(.55,.3,.8),.08),'#3c3324',[0,-1.4,.12])],
  tool:{at:[0,-1.65,0],parts:[p(jitter(cyl(.28,.13,3,8),.08),'#4d3724',[0,0,.95],[Math.PI/2,0,0],1,'#6c4e33'),...[0,1,2,3].map(i=>p(cone(.07,.5,4),'#7a5a3b',[Math.cos(i*1.7)*.3,Math.sin(i*1.7)*.3,1.5+i*.25],[Math.sin(i*1.7)*1.4,0,-Math.cos(i*1.7)*1.4]))]}});
  eyes(r,'#ffd24a',.17,.12,.42,.06);return r}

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
