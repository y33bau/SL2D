// Gra trzy walki uczciwym botem, bez nietykalności. Sprawdza, czy każdy cios da się ominąć.
const { createDuel, DUELS } = require(process.argv[2] ? require('path').resolve(process.argv[2]) : require('path').join(__dirname, '..', '..', 'areny.js'));
const DT = 1 / 60, SPEED = 118;
let bad = 0;
for (const name in DUELS) for (let seed = 1; seed <= 20; seed++) {
  let s = seed * 7919;
  const random = () => (s = s * 16807 % 2147483647) / 2147483647;
  const d = createDuel(name, random), me = { x: 60, y: 174, w: 12, h: 50, vy: 0 };
  const took = {}, seen = new Set(); let cool = 0, time = 0, strikes = 0;
  const left = a => d.state === 'warn' ? DUELS[name].moves[d.move].warn - d.t : 99;
  while (d.hp > 0 && time < 400) {
    time += DT; cool -= DT;
    const mid = me.x + 6, ground = me.y >= 174, m = DUELS[name].moves[d.move], busy = ['warn', 'strike'].includes(d.state);
    let go = 0, jump = false;
    if (busy) seen.add(d.move);
    if (busy && m.kind === 'wall' && d.gap >= 0) go = d.gap * 80 + 40 - mid;
    else if (busy && m.kind === 'bolts' && d.marks.length) {
      const free = x => d.marks.every(n => Math.abs(n - x) > 30);
      if (!free(mid)) for (let n = 0; n < 200; n += 4) { if (mid + n < 460 && free(mid + n)) { go = n; break; } if (mid - n > 20 && free(mid - n)) { go = -n; break; } }
    } else if (busy && m.kind === 'dive' && d.t > m.warn * .5) {
      go = (mid < d.goal ? -1 : 1) * 80;
    } else if (busy && (m.kind === 'leap' || (m.kind === 'low' && m.h > 30))) {
      // wysoki krąg i skok: odejść od miejsca ciosu
      const at = m.kind === 'leap' ? d.goal : d.x;
      go = Math.abs(mid - at) < m.reach + 30 ? (mid < at ? -1 : 1) * 60 : 0;
      if (mid < 30 || mid > 450) go = (mid < at ? 1 : -1) * 0;
    } else if (busy && m.kind === 'twins') { go = d.twins.length ? d.twins[d.real] - mid : 0; if (Math.abs(go) < 34) go = 0; }
    else if (!busy && Math.abs(d.x - mid) > 34) go = d.x - mid;
    if (busy && ['low', 'twins', 'hook'].includes(m.kind) && !(m.h > 30) && left() < .2) jump = true;
    for (const w of d.waves) if (w.delay <= 0) { const eta = (mid - w.x) * w.dir / (w.speed || DUELS[name].waveSpeed); if (eta > 0 && eta < .34) jump = true; }
    if (jump && ground) me.vy = -365;
    me.x += Math.sign(go) * Math.min(Math.abs(go), SPEED * DT) + d.push * DT;
    me.x = Math.max(0, Math.min(468, me.x));
    me.vy += 1000 * DT; me.y = Math.min(174, me.y + me.vy * DT); if (me.y >= 174) me.vy = 0;
    for (const b of d.step(DT, me)) if (b.x < me.x + me.w && b.x + b.w > me.x && b.y < me.y + me.h && b.y + b.h > me.y) {
      d.landed(b.id);
      if (b.parry) { d.parried(); continue; }
      const key = b.id[0] === 'w' ? 'fala' : d.move; took[key] = (took[key] || 0) + 1; if (process.env.SLAD) console.log(name, time.toFixed(2), d.state, d.move, b, me);
    }
    if (cool <= 0 && Math.abs(d.x - me.x - 6) < 46 && me.y >= 174 && (!busy || m.kind === 'twins')) { d.hurt(26); cool = ++strikes % 3 ? .5 : 1.8; }
  }
  const lost = Object.values(took).reduce((a, b) => a + b, 0), all = Object.keys(DUELS[name].moves).every(k => seen.has(k));
  if (d.hp || !all || lost > 2) bad++;
  if (seed < 4 || d.hp || !all || lost > 2) console.log(name, 'ziarno', seed, 'czas', time.toFixed(0) + ' s', 'ciosów', strikes, 'trafienia w gracza', JSON.stringify(took), all ? '' : 'BRAK: ' + Object.keys(DUELS[name].moves).filter(k => !seen.has(k)));
}
console.log(bad ? 'DO POPRAWY: ' + bad : 'OK');
process.exit(bad ? 1 : 0);
