// Gromnica 3D: prototyp Doliny Watr. Jednostka = około metra. Kierunek a: (sin a, cos a).
import * as T from 'three';
import {p as part,join,rnd} from './modele.js?v=17';
import {props} from './otoczenie.js?v=17';
import {kat,poseKat} from './kat.js?v=17';
import {bladnik,owczarz,wypalony,czuhajster,poseFoe} from './wrogowie.js?v=17';
const $=id=>document.getElementById(id),TOUCH=matchMedia('(pointer:coarse)').matches||location.search.includes('dotyk');
if(TOUCH)document.body.classList.add('touch');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},hyp=Math.hypot;
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k,diff=(a,b)=>Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)));
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=sm(0,1,x-i),v=sm(0,1,z-j);return(hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1+9,z*2.1)*.28+vn(x*4.3,z*4.3+5)*.17;

// ===== MAPA: polany i ścieżki. Wszystko poza nimi to stoki.
const SPOT={start:[-34,24,6],rozstaj:[-20,14,5],gaj:[-25,-5,8.5],potok:[2,17,9],kolyba:[22,0,8.5],srodek:[-3,0,6],brama:[3,-13,3.2],jar:[8,-22,2.6],krag:[16,-35,12.5],mogila:[38,12,4]};
const WAYS=[['start','rozstaj',2.8],['rozstaj','gaj',2.6],['rozstaj','potok',2.8],['gaj','srodek',2.6],['potok','srodek',2.6],['potok','kolyba',2.8],['kolyba','srodek',2.6],['srodek','brama',2.8],['brama','jar',2.4],['jar','krag',2.6],['kolyba','mogila',2]];
const seg=(x,z,[ax,az],[bx,bz])=>{const dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);return hyp(x-ax-dx*t,z-az-dz*t)};
const pathD=(x,z)=>{let d=99;for(const[a,b]of WAYS)d=Math.min(d,seg(x,z,SPOT[a],SPOT[b]));return d};
function sd(x,z){let d=99;for(const k in SPOT){const[a,b,r]=SPOT[k];d=Math.min(d,hyp(x-a,z-b)-r)}for(const[a,b,r]of WAYS)d=Math.min(d,seg(x,z,SPOT[a],SPOT[b])-r);return d+(vn(x*.35,z*.35)-.5)*2}
const grad=(x,z)=>{const e=.3,a=sd(x+e,z)-sd(x-e,z),b=sd(x,z+e)-sd(x,z-e),l=hyp(a,b)||1;return[a/l,b/l]};
const brook=x=>20.5+Math.sin(x*.16)*2.6+x*.08; // potok płynie przez polanę
function height(x,z){
  const d=sd(x,z);let h=(fbm(x*.25,z*.25)-.5)*.35;
  if(d>0){const[gx,gz]=grad(x,z),back=sm(-.1,.7,-(gx+gz)*.707),s=.42+back*1.5;h+=Math.min(d*s,3+back*5)*sm(0,1.2,d)+sm(2,9,d)*(fbm(x*.13,z*.13)-.3)*5*(.45+back*.8)}
  return h-sm(2.1,.5,Math.abs(z-brook(x)))*(.55+Math.max(0,h)*.85);
}

// ===== SCENA
const R=new T.WebGLRenderer({antialias:!TOUCH,powerPreference:'high-performance'});document.body.prepend(R.domElement);
R.setPixelRatio(Math.min(devicePixelRatio,TOUCH?1.5:2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.2;
const S=new T.Scene();S.background=new T.Color('#0c0b13');S.fog=new T.Fog('#0c0b13',27,50);
const C=new T.PerspectiveCamera(31,1,1,80),CAM=new T.Vector3(10.2,13.4,10.2);
const hemi=new T.HemisphereLight('#6f7fb4','#3a2c30',1.9);S.add(hemi);
const sun=new T.DirectionalLight('#a3aedd',2.3);sun.castShadow=true;sun.shadow.mapSize.setScalar(TOUCH?1024:2048);Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:70});sun.shadow.bias=-.0008;sun.shadow.normalBias=.05;S.add(sun,sun.target);
const rim=new T.DirectionalLight('#c4452e',.55);rim.position.set(-20,9,-24);S.add(rim);
const U={uT:{value:0},uKat:{value:new T.Vector3(0,0,-30)},uPos:{value:new T.Vector3()},uW:{value:new T.Vector3()}};
// wspólna przeróbka materiałów: cień „okienka” przed Katem, poświata krawędzi, wiatr w trawie
function dress(m,{cut=false,rimc=0,wind=false,leaf=false,soft=false}={}){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    if(wind)s.vertexShader='uniform float uT;uniform vec3 uPos;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 ip=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float yy=max(0.,position.y);
      transformed.x+=(sin(uT*1.6+ip.x*.35+ip.z*.2)+.5*sin(uT*3.7+ip.z))*.11*yy;
      vec2 aw=ip.xz-uPos.xz;float nr=smoothstep(1.3,.2,length(aw));transformed.xz+=normalize(aw+.001)*nr*yy*.8;transformed.y-=nr*yy*.4;`);
    if(leaf)s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 ip=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float yy=max(0.,position.y-.6);transformed.x+=(sin(uT*1.1+ip.x*.3)*.035+sin(uT*2.9+position.x*2.+position.y*3.+ip.z)*.022)*yy;transformed.z+=sin(uT*2.3+position.z*3.+ip.x)*.018*yy;`);
    s.fragmentShader='uniform vec3 uKat;\n'+s.fragmentShader;
    if(cut)s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      {float dz=uKat.z-vViewPosition.z;vec2 q=-vViewPosition.xy/vViewPosition.z*uKat.z-uKat.xy;
      if(dz>${cut===true?'.9':cut.toFixed(1)}){float k=1.-smoothstep(1.5,2.7,length(q));vec2 f=mod(floor(gl_FragCoord.xy),2.);float b=(f.x*2.+f.y*3.-4.*f.x*f.y)*.25+.12;if(k>b)discard;}}`);
    if(soft)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{float l=dot(outgoingLight,vec3(.3,.5,.2));float la=max(.02,dot(diffuseColor.rgb,vec3(.3,.5,.2)));outgoingLight=mix(outgoingLight,diffuseColor.rgb*l/la,.5)/(1.+max(0.,l-.14)*2.2);}
      #include <opaque_fragment>`);
    if(rimc)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=vec3(.6,.6,.72)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6)*${rimc.toFixed(2)};
      #include <opaque_fragment>`);
  };m.customProgramCacheKey=()=>[cut,rimc,wind,leaf,soft].join();return m;
}
const matte=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide,shadowSide:T.DoubleSide,...o});
const worldMat=dress(matte(),{cut:true}),leafMat=dress(matte(),{cut:true,leaf:true}),grassMat=dress(matte(),{wind:true}),stuffMat=matte({roughness:.95});
const charMat=k=>dress(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,flatShading:true}),{rimc:k,soft:true});

{ // teren
  const X0=-52,X1=56,Z0=-56,Z1=44,st=.5,nx=(X1-X0)/st,nz=(Z1-Z0)/st,g=new T.PlaneGeometry(X1-X0,Z1-Z0,nx,nz);g.rotateX(-Math.PI/2);g.translate((X0+X1)/2,0,(Z0+Z1)/2);
  const a=g.attributes.position,c=new Float32Array(a.count*3),k=new T.Color(),C1=new T.Color('#4d4a2a'),C2=new T.Color('#7d6638'),C3=new T.Color('#5c4a36'),ROCK=new T.Color('#4b4953'),WAY=new T.Color('#8a7150'),ASH=new T.Color('#2c282b'),MUD=new T.Color('#3b3630');
  const fires=['gaj','potok','kolyba'].map(n=>SPOT[n]);
  for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),d=sd(x,z),h=height(x,z);a.setY(i,h);
    const n=fbm(x*.5,z*.5),sl=hyp(height(x+.3,z)-h,height(x,z+.3)-h)/.3;
    k.copy(C1).lerp(C2,sm(.3,.7,n));k.lerp(C3,sm(.5,.8,fbm(x*.17+30,z*.17)));
    const w=pathD(x,z)+(n-.5)*1.6;k.lerp(WAY,(1-sm(.7,1.7,w))*.75);k.lerp(ROCK,sm(.7,1.5,sl)*.9);
    for(const[fx,fz]of fires)k.lerp(ASH,(1-sm(1.4,3.4,hyp(x-fx,z-fz)+(n-.5)*2))*.85);
    k.lerp(ASH,(1-sm(9,12.5,hyp(x-16,z+35)+(n-.5)*4))*.45);k.lerp(MUD,(1-sm(1,2.6,Math.abs(z-brook(x))))*.8);
    k.multiplyScalar(.72+.55*vn(x*2.3,z*2.3));c.set([k.r,k.g,k.b],i*3)}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();
  // faktura: kępki, źdźbła i drobne kamyki, bez szwów na brzegach
  const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');x.fillStyle='#b4b4b4';x.fillRect(0,0,N,N);const wrap=(px,py,m,f)=>{for(const ox of[-N,0,N])for(const oy of[-N,0,N])if(px+ox>-m&&px+ox<N+m&&py+oy>-m&&py+oy<N+m)f(px+ox,py+oy)};
  for(let i=0;i<260;i++){const v=rnd()<.5?120:215,q=18+rnd()*46;wrap(rnd()*N,rnd()*N,q,(X,Y)=>{const g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,`rgba(${v},${v},${v},.22)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(X-q,Y-q,q*2,q*2)})}
  x.lineCap='round';for(let i=0;i<5200;i++){const v=105+rnd()*150|0,l=5+rnd()*11,r=rnd()*6.3,w=.8+rnd()*1.5;wrap(rnd()*N,rnd()*N,18,(X,Y)=>{x.strokeStyle=`rgba(${v},${v},${v},.5)`;x.lineWidth=w;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(r)*l*.6,Y+Math.sin(r)*l*.6,X+Math.cos(r+.5)*l,Y+Math.sin(r+.5)*l);x.stroke()})}
  for(let i=0;i<240;i++){const q=1.5+rnd()*3;wrap(rnd()*N,rnd()*N,9,(X,Y)=>{x.fillStyle='rgba(60,60,60,.5)';x.beginPath();x.ellipse(X+1,Y+1.4,q*1.2,q,0,0,7);x.fill();x.fillStyle='rgba(225,225,225,.8)';x.beginPath();x.ellipse(X,Y,q*1.15,q*.85,0,0,7);x.fill()})}
  const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(27,25);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  const m=new T.Mesh(g,dress(new T.MeshStandardMaterial({vertexColors:true,map:t,roughness:1}),{cut:2.4}));m.receiveShadow=true;S.add(m);
  // potok
  const W=[],ix=[];let q=0;for(let x=-50;x<=54;x+=1){for(const o of[-1.9,1.9])W.push(x,-.27,brook(x)+o);if(x<54)ix.push(q,q+1,q+2,q+1,q+3,q+2);q+=2}
  const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(W,3));wg.setIndex(ix);
  const wm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uPos:U.uPos,uW:U.uW,fogColor:{value:S.fog.color}},vertexShader:'varying vec3 w;varying float d;void main(){w=position;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader:`varying vec3 w;varying float d;uniform float uT;uniform vec3 fogColor,uPos,uW;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float z=w.z-(20.5+sin(w.x*.16)*2.6+w.x*.08),e=abs(z);vec2 q=vec2(w.x*.55-uT*(1.15-e*.35),z*3.2);q.y+=sin(w.x*1.3-uT*.8)*.5+n(vec2(w.x*.8-uT*.5,z*1.5))*1.6;
      float a=n(q),b=n(q*vec2(2.3,1.9)+9.),r=1.-abs(a*.65+b*.35-.5)*2.;float line=smoothstep(.9,.99,r);
      vec3 c=mix(vec3(.003,.006,.012),vec3(.009,.015,.026),a);c+=vec3(.05,.07,.12)*line;
      float lamp=1.-smoothstep(.5,6.5,distance(w.xz,uPos.xz)),wat=uW.z*(1.-smoothstep(2.,10.,distance(w.xz,uW.xy)));c+=vec3(1.,.5,.16)*(lamp*.5+wat)*(line*.75+.05*a);
      float edge=n(vec2(w.x*.9,z)+uT*.07)*.3+n(vec2(w.x*3.1,z*2.)+uT*.15)*.1,foam=smoothstep(1.02,1.2,e+edge)*(1.-smoothstep(1.3,1.5,e+edge))*smoothstep(.5,.95,n(vec2(w.x*1.7-uT*.9,z*5.)));c+=vec3(.1,.12,.16)*foam;
      c=mix(c,fogColor,smoothstep(27.,50.,d));gl_FragColor=vec4(c,.93*(1.-smoothstep(1.35,1.62,e+edge*.6)));#include <colorspace_fragment>
    }`.replace('#include','\n#include')});
  wg.computeBoundingSphere();const wmesh=new T.Mesh(wg,wm);wm.side=T.DoubleSide;S.add(wmesh);
}
// ===== ROŚLINY I PRZESZKODY
const solids=[]; // [x,z,promień]
// Rośliny dzielimy na kwadraty 24 na 24, żeby karta rysowała tylko te w kadrze.
const place=(geo,list,mat=worldMat,shadow=true)=>{const part={},o=new T.Object3D();for(const[x,z,s=1,r=rnd()*6.28,y]of list)(part[Math.floor(x/24)+','+Math.floor(z/24)]??=[]).push([x,z,s,r,y]);
  for(const k in part){const l=part[k],m=new T.InstancedMesh(geo,mat,l.length);l.forEach(([x,z,s,r,y],i)=>{o.position.set(x,y??height(x,z)-.04,z);o.rotation.set(0,r,0);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();m.boundingSphere.radius+=1;S.add(m)}};
{
  const L={fir:[],fir2:[],beech:[],beech2:[],dead:[],rock:[],slab:[],bush:[],stump:[],grass:[],grass2:[],fern:[],stone:[],pebble:[],leaves:[],reed:[]},taken=[];
  const free=(x,z,r)=>taken.every(t=>hyp(t[0]-x,t[1]-z)>t[2]+r);
  for(let i=0;i<5200;i++){const x=-50+rnd()*104,z=-54+rnd()*96,d=sd(x,z);if(d<.9||d>15)continue;if(Math.abs(z-brook(x))<2.4||!free(x,z,1))continue;
    // czy drzewo w tym miejscu zasłoniłoby kamerze ścieżkę za sobą
    let front=false;for(let t=1,m=5+height(x,z);t<m&&!front;t+=.7)front=sd(x-t*.606,z-t*.795)<-.2||sd(x-t*.707,z-t*.707)<-.2;
    const s=.8+rnd()*.55,b=fbm(x*.08+3,z*.08),q=rnd();
    // przed Katem, od strony kamery, rosną tylko niskie krzaki, żeby drzewa nie zasłaniały ścieżki
    if(front){if(d>5&&rnd()<.5)continue;if(q<(d<3?.45:.2)){L.bush.push([x,z,s*.85]);taken.push([x,z,.4])}else if(q<.62&&d>1.6){L.rock.push([x,z,s*.8]);taken.push([x,z,.7])}else if(q<.7)L.stump.push([x,z,s]);else L.fern.push([x,z,s*1.1]);continue}
    taken.push([x,z,d<4?.75:.35]);
    if(q<.07)L.rock.push([x,z,s*1.5]);else if(q<.13)L.slab.push([x,z,s*1.35,.4+rnd()*.8]);else if(q<.2)L.bush.push([x,z,s*1.2]);else if(z<-18&&q<.5)L.dead.push([x,z,s]);else if(b>.56)(q<.6?L.beech:L.beech2).push([x,z,s*1.05,q<.6?rnd()*6.28:rnd()*.9-.45]);else(q<.6?L.fir:L.fir2).push([x,z,s])}
  const inside=[[-29,3,'beech'],[-19,-9,'fir'],[-31,-6,'dead'],[-5,12,'beech'],[9,11,'beech2'],[16,-5.5,'fir'],[27.5,5,'beech'],[-7,-3,'dead'],[1,4.4,'rock'],[-16,17.6,'rock'],[-28,20,'fir2'],[7,24,'rock'],[25,-5.5,'rock'],[9,-41,'rock'],[25,-29,'rock'],[23,-42,'dead'],[7,-32,'dead']];
  for(const[x,z,k]of inside){const s=1+rnd()*.25;L[k].push([x,z,s]);solids.push([x,z,k==='rock'?.95:.45])}
  for(let i=0;i<(TOUCH?9000:21000);i++){const x=-46+rnd()*96,z=-53+rnd()*92,d=sd(x,z);if(d>9||d>3&&rnd()<(d-3)/7)continue;if(Math.abs(z-brook(x))<1.75)continue;const w=pathD(x,z),n=fbm(x*.3+7,z*.3);if(['gaj','potok','kolyba'].some(n=>hyp(x-SPOT[n][0],z-SPOT[n][1])<2.2))continue;
    if(w<1.25+rnd()*.7){if(rnd()<.07)L.pebble.push([x,z,.8+rnd()*.8]);continue}if(n<.4&&rnd()<.6)continue;
    const q=rnd(),edge=sm(-2.5,.5,d);if(q<.62-edge*.12)L.grass.push([x,z,.75+rnd()*.6+edge*.25]);else if(q<.94)L.grass2.push([x,z,.65+rnd()*.5+edge*.35]);else if(q<.975)L.fern.push([x,z,.7+rnd()*.5]);else L.stone.push([x,z,.6+rnd()])}
  // liście pod bukami, brzegi potoku
  for(const[x,z]of[...L.beech,...L.beech2])if(sd(x,z)<4)for(let i=0;i<9;i++){const a=rnd()*6.28,r=.4+rnd()*3.2,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(sd(X,Z)<.4&&Math.abs(Z-brook(X))>2)L.leaves.push([X,Z,.8+rnd()*.6])}
  for(let i=0;i<420;i++){const x=-50+rnd()*104,e=(rnd()<.5?-1:1)*(1.45+rnd()*.75),z=brook(x)+e;if(pathD(x,z)<1.6&&rnd()<.75)continue;const q=rnd();if(q<.5)L.stone.push([x,z,.9+rnd()*1.1]);else if(q<.86&&Math.abs(e)>1.6)L.reed.push([x,z,.7+rnd()*.5]);else L.grass2.push([x,z,.9+rnd()*.4])}
  const LEAFY={fir:1,fir2:1,beech:1,beech2:1,bush:1},SOFT={grass:1,grass2:1,fern:1,reed:1},SMALL={stone:1,pebble:1,leaves:1};
  for(const k in L)place(props[k](),L[k],LEAFY[k]?leafMat:SOFT[k]?grassMat:SMALL[k]?stuffMat:worldMat,!SOFT[k]&&!SMALL[k]);
  place(props.hut(),[[18.2,-4.4,1.1,.5],[26.8,-2.2,.97,-.7]]);solids.push([18.2,-4.4,1.7],[26.8,-2.2,1.6]);
  place(props.kiln(),[[22.4,-6.6,.95,.4]]);place(props.logs(),[[14.6,-2.6,.85,1.1]],stuffMat);solids.push([22.4,-6.6,1.5],[14.6,-2.6,.95]);
  place(props.fence(),[[15.8,3.8,1,.9],[14.6,1.6,1,1.4],[-31.5,-9,1,.3],[-18,-1,1,1.1]],stuffMat);solids.push([15.8,3.8,.9],[14.6,1.6,.9],[-31.5,-9,.9],[-18,-1,.9]);
  place(props.cross(),[[38.5,10.6,1,.7],[40,12.6,.9,.5],[-36.5,20.5,1,.8],[5,-9.5,.9,.6]],stuffMat);solids.push([38.5,10.6,.4],[40,12.6,.4],[-36.5,20.5,.4]);
}
// ===== CZĄSTKI
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function pool(n,add){const P=new Float32Array(n*3),K=new Float32Array(n*4),Z=new Float32Array(n),D=[],g=new T.BufferGeometry();
  for(const[a,b,c]of[['position',P,3],['kol',K,4],['roz',Z,1]])g.setAttribute(a,new T.BufferAttribute(b,c).setUsage(T.DynamicDrawUsage));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{map:{value:glowTex},h:{value:600}},vertexShader:'attribute vec4 kol;attribute float roz;varying vec4 k;uniform float h;void main(){k=kol;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=roz*h/-v.z;gl_Position=projectionMatrix*v;}',fragmentShader:'uniform sampler2D map;varying vec4 k;void main(){gl_FragColor=vec4(k.rgb,k.a*texture2D(map,gl_PointCoord).a);}'});
  const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=add?6:5;S.add(o);let w=0;
  return{m,put(x,y,z,vx,vy,vz,life,size,c,al=1,grow=0,gr=0){D[w]={x,y,z,vx,vy,vz,t:0,life,size,c,al,grow,gr};w=(w+1)%n},
    step(dt){for(let i=0;i<n;i++){const d=D[i];if(!d||d.t>=d.life){Z[i]=0;continue}d.t+=dt;d.vy-=d.gr*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const k=d.t/d.life;P[i*3]=d.x;P[i*3+1]=d.y;P[i*3+2]=d.z;Z[i]=d.size*(1+d.grow*k);K.set([d.c[0],d.c[1],d.c[2],d.al*Math.min(1,k*8)*(1-k)],i*4)}for(const a of['position','kol','roz'])g.attributes[a].needsUpdate=true}}}
const sparks=pool(420,true),smoke=pool(300,false),FIRE=[1,.55,.18],COLD=[.45,.75,1],DARK=[.015,.012,.03],ASHC=[.3,.28,.3];
const burst=(x,y,z,n,c,v=4,sz=.2)=>{for(let i=0;i<n;i++){const a=rnd()*6.28,k=v*(.3+rnd());sparks.put(x,y,z,Math.cos(a)*k,1+rnd()*v,Math.sin(a)*k,.35+rnd()*.4,sz*(.6+rnd()),c,1,0,9)}};
const halo=(c,s)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));m.scale.setScalar(s);S.add(m);return m};

// ===== DŹWIĘK
let AC,master,mgain,song='',songSrc,songGain,muted=false;try{muted=localStorage.getItem('gromnica3d_cisza')==='1'}catch{}
const buf={},load=n=>buf[n]??=fetch('dzwiek/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(b=>buf[n]=b).catch(()=>{});
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)();master=AC.createGain();master.gain.value=muted?0:.8;master.connect(AC.destination);for(const n of['swing1','swing2','swing3','hit1','hit2','hit3','ehurt','edie','hurt','heal','step1','step2','step3','step4','growl1','roar1','roar3','quake','fireball','blast','summon','levelup','ui'])load(n)}catch{}}
const snd=(n,v=.6,r=1)=>{const b=buf[n];if(!AC||!b||b.then)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=r*(.95+Math.random()*.1);g.gain.value=v;s.connect(g).connect(master);s.start()};
async function music(n){if(!AC||song===n)return;song=n;const b=await load('music_'+n);if(song!==n||!b)return;if(songGain){const g=songGain,s=songSrc;g.gain.linearRampToValueAtTime(0,AC.currentTime+1.5);setTimeout(()=>s.stop(),1700)}songSrc=AC.createBufferSource();songSrc.buffer=b;songSrc.loop=true;songGain=AC.createGain();songGain.gain.value=0;songGain.gain.linearRampToValueAtTime(.34,AC.currentTime+2);songSrc.connect(songGain).connect(master);songSrc.start()}

// ===== OGNIE: kapliczka i trzy watry. Liczba świateł jest stała, żeby telefon nie przycinał.
const lampL=new T.PointLight('#ffae5c',0,16,1.5);S.add(lampL);
const fire=(x,z,h,name)=>{const l=new T.PointLight('#ff8f3d',0,17,1.4);l.position.set(x,h+1.2,z);S.add(l);const a=halo('#ff8b35',0);a.position.set(x,h,z);return{x,z,h,l,a,on:false,k:0,heat:0,name}};
const shrineGeo=props.shrine();place(shrineGeo,[[-35.5,22.5,1.1,.785]],dress(matte(),{soft:true}));solids.push([-35.5,22.5,.9]);
const shrine=fire(-35.2,22.8,height(-35.5,22.5)+2.2,'');shrine.on=true;
place(props.watra(),['gaj','potok','kolyba'].map(k=>[SPOT[k][0],SPOT[k][1],1.1]),stuffMat);
const watry=[['gaj','Watra w gaju'],['potok','Watra nad potokiem'],['kolyba','Watra przy kolibach']].map(([k,n])=>{const[x,z]=SPOT[k];solids.push([x,z,1.05]);return fire(x,z,height(x,z)+.7,n)});
// ciernie w bramie do jaru
const gateMat=worldMat.clone();dress(gateMat,{cut:true});const gate=new T.Group();for(let i=-2;i<=2;i++){const x=3.2+i*1.35,z=-13.2+i*.55,m=new T.Mesh(props.thorn(),gateMat);m.position.set(x,height(x,z)-.1,z);m.rotation.y=-.4+i*.2;m.scale.setScalar(1.15);m.castShadow=true;gate.add(m)}S.add(gate);
// ukryta świeca na mogile
const candle=new T.Group(),flameMat=new T.MeshBasicMaterial({color:'#ffd58a'});{const a=new T.Mesh(part(new T.CylinderGeometry(.07,.08,.5,7),'#efe3c4'),stuffMat),b=new T.Mesh(new T.ConeGeometry(.05,.18,6),flameMat);a.position.y=.25;b.position.y=.6;candle.add(a,b);candle.position.set(39.2,height(39.2,11.4),11.4);S.add(candle)}
const candleHalo=halo('#ffb050',2.4);candleHalo.position.copy(candle.position).y+=.6;

// ===== ZNAKI ZAPOWIEDZI
const marks=[];
function mark(r,arc=6.283){const g=new T.CircleGeometry(r,40,Math.PI/2-arc/2,arc);g.rotateX(-Math.PI/2);g.rotateY(Math.PI);const o=new T.Group(),ms=[.2,.42].map(op=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#ff2d16',transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.renderOrder=3;o.add(m);return m});
  const e=new T.Mesh(new T.RingGeometry(r*.965,r,40,1,Math.PI/2-arc/2,arc).rotateX(-Math.PI/2).rotateY(Math.PI),new T.MeshBasicMaterial({color:'#ff6a3c',transparent:true,opacity:.85,depthWrite:false,fog:false}));e.renderOrder=3;o.add(e);S.add(o);
  const k={o,set(x,z,a,f){o.position.set(x,height(x,z)+.17,z);o.rotation.y=a;ms[1].scale.setScalar(Math.max(.01,f))},kill(){S.remove(o);o.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});marks.splice(marks.indexOf(k),1)}};marks.push(k);return k}
const arcs=[];function slash(x,y,z,a,dir,r,c){const g=new T.RingGeometry(r*.74,r,26,1,Math.PI/2-1.15,2.3).rotateX(-Math.PI/2).rotateY(Math.PI),q=g.attributes.position,k=new Float32Array(q.count*3);for(let i=0;i<q.count;i++){const X=q.getX(i),Z=q.getZ(i),u=clamp(.5-Math.atan2(X,Z)/2.3*dir,0,1),e=(hyp(X,Z)/r-.74)/.26;k.fill(Math.pow(1-u,1.7)*(.25+.75*e),i*3,i*3+3)}g.setAttribute('color',new T.BufferAttribute(k,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,vertexColors:true,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.position.set(x,y,z);m.rotation.y=a;m.renderOrder=4;S.add(m);arcs.push({m,t:0,dir,a})}

// ===== POSTACIE
const G={s:'menu',t:0,time:0,shake:0,stop:0,deaths:0,gateK:1,boss:false,bossDead:false,msg:0,candle:false,slow:1};
const kmat=dress(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,flatShading:true}),{rimc:.22,soft:true}),K={rig:kat(kmat,flameMat),mat:kmat,r:.42,max:120};S.add(K.rig.root);const khalo=halo('#ffb45c',1);
const DEF={
  bladnik:{make:bladnik,name:'Błędnik',hp:70,v:3.7,r:.4,h:1.9,atk:[{k:'skok',min:0,max:4.4,wind:.6,act:.28,rec:.85,dmg:18,arc:1.3,r:2.1,lunge:11}]},
  owczarz:{make:owczarz,name:'Martwy owczarz',hp:105,v:2.7,r:.5,h:2,atk:[{k:'zamach',min:0,max:3.2,wind:.75,act:.2,rec:.9,dmg:22,arc:2.5,r:3.5,lunge:2},{k:'pchniecie',min:2.4,max:5,wind:.65,act:.22,rec:.9,dmg:20,arc:.55,r:4.4,lunge:5}]},
  wypalony:{make:wypalony,name:'Wypalony',hp:165,v:2,r:.7,h:2.2,atk:[{k:'mlot',min:0,max:3.2,wind:1.05,act:.2,rec:1.15,dmg:34,r:2.3,off:2,ground:1},{k:'zamach',min:0,max:2.6,wind:.7,act:.2,rec:.9,dmg:24,arc:2.6,r:2.9,lunge:1}]},
  czuhajster:{make:czuhajster,name:'Czuhajster',hp:480,v:3.1,r:1.15,h:4,boss:1,atk:[{k:'zamach',min:0,max:4.4,wind:.85,act:.22,rec:.75,dmg:27,arc:2.7,r:5,lunge:2},{k:'mlot',min:0,max:5.2,wind:1.1,act:.2,rec:1.05,dmg:36,r:3,off:3.1,ground:1},{k:'korzenie',min:4.5,max:20,wind:.8,act:.3,rec:.8},{k:'susel',min:5.5,max:15,wind:.75,act:.6,rec:1.1,dmg:34,r:3.3,leap:1,ground:1},{k:'taniec',min:0,max:9,wind:1,act:2.4,rec:1.5,dmg:20,r:2.9,spin:1}]}};
const foes=[];
function spawn(kind,x,z,veil,home){const d=DEF[kind],mat=charMat(.22),rig=d.make(mat),s=1.15;rig.root.scale.setScalar(s);S.add(rig.root);
  const e={kind,d,rig,mat,x,z,x0:x,z0:z,a:.8,hp:d.hp,max:d.hp,veil,veil0:veil,s:'wait',t:0,home,flash:0,walk:0,poise:0,hitT:0,next:0,cool:.6};
  const b=document.createElement('canvas');b.width=64;b.height=6;e.bar=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(b),depthTest:false,transparent:true,fog:false}));e.bar.scale.set(1.5,.14,1);e.bar.renderOrder=9;e.cv=b;e.bar.visible=false;S.add(e.bar);foes.push(e);return e}
spawn('bladnik',-27,-8.4,1,watry[0]);spawn('owczarz',4.6,13,1,watry[1]);spawn('wypalony',24.6,-3.4,1,watry[2]);const boss=spawn('czuhajster',18,-39,0,null);
const thorns=[...Array(8)].map(()=>{const m=new T.Mesh(props.root(),stuffMat);m.visible=false;m.castShadow=true;S.add(m);return m}),haz=[];

function resetKat(){Object.assign(K,{x:-33,z:24.6,a:2.2,hp:K.max,st:100,fl:100,ch:G.candle?4:3,s:'free',t:0,combo:0,lamp:0,vx:0,vz:0,walk:0,inv:0,flash:0,hitDone:false,buf:'',bufT:0,holdT:0,held:false,regen:0});snapCam()}
K.rig.root.scale.setScalar(1.28);
function resetFoe(e){if(e.mk){e.mk.kill();e.mk=null}Object.assign(e,{x:e.x0,z:e.z0,hp:e.max,veil:e.home?.on?0:e.veil0,s:'wait',t:0,flash:0,cool:.6,phase:0,y:0});e.rig.root.visible=true;e.rig.root.scale.setScalar(1.15)}
function restart(all){G.winT=null;G.slow=1;G.stop=0;G.msg=0;$('say').style.opacity=0;$('big').style.opacity=0;for(const e of foes)if(all||e.s!=='dead'&&e.s!=='gone')resetFoe(e);haz.length=0;thorns.forEach(t=>t.visible=false);G.boss=false;$('boss').style.display='none';
  if(all){Object.assign(G,{time:0,deaths:0,gateK:1,bossDead:false,candle:false});candle.visible=candleHalo.visible=true;for(const w of watry){w.on=false;w.heat=0}}resetKat();goal()}

// ===== TEKSTY
const say=(t,d=4)=>{$('say').textContent=t;$('say').style.opacity=1;G.msg=d},big=(t,d=2.6)=>{$('big').textContent=t;$('big').style.opacity=1;clearTimeout(big.h);big.h=setTimeout(()=>$('big').style.opacity=0,d*1000)};
const lit=()=>watry.filter(w=>w.on).length;
function goal(){const n=lit();$('goal').innerHTML=G.bossDead?'<b>Dolina Watr</b>':n<3?`<b>Watry: ${n} z 3</b>Unieś gromnicę przy wygasłym ognisku.`:'<b>Jar</b>Ciernie spłonęły. Droga prowadzi na północ.'}

// ===== STEROWANIE
const key={},inp={x:0,z:0,mouse:null};const press=b=>{K.buf=b;K.bufT=.28};
const KM={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
addEventListener('keydown',e=>{if(KM[e.code]||['Space','KeyJ','KeyF'].includes(e.code))e.preventDefault();if(e.repeat)return;key[KM[e.code]||e.code]=1;if(e.code==='KeyJ')press('atk');if(e.code==='Space'||e.code==='KeyL')press('roll');if(e.code==='KeyF')lampDown();if(e.code==='Escape'||e.code==='KeyP')G.s==='play'?pause():G.s==='pause'&&resume()});
addEventListener('keyup',e=>{key[KM[e.code]||e.code]=0;if(e.code==='KeyF')lampUp()});
addEventListener('blur',()=>{for(const k in key)key[k]=0;K.held=false;if(G.s==='play'&&!G.bot)pause()});addEventListener('contextmenu',e=>e.preventDefault());
const lampDown=()=>{K.held=true;K.holdT=0},lampUp=()=>{if(K.held&&K.holdT<.24)press('heal');K.held=false};
const cv=R.domElement,ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),-.8),hit=new T.Vector3();
const aimAt=e=>{ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},C);if(ray.ray.intersectPlane(flat,hit))inp.mouse=Math.atan2(hit.x-K.x,hit.z-K.z)};
let stick=null;const tch={};
const inside=(id,e,m=14)=>{const r=$(id).getBoundingClientRect();return hyp(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<r.width/2+m};
cv.addEventListener('pointerdown',e=>{audio();if(G.s!=='play')return;e.preventDefault();
  if(e.pointerType==='mouse'&&!TOUCH){aimAt(e);if(e.button===0)press('atkm');if(e.button===2)lampDown();return}
  const b=['bA','bR','bL'].find(i=>inside(i,e));if(b){tch[e.pointerId]=b;$(b).classList.add('on');if(b==='bA')press('atk');if(b==='bR')press('roll');if(b==='bL')lampDown()}
  else if(e.clientX<innerWidth/2&&!stick){stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};const s=$('stick');s.style.left=e.clientX-62+'px';s.style.top=e.clientY-62+'px';s.style.bottom='auto'}});
addEventListener('pointermove',e=>{if(stick&&e.pointerId===stick.id){let dx=(e.clientX-stick.x)/48,dy=(e.clientY-stick.y)/48;const l=Math.max(1,hyp(dx,dy));stick.dx=dx/l;stick.dy=dy/l;$('stick').firstChild.style.transform=`translate(${stick.dx*38}px,${stick.dy*38}px)`}});
const up=e=>{if(e.pointerType==='mouse'&&e.button===2)lampUp();if(stick&&e.pointerId===stick.id){stick=null;$('stick').removeAttribute('style');$('stick').firstChild.style.transform=''}const b=tch[e.pointerId];if(b){delete tch[e.pointerId];$(b).classList.remove('on');if(b==='bL')lampUp()}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
function readMove(){let sx=(key.r||0)-(key.l||0),sy=(key.u||0)-(key.d||0);if(stick&&hyp(stick.dx,stick.dy)>.18){sx=stick.dx;sy=-stick.dy}if(G.bot){inp.x=G.bot.x;inp.z=G.bot.z;return}const l=Math.max(1,hyp(sx,sy))*Math.SQRT2;inp.x=(sx-sy)/l;inp.z=(-sx-sy)/l}

// ===== RUCH I KOLIZJE
function collide(o,r){for(let n=0;n<2;n++){const d=sd(o.x,o.z)+r;if(d>0){const[gx,gz]=grad(o.x,o.z);o.x-=gx*d;o.z-=gz*d}for(const[x,z,q]of solids){const dx=o.x-x,dz=o.z-z,l=hyp(dx,dz)||.01,m=q+r;if(l<m){o.x=x+dx/l*m;o.z=z+dz/l*m}}}
  if(G.gateK>.05){const d=(o.x-3.2)*-.38+(o.z+13.2)*.925;if(Math.abs(d)<.75+r&&hyp(o.x-3.2,o.z+13.2)<5){const s=(d>=0?1:-1)*(.75+r)-d;o.x-=.38*s;o.z+=.925*s}}
  if(G.boss&&o===K){const l=hyp(K.x-16,K.z+35);if(l>12.2){K.x=16+(K.x-16)/l*12.2;K.z=-35+(K.z+35)/l*12.2}}}

// ===== WALKA
const COMBO=[{w:.13,e:.34,d:16,c:11,dir:1},{w:.12,e:.34,d:16,c:11,dir:-1},{w:.24,e:.56,d:30,c:17,dir:0}];
function hurtKat(d,x,z){if(K.inv>0||K.s==='dead'||G.s!=='play')return false;K.hp-=d;K.flash=.16;K.inv=.5;G.shake=.4;G.stop=.06;snd('hurt',.7);burst(K.x,1.2+height(K.x,K.z),K.z,10,[1,.3,.2],3);$('red').style.opacity=.75;
  const l=hyp(K.x-x,K.z-z)||1;K.vx=(K.x-x)/l*6;K.vz=(K.z-z)/l*6;K.s='hurt';K.t=0;K.held=false;
  if(K.hp<=0){K.hp=0;K.s='dead';K.t=0;G.deaths++;snd('edie',.7,.8);big('Płomień zgasł',2.6);if(G.boss)music('gory')}return true}
function hurtFoe(e,d){const dark=e.veil>.35;d=Math.round(d*(dark?.18:e.s==='rec'?1.25:1));e.hp-=d;e.flash=.12;e.hitT=3;if(e.s==='wait')wake(e);G.stop=dark?.02:.05;G.shake=Math.max(G.shake,dark?.06:.16);const y=height(e.x,e.z)+e.d.h*.55;
  if(dark){snd('hit1',.35,.6);for(let i=0;i<9;i++)smoke.put(e.x,y,e.z,(rnd()-.5)*4,rnd()*2,(rnd()-.5)*4,.6,.9,DARK,.8,1);if(!G.hintV){G.hintV=1;say(TOUCH?'Topór nie rani mroku. Przytrzymaj „Światło”, aż mrok spłonie.':'Topór nie rani mroku. Przytrzymaj F albo prawy przycisk myszy, aż mrok spłonie.',5)}}
  else{snd('hit'+(1+rnd()*3|0),.7);snd('ehurt',.35);burst(e.x,y,e.z,14,e.kind==='bladnik'?COLD:FIRE,4);e.poise+=d;const lim=e.d.boss?110:e.kind==='wypalony'?46:28;if(e.poise>=lim&&e.s!=='act'&&!(e.s==='wind'&&e.d.boss)){e.poise=0;state(e,'stun');if(e.mk){e.mk.kill();e.mk=null}}}
  const l=hyp(e.x-K.x,e.z-K.z)||1,k=e.d.boss?.05:.28;e.x+=(e.x-K.x)/l*k;e.z+=(e.z-K.z)/l*k;
  if(e.hp<=0){e.hp=0;state(e,'dead');if(e.mk){e.mk.kill();e.mk=null}snd('edie',.8,e.d.boss?.6:1);for(let i=0;i<(e.d.boss?60:24);i++)smoke.put(e.x+(rnd()-.5)*e.d.r*2,height(e.x,e.z)+rnd()*e.d.h,e.z+(rnd()-.5)*e.d.r*2,(rnd()-.5)*1.4,.6+rnd()*1.6,(rnd()-.5)*1.4,1.2+rnd(),1,ASHC,.5,1.4);burst(e.x,y,e.z,30,FIRE,5);
    if(e.d.boss)win()}}
const state=(e,s)=>{e.s=s;e.t=0;e.done=false};
function wake(e){state(e,'go');snd(e.d.boss?'roar1':'growl1',.6,e.kind==='bladnik'?1.4:1);e.cool=.7}
function win(){G.bossDead=true;G.boss=false;haz.length=0;G.slow=.25;G.shake=.8;$('boss').style.display='none';music('gory');goal();G.winT=0}

function stepKat(dt){const k=K;k.t+=dt;k.inv-=dt;k.flash-=dt;k.bufT-=dt;k.regen-=dt;if(k.bufT<=0)k.buf='';if(k.held)k.holdT+=dt;
  const mv=hyp(inp.x,inp.z),raised=k.held&&k.holdT>=.24&&k.s==='free'&&k.fl>0;k.lamp=clamp(k.lamp+(raised?dt/.22:-dt/.18),0,1);
  const nearFire=[shrine,...watry].some(w=>w.on&&hyp(w.x-k.x,w.z-k.z)<6.5);
  k.fl=clamp(k.fl+(raised?(nearFire?6:-11):nearFire?34:9)*dt,0,100);if(k.fl<=0&&k.held){k.held=false;say('Gromnica przygasła. Odczekaj chwilę albo stań przy ogniu.',3)}
  if(k.regen<=0)k.st=Math.min(100,k.st+46*dt);
  const go=s=>{k.s=s;k.t=0;k.hitDone=false};
  const startAtk=()=>{const c=COMBO[k.combo];if(k.st<4)return;k.st=Math.max(0,k.st-c.c);k.regen=.45;
    if(k.buf==='atkm'&&inp.mouse!=null)k.a=inp.mouse;else{if(mv>.2)k.a=Math.atan2(inp.x,inp.z);let b=null,bd=4.4;for(const e of foes)if(alive(e)){const d=hyp(e.x-k.x,e.z-k.z)-e.d.r,a=Math.atan2(e.x-k.x,e.z-k.z);if(d<bd&&(mv<.2||diff(a,k.a)<1.2)){b=a;bd=d}}if(b!=null)k.a=b}
    k.buf='';go('atk')};
  if(k.s==='free'){const v=raised?3:5.3;if(mv>.12){k.a=turn(k.a,Math.atan2(inp.x,inp.z),1-Math.exp(-dt*15));const q=Math.min(1,mv);k.vx=inp.x*v;k.vz=inp.z*v;k.walk+=dt*v*q*1.75;if((k.stepAt??0)<Math.floor(k.walk/Math.PI)){k.stepAt=Math.floor(k.walk/Math.PI);snd('step'+(1+rnd()*4|0),.2)}}else{k.vx*=.7;k.vz*=.7}
    if(raised&&mv<.12){let b=null,bd=9;for(const e of foes)if(alive(e)&&e.s!=='wait'){const d=hyp(e.x-k.x,e.z-k.z);if(d<bd){bd=d;b=e}}if(b)k.a=turn(k.a,Math.atan2(b.x-k.x,b.z-k.z),1-Math.exp(-dt*8))}
    if(k.buf==='roll'&&k.st>=10){k.st-=22;k.st=Math.max(0,k.st);k.regen=.5;k.buf='';if(mv>.15)k.a=Math.atan2(inp.x,inp.z);k.inv=Math.max(k.inv,.34);go('roll');snd('swing2',.3,.7)}
    else if(k.buf.startsWith('atk')){k.combo=k.comboT>G.time?k.combo:0;startAtk()}
    else if(k.buf==='heal'){k.buf='';if(k.ch>0&&k.hp<k.max)go('heal');else if(!k.ch)say('Wosk się skończył. Nowe gromnice daje kapliczka.',2.5)}}
  else if(k.s==='atk'){const c=COMBO[k.combo],push=k.t<c.w+.06?(c.dir?3.4:5):0;k.vx=Math.sin(k.a)*push;k.vz=Math.cos(k.a)*push;
    if(!k.hitDone&&k.t>=c.w){k.hitDone=true;snd('swing'+(k.combo+1),.5);slash(k.x,height(k.x,k.z)+1.05,k.z,k.a,c.dir||1,c.dir?2.5:2.8,'#ffd9a0');
      for(const e of foes)if(alive(e)&&!e.y){const d=hyp(e.x-k.x,e.z-k.z)-e.d.r;if(d<(c.dir?2.05:2.3)&&diff(Math.atan2(e.x-k.x,e.z-k.z),k.a)<(c.dir?1.2:.75)+(d<.5?.5:0))hurtFoe(e,c.d)}}
    if(k.t>c.w+.1&&k.buf==='roll'&&k.st>=10){k.s='free'}
    if(k.t>=c.e){const n=(k.combo+1)%3;k.combo=n;k.comboT=G.time+.4;if(n&&k.buf.startsWith('atk')&&k.st>4)startAtk();else k.s='free'}}
  else if(k.s==='roll'){const v=k.t<.36?10.5*(1-k.t*1.5):1.5;k.vx=Math.sin(k.a)*v;k.vz=Math.cos(k.a)*v;if(k.t>.44)k.s='free'}
  else if(k.s==='heal'){k.vx=inp.x*1.4;k.vz=inp.z*1.4;if(!k.hitDone&&k.t>.5){k.hitDone=true;k.ch--;k.hp=Math.min(k.max,k.hp+48);snd('heal',.7);for(let i=0;i<18;i++)sparks.put(k.x+(rnd()-.5),height(k.x,k.z)+rnd(),k.z+(rnd()-.5),0,1.5+rnd(),0,.8,.22,FIRE)}if(k.t>.8)k.s='free'}
  else if(k.s==='hurt'){k.vx*=.88;k.vz*=.88;if(k.t>.3)k.s='free'}
  else if(k.s==='dead'){k.vx=k.vz=0;if(k.t>2.9){restart(false);say('Kapliczka przyjęła Cię z powrotem. Zapalone watry nadal płoną.',4)}return}
  k.x+=k.vx*dt;k.z+=k.vz*dt;for(const e of foes)if(alive(e)&&!e.y&&k.s!=='roll'){const dx=k.x-e.x,dz=k.z-e.z,l=hyp(dx,dz)||.01,m=k.r+e.d.r*.85;if(l<m){k.x=e.x+dx/l*m;k.z=e.z+dz/l*m}}collide(k,k.r);
  // kapliczka, watry, świeca
  if(hyp(shrine.x-k.x,shrine.z-k.z)<3.4){if(raised&&(k.hp<k.max||k.ch<(G.candle?4:3))){k.hp=k.max;k.ch=G.candle?4:3;snd('levelup',.5);say('Kapliczka leczy rany i oddaje gromnice.',3)}}
  for(const w of watry)if(!w.on){const d=hyp(w.x-k.x,w.z-k.z);w.heat=clamp(w.heat+(d<3.6&&k.lamp>.8?dt/1.5:-dt*.5),0,1);if(w.heat>0&&rnd()<dt*30)sparks.put(w.x+(rnd()-.5),w.h,w.z+(rnd()-.5),0,1.5+rnd()*2,0,.7,.2,FIRE);
    if(w.heat>=1){w.on=true;snd('fireball',.8);snd('blast',.5);G.shake=.35;burst(w.x,w.h,w.z,46,FIRE,6,.3);for(const e of foes)if(e.home===w)e.veil=Math.min(e.veil,.01);goal();const n=lit();say(n<3?w.name+' płonie. W jej blasku mrok nie wraca.':'Trzecia watra płonie. Na północy zajęły się ciernie.',4.5);if(n===3)snd('quake',.8)}}
  if(!G.candle&&hyp(39.2-k.x,11.4-k.z)<1.4){G.candle=true;k.ch++;candle.visible=candleHalo.visible=false;snd('levelup',.6);say('Świeca z cudzej mogiły. Niesiesz o jedną gromnicę więcej.',4.5)}
  if(!G.boss&&!G.bossDead&&hyp(k.x-16,k.z+35)<10.5){G.boss=true;wake(boss);state(boss,'roar');snd('roar3',.9);G.shake=.6;big('Czuhajster',2.4);$('boss').style.display='block';music('walka')}
}
const alive=e=>e.s!=='dead'&&e.s!=='gone';

function stepFoe(e,dt){const d=e.d;e.t+=dt;e.flash-=dt;e.hitT-=dt;e.cool-=dt;e.poise=Math.max(0,e.poise-dt*7);if(e.s==='gone')return;
  if(e.s==='dead'){const k=clamp((e.t-.45)/1.1,0,1);e.rig.root.scale.set(1.15*(1+k*.1),1.15*(1-k*.94),1.15*(1+k*.1));if(k>0&&rnd()<dt*40)smoke.put(e.x+(rnd()-.5)*d.r*2,height(e.x,e.z)+rnd()*(1-k),e.z+(rnd()-.5)*d.r*2,(rnd()-.5)*.6,.7,(rnd()-.5)*.6,.9,.7,ASHC,.4,1);if(k>=1){e.s='gone';e.rig.root.visible=false}return}
  const dx=K.x-e.x,dz=K.z-e.z,dist=hyp(dx,dz),to=Math.atan2(dx,dz),slow=K.lamp>.7&&dist<8.5;let burn=false;
  if(e.veil>0){if(slow&&e.s!=='wait'||slow&&dist<7.5){burn=true;e.veil=Math.max(0,e.veil-dt/(d.boss?2.6:1.7));if(rnd()<dt*40)sparks.put(e.x+(rnd()-.5)*d.r*2,height(e.x,e.z)+rnd()*d.h,e.z+(rnd()-.5)*d.r*2,(rnd()-.5),1+rnd()*2,(rnd()-.5),.6,.28,FIRE);if(e.s==='wait')wake(e);
      if(e.veil<=0){burst(e.x,height(e.x,e.z)+d.h*.6,e.z,30,FIRE,5);snd('blast',.4,1.2);if(e.s!=='act'){if(e.mk){e.mk.kill();e.mk=null}state(e,'stun')}}}
    if(rnd()<dt*(d.boss?60:26)*e.veil)smoke.put(e.x+(rnd()-.5)*d.r*2.4,height(e.x,e.z)+rnd()*d.h,e.z+(rnd()-.5)*d.r*2.4,(rnd()-.5)*.5,.7+rnd()*.8,(rnd()-.5)*.5,1.1+rnd()*.6,d.boss?1.8:1.05,DARK,.8,1)}
  const mult=(burn?.45:1)*(d.boss&&e.phase?1.15:1),fwd=v=>{e.x+=Math.sin(e.a)*v*dt;e.z+=Math.cos(e.a)*v*dt};
  if(K.s==='dead'&&e.s==='go'){e.s='wait'}
  if(e.s==='wait'){if(!d.boss&&dist<9.5&&K.s!=='dead')wake(e);const h=hyp(e.x0-e.x,e.z0-e.z);if(h>1){e.a=turn(e.a,Math.atan2(e.x0-e.x,e.z0-e.z),dt*4);fwd(d.v*.6);e.walk+=dt*5}}
  else if(e.s==='roar'){e.a=turn(e.a,to,dt*5);if(e.t>1.5)state(e,'go')}
  else if(e.s==='stun'){if(e.t>(d.boss?1.5:.75)){state(e,'go');e.cool=.25}}
  else if(e.s==='go'){
    if(!d.boss&&hyp(K.x-e.x0,K.z-e.z0)>17){state(e,'wait');return}
    if(d.boss&&(!e.phase&&e.hp<d.hp*.6||e.phase===1&&e.hp<d.hp*.28)){e.phase=(e.phase||0)+1;e.veil=1;state(e,'roar');snd('roar3',.9,.85);G.shake=.6;say('Zgasił ognie. Unieś gromnicę i wypal z niego mrok.',4);return}
    e.a=turn(e.a,to,1-Math.exp(-dt*(d.boss?3.2:6)));const L=d.atk.filter(a=>dist-d.r*.6>=a.min&&dist-d.r*.6<=a.max);
    if(e.cool<=0&&L.length&&diff(e.a,to)<.5){const A=L.length>1?L.filter(a=>a!==e.last):L;e.at=e.last=A[rnd()*A.length|0];state(e,'wind');e.mult=mult;const a=e.at;snd(d.boss?'roar1':'growl1',.3,a.k==='skok'?1.5:.9);
      if(a.leap||a.spin||a.r)e.mk=mark(a.r,a.arc||6.283);return}
    const want=d.boss?2.6:1.5;if(dist>want+d.r){fwd(d.v*mult);e.walk+=dt*d.v*mult*(d.boss?.95:1.7)}}
  else if(e.s==='wind'){const a=e.at,w=a.wind/(d.boss&&e.phase?1.12:1),f=e.t/w;if(burn)e.t-=dt*.4;if(f<.6)e.a=turn(e.a,to,1-Math.exp(-dt*5));
    if(a.leap){if(f<.75){e.tx=K.x;e.tz=K.z}const l=hyp(e.tx-16,e.tz+35);if(l>10.5){e.tx=16+(e.tx-16)/l*10.5;e.tz=-35+(e.tz+35)/l*10.5}}
    placeMark(e,a,f*.999);if(f>=1){state(e,'act');e.fx=e.x;e.fz=e.z;if(!a.spin&&!a.leap&&e.mk){e.mk.kill();e.mk=null}snd('swing3',.6,d.boss?.6:.85);if(a.arc)slash(e.x,height(e.x,e.z)+d.h*.5,e.z,e.a,1,a.r,'#ff7a4a');
      if(a.k==='korzenie'){snd('summon',.7);for(let i=0;i<(e.phase?6:4);i++)haz.push({x:K.x+K.vx*(.3+i*.16)+(i?(rnd()-.5)*3.4:0),z:K.z+K.vz*(.3+i*.16)+(i?(rnd()-.5)*3.4:0),t:-.8-i*.24,r:1.5,m:null,th:null})}}}
  else if(e.s==='act'){const a=e.at,f=e.t/a.act;if(a.lunge)fwd(a.lunge*(1-f*.5));
    if(a.leap){const q=Math.min(1,f);e.x=e.fx+(e.tx-e.fx)*q;e.z=e.fz+(e.tz-e.fz)*q;e.y=Math.sin(q*Math.PI)*4.2;placeMark(e,a,1)}
    if(a.spin){e.a=turn(e.a,to,1-Math.exp(-dt*3));e.spin=(e.spin||0)+dt*13;fwd(dist>1.6?4.1*mult:0);placeMark(e,a,1);if(dist<a.r+K.r&&hurtKat(a.dmg,e.x,e.z));if(rnd()<dt*30)smoke.put(e.x+(rnd()-.5)*3,height(e.x,e.z)+.3,e.z+(rnd()-.5)*3,0,.8,0,.8,1,ASHC,.3,1.5);if((e.sw=(e.sw||0)-dt)<0){e.sw=.3;snd('swing1',.4,.6)}}
    else if(!e.done&&!a.leap&&a.r&&f>=.35){e.done=true;strike(e,a)}
    if(f>=1){if(a.leap){e.y=0;strike(e,a)}if(e.mk){e.mk.kill();e.mk=null}e.spin=0;state(e,'rec')}}
  else if(e.s==='rec'){if(e.t>e.at.rec/(d.boss&&e.phase?1.2:1)){state(e,'go');e.cool=d.boss?.35:.45+rnd()*.5}}
  if(!e.y)collide(e,d.r*.8);for(const o of foes)if(o!==e&&alive(o)){const x=e.x-o.x,z=e.z-o.z,l=hyp(x,z)||.01,m=e.d.r+o.d.r;if(l<m){e.x+=x/l*(m-l)*.5;e.z+=z/l*(m-l)*.5}}}
const spot=(e,a)=>a.leap?[e.tx,e.tz]:a.off?[e.x+Math.sin(e.a)*a.off,e.z+Math.cos(e.a)*a.off]:[e.x,e.z];
function placeMark(e,a,f){if(e.mk){const[x,z]=spot(e,a);e.mk.set(x,z,e.a,f)}}
function strike(e,a){const[x,z]=spot(e,a),d=hyp(K.x-x,K.z-z);if(a.ground){G.shake=Math.max(G.shake,.5);snd('quake',.6,e.d.boss?.8:1.1);for(let i=0;i<22;i++){const q=i/22*6.28;smoke.put(x+Math.cos(q)*a.r*.5,height(x,z)+.2,z+Math.sin(q)*a.r*.5,Math.cos(q)*3,.6,Math.sin(q)*3,.7,1,ASHC,.45,1)}if(e.kind==='wypalony')burst(x,height(x,z)+.3,z,24,FIRE,5)}
  if(d<a.r+K.r*.5&&(!a.arc||diff(Math.atan2(K.x-x,K.z-z),e.a)<a.arc/2+.12))hurtKat(a.dmg,e.x,e.z)}
function stepHaz(dt){for(let i=haz.length-1;i>=0;i--){const h=haz[i];h.t+=dt;if(h.t>-.8&&h.t<0){h.m??=mark(h.r);h.m.set(h.x,h.z,0,1+h.t/.8)}if(h.t>=0&&!h.hit){h.hit=true;h.m?.kill();h.th=thorns.find(t=>!t.visible);if(h.th){h.th.visible=true;h.th.position.set(h.x,height(h.x,h.z)-.1,h.z);h.th.rotation.y=rnd()*6}snd('blast',.35,.8);G.shake=Math.max(G.shake,.15);if(hyp(K.x-h.x,K.z-h.z)<h.r+.2)hurtKat(22,h.x,h.z)}
  if(h.th)h.th.scale.setScalar(Math.max(.01,h.t<.1?h.t*10:1-sm(.45,.9,h.t)));if(h.t>.9){if(h.th)h.th.visible=false;haz.splice(i,1)}}}

// ===== ANIMACJA: cel pozy i płynne dojście
function go(o,x,y,z,k){o.rotation.x+=(x-o.rotation.x)*k;o.rotation.y+=(y-o.rotation.y)*k;o.rotation.z+=(z-o.rotation.z)*k}
function animKat(dt){const r=K.rig,y=height(K.x,K.z),flip=poseKat(r,K,COMBO[K.combo],G.t,dt);
  r.root.rotation.order='YXZ';r.root.rotation.set(flip,K.a,0);r.root.position.set(K.x,y,K.z);if(flip){r.root.position.y+=.72;r.root.translateY(-.72)}
  r.held.getWorldPosition(hit);hit.y-=.3;const fl=1+.07*Math.sin(G.t*13)+.05*Math.sin(G.t*29),on=K.s==='dead'?Math.max(0,1-K.t):1,pw=(.35+.65*K.fl/100)*on;for(const f of r.flames)f.visible=on>.05;
  khalo.position.copy(hit);khalo.scale.setScalar((.62+K.lamp*2.2)*fl*pw);lampL.position.copy(hit);lampL.position.y+=.75+K.lamp*.5;lampL.position.x+=.55+Math.sin(K.a)*.6;lampL.position.z+=.55+Math.cos(K.a)*.6;lampL.intensity=(22+K.lamp*48)*fl*pw;lampL.distance=13+K.lamp*9;
  K.mat.emissive.setRGB(K.flash>0?.6:0,0,0);U.uPos.value.set(K.x,y,K.z)}
function animFoe(e,dt){if(e.s==='gone'){e.bar.visible=false;if(e.gl)e.gl.visible=false;return}const r=e.rig,b=e.d.boss,y=height(e.x,e.z)+(e.y||0),mv=e.s==='go'&&hyp(e.x-(e.lx??e.x),e.z-(e.lz??e.z))>dt*.4||e.s==='wait'&&hyp(e.x0-e.x,e.z0-e.z)>1?1:0;e.lx=e.x;e.lz=e.z;e.mv=(e.mv||0)+(mv-(e.mv||0))*(1-Math.exp(-dt*9));
  poseFoe(e,G.t,dt,e.mv);r.root.position.set(e.x+(e.s==='stun'?Math.sin(e.t*45)*.04:0),y,e.z);r.root.rotation.y=e.a+(e.spin||0);
  // ogień pochodni owczarza, blask Błędnika, iskry Wypalonego: tylko gdy nie okrywa ich mrok
  const bare=1-e.veil,live=alive(e);if(r.torchTip){r.torchTip.getWorldPosition(hit);e.gl??=halo('#ff8b35',1);e.gl.visible=live&&bare>.1;e.gl.position.copy(hit);e.gl.scale.setScalar(1.5*bare*(1+.12*Math.sin(G.t*17)));if(live&&rnd()<dt*34*bare)sparks.put(hit.x+(rnd()-.5)*.1,hit.y,hit.z+(rnd()-.5)*.1,(rnd()-.5)*.4,1.3+rnd()*1.2,(rnd()-.5)*.4,.4+rnd()*.3,.42,FIRE,.8,-.5);if(live&&rnd()<dt*6*bare)smoke.put(hit.x,hit.y+.5,hit.z,.1,1.1,0,1.4,.4,[.1,.09,.1],.35,2)}
  else if(r.core){r.core.getWorldPosition(hit);e.gl??=halo('#59e8cf',1);e.gl.visible=live;e.gl.position.copy(hit);e.gl.scale.setScalar((.35+1.25*bare)*r.core.scale.x);if(live&&rnd()<dt*14*bare)sparks.put(hit.x+(rnd()-.5)*.5,hit.y-.5-rnd()*.5,hit.z+(rnd()-.5)*.5,0,.3,0,.8,.14,[.35,1,.85],.9)}
  else if(r.ember&&live&&rnd()<dt*(e.s==='wind'?40:9)*bare)sparks.put(e.x+(rnd()-.5)*.7,y+.5+rnd()*1.5,e.z+(rnd()-.5)*.7,(rnd()-.5)*.4,.8+rnd(),(rnd()-.5)*.4,.8,.12,FIRE);
  e.mat.color.setScalar(1-e.veil*.95);const f=e.flash>0?.3:0,wg=e.s==='wind'?.05+.05*Math.sin(G.t*22):0;e.mat.emissive.setRGB(f+wg*1.3,f*.8+wg*.15,f*.6);
  const show=!b&&e.hitT>0&&alive(e);e.bar.visible=show;if(show){e.bar.position.set(e.x,y+e.d.h+.55,e.z);if(e.shown!==e.hp){e.shown=e.hp;const x=e.cv.getContext('2d');x.fillStyle='#140d10';x.fillRect(0,0,64,6);x.fillStyle='#b5382a';x.fillRect(1,1,62*e.hp/e.max,4);e.bar.material.map.needsUpdate=true}}}

// ===== KLATKA
const look=new T.Vector3(),v3=new T.Vector3();function snapCam(){look.set(K.x,height(K.x,K.z)+.9,K.z)}
function size(){R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();const h=innerHeight*R.getPixelRatio()/(2*Math.tan(C.fov*Math.PI/360));sparks.m.uniforms.h.value=smoke.m.uniforms.h.value=h}addEventListener('resize',size);
function step(dt){G.time+=dt;readMove();stepKat(dt);for(const e of foes)stepFoe(e,dt);stepHaz(dt);if(lit()===3&&G.gateK>0){G.gateK=Math.max(0,G.gateK-dt/2.4);if(rnd()<dt*60)sparks.put(3.2+(rnd()-.5)*6,height(3,-13)+rnd()*2.5,-13.2+(rnd()-.5)*2,0,2+rnd()*2,0,.9,.35,FIRE)}}
function world(dt){G.t+=dt;U.uT.value=G.t;animKat(dt);for(const e of foes)animFoe(e,dt);
  for(let i=arcs.length-1;i>=0;i--){const a=arcs[i];a.t+=dt;a.m.rotation.y=a.a+(a.t/.17-.5)*a.dir*.9;a.m.material.opacity=.95*(1-a.t/.17);if(a.t>.17){S.remove(a.m);a.m.geometry.dispose();a.m.material.dispose();arcs.splice(i,1)}}
  U.uW.value.set(SPOT.potok[0],SPOT.potok[1],watry[1].k);
  const darkBoss=boss.phase&&boss.veil>0&&alive(boss)?1:0;
  for(const w of[shrine,...watry]){const want=w.on?1-darkBoss*.8:w.heat*.4;w.k+=(want-w.k)*(1-Math.exp(-dt*4));const f=w.k*(1+.1*Math.sin(G.t*11+w.x)+.07*Math.sin(G.t*23+w.z));w.l.intensity=f*(w===shrine?26:95);w.a.scale.setScalar(f*(w===shrine?2:4.6));
    if(w!==shrine&&w.k>.5&&hyp(w.x-K.x,w.z-K.z)<26&&rnd()<dt*46){const q=rnd()*6.28,s=rnd()*.45;sparks.put(w.x+Math.cos(q)*s,w.h-.15,w.z+Math.sin(q)*s,(rnd()-.5)*.5,1.8+rnd()*1.8,(rnd()-.5)*.5,.55+rnd()*.5,.75,rnd()<.35?[1,.78,.35]:FIRE,.75,-.6)}
    else if(w!==shrine&&!w.on&&rnd()<dt*4)smoke.put(w.x,w.h,w.z,.15,.8,0,3,.5,[.2,.22,.28],.35,2.5)}
  gate.visible=G.gateK>0;gate.children.forEach(m=>m.scale.set(1.15,1.15*Math.max(.02,G.gateK),1.15));gateMat.emissive.setRGB((1-G.gateK)*1.3,(1-G.gateK)*.4,0);candleHalo.scale.setScalar(2.2+.3*Math.sin(G.t*9));
  if(rnd()<dt*9){const a=rnd()*6.28,r=3+rnd()*11;sparks.put(K.x+Math.cos(a)*r,height(K.x,K.z)+.3+rnd()*3,K.z+Math.sin(a)*r,.4+rnd()*.5,.15+rnd()*.3,.1,3,.09,rnd()<.5?FIRE:[.5,.55,.8],.8)}
  hemi.intensity+=((darkBoss?.6:1.9)-hemi.intensity)*(1-Math.exp(-dt*2));sun.intensity+=((darkBoss?.6:2.3)-sun.intensity)*(1-Math.exp(-dt*2));
  sparks.step(dt);smoke.step(dt);
  v3.set(K.x+K.vx*.16,height(K.x,K.z)+.9,K.z+K.vz*.16);if(G.boss){v3.x+=(boss.x-K.x)*.26;v3.z+=(boss.z-K.z)*.26}look.lerp(v3,1-Math.exp(-dt*6));
  G.shake=Math.max(0,G.shake-dt*1.6);const s=G.shake*G.shake*1.3,z=G.s==='menu'?.8:G.boss?1.22:1;C.position.set(look.x+CAM.x*z+Math.sin(G.t*71)*s,look.y+CAM.y*z+Math.sin(G.t*83)*s,look.z+CAM.z*z);C.lookAt(look.x,look.y,look.z);
  sun.position.set(look.x-14,look.y+24,look.z+7);sun.target.position.copy(look);C.updateMatrixWorld();v3.set(K.x,height(K.x,K.z)+1,K.z).applyMatrix4(C.matrixWorldInverse);U.uKat.value.set(v3.x/1,v3.y/1,-v3.z)}
const bars={hp:1,st:1,fl:1};let waxT='';
function hud(dt){for(const[k,v]of[['hp',K.hp/K.max],['st',K.st/100],['fl',K.fl/100]]){bars[k]+=(v-bars[k])*(1-Math.exp(-dt*14));$(k).firstChild.style.transform=`scaleX(${bars[k].toFixed(3)})`}
  const t='Gromnice: '+K.ch;if(t!==waxT)$('wax').textContent=waxT=t;if(G.boss)$('boss').querySelector('i').style.transform=`scaleX(${Math.max(0,boss.hp/boss.max)})`;
  $('red').style.opacity=Math.max(0,($('red').style.opacity||0)-dt*1.8);if(G.msg>0&&(G.msg-=dt)<=0)$('say').style.opacity=0;
  const n=G.bossDead?null:lit()<3?watry.filter(w=>!w.on).sort((a,b)=>hyp(a.x-K.x,a.z-K.z)-hyp(b.x-K.x,b.z-K.z))[0]:G.boss?null:{x:16,z:-35},W=$('way');let tip='';
  if(n){const d=hyp(n.x-K.x,n.z-K.z);if(d>9){const x=n.x-K.x,z=n.z-K.z,sx=(x-z)/1.414,sy=(x+z)/1.414*.8,l=hyp(sx,sy),rx=innerWidth*.5-(TOUCH?150:60),ry=innerHeight*.5-70,q=Math.min(rx/Math.abs(sx/l||.001),ry/Math.abs(sy/l||.001));W.style.display='block';W.style.transform=`translate(${innerWidth/2+sx/l*q}px,${innerHeight/2+sy/l*q}px) rotate(${Math.atan2(sy,sx)+Math.PI/2}rad)`}else W.style.display='none';
    if(d<4.2&&n.name)tip=TOUCH?'Przytrzymaj „Światło”, żeby rozpalić watrę':'Przytrzymaj F, żeby rozpalić watrę'}else W.style.display='none';
  if(hyp(shrine.x-K.x,shrine.z-K.z)<3.4&&(K.hp<K.max||K.ch<3))tip='Unieś gromnicę przy kapliczce';if($('tip').textContent!==tip&&tip)$('tip').textContent=tip;$('tip').style.opacity=tip&&K.lamp<.5?1:0}
let last=0;function frame(ms){requestAnimationFrame(frame);const dt=Math.min(.1,(ms-last)/1000||0);last=ms;if(!G.manual)tick(dt)}
function tick(dt){if(G.s==='pause'){return}if(G.winT!=null&&G.s==='play'){const a=G.winT;G.winT+=dt;if(a<.9&&G.winT>=.9){snd('levelup',.7);big('Watry znowu płoną',4)}if(G.winT>6.2){G.winT=null;menu('end')}}
  if(G.s==='play'||G.s==='end'){if(G.stop>0){G.stop-=dt;dt*=.06}if(G.slow<1){G.slow=Math.min(1,G.slow+dt*.45);dt*=G.slow}if(G.s==='play'){const n=Math.max(1,Math.ceil(dt*60-.05));for(let i=0;i<n;i++)step(dt/n)}hud(dt)}world(dt);R.render(S,C)}

// ===== MENU
const keysTxt=TOUCH?'Lewa strona ekranu: ruch. „Cios”: trzy ciosy z rzędu. „Unik”: przewrót.\n„Światło”: krótko leczy, przytrzymane unosi gromnicę.':'Ruch: W, A, S, D lub strzałki. Cios: J albo lewy przycisk myszy. Unik: spacja.\nGromnica: F albo prawy przycisk myszy. Krótko leczy, przytrzymana unosi światło. Pauza: Esc.';
function menu(k){G.s=k;const M=$('menu');M.style.display='flex';M.innerHTML='';const add=(t,x,f,c)=>{const e=document.createElement(t);e.textContent=x;if(f)e.onclick=f;if(c)e.className=c;return e},row=document.createElement('div');
  const mute=add('button',muted?'Dźwięk: wyłączony':'Dźwięk: włączony',()=>{muted=!muted;try{localStorage.setItem('gromnica3d_cisza',muted?'1':'0')}catch{}if(master)master.gain.value=muted?0:.8;mute.textContent=muted?'Dźwięk: wyłączony':'Dźwięk: włączony'},'q');
  if(k==='menu'){M.append(add('h1','Gromnica'),add('p','Dolina Watr. Pasterze zostawili tu trzy ogniska i żadne już nie płonie.\nW jarze ktoś tańczy po ciemku.'));row.append(add('button','Zagraj',start))}
  else if(k==='pause'){M.append(add('h1','Pauza'));row.append(add('button','Wróć do gry',resume),add('button','Zacznij od nowa',()=>{restart(true);resume()},'q'))}
  else{const m=Math.floor(G.time/60),s=String(Math.floor(G.time%60)).padStart(2,'0');M.append(add('h1','Koniec próby'),add('p',`Trzy watry płoną, a Czuhajster ucichł.\nCzas: ${m}:${s}. Zgony: ${G.deaths}.`));row.append(add('button','Zagraj jeszcze raz',()=>{restart(true);resume()}))}
  row.append(mute);M.append(row);if(k!=='end')M.append(add('small',keysTxt));$('hud').hidden=k==='menu'}
function start(){audio();music('gory');restart(true);resume();say('Trzy watry zgasły, a w mroku coś stoi. Unieś gromnicę.',5)}
function resume(){audio();$('menu').style.display='none';$('hud').hidden=false;G.s='play';last=performance.now()}function pause(){menu('pause')}
$('pause').onclick=()=>G.s==='play'&&pause();document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.s==='play'&&!G.bot)pause();AC?.suspend()}else AC?.resume()});
size();restart(true);R.compile(S,C);menu('menu');requestAnimationFrame(frame);
if(/^(localhost|127\.)/.test(location.hostname))window.g3={G,K,foes,boss,watry,haz,tick,step,press,lampDown,lampUp,start,restart,sd,height,R,C,SPOT,solids,resume,diff};
