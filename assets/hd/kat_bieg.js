// Rysi Kat v7. Two foot contacts per cycle. Share the timing with kat.html.
window.KAT_RUN = (() => {
  const speed = 118;
  // [atlas frame, ticks at full speed]. Each half starts at heel strike.
  const poses = [
    [31,5],[17,4],[18,3],[19,3],[20,2],[21,3],
    [23,3],[24,5],[25,4],[26,3],[28,2],[16,3]
  ];
  const ticks = poses.flatMap(([frame, count]) => Array(count).fill(frame));
  const length = speed * ticks.length / 60;
  function at(distance) {
    return ticks[Math.floor(distance / length * ticks.length + 1e-7) % ticks.length];
  }
  // Start with the supporting foot under the body, not a fully extended leg.
  const start = speed * poses[0][1] / 60;
  return {speed, poses, length, start, at};
})();
