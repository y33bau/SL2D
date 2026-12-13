// node art_src/hd/panoramy/pakuj.cjs (sharp)
const sharp=require('sharp'), path=require('node:path');
const root=path.resolve(__dirname,'../../..');
const file=f=>path.join(root,f);
const out=name=>file('assets/hd/pan_'+name+'.webp');
const size=(width,height)=>({width,height,channels:3,background:'#100f19'});
const smooth=x=>x*x*(3-2*x);
async function column(i){
  const img=sharp(path.join(__dirname,'przejscia.png')).extract({left:384*i,top:0,width:384,height:1024});
  const data=await img.ensureAlpha().raw().toBuffer();
  for(let y=0;y<1024;y++)for(let x=0;x<384;x++){
    const a=4*(y*384+x)+3;
    // Keep an opaque spine even at the thinnest part, without flattening the moss.
    data[a]=Math.max(Math.round(255*smooth(Math.max(0,1-Math.abs(192-x)/58))),Math.min(255,Math.max(0,(data[a]-5)*1.12)));
  }
  const s=sharp(data,{raw:{width:384,height:1024,channels:4}}).modulate({brightness:i<2?.78:.72});
  return s.png().toBuffer();
}
async function panorama(){
  // Upper gallery and lake share a single rock shelf. No camera-driven dissolve.
  const k=3,w=752*k;
  const scene=(id,h)=>sharp(file('assets/zupa/'+id+'.png')).resize(w,h*k,{fit:'fill'}).png().toBuffer();
  await sharp({create:size(w,510*k)}).composite([
    {input:await scene('war',244),left:0,top:0},
    {input:await scene('jezi',266),left:0,top:244*k},
    {input:await sharp(path.join(__dirname,'strop.png')).resize(w,148*k,{fit:'fill'}).modulate({brightness:.76}).png().toBuffer(),left:0,top:179*k}
  ]).webp({quality:92}).toFile(out('galeria'));
  const cols=[];
  for(let i=0;i<4;i++)cols.push({input:await column(i),top:0,left:i*384});
  await sharp({create:{...size(1536,1024),channels:4,background:'#00000000'}}).composite(cols).webp({quality:94,alphaQuality:100}).toFile(out('laczniki'));
}
async function road(name){
  const {data,info:{width:w,height:h}}=await sharp(file('art_src/hd/tlo1/'+name+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const gap=name==='blisko'?768:0,width=w+gap;
  const dst=Buffer.alloc(width*h*4);
  for(let y=0;y<h;y++){
    data.copy(dst,4*y*width,4*y*w,4*(y+1)*w);
    // One long, uneven verge in the gap between the ruins and the oak.
    for(let i=0;i<gap;i++){
      const u=i/gap;
      const x=Math.round(860-78*Math.cos(u*2*Math.PI)+13*Math.sin(u*6*Math.PI));
      const sy=Math.min(h-1,Math.max(0,y+Math.round(9*Math.sin(2*Math.PI*u)-6*Math.sin(4*Math.PI*u))));
      const j=4*(sy*w+x);
      data.copy(dst,4*(y*width+w+i),j,j+4);
    }
  }
  for(let i=3;i<dst.length;i+=4)dst[i]=Math.max(0,Math.min(255,Math.round((dst[i]-12)*255/236)));
  // Match soil only. The previous full-height blend duplicated the willow silhouette.
  function join(x,n,floor){
    for(let y=floor;y<h;y++)for(let i=0;i<n;i++){
      const a=4*(y*width+(x+width-1-i)%width),b=4*(y*width+(x+i)%width);
      const t=.5*smooth(1-i/n);
      for(let c=0;c<4;c++){
        const l=dst[a+c],r=dst[b+c];
        dst[a+c]=Math.round(l+t*(r-l));dst[b+c]=Math.round(r+t*(l-r));
      }
    }
  }
  if(gap)join(w,20,755);
  join(0,gap?18:name==='daleko'?48:5,name==='daleko'?600:715);
  await sharp(dst,{raw:{width,height:h,channels:4}}).webp({quality:94,alphaQuality:100}).toFile(out(name));
}
(async()=>{await panorama();for(const n of ['daleko','srodek','blisko'])await road(n)})().catch(err=>{console.error(err);process.exitCode=1});
