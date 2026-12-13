const sharp=require('sharp'), path=require('node:path');
const src=n=>sharp(path.join(__dirname,n+'.png'));
const out=n=>path.resolve(__dirname,'../../../assets/poloniny',n+'.webp');
async function build(){
 await src('grzbiet').webp({quality:92}).toFile(out('grzbiet'));
 for(const [i,n] of ['buczyna','berdo'].entries()){
  for(let j=0;j<2;j++)await src(n).extract({left:0,top:j*512+2,width:1536,height:508}).webp({quality:93}).toFile(out('widok'+(i*2+j)));
 }
 // Separators follow the actual painted poses. Normalize each frame to a foot anchor.
 for(const n of ['pani','wrogowie','przedmioty']){
  const rows=n==='pani'?[0,305,616,933,1254]:n==='wrogowie'?[0,316,619,928,1254]:[0,327,628,937,1254];
  const cols=n==='pani'?[[0,300,615,935,1254],[0,295,600,932,1254],[0,300,613,889,1254],[0,272,570,879,1254]]:
   n==='wrogowie'?Array(4).fill([0,300,598,852,1254]):[[0,300,640,956,1254],[0,303,632,933,1254],[0,292,619,952,1254],[0,295,612,939,1254]];
  const frames=[];
  for(let i=0;i<16;i++){
   const r=i>>2,c=i%4,left=cols[r][c],top=rows[r],width=cols[r][c+1]-left,height=rows[r+1]-top;
   const pixels=await src(n).extract({left,top,width,height}).ensureAlpha().raw().toBuffer();
   let x1=width,y1=height,x2=0,y2=0;
   for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const a=4*(y*width+x)+3;
    if(pixels[a]<12)pixels[a]=0;
    if(pixels[a]<85)continue;
    x1=Math.min(x,x1);x2=Math.max(x,x2);y1=Math.min(y,y1);y2=Math.max(y,y2);
   }
   const w=x2-x1+1,h=y2-y1+1;
   const k=n==='przedmioty'?362/Math.max(w,h):.92;
   const input=await sharp(pixels,{raw:{width,height,channels:4}}).extract({left:x1,top:y1,width:w,height:h}).resize(Math.round(w*k),Math.round(h*k)).png().toBuffer();
   frames.push({input,left:c*384+Math.round((384-w*k)/2),top:r*384+378-Math.round(h*k)});
  }
  await sharp({create:{width:1536,height:1536,channels:4,background:'#00000000'}}).composite(frames).webp({quality:94}).toFile(out(n));
 }
}
build().catch(err=>{console.error(err);process.exitCode=1});
