// Presentation for the castle rooms. Movement, combat and persistence live in game.js.
window.createLancut = function(c,painting,note) {
const width=675, floor=239, mirror=338;
const names=['dziedziniec','balowa','przodkowie','kaplica','krypty','arena','wieza','chor','ogrody','fosa','bastion'];
const images={};
function load(name) {
  return images[name] ||= painting(new Image(),'lancut_'+name,'assets/lancut/'+name+'.webp');
}
function prepare(room) {
  load(names[room]);
  if(room===5)load('witraze');
  if(room===1)load('polonez');
  if(room===7)load('balkon');
  if(room===6)load('plomien');
  if([2,3,4,10].includes(room))load('dwor');
}
const ready=im=>im && im.complete && im.naturalWidth;
let stopped=false,seen=false,dance=0,turn=0,lastBeat=-1,pulse=1,crack=0;
const ash = Array.from({length:78},()=>({x:Math.random()*width,y:Math.random()*floor,v:.07+Math.random()*.23}));
const guests = Array.from({length:6},(_,i)=>({row:i%2,offset:i*Math.PI/3}));
const melody = [69,72,71,72,74,76, 77,76,74,72,71,69, 68,71,74,76,74,71, 72,71,69,68,69,71];
function polonaise() {
  if (!stopped) {
    dance++;
    const beat = Math.floor(dance/16);
    if (beat !== lastBeat) {
      lastBeat=beat;
      note(melody[beat%melody.length],.62,.043);
      if (beat%6===0) note([45,41,40,45][(beat/6)%4],1.45,.063);
      else if (beat%2===0) note(57,.46,.025);
    }
  }
  turn = Math.max(0, Math.min(1, turn+(stopped?1:-1)/22));
  const settle=turn*turn*(3-2*turn);
  for (const guest of guests) {
    const t = dance*.0029+guest.offset, depth = Math.sin(t);
    guest.pathX = 217*Math.cos(t);
    guest.x = mirror+guest.pathX*(1-settle)+(guest.place||0)*settle;
    guest.y = 214+depth*12+Math.sin(dance*Math.PI/16)*.55*(1-turn);
    guest.size = 50+depth*6;
    guest.face = depth>0?-1:1;
    guest.pose = Math.floor(dance/16)%2;
  }
  guests.sort((a,b)=>a.y-b.y);
}

function step(room,dt,lit,phase) {
  pulse=.76+.24*Math.cos(dt*.05);
  if(room===1){
    if(lit&&!stopped){
      [...guests].sort((a,b)=>a.x-b.x).forEach((guest,i)=>{
        guest.place=[-204,-131,-61,61,131,204][i];
      });
    }
    stopped=lit; seen=lit;
    polonaise();
  } else {turn=0;stopped=false;}
  crack=phase?Math.min(1,crack+.025):0;
  for(const a of ash){
    a.x=(a.x+(room?.03:.22)+width)%width;
    a.y=(a.y+a.v*(room?.24:1))%floor;
  }
}
function glow(px,py,r,alpha) {
  c.save();
  c.globalCompositeOperation='lighter';
  const g=c.createRadialGradient(px,py,0,px,py,r);
  g.addColorStop(0,'rgba(255,200,94,'+alpha+')');
  g.addColorStop(.35,'rgba(255,130,34,'+alpha*.45+')');
  g.addColorStop(1,'rgba(255,100,10,0)');
  c.fillStyle=g;
  c.fillRect(px-r,py-r,2*r,2*r);
  c.restore();
}
function marker(px,py) {
  glow(px,py,14,.4*pulse);
  c.save();
  c.translate(px,py); c.rotate(Math.PI/4);
  c.strokeStyle='#ffdf98'; c.lineWidth=.65; c.strokeRect(-3,-3,6,6);
  c.fillStyle='#ffedbb'; c.fillRect(-1,-1,2,2);
  c.restore();
}
function ballroom() {
  const pairs=images.polonez;
  if(!ready(pairs))return;
  c.fillStyle='rgba(4,10,19,'+(.21+turn*.25)+')'; c.fillRect(0,0,width,270);
  for (const g of guests) {
    c.save();
    c.translate(g.x,g.y);
    c.scale(g.face,1);
    const sprite=(pose,opacity)=>{
      c.globalAlpha=opacity;
      c.drawImage(pairs,pose*512,g.row*512,512,512,-g.size/2,-g.size,g.size,g.size);
    };
    c.save(); c.scale(1,-.75);
    sprite(turn>.5?2:g.pose,.12); c.restore();
    if (turn<1) sprite(g.pose,.68*(1-turn));
    if (turn>0) sprite(2,.97*turn);
    c.restore();
  }
  if (!stopped) marker(mirror,148);
  if (seen) marker(624,180);
}

function backdrop(room,w,lit,done,height,shortcut,thread) {
  const bg=images[names[room]];
  c.fillStyle='#151419'; c.fillRect(-6,-6,w+12,height+12);
  const paint=img=>{
    const split=Math.round(img.naturalHeight*(room===9?254:239)/270);
    c.drawImage(img,0,0,img.naturalWidth,split,0,0,w,239);
    c.drawImage(img,0,split,img.naturalWidth,img.naturalHeight-split,0,239,w,height-238);
  };
  if(ready(bg))paint(bg);
  if(room===8){
    if(!thread)marker(355,133);
    marker(625,178);
  }
  if(room===9){
    c.save();
    c.strokeStyle='#c42821';c.lineWidth=1.5;
    c.beginPath();
    for(let i=0;i<3;i++){c.moveTo(581+i*5,190);c.lineTo(585+i*5,196)}
    c.moveTo(595,194);c.bezierCurveTo(610,202,580,207,602,221);c.stroke();
    c.restore();
    if(thread)marker(591,171);
    marker(600,82);
  }
  if(room===10)marker(621,165);
  if(shortcut)marker(602,177);
  if(room===0)marker(lit?333:184,lit?174:138);
  if(room===1)ballroom();
  if(room>=2&&room<=4){
    const y=[0,0,89,148,170][room];
    if(!done)marker(mirror,y-18);
    else {
      glow(mirror,y,43,.37*pulse);
      if(room===2){glow(328,69,5,pulse);glow(348,69,5,pulse)}
      if(room===3)for(let i=-2;i<=2;i++)glow(mirror+66*i,138,39,.33*pulse);
      if(room===4)glow(mirror,171,87,.55);
    }
    if(done)marker(w-46,175);
  }
  if(room===5&&crack){
    c.save();
    if(ready(images.witraze)){
      c.globalAlpha=crack;
      paint(images.witraze);
    }
    c.globalAlpha=4*crack*(1-crack);
    glow(w/2,55,119,.75);
    c.strokeStyle='#ffdea2';c.lineWidth=.55;
    for(let i=0;i<15;i++){
      c.save();c.translate(w/2,55);c.rotate(i*2.4);
      c.beginPath();c.moveTo(0,0);c.lineTo(17,4);c.lineTo(22,-3);
      c.lineTo(35,i%3*4);c.lineTo(55,0);c.stroke();c.restore();
    }
    c.restore();
  }
  c.fillStyle=room?'#ffcd8088':'#fff0d9b0';
  for(const a of ash)c.fillRect(a.x,a.y,a.v*3,a.v*3);
}
// Each frame has its own bounds and foot anchor in the painted atlas.
const poses={
  hajduk:[[76,0,260,397,205],[457,0,277,397,600],[832,28,420,369,978]],
  dama:[[10,399,313,395,205],[392,399,342,395,578],[757,405,497,389,993]],
  marszalek:[[4,802,354,440,209],[382,796,359,446,570],[750,808,504,434,955]]
};
function drawGuard(e){
  const img=images.dwor;
  if(!ready(img))return;
  const atk=e.state==='strike', wind=e.state==='windup';
  const [u,v,w,h,foot]=poses[e.type][atk?2:wind?1:0];
  const k=(e.h+6)/(e.type==='marszalek'?440:397);
  c.save();
  c.translate(e.x+e.w/2,e.y+e.h+e.bob);
  c.scale(e.dir,1);
  c.globalAlpha=e.flash>0?.48:e.type==='dama'?.86:1;
  c.drawImage(img,u,v,w,h,(u-foot)*k,-h*k,w*k,h*k);
  if(wind)glow(13,-e.h*.75,20,e.type==='dama'?.56:.4);
  c.restore();
}
function balcony(room,ledges,played,unlocked){
  if(room===0){marker(468,-59);return}
  const sheet=images.balkon;
  if(!ready(sheet))return;
  for(const [a,b,row] of ledges){
    const x=a*16, y=(row-30)*16,w=(b-a)*16;
    if(row===22)c.drawImage(sheet,17,49,1504,163,x,y-1,w,18);
    else c.drawImage(sheet,218,263,1099,205,x,y-1,w,22);
  }
  c.drawImage(sheet,109,429,380,550,555,-205,54,78);
  c.drawImage(sheet,625,468,325,517,406,-189,40,62);
  c.drawImage(sheet,1112,430,269,550,113,-89,20,41);
  glow(123,-82,28,.36*pulse);
  glow(426,-177,played?51:25,.55*pulse);
  if(!played)marker(426,-198);
  if(unlocked)glow(581,-166,36,.48*pulse);
  else marker(582,-168);
}
return {prepare,step,backdrop,drawGuard,balcony,memory:()=>images.plomien};
};
