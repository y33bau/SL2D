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
module.exports=async function pack({files,atlas,key,heights,centres}){
 const frames=[],layers=[];
 for(const [s,file] of files.entries()){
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
 if(frames.length!==files.length*16||frames.length!==heights.length||frames.length!==centres.length)throw Error('Missing frames');
 await sharp({create:{width:2560,height:640*files.length,channels:4,background:'#00000000'}}).composite(layers).webp({quality:93}).toFile(path.join(out,atlas+'.webp'));
 fs.writeFileSync(path.join(out,atlas+'.js'),'window.'+key+'=[\n'+frames.map(a=>JSON.stringify(a)).join(',\n')+'\n];\n');
}
