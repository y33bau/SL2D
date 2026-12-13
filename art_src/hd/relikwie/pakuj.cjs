const sharp=require('sharp'),path=require('path');
(async()=>{
 const items=[];
 for(let i=0;i<4;i++){
   const input=await sharp(path.join(__dirname,'relikwie.png'))
    .extract({left:i%2?640:0,top:i<2?0:583,width:i%2?672:640,height:i<2?583:616})
    .resize(192,192,{fit:'contain',background:'#00000000'}).png().toBuffer();
   items.push({input,top:0,left:i*192});
 }
 await sharp({create:{width:768,height:192,channels:4,background:'#00000000'}})
   .composite(items).webp({quality:95}).toFile(path.resolve(__dirname,'../../../assets/hd/relikwie.webp'));
})().catch(err=>{console.error(err);process.exitCode=1});
