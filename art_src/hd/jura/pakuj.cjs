const sharp=require('sharp'),path=require('path');
for(const f of require('fs').readdirSync(__dirname).filter(f=>f.endsWith('.png')))
  sharp(path.join(__dirname,f)).webp({quality:92}).toFile(path.resolve(__dirname,'../../../assets/jura',f.replace('.png','.webp')));
