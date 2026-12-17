// Podgląd Kata z bliska, w kilku ujęciach naraz. Na localhost: eval tego pliku, potem shot([[kąt, wysokość, odległość, przygotowanie], ...]).
window.zzz=ms=>new Promise(r=>setTimeout(r,ms));
window.run=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);g3.tick(1/60)}};
window.stage=()=>{const{G,K}=g3;g3.start();G.bot={x:0,z:0};G.manual=true;K.inv=999;for(const i of['hud','say','vig','big'])document.getElementById(i).style.visibility='hidden';K.x=13;K.z=-33;K.a=.8;g3.G.bossDead=true;g3.boss.s="gone";g3.boss.rig.root.visible=false;run(60);window.S=K.rig.root.parent;};
window.shot=(cells,light=3.2)=>{const{K,C,R}=g3,W=innerWidth,H=innerHeight,n=cells.length,fog=S.fog,hemi=S.children.find(o=>o.isHemisphereLight),h=hemi.intensity,a=C.aspect;S.fog=null;hemi.intensity=light;R.setScissorTest(true);
  cells.forEach(([ang,up,dist,prep],i)=>{prep&&prep();const w=W/n,y=g3.height(K.x,K.z)+1.2,g=K.a+ang;R.setViewport(i*w,0,w,H);R.setScissor(i*w,0,w,H);C.aspect=w/H;C.updateProjectionMatrix();
    C.position.set(K.x+Math.sin(g)*dist*Math.cos(up),y+dist*Math.sin(up),K.z+Math.cos(g)*dist*Math.cos(up));C.lookAt(K.x,y,K.z);hemi.intensity=light;S.fog=null;R.render(S,C);S.fog=fog});
  R.setScissorTest(false);R.setViewport(0,0,W,H);C.aspect=a;C.updateProjectionMatrix();hemi.intensity=h;S.fog=fog;snap()};
// nakładka z kopią obrazu: działa także przy schowanym panelu
window.snap=()=>{const c=g3.R.domElement;let o=document.getElementById('kopia');if(!o){o=document.createElement('canvas');o.id='kopia';o.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:99';document.body.append(o)}o.width=c.width;o.height=c.height;o.getContext('2d').drawImage(c,0,0)};
// Sześć ujęć z prawdziwej kamery gry: stanie, bieg, cios, mocny cios, światło, unik.
window.gameShots=async()=>{const{K,G}=g3,tiles=[];g3.start();G.bot={x:0,z:0};G.manual=true;K.inv=999;
  const grab=()=>{const c=document.createElement('canvas');c.width=640;c.height=540;const s=g3.R.domElement,h=s.height*.52,w=h*640/540;c.getContext('2d').drawImage(s,(s.width-w)/2,s.height*.2,w,h,0,0,640,540);tiles.push(c)};
  K.x=14;K.z=-33;g3.boss.s='gone';g3.boss.rig.root.visible=false;G.bossDead=true;K.a=.8;run(90);grab();G.bot={x:-.7,z:.2};run(42);grab();G.bot={x:0,z:0};run(30);K.a=1.2;g3.press('atk');run(11);grab();run(60);K.a=1;K.combo=2;K.comboT=1e9;g3.press('atk');run(18);grab();K.comboT=0;run(60);g3.lampDown();run(40);grab();g3.lampUp();run(30);G.bot={x:.7,z:.1};run(10);g3.press('roll');run(10);grab();
  snap();const o=document.getElementById('kopia');o.width=1920;o.height=1080;tiles.forEach((t,i)=>o.getContext('2d').drawImage(t,(i%3)*640,(i/3|0)*540));await zzz(400)};
