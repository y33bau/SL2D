const sharp=require('sharp'), path=require('node:path');
const out=path.resolve(__dirname,'../../../assets/zrodlo');
require('node:fs').mkdirSync(out,{recursive:true});
async function mobs(){
 const {data,info:{width,height}}=await sharp(path.join(__dirname,'moby.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 // Remove the faint grey veil between the sprites, retaining soft edges.
 for(let i=3;i<data.length;i+=4)data[i]=Math.max(0,Math.min(255,(data[i]-65)*1.5));
 // Body pivots, foot lines, and the four effects. The lash crosses the grid.
 const pivots=[139,458,749,1050,147,445,739,1032,155,462,765,1055,149,451,777,1097];
 const frames=[];
 for(let i=0;i<16;i++){
  const c=i%4,r=i>>2,edges=r===1?[0,313,627,882,width]:[0,313,627,940,width];
  const top=[0,309,625,941][r],left=edges[c],w=edges[c+1]-left,h=[308,622,936,height][r]-top;
  const input=await sharp(data,{raw:{width,height,channels:4}}).extract({left,top,width:w,height:h}).png().toBuffer();
  frames.push({input,left:c*480+210+left-pivots[i],top:r*320+320-h});
 }
 await sharp({create:{width:1920,height:1280,channels:4,background:'#00000000'}}).composite(frames).webp({quality:95}).toFile(path.join(out,'moby.webp'));
}
async function build(){
 await mobs();
 if(process.argv.includes('--moby'))return;
 for(const [i,name] of ['austria','jura'].entries()){
  await sharp(path.join(__dirname,'odnoga.png')).extract({left:0,top:i*627+4,width:1254,height:619})
   .webp({quality:94}).toFile(path.join(out,name+'.webp'));
 }
 for(const [i,name] of ['zejscie','beskidy','grota'].entries()){
  const file=path.join(__dirname,name+'.png');
  const {width,height}=await sharp(file).metadata();
  console.log(name,width,height);
  for(let j=0;j<3;j++){
   const h=Math.floor(height/3);
   await sharp(file).extract({left:0,top:j*h+5,width,height:h-10})
    .webp({quality:94}).toFile(path.join(out,'szlak'+(i*3+j)+'.webp'));
  }
 }
 await sharp(path.join(__dirname,'chata.png')).webp({quality:94}).toFile(path.join(out,'chata.webp'));
}
build().catch(e=>{console.error(e);process.exitCode=1});
