const sharp=require('sharp'),path=require('node:path');
const assets=path.resolve(__dirname,'../../../assets');
const output=name=>path.join(assets,'interfejs',name+'.webp');
async function build(){
 for(const name of ['czuwanie','tytul']){
  await sharp(path.join(__dirname,name+'.png')).webp({quality:95,alphaQuality:100}).toFile(output(name));
 }
 const chapters=['hd/rys_menu.webp','zupa/kopalnia.png','knieja/las.png',
  'poloniny/widok3.webp','tatry/widok6.webp','zrodlo/szlak7.webp'];
 for(const [i,file] of chapters.entries()){
  await sharp(path.join(assets,file)).resize(1120,630,{fit:'cover'})
    .webp({quality:89}).toFile(output('kraina'+(i+1)));
 }
}
build().catch(err=>{console.error(err);process.exitCode=1});
