import { lerpAngle, pick, rand } from './helpers.js';
import { makeDog } from './characters.js';
import { people } from './sim.js';
import { ORDER, buildPath, roomOf, stepPath } from './nav.js';
import { OPEN, SPOTS } from './activities.js';
import { hour, mT, mdt, night } from './clock.js';
import { raining } from './season.js';
import { bubbleSprite } from './bubbles.js';

// The dogs: Moose the pitbull and Waffles the shih tzu. They live indoors (beds by the fireplace, bowls in the kitchen), tag along with Oj and Suj, and play in the garden.
// Same moving parts as the cats in sim.js (a `rig`, a `mode` of idle/walk/act, reserved spots), kept separate so the cats' play and lap code stays untouched.
export const DOG_SPOTS = {
  bed1:   { x: -3.4, z: -4.4, y: .1, h: .8, act: 'nap', via: [[1.9, -3.9], [.6, -3.9]] },
  bed2:   { x: 1.8, z: -4.3, y: .1, h: -.6, act: 'nap' },
  hearth: { x: -1.25, z: -4.7, y: 0, h: Math.PI, act: 'nap', via: [[1.9, -3.9], [.6, -3.9]] },
  bedfoot: { x: -3.1, z: -8.2, y: 0, h: -Math.PI / 2, act: 'nap' },
  bowl1:  { x: 2.85, z: .95, y: 0, h: -Math.PI / 2, act: 'eat' },
  bowl2:  { x: 2.85, z: 1.4, y: 0, h: -Math.PI / 2, act: 'eat' },
  sniff1: { x: 2.2, z: 7.0, y: 0, h: 1, act: 'sniff' }, sniff2: { x: -3.2, z: 6.8, y: 0, h: -1, act: 'sniff' }, sniff3: { x: 5.5, z: 7.6, y: 0, h: 2, act: 'sniff' }, sniff4: { x: 9, z: 6.5, y: 0, h: .5, act: 'sniff' },
};
const PLAY_AT = { x: 1.5, z: 7.8 };
export const dogs = [
  { id: 'moose', name: 'Moose', kind: 'pit', rig: makeDog('pit'), x: -3.4, z: -4.4, speed: 1.0 },
  { id: 'waffles', name: 'Waffles', kind: 'tzu', rig: makeDog('tzu'), x: 1.8, z: -4.3, speed: .85 },
];
const NAMES_KEY = 'cozy-names';
try { const saved = JSON.parse(localStorage.getItem(NAMES_KEY) || '{}'); dogs.forEach(a => { if (saved[a.id]) a.name = saved[a.id]; }); } catch {}
export function renameDog(a, name) {
  a.name = name.trim().slice(0, 14) || a.name;
  try { const saved = JSON.parse(localStorage.getItem(NAMES_KEY) || '{}'); dogs.forEach(x => saved[x.id] = x.name); localStorage.setItem(NAMES_KEY, JSON.stringify(saved)); } catch {}
}
dogs.forEach((d, i) => Object.assign(d, { dog: true, heading: 0, y: 0, path: [], mode: 'idle', timer: 0, spot: null, walkPhase: 0, ph: rand(0, 6), bubble: bubbleSprite(), bubbleT: 0, last: null, fromVia: [] }));

const taken = {}, free = (k, d) => !taken[k] || taken[k] === d, release = d => { for (const k in taken) if (taken[k] === d) delete taken[k]; };
const weighted = w => { const ks = Object.keys(w).filter(k => w[k] > 0); let r = Math.random() * ks.reduce((s, k) => s + w[k], 0); for (const k of ks) if ((r -= w[k]) <= 0) return k; return ks[0]; };
let play = null;
const busy = d => d.mode === 'playing' || d.mode === 'playWait' || (d.mode === 'walk' && d.pendingAct === 'playWait');
function goTo(d, key) {
  const sp = DOG_SPOTS[key], from = d.spot && DOG_SPOTS[d.spot] ? DOG_SPOTS[d.spot].via || [] : d.fromVia || [];
  release(d); taken[key] = d; d.path = buildPath(d, sp.x, sp.z, sp.via || [], from); d.target = key; d.mode = 'walk'; d.spot = null; d.pendingAct = null; d.follow = null; d.fromVia = [];
}
function chooseDog(d) {
  const other = dogs.find(o => o !== d), awake = people.filter(p => p.mode === 'act' && SPOTS[p.spot].pose !== 'lie' && !SPOTS[p.spot].loop);
  const mealish = [[7.4, 9], [12.2, 14], [18.2, 20]].some(([a, b]) => hour >= a && hour < b), outside = !night() && !raining && hour >= 8 && hour < 20;
  const fetcher = people.find(p => p.mode === 'act' && p.spot === 'fetch');   // somebody is throwing the ball: come and join in
  const w = { nap: night() ? 10 : 3, eat: mealish ? 6 : .5, wander: 2, follow: fetcher ? 14 : awake.length && !night() ? 4 : 0, sniff: outside ? 1.6 : 0, play: outside && !play && !busy(other) ? 2.2 : 0 };
  if (d.last) w[d.last === 'wander' ? 'wander' : d.last] = (w[d.last] || 0) * .15;
  const c = weighted(w);
  if (c === 'play') return startPlay(d, other);
  if (c === 'wander') { release(d); const [x, z] = pick(OPEN[pick(ORDER)]); d.fromVia = d.spot && DOG_SPOTS[d.spot] ? DOG_SPOTS[d.spot].via || [] : []; d.path = buildPath(d, x, z, [], d.fromVia); d.mode = 'walk'; d.target = null; d.spot = null; d.pendingAct = 'idle'; return; }
  if (c === 'follow') {
    const p = fetcher || pick(awake), sp = SPOTS[p.spot], tx = p.x + Math.cos(p.heading) * .6, tz = p.z - Math.sin(p.heading) * .6, from = d.spot && DOG_SPOTS[d.spot] ? DOG_SPOTS[d.spot].via || [] : [];
    release(d); d.path = buildPath(d, tx, tz, sp.via || [], from); d.mode = 'walk'; d.target = null; d.spot = null; d.pendingAct = 'follow'; d.follow = { p, spot: p.spot, x: tx, z: tz }; d.fromVia = sp.via || []; return;
  }
  const keys = Object.keys(DOG_SPOTS).filter(k => DOG_SPOTS[k].act === c && free(k, d));
  if (!keys.length) { d.mode = 'act'; d.act = 'nap'; d.timer = 6; return; }
  goTo(d, night() && c === 'nap' && free('bedfoot', d) ? 'bedfoot' : pick(keys));
}
function startAct(d) {
  if (d.target) { const sp = DOG_SPOTS[d.target]; d.spot = d.target; d.x = sp.x; d.z = sp.z; d.heading = sp.h; d.act = sp.act; d.last = sp.act; }
  else { d.act = d.pendingAct; d.last = d.act === 'idle' ? 'wander' : d.act; if (d.act === 'follow') { d.x = d.follow.x; d.z = d.follow.z; d.heading = Math.atan2(d.follow.p.x - d.x, d.follow.p.z - d.z); } }
  d.mode = 'act'; d.bubbleT = 0; d.timer = { nap: rand(70, 140), eat: rand(15, 25), idle: rand(3, 7), follow: rand(30, 60), sniff: rand(10, 20) }[d.act];
}
function startPlay(a, b) {
  play = { dogs: [a, b], start: null };
  [a, b].forEach((d, i) => { release(d); d.path = buildPath(d, PLAY_AT.x + (i ? .8 : -.8), PLAY_AT.z, [], d.spot && DOG_SPOTS[d.spot] ? DOG_SPOTS[d.spot].via || [] : []); d.mode = 'walk'; d.target = null; d.spot = null; d.pendingAct = 'playWait'; d.follow = null; });
}
export function updateDogPlay() {
  const dt = mdt;
  if (!play) return;
  const [a, b] = play.dogs;
  if (raining) { play = null; [a, b].forEach(d => { d.mode = 'idle'; d.last = 'play'; }); return; }
  if (!play.start) { if (a.mode === 'playWait' && b.mode === 'playWait') { play.start = mT; a.mode = b.mode = 'playing'; a.bubbleT = b.bubbleT = 0; } else if (busy(a) && busy(b) === false) { /* waiting */ } return; }
  const e = mT - play.start, ang = e * 1.7;   // the little one runs a tight circle, the big one chases round the outside
  [[a, 1.5, .9], [b, 1.0, .7]].forEach(([d, rx, rz], i) => { const t = ang - i * .9; d.x = PLAY_AT.x + Math.cos(t) * rx; d.z = PLAY_AT.z + Math.sin(t) * rz; d.heading = Math.atan2(-Math.sin(t) * rx, Math.cos(t) * rz); d.walkPhase += dt * 15; });
  if (e > 30) { play = null; [a, b].forEach(d => { d.mode = 'idle'; d.last = 'play'; }); }
}
export function updateDog(d, gdt) {
  const dt = mdt;
  if (d.mode === 'walk') {
    d.y += (0 - d.y) * Math.min(1, dt * 8);
    if (stepPath(d, dt, d.speed * (d.pendingAct === 'playWait' ? 1.4 : 1))) { if (d.pendingAct === 'playWait') d.mode = 'playWait'; else startAct(d); }
  } else if (d.mode === 'act') {
    const sp = d.spot && DOG_SPOTS[d.spot]; d.y += ((sp ? sp.y : 0) - d.y) * Math.min(1, dt * 6);
    d.timer -= gdt;
    if (d.act === 'follow' && (d.follow.p.mode !== 'act' || d.follow.p.spot !== d.follow.spot)) d.timer = 0;
    if (d.act === 'nap' && night()) d.timer = Math.max(d.timer, 5);
    if (d.act === 'sniff' && raining) d.timer = Math.min(d.timer, 1);
    if (d.timer <= 0) chooseDog(d);
  } else if (d.mode === 'idle') chooseDog(d);

  const r = d.rig, T = mT + d.ph, big = r.big, [bx, by, bz] = r.base;
  let bodyY = r.hipY, bodyRX = 0, headRX = 0, headY = big ? .13 : .08, legS = 1, tailRX = big ? -.5 : -.2, tailRZ = Math.sin(T * 1.5) * .15, swing = 0, hop = 0, sq = 1;
  const running = d.mode === 'playing', walking = d.mode === 'walk' || running;
  if (walking) { swing = Math.sin(d.walkPhase) * (running ? .9 : .6); bodyY += Math.abs(Math.sin(d.walkPhase)) * (running ? .035 : .015); tailRZ = Math.sin(T * 10) * .5; tailRX = big ? -.3 : -.1; }
  if (d.mode === 'playWait') { tailRZ = Math.sin(T * 12) * .7; bodyRX = .3; headRX = .3; }   // play bow
  if (d.mode === 'act') {
    if (d.act === 'nap' || d.act === 'follow') { legS = .01; bodyY = big ? .1 : .06; sq = .7; headY = big ? .0 : -.01; headRX = d.act === 'nap' ? .4 : -.1; tailRX = -1.3; tailRZ = d.act === 'follow' ? Math.sin(T * 6) * .5 : .2; }
    if (d.act === 'eat') { headRX = 1.0 + Math.sin(T * 8) * .08; bodyRX = .12; tailRZ = Math.sin(T * 9) * .5; }
    if (d.act === 'sniff') { headRX = .7 + Math.sin(T * 5) * .15; swing = Math.sin(T * 3) * .15; tailRZ = Math.sin(T * 7) * .4; }
    if (d.act === 'idle') tailRZ = Math.sin(T * 8) * .5;
  }
  r.body.position.y = bodyY + hop; r.body.rotation.x = bodyRX;
  r.torso.scale.set(bx, by * sq, bz); r.head.position.y = headY; r.head.rotation.x = headRX;
  r.tail.rotation.set(tailRX, 0, tailRZ);
  r.legs.forEach((l, i) => { l.scale.y = legS; l.rotation.x = (i === 0 || i === 3 ? swing : -swing); });
  r.root.position.set(d.x, d.y, d.z); r.root.rotation.y = d.heading;
}
// start the day with Moose asleep by the fire and Waffles up and about
Object.assign(dogs[0], { target: 'bed1' }); taken.bed1 = dogs[0]; startAct(dogs[0]);
chooseDog(dogs[1]);
