// Moving around the side pages (Próby, Ruchy Kata, Księga dróg) with a gamepad:
// a direction goes to the nearest link, A opens it, B returns to the game menu.
(() => {
  const spots = () => [...document.querySelectorAll('a[href],button')].filter(e => e.offsetParent && !e.disabled);
  const centre = e => {
    const r = e.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  function move(dx, dy) {
    const all = spots();
    const from = document.activeElement;
    let best = null;
    if (all.includes(from)) {
      const [x, y] = centre(from);
      let least = Infinity;
      for (const e of all) {
        if (e === from) continue;
        const [a, b] = centre(e);
        const ahead = (a - x) * dx + (b - y) * dy;
        const aside = Math.abs((a - x) * dy) + Math.abs((b - y) * dx);
        // nothing from the same row when going up or down
        if (ahead < 8 || aside > ahead * 6) continue;
        if (ahead + aside * 2 < least) {
          least = ahead + aside * 2;
          best = e;
        }
      }
    } else best = document.querySelector('section a,section button') || all[0];
    if (!best) return;
    best.focus({ focusVisible: true });
    best.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  let before = {};
  let next = 0;
  function poll(now) {
    requestAnimationFrame(poll);
    const down = {};
    for (const pad of navigator.getGamepads?.() || []) {
      if (!pad) continue;
      const on = i => pad.buttons[i]?.pressed;
      const [x = 0, y = 0] = pad.axes;
      const flat = Math.abs(x) > Math.abs(y);
      if (on(12) || (!flat && y < -0.6)) down.up = [0, -1];
      if (on(13) || (!flat && y > 0.6)) down.down = [0, 1];
      if (on(14) || (flat && x < -0.6)) down.left = [-1, 0];
      if (on(15) || (flat && x > 0.6)) down.right = [1, 0];
      if (on(0)) down.open = true;
      if (on(1)) down.back = true;
    }
    for (const k in down) {
      const fresh = !before[k];
      if (Array.isArray(down[k])) {
        if (fresh || now > next) {
          move(...down[k]);
          next = now + (fresh ? 380 : 130);
        }
      } else if (fresh && now > 1200) {
        // a button held since the previous page chooses nothing here
        if (k === 'back') location.href = 'index.html';
        else if (spots().includes(document.activeElement)) document.activeElement.click();
        else move(0, 1);
      }
    }
    before = down;
  }
  requestAnimationFrame(poll);
})();
