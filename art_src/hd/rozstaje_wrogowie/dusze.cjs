const sharp=require('sharp'), fs=require('fs'),path=require('path');
const out=path.resolve(__dirname,'../../../Podglad-Gromnica-Zupa/assets/hd');
function components(data,w,h){
  const seen=new Uint8Array(w*h), parts=[];
  for(let i=0;i<w*h;i++){
    if(seen[i]||data[i*4+3]<120)continue;
    const queue=[i];seen[i]=1;
    let x=w,y=h,r=0,b=0;
    for(let j=0;j<queue.length;j++){
      const n=queue[j],u=n%w,v=Math.floor(n/w);
      x=Math.min(x,u);y=Math.min(y,v);r=Math.max(r,u);b=Math.max(b,v);
      for(const q of [n-1,n+1,n-w,n+w]){
        if(!seen[q]&&data[q*4+3]>=120){seen[q]=1;queue.push(q)}
      }
    }
    if(queue.length>500)parts.push({x,y,r,b,queue});
  }
  return parts.sort((a,b)=>b.queue.length-a.queue.length);
}
async function pack(){
 const frames=[],layers=[];
 for(let s=0;s<2;s++){
  const file=path.join(__dirname,'dusza_'+s+'.png');
  if(!fs.existsSync(file))throw Error(file);
  const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const parts=components(data,w,h);
  console.log(s,w,h,parts.length,parts.slice(0,18).map(p=>p.queue.length).join(','));
  if(parts.length!==16)throw Error('Check components: '+file);
  const cells=parts.slice(0,16).sort((a,b)=>a.y+a.b-b.y-b.b);
  for(let j=0;j<16;j+=4){
   for(const p of cells.slice(j,j+4).sort((a,b)=>a.x+a.r-b.x-b.r)){
    const n=frames.length;
    const width=p.r-p.x+9,height=p.b-p.y+9;
    const pixels=Buffer.alloc(width*height*4);
    for(const i of p.queue){
      const x=i%w,y=Math.floor(i/w);
      for(let v=-3;v<=3;v++){
        const a=((y+v)*w+x-3)*4,b=((y+v-p.y+4)*width+x-p.x+1)*4;
        if(a>=0&&a+28<=data.length)data.copy(pixels,b,a,a+28);
      }
    }
    const {data:input,info}=await sharp(pixels,{raw:{width,height,channels:4}}).resize(314,314,{fit:'inside',withoutEnlargement:true}).png().toBuffer({resolveWithObject:true});
    const left=n%8*320+3,top=Math.floor(n/8)*320+3;
    layers.push({input,left,top});
    const H=heights[n],W=H*width/height;
    frames.push([left,top,info.width,info.height,-W*centres[n]/100,-H,W,H].map(v=>+v.toFixed(2)));
   }
  }
 }
 if(frames.length!==32)throw Error('Missing frames');
 await sharp({create:{width:2560,height:1280,channels:4,background:'#00000000'}}).composite(layers).webp({quality:93}).toFile(path.join(out,'dwie_dusze.webp'));
 fs.writeFileSync(path.join(out,'dwie_dusze.js'),'window.STRZYGA_FRAMES=[\n'+frames.map(a=>JSON.stringify(a)).join(',\n')+'\n];\n');
}

const heights=[93,94,95,96,101,89,87,83,74,84,78,79,91,95,97,98,
  62,62,61,62,75,68,64,58,48,57,55,52,60,65,68,76];
const centres=[68,66,65,64,55,57,46,53,62,61,61,60,66,62,61,58,
  56,54,55,54,54,52,42,45,54,54,53,54,55,54,52,52];
pack().catch(e=>{console.error(e);process.exitCode=1});

