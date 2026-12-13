const pack=require('./atlas.cjs'),path=require('path');
// Render height in world units, then body pivot as a percentage of the crop.
const heights=[85,89,92,94, 94,85,76,74, 82,73,71,71, 94,94,99,94,
  143,144,141,144, 139,156,125,114, 132,146,150,151, 139,131,110,76];
const centres=[68,62,62,62, 64,61,44,50, 64,59,48,59, 67,63,64,59,
  55,55,55,52, 58,58,66,67, 59,53,56,52, 59,55,51,50];
pack({files:['wdowa','leszy'].map(n=>path.join(__dirname,n+'.png')),
  atlas:'bossowie',key:'BOSS_FRAMES',heights,centres}).catch(e=>{console.error(e);process.exitCode=1});
