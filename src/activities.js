import { FALL, SPRING, SUMMER, WINTER, onSeason } from './season.js';
import { hour } from './clock.js';

// The catalogue of things to do: where each activity happens, how it looks, and the cats' favourite spots.
// ---------------------------------------------------------------- activities
const LIV = [[1.9, -3.9], [.6, -3.9]];   // waypoints round the dining table to the fireplace seating on the north wall
// open garden routes (walked there and back): west, south and east round the house, clear of the tennis court
const route = o => { const W = -16 - o, N = -12.9 - o, S = 7.3 + o, E = 15.2 + o; const P = mkPath([[8.6, N], [W + 1.2, N], [W, N + 1.2], [W, S - 1.2], [W + 1.2, S], [E - 1.2, S], [E, S - 1.2], [E, -.5]]); P.s0 = P.cum[4] + 2.5 - P.pts[4][0]; return P; };
function mkPath(pts) { const cum = [0]; pts.forEach((p, i) => i && cum.push(cum[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]))); return { pts, cum, len: cum[cum.length - 1] }; }
export function pathAt(P, s) {   // s runs 0..2 len: out and back; returns x, z and the heading of travel
  const back = s % (2 * P.len) > P.len, d = back ? 2 * P.len - s % (2 * P.len) : s % (2 * P.len); let i = 1; while (i < P.cum.length - 1 && P.cum[i] < d) i++;
  const [a, b] = [P.pts[i - 1], P.pts[i]], t = (d - P.cum[i - 1]) / (P.cum[i] - P.cum[i - 1]), dx = (b[0] - a[0]) * (back ? -1 : 1), dz = (b[1] - a[1]) * (back ? -1 : 1);
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, h: Math.atan2(dx, dz) };
}
export const SPOTS = {
  cook:   { x: 5.0, z: 3.35, h: 0, pose: 'stand', anim: 'stir', icon: '🍲', label: 'cooking soup' },
  coffee: { x: 4.2, z: 3.35, h: 0, pose: 'stand', anim: 'coffee', icon: '☕', label: 'having a morning drink' },
  prep:   { x: 5.95, z: 3.35, h: 0, pose: 'stand', anim: 'chop', icon: '🥕', label: 'chopping veggies', share: ['bake'] },
  bake:   { x: 5.95, z: 3.35, h: 0, pose: 'stand', anim: 'mix', icon: '🧁', label: 'baking cookies', share: ['prep'] },
  wash:   { x: 3.4, z: 3.35, h: 0, pose: 'stand', anim: 'wash', icon: '🫧', label: 'washing up' },
  eat1:   { x: 6.05, z: 2.45, h: -Math.PI / 2, pose: 'sit', anim: 'eat', icon: '🥣', label: 'eating together', via: [[6.05, 1.9]] },
  eat2:   { x: 4.75, z: 2.45, h: Math.PI / 2, pose: 'sit', anim: 'eat', icon: '🥣', label: 'eating together' },
  paint:  { x: -1.25, z: 1.2, h: -Math.PI / 2, pose: 'stand', anim: 'brush', icon: '🎨', label: 'painting' },
  crochet: { x: .5, z: 3.7, h: Math.PI, pose: 'sit', anim: 'crochet', icon: '🧶', label: 'crocheting a blanket' },
  draw:   { x: .95, z: 2.15, h: Math.PI / 2, pose: 'sit', anim: 'draw', icon: '✏️', label: 'sketching', share: ['laptop'] },
  laptop: { x: .95, z: 2.15, h: Math.PI / 2, pose: 'sit', anim: 'type', icon: '💻', label: 'on the laptop', share: ['draw'] },
  computer: { x: .95, z: .5, h: Math.PI / 2, pose: 'sit', anim: 'type', icon: '🖥️', label: 'working on the computer' },
  playcats: { x: -3.35, z: -7.3, h: -Math.PI, pose: 'floor', anim: 'wand', icon: '🪶', label: 'playing with the cats' },
  tv1:    { x: -0.85, z: -2.9, h: Math.PI, pose: 'sit', anim: 'watch', icon: '📺', label: 'watching TV', via: LIV, share: ['knit', 'games', 'eattv1'] },
  tv2:    { x: -1.45, z: -2.9, h: Math.PI, pose: 'sit', anim: 'watch', icon: '📺', label: 'watching TV', via: LIV, share: ['tea', 'football', 'sofa', 'eattv2'] },
  eattv1: { x: -0.85, z: -2.9, h: Math.PI, pose: 'sit', anim: 'eat', icon: '🥣', label: 'eating in front of the TV', via: LIV, share: ['knit', 'games', 'tv1'] },   // lunch on the sofa (the meal picks table or TV)
  eattv2: { x: -1.45, z: -2.9, h: Math.PI, pose: 'sit', anim: 'eat', icon: '🥣', label: 'eating in front of the TV', via: LIV, share: ['tea', 'football', 'sofa', 'tv2'] },
  games:  { x: -0.85, z: -2.9, h: Math.PI, pose: 'sit', anim: 'gamepad', icon: '🎮', label: 'playing video games', via: LIV, share: ['knit', 'tv1', 'eattv1'] },
  football: { x: -1.45, z: -2.9, h: Math.PI, pose: 'sit', anim: 'football', icon: '⚽', label: 'watching football', via: LIV, share: ['tea', 'tv2', 'sofa', 'eattv2'] },
  read:   { x: -.1, z: -4.52, h: -2.17, pose: 'sit', anim: 'read', icon: '📖', label: 'reading by the fire', via: LIV },
  knit:   { x: -0.85, z: -2.9, h: Math.PI, pose: 'sit', anim: 'knit', icon: '🧶', label: 'knitting', via: LIV, share: ['tv1', 'games'] },
  tea:    { x: -1.45, z: -2.9, h: Math.PI, pose: 'sit', anim: 'tea', icon: '☕', label: 'sipping tea', via: LIV, share: ['tv2', 'football', 'sofa'] },
  warm:   { x: -1.25, z: -4.45, h: Math.PI, pose: 'stand', anim: 'warm', icon: '🔥', label: 'warming up by the fire', via: LIV },
  patio1: { x: -13.18, z: -9.8, h: Math.PI / 2, pose: 'sit', anim: 'tea', icon: '☕', label: 'tea on the patio' },
  patio2: { x: -13.18, z: -10.6, h: Math.PI / 2, pose: 'sit', anim: 'tea', icon: '☕', label: 'tea on the patio' },
  rake:   { x: 2.2, z: 7.1, h: .9, pose: 'stand', anim: 'rake', icon: '🍂', label: 'raking leaves in the garden' },
  bench1: { x: 4.3, z: 7.2, h: 0, pose: 'sit', anim: 'tea', icon: '🍵', label: 'enjoying the garden' },
  bench2: { x: 3.7, z: 7.2, h: 0, pose: 'sit', anim: 'tea', icon: '🍵', label: 'enjoying the garden' },
  mums:   { x: -3.7, z: 5.35, h: Math.PI, pose: 'stand', anim: 'water', icon: '🌼', label: 'watering the mums', via: [[-2.0, 5.7]] },
  stroll1: { x: 2.5, z: 7.3, h: Math.PI / 2, pose: 'stand', anim: 'stroll', icon: '🚶', label: 'going for a walk', loop: { path: route(0), speed: .8, laps: .5 } },
  stroll2: { x: 2.5, z: 7.7, h: Math.PI / 2, pose: 'stand', anim: 'stroll', icon: '🚶', label: 'going for a walk', loop: { path: route(.4), speed: .8, laps: .5 } },
  jog:    { x: 2.5, z: 7.1, h: Math.PI / 2, pose: 'stand', anim: 'jog', icon: '🏃', label: 'going for a run', loop: { path: route(-.2), speed: 2.2, laps: .4 } },
  sweep:  { x: 5.4, z: 1.85, h: -Math.PI / 2, pose: 'stand', anim: 'sweep', icon: '🧹', label: 'sweeping the kitchen', loop: { cx: 5.4, cz: 2.45, rx: 1.1, rz: .6, speed: .35, laps: 2 } },
  vacuum: { x: -1.4, z: -4.05, h: 0, pose: 'stand', anim: 'vacuum', icon: '✨', label: 'vacuuming the living room', via: LIV, loop: { cx: -.95, cz: -4.05, rx: .45, rz: .45, speed: .25, laps: 3 } },
  dust:   { x: 1.25, z: -4.85, h: Math.PI, pose: 'stand', anim: 'dust', icon: '🪶', label: 'dusting the bookshelf', via: LIV },
  makebed: { x: 4.9, z: -7.5, h: Math.PI, pose: 'stand', anim: 'makebed', icon: '🛏️', label: 'making the bed' },
  plants: { x: 2.25, z: -4.2, h: Math.PI / 2, pose: 'stand', anim: 'water', icon: '🪴', label: 'watering the plants' },
  browse: { x: -.9, z: -.3, h: Math.PI, pose: 'stand', anim: 'browse', icon: '📚', label: 'browsing the bookshelf' },
  sleep1: { x: 4.9, z: -9.2, h: -Math.PI / 2, pose: 'lie', anim: 'sleep', icon: '💤', label: 'sleeping' },
  sleep2: { x: 4.9, z: -8.3, h: -Math.PI / 2, pose: 'lie', anim: 'sleep', icon: '💤', label: 'sleeping' },
  freshen: { x: .3, z: -7.0, h: -Math.PI / 2, pose: 'stand', anim: 'wash', icon: '🪥', label: 'freshening up in the ensuite' },
  catroom: { x: -7.1, z: -8.7, h: 3 * Math.PI / 2, pose: 'stand', anim: 'dust', icon: '🐾', label: 'tidying the cat room' },
  laundry: { x: 5.6, z: -2.3, h: Math.PI / 2, pose: 'stand', anim: 'wash', icon: '🧺', label: 'doing the laundry' },
  greenhouse: { x: 9.5, z: 0, h: Math.PI, pose: 'stand', anim: 'water', icon: '🪴', label: 'tending the plant room' },
  guestnook: { x: 4.4, z: -6.5, h: 3 * Math.PI / 4, pose: 'sit', anim: 'read', icon: '📖', label: 'reading in the guest room' },
  lift:   { x: -2.6, z: 3.5, h: 0, pose: 'stand', anim: 'lift', icon: '🏋️', label: 'lifting on the smith machine' },
  curl:   { x: -.6, z: 3.6, h: -Math.PI / 2, pose: 'stand', anim: 'curl', icon: '💪', label: 'dumbbell curls' },
  water_izzy: { x: 0, z: 0, h: 0, pose: 'stand', anim: 'water', icon: '🪴', label: 'watering the plants' },   // the plant-watering round: coordinates are set stop by stop (sim.js)
  water_nik:  { x: 0, z: 0, h: 0, pose: 'stand', anim: 'water', icon: '🪴', label: 'watering the plants' },
  door:  { x: -7.05, z: -4.95, h: -Math.PI / 2, pose: 'stand', anim: 'makebed', icon: '🧥', label: 'putting on shoes and a jacket' },   // the front door: shoes and outerwear on the way out (and off on the way in)
  doorb:  { x: 10.95, z: 1.6, h: Math.PI / 2, pose: 'stand', anim: 'makebed', icon: '🧥', label: 'putting on shoes and a jacket' },   // the glass house's back door
  doorb2: { x: 10.6, z: 1.05, h: Math.PI / 2, pose: 'stand', anim: 'makebed', icon: '🧥', label: 'putting on shoes and a jacket' },
  door2: { x: -7.05, z: -4.25, h: -Math.PI / 2, pose: 'stand', anim: 'makebed', icon: '🧥', label: 'putting on shoes and a jacket' },
  closet:  { x: .4, z: -9.85, h: Math.PI, pose: 'stand', anim: 'browse', icon: '👗', label: 'changing clothes' },   // picking something from the walk-in closet's rail
  closet2: { x: 1.1, z: -9.85, h: Math.PI, pose: 'stand', anim: 'browse', icon: '👗', label: 'changing clothes' },   // a second spot so both can change at once
  tennis1: { x: 12.6, z: -12.0, h: Math.PI / 2, pose: 'stand', anim: 'swing', icon: '🎾', label: 'playing tennis' },
  tennis2: { x: 20.4, z: -12.6, h: -Math.PI / 2, pose: 'stand', anim: 'swing', icon: '🎾', label: 'playing tennis' },
  sew:    { x: -3.05, z: 1.4, h: -Math.PI / 2, pose: 'sit', anim: 'type', icon: '🪡', label: 'sewing' },
  fetch:  { x: .2, z: 7.0, h: 0, pose: 'stand', anim: 'throw', icon: '🎾', label: 'playing fetch with the dogs' },
  sunread: { x: 9.2, z: 2.35, h: Math.PI, pose: 'sit', anim: 'read', icon: '📖', label: 'reading in the plant room' },
  sunroom: { x: 12.05, z: 1.95, h: -Math.PI / 2, pose: 'sit', anim: 'tea', icon: '🌿', label: 'tea among the plants' },
};
export const WORKOUT = new Set(['jog', 'lift', 'curl', 'tennis1', 'tennis2']);   // activities done in workout clothes
export const CAT_SPOTS = {
  catbed:  { x: -4.25, z: -4.1, y: .1, h: .8, act: 'nap', via: LIV },
  bedfoot: { x: -2.5, z: -8.2, y: .95, h: 0, act: 'nap' },
  sofa:    { x: -1.8, z: -3.65, y: .44, h: Math.PI, act: 'nap', via: LIV },   // curled up on the sofa's return
  bowl1:   { x: 2.75, z: 2.0, y: 0, h: -Math.PI / 2, act: 'eat' },
  bowl2:   { x: 2.75, z: 2.45, y: 0, h: -Math.PI / 2, act: 'eat' },
  beg:     { x: 4.45, z: 3.1, y: 0, h: Math.PI / 2, act: 'beg' },
  // the cat room (x -8..-4.4, z -10.7..-5.7)
  tree1:   { x: -5.05, z: -9.55, y: .67, h: Math.PI / 2, act: 'nap' },
  tree2:   { x: -5.55, z: -10.15, y: 1.23, h: 3 * Math.PI / 2, act: 'nap' },
  tree3:   { x: -5.65, z: -9.6, y: 1.8, h: Math.PI, act: 'nap' },
  window:  { x: -7.75, z: -9.0, y: .52, h: 3 * Math.PI / 2, act: 'nap' },
  donut1:  { x: -6.45, z: -7.1, y: .13, h: 2.17, act: 'nap' },
  donut2:  { x: -6.45, z: -7.8, y: .13, h: .77, act: 'nap' },
  cave:    { x: -7.5, z: -10.2, y: .05, h: 0, act: 'nap' },
  bowl3:   { x: -6.7, z: -6.5, y: 0, h: 0, act: 'eat' },
  bowl4:   { x: -6.25, z: -6.5, y: 0, h: 0, act: 'eat' },
  bed3foot: { x: -6, z: 1.55, y: .95, h: Math.PI, act: 'nap' },
  guestbed: { x: 4.75, z: -8.75, y: .72, h: 0, act: 'nap' },   // foot of the guest bed
};
export const OPEN = { B: [[-3.0, -6.75], [-4.05, -6.85], [-4.05, -9.05], [-1.5, -6.85]], L: [[1.8, -4.5], [0, -4.7], [1.8, -2.7], [-2.2, -2.2], [-3.8, -4.1], [-5.0, -2.1], [-6.8, -4.7]],
               C: [[-6.35, -8.2], [-5.5, -8.7], [-5.6, -8.1], [-6.55, -8.9], [-6.75, -7.7]], K: [[3.6, 2.2], [6.1, 3.3], [4.2, 3.0], [6.5, 1.9], [4.6, .9]], S: [[-1, 1.8], [0, .3], [-2.5, 1.3], [.5, 1.1]], G: [[3.8, -7.5], [2.5, -8.4], [3.2, -9.7], [2.6, -7.3]],
               E: [[-6.5, .1], [-7.5, .2], [-7.5, 2.4], [-5.0, .2]] };
export const PLAY = { x: -6.1, z: -8.2 }, PLAY_SPOTS = [PLAY, { x: 1.85, z: -3.7 }];
export const LAP = { crochet: .56, knit: .56, tea: .56, tv1: .56, tv2: .56, games: .56, football: .56, read: .56 };   // lap height per seat
export const WAND_AT = { x: -3.35, z: -8.65 };
const TEA = { [WINTER]: ['sipping hot cocoa', '🍫'] };
onSeason(s => { const [label, icon] = TEA[s] || ['sipping tea', '☕']; Object.assign(SPOTS.tea, { label, icon }); });
const FLOWER_JOB = { [SPRING]: 'watering the tulips', [SUMMER]: 'watering the sunflowers', [FALL]: 'watering the mums', [WINTER]: 'checking on the garden' };
onSeason(s => { SPOTS.mums.label = FLOWER_JOB[s]; });
export function updateBenchMood() {
  const [label, icon] = hour < 17 ? ['enjoying the garden', '🍵'] : hour < 19.3 ? ['watching the sunset', '🌅'] : ['stargazing in the garden', '✨'];
  Object.assign(SPOTS.bench1, { label, icon }); Object.assign(SPOTS.bench2, { label, icon });
}
export const TOGETHER = { cook: ['cook', 'prep'], eat: ['eat1', 'eat2'], movie: ['tv1', 'tv2'], walk: ['stroll1', 'stroll2'], bench: ['bench1', 'bench2'], patio: ['patio1', 'patio2'], sleep: ['sleep1', 'sleep2'], tennis: ['tennis1', 'tennis2'] };
export const DOG_ICON = { nap: '💤', eat: '🦴', follow: '❤️', sniff: '👃' };
export const DOG_LABEL = { nap: 'napping', eat: 'having a snack', sniff: 'sniffing around the garden', idle: 'exploring' };
export const CAT_ICON = { nap: '💤', eat: '🐟', groom: '✨', beg: '❤️', lap: '💕', wand: '🪶' };
export const CAT_LABEL = { nap: 'napping', eat: 'eating', groom: 'grooming', beg: 'begging for a treat', idle: 'exploring', wand: 'chasing the feather toy' };
