const sharp=require('sharp'),fs=require('fs'),path=require('path');
const out=path.resolve(__dirname,'../../../../../assets/hd');
const poses=require('./pozy.json');
const zip=process.argv[2];
if(poses.length!==160)throw Error("Expected 160 anchors");
async function pack(){
 const frames=[],layers=[];
 for(let s=0;s<10;s++){
   const file=path.join(__dirname,'s'+s+'.png');
   if(!fs.existsSync(file))continue;
   const cells=await extract(file,s);
   const sheet=[];
   for(let i=0;i<16;i++){
     const n=s*16+i;
     const {pixels,width,height}=cells[i];
     const [H,pivot]=poses[n];
     const ratio=H/height;
     const dx=-pivot*width*ratio/100,dy=-H;
     const {data:input,info}=await sharp(pixels,{raw:{width,height,channels:4}}).resize(288,288,{fit:'inside',withoutEnlargement:true}).png().toBuffer({resolveWithObject:true});
     const left=n%13*292+2,top=Math.floor(n/13)*292+2;
     layers.push({input,left,top});
     frames.push([left,top,info.width,info.height,dx,dy,width*ratio,H].map(v=>+v.toFixed(2)));
     if(zip){
       const w=Math.round(width*ratio*3.5),h=Math.round(H*3.5),x=Math.round(172+dx*3.5);
       if(x<0||x+w>384||h>340)throw Error('Bounds '+n+' '+x+' '+w);
       sheet.push({input:await sharp(input).resize(w,h,{fit:'fill'}).png().toBuffer(),left:i%4*384+x,top:(i>>2)*384+340-h});
     }
   }
   if(zip)await sharp({create:{width:1536,height:1536,channels:4,background:'#0000'}}).composite(sheet).png().toFile(path.join(zip,'kat_'+s+'.png'));
 }
 if(frames.length!==160)throw Error('Frames '+frames.length);
 if(new Set(frames.map(([x,y])=>x+','+y)).size!==160)throw Error('Overlapping cells');
 await sharp({create:{width:3796,height:3796,channels:4,background:'#0000'}}).composite(layers).webp({quality:95,alphaQuality:100}).toFile(path.join(out,'kat_rys.webp'));
 fs.writeFileSync(path.join(out,'kat_rys.js'),'window.KAT_FRAMES=[\n'+frames.map(a=>JSON.stringify(a)).join(',\n')+'\n];\n');
 await sharp(path.join(__dirname,'menu.png')).resize(1672,941).webp({quality:93}).toFile(path.join(out,'rys_menu.webp'));
 await sharp(path.join(__dirname,'../kat_baza_v7.png')).trim().resize(682,1024,{fit:'contain',background:'#0000'}).webp({quality:96}).toFile(path.join(out,'rys_wzor.webp'));
}
function components(data,w,h,min=120){
  const seen=new Uint8Array(w*h), parts=[];
  for(let i=0;i<w*h;i++){
    if(seen[i]||data[i*4+3]<min)continue;
    const queue=[i];seen[i]=1;
    let x=w,y=h,r=0,b=0;
    for(let j=0;j<queue.length;j++){
      const n=queue[j],u=n%w,v=Math.floor(n/w);
      x=Math.min(x,u);y=Math.min(y,v);r=Math.max(r,u);b=Math.max(b,v);
      for(const q of [n-1,n+1,n-w,n+w]){
        if(!seen[q]&&data[q*4+3]>=min){seen[q]=1;queue.push(q)}
      }
    }
    if(min!==120||queue.length>500)parts.push({x,y,r,b,queue});
  }
  return parts.sort((a,b)=>b.queue.length-a.queue.length);
}

async function extract(file,s){
 const {data,info:{width:w,height:h}}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 // Some exported source sheets have an off-white matte. Remove it before splitting.
 if([1,2].includes(s) || data[3]>90 && data[0]>225){
   const original=Buffer.from(data);
   for(let k=0;k<data.length;k+=4){
     const m=Math.min(data[k],data[k+1],data[k+2]);
     data[k+3]=Math.min(data[k+3],Math.max(0,Math.min(255,(185-m)*9)));
   }
   // Restore highlights surrounded by opaque pixels.
   const mask=Buffer.from(data);
   for(let y=5;y<h-5;y++)for(let x=5;x<w-5;x++){
     const k=4*(y*w+x)+3;
     if(mask[k]===255||original[k-1]>220&&original[k-2]>220&&original[k-3]>220)continue;
     let hits=0;
     for(let dir=0;dir<4;dir++){
       const d=dir===0?4:dir===1?-4:dir===2?w*4:-w*4;
       for(let j=1;j<=5;j++)if(mask[k+j*d]>180){hits++;break}
     }
     if(hits>=3)data[k]=original[k];
   }
 }
 const parts=components(data,w,h);
 const cells=Array.from({length:16},()=>[]);
 for(const p of parts){
   const col=Math.floor((p.x+p.r)*2/w),row=Math.floor((p.y+p.b)*2/h);
   cells[row*4+col].push(p);
 }
 if(process.argv.includes('--inspect')){
   console.log(s,w,h,parts.length,cells.map(c=>c.map(p=>[Math.round(p.queue.length/1000),p.r-p.x,p.b-p.y].join('/')).join('+')||'!').join(' '));
   return [];
 }
 return cells.map((parts,k)=>{
   if(parts.length!==1)throw Error('Check components at '+s+'/'+k);
   const p=parts[0];
   const width=p.r-p.x+9,height=p.b-p.y+9;
   const pixels=Buffer.alloc(width*height*4);
   for(const i of p.queue){
     const x=i%w,y=Math.floor(i/w);
     for(let v=-3;v<=3;v++){
       const a=((y+v)*w+x-3)*4,b=((y+v-p.y+4)*width+x-p.x+1)*4;
       if(a>=0&&a+28<=data.length)data.copy(pixels,b,a,a+28);
     }
   }
   const scale=w/800;return {pixels,width,height,scale,x0:(p.x-4)/scale-200*(k%4),y0:(p.y-4)/scale-200*(k>>2)};
 });
}

if(process.argv.includes('--inspect')){(async()=>{for(let i=0;i<10;i++){let f=path.join(__dirname,'s'+i+'.png');if(fs.existsSync(f))await extract(f,i)}})()}else pack().catch(e=>{console.error(e);process.exitCode=1});
