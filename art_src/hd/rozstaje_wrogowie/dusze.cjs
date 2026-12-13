const path=require('path'),pack=require('../bossowie/atlas.cjs');
const heights=[93,94,95,96,101,89,87,83,74,84,78,79,91,95,97,98,
  62,62,61,62,75,68,64,58,48,57,55,52,60,65,68,76];
const centres=[68,66,65,64,55,57,46,53,62,61,61,60,66,62,61,58,
  56,54,55,54,54,52,42,45,54,54,53,54,55,54,52,52];
pack({files:[0,1].map(i=>path.join(__dirname,'dusza_'+i+'.png')),
  atlas:'dwie_dusze',key:'STRZYGA_FRAMES',heights,centres}).catch(e=>{console.error(e);process.exitCode=1});
