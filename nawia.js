window.createNawia=function(c,painting,note){
  'use strict';
  const art={};
  const names=[null,'brzeg','droga1','droga2','droga3','izba_nawia'];
  function load(name){
    if(!name||art[name])return;
    art[name]=new Image();
    painting(art[name],'nawia_'+name,'assets/nawia/'+name+'.webp');
  }
  function prepare(n){
    load(names[n]);
    if(n>=2&&n<=4)load('odbicia');
  }
  function background(room,ux){
    const n=room.nawia,img=art[names[n]];
    if(!img?.naturalWidth)return;
    if(!room.sleeves){c.drawImage(img,-ux,0,480+2*ux,270);return}
    // Ustaw osie namalowanych tafli pod miejscami interakcji.
    const side=[77,70,105][n-2];
    const borders=[0,side,480-side,480],dest=[-ux,120,360,480+ux];
    for(let i=0;i<3;i++){
      const sx=borders[i]*img.width/480,sw=(borders[i+1]-borders[i])*img.width/480;
      const strip=room.wrong?2:270;
      for(let y=0;y<270;y+=strip){
        const dx=room.wrong?Math.sin(y*.19+room.wrong*19)*6*Math.sin(room.wrong*Math.PI):0;
        c.drawImage(img,sx,y*img.height/270,sw,strip*img.height/270,dest[i]+dx,y,dest[i+1]-dest[i]+.3,strip);
      }
    }
  }
  function step(room,dt){
    if(art[names[room.nawia]]?.naturalWidth)room.t+=dt;
    const delta=dt/.35;
    room.lift=room.raised?Math.min(1,room.lift+delta):Math.max(0,room.lift-delta);
  }
  function draw(room,ux,x,y){
    c.fillStyle='#10151a';
    c.fillRect(-ux,0,480+2*ux,270);
    background(room,ux);
    if(room.sleeves&&art.odbicia.naturalWidth){
      c.save();c.globalAlpha=room.lift;
      room.sleeves.forEach((cell,i)=>{
        const mx=120*(i+1);
        if(Math.abs(x-mx)>110)return;
        c.drawImage(art.odbicia,256*cell,0,256,256,mx-22,92,44,44);
        // Przy wysokości 44 px nitka z obrazu ma mniej niż piksel.
        const count=[3,2,4][cell];
        c.strokeStyle=cell===2?'#484540':'#b10c09';c.lineWidth=1.35;
        for(let j=0;j<count;j++){
          const dy=(j-(count-1)/2)*2.65;
          c.beginPath();c.moveTo(mx-2+dy*.2,116+dy);c.lineTo(mx+3+dy*.2,114+dy);c.stroke();
        }
      });
      c.restore();
    }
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
