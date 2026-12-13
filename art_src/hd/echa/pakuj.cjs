const sharp=require('sharp');
const path=require('node:path');
async function build(){
  for(let i=0;i<4;i++){
    const image=sharp(path.join(__dirname,i+'.png'));
    if(i<3)image.resize(1440,810);
    await image.webp({quality:i===3?94:90}).toFile(path.join(__dirname,'../../../assets/hd/',i===3?'echa.webp':'echo_'+i+'.webp'));
  }
}
build().catch(err=>{console.error(err);process.exitCode=1});
