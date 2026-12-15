import assert from 'node:assert/strict';
import { gait, legs, solve, target, pose } from './gait.js';
const g = gait();
let worst = 0,
  maxLift = 0,
  peak = Array(3).fill(0);
for (let i = 0; i <= 1000; i++) {
  const phase = i / 1000;
  const { parts, feet } = pose(g, phase);
  assert.equal(parts.length, 19);
  assert.ok(feet.filter((f) => Math.abs(f[2]) < 1e-8).length >= 3);
  assert.deepEqual(
    feet.map((f) => f[2] > 0.5),
    feet
      .slice(0, 2)
      .concat(feet.slice(0, 2), feet.slice(0, 2))
      .map((f) => f[2] > 0.5),
  );
  for (const leg of legs) {
    const d = target(leg, g, phase);
    assert.equal(d[1], 0);
    assert.ok(d[0] <= 1e-8);
    const [a, b, c] = solve(leg, d);
    assert.ok(Math.abs(a) < Math.PI / 2 && Math.abs(b) < Math.PI / 2 && c >= -Math.PI && c <= 0);
    peak = peak.map((angle, k) => Math.max(angle, (Math.abs([a, b, c][k]) * 180) / Math.PI));
    // Project the nominal toe local to the tibia back into the body frame.
    const tip = parts[3 + 3 * leg.i][1],
      offset = Math.PI / 12;
    const xyz = [0, 4, 8].map(
      (j) => tip[j + 3] + 130 * (tip[j] * Math.cos(offset) + tip[j + 1] * Math.sin(offset)),
    );
    xyz[2] += 109;
    worst = Math.max(worst, Math.hypot(...xyz.map((x, j) => x - feet[leg.i][j])));
    maxLift = Math.max(maxLift, d[2]);
  }
}
assert.ok(worst < 1e-6 && maxLift === 40);
assert.deepEqual(pose(g, 1), pose(g, 0));
console.log(
  'forward',
  g.period,
  's, lift',
  maxLift,
  'mm, max error',
  worst,
  'mm, peak degrees',
  peak,
);
