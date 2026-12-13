const sharp=require('sharp'), fs=require('fs'),path=require('path');
const out=path.resolve(__dirname,'../../../../Podglad-Gromnica-Zupa/assets/hd');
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
 for(let s=0;s<6;s++){
  const file=path.join(__dirname,'kat_'+s+'.png');
  if(!fs.existsSync(file))throw Error(file);
  const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const parts=components(data,w,h);
  console.log(s,w,h,parts.length,parts.slice(0,18).map(p=>p.queue.length).join(','));
  // The sword of the standing figure is a separate component on the last sheet.
  if(s===5 && parts.length===17){
    const sword=parts.pop(),body=parts.find(p=>p.x>950&&p.y>620&&p.y<700);
    body.r=sword.r; body.queue.push(...sword.queue);
  }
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
    frames.push([left,top,info.width,info.height,-W*centres[n]/100,-H+(drop[n]||0),W,H].map(v=>+v.toFixed(2)));
   }
  }
 }
 if(frames.length!==96)throw Error('Missing frames');
 // Ground impact, blade lift, then kneel on the hilt.
 frames.splice(62,4,frames[64],frames[65],frames[63],frames[62]);
 await sharp({create:{width:2560,height:3840,channels:4,background:'#00000000'}}).composite(layers).webp({quality:93}).toFile(path.join(out,'kat_kaptur.webp'));
 fs.writeFileSync(path.join(out,'kat_kaptur.js'),'window.KAT_FRAMES=[\n'+frames.map(a=>JSON.stringify(a)).join(',\n')+'\n];\n');
}
// Rendered heights and horizontal pivot (% from left), in sheet order.
const heights=[
56,56.5,57,56.5,56,55.5,51,50, 50,49,48,50,50,49,48,50,
49,48,42,49,49,41,46,54, 45,39,34,36,35,34,41,53,
54,66,66,51,48,45,49,56, 53,53,53,53,51,51,53,56,
56,64,65,66,65,51,46,51, 46,50,62,66,62,46,42,40,
39,46,54,57,56,48,45,45, 54,60,60,54,52,49,46,45,
45,48,54,55,53,50,46,40, 42,38,46,54,48,39,26,18];
const centres=[
54,54,54,54,54,54,54,58, 60,64,62,63,60,64,62,63,
51,54,55,56,55,50,53,51, 49,49,49,50,50,50,49,51,
53,59,50,41,42,43,43,54, 64,64,60,52,43,44,47,54,
55,54,55,61,55,42,42,42, 42,44,49,62,54,42,53,54,
43,44,56,58,54,51,45,45, 51,53,55,53,57,54,40,39,
42,45,54,48,46,52,55,56, 57,56,54,49,52,55,49,50];
const drop={7:2,66:-3,67:-6,68:-4,69:-3,70:1,71:3};

pack().catch(e=>{console.error(e);process.exitCode=1});
