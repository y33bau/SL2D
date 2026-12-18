// Kat Pokutnik według wzoru z gry 2D (assets/hd/rys_wzor.webp): rysi kaptur, drewniana półmaska,
// siwa broda, rysie futro, zszywany kożuch, haftowany ręcznik, tarcza na plecach, latarnia w lewej ręce.
import * as T from 'three';
import {p,join,rnd} from '../../gromnica-3d/modele.js?v=17';
const cone=(r,h,n=6)=>new T.ConeGeometry(r,h,n),cyl=(a,b,h,n=9)=>new T.CylinderGeometry(a,b,h,n),box=(x,y,z)=>new T.BoxGeometry(x,y,z),ball=(r,w=9,h=7)=>new T.SphereGeometry(r,w,h),ico=(r,d=0)=>new T.IcosahedronGeometry(r,d),tor=(r,t,a=5,b=16,arc)=>new T.TorusGeometry(r,t,a,b,arc),lathe=(pts,n=14)=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),n);
const PI=Math.PI,COAT='#463b35',COAT2='#63574e',CREAM=['#9c865f','#84704f','#b09a72'],RED='#581a1a',RED2='#7c2623',GOLD='#d09a45',SKIN='#b98a68',LEA='#4d3222';
// zostawia tylko trójkąty spełniające warunek (otwór w kapturze, półmaska)
function keep(g,f){g=g.toNonIndexed();const a=g.attributes.position,o=[];for(let i=0;i<a.count;i+=3){const c=k=>(a['get'+k](i)+a['get'+k](i+1)+a['get'+k](i+2))/3;if(f(c('X'),c('Y'),c('Z')))for(let j=0;j<3;j++)o.push(a.getX(i+j),a.getY(i+j),a.getZ(i+j))}
  const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(o,3));r.setAttribute('normal',new T.Float32BufferAttribute(o.slice(),3));r.setAttribute('uv',new T.Float32BufferAttribute(new Array(o.length/3*2).fill(0),2));return r}
const aim=d=>{const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));return[e.x,e.y,e.z]};
// kłębki baraniego futra wzdłuż łuku
const wool=(n,f,s=.05)=>[...Array(n)].map((_,i)=>p(ball(s*(.8+rnd()*.5),6,5),CREAM[i%3],f(i/(n-1||1)),[rnd()*6,rnd()*6,0]));

// Półmaska z dwóch symetrycznych połówek. Przekroje od nosa do górnej krawędzi.
// Osobne uskoki pod łukiem brwiowym i nad policzkiem tworzą głębokie oczodoły.
function mask(){
  const x=[0,.035,.065,.11,.155,.19,.218];
  const rows=[
    [[-.013,.356],[.018,.293],[.035,.267],[.014,.246],[.037,.214],[.057,.175],[.07,.116]],
    [[.065,.335],[.074,.29],[.069,.277],[.075,.26],[.094,.224],[.102,.182],[.115,.124]],
    [[.077,.332],[.089,.284],[.084,.271],[.09,.254],[.106,.215],[.113,.18],[.126,.123]],
    [[.089,.328],[.095,.252],[.092,.236],[.095,.218],[.111,.189],[.118,.166],[.13,.122]],
    [[.12,.316],[.131,.252],[.138,.238],[.143,.22],[.136,.19],[.138,.169],[.14,.122]],
    [[.141,.31],[.133,.3],[.142,.292],[.149,.27],[.142,.232],[.144,.192],[.15,.135]],
    [[.164,.296],[.158,.29],[.169,.28],[.18,.258],[.185,.222],[.18,.184],[.17,.142]],
    [[.224,.27],[.224,.266],[.226,.26],[.23,.237],[.226,.203],[.212,.177],[.197,.141]],
    [[.305,.213],[.301,.21],[.293,.205],[.281,.192],[.265,.168],[.24,.148],[.22,.13]]
  ];
  const wood=['#423932','#53473b','#392f29','#151316','#302a26','#705f49','#52483e','#493f36'];
  const core=surface(16,8,(a,v)=>{
    const t=1-v,phi=a*2*PI,w=Math.sqrt(1-t*t)*.15+.003;
    return [w*Math.sin(phi),-.03-.386*t,.201+.062*Math.sin(t*2.36)+w*.39*Math.cos(phi)];
  });
  const parts=[p(core,'#646773',[0,0,0],[0,0,0],1,'#302f36')];
  for(const s of [-1,1]){
    // Współrzędne w siatce przekrojów. Ryt leży na tych samych płaszczyznach co drewno.
    const point=(u,v,d=0)=>{
      const i=Math.min(5,Math.floor(u)),j=Math.min(7,Math.floor(v));
      const a=u-i,b=v-j,lerp=T.MathUtils.lerp;
      const val=k=>lerp(lerp(rows[j][i][k],rows[j][i+1][k],a),lerp(rows[j+1][i][k],rows[j+1][i+1][k],a),b);
      return [s*lerp(x[i],x[i+1],a),val(0),val(1)+d];
    };
    for(let j=0;j<8;j++)for(let i=0;i<6;i++){
      const eye=i>=1&&i<=3&&j>=2&&j<=4;
      const c=eye?(j===3?'#030204':'#1c1513'):i===0?'#635442':j===3?'#44392f':wood[j];
      const color=new T.Color(c).multiplyScalar([1,.87,1.04,.94,1.13,.79][i]);
      parts.push(p(surface(1,1,(u,v)=>point(i+(s>0?u:1-u),j+v)),color));
    }
    // Dolna krawędź maski powraca do twarzy.
    parts.push(p(surface(6,1,(u,v)=>{
      const [a,b,c]=point(u*6,0);
      return [a*(.84+.16*v),b+.012*(1-v),c-(1-v)*(.142-.068*u)];
    }),'#352821'));
    const cut=(a,b,c,d,w,col,z=.005)=>{
      const len=Math.hypot(d-b,c-a);
      parts.push(p(surface(8,1,(u,v)=>{
        const t=(v-.5)*w/len;
        return point(Math.abs(a+(c-a)*u+(b-d)*t),b+(d-b)*u+(c-a)*t,z);
      }),col));
    };
    for(const [a,b,c,d] of [[0,6.16,1.05,6.78],[1.05,6.78,0,7.44]]){
      cut(a,b,c,d,.38,'#241e1a');cut(a,b,c,d,.17,'#a08a65',.008);
    }
    for(let i=0;i<3;i++){
      const a=2.3+i*.72;
      cut(a,.39,a+.53,1.36,.18,'#211b19');
      cut(a+.13,.45,a+.64,1.34,.075,'#796950');
    }
    // Słoje i krawędzie dłuta na skroniach.
    for(let i=0;i<4;i++){
      const a=1.5+i*.85;
      cut(a,6.15,a+.55,7.88-i*.12,.07,i%2?'#362f29':'#695d4e');
    }
  }
  return parts;
}

// Płaty modelowane po powierzchni ubrania. Ostatni argument funkcji at to odstęp od tkaniny.
function surface(nx,ny,at){
  const g=new T.PlaneGeometry(1,1,nx,ny),v=g.attributes.position;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.setXYZ(j*(nx+1)+i,...at(i/nx,1-j/ny));
  return g;
}
// Trzy warstwy loków. Przekroje zwężają się i skręcają ku siwym końcom.
function beard(){
  const parts=[];
  // Dwie dolne warstwy zachowują kolejność losowania poprzedniego modelu.
  const variation=Array.from({length:34},()=>rnd());
  for(let i=0;i<51;i++){
    const layer=Math.floor(i/17),u=(i%17-8)/8,n=variation[i%34],side=i%2?1:-1;
    const length=(.456-layer*.062)*(1-.44*Math.pow(Math.abs(u),1.7))+.04*(n-.5);
    const lock=surface(6,8,(a,v)=>{
      const t=1-v,phi=a*2*PI,wave=Math.sin(8*t+i*2.39);
      const r=(.023+.008*n)*(1-.3*t)*Math.min(1.0,3.8*v+.025);
      const x=u*(.171-.082*t*t)+.014*wave+side*.013*t;
      const z=.201+.033*layer-.085*u*u+.058*Math.sin(t*2.36)+.012*wave;
      return [x+r*Math.sin(phi),-.022+.051*u*u-length*t,z+r*Math.cos(phi)];
    });
    parts.push(p(lock,['#696e7b','#868998','#989ca7'][i%3],[0,0,0],[0,0,0],1,['#302f34','#3c3b42','#43434b'][layer]));
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const moustache=surface(7,8,(a,t)=>{
      const phi=a*2*PI,r=(.018+.016*Math.sin(t*PI))*(1-t*t*.96);
      return [s*(.163*t-.005),-.015-i*.015-.074*t*t+.004*Math.sin(7*t)+r*Math.sin(phi),
        .292+i*.01-.071*t*t+r*Math.cos(phi)];
    });
    parts.push(p(moustache,'#aaa8a1',[0,0,0],[0,0,0],1,'#515057'));
  }
  return parts;
}

function patch(at,w,h,tilt,color){
  const point=(x,y,d)=>at(x-y*tilt,y+x*tilt,d);
  const parts=[p(surface(6,3,(u,v)=>point((u-.5)*w,(v-.5)*h,.003)),color)];
  // Krótkie ściegi krzyżykowe przechodzą przez brzeg łaty.
  for(const s of [-1,1])for(const side of [true,false]){
    const len=side?h:w,n=Math.round(len/.035);
    for(let i=0;i<n;i++)for(const dir of [-1,1]){
      const mid=len*((i+.5)/n-.5);
      parts.push(p(surface(2,1,(u,v)=>{
        const x=(u-.5)*.026,y=dir*x+(v-.5)*.012;
        return side?point(s*w/2+x,mid+y,.006):point(mid+x,s*h/2+y,.006);
      }),'#b6a384'));
    }
  }
  return parts;
}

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
    p(lathe([[.3,-.08],[.315,.05],[.33,.2],[.36,.36],[.35,.5],[.24,.62],[.1,.66]],32),COAT,[0,0,0],[0,0,0],[1,1,.86],COAT2),
    ...patch((x,y,d)=>{
      const a=-.42+x/.33,r=.33+y*.16+d;
      return [Math.sin(a)*r,.2+y,Math.cos(a)*r*.86];
    },.135,.12,-.14,'#41362f'),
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
  r.skirt=[];
  for(let i=0;i<8;i++){
    const a=(i+.5)*PI/4,o=node(B,0,-.02,0);o.rotation.y=a;
    const w=1.02,h=.227,R0=.3,R1=.362;
    const at=(t,y,d=0)=>{
      const r=R0-(R1-R0)*y/h+d+.022;
      return [Math.sin(t)*r,y,Math.cos(t)*r-R0];
    };
    const pieces=[p(surface(12,1,(u,v)=>at((u-.5)*w,(v-1)*h)),COAT,[0,0,0],[0,0,0],1,COAT2),
      ...wool(11,u=>at((u-.5)*w,-h),.022)];
    if(i===7){
      // Listwa biegnie obok haftowanego ręcznika, na tej samej połowie co dzwonek.
      pieces.push(p(cyl(.028,.03,h,10),CREAM[0],at(-.04,-h/2,.006),[-Math.atan((R1-R0)/h),0,0],[1,1.04,.78],CREAM[2]));
    }
    const mend={1:[-.06,.115,.15,.13,.14,'#736557'],5:[.03,.115,.1,.15,-.1,'#40352f'],6:[.06,.125,.12,.09,.08,'#766858']}[i];
    if(mend){
      const [t,y,...args]=mend;
      pieces.push(...patch((x,v,d)=>at(t+x/.34,v-y,d),...args));
    }
    const g=node(o,0,0,R0*.9,pieces);
    r.skirt.push({g,a});
  }
  // --- haftowany ręcznik
  {const d=(x,y,s)=>p(box(s,s,.012),'#a32c2c',[x,y,.014],[0,0,PI/4]);const L=[p(box(.2,.52,.018),'#8f7b5b',[0,-.26,0],[0,0,0],1,'#ad9874'),p(box(.2,.014,.022),'#a32c2c',[0,-.46,0]),p(box(.2,.01,.022),'#a32c2c',[0,-.49,0])];for(const[x,y]of[[0,-.2],[0,-.29],[.045,-.245],[-.045,-.245],[0,-.245]])L.push(d(x,y,.042));for(let i=0;i<7;i++)L.push(p(cone(.016,.09,3),'#cdb88f',[-.085+i*.028,-.56,0],[PI,0,0]));r.towel=node(B,0,-.01,.335,L);r.towel.scale.y=.74}
  // --- głowa
  const H=r.head=node(B,0,.8,.03,[
    p(keep(ball(.285,14,11),(x,y,z)=>!(z>.13&&y<.13)),RED,[0,.13,-.04],[-.08,0,0],[1.02,1.14,1.1],'#74231f'),
    p(cone(.2,.34,9),'#4e1716',[0,-.02,-.2],[.5,0,0],[1,1,.8],RED),
    ...[-1,1].flatMap(s=>[p(cone(.105,.27,5),RED,[s*.17,.45,-.06],[-.22,0,-s*.36],[1,1,.7],RED2),p(cone(.055,.17,4),'#5b1a19',[s*.175,.42,-.015],[-.22,0,-s*.36],[1,1,.5]),p(cone(.028,.17,4),'#171213',[s*.235,.615,-.1],[-.3,0,-s*.42])]),
    // futrzany brzeg i złoty haft kaptura
    p(tor(.248,.042,7,30,4.4),'#55504b',[0,.1,.155],[0,0,PI/2-2.2],[1,1,.8],'#9c958a'),
    ...[...Array(30)].map((_,i)=>{const t=-2.15+i*4.3/29;return p(ball(.026+.01*(i%3===0),7,5),['#6c675f','#5a5550','#7b746a'][i%3],[Math.sin(t)*(.25+.02*(i%2)),.1+Math.cos(t)*(.255+.02*(i%2)),.17],[i,i,0])}),
    ...[...Array(26)].map((_,i)=>{const t=-1.75+i*3.5/25;return p(box(.032,.012,.012),i%2?GOLD:'#b5542c',[Math.sin(t)*.29,.13+Math.cos(t)*.312,.075],[0,0,-t+(i%2?.6:-.6)])}),
    p(ball(.207,16,12),'#40291f',[0,.065,.014],[0,0,0],[.96,1.1,.95],'#684936'),
    ...mask(),
    ...beard()]);
  H.scale.setScalar(.92);
  // --- ręce ze stawem łokciowym
  // rysie futro na barku: czapa z cętkami i postrzępionym brzegiem, rusza się z ramieniem
  const fur=()=>{const R=.2,L=[p(new T.SphereGeometry(R,12,7,0,2*PI,0,PI*.56),'#5e5a55',[0,.02,0],[0,0,0],[1,.85,1],'#8a847c')];
    for(let i=0;i<14;i++){const a=i*2.39996,b=.3+(i%3)*.33,n=new T.Vector3(Math.sin(b)*Math.sin(a),Math.cos(b),Math.sin(b)*Math.cos(a));L.push(p(ball(.022+rnd()*.012,9,6),'#221e1c',[n.x*R*1.01,.02+n.y*R*.86,n.z*R*1.01],aim(n.clone()),[1.35,.28,1]))}
    for(let i=0;i<16;i++){const a=(i+rnd()*.5)/16*2*PI,d=new T.Vector3(Math.sin(a)*.45,-1,Math.cos(a)*.45);L.push(p(cone(.028+rnd()*.012,.08+rnd()*.06,5),['#4f4a45','#5c5650','#45403c','#66605a'][i%4],[Math.sin(a)*R*.99,-.02,Math.cos(a)*R*.99],aim(d),[1.25,1,.6],['#6c665f','#78726a','#5f5a54','#827b72'][i%4]))}
    return L};
  const upper=()=>[...fur(),p(ball(.15,8,6),COAT2,[0,0,0]),p(cyl(.135,.115,.32,9),COAT,[0,-.16,0],[0,0,0],1,COAT2)];
  // Zaokrąglone kostki dłoni, szersze od strony palców.
  const fist=()=>{
    const g=ball(1,12,8),v=g.attributes.position;
    const curve=x=>Math.sign(x)*Math.pow(Math.abs(x),.72);
    for(let i=0;i<v.count;i++)v.setXYZ(i,curve(v.getX(i)),curve(v.getY(i)),curve(v.getZ(i)));
    return g;
  };
  const fore=side=>{
    // Pięść otacza punkt obrotu uchwytu, dzięki czemu trzonek może obracać się w dłoni.
    const left=side>0,y=left?-.37:-.36,z=left?.03:.02;
    return [
      p(ball(.12,10,7),COAT,[0,0,0]),
      p(cyl(.118,.105,.24,12),COAT,[0,-.12,0],[0,0,0],1,COAT2),
      p(tor(.097,.035,10,24),CREAM[0],[0,-.238,0],[PI/2,0,0],[1,1,1],CREAM[2]),
      p(cyl(.079,.063,.087,12),LEA,[0,-.286,0]),
      p(fist(),'#523425',[side*.013,y+.01,z-.008],[0,0,0],[.071,.074,.071],'#754d37'),
      ...[0,1,2,3].map(i=>{
        const offset=(i-1.5)*.034;
        const pos=left?[offset,y-.032,z+.018]:[-.002,y-.046,z+offset];
        return p(fist(),'#80513b',pos,[0,0,0],left?[.018,.034,.057]:[.065,.038,.018],SKIN);
      }),
      p(ball(.04,12,8),'#935841',[-side*.061,y-.006,z+.037],[.94,0,-side*.37],[.83,1.52,1],SKIN)
    ];
  };
  r.aL=node(B,.38,.47,0,upper());r.aR=node(B,-.38,.47,0,upper());r.eL=node(r.aL,0,-.31,0,fore(1));r.eR=node(r.aR,0,-.31,0,fore(-1));r.eL.rotation.order=r.eR.rotation.order='YXZ';
  // --- topór: trzonek oplatany rzemieniem, kute ostrze ze znakami
  {const s=new T.Shape();s.moveTo(0,-.075);s.quadraticCurveTo(.13,-.09,.27,-.25);s.quadraticCurveTo(.4,-.02,.3,.26);s.quadraticCurveTo(.15,.1,0,.085);const e=new T.Shape();e.moveTo(.255,-.23);e.lineTo(.27,-.25);e.quadraticCurveTo(.43,-.02,.31,.28);e.lineTo(.285,.235);e.quadraticCurveTo(.355,0,.255,-.23);
    const on=(g,c,x,y,d,c2)=>p(g,c,[x,y,d],[0,0,0],1,c2),blade=[on(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),'#3f4146',0,0,-.03,'#666a70'),on(new T.ExtrudeGeometry(e,{depth:.036,bevelEnabled:false}),'#b9bec5',.012,0,-.018,'#eef1f4'),p(box(.13,.19,.1),'#4b4d52',[-.02,0,0]),...[-1,1].flatMap(z=>[p(box(.075,.075,.01),'#b98e4c',[.14,0,z*.034],[0,0,PI/4]),p(box(.04,.04,.014),'#3f4146',[.14,0,z*.034],[0,0,PI/4])])];
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,-PI/2,-PI/2)).setPosition(0,-.05,.74);for(const g of blade)g.applyMatrix4(m);
    r.tool=node(r.eR,0,-.36,.02,[p(cyl(.034,.04,1.22,8),'#5a3b25',[0,0,.28],[PI/2,0,0]),...[...Array(13)].map((_,i)=>p(tor(.04,.009,4,9),i%2?'#8c6642':'#6f4e32',[0,0,-.22+i*.06],[i%2?.35:-.35,0,0])),p(cyl(.048,.048,.05,8),'#94826c',[0,0,-.33],[PI/2,0,0]),...blade])}
  // --- latarnia z gromnicą w lewej dłoni
  r.held=node(r.eL,0,-.39,.03,[p(tor(.055,.011,4,10),GOLD,[0,-.03,0]),p(cone(.135,.1,6),'#7c5a2c',[0,-.12,0],[0,0,0],1,'#c99b50'),p(cyl(.12,.135,.04,6),'#8c6733',[0,-.43,0]),...[...Array(6)].map((_,i)=>p(cyl(.01,.01,.26,4),'#a87d3f',[Math.cos(i*PI/3)*.108,-.29,Math.sin(i*PI/3)*.108])),...[[0,.16,0],[.05,.11,.02],[-.045,.09,.03]].map(([x,h,z])=>p(cyl(.024,.027,h,7),'#e6d6b0',[x,-.41+h/2,z]))]);
  r.held.children[0].castShadow=false;r.flames=[[0,-.2,0,1],[.05,-.265,.02,.7],[-.045,-.285,.03,.65]].map(([x,y,z,s])=>{const f=new T.Mesh(new T.ConeGeometry(.026,.1,6),glow);f.position.set(x,y,z);f.scale.setScalar(s);r.held.add(f);return f});
  // --- nogi ze stawem kolanowym: szarawary, onuce, buty
  const thigh=()=>{
    // Fałdy zbierają się tuż nad wiązaniem onucy.
    const pants=lathe([[.09,-.416],[.118,-.397],[.113,-.374],[.14,-.354],[.15,-.307],
      [.137,-.289],[.151,-.253],[.149,-.205],[.137,-.145],[.126,0],[.08,.04]],24);
    const v=pants.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),y=v.getY(i),z=v.getZ(i),a=Math.atan2(x,z);
      const fold=1+.046*Math.cos(8*a+4*y);
      v.setXYZ(i,x*fold*.92,y+.009*Math.sin(3*a+17*y),z*fold);
    }
    return [p(pants,'#686872',[0,0,0],[0,0,0],1,'#33323b'),
      p(ball(.138,12,8),'#35343c',[0,-.017,0],[0,0,0],[.96,1,1],'#494853')];
  };
  const shin=()=>{
    const parts=[p(lathe([[.081,-.3],[.092,-.21],[.097,-.11],[.106,-.055],[.089,0]],16),
      '#978368',[0,0,0],[0,0,0],1,'#c4b498')];
    // Dwa rzemienie o przeciwnym skręcie, odkryte płótno między nimi.
    for(const dir of [-1,1]){
      const strap=surface(48,1,(u,v)=>{
        const a=dir*(u-.5)*2*PI,y=-.082-.168*u+.021*(v-.5);
        const r=.116+y*.083+.001*dir;
        return [r*Math.sin(a),y,r*Math.cos(a)];
      });
      parts.push(p(strap,'#412c20',[0,0,0],[0,0,0],1,'#674c37'));
    }
    parts.push(p(lathe([[.086,-.413],[.097,-.349],[.09,-.3],[.104,-.282],[.105,-.25],[.088,-.241]],16),
      '#372622',[0,0,0],[0,0,0],1,'#614534'));
    // Podbicie, nosek i podeszwa korzystają z tych samych przekrojów [z, szerokość, dół, góra].
    const boot=[[-.112,.004,-.422,-.355],[-.091,.066,-.43,-.315],[-.04,.099,-.43,-.294],
      [.042,.108,-.43,-.293],[.116,.104,-.43,-.34],[.195,.099,-.425,-.359],
      [.247,.069,-.408,-.35],[.283,.028,-.369,-.328],[.292,.003,-.343,-.326]];
    for(const sole of [true,false]){
      const leather=surface(boot.length-1,16,(u,v)=>{
        const [z,w,b,t]=boot[Math.round(u*(boot.length-1))],a=v*2*PI;
        const y=sole?b-.011+.017*Math.tanh(6*Math.cos(a)):b+(t-b)*Math.max(0,Math.cos(a));
        const width=sole?(w+.004)*Math.tanh(5*Math.sin(a)):w*Math.sin(a);
        return [width,y,z];
      });
      // Zamknięcie noska i pięty.
      const indices=Array.from(leather.index.array);
      for(const end of [0,boot.length-1]){
        for(let i=1;i<15;i++){
          const a=end+i*boot.length,b=a+boot.length;
          indices.push(end,...(end?[a,b]:[b,a]));
        }
      }
      leather.setIndex(indices);
      parts.push(p(leather,sole?'#211a19':'#392722',[0,0,0],[0,0,0],1,sole?'#3b2c26':'#674c3c'));
    }
    return parts;
  };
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
