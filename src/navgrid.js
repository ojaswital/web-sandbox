import * as THREE from 'three';
import { FREEZE } from './helpers.js';

// Keeps walkers out of furniture and walls: a coarse occupancy grid rasterised from the scene's own geometry, and an A* router on it.
// nav.js still decides the room-to-room route (doors, house corners); each leg of it is then bent round whatever stands in the way.
const CELL = .1, X0 = -22, Z0 = -22, NX = 480, NZ = 340;   // 10 cm cells covering the house, garden and court
const LO = .22, HI = 1.3;                                   // only geometry between knee and head height blocks (rugs and ceilings don't)
let blocked = null, fine = null, roomy = null;
export const gridReady = () => !!blocked;
const ci = x => Math.floor((x - X0) / CELL), cj = z => Math.floor((z - Z0) / CELL);
const solid = (i, j) => i < 0 || j < 0 || i >= NX || j >= NZ || blocked[j * NX + i] === 1;

export function buildGrid(scene, doors = {}) {   // run after freeze.js (merged meshes keep their world shape) and again when the season swaps decor
  scene.updateMatrixWorld(true);
  const raw = new Uint8Array(NX * NZ), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const dot = (x, z) => { const i = ci(x), j = cj(z); if (i >= 0 && j >= 0 && i < NX && j < NZ) raw[j * NX + i] = 1; };
  const visit = o => {
    if (!o.visible || FREEZE.exclude.has(o) || FREEZE.skip.has(o) || o.isLight || o.isSprite) return;
    if (o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && o.geometry.attributes.position && !o.material.transparent) {
      const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count, e = o.matrixWorld;
      for (let t = 0; t < n; t += 3) {
        a.fromBufferAttribute(pos, idx ? idx.getX(t) : t).applyMatrix4(e); b.fromBufferAttribute(pos, idx ? idx.getX(t + 1) : t + 1).applyMatrix4(e); c.fromBufferAttribute(pos, idx ? idx.getX(t + 2) : t + 2).applyMatrix4(e);
        if (Math.max(a.y, b.y, c.y) < LO || Math.min(a.y, b.y, c.y) > HI) continue;
        const m = Math.min(260, Math.ceil(Math.max(Math.hypot(a.x - b.x, a.z - b.z), Math.hypot(b.x - c.x, b.z - c.z), Math.hypot(c.x - a.x, c.z - a.z)) / (CELL * .7)));
        for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) { const p = u / m, q = v / m, r = 1 - p - q; dot(a.x * r + b.x * p + c.x * q, a.z * r + b.z * p + c.z * q); }
      }
    }
    for (const k of o.children) visit(k);
  };
  visit(scene);
  const grow = r => {   // every obstacle grown by r cells (the walker's width)
    const out = new Uint8Array(NX * NZ);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (raw[j * NX + i]) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const x = i + di, z = j + dj; if (x >= 0 && z >= 0 && x < NX && z < NZ) out[z * NX + x] = 1; }
    for (const d of Object.values(doors)) {   // keep every doorway open: door frames, leaves and furniture beside them must not seal a room off
      const [a, b] = Object.values(d), len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
      for (let t = -1; t <= len + 1; t += .05) { const cx = ci(a[0] + ux * t), cz = cj(a[1] + uz * t); for (let dj = -4; dj <= 4; dj++) for (let di = -4; di <= 4; di++) if (di * di + dj * dj <= 16) { const x = cx + di, z = cz + dj; if (x >= 0 && z >= 0 && x < NX && z < NZ) out[z * NX + x] = 0; } }
    }
    return out;
  };
  fine = grow(1); roomy = grow(3); blocked = fine;   // routes keep a body's width (.3 m) clear where there is room, and squeeze through (.1 m) where there isn't
}
function nearestFree(i, j) {   // the closest open cell (a seat or a counter spot sits inside furniture)
  if (!solid(i, j)) return [i, j];
  for (let r = 1; r <= 16; r++) { let best = null, bd = 9e9; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r || solid(i + di, j + dj)) continue; const d = di * di + dj * dj; if (d < bd) { bd = d; best = [i + di, j + dj]; } } if (best) return best; }
  return null;
}
const see = (i0, j0, i1, j1) => {   // is the straight line between two cells clear?
  const n = Math.max(Math.abs(i1 - i0), Math.abs(j1 - j0)) * 2 || 1;
  for (let k = 0; k <= n; k++) if (solid(Math.round(i0 + (i1 - i0) * k / n), Math.round(j0 + (j1 - j0) * k / n))) return false;
  return true;
};
const G = new Float32Array(NX * NZ), PREV = new Int32Array(NX * NZ), SEEN = new Int32Array(NX * NZ), DONE = new Uint8Array(NX * NZ); let stamp = 0;
function astar(si, sj, gi, gj) {   // 8-way A* with no corner cutting; returns cells from start to goal, or null
  const heap = [], push = (f, k) => { heap.push([f, k]); let n = heap.length - 1; while (n > 0) { const p = (n - 1) >> 1; if (heap[p][0] <= heap[n][0]) break; [heap[p], heap[n]] = [heap[n], heap[p]]; n = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let n = 0; for (;;) { let l = 2 * n + 1, r = l + 1, s = n; if (l < heap.length && heap[l][0] < heap[s][0]) s = l; if (r < heap.length && heap[r][0] < heap[s][0]) s = r; if (s === n) break; [heap[s], heap[n]] = [heap[n], heap[s]]; n = s; } } return top; };
  const h = (i, j) => { const dx = Math.abs(i - gi), dz = Math.abs(j - gj); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
  stamp++; const s = sj * NX + si, goal = gj * NX + gi; G[s] = 0; SEEN[s] = stamp; PREV[s] = -1; DONE[s] = 0; push(h(si, sj), s);
  const lim = Math.max(Math.abs(gi - si), Math.abs(gj - sj)) + 160;   // stay within a band round the leg (160 cells = 16 m of detour)
  while (heap.length) {
    const k = pop()[1]; if (DONE[k] && SEEN[k] === stamp) continue; DONE[k] = 1;
    if (k === goal) { const path = []; for (let q = k; q >= 0; q = PREV[q]) path.push([q % NX, (q / NX) | 0]); return path.reverse(); }
    const i = k % NX, j = (k / NX) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const x = i + di, z = j + dj;
      if (solid(x, z) || (di && dj && (solid(i + di, j) || solid(i, j + dj))) || Math.abs(x - si) > lim || Math.abs(z - sj) > lim) continue;
      const n = z * NX + x, g = G[k] + (di && dj ? 1.414 : 1);
      if (SEEN[n] !== stamp || g < G[n]) { SEEN[n] = stamp; DONE[n] = 0; G[n] = g; PREV[n] = k; push(g + h(x, z), n); }
    }
  }
  return null;
}
// bend the straight leg from (ax, az) to (bx, bz) round obstacles; returns the points to walk through, ending at (bx, bz)
export function routeLeg(ax, az, bx, bz) {
  if (!fine) return [[bx, bz]];
  for (const grid of [roomy, fine]) { blocked = grid; const r = tryLeg(ax, az, bx, bz); if (r) { blocked = fine; return r; } }
  blocked = fine; return [[bx, bz]];
}
function tryLeg(ax, az, bx, bz) {   // on the current grid: the way round, or null when there is none
  const si = ci(ax), sj = cj(az), gi = ci(bx), gj = cj(bz);
  if (si === gi && sj === gj || see(si, sj, gi, gj)) return [[bx, bz]];
  const s = nearestFree(si, sj), g = nearestFree(gi, gj); if (!s || !g) return null;
  const cells = astar(s[0], s[1], g[0], g[1]); if (!cells) return null;
  const pts = [cells[0]]; let k = 0;   // string-pulling: skip every cell that has a clear line to a later one
  while (k < cells.length - 1) { let n = cells.length - 1; while (n > k + 1 && !see(cells[k][0], cells[k][1], cells[n][0], cells[n][1])) n--; pts.push(cells[n]); k = n; }
  const w = pts.map(([i, j]) => [X0 + (i + .5) * CELL, Z0 + (j + .5) * CELL]);
  w.pop(); w.push([bx, bz]); return w;
}
// where to stand to reach something that sits in furniture (a plant): the nearest open cell that satisfies ok(x, z), e.g. 'in the same room'
export function standNear(x, z, ok = () => true) {
  if (!blocked) return null; const i0 = ci(x), j0 = cj(z);
  for (let r = 0; r <= 14; r++) { let best = null, bd = 9e9; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r || solid(i0 + di, j0 + dj)) continue; const wx = X0 + (i0 + di + .5) * CELL, wz = Z0 + (j0 + dj + .5) * CELL, d = di * di + dj * dj; if (d < bd && r >= 3 && ok(wx, wz)) { bd = d; best = [wx, wz]; } } if (best) return best; }   // r >= 3: not right inside the pot's footprint
  return null;
}
export const debugGrid = () => ({ blocked: fine, CELL, X0, Z0, NX, NZ });
