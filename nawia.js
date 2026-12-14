window.createNawia=function(c,painting,note){
  'use strict';
  const art={};
  const names=[null,'brzeg','droga1','droga2','droga3','izba_nawia','przeprawa','pomost'];
  function load(name){
    if(!name||art[name])return;
    art[name]=new Image();
    painting(art[name],'nawia_'+name,'assets/nawia/'+name+'.webp');
  }
  function prepare(n){
    load(names[n]);
    if(n===9&&!art.finale){
      art.layers=['daleko','srodek','blisko'].map(n=>painting(new Image(),n,'assets/hd/pan_'+n+'.webp'));
      art.finale=['hd/tlo_niebo','interfejs/kraina2','interfejs/kraina3','interfejs/kraina4',
        'jura/ruiny','jura/korony','interfejs/kraina5','matka/diablak','zrodlo/szlak7',
        'epilog/zachod','epilog/noc','epilog/swit'].map(path=>
          painting(new Image(),'finale_'+path.split('/')[1],'assets/'+path+'.webp'));
    }
    if(n===9)for(let i=1;i<=4;i++){
      const key='izba'+i;
      if(!art[key])art[key]=painting(new Image(),'epilog_'+key,'assets/epilog/'+key+'.webp');
    }
    if(n===5)load('izba_nawia2');
    if(n===7){
      load('pomost2');
      if(!art.name){
        art.name=new Image();
        painting(art.name,'jakub','assets/jura/jakub.webp');
      }
    }
    if(n===6)['dusze','weles','maciej_nawia'].forEach(load);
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
    if(room.finale){
      if(!art.finale.every(im=>im.naturalWidth)||!art.layers.every(im=>im.naturalWidth))return;
      room.loaded=true;
      room.elapsed+=dt;
      if(room.elapsed<23.4){
        room.slide=Math.floor(room.elapsed/2.6);
        room.mix=Math.min(1,(room.elapsed-room.slide*2.6)/.6);
        for(const drop of room.rain){
          drop.x=(drop.x+490-dt*drop.speed*.22)%490;
          drop.y=(drop.y+dt*drop.speed)%284;
        }
      }else{
        room.slide=Math.min(11,9+Math.floor((room.elapsed-23.4)/6));
        room.mix=1;
      }
      return;
    }
    if(room.nawia===9){
      room.ready=[1,2,3,4].every(i=>art['izba'+i].naturalWidth);
      if(room.ready)room.blend=Math.min(1,room.blend+dt/1.2);
      return;
    }
    if(room.nawia===5&&!art.izba_nawia2.naturalWidth)return;
    if(room.nawia===7&&(!art.name.naturalWidth||!art.pomost2.naturalWidth))return;
    if(art[names[room.nawia]]?.naturalWidth)room.t+=dt;
    const delta=dt/.35;
    room.lift=room.raised?Math.min(1,room.lift+delta):Math.max(0,room.lift-delta);
  }
  function spark(x,y,r){
    const glow=c.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,'#fff9b7');glow.addColorStop(.2,'#ffb239');
    glow.addColorStop(1,'rgba(255,144,26,0)');
    c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r);
    c.fillStyle='#fffbcc';c.beginPath();c.ellipse(x,y,1.3,3,0,0,Math.PI*2);c.fill();
  }
  function crossing(r){
    c.save();
    if(art.weles.naturalWidth)c.drawImage(art.weles,386,116,108,108);
    if(r.maciej&&art.maciej_nawia.naturalWidth){
      const a=Math.min(1,r.maciej),halo=c.createRadialGradient(373,192,0,373,192,52);
      halo.addColorStop(0,'rgba(255,206,128,.75)');halo.addColorStop(1,'rgba(255,180,80,0)');
      c.globalAlpha=a;c.fillStyle=halo;c.fillRect(321,140,104,104);
      c.drawImage(art.maciej_nawia,358.5,166,29,58);c.globalAlpha=1;
    }
    if(r.seen&&art.dusze.naturalWidth)for(let i=0;i<8;i++){
      const x=130+i*30,h=i===7?38:54;
      const age=r.flight-i*.5,k=Math.min(1,Math.max(0,age/1.6));
      const fade=Math.min(1,Math.max(0,age/.35));
      c.globalAlpha=(1-fade)*(r.lit===8?.84:.32+.54*r.lift);
      const sh=i===7?410:500,w=384*h/sh;
      c.drawImage(art.dusze,i%4*384,(i<4?0:512)+(i===7?90:0),384,sh,x-w/2,224-h,w,h);
      if(i<r.lit){
        c.globalAlpha=1-fade;
        spark(x+[11,7,6,6,10,9,7,3][i],i===7?192:180,11);
      }
      if(k>0&&k<1){
        c.globalAlpha=fade*Math.min(1,(1-k)*5);
        spark(x+(271-x)*k,190-27*k-48*Math.sin(k*Math.PI),16);
      }
    }
    c.restore();
  }
  function pier(v,r,ux){
    const img=r.stage>=6?art.pomost2:art.pomost;
    if(r.stage===7||!img.naturalWidth)return;
    v.drawImage(img,ux,0,480,270);
    if(r.ink&&r.stage<6&&art.name.naturalWidth){
      const i=Math.min(4,Math.floor(r.ink)),part=r.ink-i;
      const edge=xs=>xs[i]+(xs[i+1]-xs[i])*part;
      v.save();
      v.translate(ux+330,126);v.scale(130/2172,130/2172);
      v.beginPath();
      v.rect(0,0,edge([0,543,901,1460,1760,2172]),290);
      v.rect(0,290,edge([0,415,901,1280,1760,2172]),434);
      v.clip();
      if(!art.gold){
        const t=art.gold=document.createElement('canvas');t.width=2172;t.height=724;
        const k=t.getContext('2d');k.drawImage(art.name,0,0,2172,724);
        k.globalCompositeOperation='source-in';k.fillStyle='#ffe0a0';k.fillRect(0,0,2172,724);
      }
      v.shadowColor='rgba(255,176,72,.9)';v.shadowBlur=14;
      v.drawImage(art.gold,0,0,2172,724);
      v.restore();
    }
    if(r.stage===6&&r.t>4){
      v.save();v.globalAlpha=Math.min(1,(r.t-4)/6);
      const fog=v.createLinearGradient(0,0,0,270);
      fog.addColorStop(0,'#a4a8aa');fog.addColorStop(.55,'#e1ddd2');fog.addColorStop(1,'#a9a7a4');
      v.fillStyle=fog;v.fillRect(ux,0,480,270);v.restore();
    }
  }
  function draw(room,ux,x,y,view){
    if(room.nawia===8){
      const bg=room.bank;
      c.fillStyle='#283337';c.fillRect(-ux,0,480+2*ux,270);
      if(bg.naturalWidth){
        const w=296*bg.naturalWidth/bg.naturalHeight;
        c.drawImage(bg,-ux+(480+2*ux-w)*(712-637)/(720-637),-26,w,296);
      }
      if(room.hut.naturalWidth)c.drawImage(room.hut,768,0,768,1024,330-52.5,84,105,140);
      c.fillStyle='#17120e';c.fillRect(-ux,224,480+2*ux,46);
      if(room.soil.naturalWidth){
        for(let x=-160;x<480+ux;x+=160)
          c.drawImage(room.soil,12,76,1750,254,x,216,160,40);
        const shade=c.createLinearGradient(0,227,0,255);
        shade.addColorStop(0,'rgba(23,18,14,0)');shade.addColorStop(1,'#17120e');
        c.fillStyle=shade;c.fillRect(-ux,227,480+2*ux,43);
      }
      return;
    }
    if(room.finale){
      const {slide,mix}=room;
      view.save();
      const frame=img=>{
        if(!img.naturalWidth)return;
        view.drawImage(img,ux,0,480,270);
        if(img!==art.finale[0])return;
        view.save();view.beginPath();view.rect(ux,0,480,270);view.clip();
        art.layers.forEach((layer,i)=>{
          const w=320*layer.width/layer.height;
          if(!w||!layer.naturalWidth)return;
          for(let x=-[0,24,395][i];x<480;x+=w)view.drawImage(layer,ux+x,[-46,-56,-40][i],w,320);
        });
        view.restore();
      };
      if(mix<1)frame(slide?art.finale[slide-1]:art.izba4);
      view.globalAlpha=mix;
      frame(art.finale[slide]);
      if(slide<9){
        view.globalAlpha=1;
        view.beginPath();view.rect(ux,0,480,270);view.clip();
        view.strokeStyle='rgba(204,224,242,.5)';view.lineWidth=.55;
        view.beginPath();
        for(const d of room.rain){
          const x=ux+d.x,y=d.y-14;
          view.moveTo(x,y);view.lineTo(x-3,y+13);
        }
        view.stroke();
      }
      view.restore();return;
    }
    if(room.nawia===9){
      const frame=i=>view.drawImage(art['izba'+i],ux,0,480,270);
      if(!art.izba1.naturalWidth)return;
      if(room.blend<1){
        frame(room.picture-1);
        view.save();view.globalAlpha=room.blend;frame(room.picture);view.restore();
      }else frame(room.picture);
      return;
    }
    if(room.nawia===5){
      if(art.izba_nawia.naturalWidth)view.drawImage(art.izba_nawia,ux,0,480,270);
      if(room.seated){
        view.save();
        view.globalAlpha=Math.min(1,room.t/1.2);
        view.drawImage(art.izba_nawia2,ux,0,480,270);
        view.restore();
      }
      return;
    }
    if(room.nawia===7)return pier(view,room,ux);
    c.fillStyle='#10151a';
    c.fillRect(-ux,0,480+2*ux,270);
    background(room,0);
    // Boki szerokiego ekranu to lustrzane odbicie brzegu obrazu, bez rozciągania.
    if(ux>0)for(const [x,axis] of [[-ux,0],[480,960]]){
      c.save();c.beginPath();c.rect(x,0,ux,270);c.clip();
      c.translate(axis,0);c.scale(-1,1);background(room,0);c.restore();
    }
    if(room.nawia===6)crossing(room);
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
