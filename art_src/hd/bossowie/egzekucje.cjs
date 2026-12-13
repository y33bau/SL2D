const pack=require('./atlas.cjs'),path=require('path');
const heights=[56,61,46,54,60,62,43,36,56,56,56,52,55,54,59,56];
const centres=[55,54,40,44,55,57,43,43,55,56,43,54,43,57,40,56];
pack({files:[path.join(__dirname,'egzekucje.png')],atlas:'egzekucje',
  key:'RITE_FRAMES',heights,centres}).catch(e=>{console.error(e);process.exitCode=1});
