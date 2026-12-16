'use strict';
// GROMNICA: a 2D soulslike set in Polish folk horror.
// The level and ground are generated in code; art and sound come from assets/.
(() => {
  // The view is 480 units wide. On phones longer than 16:9 it grows, so the
  // picture reaches both edges of the screen instead of leaving black bars.
  const W_MAX = 640;
  let W = 480;
  let UX = 0; // where the 480 units of the menus start on a wider view
  let safeL = 0; // parts of the view hidden by a camera notch
  let safeR = 0;
  const H = 270;
  const TS = 16;
  const trial = new URLSearchParams(location.search).get('proba');
  const practice = trial==='1' || trial==='2';
  const SALT = ['#zupa','#szyb'].includes(location.hash);
  const trialArena=practice?new URLSearchParams(location.search).get('arena'):null;
  const trialRoom=trialArena==='kantor'?3:trialArena==='flisak'?4:trialArena==='matka'?5:0;
  const pieniny=trialRoom===4||['#pieniny','#przelom','#przelom-proba'].includes(location.hash);
  const passage=trialRoom===3||trialRoom===4||!practice&&(pieniny||['#jura','#doliny','#doliny-proba'].includes(location.hash));
  const arena=()=>echoRoom?.arena;
  const SOURCE=trialRoom===5||['#zrodlo','#wisla','#wisla-proba'].includes(location.hash);
  const SOURCE_KEY='gromnica_wisla_v1';
  const SOURCE_TRIAL='gromnica_wisla_od_tatr';
  // VI shares the mountain movement, enemies and arena geometry of V.
  const TATRY=SOURCE||['#tatry','#turnie','#turnie-proba'].includes(location.hash);
  const HIGH=passage||TATRY||['#poloniny','#berdo','#berdo-proba'].includes(location.hash);
  const HIGH_KEY='gromnica_poloniny_v1';
  const WOOD=HIGH||['#knieja','#bor','#bor-proba'].includes(location.hash);
  const castleTrial=location.hash==='#lancut'&&!practice;
  const castleRoute=!practice&&!WOOD&&!SALT;
  const LW = HIGH?900:WOOD ? 720 : SALT ? 416 : 620;
  const FOREST_KEY='gromnica_knieja_v1';
  function forestEntry(){
    if(SALT&&location.hash==='#zupa')return save.sent?'#bor-proba':'#knieja';
    try{if(localStorage.getItem(FOREST_KEY))return '#bor'}catch{}
    return '#knieja';
  }
  const MINE_KEY = 'gromnica_zupa_v1';
  function chapter(hash){
    if(location.hash===hash)return;
    location.hash=hash;
  }
  addEventListener('hashchange',()=>location.reload());
  const LH = 40;
  const DT = 1 / 60;
  const run = window.KAT_RUN;

  // ---------------------------------------------------------------- canvas
  const view = document.getElementById('game');
  document.getElementById('boot')?.remove();
  const vctx = view.getContext('2d');
  const mk = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  // the world is laid out in units, 270 from top to bottom, and drawn RS times larger,
  // so sprites keep their detail while tiles stay crisp
  let RS = 2;
  const buf = mk(W * RS, H * RS);
  const g = buf.getContext('2d');
  const dark = mk(W, H); // only soft gradients, so a small canvas is enough
  const dctx = dark.getContext('2d');
  let K = 1;
  let touchMode = false; // set when on-screen controls are shown
  let stale = true; // the picture has to be drawn again
  function resize() {
    stale = true;
    const wide = touchMode ? 2 * Math.round((H * innerWidth) / innerHeight / 2) : 480;
    W = Math.min(W_MAX, Math.max(480, wide));
    UX = (W - 480) / 2;
    const s = Math.min(innerWidth / W, innerHeight / H);
    const dpr = window.devicePixelRatio || 1;
    // a rounded width must not leave a thin gap at the edge
    const fit = (size, room) => (room - size < 4 ? room : Math.floor(size));
    const vw = fit(W * s, innerWidth);
    const vh = fit(H * s, innerHeight);
    view.style.width = vw + 'px';
    view.style.height = vh + 'px';
    view.width = Math.max(W, Math.floor(vw * dpr));
    view.height = Math.max(H, Math.floor(vh * dpr));
    K = view.width / W;
    safeL = safeR = 0;
    if (touchMode) {
      const inset = getComputedStyle(document.getElementById('touch'));
      const bar = (innerWidth - vw) / 2;
      const hidden = side => Math.max(0, (parseFloat(inset[side]) || 0) - bar) / s;
      safeL = hidden('paddingLeft');
      safeR = hidden('paddingRight');
    }
    RS = Math.max(2, Math.min(touchMode ? 3 : 6, Math.ceil(K - 0.1))); // 6 is for 4K screens
    if (buf.width !== W * RS || buf.height !== H * RS) {
      buf.width = W * RS;
      buf.height = H * RS;
    }
    if (dark.width !== W) dark.width = W;
  }
  addEventListener('resize', resize);
  // some phones report the old size until the turn is over
  addEventListener('orientationchange', () => setTimeout(resize, 350));
  resize();

  const snap = v => Math.round(v * RS) / RS;

  // ---------------------------------------------------------------- loading
  // Pictures asked for before the land appears. On a slow connection the game
  // waits for them behind "Zapalam gromnicę…" instead of showing an empty scene.
  const awaited = new Set();
  const loading = { on: true, t: 0, total: 1, done: 0 };
  function expect(im) {
    awaited.add(im);
    im.addEventListener('load', () => awaited.delete(im));
    return im;
  }
  // Until the title pictures arrive, the others wait their turn: on a slow
  // phone they would all share the line and the menu would come last.
  let waiting = [];
  function Image() {
    const im = expect(new window.Image());
    if (!waiting) return im;
    let later = '';
    Object.defineProperty(im, 'src', {
      configurable: true,
      get: () => later,
      set: v => {
        if (!later) waiting.push(im);
        later = v;
      },
    });
    return im;
  }
  const early = im => (delete im.src, im);
  function letGo() {
    const list = waiting;
    waiting = null;
    for (const im of list) {
      const v = im.src;
      delete im.src;
      im.src = v;
    }
  }
  // Rooms and arenas bring their own paintings.
  function awaitArt() {
    if (!loading.on) Object.assign(loading, { on: true, t: 0, total: 1 });
  }
  function artMissing(dt) {
    if (!loading.on) return false;
    const title = game.state === 'title';
    if (waiting && !title) letGo();
    const left = (title ? [painted.czuwanie, painted.tytul] : [...awaited]).filter(im => !im.complete).length;
    if (waiting && !left) letGo();
    loading.t += dt;
    loading.total = Math.max(loading.total, left);
    loading.done = 1 - left / loading.total;
    // after a long wait the hero and the ground are enough to set out
    if (left && !(loading.t > 25 && hdReady && heroReady)) return true;
    loading.on = title;
    loading.t = 0;
    loading.total = 1;
    return false;
  }
  function drawLoading() {
    if (touchUI) touchUI.dataset.surface = 'wax'; // no buttons here; drawUI brings them back
    vctx.setTransform(K, 0, 0, K, 0, 0);
    box(0, 0, W, H, '#050204');
    titleGlow(W / 2, 116, 46, 0.3 + 0.05 * Math.sin(loading.t * 7) + 0.03 * Math.sin(loading.t * 17));
    lettering('Zapalam gromnicę…', W / 2, 132, 17, '#ffe2ac', 'center', HEAD);
    box(W / 2 - 60, 150, 120, 0.8, '#4b3020');
    box(W / 2 - 60, 150, 120 * loading.done, 0.8, '#f0b765');
  }

  // The same pixels in a smaller file (tools/build_lekkie.py)
  function slim(im, png) {
    const other = im.onerror;
    im.onerror = () => {
      im.onerror = other;
      im.src = png;
    };
    im.src = png.replace('.png', '.webp');
    return im;
  }

  // Larger versions of the paintings (tools/build_tla.py), a lighter set for
  // phones. Without one the game loads the plain file.
  const FINE = (window.GROMNICA_TLA || {})[
    window.matchMedia && matchMedia('(pointer: coarse)').matches ? 'telefon' : 'duze'] || {};
  const FINE_DIR = window.GROMNICA_TLA && FINE === window.GROMNICA_TLA.telefon ? 'telefon' : 'duze';
  function painting(im, name, plain) {
    if (!awaited.has(im)) expect(im); // castle and Nawia bring pictures of their own
    if (!FINE[name]) {
      if (plain.endsWith('.png')) return slim(im, plain);
      im.src = plain;
      return im;
    }
    const other = im.onerror;
    im.plainWidth = FINE[name];
    im.onerror = () => {
      im.onerror = other;
      im.plainWidth = 0;
      im.src = plain;
    };
    im.src = 'assets/tla/' + FINE_DIR + '/' + name + '.webp';
    return im;
  }
  // how many times larger than the plain file, for cutting pieces out of it
  const zoomOf = im => (im.plainWidth ? im.naturalWidth / im.plainWidth : 1);

  // ---------------------------------------------------------------- HD art
  // Painted backgrounds, ground textures and props (tools/build_hd.py). Until
  // all of them load nothing is shown; if one is missing, the older pixel art is used.
  const HD = window.GROMNICA_HD || null;
  const hdImg = {};
  let hdReady = false;
  let hdLost = !HD;
  let hdShade = null; // the props as dark shapes, for the distance
  if (HD) {
    const names = ['ziemia', 'skala', 'popiol', 'drewno', 'rekwizyty'];
    if (!SALT && !WOOD) names.push('tlo_niebo', 'tlo_daleko', 'tlo_srodek', 'tlo_blisko'); // the other lands have their own views
    let left = names.length;
    for (const n of names) {
      const im = (hdImg[n] = new Image());
      im.onload = () => {
        if (--left) return;
        const at = hdImg.rekwizyty;
        hdShade = mk(at.width, at.height);
        const c = hdShade.getContext('2d');
        c.drawImage(at, 0, 0);
        c.globalCompositeOperation = 'source-atop';
        c.fillStyle = 'rgba(20,8,12,0.82)';
        c.fillRect(0, 0, at.width, at.height);
        hdReady = true;
      };
      im.onerror=()=>{hdLost=true};
      const layer=['tlo_daleko','tlo_srodek','tlo_blisko'].includes(n);
      if(layer)im.onerror=()=>{im.onerror=()=>{hdLost=true};im.src='assets/hd/'+n+'.webp'};
      const file = 'assets/hd/' + (layer?n.replace('tlo_', 'pan_'):n) + '.webp';
      if (n.startsWith('tlo_')) painting(im, n.slice(4), file);
      else im.src = file;
    }
  }
  // The valley in two bands behind the hero (tools/build_warstwy_tla.py): a middle
  // and a near one, each tiled mirrored so the seam never shows.
  const VALLEY_LAND = SALT ? 'zupa' : SOURCE ? 'zrodlo' : TATRY ? 'tatry' : passage ? (pieniny ? 'pieniny' : 'jura') : HIGH ? 'poloniny' : WOOD ? 'knieja' : 'rozstaje';
  const VALLEY_INFO = (window.GROMNICA_WARSTWY || {})[VALLEY_LAND];
  // [file, speed, where the ground of the picture stands on the screen, shift]
  // Some stretches have bands of their own, faded in at the edges: the town of
  // Żywiec and the roots in the Source, the grotto and the nave in Jura, the heights in the Tatras.
  const VALLEY_ALL = window.GROMNICA_WARSTWY || {};
  const VALLEY_SPANS = (SOURCE ? [['zywiec', 520, 637], ['zrodlo_korzenie', 807, 2000]]
    : TATRY ? [['tatry_gory', 400, 2000]]
    : passage && !pieniny ? [['jura_grota', 337, 565], ['jura_nawa', 758, 2000]] : []).filter(([land]) => VALLEY_ALL[land]);
  // Żupa keeps only the middle band: its near one (big trestles and a salt pillar
  // at the scale of the walkways) crowded the mine and hid the far painting.
  // Rozstaje too: its huge dead oak and ruined chapel hid the eclipse and the far views.
  const valley = VALLEY_INFO ? [['srodek', .27, 165, 24], ['blisko', .474, 200, 395]].filter(b => VALLEY_INFO[b[0]] && !(SALT && b[0] === 'blisko') && !(VALLEY_LAND === 'rozstaje')).map(([n, speed, at, off]) => {
    const look = (land, info) => {
      const im = new Image();
      im.src = 'assets/warstwy_tla/' + land + '_' + n + '.webp?b=3';
      return { im, top: at - info[n] * 320 };
    };
    const band = { speed, off, base: look(VALLEY_LAND, VALLEY_INFO) };
    // where the band stands when these fields are in the middle of the view
    band.alts = VALLEY_SPANS.filter(([land]) => VALLEY_ALL[land][n]).map(([land, a, b]) =>
      ({ look: look(land, VALLEY_ALL[land]), span: [a, b].map(t => (t * TS - W / 2) * speed + off + W / 2) }));
    return band;
  }) : [];
  // part [a, b) of tile i of the band, a and b counted along the band
  function valleyPiece(look, w, i, a, b, at, y, alpha) {
    const im = look.im, k = im.naturalWidth / w, X = i * w, l0 = a - X, l1 = b - X;
    if (l1 <= l0) return;
    g.globalAlpha = alpha;
    if (i & 1) {
      g.save();
      g.translate(X - at + w, y);
      g.scale(-1, 1);
      g.drawImage(im, (w - l1) * k, 0, (l1 - l0) * k, im.naturalHeight, w - l1, 0, l1 - l0, 320);
      g.restore();
    } else g.drawImage(im, l0 * k, 0, (l1 - l0) * k, im.naturalHeight, X - at + l0, y, l1 - l0, 320);
    g.globalAlpha = 1;
  }
  function drawValley(cx, cy) {
    const lift = touchMode ? 16 : 0, fade = 40;
    for (const b of valley) {
      const base = b.base.im;
      if (!base.complete || !base.naturalWidth) continue;
      const alts = b.alts.filter(a => a.look.im.complete && a.look.im.naturalWidth);
      const w = snap(320 * base.naturalWidth / base.naturalHeight);
      const fall = -(cy - 270) * b.speed * 0.32 - lift;
      const yOf = look => snap(look.top + fall);
      const at = snap(cx * b.speed + b.off);
      // which stretch a point of the band is in, and how much of it shows there
      const altAt = u => alts.find(a => u > a.span[0] - fade / 2 && u < a.span[1] + fade / 2);
      const share = (a, u) => a ? clamp((u - a.span[0] + fade / 2) / fade, 0, 1) * clamp((a.span[1] + fade / 2 - u) / fade, 0, 1) : 0;
      let low = H;
      for (let i = Math.floor(at / w); i * w < at + W; i++) {
        const a = Math.max(i * w, at), e = Math.min((i + 1) * w, at + W);
        for (let u = a; u < e; ) {
          const k = share(altAt(u), u);
          // whole stretches of one picture, thin slices where two meet
          let v = e;
          for (const t of alts)
            for (const edge of [t.span[0] - fade / 2, t.span[0] + fade / 2, t.span[1] - fade / 2, t.span[1] + fade / 2])
              if (edge > u && edge < v) v = edge;
          if (k > 0 && k < 1) v = Math.min(v, u + 2);
          const mid = (u + v) / 2, t = altAt(mid), m = share(t, mid);
          if (m < 1) valleyPiece(b.base, w, i, u, v, at, yOf(b.base), 1 - m);
          if (m > 0) valleyPiece(t.look, w, i, u, v, at, yOf(t.look), m);
          u = v;
        }
      }
      for (const look of [b.base, ...alts.map(t => t.look)]) low = Math.min(low, yOf(look) + 320);
      if (low < H) {
        g.fillStyle = '#0b0809';
        g.fillRect(0, low - 1, W, H - low + 1);
      }
    }
  }
  // draws a prop standing on (x, by), h units tall (its own height by default)
  function prop(c, name, x, by, h, flip, img) {
    const [sx, sy, sw, sh] = HD.props[name];
    const hh = h || sh / HD.scale;
    const ww = (sw * hh) / sh;
    c.save();
    c.translate(x, by);
    if (flip) c.scale(-1, 1);
    c.drawImage(img || hdImg.rekwizyty, sx, sy, sw, sh, -ww / 2, -hh, ww, hh);
    c.restore();
  }

  // ---------------------------------------------------------------- sprites
  // Enemy art comes from the NightBrand sheets (tools/build_sprites.py).
  // Without the atlas the game falls back to the shapes drawn in code.
  const SPR = window.GROMNICA_SPRITES || null;
  let sprImg = null;
  let sprReady = false;
  if (SPR && !SALT && !HIGH) {
    sprImg = new Image();
    sprImg.onload = () => {
      sprReady = true;
    };
    sprImg.src = 'assets/sprites.webp';
  }
  // One small canvas holds the white flash of whichever pose needs it.
  const flashCut = mk(640, 640);
  function whiten(sheet, sx, sy, sw, sh) {
    const c = flashCut.getContext('2d');
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, flashCut.width, flashCut.height);
    c.drawImage(sheet, sx, sy, sw, sh, 0, 0, sw, sh);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#fff';
    c.fillRect(0, 0, sw, sh);
    return flashCut;
  }
  function hasSprite(type) {
    return sprReady && !!SPR.types[type];
  }
  // draws frame i of an animation with its feet at (x, by); flash 0..1 whitens it
  function drawSprite(type, anim, i, x, by, dir, flash, alpha) {
    const t = SPR.types[type];
    const fr = t && t.anims[anim];
    if (!sprReady || !fr || !fr.length) return false;
    const f = fr[((Math.floor(i) % fr.length) + fr.length) % fr.length];
    const k = t.scale || SPR.scale;
    g.save();
    g.translate(snap(x), snap(by));
    if (dir * t.faces < 0) g.scale(-1, 1);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.globalAlpha = alpha === undefined ? 1 : alpha;
    g.drawImage(sprImg, f[0], f[1], f[2], f[3], f[4] / k, f[5] / k, f[2] / k, f[3] / k);
    if (flash > 0) {
      g.globalAlpha *= flash;
      g.drawImage(whiten(sprImg, f[0], f[1], f[2], f[3]), 0, 0, f[2], f[3], f[4] / k, f[5] / k, f[2] / k, f[3] / k);
    }
    g.restore();
    return true;
  }

  // Kat Pokutnik HD. The atlas stores body anchors in world units.
  const heroImg = new Image();
  let heroReady = false;
  let heroLost = !window.KAT_FRAMES;
  heroImg.onload = () => { heroReady = true; };
  heroImg.onerror = () => { heroLost = true; };
  if (window.KAT_FRAMES) heroImg.src = 'assets/hd/kat_rys.webp';
  function drawHero(n, x, by, dir, flash, alpha) {
    drawPose(heroImg,window.KAT_FRAMES[n],x,by,dir,flash,alpha);
  }
  function drawPose(sheet,frame,x,by,dir,flash,alpha=1) {
    const [sx,sy,sw,sh,dx,dy,w,h] = frame;
    const put = im => g.drawImage(im,sx,sy,sw,sh,dx,dy,w,h);
    g.save();
    g.translate(snap(x), snap(by));
    if (dir < 0) g.scale(-1, 1);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.globalAlpha = alpha === undefined ? 1 : alpha;
    put(sheet);
    if (flash > 0) {
      g.globalAlpha *= flash;
      g.drawImage(whiten(sheet,sx,sy,sw,sh),0,0,sw,sh,dx,dy,w,h);
    }
    g.restore();
  }

  // ---------------------------------------------------------------- utils
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];
  const aabb = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function mulberry32(a) {
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------------------------------------------------------------- input
  const KEYMAP = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    Space: 'jump',
    KeyJ: 'attack',
    KeyU: 'heavy',
    KeyX: 'attack',
    KeyK: 'dodge',
    ShiftLeft: 'dodge',
    ShiftRight: 'dodge',
    KeyC: 'dodge',
    KeyL: 'parry',
    KeyV: 'parry',
    KeyF: 'heal',
    KeyR: 'heal',
    KeyE: 'interact',
    Escape: 'pause',
    KeyP: 'pause',
    Enter: 'confirm',
    KeyM: 'mute',
    Tab: 'map'
  };
  const kbHeld = {};
  let gpHeld = {};
  const queued = {};
  let pressed = {};
  const touchHeld = {};
  const held = a => kbHeld[a] > 0 || !!gpHeld[a] || !!touchHeld[a];
  let fingerDown=false;
  view.addEventListener('pointerdown',()=>{fingerDown=true});
  for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>{fingerDown=false});
  addEventListener('blur',()=>{fingerDown=false});
  const holding=()=>fingerDown||held('interact')||held('attack')||held('jump');
  addEventListener('keydown', e => {
    const a = KEYMAP[e.code];
    if (!a) return;
    e.preventDefault();
    audioInit();
    if (e.repeat) return;
    queued[a] = true;
    kbHeld[a] = (kbHeld[a] || 0) + 1;
  });
  addEventListener('keyup', e => {
    const a = KEYMAP[e.code];
    if (!a) return;
    e.preventDefault();
    kbHeld[a] = Math.max(0, (kbHeld[a] || 0) - 1);
  });
  addEventListener('blur', () => {
    for (const k in kbHeld) kbHeld[k] = 0;
  });
  view.addEventListener('pointerdown', () => {
    audioInit();
    view.focus();
  });

  // ---------------------------------------------------------------- touch
  // On-screen controls for phones: a floating stick on the left half and
  // buttons on the right. They feed the same actions as keys and pads.
  const touchUI = document.getElementById('touch');
  function showTouch() {
    if (touchMode || !touchUI) return;
    touchMode = true;
    touchUI.hidden = false;
    resize();
  }
  if (touchUI) {
    if (window.matchMedia && matchMedia('(pointer: coarse)').matches) showTouch();
    addEventListener('pointerdown', e => e.pointerType === 'touch' && showTouch(), true);
    const press = (a, on) => {
      if (on && !touchHeld[a]) queued[a] = true;
      touchHeld[a] = on;
    };
    for (const b of touchUI.querySelectorAll('[data-a]')) {
      const a = b.dataset.a;
      const up = () => {
        b.classList.remove('on');
        press(a, false);
      };
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        audioInit();
        b.setPointerCapture(e.pointerId);
        b.classList.add('on');
        press(a, true);
      });
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('lostpointercapture', up);
    }
    const full = document.getElementById('tFull');
    if (full && !document.fullscreenEnabled) full.hidden = true; // Safari on iPhone
    if (full)
      full.addEventListener('click', () => {
        const d = document;
        try {
          if (d.fullscreenElement) d.exitFullscreen();
          else d.documentElement.requestFullscreen().catch(() => {});
        } catch (err) {
          /* the viewer may not allow fullscreen */
        }
      });
    // the stick appears where the thumb lands
    const zone = document.getElementById('tZone');
    const base = document.getElementById('tStick');
    const knob = document.getElementById('tKnob');
    let stickId = null;
    let ox = 0;
    let oy = 0;
    const DIRS = ['left', 'right', 'up', 'down'];
    const setDirs = now => DIRS.forEach(d => press(d, !!now[d]));
    const place = (x, y) => {
      base.style.left = x + 'px';
      base.style.top = y + 'px';
    };
    const reset = () => {
      stickId = null;
      base.classList.remove('on');
      base.style.left = base.style.top = '';
      knob.style.transform = '';
      setDirs({});
    };
    zone.addEventListener('pointerdown', e => {
      if (stickId !== null || chooseAt(e)) return;
      e.preventDefault();
      audioInit();
      stickId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      ox = e.clientX;
      oy = e.clientY;
      place(ox, oy);
      base.classList.add('on');
    });
    zone.addEventListener('pointermove', e => {
      if (e.pointerId !== stickId) return;
      const r = base.offsetWidth / 2;
      let dx = e.clientX - ox;
      let dy = e.clientY - oy;
      const len = Math.hypot(dx, dy);
      if (len > r) {
        // drag the stick along so turning around stays quick
        ox += (dx * (len - r)) / len;
        oy += (dy * (len - r)) / len;
        place(ox, oy);
        dx = e.clientX - ox;
        dy = e.clientY - oy;
      }
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      setDirs({ left: dx < -r * 0.3, right: dx > r * 0.3, up: dy < -r * 0.6, down: dy > r * 0.6 });
    });
    zone.addEventListener('pointerup', e => e.pointerId === stickId && reset());
    zone.addEventListener('pointercancel', e => e.pointerId === stickId && reset());
    addEventListener('blur', () => {
      reset();
      for (const k in touchHeld) touchHeld[k] = false;
    });
  }
  // The left shoulder buttons defend, the right ones strike.
  const PAD_PLAY = ['jump', 'dodge', 'attack', 'heal', 'parry', 'attack', 'dodge', 'heavy', 'map', 'pause', , , 'up', 'down', 'left', 'right'];
  const PAD_MENU = ['interact', 'dodge', , , , , , , 'map', 'pause', , , 'up', 'down', 'left', 'right'];
  const PAD_NAMES = {
    xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start'],
    sony: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options'],
    nintendo: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+']
  };
  // Hints follow whatever was used last. A new page sees a pad only after its
  // first press, so the kind of pad is remembered for the next chapter.
  let padKind = '';
  try { padKind = sessionStorage.getItem('gromnica_pad') || ''; } catch {}
  function usePad(kind) {
    if (padKind === kind) return;
    padKind = kind;
    stale = true;
    try { sessionStorage.setItem('gromnica_pad', kind); } catch {}
  }
  addEventListener('keydown', () => usePad(''), true);
  addEventListener('pointerdown', () => usePad(''), true);
  const padName = i => (PAD_NAMES[padKind] || PAD_NAMES.xbox)[i];
  const byTouch = () => touchMode && !padKind;
  const walkKey = () => (padKind ? '↑' : touchMode ? 'Gałka w górę' : 'E');
  const sceneKey = () => (padKind ? padName(0) : touchMode ? 'Dotknij' : 'E');
  const menuKeys = (keys, back, ok = 'Zatwierdź') =>
    padKind ? '↑ ↓   Wybór       ' + padName(0) + '   ' + ok + (back ? '       ' + padName(1) + '   ' + back : '') : keys;
  // scenes with nothing to do but answer
  const padInMenu = () => game.state !== 'play' || echoRoom?.nawia === 5 || echoRoom?.nawia === 9;
  let padIndex = -1;
  let padDown = {}; // button or stick direction -> the action it started
  function pollPad() {
    const pads = [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(Boolean);
    // some systems list devices that are not pads; take the one being used
    const used = pads.find(p => p.buttons.some(b => b.pressed) || Math.hypot(p.axes[0] || 0, p.axes[1] || 0) > 0.6);
    if (used) padIndex = used.index;
    const pad = pads.find(p => p.index === padIndex);
    const menu = padInMenu();
    const pages = game.state === 'memories' || game.state === 'map';
    const down = {};
    if (pad) {
      // a looser grip than it took to press, so a trembling finger counts once
      pad.buttons.forEach((b, i) => {
        if ((b.value ?? +b.pressed) > (i in padDown ? 0.25 : 0.45)) down[i] = (menu ? PAD_MENU : PAD_PLAY)[i] || (pages && { 4: 'left', 5: 'right' }[i]);
      });
      const ax = pad.axes[0] || 0;
      const ay = pad.axes[1] || 0;
      const tilt = (name, v, start, side) => {
        const on = name in padDown;
        if (v > (on ? start - 0.15 : start) && (on || !menu || v >= Math.abs(side))) down[name] = name;
      };
      tilt('left', -ax, 0.4, ay);
      tilt('right', ax, 0.4, ay);
      tilt('up', -ay, 0.6, ax);
      tilt('down', ay, 0.6, ax);
    }
    const now = {};
    for (const k in down) {
      if (k in padDown) down[k] = padDown[k];
      else {
        usePad(/054c|sony|dualsense|dualshock|wireless controller/i.test(pad.id) ? 'sony' : /057e|nintendo|pro controller/i.test(pad.id) ? 'nintendo' : 'xbox');
        audioInit();
        // still held from the previous page: it must not choose anything here
        if (performance.now() < 1200) down[k] = undefined;
        else if (down[k]) queued[down[k]] = true;
      }
      if (down[k]) now[down[k]] = true;
    }
    padDown = down;
    gpHeld = now;
    touchUI?.classList.toggle('pad', !!padKind);
  }

  // ---------------------------------------------------------------- audio
  // Sounds come from NightBrand (tools/copy_audio.py), music from the author
  // (tools/petle.py). Each sound falls back to the synthesized one when its file did not load.
  const AUDIO_DIR = 'assets/audio/';
  // loudness of each file (mean dB, measured with ffmpeg volumedetect);
  // play() evens them out to one level
  const SAMPLE_DB = {
    armor: -21.6,
    back: -23.7,
    blast: -13.6,
    block1: -23.2,
    block2: -26.9,
    coins: -32.6,
    deflect: -19.7,
    edie: -21.7,
    ehurt: -23.3,
    fireball: -23.5,
    gem: -31.3,
    growl1: -26.2,
    growl2: -27.2,
    heal: -25.4,
    hit1: -26.6,
    hit2: -23.5,
    hit3: -27.1,
    hurt: -17.9,
    levelup: -23.4,
    parry1: -18.2,
    parry2: -22.0,
    quake: -17.8,
    roar1: -23.3,
    roar2: -25.5,
    roar3: -24.9,
    step1: -19.8,
    step2: -19.7,
    step3: -19.5,
    step4: -19.9,
    step5: -23.2,
    summon: -24.9,
    swing1: -28.1,
    swing2: -28.0,
    swing3: -27.7,
    ui: -24.0
  };
  // seconds of near silence before the sound begins: skipped, so the sound
  // starts with what caused it (measured in the browser, 18% of the peak)
  const SAMPLE_ONSET = {
    back: 0.053, edie: 0.086, fireball: 0.086, growl1: 0.175, growl2: 0.187, heal: 0.057,
    hurt: 0.025, quake: 0.169, roar1: 0.08, roar2: 0.139, roar3: 0.031, summon: 0.048
  };
  const MUSIC_VOL = 0.4;
  // seconds: length of the loop and where in it the track begins
  // to the sample, measured on the decoded files: a length rounded to the
  // millisecond leaves a click at the seam
  const MUSIC = {
    tytul: [165.973016, 0],
    piesn: [73.905964, 11],
    droga: [90.194376, 0],
    gory: [68.271905, 0],
    walka: [85.173129, 0],
    zamek: [55.796735, 0],
    swit: [83.622585, 0]
  };
  // each file repeats a moment of the loop on both ends, so the seam is never at its edge
  const LOOP_AT = 0.15;
  let AC = null;
  let master = null;
  let sfxBus = null;
  let droneGain = null;
  let noiseBuf = null;
  const buffers = {};
  const htmlSounds = {};
  const tracks = {};
  let music = { name: null, level: 1 };
  const SETTINGS_KEY = 'gromnica_kampania_settings_v1';
  let muted = false;
  let musicOn = true;
  // volumes 0–10; shaking, full flashes and slowed time can be turned off
  const prefs = { sfx: 10, mus: 10, shake: true, flash: true, slow: true, tester: false };
  try {
    const st = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    muted = !!st.muted;
    musicOn = st.music !== false;
    for (const k in prefs) if (st[k] !== undefined) prefs[k] = st[k];
    if (st.mus === undefined && !musicOn) prefs.mus = 0;
  } catch (err) {
    /* no saved settings */
  }
  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ muted, music: musicOn, ...prefs }));
    } catch (err) {
      /* storage may be unavailable */
    }
  }
  function audioInit() {
    if (AC) {
      if (AC.state !== 'running' && !document.hidden) AC.resume();
      return;
    }
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
    } catch (err) {
      AC = null;
      return;
    }
    master = AC.createGain();
    master.gain.value = muted ? 0 : 0.5;
    const comp = AC.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.ratio.value = 6;
    master.connect(comp).connect(AC.destination);
    sfxBus = AC.createGain();
    sfxBus.gain.value = prefs.sfx / 10;
    sfxBus.connect(master);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // low drone, a far-away choir of wind: only heard when music is off
    droneGain = AC.createGain();
    droneGain.gain.value = 0;
    const lp = AC.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 400;
    droneGain.connect(lp).connect(master);
    for (const f of [55, 55.4, 82.5, 110.3]) {
      const o = AC.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(droneGain);
      o.start();
    }
    // fetch works over http; a page opened from a file uses <audio> instead
    const viaFetch = location.protocol !== 'file:';
    for (const name in SAMPLE_DB) {
      (viaFetch ? fetch(AUDIO_DIR + name + '.mp3') : Promise.reject(new Error('file')))
        .then(r => {
          if (!r.ok) throw new Error(r.status);
          return r.arrayBuffer();
        })
        .then(b => AC.decodeAudioData(b))
        .then(b => {
          buffers[name] = b;
        })
        .catch(() => {
          const a = new Audio(AUDIO_DIR + name + '.mp3');
          a.preload = 'auto';
          a.addEventListener('canplaythrough', () => (htmlSounds[name] = a), { once: true });
        });
    }
  }
  // a locked phone or another tab: no music from a game nobody sees
  document.addEventListener('visibilitychange', () => {
    if (AC) (document.hidden ? AC.suspend() : AC.resume()).catch(() => {});
  });
  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    saveSettings();
  }
  function toggleMusic() {
    musicOn = !musicOn;
    saveSettings();
  }
  // plays a sample; vol 1 is the common level, cut softens it, from skips
  // its first seconds. Returns false if it is missing.
  function play(name, vol, rate, cut, from) {
    if (!AC || muted) return !!AC;
    const gain = (vol === undefined ? 1 : vol) * Math.pow(10, (-24 - SAMPLE_DB[name]) / 20) * 0.9;
    const r = (rate || 1) * (1 + (Math.random() - 0.5) * 0.08);
    const b = buffers[name];
    const fade = from ? 0.04 : 0.004;
    if (from === undefined) from = SAMPLE_ONSET[name];
    if (b) {
      const s = AC.createBufferSource();
      s.buffer = b;
      s.playbackRate.value = r;
      const gn = AC.createGain();
      gn.gain.value = gain;
      if (from) {
        gn.gain.setValueAtTime(0, AC.currentTime);
        gn.gain.linearRampToValueAtTime(gain, AC.currentTime + fade);
      }
      let out = s;
      if (cut) {
        const lp = AC.createBiquadFilter();
        lp.frequency.value = cut;
        out = s.connect(lp);
      }
      out.connect(gn).connect(sfxBus);
      s.start(0, from || 0);
      return true;
    }
    const h = htmlSounds[name];
    if (h) {
      const a = h.cloneNode();
      a.volume = Math.max(0, Math.min(1, gain * 0.5 * prefs.sfx / 10));
      a.playbackRate = r;
      if (from) a.currentTime = from;
      a.play().catch(() => {});
      return true;
    }
    return false;
  }
  const any = (names, vol, rate) => play(names[(Math.random() * names.length) | 0], vol, rate);
  // music: one track at a time, crossfaded; level ducks it in menus
  function setMusic(name, level) {
    music.name = name;
    music.level = level === undefined ? 1 : level;
  }
  function updateMusic(dt) {
    if (!AC) return;
    const silence=echoRoom?.nawia>=7&&!(echoRoom.elapsed>=35.4)||game.state==='wax'&&((waxScene?.id===10&&waxScene.done)||(waxScene?.id===8&&waxScene.line===2)||(waxScene?.id===9&&waxScene.step===3));
    if (droneGain) droneGain.gain.value = musicOn||silence ? 0 : 0.035;
    if (music.name && music.level > 0 && musicOn && !tracks[music.name]) loadTrack(music.name);
    for (const name in tracks) {
      const tr = tracks[name];
      if(silence)tr.vol=0;
      const target = name === music.name && musicOn && !muted && !silence ? MUSIC_VOL * music.level * prefs.mus / 10 : 0;
      const speed = target > tr.vol ? 0.5 : 0.8;
      if (target > 0 && !tr.on) startTrack(name, tr);
      if (!tr.on) {
        if (name !== music.name && (tr.buf || tr.html)) delete tracks[name];
        continue;
      }
      tr.vol = target > tr.vol ? Math.min(target, tr.vol + speed * dt) : Math.max(target, tr.vol - speed * dt);
      if (tr.gain) tr.gain.gain.value = tr.vol;
      else tr.html.volume = Math.max(0, Math.min(1, tr.vol));
      if (tr.vol > 0 || target > 0) continue;
      // a track that ended its turn starts from the top next time
      tr.on = false;
      if (tr.gain) {
        tr.src.stop();
        tr.gain.disconnect();
        tr.gain = null;
      } else tr.html.pause();
      // decoded music is heavy: a track that is not needed now is let go
      if (name !== music.name) delete tracks[name];
    }
  }
  // Played from memory a track loops without a gap and fades on iPhones too.
  // A page opened from a file uses <audio> instead.
  function loadTrack(name) {
    const tr = (tracks[name] = { vol: 0, on: false });
    const url = AUDIO_DIR + 'music_' + name + '.mp3';
    (location.protocol !== 'file:' ? fetch(url) : Promise.reject(new Error('file')))
      .then(r => {
        if (!r.ok) throw new Error(r.status);
        return r.arrayBuffer();
      })
      .then(b => AC.decodeAudioData(b))
      .then(b => {
        tr.buf = b;
      })
      .catch(() => {
        tr.html = new Audio(url);
        tr.html.loop = true;
        tr.html.volume = 0;
      });
  }
  function startTrack(name, tr) {
    const [len, from] = MUSIC[name];
    if (tr.buf) {
      tr.src = AC.createBufferSource();
      tr.src.buffer = tr.buf;
      tr.src.loop = true;
      tr.src.loopStart = LOOP_AT;
      tr.src.loopEnd = LOOP_AT + len;
      tr.gain = AC.createGain();
      tr.gain.gain.value = 0;
      tr.src.connect(tr.gain).connect(AC.destination);
      tr.src.start(0, LOOP_AT + from);
      tr.on = true;
    } else if (tr.html) {
      tr.html.currentTime = from;
      tr.html.play().then(() => {}, () => (tr.on = false));
      tr.on = true;
    }
  }
  function tone(freq, dur, type, vol, slide, delay) {
    if (!AC) return;
    const t = AC.currentTime + (delay || 0);
    const o = AC.createOscillator();
    const gn = AC.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    gn.gain.setValueAtTime(vol || 0.2, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn).connect(sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, freq, type, delay) {
    if (!AC) return;
    const t = AC.currentTime + (delay || 0);
    const s = AC.createBufferSource();
    s.buffer = noiseBuf;
    const f = AC.createBiquadFilter();
    f.type = type || 'lowpass';
    f.frequency.value = freq || 1000;
    const gn = AC.createGain();
    gn.gain.setValueAtTime(vol || 0.2, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(gn).connect(sfxBus);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.05);
  }
  // air cut by something heavy: a sword swing played lower and softer.
  // Skipping the quiet start puts its loudest moment lead seconds from now.
  const SWING_PEAK = [0.165, 0.177, 0.288];
  const whoosh = (vol, rate, cut, lead) => {
    const i = (Math.random() * 3) | 0;
    return play('swing' + (i + 1), vol, rate, cut, Math.max(0.001, SWING_PEAK[i] - lead * rate));
  };
  const STEPS = ['step1', 'step2', 'step3', 'step4', 'step5'];
  const sfx = {
    // the loudest moment of the swing falls on the cut, lead seconds from now
    swing: (combo, lead) => {
      const i = combo || 0;
      return play('swing' + (i + 1), 0.9, 1, 0, Math.max(0.001, SWING_PEAK[i] - (lead || 0))) || noise(0.12, 0.22, 3000, 'highpass');
    },
    swingE: () => whoosh(0.9, 0.62, 2200, 0.05) || noise(0.2, 0.18, 900, 'bandpass'),
    hit: big => {
      // a low thud under every cut gives it weight
      tone(big ? 64 : 88, big ? 0.34 : 0.16, 'sine', big ? 0.3 : 0.15, 0.45);
      if (big) noise(0.22, 0.22, 320);
      if (big ? play('hit3', 1.1) : any(['hit1', 'hit2'], 0.9)) return;
      tone(big ? 90 : 140, 0.18, 'square', 0.12, 0.4);
      noise(0.12, big ? 0.4 : 0.25, 900);
    },
    parry: () => {
      tone(1760, 0.6, 'triangle', 0.05);
      tone(2637, 0.45, 'sine', 0.035);
      // the blade keeps ringing after the clash
      tone(3520, 1.1, 'sine', 0.022);
      tone(1319, 1.3, 'triangle', 0.03);
      tone(74, 0.25, 'sine', 0.22, 0.5);
      if (any(['parry1', 'parry2'], 1.1)) return;
      tone(1175, 0.6, 'sine', 0.08);
      noise(0.06, 0.35, 5000, 'highpass');
    },
    deflect: () => play('deflect', 0.9) || sfx.parry(),
    clang: () => {
      if (any(['block1', 'block2'], 0.8)) return;
      tone(900, 0.15, 'square', 0.06, 0.7);
      noise(0.05, 0.2, 4000, 'highpass');
    },
    hurt: () => {
      if (play('hurt', 0.9)) {
        play('armor', 0.6, 0.85);
        return;
      }
      tone(220, 0.3, 'sawtooth', 0.12, 0.3);
      noise(0.15, 0.3, 600);
    },
    // the push of a boot, then the cloak
    jump: () => {
      any(STEPS, 0.4, 0.75);
      whoosh(0.5, 0.75, 1500, 0.06);
    },
    land: () => any(STEPS, 0.55, 0.9) || noise(0.06, 0.08, 400),
    step: () => any(STEPS, 0.3),
    dodge: () => {
      any(STEPS, 0.3, 0.9);
      whoosh(0.75, 0.6, 1700, 0.08) || noise(0.25, 0.15, 700, 'bandpass');
    },
    guard: () => play('armor', 0.3, 1.2, 2500) || tone(440, 0.06, 'triangle', 0.05),
    heal: () => {
      if (play('heal', 0.9)) return;
      for (const [f, d] of [
        [523, 0],
        [659, 0.08],
        [784, 0.16],
        [1046, 0.24]
      ])
        tone(f, 0.6, 'sine', 0.07, 0, d);
    },
    bell: () => {
      for (const [r, v] of [
        [0.5, 0.12],
        [1, 0.1],
        [1.19, 0.06],
        [1.56, 0.05],
        [2, 0.04],
        [2.74, 0.02]
      ])
        tone(196 * r, 3.5, 'sine', v);
    },
    death: () => {
      play('armor', 0.9, 0.7);
      tone(160, 1.6, 'sawtooth', 0.1, 0.25);
      tone(120, 2, 'sine', 0.13, 0.3);
    },
    roar: () => {
      if (any(['roar2', 'roar3'], 1.2, 0.8)) return;
      tone(110, 1.3, 'sawtooth', 0.12, 0.5);
      tone(165, 1.2, 'sawtooth', 0.08, 0.45);
      noise(1.2, 0.2, 500);
    },
    quake: () => play('quake', 0.8),
    // a blow that just missed the roll
    near: () => {
      whoosh(0.85, 0.55, 1500, 0.02) || noise(0.3, 0.2, 700, 'bandpass');
      tone(300, 0.55, 'sine', 0.05, 0.55);
    },
    // the last cut on a boss
    doom: () => {
      tone(52, 2.4, 'sine', 0.38, 0.55);
      tone(78, 1.7, 'triangle', 0.16, 0.5);
      noise(1.5, 0.28, 240);
      play('quake', 0.9, 0.8);
    },
    growl: () => any(['growl1', 'growl2'], 0.9, 0.85),
    rise: () => play('growl2', 0.7, 1.1) || noise(0.2, 0.18, 900, 'bandpass'),
    edie: type => play('edie', 0.8, type === 'bies' ? 0.75 : type === 'ognik' ? 1.7 : 1.1),
    ray: () => {
      if (play('summon', 0.8, 0.8)) return;
      tone(880, 0.5, 'sine', 0.06, 0.5);
      noise(0.5, 0.2, 2000, 'bandpass');
    },
    rayHit: () => play('blast', 0.45, 1.3),
    shoot: () => play('fireball', 0.6, 1.3) || tone(520, 0.25, 'triangle', 0.06, 0.4),
    pick: () => {
      if (play('gem', 1)) return;
      tone(660, 0.2, 'sine', 0.06);
      tone(990, 0.3, 'sine', 0.05, 0, 0.06);
    },
    menu: () => play('ui', 0.5, 1.4) || tone(440, 0.06, 'triangle', 0.05),
    deny: () => play('back', 0.6) || sfx.clang(),
    buy: () => {
      if (play('levelup', 0.8)) {
        play('coins', 0.8);
        return;
      }
      tone(392, 0.4, 'sine', 0.08);
      tone(587, 0.6, 'sine', 0.07, 0, 0.1);
    }
  };

  // ---------------------------------------------------------------- save
  const SAVE_KEY = passage?'gromnica_'+location.hash.slice(1)+'_v1':castleTrial?'gromnica_lancut_v1':SOURCE?(location.hash==='#wisla'?SOURCE_KEY:location.hash==='#wisla-proba'?SOURCE_TRIAL:'gromnica_zrodlo_test'):
    TATRY?(location.hash==='#turnie'?'gromnica_tatry_v1':location.hash==='#turnie-proba'?'gromnica_tatry_od_polonin':'gromnica_tatry_test'):HIGH?(location.hash==='#berdo'?HIGH_KEY:location.hash==='#berdo-proba'?'gromnica_poloniny_od_kniei':'gromnica_poloniny_test'):WOOD ? (location.hash==='#bor'?FOREST_KEY:location.hash==='#bor-proba'?'gromnica_knieja_od_zupy':'gromnica_knieja_test') :
    SALT ? (location.hash==='#szyb'?MINE_KEY:'gromnica_zupa_trening_v1') : 'gromnica_kampania_v1';
  const RELICS = [
    {id:'rosary',name:'Pęknięty różaniec',effect:'+20% obrażeń przy 30% zdrowia lub mniej.'},
    {id:'fang',name:'Ząb Strzygi',effect:'Egzekucja przywraca 12 PŻ.',source:'Pokonaj Strzygę'},
    {id:'tear',name:'Łza Wdowy',effect:'Parowanie przywraca 12 wytrzymałości.',source:'Pokonaj Wdowę'},
    {id:'heart',name:'Serce Leszego',effect:'Trafienie nie przerywa mocnego ciosu.',source:'Pokonaj Leszego'},
    {id:'dove',name:'Biała gołębica',effect:'Atak w locie kosztuje o 5 mniej.',source:'Echo Rozstajów'},
    {id:'vial',name:'Sól pamięci',effect:'Unik kosztuje o 4 mniej.',source:'Echo Żupy'},
    {id:'leaf',name:'Liść pradziada',effect:'Kontra przywraca 8 PŻ.',source:'Echo Kniei'}
  ];
  const RELIC_LIMIT=3;
  const bossRelic=WOOD?'heart':SALT?'tear':'fang';
  // Infer past victories for pre-relic saves, keeping standalone chapters separate.
  function ownsRelic(id,s){
    if(HIGH&&['fang','tear','heart'].includes(id))return true;
    if(s.memories.includes(id))return true;
    if(practice || id==='rosary' || (s.bossDead && id===bossRelic))return true;
    if(id==='fang')return SAVE_KEY===MINE_KEY || SAVE_KEY===FOREST_KEY;
    return id==='tear' && WOOD && location.hash!=='#knieja';
  }
  const wearing=id=>save.equipped.includes(id);
  const pathsOfPenance=[
    ['Kat','Ostrze','Trzeci szybki cios zadaje o 25% więcej obrażeń.','Wyrok','Egzekucja odnawia 16 wytrzymałości.','Ostatni sąd','Egzekucja bossa jest możliwa od 15% jego zdrowia.'],
    ['Pokutnik','Równy oddech','Wytrzymałość odnawia się szybciej o 6 punktów na sekundę.','Żelazna wola','Po trafieniu nietykalność trwa o 0,15 s dłużej.','Kamienna skóra','Ciosy wrogów zadają o 12% mniej obrażeń.'],
    ['Pielgrzym','Jasny knot','Gromnica leczy 55% zamiast 45% zdrowia.','Ciepło dłoni','Leczenie odnawia też 30 wytrzymałości.','Ostatni płomień','Śmiertelny cios zużywa gromnicę i zostawia 1 PŻ, raz na odpoczynek.']
  ];
  const giftCost=[500,1400,3000];
  const gift=(branch,rank)=>save.gifts[branch]>=rank;
  function freshSave() {
    return {
      shrine: 0,
      lit: [true, false, false, false, false, false], urns: [], wheels:[false,false,false],
      ash: 0,
      paths:[false,false],ostap:false,peace:false,loop:false,wax:false,gatherings:{},
      up: {hp:HIGH?3:WOOD?2:SALT?1:0,dmg:HIGH?3:WOOD?2:SALT?1:0,flask:HIGH?2:WOOD||SALT?1:0,stamina:0},
      bossDead: false,
      equipped: [],
      gifts:[0,0,0],memories:[],mercyUsed:false,
      shade: null,
      deaths: 0,
      time: 0,
      far: 0 // the easternmost tile reached, for the map
    };
  }
  function loadSave() {
    if(practice)return null;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data=JSON.parse(raw);
      const s = Object.assign(freshSave(), data);
      s.gifts=[0,1,2].map(i=>Number.isInteger(data.gifts?.[i])?clamp(data.gifts[i],0,3):0);
      s.memories=['dove','vial','leaf'].filter(id=>Array.isArray(data.memories)&&data.memories.includes(id));
      s.equipped=Array.isArray(data.equipped)
        ? [...new Set(data.equipped)].filter(id=>RELICS.some(r=>r.id===id)&&ownsRelic(id,s)).slice(0,RELIC_LIMIT)
        : [];
      // Older saves can already have a shrine or shortcut beyond a seal.
      if(!data.gatherings)s.gatherings=null;
      s.up.stamina ??= 0; // Older campaigns predate the fourth blessing.
      // saves from when the player was 30 high: keep the shade's feet on the ground
      if (s.shade && !s.shade.h) {
        s.shade.y -= 20;
        s.shade.h = 50;
      }
      return s;
    } catch (err) {
      return null;
    }
  }
  function writeSave() {
    if(practice)return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (err) {
      // the run still works; say it once, so nobody plays an evening for nothing
      if (!game.saveWarned) {
        game.saveWarned = true;
        banner('', 'Nie udało się zapisać postępu. Wyjdź z trybu prywatnego przeglądarki.');
      }
    }
  }
  let save = loadSave() || freshSave();
  let hasSave = !!loadSave();

  // ---------------------------------------------------------------- level
  // 0 empty, 1 solid, 2 one-way plank, 3 spikes
  const tiles = new Uint8Array(LW * LH);
  const setT = (x, y, v) => {
    if (x >= 0 && x < LW && y >= 0 && y < LH) tiles[y * LW + x] = v;
  };
  const fill = (x0, y0, x1, y1, v = 1) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) setT(x, y, v);
  };
  const plat = (x0, x1, y) => fill(x0, y, x1, y, 2);
  let echoRoom=null;
  let castleRoom=-1;
  // [left tile, right tile (exclusive), row]. Rendering shares these bounds.
  const choirLedges=[[6,13,27],[15,21,24],[23,30,22],[32,42,22]];
  const moatLedges=[[6,13,27],[15,22,24],[24,31,23],[33,41,23]];
  function T(x, y) {
    const ledges=castleRoom===7?choirLedges:castleRoom===9?moatLedges:null;
    if(ledges && !echoRoom &&
       ledges.some(([l,r,row])=>y===row&&x>=565+l&&x<565+r))return 2;
    if(echoRoom){
      if(x<0 || x>=30)return 1;
      if(arena()||echoRoom.nawia)return y>=14?1:0;
      if(echoRoom.market){
        if(echoRoom.index===3&&y===9&&x>=17&&x<=25)return 2;
        if(echoRoom.index===4&&x>=10&&x<16)return 0;
      }
      if(echoRoom.index===2 && !echoRoom.broken && x===14)return 1;
      if(echoRoom.index===0 && y===8 && x>=14 && x<=23)return 2;
      if(echoRoom.index===1 && x>=9 && x<18)return 0;
      return y>=14?1:0;
    }
    if (x < 0 || x >= LW) return 1;
    if (y < 0 || y >= LH) return 0;
    return tiles[y * LW + x];
  }
  function roads(){
  fill(0, 0, 2, LH - 1); // left wall
  fill(3, 30, 35, LH - 1); // crossroads
  fill(36, 28, 51, LH - 1); // step up
  fill(52, 32, 85, LH - 1); // pit floor
  fill(52, 31, 85, 31, 3); // spikes
  plat(55, 58, 26);
  plat(61, 64, 24);
  plat(67, 70, 26);
  plat(73, 76, 23);
  plat(79, 82, 25);
  // One continuous path below the mill. Hanging walkways reward precision.
  const land = (a,b,y)=>fill(a,y,b,LH-1);
  land(86,112,28);
  land(113,131,30);
  land(132,168,32);
  land(169,182,30);
  land(183,202,28);
  plat(106,111,25); plat(112,117,22); plat(119,126,20);
  plat(129,134,22); plat(137,144,20); plat(147,154,22);
  plat(157,163,20); plat(166,173,23); plat(176,183,25);
  // Raised road with a hidden return ledge behind the ascent.
  land(203,225,26); land(226,243,24); land(244,269,28);
  plat(262,268,25); plat(256,261,22); plat(250,254,19);
  plat(262,267,19);
  land(270,310,16);
  // Down through the burial terraces, then up into the second cemetery.
  land(311,325,19); land(326,340,22); land(341,361,25);
  plat(349,354,22); plat(355,361,19); land(362,401,16);
  // A low road under the ruined bridge lets a fallen player climb back.
  land(402,414,19); land(415,425,22); land(426,438,25);
  land(439,456,28); land(457,467,25);
  plat(415,422,17);plat(425,432,15);plat(435,442,17);plat(445,452,15);plat(455,461,18);plat(462,468,21);
  // Burnt homesteads and the last crossing.
  land(468,485,23);land(486,499,26);
  land(500,524,32); fill(500,31,524,31,3);
  plat(502,506,24);plat(509,513,22);plat(516,521,24);
  land(525,537,26);land(538,564,28);
  land(565,615,30);fill(616,0,LW-1,LH-1);
  const SHRINES = [
    {id:0,tx:8,ty:30,name:'Kapliczka przy Rozstajach'},
    {id:1,tx:94,ty:28,name:'Kapliczka Młynarza'},
    {id:2,tx:246,ty:28,name:'U stóp Urwiska'},
    {id:3,tx:366,ty:16,name:'Kapliczka Żałobnic'},
    {id:4,tx:550,ty:28,name:'Przed Łańcutem'}
  ];
  const URNS = [[141,20,80],[153,32,55],[251,19,65],[339,22,40],[449,15,85],[452,28,55],[529,26,45]];

  const BELL = { x: 608 * TS, y: 30 * TS };
  const SPAWNS = [
    ['popielnik',26,30],['popielnik',46,28],['ognik',68,19],
    ['utopiec',120,30],['ognik',131,16],['utopiec',146,32],
    ['ognik',161,16],['utopiec',174,30],
    ['bies',192,28],['popielnik',211,26],['ognik',219,20],['pokutnik',231,24],
    ['ognik',281,10],['poludnica',292,16],['popielnik',305,16],
    ['popielnik',318,19],['bies',331,22],['popielnik',349,25],
    ['popielnik',382,16],['pokutnik',395,16],['ognik',421,12],
    ['popielnik',433,25],['bies',446,28],['ognik',457,12],
    ['poludnica',475,23],['popielnik',491,26],['popielnik',535,26]
  ];
  const SIGNS = [
    {
      tx: 13,
      lines: ['A / D albo strzałki: ruch', 'Spacja: skok (przytrzymaj, by skoczyć wyżej)'],
      touch: ['Gałka po lewej: ruch', 'Skok: przytrzymaj, by skoczyć wyżej'],
      pad: () => ['Lewa gałka albo krzyżak: ruch', padName(0) + ': skok (przytrzymaj, by skoczyć wyżej)']
    },
    {
      tx: 19,
      lines: ['J × 3   ·   seria cięć', 'U   ·   mocny cios z góry'],
      touch: ['Atak × 3   ·   seria cięć', 'Mocny   ·   ciężki cios z góry'],
      pad: () => [padName(2) + ' albo ' + padName(5) + ' × 3   ·   seria cięć', padName(7) + '   ·   mocny cios z góry']
    },
    {
      tx: 33,
      lines: ['K albo Shift: unik', 'w uniku przenikasz wrogów i ciosy'],
      touch: ['Unik: przewrót', 'w uniku przenikasz wrogów i ciosy'],
      pad: () => [padName(1) + ' albo ' + padName(6) + ': unik', 'w uniku przenikasz wrogów i ciosy']
    },
    {
      tx: 39,
      lines: ['L tuż przed ciosem: paruj. Przytrzymaj, by blokować.', 'po udanym parowaniu tnij: kontra zadaje potrójne rany'],
      touch: ['Paruj tuż przed ciosem. Przytrzymaj, by blokować.', 'po udanym parowaniu tnij: kontra zadaje potrójne rany'],
      pad: () => [padName(4) + ' tuż przed ciosem: paruj. Przytrzymaj, by blokować.', 'po udanym parowaniu tnij: kontra zadaje potrójne rany']
    },
    {
      tx: 49,
      lines: ['F: zapal gromnicę i ulecz rany', 'E przy kapliczce: modlitwa, odpoczynek, dary'],
      touch: ['Lecz: zapal gromnicę i ulecz rany', 'gałka w górę przy kapliczce: modlitwa, dary'],
      pad: () => [padName(3) + ': zapal gromnicę i ulecz rany', '↑ przy kapliczce: modlitwa, odpoczynek, dary']
    },
    {tx:101,lines:['Górą przez młyn albo dołem przez sitowie.', 'Na obu drogach czekają urny z popiołem.']},
    {tx:182,lines:['Czerwona poświata zapowiada cios,','którego nie da się sparować. Zrób unik.']},
    {tx:258,lines:['Po łańcuchach w górę, potem w lewo.', 'Z najwyższej kładki skocz na urwisko.']},
    {tx:411,lines:['Pękł most za ostatnim wozem.', 'Ci, co spadli, poszli dalej dnem jaru.']},
    {tx:558,lines:['Za traktem widać wieże Łańcuta.', 'W zamku wciąż trwa bal.']}
  ];
  const AREAS = [
    {x0:0,name:'Rozstaje Popiołów',short:'Rozstaje'},
    {x0:52,name:'Kolczasta Rozpadlina',short:'Kolce'},
    {x0:87,name:'Młyn nad Czarną Wodą',short:'Czarna Woda'},
    {x0:183,name:'Gościniec Biesów',short:'Gościniec Biesów'},
    {x0:270,name:'Urwisko Krzyży',short:'Urwisko Krzyży'},
    {x0:337,name:'Cmentarz Żałobnic',short:'Cmentarz Żałobnic'},
    {x0:402,name:'Zerwany Most',short:'Zerwany Most'},
    {x0:468,name:'Spalona Wieś',short:'Spalona Wieś'},
    {x0:565,name:'Zamek w Łańcucie',short:'Łańcut'}
  ];
    return {SHRINES,BELL,URNS,SPAWNS,SIGNS,AREAS};
  }
  function mine(){
    const land=(a,b,y)=>fill(a,y,b,LH-1);
    fill(0,0,2,LH-1);fill(412,0,LW-1,LH-1);
    // Shaft. A three-storey descent which can also be climbed on foot.
    land(3,31,16);land(32,43,19);land(44,55,22);land(56,76,25);
    land(77,102,28);land(103,126,31);land(127,149,29);
    land(150,175,32);land(176,193,30);land(194,228,27);
    // The upper gallery is traversable in both directions. All falls land in the mine below.
    for(const ledge of [[65,70,22],[71,76,19],[77,97,16],[100,108,14],[111,130,16],
      [133,139,14],[142,163,16],[166,173,14],[176,188,16],[191,196,18],
      [197,202,21],[191,196,24],[116,121,28],[122,127,25],[116,121,22],[122,127,19]])plat(...ledge);
    // Choir, a switchback and a ravine with a lower shelf.
    land(229,247,25);land(248,261,28);
    plat(255,260,25);plat(249,254,22);plat(255,260,19);
    land(262,286,16);land(287,302,19);land(303,320,22);
    land(321,340,25);land(341,359,28);land(360,411,30);
    plat(290,298,14);plat(301,307,12);plat(310,318,15);
    const SHRINES=[
      {id:0,tx:8,ty:16,name:'Kapliczka w szybie'},
      {id:1,tx:59,ty:25,name:'Pod kołowrotem'},
      {id:2,tx:136,ty:29,name:'Nad solanką'},
      {id:3,tx:216,ty:27,name:'Kapliczka Chóru'},
      {id:4,tx:349,ty:28,name:'Próg Siedmiu Łez'}];
    const URNS=[[40,19,40],[104,14,65],[115,31,40],[170,14,80],[166,32,55],[251,22,50],[304,12,105],[334,25,40]];
    const BELL={x:404*TS,y:30*TS};
    const SPAWNS=[
      ['wozak',24,16],['warzelnik',48,22],['wozak',89,16],
      ['warzelnik',116,16],['posag',153,16],['skarbnik',181,16],
      ['solnica',91,28],['solnica',110,31],['skarbnik',148,29],
      ['solnica',158,32],['solnica',186,30],
      ['zupnik',239,25],['wozak',275,16],['skarbnik',295,19],
      ['warzelnik',313,22],['posag',329,25]];
    const SIGNS=[
      {tx:12,lines:['Wózek słychać na długo przed uderzeniem.','Przeskocz go albo przetocz się za plecy Wozaka.']},
      {tx:62,lines:['Górą do kołowrotu. Dołem do dwóch śluz.','Jedna z tych dróg otworzy kratę do Chóru.']},
      {tx:77,lines:['Przy obu śluzach pociągnij za koło.','W połowie jeziora możesz wrócić na górę.']},
      {tx:201,lines:['Kratę zwalnia kołowrót nad tobą','albo obie śluzy przy jeziorze.']},
      {tx:225,lines:['Żupnik jest ślepy. Słyszy bieg i lądowanie.','Zastygnij, gdy unosi głowę.']},
      {tx:356,lines:['Spójrz pod nogi Wdowy.','Odbicie wykonuje gest jako pierwsze.']}];
    const AREAS=[
      {x0:0,name:'Szyb po zmarłych',short:'Szyb'},
      {x0:71,name:'Czarne Jezioro',short:'Jezioro'},
      {x0:206,name:'Chór Głuchych',short:'Chór Głuchych'},
      {x0:341,name:'Kaplica Siedmiu Łez',short:'Kaplica'}];
    return {SHRINES,BELL,URNS,SPAWNS,SIGNS,AREAS};
  }
  // III — Knieja Zabłąkanych. Both paths use the same persistent map.
  function forest(){
    fill(0,0,2,LH-1);fill(716,0,LW-1,LH-1);
    const terraces=[[3,26],[34,24],[48,27],[63,29],[75,26],[88,24],[105,26],[150,28],[167,26],
      [180,29],[194,32],[349,29],[362,26],[387,24],[401,27],[418,29],[463,26],[480,23],
      [501,26],[514,29],[527,32],[544,30],[557,27],[572,24],[587,22],[599,25],[612,27],[630,30]];
    terraces.forEach(([x,y],i)=>fill(x,y,(terraces[i+1]?.[0]??716)-1,LH-1));
    for(const ledge of [
      [38,44,21],[46,51,19],[53,60,22],[66,72,25],[115,121,23],[122,130,20],[132,141,21],[143,149,23],
      [172,178,23],[179,185,20],[187,198,17],[201,212,15],[215,222,17],[225,237,15],
      [240,247,18],[250,259,16],[262,273,18],[276,287,16],[290,299,14],[302,312,17],
      [315,325,15],[328,336,18],[339,349,16],[352,359,19],[361,367,22],
      [203,210,29],[211,217,26],[219,225,23],[226,232,20],
      [266,272,29],[273,279,26],[267,272,23],[273,279,21],
      [320,328,29],[329,334,26],[335,340,23],[341,346,20],
      [398,406,21],[409,416,24],[429,435,26],[438,444,24],[447,454,26],
      [500,506,20],[508,515,18],[518,526,20],[528,537,18],[540,548,21],[551,559,19],[562,571,22],
      [536,542,29],[543,549,26],[535,541,23],[579,585,21],[586,593,18],[596,603,20]
    ])plat(...ledge);
    const SHRINES=[[10,26,'Kapliczka u wylotu'],[164,28,'U trzech brzóz'],[379,26,'Polana Wiązań'],[494,23,'Przy starym trakcie'],[621,27,'Próg ciszy']]
      .map(([tx,ty,name],id)=>({id,tx,ty,name}));
    const URNS=[[49,19,65],[95,24,55],[138,21,80],[233,15,85],[283,16,75],[308,32,120],[442,24,85],[523,20,90],[534,32,65],[591,18,110]];
    const SPAWNS=[
      ['popielnik',28,26],['bladnik',54,22],['wilkolak',81,26],['bladnik',103,20],
      ['bladnik',144,22],['popielnik',154,28],
      ['bartnik',194,17],['bladnik',219,13],['wilkolak',253,16],['bladnik',287,12],['bartnik',320,15],['bladnik',345,12],
      ['utopiec',199,32],['mamuna',226,32],['utopiec',245,32],['mamuna',263,32],['utopiec',285,32],['mamuna',300,32],['utopiec',337,32],
      ['wilkolak',396,24],['bladnik',413,23],['popielnik',471,26],
      ['bartnik',510,26],['bladnik',523,15],['mamuna',535,32],['wilkolak',567,27],['bladnik',589,14],['popielnik',605,25]
    ];
    const SIGNS=[
      [17,'Dzwon w Żupie zamilkł.','Dlaczego słyszę go przed sobą?'],
      [109,'Błądnik zawraca tych, co idą dołem.','Szukaj złotego płomienia na gałęziach.'],
      [170,'Górą przez barcie, dołem przez topiel.','Małe dzwonki budzą bartników.'],
      [217,'Gdy kołyska zaskrzypi,','przetocz się pod rękami Mamuny.'],
      [411,'Słyszysz dzwon? Patrz pod nogi.','Przeskocz korzenie, gdy ziemia pęknie.'],
      [578,'Wieża jest pusta.','Coś ciężkiego ciągnięto w głąb lasu.'],
      [627,'Nie ufaj echu.','Złoty blask w pniu zdradza prawdziwe uderzenie.']
    ].map(([tx,...lines])=>({tx,lines}));
    const AREAS=[[0,'Wylot sztolni','Sztolnia'],[80,'Brzezina bez echa','Brzezina'],[180,'Topiel kołysek','Barcie i topiel'],[370,'Polana Wiązań','Polana'],[490,'Pusta dzwonnica','Dzwonnica'],[630,'Serce Kniei','Leszy']].map(([x0,name,short])=>({x0,name,short}));
    return {SHRINES,BELL:{x:707*TS,y:480},URNS,SPAWNS,SIGNS,AREAS};
  }
  function sourceTrail(){
    fill(0,0,2,LH-1);fill(896,0,LW-1,LH-1);
    // Larger row numbers mean lower terrain. Keep the four sealed spans flat.
    const slopes=[
      [3,12],[23,15],[36,18],[50,21],[70,24],[85,27],[103,30],[125,32],
      [150,34],[185,32],[202,30],[218,33],[245,31],[263,33],[281,30],
      [302,27],[321,24],[338,21],[356,18],[374,15],[394,12],[436,15],
      [450,18],[468,21],[483,24],[502,27],[520,30],[537,33],[574,35],
      [593,32],[616,34],[637,31],[654,28],[672,25],[687,22],[705,19],
      [720,16],[749,19],[753,22],[765,25],[777,28],[790,30]
    ];
    slopes.forEach(([x,y],i)=>fill(x,y,(slopes[i+1]?.[0]??896)-1,LH-1));
    const ledges=[[39,14],[49,14],[59,16],[69,17],[81,20],[93,23],
      [187,28],[197,25],[207,24],[217,26],[227,28],[259,28],[269,25],[279,22],
      [316,20],[326,18],[336,15],[346,14],[356,11],[366,9],
      [447,11],[457,13],[467,14],[477,17],[487,20],[497,21],
      [578,30],[588,27],[598,24],[608,26],[618,28],[628,27],
      [643,26],[653,23],[663,20],[673,18],[683,15],[693,13],[703,11],[713,10],
      [749,15],[758,17],[767,20],[776,21],[785,24]];
    for(const [x,y] of ledges)plat(x,x+6,y);
    const SHRINES=[[8,'Siódmy dzwon'],[117,'Pod wodospadem'],[289,'Krowiarki'],
      [388,'Pod Diablakiem'],[528,'Przed Żywcem'],[796,'Stara jodła']]
      .map(([tx,name],id)=>({id,tx,ty:surfaceRow(tx),name}));
    const URNS=[0,5,8,12,16,19,21,24,27,29,33,37,39,42].map((n,i)=>{
      const [x,y]=ledges[n];return [x+3,y,110+i*10];
    });
    const SPAWNS=[
      ['wodnik',44],['bladnik',65],['juhas',79],['weglarz',99],
      ['wodnik',137],['wypalony',193],['bladnik',211],['weglarz',232],
      ['czuhajster',254],['wodnik',275],['juhas',312],['bladnik',330],
      ['jedza',350],['czuhajster',366],['jedza',444],['bladnik',462],
      ['wodnik',481],['weglarz',512],['skazaniec',584],['bladnik',599],
      ['skazaniec',627],['czuhajster',647],['wislanica',664],['bladnik',688],
      ['wislanica',694],['wypalony',760],['bladnik',775],['wodnik',785]
    ].map(([type,x])=>[type,x,surfaceRow(x)-(type==='bladnik'?6:0)]);
    const SIGNS=[
      [16,'Siódmy dzwon jeszcze drży.','Przytrzymaj skok w locie. Szybuj ku tafli.'],
      [109,'Śnieg tu topnieje. Popiół zostaje.','Na zachodzie ktoś woła przez wodę.'],
      [143,'Przy brodzie wiszą mokre kaptury.','Żaden z nich nie rzuca cienia.'],
      [241,'Na Orawie mówili o Kacie,','który umiał pisać, lecz milczał na sądzie.'],
      [296,'Za Krowiarkami wiatr znów chwyta płaszcz.','Trzymaj się korzeni lub idź górą.'],
      [328,'Babia Jędza przyzywa kruki.','Zejdź z fioletowego kręgu, nim padnie klątwa.'],
      [432,'Z Diablaka widać ognie Żywca.','Pod nimi srebrzy się Soła.'],
      [517,'Na moście Kat ujrzał twarz bez maski.','Znał ją z dnia wyroku.'],
      [534,'Skazaniec ciągnie za sobą kajdany.','Paruj, gdy wyprostuje rękę.'],
      [602,'Rynek w Żywcu. W oknach ani jednej twarzy.','Na bruku czerwieni się wosk.'],
      [639,'Biała Wisełka szumi nad progami.','Czarna sączy się między korzeniami.'],
      [653,'Wiślanica znika pod wodą.','Wypatruj kręgów i przeskocz falę.'],
      [752,'Dwa potoki. Trzeci głos.','Pod jodłą woda płynie pod górę.'],
      [802,'Przeskocz falę, gdy rozbłyśnie woda.','Paruj własny zamach.'],
      [875,'„Na dębie wyciąłem imię niewinnego.','Wcześniej dopisałem je do wyroku”.']
    ].map(([tx,...lines])=>({tx,lines}));
    const AREAS=[[0,'Zejście z Rysów','Rysy'],[49,'Nad Czarnym Stawem','Staw'],
      [123,'Podhale · Czarny Dunajec','Bród'],[202,'Torfowiska Orawy','Orawa'],
      [281,'Przełęcz Krowiarki','Przełęcz'],[339,'Zbocza Babiej Góry','Bór'],
      [394,'Diablak','Diablak'],[453,'Zejście ku Sole','Hale'],[520,'Żywiec · Most na Sole','Żywiec'],
      [581,'Rynek sukienników','Rynek'],[637,'Barania Góra · Dwie Wisełki','Wisełki'],
      [720,'Pod korzeniami','Jar'],[807,'Trzecie źródło','Źródło'],[866,'Źródło Wisły','Wisła']]
      .map(([x0,name,short])=>({x0,name,short}));
    return {SHRINES,BELL:{x:888*TS,y:480},URNS,SPAWNS,SIGNS,AREAS};
  }
  function tatry(){
    fill(0,0,2,LH-1);fill(896,0,LW-1,LH-1);
    const slopes=[[3,29],[26,27],[38,30],[52,27],[66,24],[81,27],[115,24],
      [127,21],[141,24],[157,27],[171,24],[184,21],[197,18],[211,21],[225,18],
      [243,21],[260,24],[276,27],[296,24],[311,21],[330,24],[350,27],[394,24],
      [410,21],[430,18],[450,15],[465,18],[481,21],[496,24],[515,27],[532,30],
      [577,27],[591,24],[612,27],[629,30],[647,27],[665,24],[681,21],[698,18],
      [717,21],[754,24],[771,27],[791,30]];
    slopes.forEach(([x,y],i)=>fill(x,y,(slopes[i+1]?.[0]??896)-1,LH-1));
    for(const ledge of [[28,34,24],[37,43,21],[46,51,24],[58,63,21],[67,74,18],
      [117,122,20],[126,132,17],[136,142,14],[146,152,17],[155,161,20],
      [165,171,17],[176,181,14],[186,193,16],[216,221,17]])plat(...ledge);
    for(const [x,y] of [[253,18],[263,15],[273,12],[283,15],[293,18],[308,15],[320,12],
      [402,20],[412,17],[423,14],[434,11],[446,8],[457,11],[468,14],[487,17],
      [579,23],[590,19],[601,16],[612,19],[623,22],[635,25],[653,23],[664,20],
      [675,17],[686,14],[697,11],[708,14],[761,20],[772,17],[783,20]])plat(x,x+6,y);
    const SHRINES=[[8,29,'Pod smrekami'],[78,24,'Zimna watra'],[163,27,'Pod turnią'],
      [341,24,'Przy szałasach'],[524,27,'Morskie Oko'],[794,30,'Pod Rysami']]
      .map(([tx,ty,name],id)=>({id,tx,ty,name}));
    const URNS=[[40,21,100],[71,18,110],[138,14,140],[178,14,140],[219,17,110],
      [276,12,175],[323,12,150],[426,14,140],[449,8,210],[490,17,130],
      [604,16,170],[638,25,130],[700,11,220],[775,17,180]];
    const SPAWNS=[['juhas',30,27],['bladnik',45,24],['wypalony',60,27],
      ['bladnik',121,17],['niawka',132,21],['planetnik',151,24],
      ['bladnik',174,14],['czuhajster',189,21],['skalnik',218,21],
      ['weglarz',237,18],['juhas',268,24],['bladnik',286,13],['niawka',305,24],
      ['planetnik',326,21],['czuhajster',418,21],['bladnik',440,10],['skalnik',458,15],
      ['weglarz',476,18],['juhas',505,24],['niawka',585,27],['bladnik',599,14],
      ['planetnik',619,27],['czuhajster',643,30],['bladnik',662,18],['wypalony',678,24],
      ['skalnik',690,21],['bladnik',710,12],['czuhajster',764,24],['juhas',787,27]];
    const SIGNS=[
      [14,'Pod lodem Dunajca słychać kroki.','Ktoś idzie pod prąd.'],
      [54,'Przytrzymaj skok, kiedy opadasz.','Wiatr z połonin poniesie cię nad żlebem.'],
      [82,'Zamilkły owcze dzwonki.','Z mgły odpowiadają im ludzkie głosy.'],
      [125,'Górą po kładkach, dołem przez las.','Na Nosalu patrz, dokąd niesie śnieg.'],
      [201,'Na Nosalu zastał nas halny.','Wracaliśmy w sześciu. Cieni było siedem.'],
      [335,'Na hali zostały tylko dzwonki.','Nocą schodzą do doliny, jeden za drugim.'],
      [456,'Za Zawratem policz stawy.','Jeśli zobaczysz szósty, zamknij oczy.'],
      [715,'Śnieg tu pada od ziemi ku chmurom.','Opętany Gazda ciągnie burzę na grań.'],
      [801,'Odejdź od miejsca, gdzie bieleje skała.','Piorun uderzy tam, gdzie stałeś.']
    ].map(([tx,...lines])=>({tx,lines}));
    const AREAS=[[0,'Podhale · Siwa Polana','Polana'],[36,'Nad Dunajcem','Dunajec'],
      [81,'Dolina Kościeliska','Kościeliska'],[125,'Wąwóz Kraków','Wąwóz'],
      [171,'Nosal','Nosal'],[225,'Przełęcz Nosalowa','Nosalowa'],
      [290,'Dolina Gąsienicowa','Dolina'],[340,'Hala Gąsienicowa','Hala'],
      [400,'Zawrat','Zawrat'],[465,'Dolina Pięciu Stawów','Stawy'],
      [518,'Morskie Oko','Jezioro'],[605,'Czarny Staw pod Rysami','Staw'],
      [650,'Żleb pod Rysami','Żleb'],[717,'Grań Gromów','Grań'],[807,'Rysy','Rysy']]
      .map(([x0,name,short])=>({x0,name,short}));
    return {SHRINES,BELL:{x:888*TS,y:30*TS},URNS,SPAWNS,SIGNS,AREAS};
  }
  function highlands(){
    fill(0,0,2,LH-1);fill(896,0,899,LH-1);
    const terraces=[[3,26],[28,28],[45,31],[68,28],[84,25],[105,23],[124,26],[152,29],
      [174,27],[194,25],[240,28],[263,31],[284,28],[302,25],[327,22],[349,25],
      [370,28],[406,25],[432,22],[449,25],[482,28],[503,31],[522,28],[540,25],
      [563,22],[579,19],[596,22],[620,25],[647,28],[668,25],[688,22],[725,25],
      [748,22],[770,25],[789,28],[807,30]];
    terraces.forEach(([x,y],i)=>fill(x,y,(terraces[i+1]?.[0]??896)-1,LH-1));
    for(const ledge of [
      [32,37,25],[40,46,22],[50,56,24],[60,66,26],[91,98,21],[114,119,19],
      [130,136,23],[140,146,20],[150,157,22],[160,166,25],
      [246,252,25],[255,261,22],[264,277,19],[280,291,17],[294,302,19],[306,314,21],
      [337,343,18],[379,385,24],[388,394,21],[397,403,23],[437,442,18],
      [487,494,24],[497,504,21],[507,513,19],[516,524,21],[527,535,23],
      [548,554,21],[558,565,18],[569,575,15],[589,595,15],[600,606,18],
      [658,664,24],[668,676,21],[680,687,19],[731,737,22],[741,747,19],
      [754,762,18],[777,784,21],[791,798,24]
    ])plat(...ledge);
    const SHRINES=[[9,26,'U źródła'],[183,27,'Przy mielerzach'],[356,25,'Krywe'],[534,28,'Pod berdem'],[679,25,'Na połoninie'],[801,28,'Przed wichrem']]
      .map(([tx,ty,name],id)=>({id,tx,ty,name}));
    const URNS=[[43,22,80],[94,21,75],[143,20,90],[270,19,90],[298,19,90],[340,18,85],[391,21,90],
      [440,18,105],[510,19,115],[571,15,120],[592,15,115],[671,21,95],[744,19,105],[780,21,95]];
    const SPAWNS=[
      ['niawka',34,28],['bladnik',62,23],['owczarz',96,25],['weglarz',114,23],['bladnik',155,20],
      ['dziad',200,25],['wypalony',248,28],['bladnik',259,19],['weglarz',272,31],['owczarz',288,17],
      ['niawka',313,25],['bladnik',334,17],['weglarz',375,28],['dziad',397,28],['bladnik',421,20],
      ['wypalony',438,22],['owczarz',494,28],['czuhajster',510,31],['niawka',519,21],
      ['bladnik',553,17],['dziad',584,19],['niawka',664,28],['bladnik',657,16],
      ['owczarz',733,25],['bladnik',744,15],['wypalony',758,22],['niawka',784,25]
    ];
    const SIGNS=[
      {tx:13,lines:['Idź w górę potoku, aż poczujesz dym.','Tam jeszcze czuwają węglarze.']},
      {tx:166,lines:['Ostap znał Macieja.','Szukaj Ostapa przy ostatnim mielerzu.']},
      {tx:243,lines:['Po kładkach nad dymem lub dołem przez wypał.','Z drugiego końca otworzysz skrót.']},
      {tx:484,lines:['Czuhajster strzeże jaru. Daj mu odpocząć.','Uderz w dzwonek przy górnej kładce.']},
      {tx:643,lines:['Wiatr niesie cię nad trawami.','Skacz z wiatrem. Pod wiatr użyj uniku.']},
      {tx:796,lines:['Kiedy pod stopami zadrżą trawy, skocz.','Szarżę Pani możesz sparować.']}
    ];
    const AREAS=[[0,'Głuchy Zwór','Zwór'],[80,'Buczyna Popielna','Buczyna'],[166,'Czarne Mielerze','Mielerze'],[344,'Krywe','Krywe'],
      [447,'Dolina Watr','Watry'],[537,'Sine Berdo','Berdo'],[607,'Połonina Żalów','Połonina'],[725,'Przełęcz Umarłych','Przełęcz'],[807,'Berdo Siedmiu Wiatrów','Siedem Wiatrów']]
      .map(([x0,name,short])=>({x0,name,short}));
    return {SHRINES,BELL:{x:888*TS,y:480},URNS,SPAWNS,SIGNS,AREAS};
  }
  function passageTrail(){
    const profile=pieniny?
      [[3,31],[34,29],[51,32],[77,30],[116,27],[135,30],[183,32],[209,29],[232,26],[245,23],[264,26],[288,29],[314,26],[331,23],[352,20],[369,17],[388,20],[410,23],[435,26],[458,23],[475,20],[501,17],[517,20],[539,23],[561,20],[578,17],[596,14],[625,17],[658,20],[680,23],[703,26],[725,29],[758,32],[781,30],[811,27],[834,30]]:
      [[3,29],[27,26],[48,23],[69,26],[107,23],[132,20],[169,23],[192,26],[215,23],[232,20],[259,17],[277,20],[292,23],[325,26],[351,29],[371,32],[401,29],[426,26],[454,29],[476,32],[509,29],[532,26],[557,23],[571,20],[604,23],[626,26],[661,29],[683,26],[712,23],[752,20],[776,23],[798,26],[829,29],[843,30]];
    fill(0,0,2,LH-1);fill(896,0,LW-1,LH-1);
    profile.forEach(([x,y],i)=>fill(x,y,(profile[i+1]?.[0]??896)-1,LH-1));
    const row=x=>profile.filter(([start])=>start<=x).at(-1)[1];
    const names=pieniny?
      ['Przystań umarłych','Zakole Dunajca','Szum pod skałami','Ścieżka flisaków','Sokolica','Sosna nad przepaścią','Siodło łez','Trzy Korony','Okrąglica','Wąwóz milczenia','Ostatni bród','Przeprawa Flisaka']:
      ['Doliny pod wapieniem','Brama Krakowska','Gniazdo kruków','Mur bez straży','Studnia zamkowa','Grota świateł','Podziemna rzeka','Próg popiołów','Spalony sad','Krużganek','Puste stalle','Ostatnia zwrotka'];
    const AREAS=[0,77,145,214,309,373,450,552,604,680,763,842].map((x0,i)=>({x0,name:names[i],short:names[i].split(' ')[0]}));
    const SHRINES=[8,154,320,461,637,821].map((tx,id)=>({tx,ty:row(tx),id,name:names[[0,2,4,6,8,10][id]]}));
    const URNS=[];
    // Raised detours. The lower road always remains traversable in both directions.
    for(const [i,x] of (pieniny?[21,55,123,192,226,265,341,398,481,524,568,663,702,789]:[15,54,112,179,223,267,337,384,445,486,564,667,694,793]).entries()){
      const y=row(x),rise=Math.max(6,y-row(x+12)+5);
      plat(x-3,x+1,y-3);plat(x+4,x+9,y-rise);plat(x+12,x+16,row(x+12)-3);
      URNS.push([x+7,y-rise,95+10*i]);
    }
    const roster=pieniny?['zbojnik','rusalka','bladnik','weglarz','wypalony']:['weglarz','bladnik','krukarz','halabardnik','weglarz'];
    const SPAWNS=(pieniny?[30,44,63,118,137,172,198,219,239,254,273,335,355,367,396,417,433,476,490,505,521,569,584,611,623,663,692,714,766,783,806]:[24,39,58,73,114,127,169,188,203,220,241,261,274,339,366,379,397,418,444,478,499,517,568,589,609,653,675,701,766,786,803]).map((x,i)=>{
      const type=roster[i%roster.length];return [type,x,row(x)-(type==='bladnik'?4:0)];
    });
    const SIGNS=(pieniny?[[16,'Przy brzegu stoją puste tratwy.','Zanurzone aż po ostatnią deskę.'],[359,'Sosna trzyma się skały jednym korzeniem.','Pod nią słychać głosy spod wody.'],[615,'Trzy szczyty. Trzy razy wołałem.','Za każdym razem odpowiadała rzeka.'],[830,'Flisak od lat przewozi tych samych ludzi.','Wypatruj kropli przy brzegu.']]:
      [[14,'Dzwon w czerwonym wosku.','Ten sam znak na bramie w dolinie.'],[353,'Tu chłopiec uczył się pisać.','Na ścianie zostały dwa cienie.'],[650,'Z krużganka wołali o pomoc.','Chór śpiewał dalej.'],[830,'„Śpiewaj, póki nie dam znaku”.','Kartki unoszą się przed falą popiołu.']]).map(([tx,...lines])=>({tx,lines}));
    return {SHRINES,BELL:{x:888*TS,y:480},URNS,SPAWNS,SIGNS,AREAS};
  }
  const {SHRINES,BELL,URNS,SPAWNS,SIGNS,AREAS} = passage?passageTrail():SOURCE?sourceTrail():TATRY?tatry():HIGH?highlands():WOOD?forest():SALT ? mine() : roads();
  if(castleRoute){
    if(save.shade && save.shade.room==null && save.shade.x>=565*TS)save.shade.room=5;
    SHRINES.push({id:5,tx:576,ty:30,name:'Dziedziniec w Łańcucie'});
    BELL.x=565*TS+330;
  }
  for(const s of SHRINES){s.x=s.tx*TS;s.y=s.ty*TS}
  // Both routes converge before each seal. These spans contain no shrine,
  // shortcut endpoint, wheel, spike pit or drop without a way back.
  const gatherings=passage?[[81,104],[293,311],pieniny?[540,560]:[533,555],[729,750]].map(([left,right],i)=>({
    left,right,id:'szlak'+i,
    name:(pieniny?['Ci, co czekają','Głosy w jarze','Korona cierni','Zatopiony orszak']:['Straż bramy','Bezsenna warta','Chór spod ziemi','Bracia popielni'])[i],
    waves:pieniny?(i%2?[['rusalka','bladnik'],['zbojnik','wypalony']]:[['zbojnik','bladnik'],['rusalka','weglarz']]):
      i%2?[['krukarz','bladnik'],['halabardnik','weglarz']]:[['halabardnik','bladnik'],['krukarz','krukarz']]
  })):SOURCE?[
    {id:'brod',name:'Pusty bród',left:153,right:180,waves:[['wodnik','bladnik'],['weglarz','wypalony']]},
    {id:'diablak',name:'Sąd na Diablaku',left:399,right:426,waves:[['wypalony','jedza'],['czuhajster','niawka']]},
    {id:'most',name:'Świadkowie z mostu',left:540,right:567,waves:[['weglarz','skazaniec'],['bladnik','wypalony']]},
    {id:'korzenie',name:'Zapomniane imiona',left:724,right:748,waves:[['wodnik','wislanica'],['czuhajster','wypalony']]}
  ]:TATRY?[
    {id:'hala',name:'Głuche dzwonki',left:85,right:111,waves:[['niawka','bladnik'],['juhas','niawka']]},
    {id:'redyk',name:'Ostatni redyk',left:356,right:388,waves:[['weglarz','bladnik'],['skalnik','wypalony']]},
    {id:'staw',name:'Pod taflą',left:541,right:572,waves:[['planetnik','niawka'],['bladnik','czuhajster']]},
    {id:'gran',name:'Zaginiona wyprawa',left:722,right:749,waves:[['juhas','planetnik'],['czuhajster','wypalony']]}
  ]:HIGH?[
    {id:'wypal',name:'Czarny wypał',left:211,right:236,waves:[['weglarz','bladnik'],['wypalony','weglarz']]},
    {id:'watra',name:'Ostatnia watra',left:452,right:478,waves:[['niawka','wypalony'],['owczarz','bladnik']]},
    {id:'wiatr',name:'Żniwo wichru',left:693,right:720,waves:[['niawka','bladnik'],['dziad','niawka']]}
  ]:WOOD?[
    {id:'kolyski',name:'Puste kołyski',left:145,right:161,waves:[['popielnik','bladnik'],['mamuna']]},
    {id:'sabat',name:'Sabat pod barciami',left:464,right:480,waves:[['popielnik','wilkolak'],['mamuna','bladnik']]}
  ]:SALT?[
    {id:'szychta',name:'Ostatnia szychta',left:13,right:31,waves:[['wozak'],['warzelnik','wozak']]},
    {id:'chor',name:'Chór zasolonych',left:264,right:286,waves:[['solnica','wozak'],['posag','skarbnik']]}
  ]:[
    {id:'pogrzeb',name:'Pogrzeb bez księdza',left:204,right:225,waves:[['popielnik','ognik'],['poludnica']]},
    {id:'procesja',name:'Procesja potępionych',left:376,right:401,waves:[['popielnik','popielnik'],['pokutnik','ognik']]}
  ];
  if(!save.gatherings){
    save.gatherings={};
    const reached=Math.max(save.far,...SHRINES.filter(s=>save.lit[s.id]).map(s=>s.tx));
    for(const a of gatherings)if(save.bossDead||reached>=a.right)save.gatherings[a.id]=true;
  }
  const sealArt=new Image();
  slim(sealArt,'assets/zgromadzenia.png');
  let gathering=null,opening=null;
  const mill = new Image();
  if(!SALT&&!WOOD)slim(mill,'assets/interfejs/mlyn.png');
  function surfaceRow(tx) {
    for (let y = 0; y < LH; y++) if (T(tx, y) === 1) return y;
    return LH;
  }

  // ---------------------------------------------------------------- prerender: level
  // The older pixel version of the level, painted only when HD art is missing.
  let levelCanvas = null;
  // Solid ground: turf on top, then packed earth with fieldstones that sinks
  // into black. Shaded with a short palette and ordered dithering, like the
  // painted background.
  function paintGround(c) {
    const GW = LW * TS;
    const GH = LH * TS;
    const FAR = 62; // pixels from the surface where everything is black
    const rgb = list => list.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
    const EARTH = rgb(['#0a0307', '#12060b', '#1b0a10', '#270f16', '#35161b', '#472020', '#5c2d26', '#774030']);
    const STONE = rgb(['#0a0307', '#12070d', '#1c0e16', '#291721', '#38222b', '#4b3138', '#634547', '#84625a']);
    const TURF = rgb(['#2a1a14', '#3d2c1a', '#574224', '#7d5f33']);
    const ASH = rgb(['#231418', '#3a2628', '#584240', '#8a6f66']);
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const hash = (x, y) => {
      let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const noise = (x, y) => {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      const u = x - xi;
      const v = y - yi;
      const a = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u;
      const b = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
      return a * (1 - v) + b * v;
    };
    // distance to open air (2 per pixel, 3 per diagonal)
    const dist = new Uint16Array(GW * GH);
    for (let y = 0; y < GH; y++)
      for (let x = 0; x < GW; x++) dist[y * GW + x] = T(x >> 4, y >> 4) === 1 ? 999 : 0;
    const pass = (from, to, dir) => {
      for (let i = from; i !== to; i += dir) {
        if (!dist[i]) continue;
        const x = i % GW;
        const up = i - dir * GW;
        const inY = up >= 0 && up < GW * GH;
        let m = dist[i];
        if (x - dir >= 0 && x - dir < GW) m = Math.min(m, dist[i - dir] + 2);
        if (inY) {
          m = Math.min(m, dist[up] + 2);
          if (x > 0) m = Math.min(m, dist[up - 1] + 3);
          if (x < GW - 1) m = Math.min(m, dist[up + 1] + 3);
        }
        dist[i] = m;
      }
    };
    pass(0, GW * GH, 1);
    pass(GW * GH - 1, -1, -1);

    const img = c.createImageData(GW, GH);
    const px = img.data;
    const CW = 15;
    const CH = 10;
    for (let x = 0; x < GW; x++) {
      const rocky = x >= 270 * TS && x < 468 * TS;
      const burnt = x >= 468 * TS;
      let down = 0; // depth below the surface in this column
      let grass = false;
      const turfLen = (rocky ? 0.5 : 2) + noise(x / 5, 7) * 3.5 + hash(x, 3) * 2;
      for (let y = 0; y < GH; y++) {
        const i = y * GW + x;
        if (!dist[i]) {
          down = 0;
          continue;
        }
        if (++down === 1) grass = y > 0 && T(x >> 4, (y - 1) >> 4) !== 3;
        const d = dist[i] / 2;
        const bay = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
        let col;
        if (grass && down <= turfLen) {
          const set = burnt ? ASH : TURF;
          col = set[down === 1 ? 3 : Math.max(0, Math.min(2, Math.round(2.4 - (down - 1) * 0.55 + bay)))];
        } else if (d > FAR) col = EARTH[0];
        else {
          let v = 5.3 - d * (rocky ? 0.085 : 0.1) + (noise(x / 22, y / 13) - 0.5) * 2.2;
          // fieldstones: jittered cells, gaps between them stay dark
          const gx = Math.floor(x / CW);
          const gy = Math.floor(y / CH);
          let f1 = 1e9;
          let f2 = 1e9;
          let id = 0;
          let sx = 0;
          let sy = 0;
          for (let oy = -1; oy <= 1; oy++)
            for (let ox = -1; ox <= 1; ox++) {
              const a = gx + ox;
              const b = gy + oy;
              const qx = (a + 0.2 + hash(a, b) * 0.6 + (b & 1) * 0.5) * CW;
              const qy = (b + 0.2 + hash(b + 91, a) * 0.6) * CH;
              const q = Math.hypot((x - qx) * 0.72, y - qy);
              if (q < f1) {
                f2 = f1;
                f1 = q;
                id = hash(a + 17, b + 5);
                sx = qx;
                sy = qy;
              } else if (q < f2) f2 = q;
            }
          const isStone = id < (rocky ? 0.92 : d < 7 ? 0.08 : 0.42);
          if (isStone) {
            if (f2 - f1 < 1.5 || (!rocky && f1 > 5.2)) v -= 1.7;
            else v += 0.3 + id * 0.9 + ((x - sx) * 0.1 - (y - sy) * 0.22);
            col = STONE[Math.max(0, Math.min(7, Math.round(v + bay)))];
          } else {
            const h = hash(x, y);
            if (h < 0.03) v += 1.3;
            else if (h > 0.95) v -= 1.2;
            col = EARTH[Math.max(0, Math.min(6, Math.round(v + bay)))];
          }
          // the sun is on the right: catch its light on right-facing walls
          if (x < GW - 1 && !dist[i + 1]) col = EARTH[7];
        }
        const o = i * 4;
        px[o] = col[0];
        px[o + 1] = col[1];
        px[o + 2] = col[2];
        px[o + 3] = 255;
      }
    }
    // blend over the decor that was drawn first
    const layer = mk(GW, GH);
    const lc = layer.getContext('2d');
    lc.putImageData(img, 0, 0);
    const dot = (x, y, w, h, col) => {
      lc.fillStyle = col;
      lc.fillRect(x | 0, y | 0, w, h);
    };
    const r = mulberry32(77);
    for (let tx = 3; tx < LW - 4; tx++) {
      const sy = surfaceRow(tx);
      const top = T(tx, sy - 1);
      if (sy >= LH || top === 3) continue;
      const burnt = tx >= 468;
      const y = sy * TS;
      // blades above the edge
      for (let i = 0; i < TS; i++) {
        const n = r() * noise((tx * TS + i) / 9, 3) * 7;
        if (n > 1.6) dot(tx * TS + i, y - n + 1, 1, n, burnt ? '#58423f' : r() < 0.5 ? '#574224' : '#3d2c1a');
      }
      const flat = surfaceRow(tx - 1) === sy && surfaceRow(tx + 1) === sy && sy + 3 < LH;
      if (!flat) continue;
      const roll = r();
      if (roll < 0.2) {
        // a root reaching down
        let rx = tx * TS + r() * TS;
        const len = 12 + r() * 22;
        for (let k = 2; k < len; k++) {
          rx += (r() - 0.5) * 2;
          const deep = k / len;
          dot(rx, y + k, deep < 0.4 ? 2 : 1, 1, deep < 0.35 ? '#5c3826' : deep < 0.7 ? '#42251d' : '#2c1514');
        }
      } else if (roll < 0.215 && (tx < 270 || burnt)) {
        // a skull in the earth
        const bx = tx * TS + 4;
        const by = y + 11 + r() * 10;
        dot(bx, by, 7, 5, '#6e5548');
        dot(bx + 1, by - 1, 5, 1, '#866a59');
        dot(bx + 2, by + 5, 4, 2, '#59423a');
        dot(bx + 1, by + 2, 2, 2, '#14070b');
        dot(bx + 4, by + 2, 2, 2, '#14070b');
      } else if (roll > 0.96) {
        // a bone
        const bx = tx * TS + 2;
        const by = y + 12 + r() * 12;
        dot(bx, by, 9, 2, '#664c41');
        dot(bx - 1, by - 1, 2, 2, '#7a5f51');
        dot(bx + 8, by + 1, 2, 2, '#7a5f51');
      }
    }
    c.drawImage(layer, 0, 0);
  }
  const candles = [];
  const decor = []; // what stands on the ground, for the HD version
  function buildLevel(cv) {
    const c = cv.getContext('2d');
    candles.length = decor.length = 0;
    const r = mulberry32(1337);
    const R = (x, y, w, h, col) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
    // decor behind tiles
    const near = (tx, list) => list.some(s => Math.abs(s.tx - tx) < 3);
    for (let tx = 4; tx < LW - 5; tx++) {
      const sy = surfaceRow(tx);
      if (sy >= LH || T(tx, sy - 1) !== 0 || T(tx, sy) !== 1) continue;
      if (near(tx, SHRINES) || near(tx, SIGNS) || Math.abs(tx - 608) < 4) continue;
      const bx = tx * TS + ((r() * 8) | 0);
      const by = sy * TS;
      const roll = r();
      if (roll < 0.07 && !(SALT&&tx>=75&&tx<194)) {
        const n = 1 + ((r() * 3) | 0);
        for (let i = 0; i < n; i++) {
          const hh = 4 + ((r() * 6) | 0);
          const cx = bx + i * 3;
          const ph=r()*10;
          if(SOURCE&&Math.abs(tx-712)<=3)continue;
          R(cx, by - hh, 2, hh, '#d8ccb0');
          R(cx, by - hh, 1, hh, '#efe6d0');
          R(cx - 1, by - 2, 4, 2, '#c8b898');
          // Leave the first kneeling figure clear of the foreground flame.
          const hx = bx + 1 + i * 5 + (!SALT && Math.abs(tx-26)<=1 ? 3*TS : 0);
          const h = 8 + hh * 1.4;
          candles.push({ x: cx + 1, y: by - hh - 2, hx, hy: by + 0.5 - h, ph });
          decor.push(['swieca', hx, by + 2, h]);
        }
      } else if(SALT||WOOD){continue;} else if (roll < 0.12) {
        // grave cross
        decor.push(['krzyz', bx + 4, by + 2, 24]);
        R(bx + 3, by - 14, 2, 14, '#3b2a20');
        R(bx, by - 11, 8, 2, '#3b2a20');
        R(bx + 3, by - 14, 1, 14, '#4e3a2c');
        R(bx - 1, by - 2, 10, 2, '#2a1e1a');
      } else if (roll < 0.16) {
        // bones
        decor.push(['czaszka', bx + 4, by + 2, 30]);
        R(bx, by - 2, 6, 1, '#b8ac94');
        R(bx + 5, by - 3, 3, 3, '#c8bca4');
        R(bx + 6, by - 2, 1, 1, '#2a1e1a');
      } else if (roll < 0.26) {
        // dry grass
        decor.push(['trzcina', bx + 4, by + 2, 26]);
        for (let i = 0; i < 4; i++) R(bx + i * 2, by - 2 - ((r() * 5) | 0), 1, 7, r() < 0.5 ? '#4a3b28' : '#5c4a30');
      }
    }
    // big crosses on the cliff
    if(!SALT&&!WOOD)for (const tx of [276, 284, 297, 304, 371, 382, 393]) {
      const x = tx * TS;
      const y = 16 * TS;
      decor.push(['krzyz', x + 7, y + 4, 78]);
      R(x + 5, y - 46, 4, 46, '#2e2018');
      R(x - 4, y - 38, 22, 4, '#2e2018');
      R(x + 5, y - 46, 1, 46, '#45301f');
      R(x - 4, y - 38, 22, 1, '#45301f');
      R(x + 2, y - 30, 10, 2, '#5a4a3a'); // rope
    }
    // sign tablets
    for (const s of SIGNS) {
      if(SOURCE&&s.tx===875)continue;
      const x = s.tx * TS + 2;
      const y = surfaceRow(s.tx) * TS;
      decor.push(['drogowskaz', x + 6, y + 3, 36]);
      R(x + 5, y - 22, 3, 23, '#2e1a14');
      R(x + 7, y - 22, 1, 23, '#5c3626');
      R(x - 2, y - 19, 16, 9, '#3a2218');
      R(x - 2, y - 19, 16, 1, '#6e452c');
      R(x + 13, y - 19, 1, 9, '#6e452c');
      R(x - 2, y - 15, 15, 1, '#2a1610');
      R(x - 3, y - 17, 1, 5, '#3a2218');
      for (const [i, w] of [[0, 9], [1, 11], [2, 6]]) R(x, y - 17 + i * 3 - (i === 2 ? 1 : 0), w, 1, '#1b0e0a');
    }
    if (cv !== levelCanvas) return;
    paintGround(c);
    // planks and spikes
    for (let ty = 0; ty < LH; ty++)
      for (let tx = 0; tx < LW; tx++) {
        const t = T(tx, ty);
        const x = tx * TS;
        const y = ty * TS;
        if (t === 2) {
          R(x, y, TS, 5, '#4e3220');
          R(x, y, TS, 1, '#7a5232');
          R(x, y + 4, TS, 1, '#2e1c12');
          R(x + 3, y + 2, 1, 1, '#9a8a7a');
          R(x + 12, y + 2, 1, 1, '#9a8a7a');
          if (T(tx - 1, ty) !== 2 || T(tx + 1, ty) !== 2) {
            const cx = T(tx - 1, ty) !== 2 ? x + 2 : x + 13;
            for (let i = 1; i < 12; i++) R(cx, y - i * 6, 1, 4, '#3a3438'); // chain
          }
        } else if (t === 3) {
          R(x, y + 12, TS, 4, '#1b0a10');
          for (let i = 0; i < 4; i++) {
            const sx = x + i * 4;
            for (let k = 0; k < 9; k++) {
              const w = Math.max(1, Math.floor((9 - k) / 2.5));
              R(sx + 2 - Math.floor(w / 2), y + 12 - k, w, 1, k > 6 ? '#8a2420' : k % 2 ? '#6a6670' : '#7e7a84');
            }
          }
        }
      }
  }
  buildLevel(mk(1, 1)); // only lists what stands on the ground

  // ---------------------------------------------------------------- HD level
  // The ground is painted from textures in strips, the first time each one
  // comes on screen; only the strips around the camera are kept.
  const STRIP = 256;
  const strips = new Map();
  let arenaFloor;
  function loadArenaFloor(){
    if(!arenaFloor){
      arenaFloor=new Image();
      arenaFloor.onload=()=>strips.clear();
      painting(arenaFloor,'arena_areny','assets/jura/areny.webp');
    }
    return arenaFloor;
  }
  const roadSoil = SALT ? null : new Image();
  if (roadSoil) {
    roadSoil.onload = () => strips.clear();
    slim(roadSoil, 'assets/hd/grunt.png');
  }
  // A step down beside this surface tile: open air on that side at the walking level.
  const dropAt = (tx, side) => tx + side >= 0 && tx + side < LW && T(tx + side, surfaceRow(tx)) !== 1 && T(tx + side, surfaceRow(tx)) !== 2;
  const stepRound = (tx, side) => 8 + 4 * mulberry32(tx * 13 + side + 7)();
  // Keep the painted lip anchored to each ledge across cached strip boundaries.
  function paintRoadSoil(c,x0,x1,groundOf) {
    const cuts={ziemia:[76,129,330,.83],skala:[374,405,614,.69],popiol:[662,689,883,.76]};
    for(let start=0,end;start<LW;start=end){
      const row=surfaceRow(start), kind=groundOf(start);
      end=start+1;
      if(row<1||row>=LH||T(start,row-1)===3)continue;
      while(end<LW && surfaceRow(end)===row && groundOf(end)===kind && T(end,row-1)!==3)end++;
      if(end*TS<=x0||start*TS>=x1)continue;
      if(kind==='posadzka'){
        const floor=loadArenaFloor();
        if(ready(floor))for(let x=start;x<end;x+=30){
          const w=Math.min(30,end-x)*TS;
          c.drawImage(floor,0,0,w*4,320,x*TS,row*TS,w,42);
        }
        continue;
      }
      const [top,edge,bottom,opacity]=cuts[kind];
      const rand=mulberry32(1351+start);
      // the lip of a run is painted apart, so that at a step its ends can bend round the corner
      // only the part of the run inside this strip
      const above=12,deep=40,tw=(end-start)*TS,lx0=Math.max(start*TS,x0-24),lw=Math.min(end*TS,x1+24)-lx0;
      const lip=mk(Math.ceil(lw*RS),deep*RS),lc=lip.getContext('2d');
      lc.setTransform(RS,0,0,RS,-lx0*RS,(above-row*TS)*RS);
      lc.imageSmoothingQuality='high';
      const outer=c;c=lc;
      c.save();
      c.globalAlpha=opacity;
      for(let x=start*TS;x<end*TS;){
        const remaining=end*TS-x;
        const width=remaining>205?Math.floor(113+rand()*53):remaining;
        const sw=Math.min(1750,width*(8.4+rand()*2.2));
        const sx=12+rand()*(1750-sw), scale=.089+rand()*.025;
        c.save();
        c.translate(x+width/2,row*TS);
        if(rand()<.5)c.scale(-1,1);
        c.drawImage(roadSoil,sx,top,sw,bottom-top,-width/2,(top-edge)*scale,width,(bottom-top)*scale);
        c.restore();
        x+=width;
      }
      c.restore();
      c=outer;
      const dl=dropAt(start,-1),dr=dropAt(end-1,1);
      if(dl||dr){
        lc.setTransform(RS,0,0,RS,-lx0*RS,0);
        const rl=dl?stepRound(start,-1)+above-6:0,rr=dr?stepRound(end-1,1)+above-6:0;
        lc.globalCompositeOperation='destination-in';
        lc.beginPath();lc.roundRect(start*TS,0,tw,deep,[rl,rr,dr?deep*.6:0,dl?deep*.6:0]);lc.fill();
        // a soft fall-off right at the corner, never a hard cut
        lc.globalCompositeOperation='destination-out';
        for(const [on,a,b] of [[dl,start*TS,start*TS+3],[dr,end*TS,end*TS-3]])if(on){
          const f=lc.createLinearGradient(a,0,b,0);
          f.addColorStop(0,'rgba(0,0,0,.8)');f.addColorStop(1,'rgba(0,0,0,0)');
          lc.fillStyle=f;lc.fillRect(Math.min(a,b),0,3,deep);
          // the soil under the turf is no cut cake: it melts into the face of the step
          const e=lc.createLinearGradient(a,0,a+(b-a)*6,0);
          e.addColorStop(0,'rgba(0,0,0,.95)');e.addColorStop(1,'rgba(0,0,0,0)');
          lc.fillStyle=e;lc.fillRect(Math.min(a,a+(b-a)*6),above+6,18,deep);
          lc.fillStyle=e;lc.globalAlpha=.5;lc.fillRect(Math.min(a,a+(b-a)*6),above+3,18,3);lc.globalAlpha=1;
        }
      }
      c.drawImage(lip,lx0,row*TS-above,lw,deep);
    }
  }
  const roadBeams = SALT ? null : new Image();
  if (roadBeams) {
    roadBeams.onload = () => strips.clear();
    slim(roadBeams, 'assets/hd/pomosty.png');
  }
  function paintRoadBeam(c,l,r,row) {
    // The bright walking edge sits below the rope or chain at the ends.
    const kind = l>=468 ? 2 : l>=402 ? (l===425||l===445 ? 2 : 0)
      : l>=250 || l===73 || l===137 || l===166 ? 1 : 0;
    const [top,edge,bottom] = [[38,68,339],[340,364,645],[645,674,887]][kind];
    const w=(r-l+1)*TS+2, scale=clamp(w/1750,.059,.079);
    c.save();
    c.translate((l+r+1)*TS/2,row*TS);
    if ((l+row)%2) c.scale(-1,1);
    c.drawImage(roadBeams,6,top,1762,bottom-top,-w/2,(top-edge)*scale,w,(bottom-top)*scale);
    c.restore();
  }
  let shadeMap = null;
  // darkness growing with the distance from open air, one cell per 4 units
  function groundShade() {
    const C = 4;
    const w = (LW * TS) / C;
    const h = (LH * TS) / C;
    const d = new Float32Array(w * h);
    for (let i = 0; i < d.length; i++) d[i] = T(((i % w) * C) >> 4, (((i / w) | 0) * C) >> 4) === 1 ? 99 : 0;
    const relax = (i, j, n) => {
      if (j >= 0 && j < d.length && Math.abs((i % w) - (j % w)) < 2) d[i] = Math.min(d[i], d[j] + n);
    };
    for (let i = 0; i < d.length; i++) for (const [o, n] of [[-1, 1], [-w, 1], [-w - 1, 1.4], [-w + 1, 1.4]]) relax(i, i + o, n);
    for (let i = d.length - 1; i >= 0; i--) for (const [o, n] of [[1, 1], [w, 1], [w + 1, 1.4], [w - 1, 1.4]]) relax(i, i + o, n);
    const cv = mk(w, h);
    const c = cv.getContext('2d');
    const im = c.createImageData(w, h);
    for (let i = 0; i < d.length; i++) {
      im.data[i * 4] = 8;
      im.data[i * 4 + 1] = 2;
      im.data[i * 4 + 2] = 5;
      im.data[i * 4 + 3] = 255 * Math.min(1, 0.04 + Math.pow(d[i] / 19, 0.95));
    }
    c.putImageData(im, 0, 0);
    return cv;
  }
  function paintStrip(n) {
    const X0 = n * STRIP;
    const X1 = X0 + STRIP;
    const cv = mk(STRIP * RS, LH * TS * RS);
    const c = cv.getContext('2d');
    const t0 = Math.max(0, (X0 >> 4) - 3);
    const t1 = Math.min(LW - 1, (X1 >> 4) + 3);
    const at = () => c.setTransform(RS, 0, 0, RS, -X0 * RS, 0);
    at();
    c.imageSmoothingQuality = 'high';
    const tex = (name, scale) => {
      const q = c.createPattern(hdImg[name], 'repeat');
      q.setTransform(new DOMMatrix().scale(scale));
      return q;
    };
    const TEX = { ziemia: tex('ziemia', 0.2), skala: tex('skala', SALT ? 0.125 : 0.157), popiol: tex('popiol', 0.2) };
    TEX.posadzka=TEX.skala;
    const groundOf = tx => passage&&!pieniny&&tx>=758&&tx<=895?'posadzka':
      SOURCE?(tx<102||tx>=373&&tx<460||tx>751?'skala':'ziemia'):WOOD?'ziemia':SALT?'skala':(tx >= 468 ? 'popiol' : tx >= 270 ? 'skala' : 'ziemia');
    // solid ground, its walls broken up with lumps of the same texture
    for (let tx = t0; tx <= t1; tx++) {
      c.fillStyle = TEX[groundOf(tx)];
      const r = mulberry32(tx * 91 + 5);
      for (let ty = 0; ty < LH; ty++) {
        if (T(tx, ty) !== 1) continue;
        c.fillRect(tx * TS - 0.2, ty * TS, TS + 0.4, TS + 0.4);
        for (const side of [-1, 1]) {
          if (T(tx + side, ty) === 1 || tx + side < 0 || tx + side >= LW) continue;
          const ex = side > 0 ? (tx + 1) * TS : tx * TS;
          // a crumbling bank: lumps of the same earth or stone pushed out of the face
          for (let k = 0; k < 5; k++) {
            c.beginPath();
            c.ellipse(ex + side * (r() * 3 - 1), ty * TS + 1 + k * 3.4, 2.4 + r() * 3.4, 2.2 + r() * 3, r() * 3, 0, 7);
            c.fill();
          }
        }
      }
    }
    // the outer corner of every step is worn round instead of cut square
    c.globalCompositeOperation = 'destination-out';
    for (let tx = t0; tx <= t1; tx++) {
      const ty = surfaceRow(tx);
      if (ty < 1 || ty >= LH) continue;
      for (const side of [-1, 1]) {
        if (!dropAt(tx, side)) continue;
        // a rounded shoulder, then an uneven face down to the lower ground
        const R = stepRound(tx, side), ex = side > 0 ? (tx + 1) * TS : tx * TS, top = ty * TS;
        c.beginPath();
        c.moveTo(ex + side * 8, top - 1);
        for (let k = -1; k <= R; k += 1)
          c.lineTo(ex - side * (R - Math.sqrt(Math.max(0, R * R - (R - k) * (R - k)))), top + k);
        c.lineTo(ex + side * 8, top + R);
        c.fill();
      }
    }
    // stone gives way to earth gradually
    c.globalCompositeOperation = 'source-atop';
    shadeMap = shadeMap || groundShade();
    c.imageSmoothingEnabled = true;
    c.drawImage(shadeMap, 0, 0, LW * TS, LH * TS);
    // the face of a step turns away from the light
    for (let tx = t0; tx <= t1; tx++) {
      const ty = surfaceRow(tx);
      if (ty < 1 || ty >= LH) continue;
      for (const side of [-1, 1]) {
        if (!dropAt(tx, side)) continue;
        const ex = side > 0 ? (tx + 1) * TS : tx * TS, top = ty * TS, bottom = Math.min(LH, surfaceRow(tx + side)) * TS;
        const f = c.createLinearGradient(ex, 0, ex - side * 14, 0);
        f.addColorStop(0, 'rgba(6,3,7,.62)');f.addColorStop(.45, 'rgba(6,3,7,.3)');f.addColorStop(1, 'rgba(6,3,7,0)');
        c.fillStyle = f;
        c.fillRect(side > 0 ? ex - 14 : ex, top + 3, 14, bottom - top - 3);
      }
    }
    if(WOOD){c.fillStyle=SOURCE?'rgba(13,40,47,.23)':TATRY?'rgba(26,38,65,.32)':HIGH?'rgba(75,35,12,.19)':'rgba(12,37,29,.28)';c.fillRect(X0,0,STRIP,LH*TS)}
    if(!SALT&&!WOOD && X1>270*TS && X0<468*TS){
      c.fillStyle='rgba(16,8,12,.44)';
      c.fillRect(270*TS,0,(468-270)*TS,LH*TS);
    }
    if(SALT){
      c.fillStyle='rgba(48,50,91,.58)';c.fillRect(X0,0,STRIP,LH*TS);
      const r=mulberry32(809+n);
      for(let j=0;j<320;j++){
        const x=X0+r()*STRIP,y=r()*LH*TS,l=1+r()*14;
        c.fillStyle='rgba(167,178,232,'+r()*.12+')';
        c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-l*.8);c.lineTo(x+l*.6,y+l*.4);c.fill();
      }
    }
    // the road: a trodden lighter edge
    for (let tx = t0; tx <= t1; tx++)
      for (let ty = 1; ty < LH; ty++) {
        if (T(tx, ty) !== 1 || T(tx, ty - 1) === 1 || T(tx, ty - 1) === 3) continue;
        const gr = c.createLinearGradient(0, ty * TS, 0, ty * TS + 9);
        gr.addColorStop(0, 'rgba(214,128,84,0.34)');
        gr.addColorStop(1, 'rgba(214,128,84,0)');
        c.fillStyle = gr;
        c.fillRect(tx * TS, ty * TS, TS, 9);
      }
    c.globalCompositeOperation = 'destination-over';
    // things standing behind the edge of the ground
    for (const [name, x, y, h] of decor)
      if (x > X0 - 60 && x < X1 + 60) prop(c, name, x, y, h, (x | 0) % 2 === 0);
    for (const b of bigDecor()) if (b[1] > X0 - 110 && b[1] < X1 + 110) prop(c, b[0], b[1], b[2], b[3], b[4]);
    c.globalCompositeOperation = 'source-over';
    // turf: blades and tufts along the edge
    const paintedSoil=roadSoil && roadSoil.complete && roadSoil.naturalWidth;
    if(paintedSoil)paintRoadSoil(c,X0,X1,groundOf);
    // the roots of a tree go on into the soil and fade there, with a little shade at the foot
    for (const b of bigDecor()) if (SINK[b[0]] && b[1] > X0 - 110 && b[1] < X1 + 110) rootsInSoil(c, ...b);
    for (let tx = t0; tx <= t1; tx++) {
      const ty = surfaceRow(tx);
      if(groundOf(tx)==='posadzka')continue;
      if (ty >= LH || ty < 1 || T(tx, ty - 1) === 3) continue;
      const r = mulberry32(tx * 57 + 11);
      if(SALT){
        // salt settled on the stone: soft heaps and a blunt crystal now and then,
        // painted like the walls of the mine rather than cut out
        const y=ty*TS,x=tx*TS;
        const frost=c.createLinearGradient(0,y-2,0,y+6);
        frost.addColorStop(0,'rgba(170,174,214,0)');frost.addColorStop(.3,'rgba(150,154,200,.5)');
        frost.addColorStop(1,'rgba(84,86,132,0)');
        c.fillStyle=frost;c.fillRect(x,y-2,TS,8);
        for(let i=0;i<5;i++){
          const bx=x+TS*r(),w=2.2+4*r(),h=.7+2*r();
          const heap=c.createRadialGradient(bx-w*.25,y-h*.7,0,bx,y,w);
          heap.addColorStop(0,'rgba(196,200,230,.62)');heap.addColorStop(.55,'rgba(128,130,176,.48)');
          heap.addColorStop(1,'rgba(70,72,118,0)');
          c.fillStyle=heap;c.beginPath();c.ellipse(bx,y+.8,w,h+.8,0,Math.PI,0);c.fill();
        }
        if(r()<.2){
          const bx=x+3+10*r(),h=3+6*r(),w=1.3+1.3*r(),lean=(r()-.5)*2;
          const shine=c.createLinearGradient(bx,y-h,bx,y+1);
          shine.addColorStop(0,'rgba(200,206,238,.55)');shine.addColorStop(1,'rgba(90,92,142,.15)');
          c.fillStyle=shine;c.beginPath();c.moveTo(bx-w,y+1);c.lineTo(bx-w*.5+lean,y-h+1);
          c.lineTo(bx+lean*.8,y-h);c.lineTo(bx+w*.6+lean,y-h+1.5);c.lineTo(bx+w,y+1);c.fill();
        }
        continue;
      }
      const cols =
        tx >= 468
          ? ['#1c1416', '#33282a', '#564a48', '#7d6c66']
          : tx >= 270
            ? ['#1b1513', '#322720', '#4d3c2c', '#6d573c']
            : ['#1d140f', '#37281a', '#594022', '#856232'];
      const y = ty * TS;
      const tufts = tx >= 270 && tx < 468 ? 0.35 : 0.7;
      if (r() < tufts) {
        const name = ['trawa1', 'trawa2', 'trawa3'][(r() * 3) | 0];
        prop(c, name, tx * TS + r() * TS, y + 2.5, 7 + r() * 8, r() < 0.5, tx >= 468 ? hdShade : null);
      }
      c.lineCap = 'round';
      const blades=paintedSoil ? (tx<270 ? 13 : 6) : 46;
      for (let i = 0; i < blades; i++) {
        const bx = tx * TS + r() * TS;
        const up = r() * r() * 5 + 0.6;
        const down = r() * 4;
        c.strokeStyle = cols[Math.min(3, (r() * 2 + (i / blades) * 2) | 0)];
        c.lineWidth = 0.35 + r() * 0.4;
        c.beginPath();
        c.moveTo(bx, y + down);
        c.quadraticCurveTo(bx, y - up * 0.4, bx + (r() - 0.5) * 4, y - up);
        c.stroke();
      }
    }
    // planks on chains, and spikes
    const wood = tex('drewno', 0.12);
    for (let ty = 0; ty < LH; ty++)
      for (let tx = t0; tx <= t1; tx++) {
        const t = T(tx, ty);
        const x = tx * TS;
        const y = ty * TS;
        if (t === 2) {
          const first = T(tx - 1, ty) !== 2;
          const last = T(tx + 1, ty) !== 2;
          if ((!WOOD||!HIGH&&tx>=172&&tx<=370&&ty<=20)&&(first || last)) {
            const lx = first ? x + 3 : x + 13;
            for (let i = 0; i < 24; i++) {
              c.globalAlpha = 1 - i / 24;
              c.strokeStyle = i % 2 ? '#57494a' : '#3a2f31';
              c.lineWidth = 0.7;
              c.beginPath();
              c.ellipse(lx, y - 1.5 - i * 3, i % 2 ? 0.4 : 1.1, 2, 0, 0, 7);
              c.stroke();
            }
            c.globalAlpha = 1;
          }
          if (SALT ? saltReady(saltImages.pomosty) : roadBeams.complete && roadBeams.naturalWidth) {
            // Repeat the same world-space span on either side of a cached strip seam.
            if (first || tx === t0) {
              let l=tx, r=tx;
              while(T(l-1,ty)===2) l--;
              while(T(r+1,ty)===2) r++;
              if(WOOD&&!HIGH&&saltReady(grove.rekwizyty)){
                const logs=(r-l+1)>10?2:1, width=(r-l+1)*TS/logs;
                const hive=l>=172&&l<370&&ty<=20;
                for(let j=0;j<logs;j++)groveProp(c,hive?4:5,l*TS+(j+.5)*width,y+(hive?25:16),width+4,hive?26:19,!!((l+j)%2));
              }else if (SALT) paintTrestle(c,l,r,ty);
              else paintRoadBeam(c,l,r,ty);
            }
            continue;
          }
          const a = first ? x - 2 : x;
          const b = last ? x + TS + 2 : x + TS;
          c.fillStyle = wood;
          c.fillRect(a, y, b - a, 7);
          const gr = c.createLinearGradient(0, y, 0, y + 7);
          gr.addColorStop(0, 'rgba(255,190,130,0.30)');
          gr.addColorStop(0.2, 'rgba(60,24,16,0.1)');
          gr.addColorStop(1, 'rgba(6,2,4,0.85)');
          c.fillStyle = gr;
          c.fillRect(a, y, b - a, 7);
          c.fillStyle = '#0c0506';
          if (first) c.fillRect(a, y, 0.6, 7);
          if (last) c.fillRect(b - 0.6, y, 0.6, 7);
        } else if (t === 3) {
          const r = mulberry32(tx * 13 + 1);
          for (let i = 0; i < 4; i++) {
            const bx = x + i * 4 + 2 + r() - 0.5;
            const top = y + 2 + r() * 4;
            const lean = (r() - 0.5) * 2;
            const gr = c.createLinearGradient(bx - 2, 0, bx + 2, 0);
            gr.addColorStop(0, '#1a1416');
            gr.addColorStop(0.55, '#5d5356');
            gr.addColorStop(1, '#a3867a');
            for (const [fill, from] of [[gr, y + TS + 2], ['rgba(140,22,20,0.75)', top + 4]]) {
              const k = (from - top) / (y + TS + 2 - top);
              c.fillStyle = fill;
              c.beginPath();
              c.moveTo(bx + lean, top);
              c.lineTo(bx + lean * (1 - k) - 1.8 * k, from);
              c.lineTo(bx + lean * (1 - k) + 1.8 * k, from);
              c.fill();
            }
          }
        }
      }
    return cv;
  }
  // trees, stones and fences between the smaller decor
  let bigList = null;
  function bigDecor() {
    if(SALT||WOOD)return [];
    if (bigList) return bigList;
    bigList = [];
    const r = mulberry32(404);
    const busy = SHRINES.concat(SIGNS, [608,276,284,297,304,371,382,393].map(tx=>({tx})));
    for (let tx = 5; tx < LW - 8; tx += 4 + ((r() * 5) | 0)) {
      const row = surfaceRow(tx);
      if (row >= LH || T(tx, row - 1) !== 0 || surfaceRow(tx - 2) !== row || surfaceRow(tx + 2) !== row) continue;
      if (busy.some(b => Math.abs(b.tx - tx) < 4)) continue;
      if(tx>=114&&tx<180){
        for(let j=0;j<4;j++)bigList.push(['trzcina',tx*TS+16*r(),row*TS+2,21+r()*24,r()<.5]);
        continue;
      }
      const set =
        tx >= 468
          ? ['drzewo2', 'totem', 'czaszka', 'kamien', 'drzewo4']
          : tx >= 270
            ? ['kamien', 'krzyz', 'drzewo1', 'krzyz']
            : ['drzewo1', 'plot', 'drzewo3', 'pien', 'plot', 'kamien', 'drzewo4'];
      const name = set[(r() * set.length) | 0];
      const full = HD.props[name][3] / HD.scale;
      const h = (name === 'krzyz' ? 40 : full) * (0.85 + r() * 0.3), flip = r() < 0.5;
      if (rooted(name, tx * TS + 8, row, h, flip)) bigList.push([name, tx * TS + 8, row * TS + 3 + (SINK[name] ? 3 + h * SINK[name] : 0), h, flip, row * TS]);
    }
    return bigList;
  }
  // The pictures of trees end in thin root tips, with the thick roots above them: push each
  // tree into the earth by this share of its height, so the roots grow out of the ground
  // (measured from the pictures: the height where the roots reach 70% of their full spread, plus a little)
  const SINK = { drzewo1: 0.12, drzewo2: 0.08, drzewo3: 0.13, drzewo4: 0.18 };
  // Where the roots and feet of each picture touch the ground, as a share of its width.
  const FEET = { drzewo1: [0.44, 0.9], drzewo2: [0.29, 0.68], drzewo3: [0.64, 0.83], drzewo4: [0.22, 0.42],
    pien: [0.09, 0.79], totem: [0.18, 0.84], kamien: [0.25, 0.78], plot: [0.05, 0.95], czaszka: [0.19, 0.93] };
  function rootsInSoil(c, name, x, by, h, flip, ground) {
    const [sx, sy, sw, sh] = HD.props[name], w = (sw * h) / sh, top = ground - 3, deep = by - top;
    if (deep <= 1) return;
    const shade = c.createRadialGradient(x, ground + 1, 0, x, ground + 1, w * 0.4);
    shade.addColorStop(0, 'rgba(8,5,4,0.55)');
    shade.addColorStop(1, 'rgba(8,5,4,0)');
    c.save();
    c.fillStyle = shade;
    c.beginPath(); c.ellipse(x, ground + 1, w * 0.4, 5, 0, 0, Math.PI * 2); c.fill();
    c.restore();
    const k = 4, cut = document.createElement('canvas');
    cut.width = Math.ceil(w * k); cut.height = Math.ceil(deep * k);
    const cc = cut.getContext('2d');
    if (flip) { cc.translate(cut.width, 0); cc.scale(-1, 1); }
    cc.drawImage(hdImg.rekwizyty, sx, sy + ((top - (by - h)) / h) * sh, sw, (deep / h) * sh, 0, 0, cut.width, cut.height);
    cc.setTransform(1, 0, 0, 1, 0, 0);
    cc.globalCompositeOperation = 'destination-in';
    const fade = cc.createLinearGradient(0, 0, 0, cut.height);
    fade.addColorStop(0, 'rgba(0,0,0,1)');
    fade.addColorStop(0.25, 'rgba(0,0,0,0.85)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    cc.fillStyle = fade; cc.fillRect(0, 0, cut.width, cut.height);
    // a touch of soil colour over the buried part, so it reads as roots under earth
    cc.globalCompositeOperation = 'source-atop';
    const soil = cc.createLinearGradient(0, 0, 0, cut.height);
    soil.addColorStop(0, 'rgba(20,13,9,0)');
    soil.addColorStop(1, 'rgba(20,13,9,0.6)');
    cc.fillStyle = soil; cc.fillRect(0, 0, cut.width, cut.height);
    c.drawImage(cut, x - w / 2, top, w, deep);
  }
  // Every root has to stand on the same solid ground: none may hang over a step, water or a gap.
  function rooted(name, x, row, h, flip) {
    const [sx, sy, sw, sh] = HD.props[name], w = (sw * h) / sh;
    let [l, r] = FEET[name] || [0.3, 0.7];
    if (flip) [l, r] = [1 - r, 1 - l];
    for (let t = Math.floor((x + (l - 0.5) * w - 6) / TS); t <= Math.floor((x + (r - 0.5) * w + 6) / TS); t++)
      if (surfaceRow(t) !== row || T(t, row) !== 1 || (t >= 112 && t < 185)) return false;
    return true;
  }
  function drawLandmarks(cx,cy){
    const t=game.t, tx=(cx+W/2)/TS;
    g.save();
    const tint=(a,b,color,amount)=>{
      g.globalAlpha=clamp(Math.min((tx-a)/14,(b-tx)/14),0,1)*amount;
      g.fillStyle=color;g.fillRect(0,0,W,H);g.globalAlpha=1;
    };
    tint(94,195,'#152c36',.44);tint(302,428,'#302840',.42);tint(460,570,'#8e2f11',.26);
    const m=UX/TS; // a wider view sees these places sooner
    if(tx>93-m&&tx<195+m){
      const base=32*TS-cy;
      if(mill.complete&&mill.naturalWidth){
        g.globalAlpha=.92;g.drawImage(mill,W/2+(141-tx)*TS*.76-181,base-182,364,182);g.globalAlpha=1;
      }
      const left=112*TS-cx,right=184*TS-cx;
      const water=g.createLinearGradient(0,base-42,0,base);
      water.addColorStop(0,'rgba(39,29,30,0)');water.addColorStop(.17,'rgba(23,26,34,.86)');water.addColorStop(1,'#0c1019');
      g.fillStyle=water;g.fillRect(left,base-42,right-left,44);
      const r=mulberry32(148);
      for(let i=0;i<320;i++){
        const x=left+r()*(right-left),y=base-34+r()*31;
        g.fillStyle=i%4?'#806561':'#d58c59';g.globalAlpha=.23+.17*Math.sin(i+t*2);
        g.fillRect(x+Math.sin(i+t)*3,y,4+r()*19,.5);
      }
    }
    if(tx>459 && tx<571){
      for(let i=1;i<=88;i++){
        const u=(i*67+t*(6+i%10))%210;
        g.globalAlpha=Math.min(1,u/36,(210-u)/72)*clamp(Math.min(tx-459,571-tx)/14,0,1);
        g.fillStyle=i%4?'#e26d33':'#ffe6b4';
        g.fillRect(((i*97+Math.sin(i+t)*7-cx*.58)%W+W)%W,H-u,1,1+i%2);
      }
    }
    g.restore();
  }
  // A plank or a log is painted from the side, its top a little under the line
  // the hero walks on: things placed on it sit down into the wood, not on its edge.
  function seat(px,py){
    const row=Math.round(py/TS),tx=Math.floor(px/TS);
    if(T(tx,row)!==2&&T(Math.floor((px-1)/TS),row)!==2)return py;
    if(WOOD&&!HIGH)return py+(tx>=172&&tx<370&&row<=20?3:5);
    return py+(SALT?1:2.5);
  }
  function drawUrns(cx){
    URNS.forEach(([tx,ty],i)=>{
      const x=tx*TS+8,y=seat(x,ty*TS);
      if(save.urns.includes(i)||x<cx-25||x>cx+W+25)return;
      const k=.5+.5*Math.sin(game.t*3+i);
      const glow=g.createRadialGradient(x,y-10,1,x,y-10,21);
      glow.addColorStop(0,'rgba(254,182,84,'+(.65+.24*k)+')');glow.addColorStop(1,'rgba(217,113,35,0)');
      g.fillStyle=glow;g.fillRect(x-21,y-31,42,42);
      if(hdReady)prop(g,'urna',x,y,19);else{g.fillStyle='#bd8763';g.fillRect(x-5,y-16,10,16);}
      g.fillStyle='#ffdfa1';
      g.fillRect(x-.65,y-28-k*3,1.3,6);g.fillRect(x-2,y-26-k*3,4,1);
    });
  }
  function drawLevelHD(cx, cy) {
    if (strips.rs !== RS) {
      strips.clear();
      strips.rs = RS;
    }
    const a = Math.max(0, Math.floor(cx / STRIP));
    const b = Math.min(Math.ceil((LW * TS) / STRIP) - 1, Math.floor((cx + W) / STRIP));
    for (const n of strips.keys()) if (n < a - 1 || n > b + 1) strips.delete(n);
    for (let n = a; n <= b; n++) {
      if (!strips.has(n)) strips.set(n, paintStrip(n));
      g.drawImage(strips.get(n), 0, cy * RS, STRIP * RS, H * RS, n * STRIP - cx, 0, STRIP, H);
    }
  }
  // Rozstaje: six far paintings under one eclipse (tools/build_krainy.py). The sky does not
  // scroll, so the sun stays in its place; each view pans a little across its stretch and
  // dissolves into the next where two stretches meet.
  const CROSS_BOUNDS=[0,87,183,337,402,565,620];
  const crossViews=!SALT&&!WOOD&&!HIGH?[0,1,2,3,4,5].map(i=>painting(new Image(),'kraina_rozstaje'+i,'assets/krainy/rozstaje'+i+'.webp?w=2720')):[];
  function crossroadsBackdrop(cx,cy){
    if(!crossViews.length||!crossViews.every(im=>im.complete&&im.naturalWidth))return false;
    g.fillStyle='#160b0b';g.fillRect(0,0,W,H);
    const c=(cx+W/2)/TS,B=CROSS_BOUNDS,F=14;
    const view=(i,alpha)=>{
      const im=crossViews[i],iw=im.naturalWidth,ih=im.naturalHeight;
      // The eclipse stays in frame and the horizon (villages, church, castle)
      // sits well above the foreground band, so it is not buried behind it.
      const k=Math.max(W/iw,(H+28)/ih)*1.15,w=iw*k,h=ih*k;
      // one common pan for every view, so the eclipse stays put while two of them blend
      const p=clamp(c/B[B.length-1],0,1);
      const y=clamp(44-.28*h-(cy-270)*.04,H-h,0);
      g.globalAlpha=alpha;
      g.drawImage(im,snap(-(w-W)*p),snap(y),w,h);
      g.globalAlpha=1;
    };
    let i=0;while(i<B.length-2&&c>=B[i+1])i++;
    view(i,1);
    const near=i+1<B.length-1&&c>B[i+1]-F?i+1:i>0&&c<B[i]+F?i-1:-1;
    if(near>=0){
      const edge=near>i?B[i+1]:B[i],t=clamp((c-edge+F)/(2*F),0,1),mix=t*t*(3-2*t);
      view(near,near>i?mix:1-mix);
    }
    g.fillStyle='rgba(17,9,10,.16)';g.fillRect(0,0,W,H);
    drawValley(cx,cy);
    return true;
  }
  // The sky stays fixed. Snap adjacent tiles to the same device pixel.
  function drawBackgroundHD(cx, cy) {
    const lift = touchMode ? 16 : 0;
    // Keep the eclipse circular, fit the glow below it to the distant ridge.
    const sky = hdImg.tlo_niebo;
    const split = 95 - lift / 2;
    const high = 105 * W / 480;
    const z = zoomOf(sky);
    g.drawImage(sky, 0, 0, 1536 * z, 336 * z, 0, split - high, W, high);
    g.drawImage(sky, 0, 336 * z, 1536 * z, 688 * z, 0, split, W, 116 - lift);
    g.fillStyle = '#351416';
    g.fillRect(0, split + 116 - lift, W, H);
    const layer = (image, height, top, speed, offset) => {
      const width = snap(height * image.width / image.height);
      const y = snap(top - lift - (cy - 270) * speed * 0.32);
      for (let x = -snap((cx * speed + offset) % width); x < W; x += width)
        g.drawImage(image, x, y, width, height);
      if (y + height < H) {
        g.fillStyle = '#130a0e';
        g.fillRect(0, y + height, W, H - y - height);
      }
    };
    layer(hdImg.tlo_daleko, 320, -46, 0.10, 0);
    layer(hdImg.tlo_srodek, 320, -56, 0.27, 24);
    layer(hdImg.tlo_blisko, 320, -40, 0.474, 395);
  }

  // ---------------------------------------------------------------- prerender: sky & parallax
  // Kept for the case when the painted files are missing; drawn at first use.
  let sky = null;
  let layers = null;
  function buildSky() {
    sky = mk(W, H);
    const c = sky.getContext('2d');
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#0c0410');
    gr.addColorStop(0.4, '#34101a');
    gr.addColorStop(0.62, '#7a2c1e');
    gr.addColorStop(0.78, '#4a1416');
    gr.addColorStop(1, '#14060a');
    c.fillStyle = gr;
    c.fillRect(0, 0, W, H);
    const sx = W * 0.7;
    const sy = 78;
    const cor = c.createRadialGradient(sx, sy, 20, sx, sy, 120);
    cor.addColorStop(0, 'rgba(255,190,110,0.55)');
    cor.addColorStop(0.35, 'rgba(220,110,60,0.18)');
    cor.addColorStop(1, 'rgba(120,30,30,0)');
    c.fillStyle = cor;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#f4cc8c';
    c.beginPath();
    c.arc(sx, sy, 31, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#120408';
    c.beginPath();
    c.arc(sx + 2, sy + 1, 28, 0, Math.PI * 2);
    c.fill();
    const r = mulberry32(9);
    for (let i = 0; i < 70; i++) {
      c.fillStyle = 'rgba(255,220,200,' + (0.2 + r() * 0.5) + ')';
      c.fillRect((r() * W) | 0, (r() * 90) | 0, 1, 1);
    }
  }
  function buildLayer(f, seed, draw) {
    const w = W_MAX + Math.ceil(LW * TS * f) + 4;
    const c = mk(w, H + 160);
    draw(c.getContext('2d'), w, H + 160, mulberry32(seed));
    return { c, f };
  }
  function church(c, x, base, col, r) {
    c.fillStyle = col;
    const bw = 26 + r() * 20;
    c.fillRect(x, base - 22, bw, 22);
    c.beginPath();
    c.moveTo(x - 4, base - 22);
    c.lineTo(x + bw / 2, base - 44);
    c.lineTo(x + bw + 4, base - 22);
    c.fill();
    const tx = x + bw + 2;
    c.fillRect(tx, base - 56, 10, 56);
    c.beginPath();
    c.ellipse(tx + 5, base - 62, 7, 8, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(tx, base - 62);
    c.lineTo(tx + 5, base - 76);
    c.lineTo(tx + 10, base - 62);
    c.fill();
    c.fillRect(tx + 4, base - 86, 2, 12);
    c.fillRect(tx + 1, base - 82, 8, 2);
  }
  function tree(c, x, y, len, ang, wdt, depth, r) {
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    c.lineWidth = wdt;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.stroke();
    if (depth <= 0) return;
    const n = 2 + (r() < 0.3 ? 1 : 0);
    for (let i = 0; i < n; i++)
      tree(c, x2, y2, len * (0.6 + r() * 0.2), ang + (r() - 0.5) * 1.3, Math.max(1, wdt * 0.65), depth - 1, r);
  }
  const buildLayers = () => [
    buildLayer(0.08, 3, (c, w, h, r) => {
      const a = r() * 10;
      const b = r() * 10;
      c.fillStyle = '#2a0c16';
      for (let x = 0; x < w; x++) {
        const y = 150 + Math.sin(x * 0.008 + a) * 14 + Math.sin(x * 0.031 + b) * 5;
        c.fillRect(x, y, 1, h - y);
      }
      let x = 20;
      while (x < w) {
        church(c, x, 160 + Math.sin(x * 0.008 + a) * 14, '#200810', r);
        x += 140 + r() * 160;
      }
    }),
    buildLayer(0.22, 5, (c, w, h, r) => {
      const a = r() * 10;
      c.fillStyle = '#170610';
      c.strokeStyle = '#170610';
      const hy = x => 182 + Math.sin(x * 0.012 + a) * 10 + Math.sin(x * 0.05) * 3;
      for (let x = 0; x < w; x++) c.fillRect(x, hy(x), 1, h - hy(x));
      let x = 10;
      while (x < w) {
        if (r() < 0.65) tree(c, x, hy(x) + 2, 18 + r() * 14, -Math.PI / 2, 4, 4, r);
        else {
          const y = hy(x);
          c.fillRect(x, y - 34, 3, 34);
          c.fillRect(x - 7, y - 28, 17, 3);
          c.fillRect(x - 4, y - 36, 11, 2);
        }
        x += 40 + r() * 90;
      }
    }),
    buildLayer(0.42, 8, (c, w, h, r) => {
      const a = r() * 10;
      c.fillStyle = '#0d0408';
      c.strokeStyle = '#0d0408';
      const hy = x => 214 + Math.sin(x * 0.02 + a) * 8;
      for (let x = 0; x < w; x++) c.fillRect(x, hy(x), 1, h - hy(x));
      let x = 30;
      while (x < w) {
        const y = hy(x);
        const roll = r();
        if (roll < 0.45) tree(c, x, y + 2, 26 + r() * 18, -Math.PI / 2 + (r() - 0.5) * 0.3, 6, 5, r);
        else if (roll < 0.75) {
          // ruined arch
          c.fillRect(x, y - 60, 8, 60);
          c.fillRect(x + 36, y - 44, 8, 44);
          c.beginPath();
          c.arc(x + 22, y - 60, 22, Math.PI, Math.PI * 1.55);
          c.lineWidth = 7;
          c.stroke();
        } else {
          c.fillRect(x, y - 50, 4, 50);
          c.fillRect(x - 12, y - 40, 28, 4);
          c.fillRect(x + 12, y - 40, 1, 14);
          c.fillRect(x + 10, y - 27, 5, 9);
        }
        x += 80 + r() * 140;
      }
    })
  ];
  // Painted background (tools/build_backgrounds.py). Until all images load, or if
  // one is missing, the sky and layers drawn in code above are used instead.
  // f = scroll speed, y = vertical offset that lines the ground up with the road
  const bgLayers = [
    { src: 'daleko', f: 0.08, y: 8 },
    { src: 'srodek', f: 0.22, y: 8 },
    { src: 'blisko', f: 0.42, y: 4 }
  ];
  const bgSky = new Image();
  let bgReady = false;
  function loadBackground() {
    buildSky();
    layers = buildLayers();
    let left = bgLayers.length + 1;
    const load = (im, name) => {
      im.onload = () => {
        if (--left === 0) bgReady = true;
      };
      im.src = 'assets/tlo1_' + name + '.png';
    };
    load(bgSky, 'niebo');
    for (const L of bgLayers) load((L.im = new Image()), L.src);
  }
  function drawBackground(cx, cy) {
    if (!layers) loadBackground();
    if (!bgReady) {
      g.drawImage(sky, 0, 0, W, H);
      for (const L of layers) g.drawImage(L.c, -Math.round(cx * L.f), Math.round(-((cy - 300) * L.f * 0.6)) - 10);
      return;
    }
    g.drawImage(bgSky, 0, 0, W, H);
    for (const L of bgLayers) {
      const w = L.im.width;
      const y = Math.round(-((cy - 300) * L.f * 0.6)) + L.y - (touchMode ? 14 : 0);
      // the layer repeats; start at or left of the screen edge
      let x = -Math.round(cx * L.f) % w;
      if (x > 0) x -= w;
      for (; x < W; x += w) g.drawImage(L.im, x, y);
    }
  }
  const vignette = mk(W, H);
  function paintVignette() {
    vignette.width = W;
    const c = vignette.getContext('2d');
    const gr = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(0,0,0,0.6)');
    c.fillStyle = gr;
    c.fillRect(0, 0, W, H);
  }
  paintVignette();
  const flakes = [];
  for (let i = 0; i < 70; i++)
    flakes.push({ x: Math.random() * 9600, y: Math.random() * H, s: Math.random(), ph: Math.random() * 6 });

  // ---------------------------------------------------------------- physics
  function collideX(e) {
    e.hitWall = false;
    if(gathering&&(e===player||e.bound)){
      const x=clamp(e.x,gathering.left*TS,gathering.right*TS-e.w);
      if(x!==e.x){e.x=x;e.hitWall=true;e.vx=0}
    }
    if (e.x < 0) e.x = 0;
    if (e.x + e.w > LW * TS) e.x = LW * TS - e.w;
    const top = Math.floor(e.y / TS);
    const bot = Math.floor((e.y + e.h - 0.01) / TS);
    if (e.vx > 0) {
      const tx = Math.floor((e.x + e.w) / TS);
      for (let ty = top; ty <= bot; ty++)
        if (T(tx, ty) === 1) {
          e.x = tx * TS - e.w;
          e.vx = 0;
          e.hitWall = true;
          return;
        }
    } else if (e.vx < 0) {
      const tx = Math.floor(e.x / TS);
      for (let ty = top; ty <= bot; ty++)
        if (T(tx, ty) === 1) {
          e.x = (tx + 1) * TS;
          e.vx = 0;
          e.hitWall = true;
          return;
        }
    }
  }
  function collideY(e, prevBottom) {
    e.onGround = false;
    const l = Math.floor(e.x / TS);
    const r = Math.floor((e.x + e.w - 0.01) / TS);
    if (e.vy >= 0) {
      const ty = Math.floor((e.y + e.h) / TS);
      for (let tx = l; tx <= r; tx++) {
        const t = T(tx, ty);
        if (t === 1 || (t === 2 && prevBottom <= ty * TS + 0.5 && !(e.drop > 0))) {
          e.y = ty * TS - e.h;
          e.vy = 0;
          e.onGround = true;
          return;
        }
      }
    } else {
      const ty = Math.floor(e.y / TS);
      for (let tx = l; tx <= r; tx++)
        if (T(tx, ty) === 1) {
          e.y = (ty + 1) * TS;
          e.vy = 0;
          return;
        }
    }
  }
  function physics(e, dt, grav) {
    e.vy = Math.min(e.vy + (grav === undefined ? 1000 : grav) * dt, 440);
    const prevBottom = e.y + e.h, was = e.onGround, fall = e.vy;
    e.x += e.vx * dt;
    collideX(e);
    e.y += e.vy * dt;
    collideY(e, prevBottom);
    if (!was && e.onGround && fall > 230 && game.state === 'play') landed(e, fall);
  }
  function solidAt(px, py) {
    const t = T(Math.floor(px / TS), Math.floor(py / TS));
    return t === 1 || t === 2;
  }
  const groundAhead = e => solidAt(e.dir > 0 ? e.x + e.w + 2 : e.x - 2, e.y + e.h + 3);
  const wallAhead = e =>
    T(Math.floor((e.dir > 0 ? e.x + e.w + 2 : e.x - 2) / TS), Math.floor((e.y + e.h - 4) / TS)) === 1;
  function onSpikes(e) {
    const l = Math.floor((e.x + 2) / TS);
    const r = Math.floor((e.x + e.w - 2) / TS);
    const feet = e.y + e.h - 1;
    const ty = Math.floor(feet / TS);
    for (let tx = l; tx <= r; tx++) if (T(tx, ty) === 3 && feet % TS >= 6) return true;
    return false;
  }

  // ---------------------------------------------------------------- world state
  const game = {
    state: 'title',
    t: 0,
    menu: 0,
    hitstop: 0,
    shake: 0,
    flash: 0,
    fade: 1,
    camX: 4 * TS,
    camY: 300,
    camVY: 0,
    footing: 0,
    banner: null,
    area: -1,
    bossActive: false,
    deathT: 0,
    endT: 0,
    titlePage: 'home'
  };
  let player = null;
  let enemies = [];
  let boss = null;
  let projs = [];
  let corpses = [];
  let hazards = [];
  const parts = [];
  const floaters = [];
  let atkCounter = 1;

  const maxHp = () => 100 + 20 * save.up.hp;
  const maxStamina = () => 100 + 10 * save.up.stamina;
  const maxFlasks = () => 3 + save.up.flask;
  const dmgMul = () => (1 + 0.25 * save.up.dmg) *
    (wearing('rosary') && player.hp<=.3*maxHp() ? 1.2 : 1);

  const PH = 50; // player height, up to the visor; the sprite is 56
  function makePlayer(x, y) {
    return {
      x,
      y,
      w: 12,
      h: PH,
      vx: 0,
      vy: 0,
      dir: 1,
      state: 'idle',
      t: 0,
      onGround: false,
      hp: maxHp(),
      hpTrail: maxHp(),
      flasks: maxFlasks(),
      inv: 0,
      coyote: 0,
      jumpBuf: 0,
      atkBuf: 0,
      heavyBuf: 0,
      heavy: false,
      stamina: maxStamina(),
      staminaDelay: 0,
      staminaFlash: 0,
      cuts: [],
      impacts: [],
      dodgeBuf: 0,
      healBuf: 0,
      parryBuf: 0, shieldHit: 0, shieldStep: 0, stride: run.start,
      // only for the drawing: when he last braked, turned or left the ground
      landed: -9, takeoff: -9, braked: -9, turned: -9, slideDir: 1, leap: false,
      dodgeCd: 0,
      combo: 0,
      atkId: 0,
      hitbox: null,
      healed: false,
      anim: 0,
      drop: 0,
      lastSafe: { x, y },
      glow: 0,
      wasGround: true
    };
  }
  const grove={};
  if(WOOD&&!HIGH)for(const name of ['moby','leszy','rekwizyty','mamuna_arkusz']){
    const im=grove[name]=new Image();
    if(name==='rekwizyty')im.onload=()=>strips.clear();
    painting(im,name,'assets/knieja/'+name+'.png');
  }
  const groveRects=[[0,0,430,557],[431,0,606,557],[1060,0,277,552],[1450,0,298,553],
    [6,680,482,168],[489,650,477,190],[967,558,533,306],[1503,555,227,308]];
  function groveProp(c,i,x,y,w,h,flip=false){
    if(!saltReady(grove.rekwizyty))return;
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    c.drawImage(grove.rekwizyty,...groveRects[i],-w/2,-h,w,h);c.restore();
  }
  // Adjacent panels share a snapped horizontal origin, including the painted
  // transitions. Only the rock shelf in the mine spans two playable floors.
  const connectors=new Image();
  if(WOOD||SALT)painting(connectors,'laczniki','assets/hd/pan_laczniki.webp');
  // Scene, start, end, height, connector, horizontal reflection.
  const forestPanels=[
    ['sztolnia',-24,564,364],
    ['brzezina',564,1090,330,3],
    ['topiel',1090,2055,475,2],
    ['las',2055,2680,332,3],
    ['brzezina',2680,3230,340,2,true],
    ['polana',3230,4060,367,3]
  ];
  const minePanels=[
    ['kopalnia',-16,548,328],
    ['galeria',548,1300,510,0],
    ['kopalnia',1300,1920,354,1,true],
    ['zupa',1920,2600,382,0,true]
  ];
  // Where the view rests over a stretch of road: the far paintings stand there
  // and do not follow jumps or climbs, so nothing in the distance swims.
  const restCams=new Map();
  function restCam(t0,t1){
    t0=clamp(Math.floor(t0),0,LW-1);t1=clamp(Math.ceil(t1),t0+1,LW);
    const key=t0+','+t1+','+feetLine();
    if(!restCams.has(key)){
      const rows=[];
      for(let t=t0;t<t1;t+=2){const r=surfaceRow(t);if(r<LH)rows.push(r)}
      rows.sort((a,b)=>a-b);
      restCams.set(key,(rows.length?rows[rows.length>>1]:LH-4)*TS-H*feetLine());
    }
    return restCams.get(key);
  }
  function drawPanorama(cx,cy,panels,images,speed){
    // the last painting has to reach the edge of a wider view
    const reach=(panels[panels.length-1][2]-W)/(LW*TS-W);
    const s=Math.min(speed,reach),scroll=snap(cx*s);
    for(const [name,left,right,h,join,flip] of panels){
      const x=left-scroll,w=right-left;
      if(x>W+80||x+w<0)continue;
      const im=images[name];
      if(!saltReady(im))continue;
      // the road under this painting, from when it enters until it leaves the view
      cy=restCam((left-W)/s/TS,right/s/TS+W/TS);
      let y=-(h-H)*.69-(cy-233)*.18;
      if(name==='sztolnia')y=Math.max(416-cy,205)-h*.77;
      if(name==='topiel')y=-102-(cy-210)*.44;
      if(name==='polana')y=480-cy-h*.76;
      if(name==='widok3')y=-3;
      if(name==='galeria')y=52-cy;
      if(name==='kopalnia')y=-20-(cy-100)*.24;
      if(name==='zupa')y=480-cy-h*.74;
      g.save();
      g.translate(x+(flip?w:0),snap(clamp(y,H-h,0)));
      if(flip)g.scale(-1,1);
      g.drawImage(im,0,0,w,h);
      g.restore();
      if(join==null||x< -80||x>W+80||!saltReady(connectors))continue;
      paintJoint(x,cy,join,flip,connectors,384*zoomOf(connectors));
    }
  }
  function paintJoint(x,cy,join,flip,art,cell){
    const width=join===3?81:join===2?106:join===1?116:108;
    const shade=g.createLinearGradient(x-width*.69,0,x+width*.69,0);
    shade.addColorStop(0,'rgba(8,6,16,0)');
    shade.addColorStop(.5,'rgba(8,6,16,.68)');
    shade.addColorStop(1,'rgba(8,6,16,0)');
    g.fillStyle=shade;g.fillRect(x-width*.69,0,width*1.38,H);
    g.save();
    g.translate(x,snap(clamp(-30-(cy-200)*.19,-75,-1)));
    if(flip)g.scale(-1,1);
    g.drawImage(art,cell*join,0,cell,cell*8/3,-width/2,0,width,348);
    g.restore();
  }
  // V to IX. Neighbouring paintings stand side by side and slide as one strip;
  // a trunk or a rock covers every joint, so no view ever fades into the next.
  // bounds are the tiles where a joint passes the middle of the screen.
  function roadPanorama(cx,cy,views,bounds,joins,rise){
    const n=views.length,at=[0];
    for(let i=0;i<n;i++)at.push(at[i]+Math.min(720,(bounds[i+1]-bounds[i])*TS*.36));
    const place=px=>{
      const i=clamp(bounds.findIndex(b=>b*TS>px)-1,0,n-1);
      return at[i]+(px/TS-bounds[i])/(bounds[i+1]-bounds[i])*(at[i+1]-at[i]);
    };
    const scroll=snap(place(cx+W/2)-W/2);
    at[0]=place(W/2)-W/2-2;at[n]=place(LW*TS-W/2)+W/2+2;
    for(let i=0;i<n;i++){
      const x=at[i]-scroll,w=at[i+1]-at[i],im=views[i];
      if(x>W||x+w<0||!saltReady(im))continue;
      const iw=im.naturalWidth,ih=im.naturalHeight,k=Math.max(w/iw,(H+28)/ih),h=ih*k;
      const lift=typeof rise==='function'?rise(restCam(bounds[i],bounds[i+1])):rise;
      g.drawImage(im,(iw-w/k)/2,0,w/k,ih,x,snap((H-h)*clamp(lift,0,1)),w,h);
    }
    const art=SALT?saltReady(connectors)&&connectors:jointArt();
    if(art)for(let i=1;i<n;i++){
      const x=at[i]-scroll;
      if(x>-80&&x<W+80)paintJoint(x,restCam(bounds[i]-20,bounds[i]+20),joins[i-1],i%2===0,art,art.width/4);
    }
  }
  // The salt pillar becomes plain mountain rock: warm limestone in Jura and Pieniny, cold granite further on.
  let jointSheet;
  function jointArt(){
    if(jointSheet||!saltReady(connectors))return jointSheet;
    const w=connectors.naturalWidth,h=connectors.naturalHeight;
    jointSheet=mk(w,h);
    const c=jointSheet.getContext('2d');
    c.drawImage(connectors,0,0);
    c.globalCompositeOperation='color';
    c.fillStyle=passage?'#6a6257':'#5b6066';c.fillRect(0,0,w/2,h);
    c.globalCompositeOperation='destination-in';c.drawImage(connectors,0,0);
    return jointSheet;
  }
  // The wide, hollow oaks need a clearing. Keep one silhouette per vista.
  const oakX=616*TS+8;
  const oakTrail=WOOD&&!HIGH&&!practice;
  let namedOak;
  if(oakTrail){
    const trunk=new Image();
    trunk.onload=()=>{
      // Blend the spreading roots into the forest at both edges.
      const {width:w,height:h}=trunk;
      namedOak=mk(w,h);
      const c=namedOak.getContext('2d'),edge=c.createLinearGradient(0,0,w,0);
      c.drawImage(trunk,0,0);
      edge.addColorStop(0,'transparent');edge.addColorStop(.16,'black');
      edge.addColorStop(.84,'black');edge.addColorStop(1,'transparent');
      c.globalCompositeOperation='destination-in';
      c.fillStyle=edge;c.fillRect(0,0,w,h);
    };
    painting(trunk,'dabMacieja','assets/wosk/dab.webp');
  }
  const atOak=()=>oakTrail&&!echoRoom&&Math.abs(pcx()-oakX)<48&&Math.abs(player.y+PH-27*TS)<3;
  const hills={};
  // the far paintings from Gemini (tools/build_krainy.py), horizon in the middle
  const FAR={jura:'jura0',ruiny:'jura1',grota:'jura2',klasztor:'jura3',nawa:'jura4',dunajec:pieniny?'pieniny0':'tatry0',sokolica:'pieniny1',korony:'pieniny2'};
  // ?w=2720: the full-size paintings, a new address so no phone keeps the old small ones
  const farView=name=>painting(new Image(),'kraina_'+name,'assets/krainy/'+name+'.webp?w=2720');
  const farRise=c=>.5+(c-270)/1570;
  const trailViews=pieniny?['dunajec','sokolica','korony','dunajec']:['jura','ruiny','grota','klasztor','nawa'];
  if(passage){
    for(const n of new Set(trailViews))hills[n]=farView(FAR[n]);
    const n=pieniny?'topielica':'chorzysta';
    hills[n]=painting(new Image(),'szlak_'+n,'assets/jura/'+n+'.webp');
  }
  function trailBackdrop(cx,cy){
    g.fillStyle=pieniny?'#152426':'#241b17';g.fillRect(0,0,W,H);
    roadPanorama(cx,cy,trailViews.map(n=>hills[n]),pieniny?[0,286,533,751,900]:[0,142,337,565,758,900],
      pieniny?[3,0,2]:[2,0,0,1],farRise);
    g.fillStyle='rgba(17,12,15,.19)';g.fillRect(0,0,W,H);
    drawValley(cx,cy);
  }
  if(SOURCE){
    hills.chata=painting(new Image(),'chataMacieja','assets/zrodlo/chata.webp');
    hills.moby=new Image();hills.moby.src='assets/zrodlo/moby.webp';
    for(let i=0;i<9;i++)hills['szlak'+i]=farView('wisla'+(i+1));
    hills.widok6=farView('tatry6');
    hills.wrogowie=painting(new Image(),'wrogowie','assets/tatry/wrogowie.webp');
  }else if(TATRY){
    hills.dunajec=farView('tatry0');
    for(let i=1;i<7;i++)hills['widok'+i]=farView('tatry'+i);
    for(const n of ['gazda','wrogowie'])hills[n]=painting(new Image(),n,'assets/tatry/'+n+'.webp');
  }
  if(HIGH)for(const n of passage?['wrogowie','przedmioty']:TATRY?['przedmioty']:['widok0','widok1','widok2','widok3','grzbiet','wrogowie','przedmioty','pani']){
    hills[n]=n.startsWith('widok')?farView(n.replace('widok','poloniny')):painting(new Image(),n,'assets/poloniny/'+n+'.webp');
  }
  const ridgePanels=[
    ['widok0',-15,730,305],['widok1',730,1330,311,3],
    ['widok2',1330,1945,303,2],['widok3',1945,3295,286,3]
  ];
  // The nearest place, at most four tiles away, where a thing stands on one
  // level of solid ground instead of over a step's edge, and, given its
  // height and width, with no plank or rock across it. NaN when there is none.
  const flatSpots=new Map();
  function flatX(x,half,h=0,wide=half){
    const key=[x,half,h,wide].map(Math.round).join();
    if(flatSpots.has(key))return flatSpots.get(key);
    const flat=c=>{
      const row=surfaceRow(Math.floor(c/TS));
      for(let t=Math.floor((c-half)/TS);t<=Math.floor((c+half)/TS);t++)if(surfaceRow(t)!==row||T(t,row)!==1)return false;
      for(let t=Math.floor((c-wide)/TS);t<=Math.floor((c+wide)/TS);t++)
        for(let r=row-Math.ceil(h/TS);r<row;r++)if(T(t,r)===1||T(t,r)===2)return false;
      return true;
    };
    let best=NaN;
    for(let d=0;d<=64;d+=4){if(flat(x+d)){best=x+d;break}if(flat(x-d)){best=x-d;break}}
    flatSpots.set(key,best);
    return best;
  }
  function highSprite(sheet,i,x,by,size,dir=1,opacity=1,flash=false){
    if(!saltReady(sheet)||Math.abs(x-game.camX-W/2)>W/2+size)return;
    g.save();g.translate(snap(x),snap(by));g.scale(dir,1);
    g.globalAlpha=opacity;
    if(flash)g.filter='brightness(180%)';
    g.drawImage(sheet,i%4*384,(i>>2)*384,384,384,-size/2,-size*.984,size,size);
    g.restore();
  }
  function sourceBackdrop(cx,cy){
    const x=(cx+W/2)/TS;
    const borders=[0,32,123,281,394,520,637,720,807,866,LW];
    g.fillStyle='#283337';g.fillRect(0,0,W,H);
    roadPanorama(cx,cy,borders.slice(1).map((_,i)=>i?hills['szlak'+(i-1)]:hills.widok6),borders,
      [0,2,3,0,2,3,2,3,2],farRise);
    g.fillStyle='rgba(9,15,24,.23)';g.fillRect(0,0,W,H);
    drawValley(cx,cy);
    const time=save.time,wind=mountainWind();
    g.save();
    g.fillStyle=x<123?'#e1ebff':x>637?'#a1f9ff':'#ffce87';
    const count=x<123?Math.round(95-70*x/123):32;
    for(let j=0;j<count;j++){
      const drift=wind?-35*Math.cos(time*1.35):6*Math.sin(time+j);
      const px=((j*.6180339887%1*W-cx*.52+drift)%W+W)%W;
      const py=((j*.7548776662%1*H+(x>637?-1:1)*time*(10+j%16)-cy*.25)%H+H)%H;
      g.globalAlpha=.42+.26*Math.sin(j+time*2);
      g.fillRect(px,py,1+Math.abs(wind)/22,.9+j%3*.22);
    }
    g.restore();
  }
  function tatryBackdrop(cx,cy){
    const x=(cx+W/2)/TS,bounds=[0,81,171,290,400,518,650,LW];
    g.fillStyle='#282936';g.fillRect(0,0,W,H);
    roadPanorama(cx,cy,bounds.slice(1).map((_,i)=>hills[i?'widok'+i:'dunajec']),bounds,[3,0,0,0,0,0],farRise);
    g.fillStyle='rgba(12,15,28,.21)';g.fillRect(0,0,W,H);
    drawValley(cx,cy);
    if(Math.abs(x-530)<25){
      const sx=530.5*TS-cx,sy=27*TS-cy;
      g.save();
      g.strokeStyle='#c2ecff';g.lineWidth=.9;
      for(let i=0;i<3;i++){
        const t=(save.time*.55+i/3)%1;
        g.globalAlpha=1-t;
        g.beginPath();g.ellipse(sx,sy-2,2+t*19,1+t*3,0,0,Math.PI*2);g.stroke();
      }
      g.restore();
    }
    if(Math.abs(x-sealTile)<25){
      const sx=sealTile*TS-cx,sy=18*TS-cy;
      g.save();g.translate(sx,sy-5);
      const snow=g.createLinearGradient(0,-5,0,6);
      snow.addColorStop(0,'#e1e9fa');snow.addColorStop(1,'#667792');
      g.fillStyle=snow;
      g.beginPath();g.moveTo(-29,6);g.quadraticCurveTo(-15,-6,-6,-3);
      g.quadraticCurveTo(9,-9,30,6);g.fill();
      if(!save.sealFound){
        g.shadowColor='#ffad51';g.shadowBlur=8;
        g.beginPath();g.arc(0,0,10,Math.PI*.52,Math.PI*1.48);
        g.lineTo(-2,-4);g.lineTo(0,0);g.lineTo(-2,4);g.closePath();
        g.fillStyle='#871b12';g.fill();
        g.shadowBlur=0;g.strokeStyle='#e69351';g.lineWidth=.8;g.stroke();
        g.beginPath();g.moveTo(-1,-5);g.bezierCurveTo(-6,-4,-2,1,-6,3);g.lineTo(-1,3);g.stroke();
        g.fillStyle=snow;g.beginPath();g.moveTo(-16,6);g.quadraticCurveTo(-9,-2,12,6);g.fill();
      }
      g.restore();
    }
    // Flakes spread by the golden ratio: no two fall in the same column.
    const gust=mountainWind(),time=save.time;
    g.save();g.fillStyle='rgba(236,245,255,.62)';
    for(let i=0;i<95;i++){
      const drift=gust?-(52/1.35)*Math.cos(time*1.35):4*Math.sin(time);
      const x=((i*.6180339887%1*W-cx*.52+drift)%W+W)%W;
      const y=((i*.7548776662%1*H+time*(13+i%16)-cy*.25)%H+H)%H;
      g.fillRect(x,y,Math.sign(gust||1)*(1+Math.abs(gust)/28),.7+i%3*.23);
    }
    g.restore();
  }
  function highBackdrop(cx,cy){
    if(passage)return trailBackdrop(cx,cy);
    if(SOURCE)return sourceBackdrop(cx,cy);
    if(TATRY)return tatryBackdrop(cx,cy);
    g.fillStyle='#32201d';g.fillRect(0,0,W,H);
    roadPanorama(cx,cy,['widok0','widok1','widok2','widok3'].map(n=>hills[n]),[0,228,415,608,LW],[3,2,3],farRise);
    if(cx>7600&&saltReady(hills.grzbiet)){
      const w=590,off=Math.round((cx-7600)*.39),y=H-178;
      g.save();
      g.globalAlpha=.88*clamp((cx-7600)/900,0,1);
      for(let i=Math.floor(off/w);i*w<off+W;i++){
        g.save();
        g.translate(i*w-off+(i%2?w:0),y);
        g.scale(i%2?-1:1,1);
        g.drawImage(hills.grzbiet,0,0,w,198);
        g.restore();
      }
      g.restore();
    }
    const shade=g.createLinearGradient(0,0,0,H);
    shade.addColorStop(0,'rgba(20,14,24,.03)');shade.addColorStop(.8,'rgba(15,9,20,.36)');
    shade.addColorStop(1,'rgba(14,8,12,.72)');
    g.fillStyle=shade;g.fillRect(0,0,W,H);
    drawValley(cx,cy);
    g.save();g.translate(-cx,-cy);
    const art=hills.przedmioty;
    for(const [a,b] of paths){
      for(const [x,y] of [a,b])highSprite(art,8,x*TS+8,seat(x*TS+8,y*TS),52);
    }
    highSprite(art,8,498*TS,seat(498*TS,21*TS),55);
    if(!save.wax)highSprite(art,11,561*TS,seat(561*TS,18*TS),41);
    highSprite(art,game.state==='ostap'?ostapLines[game.menu][0]:0,172.1*TS,29*TS,70,-1);
    if(!save.bossDead&&cx>580*TS&&cx<640*TS){
      const a=clamp(1-Math.abs(cx/TS-611)/14,0,1);
      highSprite(hills.pani,0,632*TS,25*TS,73,-1,a*.82);
    }
    const wind=mountainWind();
    for(let i=Math.floor(cx/36)-1;i<=(cx+W+60)/36;i++){
      const x=i*36+Math.sin(i*53)*11,tx=Math.floor(x/TS);
      if(tx<3||tx>895)continue;
      const s=(tx<535?14:29)+8*Math.sin(i*23);
      highSprite(art,13,x+Math.sin(game.t*2+i)*1.5,surfaceRow(tx)*TS+3,s,wind<0?-1:1,.88);
    }
    g.restore();
    g.save();
    const t=game.t;
    for(let i=0;i<42;i++){
      const x=((i*117+Math.sin(t+i)*12+t*(12+i%9)-cx*.68)%(W+40)+W+40)%(W+40)-20;
      const y=(i*41+t*(i%13+7))%290-10;
      g.fillStyle=i%2?'#ffcd76':'#cc783b';g.globalAlpha=.35+.26*Math.sin(i+t);
      g.fillRect(x,y,1+Math.cos(i+t)*1.3,1.3);
    }
    g.restore();
  }
  function highFX(cx,cy){
    if(passage&&!save.trailSecret){
      const [x,y]=URNS[7];
      if(Math.abs(x*TS-cx-W/2)<W/2+40){
        echoIcon(5,g,x*TS+8,y*TS-58,38,35);
        addLight(x*TS+8,y*TS-54,52,1,'rgba(255,199,89,');
      }
    }
    if(SOURCE && Math.abs(613*TS-cx-W/2)<W){
      echoIcon(3,g,613*TS+8,32*TS-40,68,84);
      addLight(613*TS+8,32*TS-46,72,.95,'rgba(250,177,71,');
    }
    if(TATRY||passage)for(const [a,b] of paths)for(const [x,y] of [a,b])
      highSprite(hills.przedmioty,8,x*TS+8,seat(x*TS+8,y*TS),52);
    g.save();
    for(const r of roots){
      const k=r.t-r.delay,fade=clamp((.48-k)*6,0,1),side=Math.round(r.x)&1?1:-1;
      if(SOURCE){
        // painted crest only; the old drawn splash stays for a missing sheet
        const p=clamp(r.t/r.delay,0,1),out=clamp(1-k*3,0,1);
        if(k<0){
          vfx(ZAP,6,r.x,477,46+12*p,1,.6+1.4*p);
          addLight(r.x,470,30+30*p,.4+.6*p,'rgba(120,230,255,');
        }else addLight(r.x,448,70,out,'rgba(140,235,255,');
        if(k<0?vfx('odbicie',2,r.x,478,34+30*p,1,.6+1.2*p)
          :vfx('odbicie',3,r.x,434,64+34*Math.min(1,k*5),side,2.2*out,1,96))continue;
      }else if(k>=0&&TATRY&&vfx('gazda',0,r.x,(game.camY+486)/2,74,side,fade*1.8,1,486-game.camY)){
        vfx('gazda',2,r.x,468,96,1,fade*1.4);
        addLight(r.x,458,64,1,'rgba(120,196,255,');continue;
      }else if(k>=0&&!TATRY&&vfx('poloniny',2,r.x,456,60*(.7+.3*Math.min(1,k*8)),side,fade)){
        addLight(r.x,458,54,1,'rgba(255,193,51,');continue;
      }
      if(SOURCE){
        g.save();g.translate(r.x,480);
        const rise=k<0?0:Math.min(1,k*30);
        g.globalAlpha=k<0?.3+.65*r.t/r.delay:clamp((.48-k)*6,0,1);
        g.fillStyle='#6adeea';g.fillRect(-17,-3,34,3);
        g.strokeStyle='#ddffff';g.lineWidth=1.4;
        g.beginPath();g.ellipse(0,-3,15,k<0?2+5*r.t/r.delay:6,0,0,Math.PI*2);g.stroke();
        if(k>=0){
          const spray=g.createLinearGradient(0,0,0,-46);
          spray.addColorStop(0,'#228faace');spray.addColorStop(1,'#e1ffff');
          g.fillStyle=spray;
          for(let j=-3;j<=3;j++){
            const h=rise*(42+5*Math.sin(30*k+j*9));
            g.beginPath();g.moveTo(j*5-3,0);g.quadraticCurveTo(j*3,-h*.7,j*5,-h);
            g.lineTo(j*5+4,0);g.fill();g.fillRect(j*5,-h-4,2,2);
          }
        }
        g.restore();continue;
      }
      if(k<0&&vfx(ZAP,TATRY?1:6,r.x,477,TATRY?44:50,1,.5+1.3*r.t/r.delay))continue;
      if(k<0){
        g.fillStyle='rgba(255,201,97,.36)';g.fillRect(r.x-17,476,34,4);
        g.fillStyle='#fff0bb';g.fillRect(r.x-1,474+k*22,2,6-k*22);
      }else{
        if(TATRY){
          g.globalAlpha=clamp((.48-k)*6,0,1);
          g.beginPath();g.moveTo(r.x,480);
          for(let j=1;j<=20;j++)g.lineTo(r.x+Math.sin(j*31.73+j*j*2.7+r.x+Math.floor(k*14))*10,480-j*16);
          g.lineJoin='round';g.strokeStyle='#72b5ef48';g.lineWidth=8;g.stroke();
          g.strokeStyle='#99d8ffbb';g.lineWidth=3;g.stroke();
          g.strokeStyle='#e3faff';g.lineWidth=1.6;g.stroke();
          addLight(r.x,458,64,1,'rgba(120,196,255,');
          g.globalAlpha=1;continue;
        }
        highSprite(hills.przedmioty,13,r.x,480,63,1,clamp((.48-k)*6,0,1));
        addLight(r.x,458,54,1,'rgba(255,193,51,');
      }
    }
    g.restore();
  }
  // The atlas uses a common pivot, with extra space to the right for the lash.
  function drawBeskidMob(e){
    const row=ETYPES[e.type].row,x=e.x+e.w/2,y=e.y+e.h;
    const wind=e.state==='windup',strike=e.state==='strike',dive=e.state==='dive';
    const frame=wind?2:strike?3:Math.abs(e.vx)>1?Math.floor(e.anim*6)%2:0;
    const color=row===0?'#d18bff':row===1?'#ffc47a':'#9efaff';
    g.save();
    function ring(cx,by,r){
      g.beginPath();g.ellipse(cx,by-2,r,r*.18,0,0,Math.PI*2);
      g.strokeStyle=color;g.lineWidth=1.3;g.stroke();
    }
    if(dive){
      if(!vfx('dodatki',5,e.pool,y-4,(15+e.t*20)*2.6,1,1.4)){ring(e.pool,y,15+e.t*20);ring(e.pool,y,8+e.t*12);}
      addLight(e.pool,y-10,46,.8,'rgba(81,219,253,');
    }
    if(e.move==='curse'&&(wind||strike)){
      addLight(e.mark,e.floor-15,58,.8,'rgba(173,72,255,');
      // the witch's mark smoulders on the ground, the curse rises as a column
      const painted=strike?vfx('dodatki',4,e.mark,e.floor-30,72,1,1.6*clamp(1-e.t/.5,.35,1)):
        vfx('dodatki',3,e.mark,e.floor-11,74,1,.6+1.1*Math.min(1,e.t/.95));
      if(!painted){
        ring(e.mark,e.floor,30);ring(e.mark,e.floor,wind?29*(1-e.t/.95):28);
        if(strike){g.fillStyle='#bd62ff55';g.fillRect(e.mark-30,e.floor-49,60,49);}
      }
    }
    if(strike&&e.move==='lash'){
      g.save();g.translate(x,y-44);g.scale(e.dir,1);
      for(let j=0;j<3;j++)g.drawImage(hills.moby,1505,1100,291,80,31+j*29,-5,31,9);
      g.restore();
    }
    if(strike&&(e.move==='flock'||e.move==='wave')){
      for(const q of mobMissiles(e)){
        if(e.move==='flock')addLight(q.x,q.y,29,.75,'rgba(169,94,255,');
        g.save();g.translate(q.x,q.y);g.scale(e.dir,1);
        if(e.move==='wave')g.drawImage(hills.moby,1015,995,318,252,-22,-15,44,36);
        else g.drawImage(hills.moby,55+480*(Math.floor(e.t*10)%2),962,303,310,-18,-17,36,34);
        g.restore();
      }
    }
    if(e.state==='stun')stunMark(x,e.y-12);
    if(wind){
      addLight(x,y-40,50,.8,'rgba(255,228,170,');
      if(e.move==='flock')ring(x,y-83,13);
    }
    g.translate(x,y);g.scale(e.dir,1);
    g.globalAlpha=e.arrive>0?.55:dive?Math.max(.15,1-e.t*2):1;
    if(e.flash>0)g.filter='brightness(180%)';
    const scale=(e.h+9)/290;
    g.drawImage(hills.moby,480*frame,320*row,480,320,-210*scale,-312*scale,480*scale,320*scale);
    g.restore();
  }
  function highEnemy(e){
    if(gem[e.type]&&ready(gem[e.type]))return drawGem(e);
    if(passage&&e.type===(pieniny?'wypalony':'weglarz')){
      const im=hills[pieniny?'topielica':'chorzysta'];
      if(ready(im)){
        const frame=e.flash>0||e.state==='stagger'?3:e.state==='strike'?2:e.state==='windup'?1:0;
        const x=e.x+e.w/2,y=e.y+e.h,w=im.naturalWidth/2,h=im.naturalHeight/2;
        const size=pieniny?69:75,dy=e.state==='chase'?Math.sin(e.anim*14)*1.6:0;
        g.save();g.translate(x,y+dy);g.scale(-e.dir,1);
        g.globalAlpha=e.arrive>0?.55:1;
        g.drawImage(im,frame%2*w,(frame>>1)*h,w,h,-size*w/h/2,-size,size*w/h,size);
        g.restore();
        if(frame===1)addLight(x,y-38,65,1,pieniny?'rgba(130,234,255,':'rgba(255,155,44,');
        return;
      }
    }
    if(ETYPES[e.type].row!=null&&saltReady(hills.moby))return drawBeskidMob(e);
    const fly=e.type==='bladnik',giant=e.type==='czuhajster',x=e.x+e.w/2,y=e.y+e.h;
    const row=giant?3:e.type==='niawka'?2:e.type==='wypalony'?1:0;
    const i=fly?4+Math.floor(e.anim*6)%4:4*row+(TATRY?(e.state==='windup'?1:e.state==='strike'?2:e.flash>0?3:0):e.state==='windup'?2:e.state==='strike'?3:Math.floor(e.anim*5)%2);
    highSprite(fly?hills.przedmioty:hills.wrogowie,i,x,y,fly?39:giant?115:row===0?82:78,e.dir,e.arrive>0?.55:1,e.flash>0);
    if(e.state==='windup'||e.state==='charge'){
      addLight(x,y-22,53,1,giant?'rgba(255,49,32,':'rgba(255,178,53,');
    }
    if(giant&&e.hp<e.maxHp){g.fillStyle='#35110e';g.fillRect(x-29,y-99,58,3);g.fillStyle='#e2aa58';g.fillRect(x-29,y-99,58*e.hp/e.maxHp,2)}
  }
  // The reflection winds up longer than the other mountain bosses and then holds still, glowing.
  const reflWarn=b=>b.move==='grass'?1:b.phase===2?.82:.95;
  function paintReflection(b){
    if(!saltReady(heroImg))return;
    const x=b.x+b.w/2,t=b.t,second=b.phase===2;
    const pose=(start,count,duration)=>start+Math.min(count-1,Math.floor(t*count/duration));
    let frame=Math.floor(t*5)%8;
    switch(b.state){
      case 'intro':frame=pose(128,8,1.85);break;
      case 'phase':frame=pose(96,8,1.85);break;
      case 'pursue':frame=16+Math.floor(t*16)%16;break;
      case 'warn':frame=b.move==='grass'?pose(128,4,.6):pose(b.move==='rush'?112:80,4,reflWarn(b)*.55);break;
      case 'strike':frame=b.move==='grass'?pose(132,4,.29):b.move==='rush'?pose(116,2,.48):pose(84,2,.29);break;
      case 'recover':frame=backstep(b,.5)?31-Math.floor(t*12)%16:b.move==='grass'?7:pose(b.move==='rush'?118:86,2,.42);break;
      case 'stun':frame=pose(120,4,.5);break;
      case 'dying':frame=pose(136,8,1.6);break;
    }
    const alpha=b.state==='dying'?clamp(2.6-t,0,1):.9;
    g.save();g.translate(x,481);g.scale(1.64,1.64);
    g.filter='grayscale(1) sepia(.7) hue-rotate(135deg) saturate(2)';
    if(second&&b.state==='strike')drawHero(frame,-12*b.dir,0,b.dir,0,.26);
    drawHero(frame,0,0,b.dir,b.flash>0?.8:0,alpha);
    g.restore();
    addLight(x,435,86,alpha*(second?.9:.5),'rgba(71,220,235,');
    if(b.state==='warn'){
      const k=clamp(t/reflWarn(b),0,1);
      // a soft glow grows around the reflection while it winds up
      addLight(x,440,60+40*k,.35+.75*k,b.move==='grass'?'rgba(120,230,255,':'rgba(255,236,170,');
    }
    mountainCuts(b,x,'odbicie',[0,1.5],[1,1.3]);
    if(b.state==='phase'){
      const k=clamp(t/1.85,0,1);
      vfx('odbicie',2,x,478,60+170*k,1,1.6*(1-k));
    }
  }
  // The cut of a mountain boss in front, the rush behind: [effect, strength].
  function mountainCuts(b,x,sheet,cut,rush){
    const a=b.state==='strike'?1:b.state==='recover'&&b.t<.25?1-b.t/.25:0;
    if(!a)return;
    if(b.move==='sweep')
      vfx(sheet,cut[0],x+b.dir*42,428,102,b.dir,a*cut[1],b.state==='strike'?.3+.7*clamp(b.t/.2,0,1):1);
    if(b.move==='rush')vfx(sheet,rush[0],x-b.dir*52,446,124,b.dir,a*rush[1]);
  }
  function paintLady(b){
    if(SOURCE)return paintReflection(b);
    if(!TATRY&&sheetReady('pani'))return paintPani(b);
    if(TATRY&&sheetReady('gazda'))return paintGazdaNew(b);
    const t=b.t,x=b.x+b.w/2,storm=b.phase===2;
    let i=0;
    switch(b.state){
      case 'intro':i=t<.8?0:4;break;
      case 'pursue':i=Math.floor(t*6)%4;break;
      case 'warn':i=b.move==='grass'?4:b.move==='rush'?10:5;break;
      case 'strike':i=b.move==='rush'?11:b.move==='grass'?7:6;break;
      case 'phase':i=8+Math.floor(t*6)%3;break;
      case 'recover':i=t<.4?7:13;break;
      case 'stun':i=t<.3?12:14;break;
      case 'dying':i=Math.min(15,12+Math.floor(t*2.5));break;
    }
    const by=i===11?462:480;
    highSprite(TATRY?hills.gazda:hills.pani,i,x-(!TATRY&&i<8?13:0)*b.dir,TATRY?480:by,128,b.dir,b.state==='dying'?clamp((2.6-t)*1.5,0,1):1,b.flash>0);
    if(storm||b.state==='warn')addLight(x,431,97,.86,'rgba(255,193,73,');
    if(storm&&b.state!=='dying'){
      g.save();g.fillStyle='#efc071';
      for(let j=0;j<20;j++){
        const a=j*7+game.t*5;
        g.globalAlpha=.55+.3*Math.cos(a);
        g.fillRect(x+Math.sin(a)*(44+j),475-(j*37+game.t*65)%100,3,1);
      }
      g.restore();
    }
    if(TATRY)mountainCuts(b,x,'gazda',[1,1.6],[3,1.4]);
    else mountainCuts(b,x,'poloniny',[1,1],[0,1]);
    if(b.state==='phase'){
      const k=clamp(t/1.85,0,1);
      if(TATRY)vfx('gazda',2,x,470,80+140*k,1,1.5*(1-k));
      else vfx('poloniny',3,x,426,76,1,Math.sin(Math.PI*k));
    }
  }
  const forestViews=WOOD&&!HIGH?[0,1,2,3,4,3].map(i=>farView('knieja'+i)):[];
  function forestBackdrop(cx,cy){
    const center=(cx+W/2)/TS,m=UX/TS;
    g.fillStyle='#192623';g.fillRect(0,0,W,H);
    // the mine mouth, birches, the bog, the clearing, the belfry, the heart of the wood
    roadPanorama(cx,cy,forestViews,[0,80,180,370,490,630,LW],[3,2,3,2,3],farRise);
    const deep=clamp((center-460)/95,0,1)*clamp((640-center)/50,0,1);
    g.fillStyle='rgba(8,24,22,'+(.15+deep*.18)+')';g.fillRect(0,0,W,H);
    drawValley(cx,cy);
    g.save();g.translate(-cx,-cy);
    if(namedOak&&Math.abs(center-oakX/TS)<25+m)
      g.drawImage(namedOak,oakX-104,27*TS-302,208,312);
    if(center>165-m&&center<379+m){
      const water=g.createLinearGradient(0,465,0,518);
      water.addColorStop(0,'rgba(77,114,95,0)');water.addColorStop(.4,'#405950');water.addColorStop(1,'#101d1c');
      g.fillStyle=water;g.fillRect(180*TS,465,184*TS,56);
      const r=mulberry32(609);
      if(!waterSheen(3,180*TS,476,184*TS,40,{alpha:.9,speed:3,mist:.3}))for(let j=0;j<390;j++){
        g.fillStyle='rgba(183,218,191,'+r()*.4+')';
        g.fillRect(187*TS+r()*170*TS+Math.cos(j+game.t)*3,485+r()*26,3+r()*25,.65);
      }
    }
    g.restore();
    for(let i=0;i<32;i++){
      const x=((i*97-cx*.73+game.t*5)%(W+30)+W+30)%(W+30);
      const y=68+i*29%165+Math.sin(game.t+i)*8;
      g.fillStyle='rgba(255,230,149,'+(.36+.31*Math.sin(i+game.t*1.6))+')';
      g.fillRect(x,y,1.1,1.1);
    }
  }
  const paths=passage?[[158,281,pieniny?'Ścieżka nad nurtem':'Furta zamkowa'],[464,619,pieniny?'Perć pod szczytem':'Korytarz pod sadem']].map(([a,b,n])=>[[a,surfaceRow(a)],[b,surfaceRow(b)],n,'Otwórz skrót']):SOURCE?[[[189,32],[276,33],'Grobla przez torfowisko','Otwórz skrót'],
    [[584,35],[678,25],'Ścieżka flisaków','Otwórz skrót']]:TATRY?[[[245,21],[303,24],'Skrót pod Nosalem','Otwórz skrót'],[[408,24],[491,21],'Ścieżka juhasów','Otwórz skrót']]:HIGH?[[[189,27],[349,25],'Ścieżka węglarzy','Otwórz ścieżkę'],[[410,25],[608,22],'Jar pasterzy','Otwórz przejście']]:[
    [[168,26],[353,19],'Drabina bartników','Opuść drabinę'],
    [[385,26],[582,24],'Pień nad jarem','Zwolnij zaczep']
  ];
  let roots=[],swarms=[],tolls=new Set();
  function nearPass(){
    for(const [i,[start,end]] of paths.entries()){
      for(const [side,[x,y]] of [start,end].entries()){
        if((side||save.paths[i])&&Math.abs(pcx()-x*TS-8)<19&&Math.abs(player.y+PH-y*TS)<3)return {i,side};
      }
    }
  }
  function mountainWind(){
    if(passage)return 0;
    const x=pcx()/TS;
    if(SOURCE)return !gathering&&x>311&&x<510?Math.sin(save.time*1.35)*48:0;
    if(TATRY)return !gathering&&((x>171&&x<260)||(x>400&&x<510)||(x>650&&x<800))?Math.sin(save.time*1.35)*52:0;
    return x>605&&x<790&&!gathering?Math.sin(save.time*1.35)*54:0;
  }
  const sealTile=467;
  const ostapLines=[
    [1,'Poznaję cię. Jakub, zamkowy Kat.','Ludzie wołali na ciebie Mrokowid. Ino ty już siebie nie pamiętasz.'],
    [1,'Maciej co jesień palił tu ze mną węgiel.','Był ci jak brat. Jako jedyny wpuszczał Kata pod swój dach.'],
    [2,'Zimą spłonął klasztor. Ludzie zginęli.','A kiedy rozgrzebali popiół, brakowało relikwii.'],
    [2,'Przyszli tu po Macieja. Powiedzieli, że to on podpalił.','Nawet nie pytali, gdzie był tamtej nocy.'],
    [3,'Na wyroku widziałem klasztorną pieczęć.','Pękła na pół. Zostało tylko pół dzwonu.'],
    [1,'Drugą połowę znajdziesz za przełęczą, pod śniegiem.','Idź za głosem dzwonu. I nie daj zgasnąć gromnicy.']
  ];
  const atLake=()=>TATRY&&!SOURCE&&!echoRoom&&player.onGround&&pAlive()&&
    Math.abs(pcx()/TS-530.5)<2&&player.y+PH===27*TS;
  const cottageX=712*TS+8;
  function atCottage(){
    return SOURCE&&player.onGround&&pAlive()&&player.y+PH===surfaceRow(712)*TS&&
      Math.abs(pcx()-(cottageX-20))<=22;
  }
  function highAction(){
    if(atCottage())return game.knock>0?'':'Zapukaj';
    if(passage){
      const [x,y]=URNS[7];
      return !save.trailSecret&&player.onGround&&pAlive()&&Math.abs(pcx()-x*TS-8)<23&&player.y+PH===y*TS?
        (pieniny?'Rozwiąż węzeł':'Odczytaj napis na skale'):'';
    }
    if(atLake())return 'Spójrz w wodę';
    if(SOURCE&&player.onGround&&pAlive()&&Math.abs(pcx()/TS-613.5)<1.5&&player.y+PH===32*TS)return 'Podcienia · wspomnienie';
    if(TATRY)return !SOURCE&&!save.sealFound&&player.onGround&&pAlive()&&!echoRoom&&
      Math.abs(pcx()/TS-sealTile)<1.6&&player.y+PH===18*TS?'Wydobądź pieczęć ze śniegu':'';
    if(!player.onGround||!pAlive()||echoRoom)return '';
    const x=pcx()/TS,y=(player.y+PH)/TS;
    if(Math.abs(x-170.5)<1.35&&y===29)return 'Porozmawiaj z Ostapem';
    if(Math.abs(x-498)<1.6&&y===21&&!save.peace)return 'Ukołysz Czuhajstra';
    if(Math.abs(x-561)<1.6&&y===18&&!save.wax)return 'Zapal watrę';
    return '';
  }
  function highStep(dt){
    const p=player;
    if(game.knock>0){
      game.knock-=dt;
      if(game.knock<=0)banner('Nikt nie otworzył.');
    }
    if(SOURCE&&!practice&&!save.eighthFlame&&pAlive()&&!gathering&&pcx()>=433*TS&&pcx()<=452*TS){
      enterPassage(5);return;
    }
    if(passage&&!save.bossDead&&pAlive()&&pcx()>=849*TS&&!gathering){
      enterPassage(pieniny?4:3);return;
    }
    if(game.bossActive)p.x=SOURCE?clamp(p.x,807*TS,862*TS-p.w):Math.max(807*TS,p.x);
    if(pAlive()&&p.onGround&&game.state==='play'&&(pressed.interact||pressed.up)){
      const pass=nearPass();
      if(pass){
        const {i,side}=pass,[start,end,label]=paths[i];
        if(!save.paths[i]){
          save.paths[i]=true;writeSave();sfx.bell();banner(label,'Skrót otwarty w obu kierunkach');
        }else{
          const [x,y]=side?start:end;
          p.x=x*TS;p.y=y*TS-PH;p.vx=p.vy=0;p.lastSafe={x:p.x,y:p.y};
          snapCamera();game.fade=1;sfx.menu();
        }
      }else if(atCottage()){
        if(!(game.knock>0)){
          for(let i=0;i<3;i++)tone(114,.14,'sine',.2,.55,i*.28);
          game.knock=.56+.14+2;
          save.knocked=true;writeSave();
        }
      }else if(highAction()){
        if(passage){
          save.trailSecret=true;gainAsh(180,pcx(),p.y-12);writeSave();sfx.bell();
          banner(pieniny?'Węzeł na linie':'Litery w wapieniu',pieniny?'„Za każdego, kto nie wysiadł, wiążę jeden”.':'„Tato, dziś już napiszę sam”.');
          return;
        }
        if(SOURCE){
          const market={player,enemies,boss,projs,hazards,corpses};
          enterMarketMemory(3,market);
          return;
        }
        if(atLake())return openVision('szafot');
        if(TATRY){
          save.sealFound=true;writeSave();sfx.bell();
          banner('Druga połowa pieczęci','Ten sam dzwon. Pęknięcie pasuje do wosku z Łańcuta.');
        }else if(pcx()<200*TS){
          game.state='ostap';game.menu=0;sfx.menu();
        }else if(pcx()<520*TS){
          save.peace=true;
          for(const e of enemies)if(e.type==='czuhajster')e.alive=false;
          sfx.bell();banner('Cisza w jarze','Czuhajster odszedł w buczynę.');writeSave();
        }else{
          save.wax=true;p.flasks=maxFlasks();sfx.heal();banner('Watra pasterzy','Odzyskano wszystkie gromnice');writeSave();
        }
      }
    }
    for(const r of roots){
      r.t+=dt;
      if(!r.hit&&r.t>r.delay&&r.t<r.delay+.32&&aabb({x:r.x-17,y:435,w:34,h:45},p))
        r.hit=hitPlayer(r.damage||24,r.x,false);
    }
    roots=roots.filter(r=>r.t<r.delay+.48);
  }
  // Positions shared by rendering and collision. Attacks end with their caster.
  function mobMissiles(e){
    const x=e.x+e.w/2,y=e.y+e.h;
    if(e.move==='wave'){
      const wx=x+e.dir*(16+e.t*205);
      if(e.waveEnded)return [];
      return [{x:wx,y:y-14,w:32,h:28}];
    }
    const birds=[];
    for(const delay of [0,.3]){
      const t=e.t-delay;
      if(t<0||t>1.18)continue;
      const u=Math.min(1,t/.75);
      birds.push({x:x+(e.mark-x)*t/.75,y:y-80+(e.floor-y+54)*u-28*Math.sin(Math.PI*u),w:23,h:16});
    }
    return birds;
  }
  function beskidWalker(e,dt){
    if(walkerCommon(e,dt))return;
    const row=ETYPES[e.type].row,x=e.x+e.w/2,y=e.y+e.h;
    function change(state){e.state=state;e.t=0;e.vx=0}
    if(e.state==='chase'){
      e.dir=dirTo(e);
      if(!pAlive()||(!e.bound&&(distX(e)>300||distY(e)>98))){change('patrol');return}
      const reach=[192,119,188][row];
      if(e.cd<=0&&distX(e)<reach&&distY(e)<(row===0?90:48)){
        e.move=row===0?(e.combo++%2?'flock':'curse'):row===1?'lash':'wave';
        e.mark=pcx();e.floor=surfaceRow(Math.floor(e.mark/TS))*TS;
        change('windup');sfx.rise();
      }else e.vx=distX(e)>reach*.58&&groundAhead(e)&&!wallAhead(e)?e.dir*(row===1?52:32):0;
    }else if(e.state==='windup'){
      if(e.t<[.95,.74,.8][row])return;
      change('strike');e.atkHit=false;e.waveEnded=false;
      if(row===1)sfx.swingE();else sfx.bell();
    }else if(e.state==='strike'){
      if(e.move==='wave'&&surfaceRow(Math.floor((x+e.dir*(16+e.t*205))/TS))*TS!==y)e.waveEnded=true;
      if(e.move==='lash'){
        e.atk={...front(e,108,24,e.h-53),dmg:27,parry:true};
      }else if(e.move==='curse'){
        if(!e.atkHit&&aabb({x:e.mark-30,y:e.floor-49,w:60,h:49},player)){
          const hit=hitPlayer(12,x,false);
          if(hit==='hit'){player.curse=4;float(pcx(),player.y-8,'KLĄTWA','#e6acff')}
          e.atkHit=!!hit;
        }
      }else if(!e.atkHit){
        for(const q of mobMissiles(e)){
          if(!aabb({x:q.x-q.w/2,y:q.y-q.h/2,w:q.w,h:q.h},player))continue;
          if(hitPlayer(row===0?18:22,x,false)){e.atkHit=true;break}
        }
      }
      if(e.t<({curse:.26,flock:1.48,lash:.24,wave:1.08})[e.move])return;
      if(row===2){
        // Pick a second spring on the same terrace, inside the current seal.
        const tx=Math.floor(e.hx/TS);
        const pools=[];
        for(let i=tx-11;i<=tx+11;i++){
          if(e.bound&&(i<=gathering.left||i>=gathering.right-1))continue;
          if(surfaceRow(i)*TS===y&&surfaceRow(i+1)*TS===y)pools.push((i+1)*TS);
        }
        e.pool=pools.reduce((best,p)=>Math.abs(p-x)>Math.abs(best-x)?p:best,x);
        change('dive');
      }else change('recover');
    }else if(e.state==='dive'&&e.t>.55){
      e.x=e.pool-e.w/2;e.dir=dirTo(e);change('recover');
      emit(e.pool,y,16,{colors:GHOST,spread:48,vy:-70,life:.45,grav:180});
    }else if(e.state==='recover'&&e.t>.7){
      e.cd=.55;change('chase');
    }
  }
  // Foes painted with Nano Banana (art_src/moby, tools/pakuj_moby.py), two or
  // three for each land. Sixteen frames each: 1-2 rest, 3-6 walk, then three
  // moves on frames 7-9, 10-12 and 13-14 (slots a, b, c), 15 hit, 16 death.
  const GEM_TYPES=new Set(['krukarz','halabardnik','rusalka','zbojnik','planetnik','skalnik','juhas',
    'dziad','owczarz','wilkolak','skarbnik','posag','poludnica','pokutnik','wodnik']);
  const MOBY=window.GROMNICA_MOBY||{};
  const GEM_LAND=passage?(pieniny?['rusalka','zbojnik']:['krukarz','halabardnik']):SOURCE?['wodnik','juhas']:
    TATRY?['planetnik','skalnik','juhas']:HIGH?['dziad','owczarz']:WOOD?['wilkolak']:SALT?['skarbnik','posag']:['poludnica','pokutnik'];
  // their blows grow with the road: gentler in the first lands, harder by the source
  const GEM_TIER=passage?1:SOURCE?1.1:TATRY?1.05:HIGH?1:WOOD?.95:SALT?.9:.85;
  const gem={};
  if(castleRoom<0)for(const n of GEM_LAND)
    if(MOBY[n]){gem[n]=new Image();gem[n].src='assets/moby/'+n+'.webp'}
  // how tall the first frame stands, from the feet to the top, in world units
  const GEM_TALL={krukarz:58,halabardnik:76,rusalka:62,zbojnik:62,planetnik:66,skalnik:84,juhas:62,dziad:56,
    owczarz:60,wilkolak:50,skarbnik:54,posag:74,poludnica:62,pokutnik:84,wodnik:54};
  const GEM_WIND={peck:.45,leap:.5,crow:.75,chop:.8,thrust:.6,sweep:.7,lash:.65,grasp:.5,scream:.85,cuts:.42,pounce:.5};
  const GEM_REST={peck:.5,leap:.6,crow:.6,chop:1,thrust:.65,sweep:.7,lash:.6,grasp:.6,scream:.8,cuts:.7,pounce:.7};
  const GEM_GLOW={krukarz:'rgba(255,178,53,',halabardnik:'rgba(255,150,70,',rusalka:'rgba(130,234,255,',zbojnik:'rgba(190,214,220,',
    planetnik:'rgba(200,225,255,',skalnik:'rgba(255,140,60,',juhas:'rgba(170,225,255,',dziad:'rgba(220,205,180,',
    owczarz:'rgba(255,140,40,',wilkolak:'rgba(255,90,60,',skarbnik:'rgba(255,215,120,',posag:'rgba(235,240,255,',
    poludnica:'rgba(255,220,140,',pokutnik:'rgba(255,200,90,',wodnik:'rgba(120,220,200,'};
  // walking speed and the distance each keeps from the pilgrim
  const GEM_WALK={krukarz:[58,30],halabardnik:[36,44],rusalka:[46,56],zbojnik:[96,30],planetnik:[50,60],skalnik:[28,40],
    juhas:[40,46],dziad:[30,40],owczarz:[42,60],wilkolak:[105,30],skarbnik:[40,36],posag:[32,44],poludnica:[56,44],
    pokutnik:[30,44],wodnik:[38,60]};
  // The moves of the newer foes. slot: which frames; at: distance it is used
  // at; kind: hit (a blow in front, off = its top above the feet, gap = how
  // far in front it starts), dash, ring (around itself), shot, spikes, sink
  // (under the ground and up beside the pilgrim), buff (rage or armour).
  const GEM_MOVES={
    planetnik:{rope:{slot:'a',at:[0,104],wind:.55,rest:.6,kind:'hit',w:100,h:16,off:46,dmg:18,parry:true,dur:.3},
      hail:{slot:'b',at:[60,230],wind:.6,rest:.6,kind:'shot',shot:'hail',speed:170,dmg:15,parry:true},
      storm:{slot:'c',at:[30,96],wind:.8,rest:.8,kind:'hit',w:34,h:80,off:80,gap:40,dmg:22,parry:false,dur:.35,bolt:true}},
    skalnik:{smash:{slot:'a',at:[0,58],wind:.85,rest:1,kind:'hit',w:60,h:50,off:50,dmg:30,parry:false,dur:.3,quake:3},
      roll:{slot:'b',at:[72,210],wind:.6,rest:.8,kind:'dash',speed:230,dur:.8,h:40,dmg:24,parry:false},
      stomp:{slot:'c',at:[0,90],wind:.7,rest:.8,kind:'ring',r:84,h:16,dmg:18,parry:false,dur:.3,quake:4}},
    juhas:{hook:{slot:'a',at:[0,84],wind:.55,rest:.6,kind:'hit',w:80,h:18,off:44,dmg:20,parry:true,dur:.28},
      slide:{slot:'b',at:[64,170],wind:.5,rest:.7,kind:'dash',speed:210,dur:.45,h:18,dmg:18,parry:false},
      frost:{slot:'c',at:[30,100],wind:.7,rest:.8,kind:'hit',w:96,h:26,off:50,dmg:18,parry:false,dur:.5}},
    dziad:{staff:{slot:'a',at:[0,60],wind:.6,rest:.7,kind:'hit',w:58,h:30,off:50,dmg:18,parry:true,dur:.25},
      ash:{slot:'b',at:[30,92],wind:.55,rest:.7,kind:'hit',w:82,h:34,off:54,dmg:12,parry:false,dur:.4},
      dirge:{slot:'c',at:[0,70],wind:.8,rest:.9,kind:'ring',r:64,dmg:15,parry:false,dur:.55}},
    owczarz:{crook:{slot:'a',at:[50,118],wind:.55,rest:.65,kind:'hit',w:112,h:16,off:44,dmg:15,parry:true,dur:.25,pull:true},
      fire:{slot:'b',at:[0,92],wind:.6,rest:.7,kind:'hit',w:92,h:18,off:18,dmg:22,parry:false,dur:.35},
      horn:{slot:'c',at:[0,150],wind:.75,rest:.8,kind:'hit',w:150,h:50,off:56,dmg:6,parry:false,dur:.4}},
    wilkolak:{claws:{slot:'a',at:[0,52],wind:.4,rest:.55,kind:'twice',w:48,h:34,off:46,dmg:15,parry:true},
      spring:{slot:'b',at:[70,170],wind:.5,rest:.7,kind:'jump',vy:-250,dmg:24,parry:false},
      howl:{slot:'c',at:[0,400],wind:.6,rest:.4,kind:'buff',rage:4,every:4}},
    skarbnik:{pick:{slot:'a',at:[0,58],wind:.65,rest:.8,kind:'hit',w:56,h:40,off:50,dmg:24,parry:true,dur:.25,quake:2},
      lantern:{slot:'b',at:[20,100],wind:.6,rest:.7,kind:'hit',w:96,h:40,off:58,dmg:10,parry:false,dur:.3,glare:true},
      sink:{slot:'c',at:[90,260],wind:.3,rest:.5,kind:'sink',r:40,dmg:18,parry:false}},
    posag:{blade:{slot:'a',at:[0,64],wind:.8,rest:.9,kind:'hit',w:66,h:56,off:58,dmg:28,parry:true,dur:.3,quake:3},
      charge:{slot:'b',at:[72,200],wind:.6,rest:.8,kind:'dash',speed:240,dur:.55,dmg:22,parry:true},
      spikes:{slot:'c',at:[40,140],wind:.7,rest:.8,kind:'spikes',reach:130,dmg:20,parry:false}},
    poludnica:{sickle:{slot:'a',at:[0,70],wind:.5,rest:.6,kind:'hit',w:70,h:30,off:46,dmg:20,parry:true,dur:.26},
      rush:{slot:'b',at:[80,200],wind:.45,rest:.65,kind:'dash',speed:280,dur:.32,dmg:18,parry:true},
      heat:{slot:'c',at:[0,62],wind:.7,rest:.8,kind:'ring',r:62,dmg:15,parry:false,dur:.45}},
    pokutnik:{crossdown:{slot:'a',at:[0,66],wind:.8,rest:.9,kind:'hit',w:70,h:60,off:62,dmg:28,parry:true,dur:.3,quake:3},
      crosswide:{slot:'b',at:[0,84],wind:.7,rest:.8,kind:'hit',w:84,h:22,off:34,dmg:24,parry:true,dur:.3},
      penance:{slot:'c',at:[0,400],wind:.9,rest:.3,kind:'buff',armor:6,every:3}},
    wodnik:{net:{slot:'a',at:[40,120],wind:.6,rest:.7,kind:'hit',w:118,h:40,off:50,dmg:12,parry:true,dur:.3},
      spit:{slot:'b',at:[60,220],wind:.55,rest:.6,kind:'shot',shot:'water',speed:210,dmg:14,parry:true},
      dive:{slot:'c',at:[90,260],wind:.3,rest:.5,kind:'sink',r:40,dmg:18,parry:false}}
  };
  const gemMove=e=>GEM_MOVES[e.type]?.[e.move];
  // Warning glow. While a foe winds up, light rises from the ground under it:
  // yellow when the blow can be parried, red when the only answer is to get away.
  const WARN_COL={parry:'rgba(255,205,70,',flee:'rgba(235,40,28,'};
  const WALK_PARRY={peck:1,leap:1,crow:1,chop:1,thrust:1,lash:1,grasp:1,cuts:1};
  const BOSS_PARRY={wdowa:['claws','veil','vanish','blades','lunge','shards'],leszy:['slam','combo','log'],
    pani:['cut','air','rush','thrust','sickle'],gazda:['cuts','triple','charge','throw'],strzyga:['claws','flurry']};
  function bossParry(b){
    const m=b.move,has=k=>BOSS_PARRY[k].includes(m);
    if(SOURCE)return m!=='grass';
    if(TATRY)return GAZDA_MOVES[m]?has('gazda'):m!=='grass';
    if(HIGH)return PANI_MOVES[m]?has('pani'):m!=='grass';
    if(WOOD)return LESZY_MOVES[m]?has('leszy'):true;
    if(SALT)return WDOWA_MOVES[m]?has('wdowa'):true;
    return SOUL_MOVES[m]?has('strzyga'):true;
  }
  // true or false while the foe winds up, undefined otherwise
  function warnParry(e){
    if(e.state!=='windup'&&e.state!=='warn'&&e.state!=='charge')return;
    if(e===boss)return bossParry(e);
    if(GEM_MOVES[e.type])return !!gemMove(e)?.parry;
    if(GEM_TYPES.has(e.type))return !!WALK_PARRY[e.move];
    if(e.type==='czuhajster'||e.type==='wozak')return false;
    if(e.type==='bies')return e.move==='swipe';
    if(e.type==='dama')return false;
    return true;
  }
  // A soft halo behind the foe, rising from its feet and fading into the scene on every side.
  function underGlow(x,floor,w,parry,k,h=w*2.2){
    const col=parry?WARN_COL.parry:WARN_COL.flee,a=.2+.42*clamp(k,0,1);
    const cy=floor-h*.32,r=Math.max(h*.78,w*1.4+26),sx=Math.min(1,(w*1.5+40)/r);
    g.save();g.globalCompositeOperation='screen';
    g.translate(x,cy);g.scale(sx,1);
    const gr=g.createRadialGradient(0,h*.18,0,0,0,r);
    [[0,1],[.25,.78],[.5,.42],[.75,.14],[1,0]].forEach(([t,m])=>gr.addColorStop(t,col+(a*m).toFixed(3)+')'));
    g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
    g.restore();
  }
  function warnGlow(e){
    if(!e||(e.alive===false))return;
    const parry=warnParry(e);
    if(parry===undefined)return;
    const wind=e===boss?.9:gemMove(e)?.wind||.7;
    underGlow(e.x+e.w/2,e.y+e.h,e.w,parry,e.t/wind,e.h);
  }
  function gemPick(e,d){
    const n=e.combo=(e.combo||0)+1;
    switch(e.type){
      case 'krukarz':return d<42?'peck':d<120&&n%3?'leap':d<210?'crow':null;
      case 'halabardnik':return d<54?(n%2?'chop':'sweep'):d<98?'thrust':null;
      case 'rusalka':return d<40?(n%2?'grasp':'scream'):d<102?'lash':null;
      case 'zbojnik':return d<50?'cuts':d>66&&d<150?'pounce':null;
    }
    const all=GEM_MOVES[e.type];
    if(!all)return null;
    const fit=Object.keys(all).filter(k=>{
      const m=all[k];
      if(m.kind==='buff')return n%m.every===0&&!(e.rage>0)&&!(e.armor>0)&&d<200;
      return d>=m.at[0]&&d<m.at[1];
    });
    // the only move that reaches is not used twice running: it steps closer instead
    const buff=fit.find(k=>all[k].kind==='buff');
    if(buff)return e.last=buff;
    const pick=fit.length?fit[n%fit.length]:null;
    if(fit.length===1&&pick===e.last){e.last=null;return null}
    return e.last=pick;
  }
  // shots fly on by themselves once let go: the crow, hail, a jet of water
  function shotStep(e,dt){
    const c=e.shot;
    if(!c)return;
    c.t+=dt;c.x+=c.dir*c.speed*dt;
    const y=c.y+(c.kind==='crow'?Math.sin(c.t*9)*3:c.kind==='hail'?c.t*c.t*40:0);
    if(c.kind==='water'&&Math.random()<.5)emit(c.x,y,1,{colors:['#9fe3dc','#5fb0a8'],spread:10,vy:10,life:.35,grav:200});
    if(c.t>1.5||T(Math.floor(c.x/TS),Math.floor(y/TS))===1){e.shot=null;return}
    if(aabb({x:c.x-9,y:y-7,w:18,h:14},player)){
      const r=hitPlayer(Math.round(c.dmg),c.x-c.dir*20,true);
      if(r){
        e.shot=null;
        if(r==='parry'){parryFx();emit(c.x,y,10,{colors:c.kind==='crow'?['#151318','#3b3640','#7a7078']:['#e8f6ff','#9fd0e8','#ffffff'],spread:50,vy:-30,life:.8,grav:120})}
      }
    }
  }
  // a place on firm ground beside the pilgrim, behind him if it can be
  function besidePilgrim(e){
    const px=player.x+player.w/2,feet=player.y+player.h;
    for(const side of [-player.dir,player.dir]){
      const x=px+side*46,col=Math.floor(x/TS),row=Math.floor((feet+2)/TS);
      if(e.bound&&gathering&&(x<gathering.left*TS+12||x>gathering.right*TS-12))continue;
      if(T(col,row)===1&&T(col,row-1)!==1&&T(col,row-3)!==1)return {x:x-e.w/2,y:feet-e.h,dir:-side};
    }
    return null;
  }
  function gemStrike(e,dt,M,x,free){
    const t=e.t,dmg=M.dmg*GEM_TIER;
    switch(M.kind){
      case 'hit':{
        if(t<M.dur){
          const box=front(e,M.w,M.h,e.h-M.off);
          if(M.gap)box.x+=e.dir*M.gap;
          e.atk={...box,dmg,parry:M.parry,pull:M.pull};
        }else e.atk=null;
        return t>M.dur+.05;
      }
      case 'twice':
        if(t<.16)e.atk={...front(e,M.w,M.h,e.h-M.off),dmg,parry:M.parry};
        else if(t<.3){if(e.atk){e.atk=null;e.atkHit=false;e.dir=dirTo(e);sfx.swingE()}}
        else if(t<.46)e.atk={...front(e,M.w+6,M.h+6,e.h-M.off-6),dmg,parry:M.parry};
        else e.atk=null;
        return t>.5;
      case 'dash':{
        const go=t<M.dur&&free;
        e.vx=go?e.dir*M.speed:0;
        const h=M.h||e.h;
        e.atk=go?{x:e.x-4,y:e.y+e.h-h,w:e.w+8,h,dmg,parry:M.parry}:null;
        if(go&&Math.random()<.5)emit(x-e.dir*8,e.y+e.h-2,1,{colors:['#c9bba6','#8a7f72'],spread:16,vy:-20,life:.4,grav:80});
        return t>M.dur+.08;
      }
      case 'ring':{
        const h=M.h||e.h+10;
        e.atk=t<M.dur?{x:x-M.r,y:e.y+e.h-h,w:M.r*2,h,dmg,parry:false}:null;
        return t>M.dur+.05;
      }
      case 'jump':
        if(!e.landed){
          if(e.onGround&&t>.12){
            e.landed=t;e.vx=0;shake(3);
            emit(x+e.dir*20,e.y+e.h-2,14,{colors:['#c9bba6','#8a7f72','#5c544c'],spread:60,vy:-50,life:.6,grav:160});
          }else if(t>1.2)e.landed=t;
          e.atk=e.onGround?null:{...front(e,26,30,e.h-40),dmg:dmg*.8,parry:true};
          return false;
        }
        e.atk=t-e.landed<.18?{...front(e,46,26,e.h-26),dmg,parry:false}:null;
        return t>e.landed+.25;
      case 'shot':return t>.3;
      case 'spikes':{
        const k=clamp(t/.5,0,1),sx=x+e.dir*(24+k*M.reach);
        e.atk=t<.55?{x:sx-13,y:e.y+e.h-24,w:26,h:24,dmg,parry:false}:null;
        if(t<.5&&Math.random()<.6)emit(sx,e.y+e.h-4,1,{colors:['#f4f8ff','#cfd8e6','#ffffff'],spread:20,vy:-60,life:.45,grav:200});
        return t>.6;
      }
      case 'sink':{
        e.atk=null;
        if(t<.45)return false;
        if(t<.85){
          if(!e.hidden){e.hidden=true;emit(x,e.y+e.h-2,14,{colors:e.type==='wodnik'?['#9fe3dc','#5fb0a8','#e8fffb']:['#f4f8ff','#cfd8e6','#a9b3c2'],spread:40,vy:-50,life:.6,grav:160})}
          if(t>.6&&!e.moved){
            e.moved=true;
            const to=besidePilgrim(e);
            if(to){e.x=to.x;e.y=to.y;e.dir=to.dir}
          }
          return false;
        }
        if(e.hidden){
          e.hidden=false;sfx.rise();shake(2);
          emit(e.x+e.w/2,e.y+e.h-2,18,{colors:e.type==='wodnik'?['#9fe3dc','#5fb0a8','#e8fffb']:['#f4f8ff','#cfd8e6','#a9b3c2'],spread:60,vy:-90,life:.7,grav:200});
        }
        e.atk=t<1.05?{x:e.x+e.w/2-M.r,y:e.y+10,w:M.r*2,h:e.h-10,dmg,parry:false}:null;
        return t>1.15;
      }
      case 'buff':
        e.atk=null;
        if(t<dt*1.5){
          if(M.rage)e.rage=M.rage;
          if(M.armor){e.armor=M.armor;glints.push({x,y:e.y+10,s:6,col:'#ffd98a'})}
          emit(x,e.y+e.h*.4,16,{colors:M.rage?['#ff7a50','#ffd0a0']:['#ffe6a0','#ffcc55','#fff6d8'],spread:50,vy:-40,life:.7,grav:40,glow:true});
        }
        return t>.6;
    }
    return true;
  }
  function gemWalker(e,dt){
    shotStep(e,dt);
    if(e.rage>0)e.rage-=dt;
    if(e.armor>0)e.armor-=dt;
    if(walkerCommon(e,dt)){e.hidden=false;return}
    const x=e.x+e.w/2,d=distX(e),free=groundAhead(e)&&!wallAhead(e);
    const change=s=>{e.state=s;e.t=0;e.atk=null};
    const M=gemMove(e);
    if(e.state==='chase'){
      e.dir=dirTo(e);
      if(!pAlive()||(!e.bound&&(d>300||distY(e)>90))){e.state='patrol';return}
      if(e.cd<=0){
        const move=gemPick(e,d),N=GEM_MOVES[e.type]?.[move];
        const reachY=move==='crow'||N?.kind==='shot'||N?.kind==='sink'?80:N?.kind==='buff'?200:46;
        if(move&&distY(e)<reachY){e.move=move;e.vx=0;change('windup');sfx.rise();return}
      }
      const [speed,keep]=GEM_WALK[e.type];
      e.vx=d>keep&&free?e.dir*speed*(e.rage>0?1.45:1):0;
      return;
    }
    if(e.state==='windup'){
      e.vx=0;
      if(e.t<.25)e.dir=dirTo(e);
      if(e.t<(M?M.wind:GEM_WIND[e.move]))return;
      change('strike');e.atkHit=false;e.landed=false;e.moved=false;
      const m=e.move;
      if(M){
        if(M.kind==='jump'){e.vy=M.vy;e.vx=e.dir*Math.min(200,d*2.3);e.onGround=false;sfx.swingE()}
        else if(M.kind==='shot'){
          e.shot={x:x+e.dir*22,y:clamp(player.y+player.h*.4,e.y+8,e.y+e.h-12),dir:e.dir,t:0,speed:M.speed,dmg:M.dmg*GEM_TIER,kind:M.shot};
          sfx.swingE();
        }else if(M.kind==='ring'||M.kind==='buff'||M.glare||M.bolt)sfx.bell();
        else if(M.kind!=='sink')sfx.swingE();
        if(M.quake)shake(M.quake);
        if(M.glare){addLight(x+e.dir*30,e.y+e.h-50,140,1,GEM_GLOW.skarbnik);glints.push({x:x+e.dir*22,y:e.y+e.h-50,s:10,col:'#fff1c0'})}
        if(M.bolt){shake(4);game.flash=Math.max(game.flash,.18)}
        return;
      }
      if(m==='leap'||m==='pounce'){
        e.vy=m==='leap'?-185:-230;e.vx=e.dir*Math.min(m==='leap'?165:180,d*2.3);e.onGround=false;sfx.swingE();
      }else if(m==='crow'){
        e.shot={x:x+e.dir*18,y:clamp(player.y+player.h*.4,e.y,e.y+e.h-12),dir:e.dir,t:0,speed:185,dmg:16,kind:'crow'};sfx.bell();
      }else if(m==='scream'){
        sfx.bell();emit(x,e.y+e.h-30,22,{colors:['#d9f6ff','#9fdcef','#ffffff'],spread:120,vy:-30,life:.5,grav:60});
      }else sfx.swingE();
      if(m==='chop')shake(2);
      return;
    }
    if(e.state==='strike'){
      if(M){
        if(gemStrike(e,dt,M,x,free)){e.vx=0;e.hidden=false;change('recover')}
        return;
      }
      const t=e.t,m=e.move;
      let end=.25;
      switch(m){
        case 'peck':e.vx=t<.1?e.dir*60:0;e.atk={...front(e,36,26,e.h-40),dmg:19,parry:true};end=.22;break;
        case 'leap':
          e.atk=e.onGround&&t>.12?null:{...front(e,22,30,e.h-36),dmg:21,parry:true};
          if((e.onGround&&t>.12)||t>1.2){e.vx=0;change('recover')}
          return;
        case 'crow':end=.3;break;
        case 'chop':
          e.atk=t<.2?{...front(e,66,58,e.h-58),dmg:30,parry:true}:null;
          if(t<dt*1.5)emit(x+e.dir*50,e.y+e.h-2,12,{colors:['#c9bba6','#8a7f72','#5c544c'],spread:50,vy:-40,life:.6,grav:160});
          end=.3;break;
        case 'thrust':e.vx=t<.15&&free?e.dir*110:0;e.atk={...front(e,96,14,e.h-42),dmg:24,parry:true};end=.25;break;
        case 'sweep':e.atk={...front(e,78,14,e.h-14),dmg:22,parry:false};end=.26;break;
        case 'lash':e.atk=t>.08?{...front(e,104,16,e.h-46),dmg:20,parry:true}:null;end=.3;break;
        case 'grasp':e.vx=t<.18&&free?e.dir*190:0;e.atk={...front(e,30,30,e.h-44),dmg:18,parry:true};end=.26;break;
        case 'scream':e.atk={x:x-50,y:e.y-10,w:100,h:e.h+10,dmg:16,parry:false};end=.35;break;
        case 'cuts':
          if(t<.18)e.atk={...front(e,50,34,e.h-44),dmg:17,parry:true};
          else if(t<.36){if(e.atk){e.atk=null;e.atkHit=false;e.dir=dirTo(e);sfx.swingE()}}
          else e.atk={...front(e,54,40,e.h-50),dmg:17,parry:true};
          end=.54;break;
        case 'pounce':
          if(!e.landed){
            if(e.onGround&&t>.12){
              e.landed=t;e.vx=0;shake(3);
              emit(x+e.dir*20,e.y+e.h-2,14,{colors:['#c9bba6','#8a7f72','#5c544c'],spread:60,vy:-50,life:.6,grav:160});
            }else if(t>1.2)e.landed=t;
            e.atk=null;return;
          }
          e.atk=t-e.landed<.18?{...front(e,46,26,e.h-26),dmg:27,parry:false}:null;
          end=e.landed+.25;break;
      }
      if(t>end){e.vx=0;change('recover')}
      return;
    }
    if(e.state==='recover'){
      e.vx=0;
      if(e.t>(M?M.rest:GEM_REST[e.move])){e.cd=e.rage>0?.2:.5;change('chase')}
    }
  }
  const GEM_SLOT={a:[6,7,8],b:[9,10,11],c:[12,13,13]};
  function gemFrame(e){
    const t=e.t,m=e.move,st=e.state,M=gemMove(e);
    if(e.flash>0||st==='stagger'||st==='stun')return 14;
    if(M&&(st==='windup'||st==='strike'||st==='recover')){
      const [w,s,after]=GEM_SLOT[M.slot];
      if(st==='windup')return w;
      if(st==='strike'){
        if(M.kind==='twice')return t<.16?s:t<.3?after:s;
        if(M.kind==='jump')return e.landed?after:s;
        if(M.kind==='sink')return t<.45?w:s;
        if(M.kind==='dash')return t<M.dur?s:after;
        return s;
      }
      if(t<.3)return after;
    }else{
      if(st==='windup')return {peck:6,leap:9,crow:12,chop:6,thrust:9,sweep:12,lash:6,grasp:9,scream:12,cuts:6,pounce:10}[m];
      if(st==='strike')switch(m){
        case 'lash':return t<.12?7:8;
        case 'cuts':return t<.18?7:t<.36?8:9;
        case 'pounce':return e.landed?12:11;
        default:return {peck:7,leap:10,crow:13,chop:7,thrust:10,sweep:13,grasp:10,scream:13}[m];
      }
      if(st==='recover'){
        const after={peck:8,leap:11,crow:13,chop:8,thrust:11,sweep:13,lash:8,grasp:11,scream:13,cuts:9,pounce:13}[m];
        if(t<(m==='chop'?.7:.3))return after;
      }
    }
    if(Math.abs(e.vx)>4&&e.onGround)return 2+Math.floor(e.anim*(e.type==='zbojnik'||e.type==='wilkolak'?10:7))%4;
    return Math.floor(e.anim*2.2)%2;
  }
  function paintGem(type,f,x,y,dir,alpha,flash){
    const im=gem[type],m=MOBY[type];
    if(!im||!ready(im))return false;
    const k=GEM_TALL[type]/m.stand;
    g.save();g.translate(x,y);g.scale(dir,1);
    g.globalAlpha=alpha;
    if(flash)g.filter='brightness(180%)';
    g.drawImage(im,f%4*m.cw,(f>>2)*m.ch,m.cw,m.ch,-m.axis*k,-m.ground*k,m.cw*k,m.ch*k);
    g.restore();
    return true;
  }
  const GEM_RING={skalnik:'#c9bba6',dziad:'#d8d0c4',poludnica:'#ffd98a'};
  // painted effects of the common foes (art_src/ZLECENIE_EFEKTY_WROGOW_GEMINI.md)
  const ZAP='wrogowie_zapowiedzi',SWI='wrogowie_swiatla',MAT='wrogowie_materia';
  function drawGem(e){
    const x=e.x+e.w/2,M=gemMove(e);
    const float=e.type==='rusalka'?-3-1.5*Math.sin(game.t*3+e.hx):e.type==='planetnik'?-5-2*Math.sin(game.t*2.4+e.hx):0;
    const y=e.y+e.h+float;
    if(e.state==='windup'){
      addLight(x,y-30,55,.9,GEM_GLOW[e.type]);
      if(M?.bolt){
        // where the bolt will fall
        const bx=x+e.dir*(e.w/2+M.gap+M.w/2),k=clamp(e.t/M.wind,0,1);
        if(!vfx(ZAP,1,bx,e.y+e.h-3,30+16*k,1,.5+k)){
          g.save();g.globalAlpha=.25+.5*k;g.fillStyle='#d8ecff';
          g.beginPath();g.ellipse(bx,e.y+e.h-1,10+8*k,2.5,0,0,Math.PI*2);g.fill();g.restore();
        }
        addLight(bx,e.y+e.h-6,30+30*k,.6*k,GEM_GLOW.planetnik);
      }
    }
    if(e.state==='strike'&&e.move==='scream'){
      const r=20+e.t*90;
      if(!vfx(SWI,7,x+e.dir*(10+e.t*40),y-28,50+e.t*160,e.dir,clamp(1-e.t/.35,0,1)*1.6)){
        g.save();g.globalAlpha=clamp(1-e.t/.35,0,1)*.8;g.strokeStyle='#cdefff';g.lineWidth=2;
        g.beginPath();g.ellipse(x,y-28,r,r*.7,0,0,Math.PI*2);g.stroke();g.restore();
      }
      addLight(x,y-28,70,.8,GEM_GLOW.rusalka);
    }
    if(e.state==='strike'&&M?.kind==='ring'){
      const k=clamp(e.t/M.dur,0,1),r=M.r*(.3+.7*k);
      const art=e.type==='skalnik'?vfx(MAT,3,x,e.y+e.h-14,r*1.6,1,1-k):
        vfx(SWI,e.type==='poludnica'?2:3,x,e.y+e.h-6,r*2.2,1,(1-k)*1.8);
      if(!art){
      g.save();g.globalAlpha=(1-k)*.8;g.strokeStyle=GEM_RING[e.type]||'#ffffff';g.lineWidth=2;
      g.beginPath();g.ellipse(x,M.h?e.y+e.h-3:y-e.h/2,r,M.h?r*.18:r*.75,0,0,Math.PI*2);g.stroke();g.restore();
      }
      addLight(x,y-20,r+20,.6*(1-k),GEM_GLOW[e.type]);
    }
    if(e.state==='strike'&&M?.bolt&&e.t<M.dur){
      const bx=x+e.dir*(e.w/2+M.gap+M.w/2);
      addLight(bx,e.y+e.h-40,110,1-e.t/M.dur,GEM_GLOW.planetnik);
    }
    if(e.state==='strike'&&M?.kind==='spikes'){
      // salt crystals left along the ground, crumbling away
      const reach=clamp(e.t/.5,0,1)*M.reach;
      let salt=vfx(MAT,1,x+e.dir*24,e.y+e.h-9,22,e.dir,clamp(1.2-e.t,0,1));
      if(salt)for(let s=46;s<24+reach;s+=22)
        vfx(MAT,1,x+e.dir*s,e.y+e.h-9-((s*7)%5),20+((s*7)%9),e.dir,clamp(1.2-e.t,0,1));
      else{
      g.save();g.globalAlpha=clamp(1.2-e.t,0,1);g.fillStyle='#e8eef8';g.strokeStyle='#9aa6b8';g.lineWidth=.8;
      for(let s=24;s<24+reach;s+=13){
        const sx=x+e.dir*s,hh=10+((s*7)%9);
        g.beginPath();g.moveTo(sx-5,e.y+e.h);g.lineTo(sx+e.dir*2,e.y+e.h-hh);g.lineTo(sx+5,e.y+e.h);g.closePath();g.fill();g.stroke();
      }
      g.restore();
      }
    }
    if(e.state==='strike'&&M){
      const k=clamp(e.t/(M.dur||.4),0,1);
      if(M.glare)vfx(SWI,4,x+e.dir*52,y-46,104,e.dir,1.4*(1-k*.6));
      if(e.type==='juhas'&&e.move==='frost')vfx(SWI,6,x+e.dir*52,y-20,100,e.dir,1.4*(1-k*.5));
      if(e.type==='juhas'&&e.move==='slide')vfx(MAT,8,x-e.dir*34,y-8,84,e.dir,1-k*.5);
      if(e.type==='skalnik'&&e.move==='roll')vfx(MAT,7,x-e.dir*40,y-10,96,e.dir,1-k*.4);
      if(e.type==='owczarz'&&e.move==='horn')vfx(SWI,7,x+e.dir*(40+k*50),y-30,110,e.dir,1.5*(1-k));
      if(e.type==='owczarz'&&e.move==='fire')vfx(SWI,8,x+e.dir*55,y-12,96,e.dir,1.5*(1-k*.5));
    }
    if(e.armor>0){
      vfx(SWI,5,x,y-e.h/2-6,e.h*.8,1,.9*Math.min(1,e.armor));
      addLight(x,y-30,40,.5*Math.min(1,e.armor),GEM_GLOW.pokutnik);
      if(Math.random()<.15)glints.push({x:x+rand(-10,10),y:y-rand(10,60),s:3,col:'#ffd98a'});
    }
    if(e.rage>0&&Math.random()<.2)emit(x+rand(-8,8),y-40,1,{colors:['#ff7a50','#ffb080'],spread:6,vy:-20,life:.4,grav:0});
    if(e.hidden){
      // only the ripple of salt or water shows where it went down
      if(!vfx(MAT,e.type==='wodnik'?5:6,x,e.y+e.h-3,34+5*Math.sin(game.t*8),1,.85)){
      g.save();g.globalAlpha=.5;g.strokeStyle=e.type==='wodnik'?'#9fe3dc':'#e8eef8';g.lineWidth=1.2;
      g.beginPath();g.ellipse(x,e.y+e.h-1,12+4*Math.sin(game.t*8),2.5,0,0,Math.PI*2);g.stroke();g.restore();
      }
    }else paintGem(e.type,gemFrame(e),x,y,e.dir,e.arrive>0?.55:1,e.flash>0);
    const c=e.shot;
    if(c){
      const cy=c.y+(c.kind==='crow'?Math.sin(c.t*9)*3:c.kind==='hail'?c.t*c.t*40:0);
      const host=c.kind==='crow'?'krukarz':c.kind==='hail'?'planetnik':null,part=host&&MOBY[host]?.extra[0];
      if(part&&ready(gem[host])){
        const k=GEM_TALL[host]/MOBY[host].stand*(c.kind==='crow'?.8:1);
        g.save();g.translate(c.x,cy);g.scale(c.dir,1);
        if(c.kind==='hail')g.rotate(c.t*8);
        g.drawImage(gem[host],part[0],part[1],part[2],part[3],-part[2]*k/2,-part[3]*k/2,part[2]*k,part[3]*k);
        g.restore();
        if(c.kind==='hail')addLight(c.x,cy,18,.5,GEM_GLOW.planetnik);
      }else if(c.kind==='water'&&vfx(MAT,4,c.x-c.dir*8,cy,34,c.dir,1)){
      }else if(c.kind==='water'){
        g.save();g.fillStyle='rgba(150,225,215,.85)';
        g.beginPath();g.ellipse(c.x,cy,7,3.5,0,0,Math.PI*2);g.fill();
        g.globalAlpha=.4;g.beginPath();g.ellipse(c.x-c.dir*8,cy,9,2.5,0,0,Math.PI*2);g.fill();g.restore();
      }
    }
    if(e.state==='stun')stunMark(x,e.y-12);
  }
  function highWalker(e,dt){
    if(GEM_TYPES.has(e.type))return gemWalker(e,dt);
    if(ETYPES[e.type].row!=null)return beskidWalker(e,dt);
    if(e.type==='niawka'){woodWalker(e,dt);return}
    if(walkerCommon(e,dt))return;
    const giant=e.type==='czuhajster',fast=e.type==='wypalony',chorus=passage&&!pieniny&&e.type==='weglarz',
      drowned=passage&&pieniny&&fast,reach=giant?76:fast?34:chorus?82:65;
    if(e.state==='chase'){
      e.dir=dirTo(e);
      if(!pAlive()||(!e.bound&&distX(e)>300)||distY(e)>87){e.state='patrol';return}
      if(e.cd<=0&&distX(e)<reach+(fast?64:13)&&distY(e)<50){
        e.vx=e.t=0;e.state='windup';sfx.rise();
      }else e.vx=groundAhead(e)&&!wallAhead(e)&&distX(e)>reach*.65?e.dir*(fast?99:giant?66:46):0;
    }else if(e.state==='windup'){
      if(e.t<.23)e.dir=dirTo(e);
      if(e.t>(drowned?.61:chorus?.89:fast?.45:giant?.94:.72)){
        e.t=0;e.state='strike';e.atkHit=false;sfx.swingE();
        if(giant)shake(3);
      }
    }else if(e.state==='strike'){
      e.vx=fast&&groundAhead(e)&&!wallAhead(e)?e.dir*(drowned?290:235):0;
      e.atk={...front(e,reach,giant?55:38,e.h-(giant?55:38)),dmg:giant?34:fast?19:26,parry:!giant};
      if(e.t>(fast?.34:.24)&&!(e.type==='weglarz'&&!chorus&&again(e,80,.3,.4))){e.vx=e.t=0;e.state='recover'}
    }else if(e.state==='recover'&&e.t>.8){e.cd=.4;e.state='chase'}
  }
  function ladyStep(b,dt){
    b.t+=b.state==='recover'?dt*(TATRY||SOURCE?HASTE:1.1):dt;b.flash=Math.max(0,b.flash-dt);
    function change(state){b.state=state;b.atk=null;b.t=0;b.atkHit=false}
    const storm=b.phase===2;
    const fresh=!TATRY&&!SOURCE&&sheetReady('pani'),gazda=TATRY&&sheetReady('gazda');
    if(fresh){bossRest(b);paniSickle(b,dt)}
    if(gazda){bossRest(b);gazdaBits(b,dt)}
    if(b.state==='dormant'){
      if(pcx()>814*TS&&player.onGround&&pAlive()){
        game.bossActive=true;b.round=0;sfx.bell();change('intro');
        if(SOURCE)banner('Odbicie Kata','Ten, który pamięta',true);
        else if(TATRY)banner('Opętany Gazda','Ten, który wiąże chmury',true);
        else banner('Pani Połonin','Ta, której wiatr niesie imię',true);
      }
      return;
    }
    if(b.state==='dying'){
      roots=[];b.sickle=b.axe=b.hail=b.waves=null;
      if(b.t>2.6)finishBoss();
      return;
    }
    if(!storm&&b.hp<=b.maxHp/2){
      b.phase=2;b.round=0;roots=[];change('phase');shake(4);sfx.bell();
      if(SOURCE&&!practice&&!save.heardTwice){
        save.heardTwice=b.speaks=true;writeSave();
        banner('','„Ile razy jeszcze powiesz sobie, że nie miałeś wyboru?”');
        game.banner.hold=true;
      }else if(SOURCE)banner('Drugi brzeg','Fala wraca ku środkowi. Przeskocz ją.');
      else if(TATRY)banner('Pękło niebo','Omiń jasne pola. Sparuj szarżę.');
      else banner('Siedem wiatrów','Przeskocz falę traw. Sparuj szarżę.');
      return;
    }
    if(b.state==='intro'||b.state==='phase'){
      if(b.t>1.85){
        // the first meeting waits for the line to be read, later attempts start at once
        if(SOURCE&&b.state==='intro'&&!practice&&!save.heard){
          save.heard=b.speaks=true;writeSave();
          banner('','„To twoje pismo, Kacie. Czyja ręka dopisała moje imię?”');
          game.banner.hold=true;
        }
        if(!b.speaks||b.t>=5.2){
          if(b.speaks)game.banner=null;
          b.speaks=false;change('pursue');
        }
      }
      return;
    }
    if(b.state==='stun'){
      b.stun-=dt;
      if(b.stun<=0){b.riposte=false;change('pursue')}
      return;
    }
    if(handOver(b,fresh||gazda,'pursue'))return;
    if(fresh)return paniFight(b,dt);
    if(gazda)return gazdaFight(b,dt);
    if(b.state==='pursue'){
      b.dir=dirTo(b);
      if(distX(b)>59)b.x+=b.dir*(storm?112:98)*dt;
      if((distX(b)<67&&b.t>.22)||b.t>1.4){
        b.move=SOURCE?['sweep','grass','rush',storm?'grass':'sweep'][b.round++%4]:TATRY?['grass','rush','sweep',storm?'grass':'rush'][b.round++%4]:b.round++%3===1?'grass':storm||distX(b)>75?'rush':'sweep';
        change('warn');sfx.rise();
      }
    }else if(b.state==='warn'){
      if(b.t<.36)b.dir=dirTo(b);
      if(b.t>(SOURCE?reflWarn(b):b.move==='grass'?.85:storm?.63:.76)){
        change('strike');
        if(b.move==='grass'){
          const target=pcx();
          if(SOURCE){
            // In phase two the outer crests break first, closing on the marked center.
            for(let j=-4;j<=4;j++){
              const x=target+j*34;
              if(x>807*TS&&x<896*TS)roots.push({x,t:0,delay:.62+.13*(storm?4-Math.abs(j):Math.abs(j)),damage:20});
            }
          }else for(let j=storm?-3:-1;j<=(storm?3:1);j++)
            roots.push({x:target+j*(TATRY?76:51),t:0,delay:.72+Math.abs(j)*.105});
          sfx.bell();
        }else sfx.swingE();
      }
    }else if(b.state==='strike'){
      if(b.move!=='grass'){
        const rush=b.move==='rush';
        if(rush)b.x=clamp(b.x+b.dir*(storm?(SOURCE?340:388):305)*dt,807*TS,(SOURCE?862:896)*TS-b.w);
        b.atk={...front(b,rush?43:70,49,b.h-52),dmg:SOURCE?(rush?27:23):TATRY?(rush?31:26):rush?25:21,parry:true};
        checkEnemyAttack(b);
        if(b.state==='stun')return;
      }
      if(b.t>(b.move==='rush'?.48:.29))change('recover');
    }else if(b.state==='recover'){
      b.x=clamp(b.x+backstep(b,.5)*dt,807*TS,(SOURCE?862:896)*TS-b.w);
      if(b.t>(b.move==='grass'?1.55:storm?.85:1.04))change('pursue');
    }
  }
  function forestStep(dt){
    const p=player,tx=pcx()/TS,feet=p.y+PH;
    if(game.bossActive)p.x=Math.max(630*TS,p.x);
    if(pAlive()&&p.onGround&&game.state==='play'){
      if(atOak()&&(pressed.up||pressed.interact)){
        if(!save.oakRead){save.oakRead=true;writeSave()}
        tone(220,1.8,'sine',.065,.5);
        banner('Maciej',save.thirdFlame?'„Zostawiłem ci maskę. Ty mnie tylko imię na wyroku”.':'„Znam te litery. Tak stawiam je tylko ja”.');
      }
      const pass=nearPass();
      if(pass&&(pressed.up||pressed.interact)&&!nearShrine()){
        const {i,side}=pass,[start,end,label]=paths[i];
        if(!save.paths[i]){
          save.paths[i]=true;writeSave();sfx.bell();banner(label,'Skrót otwarty w obu kierunkach');
        }else{
          const [x,y]=side?start:end;
          p.x=x*TS;p.y=y*TS-PH;p.vx=p.vy=0;p.lastSafe={x:p.x,y:p.y};
          snapCamera();game.fade=1;sfx.menu();
        }
      }
      if(!save.loop && tx>=130&&tx<143){
        save.loop=true;writeSave();
        if(feet>24*TS){
          p.x=114*TS;p.vx=0;snapCamera();game.fade=.85;sfx.bell();
          banner('Znów te same brzozy','Błądnik odwrócił szlak. Idź za płomieniem.');
        }else banner('Brzezina ustępuje','Płomień nie kłamie.');
      }
      if(tx>=279&&tx<283&&feet===16*TS&&!save.wax&&p.flasks<maxFlasks()){
        p.flasks++;save.wax=true;sfx.pick();banner('Wosk bartników','Odzyskano jedną gromnicę');writeSave();
      }
      if(tx>180&&tx<360&&feet<=20*TS){
        const id=Math.floor(tx/23);
        if(!tolls.has(id)){
          tolls.add(id);sfx.bell();
          for(const e of enemies)if(e.type==='bartnik'&&Math.abs(e.x-p.x)<250)e.state='chase';
        }
      }
    }
    for(const u of [424,434,451,458]){
      if(Math.abs(tx-u)>18)continue;
      const t=(save.time+u*.36)%3.7;
      if(t<dt)roots.push({x:u*TS,y:29*TS,t:0,delay:.95,damage:18});
    }
    for(const r of roots){
      r.t+=dt;
      if(!r.hit&&r.t>r.delay&&r.t<r.delay+.42&&aabb({x:r.x-19,y:r.y-34,w:38,h:34},p))
        r.hit=hitPlayer(r.damage,r.x,false);
    }
    roots=roots.filter(r=>r.t<r.delay+.65);
    for(const s of swarms){
      s.t+=dt;
      // Track height only until the player gets behind the swarm.
      if(s.t<1.6&&s.dir*(pcx()-s.x)>0)s.y+=clamp(p.y+23-s.y,-62*dt,62*dt);
      s.x+=s.dir*126*dt;
      if(!s.hit&&aabb({x:s.x-15,y:s.y-10,w:30,h:20},p))s.hit=hitPlayer(17,s.x,false);
    }
    swarms=swarms.filter(s=>s.t<2.25&&!s.hit&&!solidAt(s.x,s.y));
  }
  function woodWalker(e,dt){
    if(walkerCommon(e,dt))return;
    const bee=e.type==='bartnik',d=distX(e);
    if(e.state==='chase'){
      e.dir=dirTo(e);
      if(!pAlive()||(!e.bound&&d>275)||distY(e)>86){e.state='patrol';return}
      const leap=!bee&&d>63&&d<122&&groundAhead(e)&&!wallAhead(e);
      if(d<(bee?170:122)&&distY(e)<(bee?52:46)&&e.cd<=0&&(bee||leap||d<=63)){
        e.move=bee?'swarm':leap?'leap':'swipe';
        e.vx=e.t=0;e.state='windup';sfx.rise();
      }else e.vx=groundAhead(e)&&!wallAhead(e)&&d>(bee?55:23)?(bee?36:78)*e.dir:0;
    }else if(e.state==='windup'){
      if(e.t<.26)e.dir=dirTo(e);
      if(e.t<(bee?.93:e.move==='leap'?.72:.51))return;
      e.t=0;e.state='strike';e.atkHit=false;sfx.swingE();
      if(e.move==='leap')e.vy=-197;
      if(bee)swarms.push({x:e.x+10+e.dir*14,y:e.y+23,t:0,dir:e.dir});
    }else if(e.state==='strike'){
      if(!bee){
        e.vx=e.move==='leap'?e.dir*214:groundAhead(e)&&!wallAhead(e)?e.dir*150:0;
        e.atk={...front(e,39,32,14),dmg:24,parry:true};
      }
      if(e.t>(e.move==='leap'?.4:.29)){e.t=e.vx=0;e.state='recover';e.atk=null}
    }else if(e.state==='recover'){
      if(!bee&&e.t>.18&&e.t<.59){
        e.dir=dirTo(e);
        e.vx=groundAhead(e)&&!wallAhead(e)&&d>41?e.dir*50:0;
      }else e.vx=0;
      if(e.t>.75){e.cd=bee?1.35:.52;e.state='chase'}
    }
  }
  // Leszy and the Lady of the Meadows from Gemini: four sheets of 16 frames each,
  // one action in each row (art_src/ZLECENIE_BOSSY_GEMINI.md). The old fights stay
  // as a fallback while the sheets load.
  const SHEETS=['1a','1b','2a','2b'],sheetArt={};
  // a big sheet is unpacked only when first drawn, which stalls the fight for a few
  // frames (about 50 ms per sheet on a PC, more on a phone), so unpack it once on load (one pixel at full scale: a shrunken draw does not do it)
  const warmCut=document.createElement('canvas');warmCut.width=warmCut.height=2;
  function warmUp(im){
    const draw=()=>{try{warmCut.getContext('2d').drawImage(im,0,0,1,1,0,0,1,1)}catch(e){}};
    im.addEventListener('load',()=>im.decode?im.decode().then(draw,draw):draw(),{once:true});
  }
  function sheetLoad(p){
    for(const s of SHEETS){const n=p+'_'+s;if(MOBY[n]){sheetArt[n]=new Image();warmUp(sheetArt[n]);sheetArt[n].src='assets/moby/'+n+'.webp'}}
  }
  if(WOOD&&!passage)sheetLoad('leszy');
  if(HIGH&&!TATRY&&!SOURCE&&!passage)sheetLoad('pani');
  if(SALT)sheetLoad('wdowa');
  if(TATRY)sheetLoad('gazda');
  const sheetReady=p=>SHEETS.every(s=>sheetArt[p+'_'+s]&&ready(sheetArt[p+'_'+s]));
  // tall: the first frame of sheet 1a, in world units; every sheet of a boss keeps that scale
  function paintSheet(p,tall,cel,x,y,dir,alpha,flash){
    const n=p+'_'+SHEETS[cel[0]],im=sheetArt[n],m=MOBY[n],s=MOBY[p+'_1a'],f=cel[1];
    if(!im||!ready(im))return false;
    const k=tall/(s.stand/s.scale)/m.scale;
    g.save();g.translate(x,y);g.scale(dir,1);g.globalAlpha=alpha;
    g.drawImage(im,f%4*m.cw,(f>>2)*m.ch,m.cw,m.ch,-m.axis*k,-m.ground*k,m.cw*k,m.ch*k);
    // hit flash: the same frame added on top, much cheaper than a brightness filter
    if(flash){g.globalCompositeOperation='lighter';g.globalAlpha=alpha*.8;g.drawImage(im,f%4*m.cw,(f>>2)*m.ch,m.cw,m.ch,-m.axis*k,-m.ground*k,m.cw*k,m.ch*k)}
    g.restore();
    return true;
  }
  function bossPick(b,near,far,reach){
    const pool=(distX(b)<reach?near:far).filter(m=>m!==b.last);
    return b.last=pool[Math.floor(Math.random()*pool.length)];
  }
  function bossGo(b,s){b.state=s;b.t=0;b.atk=null;b.atkHit=false}
  // after a jump, a dive or a burrow the body goes back where it stands
  function bossRest(b){
    if(b.y0==null)b.y0=b.y;
    if(b.state!=='strike'){b.y=b.y0;b.lift=0;b.hidden=false}
  }

  // ---- Opętany Gazda ----
  const GAZDA_L=807*TS,GAZDA_R=896*TS,GAZDA_TALL=118;
  const GAZDA_MOVES={cuts:{w:.5,a:.7,r:.8},slam:{w:.55,a:1.1,r:.8},throw:{w:.55,a:1.5,r:.5},bolt:{w:.75,a:.6,r:.7},
    hop:{w:.35,a:.9,r:.5},stomp:{w:.6,a:.45,r:.8},line:{w:.6,a:.8,r:.7},charge:{w:.55,a:.6,r:.9},
    hail:{w:.7,a:1.1,r:.7},wave:{w:.6,a:.6,r:.8},great:{w:1,a:1.4,r:1},triple:{w:.4,a:1,r:.7}};
  function gazdaFight(b,dt){
    const M=GAZDA_MOVES[b.move]||{w:.5,a:.5,r:.5},x=b.x+b.w/2,two=b.phase===2,floor=b.y0+b.h;
    const fit=v=>clamp(v,GAZDA_L+14,GAZDA_R-14);
    const bolt=(v,delay,damage=24)=>roots.push({x:fit(v),t:0,delay,damage});
    if(b.state==='pursue'){
      b.dir=dirTo(b);
      if(distX(b)>62)b.x+=b.dir*(two?110:94)*dt;
      if((distX(b)<76&&b.t>.25)||b.t>1.5){
        b.move=two?bossPick(b,['triple','triple','wave','great','line'],['line','charge','hail','great'],76)
          :bossPick(b,['cuts','cuts','stomp','hop','slam'],['throw','bolt','slam','bolt'],76);
        bossGo(b,'warn');b.hits=0;b.landed=0;
        if(['bolt','line','hail','great'].includes(b.move))sfx.rise();
      }
    }else if(b.state==='warn'){
      if(b.t<M.w*.6)b.dir=dirTo(b);
      if(b.t>=M.w){
        bossGo(b,'strike');
        switch(b.move){
          case 'bolt':bolt(pcx(),.45);bolt(pcx()+player.vx*.4,.75);sfx.bell();break;
          case 'line':for(let i=1;i<=6;i++)bolt(x+b.dir*i*44,.25+i*.1,22);sfx.bell();break;
          case 'great':{
            // the whole arena is struck; only the glowing spot is spared
            b.safe=fit(clamp(pcx()+(Math.random()<.5?-1:1)*rand(60,120),GAZDA_L+40,GAZDA_R-40));
            for(let v=GAZDA_L+20;v<GAZDA_R;v+=34)if(Math.abs(v-b.safe)>30)bolt(v,1.1,30);
            sfx.bell();shake(3);break;
          }
          case 'hail':
            b.hail=[];
            for(let i=0;i<7;i++)b.hail.push({x:fit(i===0?pcx():GAZDA_L+rand(20,GAZDA_R-GAZDA_L-20)),y:floor-300,vy:0,delay:.35+i*.14});
            break;
          case 'throw':b.axe={x0:x,x,y:floor-52,dir:b.dir,t:0};sfx.swingE();break;
          case 'slam':b.vy=-380;b.jx=b.dir*Math.min(240,distX(b)*1.5);sfx.swingE();break;
          case 'hop':b.vy=-260;b.jx=-b.dir*200;break;
          case 'wave':shake(5);sfx.quake();b.waves=[{x,dir:1,t:0},{x,dir:-1,t:0}];break;
          default:sfx.swingE();
        }
      }
    }else if(b.state==='strike'){
      const t=b.t;let done=t>M.a;
      const air=()=>{
        if(b.landed)return;
        b.lift=(b.lift||0)-b.vy*dt;b.vy+=1100*dt;b.x+=b.jx*dt;
        if(b.lift<=0&&t>.1){b.lift=0;b.landed=t;shake(b.move==='slam'?6:2);if(b.move==='slam')sfx.quake()}
        b.y=b.y0-(b.lift||0);
      };
      switch(b.move){
        case 'cuts':case 'triple':{
          const n=b.move==='cuts'?2:3,i=Math.floor(t/.32);
          if(i<n&&t-i*.32<.14){
            if(b.hits<=i){b.hits=i+1;b.atkHit=false;b.dir=dirTo(b);if(i)sfx.swingE()}
            b.atk={...front(b,72,56,b.h-62),parry:true,dmg:b.move==='cuts'?22:24};
          }
          break;
        }
        case 'slam':
          air();
          if(b.landed&&t-b.landed<.15)b.atk={x:x-70,y:floor-46,w:140,h:46,dmg:28,parry:false};
          done=b.landed&&t>b.landed+.4||t>2;
          break;
        case 'hop':
          air();
          if(b.landed&&!b.hits){b.hits=1;b.dir=dirTo(b);bolt(pcx(),.4)}
          done=b.landed&&t>b.landed+.3||t>2;
          break;
        case 'stomp':
          if(t<.05)return;
          if(t<.2){if(!b.hits){b.hits=1;shake(5);sfx.quake()}b.atk={x:x-64,y:floor-24,w:128,h:24,dmg:18,parry:false}}
          break;
        case 'throw':done=!b.axe&&t>.5;break;
        case 'charge':
          b.x+=b.dir*380*dt;
          b.atk={...front(b,46,52,b.h-56),parry:true,dmg:30};
          if(b.x<=GAZDA_L||b.x>=GAZDA_R-b.w)done=true;
          break;
      }
      if(done){b.lift=0;b.y=b.y0;b.landed=0;bossGo(b,'recover')}
    }else if(b.state==='recover'&&b.t>M.r)bossGo(b,'pursue');
    b.x=clamp(b.x,GAZDA_L,GAZDA_R-b.w);
    if(b.atk)checkEnemyAttack(b);
  }
  // the ciupaga that flies out and comes back, the hail and the shock wave on the ground
  function gazdaBits(b,dt){
    const floor=b.y0+b.h,a=b.axe;
    if(a){
      a.t+=dt;
      a.x=a.x0+a.dir*190*Math.sin(Math.PI*Math.min(1,a.t/1.3));
      let end=a.t>1.3;
      if(!end&&aabb({x:a.x-11,y:a.y-9,w:22,h:18},player)){
        const r=hitPlayer(18,a.x,true);
        if(r==='parry'){parryFx();end=true}
        else if(r)a.hit=true;
      }
      if(end)b.axe=null;
    }
    if(b.hail){
      for(const h of b.hail){
        h.delay-=dt;
        if(h.delay>0)continue;
        h.vy+=900*dt;h.y+=h.vy*dt;
        if(!h.hit&&aabb({x:h.x-8,y:h.y-8,w:16,h:16},player)&&hitPlayer(14,h.x,false))h.hit=true;
        if(h.y>=floor){h.dead=true;emit(h.x,floor-4,8,{colors:['#eef6ff','#a9c6e6'],spread:70,vy:-60,life:.4,grav:300})}
      }
      b.hail=b.hail.filter(h=>!h.dead&&!h.hit);
      if(!b.hail.length)b.hail=null;
    }
    if(b.waves){
      for(const w of b.waves){
        w.t+=dt;w.x+=w.dir*230*dt;
        if(!w.hit&&aabb({x:w.x-12,y:floor-22,w:24,h:22},player)&&hitPlayer(20,w.x,false))w.hit=true;
      }
      b.waves=b.waves.filter(w=>w.t<1.2&&w.x>GAZDA_L-20&&w.x<GAZDA_R+20);
      if(!b.waves.length)b.waves=null;
    }
  }
  function gazdaCel(b){
    const t=b.t,two=b.phase===2,st=b.state,mv=b.move,A=two?2:0,B=two?3:1;
    const walk=()=>[A,distX(b)>62||two?Math.floor(t*(two?5:6))%4:0];
    if(st==='dying')return [3,t<1.2?14:15];
    if(st==='intro'||st==='dormant')return [1,st==='dormant'?0:Math.min(3,Math.floor(t*2.5))];
    if(st==='phase')return [1,t<.9?14:15];
    if(st==='stun')return [B,13];
    if(st==='pursue')return b.flash>.06?[B,12]:walk();
    const M=GAZDA_MOVES[mv]||{w:1},k=t/M.w;
    if(st==='warn')return {cuts:[0,4],slam:[0,8],throw:[0,12],bolt:[1,k<.5?0:1],hop:[1,4],stomp:[1,8],
      line:[2,4],charge:[2,8],hail:[2,12],wave:[3,0],great:[3,k<.5?4:5],triple:[3,8]}[mv]||walk();
    if(st==='strike')switch(mv){
      case 'cuts':return [0,t<.16?5:t<.32?6:7];
      case 'slam':return [0,b.landed?11:t<.15?9:10];
      case 'throw':return [0,t<.15?13:b.axe?14:15];
      case 'bolt':return [1,t<.3?2:3];
      case 'hop':return [1,b.landed?7:t<.15?5:6];
      case 'stomp':return [1,t<.15?9:t<.3?10:11];
      case 'line':return [2,t<.25?5:t<.5?6:7];
      case 'charge':return [2,10+Math.floor(t*8)%2];
      case 'hail':return [2,13+Math.floor(t*5)%3];
      case 'wave':return [3,t<.2?1:t<.45?2:3];
      case 'great':return [3,t<.5?6:7];
      case 'triple':return [3,[9,10,11][Math.min(2,Math.floor(t/.32))]];
    }
    const last={cuts:[0,7],slam:[0,11],throw:[0,15],bolt:[1,3],hop:[1,7],stomp:[1,11],line:[2,7],charge:[2,11],
      hail:[2,15],wave:[3,3],great:[3,7],triple:[3,11]}[mv];
    return last&&t<.35?last:walk();
  }
  function paintGazdaNew(b){
    const x=b.x+b.w/2,st=b.state,two=b.phase===2,t=b.t,floor=b.y0+b.h+1;
    if(Math.abs(x-game.camX-W/2)>W/2+170)return;
    const float=two&&st!=='dying'&&st!=='phase'?-10-3*Math.sin(game.t*2.4):0;
    const by=b.y+b.h+1+float;
    if((b.move==='slam'||b.move==='hop')&&st==='strike'&&!b.landed)fallShadow(x,floor,26,.4);
    if(b.move==='great'&&b.safe!=null&&(st==='strike'||st==='recover'&&t<.4)){
      vfx(ZAP,8,b.safe,floor-6,60,1,1.4);
      addLight(b.safe,floor-20,50,.9,'rgba(255,214,120,');
    }
    for(const h of b.hail||[]){
      if(h.delay>0)vfx(ZAP,1,h.x,floor-3,34,1,.6+.8*(1-h.delay));
      else vfx(MAT,8,h.x,h.y,30,1,1,1,30);
    }
    for(const w of b.waves||[])vfx('gazda',2,w.x,floor-14,70,w.dir,1.4*clamp(1.2-w.t,0,1));
    const fl=b.flash>0?.62:st==='warn'?tele(b,GAZDA_MOVES[b.move].w*.5):0;
    const alpha=st==='dying'?clamp((2.6-t)*1.5,0,1):1;
    if(b.move==='charge'&&st==='strike')for(let k=3;k>0;k--)paintSheet('gazda',GAZDA_TALL,gazdaCel(b),x-b.dir*k*14,by,b.dir,.22/k,0);
    paintSheet('gazda',GAZDA_TALL,gazdaCel(b),x,by,b.dir,alpha,fl);
    if(b.axe){
      const a=b.axe;
      vfx('gazda',1,a.x,a.y,36,Math.floor(a.t*10)%2?1:-1,1.4);
      addLight(a.x,a.y,26,.4,'rgba(150,200,255,');
    }
    const blade=b.atk&&['cuts','triple','charge'].includes(b.move);
    if(blade)vfx('gazda',1,x+b.dir*40,by-46,96,b.dir,1.5);
    if(b.move==='charge'&&st==='strike')vfx('gazda',3,x-b.dir*40,by-40,110,b.dir,1);
    if((b.move==='stomp'&&st==='strike'&&t<.4)||(b.move==='slam'&&b.landed&&t-b.landed<.4))
      vfx('gazda',2,x,floor-10,80+180*(b.move==='slam'?t-b.landed:t),1,1.5*(1-(b.move==='slam'?t-b.landed:t)/.4));
    if(two&&st!=='dying')addLight(x,by-70,80,.7,'rgba(120,196,255,');
    if(st==='phase')vfx('gazda',0,x,by-120,60,1,clamp(1.8-t,0,1)*1.5);
  }

  // ---- Leszy ----
  const LESZY_L=631*TS,LESZY_R=712*TS,LESZY_TALL=150;
  // w: warning, a: the move itself, r: the opening after it
  const LESZY_MOVES={slam:{w:.8,a:.45,r:.9},sweep:{w:.65,a:.45,r:.8},roots:{w:.7,a:.9,r:.8},bell:{w:.6,a:.55,r:.6},
    log:{w:.75,a:.5,r:.7},sink:{w:.55,a:1.2,r:.5},combo:{w:.45,a:.95,r:.7},grab:{w:.55,a:.9,r:.7},
    rampage:{w:.6,a:1.2,r:.8},spikes:{w:.7,a:.9,r:.7},toll:{w:1,a:.6,r:1},leap:{w:.45,a:1.2,r:.6}};
  function leszyFight(b,dt){
    const M=LESZY_MOVES[b.move],x=b.x+b.w/2,two=b.phase===2,floor=b.y0+b.h;
    if(b.state==='pursue'){
      b.dir=dirTo(b);
      if(distX(b)>64)b.x+=b.dir*(two?105:82)*dt;
      if((distX(b)<80&&b.t>.25)||b.t>1.6){
        b.move=two?bossPick(b,['combo','combo','grab','spikes','toll'],['rampage','leap','grab','toll'],80)
          :bossPick(b,['slam','slam','sweep','bell','roots'],['roots','log','sink','log'],80);
        bossGo(b,'warn');b.hits=0;b.landed=0;b.caught=0;b.pushed=false;
        if(b.move==='bell'||b.move==='toll')sfx.bell();
      }
    }else if(b.state==='warn'){
      if(b.t<M.w*.6)b.dir=dirTo(b);
      if(b.move==='sink')b.aim=clamp(pcx()+(pcx()<(LESZY_L+LESZY_R)/2?55:-55),LESZY_L+b.w/2,LESZY_R-b.w/2);
      if(b.t>=M.w){
        bossGo(b,'strike');
        const target=clamp(pcx(),LESZY_L,LESZY_R);
        if(b.move==='roots')for(const o of [0,-70,70])roots.push({x:target+o,y:floor,t:0,delay:.35+Math.abs(o)/390,damage:25});
        if(b.move==='spikes')for(const o of [-48,48,-96,96,-144,144])roots.push({x:x+o,y:floor,t:0,delay:.12+Math.abs(o)/600,damage:24});
        if(b.move==='log'){b.log={x:x+b.dir*30,y:floor-100,vx:b.dir*240,vy:-90,t:0,dir:b.dir};sfx.swingE()}
        if(b.move==='leap'){b.vy=-430;b.jx=b.dir*Math.min(280,distX(b)*1.6);sfx.swingE()}
        if(['slam','sweep','combo','rampage','grab'].includes(b.move))sfx.swingE();
        if(b.move==='bell'||b.move==='toll'){sfx.bell();shake(b.move==='toll'?8:4)}
        if(b.move==='slam')shake(4);
      }
    }else if(b.state==='strike'){
      const t=b.t;let done=t>M.a;
      switch(b.move){
        case 'slam':if(t<.2)b.atk={...front(b,78,56,b.h-56),parry:true,dmg:29};break;
        case 'sweep':if(t>.05&&t<.3)b.atk={...front(b,96,26,b.h-26),parry:false,dmg:22};break;
        case 'bell':
          // the toll throws the pilgrim off; the guard does not hold it
          if(t<.3){b.atk={x:x-80,y:floor-70,w:160,h:70,dmg:12,parry:false};
            if(b.atkHit&&!b.pushed){b.pushed=true;player.vx=(pcx()<x?-1:1)*320;player.vy=-140}}
          break;
        case 'toll':if(t>.05&&t<.35)b.atk={x:x-170,y:floor-80,w:340,h:80,dmg:30,parry:false};break;
        case 'sink':
          b.hidden=t<.6;
          if(b.hidden)b.x=b.aim-b.w/2;
          else if(!b.landed){b.landed=t;shake(5);sfx.quake();b.dir=dirTo(b)}
          if(t>.6&&t<.8)b.atk={x:x-50,y:floor-60,w:100,h:60,dmg:18,parry:false};
          break;
        case 'combo':{
          const i=Math.floor(t/.3);
          if(i<3&&t-i*.3<.14){
            if(b.hits<=i){b.hits=i+1;b.atkHit=false;b.dir=dirTo(b);if(i)sfx.swingE()}
            b.atk={...front(b,72,60,b.h-70),parry:true,dmg:22};
          }
          break;
        }
        case 'grab':
          // roots from the fingers: caught, dragged in, struck
          if(!b.caught){
            if(t<.35)b.atk={...front(b,112,40,b.h-82),parry:false,dmg:14};
            if(b.atkHit)b.caught=t;
            done=t>.7;
          }else{
            const k=t-b.caught;
            player.vx=0;player.x+=(x+b.dir*42-player.w/2-player.x)*Math.min(1,dt*6);
            if(k>.45&&k<.6){if(!b.hits){b.hits=1;b.atkHit=false}b.atk={...front(b,60,60,b.h-60),parry:false,dmg:18}}
            done=k>.7;
          }
          break;
        case 'rampage':
          b.x+=b.dir*300*dt;
          b.atk={x:b.x-4,y:b.y+20,w:b.w+8,h:b.h-20,dmg:26,parry:false};
          if(b.x<=LESZY_L||b.x>=LESZY_R-b.w){done=true;shake(6)}
          break;
        case 'leap':
          if(!b.landed){
            b.lift=(b.lift||0)-b.vy*dt;b.vy+=1100*dt;b.x+=b.jx*dt;
            if(b.lift<=0&&t>.1){b.lift=0;b.landed=t;shake(7);sfx.quake()}
          }
          if(b.landed&&t-b.landed<.15)b.atk={x:x-75,y:floor-50,w:150,h:50,dmg:26,parry:false};
          done=b.landed&&t>b.landed+.35||t>2;
          b.y=b.y0-(b.lift||0);
          break;
      }
      if(done){b.hidden=false;b.lift=0;b.y=b.y0;bossGo(b,'recover')}
    }else if(b.state==='recover'&&b.t>M.r)bossGo(b,'pursue');
    b.x=clamp(b.x,LESZY_L,LESZY_R-b.w);
    if(b.atk)checkEnemyAttack(b);
  }
  // the thrown log flies in an arc; a parry breaks it
  function leszyLog(b,dt){
    const l=b.log;
    if(!l)return;
    l.t+=dt;l.x+=l.vx*dt;l.vy+=330*dt;l.y+=l.vy*dt;
    let end=l.t>2||l.y>b.y0+b.h-6||l.x<LESZY_L-40||l.x>LESZY_R+40;
    if(!end&&aabb({x:l.x-15,y:l.y-10,w:30,h:20},player)){
      const r=hitPlayer(20,l.x,true);
      if(r==='parry')parryFx();
      if(r)end=true;
    }
    if(end){
      b.log=null;
      emit(l.x,l.y,16,{colors:['#5b4129','#3a2a1a','#8a6a44'],spread:80,vy:-60,life:.7,grav:300});
    }
  }
  function leszyCel(b){
    const t=b.t,two=b.phase===2,st=b.state,mv=b.move,A=two?2:0,B=two?3:1;
    const walk=()=>[A,distX(b)>64?Math.floor(t*(two?7:5))%4:0];
    if(st==='dying')return [3,t<1?14:15];
    if(st==='intro'||st==='dormant')return [1,st==='dormant'?0:Math.min(3,Math.floor(t*2.5))];
    if(st==='phase')return [1,t<.9?14:15];
    if(st==='stun')return [B,13];
    if(st==='pursue')return b.flash>.06?[B,12]:walk();
    const M=LESZY_MOVES[mv]||{w:1},k=t/M.w;
    if(st==='warn')return {slam:[0,k<.5?4:5],sweep:[0,8],roots:[0,k<.5?12:13],bell:[1,k<.5?0:1],log:[1,k<.5?4:5],
      sink:[1,k<.5?8:9],combo:[2,4],grab:[2,8],rampage:[2,12],spikes:[3,k<.5?0:1],toll:[3,k<.5?4:5],leap:[3,8]}[mv]||walk();
    if(st==='strike')switch(mv){
      case 'slam':return [0,t<.15?6:7];
      case 'sweep':return [0,t<.15?9:10];
      case 'roots':return [0,t<.4?14:15];
      case 'bell':return [1,t<.25?2:3];
      case 'log':return [1,t<.2?6:7];
      case 'sink':return [1,t<.6?9:t<.85?10:11];
      case 'combo':return [2,[5,6,7][Math.min(2,Math.floor(t/.3))]];
      case 'grab':return [2,b.caught?(t-b.caught<.3?10:11):9];
      case 'rampage':return [2,13+Math.floor(t*8)%2];
      case 'spikes':return [3,2];
      case 'toll':return [3,6];
      case 'leap':return [3,b.landed?10:9];
    }
    return {slam:t<.4?[0,7]:0,sweep:[0,11],roots:[0,15],bell:t<.3?[1,3]:0,log:t<.3?[1,7]:0,sink:[1,11],combo:t<.25?[2,7]:0,
      grab:[2,11],rampage:[2,15],spikes:[3,3],toll:[3,7],leap:t<.35?[3,11]:0}[mv]||walk();
  }
  function paintLeszyNew(b){
    const x=b.x+b.w/2,by=b.y+b.h+2,st=b.state,two=b.phase===2;
    if(Math.abs(x-game.camX-W/2)>W/2+170)return;
    if(b.move==='sink'&&(st==='warn'&&b.t>.3||st==='strike'&&b.hidden))fallShadow(b.aim,b.y0+b.h+1,30,.45);
    if(b.move==='leap'&&st==='strike'&&!b.landed)fallShadow(x,b.y0+b.h+1,34,.4);
    if(b.log){
      const l=b.log;
      vfx('leszy',3,l.x,l.y,60,l.dir,2.2);
      addLight(l.x,l.y,30,.3,'rgba(255,170,90,');
    }
    if(!b.hidden){
      const fl=b.flash>0?.62:st==='warn'?tele(b,LESZY_MOVES[b.move].w*.5):0;
      const alpha=st==='dying'&&b.t>1.6?Math.max(0,(2.25-b.t)/.65):1;
      if(b.move==='rampage'&&st==='strike')for(let k=3;k>0;k--)paintSheet('leszy',LESZY_TALL,leszyCel(b),x-b.dir*k*14,by,b.dir,.22/k,0);
      paintSheet('leszy',LESZY_TALL,leszyCel(b),x,by,b.dir,alpha,fl);
    }
    // a cracked bell glows from inside in the second form
    if(two&&st!=='dying')addLight(x,by-80,70,.7,'rgba(255,154,48,');
    const tolling=(b.move==='bell'||b.move==='toll')&&(st==='strike'||st==='recover'&&b.t<.3);
    if(tolling){
      const r=st==='strike'?b.t/.55:(b.t+.55)/.85,big=b.move==='toll';
      if(r<1)vfx('leszy',0,x,by-84,(big?90:60)+(big?260:130)*r,1,(big?2:1.6)*(1-r));
    }
    if((b.move==='slam'||b.move==='combo')&&b.atk)vfx('leszy',1,x+b.dir*56,by-34,110,b.dir,1.4,1);
    if(b.move==='sweep'&&b.atk)vfx('leszy',1,x+b.dir*60,by-14,130,b.dir,1.3,1);
    if(b.move==='sink'&&st==='strike'&&b.landed&&b.t-b.landed<.35)vfx('leszy',3,x,by-30,90,1,1.6*(1-(b.t-b.landed)/.35));
    if(b.move==='leap'&&b.landed&&b.t-b.landed<.35)vfx('leszy',3,x,by-30,130,1,1.2*(1-(b.t-b.landed)/.35));
    if(st==='phase')vfx('leszy',2,x,by-80,84,1,1.4*Math.sin(Math.PI*clamp(b.t/1.8,0,1)));
    if(st==='stun')stunMark(x,by-150);
  }

  // ---- Pani Połonin ----
  const PANI_L=807*TS,PANI_R=896*TS,PANI_TALL=128;
  const PANI_MOVES={cut:{w:.6,a:.75,r:.75},mow:{w:.6,a:.5,r:.8},rush:{w:.7,a:.6,r:.8},sickle:{w:.55,a:1.45,r:.5},
    circle:{w:.35,a:.6,r:.3},wind:{w:.85,a:.7,r:.9},air:{w:.5,a:.95,r:.7},whirl:{w:.6,a:1.4,r:.7},
    drop:{w:.8,a:.6,r:.75},storm:{w:.7,a:.8,r:.9},thrust:{w:.55,a:.45,r:.75},glide:{w:.15,a:.6,r:.1}};
  function paniFight(b,dt){
    const M=PANI_MOVES[b.move],x=b.x+b.w/2,two=b.phase===2,floor=b.y0+b.h;
    if(b.state==='pursue'){
      b.dir=dirTo(b);
      if(distX(b)>59)b.x+=b.dir*(two?112:98)*dt;
      if((distX(b)<72&&b.t>.22)||b.t>1.4){
        b.move=two?bossPick(b,['air','air','whirl','thrust','glide'],['drop','storm','thrust','drop'],78)
          :bossPick(b,['cut','cut','mow','circle','wind'],['rush','sickle','wind','rush'],78);
        bossGo(b,'warn');b.hits=0;b.landed=0;sfx.rise();
      }
    }else if(b.state==='warn'){
      if(b.t<M.w*.6)b.dir=dirTo(b);
      if(b.move==='drop'){
        // she rises; her shadow follows the pilgrim until the last moment
        const k=clamp(b.t/M.w,0,1);
        b.lift=90*Math.sin(Math.min(1,k*1.4)*Math.PI/2);b.y=b.y0-b.lift;
        if(k<.8)b.aim=clamp(pcx(),PANI_L+20,PANI_R-20);
        b.x+=(b.aim-b.w/2-b.x)*Math.min(1,dt*3.2);
      }
      if(b.t>=M.w){
        bossGo(b,'strike');
        if(b.move==='wind'||b.move==='storm'){
          const target=pcx(),n=b.move==='storm'?3:1;
          for(let j=-n;j<=n;j++)roots.push({x:target+j*51,t:0,delay:.3+Math.abs(j)*.105});
          sfx.bell();
        }else sfx.swingE();
        if(b.move==='sickle')b.sickle={x0:x+b.dir*16,x:x+b.dir*16,y:b.y+38,dir:b.dir,t:0};
        if(b.move==='circle')b.aim=clamp(pcx()+(x<pcx()?60:-60),PANI_L+20,PANI_R-20);
        if(b.move==='glide')b.aim=clamp(x-dirTo(b)*140,PANI_L+20,PANI_R-20);
      }
    }else if(b.state==='strike'){
      const t=b.t;let done=t>M.a;
      const cuts=(n,gap,w,h,dmg)=>{
        const i=Math.floor(t/gap);
        if(i<n&&t-i*gap<.14){
          if(b.hits<=i){b.hits=i+1;b.atkHit=false;b.dir=dirTo(b);if(i)sfx.swingE()}
          b.atk={...front(b,w,h,b.h-h-4),parry:true,dmg};
        }
      };
      switch(b.move){
        case 'cut':cuts(2,.35,70,52,21);break;
        case 'air':cuts(3,.3,66,56,23);break;
        case 'mow':if(t>.05&&t<.3)b.atk={...front(b,88,24,b.h-24),parry:false,dmg:21};break;
        case 'rush':
          b.x+=b.dir*305*dt;
          b.atk={...front(b,43,49,b.h-52),parry:true,dmg:25};
          if(b.x<=PANI_L||b.x>=PANI_R-b.w)done=true;
          break;
        case 'thrust':if(t>.05&&t<.25)b.atk={...front(b,112,30,b.h-48),parry:true,dmg:24};break;
        case 'circle':case 'glide':
          b.x+=(b.aim-b.w/2-b.x)*Math.min(1,dt*(b.move==='glide'?5:7));
          if(b.move==='circle'&&t>.4)b.dir=dirTo(b);
          break;
        case 'whirl':{
          // the whirlwind pulls the pilgrim in and cuts whoever comes close
          if(t<1.2&&pAlive())player.x+=Math.sign(x-pcx())*55*dt;
          if(t<1.2){
            if(Math.floor(t/.35)!==Math.floor((t-dt)/.35))b.atkHit=false;
            b.atk={x:x-48,y:b.y+10,w:96,h:b.h-10,dmg:12,parry:false};
          }
          break;
        }
        case 'drop':{
          const k=clamp(t/.2,0,1);
          b.lift=90*(1-k*k);b.y=b.y0-b.lift;
          if(k>=1&&!b.landed){b.landed=t;shake(6);sfx.quake()}
          if(b.landed&&t-b.landed<.12)b.atk={x:x-50,y:floor-46,w:100,h:46,dmg:26,parry:false};
          break;
        }
      }
      if(done){b.lift=0;b.y=b.y0;bossGo(b,'recover')}
      if(b.atk)checkEnemyAttack(b);
      if(b.state==='stun')return;
    }else if(b.state==='recover'){
      b.x+=backstep(b,.5)*dt;
      if(b.t>M.r)bossGo(b,'pursue');
    }
    b.x=clamp(b.x,PANI_L,PANI_R-b.w);
  }
  // the sickle flies out and comes back to her hand; a parry knocks it down
  function paniSickle(b,dt){
    const s=b.sickle;
    if(!s)return;
    s.t+=dt;
    s.x=s.x0+s.dir*175*Math.sin(Math.PI*Math.min(1,s.t/1.4));
    let end=s.t>1.4;
    if(!end&&aabb({x:s.x-10,y:s.y-8,w:20,h:16},player)){
      const r=hitPlayer(16,s.x,true);
      if(r==='parry'){parryFx();end=true}
      else if(r)s.hit=true;
    }
    if(end)b.sickle=null;
  }
  function paniCel(b){
    const t=b.t,two=b.phase===2,st=b.state,mv=b.move,A=two?2:0,B=two?3:1;
    const walk=()=>[A,distX(b)>59?Math.floor(t*6)%4:0];
    if(st==='dying')return [3,t<1.2?14:15];
    if(st==='intro'||st==='dormant')return [1,st==='dormant'?8:8+Math.min(3,Math.floor(t*2.2))];
    if(st==='phase')return [1,t<.9?14:15];
    if(st==='stun')return [B,13];
    if(st==='pursue')return b.flash>.06?[B,12]:walk();
    const M=PANI_MOVES[mv]||{w:1},k=t/M.w;
    if(st==='warn')return {cut:[0,4],mow:[0,8],rush:[0,12],sickle:[1,k<.5?0:1],circle:[1,4],wind:[1,k<.5?8:9],
      air:[2,4],whirl:[2,8],drop:[2,k<.5?12:13],storm:[3,k<.5?0:1],thrust:[3,4],glide:[3,8]}[mv]||walk();
    if(st==='strike')switch(mv){
      case 'cut':return [0,t<.2?5:t<.35?6:7];
      case 'air':return [2,[5,6,7][Math.min(2,Math.floor(t/.3))]];
      case 'mow':return [0,t<.15?9:10];
      case 'rush':return [0,t<.12?13:14];
      case 'thrust':return [3,t<.15?5:6];
      case 'circle':return [1,5+Math.floor(t*8)%2];
      case 'glide':return [3,9+Math.floor(t*5)%2];
      case 'whirl':return [2,9+Math.floor(t*8)%2];
      case 'drop':return [2,b.landed?15:14];
      case 'sickle':return [1,t<.25?2:3];
      case 'wind':return [1,t<.3?10:11];
      case 'storm':return [3,t<.3?2:3];
    }
    return {cut:t<.3?[0,7]:0,air:t<.25?[2,7]:0,mow:[0,11],rush:[0,15],thrust:[3,7],circle:[1,7],glide:[3,11],
      whirl:[2,11],drop:t<.4?[2,15]:0,sickle:0,wind:t<.3?[1,11]:0,storm:t<.3?[3,3]:0}[mv]||walk();
  }
  function paintPani(b){
    const x=b.x+b.w/2,st=b.state,two=b.phase===2,t=b.t;
    const float=two&&st!=='dying'?-8-3*Math.sin(game.t*2.4):0;
    const by=b.y+b.h+1+float,floor=b.y0+b.h+1;
    if(b.move==='drop'&&(st==='warn'||st==='strike'&&!b.landed))
      fallShadow(b.aim??x,floor,18+14*clamp(st==='warn'?t/PANI_MOVES.drop.w:1,0,1),.4);
    if(b.sickle){
      const s=b.sickle;
      vfx('poloniny',0,s.x,s.y,34,s.t<.7?s.dir:-s.dir,1.5);
      addLight(s.x,s.y,24,.4,'rgba(255,220,150,');
    }
    if(two||st==='warn')addLight(x,431,97,.86,'rgba(255,193,73,');
    const fl=b.flash>0?.62:st==='warn'?tele(b,PANI_MOVES[b.move].w*.5):0;
    const alpha=st==='dying'?clamp((2.6-t)*1.5,0,1):1;
    if((b.move==='rush'||b.move==='circle'||b.move==='glide')&&st==='strike')
      for(let k=3;k>0;k--)paintSheet('pani',PANI_TALL,paniCel(b),x-b.dir*k*12,by,b.dir,.22/k,0);
    paintSheet('pani',PANI_TALL,paniCel(b),x,by,b.dir,alpha,fl);
    if(two&&st!=='dying'){
      g.save();g.fillStyle='#efc071';
      for(let j=0;j<20;j++){
        const a=j*7+game.t*5;
        g.globalAlpha=.55+.3*Math.cos(a);
        g.fillRect(x+Math.sin(a)*(44+j),475-(j*37+game.t*65)%100,3,1);
      }
      g.restore();
    }
    const blade=b.atk&&['cut','air','mow','thrust','rush'].includes(b.move);
    if(blade)vfx('poloniny',0,x+b.dir*(b.move==='thrust'?60:38),by-(b.move==='mow'?14:44),b.move==='thrust'?130:100,b.dir,1.6,1);
    if(b.move==='rush'&&st==='strike')vfx('poloniny',1,x-b.dir*40,by-40,120,b.dir,1.2);
    if(b.move==='whirl'&&st==='strike'&&t<1.2)vfx('poloniny',3,x,by-50,110,1,1.3);
    if(b.move==='drop'&&b.landed&&t-b.landed<.3)vfx('poloniny',2,x,by-24,120,1,1.5*(1-(t-b.landed)/.3));
    if(st==='phase')vfx('poloniny',3,x,by-60,90+60*clamp(t/1.85,0,1),1,1.4*Math.sin(Math.PI*clamp(t/1.85,0,1)));
    if(st==='stun')stunMark(x,by-PANI_TALL-6);
  }
  function leszyStep(b,dt){
    const x=b.x+b.w/2;
    b.t+=b.state==='recover'?dt*HASTE:dt;b.flash=Math.max(0,b.flash-dt);
    function change(s){b.state=s;b.t=0;b.atk=null;b.atkHit=false}
    if(b.state==='dormant'){
      if(pcx()>638*TS&&player.onGround&&pAlive()){
        game.bossActive=true;b.round=0;change('intro');sfx.bell();
        banner('Leszy',save.oakRead?'„Pamiętam, jak tu szliście. Dlaczego wracasz sam?”':'Ten, który niesie dzwon',true);
      }
      return;
    }
    const fresh=sheetReady('leszy');
    if(fresh){bossRest(b);leszyLog(b,dt)}
    if(b.state==='dying'){
      roots=[];b.log=null;if(b.t>2.25)finishBoss();return;
    }
    if(b.phase===1&&b.hp<=b.maxHp/2){
      b.phase=2;change('phase');roots=[];sfx.bell();shake(5);
      banner('Fałszywe echo','Tylko złoty dzwon budzi korzenie');
    }
    if(b.state==='intro'||b.state==='phase'){
      if(b.t>1.8)change('pursue');return;
    }
    if(b.state==='stun'){
      b.stun-=dt;if(b.stun<=0){b.riposte=false;change('pursue')}return;
    }
    if(handOver(b,fresh,'pursue'))return;
    if(fresh)return leszyFight(b,dt);
    if(b.state==='pursue'){
      b.dir=dirTo(b);
      if(distX(b)>64)b.x=clamp(b.x+b.dir*(b.phase===1?82:100)*dt,631*TS,712*TS);
      if((distX(b)<71&&b.t>.25)||b.t>1.9){
        b.move=distX(b)<77&&b.round%2===0?'arm':'ring';b.round++;
        if(b.phase===2&&b.move==='ring'){change('echo');sfx.bell()}
        else change('warn');
      }
    }else if(b.state==='echo'){
      if(b.t>.69)change('warn');
    }else if(b.state==='warn'){
      if(b.t>(b.move==='arm'?.8:.95)){
        change('strike');shake(4);
        if(b.move==='arm'){sfx.swingE();b.atk={...front(b,73,53,b.h-53),parry:true,dmg:29}}
        else{
          sfx.bell();
          const target=clamp(pcx(),631*TS,714*TS);
          for(const offset of (b.phase===1?[0,-70,70]:[0,-56,56,-112,112]))
            roots.push({x:target+offset,y:480,t:0,delay:.73+Math.abs(offset)/390,damage:25});
        }
      }
    }else if(b.state==='strike'){
      if(b.atk)checkEnemyAttack(b);
      if(b.t>.32)change('recover');
    }else if(b.state==='recover'&&b.t>(b.move==='arm'?1.06:1.55))change('pursue');
  }
  function groveEnemy(e){
    const x=e.x+e.w/2,y=e.y+e.h;
    if(Math.abs(x-game.camX-W/2)>W/2+68)return;
    const warn=e.state==='windup',hit=e.state==='strike',hurt=e.state==='stun'||e.state==='stagger';
    const flash=e.flash>0||(warn&&e.t>.5&&Math.floor(e.t*14)%2);
    if(e.type==='mamuna'){
      const i=warn?4:hit||e.state==='recover'&&e.t<.59?5:hurt?6:e.vx?Math.floor(e.anim*6)%4:0;
      blitSalt('mam'+i,grove.mamuna_arkusz,i%4*384,i>=4?512:0,384,460,x+(hit?12*e.dir:0),y+1,136,e.dir,1,flash);
    }else{
      const fly=e.type==='bladnik';
      const i=fly?(e.state==='charge'?(e.t<.31?2:3):Math.floor(e.anim*4)%2):warn?2:hit?3:Math.floor(e.anim*5)%2;
      if(fly)addLight(x,y-10,46,.7,'rgba(100,233,200,');
      blitSalt(e.type+i,grove.moby,i*443,fly?450:0,443,fly?427:443,x,fly?y+8:y+1,fly?44:61,e.dir,1,flash);
    }
    if(hurt&&e.state==='stun')stunMark(x,e.y-8);
  }
  function forestFX(cx){
    for(const [i,[a,b]] of paths.entries()){
      for(const [x,y] of [a,b]){
        if(Math.abs(x*TS-cx-W/2)>W/2+52)continue;
        groveProp(g,7,x*TS+8,seat(x*TS+8,y*TS)+1,32,51);
        if(save.paths[i])addLight(x*TS+8,y*TS-36,34,.85,'rgba(248,192,87,');
        if(x===353){
          for(let j=1;j<=10;j++){
            const by=y*TS+j*13;
            if(!save.paths[i]&&j>3)break;
            g.fillStyle='#775233';g.fillRect(x*TS-3,by-13,2,14);g.fillRect(x*TS+17,by-13,2,14);g.fillRect(x*TS-5,by-1,26,2);
          }
        }
        if(x===582&&save.paths[i])groveProp(g,5,x*TS-58,y*TS+12,122,24);
      }
    }
    for(const [x,y] of [[118,23],[127,20],[136,21],[280,16]]){
      if((x===280&&save.wax)||Math.abs(x*TS-cx-W/2)>W/2+30||!hdReady)continue;
      const by=seat(x*TS,y*TS);
      prop(g,'swieca',x*TS,by,17);flames.push({x:x*TS,y:by-17,s:.78,ph:x});
    }
    for(const s of swarms){
      if(vfx(MAT,2,s.x+Math.sin(s.t*7)*2,s.y+Math.cos(s.t*9)*2,40,s.dir,1))continue;
      const r=mulberry32(34);
      for(let j=0;j<46;j++){
        g.fillStyle=j%4?'#251d0c':'#f9be51';
        g.fillRect(s.x+r()*32-16+Math.sin(j+s.t*23)*4,s.y+r()*19-10+Math.cos(j+s.t*36)*5,2,1.3);
      }
    }
    for(const r of roots){
      const t=r.t-r.delay;
      if(t<0){
        if(!vfx(ZAP,0,r.x,r.y-3,48,1,.5+1.3*r.t/r.delay)){g.fillStyle='#ffb456';g.fillRect(r.x-19,r.y-1,38,1)}
        addLight(r.x,r.y,34,.8,'rgba(240,110,30,');
      }
      groveProp(g,6,r.x,r.y+2,46,t<0?4+r.t/r.delay*6:40*clamp((.65-t)*4,0,1));
      if(t>=0&&game.bossActive)vfx('leszy',3,r.x,r.y-24,52+20*Math.min(1,t*6),1,1.3*clamp(1-t*2.2,0,1));
    }
  }
  const bossArt = new Image();
  if ((WOOD || SALT) && window.BOSS_FRAMES) bossArt.src='assets/hd/bossowie.webp';
  function leszyPose(b){
    const t=b.t, arm=b.move==='arm';
    switch(b.state){
      case 'intro': return t<.55?12:t<1.1?8:9;
      case 'phase': return t<.6?13:t<1.2?12:9;
      case 'pursue': return distX(b)>64 ? Math.floor(t*(b.phase===1?5:7))%4 : 0;
      case 'echo': return 12;
      case 'warn': return arm ? (t<.39?4:5) : (t<.31?8:t<.64?9:10);
      case 'strike': return arm ? (t<.2?6:7) : 11;
      case 'recover': return arm ? (t<.44?7:t<.8?12:0) : (t<.36?10:t<.76?9:t<1.15?8:0);
      case 'stun': return 13;
      case 'dying': return Math.min(15,12+Math.floor(t/.4));
      default: return 0;
    }
  }
  function paintLeszy(b){
    if(sheetReady('leszy'))return paintLeszyNew(b);
    const x=b.x+b.w/2, by=480;
    if(Math.abs(x-game.camX-W/2)>W/2+150)return;
    const i=b.state==='dying'?5:b.state==='warn'?(b.move==='arm'?2:4):b.state==='strike'?(b.move==='arm'?3:4):
      b.state==='pursue'&&distX(b)>64?Math.floor(b.t*3)%2:0;
    const h=[152,152,152,140,146,144][i];
    const pose=leszyPose(b);
    if(saltReady(bossArt) && heroReady)
      drawPose(bossArt,window.BOSS_FRAMES[16+pose],x,by+2,-b.dir,b.flash>0?.62:0);
    else blitSalt('leszy'+i,grove.leszy,i%3*512,i>=3?512:0,512,i>=3?465:490,
      x+b.dir*(i===3?28:10),by+2,h,-b.dir,1,b.flash>0);
    if(b.state==='echo'){
      for(const side of [-1,1])blitSalt('bladnik3',grove.moby,1329,450,443,427,x+side*87,by-66,58,side,.88);
    }
    if(i===4)addLight(x,by-71,99,1,'rgba(255,154,48,');
    // the bell's toll rings out, the arm sends a wave along the ground
    const ring=b.state==='echo'?b.t/.69:b.move!=='ring'?-1:b.state==='strike'?b.t/.62:b.state==='recover'?(b.t+.32)/.62:-1;
    if(ring>=0&&ring<1)vfx('leszy',0,x,by-84,60+130*ring,1,1.6*(1-ring));
    if(b.move==='arm'&&(b.state==='strike'||b.state==='recover'&&b.t<.3))
      vfx('leszy',1,x+b.dir*62,by-28,124,b.dir,1.4*(b.state==='strike'?1:1-b.t/.3),b.state==='strike'?.3+.7*clamp(b.t/.16,0,1):1);
    if(b.state==='phase')vfx('leszy',2,x,by-80,84,1,1.4*Math.sin(Math.PI*clamp(b.t/1.8,0,1)));
    if(b.state==='stun')stunMark(x,by-138);
  }

  const wheels = [[184,16],[100,28],[173,32]];
  const vents = [[94,16],[126,16],[146,16],[170,14],[318,22]];
  const openGrille=()=>save.wheels[0]||(save.wheels[1]&&save.wheels[2]);
  const nearWheel=()=>wheels.findIndex(([x,y],i)=>!save.wheels[i]&&Math.abs(pcx()-x*TS-8)<24&&Math.abs(player.y+PH-y*TS)<4);
  const saltImages={};
  if(SALT) for(const n of ['obsada','ruch','props','pomosty','wywiew']){
    const im=saltImages[n]=new Image();
    if(n==='pomosty') im.onload=()=>strips.clear();
    if(n==='galeria')im.onerror=()=>{im.onerror=null;im.src='assets/zupa/jezi.png'};
    painting(im,n,n==='galeria'?'assets/hd/pan_galeria.webp':'assets/'+(n==='zupa'?'interfejs':'zupa')+'/'+n+'.png');
  }
  const mineViews=SALT?[0,2,1,0,3].map(i=>farView('zupa'+i)):[];
  const post=SALT&&FINE.podpora?painting(new Image(),'podpora','assets/zupa/props.png'):null;
  const saltReady=im=>im&&im.complete&&im.naturalWidth;
  function paintMine(cx,cy){
    g.save();
    g.fillStyle='#100f21';g.fillRect(0,0,W,H);
    // the shaft, the boiling house, the brine lake, the shaft again, the salt chapel
    roadPanorama(cx,cy,mineViews,[0,71,140,206,341,LW],[0,1,0,1],farRise);
    const fog=g.createLinearGradient(0,0,0,H);
    fog.addColorStop(0,'rgba(9,8,22,.04)');fog.addColorStop(.7,'rgba(11,10,26,.34)');fog.addColorStop(1,'#0e091b');
    g.fillStyle=fog;g.fillRect(0,0,W,H);
    drawValley(cx,cy);
    g.restore();
  }
  function drawMineProps(cx,cy){
    g.save();
    for(const [u,v] of vents)if(Math.abs(u*TS+8-cx-W/2)<W/2+20)ventPipe(u*TS+8,v*TS);
    if(cx<220*TS&&cx+W>60*TS){
      const top=(30+Number(save.wheels[1])+Number(save.wheels[2]))*TS-10;
      let grad=g.createLinearGradient(0,top,0,top+55);
      grad.addColorStop(0,'#8684a6');grad.addColorStop(.03,'#292744');grad.addColorStop(1,'#0a0a19');
      g.fillStyle=grad;g.fillRect(75*TS,top,130*TS,100);
      const r=mulberry32(998);
      for(let j=0;j<320;j++){
        g.fillStyle='rgba(194,204,238,'+r()*.37+')';
        g.fillRect((75+r()*130)*TS+Math.cos(j+game.t)*3,top+r()*40,4+r()*26,.6);
      }
    }
    if(cx<353*TS)for(let tx=13;tx<=346;tx+=7+(tx%6)){
      const x=tx*TS;
      if(x<cx-70||x>cx+W+70||Math.abs(tx-100)<3||Math.abs(tx-173)<3||SHRINES.some(s=>Math.abs(s.tx-tx)<4))continue;
      const y=surfaceRow(tx)*TS;
      blitSalt('salts',saltImages.props,1133,280,652,406,x,y+4,13+tx%27,1,.63);
    }
    g.restore();
  }
  function paintTrestle(c,l,r,row){
    const width=(r-l+1)*TS, parts=Math.max(1,Math.round(width/128));
    const cuts=[[39,282],[334,285],[619,266]];
    for(let i=0;i<parts;i++){
      const [top,h]=cuts[(l+row*2+i)%3];
      const x=l*TS+Math.round(i*width/parts);
      const w=l*TS+Math.round((i+1)*width/parts)-x;
      const scale=clamp(w/1758,.062,.083);
      c.drawImage(saltImages.pomosty,6,top,1762,h,x-1,row*TS-.65,w+2,h*scale);
    }
  }
  const ventPhase=u=>(game.t+u*.13)%3.8;
  const scalding=t=>t>2.65&&t<3.36;
  // A vent set in a walkway would hang in the air: a rusty pipe carries it
  // down to the rock below.
  function ventPipe(x,y){
    const tx=Math.floor(x/TS);
    if(T(tx,Math.floor(y/TS))!==2)return;
    let r=Math.floor(y/TS)+1;
    while(r<LH&&T(tx,r)!==1)r++;
    const top=y+24,bottom=Math.min(r*TS+4,y+420);
    const iron=g.createLinearGradient(x-6,0,x+6,0);
    iron.addColorStop(0,'#2a1a14');iron.addColorStop(.3,'#6d4330');iron.addColorStop(.55,'#8a5a3e');
    iron.addColorStop(.8,'#4a2c1f');iron.addColorStop(1,'#1d120e');
    g.fillStyle=iron;g.fillRect(x-5.5,top,11,bottom-top);
    for(let k=top+22;k<bottom-6;k+=46){
      g.fillStyle='#3b2419';g.fillRect(x-7.5,k,15,3.2);
      g.fillStyle='rgba(198,150,110,.35)';g.fillRect(x-7.5,k,15,.8);
    }
    const shade=g.createLinearGradient(0,top,0,top+14);
    shade.addColorStop(0,'rgba(10,8,16,.55)');shade.addColorStop(1,'rgba(10,8,16,0)');
    g.fillStyle=shade;g.fillRect(x-6,top,12,14);
  }
  function paintVent(x,y,t){
    const art=saltImages.wywiew, blast=scalding(t);
    const heat=clamp((t-1.6)/1.05,0,1)*clamp((3.75-t)/.39,0,1);
    g.save();
    g.translate(x,y);
    g.drawImage(art,0,395,500,531,-16,-3,32,31);
    if(heat>0){
      g.globalCompositeOperation='lighter';
      function ember(x,y,r,a){
        const light=g.createRadialGradient(x,y,0,x,y,r);
        light.addColorStop(0,'#ffca69');light.addColorStop(.32,'#ed5f18');light.addColorStop(1,'rgba(161,32,5,0)');
        g.globalAlpha=a;g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2);
      }
      const pulse=heat*(.84+.16*Math.cos(t*22));
      ember(0,16.7,6,pulse);ember(-2.2,11.5,2,pulse);ember(2.2,11.5,2,pulse);
      ember(0,-1,blast?16:10,pulse);
      g.globalCompositeOperation='source-over';
      // Narrow warning leaks, then a continuous jet inside the 22 x 78 damage area.
      const tail=t>=3.36, lift=tail?(t-3.36)*66:0;
      const height=blast||tail?81:6+heat*17;
      for(let j=0;j<3;j++){
        const age=(game.t*2.35+j/3)%1;
        const w=(blast||tail?25:9)*(1+age*.32);
        const h=height*(.82+.25*age);
        g.save();
        g.globalAlpha=(tail?heat*heat*.6:blast?1:heat*.62)*Math.sin(Math.PI*age);
        g.translate(Math.sin(t*21+j)+(blast||tail?(j-1)*5:0),-1-lift);
        g.scale(j===1?-1:1,1);
        if(j===0)g.drawImage(art,536,20,245,910,-w*.44,-h,w,h);
        else g.drawImage(art,848,6,366,924,-w*.47,-h,w,h);
        g.restore();
      }
      if(blast){
        for(const side of [-1,1]){
          g.globalAlpha=.72;
          g.drawImage(art,536,20,245,910,side*6-8,-51+4*Math.sin(t*30+side),18,52);
        }
        g.fillStyle='#ffedbd';
        for(let i=0;i<22;i++){
          const u=(t*(2.3+i%3*.45)+i*.618)%1;
          g.globalAlpha=1-u;
          g.fillRect(Math.sin(i*37)*(5+u*10),-u*74,.65,1.8);
        }
      }
    }
    g.restore();
  }
  const gateArt=SALT?{frame:painting(new Image(),'brama_rama','assets/zupa/brama_rama.webp'),
    grille:painting(new Image(),'brama_krata','assets/zupa/brama_krata.webp')}:{};
  let gateLift=-1;
  function machinery(cx,cy){
    g.save();
    wheels.forEach(([u,v],i)=>{
      const x=u*TS+8,y=v*TS;
      if(Math.abs(x-cx-W/2)>W/2+40)return;
      const on=save.wheels[i];
      blitSalt('wheel',saltImages.props,59,80,480,607,x+4,y+1,60,1,on?.73:1);
      if(on){
        g.fillStyle='#98eee1';g.beginPath();g.arc(x-1,y-40,2.4,0,Math.PI*2);g.fill();
      }
      addLight(x,y-38,55,.8,on?'rgba(130,206,244,':'rgba(255,176,77,');
    });
    // The gate to the Choir: a portal set in the salt rock, its grille slides up behind the lintel.
    const gx=206*TS,floor=27*TS,want=openGrille()?122:0;
    gateLift=gateLift<0?want:gateLift+(want-gateLift)*.05;
    if(Math.abs(gx-cx-W/2)<W/2+100){
      if(ready(gateArt.grille)){
        const w=96,h=w*gateArt.grille.naturalHeight/gateArt.grille.naturalWidth;
        g.save();g.beginPath();g.rect(gx-w,floor-205,w*2,205);g.clip();
        g.drawImage(gateArt.grille,gx-w/2,floor+3-h-gateLift,w,h);
        g.restore();
      }
      if(ready(gateArt.frame)){
        const h=250,w=h*gateArt.frame.naturalWidth/gateArt.frame.naturalHeight;
        g.drawImage(gateArt.frame,gx-w/2,floor-h,w,h);
      }
    }
    vents.forEach(([u,v])=>{
      const x=u*TS+8,y=v*TS,t=ventPhase(u);
      if(Math.abs(x-cx-W/2)>W/2+20)return;
      if(saltReady(saltImages.wywiew))return paintVent(x,y,t);
      g.fillStyle='#251219';g.fillRect(x-13,y-4,26,8);
      for(let j=-2;j<=2;j++){
        g.fillStyle=t>2?'#ffbd63':'#995337';g.fillRect(x+j*5-1,y-3,3,5);
      }
      if(t<1.6)return;
      const force=scalding(t);
      const size=force?85:23;
      for(let i=0;i<22;i++){
        const w=(game.t*(force?2.9:1.55)+i/22)%1;
        g.globalAlpha=(1-w)*(force?.62:.26);
        const xx=x+Math.sin(i*12+w)*8,yy=y-size*w,r=6+14*w;
        const fog=g.createRadialGradient(xx,yy,0,xx,yy,r);
        fog.addColorStop(0,i%2?'#fff1c8':'#d7c5d5');fog.addColorStop(1,'rgba(215,200,215,0)');
        g.fillStyle=fog;g.fillRect(xx-r,yy-r,r*2,r*2);
      }
      g.globalAlpha=1;
    });
    g.restore();
  }
  function mineStep(){
    const p=player;
    if(!openGrille()&&p.x+p.w>206*TS-16){
      p.x=206*TS-16-p.w;p.vx=Math.min(0,p.vx);
    }
    if(game.bossActive)p.x=Math.max(p.x,360*TS+4);
    if(!pAlive())return;
    if(p.onGround&&(pressed.interact||pressed.up)){
      const i=nearWheel();
      if(i>=0){
        save.wheels[i]=true;
        banner(openGrille()?'Krata podniesiona':'Pierwsza śluza zamknięta',openGrille()?'Przejście do Chóru Głuchych jest wolne':'Druga śluza leży po drugiej stronie jeziora');
        sfx.bell();shake(4);writeSave();
      }
    }
    for(const [u,v] of vents){
      if(scalding(ventPhase(u))&&aabb({x:u*TS-3,y:v*TS-78,w:22,h:78},p))hitPlayer(14,u*TS+8,false);
    }
  }
  const miners = {
    wozak:{w:44,h:41,hp:50,ash:45,row:0,speed:30,range:150,prep:.8,act:.62,rest:1.05},
    warzelnik:{w:22,h:49,hp:44,ash:55,row:1,speed:24,range:166,prep:.87,act:.38,rest:1.24},
    solnica:{w:20,h:52,hp:38,ash:50,row:2,speed:27,range:143,prep:.75,act:.43,rest:.98},
    zupnik:{w:35,h:62,hp:120,ash:105,row:3,speed:40,range:66,prep:.85,act:.34,rest:1.16}
  };
  let echoes=[];
  function saltWave(x,y,dir,delay,dmg,widow=false){
    echoes.push({x,y,dir,delay,dmg,life:1.17,hit:false,widow});
  }
  function wavesStep(dt){
    for(const o of echoes){
      o.delay-=dt;
      if(o.delay>0)continue;
      o.life-=dt;o.x+=dt*o.dir*158;
      if(!o.hit&&aabb({x:o.x-11,y:o.y-22,w:22,h:23},player)&&hitPlayer(o.dmg,o.x,false))o.hit=true;
    }
    echoes=echoes.filter(o=>o.life>0);
  }
  function wavesPaint(){
    for(const o of echoes){
      if(o.widow&&o.delay<=0&&vfx('wdowa',0,o.x-o.dir*8,o.y-15,64,o.dir,Math.min(1,o.life*6)))continue;
      // the salt wave of the salt-women, and its mark on the ground before it rolls
      if(!o.widow&&(o.delay>0?vfx(ZAP,3,o.x,o.y-3,40,1,1.2):vfx(MAT,0,o.x-o.dir*10,o.y-11,46,o.dir,Math.min(1,o.life*6))))continue;
      g.save();g.translate(o.x,o.y);g.scale(o.dir,1);
      g.globalAlpha=o.delay>0?.4:Math.min(1,o.life*6);
      for(let j=0;j<7;j++){
        const x=12-5*j;
        const h=(8+Math.sin(j*.83+.12)*7)*(o.delay>0?.55:1.6);
        const grad=g.createLinearGradient(x-5,0,x+6,-h);
        grad.addColorStop(0,'#2d3762');grad.addColorStop(.72,'#95c9de');grad.addColorStop(1,'#ffffff');
        g.fillStyle=grad;g.beginPath();g.moveTo(x-6,1);g.lineTo(x+2,1);g.lineTo(x+6,-h);g.fill();
      }
      g.restore();
    }
  }
  function minerStep(e,dt){
    const d=miners[e.type],blind=e.type==='zupnik',cart=e.type==='wozak';
    const inLane=distY(e)<58&&pAlive();
    const audible=(player.onGround&&Math.abs(player.vx)>42)||game.t<(player.landingNoise||0)||player.state==='attack'||player.state==='dodge';
    const landing=blind&&game.t<(player.landingNoise||0);
    const aggro=inLane&&distX(e)<(landing?246:185)&&(!blind||audible||distX(e)<33);
    if(aggro){e.noise=landing?1.8:1.1;e.heard=pcx()}
    e.noise=(e.noise||0)-dt;
    e.atk=null;
    if(e.state==='stagger'||e.state==='stun'){walkerCommon(e,dt);return}
    const stop=()=>{e.vx=0;e.state='recover';e.t=0};
    if(e.state==='windup'){
      if(blind&&e.t<.38&&audible)e.dir=dirTo(e);
      if(e.t>=d.prep){
        e.state='strike';e.t=0;e.atkHit=false;sfx.swingE();
        if(e.type==='solnica'){
          saltWave(e.x+e.w/2,e.y+e.h,e.dir,0,17);
          saltWave(e.x+e.w/2,e.y+e.h,e.dir,.86,13);
        }
        if(e.type==='warzelnik')hazards.push({x:e.aim,gy:e.aimY,t:0,warn:.28,strike:.55,fire:true});
        if(blind)shake(4);
      }
    }else if(e.state==='strike'){
      if(cart){
        e.vx=e.dir*Math.min(275,114+e.t*440);
        e.atk={x:e.x-2,y:e.y+12,w:e.w+4,h:29,dmg:21,parry:false};
        const crash=wallAhead(e)||e.hitWall;
        if(crash||!groundAhead(e)){
          stop();
          if(crash){
            e.state='stun';e.stun=1.42;shake(2);sfx.clang();
            emit(e.x+(e.dir>0?e.w:0),e.y+24,14,{colors:SPARK,spread:85,vy:-42,life:.42,glow:true});
          }
          return;
        }
      }else if(blind){
        e.atk=Object.assign(front(e,50,48,14),{dmg:30,parry:true});
      }else e.atk=Object.assign(front(e,28,34,10),{dmg:14,parry:true});
      if(e.t>d.act)stop();
    }else if(e.state==='recover'){
      e.vx=0;
      if(e.t>d.rest){e.state='patrol';e.t=0}
    }else{
      e.vx=0;
      if(e.noise<=0||!inLane)return;
      e.dir=e.heard>e.x+e.w/2?1:-1;
      if(Math.abs(e.heard-e.x-e.w/2)<d.range&&e.cd<=0){
        e.state='windup';e.t=0;e.aim=e.heard;
        if(e.type==='warzelnik'){
          e.aim=clamp(pcx()+clamp(player.vx*.83,-93,93),
            gathering?gathering.left*TS+12:3*TS,gathering?gathering.right*TS-12:(LW-5)*TS);
          const ground=surfaceRow(Math.floor(e.aim/TS))*TS;
          e.aimY=Math.abs(ground-e.y-e.h)<64?ground:e.y+e.h;
        }
        if(blind||cart)sfx.growl();else sfx.ray();
      }else if(groundAhead(e)&&!wallAhead(e))e.vx=d.speed*e.dir;
    }
  }
  // ---- Słona Wdowa ----
  const WDOWA_L=361*TS,WDOWA_R=411*TS,WDOWA_TALL=112;
  const WDOWA_MOVES={claws:{w:.6,a:.4,r:.8},veil:{w:.65,a:.4,r:.8},pillars:{w:.7,a:.9,r:.7},tide:{w:.75,a:.5,r:.8},
    rain:{w:.7,a:1.1,r:.7},vanish:{w:.4,a:1.1,r:.7},blades:{w:.45,a:.85,r:.7},shards:{w:.6,a:.4,r:.7},
    whirl:{w:.5,a:1.1,r:.8},spikes:{w:.65,a:.8,r:.7},statue:{w:.5,a:.8,r:.6},lunge:{w:.5,a:.5,r:.8}};
  function widowFight(b,dt){
    const M=WDOWA_MOVES[b.move]||{w:.5,a:.5,r:.5},x=b.x+b.w/2,two=b.phase===2,floor=b.y0+b.h;
    const fit=v=>clamp(v,WDOWA_L+12,WDOWA_R-12);
    if(b.state==='idle'){
      b.dir=dirTo(b);
      if(distX(b)>60)b.x+=b.dir*(two?96:84)*dt;
      if((distX(b)<78&&b.t>.3)||b.t>1.5){
        b.move=two?bossPick(b,['blades','blades','whirl','statue','spikes'],['shards','lunge','spikes','whirl'],78)
          :bossPick(b,['claws','claws','veil','pillars','vanish'],['veil','tide','rain','pillars'],78);
        bossGo(b,'warn');b.hits=0;
        if(['pillars','rain','tide','spikes','statue','vanish'].includes(b.move))sfx.ray();
      }
    }else if(b.state==='warn'){
      if(b.t<M.w*.6)b.dir=dirTo(b);
      if(b.move==='vanish')b.aim=fit(pcx()+dirTo(b)*52);
      if(b.t>=M.w){
        bossGo(b,'strike');
        switch(b.move){
          case 'pillars':for(const o of [0,-62,62])hazards.push({x:fit(pcx()+o),gy:floor,t:0,warn:.5+Math.abs(o)/420,strike:.25,salt:true});break;
          case 'rain':
            for(let i=0;i<5;i++)hazards.push({x:fit(WDOWA_L+(i+.5)*(WDOWA_R-WDOWA_L)/5+rand(-14,14)),gy:floor,t:0,warn:.6+i*.13,strike:.22,salt:true});
            hazards.push({x:fit(pcx()),gy:floor,t:0,warn:.85,strike:.22,salt:true});break;
          case 'tide':saltWave(x,floor,b.dir,0,18,true);if(two)saltWave(x,floor,b.dir,.9,14,true);break;
          case 'spikes':for(let i=1;i<=6;i++)hazards.push({x:fit(x+b.dir*i*34),gy:floor,t:0,warn:.18+i*.08,strike:.25,salt:true});break;
          case 'shards':b.shards=[-1,0,1].map(k=>({x:x+b.dir*20,y:floor-62,vx:b.dir*230,vy:k*55-20,t:0,dir:b.dir}));sfx.swingE();break;
          case 'statue':b.statue={x,dir:b.dir,t:0};break;
          default:sfx.swingE();
        }
      }
    }else if(b.state==='strike'){
      const t=b.t;let done=t>M.a;
      switch(b.move){
        case 'claws':
          if(t<.25)b.x+=b.dir*160*dt;
          if(t>.08&&t<.28)b.atk={...front(b,60,50,b.h-60),parry:true,dmg:18};
          break;
        case 'veil':if(t>.1&&t<.28)b.atk={...front(b,110,22,b.h-62),parry:true,dmg:16};break;
        case 'vanish':
          b.hidden=t<.55;
          if(b.hidden)b.x=b.aim-b.w/2;
          else if(!b.landed){b.landed=1;b.dir=dirTo(b);sfx.swingE()}
          if(t>.7&&t<.9)b.atk={...front(b,62,50,b.h-60),parry:true,dmg:17};
          break;
        case 'blades':{
          const i=Math.floor(t/.38);
          if(i<2&&t-i*.38<.15){
            if(b.hits<=i){b.hits=i+1;b.atkHit=false;b.dir=dirTo(b);if(i)sfx.swingE()}
            b.atk={...front(b,70,60,b.h-70),parry:true,dmg:21};
          }
          break;
        }
        case 'whirl':
          // a spinning blade of salt: it cuts again every third of a second
          b.x+=b.dir*170*dt;
          if(Math.floor(t/.3)!==b.hits){b.hits=Math.floor(t/.3);b.atkHit=false;sfx.swingE()}
          b.atk={x:b.x-10,y:b.y+20,w:b.w+20,h:b.h-20,dmg:9,parry:false};
          if(b.x<=WDOWA_L||b.x>=WDOWA_R-b.w)done=true;
          break;
        case 'statue':if(t<.4)b.x-=b.dir*150*dt;break;
        case 'lunge':
          if(t<.3)b.x+=b.dir*330*dt;
          if(t<.35)b.atk={...front(b,56,30,b.h-36),parry:true,dmg:22};
          break;
      }
      if(done){b.hidden=false;b.landed=0;bossGo(b,'recover')}
    }else if(b.state==='recover'&&b.t>M.r)bossGo(b,'idle');
    b.x=clamp(b.x,WDOWA_L,WDOWA_R-b.w);
    if(b.atk)checkEnemyAttack(b);
  }
  // salt shards to parry, and the empty crust she leaves, which bursts
  function widowBits(b,dt){
    const floor=b.y0+b.h;
    if(b.shards){
      for(const s of b.shards){
        s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=60*dt;
        if(s.t>1.6||s.y>floor||s.x<WDOWA_L-30||s.x>WDOWA_R+30){s.dead=true;continue}
        if(aabb({x:s.x-7,y:s.y-5,w:14,h:10},player)){
          const r=hitPlayer(14,s.x,true);
          if(r==='parry')parryFx();
          if(r)s.dead=true;
        }
        if(s.dead)emit(s.x,s.y,8,{colors:['#eef4fa','#bcd8e6'],spread:60,vy:-40,life:.4,grav:200});
      }
      b.shards=b.shards.filter(s=>!s.dead);
      if(!b.shards.length)b.shards=null;
    }
    const s=b.statue;
    if(s){
      s.t+=dt;
      if(s.t>1.3&&!s.boom){
        s.boom=true;shake(5);sfx.quake();
        emit(s.x,floor-40,24,{colors:['#eef4fa','#bcd8e6','#f2d6dc'],spread:150,vy:-90,life:.7,grav:300});
        if(aabb({x:s.x-60,y:floor-70,w:120,h:70},player))hitPlayer(22,s.x,false);
      }
      if(s.t>1.8)b.statue=null;
    }
  }
  function widowCel(b){
    const t=b.t,two=b.phase===2,st=b.state,mv=b.move,A=two?2:0,B=two?3:1;
    const walk=()=>[A,distX(b)>60?Math.floor(t*6)%4:0];
    if(st==='dying')return [3,t<1?14:15];
    if(st==='intro'||st==='dormant')return [0,st==='dormant'?0:Math.floor(t*4)%4];
    if(st==='phase')return [1,t<.9?14:15];
    if(st==='stun')return [B,13];
    if(st==='idle')return b.flash>.06?[B,12]:walk();
    const M=WDOWA_MOVES[mv]||{w:1},k=t/M.w;
    if(st==='warn')return {claws:[0,k<.5?4:5],veil:[0,k<.5?8:9],pillars:[0,k<.5?12:13],tide:[1,k<.5?0:1],rain:[1,k<.5?4:5],
      vanish:[1,8],blades:[2,4],shards:[2,k<.5?8:9],whirl:[2,12],spikes:[3,k<.5?0:1],statue:[3,4],lunge:[3,8]}[mv]||walk();
    if(st==='strike')switch(mv){
      case 'claws':return [0,t<.15?6:7];
      case 'veil':return [0,t<.22?10:11];
      case 'pillars':return [0,t<.4?14:15];
      case 'tide':return [1,t<.2?2:3];
      case 'rain':return [1,t<.5?6:7];
      case 'vanish':return [1,t<.55?9:t<.7?10:11];
      case 'blades':return [2,t<.19?5:t<.38?6:t<.57?5:7];
      case 'shards':return [2,t<.2?10:11];
      case 'whirl':return [2,13+Math.floor(t*10)%2];
      case 'spikes':return [3,t<.3?2:3];
      case 'statue':return [3,t<.3?5:7];
      case 'lunge':return [3,t<.15?9:t<.35?10:11];
    }
    const last={claws:[0,7],veil:[0,11],pillars:[0,15],tide:[1,3],rain:[1,7],vanish:[1,11],blades:[2,7],shards:[2,11],
      whirl:[2,15],spikes:[3,3],statue:[3,7],lunge:[3,11]}[mv];
    return last&&t<.35?last:walk();
  }
  function paintWidowNew(b){
    const x=b.x+b.w/2,by=b.y+b.h+2,st=b.state,floor=b.y0+b.h,two=b.phase===2;
    if(Math.abs(x-game.camX-W/2)>W/2+170)return;
    const s=b.statue;
    if(s){
      const quake=s.t>.9&&!s.boom?Math.sin(game.t*60)*1.5:0;
      if(!s.boom)paintSheet('wdowa',WDOWA_TALL,[3,4],s.x+quake,floor+2,s.dir,.8,1);
      else vfx('wdowa',3,s.x,floor-24,120,1,clamp(2*(1-(s.t-1.3)/.5),0,1));
      addLight(s.x,floor-50,50,s.boom?1:.4,'rgba(200,232,255,');
    }
    if(b.move==='vanish'&&(st==='warn'&&b.t>.2||st==='strike'&&b.hidden))vfx(ZAP,3,b.aim,floor-3,44,1,1.2);
    if(b.move==='tide'&&st==='warn')vfx(ZAP,3,x+b.dir*60,floor-3,110,b.dir,1+.4*Math.sin(game.t*10));
    for(const p of b.shards||[]){
      vfx('wdowa',3,p.x,p.y,22,p.dir,1);
      addLight(p.x,p.y,20,.5,'rgba(200,232,255,');
    }
    if(!b.hidden){
      const fl=b.flash>0?.62:st==='warn'?tele(b,WDOWA_MOVES[b.move].w*.5):0;
      const alpha=st==='dying'&&b.t>1.6?Math.max(0,(2.3-b.t)/.7):1;
      if(st==='strike'&&(b.move==='whirl'||b.move==='lunge'))for(let k=3;k>0;k--)
        paintSheet('wdowa',WDOWA_TALL,widowCel(b),x-b.dir*k*14,by,b.dir,.22/k,0);
      paintSheet('wdowa',WDOWA_TALL,widowCel(b),x,by,b.dir,alpha,fl);
    }
    if(st==='strike'){
      const t=b.t;
      if(b.move==='claws'&&t<.35)vfx('wdowa',2,x+b.dir*30,by-50,80,b.dir,1,.3+.7*clamp(t/.2,0,1));
      if(b.move==='veil'&&t<.35)vfx('wdowa',2,x+b.dir*62,by-62,124,b.dir,.9,.3+.7*clamp(t/.2,0,1),26);
      if(b.move==='blades'&&t<.76)vfx('wdowa',2,x+b.dir*34,by-60,84,b.dir,1-(t%.38)/.38);
      if(b.move==='lunge'&&t<.4)vfx('wdowa',2,x+b.dir*34,by-30,80,b.dir,1,1,24);
      if(b.move==='whirl')vfx('wdowa',3,x,by-50,96,Math.floor(t*10)%2?1:-1,.8);
      if(b.move==='vanish'&&t>.55&&t<.9)vfx('wdowa',3,x,by-20,60,1,clamp((.9-t)*3,0,1));
    }
    if(st==='phase')vfx('wdowa',3,x,by-18,36+40*clamp(b.t/.5,0,1),1,clamp((1.8-b.t)*2,0,1));
    if(st!=='dying')addLight(x,by-60,two?70:56,.55,'rgba(139,217,243,');
  }
  // A boss sheet can finish loading in the middle of a blow drawn without it.
  // The painted fight does not know that blow, so the boss starts again from rest
  // instead of standing frozen in its windup.
  function handOver(b,fresh,rest){
    const was=b.fresh;b.fresh=fresh;
    if(!fresh||was!==false||['idle','pursue','stun','phase','intro','dying','dormant'].includes(b.state))return false;
    b.state=rest;b.t=0;b.atk=null;b.vx=0;return true;
  }
  function widowStep(b,dt){
    b.t+=b.state==='recover'?dt*1.15:dt;b.flash=Math.max(0,b.flash-dt);
    const change=state=>{b.state=state;b.t=0;b.atk=null;b.vx=0};
    const mid=()=>b.x+b.w/2;
    if(b.state==='dormant'){
      if(pcx()>368*TS&&player.onGround&&pAlive()){
        game.bossActive=true;b.round=0;change('intro');sfx.bell();
        banner('Słona Wdowa','Ta, która czeka pod wodą',true);
      }
      return;
    }
    const fresh=sheetReady('wdowa');
    if(fresh){bossRest(b);widowBits(b,dt)}
    if(b.state==='dying'){
      b.double=null;echoes=[];b.shards=b.statue=null;if(b.t>2.3)finishBoss();return;
    }
    if(b.phase===1&&b.hp<=b.maxHp/2){
      b.phase=2;change('phase');echoes=[];hazards=[];b.double=null;shake(6);sfx.bell();
      banner('Pęknięte lustro','Odbicie powtarza jej gest');
    }
    if(b.state==='phase'||b.state==='intro'){
      if(b.t>1.8)change('idle');return;
    }
    if(b.state==='stun'){
      b.stun-=dt;if(b.stun<=0){b.riposte=false;change('idle')}return;
    }
    if(handOver(b,fresh,'idle'))return;
    if(fresh)return widowFight(b,dt);
    if(b.state==='idle'){
      b.dir=dirTo(b);
      if(distX(b)>80)b.x+=b.dir*dt*(b.phase===1?92:106);
      if(b.t>.42){
        b.move=distX(b)>146?'rain':['tide','sweep','rain','sweep'][b.round++%4];
        b.aim=pcx();change('windup');sfx.ray();
        if(b.move==='rain'){
          for(let offset of [0,-57,57])hazards.push({x:b.aim+offset,t:0,gy:30*TS,warn:1.15,strike:.22,salt:true});
        }
      }
    }else if(b.state==='windup'){
      if(b.t>1.1){
        change('strike');b.atkHit=false;sfx.swingE();
        if(b.move==='tide')saltWave(mid(),30*TS,b.dir,0,16,true);
        if(b.phase===2){
          const x=clamp(b.aim-b.dir*80,361*TS,410*TS);
          b.double={x,dir:b.dir,t:0,move:b.move};
          if(b.move==='tide')saltWave(x,30*TS,b.dir,.92,14,true);
          if(b.move==='rain')hazards.push({x:pcx(),gy:30*TS,t:0,warn:1.02,strike:.24,salt:true});
        }
      }
    }else if(b.state==='strike'){
      if(b.move==='sweep'){
        b.x=clamp(b.x+b.dir*242*dt,361*TS,411*TS-b.w);
        b.atk=Object.assign(front(b,47,45,34),{parry:true,dmg:19});
        checkEnemyAttack(b);
      }
      if(b.state==='strike'&&b.t>.43)change('recover');
    }else if(b.state==='recover'){
      b.x=clamp(b.x+backstep(b,.6)*dt,361*TS,411*TS-b.w);
      if(b.t>(b.phase===2?1.05:1.25))change('idle');
    }
    if(b.double){
      const o=b.double;o.t+=dt;
      if(o.move==='sweep'&&o.t>.85&&o.t<1.28){
        o.x+=dt*220*o.dir;
        if(!o.hit&&aabb({x:o.x-21,y:435,w:42,h:45},player)&&hitPlayer(13,o.x,false))o.hit=true;
      }
      if(o.t>1.45)b.double=null;
    }
  }
  // Draw independent atlas frames. Repeated alpha compositing removes the translucent atlas matte.
  const spritesMine=new Map();
  function blitSalt(id,im,sx,sy,sw,sh,x,y,h,dir,opacity=1,flash=false){
    if(!saltReady(im))return;
    if(!spritesMine.has(id)){
      const cv=mk(sw,sh),c=cv.getContext('2d');
      c.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);
      c.globalCompositeOperation='destination-in';
      for(let i=0;i<5;i++)c.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);
      const full=mk(sw,sh),f=full.getContext('2d');
      for(let i=0;i<3;i++)f.drawImage(cv,0,0);
      spritesMine.set(id,full);
    }
    const sprite=spritesMine.get(id);
    g.save();g.translate(x,y);g.scale(dir,1);g.globalAlpha=opacity;
    if(flash)g.filter='brightness(210%)';
    const w=sw*h/sh;
    g.drawImage(sprite,-w/2,-h,w,h);g.restore();
  }
  function minerPaint(e){
    const d=miners[e.type],row=d.row;
    if(Math.abs(e.x-game.camX-W/2)>W/2+85)return;
    const frame=e.state==='windup'?2:e.state==='strike'?3:Math.abs(e.vx)>4?Math.floor(e.anim*8)%2:0;
    const x=e.x+e.w/2,y=e.y+e.h;
    const top=[0,303,616,934][row],base=[271,596,912,1234][row];
    const off=frame===3?[9,10,9,10][row]:0;
    if(frame===2){
      addLight(x,y-30,65,.93,row===2?'rgba(130,234,255,':'rgba(255,87,35,');
      if(row===1){
        if(!vfx(ZAP,0,e.aim,e.aimY-3,40,1,1.1)){g.fillStyle='#ffb456';g.fillRect(e.aim-12,e.aimY-2,24,2)}
        addLight(e.aim,e.aimY,40,.8,'rgba(255,127,30,');
      }
    }
    if(row===1)addLight(x+e.dir*15,y-20,44,.8,'rgba(255,165,83,');
    if(e.state==='stun')stunMark(x,e.y-8);
    if(row===3&&e.state==='patrol'&&e.noise>0){
      g.strokeStyle='#ffcf91';g.lineWidth=.85;g.beginPath();g.arc(x,y-58,8+e.anim*14%9,-2.5,-.6);g.stroke();
    }
    blitSalt(e.type+frame,saltImages.ruch,frame*313,top,313,base-top,x+off*e.dir,y+1,[55,57,57,69][row],e.dir,1,e.flash>0);
  }
  function widowCast(move,progress){
    const row=move==='sweep'?4:move==='tide'?8:12;
    return row+(progress<.45?0:progress<1?1:progress<1.22?2:3);
  }
  function widowPose(b){
    const t=b.t;
    switch(b.state){
      case 'intro': case 'phase': return [12,13,14,15,13,12][Math.min(5,Math.floor(t/.3))];
      case 'idle': return Math.floor(t*7)%4;
      case 'windup': return widowCast(b.move,t/1.1);
      case 'strike': return widowCast(b.move,1+t);
      case 'recover': return t<.28?widowCast(b.move,1.4):t<.58?11:0;
      case 'dying': case 'stun': return t<.24?11:null;
      default: return 0;
    }
  }
  function widowPaint(b){
    if(sheetReady('wdowa'))return paintWidowNew(b);
    if(Math.abs(b.x-game.camX-W/2)>W/2+118)return;
    const x=b.x+b.w/2,y=30*TS,wind=b.state==='windup',cast=b.move==='sweep'?2:1;
    const frame=b.state==='dying'||b.state==='stun'?3:b.state==='strike'||wind&&b.t>.57?cast:b.state==='phase'?1:0;
    const pose=widowPose(b);
    function spirit(i,xx,dir,opacity,flash,n){
      if(n!==null && saltReady(bossArt) && heroReady){
        drawPose(bossArt,window.BOSS_FRAMES[n],xx,y+1,dir,flash?.62:0,opacity);
        return;
      }
      const left=[26,466,895,1344][i],w=[325,330,431,420][i];
      blitSalt('w'+i,saltImages.obsada,left,445,w,429,xx+dir*[9,10,19,4][i],y+1,94,dir,opacity,flash);
    }
    g.save();g.translate(0,y+2);g.scale(1,-.66);g.translate(0,-y);
    // The mirror anticipates the impact. The second body attacks later.
    spirit(wind?cast:frame,x,b.dir,wind?.94:.43,false,wind?widowCast(b.move,1):pose);
    g.restore();
    spirit(frame,x,b.dir,b.state==='dying'?clamp((2.3-b.t)*.88,0,1):1,b.flash>0,pose);
    if(b.double){
      const o=b.double;
      const delay=o.move==='sweep'?.85:o.move==='tide'?.92:1.02;
      spirit(o.t>delay?o.move==='sweep'?2:1:0,o.x,o.dir,clamp(Math.min(o.t,1.45-o.t),0,.62),false,widowCast(o.move,o.t/delay));
      addLight(o.x,y-28,72,.72,'rgba(110,208,255,');
    }
    if(wind&&b.move==='tide'&&vfx(ZAP,3,x+b.dir*60,y-3,110,b.dir,1+.4*Math.sin(game.t*10))){}
    else if(wind&&b.move==='tide'){
      for(let j=1;j<=6;j++){
        g.fillStyle='rgba(180,232,245,'+(.35+.3*Math.sin(j+game.t*10))+')';
        g.fillRect(x+b.dir*j*17-6,y-2,12,2);
      }
    }
    if(wind)addLight(x,y+20,80,.95,'rgba(139,217,243,');
    const a=b.move!=='sweep'?0:b.state==='strike'?1:b.state==='recover'&&b.t<.25?1-b.t/.25:0;
    if(a)vfx('wdowa',2,x+b.dir*30,y-34,80,b.dir,a,b.state==='strike'?.3+.7*clamp(b.t/.2,0,1):1);
    const o=b.double;
    if(o&&o.move==='sweep'&&o.t>.85)vfx('wdowa',2,o.x+o.dir*20,y-32,70,o.dir,.75*clamp((1.45-o.t)*4,0,1));
    if(b.state==='phase')vfx('wdowa',3,x,y-18,36+24*clamp(b.t/.5,0,1),1,clamp((1.8-b.t)*2,0,1));
  }
  // width, height, health and ash; health follows the land like their blows
  function gemKinds(list){
    const o={};
    for(const [k,[w,h,hp,ash]] of Object.entries(list))o[k]={w,h,hp:Math.round(hp*GEM_TIER),ash:Math.round(ash*GEM_TIER)};
    return o;
  }
  const ETYPES = {
    hajduk:{w:22,h:51,hp:78,ash:65},dama:{w:20,h:52,hp:57,ash:80},
    marszalek:{w:32,h:65,hp:164,ash:210},
    jedza:{w:23,h:55,hp:85,ash:85,row:0},skazaniec:{w:27,h:62,hp:112,ash:90,row:1},
    wislanica:{w:22,h:54,hp:78,ash:85,row:2},
    krukarz:{w:20,h:48,hp:72,ash:75},halabardnik:{w:24,h:58,hp:125,ash:100},
    rusalka:{w:20,h:52,hp:76,ash:80},zbojnik:{w:22,h:54,hp:98,ash:90},
    ...gemKinds({planetnik:[22,54,90,90],skalnik:[36,70,170,120],juhas:[20,54,95,85],dziad:[20,50,96,75],
      owczarz:[22,54,95,85],wilkolak:[30,44,85,85],skarbnik:[22,48,100,95],posag:[26,62,150,110],
      poludnica:[20,54,80,75],pokutnik:[26,58,120,95],wodnik:[22,48,95,90]}),
    weglarz:{w:29,h:56,hp:93,ash:73},wypalony:{w:20,h:51,hp:62,ash:55},
    niawka:{w:21,h:54,hp:79,ash:68},czuhajster:{w:46,h:79,hp:315,ash:370},
    bartnik:{w:23,h:54,hp:64,ash:61},bladnik:{w:19,h:25,hp:32,ash:40,fly:true},mamuna:{w:23,h:54,hp:70,ash:65},
    ...miners,
    utopiec: { w: 18, h: 44, hp: 34, ash: 30 },
    popielnik: { w: 18, h: 44, hp: 34, ash: 30 },
    bies: { w: 36, h: 60, hp: 100, ash: 80 },
    ognik: { w: 14, h: 14, hp: 16, ash: 25, fly: true },
    boss: SOURCE?{w:30,h:83,hp:1900,ash:4000}:TATRY?{w:34,h:89,hp:2020,ash:3400}:HIGH?{w:34,h:89,hp:1210,ash:2800}:WOOD ? {w:62,h:117,hp:880,ash:2200} : { w: 32, h: 84, hp: SALT?750:600, ash: 1500 }
  };
  function makeEnemy(type, tx, ty) {
    const d = ETYPES[type];
    const e = {
      type,
      x: tx * TS,
      y: d.fly ? ty * TS : ty * TS - d.h,
      w: d.w,
      h: d.h,
      vx: 0,
      vy: 0,
      hp: d.hp,
      maxHp: d.hp,
      dir: -1,
      state: d.fly ? 'idle' : type === 'utopiec' ? 'hidden' : type === 'popielnik' ? 'kneel' : 'patrol',
      t: 0,
      cd: 0.6,
      onGround: false,
      flash: 0,
      stun: 0,
      riposte: false,
      lastHit: -1,
      atk: null,
      atkHit: false,
      alive: true,
      anim: Math.random() * 10,
      ash: d.ash,
      move: '',
      combo: 0,
      rec: 0.5,
      phase: 1
    };
    e.hx = e.x;
    e.hy = e.y;
    return e;
  }
  // The seven castle interiors share the last flat stretch of Rozstaje.
  // Distinguish rooms in saves so a shade never leaks through the floors.
  const castleBase=565*TS;
  const rooms=['Dziedziniec','Sala balowa','Galeria przodków','Kaplica Strzygowida',
    'Krypty rodowe','Kaplica dwóch dusz','Wieża pierwszego dzwonu','Chór muzykantów',
    'Ogrody milczenia','Czarna fosa','Bastion straży'];
  const castleClue=['Pomódl się przy kapliczce.','Unieś gromnicę pod żyrandolem.',
    'Spójrz na portret w masce.','Zbadaj pieczęć na ołtarzu.',
    'Posłuchaj głosu z trumny.','Za ołtarzem są schody na wieżę.','Uderz w dzwon.',
    'Górą do pulpitu  ·  Dołem do kaplicy','Na dłoni anioła czerwieni się nić.',
    'Górą na bastion  ·  Dołem do przepustu','Przejdź przez bramę na dziedziniec.'];
  const court={2:'hajduk',3:'dama',4:'marszalek',9:'utopiec',10:'hajduk'};
  const courtNames={2:'Upadły Hajduk',3:'Dama',4:'Pancerny Marszałek',10:'Ostatnia warta Hajduka'};
  let castleArt,raised=false,castleTick=0,songUntil=0;
  const roomWidth=()=>castleRoom===5?816:675;
  // The moat and the choir are climbed. Their painting hangs in the world from
  // this height, and the camera stops there, so ledges never slide against it.
  const TALL_TOP=217;
  const shadeHere=()=>save.shade&&(save.shade.room??-1)===castleRoom;
  const discovered=()=>!!(save.castleScenes & (1<<castleRoom));
  function enterCastle(n,at,row=30){
    const from=castleRoom;
    castleRoom=n;
    raised=false;
    game.bossActive=false;
    game.fade=.48;
    player.x=castleBase+at-player.w/2;
    player.y=row*TS-PH;
    player.drop=0;
    player.vx=player.vy=0;
    player.lastSafe={x:player.x,y:player.y};
    player.dir=n===7?(row===22?-1:1):n>=8||from>=8?(at>450?-1:1):n===3&&from===7?1:n<from?-1:1;
    player.state='idle';
    player.cuts=[];
    player.onGround=true;
    parts.length=floaters.length=0;
    projs=[];hazards=[];enemies=[];corpses=[];boss=null;
    if(n===-1){
      spawnWorld();
      game.area=-1;
    }else{
      castleArt ||= window.createLancut(g,painting,(key,dur,vol)=>{
        if(musicOn)tone(440*2**((key-69)/12),dur,'triangle',vol);
      });
      castleArt.prepare(n);
      awaitArt();
      if(court[n]&&!(save.castleGuards&(1<<n))){
        const e=makeEnemy(court[n],590,30);
        e.bob=0;
        enemies.push(e);
      }
      if(n===5&&!save.bossDead){
        boss=makeEnemy('boss',600,30);
        boss.state='dormant';
      }
      let clue=castleClue[n];
      if(enemies.length&&courtNames[n])clue=courtNames[n];
      else if(n===0&&save.lit[5])clue='Wejdź przez główną bramę.';
      if(n===0&&(save.bossDead||(save.castleScenes&16)))clue='Przy prawej wieży czeka otwarty skrót.';
      if(n===5&&boss)clue='Strzyga, córka Strzygowida';
      banner(rooms[n],clue);
    }
    snapCamera();
  }
  function castleStep(){
    if(castleRoom<0){
      if(pcx()>=castleBase && player.onGround && pAlive())enterCastle(save.bossDead?0:8,104);
      else return;
    }
    player.x=clamp(player.x,castleBase+10,castleBase+roomWidth()-player.w-10);
    castleArt.step(castleRoom,++castleTick,raised,boss?.phase===2||boss?.state==='phase'||save.bossDead);
  }
  // The garden and the courtyard connect at both ends of a loop.
  function outerPath(n,x){
    const high=player.y+PH<380;
    if(n===0 && x<77)return ['Na bastion',10,570];
    if(n===8){
      if(x<77&&!castleTrial)return ['Wróć na trakt',-1,-64];
      if(Math.abs(x-355)<43)return ['Obejrzyj czerwoną nić'];
      if(x>588)return ['Zejdź nad fosę',9,66];
    }
    if(n===9){
      if(x<55)return ['Wróć do ogrodów',8,568];
      if(high&&x>542)return ['Wejdź na bastion',10,99];
      if(x>545&&player.y+PH===480){
        if(!(save.castleScenes&256))return ['Zbadaj kratę'];
        if(enemies.some(e=>e.alive))return ['Odpędź Utopca'];
        return ['Podążaj za nicią',0,108];
      }
    }
    if(n===10){
      if(x<77)return ['Wróć nad fosę',9,581,23];
      if(x>575&&!enemies.some(e=>e.alive))return ['Brama dziedzińca',0,108];
    }
    return null;
  }
  function castleAction(){
    if(castleRoom<0||echoRoom||game.bossActive||practice)return '';
    const x=pcx()-castleBase,n=castleRoom;
    if(n>=8||n===0&&x<77)return outerPath(n,x)?.[0]||'';
    if(n===7){
      const row=Math.round((player.y+PH)/TS);
      if(row===30&&x<77)return 'Galeria przodków';
      if(row===30&&x>590)return 'Kaplica Strzygowida';
      if(row===22&&Math.abs(x-426)<42&&game.t>=songUntil)return discovered()?'Zagraj ponownie':'Odczytaj nuty';
      if(row===22&&x>546)return save.choirDoor?'Dziedziniec':'Odsuń zasuwę';
      return '';
    }
    if(n===2&&discovered()&&Math.abs(x-338)<56)return 'Za portret · Chór muzykantów';
    if(n===0&&save.choirDoor&&Math.abs(x-468)<36)return 'Skrót na chór';
    if(x<77&&(n||!castleTrial))return n?'Wróć · '+rooms[n-1]:'Wróć na trakt';
    if(n===0){
      if(Math.abs(x-333)<45)return save.lit[5]?'Wejdź na bal':'Najpierw rozpal kapliczkę';
      if(x>565&&(save.bossDead||(save.castleScenes&16)))return save.bossDead?'Skrót na wieżę':'Skrót do Strzygi';
    }
    if(n===1&&Math.abs(x-338)<48)return raised?'Opuść gromnicę':'Unieś gromnicę';
    if(court[n]&&Math.abs(x-338)<56&&!enemies.some(e=>e.alive))
      return ['','','Odczytaj podpis','Obejrzyj pieczęć','Nasłuchuj'][n];
    if(n>0&&n<6&&x>roomWidth()-90){
      if(n===5)return save.bossDead?'Wejdź na wieżę':'';
      if(enemies.some(e=>e.alive))return '';
      return discovered()?rooms[n+1]:castleClue[n];
    }
    return '';
  }
  function useCastle(){
    const x=pcx()-castleBase,n=castleRoom;
    if(n>=8||n===0&&x<77){
      const [,dest,at,row]=outerPath(n,x);
      if(dest!==undefined){enterCastle(dest,at,row);return}
      if(n===8){
        save.castleScenes=(save.castleScenes||0)|(1<<8);
        writeSave();
        tone(440,1.3,'sine',.1);
        banner('Trzy ściegi','„Jeśli pójdziesz za mną, szukaj czerwieni przy wodzie”.');
      }else if(save.castleScenes&256)banner('Coś trzyma kratę','Spójrz na kręgi przy brzegu.');
      else banner('Nić na kracie','Taką samą widziałeś w ogrodzie, na dłoni anioła.');
      return;
    }
    if(n===7){
      if(player.y+PH>470){enterCastle(x<77?2:3,x<77?336:94);return}
      if(x>546){
        if(save.choirDoor){enterCastle(0,468);return}
        save.choirDoor=true;
        sfx.bell();
        banner('Odsunięto zasuwę','Z dziedzińca wrócisz prosto na balkon.');
      }else{
        const first=!discovered();
        songUntil=game.t+3.6;
        save.castleScenes=(save.castleScenes||0)|(1<<7);
        if(first)gainAsh(120,pcx(),player.y);
        banner('Kołysanka na dwa głosy','„Pierwsza już śpi. Drugiej nie umiem uciszyć”.');
        if(musicOn)[440,523,494,392,440].forEach((hz,i)=>{
          tone(hz,1,'sine',.10,1,i*.34);
          tone(hz*.75,1,'triangle',.065,1,i*.34+.65);
        });
      }
      writeSave();
      return;
    }
    if(n===2&&discovered()&&Math.abs(x-338)<56){enterCastle(7,70);return}
    if(n===0&&save.choirDoor&&Math.abs(x-468)<36){enterCastle(7,574,22);return}
    if(x<77){enterCastle(n-1,n===0?-64:n===1?379:n===6?721:574);return}
    if(n===0){
      if(!save.lit[5]&&x<565){sfx.deny();return}
      enterCastle(x>565?(save.bossDead?6:5):1,94);return;
    }
    if(x>roomWidth()-90){
      if(n===5||discovered())enterCastle(n+1,94);
      else banner(rooms[n],castleClue[n]);
      return;
    }
    if(n===1){
      raised=!raised;
      if(!raised){game.banner=null;return}
    }
    save.castleScenes=(save.castleScenes||0)|(1<<n);
    writeSave();
    tone(660,1.3,'sine',.1);
    emit(pcx(),player.y,17,{colors:EMBER,spread:35,vy:-32,life:1,glow:true,grav:0});
    const lines=[null,['Polonez milknie','„Kto wpuścił Kata na nasz bal?”'],
      ['Mrokowid','Twoja maska. Cudza twarz. Za obrazem słychać skrzypce.'],
      ['Pęknięta pieczęć','W czerwonym wosku ocalała połowa klasztornego znaku.'],
      ['Dwa głosy','„Ojcze, zamknąłeś nas obie”.  ·  Otwarto skrót z dziedzińca.']];
    banner(...lines[n]);
  }
  function castleGuard(e,dt){
    const ghost=e.type==='dama',lord=e.type==='marszalek';
    e.bob=ghost?-4+Math.sin(e.anim*3)*3:Math.sin(e.anim*10)*Math.min(1,Math.abs(e.vx)/40);
    e.x=clamp(e.x,castleBase+14,castleBase+655-e.w);
    if(walkerCommon(e,dt))return;
    if(e.state==='chase'){
      e.dir=dirTo(e);
      e.vx=e.dir*(ghost?48:lord?37:52);
      if(distX(e)<(ghost?144:lord?81:53)&&e.cd<=0){
        e.state='windup';e.t=0;e.vx=0;
        if(ghost){
          emit(e.x,e.y,13,{colors:SPARK,spread:70,life:.5,glow:true});
          e.x=clamp(pcx()-player.dir*44-e.w/2,castleBase+20,castleBase+634);
          e.dir=dirTo(e);
          tone(520,.48,'sine',.08,.54);
        }
      }
    }else if(e.state==='windup'){
      e.vx=0;
      if(e.t>(ghost?.78:lord?.67:.51)){
        e.state='strike';e.t=0;e.atkHit=false;sfx.swingE();
      }
    }else if(e.state==='strike'){
      e.vx=e.dir*(lord?148:ghost?0:68);
      e.atk={...front(e,lord?48:39,40,9),dmg:lord?25:ghost?14:16,parry:!ghost};
      if(e.t>.21&&!(lord&&again(e,90,.25,.5))){e.state='recover';e.t=0;e.vx=0}
    }else if(e.state==='recover'&&e.t>(lord?.93:.75)){
      e.state='chase';e.cd=.22;
    }
  }
  function drawCastle(cx,cy){
    const n=castleRoom, ground=480-cy;
    const tall=n===7||n===9;
    const top=tall?TALL_TOP-cy:touchMode?(n===5?-14:0):ground-239;
    const ratio=Math.min(tall?2:1,(ground-top)/239);
    // The arena is longer than the painting. Pan the distant wall more slowly.
    const pan=n===5?(game.camX-castleBase)*(roomWidth()-675)/(roomWidth()-W):0;
    g.save();
    g.translate(castleBase-cx+pan,top);
    g.scale(1,ratio);
    castleArt.backdrop(n,675,save.lit[5],discovered(),(270-top)/ratio,
      n===0&&(save.bossDead||(save.castleScenes&16)),!!(save.castleScenes&256));
    g.restore();
    g.save();g.translate(-cx,-cy);
    if(n===9){
      for(const [l,r,row] of moatLedges){
        if(roadBeams.naturalWidth)paintRoadBeam(g,565+l,564+r,row);
        else {g.fillStyle='#956937';g.fillRect(castleBase+l*TS,row*TS,(r-l)*TS,6)}
      }
    }
    if(n===7||n===0&&save.choirDoor){
      g.save();g.translate(castleBase,480);
      castleArt.balcony(n,choirLedges,discovered(),save.choirDoor);
      g.restore();
    }
    if(n===0)drawShrine(SHRINES[5]);
    if(n===6)drawBell();
    if(shadeHere())drawShade(save.shade);
    for(const e of enemies)if(e.alive){
      warnGlow(e);
      if(e.type==='utopiec'){
        millRipples(e);
        if(!spriteUtopiec(e))drawUtopiec(e);
        if(e.state==='hidden')continue;
      }else castleArt.drawGuard(e);
      g.fillStyle='#280e08';g.fillRect(e.x+e.w/2-19,e.y-16,38,3);
      g.fillStyle='#d3a062';g.fillRect(e.x+e.w/2-19,e.y-16,38*e.hp/e.maxHp,2);
    }
    if(boss)warnGlow(boss);
    if(boss&&!spriteBoss(boss))drawBoss(boss);
    if(heroReady)for(const cut of player.cuts)drawCut(cut);
    if(!spritePlayer())drawPlayer();
    if(raised&&n===1&&pAlive()){
      const x=pcx()+player.dir*17;
      if(hdReady)prop(g,'gromnica1',x,player.y+16,16);
      addLight(x,player.y,82,1,'rgba(255,176,77,');
    }
  }
  function spawnWorld() {
    echoes=[];
    gathering=opening=null;
    // Replace local patrols with the gathering, never double their numbers.
    enemies = SPAWNS.filter(([type,tx])=>!(type==='czuhajster'&&save.peace)&&!gatherings.some(a=>tx>=a.left&&tx<a.right))
      .map(s => makeEnemy(...s));
    corpses = [];
    projs = [];
    hazards = [];
    if(WOOD){roots=[];swarms=[];tolls.clear()}
    boss = passage||save.bossDead ? null : makeEnemy('boss', HIGH?827:WOOD?649:SALT?387:600, 30);
    if (boss) boss.state = 'dormant';
    game.bossActive = false;
  }
  function summonWave(a){
    const wave=a.waves[a.wave];
    const fromRight=pcx()<(a.left+a.right)*TS/2;
    wave.forEach((type,i)=>{
      const nearRight=i===0?fromRight:!fromRight;
      let tx=nearRight?a.right-3:a.left+2;
      if(i&&Math.abs(tx*TS-pcx())<65)tx=Math.floor((a.left+a.right)/2);
      const row=surfaceRow(tx);
      const e=makeEnemy(type,tx,row-(ETYPES[type].fly?4:0));
      e.bound=true;
      e.dir=dirTo(e);
      e.state=ETYPES[type].fly?'hunt':type==='popielnik'?'rise':'chase';
      e.cd=.55+i*.52;
      e.arrive=.42+i*.18;
      enemies.push(e);
      emit(e.x+e.w/2,row*TS-2,24,{colors:sealColors,spread:48,vy:-74,life:.8,grav:32,glow:true});
    });
    a.leftAlive=wave.length;
    a.pause=0;
  }
  const sealColors=WOOD?['#c1ad65','#92401a','#f7cb7f']:SALT?['#e1ebff','#7992ab','#fff5d5']:['#e97932','#ffd28b','#968178'];
  function clearArenaEffects(){
    // Honour a successful parry even if the player just crossed a seal.
    for(const shot of projs)if(shot.friendly&&shot.source.alive)finishReflection(shot);
    projs=[];hazards=[];swarms=[];echoes=[];
  }
  function gatheringStep(dt){
    if(opening&&(opening.t+=dt)>.75)opening=null;
    if(!pAlive()||game.state!=='play'||game.bossActive)return;
    if(!gathering){
      const tx=pcx()/TS;
      const a=gatherings.find(a=>!save.gatherings[a.id]&&tx>=a.left+1&&tx<=a.right-1);
      if(!a)return;
      gathering={...a,t:0,wave:0};
      game.banner=null;
      // Pursuers retreat to their own stretch of road. Do not resume a
      // frozen strike on top of the player as soon as the seal breaks.
      for(const e of enemies){
        if(!e.alive||e.bound||e.x<a.left*TS-210||e.x>a.right*TS+210)continue;
        if(['hidden','kneel'].includes(e.state))continue;
        e.x=e.hx;e.y=e.hy;e.vx=e.vy=0;e.atk=null;e.t=0;
        e.state=ETYPES[e.type].fly?'idle':'patrol';
        e.noise=0;e.cd=.9;e.riposte=false;
      }
      clearArenaEffects();
      sfx.bell();shake(2);
      summonWave(gathering);
      return;
    }
    const a=gathering;
    a.t+=dt;
    a.leftAlive=0;
    for(const e of enemies)if(e.bound&&e.alive)a.leftAlive++;
    if(a.leftAlive)return;
    clearArenaEffects();
    if(a.wave+1<a.waves.length){
      a.pause+=dt;
      if(a.pause>=1.15){a.wave++;sfx.rise();summonWave(a)}
      return;
    }
    save.gatherings[a.id]=true;
    opening={...a,t:0};
    gathering=null;
    writeSave();sfx.bell();
    for(const tx of [a.left,a.right]){
      emit(tx*TS,surfaceRow(tx)*TS-65,44,{colors:sealColors,spread:70,vy:-62,grav:100,life:.85,glow:true});
    }
    banner('Droga wolna',a.name);
  }
  function startRun(fresh) {
    // the hero's sparks and dust are needed from the first blow
    fxReady('swiatla');fxReady('otoczenie');fxReady('dodatki');
    game.knock=0;
    echoRoom=null;
    if(practice){
      save={...freshSave(),equipped:save.equipped};
      save.wheels[0]=true;
    }else if (fresh) {
      save = freshSave();
      save.run = Date.now();
      writeSave();
      hasSave = true;
    }
    castleRoom=-1;
    const s = SHRINES[save.shrine];
    player = practice ? makePlayer((HIGH?818:WOOD?643:SALT?380:592)*TS,30*TS-PH) : makePlayer(s.x + 20, s.y - PH);
    spawnWorld();
    if(practice){
      enemies=[];
      game.hitstop=game.shake=game.flash=0;calmFx();
      game.banner=null;
      game.menu=0;
      if(trialRoom){game.bossActive=false;return enterPassage(trialRoom)}
      if(trial==='2'){
        boss.hp=boss.maxHp/2;
        boss.round=0;
        // Let the original transformation place the second Strzyga on the ground.
        boss.state='phase';
        if(SALT||WOOD)boss.phase=2;
        game.bossActive=true;
      }
    }
    parts.length = 0;
    floaters.length = 0;
    game.state = 'play';
    game.fade = 1;
    game.area = -1;
    if(castleRoute && (save.shrine===5||castleTrial))
      enterCastle(save.shrine===5||save.lit[5]?0:8,save.shrine===5?211:108);
    if(practice&&!WOOD&&!SALT){
      castleRoom=5;
      castleArt ||= window.createLancut(g,painting,()=>{});
      castleArt.prepare(5);
    }
    if(SOURCE)regionIndex=save.eighthFlame?8:7;
    if(!fresh&&SOURCE&&!practice&&save.nawia&&(game.toNawia||!save.finished&&!game.onTrail))enterNawia(save.nawia);
    snapCamera();
    if(fresh&&castleRoute&&!castleTrial){
      game.state='waking';
      game.wake={step:0,t:0,pro:0,images:Object.fromEntries(['izba','bez_gromnicy','przez_maske','prog','gromnica','maska']
        .map(n=>[n,painting(new Image(),'chata_'+n,'assets/chata/'+n+'.webp')]))};
    }
  }

  // Taking the candle, putting on the mask, then turning to the door. Seconds into step 3.
  const MASK_ON=.6,MASK_SEE=.85,DOOR_TURN=2.1,DOOR_SEEN=3;
  // Dzień Bez Jutra: what happened to the world, and what the player carries. Before the voice in the hut.
  const PROLOG=[
    ['W samo południe słońce poczerniało.','Dzwony zaczęły bić same.'],
    ['Umarli przestali odchodzić.','Od tamtej pory dzień nie ma końca.'],
    ['Ze wszystkich świec ocalał jeden płomień.','Niesie go zamkowy Kat, ale to nie jest jego płomień.'],
    ['Ktoś czeka, aż go odniesie.']
  ];
  const PROLOG_TIME=5.2;
  // one painting under each card (assets/chata/prolog1–4.webp, tools: Tła Gemini/Prolog)
  const PROLOG_ART=[1,3,2,4];
  function stepWake(dt,action,skip){
    const w=game.wake;
    w.t+=dt;
    if(!skip&&w.pro<PROLOG.length){
      if(action&&w.t>.6||w.t>=PROLOG_TIME){w.pro++;w.t=0;}
      return;
    }
    if(skip||(w.step===3&&w.t>=DOOR_SEEN&&action)){
      if(!skip)sfx.bell();
      game.wake=null;game.state='play';game.fade=1;return;
    }
    if(w.step===2&&w.t<.8)return;
    if(w.step===3||(!action&&!(w.step===0&&w.t>=3.2)))return;
    if(w.step===1)noise(.12,.04,1800,'highpass');
    if(w.step===2)noise(.3,.05,420,'lowpass');
    w.step++;w.t=0;
  }
  function drawWake(){
    const {step,t,images}=game.wake,ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
    area(0,0,W,H,null,'interact');
    box(0,0,W,H,'#000');
    if(!step&&game.wake.pro<PROLOG.length){
      const w=game.wake,lines=PROLOG[w.pro];
      w.prologArt||=PROLOG_ART.map(i=>painting(new Image(),'prolog'+i,'assets/chata/prolog'+i+'.webp'));
      const im=w.prologArt[w.pro];
      vctx.save();vctx.globalAlpha=Math.min(1,t*1.6,(PROLOG_TIME-t)*1.6);
      if(ready(im)){
        // a slow push in, the text on a soft dark band across the middle
        const z=Math.max(W/im.naturalWidth,H/im.naturalHeight)*(1+t/PROLOG_TIME*.06);
        const iw=im.naturalWidth*z,ih=im.naturalHeight*z;
        vctx.drawImage(im,(W-iw)/2,(H-ih)/2,iw,ih);
        const band=vctx.createLinearGradient(0,90,0,180);
        band.addColorStop(0,'rgba(6,3,4,0)');band.addColorStop(.5,'rgba(6,3,4,.66)');band.addColorStop(1,'rgba(6,3,4,0)');
        vctx.fillStyle=band;vctx.fillRect(0,90,W,90);
      }
      lines.forEach((l,i)=>lettering(l,W/2,135+(i-(lines.length-1)/2)*20,13,'#f5dfb9','center',HEAD));
      vctx.restore();
      return;
    }
    if(!step)return lettering('Idź za dzwonami. I nie pozwól jej zgasnąć.',W/2,135,13);
    // Fill the whole view, also on a wide phone. Returns where the painting landed.
    function view(im,zoom,fx,fy,shift=0){
      if(!ready(im))return null;
      const iw=im.naturalWidth,ih=im.naturalHeight,k=Math.max(W/iw,H/ih)*zoom;
      const x=clamp(W/2-iw*k*fx,W-iw*k,0),y=clamp(H/2-ih*k*fy,H-ih*k,0);
      vctx.save();vctx.beginPath();vctx.rect(shift,0,W,H);vctx.clip();
      vctx.drawImage(im,x+shift,y,iw*k,ih*k);vctx.restore();
      return {x,y,k:k*iw/1672};
    }
    // Something lifted from its place in the painting towards the Kat.
    function lift(im,at,cx,cy,x,y,size,u){
      if(!at||!ready(im))return;
      const k=at.k*(1+(size-1)*u),w=im.naturalWidth*k,h=im.naturalHeight*k;
      const px=at.x+cx*at.k,py=at.y+cy*at.k;
      vctx.drawImage(im,px+(x-px)*u-w/2,py+(y-py)*u-h/2,w,h);
    }
    const glow=(x,y,r,a)=>{
      const c=vctx.createRadialGradient(x,y,0,x,y,r);
      c.addColorStop(0,'rgba(255,160,60,'+a+')');c.addColorStop(1,'rgba(255,120,30,0)');
      vctx.globalCompositeOperation='soft-light';box(0,0,W,H,c);vctx.globalCompositeOperation='source-over';
    };
    const flicker=.02*Math.sin(game.t*7)+.015*Math.sin(game.t*17);
    let ask='';
    if(step===1){
      vctx.save();vctx.globalAlpha=Math.min(1,t/1.5);view(images.izba,1,.5,.42);vctx.restore();
      ask='Weź gromnicę';
    }else if(step===2||t<MASK_ON){
      const at=view(ready(images.bez_gromnicy)?images.bez_gromnicy:images.izba,1,.5,.42);
      const u=step===2?ease(t/.8):1;
      // carried low in front of him, so its light now comes from below
      glow(W/2+(1-u)*W*.22,H*(.55+.55*u),W*.72,.55+.2*u+3*flicker);
      if(step===2&&t<.25){
        vctx.save();vctx.globalAlpha=1-t/.25;view(images.izba,1,.5,.42);vctx.restore();
      }
      if(step===2&&t<.8)lift(images.gromnica,at,1198,484,W*.6,H+150,2.5,u);
      if(step===2&&t>=.8)ask='Załóż maskę';
      if(step===3){
        const m=ease(t/MASK_ON);
        // the empty nail, then the mask covering the whole view
        lift(images.maska,at,923,214,W/2,H*.5,9,m*m);
        box(0,0,W,H,'rgba(0,0,0,'+ease((t-MASK_ON*.45)/(MASK_ON*.5))+')');
      }
    }else{
      const turn=ease((t-DOOR_TURN)/(DOOR_SEEN-DOOR_TURN)),gap=W*.3;
      if(turn<1)view(ready(images.przez_maske)?images.przez_maske:images.izba,1,.5,.42,-turn*(W+gap));
      if(turn>0)view(images.prog,1.86+.06*ease((t-DOOR_TURN)/5),.75,.34,(1-turn)*(W+gap));
      if(turn>0&&turn<1){
        // a dark corner of the room passes by between the two walls
        const x=W-turn*(W+gap),c=vctx.createLinearGradient(x-70,0,x+gap+70,0);
        c.addColorStop(0,'rgba(0,0,0,0)');c.addColorStop(.28,'#000');c.addColorStop(.72,'#000');c.addColorStop(1,'rgba(0,0,0,0)');
        box(x-70,0,gap+140,H,c);
      }
      // he looks out through the mask from now on
      const rim=vctx.createRadialGradient(0,0,.62,0,0,1.12);
      rim.addColorStop(0,'rgba(0,0,0,0)');rim.addColorStop(1,'rgba(0,0,0,.88)');
      vctx.save();vctx.translate(W/2,H/2);vctx.scale(W/2,H/2);vctx.fillStyle=rim;vctx.fillRect(-1,-1,2,2);vctx.restore();
      if(t<MASK_SEE+.5)box(0,0,W,H,'rgba(0,0,0,'+(1-ease((t-MASK_SEE)/.5))+')');
      if(t>=DOOR_SEEN)ask='Wyjdź';
    }
    if(!ask)return;
    fadeBand(W/2-125,230,250,32,'0,0,0',.85);
    lettering(sceneKey()+'  ·  '+ask,W/2,246,12);
  }

  // ---------------------------------------------------------------- effects
  function emit(x, y, n, o) {
    for (let i = 0; i < n && parts.length < 900; i++) {
      const sp = o.spread === undefined ? 60 : o.spread;
      const life = (o.life || 0.5) * (0.6 + Math.random() * 0.7);
      parts.push({
        x,
        y,
        vx: (o.vx || 0) + rand(-1, 1) * sp,
        vy: (o.vy || 0) + rand(-1, 1) * sp,
        life,
        max: life,
        col: pick(o.colors),
        size: o.size || 1,
        grav: o.grav === undefined ? 300 : o.grav,
        glow: !!o.glow,
        stick: !!o.stick
      });
    }
  }
  const BLOOD = ['#7a0e14', '#9a1a1a', '#5a0a10'];
  const SPARK = ['#fff4c0', '#ffd070', '#ffb040'];
  const EMBER = ['#ff9a40', '#ffcf70', '#ff6a30'];
  const GHOST = ['#c8fff0', '#8ae8d4', '#ffffff', '#5ab8a8'];
  const SOUL_SPARK = ['#ffd8c4', '#ff7a62', '#e8303a', '#ffe8a0'];
  function float(x, y, text, col) {
    floaters.push({ x, y, text, col: col || '#e8d8a8', t: 0 });
  }
  function banner(title, sub, big) {
    if(practice && game.bossActive)return;
    game.banner = { title, sub: sub || '', t: 0, big: !!big };
  }
  function shake(a) {
    if (!prefs.shake) return;
    game.shake = Math.max(game.shake, a);
  }
  // Weight of a blow. The view leans with it and closes in, and time slows
  // for the moments that matter: a parry, a dodge at the last instant, the end of a boss.
  const fx = { k: 1, kick: 0, zoom: 0, zoomNow: 0, zx: 0, zy: 0, slow: 0, slowK: 1, rings: [], ghosts: [], ghostT: 0 };
  function punch(dir, a, zoom, x, y) {
    if (!prefs.shake) return;
    if (a >= Math.abs(fx.kick)) fx.kick = dir * a;
    if (zoom && zoom >= fx.zoom) Object.assign(fx, { zoom, zx: x, zy: y });
  }
  function slowMo(t, k) {
    if (!prefs.slow) return;
    fx.slowK = fx.slow > 0 ? Math.min(fx.slowK, k) : k;
    fx.slow = Math.max(fx.slow, t);
  }
  // a wave going out from an impact; flat ones lie on the ground.
  // art = [sheet, index, scale, onGround]: a painted effect drawn instead of the line
  function ring(x, y, r, col, life = 0.35, flat = 1, art) {
    if (fx.rings.length < 24) fx.rings.push({ x, y, r, col, life, flat, art, t: 0 });
  }
  const DUST = ['#5d5047', '#7a6a5c', '#4a403a', '#8c7b6a'];
  function dust(x, y, n, spread = 1) {
    emit(x, y - 2, n, { colors: DUST, spread: 38 * spread, vy: -16, life: 0.75, grav: -12, size: 2.3 });
  }
  function landed(e, v) {
    const big = e.w >= 28, k = clamp((v - 230) / 200, 0, 1), x = e.x + e.w / 2, y = e.y + e.h;
    dust(x, y, Math.round(big ? 8 + k * 14 : 3 + k * 6), big ? 1.6 : 0.8);
    if (big && v > 320) {
      ring(x, y, e.w * 1.3, '#ffe2bd', 0.42, 0.26, ['otoczenie', 1, 2, true]);
      shake(3);
    }
  }
  // the last cut on a boss: time nearly stops and the view closes in on it
  function finalBlow(x, y) {
    slowMo(1.4, 0.2);
    punch(player.dir, 6, 0.12, x, y);
    game.flash = Math.max(game.flash, 0.4);
    ring(x, y, 70, '#fff1d6', 0.9, 1, ['dodatki', 1, 1.7]);
    ring(x, y, 38, '#ffb45a', 0.6, 1, ['swiatla', 4, 3]);
    emit(x, y, 40, { colors: SPARK.concat(EMBER), spread: 230, life: 0.9, glow: true, grav: 60 });
    sfx.doom();
  }
  function calmFx() {
    fx.kick = fx.zoom = fx.zoomNow = fx.slow = 0;
    fx.slowK = 1;
    fx.rings.length = fx.ghosts.length = 0;
  }

  // ---------------------------------------------------------------- combat
  const ATK = [
    { wind: 0.07, act: 0.09, rec: 0.2, dmg: 11, w: 34, h: 44, kb: 90, a0: -1.9, a1: 0.7 },
    { wind: 0.07, act: 0.09, rec: 0.2, dmg: 12, w: 34, h: 44, kb: 90, a0: 1.0, a1: -1.5 },
    { wind: 0.14, act: 0.11, rec: 0.40, dmg: 22, w: 40, h: 46, kb: 220, a0: -2.6, a1: 1.1 }
  ];
  // the next blow of a series starts a moment after the last one lands, so mashing the
  // button no longer chains three blows faster than a foe can answer
  const CHAIN = 0.05;
  const AIR = { wind: 0.05, act: 0.12, rec: 0.16, dmg: 11, w: 38, h: 50, kb: 70, a0: -2.2, a1: 1.6 };
  const HEAVY = { wind:.40, act:.12, rec:.43, dmg:30, w:46, h:54, kb:285, a0:-2.15, a1:.95 };
  const COST={light:[10,12,16],heavy:32,get air(){return wearing('dove')?9:14},
    get dodge(){return wearing('vial')?18:22},parry:8};
  function spend(p,cost,buffer){
    // Charge once when an action actually begins. A denied action must not
    // postpone regeneration or fire unexpectedly once the bar refills.
    p[buffer]=0;
    if(p.stamina+1e-8<cost){
      p.staminaFlash=.22;
      return false;
    }
    p.stamina=Math.max(0,p.stamina-cost);
    p.staminaDelay=.65;
    p.staminaFlash=0;
    return true;
  }
  function recoverStamina(p,dt){
    if(p.curse>0)p.curse=Math.max(0,p.curse-dt);
    p.staminaFlash=Math.max(0,p.staminaFlash-dt);
    const rest=Math.min(dt,p.staminaDelay);
    p.staminaDelay-=rest;
    if(p.state==='guard')return;
    if(dt>rest)p.stamina=Math.min(maxStamina(),p.stamina+(gift(1,1)?38:32)*(dt-rest)*(p.curse>0?.5:1));
  }
  const attackData = p => p.heavy ? HEAVY : p.air ? AIR : ATK[p.combo];
  const PARRY_WIN = 0.2;

  function hitPlayer(dmg, srcX, parryable) {
    const p = player;
    if (!p || p.state === 'dead' || game.state !== 'play') return null;
    const side = srcX >= p.x + p.w / 2 ? 1 : -1;
    if (p.state === 'parry' && p.t < PARRY_WIN && parryable && side === p.dir) {
      p.shieldHit=.16;
      if(wearing('tear'))p.stamina=Math.min(maxStamina(),p.stamina+12);
      return 'parry';
    }
    if (p.dodging && !p.closeCall && p.inv <= 0) {
      // a blow that only found the roll: the world holds its breath
      p.closeCall = true;
      slowMo(0.45, 0.4);
      ring(pcx(), p.y + 22, 24, '#cfe6ff', 0.38, 1, ['dodatki', 0, 2.4]);
      sfx.near();
    }
    if (p.inv > 0 || p.dodging) return null;
    // Only front-facing, parryable attacks hit the shield. Holding never reflects.
    if(p.state==='guard' && p.onGround && parryable && side===p.dir){
      const cost=Math.ceil(dmg*1.25);
      p.staminaDelay=.65;
      if(p.stamina>=cost){
        p.stamina-=cost;
        p.shieldHit=.16;
        const x=pcx()+side*14;
        emit(x,p.y+22,10,{colors:SPARK,spread:85,life:.24,grav:180});
        sfx.clang();
        game.hitstop=Math.max(game.hitstop,.045);
        shake(2);
        return 'block';
      }
      p.stamina=0;
      p.staminaFlash=.4;
      float(pcx(),p.y-12,'PRZEŁAMANIE','#ffb984');
    }
    p.hp -= gift(1,3)?Math.round(dmg*.88):dmg;
    p.inv = gift(1,2)?1.05:0.9;
    emit(p.x + p.w / 2, p.y + 18, 16, { colors: BLOOD, spread: 90, vy: -60, life: 0.8, stick: true });
    shake(5);
    punch(-side, dmg >= 25 ? 4.5 : 3, dmg >= 25 ? 0.04 : 0.02, pcx(), p.y + 20);
    game.hitstop = 0.07;
    sfx.hurt();
    if(p.hp<=0 && gift(2,3) && !save.mercyUsed && p.flasks>0){
      save.mercyUsed=true;
      p.flasks--;
      p.hp=1;
      float(pcx(),p.y-12,'Ostatni płomień','#ffda7c');
      sfx.heal();
      writeSave();
    }
    if (p.hp <= 0) {
      killPlayer();
      return 'hit';
    }
    if(p.state==='attack' && p.heavy && wearing('heart')){
      float(pcx(),p.y-9,'Serce Leszego','#f6cc89');
      return 'hit';
    }
    p.state = 'hurt';
    p.t = 0;
    p.hitbox = null;
    p.vx = -side * 150;
    p.vy = -170;
    return 'hit';
  }
  function parried(e) {
    const p = player;
    e.stun = e.type === 'boss' ? 1.3 : 1.7;
    e.riposte = true;
    e.state = 'stun';
    e.t = 0;
    e.atk = null;
    e.vx = (e.x < p.x ? -1 : 1) * 70;
    parryFx();
  }
  function parryFx(){
    const p=player;
    sfx.parry();
    game.hitstop = 0.16;
    game.flash = 0.35;
    shake(4);
    const cx = p.x + p.w / 2 + p.dir * 10;
    emit(cx, p.y + 18, 24, { colors: SPARK, spread: 140, life: 0.4, glow: true, grav: 200 });
    // steel on steel: a white burst, two waves and a moment of slow time
    emit(cx, p.y + 18, 18, { colors: ['#ffffff', '#fff4c0'], spread: 280, life: 0.2, glow: true, grav: 0, size: 1.3 });
    ring(cx, p.y + 18, 32, '#fff3cf', 0.42, 1, ['swiatla', 5, 3]);
    ring(cx, p.y + 18, 15, '#ffc35e', 0.26, 1, ['swiatla', 4, 3.4]);
    punch(p.dir, 3, 0.07, cx, p.y + 18);
    slowMo(0.4, 0.3);
    float(cx, p.y - 14, 'SPAROWANO', '#fff0c0');
    p.state = held('parry') && p.stamina>0 ? 'guard' : 'idle';
    p.t = 0;
    p.glow = 0.6;
  }
  function invulnerable(e) {
    // nobody can be cut down before they have fully risen or entered the seal
    if(e.arrive>0||e.state==='kneel'||e.state==='rise'||e.hidden)return true;
    return e.type === 'boss' && ['dormant', 'intro', 'phase', 'dying'].includes(e.state);
  }
  const ARMED = new Set(['zbojnik','hajduk','juhas','dziad','owczarz','planetnik','wodnik','skarbnik','poludnica','bartnik','wilkolak']);
  function damageEnemy(e, dmg, dir, kb, finisher) {
    if (!e.alive || e.hp <= 0) return;
    if (invulnerable(e)) {
      sfx.clang();
      emit(e.x + e.w / 2, e.y + e.h / 2, 6, { colors: SPARK, spread: 80, life: 0.25, glow: true });
      return;
    }
    let mult = 1;
    let rip = false;
    if (e.riposte && e.stun > 0) {
      mult = e.type === 'boss' ? 2.5 : 3;
      rip = true;
      player.stamina=Math.min(maxStamina(),player.stamina+15);
      if(wearing('leaf'))player.hp=Math.min(maxHp(),player.hp+8);
      e.riposte = false;
      e.stun = Math.min(e.stun, 0.3);
    }
    if(e.type==='hajduk'&&dir===-e.dir&&e.state==='chase'&&!finisher&&!rip){
      mult*=.3;sfx.clang();
    }
    if(e.armor>0){mult*=.5;glints.push({x:e.x+e.w/2,y:e.y+e.h*.4,s:6,col:'#ffd98a'})}
    const d = Math.round(dmg * mult);
    e.hp -= d;
    e.flash = 0.12;
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    const col =
      e.type === 'ognik' ? ['#9fffe8', '#4ad0c0'] : e.type === 'boss' ? ['#e8e0d0', '#9a1a1a', '#c8b8a0'] : BLOOD;
    emit(cx, cy, rip ? 30 : 12, { colors: col, spread: 110, vx: dir * 80, vy: -50, life: 0.7, stick: true });
    emit(cx, cy, 6, { colors: SPARK, spread: 90, life: 0.2, glow: true, grav: 0 });
    game.hitstop = rip ? 0.2 : 0.055;
    shake(rip ? 6 : 2);
    punch(dir, rip ? 5 : finisher ? 3 : 1.4, rip ? 0.075 : finisher ? 0.035 : 0, cx, cy);
    if (rip) {
      slowMo(0.35, 0.35);
      ring(cx, cy, 30, '#ffd88a', 0.4, 1, ['swiatla', 4, 3]);
    }
    sfx.hit(rip || finisher);
    if (rip) float(cx, e.y - 8, 'KONTRA ' + d, '#ffd070');
    if (e.type !== 'boss' && (e.state === 'patrol' || e.state === 'idle'))
      e.state = (e.type === 'ognik'||e.type==='bladnik') ? 'hunt' : 'chase';
    if (e.hp <= 0) {
      killEnemy(e);
      return;
    }
    const light = ['krukarz','rusalka','zbojnik','planetnik','juhas','dziad','owczarz','wilkolak','skarbnik','poludnica','wodnik','hajduk','dama','jedza','wislanica','niawka','wypalony','mamuna','bartnik','bladnik','warzelnik','solnica','utopiec','popielnik','ognik'].includes(e.type);
    const heavyHit = ['halabardnik','skalnik','posag','pokutnik','skazaniec','weglarz','czuhajster','zupnik','wozak','bies'].includes(e.type) && (finisher || rip);
    // armed foes finish a raised blow under any light blow (only a heavy blow or a counter breaks it)
    // and a light blow does not lengthen their stagger; small creatures flinch at every blow
    const steady = ARMED.has(e.type) && !rip && !player.heavy &&
      (e.state === 'windup' || e.state === 'strike' || (e.state === 'stagger' && !finisher));
    if ((light || heavyHit) && e.state !== 'stun' && !steady) {
      e.state = 'stagger';
      e.t = 0;
      e.atk = null;
    }
    if (e.type !== 'boss') e.vx = dir * kb * (SALT?.35:1) * (e.type === 'bies' ? 0.5 : 1);
  }
  function killEnemy(e) {
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    if (e.type === 'boss') {
      e.state = 'dying';
      e.t = 0;
      e.atk = null;
      e.hp = 0;
      hazards = [];
      sfx.roar();
      shake(10);
      finalBlow(cx, cy);
      return;
    }
    e.alive = false;
    punch(player.dir, 2.5, 0.025, cx, cy);
    sfx.edie(e.type);
    if(castleRoom>=0){
      save.castleGuards=(save.castleGuards||0)|(1<<castleRoom);
      banner(rooms[castleRoom],castleClue[castleRoom]);
    }
    if(GEM_TYPES.has(e.type)||!SALT&&!HIGH&&castleRoom<0)corpses.push({ type: e.type, x: cx, by: e.y + e.h, dir: e.dir, t: 0 });
    emit(cx, cy, 30, {
      colors: ETYPES[e.type].fly ? ['#9fffe8', '#4ad0c0', '#fff'] : BLOOD,
      spread: 130,
      vy: -80,
      life: 0.9,
      stick: true
    });
    emit(cx, cy, 14, { colors: ['#5a5058', '#3a3038', '#7a7078'], spread: 40, vy: -40, life: 1.4, grav: -20 });
    gainAsh(e.ash, cx, e.y);
    if(castleRoom>=0)writeSave();
  }
  function gainAsh(n, x, y) {
    save.ash += n;
    float(x, y - 6, '+' + n + ' popiołu', '#d8c8a8');
  }
  function killPlayer() {
    const p = player;
    p.state = 'dead';
    p.t = 0;
    p.hp = 0;
    p.hitbox = null;
    sfx.death();
    shake(8);
    emit(p.x + p.w / 2, p.y + 18, 40, { colors: BLOOD, spread: 140, vy: -90, life: 1.2, stick: true });
  }
  function trialWon(){return practice&&!boss&&!echoRoom?.duel?.hp}
  function finishBoss() {
    if(practice){
      game.bossActive=false;
      game.fade=0;
      boss=null;
      game.state='pause';
      game.menu=0;
      sfx.bell();
      return;
    }
    save.bossDead = true;
    game.bossActive = false;
    gainAsh(ETYPES.boss.ash, boss.x + boss.w / 2, boss.y);
    emit(boss.x + boss.w / 2, boss.y + 20, 80, {
      colors: ['#fff4d0', '#e8c070', '#ffffff'],
      spread: 200,
      life: 1.6,
      glow: true,
      grav: -40
    });
    const reward=RELICS.find(r=>r.id===bossRelic).name;
    if(SOURCE)banner('Woda pamięta','Uderz w dziewiąty dzwon.',true);
    else if(TATRY)banner('Burza ucichła','Uderz w siódmy dzwon.',true);
    else if(HIGH)banner('Podmuch Połoniny','Przytrzymaj skok podczas opadania, by szybować. Uderz w dzwon.',true);
    else banner(WOOD?'Las ucichł':SALT?'Wdowa zaznała spokoju':'Strzyga zaznała spokoju',
      reward+'  ·  '+ECHOES.find(r=>r.key===bossRelic).power+'  ·  Uderz w dzwon',true);
    sfx.bell();
    boss = null;
    writeSave();
  }

  // ---------------------------------------------------------------- player
  function nearShrine() {
    if(practice||echoRoom)return null;
    if(castleRoom>0)return null;
    const p = player;
    for (const s of SHRINES) if (Math.abs(p.x + p.w / 2 - (s.x + 8)) < 22 && Math.abs(p.y + p.h - s.y) < 4) return s;
    return null;
  }
  function nearBell() {
    if(castleRoute&&castleRoom!==6)return false;
    if(echoRoom)return false;
    const p = player;
    return save.bossDead && Math.abs(p.x + p.w / 2 - (BELL.x + 8)) < 26 && Math.abs(p.y + p.h - BELL.y) < 4;
  }
  const RITE_START=144;
  function executionTarget(p){
    if(!p.onGround || !['idle','run','air'].includes(p.state) ||
       !heroReady)return null;
    let best=null, nearest=Infinity;
    function consider(e){
      if(!e || !e.alive || e.hp<=0 || e.arrive>0 || ETYPES[e.type].fly ||
          (gathering&&!e.bound) || distY(e)>14)return;
      if(e===boss){
        if(e.phase!==2 || e.hp>e.maxHp*(gift(0,3)?.15:.1) || !['stun','recover'].includes(e.state))return;
      }else if(e.hp>e.maxHp*.35 || ['hidden','kneel','rise','strike'].includes(e.state))return;
      const gap=(e.x+e.w/2-pcx())*p.dir;
      if(gap<0 || gap>e.w/2+31 || gap>=nearest)return;
      for(let d=6;d<gap;d+=6)if(solidAt(pcx()+p.dir*d,p.y+p.h-20))return;
      nearest=gap;
      best=e;
    }
    consider(boss);
    for(const e of enemies)consider(e);
    return best;
  }
  function startExecution(p,e){
    const row=e!==boss?0:HIGH?1:WOOD?3:SALT?2:1;
    p.rite={e,row,contact:[.29,.56,.63,.58][row],done:false};
    p.state='execution';
    p.t=p.vx=p.vy=p.glow=0;
    p.atkBuf=p.heavyBuf=p.dodgeBuf=p.jumpBuf=p.parryBuf=p.healBuf=0;
    p.hitbox=null;
    p.cuts.length=p.impacts.length=0;
    e.flash=0;
    play('armor',.8,.72);
  }
  // Hold combat until the last pose. The normal death path owns rewards and progression.
  function stepExecution(p,dt){
    const r=p.rite,{e,row,contact}=r;
    p.t+=dt;
    const t=p.t-contact;
    if(!r.done && t>=0){
      r.done=true;
      const x=e.x+e.w/2, y=e.y+e.h-[24,21,46,74][row];
      e.hp=0;
      killEnemy(e);
      if(gift(0,2))p.stamina=Math.min(maxStamina(),p.stamina+16);
      if(wearing('fang') && p.hp<maxHp()){
        const heal=Math.min(12,maxHp()-p.hp);
        p.hp+=heal;
        p.hpTrail=Math.max(p.hpTrail,p.hp);
        float(pcx(),p.y-12,'+'+heal+' PŻ','#ffdb95');
      }
      if(row){
        roots=[];echoes=[];e.double=null;
        game.flash=.2;
      }
      if(row===3)sfx.bell();
      else if(row===2)sfx.heal();
      else sfx.hit(true);
      shake(row===2?2:row?6:3);
      emit(x,y,row?38:14,{colors:row===2?['#c4f7ff','#91c1db','#fff5dc']:SPARK,
        spread:row?122:84,vy:-48,life:.65,glow:true,grav:row===2?-75:125});
    }
    updateParticles(dt);
    if(t>(row ? .55 : .31)){
      p.rite=null;
      p.state='idle';
      p.t=0;
    }
  }
  function startAttack(air,heavy=false) {
    const p = player;
    p.state = 'attack';
    p.t = 0;
    p.air = air;
    p.heavy = heavy;
    const vulnerable = e => e && e.alive && e.riposte && e.stun > 0 &&
      dirTo(e) === -p.dir && distX(e) < ATK[0].w + (p.w+e.w)/2 &&
      Math.abs(e.y+e.h/2-p.y-p.h/2) < (e.h+ATK[0].h)/2;
    p.counter = !air && !heavy && !p.combo && (enemies.some(vulnerable) || vulnerable(boss));
    p.heavyBuf = 0;
    p.swung = false;
    p.slammed = false;
    p.atkId = atkCounter++;
    p.atkBuf = 0;
    p.hitbox = null;
    if(heavy){
      p.vx=0;
      play('armor',.83,.78);
    }else{
      const a = air ? AIR : ATK[p.combo];
      sfx.swing(air ? 1 : p.combo, a.wind + a.act * 0.4);
    }
  }
  const canHeal=p=>!echoRoom?.nawia&&p.onGround&&p.flasks>0&&p.hp<maxHp();
  function bufferActions(p){
    if (pressed.jump) p.jumpBuf = 0.12;
    if(echoRoom?.nawia)return;
    if (pressed.attack) {p.atkBuf = 0.25;p.heavyBuf=0}
    if (pressed.heavy && p.onGround) {p.heavyBuf=.21;p.atkBuf=0}
    if (pressed.dodge) p.dodgeBuf = 0.15;
    if (pressed.parry) p.parryBuf = 0.12;
    // whatever was pressed last wins
    if (pressed.heal) {p.healBuf=.25;p.atkBuf=p.heavyBuf=0}
    else if (pressed.jump||pressed.attack||pressed.heavy||pressed.dodge||pressed.parry) p.healBuf=0;
  }
  function updatePlayer(dt) {
    const p = player;
    p.anim += dt;
    p.inv = Math.max(0, p.inv - dt);
    p.dodgeCd -= dt;
    p.drop -= dt;
    p.glow = Math.max(0, p.glow - dt);
    p.hpTrail = Math.max(p.hp, p.hpTrail - 40 * dt);
    p.jumpBuf -= dt;
    p.atkBuf -= dt;
    p.heavyBuf -= dt;
    if(p.state!=='dead')recoverStamina(p,dt);
    for(let i=p.cuts.length-1;i>=0;i--){
      const cut=p.cuts[i];
      cut.age+=dt;
      if(cut.age>cut.life || (cut.age<0 && p.state!=='attack'))p.cuts.splice(i,1);
    }
    for(let i=p.impacts.length-1;i>=0;i--){
      if((p.impacts[i].age+=dt)>.28)p.impacts.splice(i,1);
    }
    p.dodgeBuf -= dt;
    p.parryBuf -= dt;
    p.healBuf -= dt;
    p.shieldHit=Math.max(0,p.shieldHit-dt);
    bufferActions(p);
    p.t += dt;
    const ix = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
    let grav = 1000;

    const free = p.state === 'idle' || p.state === 'run' || p.state === 'air';
    if (p.state === 'dead') {
      p.vx *= 0.9;
      if (p.t > 1.4 && game.state === 'play') {
        game.state = 'dying';
        game.deathT = 0;
      }
    } else if (free) {
      const slide=Math.sign(p.vx);
      if(p.state==='run'&&p.onGround&&Math.abs(p.vx)>90&&slide===p.dir&&ix!==slide){
        p[ix?'turned':'braked']=p.anim;
        p.slideDir=slide;
        emit(pcx()+slide*8,p.y+PH-1,4,{colors:['#5a4a50','#3a3038'],spread:20,vy:-9,life:.3,grav:0});
      }
      const accel = p.onGround ? 1500 : 950;
      const target = ix * run.speed;
      if (p.vx < target) p.vx = Math.min(target, p.vx + accel * dt);
      else if (p.vx > target) p.vx = Math.max(target, p.vx - accel * dt);
      if (ix) p.dir = ix;
      if (p.jumpBuf > 0 && (p.onGround || p.coyote > 0)) {
        p.jumpBuf = 0;
        p.coyote = 0;
        const onPlank = T(Math.floor((p.x + p.w / 2) / TS), Math.floor((p.y + p.h + 1) / TS)) === 2;
        if (held('down') && onPlank) p.drop = 0.25;
        else {
          p.vy = -365;
          p.takeoff = p.anim;
          p.leap = Math.abs(p.vx) > 60;
          sfx.jump();
          emit(p.x + p.w / 2, p.y + p.h, 5, {
            colors: ['#5a4a50', '#3a3038'],
            spread: 30,
            vy: -10,
            life: 0.3,
            grav: 0
          });
        }
      }
      else if(p.jumpBuf>0 && !p.onGround && !p.secondJump && ownsRelic('fang',save)){
        p.jumpBuf=0;p.secondJump=true;
        p.vy=-350;p.takeoff=p.anim;p.leap=false;
        sfx.jump();
        emit(pcx(),p.y+PH,14,{colors:EMBER,spread:62,vy:16,life:.36,glow:true,grav:60});
      }
      if(p.dodgeBuf>0 && !p.onGround && !p.airDodge && p.dodgeCd<=0 && ownsRelic('tear',save) && spend(p,COST.dodge,'dodgeBuf')){
        p.airDodge=true;p.state='dash';p.t=0;p.closeCall=false;
        p.vy=grav=0;p.vx=p.dir*320;
        sfx.dodge();
      } else if (p.dodgeBuf > 0 && p.onGround && p.dodgeCd <= 0 && spend(p,COST.dodge,'dodgeBuf')) {
        p.state = 'dodge';
        p.t = 0;
        p.dodgeBuf = 0;
        p.closeCall = false;
        if (ix) p.dir = ix;
        sfx.dodge();
      } else if(p.heavyBuf>0 && p.onGround && p.jumpBuf<=0 && p.vy>=0 && spend(p,COST.heavy,'heavyBuf')){
        const target=executionTarget(p);
        if(target){startExecution(p,target);return}
        p.combo=2;
        startAttack(false,true);
      } else if (p.atkBuf > 0 && spend(p,p.onGround?COST.light[0]:COST.air,'atkBuf')) {
        p.combo = 0;
        startAttack(!p.onGround);
      } else if (p.parryBuf > 0 && p.onGround && spend(p,COST.parry,'parryBuf')) {
        p.state = 'parry';
        p.shieldHit=p.shieldStep=0;
        p.t = 0;
        p.parryBuf = 0;
        p.vx = 0;
        sfx.guard();
      } else if (p.healBuf > 0 && canHeal(p)) {
        p.healBuf = 0;
        p.state = 'heal';
        p.t = 0;
        p.flasks--;
        p.healed = false;
      } else if ((pressed.interact || pressed.up) && p.onGround && nearShrine()) {
        pray(nearShrine());
      } else if ((pressed.interact || pressed.up) && p.onGround && nearBell()) {
        game.state='ending';
        if(castleRoom===6&&!save.firstFlame)openWax(1);
        if(SALT&&!save.secondFlame)openWax(2);
        if(WOOD&&!HIGH&&!practice&&!save.thirdFlame)openWax(3);
        if(passage){if(!save[pieniny?'sixthFlame':'fifthFlame'])openWax(pieniny?6:5)}
        else if(HIGH&&!TATRY&&!practice&&!save.fourthFlame)openWax(4);
        if(TATRY&&!SOURCE&&!practice&&!save.seventhFlame)openWax(7);
        if(SOURCE&&!practice&&!save.ninthFlame)openWax(9);
        game.endT = 0;
        sfx.bell();
        if(!WOOD)setTimeout(sfx.bell, 1800);
      } else if((pressed.interact||pressed.up)&&p.onGround&&castleAction()){
        useCastle();
        return;
      } else p.state = p.onGround ? (ix ? 'run' : 'idle') : 'air';
      if(HIGH&&!echoRoom&&p.state==='air'&&p.vy>0&&held('jump')&&(passage||TATRY||save.bossDead)){
        p.vy=passage||TATRY?62:Math.min(62,p.vy);grav=0;
        if(ix)p.vx=ix*158;
      }
      if(HIGH&&!echoRoom&&p.state==='air')p.vx+=mountainWind()*dt*9;
      if (p.state === 'air' && !held('jump') && p.vy < 0) grav = 2600;
    } else if (p.state === 'attack') {
      const a = attackData(p);
      const hit=p.t-a.wind;
      if(p.heavy){
        p.vx=hit<-.075?0:hit<.06?p.dir*104:p.vx*.65;
        // The automatic step must not walk the player into a boss's blind spot.
        // Running and rolling through the boss are still deliberate options.
        if(boss&&game.bossActive&&p.y<boss.y+boss.h&&p.y+p.h>boss.y){
          const ahead=p.dir*(boss.x+boss.w/2-pcx());
          if(ahead>=0)p.vx=p.dir*Math.min(Math.abs(p.vx),Math.max(0,ahead-(boss.w+p.w)/2)/dt);
        }
        if(hit>=-.075&&!p.swung)play('swing3',1,.76,0,SWING_PEAK[2]-.125*.76);
        if(hit>=.05&&!p.slammed){
          p.slammed=true;
          const x=p.x+p.w/2+p.dir*34,y=p.y+p.h;
          if(p.onGround&&solidAt(x,y+2)){
            strikeFx(p,x,y-1,true);
            emit(x,y-2,14,{colors:['#836145','#594135','#c1a17f'],spread:86,vy:-42,life:.34,size:1.55});
            shake(3);play('quake',.42,1.15);
            ring(x,y,36,'#ffd9a0',.38,.28,['otoczenie',1,2.2,true]);dust(x,y,8,1.3);punch(p.dir,2,.025,x,y-20);
          }
        }
      }else if (p.air) {
        if (ix) p.vx = clamp(p.vx + ix * 600 * dt, -118, 118);
        if (p.onGround && p.t > a.wind + a.act) p.state = 'idle';
      } else {
        p.vx = p.t < a.wind + a.act ? p.dir * (p.combo === 2 ? 110 : 55) : p.vx * 0.8;
        if (!p.onGround) p.vx *= 0.9;
      }
      if(!p.swung&&hit>=(p.heavy?-.075:-.045)){
        p.swung=true;
        p.cuts.push({age:hit,life:p.heavy?.30:.20,kind:p.heavy?4:p.air?3:p.counter?2:p.combo,
          id:p.atkId,dir:p.dir,x:p.x+p.w/2,y:p.y+p.h});
      }
      if (p.t >= a.wind && p.t < a.wind + a.act) {
        const bx = p.air ? p.x + p.w / 2 - a.w / 2 + p.dir * 10 : p.dir > 0 ? p.x + p.w - 4 : p.x + 4 - a.w;
        p.hitbox = { x: bx, y: p.y + p.h / 2 - a.h / 2 - 3, w: a.w, h: a.h, dmg: a.dmg, kb: a.kb, fin: p.combo === 2 };
      } else p.hitbox = null;
      const done = a.wind + a.act;
      if(p.heavyBuf>0&&!p.air&&!p.heavy&&p.t>=done&&p.onGround&&spend(p,COST.heavy,'heavyBuf')){
        p.combo=2;startAttack(false,true);
      } else if (p.atkBuf > 0 && !p.air && p.combo < 2 && p.t >= done + CHAIN && p.onGround && spend(p,COST.light[p.combo+1],'atkBuf')) {
        p.combo++;
        startAttack(false);
      } else if (p.dodgeBuf > 0 && p.t >= done+(p.heavy?.13:0) && p.onGround && spend(p,COST.dodge,'dodgeBuf')) {
        p.state = 'dodge';
        p.t = 0;
        p.dodgeBuf = 0;
        p.closeCall = false;
        p.hitbox = null;
        if (ix) p.dir = ix;
        sfx.dodge();
      } else if (p.t >= done + a.rec) {
        p.state = p.onGround ? 'idle' : 'air';
        p.hitbox = null;
      }
    } else if(p.state==='dash'){
      p.vy=grav=0;
      p.vx=p.dir*320;
      emit(pcx(),p.y+PH*.55,2,{colors:['#b8e4ed','#9eb9e1'],spread:42,life:.23,glow:true,grav:65});
      if(p.t>=.27 || p.hitWall){
        p.vx=p.dir*100;
        p.state='air';p.dodgeCd=.12;
      }
    } else if (p.state === 'dodge') {
      const k = p.t / 0.34;
      p.vx = p.dir * (250 * (1 - k * 0.7));
      if (Math.random() < 0.5)
        emit(p.x + p.w / 2, p.y + p.h - 2, 1, { colors: ['#4a3a40', '#2a2028'], spread: 15, life: 0.35, grav: 0 });
      if (p.t >= 0.34) {
        p.state = p.onGround ? 'idle' : 'air';
        p.dodgeCd = 0.12;
      }
    } else if (p.state === 'parry') {
      p.vx *= 0.7;
      if(p.t>=PARRY_WIN && p.t<PARRY_WIN+dt && held('parry') && p.onGround && p.stamina>0){
        p.state='guard';
        p.t=0;
      }else if(p.t>=.48)p.state='idle';
    } else if(p.state==='guard'){
      p.vx=ix*40;
      p.shieldStep+=Math.abs(p.vx)*dt;
      if(!p.onGround || !held('parry') || p.atkBuf>0 || p.heavyBuf>0 || p.jumpBuf>0 || p.dodgeBuf>0 || (p.healBuf>0&&canHeal(p))){
        p.state=p.onGround?'stow':'air';
        if(p.jumpBuf>0)p.jumpBuf=Math.max(p.jumpBuf,.14);
        p.t=0;
      }
    } else if(p.state==='stow'){
      p.vx*=.6;
      if(p.t>=.079)p.state=p.onGround?'idle':'air';
    } else if (p.state === 'heal') {
      p.vx *= 0.7;
      if (p.t > 0.55 && !p.healed) {
        p.healed = true;
        p.hp = Math.min(maxHp(), p.hp + Math.round(maxHp() * (gift(2,1)?.55:.45)));
        if(gift(2,2))p.stamina=Math.min(maxStamina(),p.stamina+30);
        sfx.heal();
        emit(p.x + p.w / 2, p.y + 16, 24, { colors: EMBER, spread: 40, vy: -40, life: 0.9, glow: true, grav: -60 });
      }
      if (p.t > 0.85) p.state = 'idle';
    } else if (p.state === 'hurt') {
      p.vx *= 0.92;
      if (p.t > 0.35) p.state = p.onGround ? 'idle' : 'air';
    } else if (p.state === 'pray') {
      p.vx = 0;
    }

    const beforeX=p.x;
    const dodgeInv = (p.state === 'dodge' && p.t > 0.02 && p.t < 0.3) || p.state==='dash';
    p.dodging = dodgeInv;
    physics(p, dt, grav);
    // Measure after collision resolution. Braking and pushing a wall are not steps.
    const advance=(p.x-beforeX)*p.dir;
    if(p.state==='run'&&p.onGround&&advance>0){
      const half=run.length/2;
      const next=p.stride+advance;
      if(Math.floor((p.stride+1e-7)/half)!==Math.floor((next+1e-7)/half))sfx.step();
      p.stride=next%run.length;
    }else p.stride=run.start;
    if(p.onGround){p.airDodge=false;p.secondJump=false}
    const cut=p.cuts[p.cuts.length-1];
    if(cut&&cut.id===p.atkId&&cut.age<.075&&p.state==='attack'){
      cut.x=p.x+p.w/2;cut.y=p.y+p.h;
    }
    if (p.onGround && !p.wasGround && p.state !== 'dead') {
      p.landingNoise=game.t+.2;
      p.landed = p.anim;
      sfx.land();
      emit(p.x + p.w / 2, p.y + p.h, 4, { colors: ['#5a4a50'], spread: 25, life: 0.25, grav: 0 });
    }
    p.wasGround = p.onGround;
    p.coyote = p.onGround ? 0.1 : p.coyote - dt;
    if (
      p.onGround &&
      p.state !== 'dead' &&
      !onSpikes(p) &&
      T(Math.floor((p.x + p.w / 2) / TS), Math.floor((p.y + p.h + 1) / TS)) !== 0
    )
      p.lastSafe = { x: p.x, y: p.y };
    if (p.state !== 'dead' && (onSpikes(p) || p.y > LH * TS + 40)) {
      p.inv = 0;
      emit(p.x + p.w / 2, p.y + p.h - 4, 30, { colors: BLOOD, spread: 120, vy: -120, life: 1, stick: true });
      killPlayer();
    }
    // the player's blade
    if (p.hitbox) {
      const hb = p.hitbox;
      const all = boss ? enemies.concat([boss]) : enemies;
      for (const e of all) {
        if (!e.alive || (gathering&&!e.bound) || e.state === 'hidden' || e.lastHit === p.atkId || !aabb(hb, e)) continue;
        e.lastHit = p.atkId;
        if(!invulnerable(e)){
          const x=clamp(e.x+e.w/2,hb.x,hb.x+hb.w);
          const y=clamp(hb.y+hb.h/2,e.y,e.y+e.h);
          strikeFx(p,x,y,false);
        }
        const third=gift(0,1)&&p.combo===2&&!p.heavy&&!p.air;
        damageEnemy(e, hb.dmg * dmgMul() * (third?1.25:1), p.dir, hb.kb, hb.fin);
        if(p.heavy&&e.flash>0){
          game.hitstop=Math.max(game.hitstop,.105);
          shake(5);
        }
      }
    }
  }
  function pray(s) {
    const p = player;
    p.state = 'pray';
    p.vx = 0;
    if (!save.lit[s.id]) {
      save.lit[s.id] = true;
      banner('Kapliczka rozpalona', s.name, true);
    }
    save.shrine = s.id;
    save.mercyUsed=false;
    p.curse=0;
    p.hp = maxHp();
    p.stamina=maxStamina();
    p.staminaDelay=p.staminaFlash=0;
    p.hpTrail = p.hp;
    p.flasks = maxFlasks();
    sfx.bell();
    emit(s.x + 8, s.y - 20, 30, { colors: EMBER, spread: 50, vy: -30, life: 1.2, glow: true, grav: -40 });
    spawnWorld();
    if(castleRoom===0){boss=null;enemies=[]}
    writeSave();
    game.state = 'shrine';
    game.menu = 0;
  }

  // ---------------------------------------------------------------- enemies
  const pcx = () => player.x + player.w / 2;
  const dirTo = e => (pcx() > e.x + e.w / 2 ? 1 : -1);
  const distX = e => Math.abs(pcx() - (e.x + e.w / 2));
  const distY = e => Math.abs(player.y + player.h - (e.y + e.h));
  const pAlive = () => player.state !== 'dead';
  function front(e, w, h, dy) {
    return { x: e.dir > 0 ? e.x + e.w - 4 : e.x + 4 - w, y: e.y + (dy || 0), w, h };
  }
  function checkEnemyAttack(e) {
    if (!e.atk || e.atkHit || !aabb(e.atk, player)) return;
    const r = hitPlayer(e.atk.dmg, e.x + e.w / 2, e.atk.parry);
    if (r) e.atkHit = true;
    // the shepherd's crook drags the pilgrim in instead of throwing him back
    if (r === 'hit' && e.atk.pull) player.vx = -player.vx * 1.2;
    if (r === 'parry') parried(e);
  }
  function walkerCommon(e, dt) {
    if (e.state === 'stagger') {
      e.vx *= 0.85;
      if (e.t > 0.32) {
        e.state = 'chase';
        e.cd = Math.max(e.cd, 0.25);
      }
      return true;
    }
    if (e.state === 'stun') {
      e.vx *= 0.9;
      e.stun -= dt;
      if (e.stun <= 0) {
        e.state = 'chase';
        e.riposte = false;
      }
      return true;
    }
    if (e.state === 'patrol') {
      const sp = e.type === 'bies' ? 18 : 22;
      if (!groundAhead(e) || wallAhead(e) || (Math.abs(e.x - e.hx) > 56 && Math.sign(e.x - e.hx) === e.dir))
        e.dir *= -1;
      e.vx = e.dir * sp;
      if (pAlive() && distX(e) < (e.bound?400:164) && distY(e) < 74) e.state = 'chase';
      return true;
    }
    return false;
  }
  function updateAmbusher(e, dt) {
    if (e.state === 'kneel') {
      e.vx=0;
      if (pAlive() && distX(e)<144 && distY(e)<70) {
        e.state='rise';
        e.t=0;
        e.dir=dirTo(e);
        sfx.rise();
        emit(e.x+e.w/2,e.y+e.h-3,10,{
          colors:['#ab8770','#62544e','#e68b44'],spread:28,vy:-32,life:.65,grav:18
        });
      }
      return;
    }
    // waits under the mud and rises when the pilgrim comes close
    if (e.state === 'hidden') {
      e.vx = 0;
      if (Math.random() < 0.03)
        emit(e.x + e.w / 2 + rand(-6, 6), e.y + e.h - 1, 1, {
          colors: ['#6a8a78', '#8aa898'],
          spread: 4,
          vy: -12,
          life: 0.6,
          grav: 0
        });
      if (pAlive() && distX(e) < 134 && distY(e) < 66) {
        // Move the tell only along the same flooded bank, before surfacing.
        if(Math.abs(player.vx)>60&&player.vx*dirTo(e)<0){
          const row=(e.hy+e.h)/TS;
          const ahead=e.hx+Math.sign(player.vx)*24;
          if(surfaceRow(Math.floor(ahead/TS))===row&&surfaceRow(Math.floor((ahead+e.w)/TS))===row)
            e.x=e.hx=ahead;
        }
        e.state = 'rise';
        e.t = 0;
        e.dir = dirTo(e);
        sfx.rise();
        emit(e.x + e.w / 2, e.y + e.h - 2, 14, {
          colors: ['#5a7a6a', '#8aa898', '#3a4a40'],
          spread: 50,
          vy: -60,
          life: 0.6
        });
      }
      return;
    }
    if (e.state === 'rise') {
      e.vx = 0;
      if (e.t > (e.type==='popielnik'?.52:.6)) {
        e.state = 'chase';
        e.cd = .06;
      }
      return;
    }
    if (walkerCommon(e, dt)) return;
    if (e.state === 'chase') {
      e.dir = dirTo(e);
      if ((!e.bound&&distX(e)>260) || distY(e)>98 || !pAlive()) {
        e.state = 'patrol';
        return;
      }
      const runningIn=player.vx*e.dir< -65;
      if (distX(e)<(runningIn?74:45) && e.cd<=0 && distY(e)<(runningIn?70:36)) {
        e.move=runningIn?'grab':'swipe';
        e.state = 'windup';
        e.t = 0;
        e.vx = 0;
        return;
      }
      e.vx=distX(e)>26&&groundAhead(e)&&!wallAhead(e)?e.dir*(distX(e)>75?84:52):0;
    } else if (e.state === 'windup') {
      e.vx = 0;
      if (e.t > (e.move==='grab'?.36:.5)) {
        e.state = 'strike';
        e.t = 0;
        e.atkHit = false;
        sfx.swingE();
      }
    } else if (e.state === 'strike') {
      const grab=e.move==='grab';
      e.vx=groundAhead(e)&&!wallAhead(e)?e.dir*(grab?94:40):0;
      e.atk = Object.assign(grab?front(e,37,44,-9):front(e,28,26,10), { dmg: 18, parry: true });
      if (e.t > 0.14) {
        e.atk = null;
        e.state = 'recover';
        e.t = 0;
      }
    } else if (e.state === 'recover') {
      e.vx = 0;
      if (e.t > 0.65) {
        e.state = 'chase';
        e.cd = 0.4;
      }
    }
  }
  function updateBies(e, dt) {
    if (walkerCommon(e, dt)) return;
    if (e.state === 'chase') {
      e.dir = dirTo(e);
      if ((!e.bound&&distX(e)>280) || distY(e)>90 || !pAlive()) {
        e.state = 'patrol';
        return;
      }
      if(e.cd<=0&&!player.onGround&&player.vy<140&&player.y<e.y&&distX(e)<82&&distY(e)<78){
        e.move='horns';e.state='windup';e.t=0;e.vx=0;sfx.growl();return;
      }
      if (e.cd <= 0 && distY(e) < 40) {
        if (distX(e) < 54) {
          e.move = Math.random() < 0.55 ? 'swipe' : 'heavy';
          if (e.move === 'heavy') sfx.growl();
          e.state = 'windup';
          e.t = 0;
          e.vx = 0;
          return;
        }
        if (distX(e) < 130 && (player.vx*e.dir< -65||Math.random() < 0.012)) {
          e.move = 'heavy';
          sfx.growl();
          e.state = 'windup';
          e.t = 0;
          e.vx = 0;
          return;
        }
      }
      e.vx = distX(e) > 36 && groundAhead(e) && !wallAhead(e) ? e.dir * 36 : 0;
    } else if (e.state === 'windup') {
      e.vx = 0;
      if(e.t<(e.move==='horns'?.13:.3))e.dir=dirTo(e);
      if (e.t > (e.move==='horns'?.34:e.move === 'heavy' ? 0.75 : 0.6)) {
        e.state = 'strike';
        e.t = 0;
        e.atkHit = false;
        sfx.swingE();
      }
    } else if (e.state === 'strike') {
      if(e.move==='horns'){
        e.vx=0;
        e.atk={x:e.x+(e.dir>0?-4:-22),y:e.y-31,w:e.w+26,h:42,dmg:21,parry:false};
        if(e.t>.16){e.state='recover';e.t=0;e.rec=.82}
      }else if (e.move === 'swipe') {
        e.vx = groundAhead(e) ? e.dir * 50 : 0;
        e.atk = Object.assign(front(e, 34, 40, 8), { dmg: 24, parry: true });
        if (e.t > 0.15 && !again(e,62,.22,.45)) {
          e.state = 'recover';
          e.t = 0;
          e.rec = 0.6;
        }
      } else {
        e.vx = groundAhead(e) ? e.dir * 230 : 0;
        // low enough to be jumped over
        e.atk = { x: e.x - 2, y: e.y + e.h - 42, w: e.w + 4, h: 42, dmg: 30, parry: false };
        if (Math.random() < 0.6)
          emit(e.x + e.w / 2, e.y + e.h, 1, { colors: ['#5a4a50'], spread: 20, life: 0.3, grav: 0 });
        if (e.t > 0.4 || e.hitWall || !groundAhead(e)) {
          e.state = 'recover';
          e.t = 0;
          e.rec = 1.0;
        }
      }
      if (e.state === 'recover') e.atk = null;
    } else if (e.state === 'recover') {
      e.vx *= 0.8;
      if(e.t>.36&&dirTo(e)!==e.dir)e.dir=dirTo(e);
      if (e.t > e.rec) {
        e.state = 'chase';
        e.cd = 0.5 + Math.random() * 0.5;
      }
    }
  }
  function updateOgnik(e, dt) {
    const px = pcx();
    const py = player.y + player.h - 28; // the chest
    const cx = e.x + e.w / 2;
    const dist = Math.hypot(px - cx, py - e.y);
    if (e.state === 'stagger') {
      e.x += e.vx * dt;
      e.vx *= 0.9;
      if (e.t > 0.3) e.state = 'hunt';
      return;
    }
    if (e.state === 'stun') {
      e.x += e.vx * dt;
      e.vx *= 0.9;
      e.y += 20 * dt;
      e.stun -= dt;
      if (e.stun <= 0) {
        e.state = 'hunt';
        e.riposte = false;
      }
      return;
    }
    let tx = e.hx;
    let ty = e.hy + Math.sin(e.anim * 1.5) * 6;
    if (e.state === 'idle') {
      if ((dist < 210||e.bound) && pAlive()) e.state = 'hunt';
    } else {
      if ((!e.bound&&dist>330) || !pAlive()) e.state = 'idle';
      const side = cx < px ? -1 : 1;
      const spirit=e.type==='bladnik';
      e.shift=Math.max(0,(e.shift||0)-dt);
      const offset=e.shift>0?e.relocate:side*88;
      tx=clamp(px+offset,e.hx-170,e.hx+170);
      ty=clamp(py-(e.shift>0?18:43)+Math.sin(e.anim*2)*8,e.hy-90,e.hy+90);
      e.dir = side > 0 ? -1 : 1;
      if (e.state === 'hunt' && e.cd <= 0 && dist < 240 && e.shift<=0) {
        if(e.type==='bladnik')sfx.bell();
        e.aim=px+clamp(player.vx*(spirit?.28:.49),-54,54);
        e.state = 'charge';
        e.t = 0;
      }
      if(e.state==='charge'&&e.t<.39)e.aim=px+clamp(player.vx*.65,-78,78);
      if (e.state === 'charge' && e.t > 0.55) {
        const a = Math.atan2(py - (e.y + e.h / 2), e.aim - cx);
        projs.push({
          source: e,
          x: cx,
          y: e.y + e.h / 2,
          vx: Math.cos(a) * 137,
          vy: Math.sin(a) * 137,
          life: 4,
          friendly: false,
          dmg: 16
        });
        sfx.shoot();
        e.state = 'hunt';
        e.shift=spirit?1.18:.82;
        e.relocate=spirit?-side*95:side*47;
        e.cd = spirit?1.65:2.35;
      }
    }
    e.x += (tx - e.w / 2 - e.x) * Math.min(1,(e.shift>0?2.45:1.4)*dt);
    e.y += (ty - e.y) * Math.min(1, 1.4 * dt);
  }
  function spawnRays(b, ghost) {
    const px = pcx();
    const offs = ghost ? [0, -64, 64] : b.phase === 1 ? [0, -72, 72] : [0, -56, 56, -112, 112];
    offs.forEach((o, i) => {
      const x = clamp(px + o, 566 * TS + 10, 616 * TS - 10);
      hazards.push({
        x,
        t: -(i === 0 ? 0 : i < 3 ? 0.15 : 0.3),
        warn: b.phase === 1 ? 0.85 : 0.7,
        strike: 0.28,
        hit: false,
        gy: 30 * TS,
        boom: false,
        soul: true
      });
    });
    sfx.ray();
  }
  // The first boss teaches: long warnings, honest openings, room for a few mistakes.
  // Strzyga, painted in Gemini (art_src/moby/strzyga_1a..2b, tools/pakuj_moby.py):
  // six moves in each form, and in the second form her first soul fights beside her.
  const STRZYGA_RAGE=1.15;
  const ARENA_L=565*TS, ARENA_R=616*TS;
  function strzygaWind(b) {
    const base = { sweep:.7, dash:.84, rays:.75 }[b.move] || .7;
    return base / (b.phase === 2 ? STRZYGA_RAGE : 1) * (b.combo ? .65 : 1);
  }
  // wind: warning, act: how long the move itself lasts, rest: the opening after it
  const SOUL_MOVES={
    claws:{wind:.6,act:1.15,rest:.7},
    dash:{wind:.84,act:.85,rest:.8},
    dive:{wind:1.05,act:.6,rest:.75},
    wail:{wind:.7,act:.55,rest:.6},
    grab:{wind:.7,act:.4,rest:.8},
    rays:{wind:.75,act:1.1,rest:.35},
    flurry:{wind:.48,act:.85,rest:.6},
    leap:{wind:.55,act:1.2,rest:.6},
    slide:{wind:.6,act:.8,rest:.75},
    drop:{wind:.5,act:1.6,rest:.75},
    whirl:{wind:.55,act:.75,rest:.7},
    scream:{wind:.7,act:.9,rest:.4}
  };
  function soulPick(b,d){
    const two=b.phase===2;
    let pool;
    if(two){
      if(!b.ghost&&b.calls<1)return 'scream';
      pool=d<74?['flurry','flurry','whirl','leap','drop']:['slide','leap','drop','drop','slide'];
      if(!b.ghost&&b.calls<3&&Math.random()<.18)return 'scream';
    }else pool=d<84?['claws','claws','wail','grab','rays']:['dash','dive','rays','dash','dive'];
    pool=pool.filter(m=>m!==b.last);
    return b.last=pool[Math.floor(Math.random()*pool.length)];
  }
  function soulClaw(b,w,h,dmg,parry){
    b.atkHit=false;
    b.atk=Object.assign(front(b,w,h,b.h-h-(b.phase===2?0:14)),{dmg,parry});
    sfx.swingE();
  }
  // the first soul, half seen, floats at the edge of the arena and calls the rays
  function ghostStep(b,dt){
    const o=b.ghost;
    if(!o)return;
    o.t+=dt;o.cast-=dt;
    const want=clamp(pcx()+(pcx()<(ARENA_L+ARENA_R)/2?110:-110),ARENA_L+30,ARENA_R-30);
    o.x+=(want-o.x)*Math.min(1,dt*.9);
    o.dir=pcx()>o.x?1:-1;
    if(o.cast<=0&&!o.casting&&b.state!=='dying'){o.casting=0.01}
    if(o.casting){
      o.casting+=dt;
      if(o.casting>.75&&!o.fired){o.fired=true;spawnRays(b,true)}
      if(o.casting>1.3){o.casting=0;o.fired=false;o.cast=3.2}
    }
    if(o.t>o.life||b.state==='dying')o.fade=(o.fade||0)+dt;
    if(o.fade>1)b.ghost=null;
  }
  function updateBoss(b, dt) {
    const sp = b.phase === 2 ? STRZYGA_RAGE : 1;
    b.flash = Math.max(0, b.flash - dt);
    b.t += dt;
    b.anim += dt;
    if (b.state === 'dormant') {
      b.vx = 0;
      physics(b, dt);
      if (!save.bossDead && pcx() > 576 * TS && player.onGround && pAlive()) {
        b.state = 'intro';
        b.t = 0;
        b.floor = b.y + b.h;
        b.calls = 0;
        game.bossActive = true;
        banner('Strzyga', 'Ta o dwóch duszach', true);
        sfx.roar();
        shake(6);
      }
      return;
    }
    ghostStep(b,dt);
    const M=SOUL_MOVES[b.move], x=b.x+b.w/2, floor=b.floor||30*TS;
    let air=false;
    switch (b.state) {
      case 'intro':
        b.dir = dirTo(b);
        if (b.t > 2) {
          b.state = 'idle';
          b.cd = 0.5;
        }
        break;
      case 'idle': {
        b.dir = dirTo(b);
        const dx = distX(b);
        b.vx = dx > (b.phase===2?60:70) ? b.dir * 80 * sp : 0;
        b.cd -= dt;
        if (b.phase === 1 && b.hp <= b.maxHp * 0.5) {
          b.state = 'phase';
          b.t = 0;
          b.vx = 0;
          sfx.roar();
          sfx.quake();
          shake(8);
          banner('', 'Budzi się druga dusza Strzygi.');
          break;
        }
        if (b.cd <= 0 && pAlive()) {
          b.move = soulPick(b,dx);
          b.state = 'windup';
          b.t = 0;
          b.vx = 0;
          b.hits = 0;
          b.landed = 0;
          b.caught = false;
          if(b.move==='rays'||b.move==='scream'||b.move==='wail')sfx.ray();
        }
        break;
      }
      case 'windup': {
        const wt = M.wind / sp;
        b.vx = 0;
        if (b.move==='dive') {
          // she rises and drifts over the pilgrim; her shadow shows where she will fall
          air=true;
          const k=clamp(b.t/wt,0,1);
          b.y=floor-b.h-78*Math.sin(Math.min(1,k*1.4)*Math.PI/2);
          if(k<.8)b.aim=clamp(pcx(),ARENA_L+20,ARENA_R-20);
          b.x+=(b.aim-b.w/2-b.x)*Math.min(1,dt*3.2);
          b.dir=b.aim>=x?1:-1;
        } else if (b.t < wt * 0.6) b.dir = dirTo(b);
        if (b.t >= wt) {
          b.state = 'strike';
          b.t = 0;
          b.atkHit = false;
          if (b.move === 'rays') spawnRays(b);
          else if (b.move === 'scream') {
            spawnRays(b);
            b.calls++;
            b.ghost={x:clamp(x-b.dir*120,ARENA_L+30,ARENA_R-30),t:0,life:12,cast:1.4,dir:b.dir};
          } else if (b.move==='leap') {
            b.vy=-330;b.vx=b.dir*Math.min(260,distX(b)*1.9);b.onGround=false;sfx.swingE();
          } else if (b.move==='drop') {
            sfx.swingE();
          } else if (b.move!=='claws'&&b.move!=='flurry') sfx.swingE();
        }
        break;
      }
      case 'strike': {
        const t=b.t;
        let done=false;
        b.atk=null;
        switch(b.move){
          case 'claws': {
            // two or three cuts; read the third
            const n=b.combo3?3:2, i=Math.floor(t/.38);
            if(t<dt*1.5)b.combo3=Math.random()<.55;
            if(i<n&&t-i*.38<.17){
              if(b.hits<=i){b.hits=i+1;b.dir=dirTo(b);soulClaw(b,i===2?52:58,i===2?64:46,15,true)}
              else b.atk=Object.assign(front(b,i===2?52:58,i===2?64:46,b.h-(i===2?64:46)-14),{dmg:15,parry:true});
              b.vx=b.dir*70;
            }else b.vx=0;
            done=t>n*.38;
            break;
          }
          case 'flurry': {
            const i=Math.floor(t/.28);
            if(i<3&&t-i*.28<.14){
              if(b.hits<=i){b.hits=i+1;b.dir=dirTo(b);soulClaw(b,48,i===2?50:36,14,true)}
              else b.atk=Object.assign(front(b,48,i===2?50:36,b.h-(i===2?50:36)),{dmg:14,parry:true});
              b.vx=b.dir*90;
            }else b.vx=0;
            done=t>.84;
            break;
          }
          case 'dash': case 'slide': {
            b.vx = b.dir * 370 * sp;
            const dh = b.move==='slide' ? 34 : 58;
            b.atk = { x: b.x - 6, y: b.y + b.h - dh, w: b.w + 12, h: dh, dmg: 19, parry: false };
            done=t > M.act || b.hitWall;
            if (b.hitWall) shake(5);
            break;
          }
          case 'dive': {
            air=true;
            const k=clamp(t/.2,0,1);
            b.y=floor-b.h-78*(1-k*k);
            b.vx=0;
            if(k>=1&&!b.landed){
              b.landed=t;shake(6);sfx.quake();
              b.atk={x:x-44,y:floor-50,w:88,h:50,dmg:20,parry:false};
              emit(x,floor-2,22,{colors:['#c8b8a0','#8a7f72','#e8e0d0'],spread:90,vy:-80,life:.7,grav:200});
            }else if(b.landed&&t-b.landed<.12)b.atk={x:x-44,y:floor-50,w:88,h:50,dmg:20,parry:false};
            done=t>M.act;
            break;
          }
          case 'wail':
            // the scream throws the pilgrim back; the guard does not stop it
            if(t<.45){
              b.atk=Object.assign(front(b,120,70,b.h-70),{dmg:8,parry:false});
              if(b.atkHit&&!b.pushed){b.pushed=true;player.vx=b.dir*330;player.vy=-120}
            }
            done=t>M.act;
            break;
          case 'grab':
            if(!b.caught){
              b.vx=t<.28?b.dir*240:0;
              b.atk=t<.3?Object.assign(front(b,30,50,b.h-62),{dmg:24,parry:false}):null;
              if(b.atkHit){b.caught=true;b.t=0;player.vy=-300;player.vx=b.dir*190;sfx.roar()}
              done=t>M.act;
            }else{b.vx=0;done=t>.6}
            break;
          case 'rays': case 'scream':
            done=t>M.act;
            break;
          case 'leap':
            if(!b.landed){
              if(b.onGround&&t>.12){
                b.landed=t;b.vx=0;shake(4);
                emit(x+b.dir*20,floor-2,16,{colors:['#c8b8a0','#8a7f72','#5c544c'],spread:70,vy:-60,life:.6,grav:160});
              }else if(t>1.4)b.landed=t;
              b.atk=b.onGround?null:Object.assign(front(b,36,36,b.h-40),{dmg:16,parry:false});
            }else{
              b.atk=t-b.landed<.15?Object.assign(front(b,56,30,b.h-30),{dmg:20,parry:false}):null;
              done=t>b.landed+.3;
            }
            break;
          case 'drop': {
            // up out of sight; the shadow follows the pilgrim, stops, and she falls on it
            air=true;b.vx=0;
            if(t<.25){b.y=floor-b.h-220*(t/.25)*(t/.25);b.aim=clamp(pcx(),ARENA_L+30,ARENA_R-30)}
            else if(t<.75){b.hidden=true;if(t<.55)b.aim=clamp(pcx(),ARENA_L+30,ARENA_R-30);b.x=b.aim-b.w/2;b.y=floor-b.h-220}
            else{
              b.hidden=false;
              const k=clamp((t-.75)/.22,0,1);
              b.y=floor-b.h-220*(1-k*k);
              if(k>=1&&!b.landed){
                b.landed=t;shake(8);sfx.quake();
                emit(x,floor-2,26,{colors:['#c8b8a0','#8a7f72','#e8e0d0'],spread:110,vy:-90,life:.8,grav:200});
              }
              if(b.landed&&t-b.landed<.14)b.atk={x:x-50,y:floor-46,w:100,h:46,dmg:22,parry:false};
            }
            done=t>M.act;
            break;
          }
          case 'whirl':
            b.atk=t>.08&&t<.62?{x:x-58,y:floor-50,w:116,h:50,dmg:15,parry:false}:null;
            if(b.atk&&b.atkHit&&t<.62&&Math.floor(t/.27)!==Math.floor((t-dt)/.27))b.atkHit=false;
            done=t>M.act;
            break;
        }
        if(done){
          b.atk=null;b.vx=0;b.hidden=false;b.pushed=false;
          if(b.move==='dive'||b.move==='drop')b.y=floor-b.h;
          b.state='recover';b.t=0;b.rec=M.rest;
        }
        break;
      }
      case 'recover':
        b.vx = b.move==='claws'||b.move==='flurry'?backstep(b,b.rec*.45)||0:b.vx*0.85;
        if (b.t > b.rec) {
          b.state = 'idle';
          b.cd = (0.4 + Math.random() * 0.4) / sp;
        }
        break;
      case 'stun':
        b.vx *= 0.9;
        b.stun -= dt;
        if (b.stun <= 0) {
          b.state = 'idle';
          b.riposte = false;
          b.cd = 0.3;
        }
        break;
      case 'phase':
        b.vx = 0;
        emit(b.x + b.w / 2, b.y + 20, 3, { colors: EMBER, spread: 120, life: 0.8, glow: true, grav: -30 });
        if (b.t > 1.7) {
          const feet = b.y + b.h;
          const mid = b.x + b.w / 2;
          b.w = 62;
          b.h = 46;
          b.x = clamp(mid - b.w / 2, ARENA_L, ARENA_R - b.w);
          b.y = feet - b.h;
          b.phase = 2;
          b.state = 'idle';
          b.cd = 0.3;
          b.last = null;
        }
        break;
      case 'dying':
        b.vx = 0;b.hidden=false;
        emit(b.x + b.w / 2, b.y + rand(0, b.h), 3, {
          colors: ['#fff4d0', '#e8c070'],
          spread: 60,
          life: 1,
          glow: true,
          grav: -60
        });
        if (b.t > 2.6) finishBoss();
        break;
    }
    if (!boss) return;
    if (b.state !== 'strike') b.atk = null;
    if (air) { b.vy = 0; b.onGround = false; b.x = clamp(b.x, ARENA_L, ARENA_R - b.w) }
    else physics(b, dt);
    if (b.atk) checkEnemyAttack(b);
  }
  // Shared pace. Warnings and damage stay as drawn; only the dead time between blows shrinks.
  const HASTE=1.4;
  // the slowest gain the most, and nobody outruns the Kat (118)
  const hurried=v=>v&&Math.abs(v)<105?Math.sign(v)*(Math.abs(v)+(105-Math.abs(v))*.4):v;
  // a boss drifts half a step back before the next attack instead of standing still
  const backstep=(b,from)=>b.state==='recover'&&b.t>from&&distX(b)<62?-dirTo(b)*66:0;
  // a second blow, quicker than the first, when the target is still in reach
  function again(e,reach,wind,chance){
    if(e.twice||!pAlive()||distX(e)>reach||Math.random()>chance)return false;
    e.twice=true;e.state='windup';e.t=wind;e.vx=0;e.atk=null;e.dir=dirTo(e);
    return true;
  }
  // A foe that cannot get at the player, with a high step or a gap between
  // them, keeps out of reach of the axe instead of waiting under the blade.
  function keepOut(e, rushing) {
    const p = player;
    if (!pAlive() || !p.onGround || !e.onGround) return;
    const side = dirTo(e), rise = e.y + e.h - (p.y + p.h);
    const gap = !groundAhead(e) && e.dir === side;
    if (Math.abs(rise) < 24 && !gap) return;
    const safe = 58 + e.w / 2, d = distX(e);
    if (d > safe + 8) return;
    // a charge already under way stops short of the edge
    if (rushing) {
      if (d < safe + 8 && e.vx * side > 0) e.vx = 0;
      return;
    }
    e.dir = side;
    const back = solidAt(side > 0 ? e.x - 3 : e.x + e.w + 3, e.y + e.h + 3) &&
      T(Math.floor((side > 0 ? e.x - 3 : e.x + e.w + 3) / TS), Math.floor((e.y + e.h - 4) / TS)) !== 1;
    e.vx = d < safe && back ? -side * 42 : 0;
  }
  function updateEnemies(dt) {
    for (const e of enemies) {
      if (!e.alive || (gathering&&!e.bound)) continue;
      if(e.arrive>0){
        e.arrive-=dt;
        continue;
      }
      e.t += e.state==='recover'?dt*HASTE:dt;
      e.cd -= dt*HASTE;
      e.anim += e.state==='chase'?dt*1.25:dt;
      e.flash = Math.max(0, e.flash - dt);
      if(e.state==='recover'||e.state==='stun')e.twice=false;
      if (e.type === 'ognik'||e.type==='bladnik') {
        updateOgnik(e, dt);
        if(e.bound&&gathering){
          e.x=clamp(e.x,gathering.left*TS+4,gathering.right*TS-e.w-4);
          const ground=surfaceRow(Math.floor((e.x+e.w/2)/TS))*TS;
          e.y=clamp(e.y,ground-100,ground-e.h-5);
        }
        continue;
      }
      if(castleRoom>=0&&e.type!=='utopiec')castleGuard(e,dt);
      else if(GEM_TYPES.has(e.type))gemWalker(e,dt);
      else if(HIGH)highWalker(e,dt);
      else if(WOOD&&(e.type==='bartnik'||e.type==='mamuna'))woodWalker(e,dt);
      else if(SALT)minerStep(e,dt);
      else if (e.type === 'utopiec'||e.type === 'popielnik') updateAmbusher(e, dt);
      else updateBies(e, dt);
      if(e.state==='chase'||SALT&&e.state==='patrol')e.vx=hurried(e.vx);
      if(e.state==='chase'||e.state==='windup'||e.state==='strike')keepOut(e,e.state!=='chase');
      if (e.state !== 'strike') e.atk = null;
      physics(e, dt);
      if (e.y > LH * TS + 50) e.alive = false;
      checkEnemyAttack(e);
    }
  }
  // Show the cue only if the bolt will enter the standing player's hitbox
  // within the existing parry window. Use the same box as the damage check.
  const BOLT_RADIUS=3;
  const boltHits=(p,x,y)=>Math.abs(x-p.x-p.w/2)<p.w/2+BOLT_RADIUS&&
    Math.abs(y-p.y-p.h/2)<p.h/2+BOLT_RADIUS;
  function parryCue(shot){
    if(!player||player.state==='dead')return 0;
    for(let ticks=1;ticks*DT<=PARRY_WIN;ticks++){
      const t=ticks*DT;
      if(boltHits(player,shot.x+shot.vx*t,shot.y+shot.vy*t))return t/PARRY_WIN;
    }
    return 0;
  }
  function finishReflection(p){
    const e=p.source;
    p.dead=true;
    if(!e.alive)return;
    const x=e.x+e.w/2,y=e.y+e.h/2;
    e.hp=0;
    killEnemy(e);
    strikeFx(player,x,y,false);
    emit(x,y,15,{colors:SPARK,spread:85,vy:-15,life:.32,glow:true});
    game.hitstop=Math.max(game.hitstop,.055);
  }
  function returnToSpirit(p,dt){
    const e=p.source;
    if(!e.alive){
      p.dead=true;
      emit(p.x,p.y,6,{colors:SPARK,spread:30,life:.2,glow:true});
      return;
    }
    // Follow this particular moving spirit along a short arc. The returning
    // light passes through scenery and cannot be intercepted by another enemy.
    const u=Math.min(1,(p.elapsed+=dt)/p.duration);
    const x=p.startX+(e.x+e.w/2-p.startX)*u;
    const y=p.startY+(e.y+e.h/2-p.startY)*u-4*u*(1-u)*p.lift;
    p.trail.push({x:p.x,y:p.y});
    if(p.trail.length>8)p.trail.shift();
    p.x=x;p.y=y;
    if(u>=1)finishReflection(p);
  }
  function updateProjectiles(dt) {
    for (const p of projs) {
      if(p.friendly){
        returnToSpirit(p,dt);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (Math.random() < 0.7)
        emit(p.x, p.y, 1, {
          colors: ['#9fffe8', '#4ad0c0'],
          spread: 10,
          life: 0.35,
          glow: true,
          grav: -20
        });
      if (T(Math.floor(p.x / TS), Math.floor(p.y / TS)) === 1 || p.life <= 0) {
        p.dead = true;
        emit(p.x, p.y, 8, { colors: ['#9fffe8', '#ffffff'], spread: 60, life: 0.3, glow: true });
        continue;
      }
      if (boltHits(player,p.x,p.y)) {
        const r = hitPlayer(p.dmg, p.x, true);
        if (r === 'parry') {
          const d=Math.hypot(p.source.x+p.source.w/2-p.x,p.source.y+p.source.h/2-p.y);
          p.friendly = true;
          p.startX=p.x;p.startY=p.y;p.elapsed=0;
          p.duration=clamp(d/310,.18,.48);
          p.lift=Math.min(27,d*.24);
          p.trail=[];
          strikeFx(player,p.x,p.y,false);
          sfx.deflect();
          game.hitstop = Math.max(game.hitstop,.08);
          game.flash = 0.2;
          float(p.x, p.y - 10, 'ODBITE', '#fff0c0');
        } else if (r) p.dead = true;
      }
    }
    projs = projs.filter(p => !p.dead);
  }
  function updateHazards(dt) {
    for (const h of hazards) {
      h.t += dt;
      if (h.t >= h.warn && !h.boom) {
        h.boom = true;
        sfx.rayHit();
        shake(3);
        emit(h.x, h.gy - 2, 18, { colors: h.soul ? SOUL_SPARK : GHOST, spread: 120, vy: -110, life: 0.7, glow: true, grav: -80 });
      }
      if (h.t >= h.warn && h.t < h.warn + h.strike && !h.hit) {
        if (aabb({ x: h.x - 11, y: h.fire?h.gy-96:0, w: 22, h: h.fire?96:h.gy }, player) && hitPlayer(h.fire?17:SALT?20:18, h.x, false)) h.hit = true;
      }
    }
    hazards = hazards.filter(h => h.t < h.warn + h.strike + 0.25);
  }
  function updateParticles(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.life -= dt;
      if (q.life <= 0) {
        parts.splice(i, 1);
        continue;
      }
      q.vy += q.grav * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.stick && solidAt(q.x, q.y)) {
        q.vx = 0;
        q.vy = 0;
        q.grav = 0;
        q.life = Math.max(q.life, 1.5);
        q.max = Math.max(q.max, q.life);
        q.stick = false;
      }
    }
    for (const c of corpses) c.t += dt;
    corpses = corpses.filter(c => c.t < 1.8);
    for (let i = floaters.length - 1; i >= 0; i--) {
      floaters[i].t += dt;
      if (floaters[i].t > 1.6) floaters.splice(i, 1);
    }
  }

  // ---------------------------------------------------------------- camera
  // where the road sits on screen; higher on phones, where buttons cover the bottom
  const feetLine = () => (SALT||WOOD)&&game.bossActive?.72:(touchMode ? 0.72 : 0.79);
  // The view follows the ground under the feet, not the jump itself. Otherwise every hop
  // slides the ledges against the distant painting and they seem to bounce.
  const HEADROOM=14;
  function trackFooting(){
    const feet=player.y+player.h,row=Math.floor((feet+1)/TS);
    if(feet>game.footing)game.footing=feet;
    if(!player.onGround)return;
    // A single ledge over the road fits in view, so only solid ground or a real climb moves it.
    const solid=T(Math.floor(player.x/TS),row)===1||T(Math.floor((player.x+player.w-.01)/TS),row)===1;
    game.footing=Math.min(game.footing,feet+(solid?0:!touchMode?64:gathering?10:52));
  }
  function camTarget() {
    if(echoRoom)return {x:-UX,y:0};
    if(castleRoom>=0){
      const base=480-(touchMode?205:237);
      // Keep the head in view at the apex of a jump off the choir balcony.
      const y=castleRoom===7||castleRoom===9?clamp(Math.min(game.footing-126,player.y-HEADROOM),TALL_TOP,base):base;
      return {x:clamp(pcx()-W/2,castleBase,castleBase+roomWidth()-W),y};
    }
    const p = player;
    let x = p.x + p.w / 2 - W / 2 + p.dir * 28;
    // on a phone the buttons cover the right third: walking right, the pilgrim stands further left
    if (touchMode && !gathering && !game.bossActive && p.dir > 0) x += 60;
    let y = Math.min(game.footing - H * feetLine(), p.y - HEADROOM);
    let minX = 0;
    let maxX = LW * TS - W;
    if(gathering){
      const a=gathering;
      x=(a.left+a.right)*TS/2-W/2;
      if(touchMode)x+=clamp((pcx()-x-W+235)*.57,0,Math.max(0,85-UX));
      const floor=surfaceRow(a.right-1)*TS;
      y=touchMode?Math.min(floor-158,game.footing-140,p.y-HEADROOM):Math.min(floor-H*feetLine(),Math.max(y,floor-H+23));
    }
    if (game.bossActive) {
      minX = (HIGH?807:WOOD?630:SALT?360:565)*TS;
      maxX = (SOURCE?862:HIGH?896:WOOD?716:SALT?412:616)*TS-W;
      // the wall behind the arena may slide under the buttons, the fight should not
      if(UX)maxX+=4*TS;
    }
    return { x: clamp(x, minX, maxX), y: clamp(y, 0, LH * TS - H) };
  }
  function snapCamera() {
    calmFx();
    game.footing = player.y + player.h;
    game.camVY = 0;
    const c = camTarget();
    game.camX = c.x;
    game.camY = c.y;
  }
  function updateCamera(dt) {
    trackFooting();
    const c = camTarget();
    game.camX += (c.x - game.camX) * Math.min(1, 5 * dt);
    // A spring without overshoot: the view starts and stops gently after a landing.
    if(echoRoom){game.camY=c.y;game.camVY=0;return}
    game.camVY += ((c.y - game.camY) * 64 - game.camVY * 16) * dt;
    game.camY += game.camVY * dt;
  }

  // ---------------------------------------------------------------- step
  function updatePlay(dt) {
    if (game.hitstop > 0) {
      // Remember inputs during impact freeze without spending stamina twice.
      bufferActions(player);
      game.hitstop -= dt;
      return;
    }
    save.time += dt;
    if(echoRoom?.nawia===7)return stepPier(echoRoom,dt);
    if(echoRoom?.nawia===9)return echoRoom.finale?stepFinale(echoRoom,dt):stepCottage(echoRoom,dt);
    if(echoRoom?.nawia===8&&echoRoom.knocking){
      echoRoom.knocking-=dt;
      if(echoRoom.knocking<=0)enterNawia(9);
      return;
    }
    if(echoRoom?.wrong||echoRoom?.nawia===5){updateEcho(dt);return}
    if(player.rite){stepExecution(player,dt);return}
    updatePlayer(dt);
    if(echoRoom){updateEcho(dt);return}
    if(player.rite)return;
    if(castleRoute||castleRoom>=0)castleStep();
    updateEnemies(dt);
    if(HIGH){highStep(dt);if(echoRoom||game.state!=='play')return;if(boss)ladyStep(boss,dt);if(boss?.speaks)return}
    else if(WOOD){forestStep(dt);if(boss)leszyStep(boss,dt)}
    else if(SALT){mineStep();wavesStep(dt);if(boss)widowStep(boss,dt)}
    else if (boss) updateBoss(boss, dt);
    if(practice && !boss)return;
    updateProjectiles(dt);
    updateHazards(dt);
    gatheringStep(dt);
    updateParticles(dt);
    // shade of the pilgrim: lost ash
    if (shadeHere() && player.state !== 'dead') {
      const s = save.shade;
      if (aabb({ x: s.x, y: s.y, w: 12, h: PH }, player)) {
        gainAsh(s.ash, s.x + 6, s.y);
        banner('', 'Odzyskałeś utracony popiół');
        sfx.pick();
        emit(s.x + 6, s.y + PH - 20, 30, {
          colors: ['#b080ff', '#e0c8ff', '#6a40c0'],
          spread: 90,
          life: 0.8,
          glow: true,
          grav: -40
        });
        save.shade = null;
        writeSave();
      }
    }
    const tx = Math.floor(pcx() / TS);
    save.far = Math.max(save.far, tx);
    if(player.onGround&&player.state!=='dead') URNS.forEach(([u,v,n],i)=>{
      if(!save.urns.includes(i)&&Math.abs(pcx()-u*TS-8)<16&&Math.abs(player.y+player.h-v*TS)<3){
        save.urns.push(i);gainAsh(n,u*TS+8,v*TS-45);sfx.pick();writeSave();
      }
    });
    let ai = 0;
    AREAS.forEach((a, i) => {
      if (tx >= a.x0) ai = i;
    });
    if(WOOD&&!HIGH&&ai===2&&player.y+PH<=21*TS)ai=6;
    if(SALT&&ai===1&&player.y+PH<21*TS)ai=4;
    if (ai !== game.area && castleRoom<0) {
      game.area = ai;
      // The first stretch of a land names the chapter and the question the Kat carries through it.
      const ask=ai===0&&!practice&&CHAPTER_ASK[regionIndex];
      if(!game.bossActive)banner(WOOD&&!HIGH&&ai===6?'Wiszące barcie':ai===4&&SALT?'Wygasła warzelnia':AREAS[ai].name,
        ask?'Rozdział '+roman[regionIndex]+'  ·  '+ask:'', false);
    }
    if(SOURCE&&save.eighthFlame&&!save.ninthSeen&&pcx()>=637*TS){
      save.ninthSeen=true;writeSave();
      banner('Źródło Wisły','Rozdział IX  ·  '+CHAPTER_ASK[8],true);
    }
    updateCamera(dt);
  }
  function respawn() {
    if(arena()){save.deaths++;writeSave();return enterPassage(echoRoom.index)}
    if(practice){startRun(false);return}
    const p = player;
    save.deaths++;
    const ash = save.ash;
    save.shade = ash > 0 ? { x: p.lastSafe.x, y: p.lastSafe.y, h: PH, ash } : null;
    if(save.shade&&castleRoom>=0)save.shade.room=castleRoom;
    save.ash = 0;
    writeSave();
    startRun(false);
    game.fade = 1;
  }
  // A direction held in a menu keeps moving, but stops at the end of the list.
  const MENUS = ['title', 'pause', 'settings', 'shrine', 'relics', 'penance', 'memories', 'map'];
  let menuHold = null;
  let menuRepeat = false;
  function holdMenu(dt) {
    menuRepeat = false;
    if (!MENUS.includes(game.state)) return (menuHold = null);
    const a = ['up', 'down', 'left', 'right'].find(d => pressed[d]);
    if (a) return (menuHold = { a, state: game.state, t: 0.38 });
    if (!menuHold) return;
    if (menuHold.state !== game.state || !held(menuHold.a)) return (menuHold = null);
    if ((menuHold.t -= dt) > 0) return;
    menuHold.t = 0.11;
    menuRepeat = pressed[menuHold.a] = true;
  }
  function moveMenu(n) {
    const d = (pressed.down ? 1 : 0) - (pressed.up ? 1 : 0);
    const to = game.menu + d;
    if (!d || (menuRepeat && (to < 0 || to >= n))) return 0;
    game.menu = (to + n) % n;
    sfx.menu();
    return d;
  }
  const sideways = () => !menuRepeat && (pressed.left || pressed.right);
  function step(dt) {
    pressed = {};
    for (const k in queued) {
      pressed[k] = true;
      delete queued[k];
    }
    holdMenu(dt);
    if (pressed.mute) toggleMute();
    game.t += dt;
    game.fade = Math.max(0, game.fade - dt * 1.2);
    // the flash and the shaking fade in real time, also while time is slowed
    const real = dt / fx.k;
    game.flash = Math.max(0, game.flash - real * 2.5);
    game.shake = Math.max(0, game.shake - real * 20);
    fx.kick *= Math.exp(-dt * 16);
    fx.zoom = Math.max(0, fx.zoom - dt * 0.18);
    fx.zoomNow += (fx.zoom - fx.zoomNow) * Math.min(1, dt * 28);
    if (fx.rings.length) fx.rings = fx.rings.filter(r => (r.t += dt) < r.life);
    if (fx.ghosts.length) fx.ghosts = fx.ghosts.filter(q => (q.a -= dt * 2.8) > 0);
    // streaks behind anything rushing at the player
    if (game.state === 'play' && dt > 0)
      for (const e of boss ? enemies.concat([boss]) : enemies)
        if (e.alive && Math.abs(e.vx) > 170 && Math.random() < dt * (e.w >= 28 ? 70 : 35))
          emit(e.x + e.w / 2 - Math.sign(e.vx) * e.w * 0.4, e.y + 6 + Math.random() * (e.h - 12), 1,
            { colors: ['#efe2cf', '#cdbfae'], spread: 4, vx: -e.vx * 0.25, life: 0.22, grav: 0, size: 1.1 });
    if (game.banner&&!game.banner.hold) {
      game.banner.t += WOOD&&game.bossActive?dt*2:dt;
      if (game.banner.t > 3.6) game.banner = null;
    }
    const conf = pressed.confirm || pressed.jump || pressed.attack || pressed.interact;
    const back = pressed.dodge || pressed.pause;
    switch (game.state) {
      case 'title': {
        if(SOURCE)regionIndex=save.nawia&&!save.finished?9:save.eighthFlame?8:7;
        const opts=titleOptions();
        if(game.titlePage==='sound'){
          if(conf)audioInit();
          if(settingsInput(conf,back))returnToTitle();
          updateParticles(dt);
          break;
        }
        if(moveMenu(opts.length))game.deniedIX=false;
        if(back&&game.titlePage!=='home')returnToTitle();
        else if(conf){
          audioInit();
          selectTitle(opts[game.menu]);
        }
        updateParticles(dt);
        break;
      }
      case 'play':
        if (pressed.pause) {
          game.state = 'pause';
          game.menu = 0;
          break;
        }
        if (!practice && !echoRoom && pressed.map && player.state !== 'dead') {
          openMap('play');
          break;
        }
        updatePlay(dt);
        break;
      case 'ostap':
        if(back)game.state='play';
        else if(conf&&++game.menu===ostapLines.length){
          if(!save.ostap){save.ostap=true;gainAsh(150,pcx(),player.y);writeSave()}
          game.state='play';sfx.bell();
        }
        break;
      case 'story':
        if(back||conf)leaveEcho();
        break;
      case 'penance': {
        const dx=Number(!!pressed.right)-Number(!!pressed.left);
        const dy=Number(!!pressed.down)-Number(!!pressed.up);
        if(dx||dy){
          const x=(game.menu%3+3+dx)%3,y=(Math.floor(game.menu/3)+3+dy)%3;
          game.menu=y*3+x;
          sfx.menu();
        }
        if(back){game.state='shrine';game.menu=UPGRADES.length+2}
        else if(conf){
          const col=game.menu%3,rank=Math.floor(game.menu/3);
          if(save.gifts[col]===rank && save.ash>=giftCost[rank]){
            save.ash-=giftCost[rank];
            save.gifts[col]++;
            writeSave();sfx.buy();
          }else sfx.deny();
        }
        break;
      }
      case 'memories': {
        const n=ECHOES.length+waxList().length;
        const pages=memoryPages(n);
        if(pressed.left||pressed.right){
          const next=(memoryPage(Math.min(game.menu,n-1))+pages+(pressed.right?1:-1))%pages;
          game.menu=next===0?0:ECHOES.length+(next-1)*waxPageSize;
          sfx.menu();
        }
        moveMenu(n+1);
        if(back || (conf&&game.menu===n)){game.state='shrine';game.menu=UPGRADES.length+3}
        else if(conf&&game.menu>=ECHOES.length)openWax(waxList()[game.menu-ECHOES.length],true);
        else if(conf){
          if(ownsRelic(ECHOES[game.menu].key,save))enterEcho(game.menu);
          else sfx.deny();
        }
        break;
      }
      case 'relics': {
        const n=RELICS.length;
        moveMenu(n+1);
        if(back || (conf && game.menu===n)){
          game.state=game.relicFrom;
          game.menu=game.relicMenu;
        }else if(conf){
          const id=RELICS[game.menu].id, index=save.equipped.indexOf(id);
          if(index>=0)save.equipped.splice(index,1);
          else if(ownsRelic(id,save) && save.equipped.length<RELIC_LIMIT)save.equipped.push(id);
          else {sfx.deny();break}
          writeSave();
          sfx.menu();
        }
        break;
      }
      case 'pause': {
        const moved=moveMenu(5);
        if(echoRoom?.nawia&&game.menu===1)game.menu=moved<0?0:2;
        if (pressed.pause || pressed.dodge) {
          if(trialWon())startRun(false);
          else game.state = 'play';
        }
        else if (!practice && !echoRoom && pressed.map) openMap('pause');
        else if (conf) {
          if(game.menu===3)openRelics();
          else if(game.menu===2){game.state='settings';openSettings()}
          else if(practice && game.menu===4) location.replace(trialWon()?'index.html':'proby.html');
          else if(trialWon() && game.menu===1) location.replace('proby.html');
          else if(practice && (game.menu===1 || (trialWon() && game.menu===0))) startRun(false);
          else if (game.menu === 0) game.state = 'play';
          else if (game.menu === 1 && echoRoom) leaveEcho();
          else if (game.menu === 1) openMap('pause');
          else {
            writeSave();
            if(castleTrial){location.replace('index.html');break}
            if(echoRoom?.nawia)echoRoom=null;
            else if(echoRoom)leaveEcho();
            game.state = 'title';
            game.menu = 0;
          }
        }
        break;
      }
      case 'settings':
        if(settingsInput(conf,back)){game.state='pause';game.menu=2}
        break;
      case 'shrine': {
        updateParticles(dt);
        const rows = UPGRADES.length + 5;
        shrineMove(rows);
        if (pressed.map) openMap('shrine');
        else if (back) {
          player.state = 'idle';
          game.state = 'play';
        } else if (conf) {
          if (game.menu === UPGRADES.length) openMap('shrine');
          else if(game.menu===UPGRADES.length+1)openRelics();
          else if(game.menu===UPGRADES.length+2){game.state='penance';game.menu=0}
          else if(game.menu===UPGRADES.length+3){game.state='memories';game.menu=0}
          else if (game.menu === rows - 1) {
            player.state = 'idle';
            game.state = 'play';
          } else {
            const u = UPGRADES[game.menu];
            const lvl = save.up[u.key];
            const cost = u.cost(lvl);
            if (lvl < 3 && save.ash >= cost) {
              save.ash -= cost;
              save.up[u.key]++;
              player.hp = maxHp();
              player.hpTrail = player.hp;
              player.flasks = maxFlasks();
              player.stamina = maxStamina();
              sfx.buy();
              writeSave();
            } else sfx.deny();
          }
        }
        break;
      }
      case 'map': {
        if (game.mapFrom === 'shrine') updateParticles(dt);
        const lit = litShrines();
        const i = lit.findIndex(s => s.id === game.mapSel);
        const move =
          (pressed.right || pressed.down ? 1 : 0) - (pressed.left || pressed.up ? 1 : 0);
        if (game.mapFrom === 'shrine' && move && lit.length > 1) {
          game.mapSel = lit[(i + move + lit.length) % lit.length].id;
          sfx.menu();
        }
        if (back || pressed.map) game.state = game.mapFrom;
        else if (conf) {
          if (game.mapFrom !== 'shrine' || game.mapSel === save.shrine) game.state = game.mapFrom;
          else travel(game.mapSel);
        }
        break;
      }
      case 'dying':
        game.deathT += dt;
        updateParticles(dt);
        if (game.deathT > 3.2 || (game.deathT > 1.2 && conf)) respawn();
        break;
      case 'waking':
        stepWake(dt,pressed.interact,pressed.pause);
        break;
      case 'wax':
        stepWax(dt,conf||pressed.up,back);
        break;
      case 'castleChoice':
        if(pressed.up||pressed.down)game.menu=1-game.menu;
        if(back)location.replace('index.html');
        else if(conf){
          if(game.menu===1)startRun(true);
          else if(save.firstFlame)location.replace('index.html');
          else {game.state='play';enterCastle(6,231)}
        }
        break;
      case 'sourceWhite':
        game.endT+=dt;
        if(game.endT>=1)enterNawia(1);
        break;
      case 'ending':
        game.endT += dt;
        updateParticles(dt);
        if (game.endT > 3 && conf) {
          if(castleTrial){game.state='castleChoice';game.menu=0;break}
          if(SOURCE){prepareNawia();game.state='sourceWhite';game.endT=0;break}
          nextChapter();
        }
        break;
    }
  }
  const CARRIED=['firstFlame','secondFlame','thirdFlame','fourthFlame','fifthFlame','sixthFlame','seventhFlame','eighthFlame','ninthFlame','tenthFlame','sealFound'];
  // the bell leads on: [chapter, save] for the campaign, then for a single chapter played alone
  const ROAD=TATRY?[['#wisla',SOURCE_KEY],['#wisla-proba',SOURCE_TRIAL]]:
    pieniny?[['#turnie','gromnica_tatry_v1'],['#turnie-proba','gromnica_tatry_od_polonin']]:
    passage?[['#przelom','gromnica_przelom_v1'],['#przelom-proba','gromnica_przelom-proba_v1']]:
    HIGH?[['#doliny','gromnica_doliny_v1'],['#doliny-proba','gromnica_doliny-proba_v1']]:
    WOOD?[['#berdo',HIGH_KEY],['#berdo-proba','gromnica_poloniny_od_kniei']]:
    SALT?[['#bor',FOREST_KEY],['#bor-proba','gromnica_knieja_od_zupy']]:[['#szyb',MINE_KEY]];
  function nextChapter(){
    const campaign=castleRoute||['#szyb','#bor','#berdo','#doliny','#przelom','#turnie'].includes(location.hash);
    const [hash,key]=ROAD[campaign?0:1];
    try{
      const prior=JSON.parse(localStorage.getItem(key)||'null');
      // saves older than Jura and Pieniny carry no run id; their Tatry may already be under way
      if(!save.sent&&!passage&&!save.run){
        save.run=Date.now();
        // the same old penance may already stand in the Tatras, beyond the two chapters added later
        if(campaign)for(const k of ['gromnica_tatry_v1','gromnica_wisla_v1']){
          const later=JSON.parse(localStorage.getItem(k)||'null');
          if(later&&!later.run){later.run=save.run;localStorage.setItem(k,JSON.stringify(later))}
        }
      }
      const same=prior&&prior.run===save.run&&(save.sent||pieniny);
      localStorage.setItem(key,JSON.stringify(same?joinSave(prior):nextChapterSave()));
      save.sent=true;
      save.ash=0; // the ash goes with the pilgrim, so a second bell cannot copy it
    }catch{}
    writeSave();chapter(hash);
  }
  // Coming back through an earlier chapter: keep the road already walked, add what was gained.
  function joinSave(prior){
    const s={...nextChapterSave(),...prior};
    s.up={...save.up};
    for(const k in prior.up)s.up[k]=Math.max(prior.up[k]||0,save.up[k]||0);
    s.gifts=save.gifts.map((n,i)=>Math.max(n,prior.gifts?.[i]||0));
    s.memories=[...new Set([...(prior.memories||[]),...save.memories])];
    for(const k of CARRIED)s[k]=!!(prior[k]||save[k]);
    s.gatherings=prior.gatherings; // loadSave reads a missing list as an older save
    s.ash=(prior.ash||0)+save.ash;
    s.deaths=Math.max(prior.deaths||0,save.deaths);
    s.time=Math.max(prior.time||0,save.time);
    return s;
  }
  function nextChapterSave(){
    const s={...freshSave(),run:save.run,up:{...save.up},equipped:[...save.equipped],gifts:[...save.gifts],
      memories:[...save.memories],ash:save.ash,deaths:save.deaths,time:save.time};
    for(const k of CARRIED)s[k]=!!save[k];
    return s;
  }
  function openRelics(){
    game.relicFrom=game.state;
    game.relicMenu=game.menu;
    game.state='relics';
    game.menu=0;
  }
  const litShrines = () => SHRINES.filter(s => save.lit[s.id]);
  // the map opens from the road, the pause menu or a shrine; only a shrine
  // lets the pilgrim travel
  function openMap(from) {
    game.state = 'map';
    game.mapFrom = from;
    game.mapSel = save.shrine;
    sfx.menu();
  }
  function travel(id) {
    save.shrine = id;
    writeSave();
    startRun(false);
    sfx.bell();
  }
  // Below the upgrades stand two columns, with "Powstań" under both.
  function shrineMove(rows){
    const n=UPGRADES.length,m=game.menu,last=rows-1;
    if(m<n||m===last){
      if(m===last&&pressed.up){game.menu=n+2+(game.shrineCol||0);sfx.menu()}
      else moveMenu(rows);
      if(m===n-1&&game.menu===n)game.menu+=game.shrineCol=0;
      return;
    }
    const col=(m-n)%2,row=Math.floor((m-n)/2);
    let to=m;
    if(pressed.up)to=row?m-2:n-1;
    else if(pressed.down)to=row?last:m+2;
    else if(pressed.left&&col||pressed.right&&!col)to=m+(col?-1:1);
    if(to===m)return;
    game.menu=to;
    if(to>=n&&to<last)game.shrineCol=(to-n)%2;
    else game.shrineCol=col;
    sfx.menu();
  }
  const UPGRADES = [
    { key: 'hp', name: 'Wzmocnij ciało', desc: '+20 do zdrowia', cost: l => [400,1200,2600][l] },
    { key: 'dmg', name: 'Naostrz topór', desc: '+25% obrażeń', cost: l => [500,1400,3000][l] },
    { key: 'flask', name: 'Ulej gromnicę', desc: '+1 leczenie', cost: l => [500,1500,3000][l] },
    { key: 'stamina', name: 'Pogłęb oddech', desc: '+10 wytrzymałości', cost: l => [350,1000,2200][l] }
  ];
  const regions=['Rozstaje Popiołów','Żupa Łez','Knieja Zabłąkanych','Czarne Połoniny','Doliny i Jura','Pieniny','Podhale i Tatry','Matka Niepogody','Źródło Wisły','Nawia'];
  const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
  const CHAPTER_ASK=['Kim jestem?','Czy miałem rodzinę?','Kogo straciłem?','Dlaczego go skazano?','Czyja to ręka?',
    'Kto na niego czeka?','Co zrobiłem?','Dlaczego zapomniałem?','Czy jestem potworem?'];
  let regionIndex=SOURCE?(save.nawia&&!save.finished?9:save.eighthFlame?8:7):TATRY?6:passage?(pieniny?5:4):HIGH?3:WOOD?2:SALT?1:0;
  const scenes=[];
  function titleOptions(){
    switch(game.titlePage){
      case 'chapters':return [...regions,'Wróć'];
      case 'sound':return settingsRows();
      case 'restart':return ['Wróć','Zacznij od nowa'];
      default:return [...(hasSave?['Kontynuuj']:[]),'Nowa pokuta','Wybór rozdziału','Ustawienia'];
    }
  }
  function returnToTitle(){
    const from={chapters:'Wybór rozdziału',sound:'Ustawienia',restart:'Nowa pokuta'};
    const choice=from[game.titlePage];
    game.titlePage='home';game.menu=titleOptions().indexOf(choice);sfx.menu();
  }
  // ---------------------------------------------------------------- settings
  // One list for the title menu and the pause. Left and right change a value,
  // confirm steps it; "Kopia zapisu" saves every gromnica_ key to a file and back.
  const SETTING_ROWS=['Głośność efektów','Głośność muzyki','Drżenie obrazu','Błyski','Spowolnienie czasu','Kopia zapisu','Kod testera','Wróć'];
  function settingsRows(){
    return game.setPage==='backup'?['Zapisz kopię do pliku','Wczytaj kopię z pliku','Wróć']:
      game.setPage==='restore'?['Wróć','Wczytaj']:prefs.tester?SETTING_ROWS.map(r=>r==='Kod testera'?'Tryb testera: wyłącz':r):SETTING_ROWS;
  }
  // Tester mode: the code opens every chapter on the list, I to X.
  // The code is kept encoded, so it does not show up in a search of the page.
  const TESTER_CODE='a3V0YXMxMjM=';
  function testerCode(){
    if(prefs.tester){prefs.tester=false;saveSettings();game.backupNote='Tryb testera wyłączony';sfx.menu();return}
    // the dialog would swallow the release of the key that opened it
    setTimeout(()=>{
      const v=window.prompt('Kod testera');
      for(const k in kbHeld)kbHeld[k]=0;
      if(v==null)return;
      let ok=false;try{ok=btoa(v.trim().toLowerCase())===TESTER_CODE}catch{}
      if(ok){prefs.tester=true;saveSettings();game.backupNote='Tryb testera: wszystkie rozdziały otwarte';sfx.bell()}
      else{game.backupNote='Zły kod';sfx.deny()}
    },60);
  }
  function settingValue(i){
    if(game.setPage!=='main')return null;
    return [String(prefs.sfx),String(prefs.mus),prefs.shake?'Wł.':'Wył.',prefs.flash?'Pełne':'Słabe',prefs.slow?'Wł.':'Wył.'][i]??null;
  }
  function changeSetting(i,d){
    if(i<2){
      const k=i?'mus':'sfx';
      let v=prefs[k]+(d||1);
      if(!d&&v>10)v=0;
      prefs[k]=clamp(v,0,10);
      if(muted&&prefs[k]>0){muted=false;if(master)master.gain.value=.5}
      if(i===0&&sfxBus)sfxBus.gain.value=prefs.sfx/10;
      if(i===1)musicOn=prefs.mus>0;
    }else{
      const k=['shake','flash','slow'][i-2];
      prefs[k]=!prefs[k];
      if(k==='shake')shake(3);
      if(k==='flash')game.flash=.35;
    }
    saveSettings();sfx.menu();
  }
  function exportSave(){
    if(game.state!=='title')writeSave();
    const zapisy={};
    try{
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i);
        if(k.startsWith('gromnica_'))zapisy[k]=localStorage.getItem(k);
      }
    }catch{}
    const data=new Date().toISOString().slice(0,10);
    const blob=new Blob([JSON.stringify({gra:'Gromnica',wersja:1,data,zapisy})],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='gromnica-zapis-'+data+'.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    game.backupNote='Kopia zapisana';sfx.menu();
  }
  const backupInput=document.getElementById('kopia');
  function pickBackup(){
    if(!backupInput)return;
    game.backupNote=padKind?'Użyj klawiatury lub dotyku':'';
    backupInput.value='';backupInput.click();
  }
  backupInput?.addEventListener('change',()=>{
    const f=backupInput.files?.[0];
    if(!f)return;
    f.text().then(t=>{
      const o=JSON.parse(t),z=o?.zapisy,keys=z&&typeof z==='object'?Object.keys(z):[];
      if(o?.gra!=='Gromnica'||!keys.length||keys.some(k=>!k.startsWith('gromnica_')||typeof z[k]!=='string'))throw new Error('obcy plik');
      game.pendingBackup=z;game.setPage='restore';game.menu=0;game.backupNote='';sfx.menu();
    }).catch(()=>{game.backupNote='To nie jest kopia zapisu Gromnicy.';sfx.deny()});
  });
  function applyBackup(){
    const z=game.pendingBackup;
    if(!z)return;
    try{
      Object.keys(localStorage).filter(k=>k.startsWith('gromnica_')).forEach(k=>localStorage.removeItem(k));
      for(const k in z)localStorage.setItem(k,z[k]);
    }catch{game.backupNote='Nie udało się wczytać kopii.';sfx.deny();return}
    location.reload();
  }
  // returns true when the list closes
  function settingsInput(conf,back){
    const rows=settingsRows(),page=game.setPage;
    moveMenu(rows.length);
    if(page==='main'&&game.menu<5&&sideways())changeSetting(game.menu,pressed.right?1:-1);
    if(back){
      if(page==='main')return true;
      game.setPage=page==='restore'?'backup':'main';game.menu=page==='restore'?1:5;
      game.pendingBackup=null;game.backupNote='';sfx.menu();
      return false;
    }
    if(!conf)return false;
    if(page==='main'){
      if(game.menu<5)changeSetting(game.menu,0);
      else if(game.menu===5){game.setPage='backup';game.menu=0;game.backupNote='';sfx.menu()}
      else if(game.menu===6)testerCode();
      else return true;
    }else if(page==='backup'){
      if(game.menu===0)exportSave();
      else if(game.menu===1)pickBackup();
      else{game.setPage='main';game.menu=5;game.backupNote='';sfx.menu()}
    }else if(game.menu===1)applyBackup();
    else{game.setPage='backup';game.menu=1;game.pendingBackup=null;sfx.menu()}
    return false;
  }
  function openSettings(){game.setPage='main';game.menu=0;game.backupNote='';sfx.menu()}
  // one row of the list: name on the left, value between two arrows on the right
  function settingRow(i,x0,x1,yy,size,sel,name){
    const v=settingValue(i),col=sel?'#fff1c8':'#e4d8c2';
    if(v==null){lettering(name,(x0+x1)/2,yy,size,col,'center',BODY,.4);area(x0,yy-9,x1-x0,18,i);return}
    lettering(name,x0+12,yy,size,col,'left');
    const vx=x1-30;
    lettering('‹',vx-20,yy,size,sel?'#ffcf86':'#8f7a63');
    lettering(v,vx,yy,size-1,'#ffcf86');
    lettering('›',vx+20,yy,size,sel?'#ffcf86':'#8f7a63');
    area(vx-32,yy-9,22,18,i,'left');area(vx+10,yy-9,22,18,i,'right');
    area(x0,yy-9,x1-x0,18,i);
  }
  function drawSettings(){
    dim('rgba(6,3,6,.68)');
    const y=touchMode?46:36,page=game.setPage;
    panel(110,y-14,260,217);
    lettering(page==='main'?'Ustawienia':'Kopia zapisu',240,y+14,24,'#f9d9a7','center',HEAD);
    ornament(240,y+32,200);
    if(page==='restore'){
      lettering('Wczytać kopię?',240,y+62,13,'#fff0d3');
      lettering('Obecny postęp zostanie zastąpiony.',240,y+78,9.5,'#e5c7a6');
    }
    settingsRows().forEach((name,i)=>{
      const yy=page==='restore'?y+110+i*22:page==='backup'?y+60+i*24:y+50+i*17,sel=game.menu===i;
      if(sel)selection(124,yy,232,18);
      settingRow(i,124,356,yy,11.5,sel,name);
    });
    if(game.backupNote)lettering(game.backupNote,240,y+188,9,'#ffcb94');
    else lettering(byTouch()?'Dotknij wybranej opcji':menuKeys('W / S   Wybór      A / D   Zmień      Esc   Wróć','Wróć'),240,y+188,8.4,'#dec29d');
  }

  // How far the campaign has come. Chapters past it stay hidden on the list,
  // so a new player does not read the whole story from the menu.
  // ?wszystkie in the address shows them all, for testing.
  function reachedChapter(){
    if(prefs.tester||/[?&]wszystkie\b/.test(location.search))return 9;
    const has=k=>{try{return localStorage.getItem(k)}catch{return null}};
    let src=null;try{src=JSON.parse(has(SOURCE_KEY)||'null')}catch{}
    if(src?.finished||src?.nawia)return 9;
    if(src?.eighthFlame)return 8;
    if(src)return 7;
    return ['gromnica_tatry_v1','gromnica_przelom_v1','gromnica_doliny_v1',HIGH_KEY,FOREST_KEY,MINE_KEY]
      .reduce((n,k,i)=>n||(has(k)?6-i:0),0);
  }
  // A chapter with no campaign save of its own starts as a trial.
  function asTrial(i){
    const key={1:MINE_KEY,3:HIGH_KEY,4:'gromnica_doliny_v1',5:'gromnica_przelom_v1',6:'gromnica_tatry_v1',7:SOURCE_KEY}[i];
    if(!key||i===regionIndex||i>(game.reached??9))return false;
    try{return !localStorage.getItem(key)}catch{return false}
  }
  // The tester enters IX and X without the campaign behind them: a test save
  // of the source (#zrodlo) starts past the Mother of Storms, or on the shore of Nawia.
  // The campaign save is used when it has already come that far.
  function testerSource(i){
    let src=null;try{src=JSON.parse(localStorage.getItem(SOURCE_KEY)||'null')}catch{}
    if(i===7){
      // VIII as a trial shares the test save: after a jump to IX or X it starts again
      let test=null;try{test=JSON.parse(localStorage.getItem('gromnica_zrodlo_test')||'null')}catch{}
      if(src||!test?.eighthFlame)return false;
      try{localStorage.removeItem('gromnica_zrodlo_test')}catch{return false}
      if(!SOURCE)return false;
      // the old save is already loaded on this page, so the page starts afresh
      game.titlePage='home';game.menu=0;sfx.bell();
      if(location.hash==='#zrodlo')location.reload();else chapter('#zrodlo');
      return true;
    }
    if(i===8?src?.eighthFlame:src?.nawia)return false;
    const test={shrine:3,lit:[true,true,true,true,false,false],eighthFlame:true,ash:0};
    if(i===9)Object.assign(test,{nawia:1,ninthFlame:true,ninthSeen:true});
    try{localStorage.setItem('gromnica_zrodlo_test',JSON.stringify(test))}catch{return false}
    game.titlePage='home';game.menu=0;sfx.bell();
    if(location.hash==='#zrodlo')location.reload();else chapter('#zrodlo');
    return true;
  }
  function selectTitle(choice){
    if(choice==='Wróć'){returnToTitle();return}
    if(choice==='Wybór rozdziału'){
      game.deniedIX=game.deniedLocked=false;game.reached=reachedChapter();game.titlePage='chapters';game.menu=Math.min(regionIndex,game.reached);
      if(!scenes.length)regions.forEach((_,i)=>{
        const im=scenes[i]=new Image();
        if(i===4||i===5)painting(im,'menuSzlak'+i,'assets/jura/'+(i===4?'ruiny':'sokolica')+'.webp');
        else if(i===9)painting(im,'nawia_brzeg','assets/nawia/brzeg.webp');
        else if(i===7)painting(im,'menuMatka','assets/zrodlo/szlak3.webp');
        else {const n=i<4?i+1:i===8?6:i-1;painting(im,'kraina'+n,'assets/interfejs/kraina'+n+'.webp')}
      });
      sfx.menu();return;
    }
    if(choice==='Ustawienia'){game.titlePage='sound';openSettings();return}
    if(choice==='Dźwięk'){toggleMute();sfx.menu();return}
    if(choice==='Muzyka'){toggleMusic();sfx.menu();return}
    if(choice==='Nowa pokuta'&&hasSave){game.titlePage='restart';game.menu=0;sfx.menu();return}
    const i=regions.indexOf(choice);
    if(i>(game.reached??9)){sfx.deny();game.deniedLocked=true;return}
    if(prefs.tester&&i>=7&&testerSource(i))return;
    if(i===9){
      let room;
      try{room=JSON.parse(localStorage.getItem(SOURCE_KEY))?.nawia}catch{}
      if(!room){sfx.deny();return}
      if(SAVE_KEY!==SOURCE_KEY){sfx.bell();chapter('#wisla');return}
    }
    if(i===8){
      const here=SOURCE&&save.eighthFlame;
      let unlocked=here;
      if(!here)try{unlocked=!!JSON.parse(localStorage.getItem(SOURCE_KEY))?.eighthFlame}catch{}
      if(!unlocked){sfx.deny();game.deniedIX=true;return}
      if(!here){sfx.bell();chapter('#wisla');return}
    }
    game.titlePage='home';game.menu=0;sfx.bell();
    if(choice==='Kontynuuj'&&SAVE_KEY==='gromnica_kampania_v1'&&save.sent){
      try{
        const source=JSON.parse(localStorage.getItem(SOURCE_KEY));
        if(source?.nawia&&source.run===save.run){chapter('#wisla');return}
      }catch{}
    }
    game.toNawia=i===9;
    if(i<0){game.onTrail=false;startRun(choice!=='Kontynuuj');return}
    if(i===regionIndex||SOURCE&&i>=7){game.onTrail=i<9;startRun(!hasSave);return}
    if(i===0){chapter('');return}
    if(i===2){chapter(forestEntry());return}
    if(i===1&&regionIndex===0){chapter(save.sent?'#szyb':'#zupa');return}
    const [key,campaign,trial]={
      1:[MINE_KEY,'#szyb','#zupa'],3:[HIGH_KEY,'#berdo','#poloniny'],
      4:['gromnica_doliny_v1','#doliny','#jura'],5:['gromnica_przelom_v1','#przelom','#pieniny'],
      6:['gromnica_tatry_v1','#turnie','#tatry'],7:[SOURCE_KEY,'#wisla','#zrodlo']
    }[i];
    let h=trial;
    try{if(localStorage.getItem(key))h=campaign}catch{}
    chapter(h);
  }

  // ---------------------------------------------------------------- drawing: actors
  function rig(cx, by, dir, flash) {
    return (dx, dy, w, h, c) => {
      g.fillStyle = flash ? '#ffffff' : c;
      g.fillRect(dir > 0 ? cx + dx : cx - dx - w, by + dy, w, h);
    };
  }
  function line(R, x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0;
    for (let i = 0; i <= n; i++) R(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1, c);
  }
  // Bézier paths in hero space, relative to the feet. The tip passes the
  // target on the first active tick, including when a hit freezes simulation.
  const strokes=[
    [-6,-58, 24,-65, 46,-31, 31,-9],
    [11,-38, 29,-32, 44,-24, 42,-12],
    [-9,-56, 23,-65, 48,-28, 31,0],
    [-11,-51, 24,-64, 48,-16, 23,1],
    [-14,-58, 30,-72, 53,-29, 34,0]
  ];
  // The axe cuts in the colour of the place: candle fire on the road and in the
  // woods, cold salt and steel under the ground in the mine.
  const CUT=SALT?{
    fade:'rgba(38,48,104,0)',deep:'#5a6cb0',mid:'#a7baee',tip:'#fbf7e8',core:'#f3f5ff',
    lip:'#c6d2fb',back:'#8d9fe0',heavy:['#93a6e8','#dfe7ff'],bits:['#c9d5fb','#f6f8ff'],
    glow:['#fbfaf1','#a9baf0','rgba(64,84,180,0)'],star:'#edf1ff',shards:['#eef2ff','#8fa2e2']
  }:{
    fade:'rgba(134,22,12,0)',deep:'#ba3616',mid:'#ff912a',tip:'#fff6bb',core:'#fff2b7',
    lip:'#ffba58',back:'#ff9b35',heavy:['#ff9a37','#ffd181'],bits:['#ffc061','#fff4c2'],
    glow:['#fffad3','#ffad42','rgba(240,55,5,0)'],star:'#ffecac',shards:['#ffe9a8','#ff922b']
  };
  function strikeFx(p,x,y,floor){
    const strong=p.state==='attack'&&p.heavy, r=mulberry32(31*p.atkId+Math.floor(x));
    const shards=[];
    for(let i=0;i<(strong?18:9);i++){
      const a=floor?-r()*Math.PI:(r()-.5)*3.9+(i%4?0:Math.PI);
      const v=42+r()*(strong?170:102);
      shards.push([p.dir*v*Math.cos(a),v*Math.sin(a),.11+r()*.17]);
    }
    p.impacts.push({x,y,age:0,floor,strong,shards});
  }
  function drawCut(c){
    const {kind,age,life}=c, heavy=kind===4, cross=kind===1;
    const power=heavy?1.46:kind===2?1.16:1;
    const lead=heavy?.08:.055;
    const end=clamp((age+lead)/(lead+(heavy?.046:.034)),0,1);
    const tail=Math.pow(clamp(age/life,0,1),1.25);
    if(end<=tail)return;
    const alpha=clamp((life-age)/(life*.69),0,1)*clamp(end*2,0,1);
    const [x0,y0,x1,y1,x2,y2,x3,y3]=strokes[kind];
    const edge=[];
    for(let j=0;j<=36;j++){
      const u=j/36,t=tail+(end-tail)*u,s=1-t;
      const x=s*s*s*x0+3*s*s*t*x1+3*s*t*t*x2+t*t*t*x3;
      const y=s*s*s*y0+3*s*s*t*y1+3*s*t*t*y2+t*t*t*y3;
      const dx=s*s*(x1-x0)+2*s*t*(x2-x1)+t*t*(x3-x2);
      const dy=s*s*(y1-y0)+2*s*t*(y2-y1)+t*t*(y3-y2);
      const len=Math.hypot(dx,dy)||1;
      const width=power*(cross?.72:1)*Math.pow(Math.sin(Math.PI*u),.62)*(.45+.85*u);
      edge.push([x,y,-dy/len,dx/len,width]);
    }
    g.save();g.translate(c.x,c.y);g.scale(c.dir,1);
    const tip=edge[36];
    function ribbon(from,to,color,strength,first=0,last=36){
      g.beginPath();
      for(let j=first;j<=last;j++){
        const [x,y,nx,ny,w]=edge[j];
        g.lineTo(x+nx*w*from,y+ny*w*from);
      }
      for(let j=last;j>=first;j--){
        const [x,y,nx,ny,w]=edge[j];
        g.lineTo(x+nx*w*to,y+ny*w*to);
      }
      g.closePath();g.globalAlpha=alpha*strength;g.fillStyle=color;g.fill();
    }
    const fire=g.createLinearGradient(edge[0][0],edge[0][1],tip[0],tip[1]);
    fire.addColorStop(0,CUT.fade);
    fire.addColorStop(.42,CUT.deep);fire.addColorStop(.78,CUT.mid);fire.addColorStop(1,CUT.tip);
    ribbon(-1,15,fire,.34);
    ribbon(0,8,fire,.62);
    g.globalCompositeOperation='lighter';
    ribbon(-4,6,fire,.18);
    ribbon(-.65,2.4,fire,.84);
    ribbon(-.46,.65,CUT.core,.96,4);
    ribbon(-2.8,-2.36,CUT.lip,.66,6,32);
    ribbon(4.5,5.1,CUT.back,.63,10,35);
    if(heavy){
      ribbon(9.4,10.2,CUT.heavy[0],.5,6,31);
      ribbon(-5,-4.55,CUT.heavy[1],.55,13,35);
    }
    const rand=mulberry32(c.id);
    for(let i=0;i<(heavy?34:17);i++){
      const [x,y,nx,ny]=edge[Math.floor(rand()*36)];
      const offset=(rand()-.38)*19*power;
      const l=.6+rand()*3;
      g.strokeStyle=CUT.bits[i%3?0:1];g.globalAlpha=alpha*(.22+rand()*.65);
      g.lineWidth=.25+rand()*.57;g.beginPath();g.moveTo(x+nx*offset,y+ny*offset);
      g.lineTo(x+nx*offset+ny*l,y+ny*offset-nx*l);g.stroke();
    }
    g.restore();
  }
  function drawStrikes(p){
    g.save();
    g.globalCompositeOperation='lighter';
    for(const f of p.impacts){
      const t=f.age,k=clamp(1-t/.12,0,1);
      g.save();g.translate(f.x,f.y);
      const painted=k>0&&vfx(SALT?'dodatki':'swiatla',SALT?2:4,0,0,(f.strong?21:13)*(4-k*1.2),1,k*1.3);
      if(k>0&&!painted){
        const radius=(f.strong?21:13)*k;
        const glow=g.createRadialGradient(0,0,0,0,0,radius);
        glow.addColorStop(0,CUT.glow[0]);glow.addColorStop(.26,CUT.glow[1]);glow.addColorStop(1,CUT.glow[2]);
        g.globalAlpha=.68*k;g.fillStyle=glow;g.fillRect(-radius,-radius,2*radius,2*radius);
        g.fillStyle=CUT.star;g.globalAlpha=k;
        for(let i=0;i<4;i++){
          const len=radius*(i%2?.48:1.16);
          g.rotate(Math.PI/4);g.beginPath();g.moveTo(-len,0);g.lineTo(0,-.85*k);
          g.lineTo(len,0);g.lineTo(0,.85*k);g.fill();
        }
      }
      for(const [vx,vy,life] of f.shards){
        if(t>=life)continue;
        const age=t+.022, x=vx*age,y=vy*age+age*age*97;
        g.globalAlpha=1-t/life;g.strokeStyle=CUT.shards[life>.19?0:1];
        g.lineWidth=(f.strong?1.15:.8)*g.globalAlpha;
        g.beginPath();g.moveTo(x,y);g.lineTo(x+vx*.031,y+(vy+age*194)*.031);g.stroke();
      }
      g.restore();
    }
    g.restore();
  }
  function swoosh(cx, cy, dir, r, a0, a1, prog, alpha, col, wdt) {
    if (prog <= 0 || alpha <= 0) return;
    const steps = 14;
    const end = a0 + (a1 - a0) * prog;
    const start = a0 + (a1 - a0) * Math.max(0, prog - 0.75);
    for (let pass = 0; pass < 2; pass++) {
      g.beginPath();
      for (let k = 0; k <= steps; k++) {
        const ang = start + ((end - start) * k) / steps;
        const x = cx + dir * Math.cos(ang) * r;
        const y = cy + Math.sin(ang) * r;
        if (k) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.strokeStyle = pass ? 'rgba(255,255,255,' + alpha + ')' : col.replace('A', alpha * 0.6);
      g.lineWidth = pass ? 1 : wdt;
      g.stroke();
    }
  }
  function drawPlayer() {
    const p = player;
    if (p.inv > 0 && p.state !== 'dead' && Math.floor(p.inv * 20) % 2 === 0) return;
    const cx = Math.round(p.x + p.w / 2);
    const by = Math.round(p.y + p.h);
    const d = p.dir;
    const R = rig(cx, by, d, false);
    const CL = '#4a1a1c';
    const CD = '#331014';
    const SK = '#e8d8b0';
    if (p.state === 'dead') {
      R(-10, -5, 20, 5, CL);
      R(-12, -3, 6, 3, CD);
      R(6, -6, 5, 4, CL);
      R(12, -2, 14, 1, '#b8b8c4');
      return;
    }
    const crouch = p.state === 'dodge' ? 8 : p.state === 'pray' ? 6 : p.state === 'heal' ? 2 : 0;
    const bob = p.state === 'idle' ? Math.round(Math.sin(p.anim * 3) * 0.6) : 0;
    const y0 = crouch + bob;
    // legs
    if (p.state === 'run') {
      const f = Math.floor(p.anim * 10) % 4;
      const a = [0, 2, 0, -2][f];
      R(-4 + a, -8, 3, 8, '#1a1014');
      R(1 - a, -8, 3, 8, '#1a1014');
    } else if (!p.onGround) {
      R(-4, -9, 3, 6, '#1a1014');
      R(1, -8, 3, 5, '#1a1014');
    } else if (crouch < 6) {
      R(-4, -8, 3, 8, '#1a1014');
      R(1, -8, 3, 8, '#1a1014');
    }
    // cloak tail
    const sway = clamp(-p.vx / 40, -3, 3) * d;
    R(-8 + Math.min(0, sway), -16 + y0, 4, 10 - Math.min(crouch, 6), CD);
    // body
    R(-5, -21 + y0, 10, 14 - Math.min(crouch, 6), CL);
    R(-6, -12 + y0, 12, 5 - Math.min(crouch, 4), CD);
    R(-5, -21 + y0, 2, 9, '#5e2426');
    // rope belt
    R(-5, -13 + y0, 10, 1, '#8a6a3a');
    // hood with candle
    R(-4, -27 + y0, 8, 7, CL);
    R(-3, -29 + y0, 6, 2, CL);
    R(-2, -31 + y0, 4, 2, CD);
    R(0, -25 + y0, 4, 4, '#08040a');
    R(2, -24 + y0, 1, 1, SK);
    R(-1, -36 + y0, 3, 5, '#e0d4bc');
    R(-1, -36 + y0, 1, 5, '#f6efe0');
    R(-2, -32 + y0, 5, 1, '#c0b090');
    // arm & sword
    const hand = { x: 4, y: -15 + y0 };
    if (p.state === 'attack') {
      const a = p.air ? AIR : ATK[p.combo];
      const k = clamp((p.t - a.wind) / a.act, 0, 1);
      const ang = a.a0 + (a.a1 - a.a0) * k;
      R(2, -18 + y0, 4, 3, CD);
      const bx = Math.cos(ang) * 20;
      const by2 = Math.sin(ang) * 20;
      line(R, hand.x, hand.y, Math.round(hand.x + bx), Math.round(hand.y + by2), '#d8d8e0');
      R(hand.x - 1, hand.y - 1, 3, 3, '#8a6a2a');
      const prog = clamp((p.t - a.wind) / (a.act + 0.05), 0, 1);
      const alpha = p.t < a.wind + a.act + 0.08 ? 0.9 : Math.max(0, 0.9 - (p.t - a.wind - a.act - 0.08) * 6);
      swoosh(
        cx + d * 3,
        by - 15 + y0,
        d,
        p.combo === 2 && !p.air ? 23 : 20,
        a.a0,
        a.a1,
        prog,
        alpha,
        'rgba(255,220,170,A)',
        4
      );
    } else if (p.state === 'parry') {
      R(2, -20 + y0, 3, 6, CD);
      line(R, 6, -6 + y0, 6, -30 + y0, '#e8e8f0');
      R(4, -12 + y0, 5, 1, '#8a6a2a');
    } else if (p.state === 'heal' || p.state === 'pray') {
      R(1, -22 + y0, 3, 6, CD);
      R(-1, -24 + y0, 3, 3, SK);
      line(R, -7, -10 + y0, 8, -3 + y0, '#b8b8c4');
    } else {
      R(3, -18 + y0, 3, 7, CD);
      line(R, 5, -11 + y0, -9, 1 + y0 - crouch / 2, '#b8b8c4');
      R(4, -12 + y0, 3, 2, '#8a6a2a');
    }
    p.flameX = cx + d * 0.5;
    p.flameY = by - 38 + y0;
  }
  // ---- sprite versions of the enemies
  const tele = (e, from) => (e.t > from && Math.floor(e.t * 30) % 2 === 0 ? 0.55 : 0);
  function redAura(x, y, rx, ry, t) {
    const a = 0.25 + Math.sin(t * 30) * 0.12;
    if (hdReady) {
      g.save();
      g.translate(x, y);
      g.scale(rx * 1.5, ry * 1.5);
      const gr = g.createRadialGradient(0, 0, 0.1, 0, 0, 1);
      gr.addColorStop(0, 'rgba(255,50,24,' + a * 2 + ')');
      gr.addColorStop(1, 'rgba(255,40,20,0)');
      g.fillStyle = gr;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
      return;
    }
    g.fillStyle = 'rgba(255,40,20,' + a + ')';
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  }
  const ashMan=SALT||HIGH ? null : new Image();
  if(ashMan)slim(ashMan,'assets/hd/popielnik.png');
  // Source x, y, width, height and horizontal adjustment to the planted foot.
  const ashFrames=[
    [44,190,368,237,0],[488,44,321,384,0],[960,0,298,431,0],[1408,7,294,425,0],
    [38,450,324,429,-3],[445,473,451,403,9],[942,483,323,393,0],[1310,737,464,140,4]
  ];
  function paintAshMan(frame,x,y,dir,flash=0,alpha=1){
    const [sx,sy,w,h,shift]=ashFrames[frame];
    g.save();
    g.translate(snap(x),snap(y+1));g.scale(dir,1);
    g.globalAlpha=alpha;
    if(flash>0)g.filter='brightness('+(1+flash*2)+')';
    const k=.117;
    g.drawImage(ashMan,sx,sy,w,h,shift-w*k/2,-h*k,w*k,h*k);
    g.restore();
  }
  // The foot of a seal is about 27 units to each side. It has to stand whole on
  // one floor, so by a step it moves a little until it does.
  const sealSpots=new Map();
  function sealSpot(tx,side){
    const key=tx*2+side;
    if(sealSpots.has(key))return sealSpots.get(key);
    const row=surfaceRow(side<0?tx:tx-1),home=tx*TS+side*17;
    const flat=x=>{
      for(let t=Math.floor((x-27)/TS);t<=Math.floor((x+27)/TS);t++)if(surfaceRow(t)!==row)return false;
      return true;
    };
    let x=home;
    for(let d=0;d<=40;d+=2){
      if(flat(home-side*d)){x=home-side*d;break}
      if(flat(home+side*d)){x=home+side*d;break}
    }
    const spot={x,y:row*TS+4};
    sealSpots.set(key,spot);
    return spot;
  }
  function drawSeals(){
    const a=gathering||opening;
    if(!a)return;
    const reveal=opening?1-clamp(a.t/.7,0,1):clamp(a.t/.42,0,1);
    const h=184*(1-(1-reveal)**3);
    for(const side of [-1,1]){
      const tx=side<0?a.left:a.right;
      const {x,y}=sealSpot(tx,side);
      g.save();g.translate(x,y);g.scale(-side,1);
      g.globalAlpha=Math.min(1,2*reveal);
      if(saltReady(sealArt)){
        const col=WOOD?2:SALT?1:0;
        g.drawImage(sealArt,col*512,0,512,1024,-46,-h,92,h);
      }else{
        g.fillStyle=sealColors[1];g.fillRect(-6,-h,12,h);
      }
      const r=mulberry32(tx);
      for(let j=0;j<26;j++){
        const u=(game.t*.36+r())%1;
        g.globalAlpha=reveal*Math.sin(Math.PI*u);
        g.fillStyle=sealColors[j%3];
        g.beginPath();g.arc((r()-.5)*53+6*Math.sin(game.t*2+j),-u*h,.4+r(),0,Math.PI*2);g.fill();
      }
      g.restore();
      addLight(x,y-48,62,.58*reveal,SALT?'rgba(152,176,255,':'rgba(248,124,39,');
    }
  }
  function spritePopielnik(e){
    if(!saltReady(ashMan))return drawUtopiec(e);
    const x=e.x+e.w/2, by=e.y+e.h;
    let frame=e.vx ? 2+Math.floor(e.anim*5)%2 : 2;
    if(e.state==='kneel')frame=0;
    else if(e.state==='rise')frame=e.t<.14?0:e.t<.57?1:2;
    else if(e.state==='windup')frame=4;
    else if(e.state==='strike'||(e.state==='recover'&&e.t<.25))frame=5;
    else if(e.state==='stagger'||e.state==='stun')frame=6;
    paintAshMan(frame,x,by,e.dir,e.flash>0?.8:frame===4?tele(e,e.move==='grab'?.17:.32):0);
    if(e.state==='stun')stunMark(x,e.y-12);
  }
  function millRipples(e){
    const x=e.hx+e.w/2,y=e.hy+e.h;
    if(Math.abs(x-game.camX-W/2)>W/2+55)return;
    g.save();g.translate(x,y);
    const pool=g.createRadialGradient(0,0,0,0,0,1);
    pool.addColorStop(0,'rgba(9,17,21,.95)');
    pool.addColorStop(.7,'rgba(29,40,43,.78)');
    pool.addColorStop(1,'rgba(30,40,45,0)');
    g.save();g.scale(51,5);g.fillStyle=pool;g.fillRect(-1,-1,2,2);g.restore();
    // the rings lie flat on the water, so they never reach down into the earth below the pond
    g.save();g.beginPath();g.rect(-60,-30,120,32);g.clip();
    const rings=e.alive && (e.state==='hidden'||e.state==='rise') && vfx('dodatki',6,0,-5,78,1,1.05+.35*Math.sin(game.t*2.4+x),1,16);
    g.restore();
    if(rings){}
    else if(e.alive && (e.state==='hidden'||e.state==='rise')){
      for(let j=0;j<3;j++){
        const f=(game.t*.7+x*.01+j/3)%1;
        g.strokeStyle='rgba(179,205,192,'+(.82*(1-f))+')';
        g.lineWidth=.55;
        g.beginPath();g.ellipse(0,0,4+31*f,.5+3*f,0,0,Math.PI*2);g.stroke();
      }
    }
    g.restore();
  }
  function spriteUtopiec(e) {
    if (!hasSprite('utopiec')) return false;
    const cx = e.x + e.w / 2;
    const by = e.y + e.h;
    let anim = 'walk';
    let i = 0;
    let fl = e.flash > 0 ? 0.8 : 0;
    if (e.state === 'hidden') return true;
    if (e.state === 'rise') {
      anim = 'rise';
      i = e.t < 0.35 ? 0 : 1;
    } else if (e.state === 'windup') {
      anim = 'attack';
      fl = Math.max(fl, tele(e, e.move==='grab'?.17:.32));
    } else if (e.state === 'strike' || (e.state === 'recover' && e.t < 0.25)) {
      anim = 'attack';
      i = 1;
    } else if (e.state === 'stagger' || e.state === 'stun') {
      anim = 'rise';
      i = 1;
    } else if (e.vx !== 0) i = e.anim * 5;
    drawSprite('utopiec', anim, i, cx, by + 1, e.dir, fl);
    if (e.state === 'stun') stunMark(cx, e.y - 12);
    return true;
  }
  function spriteBies(e) {
    if (!hasSprite('bies')) return false;
    const cx = e.x + e.w / 2;
    const by = e.y + e.h;
    const heavy = e.move === 'heavy' && (e.state === 'windup' || e.state === 'strike');
    if (heavy) redAura(cx, by - 32, 34, 36, e.t);
    if(e.move==='horns'&&['windup','strike'].includes(e.state))redAura(cx+e.dir*9,e.y-4,23,26,e.t);
    let anim = 'walk';
    let i = e.vx !== 0 ? e.anim * 6 : 0;
    let fl = e.flash > 0 ? 0.8 : 0;
    if (e.state === 'windup') {
      anim = 'attack';
      i = 0;
      if (e.move === 'swipe') fl = Math.max(fl, tele(e, 0.45));
    } else if (e.state === 'strike' || (e.state === 'recover' && e.t < 0.3)) {
      anim = 'attack';
      i = 1;
    }
    drawSprite('bies', anim, i, cx, by + 1, e.dir, fl);
    if (e.state === 'stun') stunMark(cx, e.y - 12);
    return true;
  }
  function spriteOgnik(e) {
    if (!hasSprite('ognik')) return false;
    const cx = e.x + e.w / 2;
    const charge = e.state === 'charge';
    drawSprite(
      'ognik',
      charge ? 'attack' : 'walk',
      charge ? (e.t > 0.3 ? 1 : 0) : e.anim * 8,
      cx,
      e.y + e.h + 4,
      e.dir,
      e.flash > 0 ? 0.9 : 0
    );
    if (Math.random() < 0.4)
      emit(cx, e.y + 4, 1, { colors: ['#4ad0c0', '#9fffe8'], spread: 8, vy: -15, life: 0.5, glow: true, grav: -10 });
    if (e.state === 'stun') stunMark(cx, e.y - 12);
    return true;
  }
  // Rysi Kat
  function spriteHero() {
    const p = player;
    const cx = p.x + p.w / 2;
    const by = p.y + p.h + 1;
    const t = p.t;
    // light comes from the lantern at the belt
    p.flameX = cx + p.dir * 3;
    p.flameY = by - (p.state === 'idle' || p.state === 'pray' || p.state === 'heal' ? 34 : 26);
    if(p.rite){
      const {row,contact,e}=p.rite,age=t-contact;
      const i=row===1 ? Math.min(3,Math.floor(t*3/contact)) : t<contact*.47?0:age<0?1:age<(row ? .27 : .15)?2:3;
      if(row===2){
        const k=Math.min(1,t/contact);
        addLight(cx+p.dir*(6+17*k),by-36,45+55*k,.88,'rgba(255,176,77,');
      }else if(row===3 && age>=0){
        const bell=e.x+e.w/2, pulse=Math.max(0,1-age*2);
        addLight(bell,by-74,108,pulse,'rgba(255,174,55,');
        g.save();
        g.strokeStyle='#ffdc8c';
        for(const delay of [0,.12]){
          const k=(age-delay)/.39;
          if(k<0 || k>=1)continue;
          g.globalAlpha=.85*(1-k);
          g.lineWidth=1.6-k;
          g.beginPath();
          g.ellipse(bell,by-74,11+55*k,7+34*k,0,0,Math.PI*2);
          g.stroke();
        }
        g.restore();
      }else if(row<2 && age>=-.04 && age<.26){
        drawCut({x:cx,y:by,dir:p.dir,age,life:.26,kind:row?4:1,id:p.atkId||1});
      }
      drawHero(RITE_START+row*4+i,cx,by,p.dir,0);
      return;
    }
    if (p.inv > 0 && p.state !== 'dead' && Math.floor(p.inv * 20) % 2 === 0) return;
    const phase = (start,count,k) => start + clamp(Math.floor(k*count),0,count-1);
    let frame, dir = p.dir, lean = 0;
    if(echoRoom?.lift>.5&&p.state==='idle'){
      frame=158;
      p.flameX=cx+dir*21;p.flameY=by-46;
    }
    else if (p.state === 'dead') frame = phase(136,8,t/1.16);
    else if (p.state === 'attack') {
      const a = attackData(p), hit = t - a.wind;
      // Keep contact locked to the active hitbox, even during hitstop.
      const [start,wind,active,recover] = p.heavy ? [80,4,2,2] :
        p.air ? [88,3,3,2] : p.counter ? [112,4,2,2] :
        p.combo===2 ? [72,3,2,3] : [56+8*p.combo,3,2,3];
      frame = hit < 0 ? phase(start,wind,t/a.wind) :
        hit < a.act ? phase(start+wind,active,hit/a.act) :
        phase(start+wind+active,recover,(hit-a.act)/a.rec);
      if (p.heavy && hit < -.064) {
        const k=t/a.wind, x=cx-11*p.dir, y=by-57;
        addLight(x,y,24+k*48,k,'rgba(255,150,30,');
        glints.push({x,y,s:k*4,col:'#ffe195'});
      }
    } else if (p.state === 'dodge') frame = phase(48,8,t/.34);
    else if(p.state==='dash')frame=phase(44,4,t/.27);
    else if(p.shieldHit>0 && ['idle','guard','parry'].includes(p.state))
      frame=phase(104,4,1-p.shieldHit/.16);
    else if(p.state==='parry'){
      frame=t<.10?phase(96,4,t/.10):t<PARRY_WIN?phase(100,4,(t-.10)/.10):
        t<.34?phase(104,4,(t-.20)/.14):phase(108,4,(t-.34)/.14);
    }else if(p.state==='guard'){
      const step=Math.floor(p.shieldStep/5)%4;
      frame=Math.abs(p.vx)>1?124+(p.vx*p.dir<0?3-step:step):[100,101,102,103,102,101][Math.floor(t*6)%6];
    }else if(p.state==='stow')frame=phase(108,4,t/.084);
    else if(p.state==='pray')frame=131;
    else if(p.state==='heal')frame=phase(128,8,t/.85);
    else if(p.state==='hurt')frame=phase(120,4,t/.35);
    else if(!p.onGround){
      const lift=p.anim-p.takeoff;
      // The lantern swings at the belt in a run. He takes it to his chest
      // near the top of the leap. A standing jump starts with it there.
      frame=p.vy>=0?phase(36,4,p.vy/280):
        p.leap?(lift<.034?9:p.vy<-190?10:p.vy<-70?11:35):
        lift<.05?41:phase(32,4,1+p.vy/300);
    }else if(p.state==='run'&&p.anim-p.turned<.15){
      // heels in while he still slides, then a low push the other way
      const slides=p.vx*p.slideDir>0;
      frame=slides?123:41;
      dir=slides?p.slideDir:p.dir;
      lean=slides?-.12:.07;
    }else if(p.state==='run'&&p.vx!==0)frame=run.at(p.stride);
    else if(p.anim-p.braked<.2&&p.braked>p.landed){
      const k=p.anim-p.braked;
      frame=k<.084?123:k<.15?42:43;
      lean=k<.084?-.1:0;
    }
    else if(p.anim-p.landed<.18)frame=phase(40,4,(p.anim-p.landed)/.18);
    else if(p.stamina<COST.light[0])frame=12+Math.floor(p.anim*6)%4;
    else frame=Math.floor(p.anim*5)%8;
    g.save();
    if(lean){
      // tilt over the front foot
      const x=cx+dir*8;
      g.translate(x,by);g.rotate(lean*dir);g.translate(-x,-by);
    }
    // pale copies left behind by a roll or a dash
    for (const q of fx.ghosts) drawHero(q.n, q.x, q.by, q.dir, 0.75, q.a * 0.4);
    if ((p.dodging || p.closeCall && p.state === 'dodge') && game.t - fx.ghostT > 0.035 && fx.ghosts.length < 9) {
      fx.ghostT = game.t;
      fx.ghosts.push({ n: frame, x: cx, by, dir, a: 1 });
    }
    drawHero(frame,cx,by,dir,p.glow > .3 ? .4 : 0);
    g.restore();
  }
  function spritePlayer() {
    if (heroReady) {
      spriteHero();
      return true;
    }
    return !heroLost; // shapes drawn in code only when the sheet is missing
  }
  function drawCorpse(c) {
    const a = c.t > 1.1 ? Math.max(0, (1.8 - c.t) / 0.7) : 1;
    if(GEM_TYPES.has(c.type)&&paintGem(c.type,15,c.x,c.by,c.dir,a,false))return;
    if(c.type==='mamuna')return blitSalt('mam7',grove.mamuna_arkusz,1152,512,384,460,c.x,c.by+1,136,c.dir,a);
    if(c.type==='popielnik'&&saltReady(ashMan))return paintAshMan(c.t<.3?6:7,c.x,c.by,c.dir,0,a);
    if (!hasSprite(c.type)) return;
    drawSprite(c.type, 'death', c.t < 0.3 ? 0 : 1, c.x, c.type === 'ognik' ? c.by + 4 : c.by + 1, c.dir, 0, a);
  }
  const souls = new Image();
  if (!WOOD && !SALT && window.STRZYGA_FRAMES) souls.src = 'assets/hd/dwie_dusze.webp';
  // Attack effects painted by Gemini, cut by tools/build_efekty.py: for each
  // sheet whether it glows (added as light) and where its effects lie.
  const FX_RECTS = {
    wrogowie_zapowiedzi:[1,[[0,0,463,247],[467,0,464,231],[935,0,449,218],[0,251,463,198],[467,251,123,442],[594,251,148,452],[746,251,457,204],[0,707,374,83],[378,707,346,342]]],
    wrogowie_swiatla:[1,[[0,0,370,187],[374,0,439,232],[817,0,454,211],[0,236,413,194],[417,236,419,330],[840,236,304,416],[0,656,447,349],[451,656,290,410],[745,656,445,241]]],
    wrogowie_materia:[0,[[0,0,470,216],[474,0,388,294],[866,0,397,253],[0,298,457,316],[461,298,437,246],[902,298,442,190],[0,618,468,205],[472,618,461,196],[937,618,468,212]]],
    strzyga:[1,[[0,0,582,521],[586,0,232,616],[0,620,616,291],[620,620,647,643]]],
    wdowa:[0,[[0,0,668,328],[672,0,398,498],[0,502,652,501],[656,502,528,365]]],
    leszy:[1,[[0,0,651,594],[655,0,714,374],[0,598,562,664],[566,598,650,553]]],
    poloniny:[0,[[0,0,663,386],[667,0,662,479],[0,483,582,507],[586,483,449,523]]],
    kantor:[1,[[0,0,693,379],[697,0,501,659],[0,663,673,622],[677,663,483,486]]],
    flisak:[0,[[0,0,662,338],[666,0,666,629],[0,633,662,397],[666,633,666,342]]],
    gazda:[1,[[0,0,352,639],[356,0,596,517],[0,643,662,321],[666,643,674,362]]],
    matka:[1,[[0,0,314,592],[318,0,632,462],[0,596,612,528],[616,596,609,426]]],
    odbicie:[1,[[0,0,593,538],[597,0,667,291],[0,542,698,470],[702,542,582,589]]],
    otoczenie:[0,[[0,0,258,384],[262,0,423,223],[689,0,468,179],[0,388,311,204],[315,388,235,302],[554,388,402,256],[960,388,174,257],[1138,388,214,317],[0,709,146,340]]],
    dodatki:[1,[[0,0,351,360],[355,0,468,460],[827,0,330,343],[0,464,439,257],[443,464,382,418],[829,464,436,222],[0,886,432,221],[436,886,197,288],[637,886,195,312]]],
    swiatla:[1,[[0,0,271,275],[275,0,224,384],[503,0,286,379],[793,0,191,279],[0,388,377,383],[381,388,419,105],[804,388,376,368],[0,775,305,246],[309,775,302,332]]]
  };
  // A boss's sheet loads when the boss shows up, so the start never waits for it.
  const fxArt = {};
  function fxReady(name) {
    let im = fxArt[name];
    if (!im) {
      im = fxArt[name] = new window.Image();
      warmUp(im);
      im.src = 'assets/efekty/' + name + '.webp';
    }
    return im.complete && im.naturalWidth > 0;
  }
  // Effect i of a sheet centred on x,y, w wide, mirrored for dir -1.
  // A glow above alpha 1 is laid on twice; wipe (0..1) uncovers it from
  // behind with a soft front. false while the sheet is missing.
  // Painted light on water (assets/woda, tools/build_woda.py): glints that the
  // game lays over a water surface and scrolls, still water in two layers that
  // drift apart and breathe, a river in one direction. 1 pond, 2 salt lake,
  // 3 bog, 4 river, 5 mist. Only the kinds listed in WATER are fetched.
  const WATER = [];
  const waterArt = [];
  function waterReady(k) {
    if (!WATER.includes(k)) return false;
    let im = waterArt[k];
    if (!im) {
      im = waterArt[k] = new window.Image();
      im.src = 'assets/woda/woda' + k + '.webp?v=1';
    }
    return im.complete && im.naturalWidth > 0;
  }
  function waterTiles(im, x, y, w, h, off, alpha, flip) {
    const tw = h * im.naturalWidth / im.naturalHeight, s = ((off % tw) + tw) % tw;
    g.globalAlpha = alpha;
    for (let u = x - s; u < x + w; u += tw) {
      if (!flip) { g.drawImage(im, u, y, tw, h); continue; }
      g.save(); g.translate(u + tw, y); g.scale(-1, 1); g.drawImage(im, 0, 0, tw, h); g.restore();
    }
  }
  function waterSheen(k, x, y, w, h, { alpha = 1, speed = 5, flow = 0, mist = 0 } = {}) {
    if (!waterReady(k)) return false;
    const im = waterArt[k], t = game.t;
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.globalCompositeOperation = 'lighter';
    if (flow) {
      waterTiles(im, x, y, w, h, t * flow, alpha * .8, false);
      waterTiles(im, x, y, w, h, t * flow * 1.55 + 517, alpha * .45, true);
    } else {
      waterTiles(im, x, y, w, h, t * speed, alpha * (.6 + .18 * Math.sin(t * .8)), false);
      waterTiles(im, x, y, w, h, -t * speed * .7 + 331, alpha * (.6 + .18 * Math.sin(t * .8 + 2.1)), true);
    }
    g.restore();
    if (mist && waterReady(5)) {
      const mh = h * 1.5;
      g.save();
      g.beginPath(); g.rect(x, y - mh * .55, w, mh); g.clip();
      g.globalCompositeOperation = 'lighter';
      waterTiles(waterArt[5], x, y - mh * .55, w, mh, t * 3.5 + 120, mist, false);
      g.restore();
    }
    return true;
  }
  function vfx(name, i, x, y, w, dir = 1, alpha = 1, wipe = 1, h) {
    if (!fxReady(name)) return false;
    if (!(alpha > 0)) return true;
    const [lit, rects] = FX_RECTS[name], r = rects[i];
    h ??= w * r[3] / r[2];
    g.save();
    g.globalCompositeOperation = lit ? 'lighter' : 'source-over';
    g.translate(x, y);
    g.scale(dir, 1);
    // the front is six thin layers, each reaching a little further
    const steps = wipe < 1 ? 6 : 1;
    for (let s = 0; s < steps; s++) {
      if (steps > 1) {
        g.save();
        g.beginPath();
        g.rect(-w / 2, -h / 2, w * (wipe * 1.24 - .24 + s * .048), h);
        g.clip();
      }
      for (let a = lit ? alpha : Math.min(1, alpha); a > 0; a--) {
        const one = Math.min(1, a);
        g.globalAlpha = lit ? one / steps : 1 - Math.pow(1 - Math.min(one, .999), 1 / steps);
        g.drawImage(fxArt[name], ...r, -w / 2, -h / 2, w, h);
      }
      if (steps > 1) g.restore();
    }
    g.restore();
    return true;
  }

  // Four poses each for movement, claws, rush and invocation.
  function soulPose(b) {
    const t=b.t, two=b.phase===2;
    switch (b.state) {
      case 'dormant': return 0;
      case 'intro': return [12,13,14,15,14,13][Math.min(5,Math.floor(t*3))];
      case 'phase': return t < .66 ? 12+Math.floor(t*6) : t > 1.32 ? 16+11 : null;
      case 'dying': return t < .42 ? 11 : null;
      case 'stun': return 11;
      case 'windup': {
        const k=t/strzygaWind(b);
        if (b.move==='sweep') return k<.48 ? 4 : 5;
        if (b.move==='dash') return k<.85 ? 8 : 9;
        return k<.35 ? 12 : k<.7 ? 13 : 14;
      }
      case 'strike':
        if (b.move==='sweep') return t<.1 ? 6 : 7;
        if (b.move==='dash') return t<.09 ? 9 : 10;
        return t < .72 ? 15 : 14;
      case 'recover':
        if (b.move==='rays') return t < .18 ? 13 : 12;
        if (b.move==='dash') return t < .46 ? 11 : 8;
        return t < .25 ? 7 : 0;
      default:
        return b.vx ? Math.floor(b.anim*(two?9:5))%4 : [0,1,0,3][Math.floor(b.anim*2)%4];
    }
  }

  // Strzyga from Gemini: four sheets of 16 frames, one action in each row (art_src/ZLECENIE_BOSSY_GEMINI.md)
  const SOUL_SHEETS=['strzyga_1a','strzyga_1b','strzyga_2a','strzyga_2b'];
  const soulArt={};
  if(!WOOD&&!SALT&&!HIGH&&!passage)for(const n of SOUL_SHEETS)
    if(MOBY[n]){soulArt[n]=new Image();soulArt[n].src='assets/moby/'+n+'.webp'}
  const SOUL_TALL=100; // the first form, standing, in world units; the others keep the sheets' common scale
  // [sheet, frame] for the boss's state; frames counted from 0 in each sheet
  function soulCel(b){
    const t=b.t,two=b.phase===2,mv=b.move,st=b.state;
    const A=two?2:0,B=two?3:1;
    const step=(n,rate)=>Math.min(n-1,Math.floor(t*rate));
    const walk=()=>[A,b.vx?Math.floor(b.anim*(two?9:6))%4:[0,0,3,3][Math.floor(b.anim*1.5)%4]];
    if(st==='dying')return [3,t<1.2?14:15];
    if(st==='dormant')return [0,0];
    if(st==='intro')return [1,[0,1,2,3,2,3][step(6,3)]];
    if(st==='phase')return [1,t<.8?14:15];
    if(st==='stun')return [B,13];
    if(st==='idle')return b.flash>.06?[B,12]:walk();
    const W=SOUL_MOVES[mv]?.wind/(two?STRZYGA_RAGE:1)||1,k=t/W;
    if(st==='windup')switch(mv){
      case 'claws':return [0,4];
      case 'dash':return [0,k<.6?8:9];
      case 'dive':return [0,k<.45?12:13];
      case 'wail':return [1,k<.55?0:1];
      case 'grab':return [1,4];
      case 'rays':return [1,k<.5?8:9];
      case 'flurry':return [2,4];
      case 'leap':return [2,8];
      case 'slide':return [2,k<.55?12:13];
      case 'drop':return [3,0];
      case 'whirl':return [3,4];
      case 'scream':return [3,k<.5?8:9];
    }
    if(st==='strike')switch(mv){
      case 'claws':return [0,[5,6,7][Math.min(2,Math.floor(t/.38))]];
      case 'flurry':return [2,[5,6,7][Math.min(2,Math.floor(t/.28))]];
      case 'dash':return [0,10];
      case 'slide':return [2,14];
      case 'dive':return [0,b.landed?15:14];
      case 'wail':return [1,t<.25?2:3];
      case 'grab':return [1,b.caught?(t<.3?6:7):5];
      case 'rays':return [1,t<.5?10:11];
      case 'leap':return [2,b.landed?11:b.vy<0?9:10];
      case 'drop':return [3,b.landed?3:t<.75?1:2];
      case 'whirl':return [3,Math.floor(t/.12)%2?6:5];
      case 'scream':return [3,t<.3?10:11];
    }
    // recover
    switch(mv){
      case 'claws':return t<.25?[0,7]:walk();
      case 'flurry':return t<.2?[2,7]:walk();
      case 'dash':return [0,11];
      case 'slide':return [2,15];
      case 'dive':return t<.4?[0,15]:walk();
      case 'wail':return t<.3?[1,3]:walk();
      case 'grab':return t<.35?[1,7]:walk();
      case 'rays':return [1,t<.2?11:8];
      case 'leap':return t<.3?[2,11]:walk();
      case 'drop':return t<.4?[3,3]:walk();
      case 'whirl':return [3,7];
      case 'scream':return t<.3?[3,11]:walk();
    }
    return walk();
  }
  function paintSoul(cel,x,y,dir,alpha,flash){
    const n=SOUL_SHEETS[cel[0]],im=soulArt[n],m=MOBY[n],f=cel[1];
    if(!im||!ready(im))return false;
    const s=MOBY.strzyga_1a,k=SOUL_TALL/(s.stand/s.scale)/m.scale;
    g.save();g.translate(x,y);g.scale(dir,1);g.globalAlpha=alpha;
    if(flash)g.filter='brightness(180%)';
    g.drawImage(im,f%4*m.cw,(f>>2)*m.ch,m.cw,m.ch,-m.axis*k,-m.ground*k,m.cw*k,m.ch*k);
    g.restore();
    return true;
  }
  function fallShadow(x,y,r,a){
    g.save();g.globalAlpha=a;g.fillStyle='#000';
    g.beginPath();g.ellipse(x,y,r,r*.18,0,0,Math.PI*2);g.fill();g.restore();
  }
  function drawStrzyga(b){
    if(!SOUL_SHEETS.every(n=>soulArt[n]&&ready(soulArt[n])))return false;
    const cx=b.x+b.w/2,by=b.y+b.h+1,two=b.phase===2,st=b.state,floor=(b.floor||30*TS)+1;
    // the first soul at the edge of the arena, pale and half there
    const o=b.ghost;
    if(o){
      const a=.42*clamp(o.t/.6,0,1)*(1-clamp(o.fade||0,0,1));
      const cel=o.casting?[1,o.casting<.25?8:o.casting<.75?9:o.casting<1?10:11]:[0,Math.floor(o.t*4)%4];
      g.save();g.globalCompositeOperation='lighter';
      paintSoul(cel,o.x,floor-4-3*Math.sin(o.t*2),o.dir,a,false);
      g.restore();
      addLight(o.x,floor-50,70,.5*a,'rgba(220,60,60,');
    }
    // where she will fall
    if((b.move==='dive'||b.move==='drop')&&(st==='windup'||st==='strike'&&!b.landed)){
      const k=b.move==='dive'?clamp(st==='windup'?b.t/(SOUL_MOVES.dive.wind/(two?STRZYGA_RAGE:1)):1,0,1):clamp(st==='strike'?b.t/.75:0,0,1);
      fallShadow(b.move==='dive'?cx:b.aim??cx,floor,20+16*k,.25+.35*k);
    }
    if(b.hidden)return true;
    const dash=(b.move==='dash'||b.move==='slide')&&(st==='windup'||st==='strike');
    if(dash)redAura(cx,by-b.h/2,b.w/2+14,b.h/2+12,b.t);
    let fl=b.flash>0?.7:0,alpha=st==='dying'&&b.t>1.8?Math.max(0,(2.6-b.t)/.8):1;
    if(st==='windup')fl=Math.max(fl,tele(b,b.combo?.15:.35));
    const cel=soulCel(b);
    if(dash&&st==='strike')for(let k=3;k>0;k--)paintSoul(cel,cx-b.dir*k*12,by,b.dir,.25/k,false);
    // scream, wail and the call: a crimson ring from her throat
    const loud=st==='strike'&&['rays','wail','scream'].includes(b.move);
    const ring=st==='intro'?b.t/1.2:st==='phase'?b.t%.85/.85:loud?b.t/.5:-1;
    if(ring>=0&&ring<1)vfx('strzyga',3,cx,b.y+b.h*.4,(two?60:70)+ring*(loud?(b.move==='wail'?150:90):150),1,(1-ring)*2.4);
    if(dash&&st==='strike'||(b.move==='dash'||b.move==='slide')&&st==='recover'&&b.t<.3)
      vfx('strzyga',2,cx-b.dir*(two?52:58),by-(two?28:44),two?140:150,b.dir,1.3*(st==='strike'?Math.min(1,b.t/.08):1-b.t/.3));
    paintSoul(cel,cx,by,b.dir,alpha,fl);
    if(b.atk&&(b.move==='claws'||b.move==='flurry'))
      vfx('strzyga',0,cx+b.dir*(two?30:36),by-(two?38:52),two?92:110,b.dir,1.8,1);
    if(b.move==='whirl'&&b.atk)vfx('strzyga',3,cx,by-24,120,1,1.4);
    if(st==='stun')stunMark(cx,b.y-10);
    return true;
  }
  function spriteBoss(b) {
    if (drawStrzyga(b)) return true;
    if (!hasSprite('strzyga') || !hasSprite('strzyga2')) return false;
    const cx = b.x + b.w / 2;
    const by = b.y + b.h + 1;
    const two = b.phase === 2;
    const dash = b.move === 'dash' && (b.state === 'windup' || b.state === 'strike');
    if (dash) redAura(cx, by - b.h / 2, b.w / 2 + 14, b.h / 2 + 12, b.t);
    let type = two ? 'strzyga2' : 'strzyga';
    let anim = two ? 'crawl' : 'walk';
    let i = b.vx !== 0 ? b.anim * 4 : 0;
    let fl = b.flash > 0 ? 0.7 : 0;
    let alpha = 1;
    const st = b.state;
    if (st === 'intro') anim = two ? 'roar' : 'scream';
    else if (st === 'phase') {
      type = 'strzyga';
      anim = 'burst';
    } else if (st === 'dying') {
      type = 'strzyga';
      anim = 'death';
      i = b.t < 1 ? 0 : 1;
      alpha = b.t > 1.8 ? Math.max(0, (2.6 - b.t) / 0.8) : 1;
    } else if (st === 'stun') anim = two ? 'land' : 'slash';
    else if (st === 'windup') {
      if (b.move === 'sweep') {
        anim = two ? 'roar' : 'scream';
        fl = Math.max(fl, tele(b, b.combo ? 0.15 : 0.35));
      } else if (b.move === 'rays') anim = two ? 'raise' : 'scream';
      else anim = two ? 'crawl' : 'walk';
    } else if (st === 'strike') {
      if (b.move === 'sweep') anim = two ? 'land' : 'slash';
      else if (b.move === 'dash') {
        anim = two ? 'leap' : 'slash';
      } else anim = two ? 'raise' : 'scream';
    } else if (st === 'recover' && b.move === 'sweep' && b.t < 0.25) anim = two ? 'land' : 'slash';
    const pose = souls.complete && souls.naturalWidth && heroReady ? soulPose(b) : null;
    const paint = (x,flash,opacity) => {
      if (pose===null) drawSprite(type,anim,i,x,by,b.dir,flash,opacity);
      else drawPose(souls,window.STRZYGA_FRAMES[pose+(two?16:0)],x,by,b.dir,flash,opacity);
    };
    if (dash && st==='strike') {
      for(let k=3;k>0;k--) paint(cx-b.dir*k*12,0,.25/k);
    }
    // the scream: a crimson ring grows from her throat
    const ring = st==='intro' ? b.t/1.2 : st==='phase' ? b.t%.85/.85 : st==='strike'&&b.move==='rays' ? b.t/.5 : -1;
    if (ring>=0 && ring<1) vfx('strzyga',3,cx,b.y+b.h*.4,(two?60:70)+ring*(st==='strike'?90:150),1,(1-ring)*2.4);
    // the rush leaves a smear of mist and feathers behind her
    if (b.move==='dash' && (st==='strike' || st==='recover'&&b.t<.3))
      vfx('strzyga',2,cx-b.dir*(two?52:58),by-(two?28:44),two?140:150,b.dir,1.3*(st==='strike'?Math.min(1,b.t/.08):1-b.t/.3));
    paint(cx,fl,alpha);
    const claws = b.move==='sweep' && (st==='strike' || st==='recover'&&b.t<.25);
    const painted = claws && vfx('strzyga',0,cx+b.dir*(two?30:36),by-(two?38:52),two?92:110,b.dir,
      1.8*(st==='strike'?1:1-b.t/.25),st==='strike'?.25+clamp(b.t/.17,0,1)*.75:1);
    if (!painted && st === 'strike' && b.move === 'sweep') {
      // Start at the outstretched fingers and sweep down with the hand.
      const k = clamp(b.t/.17,0,1);
      for (let j=0;j<3;j++) {
        swoosh(cx+b.dir*5,by-(two?27:46)+j*2,b.dir,(two?58:54)-j*3,
          two ? -.47 : -.65,two ? .37 : .64,k,.76-j*.15,'rgba(255,135,105,A)',3);
      }
    }
    if (st === 'stun') stunMark(cx, b.y - 10);
    return true;
  }

  function drawUtopiec(e) {
    if (e.state === 'hidden') return;
    const cx = Math.round(e.x + e.w / 2);
    const by = Math.round(e.y + e.h);
    const fl = e.flash > 0 || (e.state === 'windup' && e.t > 0.4 && Math.floor(e.t * 30) % 2 === 0);
    const R = rig(cx, by, e.dir, fl);
    const SK = '#4d5a4a';
    const DK = '#323e30';
    const f = e.vx !== 0 ? Math.floor(e.anim * 7) % 2 : 0;
    R(-4 + f, -8, 3, 8, DK);
    R(1 - f, -8, 3, 8, DK);
    R(-5, -19, 10, 12, '#2b2a22');
    R(-5, -19, 10, 3, SK);
    R(-1, -25, 7, 7, SK);
    R(-2, -26, 7, 3, '#1e2a1c');
    R(3, -23, 2, 1, '#c8f0a0');
    R(0, -18, 2, 1, '#6a7a60');
    if (e.state === 'windup') {
      R(2, -32, 3, 12, SK);
      R(1, -34, 5, 3, DK);
    } else if (e.state === 'strike') {
      R(4, -16, 12, 3, SK);
      R(15, -17, 3, 5, DK);
      swoosh(cx + e.dir * 6, by - 14, e.dir, 13, -1.4, 0.9, clamp(e.t / 0.14, 0, 1), 0.7, 'rgba(180,240,190,A)', 3);
    } else {
      R(3, -17, 2, 10 + Math.round(Math.sin(e.anim * 3)), SK);
      R(3, -8, 3, 2, DK);
    }
    if (Math.random() < 0.04) emit(cx + rand(-4, 4), e.y + 6, 1, { colors: ['#6a8aa0'], spread: 4, vy: 20, life: 0.6 });
    if (e.state === 'stun') stunMark(cx, e.y - 10);
  }
  function drawBies(e) {
    const cx = Math.round(e.x + e.w / 2);
    const by = Math.round(e.y + e.h);
    const heavy = e.move === 'heavy' && (e.state === 'windup' || e.state === 'strike');
    const fl =
      e.flash > 0 || (e.state === 'windup' && e.move === 'swipe' && e.t > 0.45 && Math.floor(e.t * 30) % 2 === 0);
    if (heavy) {
      g.fillStyle = 'rgba(255,40,20,' + (0.25 + Math.sin(e.t * 30) * 0.12) + ')';
      g.beginPath();
      g.ellipse(cx, by - 17, 20, 22, 0, 0, Math.PI * 2);
      g.fill();
    }
    const R = rig(cx, by, e.dir, fl);
    const B = '#2c1c1a';
    const BL = '#40282a';
    const f = e.vx !== 0 ? Math.floor(e.anim * 6) % 2 : 0;
    R(-8 + f * 2, -9, 6, 9, B);
    R(3 - f * 2, -9, 6, 9, B);
    R(-11, -26, 20, 18, B);
    R(-11, -26, 20, 4, BL);
    R(-7, -12, 14, 3, '#1c1010');
    const lean = e.state === 'windup' ? -2 : e.state === 'strike' ? 3 : 0;
    R(2 + lean, -33, 12, 10, B);
    R(4 + lean, -37, 2, 5, '#c8b89a');
    R(4 + lean, -39, 1, 2, '#e0d4bc');
    R(11 + lean, -37, 2, 5, '#c8b89a');
    R(12 + lean, -39, 1, 2, '#e0d4bc');
    R(9 + lean, -30, 2, 2, '#ff3020');
    R(12 + lean, -26, 4, 2, '#d8d0c0');
    if (e.state === 'windup') {
      R(6, -40, 5, 16, BL);
      R(5, -43, 8, 4, '#c8b89a');
    } else if (e.state === 'strike' && e.move === 'swipe') {
      R(8, -22, 18, 5, BL);
      R(24, -24, 4, 9, '#c8b89a');
      swoosh(cx + e.dir * 8, by - 18, e.dir, 18, -1.6, 1.0, clamp(e.t / 0.15, 0, 1), 0.8, 'rgba(255,200,180,A)', 4);
    } else {
      R(7, -22, 5, 15, BL);
      R(7, -8, 6, 3, '#c8b89a');
    }
    if (e.state === 'stun') stunMark(cx, e.y - 12);
  }
  function stunMark(x, y) {
    glints.push({ x, y, s: 3 + Math.sin(game.t * 12) * 1.5, col: '#ffd070' });
  }
  function drawBoss(b) {
    const cx = Math.round(b.x + b.w / 2);
    const hover = b.state === 'dormant' ? 0 : Math.round(Math.sin(b.anim * 2) * 1.5) - 1;
    const by = Math.round(b.y + b.h) + hover;
    const d = b.dir;
    const red = (b.state === 'windup' && b.move === 'dash') || (b.state === 'strike' && b.move === 'dash');
    if (red) {
      g.fillStyle = 'rgba(255,40,20,' + (0.25 + Math.sin(b.t * 30) * 0.12) + ')';
      g.beginPath();
      g.ellipse(cx, by - 22, 22, 28, 0, 0, Math.PI * 2);
      g.fill();
    }
    if (b.state === 'strike' && b.move === 'dash')
      for (let i = 1; i <= 3; i++) {
        g.fillStyle = 'rgba(232,224,208,' + 0.18 / i + ')';
        g.fillRect(cx - d * i * 10 - 8, by - 42, 16, 40);
      }
    const fl =
      b.flash > 0 || (b.state === 'windup' && b.move === 'sweep' && b.t > 0.35 && Math.floor(b.t * 30) % 2 === 0);
    const R = rig(cx, by, d, fl);
    const robe = '#d8d0c0';
    const shade = '#a89e8c';
    const kneel = b.state === 'stun' ? 8 : b.state === 'dying' ? Math.min(16, b.t * 8) : 0;
    const y0 = kneel;
    // robe, tattered hem
    R(-8, -34 + y0, 16, 34 - y0, robe);
    R(-8, -34 + y0, 4, 34 - y0, shade);
    for (let i = 0; i < 5; i++) R(-9 + i * 4, -3 + ((i + Math.floor(b.anim * 6)) % 2), 3, 3, i % 2 ? robe : shade);
    R(-8, -22 + y0, 16, 2, '#8a1a1a');
    // head, hair, wheat wreath
    R(-4, -42 + y0, 8, 8, '#eadfca');
    R(-6, -43 + y0, 4, 16, '#1a1214');
    R(-5, -44 + y0, 9, 3, '#1a1214');
    R(1, -39 + y0, 2, 2, '#1a0a0a');
    R(2, -39 + y0, 1, 1, '#ffeec0');
    for (let i = 0; i < 7; i++) R(-7 + i * 2, -46 + y0 - (i % 2), 2, 3, i % 2 ? '#d8b048' : '#b8902c');
    // arm and scythe
    let ang = -0.9;
    if (b.state === 'windup' && b.move === 'sweep') ang = -2.2 - Math.min(0.6, b.t);
    else if (b.state === 'strike' && b.move === 'sweep') ang = -2.2 + clamp(b.t / 0.17, 0, 1) * 3.2;
    else if (b.state === 'windup' && b.move === 'rays') ang = -1.57;
    else if (b.move === 'dash' && (b.state === 'windup' || b.state === 'strike')) ang = 0.15;
    else if (b.state === 'stun' || b.state === 'dying') ang = 0.9;
    const hx = 4;
    const hy = -26 + y0;
    R(2, -30 + y0, 4, 6, robe);
    const ex = hx + Math.cos(ang) * 30;
    const ey = hy + Math.sin(ang) * 30;
    const bx0 = hx - Math.cos(ang) * 10;
    const by0 = hy - Math.sin(ang) * 10;
    line(R, Math.round(bx0), Math.round(by0), Math.round(ex), Math.round(ey), '#4a3020');
    // blade: perpendicular curve from the top of the handle
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const bend = ang + Math.PI / 2 + t * 1.1;
      const len = t * 22;
      R(
        Math.round(ex + Math.cos(bend) * len * 0.9),
        Math.round(ey + Math.sin(bend) * len * 0.9),
        2,
        1,
        i > 12 ? '#f0f0f8' : '#b8bcc8'
      );
    }
    if (b.state === 'strike' && b.move === 'sweep')
      swoosh(cx + d * 4, by - 24 + y0, d, 34, -2.2, 1.0, clamp(b.t / 0.17, 0, 1), 0.85, 'rgba(255,230,190,A)', 6);
    if (b.state === 'windup' && b.move === 'sweep' && b.t > 0.3)
      addLight(cx, by - 30, 60, 0.7, 'rgba(255,236,190,');
    if (b.state === 'stun') stunMark(cx, by - 54);
  }
  function drawShrine(s) {
    const x = s.x + 8;
    const y = s.y;
    if (hdReady) {
      const lit = save.lit[s.id];
      prop(g, lit ? 'kapliczka1' : 'kapliczka0', x, y + 3, 92);
      // the candles are in the picture, so only their light is added
      if (lit) flames.push({ x, y: y - 48, s: 1, hide: true });
      return;
    }
    const R = rig(x, y, 1, false);
    R(-1, -14, 3, 14, '#3a2418');
    R(-7, -28, 14, 14, '#4a2e1e');
    R(-5, -26, 10, 10, '#140a06');
    for (let i = 0; i < 9; i++) R(-9 + i, -29 - i, 18 - i * 2, 1, '#2a1810');
    R(0, -44, 1, 8, '#2a1810');
    R(-2, -42, 5, 1, '#2a1810');
    R(-2, -24, 4, 7, save.lit[s.id] ? '#c8a060' : '#5a4a3a');
    R(-1, -26, 2, 2, save.lit[s.id] ? '#e8d0a0' : '#6a5a4a');
    if (save.lit[s.id]) {
      R(3, -20, 2, 4, '#e0d4bc');
      flames.push({ x: x + 4, y: y - 22, s: 1 });
    }
  }
  function drawBell(x=BELL.x+8,y=BELL.y) {
    if (hdReady) {
      prop(g, 'dzwon', x, y + 3, 112);
      return;
    }
    const R = rig(x, y, 1, false);
    R(-14, -40, 3, 40, '#3a2418');
    R(11, -40, 3, 40, '#3a2418');
    R(-16, -42, 32, 3, '#2a1810');
    R(-6, -36, 12, 4, '#7a5a2a');
    R(-8, -32, 16, 10, '#8a6a30');
    R(-10, -22, 20, 3, '#6a4a20');
    R(-6, -32, 2, 10, '#b8944a');
    R(-1, -19, 2, 3, '#4a3418');
  }
  function drawShade(s) {
    const cx = s.x + 6;
    const by = s.y + PH;
    const a = 0.55 + Math.sin(game.t * 3) * 0.15;
    if (heroReady) {
      drawHero(131, cx, by + 1, 1, 0, a * 0.6);
      g.fillStyle = 'rgba(90,40,160,' + a * 0.35 + ')';
      g.beginPath();
      g.ellipse(cx, by - 14, 14, 20, 0, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = 'rgba(40,16,70,' + a + ')';
      g.fillRect(cx - 5, by - 21, 10, 21);
      g.fillRect(cx - 4, by - 28, 8, 7);
      g.fillRect(cx - 2, by - 31, 4, 3);
    }
    if (Math.random() < 0.3)
      emit(cx + rand(-5, 5), by - rand(0, 28), 1, {
        colors: ['#9060e0', '#c0a0ff'],
        spread: 6,
        vy: -20,
        life: 0.8,
        glow: true,
        grav: 0
      });
  }
  function drawOgnik(e) {
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    const charge = e.state === 'charge' ? e.t / 0.55 : 0;
    const r = 4 + Math.sin(e.anim * 9) * 0.8 + charge * 2;
    const fl = e.flash > 0;
    g.fillStyle = fl ? 'rgba(255,255,255,0.9)' : 'rgba(80,200,190,0.35)';
    g.beginPath();
    g.arc(cx, cy, r + 3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = fl ? '#ffffff' : '#7ff0dc';
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#eafff8';
    g.fillRect(cx - 1, cy - 1, 2, 2);
    g.fillStyle = '#0a1a1a';
    g.fillRect(cx - 2, cy - 1, 1, 1);
    g.fillRect(cx + 1, cy - 1, 1, 1);
    if (Math.random() < 0.6)
      emit(cx, cy, 1, { colors: ['#4ad0c0', '#9fffe8'], spread: 8, vy: -15, life: 0.5, glow: true, grav: -10 });
    if (e.state === 'stun') stunMark(cx, cy - 12);
  }

  // ---------------------------------------------------------------- render
  function speck(q) {
    if (!hdReady) return g.fillRect(Math.round(q.x), Math.round(q.y), q.size, q.size);
    g.beginPath();
    g.arc(q.x, q.y, q.size * (0.45 + 0.3 * Math.min(1, q.life / q.max)), 0, 7);
    g.fill();
  }
  // a candle flame with a soft body and a bright core
  function drawFlame(x, y, t) {
    // two painted flames take turns, so the candle breathes
    if (fxReady('dodatki')) {
      const k = Math.sin(t * 7) * 0.5 + Math.sin(t * 17) * 0.25;
      const h = 15 + Math.sin(t * 11) * 0.8;
      vfx('dodatki', 7, x, y + 1.5 - h / 2, h * 197 / 288, 1, 0.9 - k * 0.45, 1, h);
      vfx('dodatki', 8, x, y + 1.5 - h / 2, h * 195 / 312, 1, 0.9 + k * 0.45, 1, h);
      return;
    }
    const lean = Math.sin(t * 5) * 0.5 + Math.sin(t * 13) * 0.25;
    const h = 5.4 + Math.sin(t * 11) * 0.5;
    for (const [w, k, col] of [[1.5, 1, '#e8651a'], [1.05, 0.78, '#ffb640'], [0.55, 0.5, '#fff3c8']]) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x + lean * k, y + 1.5 - h * k);
      g.quadraticCurveTo(x + w * 1.3, y - 0.4, x, y + 1.5);
      g.quadraticCurveTo(x - w * 1.3, y - 0.4, x + lean * k, y + 1.5 - h * k);
      g.fill();
    }
  }
  let flames = [];
  let glints = [];
  const lights = [];
  const addLight = (x, y, r, a, col) => lights.push({ x, y, r, a, col });
  const STITCHES=[[318,2],[124,1],[346,0],[655,0],[331,2],[606,0],[512,1],[684,0]];
  let stitchArt;
  function drawStitches(cx){
    const [tx,cell]=STITCHES[SOURCE?7:regionIndex];
    const x=tx*TS+8;
    if(x<cx-13||x>cx+W+13)return;
    stitchArt ||= painting(new Image(),'chata_sciegi','assets/chata/sciegi.webp');
    if(ready(stitchArt))g.drawImage(stitchArt,cell*256,0,256,256,x-13,surfaceRow(tx)*TS-26,26,26);
  }
  function drawRegion(cx,cy){
    if(!hdReady&&!hdLost){g.fillStyle='#0c0709';g.fillRect(0,0,W,H);return}
    if(HIGH)highBackdrop(cx,cy);
    else if(WOOD)forestBackdrop(cx,cy);
    else if(SALT)paintMine(cx,cy);
    else if (hdReady) { if (!crossroadsBackdrop(cx, cy)) drawBackgroundHD(cx, cy); }
    else drawBackground(cx, cy);
    // fog band
    const fg = g.createLinearGradient(0, 120, 0, 230);
    fg.addColorStop(0, 'rgba(120,40,40,0)');
    fg.addColorStop(0.6, HIGH?'rgba(167,99,47,.09)':WOOD?'rgba(130,168,139,.095)':'rgba(110,40,44,0.22)');
    fg.addColorStop(1, 'rgba(40,10,20,0)');
    g.fillStyle = fg;
    g.fillRect(0, 120 - (cy - 300) * 0.4, W, 110);
    if(SALT){g.save();g.translate(-cx,-cy);drawMineProps(cx,cy);g.restore()}else if(!WOOD)drawLandmarks(cx,cy);
    if(SOURCE&&Math.abs(cottageX-cx-W/2)<W/2+52.5&&ready(hills.chata))
      g.drawImage(hills.chata,0,0,768,1024,cottageX-52.5-cx,surfaceRow(712)*TS-140-cy,105,140);
    if (hdReady) drawLevelHD(cx, cy);
    else {
      if (!levelCanvas) buildLevel((levelCanvas = mk(LW * TS, LH * TS)));
      g.drawImage(levelCanvas, -cx, -cy);
    }
    g.save();
    g.translate(-cx, -cy);
    for (const s of SHRINES) if(!castleRoute||s.id!==5)drawShrine(s);
    if(!castleRoute&&(!WOOD||save.bossDead))drawBell();
    if(HIGH)highFX(cx,cy);
    else if(WOOD)forestFX(cx);
    drawUrns(cx);
    drawStitches(cx);
    if(SOURCE&&save.ninthFlame&&hdReady)prop(g,'drogowskaz',875*TS+8,surfaceRow(875)*TS+3,36,true);
    if(SALT){
      if(cx+W>360*TS){
        const x=360*TS,y=30*TS;
        g.save();
        const water=g.createLinearGradient(0,y,0,y+82);
        water.addColorStop(0,'#616784');water.addColorStop(.025,'#18192f');
        water.addColorStop(.47,'#0e1224');water.addColorStop(1,'#080818');
        g.fillStyle=water;g.fillRect(x,y,52*TS,170);
        const r=mulberry32(734);
        if(!waterSheen(2,x,y,52*TS,82,{alpha:.95,speed:4,mist:.35}))for(let i=0;i<620;i++){
          const a=r(),offset=r()*52*TS,shift=Math.sin(i+game.t*1.35);
          g.fillStyle=i%6?'#9195b8':'#e6aa86';
          g.globalAlpha=(.07+.14*r())*(.63+shift*.36);
          g.fillRect(x+offset+shift*5,y+a*81,4+r()*22,.35+r()*.72);
        }
        g.restore();
      }
      machinery(cx,cy);wavesPaint()
    }
    if (shadeHere() && game.state !== 'title') drawShade(save.shade);
    for (const c of candles) flames.push({ x: hdReady ? c.hx : c.x, y: hdReady ? c.hy : c.y, s: 0.8, ph: c.ph });
    if (game.state !== 'title') {
      drawSeals();
      if(!SALT)for(const e of enemies)if(e.type==='utopiec')millRipples(e);
      for (const c of corpses) if (c.type !== 'ognik') drawCorpse(c);
      for (const e of enemies) {
        if (!e.alive || (gathering&&!e.bound)) continue;
        warnGlow(e);
        if(gem[e.type]&&ready(gem[e.type]))drawGem(e);
        else if(HIGH)highEnemy(e);
        else if(WOOD&&['mamuna','bartnik','bladnik'].includes(e.type))groveEnemy(e);
        else if(SALT)minerPaint(e);
        else if(e.type==='popielnik')spritePopielnik(e);
        else if (e.type === 'utopiec') {
          if (!spriteUtopiec(e)) drawUtopiec(e);
        } else if (e.type === 'bies') {
          if (!spriteBies(e)) drawBies(e);
        }
      }
      if(boss)warnGlow(boss);
      if(boss&&HIGH)paintLady(boss);else if(boss&&WOOD)paintLeszy(boss);else if(boss&&SALT)widowPaint(boss);else if (boss && !spriteBoss(boss)) drawBoss(boss);
      if(player&&heroReady)for(const cut of player.cuts)drawCut(cut);
      if (player && !spritePlayer()) drawPlayer();
    }
  }
  function render() {
    if(echoRoom?.nawia===5||echoRoom?.nawia===7||echoRoom?.nawia===9){
      vctx.setTransform(K,0,0,K,0,0);
      drawUI(0,0);
      return;
    }
    // The title illustration covers the entire scene.
    if(game.state==='title'){
      vctx.setTransform(K,0,0,K,0,0);
      drawUI(0,0);
      if(game.fade>0)box(0,0,W,H,'rgba(0,0,0,'+game.fade+')');
      return;
    }
    if(echoRoom)game.camX=-UX+(echoRoom.pan||0);
    const sx = game.shake > 0 ? rand(-game.shake, game.shake) * 0.5 : 0;
    const sy = game.shake > 0 ? rand(-game.shake, game.shake) * 0.5 : 0;
    const cx = hdReady ? snap(game.camX + sx - fx.kick) : Math.round(game.camX + sx - fx.kick);
    const cy = hdReady ? snap(game.camY + sy) : Math.round(game.camY + sy);
    flames = [];
    glints = [];
    lights.length = 0;
    g.setTransform(RS, 0, 0, RS, 0, 0);
    g.imageSmoothingEnabled = hdReady;
    g.imageSmoothingQuality = 'high';
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    if(echoRoom){
      g.save();
      g.translate(-(game.camX-fx.kick),0);
      if(echoRoom.nawia)nawiaArt.draw(echoRoom,UX,pcx(),player.y+PH/2);
      else{
        drawEchoRoom();
        if(UX)echoSides();
      }
      for(const cut of player.cuts)drawCut(cut);
      if(!spritePlayer())drawPlayer();
    }else if(castleRoom>=0)drawCastle(cx,cy);
    else drawRegion(cx,cy);
    for (const q of parts)
      if (!q.glow) {
        g.globalAlpha = Math.min(1, q.life / q.max + 0.2);
        g.fillStyle = q.col;
        speck(q);
      }
    g.globalCompositeOperation = 'lighter';
    for (const r of fx.rings) {
      const u = r.t / r.life, k = r.r * (0.25 + Math.sqrt(u));
      if (r.art) {
        const [name, i, scale, ground] = r.art, w = k * scale, box = FX_RECTS[name][1][i];
        const y = ground ? r.y - w * box[3] / box[2] / 2 : r.y;
        if (vfx(name, i, r.x, y, w, 1, (1 - u) * (FX_RECTS[name][0] ? 1.5 : 1))) continue;
        g.globalCompositeOperation = 'lighter';
      }
      g.globalAlpha = (1 - u) * 0.8;
      g.strokeStyle = r.col;
      g.lineWidth = 2.6 * (1 - u) + 0.35;
      g.beginPath();
      g.ellipse(r.x, r.y, k, k * r.flat, 0, 0, 7);
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.restore();

    // lights
    for (const f of flames) addLight(f.x, f.y, f.s > 0.9 ? 80 : 34, 0.9, 'rgba(255,170,80,');
    if (player && game.state !== 'title') {
      const p = player;
      if (p.state !== 'dead') addLight(p.flameX || p.x, p.flameY || p.y, echoRoom?.lit===8?22:92 + p.glow * 60, 1, 'rgba(255,170,90,');
      else addLight(p.x + 6, p.y + p.h - 10, 40, 0.6, 'rgba(255,120,60,');
      if (p.state === 'heal') addLight(p.x + 6, p.y + 22, 70, 0.8, 'rgba(255,200,120,');
    }
    if (game.state !== 'title') {
      for (const e of enemies) {
        if (!e.alive || (gathering&&!e.bound)) continue;
        if (e.type === 'ognik') addLight(e.x + e.w / 2, e.y + e.h / 2, 66, 0.9, 'rgba(80,230,210,');
        if (e.type === 'bies' && e.move === 'heavy' && (e.state === 'windup' || e.state === 'strike'))
          addLight(e.x + e.w / 2, e.y + 28, 76, 0.7, 'rgba(255,40,20,');
      }
      if (boss) addLight(boss.x + boss.w / 2, boss.y + 22, 96, 0.7, 'rgba(255,230,190,');
      for (const p of projs) addLight(p.x, p.y, 34, 0.9, p.friendly ? 'rgba(255,200,100,' : 'rgba(80,230,210,');
      for (const h of hazards)
        if (h.t > 0) addLight(h.x, h.gy - 30, h.t >= h.warn ? 110 : 40, 0.9, h.soul ? 'rgba(255,90,70,' : 'rgba(140,255,220,');
      if (!echoRoom && shadeHere()) addLight(save.shade.x + 6, save.shade.y + PH - 20, 50, 0.7, 'rgba(150,90,255,');
    }
    dctx.globalCompositeOperation = 'source-over';
    dctx.clearRect(0, 0, W, H);
    dctx.fillStyle = hdReady ? 'rgba(8,2,8,0.3)' : 'rgba(8,2,10,0.66)';
    dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = 'destination-out';
    for (const L of lights) {
      const x = L.x - cx;
      const y = L.y - cy;
      const r = L.r * (0.95 + Math.sin(game.t * 9 + L.x) * 0.04);
      if (x < -r || x > W + r || y < -r || y > H + r) continue;
      const gr = dctx.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(0,0,0,' + L.a + ')');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      dctx.fillStyle = gr;
      dctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.imageSmoothingEnabled = true;
    g.drawImage(dark, 0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      const x = L.x - cx;
      const y = L.y - cy;
      const r = L.r * 0.6;
      if (x < -r || x > W + r || y < -r || y > H + r) continue;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, L.col + '0.22)');
      gr.addColorStop(1, L.col + '0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = 'source-over';

    // emissive layer
    g.save();
    g.translate(-cx, -cy);
    for (const f of flames) {
      if (f.hide) continue;
      if (hdReady) {
        drawFlame(f.x, f.y, game.t + (f.ph || f.x));
        continue;
      }
      const fl = Math.sin(game.t * 14 + (f.ph || f.x)) > 0 ? 1 : 0;
      g.fillStyle = '#ff9a30';
      g.fillRect(Math.round(f.x) - 1, Math.round(f.y) - 2 - fl, 2, 3 + fl);
      g.fillStyle = '#fff2c0';
      g.fillRect(Math.round(f.x), Math.round(f.y) - 1, 1, 2);
    }
    if (player && player.state !== 'dead' && game.state !== 'title' && heroLost) {
      const fx = Math.round(player.flameX);
      const fy = Math.round(player.flameY);
      const fl = Math.floor(game.t * 12) % 3;
      g.fillStyle = '#ff7a20';
      g.fillRect(fx - 1, fy - 2 - fl, 3, 4 + fl);
      g.fillStyle = '#ffd070';
      g.fillRect(fx, fy - 1 - fl, 1, 3 + fl);
      g.fillStyle = '#fffbe8';
      g.fillRect(fx, fy, 1, 1);
    }
    if (game.state !== 'title') {
      for (const e of enemies) if (e.alive && (!gathering||e.bound) && e.type === 'ognik' && !spriteOgnik(e)) drawOgnik(e);
      for (const c of corpses) if (c.type === 'ognik') drawCorpse(c);
    }
    for (const p of projs) {
      const pd=p.friendly?Math.sign(p.x-(p.trail[p.trail.length-1]?.x??p.x))||1:Math.sign(p.vx)||1;
      if(p.friendly&&vfx(SWI,1,p.x-pd*12,p.y,44,pd,1.6))continue;
      if(!p.friendly){
        const cue=parryCue(p);
        if(cue>0&&vfx(ZAP,8,p.x,p.y,12+cue*18,1,1.4)&&vfx(SWI,0,p.x-pd*9,p.y,32,pd,1.6))continue;
        if(!cue&&vfx(SWI,0,p.x-pd*9,p.y,32,pd,1.6))continue;
      }
      if(p.friendly){
        g.save();
        g.lineCap='round';
        g.globalCompositeOperation='lighter';
        for(let i=0;i<p.trail.length;i++){
          const u=(i+1)/p.trail.length, a=p.trail[i], b=p.trail[i+1]||p;
          g.strokeStyle='rgba(255,131,32,'+(.65*u)+')';g.lineWidth=6*u;
          g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
          g.strokeStyle='rgba(255,228,154,'+u+')';g.lineWidth=1.6*u;g.stroke();
        }
        g.restore();
      }else{
        const cue=parryCue(p);
        if(cue>0){
          g.strokeStyle='#ffda87';g.lineWidth=1.1;
          g.beginPath();g.arc(p.x,p.y,5+cue*7,0,Math.PI*2);g.stroke();
        }
      }
      g.fillStyle = p.friendly ? '#ffcf70' : '#7ff0dc';
      g.beginPath();
      g.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2);
    }
    for (const h of hazards) {
      if (h.t < 0) continue;
      if(h.fire){
        const intensity=h.t<h.warn?.3:clamp(1-(h.t-h.warn)/.48,0,1);
        if(h.t<h.warn&&vfx(ZAP,0,h.x,h.gy-3,40,1,.6+1.4*h.t/h.warn))continue;
        // the painted rising embers of the Cantor's choir; the gradient stays as the warning
        if(h.t>=h.warn&&vfx('kantor',1,h.x,h.gy-50,40,1,intensity*1.3,1,104)){
          addLight(h.x,h.gy-30,60,.8*intensity,'rgba(255,127,30,');continue;
        }
        const fire=g.createLinearGradient(0,h.gy-96,0,h.gy);
        fire.addColorStop(0,'rgba(250,60,8,0)');fire.addColorStop(.7,'#ed5f22');fire.addColorStop(1,'#ffec96');
        g.save();g.globalAlpha=intensity;g.fillStyle=fire;g.fillRect(h.x-11,h.gy-96,22,96);g.restore();continue;
      }
      if (h.salt && h.t >= h.warn) {
        const k = (h.t - h.warn) / (h.strike + 0.25), fall = Math.min(1, k * 5);
        if (vfx('wdowa', 1, h.x, h.gy - 72 - 26 * (1 - fall), 62, 1, 1 - k * k, 1, 150)) {
          vfx('wdowa', 3, h.x, h.gy - 13, 30 + 14 * fall, 1, clamp(1.4 - k * 1.4, 0, 1));
          continue;
        }
      }
      if (h.soul && h.t >= h.warn &&
        vfx('strzyga', 1, h.x, (cy + h.gy + 10) / 2, 46, 1, 1.3 * (1 - (h.t - h.warn) / (h.strike + 0.25)), 1, h.gy + 10 - cy)) continue;
      if (h.t < h.warn) {
        const a = 0.15 + (h.t / h.warn) * 0.35 + (Math.floor(h.t * 20) % 2) * 0.1;
        // a thread of light from the sky and a mark on the ground where it falls
        if (vfx(ZAP, h.soul ? 4 : 5, h.x, (cy + h.gy) / 2, 12, 1, a * 2.4, 1, h.gy - cy)) {
          vfx(ZAP, h.soul ? 2 : 3, h.x, h.gy - 3, 42, 1, a * 3);
          continue;
        }
        g.fillStyle = h.soul ? 'rgba(255,120,105,' + a + ')' : 'rgba(170,255,230,' + a + ')';
        g.fillRect(h.x - 1, cy, 2, h.gy - cy);
        g.fillStyle = h.soul ? 'rgba(230,60,60,' + a * 0.5 + ')' : 'rgba(120,230,200,' + a * 0.5 + ')';
        g.fillRect(h.x - 10, h.gy - 3, 20, 3);
      } else {
        const k = 1 - (h.t - h.warn) / (h.strike + 0.25);
        g.fillStyle = 'rgba(110,220,190,' + 0.45 * k + ')';
        g.fillRect(h.x - 14, cy, 28, h.gy - cy);
        g.fillStyle = 'rgba(235,255,250,' + k + ')';
        g.fillRect(h.x - 7, cy, 14, h.gy - cy);
      }
    }
    for (const q of parts)
      if (q.glow) {
        g.globalAlpha = Math.max(0, q.life / q.max);
        g.fillStyle = q.col;
        speck(q);
      }
    g.globalAlpha = 1;
    if(player&&game.state!=='title')drawStrikes(player);
    for (const s of glints) {
      g.fillStyle = s.col;
      g.fillRect(Math.round(s.x - s.s), Math.round(s.y), Math.round(s.s * 2 + 1), 1);
      g.fillRect(Math.round(s.x), Math.round(s.y - s.s), 1, Math.round(s.s * 2 + 1));
    }
    g.restore();

    // ash in the air
    g.fillStyle = SALT?'rgba(211,216,255,.62)':'rgba(200,180,170,0.5)';
    for (const f of flakes) {
      f.y += 0.15 + f.s * 0.35;
      f.x += Math.sin(game.t + f.ph) * 0.2 - 0.1;
      const x = (((f.x - cx * (0.3 + f.s * 0.5)) % W) + W) % W;
      const y = (((f.y - cy * (0.3 + f.s * 0.5)) % H) + H) % H;
      if (hdReady) {
        g.beginPath();
        g.ellipse(x, y, 0.4 + f.s * 0.7, 0.3 + f.s * 0.35, f.ph + game.t, 0, 7);
        g.fill();
      } else g.fillRect(x | 0, y | 0, f.s > 0.7 ? 2 : 1, 1);
    }
    if (vignette.width !== W) paintVignette();
    g.drawImage(vignette, 0, 0);
    if (game.flash > 0) {
      g.fillStyle = 'rgba(255,245,220,' + game.flash * (prefs.flash ? 0.6 : 0.15) + ')';
      g.fillRect(0, 0, W, H);
    }

    vctx.setTransform(1, 0, 0, 1, 0, 0);
    vctx.imageSmoothingEnabled = hdReady;
    vctx.imageSmoothingQuality = 'high';
    const z = 1 + fx.zoomNow;
    if (z > 1.002) {
      // close in around the blow, keeping that point where it was on the screen
      const k = 1 - 1 / z;
      const fx0 = clamp((fx.zx - (echoRoom ? game.camX - fx.kick : cx)) / W, 0.1, 0.9) * buf.width;
      const fy0 = clamp((fx.zy - (echoRoom ? 0 : cy)) / H, 0.15, 0.85) * buf.height;
      vctx.drawImage(buf, fx0 * k, fy0 * k, buf.width / z, buf.height / z, 0, 0, view.width, view.height);
    } else vctx.drawImage(buf, 0, 0, view.width, view.height);
    vctx.setTransform(K, 0, 0, K, 0, 0);
    drawUI(cx, cy);
    if (game.fade > 0) {
      vctx.fillStyle = 'rgba(0,0,0,' + game.fade + ')';
      vctx.fillRect(0, 0, W, H);
    }
  }

  // ---------------------------------------------------------------- UI
  // Grenze Gotisch for the logo and headings, Texturina for reading.
  const LOGO = '"Grenze Gotisch", Georgia, serif';
  const HEAD = '"Grenze Gotisch", Georgia, serif';
  const BODY = 'Texturina, Georgia, "Times New Roman", serif';
  // canvas text does not trigger font loading by itself
  if (document.fonts && document.fonts.load)
    for (const f of [LOGO, HEAD, BODY]) document.fonts.load('20px ' + f, 'Aaąćęłńóśźż').catch(() => {});
  const uiImg = new Image();
  uiImg.src = 'assets/ui.png'; // lit candle, spent candle, urn (tools/build_ui.py)
  const ready = im => im.complete && im.naturalWidth > 0;
  // raise together with ?v= in index.html at every release
  const VERSION = '0.9.25';
  const IOS_TAB = /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone;
  // ask the browser not to clear the saves when space runs low
  try { navigator.storage?.persist?.().catch(() => {}); } catch {}
  const GOLD = '#c99a5b';
  const BRONZE = '#7a4e30';

  function txt(s, x, y, size, col, align, alpha, font) {
    vctx.globalAlpha = alpha === undefined ? 1 : alpha;
    const px = font ? size : size * 1.22;
    vctx.font = px + 'px ' + (font || BODY);
    vctx.textAlign = align || 'center';
    vctx.textBaseline = 'middle';
    vctx.lineJoin = 'round';
    // an outline that grows with the letters, over a soft shadow, so text reads on any picture
    vctx.lineWidth = clamp(px * 0.16, 1.1, 3.4);
    vctx.strokeStyle = 'rgba(6,2,4,0.9)';
    vctx.shadowColor = 'rgba(0,0,0,0.7)';
    vctx.shadowBlur = 1.8 * K;
    vctx.strokeText(s, x, y);
    vctx.shadowColor = 'transparent';
    vctx.shadowBlur = 0;
    vctx.fillStyle = col || '#efe0c2';
    vctx.fillText(s, x, y);
    vctx.globalAlpha = 1;
  }
  const box = (x, y, w, h, col) => {
    vctx.fillStyle = col;
    vctx.fillRect(x, y, w, h);
  };
  function diamond(x, y, r, col) {
    vctx.fillStyle = col;
    vctx.beginPath();
    vctx.moveTo(x, y - r);
    vctx.lineTo(x + r, y);
    vctx.lineTo(x, y + r);
    vctx.lineTo(x - r, y);
    vctx.fill();
  }
  // horizontal band that fades out at both ends
  function fadeBand(x, y, w, h, rgb, a) {
    const gr = vctx.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, 'rgba(' + rgb + ',0)');
    gr.addColorStop(0.25, 'rgba(' + rgb + ',' + a + ')');
    gr.addColorStop(0.75, 'rgba(' + rgb + ',' + a + ')');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    vctx.fillStyle = gr;
    vctx.fillRect(x, y, w, h);
  }
  function frameRect(x, y, w, h, t, col) {
    box(x, y, w, t, col);
    box(x, y + h - t, w, t, col);
    box(x, y, t, h, col);
    box(x + w - t, y, t, h, col);
  }
  // Gromnica HD: painted interface elements, drawn in 480 × 270 world units.
  const painted = {};
  function loadDawnMenu(){
    try{
      if(JSON.parse(localStorage.getItem(SOURCE_KEY))?.finished)
        painted.dawn ||= painting(early(new Image()),'finale_swit','assets/epilog/swit.webp');
    }catch{}
  }
  loadDawnMenu();
  for(const name of ['czuwanie','tytul']){
    painting(painted[name]=early(new Image()),name,'assets/interfejs/'+name+'.webp');
  }
  for (const id of ['okucia','pokutnik','kapliczka']) {
    const img = painted[id] = id==='okucia'?early(new Image()):new Image();
    if(id==='pokutnik')img.src='assets/hd/rys_menu.webp';
    else slim(img,'assets/interfejs/'+id+'.png');
  }
  const fittings = {
    sun: [32,0,580,615], urn: [711,0,456,600],
    corner: [32,620,588,628], star: [630,604,620,636]
  };
  function jewel(id,x,y,w,alpha=1,flipX=1,flipY=1) {
    if (!ready(painted.okucia)) return;
    const [sx,sy,sw,sh] = fittings[id], h = w*sh/sw;
    vctx.save();
    vctx.globalAlpha *= alpha;
    vctx.translate(x,y);
    vctx.scale(flipX,flipY);
    vctx.drawImage(painted.okucia,sx,sy,sw,sh,-w/2,-h/2,w,h);
    vctx.restore();
  }
  function grad(y,h,cols) {
    const a=vctx.createLinearGradient(0,y,0,y+h);
    cols.forEach((c,i)=>a.addColorStop(i/(cols.length-1),c));
    return a;
  }
  function lettering(str,x,y,size,color='#f5dfb9',align='center',face=BODY,spacing=0,weight=400) {
    vctx.save();
    vctx.font=weight+' '+size+'px '+face;
    vctx.textAlign=align;
    vctx.textBaseline='middle';
    vctx.fillStyle=color;
    if(spacing) vctx.letterSpacing=spacing+'px';
    vctx.shadowColor='rgba(0,0,0,.92)';
    vctx.shadowBlur=1.6*K;
    vctx.shadowOffsetY=.7*K;
    vctx.fillText(str,x,y);
    vctx.restore();
  }
  const zones=[];
  // Menus are laid out on 480 units; page() centres them on a wider view.
  let pageX=0;
  function page(draw,x=UX){
    pageX=x;
    vctx.save();vctx.translate(x,0);
    draw();
    vctx.restore();
    pageX=0;
  }
  const dim=col=>box(-pageX,0,W,H,col);
  function area(x,y,w,h,choice,action='confirm'){
    zones.push({x:x+pageX,y,w,h,choice,action,state:game.state});
  }
  function targetAt(e){
    const r=view.getBoundingClientRect();
    const x=(e.clientX-r.left)*W/r.width, y=(e.clientY-r.top)*H/r.height;
    return zones.find(z=>z.state===game.state && x>=z.x && x<z.x+z.w && y>=z.y && y<z.y+z.h);
  }
  view.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const z=targetAt(e);
    view.style.cursor=z?'pointer':'default';
    if(z && z.choice!=null && z.action!=='inspect')game.menu=z.choice;
  });
  function chooseAt(e){
    if(e.button!==0)return;
    const z=targetAt(e);
    if(!z)return false;
    audioInit();
    if(z.choice!=null)game.menu=z.choice;
    queued[z.action]=true;
    view.style.cursor='default';
    return true;
  }
  view.addEventListener('pointerdown',chooseAt);
  function ornament(x,y,w,alpha=1) {
    vctx.save();vctx.globalAlpha=alpha;
    fadeBand(x-w/2,y-.25,w,.5,'219,164,89',.88);
    jewel('star',x,y,11);
    for(const dir of [-1,1])diamond(x+dir*9,y,1,'#cc9660');
    vctx.restore();
  }
  function panel(x,y,w,h) {
    vctx.save();
    vctx.shadowColor='#080204';vctx.shadowBlur=9*K;
    box(x,y,w,h,grad(y,h,['#172327','#0e1619','#0d0e12']));
    vctx.restore();
    if(ready(painted.czuwanie)){
      vctx.save();
      vctx.globalAlpha=.13;
      const z=zoomOf(painted.czuwanie);
      vctx.drawImage(painted.czuwanie,0,0,780*z,860*z,x,y,w,h);
      vctx.restore();
    }
    frameRect(x,y,w,h,.72,grad(y,h,['#f4cd84','#865c37','#be9056']));
    frameRect(x+3,y+3,w-6,h-6,.4,'#896535');
    for(const dy of [0,h]){
      diamond(x+w/2,y+dy,3,'#b88447');
      diamond(x+w/2,y+dy,1.8,'#2d1511');
    }
    for(const mx of [1,-1])for(const my of [1,-1])
      jewel('corner',x+(mx===1?10:w-10),y+(my===1?11:h-11),31,1,mx,my);
  }
  function selection(x,y,w,h) {
    fadeBand(x,y-h/2,w,h,'145,44,29',.78);
    for(const dir of [-1,1])fadeBand(x,y+dir*h/2,w,.42,'233,155,78',.72);
    titleGlow(x+9,y,10,.26);
    jewel('star',x+9,y,11);
  }
  function rail(x,y,w,h,hp,trail,bossBar=false) {
    const bevel=(xx,yy,ww,hh,fill)=>{
      vctx.fillStyle=fill;
      vctx.beginPath();
      vctx.moveTo(xx-hh*.55,yy+hh*.5);vctx.lineTo(xx,yy);vctx.lineTo(xx+ww,yy);
      vctx.lineTo(xx+ww+hh*.55,yy+hh*.5);vctx.lineTo(xx+ww,yy+hh);vctx.lineTo(xx,yy+hh);
      vctx.closePath();vctx.fill();
    };
    bevel(x-1,y-2.1,w+2,h+4.2,'#0c0506');
    bevel(x-.7,y-1.6,w+1.4,h+3.2,grad(y-1.6,h+3.2,['#f2c07c','#8a603c','#49261b','#dda864']));
    bevel(x,y-.8,w,h+1.6,'#11090d');
    box(x,y,w,h,'#31151b');
    if(trail>hp)box(x,y,w*trail,h,'#ecb477');
    const fill=clamp(hp,0,1)*w;
    box(x,y,fill,h,grad(y,h,bossBar?['#ffd591','#cd8032','#94421a','#582310']:['#fb7555','#ce3527','#a41a20','#570b18']));
    if(fill>.6)box(x+fill-.6,y,.6,h,'#ffd092');
    for(let i=1;i<4;i++)diamond(x+i*w/4,y-.9,.7,'#e1ad72');
    jewel('star',x+w+3,y+h/2,h+6);
    if(bossBar)jewel('star',x-3,y+h/2,h+6);
  }
  // Messages and spoken lines stand at the top of the view, clear of the fight:
  // under the phone's pause buttons, and under the boss's bar while it lives.
  const bannerShown = () => game.banner && game.state === 'play' && !gathering;
  function bannerTop() {
    const b = game.banner;
    if (castleRoom === 7 && player.y - game.camY < 95) return 175;
    const bossTop = game.bossActive && boss && boss.state !== 'dormant' && (touchMode || SALT || castleRoom === 5);
    const top = bossTop ? (touchMode ? 84 : 70) : touchMode ? 48 : 32;
    return top + (b.big ? 10 : 0);
  }
  // where a sign may start: below a message that is showing
  function signTop() {
    let y = touchMode ? 46 : 30;
    if (bannerShown()) {
      const b = game.banner;
      y = bannerTop() + (b.sub ? (b.title ? (b.big ? 36 : 30) : 0) + 16 : b.big ? 32 : 24);
    }
    return y;
  }
  // on a phone the hints and signs are read from further away: a size larger
  const txtK = () => touchMode ? 1.15 : 1;
  function prompt(key,label,x,y){
    const k=txtK();
    vctx.font=10*k+'px '+BODY;
    const kw=Math.max(14*k,vctx.measureText(key).width+8*k);
    const w=kw+vctx.measureText(label).width+17*k;
    x=clamp(x,safeL+w/2+3,W-safeR-w/2-3);
    const left=x-w/2;
    fadeBand(left-16,y-10*k,w+32,20*k,'6,13,16',.96);
    for(const dy of [-10,10])fadeBand(left-10,y+dy*k,w+20,.4,'222,168,103',.94);
    box(left+3,y-6*k,kw,12*k,'#172428');
    frameRect(left+3,y-6*k,kw,12*k,.55,'#d7a262');
    lettering(key,left+3+kw/2,y,9.3*k,'#ffdea2');
    lettering(label,left+kw+9*k,y,10*k,'#ffe7bd','left');
    area(left,y-11*k,w,22*k,null,'interact');
  }
  function drawStamina(p){
    const x=33,y=23,h=3.6,w=maxStamina()*.72,fill=p.stamina*.72;
    const warn=p.staminaFlash>0,low=p.stamina<COST.light[0];
    box(x-1,y-1.6,w+2,h+3.2,'#10090b');
    box(x,y-1,w,h+2,grad(y-1,h+2,['#edbd73','#58361e','#b58348']));
    box(x,y-.45,w,h+.9,warn?'#a43d22':'#191912');
    box(x,y,fill,h,grad(y,h,low||warn?['#ffcc7a','#d87032','#8c3818']:['#d8f6cd','#70c1a8','#23675f']));
    if(fill>.6)box(x+fill-.6,y,.6,h,'#fff2bb');
    for(let n=COST.heavy;n<maxStamina()-3;n+=COST.heavy){
      const mark=x+n*.72;
      box(mark-.35,y,.7,h,'#281909ad');
      diamond(mark,y-.4,1,'#e1ad72');
    }
    jewel('star',x+w+1,y+h/2,9);
  }
  function drawHUD(){
    const p=player,mh=maxHp(),n=maxFlasks();
    const w=84+.28*(mh-100);
    const shadow=vctx.createLinearGradient(0,0,0,50);
    shadow.addColorStop(0,'#060b10ce');shadow.addColorStop(1,'#060b1000');
    box(0,0,W,50,shadow);
    vctx.save();vctx.translate(safeL,0);
    rail(33,12,w,6.6,p.hp/mh,p.hpTrail/mh);
    drawStamina(p);
    jewel('sun',20,19,30);
    if(p.flasks){
      titleGlow(20,19,12,.32+.06*Math.sin(game.t*4));
      vctx.fillStyle=grad(12,13,['#ff8b38','#ffc35b','#fff5ba']);
      vctx.beginPath();
      vctx.moveTo(20,25);
      vctx.bezierCurveTo(13,22,20,16,20+Math.sin(game.t*5)*.8,12);
      vctx.bezierCurveTo(24,18,25,23,20,25);vctx.fill();
    }
    lettering(Math.ceil(Math.max(0,p.hp))+' / '+mh,44+w,15,10,'#fff0cc','left');
    for(let i=0;i<n;i++){
      const lit=i<p.flasks,x=40+i*10;
      if(lit)titleGlow(x,32,7,.55+.13*Math.sin(game.t*6+i));
      if(hdReady)prop(vctx,lit?'gromnica1':'gromnica0',x,45,16);
      else if(ready(uiImg))vctx.drawImage(uiImg,lit?0:7,0,7,24,x-3,30,6,14);
    }
    if(p.curse>0)lettering('Klątwa  '+Math.ceil(p.curse)+' s',44+n*10,36,9,'#ebb2ff','left');
    vctx.restore();
    vctx.save();vctx.translate(W-480-safeR,0);
    const ash=save.ash.toLocaleString('pl-PL');
    vctx.font='14px '+BODY;
    const width=Math.max(54,vctx.measureText(ash).width+44);
    const left=477-width;
    fadeBand(left-12,5,width+24,22,'6,13,16',.85);
    for(const yy of [5,27])fadeBand(left-8,yy,width+16,.55,'217,164,94',.88);
    diamond(left+2,16,1.5,'#c59857');
    lettering(ash,446,16,14,'#ffebc5','right');
    jewel('urn',461,16,15);
    vctx.restore();
    page(drawFight);
  }
  // the names above a gathering or a boss
  function drawFight(){
    if(gathering){
      const a=gathering,y=touchMode?47:22;
      fadeBand(149,y-14,182,32,'10,3,6',.82);
      lettering(a.name,240,y-3,14.5,'#ffdea4','center',HEAD);
      const total=a.waves[0].length+a.waves[1].length;
      const remaining=a.leftAlive+(a.wave===0?a.waves[1].length:0);
      const gap=total*5+2;
      fadeBand(180,y+8,60-gap,.6,'211,150,82',.92);
      fadeBand(240+gap,y+8,60-gap,.6,'211,150,82',.92);
      for(let i=0;i<total;i++){
        const x=240+(i-(total-1)/2)*10;
        diamond(x,y+8,3.2,'#ac804d');
        diamond(x,y+8,2.4,i<remaining?'#ffd992':'#28151b');
      }
    }
    if(game.bossActive && boss && boss.state!=='dormant'){
      const upper=SALT||castleRoom===5;
      const y=touchMode?59:upper?36:252, len=touchMode?178:upper?151:233;
      fadeBand(upper&&!touchMode?164:72,y-24,upper&&!touchMode?168:336,32,'10,3,6',.72);
      lettering(SOURCE?'Odbicie Kata':TATRY?'Opętany Gazda':HIGH?'Pani Połonin, ta, której wiatr niesie imię':WOOD?'Leszy, który niesie dzwon':SALT?'Słona Wdowa':'Strzyga, ta o dwóch duszach',240,y-11,14,'#ffe1ac','center',HEAD);
      rail(240-len/2,y,len,4.6,boss.hp/boss.maxHp,0,true);
    }
  }

  const waxPageSize=5;
  const memoryPages=n=>1+Math.ceil((n-ECHOES.length)/waxPageSize);
  const memoryPage=i=>i<ECHOES.length?0:1+Math.floor((i-ECHOES.length)/waxPageSize);
  const waxKeys=['firstFlame','secondFlame','thirdFlame','fourthFlame','fifthFlame','sixthFlame','seventhFlame','eighthFlame','ninthFlame','tenthFlame'];
  const waxNames=['I   Płomień','II   Dom','III   Maciej','IV   Pęknięta pieczęć','V   Pierwsze litery','VI   List','VII   Oczami Macieja','VIII   Twarz szeptuchy','IX   Własną ręką','X   Oddech'];
  // What the Kat knows after each bell: names with their roles, for a player who lost the thread.
  const waxKnow=['Płomień w moim lampionie należy do kogoś innego.','Miałem żonę i syna. Obiecałem, że go nie oddam.',
    'Maciej, węglarz. Mój jedyny przyjaciel. Wyrzeźbił mi maskę.','Za pożar klasztoru oskarżono mojego syna.',
    'Uczyłem syna pisać. Prowadziłem jego rękę.','Matka Macieja czeka w oknie na jego gromnicę.',
    'Maciej wiedział, co zrobiłem. Zapytał tylko o syna.','Szeptucha zabrała mi pamięć. Syn nie wrócił do domu.',
    'To ja dopisałem imię Macieja do wyroku.','Przełożony zatrzymał śmierć, żeby nie stracić bliskiej osoby.'];
  const waxList=()=>waxKeys.map((key,i)=>save[key]&&i+1).filter(Boolean);
  let waxScene;
  // Widzenia na szlaku nie zmieniają kolejności wspomnień po dzwonach.
  function openVision(vision){
    const img=painting(new Image(),vision,'assets/wosk/'+vision+'.webp');
    waxScene={vision,img,t:0};
    game.state='wax';
  }
  function fadeMemoryEdges(){
    if(UX<=0)return;
    for(const dir of [1,-1]){
      const x=dir>0?UX:UX+480;
      const edge=vctx.createLinearGradient(x,0,x+dir*26,0);
      edge.addColorStop(0,'#100d10');edge.addColorStop(1,'rgba(16,13,16,0)');
      box(Math.min(x,x+dir*26),0,26,H,edge);
    }
  }
  function drawVision({vision,img,t}){
    const lake=vision==='szafot';
    box(0,0,W,H,UX>0?'#100d10':'#08080b');
    if(img.naturalWidth){
      vctx.globalAlpha=Math.min(1,t*2);
      vctx.drawImage(img,UX,0,480,H);
      vctx.globalAlpha=1;
    }
    fadeMemoryEdges();
    const line=lake?'Na szafocie stałem sam.':save.sealFound?
      'Złożyłem obie połowy. To ten dzwon.':'Ten sam dzwon odciśnięto w wosku.';
    lettering(line,W/2,231,13,'#ffe2ac','center',HEAD);
    const action=lake?'Odejdź od brzegu':'Wróć na rynek';
    lettering((byTouch()?'Dotknij ekranu':sceneKey())+'  ·  '+action,W/2,252,9,'#eed5b2');
    area(0,0,W,H,null,'interact');
  }
  function returnFromDiablak(){
    const {hp,flasks}=player;
    save.eighthFlame=true;
    save.ash+=1200;
    writeSave();
    startRun(false);
    enemies=enemies.filter(e=>e.x<440*TS||e.x>=471*TS);
    player.x=454*TS;
    player.y=surfaceRow(454)*TS-PH;
    player.lastSafe={x:player.x,y:player.y};
    player.hp=player.hpTrail=hp;
    player.flasks=flasks;
    snapCamera();
  }
  function openWax(id,replay=false,after=null){
    if(id===9){
      const art=n=>painting(new Image(),n,'assets/wosk/'+n+'.webp');
      waxScene={id,replay,after,step:0,t:0,ink:0,idle:0,monk:art('mnich'),paper:art('wyrok_pisanie'),quill:art('pioro'),scratch:0,
        name:art('maciej_podpis'),gift:art('prosba'),river:hills.szlak7||painting(new Image(),'szlak7','assets/zrodlo/szlak7.webp')};
      game.state='wax';return;
    }
    const home=id===2;
    const img=id===10?painting(new Image(),'poslanie','assets/wosk/poslanie.webp'):id===8?painting(new Image(),'szeptucha','assets/wosk/szeptucha.webp'):
      id===7?painting(new Image(),'szafot_maciej','assets/wosk/szafot_maciej.webp'):
      (id===5||id===6)?painting(new Image(),'wosk'+id,'assets/jura/'+(id===5?'pismo':'list')+'.webp'):id===4?painting(new Image(),'mnich','assets/wosk/mnich.webp'):
      id===3?painting(new Image(),'ognisko','assets/wosk/ognisko.webp'):
      home?painting(new Image(),'domKata','assets/wosk/dom.webp'):
      castleArt?.memory()||painting(new Image(),'lancut_plomien','assets/lancut/plomien.webp');
    const stool=home?painting(new Image(),'stolek','assets/wosk/stolek.webp'):null;
    waxScene={id,home,img,stool,replay,after,t:0,done:false,slide:0,light:0,water:home?1:0,rings:[]};
    if(id===8){
      waxScene.detail=painting(new Image(),'szeptucha_twarz','assets/wosk/szeptucha_twarz.webp');
      waxScene.reveal=0;
      waxScene.line=-1;
    }
    if(id===5||id===6){
      const name=id===5?'jakub':'list_otwarty';
      waxScene.detail=painting(new Image(),name,'assets/jura/'+name+'.webp');
      waxScene.reveal=0;
    }
    if(id===1)waxScene.sheltered=painting(new Image(),'osloniety','assets/wosk/osloniety.webp');
    if(id===3){
      waxScene.mask=painting(new Image(),'maskaMacieja','assets/wosk/maska.webp');
      waxScene.oak=painting(new Image(),'maciej','assets/wosk/maciej.webp');
      waxScene.oakAlpha=0;
      waxScene.frame=0;
      waxScene.lift=0;
    }
    if(id===4){
      waxScene.lift=waxScene.words=waxScene.fade=0;
      noise(.42,.12,620,'lowpass');
    }
    game.state='wax';
  }
  function stepVerdict(s,dt){
    const next=()=>{s.step++;s.t=0};
    switch(s.step){
      case 0:
        if(!ready(s.monk))s.t=0;
        else if(s.t>=4)next();
        break;
      case 1:
      case 2:
        if(!ready(s.paper)||!ready(s.name)||!ready(s.quill))return;
        s.writing=holding();
        if(!s.writing){s.idle+=dt;return}
        s.scratch+=dt;
        if(s.scratch>=.16){
          s.scratch-=.16;
          noise(.07,.035,2600,'bandpass');
        }
        if(s.step===1)s.step=2; // Ten sam kadr, więc odsłanianie trwa dalej.
        s.idle=0;s.ink+=dt;
        if(s.ink>=6-1e-8){s.ink=6;next()}
        break;
      case 3:
        s.writing=holding();
        if(s.t>=3){sfx.bell();next()}
        break;
      case 4:
        if(!ready(s.gift))s.t=0;
        else if(s.t>=6.4)next();
        break;
      case 5:
        if(!ready(s.river))s.t=0;
        else if(s.t>=4)next();
        break;
      case 6:
        if(s.t<3.5)return;
        if(!s.replay){save.ninthFlame=true;writeSave()}
        waxScene=null;
        game.state=s.replay?'memories':'ending';game.endT=0;
        break;
    }
  }
  function stepWax(dt,act,back){
    const s=waxScene;
    s.t+=dt;
    if(s.vision){
      if(s.t>.3&&(act||back)){
        if(s.vision==='klasztor'){
          save.verdict=true;writeSave();leaveEcho();
        }else game.state='play';
        waxScene=null;
      }
      return;
    }
    if(s.replay&&back){waxScene=null;game.state='memories';return}
    if(s.id===10){
      if(!s.done){
        if(act&&ready(s.img)){s.done=true;s.t=0}
        return;
      }
      if(s.t>=1.5&&!s.breath){s.breath=true;noise(1.4,.05,700,'bandpass')}
      if(s.t>=2.9+3*3.4){
        waxScene=null;
        if(!s.replay){save.tenthFlame=true;writeSave()}
        if(s.after)return s.after();
        game.state='memories';
      }
      return;
    }
    if(s.id===9)return stepVerdict(s,dt);
    if(s.id===3&&!s.done&&s.t>=.55&&!s.laughed){
      s.laughed=true;
      campLaugh();
    }
    if(!s.done&&s.t>.3&&act){
      s.done=true;
      s.t=0;
      if(s.id===3){
        noise(.42,.095,840,'bandpass');
        tone(294,1.8,'triangle',.046);
      }else if(s.id===4){
        noise(1.3,.09,340,'lowpass');
        tone(147,2.4,'sine',.075,.75);
      }else if(s.home){
        noise(.48,.13,420,'lowpass');
        for(const delay of [.73,.99,1.26]){
          tone(114,.19,'sine',.22,.55,delay);
          noise(.09,.17,750,'lowpass',delay);
        }
      }else if(s.id!==7)tone(440,1.8,'sine',.09);
      if(!s.replay&&!s.after){
        save[waxKeys[s.id-1]]=true;
        writeSave();
      }
    }
    s.light=Math.min(1,s.t*2);
    if(s.home){
      s.water=s.done?clamp((s.t-5.8),0,1):Math.max(0,1-s.t/1.35);
      s.words=clamp((s.t-1.45)*3,0,1);
      s.rings.length=0;
      if(s.water>0)for(let i=0;i<9;i++){
        const r=(s.t*.61+i*.38)%1;
        s.rings.push({x:W/2+Math.sin(i*12)*190,y:90+i*21,r:r*121,a:(1-r)*s.water});
      }
    }
    if(!s.done)return;
    if(s.id===8){
      if(!ready(s.detail)){s.t=0;return}
      s.reveal=Math.min(1,s.t/1.6);
      s.line=s.t<1.6?-1:s.t<4.8?0:s.t<8?1:2;
      if(s.t<12)return;
    }
    if(s.id===7){
      const k=Math.min(1,s.t/3.4);
      s.lift=k*k*(3-2*k);
      s.line=Math.floor((s.t-3.4)/2.4);
      if(s.t>=10.6&&!s.black){s.black=true;sfx.bell()}
      if(s.t<12.6)return;
    }
    if(s.id===5||s.id===6){
      if(s.detail.naturalWidth){
        const progress=clamp(s.t/(s.id===5?2.7:1.15),0,1);
        s.reveal=s.id===5?progress:progress*progress*(3-2*progress);
      }
      if(s.t<(s.id===5?5:10))return;
    }
    if(s.id===4){
      const gaze=clamp(s.t/1.85,0,1);
      s.lift=gaze*gaze*(3-2*gaze);
      s.words=clamp((s.t-1.85)*2,0,1);
      s.fade=clamp((s.t-6.2)*1.25,0,1);
      if(s.t<7.1)return;
    }
    if(s.id===3){
      s.lift=clamp(s.t*2.6,0,1);
      s.frame=s.t<.8?0:s.t<1.02?1:s.t<1.22?2:3;
      s.oakAlpha=clamp((s.t-4.9)/1.15,0,1);
      s.words=clamp((s.t-6)*2,0,1);
      s.echo=clamp((s.t-4.9)*2,0,1)*clamp((7.9-s.t)*2,0,1);
      if(s.t<12)return;
    }
    const p=Math.min(1,s.t/.65);
    s.slide=p*p*(3-2*p);
    if(s.t>(s.home?6.8:3)){
      waxScene=null;
      if(!s.replay&&s.after)return s.after();
      game.state=s.replay?'memories':'ending';
      game.endT=0;
    }
  }
  // A short voiced breath in three pulses, shaped by the vowel resonances.
  function campLaugh(){
    if(!AC)return;
    for(const [delay,hz] of [[0,184],[.21,166],[.41,134]]){
      const start=AC.currentTime+delay,voice=AC.createOscillator(),breath=AC.createGain();
      voice.type='sawtooth';
      voice.frequency.setValueAtTime(hz,start);
      voice.frequency.exponentialRampToValueAtTime(hz*.63,start+.15);
      breath.gain.setValueAtTime(0,start);
      breath.gain.linearRampToValueAtTime(.065,start+.035);
      breath.gain.exponentialRampToValueAtTime(.0001,start+.18);
      for(const hz of [690,1120,2470]){
        const vowel=AC.createBiquadFilter();
        vowel.type='bandpass';vowel.frequency.value=hz;vowel.Q.value=5;
        voice.connect(vowel).connect(breath);
      }
      breath.connect(sfxBus);voice.start(start);voice.stop(start+.19);
      noise(.13,.035,900,'bandpass',delay);
    }
  }
  function drawMaciej(s){
    const x=W/2;
    if(!s.done){
      area(0,0,W,H,null,'interact');
      fadeBand(0,215,W,55,'12,5,3',.93);
      txt('III   ·   Pamięć wosku',x,18,11,'#edd3a1');
      txt(byTouch()?'Dotknij maski, żeby ją obrócić':sceneKey()+'   ·   Obróć maskę w dłoniach',x,242,12,'#ffebc5','center',s.light);
      return;
    }
    box(0,0,W,H,'rgba(9,4,2,'+s.lift*.81+')');
    if(s.mask.naturalWidth){
      const w=s.mask.naturalWidth/2,h=s.mask.naturalHeight/2;
      vctx.drawImage(s.mask,s.frame%2*w,Math.floor(s.frame/2)*h,w,h,x-116,H-220*s.lift,232,232);
    }
    txt('Maciej, węglarz · jedyny przyjaciel Kata',x,14,10,'#edbb79','center',s.light);
    txt('„W Łańcucie widziałem takiego rysia. Na starym portrecie”.',x,34,11,'#fff0cc','center',s.light);
    txt('To on wyrzeźbił maskę, którą nosisz.',x,51,10,'#f3d9b4','center',s.light*(1-s.oakAlpha));
    if(s.oakAlpha>0){
      vctx.globalAlpha=s.oakAlpha;
      if(s.oak.naturalWidth)vctx.drawImage(s.oak,UX,0,480,H);
      else box(0,0,W,H,'#0c1012');
      vctx.globalAlpha=1;
      fadeMemoryEdges();
      txt('„…oddaj matce…”',x,30,13,'#ffe5ab','center',s.echo);
      fadeBand(0,204,W,66,'3,9,10',s.oakAlpha*.89);
      txt('Na tym dębie Kat wyciął imię niewinnego.',x,224,12,'#ffe5ab','center',s.words);
      txt('Od tamtej nocy każdy liść nosi jego rysy.',x,245,11,'#efdeca','center',s.words);
    }
  }
  function drawMonk(s){
    const x=W/2,w=Math.min(W,560),h=w*1.5;
    if(s.img.naturalWidth)vctx.drawImage(s.img,(W-w)/2,(H-h)*(1-s.lift),w,h);
    if(!s.done){
      area(0,0,W,H,null,'interact');
      fadeBand(0,0,W,69,'10,5,4',.85);
      txt('IV   ·   Pęknięta pieczęć',x,14,11,'#edd3a1');
      txt('Spłonął klasztor. Zniknęła relikwia. Potrzebowali winnego.',x,34,12,'#ffebc5');
      txt('Oskarżyli syna Kata. Ścięto Macieja.',x,51,10,'#f3d9b4');
      fadeBand(0,232,W,38,'10,5,4',.86);
      txt(byTouch()?'Dotknij pieczęci, by podnieść wzrok':sceneKey()+'   ·   Podnieś wzrok',x,250,12,'#ffebc5','center',s.light);
    }else if(s.words){
      fadeBand(0,206,W,64,'5,4,7',.87*s.words);
      txt('Przełożony klasztoru',x,217,10,'#edbb79','center',s.words);
      txt('„Jakubie. Przychodzę w sprawie twojego syna”.',x,239,14,'#ffebc5','center',s.words);
      box(0,0,W,H,'rgba(0,0,0,'+s.fade+')');
    }
  }
  function drawVerdict(s){
    const stage=s.step;
    const img=stage===0?s.monk:stage<=3?s.paper:stage===4?s.gift:s.river;
    if(!ready(img))return;
    if(stage===0)vctx.drawImage(img,0,0,W,W*1.5);
    else vctx.drawImage(img,UX,0,480,H);
    let line='';
    if(stage===0)line='Jedno imię, Jakubie. Tyle kosztuje życie twojego dziecka.';
    else if(stage<=3){
      if(s.ink>0){
        const f=s.ink/6;
        vctx.drawImage(s.name,0,0,s.name.naturalWidth*f,s.name.naturalHeight,UX+188,149,84*f,22);
      }
      if(ready(s.quill)&&(stage!==3||s.t<.5)){
        vctx.save();
        if(stage===3)vctx.globalAlpha=1-s.t/.5;
        vctx.drawImage(s.quill,UX+188+84*s.ink/6,163-62-(s.writing?0:4),62,62);
        vctx.restore();
      }
      if(stage===1||stage===2&&s.idle>=2)line=byTouch()?'Przytrzymaj palec  ·  Pisz':'Przytrzymaj '+sceneKey()+'  ·  Pisz';
    }else if(stage===4)line=s.t<3.2?'Jakubie… oddaj matce moją gromnicę.':'Będzie czekała w oknie.';
    else if(stage===5)line='To ja dopisałem jego imię.';
    else{
      const glow=vctx.createRadialGradient(W/2,H/2,0,W/2,H/2,120);
      glow.addColorStop(0,'rgba(255,209,127,.86)');
      glow.addColorStop(.4,'rgba(255,162,63,.37)');
      glow.addColorStop(1,'rgba(255,144,36,0)');
      vctx.save();vctx.globalAlpha=Math.min(1,s.t/1.2);
      box(UX,0,480,H,glow);vctx.restore();
      line='Jakubie… ona wciąż czeka.';
    }
    if(stage!==0)fadeMemoryEdges();
    if((stage<=2||stage===4||stage===5)&&s.t<.5)
      box(0,0,W,H,'rgba(0,0,0,'+(1-2*s.t)+')');
    if(line){
      fadeBand(0,224,W,46,'5,4,7',.9);
      lettering(line,W/2,246,13);
    }
  }
  function drawWax(){
    if(waxScene.vision)return drawVision(waxScene);
    const {home,img,stool,done,slide,light,water,rings,words}=waxScene;
    const w=home||waxScene.id===3?480:W,h=w*9/16;
    box(0,0,W,H,'#100d10');
    if(waxScene.id===10){
      if(ready(img))vctx.drawImage(img,UX,0,480,H);
      fadeMemoryEdges();
      if(!done)area(0,0,W,H,null,'interact');
      const line=done?breathLines[Math.floor((waxScene.t-2.9)/3.4)]:
        sceneKey()+'  ·  Przyłóż dłoń do ust';
      if(line)nawiaLine(line);
      return;
    }
    if(waxScene.id===9)return drawVerdict(waxScene);
    if(waxScene.id===8){
      const {detail,reveal,line}=waxScene;
      if(ready(img))vctx.drawImage(img,UX,0,480,H);
      if(reveal>0){
        vctx.save();vctx.globalAlpha=reveal;
        vctx.drawImage(detail,UX,0,480,H);vctx.restore();
      }
      if(!done)area(0,0,W,H,null,'interact');
      fadeMemoryEdges();
      if(!done||line>=0){
        const lines=[save.unmasked?'Przyniosłeś mi ich wszystkich, Jakubie. W wosku.':'Przyniosłeś mi ich wszystkich, Mrokowidzie. W wosku.',
          'Zabrałam ból. Pamięć poszła za nim.','Twój syn nigdy nie wrócił do domu.'];
        fadeBand(0,224,W,46,'5,4,7',.9);
        lettering(done?lines[line]:sceneKey()+'  ·  Unieś gromnicę',W/2,246,13);
      }
      return;
    }
    if(waxScene.id===7){
      const s=waxScene;
      box(0,0,W,H,'#000');
      if(s.black)return;
      const height=W*1.5;
      if(ready(img))vctx.drawImage(img,0,(H-height)*(1-(s.lift||0)),W,height);
      if(!done)area(0,0,W,H,null,'interact');
      if(!done||s.line>=0){
        fadeBand(0,225,W,45,'5,4,7',.88);
        lettering(done?['Uratowałeś go?','Tak.','To dobrze.'][s.line]:sceneKey()+'  ·  Spójrz w górę',W/2,247,13);
      }
      return;
    }
    if(waxScene.id===5||waxScene.id===6){
      const {id,t}=waxScene,letter=id===6;
      if(img.naturalWidth)vctx.drawImage(img,UX,0,480,H);
      if(!done)area(0,0,W,H,null,'interact');
      const {detail,reveal}=waxScene;
      if(done&&reveal>0){
        vctx.save();
        if(letter){
          vctx.globalAlpha=reveal;
          vctx.drawImage(detail,UX,0,480,H);
        }else{
          // Haczyk k zachodzi nad u, a daszek J nad a. Rozdziel obie wysokości.
          const i=Math.min(4,Math.floor(reveal*5)),part=Math.min(1,(reveal*5-i)*1.22);
          const edge=xs=>xs[i]+(xs[i+1]-xs[i])*part;
          vctx.translate(UX+308,190);vctx.rotate(-.07);vctx.scale(111/2172,111/2172);
          vctx.beginPath();
          vctx.rect(0,0,edge([0,543,901,1460,1760,2172]),290);
          vctx.rect(0,290,edge([0,415,901,1280,1760,2172]),434);
          vctx.clip();
          vctx.drawImage(detail,0,0,2172,724);
        }
        vctx.restore();
      }
      fadeMemoryEdges();
      const line=!done?sceneKey()+(letter?'  ·  Rozprostuj list od matki Macieja':'  ·  Poprowadź rękę syna'):
        !letter?'„Imię ojca. Jeszcze raz, synku. Teraz sam”.':
        t<3?'„Wieczorem siadam w oknie.':t<6?'Stąd pierwsza zobaczę, jak wracasz.':'Posyłam ci gromnicę. Przynieś ją z powrotem”.';
      fadeBand(UX+34,230,412,38,'7,4,4',.94);
      lettering(line,W/2,247,13,'#ffe7bd','center',HEAD);
      return;
    }
    if(waxScene.id===4)return drawMonk(waxScene);
    if(img?.naturalWidth)vctx.drawImage(img,(W-w)/2,(H-h)/2,w,h);
    if(done&&waxScene.sheltered?.naturalWidth){
      vctx.globalAlpha=slide;
      vctx.drawImage(waxScene.sheltered,(W-w)/2,(H-h)/2,w,h);
      vctx.globalAlpha=1;
    }
    if(w===480)fadeMemoryEdges();
    if(waxScene.id===3)return drawMaciej(waxScene);
    if(!done)area(0,0,W,H,null,'interact');
    if(home){
      const x=UX+w*(.635-.144*slide),size=w*.143;
      vctx.fillStyle='rgba(12,5,0,.7)';
      vctx.beginPath();vctx.ellipse(x,H-13,size*.61,8,0,0,Math.PI*2);vctx.fill();
      if(stool.naturalWidth)vctx.drawImage(stool,x-size/2,H-size-6,size,size);
      if(water>0){
        box(0,0,W,H,'rgba(9,31,43,'+water*.92+')');
        vctx.save();
        vctx.lineWidth=.85;
        for(const ring of rings){
          vctx.strokeStyle='rgba(163,222,230,'+ring.a+')';
          vctx.beginPath();
          vctx.ellipse(ring.x,ring.y,ring.r,ring.r*.19,0,0,Math.PI*2);
          vctx.stroke();
        }
        vctx.restore();
      }
      fadeBand(0,0,W,68,'13,6,3',.85);
      txt('II   ·   Pamięć wosku   ·   Dom Kata',W/2,16,10,'#edd3a1');
      if(!done)txt(byTouch()?'Dotknij stołeczka':sceneKey()+'   ·   Przysuń stołeczek',W/2,39,13,'#ffebc5','center',light);
      else if(words){
        txt('„Obiecaj mi, że nie pozwolisz im zabrać naszego syna”.',W/2,39,13,'#ffebc5','center',words*(1-water));
        txt('Żona Kata w noc po pożarze klasztoru.',W/2,56,9,'#f3d9b4','center',words*(1-water));
      }
      return;
    }
    if(done){
      const light=vctx.createRadialGradient(W*.45,H*.51,0,W*.45,H*.51,116);
      light.addColorStop(0,'rgba(255,201,101,.48)');
      light.addColorStop(1,'rgba(255,142,40,0)');
      vctx.globalAlpha=waxScene.light;
      box(0,0,W,H,light);
      vctx.globalAlpha=1;
    }
    fadeBand(0,198,W,72,'10,3,6',.81);
    txt('I   ·   Pamięć wosku',W/2,27,11,'#edd3a1');
    txt(done?'„…oddaj matce…”':byTouch()?'Dotknij płomienia':sceneKey()+'   ·   Osłoń płomień',W/2,231,done?17:12,'#ffebc5','center',light);
  }
  function drawUI(cx, cy) {
    zones.length=0;
    vctx.imageSmoothingEnabled=true;
    vctx.imageSmoothingQuality='high';
    if(touchMode){
      const mode=(echoRoom?.nawia===5||echoRoom?.nawia===9)&&game.state==='play'?'izba':
        echoRoom?.nawia===7&&game.state==='play'?'wax':echoRoom?.nawia&&game.state==='play'?'nawia':game.state==='waking'||game.state==='sourceWhite'?'wax':['pause','settings','shrine','relics','penance','memories','story','ostap','castleChoice'].includes(game.state)?'direct':game.state;
      if(touchUI.dataset.surface!==mode)touchUI.dataset.surface=mode;
      touchUI.classList.toggle('eighth-bell',!!(mode==='play'&&echoRoom?.cfg?.bell&&!echoRoom.duel.hp));
    }
    if (game.state === 'title') {
      drawTitle();
      return;
    }
    if(echoRoom?.nawia===5&&game.state!=='wax'){
      const r=echoRoom;
      box(0,0,W,H,'#100d10');
      nawiaArt.draw(r,UX,0,0,vctx);
      fadeMemoryEdges();
      if(game.state==='play'){
        if(r.flash>0)box(0,0,W,H,'rgba(215,246,255,'+r.flash/.4+')');
        if(r.talk||(!r.seated&&r.t>=1)){
          nawiaLine(r.talk?wifeLines[r.talk-1]:sceneKey()+'  ·  Usiądź przy niej');
          area(0,0,W,H,null,'interact');
        }
        return;
      }
    }
    if(echoRoom?.nawia===9){
      const r=echoRoom;
      box(0,0,W,H,'#100d10');
      nawiaArt.draw(r,UX,0,0,vctx);
      fadeMemoryEdges();
      if(game.state==='play'){
        if(r.finale)return drawFinale(r);
        if(r.ready&&r.blend===1&&r.picture<4&&r.quiet<=0){
          if(r.line<0)nawiaLine(sceneKey()+'  ·  '+cottageGestures[r.picture-1]);
          else nawiaLine(cottageLines[r.line],r.line%2?'#f3d9b4':'#ffebc5');
          area(0,0,W,H,null,'interact');
        }
        return;
      }
    }
    if(echoRoom?.nawia===7){
      const r=echoRoom;
      box(0,0,W,H,'#000');
      if(r.nawia===7){
        nawiaArt.draw(r,UX,0,0,vctx);
        if(r.stage!==7)fadeMemoryEdges();
        if(r.stage===0)nawiaLine((byTouch()?'Przytrzymaj palec':'Przytrzymaj '+sceneKey())+'  ·  Weź syna za rękę');
        if(r.stage===2)nawiaLine('Tato, teraz już sam umiem.');
        if(r.stage===3||r.stage===4)nawiaLine('Puść dłoń');
      }
      if(game.state==='play')return;
    }
    if(game.state==='sourceWhite')return box(0,0,W,H,'#fff');
    if(game.state==='waking')return drawWake();
    if(game.state==='wax')return drawWax();
    // Combat numbers go under signs and prompts, so a hint never hides behind them.
    for (const f of floaters) txt(f.text, f.x - cx, f.y - cy - f.t * 16, 7.5, f.col, 'center', clamp(1.6 - f.t, 0, 1));
    // signs and prompts in the world
    const toSign = s => Math.abs(pcx() - (s.tx * TS + 8));
    const sign = SIGNS.reduce((a, b) => (toSign(b) < toSign(a) ? b : a)); // only the nearest one speaks
    for (const s of game.state === 'play'&&!gathering&&!echoRoom ? [sign] : []) {
      if(SOURCE&&s.tx===875&&!save.ninthFlame)continue;
      const wx = s.tx * TS + 8;
      const wy = surfaceRow(s.tx) * TS - 28;
      const d = toSign(s);
      if (d > 70 || (WOOD&&Math.abs(player.y+PH-wy-28)>60) || nearShrine() || (SALT&&s.tx===201&&openGrille()) || (SALT&&Math.abs(player.y+PH-wy-28)>60)) continue;
      const a = clamp((70 - d) / 30, 0, 1);
      const lines = (padKind ? s.pad?.() : touchMode && s.touch) || s.lines;
      const k = txtK(), lh = 11 * k;
      vctx.font = 8.6 * k + 'px ' + BODY;
      const w = Math.max(...lines.map(l => vctx.measureText(l).width)) + 70;
      const x = W / 2;
      const y = signTop() + 8;
      vctx.globalAlpha = a;
      fadeBand(x - w / 2, y - 9, w, lines.length * lh + 7, '8,2,5', 0.5);
      fadeBand(x - w / 2, y - 9, w, 0.6, '201,154,91', 0.6);
      fadeBand(x - w / 2, y - 2 + lines.length * lh, w, 0.6, '201,154,91', 0.6);
      lines.forEach((l, i) => txt(l, x, y + i * lh, 7.05 * k, i ? '#cdb898' : '#f4e2bd', 'center', a));
    }
    const victim=game.state==='play' && player.stamina+1e-8>=COST.heavy && executionTarget(player);
    if(echoRoom?.nawia&&game.state==='play'){
      const r=echoRoom,t=r.t;
      if(r.flash>0)box(0,0,W,H,'rgba(215,246,255,'+r.flash/.4+')');
      if(r.nawia===8&&atLastDoor(r))prompt(walkKey(),'Zapukaj',310+UX,132);
      if(r.nawia===6){
        const key=walkKey();
        if(r.maciej&&r.maciej<3)nawiaLine('Ona cię pozna. Po świetle.');
        else if(r.maciej&&pcx()>=344)prompt(key,'Wejdź na pomost',352+UX,94);
        else if(r.asked&&r.lit<8&&!r.raised){
          if(!r.lit)nawiaLine('Ilu ich tam niesiesz?');
          prompt(key,'Unieś gromnicę',pcx()+UX,125);
        }
      }
      if(r.wrong)lettering('Nie tędy, Jakubie.',W/2,64,15);
      else if(mirrorAt(r)>=0)prompt(walkKey(),r.raised?'Wejdź':'Unieś gromnicę',pcx()+UX,65);
      if(r.nawia===1&&t<4){
        const a=clamp(Math.min(t*2,(4-t)*2),0,1);
        txt('Nawia',W/2,88,42,'#f4d9a2','center',a,HEAD);
        ornament(W/2,111,220,a);
        txt('Rozdział X',W/2,124,9,'#d6c2a4','center',a);
      }
    }else if(echoRoom && game.state==='play')page(drawEchoHint);
    else if(victim){
      const key=padKind?padName(7):touchMode?'Mocny':'U';
      prompt(key,'Egzekucja',pcx()-cx,Math.max(81,player.y-cy-18));
    }else if (game.state === 'play' && player.onGround && player.state !== 'dead' && !player.rite) {
      const s = nearShrine();
      const key = walkKey();
      const action=castleAction();
      if(action){
        const below=(castleRoom===7||castleRoom===9)&&player.y-cy<92;
        prompt(key,action,pcx()-cx,player.y-cy+(below?PH+22:-28));
      }
      if(HIGH&&!echoRoom&&highAction())prompt(key,highAction(),pcx()-cx,player.y-28-cy);
      if(WOOD&&!echoRoom){
        if(atOak())prompt(key,'Dotknij liter w korze',oakX-cx,player.y+PH+19-cy);
        const pass=nearPass();
        if(pass&&!s)prompt(key,save.paths[pass.i]?'Przejdź skrótem':paths[pass.i][3],pcx()-cx,player.y-28-cy);
      }
      if(SALT){
        const i=nearWheel();
        if(i>=0)prompt(key,i?'Zamknij śluzę':'Obróć kołowrót',wheels[i][0]*TS+8-cx,wheels[i][1]*TS-75-cy);
      }
      if (s&&!game.banner) prompt(key, 'Pomódl się', s.x + 8 - cx, s.y - (hdReady ? 98 : 68) - cy);
      if (nearBell()) prompt(key, 'Uderz w dzwon', BELL.x + 8 - cx, BELL.y - (hdReady ? 118 : 66) - cy);
    }
    if (game.state==='play'&&!echoRoom?.market&&!echoRoom?.nawia) drawHUD();
    if (bannerShown()) {
      const b = game.banner;
      const a = b.hold?1:clamp(Math.min(b.t / 0.5, (3.6 - b.t) / 0.8), 0, 1);
      const y = bannerTop();
      if (b.title)
        txt(b.title, W / 2, y, b.big ? 42 : 27, b.big ? '#f4d9a2' : '#efe0c2', 'center', a, HEAD);
      if (b.big || !b.sub) ornament(W / 2, y + (b.big ? 23 : 16), b.big ? 220 : 150, a);
      if (b.sub) {
        const sy = y + (b.title ? (b.big ? 36 : 30) : 0);
        vctx.font = 9 * 1.22 + 'px ' + BODY;
        const sw = vctx.measureText(b.sub).width + 60;
        fadeBand(W / 2 - sw / 2, sy - 8, sw, 16, '8,2,5', .38 * a);
        txt(b.sub, W / 2, sy, 9, '#e2cfb0', 'center', a);
      }
    }
    if (game.state === 'shrine') page(drawShrineMenu);
    if (game.state === 'pause') page(drawPause);
    if (game.state === 'settings') page(drawSettings);
    if (game.state === 'relics') page(drawRelics);
    if (game.state === 'penance') page(drawPenance);
    if (game.state === 'memories') page(drawMemories);
    if (game.state === 'story') page(drawStory);
    if(game.state==='ostap')page(()=>{
      const lines=ostapLines[game.menu].slice(1);
      panel(50,34,380,102);
      lettering('Ostap Węglarz',240,52,17,'#ffdea4','center',HEAD);
      lines.forEach((s,i)=>lettering(s,240,74+16*i,11,'#edd3af'));
      lettering(game.menu===ostapLines.length-1?'Pożegnaj Ostapa':'Słuchaj dalej',240,115,12,'#ffc471');
      area(50,34,380,102,null);
    });
    if (game.state === 'map') page(drawMap);
    if (game.state === 'dying') {
      const a = clamp((game.deathT - 0.1) / 0.8, 0, 1);
      box(0, 0, W, H, 'rgba(0,0,0,' + a * 0.6 + ')');
      fadeBand(0, H / 2 - 32, W, 60, '84,4,10', a * 0.55);
      txt('Skonałeś', W / 2, H / 2 - 4, 56, '#c42222', 'center', a, HEAD);
      if (save.ash > 0)
        txt(
          'Twój popiół został przy cieniu. Odzyskaj go, zanim zginiesz ponownie.',
          W / 2,
          H / 2 + 40,
          8,
          '#d6c2a4',
          'center',
          a
        );
      if (game.deathT > 2.6) game.fade = Math.max(game.fade, (game.deathT - 2.6) / 0.6);
    }
    if (game.state === 'ending') page(drawEnding);
    if(game.state==='castleChoice')page(()=>{
      dim('rgba(7,4,8,.74)');panel(71,55,338,159);
      lettering('Łańcut',240,82,24,'#ffe2ac','center',HEAD);
      ornament(240,103,248);
      [save.firstFlame?'Wróć do menu':'Wróć na wieżę','Rozpocznij próbę od nowa'].forEach((label,i)=>{
        const cy=126+34*i;
        if(game.menu===i)selection(103,cy,274,30);
        lettering(label,240,cy,14,'#ffe2ac');
        area(103,cy-15,274,30,i);
      });
      lettering('Rozpoczęcie od nowa zastąpi tylko zapis próby zamku.',240,192,9,'#dabfa7');
    });
  }
  const ECHOES=[
    {key:'fang',name:'Kaplica bez dachu',power:'Drugi skok',hint:'Przytrzymaj skok i skocz ponownie w najwyższym punkcie.',x:316,y:128,
      story:['Nad trumną Strzygi matka wypuściła dwa ptaki.','Jeden wrócił pod wieczór. Drugi czekał tu na siostrę.']},
    {key:'tear',name:'Zatopiony szyb',power:'Unik w locie',hint:'Skocz z krawędzi i wykonaj unik w stronę ołtarza.',x:365,y:224,
      story:['Wdowa co noc wynosiła z szybu garść soli.','Tyle zostało z morza, które obiecał jej mąż.']},
    {key:'heart',name:'Dąb przysięgi',power:'Łamanie klątw',hint:'Rozbij splątane korzenie mocnym ciosem.',x:365,y:224,
      story:['Na tym dębie Kat wyciął imię niewinnego.','Od tamtej nocy każdy liść nosi jego rysy.']}
  ];
  const echoArt=new Image(),echoBeam=roadBeams||new Image();
  echoArt.src='assets/hd/echa.webp';
  function echoIcon(i,c,x,y,w,h){
    if(ready(echoArt))c.drawImage(echoArt,i%3*512,i<3?0:424,512,i<3?424:600,x-w/2,y-h/2,w,h);
  }
  // Areny korzystają z lokalnych współrzędnych komnat Echa.
  const ARENY=[];
  ARENY[3]={
    title:'Kantor · Strażnik ostatniej zwrotki',backdrop:'nawa',folder:'jura',duel:'kantor',
    foe:'kantor_ruch',floor:'posadzka',song:true,heard:'kantorHeard',duration:4,
    intro:['Mrokowidzie, ty wiesz, jak długo','człowiek czeka na pozwolenie'],
    phase:'Spod posadzki odpowiedział chór',
    hints:{sciana:'Jedno miejsce w chórze jest puste',stula:'Uniósł stułę  ·  Paruj',uderz:'Uniósł śpiewnik  ·  Paruj',
      wyrok:'Wskazał cię  ·  Zejdź z miejsca',spiew:'Śpiewa  ·  Odejdź od niego',kartki:'Płonące karty  ·  Paruj albo unikaj',
      odstep:' ',popiol:'Popiół po ziemi  ·  Przeskocz',skok:'Skacze na ciebie  ·  Uciekaj z cienia',trzy:'Trzy słupy  ·  Stań między nimi',
      zwrotka:'Ostatnia zwrotka  ·  Podejdź i przerwij',podwojna:'Stuła dwa razy  ·  Paruj'},
    wave:['Popiół z lewej  ·  Przeskocz','Popiół z prawej  ·  Przeskocz'],
    exit:(r,key)=>r.reading&&!r.song.done?'Ostatnia karta wypalona.':r.reading?'Ostatnia karta wypalona.  ·  '+key+' do dzwonu':key+'  ·  Otwórz śpiewnik'
  };
  ARENY[4]={
    title:'Przełom Dunajca · Flisak',backdrop:'dunajec',folder:'jura',duel:'flisak',
    foe:'flisak_ruch',fight:'flisak_walka',floor:'tratwa',phase:'Oba brzegi ciągną do siebie',
    hints:{pchniecie:'Cofnął żerdź  ·  Paruj',zamach:'Zamach nisko  ·  Przeskocz',cios:'Drąg z góry  ·  Paruj',
      skok:'Skacze nad tobą  ·  Uciekaj z cienia',obrot:'Obrót na drągu  ·  Przeskocz',odpych:' ',hak:'Bosak nisko  ·  Przeskocz',
      kombo:'Trzy ciosy bosakiem  ·  Paruj',plucie:'Pluje wodą  ·  Paruj',oszczep:'Rzuca drągiem  ·  Paruj',
      nurek:'Zanurkował  ·  Odejdź od kręgu',
      prad:['Nurt znosi w prawo','Nurt znosi w lewo']},
    wave:['Fala z lewej  ·  Przeskocz','Fala z prawej  ·  Przeskocz'],second:'  ·  Druga z naprzeciwka',
    exit:(r,key)=>r.reading?'„Od lat nie mogę ich przewieźć”.  ·  '+key+' do dzwonu':key+'  ·  Wysłuchaj Flisaka'
  };
  ARENY[5]={
    title:'Matka Niepogody',backdrop:'diablak',folder:'matka',duel:'matka',
    foe:'matka_ruch',fight:'matka_walka',bolt:'blyskawica',floor:'grunt',heard:'matkaHeard',duration:4.5,
    intro:['Idź za dzwonami. I nie pozwól jej zgasnąć.'],phase:'Na Diablaku zebrał się sabat',
    hints:{kostur:'Uniosła kostur  ·  Paruj',klatwa:'Zejdź z kręgu',sabat:'Płomień zna prawdziwą',
      ptaki:'Ptaki nisko  ·  Przeskocz',wir:' ',uderz:'Kostur w ziemię  ·  Przeskocz',seria:'Pioruny w linii  ·  Zejdź z linii',
      burza:'Wir burzy  ·  Paruj',spadek:'Spada z góry  ·  Uciekaj z cienia',sciana:'Ściana deszczu  ·  Znajdź przerwę',
      zamach:'Kostur nisko  ·  Przeskocz'},
    wave:['Wiatr z lewej  ·  Przeskocz','Wiatr z prawej  ·  Przeskocz'],
    bell:true,exit:(r,key)=>key+'  ·  Uderz w ósmy dzwon'
  };
  function enterPassage(index){
    awaitArt();
    const cfg=ARENY[index];
    const art=n=>n?painting(new Image(),'arena_'+n,'assets/'+cfg.folder+'/'+n+'.webp'):null;
    if(ARENA_CELS[cfg.duel]&&!sheetArt[cfg.duel+'_1a'])sheetLoad(cfg.duel);
    // the duel's effects too, so the first bolt or wave does not stall the fight
    if(FX_RECTS[cfg.duel])fxReady(cfg.duel);
    const stone=cfg.floor==='grunt';
    echoRoom={arena:true,index,cfg,backdrop:stone?art(cfg.backdrop):hills[cfg.backdrop],
      foe:art(cfg.foe),duel:createDuel(cfg.duel),fight:art(cfg.fight),bolt:art(cfg.bolt),
      bob:0,streams:[],floor:stone?art(cfg.floor):loadArenaFloor(),waveArt:stone?null:art('fale'),
      cueArt:stone?null:art('zapowiedz'),sceneTime:0,frame:0,cues:[],ravens:[],
      song:cfg.song?{line:0,note:0,wait:0}:null,intro:!practice&&cfg.heard&&!save[cfg.heard]?cfg.duration:0,
      reading:false,struck:false,ghosts:[]};
    if(trialRoom&&trial==='2'){
      const d=echoRoom.duel;
      d.hp=d.max/2;d.phase=2;d.state='phase';
    }
    if(echoRoom.intro){save[cfg.heard]=true;writeSave()}
    enemies=[];boss=null;projs=[];hazards=[];corpses=[];
    parts.length=floaters.length=0;
    Object.assign(game,{state:'play',camX:-UX,camY:0,banner:null,menu:0,fade:.55});
    player=makePlayer(36,224-PH);
  }
  const SONG=[[69,72,74,76,74,72,71,69],[69,71,72,74,72,71,69,67],[65,69,72,71,69,67,65,64],[64,67,69,72,71,68]];
  // brakująca ostatnia nuta to 69, w finale razem z 57, 64 i 73
  function singStep(r,dt){
    const s=r.song;
    if(!s||s.done)return;
    const final=r.reading;
    if(!final&&(!r.duel.hp||r.intro>0||!['rest','close'].includes(r.duel.state)))return;
    s.wait-=dt;
    if(s.wait>0)return;
    if(s.line===SONG.length){s.done=true;return}
    const f=440*2**((SONG[s.line][s.note++]-69)/12);
    if(!muted){
      tone(f,.95,'triangle',.05);
      tone(f/2,1.1,'sine',.03);
    }
    s.wait+=.62;
    if(s.note===SONG[s.line].length){
      s.note=0;s.line++;
      if(final)s.wait=1.1+1.5;
      else{s.line%=SONG.length;s.wait+=.5}
    }
  }
  function passageStep(dt){
    const r=echoRoom,p=player;
    if(p.state==='dead')return;
    if(p.y>244)return enterPassage(r.index);
    const action=p.onGround&&(pressed.interact||pressed.up);
    if(!r.duel.hp){
      if(practice)return finishBoss();
      if(r.cfg.bell){
        if(action&&pcx()>=405){
          sfx.bell();
          openWax(8,false,returnFromDiablak);
        }
        return;
      }
      if(r.reading)singStep(r,dt);
      if(!action||pcx()<405)return;
      if(!r.reading){
        r.reading=true;
        if(r.song){r.song={line:3,note:0,wait:0};singStep(r,dt)}
        else sfx.bell();
        return;
      }
      if(r.song&&!r.song.done)return;
      save.bossDead=true;save.ash+=700;writeSave();
      const {hp,flasks}=player;
      startRun(false);player.x=856*TS;player.y=480-PH;
      player.hp=player.hpTrail=hp;player.flasks=flasks;
      snapCamera();sfx.menu();return;
    }
    if(r.intro>0){r.intro=Math.max(0,r.intro-dt);return}
    const d=r.duel;
    for(const b of d.step(dt,player)){
      if(!aabb(b,player))continue;
      const res=hitPlayer(b.dmg,b.from,b.parry);
      if(res)d.landed(b.id);
      if(res==='parry'){d.parried();parryFx()}
    }
    singStep(r,dt);
    if(d.push&&pAlive())player.x=clamp(player.x+d.push*dt,0,468);
    if(!player.hitbox)r.struck=false;
    else if(!r.struck&&!d.hidden&&aabb(player.hitbox,d.body())){
      r.struck=true;
      const counter=d.stun>0&&d.riposte;
      const third=gift(0,1)&&player.combo===2&&!player.heavy&&!player.air;
      const n=d.hurt(player.hitbox.dmg*dmgMul()*(third?1.25:1));
      shake(counter?6:2);sfx.hit(counter);
      const bb=d.body();
      punch(player.dir,counter?5:1.4,counter?.075:0,bb.x+bb.w/2,bb.y+bb.h/2);
      if(counter){slowMo(.35,.35);ring(bb.x+bb.w/2,bb.y+bb.h/2,30,'#ffd88a',.4)}
      if(!d.hp)finalBlow(bb.x+bb.w/2,bb.y+bb.h/2);
      if(counter){
        player.stamina=Math.min(maxStamina(),player.stamina+15);
        if(wearing('leaf'))player.hp=Math.min(maxHp(),player.hp+8);
        float(d.x,130,'KONTRA '+n,'#ffd070');
      }
      if(!d.hp){if(practice)return finishBoss();sfx.bell()}
    }else if(!r.struck&&d.twins.length){
      const body=d.body();
      const fake=d.twins.find((x,i)=>i!==d.real&&aabb(player.hitbox,{...body,x:x-body.w/2}));
      if(fake!==undefined){
        r.struck=true;
        for(let i=0;i<7;i++)r.ravens.push({x:fake,y:205-i*8,vx:(i%2?1:-1)*(36+i*11),vy:56+i*14,t:0});
      }
    }
    r.sceneTime+=dt;
    r.frame=Math.floor(r.sceneTime*12)%6;
    r.cues.length=r.ghosts.length=0;
    const warn=d.state==='warn',m=DUELS[d.name].moves[d.move];
    const progress=warn?d.t/m.warn:0;
    r.side=d.side*(m?.waves?.[0][0]??1);
    if(r.cfg.duel==='matka')return stormStep(r,dt,warn,m);
    r.pose=d.state==='strike'?3:d.state==='stun'?4:warn?
      (d.move==='chor'||d.move==='sciana'||(d.move!=='stula'&&progress>=.5)?2:1):0;
    if(r.cfg.floor==='tratwa'){
      r.pan=touchMode?Math.min(UX,50)*clamp((d.x-270)/80,0,1):0;
      r.bob=1.5*Math.sin(r.sceneTime*2.5);
      r.activeSheet=d.state==='cross'||warn||d.state==='strike';
      if(r.activeSheet)r.pose=d.state==='cross'?4:d.move==='pchniecie'?(warn?0:1):d.move==='zamach'?(warn?2:3):5;
      r.streams.length=0;
      if(warn&&d.move==='prad')for(let j=0;j<16;j++){
        const x=(j*137+r.sceneTime*180)%480;
        r.streams.push({x:d.side>0?x:480-x,y:201+j%5*4});
      }
    }
    if(warn&&m.waves&&d.move!=='chor'){
      for(let j=0;j<5;j++){
        const t=clamp(progress*1.6-j*.15,0,1);
        const inset=(touchMode?80:19)+j*9+Math.sin(t*5+j)*7;
        r.cues.push({x:r.side>0?inset:480-inset,y:224-94*t,angle:r.side*(t-.5+j*.23)});
      }
    }
    if(warn||d.state==='strike'){
      if(d.move==='chor')for(let j=0;j<3;j++){
        const rise=warn?clamp((d.t-j*.3)/.45,0,1):1;
        if(rise>0)r.ghosts.push({x:r.side>0?40+j*80:440-j*80,rise});
      }
      if(d.move==='sciana'||d.move==='zwrotka')for(let i=0;i<6;i++)if(i!==d.gap)r.ghosts.push({x:i*80+40,rise:1});
    }
  }
  function stormStep(r,dt,warn,m){
    const d=r.duel,strike=d.state==='strike';
    // Podczas sabatu kadr nie może zdradzać, która z trzech postaci jest prawdziwa.
    const focus=d.twins.length?390:d.x;
    const pan=touchMode?Math.min(UX,38)*clamp((focus-275)/90,0,1):0;
    r.pan=(r.pan||0)+clamp(pan-(r.pan||0),-180*dt,180*dt);
    r.activeSheet=warn||strike||d.state==='cross';
    if(!r.activeSheet)r.pose=d.state==='stun'?4:0;
    else if(d.state==='cross')r.pose=4;
    else if(d.move==='kostur')r.pose=warn?0:1;
    else r.pose=d.move==='wiatr'?3:d.move==='sabat'?5:2;
    r.boltFrame=strike?Math.min(3,Math.floor(4*d.t/m.active)):0;
    r.pulse=warn ? .65+.35*Math.sin(16*d.t) : 1;
    for(const bird of r.ravens){
      bird.t+=dt;bird.x+=bird.vx*dt;bird.y-=bird.vy*dt;
      bird.frame=Math.floor(bird.t*12)%2;
      bird.alpha=clamp((.72-bird.t)/.32,0,1);
    }
    r.ravens=r.ravens.filter(b=>b.alpha>0);
    if(warn&&d.move==='wiatr')for(let j=0;j<28;j++){
      const u=(j*31+d.t*146)%140;
      r.cues.push({x:d.side>0?u:480-u,y:218-j%8*9-6*Math.sin(u*.06+j),
        alpha:Math.sin(Math.PI*u/140),len:10+j%5*5});
    }
    if(strike&&d.move==='sabat'){
      r.sweep=58*Math.min(1,d.t/.1);
      r.sweepAlpha=1-d.t/m.active;
    }
  }
  function drawStorm(r){
    const d=r.duel,strike=d.state==='strike';
    // the sabbath and the change of phase gather a storm cloud over the peak
    if(d.move==='sabat'&&(d.state==='warn'||strike)||d.state==='phase')
      vfx('matka',3,240,46,170,1,1.2*Math.min(1,d.t/.6)*(strike?clamp(1-d.t/.3,0,1):1));
    g.save();
    for(const cue of r.cues){
      if(vfx(ZAP,7,cue.x+d.side*cue.len/2,cue.y,cue.len,d.side,cue.alpha*1.6,1,6))continue;
      g.globalAlpha=cue.alpha;
      const end=cue.x+d.side*cue.len;
      const dust=g.createLinearGradient(cue.x,cue.y,end,cue.y);
      dust.addColorStop(0,'rgba(215,187,154,0)');dust.addColorStop(1,'#eedfcf');
      g.fillStyle=dust;g.fillRect(cue.x,cue.y,d.side*cue.len,1);
    }
    g.restore();
    for(const x of d.marks){
      const mark=vfx(ZAP,1,x,221,44,1,r.pulse*2);
      if(!mark){
      g.save();g.translate(x,223);
      g.globalAlpha=r.pulse;
      const ring=g.createRadialGradient(0,0,0,0,0,18);
      ring.addColorStop(0,'rgba(130,56,255,.2)');ring.addColorStop(.85,'#ad59ee');ring.addColorStop(1,'#fae4ff');
      g.scale(1,.27);g.fillStyle=ring;g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.fill();
      g.restore();
      }
      addLight(x,220,34,r.pulse,'rgba(190,92,255,');
      const bolt=strike&&vfx('matka',0,x,118,64,Math.round(x)&1?1:-1,1.8*clamp(1-d.t/.3,0,1),1,214);
      if(strike&&!bolt&&ready(r.bolt))g.drawImage(r.bolt,r.boltFrame*256,0,256,512,x-53,12,106,212);
    }
    if(d.twins.length){
      for(const [i,x] of d.twins.entries()){
        passageActor(r,r.pose,x,d.dir);
        if(i===d.real){
          addLight(x,218,58,1,'rgba(255,176,62,');
          const glow=g.createRadialGradient(x,224,1,x,224,31);
          glow.addColorStop(0,'#ffdb85');glow.addColorStop(1,'rgba(255,156,42,0)');
          g.fillStyle=glow;g.beginPath();g.ellipse(x,223,31,4,0,0,Math.PI*2);g.fill();
        }
        if(strike&&vfx(ZAP,6,x,215,r.sweep*2.2,1,r.sweepAlpha*1.6)){}
        else if(strike){
          g.save();g.globalAlpha=r.sweepAlpha;g.strokeStyle='#e2c6ff';g.lineWidth=3;
          g.beginPath();g.ellipse(x,214,r.sweep,10,0,0,Math.PI*2);g.stroke();g.restore();
        }
      }
    }else{
      passageActor(r,r.pose??0,d.x,d.dir);
      duelCuts(d);
    }
    // the wind comes as a wall of slanting rain
    for(const wave of d.waves)if(wave.delay<=0&&!wave.shot)vfx('matka',1,wave.x,196,90,wave.dir,1.6);
    if(d.move==='sciana'&&d.gap>=0){
      const mm=DUELS.matka.moves.sciana;
      for(let i=0;i<6;i++)if(i!==d.gap){
        if(d.state==='warn')vfx(ZAP,6,i*80+40,221,70,1,.5+1.2*d.t/mm.warn);
        else vfx('matka',1,i*80+40,140,90,1,1.6,1,170);
      }
      addLight(d.gap*80+40,210,44,.8,'rgba(255,214,120,');
    }
    if(!ready(hills.moby))return;
    for(const w of d.waves)if(w.shot==='ptaki'&&w.delay<=0){
      g.save();g.translate(w.x,224-w.top+w.tall/2+Math.sin(game.t*14+w.x)*2);g.scale(w.dir,1);
      g.drawImage(hills.moby,55+480*(Math.floor(game.t*12)%2),962,303,310,-15,-15,30,30);g.restore();
    }
    for(const bird of r.ravens){
      g.save();g.translate(bird.x,bird.y);g.scale(Math.sign(bird.vx),1);g.globalAlpha=bird.alpha;
      g.shadowColor='rgba(214,190,255,.85)';g.shadowBlur=5;
      g.drawImage(hills.moby,55+480*bird.frame,962,303,310,-19,-19,38,38);g.restore();
    }
    for(const wave of d.waves){
      if(wave.delay>0||fxReady('matka'))continue;
      g.save();g.translate(wave.x,225);g.scale(wave.dir,1);
      g.filter='grayscale(1) sepia(.35) brightness(1.45)';
      g.drawImage(hills.moby,1015,995,318,252,-22,-31,44,33);g.restore();
    }
  }
  // Painted cuts of the duels: the stole, the pole, the river, the staff.
  function duelCuts(d){
    const m=DUELS[d.name].moves[d.move],strike=d.state==='strike';
    if(m&&(strike||d.state==='recover'&&d.t<.25)){
      const a=strike?1:1-d.t/.25,k=strike?clamp(d.t/(m.active*.8),0,1):1;
      if(d.move==='stula'||d.move==='podwojna')vfx('kantor',2,d.x+d.dir*34,188,86,d.dir,a*1.5,.3+.7*k);
      if(d.move==='spiew'&&strike)vfx(SWI,3,d.x,212,170,1,1.4*a);
      if(d.move==='uderz'&&d.name==='matka'||d.move==='zamach')vfx('matka',2,d.x+d.dir*30,214,120,d.dir,a*1.6,.3+.7*k);
      if(d.move==='burza'&&strike)vfx('matka',1,d.x,190,80,d.dir,1.2);
      if(m.kind==='leap'&&strike&&!d.lift)vfx(d.name==='matka'?'matka':'kantor',d.name==='matka'?2:0,d.x,212,130,d.dir,1.4*a);
      if(d.move==='pchniecie')vfx('flisak',1,d.x+d.dir*74,198,62*(.7+.3*k),1,a);
      if(d.move==='zamach'||d.move==='obrot')vfx('flisak',3,d.x,204,150,d.dir,a,.3+.7*k);
      if(d.move==='cios'||d.move==='nurek')vfx('flisak',0,d.x+d.dir*(d.move==='cios'?44:0),206,90,d.dir,a);
      if(d.move==='kombo'||d.move==='hak'&&!d.caught)vfx('flisak',1,d.x+d.dir*70,198,70,1,a);
      if(d.move==='kostur')vfx('matka',2,d.x+d.dir*34,186,90,d.dir,a*2,.3+.7*k);
    }
    if(d.move==='prad'&&strike)for(const j of [0,1,2]){
      const u=(d.t*190+j*170)%510-15;
      vfx('flisak',2,d.side>0?u:480-u,213,150,d.side,.8*Math.sin(Math.PI*clamp(u/480,0,1)));
    }
    if(d.state==='phase'&&d.name==='kantor')for(const j of [0,1,2])
      vfx('kantor',3,d.x+(j-1)*46,160-d.t*40-j*14,44,j%2?1:-1,clamp(1.5-d.t,0,1));
  }
  // Kantor and the Mother from their Gemini sheets: [sheet, warning frames, strike frames, frame after]
  const ARENA_CELS={
    kantor:{uderz:[0,[4],[5,6],7],wyrok:[0,[8,9],[10],11],spiew:[0,[12,13],[14,13],15],kartki:[1,[0,1],[2],3],
      odstep:[1,[4],[4,5],6],chor:[1,[8,9],[10],11],stula:[2,[4],[5,6],7],popiol:[2,[8,9],[10],11],skok:[2,[12],[13,14],15],
      trzy:[3,[0,1],[2],3],zwrotka:[3,[4,5,6,7,6,7],[5],4],podwojna:[3,[8],[9,10],11]},
    flisak:{pchniecie:[0,[4],[5,6],7],zamach:[0,[8],[9,10],11],cios:[0,[12],[13,14],15],nurt:[0,[12],[14],15],
      skok:[1,[0],[1,2],3],obrot:[1,[4],[5,6],7],odpych:[1,[8],[9,10],11],hak:[2,[4],[5,6],7],plucie:[2,[8,9],[10],11],
      oszczep:[2,[12],[13,14],15],brzegi:[3,[0],[1,2],3],nurek:[3,[4,5,6],[7],7],kombo:[3,[8],[9,10,11],11],prad:[3,[0],[2],3]},
    matka:{kostur:[0,[4],[5,6],7],klatwa:[0,[8,9],[10],11],wiatr:[0,[12],[13,14],15],ptaki:[1,[0,1],[2],3],wir:[1,[4],[5,6,5,6],7],
      uderz:[1,[8],[9,10],11],seria:[2,[4],[5,6,7],7],burza:[2,[12],[13,14,13,14],15],spadek:[3,[0,1],[2,3],3],
      sciana:[3,[4,5],[6],7],zamach:[3,[8],[9,10],11],sabat:[2,[0,1,2,3],[1],0]}
  };
  const ARENA_TALL={kantor:96,matka:100,flisak:96};
  function arenaCel(r){
    const d=r.duel,A=d.phase===2?2:0,B=d.phase===2?3:1,m=DUELS[d.name].moves[d.move],C=ARENA_CELS[d.name][d.move];
    if(!d.hp){r.diedAt??=game.t;return [3,game.t-r.diedAt<.8?14:15]}
    if(d.state==='phase')return [1,d.t<.8?14:15];
    if(d.state==='stun')return [B,13];
    if(d.flash>.07&&d.state!=='warn'&&d.state!=='strike')return [B,12];
    const pick=(list,k)=>list[Math.min(list.length-1,Math.floor(k*list.length))];
    if(C&&d.state==='warn')return [C[0],pick(C[1],d.t/m.warn)];
    if(C&&d.state==='strike')return [C[0],pick(C[2],d.t/m.active)];
    if(C&&d.state==='recover'&&d.t<.35)return [C[0],C[3]];
    const moving=Math.abs(d.x-(r.lastX??d.x))>.1;
    r.lastX=d.x;
    return [A,moving||d.name==='matka'&&d.phase===2?Math.floor(game.t*6)%4:0];
  }
  const arenaSheets=r=>ARENA_CELS[r.cfg.duel]&&sheetReady(r.cfg.duel);
  function paintArena(r,x,dir,alpha){
    const d=r.duel,m=DUELS[d.name].moves[d.move];
    const floor=(r.cfg.duel==='matka'?234:226)+r.bob;
    let lift=d.lift||0;
    if(m?.drop&&d.state==='warn')lift=m.lift*Math.min(1,1.5*d.t/m.warn);
    const float=d.name==='matka'&&d.phase===2&&d.hp?10+3*Math.sin(game.t*2.4):0;
    if(m?.kind==='leap'&&(d.state==='warn'&&d.t>m.warn*.4||d.state==='strike'&&lift>0))fallShadow(d.goal??x,floor-2,24,.45);
    // under the water only rings show where he will come up
    if(d.hidden){vfx(MAT,5,d.goal??x,floor-3,40+6*Math.sin(game.t*8),1,1);return}
    if(d.state==='warn'&&m&&!d.hidden)underGlow(x,floor+2,40,!!m.parry,d.t/(m.warn||.7),96);
    // a held frame looks frozen, so the body breathes a little, and holds its breath before a blow
    const breath=d.hp&&d.state!=='strike'?1+(d.state==='warn'?.02:.012)*Math.sin(game.t*(d.state==='warn'?7:2.3)):1;
    g.save();g.translate(x,floor+2-lift-float);g.scale(1,breath);
    paintSheet(d.name,ARENA_TALL[d.name],arenaCel(r),0,0,dir,alpha,d.flash>0&&d.hp?1:0);
    g.restore();
  }
  function passageActor(r,pose,x,dir,alpha=1){
    if(arenaSheets(r))return paintArena(r,x,dir,alpha);
    const sheet=r.activeSheet&&r.duel.hp?r.fight:r.foe;
    if(!ready(sheet))return;
    const w=sheet.naturalWidth/3,h=sheet.naturalHeight/2;
    g.save();g.translate(x,(r.cfg.duel==='matka'?234:226)+r.bob);g.scale(-dir,1);g.globalAlpha=alpha;
    const sx=pose%3*w,sy=Math.floor(pose/3)*h;
    g.drawImage(sheet,sx,sy,w,h,-54*w/h,-108,108*w/h,108);
    if(r.duel.flash>0&&r.duel.state!=='done'){
      g.globalAlpha=r.duel.flash/.14;
      g.drawImage(whiten(sheet,sx,sy,w,h),0,0,w,h,-54*w/h,-108,108*w/h,108);
    }
    g.restore();
  }
  function passageDraw(){
    const r=echoRoom,river=r.cfg.floor==='tratwa';
    g.fillStyle='#100b0b';g.fillRect(game.camX,224,W,H-224);
    if(r.cfg.floor==='grunt'){
      if(ready(r.floor))g.drawImage(r.floor,-UX,224,W+38,H-224);
    }else if(ready(r.floor))g.drawImage(r.floor,0,river?320:0,1920,320,game.camX,224+r.bob,W,H-224-r.bob);
    const d=r.duel;
    if(!d.hp){
      passageActor(r,5,d.x,d.dir,.78);
      if(r.cfg.bell)return drawBell(438,224);
      const y=224;
      echoIcon(5,g,438,y-27,51,60);
      addLight(438,y-24,65,1,'rgba(255,182,89,');return;
    }
    g.save();
    if(r.ghosts.length&&ready(hills.chorzysta)){
      const im=hills.chorzysta,w=im.naturalWidth/2,h=im.naturalHeight/2;
      g.save();g.globalAlpha=d.move==='sciana'||d.move==='zwrotka'?.8:.55;
      for(const ghost of r.ghosts){
        const k=ghost.rise;
        g.drawImage(im,w,0,w,h*k,ghost.x-39,224-98*k,78,98*k);
      }
      g.restore();
    }
    // the choir's voice rises from the floor as ash and embers
    if(d.name==='kantor')for(const ghost of r.ghosts)
      vfx('kantor',1,ghost.x,224-46*ghost.rise,62,1,ghost.rise*(d.move==='sciana'||d.move==='zwrotka'?.9:1.2),1,92*ghost.rise);
    if(d.gap>=0&&(d.move==='sciana'||d.move==='zwrotka')&&r.cfg.duel!=='matka'){
      const x=d.gap*80+40;
      if(!r.beam){
        const beam=r.beam=document.createElement('canvas');
        beam.width=80;beam.height=154;
        const ctx=beam.getContext('2d'),light=ctx.createLinearGradient(0,0,0,154);
        light.addColorStop(0,'rgba(255,196,104,0)');
        light.addColorStop(1,'rgba(255,196,104,.34)');
        ctx.fillStyle=light;ctx.fillRect(0,0,80,154);
        const mask=ctx.createLinearGradient(0,0,80,0);
        mask.addColorStop(0,'transparent');mask.addColorStop(14/80,'black');
        mask.addColorStop(66/80,'black');mask.addColorStop(1,'transparent');
        ctx.globalCompositeOperation='destination-in';
        ctx.fillStyle=mask;ctx.fillRect(0,0,80,154);
      }
      g.drawImage(r.beam,x-40,70);
      addLight(x,194,60,1,'rgba(255,194,88,');
      if(ready(r.cueArt))for(const side of [-1,1]){
        g.save();g.translate(x,224);g.scale(side,1);
        g.drawImage(r.cueArt,256,0,256,256,0,-13,19,13);g.restore();
      }
    }
    for(const s of r.streams){
      if(vfx(MAT,4,s.x-d.side*19,s.y,40,-d.side,.7))continue;
      const line=g.createLinearGradient(s.x-d.side*38,s.y,s.x,s.y);
      line.addColorStop(0,'transparent');line.addColorStop(1,'#c2f6ff');
      g.fillStyle=line;g.fillRect(s.x,s.y,-d.side*38,1);
    }
    if(r.cfg.duel==='matka')drawStorm(r);
    else{
      passageActor(r,r.pose??0,d.x,d.dir);
      duelCuts(d);
      // the cantor points: a column of embers rises where the pilgrim stood
      const mm=DUELS[d.name].moves[d.move];
      for(const x of d.marks){
        if(d.state==='warn')vfx(ZAP,0,x,222,40,1,.6+1.2*d.t/mm.warn);
        else vfx('kantor',1,x,174,42,1,1.4*clamp(1-d.t/.3,0,1),1,104);
        addLight(x,210,40,.8,'rgba(255,127,30,');
      }
    }
    if(d.state==='warn'&&d.move==='stula'){
      addLight(d.x+d.dir*10,163,40,1,'rgba(255,145,35,');
      if(!vfx(ZAP,7,d.x+d.dir*32,221,64,d.dir,1.6,1,6)){g.fillStyle='#ffcb68';g.fillRect(d.x,222,d.dir*64,1)}
    }
    if(r.cueArt&&ready(r.cueArt))for(const [j,cue] of r.cues.entries()){
      g.save();g.translate(cue.x,cue.y);g.rotate(cue.angle);
      g.drawImage(r.cueArt,((river?2:0)+j%2)*256,0,256,256,-10,-20,20,20);
      g.restore();
    }
    if(r.waveArt&&ready(r.waveArt))for(const w of d.waves){
      if(w.delay>0)continue;
      if(w.shot==='kartki'&&vfx('kantor',3,w.x,224-w.top+w.tall/2,30,w.dir,1.5))continue;
      if(w.shot==='plucie'&&vfx(MAT,4,w.x-w.dir*10,224-w.top+w.tall/2,40,w.dir,1))continue;
      if(w.shot==='oszczep'){
        const y=224-w.top+w.tall/2;
        g.save();g.strokeStyle='#4a3a2a';g.lineWidth=2.4;g.beginPath();g.moveTo(w.x-w.dir*34,y+2);g.lineTo(w.x+w.dir*14,y);g.stroke();
        g.strokeStyle='#7d6a58';g.lineWidth=1;g.stroke();g.restore();continue;
      }
      if(d.name!=='matka'&&vfx(d.name,0,w.x,204,84,w.dir,d.name==='kantor'?1.8:1))continue;
      g.save();g.translate(w.x,226);g.scale(w.dir,1);
      g.drawImage(r.waveArt,r.frame*256,river?256:0,256,256,-26,-40,52,40);
      g.restore();
    }
    g.restore();
  }
  function passageHint(){
    const r=echoRoom,y=56,key=walkKey();
    fadeBand(100,y-12,280,r.intro>0?62:49,'6,3,7',.88);
    lettering(r.cfg.title,240,y,14,'#ffe0a6','center',HEAD);
    let hint=pcx()<405?'Dotrzyj do światła po prawej':key+'  ·  Dalej';
    const d=r.duel;
    if(d.hp){
      box(117,y+11,246,4,'#291411');box(117,y+11,246*d.hp/d.max,4,'#ba4f34');
      hint='';
      if(r.intro>0){
        r.cfg.intro.forEach((line,i)=>lettering(line,240,y+24+i*12,10,'#ffdea4'));
      }else if(d.state==='phase')hint=r.cfg.phase;
      else if(d.state==='warn'){
        const text=r.cfg.hints[d.move]||r.cfg.wave;
        hint=Array.isArray(text)?text[r.side>0?0:1]:text;
        if(d.move==='brzegi')hint+=r.cfg.second;
      }
    }else if(pcx()>=405)hint=r.cfg.exit(r,key);
    else if(r.cfg.bell)hint='';
    lettering(hint,240,y+24,9,'#fff0d4');
  }
  function enterEcho(index){
    if(!echoBeam.src)slim(echoBeam,'assets/hd/pomosty.png');
    const backdrop=new Image();
    painting(backdrop,'echo_'+index,'assets/hd/echo_'+index+'.webp');
    echoRoom={index,backdrop,broken:false};
    enemies=[];boss=null;projs=[];hazards=[];corpses=[];
    parts.length=floaters.length=0;
    game.state='play';game.camX=-UX;game.camY=0;game.banner=null;game.menu=0;
    player=makePlayer(65,224-PH);
    game.fade=.55;
  }
  const wifeLines=['Jakubie, znalazłam naszego syna.','Zostawiałam ci nitki przy drogach. Wiedziałam, że pójdziesz za światłem.',
    'Najpierw zobacz, po co był potrzebny klasztorowi.','On czeka przy wodzie. Chodź.'];
  const breathLines=['Maciej umarł. Ktoś inny nabrał tchu.','Przełożony klasztoru nie umiał się pożegnać.','Od tamtej chwili nikt nie mógł odejść.'];
  function nawiaLine(line,color){
    fadeBand(0,225,W,45,'5,4,7',.94);
    lettering(line,W/2,246,line.length>58?11:13,color);
  }
  let nawiaArt;
  function prepareNawia(n=1){
    nawiaArt ||= window.createNawia(g,painting,(key,dur,vol)=>{
      if(musicOn)tone(440*2**((key-69)/12),dur,'triangle',vol);
    });
    nawiaArt.prepare(n);
  }
  function enterNawia(n){
    game.onTrail=game.toNawia=false;
    if(n<9)delete save.credits;
    prepareNawia(n);awaitArt();
    echoRoom={nawia:n,lift:0,t:0};
    if(n===8)Object.assign(echoRoom,{bank:hills.szlak5,hut:hills.chata,soil:roadSoil});
    if(n===9)Object.assign(echoRoom,{picture:1,blend:1,line:-1,quiet:0,water:0,fire:0});
    if(n===9&&save.credits)beginFinale(echoRoom,true);
    if(n===7)Object.assign(echoRoom,{stage:0,ink:0,water:0,waitRelease:holding()});
    if(n===6)Object.assign(echoRoom,{lit:0,beat:0,wait:0,flight:0});
    if(n>=2&&n<=4)echoRoom.sleeves=[[1,2,0],[0,2,1],[2,0,1]][n-2];
    enemies=[];boss=null;projs=[];hazards=[];corpses=[];gathering=null;
    parts.length=floaters.length=0;
    game.state='play';game.bossActive=false;game.banner=null;
    game.hitstop=game.shake=game.flash=game.fade=0;calmFx();
    game.camX=-UX;game.camY=0;
    player=makePlayer(36,224-PH);
    save.nawia=n;
    regionIndex=9;
    writeSave();
  }
  function enterMarketMemory(index,market){
    const backdrop=new Image();
    const place=index===3?'austria':'jura';
    painting(backdrop,place,'assets/zrodlo/'+place+'.webp');
    echoRoom={index,backdrop,market};
    enemies=[];boss=null;projs=[];hazards=[];corpses=[];
    parts.length=floaters.length=0;
    game.camX=-UX;game.camY=0;game.banner=null;game.fade=.55;
    player=makePlayer(65,224-PH);
    for(const k of ['hp','hpTrail','flasks','stamina'])player[k]=market.player[k];
    sfx.bell();
  }
  function leaveEcho(){
    if(arena())return startRun(false);
    if(echoRoom.market){
      ({player,enemies,boss,projs,hazards,corpses}=echoRoom.market);
      echoRoom=null;game.state='play';game.menu=0;game.fade=.5;
      parts.length=floaters.length=0;
      snapCamera();return;
    }
    startRun(false);
    player.state='pray';game.state='shrine';game.menu=7;game.fade=0;
  }
  // Na przeprawie przed ostatnią nutą powtarzają się 72 i 71.
  const crossingSong=[...SONG.flat().slice(0,-1),72,71,68];
  const cottageGestures=['Zdejmij maskę','Podaj gromnicę','Odłóż topór'];
  const cottageLines=['Przyniosłem wam jego płomień, matko.','Długo ci zeszło, Jakubie.',
    'Wybaczcie mi.','Ja ci już dawno wybaczyłam. To ty nie umiesz sobie wybaczyć.'];
  function atLastDoor(r){
    return !r.knocking&&player.onGround&&Math.abs(pcx()-310)<=22;
  }
  function beginFinale(r,resume=false){
    Object.assign(r,{finale:true,elapsed:resume?41.4:0,slide:resume?11:0,mix:resume?1:0,scroll:0,
      rain:Array.from({length:90},()=>({x:Math.random()*490,y:Math.random()*284,speed:210+Math.random()*160}))});
  }
  function stepFinale(r,dt){
    nawiaArt.step(r,dt);
    if(!r.loaded||r.elapsed<41.4)return;
    if(!save.credits){save.credits=true;writeSave()}
    r.scroll+=dt*(holding()?5:1);
    if(r.scroll<8)return;
    delete save.credits;
    save.finished=true;
    save.nawia=1; // wybór rozdziału X zaczyna Nawię od brzegu
    save.shrine=SHRINES.findIndex(s=>s.name==='Stara jodła');
    save.lit[save.shrine]=true;
    writeSave();
    loadDawnMenu();
    echoRoom=null;game.state='title';game.titlePage='home';game.menu=0;
  }
  function drawFinale(r){
    if(r.elapsed<35.4)return;
    if(r.elapsed<40.4)return nawiaLine('Dopóki płynie, pamięta.');
    box(0,0,W,H,'rgba(9,8,11,'+Math.min(.83,(r.elapsed-40.4)*.83)+')');
    if(ready(painted.tytul))vctx.drawImage(painted.tytul,W/2-120,70,240,80);
    if(r.elapsed<41.4)return;
    area(0,0,W,H,null,'interact');
    lettering('Twórca – Adrian Penny',W/2,174,17,'#ffebc5');
  }
  function stepCottage(r,dt){
    nawiaArt.step(r,dt);
    if(!r.ready)return;
    r.water-=dt;r.fire-=dt;
    if(r.water<=0){noise(.9,.026,420,'lowpass');r.water=.34}
    if(r.fire<=0){noise(.055,.016,1800,'bandpass');r.fire=.16+Math.random()*.55}
    if(r.blend<1)return;
    if(r.quiet>0){r.quiet=Math.max(0,r.quiet-dt);return}
    if(r.picture===4)return beginFinale(r);
    const act=pressed.interact||pressed.up;
    if(r.line<0){
      if(!act)return;
      r.picture++;r.blend=r.t=0;
      if(r.picture===2){save.unmasked=true;writeSave()}
      r.line=(r.picture-2)*2;
      r.quiet=r.picture===3?2:r.picture===4?4:0;
    }else{
      r.t+=dt;
      if(act||r.t>=3.4){r.line=r.line%2?-1:r.line+1;r.t=0}
    }
  }
  function stepPier(r,dt){
    nawiaArt.step(r,dt);
    if(!r.t)return;
    const down=holding();
    if(r.waitRelease){r.waitRelease=down;return}
    const go=stage=>{r.stage=stage;r.t=0};
    switch(r.stage){
      case 0:
      case 1:
        if(!down)return;
        r.stage=1;
        r.water-=dt;
        if(r.water<=0){noise(.9,.026,420,'lowpass');r.water=.65}
        r.ink=Math.min(4,r.ink+dt/1.4);
        if(r.ink>=4-1e-8){r.ink=4;go(2)}
        break;
      case 2:
        if(!down)r.released=true;
        if(r.t>=3)go(3);
        break;
      case 3:
      case 4:
        if(down&&!r.released){r.stage=4;return}
        if(r.stage===3&&r.t<.15)return;
        go(5);
        if(!save.pierChord){
          if(!muted)for(const midi of [69,57,64,73])tone(440*2**((midi-69)/12),5,'triangle',.06);
          save.pierChord=true;writeSave();
        }
        break;
      case 5:
        r.ink=4+Math.min(1,r.t/.8);
        if(r.t>=2.8)go(6);
        break;
      case 6:
        if(r.t>=10)go(7);
        break;
      case 7:
        if(r.t>=2)enterNawia(8);
        break;
    }
  }
  function stepCrossing(r,dt){
    const action=pressed.interact||pressed.up;
    if(r.lit<8){
      if(action)r.raised=!r.raised;
      if(pcx()>=110)r.asked=true;
      if(r.asked&&r.lift>0)r.seen=true;
      const next=130+r.lit*30;
      if(!r.raised||r.lift<1||r.beat<4*r.lit){
        if(pcx()>next-9){player.x=next-9-player.w/2;player.vx=0}
      }else if(pcx()>=next){
        if(++r.lit===8)r.raised=false;
      }
    }else{
      if(r.beat===32)r.flight+=dt;
      if(pcx()>345){player.x=345-player.w/2;player.vx=0;player.state=player.onGround?'idle':'air'}
      if(r.flight>=5.1&&pcx()>=344){
        r.maciej=(r.maciej||0)+dt;
        if(r.maciej>=3&&action)return enterNawia(7);
      }
    }
    r.wait=Math.max(0,r.wait-dt);
    if(r.beat<4*r.lit&&!r.wait){
      const f=440*2**((crossingSong[r.beat]-69)/12);
      if(!muted&&musicOn){
        tone(f,.8,'triangle',.05);
        for(let i=0;i<=Math.floor(r.beat/4);i++)tone(f/2*(1+.002*i),.74,'sine',.009);
      }
      r.beat++;r.wait=.3;
    }
  }
  function mirrorAt(r){
    return r.sleeves?.findIndex((_,i)=>Math.abs(pcx()-120*(i+1))<25)??-1;
  }
  function updateEcho(dt){
    updateParticles(dt);
    if(echoRoom.nawia){
      const r=echoRoom;
      nawiaArt.step(r,dt);
      if(r.wrong){
        r.wrong-=dt;
        if(r.wrong<=0){r.wrong=0;player=makePlayer(36,224-PH)}
        return;
      }
      if(r.nawia===8){
        if(atLastDoor(r)&&(pressed.interact||pressed.up)){
          player.state='idle';player.vx=0;
          for(let i=0;i<3;i++)tone(114,.14,'sine',.2,.55,i*.28);
          r.knocking=.56+.14+1;
        }
        return;
      }
      if(r.nawia===6)return stepCrossing(r,dt);
      if(r.nawia===5){
        if(r.flash>0)r.flash-=dt;
        const act=pressed.interact||pressed.up;
        if(!r.seated){
          if(act&&r.t>=1){r.seated=true;r.t=0}
          return;
        }
        if(!r.talk){
          if(r.t>=1.2)r.talk=1;
          return;
        }
        if(!act)return;
        if(r.talk===4)return enterNawia(6);
        if(r.talk===3)return openWax(10,false,()=>{game.state='play';r.talk=4});
        r.talk++;
        return;
      }
      if(r.nawia===1&&player.x>450)return enterNawia(2);
      if(pressed.up||pressed.interact){
        const i=mirrorAt(r);
        if(i<0||!r.raised)r.raised=!r.raised;
        else if(r.lift===1){
          if(r.sleeves[i])r.wrong=1;
          else{enterNawia(r.nawia+1);echoRoom.flash=.4}
        }
      }
      if(r.flash>0)r.flash-=dt;
      return;
    }
    if(arena())return passageStep(dt);
    const p=player,i=echoRoom.index,room=ECHOES[i];
    if(echoRoom.market){
      if(p.y+PH>290){enterMarketMemory(i,echoRoom.market);return}
      if(!p.onGround||!(pressed.up||pressed.interact))return;
      if(pcx()<55){leaveEcho();return}
      if(i===3&&Math.abs(pcx()-348)<26&&p.y+PH===144)enterMarketMemory(4,echoRoom.market);
      if(i===4&&Math.abs(pcx()-382)<26){
        sfx.bell();openVision('klasztor');
      }
      return;
    }
    if(p.y+PH>290){
      player=makePlayer(65,224-PH);game.fade=.4;
      return;
    }
    if(i===2&&!echoRoom.broken&&p.state==='attack'&&p.heavy&&p.hitbox&&aabb(p.hitbox,{x:224,y:0,w:16,h:224})){
      echoRoom.broken=true;shake(4);sfx.bell();
      emit(232,154,56,{colors:EMBER,spread:110,life:.8,glow:true});
    }
    if(!p.onGround)return;
    if(pcx()<52&&(pressed.up||pressed.interact)){leaveEcho();return}
    if(Math.abs(pcx()-room.x)<20&&Math.abs(p.y+PH-room.y)<2){
      const id=RELICS[i+4].id;
      if(!save.memories.includes(id)){save.memories.push(id);writeSave()}
      game.state='story';sfx.bell();
    }
  }
  function drawEchoRoom(){
    const {index:i,backdrop,broken}=echoRoom,room=ECHOES[i];
    g.fillStyle='#100b11';g.fillRect(-UX,0,W,H);
    if(ready(backdrop)){
      g.drawImage(backdrop,0,0,480,H);
      // mirrored sides fill a wider view and fade into the dark
      if(UX)for(const x of [0,960]){
        g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(backdrop,0,0,480,H);g.restore();
      }
    }
    function ledge(x,y,w,solid){
      if(x===0){x=-UX;w+=UX}
      if(x+w===480)w+=UX;
      if(solid){g.fillStyle='#0c080a';g.fillRect(x,y,w,H-y)}
      g.fillStyle='#765234';g.fillRect(x,y,w,2);
      if(ready(echoBeam))g.drawImage(echoBeam,6,38,1762,301,x,y-3,w,solid?32:21);
    }
    if(arena())return passageDraw();
    if(echoRoom.market){
      if(i===3){ledge(0,224,240,true);ledge(240,224,240,true);ledge(272,144,144,false)}
      else{ledge(0,224,160,true);ledge(256,224,224,true)}
      const x=i===3?348:382,y=i===3?144:224;
      echoIcon(3,g,38,184,68,84);echoIcon(5,g,x,y-25,75,56);
      addLight(x,y-42,80,1,'rgba(255,184,93,');
      return;
    }
    if(i===1){ledge(0,224,144,true);ledge(288,224,192,true)}
    else {ledge(0,224,240,true);ledge(240,224,240,true)}
    if(i===0)ledge(224,128,160,false);
    if(i===2&&!broken){
      echoIcon(4,g,232,112,91,232);
      addLight(230,153,62,.9,'rgba(255,98,37,');
    }
    echoIcon(3,g,38,184,68,84);
    echoIcon(5,g,room.x,room.y-25,75,56);
    echoIcon(i,g,room.x,room.y-66+Math.sin(game.t*3)*2,35,31);
    addLight(room.x,room.y-50,86,1,'rgba(255,184,93,');
  }
  function echoSides(){
    for(const d of [-1,1]){
      const span=UX+d*(echoRoom.pan||0);
      const x=240+240*d,shade=g.createLinearGradient(x-12*d,0,x+span*d,0);
      shade.addColorStop(0,'rgba(8,5,9,0)');shade.addColorStop(.75,'rgba(8,5,9,.93)');shade.addColorStop(1,'rgba(8,5,9,.97)');
      g.fillStyle=shade;g.fillRect(d<0?-span:468,0,span+12,H);
    }
  }
  function drawEchoHint(){
    if(arena())return passageHint();
    const room=ECHOES[echoRoom.index];
    const dy=touchMode?28:0;
    fadeBand(96,5+dy,288,44,'6,3,7',.84);
    if(echoRoom.market){
      const first=echoRoom.index===3,key=walkKey();
      const hint=pcx()<55?'Wróć na rynek · '+key:first?'Skocz dwa razy do ołtarza. Zbadaj pieczęć · '+key:
        pcx()<256?'Przeskocz rozpadlinę. Użyj drugiego skoku.':'Podejdź do pergaminu. Zbadaj wosk · '+key;
      lettering(first?'Żywiec · Podcienia':'Jura · Brama Krakowska',240,18+dy,14,'#ffdea4','center',HEAD);
      lettering(hint,240,34+dy,9,'#f1dec3');return;
    }
    lettering(room.name,240,18+dy,14,'#ffdea4','center',HEAD);
    lettering(pcx()<52?'Wróć do kapliczki   ·   '+walkKey():room.hint,240,34+dy,9,'#f1dec3');
  }
  function drawMemories(){
    const y=touchMode?25:13;
    dim('rgba(6,3,7,.82)');panel(55,y,370,236);
    const wax=waxList(),last=ECHOES.length+wax.length;
    const pages=memoryPages(last),current=memoryPage(Math.min(game.menu,last-1));
    lettering(current?'Pamięć wosku · co pamiętam':'Echa krain',240,y+22,current?19:21,'#ffe2ac','center',HEAD);
    ornament(240,y+39,306);
    if(pages>1){
      lettering('‹',94,y+20,26,'#ffdea4');
      lettering('›',386,y+20,26,'#ffdea4');
      area(62,y+4,65,34,null,'left');
      area(353,y+4,65,34,null,'right');
      lettering((current+1)+' / '+pages,380,y+215,11,'#edd3af');
    }
    const dy=50;
    if(!current)ECHOES.forEach((room,i)=>{
      const open=ownsRelic(room.key,save),found=save.memories.includes(RELICS[i+4].id),cy=y+43+dy*(i+.5);
      if(game.menu===i)selection(76,cy,328,dy-2);
      if(found)echoIcon(i,vctx,108,cy,41,36);
      else jewel(open?'star':'urn',108,cy,21);
      lettering(room.name,136,cy-8,15,open?'#ffdea4':'#bf9e86','left',HEAD);
      lettering(open?room.power+'   ·   '+(found?'Wspomnienie odzyskane':'Wejdź do echa'):RELICS[i+1].source,136,cy+10,10,'#dec4a5','left');
      area(76,cy-dy/2,328,dy,i);
    });
    const start=(current-1)*waxPageSize;
    if(current)wax.slice(start,start+waxPageSize).forEach((id,j)=>{
      const i=ECHOES.length+start+j,cy=y+60+j*31;
      if(game.menu===i)selection(76,cy,328,29);
      jewel('star',108,cy,17);
      lettering(waxNames[id-1],136,cy-6,14,'#ffdea4','left',HEAD);
      lettering(waxKnow[id-1],136,cy+8,9,'#dec4a5','left');
      lettering('Odtwórz',398,cy-6,9,'#dec4a5','right');
      area(76,cy-15,328,30,i);
    });
    if(!current&&wax.length){
      lettering('Pamięć wosku',365,y+21,10,'#ffdea4','right');
      area(302,y+4,51,34,null,'right');
    }
    if(game.menu===last)selection(164,y+215,152,23);
    lettering('Wróć do kapliczki',240,y+215,12,'#ffdea4');
    area(164,y+203,152,24,null,'dodge');
  }
  function drawStory(){
    const i=echoRoom.index,room=ECHOES[i],item=RELICS[i+4];
    dim('rgba(6,3,7,.7)');panel(59,31,362,214);
    echoIcon(i,vctx,240,69,75,64);
    lettering(item.name,240,111,21,'#ffe2ac','center',HEAD);
    lettering(item.effect,240,133,11,'#ebc584');
    ornament(240,148,266);
    room.story.forEach((line,n)=>lettering(line,240,166+16*n,11,'#f4dfc3'));
    selection(147,216,186,25);
    lettering('Wróć do kapliczki',240,216,12,'#ffdea4');
    area(147,201,186,30,null);
  }
  function drawPenance(){
    const y=touchMode?25:12;
    dim('rgba(6,3,7,.82)');panel(45,y,390,238);
    lettering('Droga Pokuty',240,y+22,23,'#ffe2ac','center',HEAD);
    jewel('urn',365,y+21,13);
    lettering(String(save.ash),377,y+21,12,'#ffd491','left');
    lettering('‹  Wróć',86,y+21,11,'#ecd1ad');
    area(56,y+8,62,26,null,'dodge');
    ornament(240,y+38,308);
    pathsOfPenance.forEach((path,c)=>{
      const x=117+c*123;
      lettering(path[0],x,y+52,15,'#edc68d','center',HEAD);
      for(let j=0;j<3;j++){
        const n=j*3+c,cy=y+77+33*j,active=game.menu===n,owned=save.gifts[c]>j,open=save.gifts[c]===j;
        if(j)box(x-.5,cy-21,1,10,save.gifts[c]>=j?'#dc9c4e':'#553b32');
        box(x-56,cy-12,112,24,active?'#632319':owned?'#3a2718':'#140e11');
        frameRect(x-56,cy-12,112,24,active?1:.5,active?'#f3c477':owned?'#b98244':'#603e30');
        if(owned)jewel('star',x-45,cy,12);
        else diamond(x-45,cy,2.4,open?'#dca456':'#5e4740');
        lettering(path[j*2+1],x+4,cy,10.8,owned||active?'#ffe3ab':open?'#e4c6a9':'#aa9084');
        area(x-57,cy-15,114,30,n,'inspect');
      }
    });
    const c=game.menu%3,r=Math.floor(game.menu/3),done=save.gifts[c]>r,locked=save.gifts[c]<r;
    lettering(pathsOfPenance[c][2*r+2],240,y+171,10.5,'#f5dfc4');
    const cost=giftCost[r],ok=!done&&!locked&&save.ash>=cost;
    const label=done?'Opanowano':locked?'Najpierw odblokuj poprzedni dar':ok?'Odblokuj za '+cost+' popiołu':'Brakuje '+(cost-save.ash)+' popiołu';
    if(ok)selection(143,y+198,194,23);
    lettering(label,240,y+198,12,ok?'#ffdb8d':'#ccae93');
    area(141,y+185,198,26,null);
    lettering(byTouch()?'Wybierz dar i dotknij ceny, by go odblokować':menuKeys('Strzałki   Wybór      Enter   Odblokuj      K   Wróć','Wróć','Odblokuj').replace('↑ ↓','← ↑ ↓ →'),240,y+222,8.5,'#dbbd9b');
  }
  const relicIcons=new Image(),relicHero=new Image();
  relicIcons.src='assets/hd/relikwie.webp';
  relicHero.src='assets/hd/rys_wzor.webp';
  function drawRelics(){
    const y=touchMode?25:13;
    dim('rgba(6,3,7,.8)');
    panel(43,y,394,236);
    const halo=vctx.createRadialGradient(122,y+99,4,122,y+99,83);
    halo.addColorStop(0,'#a24e27');halo.addColorStop(1,'#45131000');
    box(46,y+6,161,178,halo);
    vctx.save();
    vctx.strokeStyle='#ad7742';vctx.lineWidth=.45;
    for(const radius of [59,62]){
      vctx.beginPath();vctx.arc(121,y+95,radius,0,Math.PI*2);vctx.stroke();
    }
    if(ready(relicHero))vctx.drawImage(relicHero,69,y+12,106,159);
    vctx.restore();
    lettering(save.unmasked?'Jakub, Kat Pokutnik':'Mrokowid, Kat Pokutnik',121,y+181,12,'#ffe1ac','center',HEAD);
    function icon(i,x,cy,size){
      if(i>=4){echoIcon(i-4,vctx,x,cy,size,size);return}
      if(ready(relicIcons))vctx.drawImage(relicIcons,i*192,0,192,192,x-size/2,cy-size/2,size,size);
    }
    for(let i=0;i<RELIC_LIMIT;i++){
      const x=85+36*i,cy=y+208,id=save.equipped[i];
      diamond(x,cy,17,id?'#edb265':'#825935');
      diamond(x,cy,16,'#130d10');
      if(id)icon(RELICS.findIndex(r=>r.id===id),x,cy,22);
      else jewel('star',x,cy,10,.5);
    }
    box(196,y+21,.45,194,'#75462c');
    lettering('Relikwie',313,y+22,23,'#ffe2ac','center',HEAD);
    ornament(313,y+38,188);
    RELICS.forEach((r,i)=>{
      const yy=y+51+24*i,sel=game.menu===i,on=wearing(r.id),owned=ownsRelic(r.id,save);
      if(sel)selection(201,yy,224,23);
      if(i)fadeBand(202,yy-12,221,.4,'210,149,88',.55);
      vctx.save();
      if(!owned)vctx.globalAlpha=.48;
      icon(i,226,yy,22);
      vctx.restore();
      lettering(r.name,246,yy-6,11.8,owned?'#ffe1a6':'#c6ad99','left');
      lettering(r.effect,246,yy+7,9.3,owned?'#f0d7bf':'#c2a897','left');
      const label=on?'Założono':!owned?r.source:save.equipped.length===RELIC_LIMIT?'Brak miejsca':'Załóż';
      lettering(label,418,yy-6,8.2,on?'#ffc261':'#d8b799','right');
      area(201,yy-12,224,24,i);
    });
    const yy=y+219;
    if(game.menu===RELICS.length)selection(201,yy,65,21);
    lettering('Wróć',232,yy,11,'#ffdea4');
    area(201,yy-13,65,26,RELICS.length);
    lettering(byTouch()?'Dotknij relikwii, by ją założyć lub zdjąć':menuKeys('W / S   Wybór     Enter   Załóż lub zdejmij','','Załóż lub zdejmij'),418,yy,8.7,'#dec29d','right');
  }
  function drawShrineMenu(){
    dim('rgba(8,3,7,.65)');
    const y=touchMode?24:14;
    panel(73,y,334,240);
    titleGlow(125,y+103,76,.24);
    if(ready(painted.kapliczka))vctx.drawImage(painted.kapliczka,73,y+19,104,156);
    titleGlow(125,y+98,24,.23+.06*Math.sin(game.t*5));
    ornament(126,y+184,79);
    lettering('POPIÓŁ',126,y+196,8.5,'#dab67d','center',BODY,1.1);
    lettering(SHRINES[save.shrine].name,273,y+23,19,'#ffdea4','center',HEAD);
    ornament(273,y+37,186);
    lettering('Odzyskano siły i gromnice. Wrogowie powrócili.',273,y+49,8.5,'#d4b99e');
    const x=174,w=213;
    UPGRADES.forEach((u,i)=>{
      const lvl=save.up[u.key],cost=u.cost(lvl),sel=i===game.menu;
      const yy=y+70+i*26,ok=lvl<3 && save.ash>=cost;
      if(sel)selection(x,yy,w,24);
      lettering(u.name,x+19,yy-4,10.6,sel?'#ffe5ae':'#ebd7b6','left');
      lettering(u.desc,x+19,yy+6,8.5,'#c6aa93','left');
      for(let j=0;j<3;j++){
        diamond(x+110+10*j,yy,3.2,'#ac804d');
        diamond(x+110+10*j,yy,2.4,j<lvl?'#ffd289':'#271516');
      }
      lettering(lvl===3?'Maksimum':cost+' popiołu',x+w-7,yy,9.3,ok?'#ffdc96':'#c09986','right');
      area(x,yy-13,w,26,i);
    });
    ['Mapa i podróż','Relikwie','Droga Pokuty','Echa krain','Powstań i ruszaj dalej'].forEach((label,i)=>{
      const choice=UPGRADES.length+i,yy=y+170+Math.floor(i/2)*20,sel=game.menu===choice;
      const xx=x+(i%2)*107,width=i===4?w:105;
      if(sel)selection(xx,yy,width,19);
      else diamond(xx+8,yy,1.4,'#b38d58');
      lettering(label,xx+16,yy,11,sel?'#ffe2a9':'#e3cfb6','left');
      area(xx,yy-10,width,20,choice);
    });
    jewel('urn',101,y+214,14);
    lettering(save.ash.toLocaleString('pl-PL'),115,y+215,13,'#ffe5ae','left');
    lettering(byTouch()?'Dotknij wybranej opcji':menuKeys('W / S   Wybór      Enter   Zatwierdź      K   Wróć','Wróć'),272,y+226,8.4,'#dbbd9b');
  }
  function drawPause(){
    dim('rgba(6,3,6,.68)');
    const y=touchMode?46:36;
    panel(57,y-14,366,217);
    lettering(roman[regionIndex]+'   ·   '+regions[regionIndex].toUpperCase(),240,y+1,8.6,'#dfba80','center',BODY,1.15);
    lettering(practice?(trialWon()?'Próba ukończona':'Próba · Pauza'):'Pauza',240,y+24,27,'#f9d9a7','center',HEAD);
    ornament(240,y+42,254);
    const opts=['Wznów','Mapa','Ustawienia','Relikwie','Wyjdź do menu'];
    if(echoRoom)opts[1]=arena()?'Wróć do kapliczki':echoRoom.market?'Wróć na rynek':'Wróć do kapliczki';
    if(practice){
      opts[0]=!trialWon()?'Wznów':'Jeszcze raz';
      opts[1]=!trialWon()?'Od początku':'Wybierz próbę';
      opts[4]=!trialWon()?'Wybierz próbę':'Kampania';
    }
    opts.forEach((name,i)=>{
      if(echoRoom?.nawia&&i===1)return;
      const yy=y+57+(echoRoom?.nawia&&i>1?i-1:i)*20,sel=game.menu===i;
      if(sel)selection(74,yy,143,19);
      lettering(name,93,yy,11.8,sel?'#ffe1a7':'#ead4b5','left');
      area(74,yy-10,143,20,i);
    });
    box(224,y+54,.45,110,'#956938');
    for(const yy of [54,109,164])diamond(224,y+yy,1.6,'#e1b572');
    lettering('Sterowanie',318,y+60,14,'#e5bf89','center',HEAD);
    const keys=byTouch()?[['Ruch','Gałka po lewej'],['Skok i atak','Skok / Atak'],['Ciężkie cięcie','Mocny'],['Blok','Paruj (trzymaj)'],['Unik','Unik'],['Gromnica','Lecz'],['Modlitwa','Gałka w górę'],['Mapa','Pauza → Mapa']]:
      padKind?[['Ruch','Lewa gałka / krzyżak'],['Skok',padName(0)],['Atak',padName(2)+' / '+padName(5)],['Mocny cios',padName(7)],['Unik',padName(1)+' / '+padName(6)],['Paruj / blok',padName(4)+' (trzymaj)'],
        ['Gromnica',padName(3)],['Modlitwa','↑'],['Mapa / pauza',padName(8)+' / '+padName(9)]]:
      [['Ruch','A / D, strzałki'],['Skok','Spacja'],['Atak / mocny cios','J lub X / U'],['Unik','K / Shift / C'],['Paruj / blok','L / V (trzymaj)'],['Gromnica','F / R'],['Modlitwa','E / W'],['Mapa','Tab'],['Pauza / wyciszenie','Esc / M']];
    if(byTouch()&&!padKind){
      ['Gałka: ruch.','Przyciski po prawej: walka.','Gałka w górę: modlitwa.'].forEach((l,i)=>lettering(l,318,y+88+i*18,10.5,'#ffdfb4'));
      fadeBand(94,y+169,292,.4,'204,140,80',.75);
      lettering('Dotknij wybranej opcji',240,y+181,8.6,'#dec29d');
      return;
    }
    if(practice||echoRoom)keys.splice(padKind?7:6,padKind?1:2);
    if(padKind&&(practice||echoRoom))keys[7]=['Pauza',padName(9)];
    keys.forEach(([label,key],i)=>{
      const yy=y+75+i*(touchMode?12:10.6);
      if(i%2===0)fadeBand(228,yy-5,184,10,'183,156,111',.095);
      lettering(label,240,yy,9,'#ded1b9','left');
      lettering(key,399,yy,8.8,'#ffdfb4','right');
    });
    fadeBand(94,y+169,292,.4,'204,140,80',.75);
    lettering(byTouch()?'Dotknij wybranej opcji':menuKeys('W / S   Wybór       Enter   Zatwierdź       Esc   '+(trialWon()?'Jeszcze raz':'Wznów'),trialWon()?'Jeszcze raz':'Wznów'),240,y+181,8.6,'#dec29d');
  }

  // ink on parchment; txt() outlines letters in black, which would smudge here
  function ink(s, x, y, size, col, font) {
    vctx.font = size + 'px ' + (font || BODY);
    vctx.textAlign = 'center';
    vctx.textBaseline = 'middle';
    vctx.fillStyle = col;
    vctx.fillText(s, x, y);
  }
  function drawMap() {
    dim('rgba(4,1,3,0.6)');
    const canGo = game.mapFrom === 'shrine';
    const px = 22;
    const py = 38;
    panel(px, py, 480 - px * 2, 190);
    lettering('×',420,py+17,17,'#f1cca1');
    area(410,py+6,21,21,null,'map');
    lettering('Mapa',240,py+16,23,'#f6d7a3','center',HEAD);
    ornament(240, py + 31, 170, 1);
    // the sheet: two units per tile across, rows 5 to 36 of the level
    const mw = 405;
    const mh = 98;
    const mx = 240 - mw / 2;
    const my = py + 40;
    const K2 = mw/(LW-7);
    const X = tx => mx + (tx - 3) * K2;
    const Y = ty => my + 22 + (ty - 5) * 2.09;
    const gr = vctx.createRadialGradient(240, my + mh / 2, 20, 240, my + mh / 2, mw * 0.56);
    gr.addColorStop(0, '#b8946a');
    gr.addColorStop(0.7, '#96714a');
    gr.addColorStop(1, '#5d3f29');
    vctx.fillStyle = gr;
    vctx.fillRect(mx, my, mw, mh);
    vctx.save();
    vctx.beginPath();
    vctx.rect(mx, my, mw, mh);
    vctx.clip();
    // how far the pilgrim has been; a lit shrine is always on the map
    const far = Math.min(LW - 4, Math.max(save.far, ...litShrines().map(s => s.tx)) + 9);
    const known = tx => tx <= far;
    if (hdReady)
      for (const [name, x, y, h, flip] of bigDecor())
        if (known(x / TS) && h>45) prop(vctx, name, X(x / TS), Y(y / TS), Math.max(6, h * 0.14), flip, hdShade);
    vctx.fillStyle = '#2c1712';
    vctx.beginPath();
    vctx.moveTo(X(3), my + mh);
    for (let tx = 3; tx < LW - 4; tx++) {
      const y = Y(surfaceRow(tx));
      vctx.lineTo(X(tx), y);
      vctx.lineTo(X(tx + 1), y);
    }
    vctx.lineTo(X(LW - 4), my + mh);
    vctx.fill();
    for (let ty = 0; ty < LH; ty++)
      for (let tx = 3; tx < LW - 4; tx++) {
        const t = T(tx, ty);
        if (t === 2) box(X(tx), Y(ty), K2 + 0.1, 1.1, '#3d2218');
        else if (t === 3) {
          vctx.fillStyle = '#7a1a1c';
          vctx.beginPath();
          vctx.moveTo(X(tx), Y(ty + 1));
          vctx.lineTo(X(tx + 0.5), Y(ty) - 1);
          vctx.lineTo(X(tx + 1), Y(ty + 1));
          vctx.fill();
        }
      }
    if(WOOD)paths.forEach(([a,b],i)=>{for(const [x,y] of [a,b])if(known(x))diamond(X(x),Y(y)-4,2.4,save.paths[i]?'#82eed9':'#ffe19d')});
    if(SALT)wheels.forEach(([u,v],i)=>{
      if(known(u))diamond(X(u),Y(v)-4,2.4,save.wheels[i]?'#82eed9':'#ffe19d');
    });
    // borders between the lands and their names
    AREAS.forEach((a, i) => {
      const end = i + 1 < AREAS.length ? AREAS[i + 1].x0 : LW - 4;
      const x0 = Math.max(3, a.x0);
      if (i && known(a.x0)) for (let y = my + 3; y < my + 24; y += 4) box(X(a.x0), y, 0.6, 2, 'rgba(44,23,18,0.7)');
      if (!known(a.x0)) return;
      if(TATRY||passage){
        ink(a.short,(X(x0)+X(end))/2,my+8+(i%2)*10,7,'#33190f',HEAD);
        return;
      }
      a.short.split(' ').forEach((word, k) => ink(word, (X(x0) + X(end)) / 2, my + 9 + k * 8, 7.5, '#33190f', HEAD));
    });
    // the bell
    if (known(BELL.x / TS)) {
      if (hdReady) prop(vctx, 'dzwon', X(BELL.x / TS), Y(BELL.y / TS) + 0.5, 12);
      else diamond(X(BELL.x / TS), Y(BELL.y / TS) - 5, 3, '#7a4e30');
    }
    // lands not yet walked
    if (far < LW - 4) {
      if(WOOD||SALT)box(X(far),my,mx+mw-X(far),mh,WOOD?'#172922':'#201929');
      if(!SALT&&!WOOD&&ready(painted.pokutnik)){
        vctx.save();
        vctx.beginPath();
        vctx.rect(X(far),my,mx+mw-X(far),mh);vctx.clip();
        const art=painted.pokutnik;
        vctx.drawImage(art,0,art.height*.46,art.width*.62,art.height*.27,mx,my,mw,mh);
        vctx.restore();
      }
      const fog = vctx.createLinearGradient(X(far - 10), 0, X(far + 3), 0);
      fog.addColorStop(0, 'rgba(38,22,18,0)');
      fog.addColorStop(1, 'rgba(30,17,15,.74)');
      vctx.fillStyle = fog;
      vctx.fillRect(X(far - 10), my, mw, mh);
      const mid = (X(far + 3) + mx + mw) / 2;
      if (mx + mw - X(far + 3) > 50) ink('nieznane', mid, my + mh / 2, 12, '#ccab7b', HEAD);
    }
    const pulse = 0.5 + Math.sin(game.t * 5) * 0.5;
    for (const s of SHRINES) {
      if (!known(s.tx)) continue;
      const x = X(s.tx + 0.5);
      const y = Y(s.ty) + 0.5;
      const lit = save.lit[s.id];
      if (lit) {
        const hot = canGo && s.id === game.mapSel;
        const glow = vctx.createRadialGradient(x, y - 9, 0, x, y - 9, hot ? 19 : 12);
        glow.addColorStop(0, 'rgba(255,214,130,' + (hot ? 0.75 + pulse * 0.2 : 0.5) + ')');
        glow.addColorStop(1, 'rgba(255,190,90,0)');
        vctx.fillStyle = glow;
        vctx.fillRect(x - 20, y - 29, 40, 40);
      }
      if (hdReady) prop(vctx, lit ? 'kapliczka1' : 'kapliczka0', x, y, 19);
      else diamond(x, y - 6, 4, lit ? '#ffcf7a' : '#4a3020');
      if (canGo && s.id === game.mapSel) diamond(x, y - 24 - pulse * 2, 2.8, '#fff0c0');
    }
    const mark = (x, y, col, r) => {
      diamond(x, y, r + 1.2, '#14060a');
      diamond(x, y, r, col);
    };
    if (save.shade) mark(X(save.shade.x / TS), Y((save.shade.y + PH) / TS) - 4, '#b080ff', 2.6);
    mark(X(pcx() / TS), Y((player.y + player.h) / TS) - 4, pulse > 0.5 ? '#ff5040' : '#c8281e', 2.8);
    vctx.restore();
    frameRect(mx - 1, my - 1, mw + 2, mh + 2, 1, '#14060a');
    // legend
    const ly = my + mh + 11;
    const legend = (x, col, label) => {
      mark(x, ly, col, 2.4);
      txt(label, x + 7, ly, 6.8, '#cdb898', 'left');
    };
    legend(mx + 6, '#e03a2c', 'tu jesteś');
    if(WOOD){legend(mx+188,'#ffe19d','skrót');legend(mx+273,'#82eed9','otwarty')}
    else if(SALT){legend(mx+188,'#ffe19d','mechanizm');legend(mx+273,'#82eed9','uruchomiony')}
    if (save.shade) legend(mx + 62, '#b080ff', 'twój cień i popiół');
    const sel = SHRINES[game.mapSel];
    const many = litShrines().length > 1;
    let line = 'Podróżować można tylko od kapliczki.';
    if (canGo) line = many ? sel.name : 'Rozpal drugą kapliczkę, żeby móc podróżować.';
    txt(line, 240, ly + 15, canGo && many ? 15 : 8, '#f4d9a2', 'center', 1, canGo && many ? HEAD : undefined);
    const here = sel.id === save.shrine;
    let help = padKind ? padName(1) + ': zamknij' : touchMode ? 'Unik: zamknij' : 'K albo Esc: zamknij';
    if (canGo && many)
      help =
        (padKind ? '← →: wybór  ·  ' : touchMode ? 'Gałka: wybór  ·  ' : 'A / D: wybór  ·  ') +
        (here ? 'jesteś przy tej kapliczce' : (padKind ? padName(0) : touchMode ? 'Atak' : 'J albo Enter') + ': podróżuj') +
        '  ·  ' +
        help;
    lettering(help,240,ly+29,8.5,'#dfc4a4');
  }
  function titleGlow(x,y,r,alpha){
    const glow=vctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,'rgba(255,201,97,'+alpha+')');
    glow.addColorStop(1,'rgba(238,87,9,0)');
    box(x-r,y-r,2*r,2*r,glow);
  }
  function drawTitle(){
    const sub=game.titlePage,chapters=sub==='chapters',home=sub==='home';
    const current=chapters&&game.menu<regions.length?game.menu:regionIndex;
    const scene=chapters&&current>(game.reached??9)?null:chapters&&scenes[current]&&ready(scenes[current])?scenes[current]:painted.dawn||painted.czuwanie;
    box(0,0,W,H,'#0b1112');
    // a wider view shows the painting larger, cut at the top and bottom
    const big=W/480,cut=(big-1)*H*.5;
    if(scene&&ready(scene))vctx.drawImage(scene,0,-cut,W,H*big);
    const left=Math.max(safeL,(big-1)*111);
    const shade=vctx.createLinearGradient(0,0,(chapters?340:235)+left*1.5,0);
    shade.addColorStop(0,chapters?'#080e10fa':'#080d10a8');
    shade.addColorStop(.52,chapters?'#080e10eb':'#080d1080');
    shade.addColorStop(1,'#080d1000');
    box(0,0,W,H,shade);
    const t=game.t;
    if(!chapters&&!painted.dawn){
      const spot=(x,y,r,a)=>titleGlow(x*big,y*big-cut,r*big,a);
      spot(326,151,35,.12+.04*Math.sin(t*7)+.035*Math.cos(t*13));
      for(const [x,y] of [[225,254],[266,224],[402,233],[436,211],[461,193]])
        spot(x,y,14,.18+.12*Math.sin(t*5+x));
    }
    if(!painted.dawn)for(let i=0;i<56;i++){
      const sy=H-(i*71+t*(3+i%9))%H,sx=(i*167)%W+Math.sin(t*.7+i)*7;
      box(sx,sy,.42+i%3*.16,.7+i%4*.19,'rgba(255,193,101,'+(.34+.27*Math.sin(t*1.6+i))+')');
    }
    page(()=>drawTitleMenu(chapters,home,sub,current),left);
    if(home)txt('wersja '+VERSION,W-safeR-8,H-8,6,'#6f5d4c','right',.9);
    // Safari wipes a site's data after a week away, unless the game sits on the home screen
    if(home&&IOS_TAB){
      txt('Na iPhonie dodaj grę do ekranu początkowego (Udostępnij → Do ekranu początkowego).',left+10,H-17,5.6,'#a08a70','left',.95);
      txt('Inaczej Safari może po tygodniu skasować zapis.',left+10,H-9,5.6,'#a08a70','left',.95);
    }
  }
  function drawTitleMenu(chapters,home,tab,current){
    const t=game.t,x=111,options=titleOptions();
    if(chapters){
      lettering('Wybór rozdziału',x,32,25,'#ffe7be','center',HEAD);
      ornament(x,51,162);
    }else{
      if(ready(painted.tytul))vctx.drawImage(painted.tytul,17,26,188,63);
      else lettering('Gromnica',x,57,51,'#f3d9aa','center',LOGO);
      if(home)titleGlow(151,36,13,.22+.1*Math.sin(t*6));
      const sub=home?roman[current]+'   ·   '+regions[current].toUpperCase():
        tab==='sound'?(game.setPage==='main'?'USTAWIENIA':'KOPIA ZAPISU'):'NOWA POKUTA';
      lettering(sub,x,102,9.3,'#e1ba7d','center',BODY,1.1);
      if(tab==='sound'&&game.setPage==='restore'){
        lettering('Wczytać kopię?',x,132,12,'#fff0d3');
        lettering('Obecny postęp zostanie zastąpiony.',x,146,8.7,'#e5c7a6');
      }
      if(tab==='sound'&&game.backupNote)lettering(game.backupNote,x,240,8.6,'#ffcb94');
      if(tab==='restart'){
        lettering('Zastąpić zapis tego rozdziału?',x,132,12,'#fff0d3');
        lettering('Utracisz dotychczasowe postępy w tej krainie.',x,146,8.7,'#e5c7a6');
      }
    }
    options.forEach((name,i)=>{
      const sel=game.menu===i;
      const list=tab==='sound'&&game.setPage==='main';
      const yy=chapters?(i===regions.length?239:62+i*17):list?121+i*15.5:
        tab==='restart'||tab==='sound'&&game.setPage==='restore'?175+i*27:
        (options.length===4?131:143)+i*27;
      if(sel){
        fadeBand(x-96,yy-11,192,22,'127,35,25',.82);
        for(const d of [-1,1]){
          fadeBand(x-91,yy+d*11,182,.55,'238,178,94',.95);
          jewel('star',x+d*(list?101:chapters&&i<regions.length?84:74),yy,10);
        }
      }
      const col=sel?'#fff1c8':'#e4d8c2';
      if(chapters&&i<regions.length){
        const hidden=i>(game.reached??9);
        lettering(roman[i],x-52,yy,11,hidden?'#7d6a55':'#e1b572');
        lettering(hidden?'·  ·  ·':name,x-36,yy,13,hidden?'#7d6a55':col,'left');
      }else if(list){settingRow(i,x-96,x+96,yy,12,sel,name);return}
      else lettering(name,x,yy,chapters?12:15,col,'center',BODY,.4);
      area(x-85,yy-(chapters?8.5:12),170,chapters?17:24,i);
    });
    if(chapters&&game.deniedIX&&current===8)lettering('Najpierw uderz w ósmy dzwon',x,228,9,'#ffcb94');
    else if(chapters&&game.deniedLocked&&current>(game.reached??9))lettering('Ten rozdział jeszcze przed tobą',x,228,9,'#ffcb94');
    else if(chapters&&asTrial(game.menu)){
      lettering('Próba: osobny zapis i gotowe dary, bez kampanii',x,228,7.2,'#cfbda2');
    }
    if(!byTouch()){
      lettering(menuKeys('W / S   Wybór       Enter   Zatwierdź'+(home?'':'       Esc   Wróć'),home?'':'Wróć'),x,254,8.6,'#cfbda2');
    }
  }

  function drawEnding() {
    const a = clamp(game.endT / 2, 0, 1);
    dim('rgba(0,0,0,' + a * 0.85 + ')');
    txt(SOURCE?'Dziewiąty dzwon':TATRY?'Siódmy dzwon':pieniny?'Szósty dzwon':passage?'Piąty dzwon':HIGH?'Wiatr poniósł czwarte bicie':WOOD?'Dzwon wrócił na polanę':SALT?'Woda ucichła pod Kaplicą':'Pierwszy dzwon nad Łańcutem', 240, 78, 25, '#f4d9a2', 'center', a, HEAD);
    ornament(240, 97, 240, a);
    txt(
      pieniny?'Za wodą, wysoko nad lasem, zabielały Tatry.':passage?'Karty znieruchomiały. Z dołu dobiegł stuk żerdzi o burtę.':SOURCE?'Woda oddała mu twarz.':TATRY?'Za granią, daleko na zachodzie, odezwał się głos spod wody.':HIGH?(save.ostap?'Zza przełęczy dobiegł głos skazańca. „Kacie, pamiętasz już?”':'Piąty dzwon odezwał się w ruinach klasztoru.'):WOOD?'Na południu, ponad buczyną, uniósł się dym.':SALT?'W górze odezwał się dzwon. Ruszył stary wyciąg.':'Przez Pogórze Dynowskie, potem w górę Sanu. Drugi dzwon wołał spod ziemi.',
      240,
      114,
      9,
      '#d6c2a4',
      'center',
      a
    );
    const mins = Math.floor(save.time / 60);
    const secs = Math.floor(save.time % 60);
    txt('Czas: ' + mins + ' min ' + secs + ' s  ·  Śmierci: ' + save.deaths, 240, 142, 9, '#b39c88', 'center', a);
    txt(castleTrial?'Koniec próby':SOURCE?'Koniec dziewiątego rozdziału':TATRY?'VIII  ·  Matka Niepogody':pieniny?'VII  ·  Podhale i Tatry':passage?'VI  ·  Pieniny':HIGH?'V  ·  Doliny i Jura':WOOD?'IV  ·  Czarne Połoniny':SALT?'III  ·  Knieja Zabłąkanych':'II  ·  Żupa Łez', 240, 176, 28, '#efe0c2', 'center', a, HEAD);
    if (game.endT > 3) area(110,182,260,50,null);
    if (game.endT > 3)
      txt((padKind?padName(0):touchMode?'Atak':'Enter')+(castleTrial?'  ·  Opcje próby':SOURCE?'  ·  Wejdź do źródła':TATRY?'  ·  Zejdź z Rysów':pieniny?'  ·  Wejdź na Podhale':passage?'  ·  Zejdź nad Dunajec':HIGH?'  ·  Zejdź w doliny':WOOD?'  ·  Wyjdź na połoniny':SALT?'  ·  Wyjedź na powierzchnię':'  ·  Zjedź do szybu'), 240, 206, 8, '#b39c88', 'center', a);
  }

  function chooseMusic() {
    const st = game.state==='relics'?game.relicFrom:game.state;
    if(echoRoom?.finale)setMusic('swit',echoRoom.elapsed<35.4?0:1);
    else if(echoRoom?.nawia||st==='sourceWhite')setMusic('piesn',.35);
    // po ukończeniu gry w menu jest świt
    else if(st==='title'&&painted.dawn)setMusic('swit',1);
    else if (st === 'title') setMusic('tytul', 1);
    else if (st === 'ending' || st === 'wax') setMusic('piesn', 1);
    else if (game.bossActive || (arena() && echoRoom.duel.hp) || (boss && boss.state === 'dying')) setMusic('walka', st === 'pause' || st === 'settings' || st === 'map' ? 0.4 : 1);
    else setMusic(castleRoom>=0?'zamek':HIGH&&!SOURCE?'gory':'droga', castleRoom===1?0:st === 'pause' || st === 'settings' || st === 'map' ? 0.4 : st === 'dying' ? 0.25 : st === 'shrine' ? 0.6 : 1);
  }

  // ---------------------------------------------------------------- loop
  let last = performance.now();
  let acc = 0, rate = 0;
  function frame(now) {
    const el = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (artMissing(el)) {
      acc = 0;
      for (const k in queued) delete queued[k];
      // a short wait keeps the last picture on the screen
      if (loading.t > 0.35) drawLoading();
      updateMusic(el);
      return requestAnimationFrame(frame);
    }
    acc += el;
    pollPad();
    chooseMusic();
    if (touchMode) touchUI.classList.toggle('menu', game.state !== 'play');
    updateMusic(el);
    // The screen's clock is never exactly 1/60 s, so a plain count of steps now and then
    // gives one picture no step and the next one two: a small jerk every second or two.
    // A screen at 60, 120 or 240 Hz therefore gets an exact share of a step per picture,
    // and one at 50, 90 or 144 Hz moves the world by the time of its own picture (pace).
    rate = rate ? rate * 0.95 + el * 0.05 : el;
    const share = DT / rate, whole = Math.round(share);
    const even = (share < 0.97 && Math.abs(1 / share - Math.round(1 / share)) < 0.06) || (whole >= 1 && whole <= 4 && Math.abs(share - whole) < 0.06 * whole);
    const exact = share >= 0.97 ? DT / whole : DT * Math.max(1, Math.round(1 / share));
    if (even && Math.abs(el - exact) < 0.0012) acc += exact - el;
    let n = 0;
    const pace = !even;
    while ((pace ? acc > 1e-6 : acc >= DT - 1e-6) && n < 6) {
      const d = pace ? Math.min(acc, DT) : DT;
      // Slow time keeps sixty pictures a second, each one moving less.
      let k = 1;
      if (fx.slow > 0 && game.state === 'play') {
        fx.slow -= d;
        k = fx.slowK + (1 - fx.slowK) * clamp(1 - fx.slow / 0.25, 0, 1);
      } else fx.slow = 0;
      fx.k = k;
      step(d * k);
      fx.k = 1;
      acc -= d;
      n++;
    }
    if (n === 6 || pace) acc = 0;
    // The world moves 60 times a second. A faster screen would only get
    // copies of the same picture, so they are not drawn.
    if (n || stale) {
      stale = false;
      render();
    }
    requestAnimationFrame(frame);
  }
  game.fade = 1;
  requestAnimationFrame(frame);
  view.focus();
  if(practice||SALT||WOOD||castleTrial)startRun(!hasSave);
  if(castleTrial&&save.bossDead){game.state='castleChoice';game.menu=0}

  // hooks for automated tests
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:' || /[?&]test\b/.test(location.search)) window.gromnica = {
    get passage(){return (passage||arena())&&{room:echoRoom?.index,hp:echoRoom?.duel?.hp,duel:echoRoom?.duel,area:game.area,group:gathering?.id}},
    get castleRoom(){return castleRoom},
    game,
    // draws one picture by hand, for tests in a page the browser keeps in the background
    render,
    get player() {
      return player;
    },
    get boss() {
      return boss;
    },
    get enemies() {
      return enemies;
    },
    get save() {
      return save;
    },
    step,
    audio: () => ({
      buffers: Object.keys(buffers).length,
      html: Object.keys(htmlSounds).length,
      music: music.name,
      playing: Object.keys(tracks).filter(k => tracks[k].on)
    }),
    tile: (tx, ty) => T(tx, ty),
    row: tx => surfaceRow(tx),
    spawn: (type, tx) => { const e = makeEnemy(type, tx, surfaceRow(tx)); enemies.push(e); return e; },
    get urns() { return URNS; },
    get paths() { return typeof paths === 'undefined' ? [] : paths; },
    teleport(tx, ty) {
      player.x = tx * TS;
      player.y = ty * TS - player.h;
      player.vx = 0;
      player.vy = 0;
      snapCamera();
    }
  };
})();
