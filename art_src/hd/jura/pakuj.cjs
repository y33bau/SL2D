const sharp=require('sharp'),path=require('path');
async function pack(f){
  let im=sharp(path.join(__dirname,f));
  if(f==='fale.png'){
    const {data,info}=await im.ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const {width,height}=info;
    for(let x=0;x<width;x++){
      const u=x%256,fade=Math.min(1,u/44,(255-u)/44);
      for(let y=0;y<height;y++)data[4*(y*width+x)+3]*=fade;
    }
    im=sharp(data,{raw:{width,height,channels:4}});
  }
  if(f.endsWith('_ruch.png')){
    const {data,info}=await im.ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const {width,height}=info;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=4*(y*width+x),u=x%(width/3),v=y%(height/2);
      if(u<5||v<4||u>=width/3-5||v>=height/2-4)data[i+3]=0;
      else if(f.startsWith('kantor')){
        const min=Math.min(data[i],data[i+1],data[i+2]);
        data[i+3]*=Math.min(1,Math.max(0,(232-min)/35));
      }
    }
    im=sharp(data,{raw:{width,height,channels:4}});
  }
  await im.webp({quality:92}).toFile(path.resolve(__dirname,'../../../assets/jura',f.replace('.png','.webp')));
}
for(const f of require('fs').readdirSync(__dirname).filter(f=>f.endsWith('.png')))pack(f);
