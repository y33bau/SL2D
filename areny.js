// Logika walk na arenach 480×270: Kantor, Flisak i Matka Niepogody.
// Sam ruch i obrażenia, bez rysowania i bez dostępu do gry. Podłoga ma y=224.
// Test bez przeglądarki: node zlecenia/wzory/test_aren.cjs
(function (root) {
  const FLOOR = 224, SLOT = 80; // ściana chóru: sześć miejsc po 80 jednostek

  const DUELS = {
    // Kantor i Matka: po sześć ruchów na fazę, według arkuszy z Gemini (art_src/ZLECENIE_BOSSY_GEMINI.md)
    kantor: {
      hp: 1870, x: 320, speed: 96, rest: [.85, .65], waveSpeed: 155,
      moves: {
        uderz:    { kind: 'strike', warn: .7, active: .44, recover: .8, dmg: 20, parry: true, reach: 62, h: 50, hits: 2 },
        wyrok:    { kind: 'bolts', warn: 1, active: .3, recover: .8, dmg: 24, at: [0] },
        spiew:    { kind: 'low', warn: .9, active: .4, recover: .9, dmg: 18, reach: 70, h: 64 },
        kartki:   { kind: 'shot', warn: .7, active: .3, recover: .7, dmg: 16, parry: true, shots: 3, gap: .22, top: 52, tall: 16, speed: 190 },
        odstep:   { kind: 'retreat', warn: .3, active: .55, recover: .5, speed: 170 },
        chor:     { kind: 'wave', warn: 1.3, active: .52, recover: .9, dmg: 24, waves: [[-1, 0]], rows: 3 },
        stula:    { kind: 'strike', warn: .7, active: .22, recover: .8, dmg: 22, parry: true, reach: 92, h: 40 },
        popiol:   { kind: 'shot', warn: .8, active: .3, recover: .8, dmg: 22, shots: 1, gap: 0, top: 23, tall: 23, speed: 170 },
        skok:     { kind: 'leap', warn: .6, active: .6, recover: .9, dmg: 26, reach: 60, h: 40, lift: 70 },
        trzy:     { kind: 'bolts', warn: 1.1, active: .3, recover: 1, dmg: 26, at: [-100, 0, 100] },
        zwrotka:  { kind: 'wall', warn: 2.4, active: .3, recover: 1.4, dmg: 30, self: true, interrupt: true },
        podwojna: { kind: 'strike', warn: .55, active: .5, recover: .8, dmg: 22, parry: true, reach: 92, h: 46, hits: 2 }
      },
      order: [['uderz', 'wyrok', 'kartki', 'spiew', 'uderz', 'odstep', 'chor'],
        ['stula', 'popiol', 'skok', 'podwojna', 'trzy', 'stula', 'zwrotka']]
    },
    flisak: {
      hp: 1470, x: 350, speed: 112, rest: [.7, .55], waveSpeed: 186, stations: [110, 240, 370],
      moves: {
        pchniecie: { kind: 'strike', warn: .7, active: .18, recover: .8, dmg: 24, parry: true, reach: 82, h: 46 },
        zamach:    { kind: 'low', warn: .82, active: .24, recover: .75, dmg: 22, reach: 88, h: 20 },
        cios:      { kind: 'strike', warn: .75, active: .25, recover: .85, dmg: 26, parry: true, reach: 62, h: 60 },
        nurt:      { kind: 'wave', warn: .95, active: .5, recover: .9, dmg: 24, waves: [[1, 0]] },
        skok:      { kind: 'leap', warn: .55, active: .7, recover: .7, dmg: 22, reach: 40, h: 30, lift: 80, over: true },
        obrot:     { kind: 'low', warn: .7, active: .3, recover: .8, dmg: 20, reach: 72, h: 26 },
        odpych:    { kind: 'retreat', warn: .3, active: .5, recover: .5, speed: 190 },
        hak:       { kind: 'hook', warn: .65, active: .7, recover: .8, dmg: 16, reach: 112, h: 30, pull: 230 },
        kombo:     { kind: 'strike', warn: .5, active: .75, recover: .8, dmg: 22, parry: true, reach: 90, h: 46, hits: 3 },
        plucie:    { kind: 'shot', warn: .6, active: .3, recover: .7, dmg: 16, parry: true, shots: 1, gap: 0, top: 42, tall: 14, speed: 210 },
        oszczep:   { kind: 'shot', warn: .7, active: .3, recover: 1.1, dmg: 24, parry: true, shots: 1, gap: 0, top: 46, tall: 10, speed: 320 },
        brzegi:    { kind: 'wave', warn: .95, active: .5, recover: 1.9, dmg: 24, waves: [[1, 0], [-1, 1.28]] },
        nurek:     { kind: 'dive', warn: 1.1, active: .35, recover: .8, dmg: 22, reach: 46, h: 50 },
        prad:      { kind: 'push', warn: 1, active: 2.2, recover: .8, dmg: 24, push: 46, waves: [[1, .5]] }
      },
      order: [['pchniecie', 'zamach', 'cios', 'nurt', 'skok', 'obrot', 'odpych'],
        ['hak', 'kombo', 'plucie', 'brzegi', 'oszczep', 'nurek', 'prad']]
    },
    matka: {
      hp: 2200, x: 350, speed: 106, rest: [.7, .55], waveSpeed: 170, stations: [90, 240, 390], twins: 2,
      moves: {
        kostur: { kind: 'strike', warn: .72, active: .44, recover: .8, dmg: 24, parry: true, reach: 70, h: 50, hits: 2 },
        klatwa: { kind: 'bolts', warn: 1.1, active: .26, recover: .75, dmg: 28, at: [0] },
        wiatr:  { kind: 'push', warn: .9, active: 1.4, recover: .8, dmg: 20, push: 52, waves: [[1, .3]] },
        ptaki:  { kind: 'shot', warn: .8, active: .3, recover: .8, dmg: 18, shots: 3, gap: .3, top: 34, tall: 16, speed: 200 },
        wir:    { kind: 'blink', warn: .4, active: .5, recover: .5 },
        uderz:  { kind: 'low', warn: .8, active: .3, recover: .9, dmg: 22, reach: 82, h: 22 },
        seria:  { kind: 'bolts', warn: 1, active: .3, recover: .9, dmg: 26, line: 5 },
        burza:  { kind: 'dash', warn: .6, active: .9, recover: .9, dmg: 24, parry: true, reach: 30, h: 70, speed: 260 },
        spadek: { kind: 'leap', warn: .8, active: .7, recover: .9, dmg: 28, reach: 64, h: 44, lift: 110, drop: true },
        sciana: { kind: 'wall', warn: 2.1, active: .3, recover: 1.4, dmg: 28 },
        zamach: { kind: 'low', warn: .6, active: .3, recover: .8, dmg: 22, reach: 90, h: 22 },
        sabat:  { kind: 'twins', warn: 3.2, active: .3, recover: 1.2, dmg: 30 }
      },
      order: [['kostur', 'klatwa', 'ptaki', 'wiatr', 'kostur', 'uderz', 'wir'],
        ['seria', 'zamach', 'burza', 'spadek', 'sciana', 'zamach', 'sabat']]
    }
  };

  function createDuel(name, random = Math.random) {
    const cfg = DUELS[name];
    const d = {
      name, x: cfg.x, dir: -1, hp: cfg.hp, max: cfg.hp, phase: 1, state: 'rest', t: 0, turn: 0, round: 0,
      move: null, side: -1, waves: [], gap: -1, marks: [], twins: [], real: 0, push: 0, flash: 0, stun: 0
    };
    const spent = new Set(); // trafienia, które już zadały obrażenia
    let swing = 0;
    const go = s => { d.state = s; d.t = 0; };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const spec = () => cfg.moves[d.move];
    d.body = () => ({ x: d.x - 20, y: FLOOR - 86, w: 40, h: 86 });

    function choose(me) {
      const list = cfg.order[d.phase - 1];
      d.move = list[d.round++ % list.length];
      go('close');
    }
    function warn(me) {
      const m = spec(), mid = me.x + me.w / 2;
      swing++;
      d.dir = mid < d.x ? -1 : 1;
      if (m.kind === 'wave' || m.kind === 'push') d.side *= -1;
      if (m.kind === 'wall' && m.self) d.gap = clamp(Math.floor(d.x / SLOT), 0, 5);
      else if (m.kind === 'wall') {
        // przejście zawsze leży jedno albo dwa miejsca od gracza, więc da się dobiec
        const slot = clamp(Math.floor(mid / SLOT), 0, 5);
        const near = [-2, -1, 1, 2].map(n => slot + n).filter(n => n >= 0 && n < 6);
        d.gap = near[Math.floor(random() * near.length)];
      }
      if (m.kind === 'bolts') d.marks = m.line ? [...Array(m.line)].map((_, i) => clamp(d.x + d.dir * (60 + i * 62), 18, 462))
        : m.at.map(n => clamp(mid + n, 18, 462));
      if (m.kind === 'leap') { d.from = d.x; d.goal = clamp(m.over ? mid + (mid < d.x ? -1 : 1) * 50 : mid, 40, 440); }
      if (m.kind === 'hook') d.caught = false;
      if (m.kind === 'blink') d.goal = (cfg.stations || [90, 390]).slice().sort((a, b) => Math.abs(b - mid) - Math.abs(a - mid))[0];
      if (m.kind === 'twins') {
        d.twins = cfg.stations.slice();
        d.real = Math.floor(random() * 3);
        d.x = d.twins[d.real];
      }
      go('warn');
    }
    // Trafienie gracza. Zwraca zadane obrażenia albo 0. fake: uderzono odbicie Matki.
    d.hurt = dmg => {
      if (d.hp <= 0 || d.hidden) return 0;
      const n = Math.round(dmg * (d.stun > 0 && d.riposte ? 2.5 : 1));
      d.riposte = false;
      d.hp = Math.max(0, d.hp - n);
      d.flash = .14;
      // sabat i ostatnią zwrotkę przerywa cios
      if (d.state === 'warn' && (d.move === 'sabat' || spec()?.interrupt)) { d.twins = []; d.gap = -1; d.stun = 1.4; go('stun'); }
      if (!d.hp) { d.waves = []; d.twins = []; d.push = 0; go('done'); }
      return n;
    };
    d.parried = () => { d.stun = 1.5; d.riposte = true; go('stun'); };
    d.landed = id => { spent.add(id); if (d.state === 'strike' && spec()?.kind === 'hook') d.caught = true; };
    // Zwraca pola rażenia w tym kroku. Grę sprawdza je przez hitPlayer.
    d.step = (dt, me) => {
      const out = [], mid = me.x + me.w / 2;
      d.flash = Math.max(0, d.flash - dt);
      d.push = 0;
      if (d.state === 'done') return out;
      d.t += dt;
      if (d.phase === 1 && d.hp <= d.max / 2 && d.state !== 'stun') {
        d.phase = 2; d.round = 0; d.waves = []; d.marks = []; go('phase');
      }
      if (d.state === 'phase') { if (d.t > 1.6) go('rest'); }
      else if (d.state === 'stun') { if ((d.stun -= dt) <= 0) { d.riposte = false; go('rest'); } }
      else if (d.state === 'rest') {
        d.dir = mid < d.x ? -1 : 1;
        // nie czeka w miejscu, tylko powoli podchodzi
        if (Math.abs(mid - d.x) > 72) d.x = clamp(d.x + d.dir * cfg.speed * .6 * dt, 40, 440);
        if (d.t > cfg.rest[d.phase - 1]) choose(me);
      } else if (d.state === 'close') {
        const m = spec(), far = Math.abs(mid - d.x), need = m.reach ? m.reach - 12 : 0;
        d.dir = mid < d.x ? -1 : 1;
        if (need && far > need && d.t < 1.8) d.x = clamp(d.x + d.dir * cfg.speed * dt, 40, 440);
        else warn(me);
      } else if (d.state === 'warn') {
        // nurkuje: pod wodą nie da się go trafić, wynurza się obok gracza
        if (spec().kind === 'dive') { d.hidden = d.t > spec().warn * .45; d.goal = clamp(mid + (mid < 240 ? 46 : -46), 40, 440); }
        if (d.t >= spec().warn) {
          if (spec().kind === 'dive') { d.hidden = false; d.x = d.goal; d.dir = mid < d.x ? -1 : 1; }
          const m = spec();
          for (let i = 0; i < (m.shots || 0); i++)
            d.waves.push({ id: 'w' + swing + '.' + i, dir: d.dir, delay: i * m.gap, x: d.x + d.dir * 24, dmg: m.dmg,
              top: m.top, tall: m.tall, speed: m.speed, parry: !!m.parry, shot: d.move });
          for (const [s, delay] of m.waves || []) {
            const dir = d.side * s;
            d.waves.push({ id: 'w' + swing + '.' + d.waves.length, dir, delay, x: dir > 0 ? -15 : 495, dmg: m.dmg });
          }
          go('strike');
        }
      } else if (d.state === 'strike') {
        const m = spec(), id = 's' + swing;
        const hit = (x, w, h, n = '') => out.push({ id: id + n, x, y: FLOOR - h, w, h, dmg: m.dmg, parry: !!m.parry, from: d.x });
        if (m.kind === 'strike') hit(d.dir > 0 ? d.x : d.x - m.reach, m.reach, m.h, m.hits ? 'h' + Math.floor(d.t * m.hits / m.active) : '');
        if (m.kind === 'leap') {
          const k = Math.min(1, d.t / (m.active * .55));
          d.x = d.from + (d.goal - d.from) * k;
          d.lift = m.drop ? m.lift * (1 - k * k) : Math.sin(Math.PI * k) * m.lift;
          if (k >= 1) { d.lift = 0; hit(d.x - m.reach, m.reach * 2, m.h); }
        }
        if (m.kind === 'dash') { d.x = clamp(d.x + d.dir * m.speed * dt, 40, 440); hit(d.x - m.reach, m.reach * 2, m.h); }
        if (m.kind === 'dive') hit(d.x - m.reach, m.reach * 2, m.h);
        if (m.kind === 'hook') {
          if (!d.caught && d.t < m.active * .5) hit(d.dir > 0 ? d.x : d.x - m.reach, m.reach, m.h);
          if (d.caught && Math.abs(mid - d.x) > 30) d.push = -d.dir * m.pull;
        }
        if (m.kind === 'retreat') d.x = clamp(d.x - d.dir * m.speed * dt, 40, 440);
        if (m.kind === 'blink') d.x += clamp(d.goal - d.x, -420 * dt, 420 * dt);
        if (m.kind === 'low') hit(d.x - m.reach, m.reach * 2, m.h);
        if (m.kind === 'wall') for (let i = 0; i < 6; i++) if (i !== d.gap) hit(i * SLOT, SLOT, 200, '');
        if (m.kind === 'bolts') for (const x of d.marks) hit(x - 18, 36, 210);
        if (m.kind === 'twins') for (const x of d.twins) hit(x - 58, 116, 24);
        if (m.kind === 'push') d.push = d.side * m.push;
        if (d.t >= m.active) { d.marks = []; d.twins = []; d.gap = -1; d.lift = 0; go('recover'); }
      } else if (d.state === 'recover' && d.t >= spec().recover) {
        if (cfg.stations && ++d.turn % 2 === 0) {
          d.goal = cfg.stations.slice().sort((a, b) => Math.abs(b - d.x) - Math.abs(a - d.x))[d.turn % 4 ? 0 : 1];
          go('cross');
        } else go('rest');
      } else if (d.state === 'cross') {
        const gap = d.goal - d.x;
        d.dir = Math.sign(gap) || d.dir;
        if (Math.abs(gap) < 3) go('rest');
        else d.x += clamp(gap, -185 * dt, 185 * dt);
      }
      for (const w of d.waves) {
        if ((w.delay -= dt) > 0) continue;
        w.x += w.dir * (w.speed || cfg.waveSpeed) * dt;
        const top = w.top || 23, tall = w.tall || 23;
        out.push({ id: w.id, x: w.x - 15, y: FLOOR - top, w: 30, h: tall, dmg: w.dmg, parry: !!w.parry, from: w.x });
      }
      d.waves = d.waves.filter(w => w.delay > 0 || (w.x > -20 && w.x < 500));
      return out.filter(b => !spent.has(b.id));
    };
    return d;
  }
  root.createDuel = createDuel;
  root.DUELS = DUELS;
  if (typeof module !== 'undefined') module.exports = { createDuel, DUELS };
})(typeof window === 'undefined' ? globalThis : window);
