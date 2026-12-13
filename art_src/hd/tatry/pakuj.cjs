const sharp=require('sharp'), path=require('node:path');
const src=n=>sharp(path.join(__dirname,n+'.png'));
const out=n=>path.resolve(__dirname,'../../../assets/tatry',n+'.webp');
async function build(){
 for(const n of ['dunajec','hale'])await src(n).webp({quality:94}).toFile(out(n));
 for(const [i,n] of ['doliny','hala','rysy'].entries()){
  const {width,height}=await src(n).metadata(),mid=Math.floor(height/2);
  for(let j=0;j<2;j++)await src(n).extract({left:0,top:j*mid+3,width,height:mid-6}).webp({quality:93}).toFile(out('widok'+(i*2+j+1)));
 }
 for(const n of ['planetnik','wrogowie']){
  const rows=n==='planetnik'?[0,304,630,941,1254]:[0,312,599,899,1254];
  const cols=n==='planetnik'?[[0,300,603,945,1254],[0,291,593,950,1254],[0,286,599,899,1254],[0,278,558,844,1254]]:
   [[0,300,597,976,1254],[0,300,597,976,1254],[0,300,597,976,1254],[0,300,608,963,1254]];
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
   const k=Math.min(.95,368/Math.max(w,h));
   const input=await sharp(pixels,{raw:{width,height,channels:4}}).extract({left:x1,top:y1,width:w,height:h}).resize(Math.round(w*k),Math.round(h*k)).png().toBuffer();
   frames.push({input,left:c*384+Math.round((384-w*k)/2),top:r*384+378-Math.round(h*k)});
  }
  await sharp({create:{width:1536,height:1536,channels:4,background:'#00000000'}}).composite(frames).webp({quality:94}).toFile(out(n));
 }
}
build().catch(err=>{console.error(err);process.exitCode=1});
