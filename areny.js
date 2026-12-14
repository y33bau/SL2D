// Logika walk na arenach 480×270: Kantor, Flisak i Matka Niepogody.
// Sam ruch i obrażenia, bez rysowania i bez dostępu do gry. Podłoga ma y=224.
// Test bez przeglądarki: node zlecenia/wzory/test_aren.cjs
(function (root) {
  const FLOOR = 224, SLOT = 80; // ściana chóru: sześć miejsc po 80 jednostek

  const DUELS = {
    kantor: {
      hp: 1870, x: 320, speed: 96, rest: [.85, .65], waveSpeed: 155,
      moves: {
        fala:   { kind: 'wave', warn: 1.14, active: .52, recover: .75, dmg: 24, waves: [[1, 0]] },
        chor:   { kind: 'wave', warn: 1.3, active: .52, recover: .9, dmg: 24, waves: [[-1, 0]], rows: 3 },
        echo:   { kind: 'wave', warn: 1.14, active: .52, recover: 1.5, dmg: 24, waves: [[1, 0], [1, 1.05]] },
        stula:  { kind: 'strike', warn: .78, active: .2, recover: .85, dmg: 22, parry: true, reach: 64, h: 50 },
        sciana: { kind: 'wall', warn: 2.1, active: .3, recover: 1.5, dmg: 28 }
      },
      order: [['fala', 'stula', 'chor', 'stula'], ['sciana', 'stula', 'echo', 'stula', 'fala']]
    },
    flisak: {
      hp: 1470, x: 350, speed: 112, rest: [.7, .55], waveSpeed: 186, stations: [110, 240, 370],
      moves: {
        pchniecie: { kind: 'strike', warn: .7, active: .18, recover: .8, dmg: 24, parry: true, reach: 82, h: 46 },
        zamach:    { kind: 'low', warn: .82, active: .24, recover: .75, dmg: 22, reach: 88, h: 20 },
        nurt:      { kind: 'wave', warn: .95, active: .5, recover: .9, dmg: 24, waves: [[1, 0]] },
        brzegi:    { kind: 'wave', warn: .95, active: .5, recover: 1.9, dmg: 24, waves: [[1, 0], [-1, 1.28]] },
        prad:      { kind: 'push', warn: 1, active: 2.2, recover: .8, dmg: 24, push: 46, waves: [[1, .5]] }
      },
      order: [['pchniecie', 'zamach', 'nurt'], ['prad', 'pchniecie', 'brzegi', 'zamach']]
    },
    matka: {
      hp: 2200, x: 350, speed: 106, rest: [.7, .55], waveSpeed: 170, stations: [90, 240, 390], twins: 2,
      moves: {
        kostur: { kind: 'strike', warn: .72, active: .2, recover: .8, dmg: 26, parry: true, reach: 70, h: 50 },
        klatwa: { kind: 'bolts', warn: 1.1, active: .26, recover: .75, dmg: 28, at: [0] },
        burza:  { kind: 'bolts', warn: 1.2, active: .28, recover: 1.2, dmg: 28, at: [-104, 0, 104] },
        wiatr:  { kind: 'wave', warn: 1, active: .5, recover: .9, dmg: 24, waves: [[1, 0]] },
        sabat:  { kind: 'twins', warn: 3.2, active: .3, recover: 1.2, dmg: 30 }
      },
      order: [['kostur', 'klatwa', 'wiatr'], ['sabat', 'burza', 'kostur', 'wiatr', 'kostur']]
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
      if (m.kind === 'wall') {
        // przejście zawsze leży jedno albo dwa miejsca od gracza, więc da się dobiec
        const slot = clamp(Math.floor(mid / SLOT), 0, 5);
        const near = [-2, -1, 1, 2].map(n => slot + n).filter(n => n >= 0 && n < 6);
        d.gap = near[Math.floor(random() * near.length)];
      }
      if (m.kind === 'bolts') d.marks = m.at.map(n => clamp(mid + n, 18, 462));
      if (m.kind === 'twins') {
        d.twins = cfg.stations.slice();
        d.real = Math.floor(random() * 3);
        d.x = d.twins[d.real];
      }
      go('warn');
    }
    // Trafienie gracza. Zwraca zadane obrażenia albo 0. fake: uderzono odbicie Matki.
    d.hurt = dmg => {
      if (d.hp <= 0) return 0;
      const n = Math.round(dmg * (d.stun > 0 && d.riposte ? 2.5 : 1));
      d.riposte = false;
      d.hp = Math.max(0, d.hp - n);
      d.flash = .14;
      if (d.state === 'warn' && d.move === 'sabat') { d.twins = []; d.stun = 1.4; go('stun'); }
      if (!d.hp) { d.waves = []; d.twins = []; d.push = 0; go('done'); }
      return n;
    };
    d.parried = () => { d.stun = 1.5; d.riposte = true; go('stun'); };
    d.landed = id => spent.add(id);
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
        if (d.t >= spec().warn) {
          const m = spec();
          for (const [s, delay] of m.waves || []) {
            const dir = d.side * s;
            d.waves.push({ id: 'w' + swing + '.' + d.waves.length, dir, delay, x: dir > 0 ? -15 : 495, dmg: m.dmg });
          }
          go('strike');
        }
      } else if (d.state === 'strike') {
        const m = spec(), id = 's' + swing;
        const hit = (x, w, h, n = '') => out.push({ id: id + n, x, y: FLOOR - h, w, h, dmg: m.dmg, parry: !!m.parry, from: d.x });
        if (m.kind === 'strike') hit(d.dir > 0 ? d.x : d.x - m.reach, m.reach, m.h);
        if (m.kind === 'low') hit(d.x - m.reach, m.reach * 2, m.h);
        if (m.kind === 'wall') for (let i = 0; i < 6; i++) if (i !== d.gap) hit(i * SLOT, SLOT, 200, '');
        if (m.kind === 'bolts') for (const x of d.marks) hit(x - 18, 36, 210);
        if (m.kind === 'twins') for (const x of d.twins) hit(x - 58, 116, 24);
        if (m.kind === 'push') d.push = d.side * m.push;
        if (d.t >= m.active) { d.marks = []; d.twins = []; d.gap = -1; go('recover'); }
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
        w.x += w.dir * cfg.waveSpeed * dt;
        out.push({ id: w.id, x: w.x - 15, y: 201, w: 30, h: 23, dmg: w.dmg, parry: false, from: w.x });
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
