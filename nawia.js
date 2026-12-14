window.createNawia=function(c,painting,note){
  'use strict';
  let bank;
  function prepare(){
    if(bank)return;
    bank=new Image();
    painting(bank,'nawia_brzeg','assets/nawia/brzeg.webp');
  }
  function step(room,dt){
    if(bank.naturalWidth)room.t+=dt;
    const delta=dt/.35;
    room.lift=room.raised?Math.min(1,room.lift+delta):Math.max(0,room.lift-delta);
  }
  function draw(room,ux,x,y){
    c.fillStyle='#10151a';
    c.fillRect(-ux,0,480+2*ux,270);
    if(bank.naturalWidth)c.drawImage(bank,-ux,0,480+2*ux,270);
    if(!room.lift)return;
    c.save();
    c.globalAlpha=room.lift;
    c.globalCompositeOperation='screen';
    const light=c.createRadialGradient(x,y,0,x,y,110);
    light.addColorStop(0,'rgba(255,215,132,.95)');
    light.addColorStop(.38,'rgba(255,178,80,.42)');
    light.addColorStop(1,'rgba(255,166,63,0)');
    c.fillStyle=light;
    c.fillRect(x-110,y-110,220,220);
    c.restore();
  }
  return {prepare,step,draw};
};
