// Orthographic, depth-buffered CAD renderer. No WebGL requirement or network calls.
import { cos, sin, pose } from './gait.js';
function decode(data) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  let k = 0,
    objects = [];
  while (k < bytes.length) {
    const n = view.getUint32(k, true),
      m = view.getUint32(k + 4, true);
    k += 8;
    const points = new Float32Array(3 * n),
      tris = new Uint16Array(3 * m);
    for (let i = 0; i < n * 3; i++, k += 2) points[i] = view.getInt16(k, true) / 200;
    for (let i = 0; i < m * 3; i++, k += 2) tris[i] = 3 * view.getUint16(k, true);
    objects.push({ points, tris, materials: bytes.subarray(k, k + m) });
    k += m;
  }
  return objects;
}
export function renderer(canvas, data) {
  const ctx = canvas.getContext('2d');
  const shapes = decode(data);
  const xy = new Float32Array(Math.max(...shapes.map((m) => m.points.length)));
  let w = 0,
    h = 0,
    frame,
    pixels,
    depth;
  const layer = document.createElement('canvas'),
    paint = layer.getContext('2d');

  function buffer() {
    const width = canvas.clientWidth;
    if (width < 1) return false;
    const W = Math.min(1320, Math.ceil(2 * width)),
      H = Math.round((W * canvas.clientHeight) / width);
    if (w !== W || h !== H) {
      canvas.width = w = layer.width = W;
      canvas.height = h = layer.height = H;
      frame = paint.createImageData(w, h);
      pixels = new Uint32Array(frame.data.buffer);
      depth = new Float32Array(w * h);
    }
    pixels.fill(0);
    depth.fill(-1e6);
    ctx.clearRect(0, 0, w, h);
    return true;
  }
  // Material slots for structural plastic, cover, motor, band, fastener, top logo, brass.
  const albedo = [
    [47, 48, 49],
    [61, 62, 64],
    [26, 27, 28],
    [137, 13, 32],
    [123, 121, 115],
    [30, 47, 121],
    [162, 122, 46],
    // Pi solder mask, shield, brass, ribbon sockets, USB, terminal, driver, SMD, port.
    [15, 105, 57],
    [155, 158, 156],
    [196, 145, 49],
    [180, 175, 157],
    [22, 78, 167],
    [21, 105, 81],
    [19, 31, 35],
    [143, 112, 73],
    [8, 10, 12],
  ];
  const color = new Uint32Array(albedo.length * 2048);
  for (let m = 0; m < albedo.length; m++)
    for (let j = 0; j < 2048; j++) {
      const light = (j % 128) / 70,
        shine = (j >> 7) * ([4, 8, 9].includes(m) ? 8 : 4);
      const f = (a) => Math.min(255, Math.round(a * light + shine));
      const [r, g, b] = albedo[m];
      color[m * 2048 + j] = 0xff000000 | (f(b) << 16) | (f(g) << 8) | f(r);
    }
  function raster(mesh, M) {
    const { points, tris, materials } = mesh;
    for (let i = 0; i < points.length; i += 3) {
      const x = points[i],
        y = points[i + 1],
        z = points[i + 2];
      xy[i] = M[0] * x + M[1] * y + M[2] * z + M[3];
      xy[i + 1] = M[4] * x + M[5] * y + M[6] * z + M[7];
      xy[i + 2] = M[8] * x + M[9] * y + M[10] * z + M[11];
    }
    for (let f = 0, i = 0; i < tris.length; i += 3, f++) {
      const A = tris[i],
        B = tris[i + 1],
        C = tris[i + 2];
      const x = xy[A],
        y = xy[A + 1],
        z = xy[A + 2];
      const ux = xy[B] - x,
        uy = xy[B + 1] - y,
        vx = xy[C] - x,
        vy = xy[C + 1] - y;
      const area = uy * vx - ux * vy;
      if (area <= 0.018) continue;
      let a = A,
        b = B,
        c = C,
        tmp;
      if (xy[a + 1] > xy[b + 1]) {
        tmp = a;
        a = b;
        b = tmp;
      }
      if (xy[a + 1] > xy[c + 1]) {
        tmp = a;
        a = c;
        c = tmp;
      }
      if (xy[b + 1] > xy[c + 1]) {
        tmp = b;
        b = c;
        c = tmp;
      }
      const y0 = xy[a + 1],
        y1 = xy[b + 1],
        y2 = xy[c + 1];
      const start = Math.max(0, Math.ceil(y0)),
        end = Math.min(h, Math.ceil(y2));
      if (start >= end) continue;
      const uz = xy[B + 2] - z,
        vz = xy[C + 2] - z;
      const nx = uz * vy - uy * vz,
        ny = ux * vz - uz * vx;
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + area * area);
      const X = nx * inv,
        Y = ny * inv,
        Z = area * inv;
      const key = Math.max(0, -0.44 * X - 0.81 * Y + 0.39 * Z);
      const rim = Math.max(0, 0.82 * X - 0.53 * Y - 0.22 * Z);
      const glint = Math.max(0, -0.28 * X - 0.49 * Y + 0.825 * Z);
      const g2 = glint * glint,
        g4 = g2 * g2,
        g8 = g4 * g4,
        r2 = rim * rim,
        r4 = r2 * r2;
      const shine = Math.min(15, Math.floor(15 * g8 * g8 * g8 + 9 * r4 * r4 * r4 + 2 * (1 - Z)));
      const l = Math.min(127, Math.floor(24 + key * 66 + rim * 40 + 10 * Z - 7 * Y));
      const rgba = color[materials[f] * 2048 + shine * 128 + l];
      const zx = -nx / area,
        zy = -ny / area;
      const x0 = xy[a],
        x1 = xy[b],
        x2 = xy[c];
      const long = (x2 - x0) / (y2 - y0),
        top = (x1 - x0) / (y1 - y0),
        bottom = (x2 - x1) / (y2 - y1);
      for (let row = start; row < end; row++) {
        const left = x0 + (row - y0) * long,
          right = row < y1 ? x0 + (row - y0) * top : x1 + (row - y1) * bottom;
        const lo = Math.max(0, Math.ceil(Math.min(left, right))),
          hi = Math.min(w, Math.ceil(Math.max(left, right)));
        let d = z + (row - y) * zy + (lo - x) * zx;
        for (let k = row * w + lo, last = row * w + hi; k < last; k++, d += zx) {
          if (d > depth[k]) {
            depth[k] = d;
            pixels[k] = rgba;
          }
        }
      }
    }
  }
  function shadow(x, y, rx, ry, a) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, 'rgba(19,19,16,' + a + ')');
    grad.addColorStop(0.5, 'rgba(19,19,16,' + a * 0.34 + ')');
    grad.addColorStop(1, 'rgba(19,19,16,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  let cached = '',
    scale,
    ox,
    oy;
  const yaw = 0.94,
    elevation = 0.56;
  return (g, phase) => {
    if (!buffer()) return;
    const co = cos(yaw),
      si = sin(yaw),
      e = sin(elevation),
      v = cos(elevation);
    const camera = [-si, co, 0, co * e, si * e, -v, co * v, si * v, e];
    const sx = (x, y) => -si * x + co * y,
      sy = (x, y, z) => e * (co * x + si * y) - v * z;
    // Fit a complete stride, not each individual frame.
    const key = [w, h].join();
    if (cached !== key) {
      cached = key;
      const xs = [],
        ys = [];
      for (let p = 0; p < 1; p += 0.125) {
        const { feet, parts } = pose(g, p);
        for (const [x, y, z] of feet) {
          xs.push(sx(x, y) - 10, sx(x, y) + 10);
          ys.push(sy(x, y, z - 109) + 15, sy(x, y, z - 109) - 20);
        }
        for (const [, m] of parts) {
          xs.push(sx(m[3], m[7]) - 36, sx(m[3], m[7]) + 36);
          ys.push(sy(m[3], m[7], m[11]) - 37, sy(m[3], m[7], m[11]) + 37);
        }
      }
      ys.push(-125 * e - 79 * v);
      const x1 = Math.min(...xs),
        x2 = Math.max(...xs),
        y1 = Math.min(...ys),
        y2 = Math.max(...ys);
      scale = 0.965 * Math.min(w / (x2 - x1), h / (y2 - y1));
      ox = w / 2 - ((x2 + x1) / 2) * scale;
      oy = h / 2 - ((y2 + y1) / 2) * scale;
    }
    const { parts, feet } = pose(g, phase);
    // Mount the lid and electronics rigidly on the chassis.
    for (const index of [8, 9, 10, 7]) parts.push([index, parts[0][1]]);
    const ground = (x, y, r, a) =>
      shadow(ox + sx(x, y) * scale, oy + sy(x, y, -110) * scale, r * scale, r * scale * e, a);
    ground(0, 0, 180, 0.15);
    for (const [x, y, lift] of feet) {
      ground(x, y, 16 + lift * 0.8, 0.32 / (1 + lift * 0.13));
      ground(0.83 * x, 0.83 * y, 47, 0.055);
    }
    for (const [index, m] of parts) {
      const out = [];
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const k = row * 3;
          out.push(
            scale * (camera[k] * m[col] + camera[k + 1] * m[col + 4] + camera[k + 2] * m[col + 8]),
          );
        }
      }
      out[3] += ox;
      out[7] += oy;
      raster(shapes[index], out);
    }
    paint.putImageData(frame, 0, 0);
    ctx.drawImage(layer, 0, 0);
  };
}
