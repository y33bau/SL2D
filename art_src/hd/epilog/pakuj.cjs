const sharp=require('sharp'),path=require('path');
async function pack(f){
  let im=sharp(path.join(__dirname,f));
  await im.webp({quality:92}).toFile(path.resolve(__dirname,'../../../assets/epilog',f.replace('.png','.webp')));
}
for(const f of require('fs').readdirSync(__dirname).filter(f=>f.endsWith('.png')))pack(f);

