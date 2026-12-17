import { lerpAngle } from './helpers.js';
import { walkPace } from './clock.js';
import { routeLeg } from './navgrid.js';
import { BATH_X, BATH_Z, BED2_X, BED3_X, CAT_X, CLOSET_Z, KITCHEN_X, PANTRY_X, PRIMARY_X, ROW1_Z, ROW2_Z, inConservatory, inCourt, nearHouse } from './layout.js';

// Getting around the house: which room a point is in, the doors between rooms, and walking a path.
// ---------------------------------------------------------------- navigation
export const ORDER = ['B', 'L', 'C', 'K', 'G', 'S', 'E'];   // rooms the cats wander through (not the baths, closet, gym, pantry or glass house)
export const outdoors = r => r === 'Y' || r === 'N';
// each door lists a point just inside each of the two rooms it joins
export const DOORS = {
  'C-L': { C: [-5.3, -6.3], L: [-5.3, -5.1] }, 'B-L': { B: [-3.6, -6.3], L: [-3.6, -5.1] }, 'G-L': { G: [3.0, -6.3], L: [3.0, -5.1] },
  'G-W': { G: [2.7, -9.4], W: [1.4, -9.4] }, 'G-X': { G: [2.7, -7.1], X: [1.4, -7.1] },
  'L-T': { L: [-6.8, -4.3], T: [-6.8, -3.1] }, 'L-E': { L: [-4.5, -1.8], E: [-4.5, -.6] }, 'L-S': { L: [-2.4, -1.8], S: [-2.4, -.6] }, 'L-K': { L: [2.9, -1.8], K: [2.9, -.6] },
  'K-U': { K: [5.6, -.6], U: [5.6, -1.8] }, 'K-P': { K: [6.4, 3.1], P: [7.8, 3.1] },
  'Y-L': { L: [-7.4, -4.6], Y: [-8.8, -4.6] }, 'Y-P': { P: [11.9, 1.6], Y: [13.3, 1.6] }, 'Y-N': { Y: [16.9, -7.2], N: [16.9, -9.1] },
};
// which room a point is in: B(edroom 2), C(at room), G (the primary bedroom), W (walk-in closet), X (ensuite), L(iving), T (bathroom, south-west corner), E (bedroom 3), S (study, with the gym in its south-west corner), K(itchen),
// U (pantry/laundry), P (glass house), N (tennis court) or Y(ard)
export const roomOf = (x, z) => inConservatory(x, z) ? 'P' : inCourt(x, z) ? 'N' : !nearHouse(x, z) ? 'Y'
  : z < ROW1_Z ? (x < CAT_X ? 'C' : x < BED2_X ? 'B' : x < PRIMARY_X ? (z < CLOSET_Z ? 'W' : 'X') : 'G')
  : z < ROW2_Z ? (x >= PANTRY_X ? 'U' : x < BATH_X && z > BATH_Z ? 'T' : 'L')
  : x < BED3_X ? 'E' : x < KITCHEN_X ? 'S' : 'K';
const ADJ = { B: ['L'], G: ['L', 'W', 'X'], W: ['G'], X: ['G'], C: ['L'], L: ['B', 'G', 'C', 'E', 'S', 'K', 'T', 'Y'], T: ['L'], E: ['L'], S: ['L'], K: ['L', 'U', 'P'], U: ['K'], P: ['K', 'Y'], Y: ['L', 'P', 'N'], N: ['Y'] };
const ROUTES = {};   // every sensible way between two rooms (no room twice, at most 6 rooms): the shortest on foot wins, e.g. out through the glass house's back door
function roomRoutes(a, b) {
  const key = a + b; if (ROUTES[key]) return ROUTES[key];
  const out = [], dfs = (r, path) => { if (r === b) return out.push(path); if (path.length >= 6) return; for (const n of ADJ[r]) if (!path.includes(n)) dfs(n, [...path, n]); };
  dfs(a, [a]); return ROUTES[key] = out;
}
// walking outdoors: never cut across the house; go round its corners (the house and glass house, with a margin)
const OB = { x0: -9.2, x1: 13.7, z0: -11.9, z1: 5.5 }, CORNERS = [[OB.x0, OB.z0], [OB.x1, OB.z0], [OB.x1, OB.z1], [OB.x0, OB.z1]];
const hits = ([ax, az], [bx, bz]) => {   // does the segment cross the (slightly shrunk) block?
  const r = { x0: OB.x0 + 1, x1: OB.x1 - 1, z0: OB.z0 + 1, z1: OB.z1 - 1 };
  let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
  for (const [p, q, lo, hi] of [[-dx, ax - r.x0, 0, 0], [dx, r.x1 - ax, 0, 0], [-dz, az - r.z0, 0, 0], [dz, r.z1 - az, 0, 0]]) {
    if (p === 0) { if (q < 0) return false; } else { const t = q / p; if (p < 0) { if (t > t1) return false; t0 = Math.max(t0, t); } else { if (t < t0) return false; t1 = Math.min(t1, t); } }
  }
  return t0 < t1;
};
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
function around(a, b) {
  if (!hits(a, b)) return [];
  let best = null, len = 9e9;
  for (let i = 0; i < 4; i++) for (const n of [1, 2]) {   // one corner, or two neighbouring corners
    const seq = n === 1 ? [CORNERS[i]] : [CORNERS[i], CORNERS[(i + 1) % 4]], pts = [a, ...seq, b];
    if (pts.some((p, k) => k && hits(pts[k - 1], p))) continue;
    const l = pts.reduce((s, p, k) => s + (k ? dist(pts[k - 1], p) : 0), 0);
    if (l < len) { len = l; best = seq; }
  }
  return best || [];
}
function expand(a, pts) {   // outdoors, go round the corners of the house between points
  const out = []; let prev = [a.x, a.z];
  for (const p of pts) { if (outdoors(roomOf(prev[0], prev[1])) && outdoors(roomOf(p[0], p[1]))) out.push(...around(prev, p)); out.push(p); prev = p; }
  return out;
}
const walkLen = (a, pts) => pts.reduce((sum, p, k) => sum + dist(k ? pts[k - 1] : [a.x, a.z], p), 0);
function bestRoute(a, tx, tz, via, fromVia) {   // { route: rooms passed through, pts: the way there }
  const r0 = roomOf(a.x, a.z), r1 = roomOf(tx, tz); let best = null;
  for (const route of r0 === r1 ? [[r0]] : roomRoutes(r0, r1)) {
    const pts = expand(a, buildPathRaw(a, tx, tz, via, fromVia, route)), len = walkLen(a, pts);
    if (!best || len < best.len) best = { route, pts, len };
  }
  return best;
}
export const routeRooms = (a, tx, tz, via = [], fromVia = []) => bestRoute(a, tx, tz, via, fromVia).route;
export const buildPath = (a, tx, tz, via = [], fromVia = []) => bendAround(a.x, a.z, bestRoute(a, tx, tz, via, fromVia).pts);
export function bendAround(x, z, pts) {   // route each leg round furniture and walls (navgrid.js)
  const res = []; let prev = [x, z];
  for (const p of pts) { res.push(...routeLeg(prev[0], prev[1], p[0], p[1])); prev = p; }
  return res;
}
function buildPathRaw(a, tx, tz, via, fromVia, route) {
  const pts = [];
  if (route.length > 1) {
    pts.push(...[...fromVia].reverse());
    for (let i = 0; i < route.length - 1; i++) { const p = route[i], q = route[i + 1], d = DOORS[`${p}-${q}`] || DOORS[`${q}-${p}`]; pts.push(d[p], d[q]); }
    pts.push(...via);
  }
  pts.push([tx, tz]); return pts;
}
export function stepPath(a, dt, speed) {
  const [tx, tz] = a.path[0], dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
  if (d < .04) { a.path.shift(); return a.path.length === 0; }
  const s = Math.min(d, speed * dt * walkPace()); a.x += dx / d * s; a.z += dz / d * s;
  a.heading = lerpAngle(a.heading, Math.atan2(dx, dz), Math.min(1, dt * 8));
  a.walkPhase += Math.min(dt * speed * walkPace() * 11, .6);   // legs can't keep up with the speed-up: cap the stride rate
  return false;
}
export const ROOM_NAME = { B: 'bedroom 2', C: 'cat and dog room', G: 'primary bedroom', W: 'walk-in closet', X: 'ensuite', L: 'living room', T: 'bathroom', E: 'bedroom 3', S: 'study', K: 'kitchen', U: 'pantry', P: 'glass house', N: 'tennis court', Y: 'garden' };
