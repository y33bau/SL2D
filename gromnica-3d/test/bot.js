window.bot=function(useLamp,maxT=420,reakcja=.5){const{G,K,foes,boss,watry,SPOT}=g3;g3.start();G.manual=true;G.bot={x:0,z:0};g3.R.render=()=>{};
 const log=[],go=(x,z)=>{const dx=x-K.x,dz=z-K.z,l=Math.hypot(dx,dz)||1;G.bot.x=dx/l;G.bot.z=dz/l;return l};
 const N=['start','rozstaj','gaj','srodek','kolyba','mogila','kolyba','potok','srodek','brama','jar','krag'];let i=1,t=0,last='',deaths=0,reach=[],stuck=0,ox=0,oz=0;
 const near=()=>Object.entries(SPOT).sort((a,b)=>Math.hypot(a[1][0]-K.x,a[1][1]-K.z)-Math.hypot(b[1][0]-K.x,b[1][1]-K.z))[0][0];
 while(t<maxT&&G.s!=='end'){ if(G.deaths!==deaths){deaths=G.deaths;log.push('zgon '+t.toFixed(0)+'s '+(foes.filter(e=>e.s!=='wait'&&e.s!=='gone').map(e=>e.kind+':'+Math.round(e.hp))));i=1}
  if(G.bossDead)break; G.bot.x=G.bot.z=0;
  const e=foes.filter(e=>e.s!=='dead'&&e.s!=='gone'&&(e.s!=='wait'||Math.hypot(e.x-K.x,e.z-K.z)<8.5)).sort((a,b)=>Math.hypot(a.x-K.x,a.z-K.z)-Math.hypot(b.x-K.x,b.z-K.z))[0];
  let lamp=false;
  if(e&&K.s!=='dead'){const d=Math.hypot(e.x-K.x,e.z-K.z)-e.d.r,a=e.at;
   const danger=(e.s==='wind'&&e.t>a.wind*(1-reakcja*.32)&&(a.leap||d<(a.r||0)+(a.off||0)+1))||(e.s==='act'&&a.spin&&d<4)||g3.haz.some(h=>h.t<0&&h.t>-.25&&Math.hypot(h.x-K.x,h.z-K.z)<2);
   if(danger){const s=(Math.floor(t)%2?1:-1);G.bot.x=(K.x-e.x)/(d+e.d.r)*.6+s*(e.z-K.z)/(d+e.d.r);G.bot.z=(K.z-e.z)/(d+e.d.r)*.6-s*(e.x-K.x)/(d+e.d.r);if(Math.random()<.35)g3.press('roll')}
   else if(K.hp<55&&K.ch&&d>3&&K.s==='free')g3.press('heal');
   else if(useLamp&&e.veil>0&&K.fl>2){lamp=true;if(d>6)go(e.x,e.z);else if(d<3)go(2*K.x-e.x,2*K.z-e.z)}
   else if(d>1.5)go(e.x,e.z);else if(K.st>25&&(e.s!=='wind'||e.t<a.wind*.4))g3.press('atk')}
  else{const w=watry.find(w=>!w.on&&Math.hypot(w.x-K.x,w.z-K.z)<9);
   if(w){const d=Math.hypot(w.x-K.x,w.z-K.z);if(d>2.8)go(w.x,w.z);else lamp=true}
   else{const n=N[Math.min(i,N.length-1)];if(go(SPOT[n][0],SPOT[n][1])<(watry.some(w=>w.x===SPOT[n][0])?3.2:1.6)&&i<N.length-1){reach.push(n+'@'+t.toFixed(0));i++}}}
  if(lamp&&!K.held)g3.lampDown();if(!lamp&&K.held){K.holdT=1;g3.lampUp()}
  if(Math.hypot(K.x-ox,K.z-oz)<.02&&!e&&!lamp&&K.s==='free')stuck++;ox=K.x;oz=K.z;if(stuck>400){log.push('utknął '+K.x.toFixed(1)+','+K.z.toFixed(1));break}
  g3.tick(1/60);t+=1/60}
 return{t:+t.toFixed(1),czas:+G.time.toFixed(1),koniec:G.bossDead,zgony:G.deaths,hp:K.hp,ch:K.ch,lit:watry.filter(w=>w.on).length,boss:boss.hp,swieca:G.candle,reach,log,poz:[K.x,K.z]}}
