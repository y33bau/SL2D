// Kat Pokutnik według wzoru z gry 2D (assets/hd/rys_wzor.webp): rysi kaptur, drewniana półmaska,
// siwa broda, rysie futro, zszywany kożuch, haftowany ręcznik, tarcza na plecach, latarnia w lewej ręce.
import * as T from 'three';
import {p,join,rnd} from '../../gromnica-3d/modele.js?v=17';
const cone=(r,h,n=6)=>new T.ConeGeometry(r,h,n),cyl=(a,b,h,n=9)=>new T.CylinderGeometry(a,b,h,n),box=(x,y,z)=>new T.BoxGeometry(x,y,z),ball=(r,w=9,h=7)=>new T.SphereGeometry(r,w,h),ico=(r,d=0)=>new T.IcosahedronGeometry(r,d),tor=(r,t,a=5,b=16,arc)=>new T.TorusGeometry(r,t,a,b,arc),lathe=(pts,n=14)=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),n);
const PI=Math.PI,COAT='#4a3227',COAT2='#6e4c38',CREAM=['#9c865f','#84704f','#b09a72'],RED='#581a1a',RED2='#7c2623',GOLD='#d09a45',SKIN='#b98a68',LEA='#4d3222';
// zostawia tylko trójkąty spełniające warunek (otwór w kapturze, półmaska)
function keep(g,f){g=g.toNonIndexed();const a=g.attributes.position,o=[];for(let i=0;i<a.count;i+=3){const c=k=>(a['get'+k](i)+a['get'+k](i+1)+a['get'+k](i+2))/3;if(f(c('X'),c('Y'),c('Z')))for(let j=0;j<3;j++)o.push(a.getX(i+j),a.getY(i+j),a.getZ(i+j))}
  const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(o,3));r.setAttribute('normal',new T.Float32BufferAttribute(o.slice(),3));r.setAttribute('uv',new T.Float32BufferAttribute(new Array(o.length/3*2).fill(0),2));return r}
const aim=d=>{const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));return[e.x,e.y,e.z]};
// kłębki baraniego futra wzdłuż łuku
const wool=(n,f,s=.05)=>[...Array(n)].map((_,i)=>p(ball(s*(.8+rnd()*.5),6,5),CREAM[i%3],f(i/(n-1||1)),[rnd()*6,rnd()*6,0]));
const ring=(n,r,y,s,rz=r)=>wool(n+1,u=>[Math.sin(u*2*PI)*r,y,Math.cos(u*2*PI)*rz],s).slice(0,n);

export function kat(mat,glow){
  mat.side=T.DoubleSide;
  const root=new T.Group(),node=(par,x,y,z,parts)=>{const g=new T.Group();g.position.set(x,y,z);if(parts){const m=new T.Mesh(join(parts),mat);m.castShadow=true;g.add(m)}par.add(g);return g};
  const hip=.8,r={root,hip};
  // --- tułów: kożuch, pas, szal, rysie futro, tarcza
  // rysie futro na barkach: miękka peleryna z ciemnymi cętkami i postrzępionym brzegiem (zamiast kolców)
  // rysie futro na barkach: miękka peleryna otwarta z przodu, z ciemnymi cętkami i nierównym, gęstym brzegiem
  const FUR=[[.45,.35],[.455,.45],[.39,.57],[.2,.68],[.08,.7]],OPEN=.4,furAt=(u,a)=>{const s=u*(FUR.length-1),i=Math.min(FUR.length-2,Math.floor(s)),f=s-i,[r0,y0]=FUR[i],[r1,y1]=FUR[i+1],r=r0+(r1-r0)*f;return{x:Math.sin(a)*r,y:y0+(y1-y0)*f+.01,z:Math.cos(a)*r*.8-.02,n:new T.Vector3(Math.sin(a)*Math.max(.25,(r0-r1)*3),.35+Math.max(0,(r0-r1)*2),Math.cos(a)*.8*Math.max(.25,(r0-r1)*3)).normalize()}};
  const capeG=new T.LatheGeometry(FUR.map(([x,y])=>new T.Vector2(x,y)),26,OPEN,2*PI-2*OPEN);
  const spots=[p(capeG,'#5e5a55',[0,.01,-.02],[0,0,0],[1,1,.8],'#8a847c')];
  for(let i=0;i<90;i++){const u=.06+((i*.618)%1)*.5,a=OPEN+.12+((i*.381+rnd()*.05)%1)*(2*PI-2*OPEN-.24),q=furAt(u,a),k=.022+rnd()*.016;
    spots.push(p(ball(k,9,6),i%4?'#211d1b':'#2c2623',[q.x+q.n.x*.006,q.y+q.n.y*.006,q.z+q.n.z*.006],aim(q.n.clone()),[1.35,.28,1]))}
  for(let i=0;i<70;i++){const a=OPEN-.05+(i+rnd()*.6)/70*(2*PI-2*OPEN+.1),q=furAt(rnd()*.05,a),row=i%2,d=new T.Vector3(Math.sin(a)*(.3+rnd()*.3),-1,Math.cos(a)*.25+(rnd()-.5)*.3);
    spots.push(p(cone(.03+rnd()*.016,.07+rnd()*.07+row*.03,5),['#4f4a45','#5c5650','#45403c','#66605a'][i%4],[q.x*(1.0+row*.02),q.y-.02-row*.03,q.z*(1.0+row*.02)],aim(d),[1.25,1,.6],['#6c665f','#78726a','#5f5a54','#827b72'][i%4]))}
  const shield=[];{const R=.43,e=[-1,-.62,-.2,.22,.62,1];for(let i=0;i<5;i++){const a=e[i]*R,b=e[i+1]*R,s=new T.Shape(),pt=x=>Math.sqrt(Math.max(0,R*R-x*x));s.moveTo(a,-pt(a));for(let k=0;k<=6;k++){const x=a+(b-a)*k/6;s.lineTo(x,-pt(x))}for(let k=6;k>=0;k--){const x=a+(b-a)*k/6;s.lineTo(x,pt(x))}
      shield.push(p(new T.ExtrudeGeometry(s,{depth:.04+(i%2)*.008,bevelEnabled:false}),i%2?'#3a3130':'#7f2a26',[0,0,0],[0,0,0],1,i%2?'#4c413d':'#99362f'))}
    shield.push(p(tor(R,.04,6,26),'#6f5846',[0,0,.02]),p(ball(.12,10,6),'#7d6a58',[0,0,.04],[0,0,0],[1,1,.6],'#a8937b'),p(tor(.13,.02,4,14),'#54433a',[0,0,.045]));
    for(let i=0;i<12;i++)shield.push(p(ball(.024,5,4),'#c8a877',[Math.sin(i*PI/6)*R,Math.cos(i*PI/6)*R,.06]))}
  const B=r.body=node(root,0,hip,0,[
    p(lathe([[.3,-.08],[.315,.05],[.33,.2],[.36,.36],[.35,.5],[.24,.62],[.1,.66]]),COAT,[0,0,0],[0,0,0],[1,1,.86],COAT2),
    p(cyl(.325,.33,.1,14),LEA,[0,.04,0],[0,0,0],[1,1,.88]),p(box(.15,.13,.03),GOLD,[0,.04,.295]),p(box(.085,.065,.035),LEA,[0,.04,.3]),
    ...[...Array(5)].map((_,i)=>p(box(.07,.014,.012),'#d1b98f',[.1-.008*i,.13+i*.055,.295+.006*i],[0,0,.15])),p(box(.012,.27,.012),'#3a251b',[.095,.23,.3],[-.05,0,.05]),
    // bursztyny i dzwonek przy pasie
    ...[...Array(9)].map((_,i)=>{const u=i/8*PI;return p(ico(.026,1),'#d17a1e',[.2-.075*Math.cos(u)*1,-.02-.15*Math.sin(u),.3-.02*Math.abs(Math.cos(u))],[0,0,0],1,'#ffb54a')}),p(cone(.03,.09,5),'#c4822f',[.2,-.23,.31]),
    p(cyl(.03,.07,.1,9),'#a87836',[-.2,-.1,.29],[0,0,0],1,'#dba95a'),p(tor(.025,.008,4,8),GOLD,[-.2,-.03,.29]),
    // szal
    p(tor(.2,.085,7,14),RED,[0,.63,.01],[PI/2,0,0],[1.1,1,1],RED2),p(tor(.17,.075,7,14),RED2,[0,.71,0],[PI/2+.1,0,0],[1.1,1,1]),p(cone(.17,.42,5),RED,[.03,.42,.265],[PI-.12,.3,0],[1,1,.3],RED2),
    ...spots,
    // brosza: głowa rysia
    p(ico(.055,1),GOLD,[.27,.44,.26],[0,.5,0],[1,1,.6],'#f2c873'),p(cone(.02,.06,4),GOLD,[.235,.5,.265]),p(cone(.02,.06,4),GOLD,[.31,.5,.245]),
    ...shield.map(g=>{g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(-.03,.27,-.4),new T.Quaternion().setFromEuler(new T.Euler(.1,PI,.75)),new T.Vector3(1,1,1)));return g})]);
  // --- poły kożucha: osobne płaty, żeby falowały w ruchu
  r.skirt=[];for(let i=0;i<8;i++){const a=(i+.5)*PI/4,o=node(B,0,-.02,0);o.rotation.y=a;const w=.98,h=.46,R0=.3,R1=.37,seg=new T.CylinderGeometry(R0,R1,h,5,1,true,-w/2,w);seg.translate(0,-h/2,-R0);
    const g=node(o,0,0,R0*.9,[p(seg,'#4b3024',[0,0,0],[0,0,0],1,COAT2),...wool(11,u=>{const t=(u-.5)*w;return[Math.sin(t)*R1,-h,Math.cos(t)*R1-R0]},.036),
      ...(i%2?[...Array(5)].map((_,k)=>p(box(.055,.011,.012),'#bda37b',[.05,-.1-k*.075,.035+k*.022],[-.3,0,.1])):[p(box(.15,.13,.012),'#6d4732',[-.04,-.27,.085],[-.3,0,.08])])]);r.skirt.push({g,a})}
  // --- haftowany ręcznik
  {const d=(x,y,s)=>p(box(s,s,.012),'#a32c2c',[x,y,.014],[0,0,PI/4]);const L=[p(box(.2,.52,.018),'#8f7b5b',[0,-.26,0],[0,0,0],1,'#ad9874'),p(box(.2,.014,.022),'#a32c2c',[0,-.46,0]),p(box(.2,.01,.022),'#a32c2c',[0,-.49,0])];for(const[x,y]of[[0,-.2],[0,-.29],[.045,-.245],[-.045,-.245],[0,-.245]])L.push(d(x,y,.042));for(let i=0;i<7;i++)L.push(p(cone(.016,.09,3),'#cdb88f',[-.085+i*.028,-.56,0],[PI,0,0]));r.towel=node(B,0,-.01,.335,L)}
  // --- głowa
  const H=r.head=node(B,0,.8,.03,[
    p(keep(ball(.285,14,11),(x,y,z)=>!(z>.13&&y<.13)),RED,[0,.13,-.04],[-.08,0,0],[1.02,1.14,1.1],'#74231f'),
    p(cone(.2,.34,9),'#4e1716',[0,-.02,-.2],[.5,0,0],[1,1,.8],RED),
    ...[-1,1].flatMap(s=>[p(cone(.105,.27,5),RED,[s*.17,.45,-.06],[-.22,0,-s*.36],[1,1,.7],RED2),p(cone(.055,.17,4),'#5b1a19',[s*.175,.42,-.015],[-.22,0,-s*.36],[1,1,.5]),p(cone(.028,.17,4),'#171213',[s*.235,.615,-.1],[-.3,0,-s*.42])]),
    // futrzany brzeg i złoty haft kaptura
    p(tor(.248,.042,7,30,4.4),'#55504b',[0,.1,.155],[0,0,PI/2-2.2],[1,1,.8],'#9c958a'),
    ...[...Array(30)].map((_,i)=>{const t=-2.15+i*4.3/29;return p(ball(.026+.01*(i%3===0),7,5),['#6c675f','#5a5550','#7b746a'][i%3],[Math.sin(t)*(.25+.02*(i%2)),.1+Math.cos(t)*(.255+.02*(i%2)),.17],[i,i,0])}),
    ...[...Array(26)].map((_,i)=>{const t=-1.75+i*3.5/25;return p(box(.032,.012,.012),i%2?GOLD:'#b5542c',[Math.sin(t)*.29,.13+Math.cos(t)*.312,.075],[0,0,-t+(i%2?.6:-.6)])}),
    p(ball(.215,10,8),'#8d654b',[0,.07,.03],[0,0,0],[.95,1.1,.95],SKIN),
    // półmaska: pociemniałe drewno, czoło, kości policzkowe, pysk
    p(keep(new T.IcosahedronGeometry(.24,2),(x,y,z)=>z>.03&&y>-.07),'#4d3822',[0,.09,.045],[0,0,0],[.97,1.08,1],'#8a6d45'),
    p(box(.3,.05,.06),'#7c5f3a',[0,.17,.255],[.25,0,0]),p(box(.05,.2,.07),'#91713f',[0,.1,.28],[-.18,0,0]),p(cone(.05,.12,4),'#5f4628',[0,.005,.31],[1.9,PI/4,0]),
    ...[-1,1].flatMap(s=>[p(box(.095,.035,.03),'#0b0706',[s*.09,.115,.267],[0,s*.35,s*.26]),p(box(.12,.028,.04),'#a3824e',[s*.095,.15,.268],[.1,s*.35,s*.3]),p(box(.09,.04,.03),'#6c5230',[s*.125,.045,.235],[0,s*.5,-s*.35]),p(box(.012,.11,.012),'#4c3820',[s*.055,.225,.235],[-.5,0,s*.25])]),
    p(box(.02,.02,.012),'#a7bf5c',[.05,.235,.24],[-.5,0,.7]),
    // broda: trzy warstwy pasm i wąsy
    ...[...Array(34)].map((_,i)=>{const l=i%3,u=((i*.618)%1-.5)*2,L=[.36,.31,.24][l]*(1-.35*Math.abs(u))+rnd()*.05;return p(cone(.05,L,4),['#2f2e31','#434245','#5a585b'][l],[u*.16*(1-l*.1),-.06-L*.42,.16+l*.045-Math.abs(u)*.07],[PI-.18+l*.02,0,-u*.28],[1,1,.8],['#48464a','#646265','#848180'][l])}),
    ...[-1,1].map(s=>p(cone(.042,.2,5),'#6c6968',[s*.085,-.06,.265],[0,0,s*2.15],[1,1,.8])) ]);
  // --- ręce ze stawem łokciowym
  // rysie futro na barku: czapa z cętkami i postrzępionym brzegiem, rusza się z ramieniem
  const fur=()=>{const R=.2,L=[p(new T.SphereGeometry(R,12,7,0,2*PI,0,PI*.56),'#5e5a55',[0,.02,0],[0,0,0],[1,.85,1],'#8a847c')];
    for(let i=0;i<14;i++){const a=i*2.39996,b=.3+(i%3)*.33,n=new T.Vector3(Math.sin(b)*Math.sin(a),Math.cos(b),Math.sin(b)*Math.cos(a));L.push(p(ball(.022+rnd()*.012,9,6),'#221e1c',[n.x*R*1.01,.02+n.y*R*.86,n.z*R*1.01],aim(n.clone()),[1.35,.28,1]))}
    for(let i=0;i<16;i++){const a=(i+rnd()*.5)/16*2*PI,d=new T.Vector3(Math.sin(a)*.45,-1,Math.cos(a)*.45);L.push(p(cone(.028+rnd()*.012,.08+rnd()*.06,5),['#4f4a45','#5c5650','#45403c','#66605a'][i%4],[Math.sin(a)*R*.99,-.02,Math.cos(a)*R*.99],aim(d),[1.25,1,.6],['#6c665f','#78726a','#5f5a54','#827b72'][i%4]))}
    return L};
  const upper=()=>[...fur(),p(ball(.15,8,6),COAT2,[0,0,0]),p(cyl(.135,.115,.32,9),COAT,[0,-.16,0],[0,0,0],1,COAT2)],fore=()=>[p(ball(.12,8,6),COAT,[0,0,0]),p(cyl(.118,.105,.24,9),COAT,[0,-.12,0],[0,0,0],1,COAT2),...ring(10,.1,-.245,.03),p(cyl(.06,.065,.08,8),SKIN,[0,-.28,0]),p(ball(.078,7,6),LEA,[0,-.34,.01],[0,0,0],[1,.9,1.1]),...[0,1,2].map(i=>p(box(.032,.05,.06),SKIN,[-.036+i*.036,-.39,.03],[.5,0,0]))];
  r.aL=node(B,.38,.47,0,upper());r.aR=node(B,-.38,.47,0,upper());r.eL=node(r.aL,0,-.31,0,fore());r.eR=node(r.aR,0,-.31,0,fore());r.eL.rotation.order=r.eR.rotation.order='YXZ';
  // --- topór: trzonek oplatany rzemieniem, kute ostrze ze znakami
  {const s=new T.Shape();s.moveTo(0,-.075);s.quadraticCurveTo(.13,-.09,.27,-.25);s.quadraticCurveTo(.4,-.02,.3,.26);s.quadraticCurveTo(.15,.1,0,.085);const e=new T.Shape();e.moveTo(.255,-.23);e.lineTo(.27,-.25);e.quadraticCurveTo(.43,-.02,.31,.28);e.lineTo(.285,.235);e.quadraticCurveTo(.355,0,.255,-.23);
    const on=(g,c,x,y,d,c2)=>p(g,c,[x,y,d],[0,0,0],1,c2),blade=[on(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),'#3f4146',0,0,-.03,'#666a70'),on(new T.ExtrudeGeometry(e,{depth:.036,bevelEnabled:false}),'#b9bec5',.012,0,-.018,'#eef1f4'),p(box(.13,.19,.1),'#4b4d52',[-.02,0,0]),...[-1,1].flatMap(z=>[p(box(.075,.075,.01),'#b98e4c',[.14,0,z*.034],[0,0,PI/4]),p(box(.04,.04,.014),'#3f4146',[.14,0,z*.034],[0,0,PI/4])])];
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,-PI/2,-PI/2)).setPosition(0,-.05,.74);for(const g of blade)g.applyMatrix4(m);
    r.tool=node(r.eR,0,-.36,.02,[p(cyl(.034,.04,1.22,8),'#5a3b25',[0,0,.28],[PI/2,0,0]),...[...Array(13)].map((_,i)=>p(tor(.04,.009,4,9),i%2?'#8c6642':'#6f4e32',[0,0,-.22+i*.06],[i%2?.35:-.35,0,0])),p(cyl(.048,.048,.05,8),'#94826c',[0,0,-.33],[PI/2,0,0]),...blade])}
  // --- latarnia z gromnicą w lewej dłoni
  r.held=node(r.eL,0,-.39,.03,[p(tor(.055,.011,4,10),GOLD,[0,-.03,0]),p(cone(.135,.1,6),'#7c5a2c',[0,-.12,0],[0,0,0],1,'#c99b50'),p(cyl(.12,.135,.04,6),'#8c6733',[0,-.43,0]),...[...Array(6)].map((_,i)=>p(cyl(.01,.01,.26,4),'#a87d3f',[Math.cos(i*PI/3)*.108,-.29,Math.sin(i*PI/3)*.108])),...[[0,.16,0],[.05,.11,.02],[-.045,.09,.03]].map(([x,h,z])=>p(cyl(.024,.027,h,7),'#e6d6b0',[x,-.41+h/2,z]))]);
  r.held.children[0].castShadow=false;r.flames=[[0,-.2,0,1],[.05,-.265,.02,.7],[-.045,-.285,.03,.65]].map(([x,y,z,s])=>{const f=new T.Mesh(new T.ConeGeometry(.026,.1,6),glow);f.position.set(x,y,z);f.scale.setScalar(s);r.held.add(f);return f});
  // --- nogi ze stawem kolanowym: szarawary, onuce, buty
  const thigh=()=>[p(ball(.165,9,7),'#3e3a42',[0,-.02,0],[0,0,0],[1,1,1]),p(cyl(.15,.14,.3,9),'#3e3a42',[0,-.17,0],[0,0,0],1,'#57525b'),p(ball(.15,9,6),'#4a454e',[0,-.31,0],[0,0,0],[1,.62,1])],shin=()=>[p(cyl(.088,.08,.28,8),'#7d6750',[0,-.16,0]),...[...Array(5)].map((_,i)=>p(tor(.09,.014,4,10),['#b79f79','#9b835f'][i%2],[0,-.07-i*.05,0],[PI/2+(i%2?.28:-.28),0,0])),p(cyl(.095,.1,.12,9),'#4a3021',[0,-.33,0]),p(ball(.105,8,6),'#4a3021',[0,-.385,.07],[0,0,0],[.92,.62,1.75],'#6c4a34'),p(box(.17,.03,.34),'#271a13',[0,-.44,.07])];
  r.lL=node(root,.15,hip-.02,0,thigh());r.lR=node(root,-.15,hip-.02,0,thigh());r.kL=node(r.lL,0,-.31,0,shin());r.kR=node(r.lR,0,-.31,0,shin());
  return r;
}

// ===== RUCH. s: stan z gry, zwraca wysokość obrotu przy uniku
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},out=x=>1-Math.pow(1-clamp(x,0,1),3),mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
// pozy: [pochylenie, skręt, przechył, bark P x,y,z, łokieć P x,y, topór, bark L x,y,z, łokieć L x,y, biodra, udo L, udo P, kolano L, kolano P]
const qa=new T.Quaternion(),qb=new T.Quaternion(),ea=new T.Euler();
const IDLE=[.06,-.12,0, -.3,0,-.22, -1.15,0,.1, -.3,0,.18, -1.75,-.75, 0, .12,-.16,.1,.16];
const SW={ // zamach, cios, wybrzmienie
  1:[[.1,-1.15,.06, -1.1,0,-1.05, -1.2,0,.9, -.5,0,.35, -1.6,-.5, -.1, -.5,.45,.6,.35],[.26,.95,-.08, -1.5,0,.35, -.12,0,1.42, -.2,0,.5, -1.5,-.5, -.12, -.75,.5,.75,.2],[.2,1.2,-.06, -1.15,0,.75, -.5,0,1.2, -.2,0,.5, -1.6,-.6, -.1, -.6,.4,.65,.2]],
  [-1]:[[.12,1.2,-.05, -1.35,0,.85, -.95,0,.9, -.2,0,.6, -1.5,-.4, -.1, .4,-.5,.3,.6],[.24,-.95,.08, -1.45,0,-.6, -.1,0,1.42, -.5,0,.4, -1.5,-.5, -.12, .5,-.75,.2,.75],[.18,-1.15,.06, -1.15,0,-1, -.4,0,1.2, -.5,0,.35, -1.6,-.6, -.1, .4,-.6,.2,.6]],
  0:[[-.3,-.25,0, -2.75,0,-.15, -1.15,0,.5, -.9,0,.3, -1.7,-.5, .05, .25,-.2,.15,.3],[.72,.15,0, -.95,0,.1, -.1,0,1.35, .3,0,.6, -1.3,-.3, -.27, -1.05,.55,1.15,.45],[.6,.15,0, -.75,0,.1, -.25,0,1.25, .2,0,.5, -1.4,-.4, -.24, -.95,.5,1.05,.45]]};
export function poseKat(r,K,c,t,dt){
  const speed=Math.hypot(K.vx,K.vz),mv=K.s==='free'||K.s==='heal'?clamp(speed/4.6,0,1):0,w=Math.sin(K.walk),co=Math.cos(K.walk),br=Math.sin(t*1.9);let P=IDLE.slice(),k=1-Math.exp(-dt*15),flip=0;
  P[0]+=br*.015;P[3]+=br*.025;P[9]-=br*.03;P[14]+=br*.008;
  if(mv>.02){P[0]+=.2*mv;P[1]+=-w*.17*mv;P[2]+=co*.035*mv;P[3]+=w*.42*mv;P[6]-=.12*mv;P[9]-=w*.1*mv;P[14]+=(Math.abs(co)*.085-.05)*mv;
    P[15]=P[15]*(1-mv)-w*.88*mv;P[16]=P[16]*(1-mv)+w*.88*mv;P[17]=P[17]*(1-mv)+(.22+.95*Math.max(0,co))*mv;P[18]=P[18]*(1-mv)+(.22+.95*Math.max(0,-co))*mv}
  if(K.lamp>.05&&K.s==='free'){const u=ease(K.lamp);P[0]-=.12*u;P[1]+=.3*u;P[9]+=(-2.75-P[9])*u;P[11]+=(-.1-P[11])*u;P[12]+=(-.22-P[12])*u;P[13]*=1-u}
  if(K.s==='atk'){const[a,b,d]=SW[c.dir],e=K.t-c.w;k=1-Math.exp(-dt*(K.t<c.w?30:55));P=e<0?mix(P,a,out(K.t/(c.w*.8))):e<.085?mix(a,b,out(e/.085)):mix(b,d,ease((e-.085)/(c.e-c.w)));}
  else if(K.s==='roll'){const u=clamp(K.t/.4,0,1);flip=u*2*PI;P=[1.05,0,0,-.9,0,.25,-1.9,0,.4,-.9,0,-.1,-2,-.5,-.2,-1.65,-1.5,1.9,1.8];if(u>=1)flip=0;k=1-Math.exp(-dt*26)}
  else if(K.s==='heal'){const u=ease(K.t/.3)*(1-ease((K.t-.6)/.2));P[0]+=.2*u;P[9]+=(-1.25-P[9])*u;P[12]+=(-1.9-P[12])*u;P[13]+=(-.95-P[13])*u}
  else if(K.s==='hurt')P=[-.42,.25,.12,-.5,0,-.95,-.6,0,.2,-.4,0,.9,-1,-.2,-.06,-.3,.35,.5,.3];
  else if(K.s==='dead'){const u=ease(K.t/.5);P=mix(P,[.75,0,.1,-.2,0,-.3,-.3,0,1,-.7,0,.2,-1.3,-.5,-.36,-.35,.55,1.95,1.1],u);if(K.t>.6){const q=ease((K.t-.6)/.6);P=mix(P,[1.35,.1,.2,-1.2,0,-.5,-.5,0,1.3,-1.9,0,.2,-.4,0,-.62,-.1,.1,1.5,1.4],q)}}
  const go=(o,x,y,z)=>{o.rotation.x+=(x-o.rotation.x)*k;o.rotation.y+=(y-o.rotation.y)*k;o.rotation.z+=(z-o.rotation.z)*k};
  r.body.position.y+=(r.hip+P[14]-r.body.position.y)*k;const hy=r.body.position.y-.02;r.lL.position.y=r.lR.position.y=hy;
  go(r.body,P[0],P[1],P[2]);go(r.head,-P[0]*.75-.1,-P[1]*.7,-P[2]);go(r.aR,P[3],P[4],P[5]);go(r.eR,P[6],P[7],0);go(r.tool,P[8],0,0);go(r.aL,P[9],P[10],P[11]);go(r.eL,P[12],P[13],0);go(r.lL,P[15],0,.05);go(r.lR,P[16],0,-.05);go(r.kL,P[17],0,0);go(r.kR,P[18],0,0);
  // latarnia wisi pionowo i lekko się kołysze
  r.sway=(r.sway||0)+((r.swv=(r.swv||0)*Math.exp(-dt*3)+(-(r.sway||0)*60-(speed-(r.osp||0))*1.6/Math.max(dt,.004)*.016)*dt))*dt*1;r.osp=speed;
  qa.copy(r.body.quaternion).multiply(r.aL.quaternion).multiply(r.eL.quaternion).invert();
  qb.setFromEuler(ea.set(clamp(r.sway*6,-.5,.5)+Math.sin(t*2.3)*.04+w*.12*mv,0,Math.sin(t*1.7)*.03));r.held.quaternion.copy(qa.multiply(qb));
  // poły kożucha: odchylają się od nóg i ciągną za ruchem
  const drag=clamp(speed/10,0,.75),tw=(r.ob===undefined?0:(r.body.rotation.y-r.ob)/Math.max(dt,.004));r.ob=r.body.rotation.y;
  for(const{g,a}of r.skirt){const f=Math.cos(a),s=Math.sin(a),leg=s>0?r.lL.rotation.x:r.lR.rotation.x,push=Math.max(0,-leg*f)*.85,want=-(push+Math.max(0,-f)*drag*.75+clamp(Math.abs(tw)*.028,0,.4)+.02+.02*Math.sin(t*2+a*2))+r.body.rotation.x*f*.75;g.rotation.x+=(clamp(want,-1.1,.35)-g.rotation.x)*(1-Math.exp(-dt*13))}
  {const lift=Math.max(0,-r.lL.rotation.x,-r.lR.rotation.x)*.5;r.towel.rotation.x+=(-lift-.05+r.body.rotation.x*.75+drag*.1-r.towel.rotation.x)*(1-Math.exp(-dt*10));r.towel.rotation.z+=(-w*.13*mv-r.towel.rotation.z)*(1-Math.exp(-dt*8))}
  r.flames.forEach((f,i)=>f.scale.y=(i?.7:1)*(1+.18*Math.sin(t*17+i*2)));
  return flip;
}
