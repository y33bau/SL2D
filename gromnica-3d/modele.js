// Wspólne narzędzia do brył. Z nich budują kat.js, wrogowie.js i otoczenie.js.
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
