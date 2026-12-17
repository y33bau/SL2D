// Wrogowie Doliny Watr według wzorów z gry 2D (assets/knieja/moby.webp, assets/poloniny/wrogowie.webp, assets/moby/owczarz.webp).
// Każdy model ma stawy, własny chód i pozy ciosów. Liczby walki są w DEF w gra.js.
import * as T from 'three';
import {p,join,rnd,jitter} from './modele.js?v=13';
const cone=(r,h,n=5)=>new T.ConeGeometry(r,h,n),cyl=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n),box=(x,y,z)=>new T.BoxGeometry(x,y,z),ball=(r,w=8,h=6)=>new T.SphereGeometry(r,w,h),ico=(r,d=0)=>new T.IcosahedronGeometry(r,d),tor=(r,t,a=5,b=12,arc)=>new T.TorusGeometry(r,t,a,b,arc),lathe=(pts,n=12)=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),n);
const PI=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),pick=a=>a[rnd()*a.length|0];
const UP=new T.Vector3(0,1,0),aim=(x,y,z)=>{const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP,new T.Vector3(x,y,z).normalize()));return[e.x,e.y,e.z]};
const node=(mat,par,x,y,z,parts)=>{const g=new T.Group();g.position.set(x,y,z);if(parts&&parts.length){const m=new T.Mesh(join(parts),mat);m.castShadow=true;g.add(m)}par.add(g);return g};
// pasma włosów lub runa na elipsoidzie: (x,y,z) środek, promienie, długość, ile włos odstaje
function hair(n,[x,y,z],[rx,ry,rz],len,w,cols,{from=-.95,to=1,out=.45,skip,flat=.55}={}){const l=[];for(let i=0;i<n;i++){const v=from+(to-from)*(i+.5)/n,a=i*2.39996+rnd()*.3,q=Math.sqrt(Math.max(0,1-v*v)),dx=Math.cos(a)*q,dz=Math.sin(a)*q;if(skip&&skip(dx,v,dz))continue;
  const L=len*(.65+rnd()*.7),d=new T.Vector3(dx*out+(rnd()-.5)*.25,-.9+v*.15,dz*out+(rnd()-.5)*.25).normalize(),[c,c2]=pick(cols);l.push(p(cone(w*(.7+rnd()*.6),L,4),c2,[x+dx*rx+d.x*L*.32,y+v*ry+d.y*L*.32,z+dz*rz+d.z*L*.32],aim(d.x,d.y,d.z),[1,1,flat],c))}return l}
// postrzępione płaty na biodrach: osobne stawy, żeby falowały
function rags(mat,B,n,r0,h,cols,{y=0,w=.16,sz=.85,per=4,hem}={}){const out=[];for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI,o=node(mat,B,0,y,0);o.rotation.y=a;const L=[];for(let k=0;k<per;k++){const t=((k+.5)/per-.5)*2*PI/n*1.25,H=h*(.72+rnd()*.4),[c,c2]=pick(cols);L.push(p(cone(w,H,4),c2,[Math.sin(t)*r0,-H/2+.04,Math.cos(t)*r0-r0*sz+(k%2)*.015],[PI-.2,t,0],[1,1,.32],c))}if(hem)L.push(...hem(i));const g=node(mat,o,0,0,r0*sz,L);out.push({g,a})}return out}
const glowM=c=>new T.MeshBasicMaterial({color:c,fog:false});
function glowing(r,c){const m=glowM(c);(r.glows??=[]).push({m,c:new T.Color(c)});return m}
const eyes=(r,c,x,y,z,s)=>{const m=glowM(c);for(const d of[-1,1]){const e=new T.Mesh(ball(s,6,4),m);e.position.set(d*x,y,z);e.scale.set(1.3,.7,.6);r.head.add(e)}};
const claws=(n,y,len,w,c,c2,s=1)=>[...Array(n)].flatMap((_,i)=>{const u=(i-(n-1)/2)*.055*s;return[p(cyl(w*.8,w,len*.55,5),c,[u,y-len*.22,.02*s],[-.15,0,u*1.2/s]),p(cone(w*.85,len*.6,4),c2,[u*1.25,y-len*.72,.05*s],[PI-.35,0,u*1.5/s])]});
function human(mat,o){const root=new T.Group(),B=node(mat,root,0,o.hip,0,o.body),r={root,body:B,hip:o.hip,head:node(mat,B,0,...o.neck,o.head)};
  r.aL=node(mat,B,o.sh[0],o.sh[1],o.sh[2]||0,o.upper(1));r.aR=node(mat,B,-o.sh[0],o.sh[1],o.sh[2]||0,o.upper(-1));r.eL=node(mat,r.aL,0,-o.ua,0,o.fore(1));r.eR=node(mat,r.aR,0,-o.ua,0,o.fore(-1));r.eL.rotation.order=r.eR.rotation.order='YXZ';
  r.lL=node(mat,root,o.leg,o.hip-.02,0,o.thigh(1));r.lR=node(mat,root,-o.leg,o.hip-.02,0,o.thigh(-1));r.kL=node(mat,r.lL,0,-o.th,0,o.shin(1));r.kR=node(mat,r.lR,0,-o.th,0,o.shin(-1));return r}

// ===== BŁĘDNIK: kłąb korzeni bez nóg, w środku zimne światło, pod nim dzwonek
export function bladnik(mat){
  mat.side=T.DoubleSide;const root=new T.Group(),r={root,hip:1.35,float:true},C=[['#6d6650','#332f24'],['#7d7660','#3d3828'],['#59614a','#2a2d20']],B=r.body=node(mat,root,0,1.35,0,[
    p(jitter(new T.ConeGeometry(.2,.7,7),.07),'#4b4635',[0,-.22,-.12],[PI-.35,0,0],1,'#2d2a1f'),...hair(26,[0,-.05,-.06],[.2,.22,.2],.5,.05,C,{out:.35})]);
  const shell=[];for(let i=0;i<30;i++){const a=.75+i/30*(2*PI-1.5),l=p(jitter(new T.TorusGeometry(.25+.03*(i%3),.034+.012*(i%2),5,9,PI*.92),.02),i%3?'#5d5642':'#79715a',[0,0,0],[0,0,0],[1,1.12,1]);l.applyMatrix4(new T.Matrix4().makeRotationZ(-PI*.46)).applyMatrix4(new T.Matrix4().makeRotationY(a-PI/2));shell.push(l)}
  r.head=node(mat,B,0,.2,.04,[...shell,p(ball(.235,9,7),'#12201d',[0,0,-.05]),...[...Array(9)].map((_,i)=>{const a=i*.7;return p(jitter(cone(.035,.42+rnd()*.3,5),.02),'#3a3527',[Math.cos(a)*.18,.24+rnd()*.06,-.12+Math.sin(a)*.14],[-1.1-rnd()*.5,0,-Math.cos(a)*.7],1,'#857d63')}),p(tor(.2,.045,6,14),'#4a4433',[0,0,.17],[0,0,0],[1,1.2,1],'#8b8367')]);
  const gm=glowing(r,'#7ff5dd'),g=new T.Mesh(ico(.13,1),gm);g.position.set(0,0,.1);r.head.add(g);r.core=g;
  // pędy i czerwone wstążki: łańcuchy po trzy ogniwa
  r.chains=[];const chain=(x,y,z,rx,rz,len,w,c,c2,flat,front)=>{let par=B;const s=[];for(let i=0;i<3;i++){const L=len*(1-i*.12),a=w*(1-i*.3),o=node(mat,par,i?0:x,i?-len*(1-(i-1)*.12)*.93:y,i?0:z,[p(jitter(cyl(a*.68,a,L,5),a*.25).rotateX(PI),c,[0,-L/2,0],[0,0,0],[1,1,flat||1],c2),...(flat?[]:[p(cone(a*.4,L*.45,4),'#2f2b1f',[a*.8,-L*.6,0],[0,0,-2.4])])]);if(!i)o.rotation.set(rx,0,rz);s.push(o);par=o}if(!flat)node(mat,par,0,-len*.76*.95,0,[p(cone(w*.38,len*.6,4),c,[0,-len*.25,0],[PI,0,0])]);r.chains.push({s,rx,rz,front,k:r.chains.length})};
  for(const[x,z,rx,rz,l]of[[.12,-.1,.5,.25,.42],[-.12,-.1,.55,-.25,.45],[0,-.16,.8,0,.48],[.05,.02,.15,.12,.36],[-.07,0,.2,-.16,.38]])chain(x,-.2,z,rx,rz,l,.065,'#3a3526','#6c654c');
  chain(.2,.02,.06,-.35,.45,.36,.05,'#4b4532','#857b5c',0,1);chain(-.2,.02,.06,-.35,-.45,.36,.05,'#4b4532','#857b5c',0,-1);
  chain(.16,.02,-.14,1.1,.5,.4,.085,'#7c2420','#a8382f',.12);chain(-.14,-.05,-.16,1,-.4,.44,.085,'#6a1e1c','#96302a',.12);
  r.bell=node(mat,B,0,-.16,.2,[p(cyl(.012,.012,.2,4),'#7c2420',[0,-.08,0]),p(lathe([[.035,-.17],[.085,-.22],[.1,-.34],[.15,-.42]],10),'#6d5426',[0,0,0],[0,0,0],1,'#b7924a'),p(tor(.145,.018,5,12),'#c9a457',[0,-.415,0],[PI/2,0,0])]);const f=new T.Mesh(cone(.06,.3,6),gm);f.position.y=-.52;f.rotation.x=PI;r.bell.add(f);r.wisp=f;
  return r}

// ===== MARTWY OWCZARZ: kożuch, futrzana czapa, trąbita na plecach, kij i pochodnia
export function owczarz(mat){
  const W=[['#7d6d52','#4a3e2c'],['#94835f','#5c4d36'],['#65563f','#3a3022']],LEA='#3f291b';
  const r=human(mat,{hip:.84,neck:[.8,.04],sh:[.41,.5],ua:.3,th:.33,leg:.17,
    body:[p(lathe([[.34,-.1],[.36,.1],[.39,.32],[.38,.5],[.24,.64],[.1,.68]]),'#4a3d2b',[0,0,0],[0,0,0],[1,1,.85],'#75654a'),p(box(.14,.5,.04),'#4a2c20',[0,.32,.315],[-.05,0,0]),...hair(46,[0,.5,0],[.45,.2,.36],.27,.085,W,{from:-.6,out:.75,skip:(x,y,z)=>z>.5&&Math.abs(x)<.3}),
      p(cyl(.37,.375,.12,12),LEA,[0,.02,0],[0,0,0],[1,1,.87]),p(box(.14,.15,.03),'#8a6f3f',[0,.02,.33]),p(box(.07,.07,.035),LEA,[0,.02,.335]),p(box(.07,.86,.03),LEA,[0,.32,.345],[-.06,0,.72]),p(box(.22,.2,.1),'#573a25',[.31,-.14,.2],[0,.6,0],1,'#6f4c32'),
      // trąbita
      ...[p(cyl(.035,.06,1.35,8),'#5f4026',[0,.25,0],[0,0,0],1,'#8b6239'),p(cyl(.06,.15,.35,9),'#6f4b2c',[0,-.6,0],[0,0,0],1,'#8b6239'),...[.75,.35,-.05,-.42,-.76].map((y,i)=>p(tor([.04,.047,.056,.066,.15][i],.014,5,9),'#b08a4e',[0,y,0],[PI/2,0,0]))].map(g=>g.applyMatrix4(new T.Matrix4().makeRotationZ(-.85).setPosition(.05,.3,-.4)))],
    head:[p(ball(.2,9,7),'#7d7467',[0,.07,.02],[0,0,0],[.95,1.15,1],'#aea38f'),p(cone(.045,.14,4),'#938876',[0,.05,.23],[2.1,PI/4,0]),p(box(.28,.045,.06),'#c9c3b6',[0,.145,.185],[.15,0,0]),p(box(.07,.045,.03),'#0d0908',[.075,.1,.2]),p(box(.07,.045,.03),'#0d0908',[-.075,.1,.2]),
      p(cyl(.225,.25,.17,10),'#3c2a1e',[0,.22,0],[-.06,0,0],1,'#503829'),p(ball(.235,9,6),'#33241a',[0,.3,-.02],[0,0,0],[1,.85,1],'#5a4030'),...hair(22,[0,.22,0],[.25,.06,.25],.12,.06,[['#6b4d38','#3c2a1e'],['#4d3628','#2b1d15']],{out:1}),
      ...hair(20,[0,-.12,.12],[.14,.08,.11],.32,.05,[['#b9b4a9','#77736b'],['#dcd7cb','#8f8a80'],['#97928a','#615d57']],{out:.25,from:-.9,to:.7}),...hair(16,[0,.08,-.06],[.22,.12,.2],.34,.055,[['#b9b4a9','#77736b'],['#97928a','#615d57']],{out:.3,skip:(x,y,z)=>z>.1})],
    upper:()=>[p(ball(.155,8,6),'#8d7f65',[0,0,0]),p(cyl(.135,.12,.32,9),'#6b5e49',[0,-.16,0],[0,0,0],1,'#8d7f65')],fore:()=>[p(ball(.12,8,6),'#6b5e49'),p(cyl(.12,.11,.25,9),'#6b5e49',[0,-.12,0]),...hair(12,[0,-.22,0],[.11,.03,.11],.1,.05,W,{out:1}),p(ball(.075,7,6),'#8a7f70',[0,-.35,.01],[0,0,0],[1,1.15,1])],
    thigh:()=>[p(cyl(.16,.135,.36,9),'#2f2a24',[0,-.16,0],[0,0,0],1,'#453d34')],shin:()=>[p(cyl(.12,.085,.3,8),'#8b7a5e',[0,-.15,0]),...[0,1,2,3].map(i=>p(tor(.1-.006*i,.013,4,10),'#4a3524',[0,-.06-i*.065,0],[PI/2+(i%2?.35:-.35),0,0])),p(ball(.11,8,6),'#3a2518',[0,-.4,.07],[0,0,0],[.95,.7,1.75],'#5d3e29'),p(box(.18,.035,.36),'#1e130d',[0,-.465,.07])]});
  r.skirt=rags(mat,r.body,6,.34,.46,[['#7a6a4e','#4a3d2b'],['#8a795a','#564834']],{y:0,w:.17});
  const hook=tor(.14,.032,6,12,4.1);r.tool=node(mat,r.eR,0,-.36,.02,[p(jitter(cyl(.032,.042,2.15,7),.012),'#4f341f',[0,0,.18],[PI/2,0,0],1,'#7a5430'),p(hook,'#7a5430',[0,-.14,1.25],[0,-PI/2,0])]);
  r.torch=node(mat,r.eL,0,-.36,.02,[p(cyl(.045,.028,.6,7),'#4a2f1c',[0,0,.16],[PI/2,0,0],1,'#6b4629'),p(jitter(cyl(.085,.065,.2,7),.02),'#1e1411',[0,0,.48],[PI/2,0,0])]);r.torchTip=new T.Object3D();r.torchTip.position.set(0,0,.62);r.torch.add(r.torchTip);
  eyes(r,'#e8f0c8',.075,.1,.218,.026);return r}

// ===== WYPALONY: chudy, bosy, w łachmanach; w spękanej skórze żar
export function wypalony(mat){
  const SK='#2c201d',SK2='#5a3f36',RAG=[['#4d453b','#25201b'],['#5d5346','#2f2922'],['#3d362e','#1d1915']],cr=[];
  const limb=(a,b,h)=>[p(jitter(cyl(a,b,h,7),.018),SK,[0,-h/2,0],[0,0,0],1,SK2)];
  const r=human(mat,{hip:.94,neck:[.76,.1],sh:[.34,.55],ua:.36,th:.42,leg:.14,
    body:[p(jitter(lathe([[.2,-.08],[.22,.12],[.29,.38],[.3,.52],[.16,.66],[.08,.72]],10),.03),'#2a2420',[0,0,0],[0,0,0],[1,1,.72],'#4d453b'),...hair(34,[0,.4,0],[.3,.24,.24],.36,.1,RAG,{out:.3,from:-.8,skip:(x,y,z)=>z>.72&&Math.abs(x)<.35}),p(cyl(.235,.24,.05,10),'#5a3f29',[0,-.01,0],[0,0,.04],[1,1,.8]),p(box(.06,.24,.02),'#5a3f29',[.12,-.14,.2],[-.1,0,.12])],
    head:[p(jitter(ball(.185,9,7),.02),SK,[0,.08,.02],[0,0,0],[.92,1.18,1],SK2),p(box(.2,.04,.05),SK2,[0,.135,.17],[.2,0,0]),p(cone(.035,.1,4),SK2,[0,.07,.21],[2,PI/4,0]),p(box(.1,.035,.03),'#0a0606',[0,-.035,.175]),...[...Array(26)].map((_,i)=>{const v=1-i/26*1.1,a=i*2.4,q=Math.sqrt(Math.max(0,1-v*v));return p(ico(.07,0),i%3?'#161112':'#241b1a',[Math.cos(a)*q*.18,.14+v*.16,Math.sin(a)*q*.18-.03],[i,i*2,0])}).filter((_,i)=>!(Math.sin(i*2.4)>.6&&i>9)),...hair(12,[0,-.06,.1],[.12,.06,.09],.17,.04,[['#241b1a','#120d0d']],{out:.3})],
    upper:()=>[...limb(.085,.065,.37),...hair(12,[0,-.06,0],[.1,.08,.1],.3,.075,RAG,{out:.35})],fore:()=>[...limb(.066,.045,.36),p(ball(.06,6,5),SK2,[0,-.38,0],[0,0,0],[1.1,1,.7]),...claws(4,-.42,.2,.018,SK2,'#0d0a0a')],
    thigh:()=>[...limb(.1,.075,.43),...hair(14,[0,-.14,0],[.12,.12,.12],.34,.08,RAG,{out:.2})],shin:()=>[...limb(.075,.045,.44),p(jitter(ball(.075,7,5),.015),SK,[0,-.465,.07],[0,0,0],[.95,.5,1.9],SK2)]});
  r.skirt=rags(mat,r.body,6,.23,.44,RAG,{y:0,w:.12});
  const em=glowing(r,'#ff6a1a');r.ember=em;const crack=(n,par,f)=>{const L=[];for(let i=0;i<n;i++){const[x,y,z,ry,rz,h]=f(i);L.push(p(box(.016,h,.012),'#fff',[x,y,z],[0,ry,rz]),p(box(.013,h*.6,.012),'#fff',[x+Math.cos(ry)*.025,y-h*.35,z-Math.sin(ry)*.025],[0,ry,rz+.9]))}const m=new T.Mesh(join(L),em);par.add(m)};
  const on=(R0,R1,H,n)=>i=>{const a=i*2.2+.4,y=-.06-H*(i+.3)/n,R=R0+(R1-R0)*(-y/H)+.006;return[Math.sin(a)*R,y,Math.cos(a)*R,a,(i%2-.5)*.7,.1]};
  for(const g of[r.aL,r.aR])crack(3,g,on(.085,.065,.37,3));for(const g of[r.eL,r.eR])crack(5,g,on(.066,.045,.36,5));for(const g of[r.kL,r.kR])crack(5,g,on(.075,.045,.42,5));
  crack(5,r.body,i=>[(i%2-.5)*.1,.62-i*.09,.215-.004*i+(i<2?-.04:0),0,(i%2-.5)*1,.11]);crack(4,r.head,i=>[[.1,-.1,.13,-.06][i],[.03,.05,.12,-.02][i],[.16,.16,.13,.185][i],[.6,-.6,.9,-.3][i],.4*(i%2-.5),.07]);
  eyes(r,'#ffb03a',.068,.1,.195,.03);return r}

// ===== CZUHAJSTER: leśny olbrzym w siwej sierści, z wyrwanym pniem
export function czuhajster(mat){
  const F=[['#b3ae9c','#6b665a'],['#8f8a7b','#504b41'],['#cbc6b4','#837d6e'],['#767163','#3f3b33'],['#9c9a83','#57563f']],SK='#2a211c',SK2='#4e4036';
  const r=human(mat,{hip:1.5,neck:[1.42,.5],sh:[.98,1.22],ua:.86,th:.68,leg:.44,
    body:[p(jitter(lathe([[.55,-.35],[.78,-.1],[.84,.35],[.98,.85],[.95,1.2],[.6,1.55],[.2,1.65]],11),.12),'#3f3b33',[0,0,0],[0,0,0],[1,1,.82],'#6b665a'),...hair(210,[0,.62,0],[.98,1.02,.8],.74,.115,F,{out:.4,from:-.98}),...hair(50,[0,1.35,-.12],[.8,.35,.6],.65,.13,F,{out:.6,from:-.2}),
      ...[[.3,.5,-.85],[-.4,1.1,-.8],[.55,1.2,-.62]].map(([x,y,z],i)=>p(jitter(ico(.16,0),.05),'#4b5a33',[x,y,z],[i,i,0],[1.4,1,.5],'#6f8347'))],
    head:[p(jitter(ico(.36,1),.05),SK,[0,.02,.05],[0,0,0],[.95,1.12,1],SK2),p(jitter(box(.46,.12,.16),.03),'#1d1613',[0,.14,.33],[.25,0,0],1,SK2),p(jitter(cone(.1,.26,5),.02),SK2,[0,0,.42],[2.3,0,0]),p(box(.2,.05,.05),'#0c0706',[0,-.19,.36]),...[-1,1].map(d=>p(jitter(ico(.1,0),.03),SK2,[d*.2,-.03,.31])),
      ...hair(46,[0,-.2,.16],[.3,.2,.2],.85,.085,[['#4a4038','#1f1915'],['#2f2722','#15100e'],['#6b6053','#2b241f']],{out:.22,from:-.95,to:.4}),...hair(64,[0,.16,-.1],[.4,.34,.4],.62,.1,F,{out:.5,from:-.5,skip:(x,y,z)=>z>.35&&y<.55})],
    upper:d=>[p(jitter(cyl(.33,.25,.92,8),.06),'#4a463b',[0,-.42,0]),...hair(64,[0,-.36,0],[.34,.52,.34],.56,.1,F,{out:.35})],
    fore:d=>[p(jitter(cyl(.26,.17,.86,8),.05),'#4a463b',[0,-.4,0]),...hair(54,[0,-.32,0],[.27,.4,.27],.56,.095,F,{out:.3}),p(jitter(ico(.23,1),.04),SK,[0,-.95,.02],[0,0,0],[1.05,1,.8],SK2),...claws(4,-1.06,.5,.05,SK2,'#14100e',1.9),p(cone(.06,.32,5),SK2,[-d*.22,-1.02,.1],[PI-.6,0,d*.5])],
    thigh:()=>[p(jitter(cyl(.4,.3,.75,8),.06),'#4a463b',[0,-.32,0]),...hair(58,[0,-.3,0],[.42,.44,.42],.56,.105,F,{out:.3})],
    shin:()=>[p(jitter(cyl(.3,.2,.7,8),.05),'#4a463b',[0,-.32,0]),...hair(46,[0,-.26,0],[.31,.34,.31],.52,.1,F,{out:.35}),p(jitter(ico(.28,1),.05),SK,[0,-.68,.16],[0,0,0],[.95,.5,1.55],SK2),...[-1,0,1].map(i=>p(cone(.05,.2,4),'#14100e',[i*.14,-.74,.58],[1.7,0,0]))]});
  r.tool=node(mat,r.eR,0,-.98,.08,[p(jitter(cyl(.25,.12,2.9,9),.06),'#33251a',[0,0,.85],[PI/2,0,0],1,'#5f4631'),p(jitter(cyl(.2,.24,.12,9),.02),'#a98a5c',[0,0,2.32],[PI/2,0,0]),...[...Array(8)].map((_,i)=>{const a=i*2.1,z=1.2+i*.16;return p(jitter(cone(.055,.42+.15*(i%3),5),.02),'#4b3626',[Math.cos(a)*.3,Math.sin(a)*.3,z],aim(Math.cos(a),Math.sin(a),.7))}),...[0,1,2].map(i=>p(jitter(ico(.12,0),.04),'#54663a',[Math.cos(i*2)*.2,Math.sin(i*2)*.2,.8+i*.5],[i,0,0],[1,1,1.5],'#788e4c'))]);
  eyes(r,'#ffcf48',.14,.06,.41,.05);return r}

// ===== POZY: [korpus x,y,z, bark P x,y,z, łokieć P x,y, broń, bark L x,y,z, łokieć L x,y, biodra, udo L, udo P, kolano L, kolano P]
const POSE={
  owczarz:{idle:[.14,-.1,0, -.42,0,-.22, -1.1,0,.02, -.35,0,.5, -1.2,.55, 0, .1,-.16,.12,.2],
    zamach:[[.02,-1.25,.05, -1.5,0,-.95, -.75,0,.95, -.5,0,.5, -1.3,0, -.12, -.45,.4,.6,.35],[.3,1.05,-.05, -1.45,0,.35, -.1,0,1.5, -.2,0,.8, -.9,0, -.16, -.75,.5,.8,.2]],
    pchniecie:[[.05,-.95,0, .75,0,-.3, -1.75,0,.95, -1.1,0,.25, -.6,0, -.14, -.35,.5,.55,.45],[.42,.55,0, -1.5,0,.05, -.05,0,1.15, .2,0,.6, -.9,0, -.24, -1.05,.65,1.05,.15]]},
  wypalony:{idle:[.42,0,.06, -.35,0,-.16, -.4,0,0, -.15,0,.2, -.6,0, -.05, .05,-.2,.35,.45],
    zamach:[[.1,-1,.12, -1.7,0,-1, -1.1,0,0, -.4,0,.5, -1.2,0, -.1, -.45,.35,.6,.4],[.55,1,-.1, -1.55,0,.5, -.15,0,0, .3,0,.7, -.5,0, -.2, -.95,.6,.9,.2]],
    mlot:[[-.32,0,0, -2.85,0,-.25, -.55,0,0, -2.85,0,.25, -.55,0, .05, -.15,.2,.2,.3],[1.15,0,0, -1.25,0,-.1, -.1,0,0, -1.25,0,.1, -.1,0, -.42, -1.2,-.35,1.5,1.35]]},
  czuhajster:{idle:[.3,.08,0, -.5,0,-.3, -1.95,0,.1, .05,0,.22, -.45,0, -.06, -.05,-.1,.3,.3],
    zamach:[[.1,-1.15,.08, -1.2,0,-1, -1,0,.7, -.3,0,.6, -.8,0, -.18, -.4,.35,.6,.4],[.38,1.15,-.08, -1.4,0,.35, -.1,0,1.4, .3,0,.8, -.5,0, -.24, -.8,.45,.95,.3]],
    mlot:[[-.35,-.1,0, -2.85,0,-.1, -.7,0,.5, -2.7,0,.3, -.9,-.4, .08, -.1,.2,.15,.3],[.85,0,0, -.95,0,0, -.1,0,1.25, -1,0,.1, -.3,-.4, -.42, -1,-.1,1.35,.8]],
    susel:[[.7,0,0, .6,0,-.5, -.8,0,.3, .6,0,.5, -.8,0, -.55, -1.15,-.95,1.8,1.7],[-.05,0,0, -2.8,0,-.2, -.5,0,.6, -2.8,0,.2, -.5,0, .05, -.7,.3,1.2,.9]],
    ladowanie:[1,0,0, -1,0,-.2, -.1,0,1.2, -1,0,.2, -.2,0, -.55, -1.25,-.7,1.75,1.5],
    korzenie:[[-.3,0,0, -2,0,-.9, -.7,0,.3, -2,0,.9, -.7,0, .05, 0,0,.15,.15],[1.05,0,0, -1.15,0,-.35, -.1,0,.9, -1.15,0,.35, -.1,0, -.5, -1.15,-.5,1.6,1.4]],
    taniec:[[.1,-.8,.05, -1.2,0,-1.2, -.3,0,1.1, -1.2,0,1.2, -.3,0, -.2, -.5,-.5,.9,.9],[.08,0,.1, -.2,0,-1.5, -.1,0,1.3, -.2,0,1.5, -.1,0, 0, -.25,.25,.5,.5]]}};
const STUN=[-.38,.15,.1, -.3,0,-.95, -.6,0,.2, -.3,0,.95, -.6,0, -.1, -.3,.3,.6,.4],ROAR=[-.42,0,0, -.9,0,-1.15, -.9,0,.4, -.9,0,1.15, -.9,0, -.1, -.2,.2,.3,.3];
const go=(o,x,y,z,k)=>{o.rotation.x+=(x-o.rotation.x)*k;o.rotation.y+=(y-o.rotation.y)*k;o.rotation.z+=(z-o.rotation.z)*k};
const ex=(k,dt)=>1-Math.exp(-dt*k);
export function poseFoe(e,t,dt,mv){const r=e.rig,wind=e.s==='wind',a=e.at;
  for(const{m,c}of r.glows||[])m.color.copy(c).multiplyScalar((1-e.veil*.8)*(wind?1.5+.4*Math.sin(t*24):1+.12*Math.sin(t*5+e.x0)));
  if(r.float)return poseRoots(e,r,t,dt,mv);
  const tab=POSE[e.kind],big=e.kind==='czuhajster',limp=e.kind==='wypalony',w=Math.sin(e.walk),co=Math.cos(e.walk),br=Math.sin(t*(big?1.3:1.8)+e.x0);let P=tab.idle.slice(),k=ex(big?9:12,dt);
  P[0]+=br*.03;P[3]+=br*.04;P[9]-=br*.04;P[14]+=br*(big?.025:.01);
  if(mv){const st=big?.55:limp?.62:.7,lL=limp&&w<0?.55:1;P[1]+=-w*.16;P[2]+=co*(big?.1:limp?.12:.05);P[3]+=w*(tab.idle[8]?.12:.45);P[9]-=w*.4;P[14]+=Math.abs(co)*(big?.1:.06)-.05;P[15]=-w*st*lL;P[16]=w*st;P[17]=.25+.9*Math.max(0,co)*lL;P[18]=.25+.9*Math.max(0,-co)}
  if(limp&&e.s!=='wind'&&e.s!=='act'){P[2]+=Math.sin(t*11)*.015;P[3]+=Math.sin(t*13)*.03}
  const A=a&&tab[a.k];
  if(wind&&A){const f=ease(e.t/(a.wind*.65));P=mix(P,A[0],f);k=ex(18,dt);const tr=Math.max(0,e.t/a.wind-.6)*.06;P[3]+=Math.sin(t*50)*tr;P[0]+=Math.sin(t*43)*tr*.5}
  else if(e.s==='act'&&A){P=A[1].slice();k=ex(38,dt);if(a.k==='susel'&&e.t/a.act>.72)P=tab.ladowanie.slice();if(a.k==='taniec'){P[15]=Math.sin(t*16)*.5;P[16]=-P[15];P[17]=P[18]=.6;P[14]=Math.abs(Math.sin(t*16))*.18}}
  else if(e.s==='rec'&&A){P=mix(a.k==='susel'?tab.ladowanie:a.k==='taniec'?STUN:A[1],P,ease((e.t-a.rec*.35)/(a.rec*.6)));if(a.k==='taniec')P[2]+=Math.sin(t*5)*.15;k=ex(14,dt)}
  else if(e.s==='stun'){P=STUN.slice();P[2]+=Math.sin(t*6)*.06;k=ex(16,dt)}
  else if(e.s==='roar'){const f=ease(e.t/.35);P=mix(P,ROAR,f);P[2]+=Math.sin(t*38)*.025;k=ex(14,dt)}
  else if(e.s==='dead'){P=mix(P,[1.1,.2,.2,-.5,0,-.4,-.3,0,1.2,-.6,0,.3,-.3,0,-r.hip*.45,-.9,-.5,1.8,1.6],ease(e.t/.5));k=ex(14,dt)}
  r.body.position.y+=(r.hip+P[14]*(big?1.5:1)-r.body.position.y)*k;r.lL.position.y=r.lR.position.y=r.body.position.y-.02;
  go(r.body,P[0],P[1],P[2],k);go(r.head,-P[0]*.75+(e.s==='roar'?-.35:0)+(limp&&!mv?Math.sin(t*2.7)*.06:0),-P[1]*.6+(e.s==='wait'?Math.sin(t*.7+e.x0)*.4:0),-P[2]*.7,k);go(r.aR,P[3],P[4],P[5],k);go(r.eR,P[6],P[7],0,k);if(r.tool)go(r.tool,P[8],0,0,k);go(r.aL,P[9],P[10],P[11],k);go(r.eL,P[12],P[13],0,k);go(r.lL,P[15],0,.05,k);go(r.lR,P[16],0,-.05,k);go(r.kL,P[17],0,0,k);go(r.kR,P[18],0,0,k);
  if(r.skirt){const tw=Math.abs(r.body.rotation.y-(r.ob??r.body.rotation.y))/Math.max(dt,.004);r.ob=r.body.rotation.y;for(const{g,a}of r.skirt){const f=Math.cos(a),s=Math.sin(a),leg=s>0?r.lL.rotation.x:r.lR.rotation.x,want=-(Math.max(0,-leg*f)*.8+Math.max(0,leg*-f)*.35+Math.max(0,-f)*mv*.2+clamp(tw*.03,0,.4)+.03*Math.sin(t*2.2+a*2))+r.body.rotation.x*f*.8;g.rotation.x+=(clamp(want,-1.1,.5)-g.rotation.x)*ex(12,dt)}}
}
// Błędnik płynie w powietrzu; pędy ciągną się za nim, a przednie sięgają w skoku
function poseRoots(e,r,t,dt,mv){const a=e.at,f=e.s==='wind'?ease(e.t/(a.wind*.8)):0,act=e.s==='act',rec=e.s==='rec',k=ex(act?30:9,dt),b=Math.sin(t*2.1+e.x0);let y=r.hip+b*.1,bx=.12+mv*.3,hx=0,drag=.25+mv*.5,reach=0,coil=0,bz=Math.sin(t*1.3)*.08;
  if(f){y+=.28*f;bx=-.5*f;hx=.35*f;coil=f;bz+=Math.sin(t*45)*.04*f}else if(act){y=r.hip-.35;bx=1.05;hx=-.75;drag=1.2;reach=1}else if(rec){y=r.hip-.45+b*.05;bx=.5;drag=.1}else if(e.s==='stun'){bx=-.6;y-=.2;bz=Math.sin(t*9)*.2}else if(e.s==='dead'){y=Math.max(.35,r.hip-e.t*2);bx=.9}
  r.body.position.y+=(y-r.body.position.y)*k;go(r.body,bx,Math.sin(t*.9+e.x0)*.15,bz,k);go(r.head,hx,0,0,k);
  for(const{s,rx,rz,front,k:n}of r.chains)s.forEach((o,i)=>{const wv=Math.sin(t*3.1-i*.9+n*1.7)*(.13+i*.07);let x=(i?.12:rx)+drag*(i?.22:.55)+wv,z=(i?0:rz)+Math.cos(t*2.3-i*.8+n)*.1;if(front){x=i?-.3+wv:-.7+wv*.5;if(coil)x=mixv(x,i?-1.1:-2.2,coil);if(reach)x=i?.08:-2.35}else if(coil)x=mixv(x,i?.75:rx*.4,coil);else x=Math.max(-.6,x-r.body.rotation.x*(i?0:.25));o.rotation.x+=(x-o.rotation.x)*k;o.rotation.z+=(z-o.rotation.z)*k});
  r.bell.rotation.x=-r.body.rotation.x*.8+Math.sin(t*5)*(.12+mv*.2);r.bell.rotation.z=Math.sin(t*4.1)*.15;const q=1+.12*Math.sin(t*7)+f*.8;r.core.scale.setScalar(q);r.wisp.scale.set(1,q*(1+.2*Math.sin(t*13)),1);
}
const mixv=(a,b,k)=>a+(b-a)*k;
