'use strict';
// GROMNICA: a 2D soulslike set in Polish folk horror.
// The level and ground are generated in code; art and sound come from assets/.
(() => {
  const W = 480;
  const H = 270;
  const TS = 16;
  const LW = 220;
  const LH = 40;
  const DT = 1 / 60;

  // ---------------------------------------------------------------- canvas
  const view = document.getElementById('game');
  const vctx = view.getContext('2d');
  const mk = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  // the world is laid out in 480x270 units and drawn RS times larger,
  // so sprites keep their detail while tiles stay crisp
  let RS = 2;
  const buf = mk(W * RS, H * RS);
  const g = buf.getContext('2d');
  const dark = mk(W, H); // only soft gradients, so a small canvas is enough
  const dctx = dark.getContext('2d');
  let K = 1;
  let touchMode = false; // set when on-screen controls are shown
  function resize() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    const dpr = window.devicePixelRatio || 1;
    view.style.width = Math.floor(W * s) + 'px';
    view.style.height = Math.floor(H * s) + 'px';
    view.width = Math.max(W, Math.floor(W * s * dpr));
    view.height = Math.max(H, Math.floor(H * s * dpr));
    K = view.width / W;
    const rs = Math.max(2, Math.min(touchMode ? 3 : 4, Math.ceil(K - 0.1)));
    if (rs !== RS) {
      RS = rs;
      buf.width = W * RS;
      buf.height = H * RS;
    }
  }
  addEventListener('resize', resize);
  resize();

  const snap = v => Math.round(v * RS) / RS;

  // ---------------------------------------------------------------- HD art
  // Painted backgrounds, ground textures and props (tools/build_hd.py). Until
  // all of them load, or if one is missing, the older pixel art is used.
  const HD = window.GROMNICA_HD || null;
  const hdImg = {};
  let hdReady = false;
  let hdShade = null; // the props as dark shapes, for the distance
  if (HD) {
    const names = ['tlo_niebo', 'tlo_daleko', 'tlo_srodek', 'tlo_blisko', 'ziemia', 'skala', 'popiol', 'drewno', 'rekwizyty'];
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
      im.src = 'assets/hd/' + n + '.webp';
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
  let sprWhite = null;
  let sprReady = false;
  if (SPR) {
    sprImg = new Image();
    sprImg.onload = () => {
      sprWhite = mk(sprImg.width, sprImg.height);
      const c = sprWhite.getContext('2d');
      c.drawImage(sprImg, 0, 0);
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = '#ffffff';
      c.fillRect(0, 0, sprWhite.width, sprWhite.height);
      sprReady = true;
    };
    sprImg.src = 'assets/sprites.webp';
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
      g.drawImage(sprWhite, f[0], f[1], f[2], f[3], f[4] / k, f[5] / k, f[2] / k, f[3] / k);
    }
    g.restore();
    return true;
  }

  // The player, Kat Pokutnik: assets/bohater.png (tools/build_hero.py), 8 frames
  // per row, one art pixel per world pixel. If it is missing, the NightBrand
  // knight from the atlas is used instead.
  const HERO = {
    w: 96,
    h: 128,
    x: 48, // body axis and feet line inside a frame
    y: 115,
    anims: {
      idle: [0, 1, 2, 3],
      run: [4, 5, 6, 7],
      atk1: [8, 9, 10, 11],
      atk2: [12, 13, 14, 15],
      atk3: [16, 17, 18, 19],
      air: [20, 21, 22, 23],
      roll: [24, 25, 26, 27],
      jump: [28],
      fall: [29],
      parry: [30, 31],
      hurt: [32, 33],
      kneel: [34, 35],
      death: [36, 37, 38, 39]
    },
    // the sheet puts the lowest pixel on the feet line; in the air frames that is
    // the sword, so lower them to keep the body in place
    drop: { 22: 4, 23: 14 }
  };
  const heroImg = new Image();
  let heroWhite = null;
  heroImg.onload = () => {
    const im = mk(heroImg.width, heroImg.height);
    const c = im.getContext('2d');
    c.drawImage(heroImg, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, im.width, im.height);
    heroWhite = im;
  };
  heroImg.onerror = () => {
    heroImg.onerror = null;
    heroImg.src = 'assets/bohater.png';
  };
  heroImg.src = 'assets/hd/bohater.webp'; // same layout, four times larger (tools/build_hero_hd.py)
  function drawHero(anim, i, x, by, dir, flash, alpha) {
    const list = HERO.anims[anim];
    const n = list[Math.min(list.length - 1, Math.max(0, Math.floor(i)))];
    const k = heroImg.width / (8 * HERO.w);
    const sx = (n % 8) * HERO.w * k;
    const sy = Math.floor(n / 8) * HERO.h * k;
    const put = im => g.drawImage(im, sx, sy, HERO.w * k, HERO.h * k, -HERO.x, (HERO.drop[n] || 0) - HERO.y, HERO.w, HERO.h);
    g.save();
    g.translate(snap(x), snap(by));
    if (dir < 0) g.scale(-1, 1);
    g.imageSmoothingEnabled = k > 1;
    g.imageSmoothingQuality = 'high';
    g.globalAlpha = alpha === undefined ? 1 : alpha;
    put(heroImg);
    if (flash > 0) {
      g.globalAlpha *= flash;
      put(heroWhite);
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
      if (stickId !== null) return;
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
  const GPMAP = {
    0: 'jump',
    2: 'attack',
    1: 'dodge',
    4: 'parry',
    5: 'parry',
    6: 'parry',
    7: 'dodge',
    3: 'heal',
    8: 'map',
    9: 'pause'
  };
  GPMAP[12] = 'up';
  GPMAP[13] = 'down';
  GPMAP[14] = 'left';
  GPMAP[15] = 'right';
  function pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let pad = null;
    for (const p of pads) if (p) pad = pad || p;
    const now = {};
    if (pad) {
      for (const i in GPMAP) if (pad.buttons[i] && pad.buttons[i].pressed) now[GPMAP[i]] = true;
      const ax = pad.axes[0] || 0;
      const ay = pad.axes[1] || 0;
      if (ax < -0.4) now.left = true;
      if (ax > 0.4) now.right = true;
      if (ay < -0.6) now.up = true;
      if (ay > 0.6) now.down = true;
    }
    for (const a in now)
      if (!gpHeld[a]) {
        queued[a] = true;
        audioInit();
      }
    gpHeld = now;
  }

  // ---------------------------------------------------------------- audio
  // Sounds and music come from NightBrand (tools/copy_audio.py). Each sound
  // falls back to the synthesized one when its file did not load.
  const AUDIO_DIR = 'assets/audio/';
  // loudness of each file (mean dB, measured with ffmpeg volumedetect);
  // play() evens them out to one level
  const SAMPLE_DB = {
    armor: -21.6,
    back: -23.7,
    blast: -13.6,
    block1: -23.2,
    block2: -26.9,
    cloth1: -39.3,
    cloth2: -38.0,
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
  const MUSIC_VOL = 0.4;
  let AC = null;
  let master = null;
  let sfxBus = null;
  let droneGain = null;
  let noiseBuf = null;
  const buffers = {};
  const htmlSounds = {};
  const tracks = {};
  let music = { name: null, level: 1 };
  const SETTINGS_KEY = 'gromnica_ustawienia_v1';
  let muted = false;
  let musicOn = true;
  try {
    const st = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    muted = !!st.muted;
    musicOn = st.music !== false;
  } catch (err) {
    /* no saved settings */
  }
  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ muted, music: musicOn }));
    } catch (err) {
      /* storage may be unavailable */
    }
  }
  function audioInit() {
    if (AC) {
      if (AC.state === 'suspended') AC.resume();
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
  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    saveSettings();
  }
  function toggleMusic() {
    musicOn = !musicOn;
    saveSettings();
  }
  // plays a sample; vol 1 is the common level. Returns false if it is missing.
  function play(name, vol, rate) {
    if (!AC || muted) return !!AC;
    const gain = (vol === undefined ? 1 : vol) * Math.pow(10, (-24 - SAMPLE_DB[name]) / 20) * 0.9;
    const r = (rate || 1) * (1 + (Math.random() - 0.5) * 0.08);
    const b = buffers[name];
    if (b) {
      const s = AC.createBufferSource();
      s.buffer = b;
      s.playbackRate.value = r;
      const gn = AC.createGain();
      gn.gain.value = gain;
      s.connect(gn).connect(sfxBus);
      s.start();
      return true;
    }
    const h = htmlSounds[name];
    if (h) {
      const a = h.cloneNode();
      a.volume = Math.max(0, Math.min(1, gain * 0.5));
      a.playbackRate = r;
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
    if (droneGain) droneGain.gain.value = musicOn ? 0 : 0.035;
    if (music.name && !tracks[music.name]) {
      const a = new Audio(AUDIO_DIR + 'music_' + music.name + '.mp3');
      a.loop = true;
      a.preload = 'auto';
      a.volume = 0;
      tracks[music.name] = { a, vol: 0 };
    }
    for (const name in tracks) {
      const tr = tracks[name];
      const target = name === music.name && musicOn && !muted ? MUSIC_VOL * music.level : 0;
      const speed = target > tr.vol ? 0.5 : 0.8;
      tr.vol = target > tr.vol ? Math.min(target, tr.vol + speed * dt) : Math.max(target, tr.vol - speed * dt);
      tr.a.volume = Math.max(0, Math.min(1, tr.vol));
      if (target > 0 && tr.a.paused) tr.a.play().catch(() => {});
      if (tr.vol <= 0 && !tr.a.paused) {
        tr.a.pause();
        // a track that ended its turn starts from the top next time
        if (name !== music.name) tr.a.currentTime = 0;
      }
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
  const STEPS = ['step1', 'step2', 'step3', 'step4', 'step5'];
  const sfx = {
    swing: combo => play(['swing1', 'swing2', 'swing3'][combo || 0], 0.9) || noise(0.12, 0.22, 3000, 'highpass'),
    swingE: () => play('cloth2', 0.9, 0.75) || noise(0.2, 0.18, 900, 'bandpass'),
    hit: big => {
      if (big ? play('hit3', 1.1) : any(['hit1', 'hit2'], 0.9)) return;
      tone(big ? 90 : 140, 0.18, 'square', 0.12, 0.4);
      noise(0.12, big ? 0.4 : 0.25, 900);
    },
    parry: () => {
      tone(1760, 0.6, 'triangle', 0.05);
      tone(2637, 0.45, 'sine', 0.035);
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
    jump: () => play('cloth1', 0.7, 1.15) || tone(300, 0.08, 'square', 0.04, 1.6),
    land: () => any(STEPS, 0.55, 0.9) || noise(0.06, 0.08, 400),
    step: () => any(STEPS, 0.3),
    dodge: () => play('cloth2', 1, 0.95) || noise(0.25, 0.15, 700, 'bandpass'),
    guard: () => play('cloth1', 0.7, 1.3) || tone(440, 0.06, 'triangle', 0.05),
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
  const SAVE_KEY = 'gromnica_save_v1';
  function freshSave() {
    return {
      shrine: 0,
      lit: [true, false],
      ash: 0,
      up: { hp: 0, dmg: 0, flask: 0 },
      bossDead: false,
      shade: null,
      deaths: 0,
      time: 0,
      far: 0 // the easternmost tile reached, for the map
    };
  }
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const s = Object.assign(freshSave(), JSON.parse(raw));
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
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (err) {
      /* storage may be unavailable; the run still works */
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
  function T(x, y) {
    if (x < 0 || x >= LW) return 1;
    if (y < 0 || y >= LH) return 0;
    return tiles[y * LW + x];
  }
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
  fill(86, 28, 119, LH - 1); // road of the biesy
  plat(113, 118, 25); // climb
  plat(107, 112, 22);
  plat(113, 118, 19);
  fill(120, 16, 164, LH - 1); // the cliff of crosses
  fill(165, 30, 215, LH - 1); // field of heat (arena)
  fill(216, 0, LW - 1, LH - 1); // right wall

  const SHRINES = [
    { id: 0, tx: 8, ty: 30, name: 'Kapliczka przy Rozstajach' },
    { id: 1, tx: 153, ty: 16, name: 'Kapliczka nad Urwiskiem' }
  ];
  for (const s of SHRINES) {
    s.x = s.tx * TS;
    s.y = s.ty * TS;
  }
  const BELL = { x: 208 * TS, y: 30 * TS };
  const SPAWNS = [
    ['utopiec', 26, 30],
    ['utopiec', 46, 28],
    ['ognik', 68, 19],
    ['utopiec', 93, 28],
    ['ognik', 99, 22],
    ['bies', 106, 28],
    ['ognik', 131, 9],
    ['utopiec', 137, 16],
    ['bies', 144, 16]
  ];
  const SIGNS = [
    {
      tx: 13,
      lines: ['A / D albo strzałki: ruch', 'Spacja: skok (przytrzymaj, by skoczyć wyżej)'],
      touch: ['Gałka po lewej: ruch', 'Skok: przytrzymaj, by skoczyć wyżej']
    },
    {
      tx: 19,
      lines: ['J: cięcie mieczem', 'trzy cięcia z rzędu to pełne combo'],
      touch: ['Atak: cięcie mieczem', 'trzy cięcia z rzędu to pełne combo']
    },
    {
      tx: 33,
      lines: ['K albo Shift: unik', 'w uniku przenikasz wrogów i ciosy'],
      touch: ['Unik: przewrót', 'w uniku przenikasz wrogów i ciosy']
    },
    {
      tx: 39,
      lines: ['L: parowanie, tuż przed ciosem wroga', 'po udanym parowaniu tnij: kontra zadaje potrójne rany'],
      touch: ['Paruj: tuż przed ciosem wroga', 'po udanym parowaniu tnij: kontra zadaje potrójne rany']
    },
    {
      tx: 49,
      lines: ['F: zapal gromnicę i ulecz rany', 'E przy kapliczce: modlitwa, odpoczynek, dary'],
      touch: ['Lecz: zapal gromnicę i ulecz rany', 'gałka w górę przy kapliczce: modlitwa, dary']
    },
    { tx: 89, lines: ['Czerwona poświata zapowiada cios,', 'którego nie da się sparować. Zrób unik.'] },
    { tx: 158, lines: ['Za urwiskiem, na uroczysku,', 'czeka Strzyga. Ma dwie dusze.'] }
  ];
  const AREAS = [
    { x0: 0, name: 'Rozstaje Popiołów' },
    { x0: 52, name: 'Kolczasta Rozpadlina' },
    { x0: 87, name: 'Gościniec Biesów' },
    { x0: 120, name: 'Urwisko Krzyży' },
    { x0: 166, name: 'Uroczysko Strzygi' }
  ];
  function surfaceRow(tx) {
    for (let y = 0; y < LH; y++) if (T(tx, y) === 1) return y;
    return LH;
  }

  // ---------------------------------------------------------------- prerender: level
  const levelCanvas = mk(LW * TS, LH * TS);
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
      const rocky = x >= 120 * TS && x < 165 * TS;
      const burnt = x >= 165 * TS;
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
      const burnt = tx >= 165;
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
      } else if (roll < 0.215 && (tx < 120 || burnt)) {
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
  (function buildLevel() {
    const c = levelCanvas.getContext('2d');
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
      if (near(tx, SHRINES) || near(tx, SIGNS) || Math.abs(tx - 208) < 4) continue;
      const bx = tx * TS + ((r() * 8) | 0);
      const by = sy * TS;
      const roll = r();
      if (roll < 0.07) {
        const n = 1 + ((r() * 3) | 0);
        for (let i = 0; i < n; i++) {
          const hh = 4 + ((r() * 6) | 0);
          const cx = bx + i * 3;
          R(cx, by - hh, 2, hh, '#d8ccb0');
          R(cx, by - hh, 1, hh, '#efe6d0');
          R(cx - 1, by - 2, 4, 2, '#c8b898');
          const hx = bx + 1 + i * 5; // the painted candle is larger
          const h = 8 + hh * 1.4;
          candles.push({ x: cx + 1, y: by - hh - 2, hx, hy: by + 0.5 - h, ph: r() * 10 });
          decor.push(['swieca', hx, by + 2, h]);
        }
      } else if (roll < 0.12) {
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
    for (const tx of [126, 134, 147]) {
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
  })();

  // ---------------------------------------------------------------- HD level
  // The ground is painted from textures in strips, the first time each one
  // comes on screen; only the strips around the camera are kept.
  const STRIP = 256;
  const strips = new Map();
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
    const TEX = { ziemia: tex('ziemia', 0.2), skala: tex('skala', 0.09), popiol: tex('popiol', 0.2) };
    const groundOf = tx => (tx >= 165 ? 'popiol' : tx >= 120 ? 'skala' : 'ziemia');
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
          for (let k = 0; k < 4; k++) {
            c.beginPath();
            c.ellipse(ex - side, ty * TS + 3 + k * 4, 2 + r() * 2.2, 2 + r() * 3, r(), 0, 7);
            c.fill();
          }
        }
      }
    }
    // stone gives way to earth gradually
    c.globalCompositeOperation = 'source-atop';
    shadeMap = shadeMap || groundShade();
    c.imageSmoothingEnabled = true;
    c.drawImage(shadeMap, 0, 0, LW * TS, LH * TS);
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
    for (let tx = t0; tx <= t1; tx++) {
      const ty = surfaceRow(tx);
      if (ty >= LH || ty < 1 || T(tx, ty - 1) === 3) continue;
      const r = mulberry32(tx * 57 + 11);
      const cols =
        tx >= 165
          ? ['#1c1416', '#33282a', '#564a48', '#7d6c66']
          : tx >= 120
            ? ['#1b1513', '#322720', '#4d3c2c', '#6d573c']
            : ['#1d140f', '#37281a', '#594022', '#856232'];
      const y = ty * TS;
      const tufts = tx >= 120 && tx < 165 ? 0.35 : 0.7;
      if (r() < tufts) {
        const name = ['trawa1', 'trawa2', 'trawa3'][(r() * 3) | 0];
        prop(c, name, tx * TS + r() * TS, y + 2.5, 7 + r() * 8, r() < 0.5, tx >= 165 ? hdShade : null);
      }
      c.lineCap = 'round';
      for (let i = 0; i < 46; i++) {
        const bx = tx * TS + r() * TS;
        const up = r() * r() * 5 + 0.6;
        const down = r() * 4;
        c.strokeStyle = cols[Math.min(3, (r() * 2 + (i / 46) * 2) | 0)];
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
          if (first || last) {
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
    if (bigList) return bigList;
    bigList = [];
    const r = mulberry32(404);
    const busy = SHRINES.concat(SIGNS, [{ tx: 208 }, { tx: 126 }, { tx: 134 }, { tx: 147 }]);
    for (let tx = 5; tx < LW - 8; tx += 4 + ((r() * 5) | 0)) {
      const row = surfaceRow(tx);
      if (row >= LH || T(tx, row - 1) !== 0 || surfaceRow(tx - 2) !== row || surfaceRow(tx + 2) !== row) continue;
      if (busy.some(b => Math.abs(b.tx - tx) < 4)) continue;
      const set =
        tx >= 165
          ? ['drzewo2', 'totem', 'czaszka', 'kamien', 'drzewo4']
          : tx >= 120
            ? ['kamien', 'krzyz', 'drzewo1', 'krzyz']
            : ['drzewo1', 'plot', 'drzewo3', 'pien', 'plot', 'kamien', 'drzewo4'];
      const name = set[(r() * set.length) | 0];
      const full = HD.props[name][3] / HD.scale;
      bigList.push([name, tx * TS + 8, row * TS + 3, (name === 'krzyz' ? 40 : full) * (0.85 + r() * 0.3), r() < 0.5]);
    }
    return bigList;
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
  // The sky stays fixed. Snap adjacent tiles to the same device pixel.
  function drawBackgroundHD(cx, cy) {
    const lift = touchMode ? 16 : 0;
    // Keep the eclipse circular, fit the glow below it to the distant ridge.
    const sky = hdImg.tlo_niebo;
    const split = 95 - lift / 2;
    g.drawImage(sky, 0, 0, 1536, 336, 0, split - 105, W, 105);
    g.drawImage(sky, 0, 336, 1536, 688, 0, split, W, 116 - lift);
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
  const sky = mk(W, H);
  (function buildSky() {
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
  })();
  function buildLayer(f, seed, draw) {
    const w = W + Math.ceil(LW * TS * f) + 4;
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
  const layers = [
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
  (function loadBackground() {
    let left = bgLayers.length + 1;
    const load = (im, name) => {
      im.onload = () => {
        if (--left === 0) bgReady = true;
      };
      im.src = 'assets/tlo1_' + name + '.png';
    };
    load(bgSky, 'niebo');
    for (const L of bgLayers) load((L.im = new Image()), L.src);
  })();
  function drawBackground(cx, cy) {
    if (!bgReady) {
      g.drawImage(sky, 0, 0);
      for (const L of layers) g.drawImage(L.c, -Math.round(cx * L.f), Math.round(-((cy - 300) * L.f * 0.6)) - 10);
      return;
    }
    g.drawImage(bgSky, 0, 0);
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
  (function () {
    const c = vignette.getContext('2d');
    const gr = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(0,0,0,0.6)');
    c.fillStyle = gr;
    c.fillRect(0, 0, W, H);
  })();
  const flakes = [];
  for (let i = 0; i < 70; i++)
    flakes.push({ x: Math.random() * W, y: Math.random() * H, s: Math.random(), ph: Math.random() * 6 });

  // ---------------------------------------------------------------- physics
  function collideX(e) {
    e.hitWall = false;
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
    const prevBottom = e.y + e.h;
    e.x += e.vx * dt;
    collideX(e);
    e.y += e.vy * dt;
    collideY(e, prevBottom);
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
    banner: null,
    area: -1,
    bossActive: false,
    deathT: 0,
    endT: 0,
    titleCam: 0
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
  const maxFlasks = () => 3 + save.up.flask;
  const dmgMul = () => 1 + 0.25 * save.up.dmg;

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
      dodgeBuf: 0,
      parryBuf: 0,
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
  const ETYPES = {
    utopiec: { w: 18, h: 44, hp: 34, ash: 30 },
    bies: { w: 36, h: 60, hp: 100, ash: 80 },
    ognik: { w: 14, h: 14, hp: 16, ash: 25, fly: true },
    boss: { w: 32, h: 84, hp: 560, ash: 1500 }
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
      state: d.fly ? 'idle' : type === 'utopiec' ? 'hidden' : 'patrol',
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
  function spawnWorld() {
    enemies = SPAWNS.map(s => makeEnemy(s[0], s[1], s[2]));
    corpses = [];
    projs = [];
    hazards = [];
    boss = save.bossDead ? null : makeEnemy('boss', 200, 30);
    if (boss) boss.state = 'dormant';
    game.bossActive = false;
  }
  function startRun(fresh) {
    if (fresh) {
      save = freshSave();
      writeSave();
      hasSave = true;
    }
    const s = SHRINES[save.shrine];
    player = makePlayer(s.x + 20, s.y - PH);
    spawnWorld();
    parts.length = 0;
    floaters.length = 0;
    game.state = 'play';
    game.fade = 1;
    game.area = -1;
    snapCamera();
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
  function float(x, y, text, col) {
    floaters.push({ x, y, text, col: col || '#e8d8a8', t: 0 });
  }
  function banner(title, sub, big) {
    game.banner = { title, sub: sub || '', t: 0, big: !!big };
  }
  function shake(a) {
    game.shake = Math.max(game.shake, a);
  }

  // ---------------------------------------------------------------- combat
  const ATK = [
    { wind: 0.07, act: 0.09, rec: 0.2, dmg: 11, w: 34, h: 44, kb: 90, a0: -1.9, a1: 0.7 },
    { wind: 0.07, act: 0.09, rec: 0.2, dmg: 12, w: 34, h: 44, kb: 90, a0: 1.0, a1: -1.5 },
    { wind: 0.14, act: 0.11, rec: 0.32, dmg: 22, w: 40, h: 46, kb: 220, a0: -2.6, a1: 1.1 }
  ];
  const AIR = { wind: 0.05, act: 0.12, rec: 0.16, dmg: 11, w: 38, h: 50, kb: 70, a0: -2.2, a1: 1.6 };
  const PARRY_WIN = 0.2;

  function hitPlayer(dmg, srcX, parryable) {
    const p = player;
    if (!p || p.state === 'dead' || game.state !== 'play') return null;
    const side = srcX >= p.x + p.w / 2 ? 1 : -1;
    if (p.state === 'parry' && p.t < PARRY_WIN && parryable && side === p.dir) return 'parry';
    if (p.inv > 0 || p.dodging) return null;
    p.hp -= dmg;
    p.inv = 0.9;
    emit(p.x + p.w / 2, p.y + 18, 16, { colors: BLOOD, spread: 90, vy: -60, life: 0.8, stick: true });
    shake(5);
    game.hitstop = 0.07;
    sfx.hurt();
    if (p.hp <= 0) {
      killPlayer();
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
    sfx.parry();
    game.hitstop = 0.16;
    game.flash = 0.35;
    shake(4);
    const cx = p.x + p.w / 2 + p.dir * 10;
    emit(cx, p.y + 18, 24, { colors: SPARK, spread: 140, life: 0.4, glow: true, grav: 200 });
    float(cx, p.y - 14, 'SPAROWANO', '#fff0c0');
    p.state = 'idle';
    p.t = 0;
    p.glow = 0.6;
  }
  function invulnerable(e) {
    return e.type === 'boss' && ['dormant', 'intro', 'phase', 'dying'].includes(e.state);
  }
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
      e.riposte = false;
      e.stun = Math.min(e.stun, 0.3);
    }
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
    sfx.hit(rip || finisher);
    if (rip) float(cx, e.y - 8, 'KONTRA ' + d, '#ffd070');
    if (e.type !== 'boss' && (e.state === 'patrol' || e.state === 'idle'))
      e.state = e.type === 'ognik' ? 'hunt' : 'chase';
    if (e.hp <= 0) {
      killEnemy(e);
      return;
    }
    const light = e.type === 'utopiec' || e.type === 'ognik';
    const heavyHit = e.type === 'bies' && (finisher || rip);
    if ((light || heavyHit) && e.state !== 'stun') {
      e.state = 'stagger';
      e.t = 0;
      e.atk = null;
    }
    if (e.type !== 'boss') e.vx = dir * kb * (e.type === 'bies' ? 0.5 : 1);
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
      return;
    }
    e.alive = false;
    sfx.edie(e.type);
    corpses.push({ type: e.type, x: cx, by: e.y + e.h, dir: e.dir, t: 0 });
    emit(cx, cy, 30, {
      colors: e.type === 'ognik' ? ['#9fffe8', '#4ad0c0', '#fff'] : BLOOD,
      spread: 130,
      vy: -80,
      life: 0.9,
      stick: true
    });
    emit(cx, cy, 14, { colors: ['#5a5058', '#3a3038', '#7a7078'], spread: 40, vy: -40, life: 1.4, grav: -20 });
    gainAsh(e.ash, cx, e.y);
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
  function finishBoss() {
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
    banner('Strzyga zaznała spokoju', 'Uderz w dzwon na krańcu uroczyska', true);
    sfx.bell();
    boss = null;
    writeSave();
  }

  // ---------------------------------------------------------------- player
  function nearShrine() {
    const p = player;
    for (const s of SHRINES) if (Math.abs(p.x + p.w / 2 - (s.x + 8)) < 22 && Math.abs(p.y + p.h - s.y) < 4) return s;
    return null;
  }
  function nearBell() {
    const p = player;
    return save.bossDead && Math.abs(p.x + p.w / 2 - (BELL.x + 8)) < 26 && Math.abs(p.y + p.h - BELL.y) < 4;
  }
  function startAttack(air) {
    const p = player;
    p.state = 'attack';
    p.t = 0;
    p.air = air;
    p.atkId = atkCounter++;
    p.atkBuf = 0;
    p.hitbox = null;
    sfx.swing(air ? 1 : p.combo);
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
    p.dodgeBuf -= dt;
    p.parryBuf -= dt;
    if (pressed.jump) p.jumpBuf = 0.12;
    if (pressed.attack) p.atkBuf = 0.25;
    if (pressed.dodge) p.dodgeBuf = 0.15;
    if (pressed.parry) p.parryBuf = 0.12;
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
      const accel = p.onGround ? 1500 : 950;
      const target = ix * 118;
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
      if (p.dodgeBuf > 0 && p.onGround && p.dodgeCd <= 0) {
        p.state = 'dodge';
        p.t = 0;
        p.dodgeBuf = 0;
        if (ix) p.dir = ix;
        sfx.dodge();
      } else if (p.atkBuf > 0) {
        p.combo = 0;
        startAttack(!p.onGround);
      } else if (p.parryBuf > 0 && p.onGround) {
        p.state = 'parry';
        p.t = 0;
        p.parryBuf = 0;
        p.vx = 0;
        sfx.guard();
      } else if (pressed.heal && p.onGround && p.flasks > 0 && p.hp < maxHp()) {
        p.state = 'heal';
        p.t = 0;
        p.flasks--;
        p.healed = false;
      } else if ((pressed.interact || pressed.up) && p.onGround && nearShrine()) {
        pray(nearShrine());
      } else if ((pressed.interact || pressed.up) && p.onGround && nearBell()) {
        game.state = 'ending';
        game.endT = 0;
        sfx.bell();
        setTimeout(sfx.bell, 1800);
      } else p.state = p.onGround ? (ix ? 'run' : 'idle') : 'air';
      if (p.state === 'air' && !held('jump') && p.vy < 0) grav = 2600;
    } else if (p.state === 'attack') {
      const a = p.air ? AIR : ATK[p.combo];
      if (p.air) {
        if (ix) p.vx = clamp(p.vx + ix * 600 * dt, -118, 118);
        if (p.onGround && p.t > a.wind + a.act) p.state = 'idle';
      } else {
        p.vx = p.t < a.wind + a.act ? p.dir * (p.combo === 2 ? 110 : 55) : p.vx * 0.8;
        if (!p.onGround) p.vx *= 0.9;
      }
      if (p.t >= a.wind && p.t < a.wind + a.act) {
        const bx = p.air ? p.x + p.w / 2 - a.w / 2 + p.dir * 10 : p.dir > 0 ? p.x + p.w - 4 : p.x + 4 - a.w;
        p.hitbox = { x: bx, y: p.y + p.h / 2 - a.h / 2 - 3, w: a.w, h: a.h, dmg: a.dmg, kb: a.kb, fin: p.combo === 2 };
      } else p.hitbox = null;
      const done = a.wind + a.act;
      if (p.atkBuf > 0 && !p.air && p.combo < 2 && p.t >= done && p.onGround) {
        p.combo++;
        startAttack(false);
      } else if (p.dodgeBuf > 0 && p.t >= done && p.onGround) {
        p.state = 'dodge';
        p.t = 0;
        p.dodgeBuf = 0;
        p.hitbox = null;
        if (ix) p.dir = ix;
        sfx.dodge();
      } else if (p.t >= done + a.rec) {
        p.state = p.onGround ? 'idle' : 'air';
        p.hitbox = null;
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
      if (p.t >= 0.48) p.state = 'idle';
    } else if (p.state === 'heal') {
      p.vx *= 0.7;
      if (p.t > 0.55 && !p.healed) {
        p.healed = true;
        p.hp = Math.min(maxHp(), p.hp + Math.round(maxHp() * 0.45));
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

    if (p.state === 'run' && p.onGround && Math.abs(p.vx) > 60) {
      p.stepT = (p.stepT || 0) - dt;
      if (p.stepT <= 0) {
        sfx.step();
        p.stepT = 0.3;
      }
    } else p.stepT = 0.08;
    const dodgeInv = p.state === 'dodge' && p.t > 0.02 && p.t < 0.3;
    p.dodging = dodgeInv;
    physics(p, dt, grav);
    if (p.onGround && !p.wasGround && p.state !== 'dead') {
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
        if (!e.alive || e.state === 'hidden' || e.lastHit === p.atkId || !aabb(hb, e)) continue;
        e.lastHit = p.atkId;
        damageEnemy(e, hb.dmg * dmgMul(), p.dir, hb.kb, hb.fin);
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
    p.hp = maxHp();
    p.hpTrail = p.hp;
    p.flasks = maxFlasks();
    sfx.bell();
    emit(s.x + 8, s.y - 20, 30, { colors: EMBER, spread: 50, vy: -30, life: 1.2, glow: true, grav: -40 });
    spawnWorld();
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
      if (pAlive() && distX(e) < 150 && distY(e) < 48) e.state = 'chase';
      return true;
    }
    return false;
  }
  function updateUtopiec(e, dt) {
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
      if (pAlive() && distX(e) < 90 && distY(e) < 40) {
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
      if (e.t > 0.7) {
        e.state = 'chase';
        e.cd = 0.3;
      }
      return;
    }
    if (walkerCommon(e, dt)) return;
    if (e.state === 'chase') {
      e.dir = dirTo(e);
      if (distX(e) > 260 || distY(e) > 90 || !pAlive()) {
        e.state = 'patrol';
        return;
      }
      if (distX(e) < 37 && e.cd <= 0 && distY(e) < 30) {
        e.state = 'windup';
        e.t = 0;
        e.vx = 0;
        return;
      }
      e.vx = distX(e) > 26 && groundAhead(e) && !wallAhead(e) ? e.dir * 44 : 0;
    } else if (e.state === 'windup') {
      e.vx = 0;
      if (e.t > 0.55) {
        e.state = 'strike';
        e.t = 0;
        e.atkHit = false;
        sfx.swingE();
      }
    } else if (e.state === 'strike') {
      e.vx = groundAhead(e) ? e.dir * 40 : 0;
      e.atk = Object.assign(front(e, 28, 26, 10), { dmg: 18, parry: true });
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
      if (distX(e) > 280 || distY(e) > 90 || !pAlive()) {
        e.state = 'patrol';
        return;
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
        if (distX(e) < 130 && Math.random() < 0.012) {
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
      if (e.t < 0.3) e.dir = dirTo(e);
      if (e.t > (e.move === 'heavy' ? 0.75 : 0.6)) {
        e.state = 'strike';
        e.t = 0;
        e.atkHit = false;
        sfx.swingE();
      }
    } else if (e.state === 'strike') {
      if (e.move === 'swipe') {
        e.vx = groundAhead(e) ? e.dir * 50 : 0;
        e.atk = Object.assign(front(e, 34, 40, 8), { dmg: 24, parry: true });
        if (e.t > 0.15) {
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
      if (dist < 210 && pAlive()) e.state = 'hunt';
    } else {
      if (dist > 330 || !pAlive()) e.state = 'idle';
      const side = cx < px ? -1 : 1;
      tx = clamp(px + side * 95, e.hx - 170, e.hx + 170);
      ty = clamp(py - 46 + Math.sin(e.anim * 2) * 8, e.hy - 90, e.hy + 90);
      e.dir = side > 0 ? -1 : 1;
      if (e.state === 'hunt' && e.cd <= 0 && dist < 240) {
        e.state = 'charge';
        e.t = 0;
      }
      if (e.state === 'charge' && e.t > 0.55) {
        const a = Math.atan2(py - (e.y + e.h / 2), px - cx);
        projs.push({
          x: cx,
          y: e.y + e.h / 2,
          vx: Math.cos(a) * 105,
          vy: Math.sin(a) * 105,
          life: 4,
          friendly: false,
          dmg: 16
        });
        sfx.shoot();
        e.state = 'hunt';
        e.cd = 2.3 + Math.random() * 0.6;
      }
    }
    e.x += (tx - e.w / 2 - e.x) * Math.min(1, 1.4 * dt);
    e.y += (ty - e.y) * Math.min(1, 1.4 * dt);
  }
  function spawnRays(b) {
    const px = pcx();
    const offs = b.phase === 1 ? [0, -72, 72] : [0, -56, 56, -112, 112];
    offs.forEach((o, i) => {
      const x = clamp(px + o, 166 * TS + 10, 216 * TS - 10);
      hazards.push({
        x,
        t: -(i === 0 ? 0 : i < 3 ? 0.15 : 0.3),
        warn: b.phase === 1 ? 0.85 : 0.7,
        strike: 0.28,
        hit: false,
        gy: 30 * TS,
        boom: false
      });
    });
    sfx.ray();
  }
  function updateBoss(b, dt) {
    const sp = b.phase === 2 ? 1.3 : 1;
    b.flash = Math.max(0, b.flash - dt);
    b.t += dt;
    b.anim += dt;
    if (b.state === 'dormant') {
      b.vx = 0;
      physics(b, dt);
      if (!save.bossDead && pcx() > 176 * TS && player.onGround && pAlive()) {
        b.state = 'intro';
        b.t = 0;
        game.bossActive = true;
        banner('Strzyga', 'Ta o dwóch duszach', true);
        sfx.roar();
        shake(6);
      }
      return;
    }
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
        b.vx = dx > 70 ? b.dir * 58 * sp : 0;
        b.cd -= dt;
        if (b.phase === 1 && b.hp <= b.maxHp * 0.5) {
          b.state = 'phase';
          b.t = 0;
          b.vx = 0;
          sfx.roar();
          sfx.quake();
          shake(8);
          banner('', 'Budzi się druga dusza strzygi.');
          break;
        }
        if (b.cd <= 0 && pAlive()) {
          const r = Math.random();
          if (dx < 88) b.move = r < 0.6 ? 'sweep' : r < 0.82 ? 'rays' : 'dash';
          else b.move = r < 0.5 ? 'dash' : 'rays';
          b.state = 'windup';
          b.t = 0;
          b.vx = 0;
          b.combo = 0;
        }
        break;
      }
      case 'windup': {
        const base = { sweep: 0.62, dash: 0.72, rays: 0.7 }[b.move];
        const wt = (base / sp) * (b.combo ? 0.55 : 1);
        if (b.t < wt * 0.6) b.dir = dirTo(b);
        b.vx = 0;
        if (b.t >= wt) {
          b.state = 'strike';
          b.t = 0;
          b.atkHit = false;
          if (b.move === 'rays') spawnRays(b);
          else sfx.swingE();
        }
        break;
      }
      case 'strike':
        if (b.move === 'sweep') {
          b.vx = b.dir * 90;
          b.atk = Object.assign(front(b, b.phase === 2 ? 46 : 58, 46, b.h - 50), { dmg: 22, parry: true });
          if (b.t > 0.17) {
            b.atk = null;
            if (b.phase === 2 && b.combo === 0) {
              b.combo = 1;
              b.state = 'windup';
              b.t = 0;
            } else {
              b.state = 'recover';
              b.t = 0;
              b.rec = 0.55;
            }
          }
        } else if (b.move === 'dash') {
          b.vx = b.dir * 370 * sp;
          const dh = b.phase === 2 ? 40 : 58;
          b.atk = { x: b.x - 6, y: b.y + b.h - dh, w: b.w + 12, h: dh, dmg: 28, parry: false };
          emit(b.x + b.w / 2, b.y + 20, 2, { colors: ['#e8e0d0', '#c8b8a0'], spread: 10, life: 0.3, grav: 0 });
          if (b.t > 0.85 || b.hitWall) {
            if (b.hitWall) shake(5);
            b.atk = null;
            b.state = 'recover';
            b.t = 0;
            b.rec = 0.8;
          }
        } else if (b.t > 1.1) {
          b.state = 'recover';
          b.t = 0;
          b.rec = 0.35;
        }
        break;
      case 'recover':
        b.vx *= 0.85;
        if (b.t > b.rec) {
          b.state = 'idle';
          b.cd = (0.45 + Math.random() * 0.6) / sp;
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
          b.x = clamp(mid - b.w / 2, 165 * TS, 216 * TS - b.w);
          b.y = feet - b.h;
          b.phase = 2;
          b.state = 'idle';
          b.cd = 0.3;
        }
        break;
      case 'dying':
        b.vx = 0;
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
    physics(b, dt);
    if (b.atk) checkEnemyAttack(b);
  }
  function updateEnemies(dt) {
    for (const e of enemies) {
      if (!e.alive) continue;
      e.t += dt;
      e.cd -= dt;
      e.anim += dt;
      e.flash = Math.max(0, e.flash - dt);
      if (e.type === 'ognik') {
        updateOgnik(e, dt);
        continue;
      }
      if (e.type === 'utopiec') updateUtopiec(e, dt);
      else updateBies(e, dt);
      if (e.state !== 'strike') e.atk = null;
      physics(e, dt);
      if (e.y > LH * TS + 50) e.alive = false;
      checkEnemyAttack(e);
    }
  }
  function updateProjectiles(dt) {
    for (const p of projs) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (Math.random() < 0.7)
        emit(p.x, p.y, 1, {
          colors: p.friendly ? ['#ffe8a0', '#ffb040'] : ['#9fffe8', '#4ad0c0'],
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
      const box = { x: p.x - 3, y: p.y - 3, w: 6, h: 6 };
      if (!p.friendly && aabb(box, player)) {
        const r = hitPlayer(p.dmg, p.x, true);
        if (r === 'parry') {
          p.friendly = true;
          p.vx *= -1.7;
          p.vy *= -1.7;
          p.life = 3;
          sfx.deflect();
          game.hitstop = 0.08;
          game.flash = 0.2;
          float(p.x, p.y - 10, 'ODBITE', '#fff0c0');
        } else if (r) p.dead = true;
      } else if (p.friendly) {
        const all = boss ? enemies.concat([boss]) : enemies;
        for (const e of all)
          if (e.alive && e.state !== 'hidden' && aabb(box, e)) {
            damageEnemy(e, 30, Math.sign(p.vx), 60, false);
            p.dead = true;
            break;
          }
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
        emit(h.x, h.gy - 2, 18, { colors: GHOST, spread: 120, vy: -110, life: 0.7, glow: true, grav: -80 });
      }
      if (h.t >= h.warn && h.t < h.warn + h.strike && !h.hit) {
        if (aabb({ x: h.x - 11, y: 0, w: 22, h: h.gy }, player) && hitPlayer(30, h.x, false)) h.hit = true;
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
  const feetLine = () => (touchMode ? 0.72 : 0.79);
  function camTarget() {
    const p = player;
    let x = p.x + p.w / 2 - W / 2 + p.dir * 28;
    let y = p.y + p.h - H * feetLine();
    let minX = 0;
    let maxX = LW * TS - W;
    if (game.bossActive) {
      minX = 165 * TS;
      maxX = 216 * TS - W;
    }
    return { x: clamp(x, minX, maxX), y: clamp(y, 0, LH * TS - H) };
  }
  function snapCamera() {
    const c = camTarget();
    game.camX = c.x;
    game.camY = c.y;
  }
  function updateCamera(dt) {
    const c = camTarget();
    game.camX += (c.x - game.camX) * Math.min(1, 5 * dt);
    game.camY += (c.y - game.camY) * Math.min(1, 4 * dt);
  }

  // ---------------------------------------------------------------- step
  function updatePlay(dt) {
    if (game.hitstop > 0) {
      game.hitstop -= dt;
      return;
    }
    save.time += dt;
    updatePlayer(dt);
    updateEnemies(dt);
    if (boss) updateBoss(boss, dt);
    updateProjectiles(dt);
    updateHazards(dt);
    updateParticles(dt);
    // shade of the pilgrim: lost ash
    if (save.shade && player.state !== 'dead') {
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
    let ai = 0;
    AREAS.forEach((a, i) => {
      if (tx >= a.x0) ai = i;
    });
    if (ai !== game.area) {
      game.area = ai;
      banner(AREAS[ai].name, '', false);
    }
    updateCamera(dt);
  }
  function respawn() {
    const p = player;
    save.deaths++;
    const ash = save.ash;
    save.shade = ash > 0 ? { x: p.lastSafe.x, y: p.lastSafe.y, h: PH, ash } : null;
    save.ash = 0;
    writeSave();
    startRun(false);
    game.fade = 1;
  }
  function step(dt) {
    pressed = {};
    for (const k in queued) {
      pressed[k] = true;
      delete queued[k];
    }
    if (pressed.mute) toggleMute();
    game.t += dt;
    game.fade = Math.max(0, game.fade - dt * 1.2);
    game.flash = Math.max(0, game.flash - dt * 2.5);
    game.shake = Math.max(0, game.shake - dt * 20);
    if (game.banner) {
      game.banner.t += dt;
      if (game.banner.t > 3.6) game.banner = null;
    }
    const conf = pressed.confirm || pressed.jump || pressed.attack || pressed.interact;
    const back = pressed.dodge || pressed.pause;
    switch (game.state) {
      case 'title': {
        game.titleCam += dt * 14;
        game.camX = 40 + ((game.titleCam % 2600) | 0);
        game.camY = 480 - H * feetLine() - 10 + Math.sin(game.titleCam * 0.01) * 10;
        const opts = titleOptions();
        if (pressed.up) game.menu = (game.menu + opts.length - 1) % opts.length;
        if (pressed.down) game.menu = (game.menu + 1) % opts.length;
        if (pressed.up || pressed.down) sfx.menu();
        if (conf) {
          audioInit();
          const o = opts[game.menu];
          if (o === 'Nowa pokuta') startRun(true);
          else startRun(false);
          sfx.bell();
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
        if (pressed.map && player.state !== 'dead') {
          openMap('play');
          break;
        }
        updatePlay(dt);
        break;
      case 'pause': {
        if (pressed.up) game.menu = (game.menu + 4) % 5;
        if (pressed.down) game.menu = (game.menu + 1) % 5;
        if (pressed.up || pressed.down) sfx.menu();
        if (pressed.pause || pressed.dodge) game.state = 'play';
        else if (pressed.map) openMap('pause');
        else if (conf) {
          if (game.menu === 0) game.state = 'play';
          else if (game.menu === 1) openMap('pause');
          else if (game.menu === 2) toggleMute();
          else if (game.menu === 3) toggleMusic();
          else {
            writeSave();
            game.state = 'title';
            game.menu = 0;
          }
        }
        break;
      }
      case 'shrine': {
        updateParticles(dt);
        const rows = UPGRADES.length + 2; // the gifts, the map, and leaving
        if (pressed.up) game.menu = (game.menu + rows - 1) % rows;
        if (pressed.down) game.menu = (game.menu + 1) % rows;
        if (pressed.up || pressed.down) sfx.menu();
        if (pressed.map) openMap('shrine');
        else if (back) {
          player.state = 'idle';
          game.state = 'play';
        } else if (conf) {
          if (game.menu === UPGRADES.length) openMap('shrine');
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
      case 'ending':
        game.endT += dt;
        updateParticles(dt);
        if (game.endT > 3 && conf) {
          writeSave();
          game.state = 'title';
          game.menu = 0;
        }
        break;
    }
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
  const UPGRADES = [
    { key: 'hp', name: 'Wzmocnij ciało', desc: '+20 do zdrowia', cost: l => 120 + l * 130 },
    { key: 'dmg', name: 'Naostrz miecz', desc: '+25% obrażeń', cost: l => 150 + l * 160 },
    { key: 'flask', name: 'Ulej gromnicę', desc: '+1 leczenie', cost: l => 200 + l * 200 }
  ];
  function titleOptions() {
    return hasSave ? ['Kontynuuj', 'Nowa pokuta'] : ['Nowa pokuta'];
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
      fl = Math.max(fl, tele(e, 0.4));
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
  // the player as Hadraen the Knight
  function spriteHero() {
    const p = player;
    const cx = p.x + p.w / 2;
    const by = p.y + p.h + 1;
    const t = p.t;
    // light comes from the lantern at the belt
    p.flameX = cx + p.dir * 3;
    p.flameY = by - 26;
    if (p.inv > 0 && p.state !== 'dead' && Math.floor(p.inv * 20) % 2 === 0) return;
    let anim = 'idle';
    let i = (p.anim * 4) % 4;
    if (p.state === 'dead') {
      anim = 'death';
      i = t / 0.22;
    } else if (p.state === 'attack') {
      const a = p.air ? AIR : ATK[p.combo];
      const hit = t - a.wind;
      anim = p.air ? 'air' : 'atk' + (p.combo + 1);
      i = hit < 0 ? 0 : hit < a.act * 0.4 ? 1 : hit < a.act + a.rec * 0.45 ? 2 : 3;
      const prog = clamp(hit / (a.act + 0.05), 0, 1);
      const alpha = hit < a.act + 0.08 ? 0.6 : Math.max(0, 0.6 - (hit - a.act - 0.08) * 6);
      swoosh(
        cx + p.dir * 4,
        by - 27,
        p.dir,
        p.combo === 2 && !p.air ? 36 : 32,
        a.a0,
        a.a1,
        prog,
        alpha,
        'rgba(255,190,130,A)',
        5
      );
    } else if (p.state === 'dodge') {
      anim = 'roll';
      i = (t / 0.34) * 4;
    } else if (p.state === 'parry') {
      anim = 'parry';
      i = t < 0.05 || t > PARRY_WIN ? 0 : 1; // the flash marks the parry window
    } else if (p.state === 'heal' || p.state === 'pray') {
      anim = 'kneel';
      i = t < 0.15 ? 0 : 1;
    } else if (p.state === 'hurt') {
      anim = 'hurt';
      i = t < 0.15 ? 0 : 1;
    } else if (!p.onGround) anim = p.vy < 0 ? 'jump' : 'fall';
    else if (p.state === 'run') {
      anim = 'run';
      i = (p.anim * 9) % 4;
    }
    if (anim === 'jump' || anim === 'fall') i = 0;
    drawHero(anim, i, cx, by, p.dir, p.glow > 0.3 ? 0.4 : 0);
  }
  function spritePlayer() {
    if (heroWhite) {
      spriteHero();
      return true;
    }
    if (!hasSprite('rycerz')) return false;
    const p = player;
    const cx = p.x + p.w / 2;
    const by = p.y + p.h + 1;
    p.flameX = cx + p.dir * 2;
    p.flameY = by - 34;
    if (p.inv > 0 && p.state !== 'dead' && Math.floor(p.inv * 20) % 2 === 0) return true;
    let anim = 'idle';
    let i = p.anim * 5;
    const t = p.t;
    if (p.state === 'dead') {
      anim = 'death';
      i = Math.min(7, t / 0.14);
    } else if (p.state === 'attack') {
      const a = p.air ? AIR : ATK[p.combo];
      anim = p.air ? 'air' : 'atk' + (p.combo + 1);
      i = t < a.wind ? 0 : t < a.wind + a.act ? 1 : t < a.wind + a.act + a.rec * 0.5 ? 2 : 3;
      const prog = clamp((t - a.wind) / (a.act + 0.05), 0, 1);
      const alpha = t < a.wind + a.act + 0.08 ? 0.75 : Math.max(0, 0.75 - (t - a.wind - a.act - 0.08) * 6);
      swoosh(
        cx + p.dir * 4,
        by - 16,
        p.dir,
        p.combo === 2 && !p.air ? 26 : 22,
        a.a0,
        a.a1,
        prog,
        alpha,
        'rgba(255,220,170,A)',
        4
      );
    } else if (p.state === 'dodge') {
      anim = 'roll';
      i = (t / 0.34) * 4;
    } else if (p.state === 'parry') {
      anim = 'parry';
      i = t < 0.05 ? 0 : t < 0.2 ? 1 : t < 0.34 ? 2 : 3;
      if (t < 0.2) glints.push({ x: cx + p.dir * 10, y: by - 30, s: 3, col: '#ffffff' });
    } else if (p.state === 'heal' || p.state === 'pray') {
      anim = 'kneel';
      i = t < 0.15 ? 0 : 1;
    } else if (p.state === 'hurt') {
      anim = 'hurt';
      i = t < 0.15 ? 0 : 1;
    } else if (!p.onGround) {
      anim = p.vy < 0 ? 'jump' : 'fall';
      i = 0;
    } else if (p.state === 'run') {
      anim = 'run';
      i = p.anim * 8;
    }
    drawSprite('rycerz', anim, i, cx, by, p.dir, p.glow > 0.3 ? 0.4 : 0);
    return true;
  }
  function drawCorpse(c) {
    if (!hasSprite(c.type)) return;
    const a = c.t > 1.1 ? Math.max(0, (1.8 - c.t) / 0.7) : 1;
    drawSprite(c.type, 'death', c.t < 0.3 ? 0 : 1, c.x, c.type === 'ognik' ? c.by + 4 : c.by + 1, c.dir, 0, a);
  }
  function spriteBoss(b) {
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
        for (let k = 1; k <= 3; k++) drawSprite(type, anim, 0, cx - b.dir * k * 12, by, b.dir, 0, 0.25 / k);
      } else anim = two ? 'raise' : 'scream';
    } else if (st === 'recover' && b.move === 'sweep' && b.t < 0.25) anim = two ? 'land' : 'slash';
    drawSprite(type, anim, i, cx, by, b.dir, fl, alpha);
    if (b.state === 'strike' && b.move === 'sweep')
      swoosh(
        cx + b.dir * 6,
        by - (two ? 24 : 42),
        b.dir,
        54,
        -2.2,
        1.0,
        clamp(b.t / 0.17, 0, 1),
        0.85,
        'rgba(255,200,190,A)',
        6
      );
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
      glints.push({ x: cx + d * Math.round(ex), y: by + Math.round(ey), s: 4, col: '#ffffff' });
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
  function drawBell() {
    const x = BELL.x + 8;
    const y = BELL.y;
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
    if (heroWhite || hasSprite('rycerz')) {
      if (heroWhite) drawHero('kneel', 0, cx, by + 1, 1, 0, a * 0.6);
      else drawSprite('rycerz', 'kneel', 1, cx, by + 1, 1, 0, a * 0.6);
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
  function render() {
    const sx = game.shake > 0 ? rand(-game.shake, game.shake) * 0.5 : 0;
    const sy = game.shake > 0 ? rand(-game.shake, game.shake) * 0.5 : 0;
    const cx = hdReady ? snap(game.camX + sx) : Math.round(game.camX + sx);
    const cy = hdReady ? snap(game.camY + sy) : Math.round(game.camY + sy);
    flames = [];
    glints = [];
    lights.length = 0;
    g.setTransform(RS, 0, 0, RS, 0, 0);
    g.imageSmoothingEnabled = hdReady;
    g.imageSmoothingQuality = 'high';
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    if (hdReady) drawBackgroundHD(cx, cy);
    else drawBackground(cx, cy);
    // fog band
    const fg = g.createLinearGradient(0, 120, 0, 230);
    fg.addColorStop(0, 'rgba(120,40,40,0)');
    fg.addColorStop(0.6, 'rgba(110,40,44,0.22)');
    fg.addColorStop(1, 'rgba(40,10,20,0)');
    g.fillStyle = fg;
    g.fillRect(0, 120 - (cy - 300) * 0.4, W, 110);
    if (hdReady) drawLevelHD(cx, cy);
    else g.drawImage(levelCanvas, -cx, -cy);
    g.save();
    g.translate(-cx, -cy);
    for (const s of SHRINES) drawShrine(s);
    drawBell();
    if (save.shade && game.state !== 'title') drawShade(save.shade);
    for (const c of candles) flames.push({ x: hdReady ? c.hx : c.x, y: hdReady ? c.hy : c.y, s: 0.8, ph: c.ph });
    if (game.state !== 'title') {
      for (const c of corpses) if (c.type !== 'ognik') drawCorpse(c);
      for (const e of enemies) {
        if (!e.alive) continue;
        if (e.type === 'utopiec') {
          if (!spriteUtopiec(e)) drawUtopiec(e);
        } else if (e.type === 'bies') {
          if (!spriteBies(e)) drawBies(e);
        }
      }
      if (boss && !spriteBoss(boss)) drawBoss(boss);
      if (player && !spritePlayer()) drawPlayer();
    }
    for (const q of parts)
      if (!q.glow) {
        g.globalAlpha = Math.min(1, q.life / q.max + 0.2);
        g.fillStyle = q.col;
        speck(q);
      }
    g.globalAlpha = 1;
    g.restore();

    // lights
    for (const f of flames) addLight(f.x, f.y, f.s > 0.9 ? 80 : 34, 0.9, 'rgba(255,170,80,');
    if (player && game.state !== 'title') {
      const p = player;
      if (p.state !== 'dead') addLight(p.flameX || p.x, p.flameY || p.y, 92 + p.glow * 60, 1, 'rgba(255,170,90,');
      else addLight(p.x + 6, p.y + p.h - 10, 40, 0.6, 'rgba(255,120,60,');
      if (p.state === 'heal') addLight(p.x + 6, p.y + 22, 70, 0.8, 'rgba(255,200,120,');
    }
    if (game.state !== 'title') {
      for (const e of enemies) {
        if (!e.alive) continue;
        if (e.type === 'ognik') addLight(e.x + e.w / 2, e.y + e.h / 2, 66, 0.9, 'rgba(80,230,210,');
        if (e.type === 'bies' && e.move === 'heavy' && (e.state === 'windup' || e.state === 'strike'))
          addLight(e.x + e.w / 2, e.y + 28, 76, 0.7, 'rgba(255,40,20,');
      }
      if (boss) addLight(boss.x + boss.w / 2, boss.y + 22, 96, 0.7, 'rgba(255,230,190,');
      for (const p of projs) addLight(p.x, p.y, 34, 0.9, p.friendly ? 'rgba(255,200,100,' : 'rgba(80,230,210,');
      for (const h of hazards)
        if (h.t > 0) addLight(h.x, h.gy - 30, h.t >= h.warn ? 110 : 40, 0.9, 'rgba(140,255,220,');
      if (save.shade) addLight(save.shade.x + 6, save.shade.y + PH - 20, 50, 0.7, 'rgba(150,90,255,');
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
    if (player && player.state !== 'dead' && game.state !== 'title' && !heroWhite && !hasSprite('rycerz')) {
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
      for (const e of enemies) if (e.alive && e.type === 'ognik' && !spriteOgnik(e)) drawOgnik(e);
      for (const c of corpses) if (c.type === 'ognik') drawCorpse(c);
    }
    for (const p of projs) {
      g.fillStyle = p.friendly ? '#ffcf70' : '#7ff0dc';
      g.beginPath();
      g.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2);
    }
    for (const h of hazards) {
      if (h.t < 0) continue;
      if (h.t < h.warn) {
        const a = 0.15 + (h.t / h.warn) * 0.35 + (Math.floor(h.t * 20) % 2) * 0.1;
        g.fillStyle = 'rgba(170,255,230,' + a + ')';
        g.fillRect(h.x - 1, cy, 2, h.gy - cy);
        g.fillStyle = 'rgba(120,230,200,' + a * 0.5 + ')';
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
    for (const s of glints) {
      g.fillStyle = s.col;
      g.fillRect(Math.round(s.x - s.s), Math.round(s.y), Math.round(s.s * 2 + 1), 1);
      g.fillRect(Math.round(s.x), Math.round(s.y - s.s), 1, Math.round(s.s * 2 + 1));
    }
    g.restore();

    // ash in the air
    g.fillStyle = 'rgba(200,180,170,0.5)';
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
    g.drawImage(vignette, 0, 0);
    if (game.flash > 0) {
      g.fillStyle = 'rgba(255,245,220,' + game.flash * 0.6 + ')';
      g.fillRect(0, 0, W, H);
    }

    vctx.setTransform(1, 0, 0, 1, 0, 0);
    vctx.imageSmoothingEnabled = hdReady;
    vctx.drawImage(buf, 0, 0, view.width, view.height);
    vctx.setTransform(K, 0, 0, K, 0, 0);
    drawUI(cx, cy);
    if (game.fade > 0) {
      vctx.fillStyle = 'rgba(0,0,0,' + game.fade + ')';
      vctx.fillRect(0, 0, W, H);
    }
  }

  // ---------------------------------------------------------------- UI
  // Jacquard 24 (pixel blackletter) for the logo, Grenze Gotisch for headings,
  // Grenze for reading.
  const LOGO = '"Grenze Gotisch", Georgia, serif';
  const HEAD = '"Grenze Gotisch", Georgia, serif';
  const BODY = 'Grenze, Georgia, "Times New Roman", serif';
  // canvas text does not trigger font loading by itself
  if (document.fonts && document.fonts.load)
    for (const f of [LOGO, HEAD, BODY]) document.fonts.load('20px ' + f, 'Aaąćęłńóśźż').catch(() => {});
  const uiImg = new Image();
  uiImg.src = 'assets/ui.png'; // lit candle, spent candle, urn (tools/build_ui.py)
  const frameImg = new Image();
  frameImg.src = 'assets/ui_ramki.png'; // bar ends and window corners from NightBrand
  const ready = im => im.complete && im.naturalWidth > 0;
  const GOLD = '#c99a5b';
  const BRONZE = '#7a4e30';

  function txt(s, x, y, size, col, align, alpha, font) {
    vctx.globalAlpha = alpha === undefined ? 1 : alpha;
    vctx.font = (font ? size : size * 1.22) + 'px ' + (font || BODY);
    vctx.textAlign = align || 'center';
    vctx.textBaseline = 'middle';
    vctx.lineJoin = 'round';
    vctx.lineWidth = font ? 2.4 : 1.8;
    vctx.strokeStyle = 'rgba(8,2,5,0.82)';
    vctx.strokeText(s, x, y);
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
  function ornament(x, y, w, alpha) {
    vctx.globalAlpha = alpha;
    fadeBand(x - w / 2, y - 0.4, w, 0.8, '201,154,91', 1);
    diamond(x, y, 3.4, '#0c0406');
    diamond(x, y, 2.6, GOLD);
    diamond(x, y, 1.2, '#7a1a1c');
    diamond(x - 8, y, 1.2, GOLD);
    diamond(x + 8, y, 1.2, GOLD);
    vctx.globalAlpha = 1;
  }
  function frameRect(x, y, w, h, t, col) {
    box(x, y, w, t, col);
    box(x, y + h - t, w, t, col);
    box(x, y, t, h, col);
    box(x + w - t, y, t, h, col);
  }
  function panel(x, y, w, h) {
    const gr = vctx.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, 'rgba(34,11,16,0.95)');
    gr.addColorStop(1, 'rgba(10,3,7,0.96)');
    vctx.fillStyle = gr;
    vctx.fillRect(x, y, w, h);
    frameRect(x - 1, y - 1, w + 2, h + 2, 1, '#080204');
    frameRect(x, y, w, h, 1, BRONZE);
    frameRect(x + 3, y + 3, w - 6, h - 6, 0.5, 'rgba(201,154,91,0.35)');
    if (!ready(frameImg)) return;
    // iron corners, mirrored from one piece
    vctx.imageSmoothingEnabled = true;
    for (const mx of [1, -1])
      for (const my of [1, -1]) {
        vctx.save();
        vctx.translate(mx > 0 ? x - 4 : x + w + 4, my > 0 ? y - 4 : y + h + 4);
        vctx.scale(mx, my);
        vctx.drawImage(frameImg, 300, 0, 48, 62, 0, 0, 24, 31);
        vctx.restore();
      }
  }
  // a menu row: the chosen one glows and has a diamond on each side
  function menuRow(label, x, y, w, size, sel) {
    if (sel) {
      fadeBand(x - w / 2, y - size * 0.9, w, size * 1.7, '150,52,30', 0.5);
      diamond(x - w / 2 + 14, y, 2.2, GOLD);
      diamond(x + w / 2 - 14, y, 2.2, GOLD);
    }
    txt(label, x, y, size, sel ? '#ffe3ae' : '#b39c88');
  }
  // Where each bar sits in ui_ramki.png (atlas pixels, drawn at half size):
  // left end, a slice of rail, right end, top of the rail, and where the dark
  // track starts in the left end and stops in the right one.
  const BARS = {
    life: { l: 0, rail: 70, r: 80, top: 20, from: 42, to: 34 },
    boss: { l: 150, rail: 220, r: 230, top: 24, from: 48, to: 22 }
  };
  // a framed bar; x, y = top left of the track, w = its length
  function gauge(kind, x, y, w, val, trail, cols) {
    const b = BARS[kind];
    const h = 7.5;
    const ry = y - 4; // top of the rail
    if (ready(frameImg)) {
      vctx.imageSmoothingEnabled = true;
      const lx = x - b.from / 2;
      const rx = x + w - b.to / 2;
      const oy = ry - b.top / 2;
      vctx.drawImage(frameImg, b.rail, b.top, 10, 31, lx + 34, ry, rx - lx - 33, 15.5);
      vctx.drawImage(frameImg, b.l, 0, 70, 72, lx, oy, 35, 36);
      vctx.drawImage(frameImg, b.r, 0, 70, 72, rx, oy, 35, 36);
    } else {
      box(x - 2, y - 2, w + 4, h + 4, '#080204');
      frameRect(x - 2, y - 2, w + 4, h + 4, 1, BRONZE);
    }
    if (trail > val) box(x, y, w * trail, h, '#e0b98c');
    const v = w * val;
    box(x, y, v, h, cols[1]);
    box(x, y, v, 1.5, cols[0]);
    box(x, y + h - 2.5, v, 2.5, cols[2]);
  }
  function icon(sx, sw, x, y) {
    if (hdReady) {
      vctx.imageSmoothingEnabled = true;
      vctx.imageSmoothingQuality = 'high';
      prop(vctx, sw === 19 ? 'urna' : sx ? 'gromnica0' : 'gromnica1', x + sw / 2, y + 24, 24);
      return true;
    }
    if (!ready(uiImg)) return false;
    vctx.imageSmoothingEnabled = false;
    vctx.drawImage(uiImg, sx, 0, sw, 24, x, y, sw, 24);
    return true;
  }
  // "[E] Pomódl się": a key cap followed by what it does
  function prompt(key, label, x, y) {
    const size = 9;
    vctx.font = size + 'px ' + BODY;
    const kw = Math.max(11, vctx.measureText(key).width + 7);
    const lw = vctx.measureText(label).width;
    const x0 = x - (kw + 4 + lw) / 2;
    fadeBand(x0 - 26, y - 8, kw + lw + 56, 16, '8,2,5', 0.6);
    box(x0, y - 5.5, kw, 12, '#080204');
    box(x0 + 0.7, y - 4.8, kw - 1.4, 10.6, BRONZE);
    box(x0 + 1.4, y - 4.1, kw - 2.8, 8, '#2a1014');
    txt(key, x0 + kw / 2, y, size / 1.22, '#ffe3ae');
    txt(label, x0 + kw + 4, y, size / 1.22, '#ffdc9c', 'left');
  }
  function drawHUD() {
    const p = player;
    const mh = maxHp();
    const bw = 70 + mh * 0.6;
    gauge('life', 28, 16, bw, clamp(p.hp / mh, 0, 1), clamp(p.hpTrail / mh, 0, 1), ['#e8685a', '#ad1f24', '#680f18']);
    for (let i = 0; i < maxFlasks(); i++) {
      const x = 30 + i * 11;
      const lit = i < p.flasks;
      if (icon(lit ? 0 : 7, 7, x, 31)) {
        if (lit && Math.sin(game.t * 9 + i * 2) > 0.2) box(x + 3, 30, 1, 1, '#ffd070');
      } else {
        box(x, 36, 4, 12, lit ? '#e8dcc4' : '#4a3e3a');
        if (lit) box(x, 32, 4, 3, '#ff9a30');
      }
    }
    icon(14, 19, W - 31, 8);
    txt(save.ash + '', W - 36, 21, 20, '#f0d8a8', 'right', 1, HEAD);
    if (game.bossActive && boss && boss.state !== 'dormant') {
      // on phones the bar goes up, away from the buttons
      const w = touchMode ? 190 : 264;
      const y = touchMode ? 60 : H - 20;
      txt('Strzyga, Ta o Dwóch Duszach', W / 2, y - 14, touchMode ? 14 : 17, '#f0d8a8', 'center', 1, HEAD);
      gauge('boss', W / 2 - w / 2, y, w, Math.max(0, boss.hp) / boss.maxHp, 0, ['#f0cc8a', '#b9803c', '#6e421f']);
    }
  }
  function drawUI(cx, cy) {
    if (game.state === 'title') {
      drawTitle();
      return;
    }
    // signs and prompts in the world
    const toSign = s => Math.abs(pcx() - (s.tx * TS + 8));
    const sign = SIGNS.reduce((a, b) => (toSign(b) < toSign(a) ? b : a)); // only the nearest one speaks
    for (const s of game.state === 'play' ? [sign] : []) {
      const wx = s.tx * TS + 8;
      const wy = surfaceRow(s.tx) * TS - 28;
      const d = toSign(s);
      if (d > 70 || nearShrine()) continue;
      const a = clamp((70 - d) / 30, 0, 1);
      const lines = (touchMode && s.touch) || s.lines;
      vctx.font = 8.6 + 'px ' + BODY;
      const w = Math.max(...lines.map(l => vctx.measureText(l).width)) + 70;
      const x = clamp(wx - cx, w / 2 - 24, W - w / 2 + 24);
      const y = wy - cy - 46;
      vctx.globalAlpha = a;
      fadeBand(x - w / 2, y - 9, w, lines.length * 11 + 7, '8,2,5', 0.72);
      fadeBand(x - w / 2, y - 9, w, 0.6, '201,154,91', 0.6);
      fadeBand(x - w / 2, y - 2 + lines.length * 11, w, 0.6, '201,154,91', 0.6);
      lines.forEach((l, i) => txt(l, x, y + i * 11, 7.05, i ? '#cdb898' : '#f4e2bd', 'center', a));
    }
    if (game.state === 'play' && player.onGround && player.state !== 'dead') {
      const s = nearShrine();
      const key = touchMode ? 'Gałka w górę' : 'E';
      if (s) prompt(key, 'Pomódl się', s.x + 8 - cx, s.y - (hdReady ? 98 : 68) - cy);
      if (nearBell()) prompt(key, 'Uderz w dzwon', BELL.x + 8 - cx, BELL.y - (hdReady ? 118 : 66) - cy);
    }
    for (const f of floaters) txt(f.text, f.x - cx, f.y - cy - f.t * 16, 7.5, f.col, 'center', clamp(1.6 - f.t, 0, 1));
    drawHUD();
    if (game.banner && game.state !== 'shrine' && game.state !== 'map') {
      const b = game.banner;
      const a = clamp(Math.min(b.t / 0.5, (3.6 - b.t) / 0.8), 0, 1);
      const y = (b.big ? H * 0.33 : H * 0.25) + (touchMode && game.bossActive ? 34 : 0);
      if (b.title)
        txt(b.title, W / 2, y, b.big ? 42 : 27, b.big ? '#f4d9a2' : '#efe0c2', 'center', a, HEAD);
      if (b.big || !b.sub) ornament(W / 2, y + (b.big ? 23 : 16), b.big ? 220 : 150, a);
      if (b.sub) txt(b.sub, W / 2, y + (b.title ? 36 : 0), 9, '#d6c2a4', 'center', a);
    }
    if (game.state === 'shrine') drawShrineMenu();
    if (game.state === 'pause') drawPause();
    if (game.state === 'map') drawMap();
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
    if (game.state === 'ending') drawEnding();
  }
  function drawShrineMenu() {
    const s = SHRINES[save.shrine];
    const w = 276;
    const x = W / 2 - w / 2;
    const y = 38;
    panel(x, y, w, 198);
    txt(s.name, W / 2, y + 18, 24, '#f4d9a2', 'center', 1, HEAD);
    ornament(W / 2, y + 33, 180, 1);
    txt('Rany zamknięte, gromnice odnowione, wrogowie powrócili.', W / 2, y + 44, 7, '#b39c88');
    const opts = UPGRADES.map(u => {
      const lvl = save.up[u.key];
      return {
        name: u.name,
        lvl,
        right: lvl >= 3 ? 'pełne' : u.cost(lvl) + ' popiołu',
        desc: u.desc,
        ok: lvl < 3 && save.ash >= u.cost(lvl)
      };
    });
    opts.push({ name: 'Mapa i podróż', right: '', desc: 'Przenieś się do innej rozpalonej kapliczki', ok: true });
    opts.push({ name: 'Powstań i ruszaj dalej', right: '', desc: '', ok: true });
    opts.forEach((o, i) => {
      const yy = y + 62 + i * 24;
      const sel = i === game.menu;
      if (sel) {
        fadeBand(x + 5, yy - 8, w - 10, 22, '150,52,30', 0.5);
        diamond(x + 14, yy + (o.desc ? 3 : 0), 2.2, GOLD);
      }
      txt(o.name, x + 24, yy, 9, o.ok ? (sel ? '#ffe3ae' : '#efe0c2') : '#8f7a6c', 'left');
      if (o.lvl !== undefined)
        for (let k = 0; k < 3; k++) {
          diamond(x + 124 + k * 10, yy, 3.4, BRONZE);
          diamond(x + 124 + k * 10, yy, 2.4, k < o.lvl ? '#ffcf7a' : '#14060a');
        }
      if (o.right) txt(o.right, x + w - 16, yy, 8, o.ok ? '#e6c08a' : '#8f7a6c', 'right');
      if (o.desc) txt(o.desc, x + 24, yy + 9.5, 6.5, '#a08a78', 'left');
    });
    const help = touchMode
      ? 'Gałka: wybór  ·  Atak: zatwierdź  ·  Unik: wyjdź'
      : 'W / S: wybór  ·  J albo Enter: zatwierdź  ·  K: wyjdź';
    txt(help, W / 2, y + 185, 6.5, '#a08a78');
  }
  function drawPause() {
    box(0, 0, W, H, 'rgba(4,1,3,0.6)');
    const o = touchMode ? 22 : 0; // keep clear of the buttons at the top on phones
    panel(W / 2 - 150, 16 + o, 300, 242 - o * 1.4);
    txt('Pauza', W / 2, 36 + o, 30, '#f4d9a2', 'center', 1, HEAD);
    ornament(W / 2, 52 + o, 170, 1);
    [
      'Wznów',
      'Mapa',
      'Dźwięk: ' + (muted ? 'wyłączony' : 'włączony'),
      'Muzyka: ' + (musicOn ? 'włączona' : 'wyłączona'),
      'Wyjdź do menu'
    ].forEach((name, i) => menuRow(name, W / 2, 67 + o + i * 15.5, 200, 9.5, i === game.menu));
    ornament(W / 2, 142 + o, 170, 0.7);
    controlsList(W / 2, 154 + o);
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
    box(0, 0, W, H, 'rgba(4,1,3,0.6)');
    const canGo = game.mapFrom === 'shrine';
    const px = 22;
    const py = 38;
    panel(px, py, W - px * 2, 190);
    txt('Mapa', W / 2, py + 17, 24, '#f4d9a2', 'center', 1, HEAD);
    ornament(W / 2, py + 31, 170, 1);
    // the sheet: two units per tile across, rows 5 to 36 of the level
    const mw = (LW - 7) * 1.9;
    const mh = 98;
    const mx = W / 2 - mw / 2;
    const my = py + 40;
    const K2 = 1.9;
    const X = tx => mx + (tx - 3) * K2;
    const Y = ty => my + 22 + (ty - 5) * K2 * 1.1;
    const gr = vctx.createRadialGradient(W / 2, my + mh / 2, 20, W / 2, my + mh / 2, mw * 0.56);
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
        if (known(x / TS)) prop(vctx, name, X(x / TS), Y(y / TS), Math.max(6, h * 0.14), flip, hdShade);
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
    // borders between the lands and their names
    AREAS.forEach((a, i) => {
      const end = i + 1 < AREAS.length ? AREAS[i + 1].x0 : LW - 4;
      const x0 = Math.max(3, a.x0);
      if (i && known(a.x0)) for (let y = my + 3; y < my + 24; y += 4) box(X(a.x0), y, 0.6, 2, 'rgba(44,23,18,0.7)');
      if (!known(a.x0)) return;
      a.name.split(' ').forEach((word, k) => ink(word, (X(x0) + X(end)) / 2, my + 8 + k * 9, 9.5, '#33190f', HEAD));
    });
    // the bell
    if (known(BELL.x / TS)) {
      if (hdReady) prop(vctx, 'dzwon', X(BELL.x / TS), Y(BELL.y / TS) + 0.5, 12);
      else diamond(X(BELL.x / TS), Y(BELL.y / TS) - 5, 3, '#7a4e30');
    }
    // lands not yet walked
    if (far < LW - 4) {
      const fog = vctx.createLinearGradient(X(far - 10), 0, X(far + 3), 0);
      fog.addColorStop(0, 'rgba(38,22,18,0)');
      fog.addColorStop(1, 'rgba(30,17,15,1)');
      vctx.fillStyle = fog;
      vctx.fillRect(X(far - 10), my, mw, mh);
      const mid = (X(far + 3) + mx + mw) / 2;
      if (mx + mw - X(far + 3) > 50) ink('nieznane', mid, my + mh / 2, 11, '#8a6a50', HEAD);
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
    if (save.shade) legend(mx + 62, '#b080ff', 'twój cień i popiół');
    const sel = SHRINES[game.mapSel];
    const many = litShrines().length > 1;
    let line = 'Podróżować można tylko od kapliczki.';
    if (canGo) line = many ? sel.name : 'Rozpal drugą kapliczkę, żeby móc podróżować.';
    txt(line, W / 2, ly + 15, canGo && many ? 15 : 8, '#f4d9a2', 'center', 1, canGo && many ? HEAD : undefined);
    const here = sel.id === save.shrine;
    let help = touchMode ? 'Unik: zamknij' : 'K albo Esc: zamknij';
    if (canGo && many)
      help =
        (touchMode ? 'Gałka: wybór  ·  ' : 'A / D: wybór  ·  ') +
        (here ? 'jesteś przy tej kapliczce' : (touchMode ? 'Atak' : 'J albo Enter') + ': podróżuj') +
        '  ·  ' +
        help;
    txt(help, W / 2, ly + 29, 6.5, '#a08a78');
  }
  function controlsList(x, y) {
    const rows = touchMode
      ? [
          ['Ruch', 'gałka: dotknij lewej połowy ekranu'],
          ['Skok, atak, unik', 'przyciski Skok, Atak, Unik'],
          ['Parowanie', 'Paruj'],
          ['Gromnica (leczenie)', 'Lecz'],
          ['Modlitwa przy kapliczce', 'gałka w górę'],
          ['Pauza i mapa', 'przycisk II u góry']
        ]
      : [
          ['Ruch', 'A / D, strzałki'],
          ['Skok', 'Spacja'],
          ['Atak', 'J albo X'],
          ['Unik', 'K, Shift albo C'],
          ['Parowanie', 'L albo V'],
          ['Gromnica (leczenie)', 'F albo R'],
          ['Modlitwa przy kapliczce', 'E albo W'],
          ['Mapa', 'Tab'],
          ['Pauza, wycisz', 'Esc, M']
        ];
    rows.forEach((r, i) => {
      txt(r[0], x - 7, y + i * 11, 7.4, '#b39c88', 'right');
      txt(r[1], x + 7, y + i * 11, 7.4, '#f4e2bd', 'left');
    });
  }
  function drawTitle() {
    const gr = vctx.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, 'rgba(6,1,4,0.35)');
    gr.addColorStop(0.6, 'rgba(6,1,4,0.1)');
    gr.addColorStop(1, 'rgba(6,1,4,0.6)');
    vctx.fillStyle = gr;
    vctx.fillRect(0, 0, W, H);
    txt('Gromnica', W / 2, 76, 92, '#f4d9a2', 'center', 1, LOGO);
    ornament(W / 2, 116, 260, 1);
    txt('pokuta pod czarnym słońcem', W / 2, 130, 11, '#e0b590');
    titleOptions().forEach((o, i) => menuRow(o, W / 2, 164 + i * 21, 190, 13, i === game.menu));
    txt(
      touchMode
        ? 'Dotknij Atak albo Skok, by zacząć'
        : 'Enter: zacznij  ·  W / S: wybór  ·  sterowanie znajdziesz w pauzie (Esc)',
      W / 2,
      H - 13,
      7.4,
      '#b39c88'
    );
  }
  function drawEnding() {
    const a = clamp(game.endT / 2, 0, 1);
    box(0, 0, W, H, 'rgba(0,0,0,' + a * 0.85 + ')');
    txt('Dzwon zabrzmiał nad Uroczyskiem Strzygi', W / 2, 78, 25, '#f4d9a2', 'center', a, HEAD);
    ornament(W / 2, 97, 240, a);
    txt(
      'Czarne słońce drgnęło. Pokuta trwa, ale ta kraina na chwilę zaznała ciszy.',
      W / 2,
      114,
      9,
      '#d6c2a4',
      'center',
      a
    );
    const mins = Math.floor(save.time / 60);
    const secs = Math.floor(save.time % 60);
    txt('Czas: ' + mins + ' min ' + secs + ' s  ·  Śmierci: ' + save.deaths, W / 2, 142, 9, '#b39c88', 'center', a);
    txt('Koniec dema', W / 2, 176, 28, '#efe0c2', 'center', a, HEAD);
    if (game.endT > 3)
      txt(touchMode ? 'Atak: wróć do menu' : 'Enter: wróć do menu', W / 2, 206, 8, '#b39c88', 'center', a);
  }

  function chooseMusic() {
    const st = game.state;
    if (st === 'title' || st === 'ending') setMusic('title', 1);
    else if (game.bossActive || (boss && boss.state === 'dying')) setMusic('boss', st === 'pause' || st === 'map' ? 0.4 : 1);
    else setMusic('explore', st === 'pause' || st === 'map' ? 0.4 : st === 'dying' ? 0.25 : st === 'shrine' ? 0.6 : 1);
  }

  // ---------------------------------------------------------------- loop
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const el = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += el;
    pollPad();
    chooseMusic();
    if (touchMode) touchUI.classList.toggle('menu', game.state !== 'play');
    updateMusic(el);
    let n = 0;
    while (acc >= DT && n < 6) {
      step(DT);
      acc -= DT;
      n++;
    }
    if (n === 6) acc = 0;
    render();
    requestAnimationFrame(frame);
  }
  game.fade = 1;
  requestAnimationFrame(frame);
  view.focus();

  // hooks for automated tests
  window.gromnica = {
    game,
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
      playing: Object.keys(tracks).filter(k => !tracks[k].a.paused)
    }),
    teleport(tx, ty) {
      player.x = tx * TS;
      player.y = ty * TS - player.h;
      player.vx = 0;
      player.vy = 0;
      snapCamera();
    }
  };
})();
