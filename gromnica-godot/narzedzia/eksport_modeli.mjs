// Zapisuje modele z wersji przeglądarkowej (../gromnica-3d) do plików GLB dla Godota.
// Uruchomienie: zainstaluj gdzieś three@0.170.0 (npm i three@0.170.0), potem
//   node eksport_modeli.mjs <folder, w którym jest node_modules>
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
const T=await import('three'),{GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');
const {kat}=await mod('kat.js'),W=await mod('wrogowie.js'),{props}=await mod('otoczenie.js');
const mat=new T.MeshStandardMaterial({vertexColors:true,name:'kolor'});
function clean(root){root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.deleteAttribute('uv');if(!o.material.isMeshBasicMaterial)g.computeVertexNormals();
  const c=g.attributes.color,k=new T.Color();if(c){const a=new Float32Array(c.count*4);for(let i=0;i<c.count;i++){k.setRGB(c.getX(i),c.getY(i),c.getZ(i)).convertLinearToSRGB();a.set([k.r,k.g,k.b,1],i*4)}g.setAttribute('color',new T.BufferAttribute(a,4))}
  // świecące części dostają nazwę z kolorem, po której Godot poznaje materiał
  if(o.material.isMeshBasicMaterial&&!o.name.startsWith('zar'))o.name='zar_'+o.material.color.getHexString()+'_'+o.id})}
async function save(name,obj){const s=new T.Scene();s.add(obj);clean(s);s.updateMatrixWorld(true);const b=await new GLTFExporter().parseAsync(s,{binary:true,onlyVisible:false});fs.writeFileSync(path.join(out,name+'.glb'),Buffer.from(b));let t=0;s.traverse(o=>{if(o.isMesh)t+=o.geometry.attributes.position.count/3});console.log(name,t,'trójkątów',(b.byteLength/1024|0)+' KB')}
function rig(r){for(const k of['root','body','head','aL','aR','eL','eR','lL','lR','kL','kR','tool','held','towel','torch','torchTip','bell','core','wisp'])if(r[k])r[k].name=k;
  r.skirt?.forEach((s,i)=>{s.g.name='pola_'+i;s.g.parent.name='polaO_'+i});r.chains?.forEach((c,i)=>c.s.forEach((o,j)=>o.name=`ped_${i}_${j}`));r.flames?.forEach((f,i)=>f.name='zar_ffd58a_plomien'+i);
  if(r.core)r.core.name='zar_7ff5dd_core';if(r.wisp)r.wisp.name='zar_7ff5dd_wisp';return r.root}
const r=kat(mat,new T.MeshBasicMaterial({color:'#ffd58a'}));await save('kat',rig(r));
for(const k of['bladnik','owczarz','wypalony','czuhajster']){const q=W[k](mat);if(q.chains)console.log(k,JSON.stringify(q.chains.map(c=>[c.rx,c.rz,c.front||0])));await save(k,rig(q))}
for(const k in props){const m=new T.Mesh(props[k](),mat);m.name=k;await save('o_'+k,m)}
