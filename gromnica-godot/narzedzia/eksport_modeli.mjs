// Zapisuje modele z wersji przeglądarkowej (../gromnica-3d) do plików GLB dla Godota.
// Uruchomienie: zainstaluj gdzieś three@0.170.0 (npm i three@0.170.0), potem
//   node eksport_modeli.mjs <folder, w którym jest node_modules> [kat]   (z „kat” zapisuje tylko Kata)
// Kolory wierzchołków zapisujemy w sRGB (shadery Godota zamieniają je na liniowe), bo Godot trzyma je w 8 bitach.
import {registerHooks} from 'node:module';
import {pathToFileURL,fileURLToPath} from 'node:url';
import fs from 'node:fs';import path from 'node:path';
const here=path.dirname(fileURLToPath(import.meta.url)),nm=path.resolve(process.argv[2]||'.','node_modules','three'),js=path.resolve(here,'../../gromnica-3d'),out=path.resolve(here,'../modele');
registerHooks({resolve(s,c,n){if(s==='three')return{url:pathToFileURL(path.join(nm,'build/three.module.js')).href,shortCircuit:true,format:'module'};
  if(s.startsWith('three/addons/'))return{url:pathToFileURL(path.join(nm,'examples/jsm',s.slice(13))).href,shortCircuit:true,format:'module'};
  return n(s,c)}});
globalThis.FileReader=class{readAsArrayBuffer(b){b.arrayBuffer().then(r=>{this.result=r;this.onloadend?.()})}readAsDataURL(b){b.arrayBuffer().then(r=>{this.result='data:'+b.type+';base64,'+Buffer.from(r).toString('base64');this.onloadend?.()})}};
const mod=f=>import(pathToFileURL(path.join(js,f)).href+'?v=17');
const T=await import('three'),{GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js'),{toCreasedNormals}=await import('three/addons/utils/BufferGeometryUtils.js');
// Kat ma własną, dopracowaną kopię modelu (narzedzia/kat.js); reszta modeli pochodzi z wersji przeglądarkowej
const {kat}=await import(pathToFileURL(path.join(here,'kat.js')).href),W=await mod('wrogowie.js'),{props}=await mod('otoczenie.js');
const mat=new T.MeshStandardMaterial({vertexColors:true,name:'kolor'});
// gladko: kąt w radianach, poniżej którego ściany cieniują się gładko (kule i walce są obłe, krawędzie skrzynek zostają ostre)
function clean(root,gladko=0){root.traverse(o=>{if(!o.isMesh)return;let g=o.geometry=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.deleteAttribute('uv');if(!o.material.isMeshBasicMaterial){if(gladko){g.deleteAttribute('normal');g=o.geometry=toCreasedNormals(g,gladko)}else g.computeVertexNormals()}
  const c=g.attributes.color,k=new T.Color();if(c){const a=new Float32Array(c.count*4);for(let i=0;i<c.count;i++){k.setRGB(c.getX(i),c.getY(i),c.getZ(i)).convertLinearToSRGB();a.set([k.r,k.g,k.b,1],i*4)}g.setAttribute('color',new T.BufferAttribute(a,4))}
  // świecące części dostają nazwę z kolorem, po której Godot poznaje materiał
  if(o.material.isMeshBasicMaterial&&!o.name.startsWith('zar'))o.name='zar_'+o.material.color.getHexString()+'_'+o.id})}
async function save(name,obj,gladko=0){const s=new T.Scene();s.add(obj);clean(s,gladko);s.updateMatrixWorld(true);const b=await new GLTFExporter().parseAsync(s,{binary:true,onlyVisible:false});fs.writeFileSync(path.join(out,name+'.glb'),Buffer.from(b));let t=0;s.traverse(o=>{if(o.isMesh)t+=o.geometry.attributes.position.count/3});console.log(name,t,'trójkątów',(b.byteLength/1024|0)+' KB')}
function rig(r){for(const k of['root','body','head','aL','aR','eL','eR','lL','lR','kL','kR','tool','held','towel','torch','torchTip','bell','core','wisp'])if(r[k])r[k].name=k;
  r.skirt?.forEach((s,i)=>{s.g.name='pola_'+i;s.g.parent.name='polaO_'+i});r.chains?.forEach((c,i)=>c.s.forEach((o,j)=>o.name=`ped_${i}_${j}`));r.flames?.forEach((f,i)=>f.name='zar_ffd58a_plomien'+i);
  if(r.core)r.core.name='zar_7ff5dd_core';if(r.wisp)r.wisp.name='zar_7ff5dd_wisp';return r.root}
const r=kat(mat,new T.MeshBasicMaterial({color:'#ffd58a'}));
{// tarcza jest sklejona z tułowiem jako ostatnia część: wycinamy ją do osobnego węzła, żeby Kat mógł nią blokować
  const m=r.body.children.find(o=>o.isMesh),g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,pos=new T.Vector3(-.03,.27,-.4),rot=new T.Euler(.1,Math.PI,.75),M=new T.Matrix4().compose(pos,new T.Quaternion().setFromEuler(rot),new T.Vector3(1,1,1)),I=M.clone().invert(),P=g.attributes.position,v=new T.Vector3();
  const wTarczy=i=>{v.fromBufferAttribute(P,i).applyMatrix4(I);return Math.hypot(v.x,v.y)<.49&&v.z>-.03&&v.z<.14};let od=P.count;while(od>0&&wTarczy(od-1)&&wTarczy(od-2)&&wTarczy(od-3))od-=3;
  const czesc=(a,b)=>{const n=new T.BufferGeometry();for(const k in g.attributes){const q=g.attributes[k];n.setAttribute(k,new T.BufferAttribute(q.array.slice(a*q.itemSize,b*q.itemSize),q.itemSize,q.normalized))}return n};
  const s=czesc(od,P.count);s.applyMatrix4(I);m.geometry=czesc(0,od);const w=new T.Group();w.name='tarcza';w.position.copy(pos);w.rotation.copy(rot);w.add(new T.Mesh(s,m.material));r.body.add(w);console.log('tarcza:',(P.count-od)/3,'trójkątów z',P.count/3)}
await save('kat',rig(r),.75);if(process.argv[3]==='kat')process.exit();
for(const k of['bladnik','owczarz','wypalony','czuhajster']){const q=W[k](mat);if(q.chains)console.log(k,JSON.stringify(q.chains.map(c=>[c.rx,c.rz,c.front||0])));await save(k,rig(q))}
for(const k in props){const m=new T.Mesh(props[k](),mat);m.name=k;await save('o_'+k,m)}
