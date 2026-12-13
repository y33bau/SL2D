const sharp=require('sharp'), path=require('node:path');
const out=path.resolve(__dirname,'../../../assets/zrodlo');
require('node:fs').mkdirSync(out,{recursive:true});
async function build(){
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
}
build().catch(e=>{console.error(e);process.exitCode=1});
