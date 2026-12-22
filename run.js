// Headless verification of all 100 levels: artwork uniqueness, colour counts and a full
// simulated playthrough of the real particle engine (sequential and spam strategies).
import { LEVEL_COUNT, getLevel } from '../app/src/main/assets/www/js/levels.js';
import { SandSim } from '../app/src/main/assets/www/js/sim.js';

let failures = 0;
const fail = (m) => { failures++; console.log('FAIL: ' + m); };
const seen = new Map(), names = new Set();

function play(level, strategy, seed) {
  const sim = new SandSim(level, seed);
  sim.containers.forEach((c, i) => sim.setEmitter(i, ((i + 0.5) / sim.containers.length) * sim.gw, sim.gh + 6));
  let t = 0, next = 0;
  if (strategy === 'spam') sim.containers.forEach((_, i) => sim.tap(i));
  while (t < 240 && sim.status !== 'complete') {
    if (strategy === 'sequential') {
      const active = sim.containers.some((c) => c.pouring);
      if (!active && next < sim.containers.length) {
        while (next < sim.containers.length && sim.unreserved[sim.containers[next].color] <= 0) next++;
        if (next < sim.containers.length) sim.tap(next);
      }
    }
    if (sim.status === 'stuck') { sim.stuckColors.forEach((c) => sim.addSand(c, sim.refillAmount(c))); sim.extra = (sim.extra || 0) + 1; }
    sim.update(1 / 60); t += 1 / 60;
  }
  return { ok: sim.status === 'complete', t, spilled: sim.spilled, stars: sim.status === 'complete' ? sim.stars() : 0, refills: sim.extra || 0, sim };
}

let maxColors = 0, minNeed = 1e9, maxNeed = 0;
const rows = [];
for (let n = 1; n <= LEVEL_COUNT; n++) {
  const L = getLevel(n);
  maxColors = Math.max(maxColors, L.colors.length); minNeed = Math.min(minNeed, L.totalNeed); maxNeed = Math.max(maxNeed, L.totalNeed);
  if (L.colors.length < 2 || L.colors.length > 7) fail(`level ${n} ${L.name}: ${L.colors.length} jars`);
  if (L.totalNeed < 40) fail(`level ${n} too small (${L.totalNeed})`);
  if (names.has(L.name)) fail('duplicate name ' + L.name); names.add(L.name);
  const key = Array.from(L.target).join(',') + '|' + L.cellColor.join(',');
  if (seen.has(key)) fail(`level ${n} duplicates level ${seen.get(key)}`); seen.set(key, n);
  const a = play(L, 'sequential', 1), b = play(L, 'spam', 2);
  if (!a.ok) fail(`level ${n} ${L.name} not completed (sequential)`);
  // verify the grid truly got filled by particles, not by a counter
  let filledTargets = 0; for (let i = 0; i < L.target.length; i++) if (L.target[i] !== 255 && a.sim.filled[i]) filledTargets++;
  if (a.ok && filledTargets !== L.totalNeed) fail(`level ${n} filled ${filledTargets}/${L.totalNeed}`);
  rows.push({ n, name: L.name, jars: L.colors.length, need: L.totalNeed, pins: L.pins.length, seqOk: a.ok, seqT: +a.t.toFixed(1), seqSpill: a.spilled, seqStars: a.stars, spamOk: b.ok && b.refills === 0, spamSpill: b.spilled, spamRefills: b.refills });
}
console.table(rows.filter((r) => r.n % 7 === 1 || r.n === 100));
const seqOk = rows.filter((r) => r.seqOk).length, spamClean = rows.filter((r) => r.spamOk).length;
console.log(`levels: ${rows.length}, jars max ${maxColors}, sand cells ${minNeed}..${maxNeed}`);
console.log(`sequential play completes: ${seqOk}/100 | pour-everything-at-once completes without refills: ${spamClean}/100`);
console.log(`avg time seq ${(rows.reduce((a, r) => a + r.seqT, 0) / rows.length).toFixed(1)}s, stars: 1=${rows.filter(r=>r.seqStars===1).length} 2=${rows.filter(r=>r.seqStars===2).length} 3=${rows.filter(r=>r.seqStars===3).length}`);
if (failures) { console.log(failures + ' FAILURES'); process.exit(1); } else console.log('ALL CHECKS PASSED');
