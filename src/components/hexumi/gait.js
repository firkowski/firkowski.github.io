// Steady-state tripod gait in the body frame, millimetres and radians.
// Adapted from hexumi_kinematics at a7a73c7 (leg.hpp, kinematics.cpp,
// hexapod_paths.hpp), with the URDF origins and global_params.yaml limits.
export const { sin, cos, PI } = Math;
const { acos, atan2, hypot } = Math;
export const legs = [-1, -3, -5, 5, 3, 1].map((a, i) => {
  const yaw = (a * PI) / 6,
    c = cos(yaw),
    s = sin(yaw),
    r = Math.abs(a) === 3 ? 90 : 110;
  return { i, yaw, c, s, x: r * c, y: r * s, X: (r + 120) * c, Y: (r + 120) * s };
});
// The first support leg to reach its workspace boundary sets the half-period.
export function gait() {
  const sample = 150 / 200;
  let reach = 0;
  for (let j = 1; j <= 200; j++) {
    const d = j * sample;
    if (legs.some((leg) => ((leg.c * d) / 75) ** 2 + ((leg.s * d) / 65) ** 2 > 1)) break;
    reach = d;
  }
  return { reach, period: (2 * reach) / 100 };
}
export function target(leg, gait, phase) {
  const t = (phase * 2 + (leg.i % 2)) % 2;
  if (t < 1) return [-t * gait.reach, 0, 0];
  // The returning tripod follows a cycloid with a 40 mm lift.
  const v = t - 1,
    u = v < 0.5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v);
  const k = 1 - u + sin(2 * PI * u) / (2 * PI);
  return [-gait.reach * k, 0, 20 * (1 - cos(2 * PI * u))];
}
// Closed form IK. The hip turns about Z, then femur and tibia pitch in one plane.
export function solve(leg, displacement) {
  const [dx, dy, h] = displacement;
  const x = 120 + leg.c * dx + leg.s * dy,
    y = leg.c * dy - leg.s * dx,
    z = -109 + h;
  const L = hypot(x, y) - 40,
    D = hypot(L, z);
  const a = atan2(y, x),
    b = atan2(z, L) + acos((D * D - 130 * 130 + 70 * 70) / (140 * D));
  const c = -acos((D * D - 130 * 130 - 70 * 70) / (2 * 70 * 130));
  return [a, b, c];
}
function pitched(C, S, p, x, y, z) {
  const c = cos(p),
    s = sin(p);
  return [C * c, -C * s, S, x, S * c, -S * s, -C, y, s, c, 0, z];
}
export function pose(g, phase) {
  const parts = [[0, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]]],
    feet = [];
  for (const leg of legs) {
    const delta = target(leg, g, phase);
    const [a, b, c] = solve(leg, delta);
    const C = cos(a + leg.yaw),
      S = sin(a + leg.yaw);
    const base = leg.i < 3 ? 1 : 4;
    parts.push([base, [C, -S, 0, leg.x, S, C, 0, leg.y, 0, 0, 1, 2]]);
    const X = leg.x + 40 * C,
      Y = leg.y + 40 * S;
    parts.push([base + 1, pitched(C, S, b, X, Y, 0)]);
    parts.push([
      base + 2,
      pitched(C, S, b + c - PI / 12, X + 70 * cos(b) * C, Y + 70 * cos(b) * S, 70 * sin(b)),
    ]);
    feet.push([leg.X + delta[0], leg.Y + delta[1], delta[2]]);
  }
  return { parts, feet };
}
