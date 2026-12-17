import { lerpAngle, pick, rand } from './helpers.js';
import { UP, bowls, feather, paintStroke, popcorn, tmpV, wand, wandStick, yarn } from './house.js';
import { makeCat, makePerson } from './characters.js';
import { FALL, GARDEN, SUMMER, WINTER, fireLit, onSeason, raining, season } from './season.js';
import { growPile, resetPile } from './yard.js';
import { keys } from './scene.js';
import { Q, dayIdx, hour, mT, mdt, night, onNewDay, onRealSync, simT, speed, strollPace, weekend } from './clock.js';
import { ORDER, ROOM_NAME, buildPath, outdoors, roomOf, routeRooms, stepPath } from './nav.js';
import { waterStops } from './watering.js';
import { CAT_SPOTS, LAP, OPEN, PLAY, PLAY_SPOTS, SPOTS, TOGETHER, WAND_AT, WORKOUT, pathAt, updateBenchMood } from './activities.js';
import { OUTFITS, PJS, workoutOutfit } from './wardrobe.js';
import { bubbleSprite } from './bubbles.js';

const MIN_ACT = 20;   // in-game minutes an activity runs before routines (meals, movie, walk invites) may interrupt it
const settled = p => simT - (p.startedAt ?? -1e9) >= MIN_ACT;
const cut = (p, t) => { p.timer = Math.min(p.timer, Math.max(t, (p.startedAt ?? -1e9) + MIN_ACT - simT)); };
const bedtime = p => hour >= p.bed || hour < p.wake;
const napping = p => p.napUntil && hour < p.napUntil && !bedtime(p);   // lying down for an afternoon nap   // each person has their own bed/wake time
// household routine: someone cooks at each mealtime, then both sit down and eat together
const MEALS = [[11.7, 'lunch', '🥪'], [18.5, 'dinner', '🍲']];   // no breakfast. The call goes out a little early because walking to the kitchen and cooking take game time: they sit down to lunch around noon and dinner around 7
const house = { meal: null, lastMeal: null };
function startTV() { house.tv = { until: rand(21.6, 22.2) }; SPOTS.tv1.label = SPOTS.tv2.label = 'movie night together'; SPOTS.tv1.icon = SPOTS.tv2.icon = '🍿'; popcorn.visible = true; }
function endTV() { house.tv = null; SPOTS.tv1.label = SPOTS.tv2.label = 'watching TV'; SPOTS.tv1.icon = SPOTS.tv2.icon = '📺'; popcorn.visible = false; }
export function updateMovieNight() {   // most evenings after dinner they curl up on the sofa for a movie
  updateBenchMood();
  if (hour < 19 || hour >= 23) { house.tvDecided = false; if (house.tv) endTV(); return; }
  if (!house.tvDecided && hour >= 20.3) { house.tvDecided = true; if (Q.has('movie') || Math.random() < (weekend() ? .9 : .6)) startTV(); }
  if (house.tv && hour >= house.tv.until) endTV();
}
export function updateMeals() {
  const m = MEALS.find(([h]) => hour >= h && hour < h + .5);
  if (!m) { house.lastMeal = null; return; }
  if (house.meal || house.lastMeal === m[1]) return;
  startMeal(m);
}
function startMeal(m, eatNow) {   // eatNow: the food is already made (switching to real time during the meal's eating hour)
  house.lastMeal = m[1];
  const awake = people.filter(p => !bedtime(p));
  if (!awake.length) return;
  const kd = p => Math.hypot(p.x - SPOTS.cook.x, p.z - SPOTS.cook.z), cook = awake.reduce((a, b) => kd(b) < kd(a) ? b : a), others = awake.filter(p => p !== cook);   // whoever is nearest the kitchen cooks
  const helper = others.length && (Q.has('together') || Math.random() < .5) ? others[0] : null;   // sometimes they cook together
  house.meal = { name: m[1], stage: eatNow ? 'eat' : 'cook', tv: m[1] === 'lunch' && Math.random() < .5, cook, helper: eatNow ? null : helper, ate: new Set() };
  Object.assign(SPOTS.cook, { label: helper ? `cooking ${m[1]} together` : `cooking ${m[1]}`, icon: m[2] });
  SPOTS.prep.label = `chopping veggies for ${m[1]}`;
  SPOTS.eat1.label = SPOTS.eat2.label = `having ${m[1]} together`; SPOTS.eattv1.label = SPOTS.eattv2.label = `having ${m[1]} in front of the TV`;   // lunch is at the table or on the sofa, picked at random
  if (eatNow) awake.forEach(redirect); else { redirect(cook); if (helper) redirect(helper); }
}
function redirect(p) {   // a meal call stops anyone walking off to something else (a long walk would ignore it for hours of game time)
  if (p.mode === 'walk' && !p.cmd && !/^(cook|prep|eat)/.test(p.target || '')) { release(p); p.mode = 'idle'; p.spot = null; p.after = p.want = p.coatWant = null; }
}
export const people = [
  { id: 'izzy', name: 'Oj', rig: makePerson({ skin: '#c99a78', hair: '#2a1a14', tips: '#b5733a', style: 'long', bigSmile: true, noBow: true, earrings: true, necklace: true, jacket: '#b5543f', outfit: OUTFITS.izzy.fall[0] }), x: 0, z: 0 },
  { id: 'nik', name: 'Suj', rig: makePerson({ skin: '#8f5f40', hair: '#17110e', beard: '#17110e', style: 'short', bigSmile: true, jacket: '#3f5a4a', outfit: OUTFITS.nik.fall[0] }), x: 0, z: 0 },
];
onSeason(() => people.forEach(p => p.outfitKey = null));   // re-dress on the next frame
export const cats = [
  { id: 'biscuit', name: 'Biscuit', rig: makeCat('#e0913f', '#f7e8d4'), x: 1.8, z: -4.5 },
  { id: 'mochi', name: 'Mochi', rig: makeCat('#8d8a86', '#f2efe9'), x: -2.8, z: -3.4 },
];
// names can be changed in the household panel; they're remembered between visits (the old default names Izzy and Nik are ignored)
const NAMES_KEY = 'cozy-names';
try { const saved = JSON.parse(localStorage.getItem(NAMES_KEY) || '{}'); [...people, ...cats].forEach(a => { if (saved[a.id] && !['Izzy', 'Nik', 'Ozzy', 'Suzy'].includes(saved[a.id])) a.name = saved[a.id]; }); } catch {}
export function rename(a, name) {
  a.name = name.trim().slice(0, 14) || a.name;
  try { localStorage.setItem(NAMES_KEY, JSON.stringify(Object.fromEntries([...people, ...cats].map(x => [x.id, x.name])))); } catch {}
}
const FAVS = ['paint', 'sew', 'crochet', 'draw', 'laptop', 'computer', 'read', 'knit', 'tea', 'playcats', 'rake', 'bench1', 'mums', 'browse', 'bake', 'games', 'football'];
// things each person never chooses (and that don't appear in their menu)
const DISLIKES = {};   // personality dislikes switched off for now: everyone may pick anything
export const likes = (p, k) => !(DISLIKES[p.id] || []).includes(k);
function mood(p) {   // each day everyone fancies different things
  const m = {}; for (const k in SPOTS) m[k] = rand(.4, 1.6);
  m.fav = pick(FAVS.filter(k => likes(p, k))); m[m.fav] *= 3.5; m.bench2 = m.bench1; m.patio2 = m.patio1; return m;
}
// Things each person does once a day, whatever their mood: a morning workout on both the dumbbells and the smith machine (Oj also runs, before or after the gym), tennis for Suj (Oj joins on some days),
// some time with the pets and something creative. Each has a window; the first one that is due is picked before the random choices below.
const CREATIVE = { izzy: ['paint', 'crochet', 'draw', 'sew', 'knit', 'bake'], nik: ['draw', 'paint', 'bake', 'sew'] };   // Suj tries a craft too on his creative day
const BLOCK = ['lift', 'curl', 'jog'];   // the morning workout block
const dueBy = (p, t) => BLOCK.includes(t.keys[0]) && p.blockStarted ? Math.max(t.to, 11.6) : t.to;   // once the block has begun, the rest of it may still start a little later so nothing gets dropped
const dailyDue = p => (p.daily || []).find(t => !t.done && hour >= t.from && hour < dueBy(p, t) && !(t.dry && raining) && (!t.ready || t.ready()) && t.keys.some(k => free(k, p)));
function planDaily(p) {
  const gym = (p.id === 'izzy' ? ['curl', 'lift'] : ['lift', 'curl']).map(k => ({ keys: [k], from: p.wake, to: 10.8 })), daily = [{ keys: ['freshen'], from: p.wake, to: p.wake + 1.5 }, ...gym];   // freshen up first thing, then (straight after the coffee, still in pyjamas, so only one change of clothes) both gym sessions: dumbbells and the smith machine
  if (p.id === 'izzy') { const run = { keys: ['jog'], from: p.wake, to: 10.8 }; daily.splice(Math.random() < .5 ? 1 : 3, 0, run); }   // before or after the gym
  const pets = house.pets, mine = (k, morn, aft) => pets[k].who === p.id && (pets[k].morning ? morn : aft);   // today's two play sessions: who plays with the cats, who with the dogs, morning or afternoon
  if (mine('cats', 1, 0)) daily.push({ keys: ['playcats'], from: p.wake, to: 11.8, ready: () => cats.some(wandReady) });
  if (mine('dogs', 1, 0)) daily.push({ keys: ['fetch'], from: p.wake, to: 11.8, dry: true });
  if (p.id === 'nik') daily.push({ keys: ['tennis1'], from: house.tennis.t, to: 19.5, dry: true, soon: true });
  else if (house.tennis.oj) daily.push({ keys: ['tennis2'], from: house.tennis.t, to: 19.5, dry: true, soon: true });
  if (Q.has('water') || dayIdx % 3 === 0) daily.push({ keys: ['water_' + p.id], from: rand(9.5, 13), to: 19.5 });   // every third day: Oj waters the house, Suj the plant room
  if (mine('cats', 0, 1)) daily.push({ keys: ['playcats'], from: pets.cats.at, to: 20.5, ready: () => cats.some(wandReady) });
  if (mine('dogs', 0, 1)) daily.push({ keys: ['fetch'], from: pets.dogs.at, to: 19.5, dry: true });
  daily.push({ keys: [pick(CREATIVE[p.id] || CREATIVE.izzy)], from: rand(9.5, 16), to: 20.5 });
  // afternoon nap around 2 pm for about an hour: Oj on ~30% of days (more at the weekend), Suj on 5% of days (at Oj's time if she is napping)
  p.nap = p.id === 'izzy' ? (Math.random() < (weekend() ? .5 : .23) ? rand(13.7, 14.4) : null) : Math.random() < .05 ? people[0].nap ?? rand(13.7, 14.4) : null;
  if (p.nap) daily.unshift({ keys: ['sleep1', 'sleep2'], from: p.nap, to: p.nap + 1.5, soon: true });
  p.daily = daily.map(t => ({ ...t, done: false }));
}
const planPets = () => { const [c, d] = Math.random() < .5 ? ['izzy', 'nik'] : ['nik', 'izzy']; house.pets = { cats: { who: c, morning: Math.random() < .5, at: rand(13, 18) }, dogs: { who: d, morning: Math.random() < .5, at: rand(13, 17) } }; };   // one plays with the cats, the other with the dogs, each at their own time
const planTennis = () => { house.tennis = { t: rand(14, 16.5), oj: Math.random() < .4 }; };   // tennis time today, and whether Oj joins
function planDay(p, i) {
  p.round = null; p.blockStarted = false; p.nextLook = (((p.nextLook ?? -1) + 1 + Math.floor(Math.random() * 4)) % 5); p.look ??= p.nextLook;   // today's day outfit (worn from the first change into day clothes): any of the five except yesterday's
  if (p.id === 'izzy') p.early = Math.random() < .15;   // now and then Oj is up before Suj
  Object.assign(p, { mood: mood(p), recent: [], wake: (p.id === 'nik' ? 6.8 : p.early ? 6.5 : 7.8) + rand(0, .4) + (weekend() ? 1.2 : 0), bed: p.id === 'nik' ? 22.3 + rand(0, .4) + (weekend() ? .3 : 0) : Math.min(23.9, 23.1 + rand(0, .6) + (weekend() ? .5 : 0)) });   // Suj heads to bed around 10:30 pm, Oj stays up later (about 11:30)
  planDaily(p);
}
function newDay() { planTennis(); planPets(); house.gardenDay = Math.random() < .5; house.cleanDay = dayIdx % 7 === 5 || Math.random() < .2; resetPile(); people.forEach(planDay); }
onNewDay(newDay);
planTennis(); planPets(); house.gardenDay = Math.random() < .5; house.cleanDay = Q.has('clean') || dayIdx % 7 === 5 || Math.random() < .2;
people.forEach(planDay);
for (const a of [...people, ...cats]) Object.assign(a, { heading: 0, y: 0, path: [], mode: 'idle', timer: 0, spot: null, walkPhase: 0, ph: rand(0, 6), bubble: bubbleSprite(), bubbleT: 0, last: null });

const taken = {};
const free = (k, a) => (!taken[k] || taken[k] === a) && !((SPOTS[k] && SPOTS[k].share) || []).some(o => taken[o] && taken[o] !== a);
function release(a) { for (const k in taken) if (taken[k] === a) delete taken[k]; }
// what someone should be wearing for an activity: pyjamas for bed (and while freshening up / having the first coffee), workout clothes to exercise, day clothes otherwise
// outerwear: a jacket (and in winter a beanie and scarf) goes on at the front door before heading out when it's cool or wet, and comes off at the door when they come back in
const coatNeeded = () => season === WINTER || season === FALL || raining;
function coatFor(p, key) {   // true / false: put on / take off; null: leave as is
  const room = roomOf(SPOTS[key].x, SPOTS[key].z);
  if (outdoors(room)) return coatNeeded() ? true : null;
  return room !== 'P' && p.coat ? false : null;   // the glass house is a garden room: keep the coat on there
}
function setWear(p, w) { p.wear = w; if (w === 'day') p.look = p.nextLook; }   // each day's outfit is put on when they change into day clothes
const workoutPending = p => (p.daily || []).some(t => !t.done && BLOCK.includes(t.keys[0]) && hour < dueBy(p, t));   // today's gym / run block not done yet
const wearFor = (p, key) => SPOTS[key].pose === 'lie' ? (bedtime(p) ? 'pj' : p.wear === 'workout' ? 'day' : p.wear) :   // naps happen in whatever they have on
   WORKOUT.has(key) ? 'workout' : p.wear === 'pj' && workoutPending(p) ? 'pj' : 'day';   // pyjamas from waking up until the morning workout; day clothes only after it
function prepRound(a, key) {   // the watering round: aim the person's own water spot at their current stop (and make the round on the first call)
  if (!a.round) {
    const mine = waterStops().filter(s => (a.id === 'izzy') === (s.room !== 'P')), left = [...mine]; let cx = a.x, cz = a.z; a.round = []; a.roundI = 0;
    while (left.length) {   // nearest next, finishing a room before leaving it
      let bi = 0, bd = 9e9; left.forEach((s, i) => { const d = Math.hypot(s.x - cx, s.z - cz) + (roomOf(cx, cz) !== s.room ? 4 : 0); if (d < bd) { bd = d; bi = i; } });
      const s = left.splice(bi, 1)[0]; a.round.push(s); cx = s.x; cz = s.z;
    }
  }
  const s = a.round[a.roundI]; if (s) Object.assign(SPOTS[key], { x: s.x, z: s.z, h: s.h, label: `watering the plants in the ${ROOM_NAME[s.room]}` });
  return !!s;
}
function goTo(a, key, table, speedMul = 1) {
  if (table === SPOTS && key.startsWith('water_') && !prepRound(a, key)) { a.round = null; const t = (a.daily || []).find(t => t.keys.includes(key)); if (t) t.done = true; return choosePerson(a); }   // nothing to water
  if (table === SPOTS && a.wear && !/^(closet|door)/.test(key)) {   // every change of clothes happens in the walk-in closet
    const w = wearFor(a, key), c = coatFor(a, key), doorTrip = c !== null && c !== !!a.coat;
    const toDoor = () => {   // the front door, or the glass house's back door when that is the way out (or in)
      const r = routeRooms(a, SPOTS[key].x, SPOTS[key].z, SPOTS[key].via || [], []), back = r.some((x, i) => i && (r[i - 1] === 'Y' && x === 'P' || r[i - 1] === 'P' && x === 'Y')), set = back ? ['doorb', 'doorb2'] : ['door', 'door2'];
      a.after = key; a.coatWant = c; key = set.find(k => free(k, a)) || set[0]; SPOTS[key].label = c ? 'putting on shoes and a jacket' : 'taking off the jacket and shoes'; };
    if (doorTrip && !c) toDoor();   // coming in from outside: the front door is the first stop (jacket off), then the closet
    else if (w !== a.wear && !house.meal) { a.after = key; a.want = w; key = ['closet', 'closet2'].find(k => free(k, a)) || 'closet'; SPOTS[key].label = `changing into ${w === 'pj' ? 'pyjamas' : w === 'workout' ? 'workout clothes' : 'day clothes'}`; }
    else if (doorTrip) toDoor();   // going out: change first, then shoes and jacket at the door on the way out
    else a.after = null;
  }
  const sp = table[key], from = a.spot && table[a.spot] ? table[a.spot].via : (a.spot && SPOTS[a.spot] ? SPOTS[a.spot].via : []);
  release(a); taken[key] = a;
  a.path = buildPath(a, sp.x, sp.z, sp.via || [], from || []);
  a.target = key; a.mode = 'walk'; a.spot = null;
}
function weighted(w) { const keys = Object.keys(w).filter(k => w[k] > 0); let r = Math.random() * keys.reduce((s, k) => s + w[k], 0); for (const k of keys) if ((r -= w[k]) <= 0) return k; return keys[0]; }

function choosePerson(p) {
  if (p.spot && /^(closet|door)/.test(p.spot) && (p.want || p.coatWant != null)) {   // changed: now off to what they were heading for
    if (p.want) setWear(p, p.want); if (p.coatWant != null) p.coat = p.coatWant; p.want = p.coatWant = null; const k = p.after; p.after = null;
    if (k && !bedtime(p) && free(k, p)) return goTo(p, k, SPOTS);
  }
  if (p.cmd) { if (simT < p.cmd.until) return goTo(p, p.cmd.key, SPOTS); endCommand(p); }   // the player asked for this
  if (Q.has('do') && p === people[0] && !p.didForce) { p.didForce = true; return goTo(p, Q.get('do'), SPOTS); }   // testing aid: ?do=<activity>
  if (bedtime(p)) { p.hadCoffee = false; const k = ['sleep1', 'sleep2'].find(k => free(k, p)); if (p.spot !== k) return goTo(p, k, SPOTS); p.timer = 5; return; }
  const hm = house.meal;
  if (hm && hm.stage === 'cook' && p === hm.cook) return goTo(p, 'cook', SPOTS);
  if (hm && hm.stage === 'cook' && p === hm.helper) return goTo(p, 'prep', SPOTS);
  if (hm && hm.stage === 'eat' && !hm.ate.has(p)) { const k = (hm.tv ? ['eattv1', 'eattv2'] : ['eat1', 'eat2']).find(k => free(k, p)); if (k) return goTo(p, k, SPOTS); }
  if (house.tv && !hm) { const k = ['tv1', 'tv2'].find(k => free(k, p)); if (k) return goTo(p, k, SPOTS); }
  if (house.walkInvite === p) { house.walkInvite = null; return goTo(p, 'stroll2', SPOTS); }
  if (p.round) {   // in the middle of the watering round: on to the next stop (after meals, TV and so on)
    const key = 'water_' + p.id; if (p.spot === key) p.roundI++;
    if (p.roundI < p.round.length) return goTo(p, key, SPOTS);
    p.round = null;
  }
  const fr = (p.daily || []).find(t => t.keys[0] === 'freshen');
  if (fr && !fr.done && hour >= fr.from && hour < fr.to && free('freshen', p)) return goTo(p, 'freshen', SPOTS);   // first thing: freshen up in the ensuite, then coffee
  if (hour < 11 && !p.hadCoffee && free('coffee', p)) return goTo(p, 'coffee', SPOTS);   // one hot drink every morning (Oj's spearmint tea, Suj's hot water)
  const due = dailyDue(p);
  if (due) return goTo(p, due.keys.find(k => free(k, p)), SPOTS);   // today's workout, tennis, pet time or craft
  const evening = hour > 17 || hour < 9;
  const w = { paint: 3, crochet: 3, sew: 2, draw: 2.5, laptop: 2, computer: 2.5, bake: weekend() ? 3 : 2, games: 3, football: weekend() && hour > 12 ? 4 : 1.2, read: 2, browse: 1, knit: 2, tea: 2, warm: fireLit(hour) ? (evening ? 2 : .5) * (season === WINTER ? 1.8 : 1) : 0, wash: .2,
              tv1: .5 };   // (play with the cats and the dogs only happens as the two daily sessions)
  if (season === WINTER || raining) { w.tea *= 1.5; w.read *= 1.4; w.tv1 *= 1.6; w.bake *= 1.3; }        // cosy indoor days
  const g = (house.gardenDay ? 2 : 1) * (weekend() ? 1.5 : 1) * GARDEN[season] * (raining ? 0 : 1), partnerOnBench = people.some(q => q !== p && q.mode === 'act' && /^bench/.test(q.spot));
  if (hour >= 9 && hour < 17.5) Object.assign(w, { rake: season === FALL ? 1.2 * g : 0, mums: season === WINTER ? 0 : .8 * g, stroll1: 1.2 * g });            // garden time on nice afternoons
  if (hour >= 9 && hour < 21) w.bench1 = w.bench2 = (partnerOnBench ? 6 : hour >= 17.5 ? 1.8 : 1) * g;          // incl. sunset + stargazing
  const partnerOnCourt = people.some(q => q !== p && q.mode === 'act' && /^tennis/.test(q.spot));
  if (hour >= 14 && hour < 19) w.tennis1 = w.tennis2 = (partnerOnCourt ? 6 : .6) * g * (season === WINTER ? .3 : 1);   // a game when the other one is already out there
  const partnerOnPatio = people.some(q => q !== p && q.mode === 'act' && /^patio/.test(q.spot));
  if (hour >= 8 && hour < 20.5) w.patio1 = w.patio2 = (partnerOnPatio ? 6 : 1) * g;
  const c = house.cleanDay ? 4 : .35;                                                                            // cleaning, mostly on cleaning days
  Object.assign(w, { sweep: c, vacuum: c, dust: c * .8, makebed: hour < 12 ? 1 + c : 0 });
  Object.assign(w, { catroom: c * .8, freshen: hour < 9.5 ? 1.2 : hour > 20.5 ? 1.5 : .25, guestnook: 1.2, laundry: .6, sunread: hour < 20.5 ? 1.2 * (raining || season === WINTER ? 1.6 : 1) : 0, sunroom: hour < 20.5 ? 1.1 * (raining || season === WINTER ? 2 : 1) : 0 });   // the new rooms: cat room, bathroom, plant room
  for (const k in w) w[k] *= (likes(p, k) ? 1 : 0) * (p.mood[k] ?? 1) * (p.recent.includes(k) ? .25 : 1);
  if (p.last === 'eat1' || p.last === 'eat2') w.wash = 6;
  if (p.last) w[p.last] = 0;
  for (const k in w) if (!free(k, p)) w[k] = 0;
  goTo(p, weighted(w), SPOTS);
}
function startPersonAct(p) {
  const sp = SPOTS[p.target]; p.spot = p.target; p.last = p.target; p.mode = 'act';
  p.x = sp.x; p.z = sp.z; p.heading = sp.h; p.timer = sp.pose === 'lie' ? 9e9 : p.target === 'cook' || p.target === 'prep' || sp.anim === 'eat' ? rand(25, 35) : p.target === 'lift' || p.target === 'curl' ? rand(22, 32) : p.target === 'freshen' ? rand(10, 16) : p.target === 'playcats' || p.target === 'fetch' ? rand(15, 20) : p.target === 'coffee' ? rand(18, 24) : p.target.startsWith('water_') ? rand(1.2, 1.7) : rand(45, 75); p.callT = 0; p.bubbleT = 0; p.dur = p.timer; p.startedAt = simT; if (p.target === 'coffee') { p.hadCoffee = true; Object.assign(SPOTS.coffee, p.id === 'izzy' ? { icon: '🍵', label: 'making spearmint tea' } : { icon: '♨️', label: 'having a mug of hot water' }); }   // Oj has spearmint tea in the morning, Suj hot water
  if (/^(closet|door)/.test(p.target)) { p.timer = p.dur = p.target.startsWith('door') ? rand(1.5, 2.2) : rand(3, 4); if (speed < 1) p.timer = p.dur = Math.min(p.dur, 2); p.startedAt = simT - MIN_ACT; return; }   // a quick change (not held for MIN_ACT)
  p.napUntil = sp.pose === 'lie' && !bedtime(p) ? hour + rand(.9, 1.1) : null;   // an afternoon nap lasts about an hour
  if (sp.pose === 'lie') sp.label = p.napUntil ? 'taking an afternoon nap' : 'sleeping';
  p.recent = [p.target, ...(p.recent || [])].slice(0, 4);
  const dueT = (p.daily || []).find(t => !t.done && t.keys.includes(p.target) && hour >= t.from && hour < t.to) || (p.daily || []).find(t => !t.done && t.keys.includes(p.target));   // prefer the session whose window it is (morning vs afternoon)
  if (dueT && BLOCK.includes(dueT.keys[0])) p.blockStarted = true; if (dueT) dueT.done = true;
  if (p.target === 'bake') SPOTS.bake.label = pick(['baking cookies', 'baking banana bread', 'baking an apple pie', 'baking cinnamon rolls']);
  if (sp.loop) { const L = sp.loop; p.loopA = L.path ? L.path.s0 : Math.PI / 2; p.timer = p.dur = L.laps * (L.path ? 2 * L.path.len : Math.PI * (L.rx + L.rz)) / L.speed; }
  if (p.target === 'stroll1' && p.cmd && p.cmd.together === 'walk') { const q = people.find(o => o !== p); p.waitFor = q; p.waitT = 60; }
  else if (p.target === 'stroll1' && !p.cmd) {   // sometimes ask the other one to come along
    SPOTS.stroll1.label = SPOTS.stroll2.label = 'going for a walk';
    const q = people.find(o => o !== p);
    if (Math.random() < .55 && !bedtime(q) && !house.meal && !house.tv && q.mode === 'act' && SPOTS[q.spot].pose !== 'lie' && settled(q)) {
      house.walkInvite = q; cut(q, 1.5); p.waitFor = q; p.waitT = 40;
    }
  }
  if (p.target === 'eat1' || p.target === 'eat2') bowls[p.target === 'eat1' ? 0 : 1].visible = true;
  if (p.target === 'playcats') cats.filter(wandReady).forEach((c, i) => { if (i === 0 || Math.random() < .65) joinWand(c, i); });
}

let play = null;
const walkingTo = (c, ...acts) => c.mode === 'walk' && acts.includes(c.pendingAct);
const catBusy = c => c.mode === 'playing' || c.mode === 'playWait' || walkingTo(c, 'playWait', 'wand', 'lap') || (c.mode === 'act' && ['nap', 'lap', 'wand', 'eat'].includes(c.act));
const wandReady = c => !(c.mode === 'playing' || c.mode === 'playWait' || walkingTo(c, 'playWait', 'wand', 'lap') || (c.mode === 'act' && ['lap', 'wand'].includes(c.act))) && !night();
function leaveCatSpot(c) {
  if (c.lapOf) { if (c.lapOf.lapCat === c) c.lapOf.lapCat = null; c.lapOf = null; }
  const from = c.spot && CAT_SPOTS[c.spot] ? CAT_SPOTS[c.spot].via || [] : [];
  release(c); c.spot = null; c.target = null; return from;
}
function joinWand(c, i) {
  const from = leaveCatSpot(c);
  c.path = buildPath(c, WAND_AT.x + (i ? .2 : -.2), WAND_AT.z, [], from); c.mode = 'walk'; c.pendingAct = 'wand';
}
function chooseCat(c) {
  if (c.lapOf) { if (c.lapOf.lapCat === c) c.lapOf.lapCat = null; c.lapOf = null; }
  const other = cats.find(o => o !== c), cooking = people.some(p => (p.spot === 'cook' || p.spot === 'bake') && p.mode === 'act');
  const laps = people.filter(p => p.mode === 'act' && LAP[p.spot] !== undefined && !p.lapCat);
  const w = { nap: night() ? 8 : 3, eat: house.meal && house.meal.stage === 'eat' ? 5 : 1.5, wander: 2.5, groom: 1.5, play: !night() && !play && !catBusy(other) ? 3 : 0,
              beg: cooking && free('beg', c) ? 4 : 0, lap: laps.length ? 3 : 0 };
  if (c.last === 'lap') w.lap = 0;
  if (w.lap && weighted(w) === 'lap') {   // climb into someone's lap
    const p = pick(laps), sp = SPOTS[p.spot], from = leaveCatSpot(c);
    c.lapOf = p; p.lapCat = c; c.lapSpot = p.spot;
    c.lapPos = { x: sp.x + Math.sin(sp.h) * .25, z: sp.z + Math.cos(sp.h) * .25, y: LAP[p.spot], h: sp.h + Math.PI / 2 };
    c.path = buildPath(c, c.lapPos.x, c.lapPos.z, sp.via || [], from); c.mode = 'walk'; c.pendingAct = 'lap'; return;
  }
  w.lap = 0;
  if (c.last === 'eat') w.eat = 0; if (c.last === 'play') w.play = 0; if (c.last === 'beg') w.beg = 0;
  const choice = weighted(w);
  if (choice === 'play') return startPlay(c, other, pick(PLAY_SPOTS));
  if (choice === 'wander' || choice === 'groom') {
    release(c); const [x, z] = pick(OPEN[pick(ORDER)]);
    const from = c.spot && CAT_SPOTS[c.spot] ? CAT_SPOTS[c.spot].via : [];
    c.path = buildPath(c, x, z, [], from || []); c.mode = 'walk'; c.target = null; c.spot = null; c.pendingAct = choice === 'groom' ? 'groom' : 'idle'; return;
  }
  const keys = Object.keys(CAT_SPOTS).filter(k => CAT_SPOTS[k].act === choice && free(k, c) && !(CAT_SPOTS[k].blockedBy || []).some(b => taken[b]));
  if (!keys.length) { c.mode = 'act'; c.act = 'groom'; c.timer = 8; return; }
  const key = night() && choice === 'nap' && free('bedfoot', c) ? 'bedfoot' : pick(keys);
  goTo(c, key, CAT_SPOTS); c.pendingAct = null;
}
function startCatAct(c) {
  if (c.target) { const sp = CAT_SPOTS[c.target]; c.spot = c.target; c.x = sp.x; c.z = sp.z; c.heading = sp.h; c.act = sp.act; c.last = sp.act; }
  else { c.act = c.pendingAct; c.last = c.act === 'idle' ? 'wander' : c.act; }
  if (c.act === 'lap') { c.x = c.lapPos.x; c.z = c.lapPos.z; c.heading = c.lapPos.h; }
  c.mode = 'act'; c.bubbleT = 0;
  c.timer = { nap: rand(70, 140), eat: rand(15, 25), groom: rand(10, 16), idle: rand(4, 9), beg: rand(15, 25), lap: rand(60, 110), wand: 9e9 }[c.act];
}
function startPlay(a, b, at) {
  play = { cats: [a, b], start: null, at };
  [a, b].forEach((c, i) => {
    const from = leaveCatSpot(c);
    c.path = buildPath(c, at.x + (i ? .5 : -.5), at.z, [], from); c.mode = 'walk'; c.pendingAct = 'playWait';
  });
}
export const hooks = { showPick: (p, value) => {} };   // the UI fills this in to mirror commands on each character's picker
function interrupt(p) {   // stop whatever they're doing right now
  if (p.spot === 'eat1' || p.spot === 'eat2') bowls[p.spot === 'eat1' ? 0 : 1].visible = false;
  release(p); p.waitFor = null; p.mode = 'idle'; p.spot = null;
}
function endCommand(p) {
  const together = p.cmd && p.cmd.together; p.cmd = null; hooks.showPick(p, '');
  if (together) for (const q of people) if (q.cmd && q.cmd.together === together) { q.cmd = null; hooks.showPick(q, ''); q.timer = Math.min(q.timer, 0); }
}
function shooCats(key) {   // a napping cat hops off when someone is sent to sit there
  for (const k of [key, ...(SPOTS[key].share || [])]) { const c = taken[k]; if (c && cats.includes(c)) { release(c); c.timer = 0; } }
}
export function command(p, value, dur) {   // dur in in-game minutes (= sim seconds)
  if (p.cmd && p.cmd.together) { const t = p.cmd.together; people.forEach(q => { if (q.cmd && q.cmd.together === t) { q.cmd = null; hooks.showPick(q, ''); if (q !== p) q.timer = 0; } }); }
  p.cmd = null;
  if (!value) { p.timer = Math.min(p.timer, 0); return; }
  if (value.startsWith('T:')) {   // together: lock both characters into the pair of spots
    const t = value.slice(2), pair = TOGETHER[t], q = people.find(o => o !== p);
    [p, q].forEach((who, i) => { if (who.cmd && who.cmd.together !== t) who.cmd = null; interrupt(who); who.cmd = { key: pair[i], until: simT + dur, dur, together: t }; hooks.showPick(who, value); });
    shooCats(pair[0]); shooCats(pair[1]); goTo(p, pair[0], SPOTS); goTo(q, pair[1], SPOTS);
    return;
  }
  const sp = SPOTS[value];
  for (const k of [value, ...(sp.share || [])]) {   // bump the other person off this spot (unless the player put them there)
    const q = taken[k];
    if (q && q !== p && people.includes(q)) { if (q.cmd) { q.cmd = null; hooks.showPick(q, ''); } interrupt(q); }
  }
  shooCats(value); interrupt(p); p.cmd = { key: value, until: simT + dur, dur }; goTo(p, value, SPOTS);
}

// switching to real time at night (or any time they should be in bed): stop what they're doing, change into pyjamas in the closet and go to sleep
onRealSync(() => people.forEach(p => { if (bedtime(p) && !(p.mode === 'act' && SPOTS[p.spot].pose === 'lie')) { if (p.cmd) endCommand(p); interrupt(p); p.round = null; p.after = p.want = p.coatWant = null; } }));

// switching to real time mid-day: each person drops into whatever the household usually does at this hour (first task only, then the normal day carries on).
// A slot with under half an hour left is skipped for the next one. Each slot is [from, to, pool]; 'cook'/'eat' start the shared meal
const SLOTS = () => [[6.5, 8.5, ['freshen', 'coffee']], [8.5, 10.75, ['curl', 'lift', 'jog', 'water_', 'playcats', 'fetch']], [10.75, 12, 'cook:lunch'], [12, 13, 'eat:lunch'],
  [13, 18, ['paint', 'crochet', 'draw', 'sew', 'knit', 'bake', 'read', 'games', 'laptop', 'sunread', 'browse', 'patio1', 'bench1', 'tennis1']], [18, 19, 'cook:dinner'], [19, 20, 'eat:dinner'], [20, 22, ['tv1', 'tv2', 'read', 'games', 'tea', 'paint', 'knit']]];
const dropIn = () => {
  const slot = SLOTS().find(([a, b]) => hour >= a && b - Math.max(hour, a) >= .5 && hour < b) || SLOTS().find(([a]) => a > hour); if (!slot) return;
  const awake = people.filter(p => !bedtime(p)); if (!awake.length) return;
  const reset = p => { if (p.cmd) endCommand(p); interrupt(p); p.round = null; p.after = p.want = p.coatWant = null; };
  if (typeof slot[2] === 'string') { const [kind, name] = slot[2].split(':'), m = MEALS.find(x => x[1] === name); awake.forEach(reset); house.meal = null; return startMeal(m, kind === 'eat'); }
  for (const p of awake) {
    const keys = slot[2].map(k => k === 'water_' ? 'water_' + p.id : k).filter(k => SPOTS[k] && free(k, p) && !(/^(fetch|patio|bench|tennis)/.test(k) && raining) && !(k === 'jog' && p.id !== 'izzy') && !(/^tennis/.test(k) && p.id !== 'nik') && !(k === 'playcats' && !cats.some(wandReady)));
    if (!keys.length) continue; const k = pick(keys); reset(p);
    const t = (p.daily || []).find(t => !t.done && t.keys.includes(k)); if (t) t.done = true; if (k === 'coffee') p.hadCoffee = true;   // counts as today's
    goTo(p, k, SPOTS);
  }
};
onRealSync(dropIn);   // and on a real-time load, once everyone is placed (below)

// initial state
// start asleep in bed if the page opens at night, otherwise painting and on the laptop
people.forEach((p, i) => {
  p.wear = bedtime(p) || hour < 11 ? 'pj' : 'day';   // start the way the old rules dressed them
  if (i === 0 && Q.has('do')) { p.x = 1.5; p.z = 1.5; p.didForce = true; return goTo(p, Q.get('do'), SPOTS); }   // testing aid: ?do=<activity>
  if (!bedtime(p) && speed < 1) {   // real time: they are in the middle of whatever they usually do at this hour, not starting the day
    p.x = [0, 1][i]; p.z = -3; p.wear = hour < p.wake + 1.5 ? 'pj' : 'day'; p.hadCoffee = hour >= p.wake + 1; return;
  }
  if (!bedtime(p) && hour < 11) { const k = ['sleep1', 'sleep2'][i]; p.target = k; taken[k] = p; startPersonAct(p); p.napUntil = null; return; }   // up early (before 11 am): start in bed, then get up into the usual morning routine
  const k = bedtime(p) ? ['sleep1', 'sleep2'][i] : ['paint', 'laptop'][i]; p.target = k; taken[k] = p; startPersonAct(p);
});
Object.assign(cats[1], { target: 'catbed' }); taken.catbed = cats[1]; startCatAct(cats[1]);
chooseCat(cats[0]);
bowls.forEach(b => b.visible = false);
if (speed < 1 && !Q.has('do')) dropIn();

// ---------------------------------------------------------------- per-frame updates
export function updatePerson(p, gdt) {   // gdt: in-game minutes (timers); dt: the pace things move at
  const dt = mdt;
  if (p.mode === 'walk') { if (stepPath(p, dt, .75)) startPersonAct(p); }
  else if (p.mode === 'act') {
    p.timer -= gdt;
    if (p.timer < p.dur / 2) { if (p.want && p.spot.startsWith('closet')) setWear(p, p.want); if (p.coatWant != null && p.spot.startsWith('door')) p.coat = p.coatWant; }   // clothes swap halfway through
    const hm = house.meal, sp = SPOTS[p.spot], eating = ['eat1', 'eat2', 'eattv1', 'eattv2'].includes(p.spot);
    if (sp.pose === 'lie' && !bedtime(p) && !p.cmd && !napping(p)) p.timer = 0;
    if (bedtime(p) && sp.pose !== 'lie' && !p.cmd) cut(p, 2);
    if (hm && hm.stage === 'cook' && p === hm.cook && p.spot !== 'cook' && p.spot !== 'coffee') cut(p, 1.5);
    if (hm && hm.stage === 'cook' && p === hm.helper && p.spot !== 'coffee') { if (p.spot === 'prep') p.timer = Math.max(p.timer, 1); else cut(p, 1.5); }
    if (hm && hm.stage === 'eat' && !hm.ate.has(p) && !eating && sp.pose !== 'lie' && p.spot !== 'coffee') cut(p, 1.5);
    if (!p.cmd && !hm && !house.tv && settled(p) && !napping(p)) { const dd = dailyDue(p); if (dd && dd.soon && !dd.keys.includes(p.spot)) cut(p, 1.5); }   // tennis time: wrap up what you are doing
    if (raining && !p.cmd && outdoors(roomOf(p.x, p.z))) p.timer = Math.min(p.timer, 1.5);   // head inside when it starts to rain
    const atTV = p.spot === 'tv1' || p.spot === 'tv2';
    if (house.tv && !hm && atTV) p.timer = Math.max(p.timer, 1);
    if (house.tv && !hm && !atTV && sp.pose !== 'lie') cut(p, 1.5);
    if (p.cmd) {   // player's choice overrides the routine until its time is up
      if (simT >= p.cmd.until) { endCommand(p); p.timer = 0; }
      else if (p.spot === p.cmd.key) p.timer = Math.max(p.timer, 1);
    }
    if (p.spot === 'playcats' && !cats.some(c => c.mode === 'act' && c.act === 'wand')) {
      p.callT += gdt;
      if (p.callT < 20) p.timer += gdt;   // calling "here kitty kitty" while they trot over
      else p.timer = Math.min(p.timer, 1);
    }
    if (sp.loop) {
      if (p.waitFor) {   // waiting at the start for the partner to join the walk
        const q = p.waitFor; p.timer += gdt;
        if (q.mode === 'act' && q.spot === 'stroll2') { p.waitFor = null; q.loopA = p.loopA; q.timer = p.timer; SPOTS.stroll1.label = SPOTS.stroll2.label = 'going for a walk together'; }
        else if ((p.waitT -= gdt) < 0 || house.walkInvite !== q && !(q.mode === 'walk' && q.target === 'stroll2')) p.waitFor = null;
      } else {
        const L = sp.loop;   // a small ellipse (sweeping, vacuuming) or an out-and-back garden route
        if (L.path) { p.loopA += L.speed * dt * (sp.anim === 'stroll' ? strollPace() : 1); const at = pathAt(L.path, p.loopA); p.x = at.x; p.z = at.z; p.heading = at.h; }
        else { p.loopA += L.speed * dt / ((L.rx + L.rz) / 2); p.x = L.cx + L.rx * Math.cos(p.loopA); p.z = L.cz + L.rz * Math.sin(p.loopA); p.heading = Math.atan2(-L.rx * Math.sin(p.loopA), L.rz * Math.cos(p.loopA)); }
        p.walkPhase += dt * L.speed * (sp.anim === 'stroll' ? strollPace() : 1) * (L.speed > 1 ? 7 : 11);
      }
    }
    if (p.spot === 'paint' && Math.random() < dt * 1.2) paintStroke();
    if (p.timer <= 0) {
      if (hm && p.spot === 'cook' && hm.stage === 'cook') { hm.stage = 'eat'; people.forEach(q => { if (!hm.ate.has(q)) redirect(q); }); }
      if (eating) { if (p.spot.startsWith('eat') && !p.spot.startsWith('eattv')) bowls[p.spot === 'eat1' ? 0 : 1].visible = false; if (hm) { hm.ate.add(p); if (people.every(q => hm.ate.has(q) || bedtime(q))) house.meal = null; } }
      choosePerson(p);
    }
  } else choosePerson(p);

  const r = p.rig, sp = p.mode === 'act' ? SPOTS[p.spot] : null, T = mT + p.ph;
  let hipY = .76, th = [0, 0], kn = [0, 0], ax = [0, 0], az = [0, 0], hx = 0, bob = 0, lie = false;
  r.book.visible = r.mug.visible = r.can.visible = r.rake.visible = r.racket.visible = r.broom.visible = r.vac.visible = r.duster.visible = r.pad.visible = r.bowl.visible = r.yarn.visible = false;
  if (p.mode === 'walk') { const s = Math.sin(p.walkPhase); th = [s * .45, -s * .45]; kn = [Math.max(0, -s) * .6, Math.max(0, s) * .6]; ax = [-s * .35, s * .35]; bob = Math.abs(Math.cos(p.walkPhase)) * .025; }
  else if (sp) {
    if (sp.loop && !p.waitFor) {
      const s = Math.sin(p.walkPhase), amp = sp.anim === 'jog' ? .8 : sp.anim === 'stroll' ? .45 : .25;
      th = [s * amp, -s * amp]; kn = [Math.max(0, -s) * amp * 1.4, Math.max(0, s) * amp * 1.4]; ax = [-s * amp * .8, s * amp * .8];
      bob = Math.abs(Math.cos(p.walkPhase)) * (sp.anim === 'jog' ? .06 : .025);
      if (sp.anim === 'jog') ax = [-.6 - s * .6, -.6 + s * .6];
    }
    if (sp.pose === 'sit') { hipY = .48; th = [-Math.PI / 2, -Math.PI / 2]; kn = [Math.PI / 2, Math.PI / 2]; }
    if (sp.pose === 'lie') lie = true;
    if (sp.pose === 'floor') { hipY = .14; th = [-Math.PI / 2, -Math.PI / 2]; kn = [0, 0]; }
    switch (sp.anim) {
      case 'stir': ax = [-.3, -1.1]; az = [0, Math.sin(T * 3) * .35]; hx = .25; break;
      case 'chop': ax = [-.9, -1.0 + Math.abs(Math.sin(T * 7)) * .35]; az = [.2, -.1]; hx = .4; break;
      case 'wash': ax = [-1.0, -1.0]; az = [Math.sin(T * 4) * .15, -Math.sin(T * 4) * .15]; hx = .3; break;
      case 'eat': ax = [-.6, -1.0 - (Math.sin(T * 1.6) * .5 + .5) * .9]; hx = .15; break;
      case 'brush': ax = [-.3, -1.5 + Math.sin(T * 1.3) * .25]; az = [0, Math.sin(T * 2.1) * .3]; hx = Math.sin(T * .4) * .08; break;
      case 'crochet': ax = [-1.0, -1.05 + Math.sin(T * 6) * .08]; az = [.32, -.3 + Math.sin(T * 6 + 1) * .08]; hx = .35; r.yarn.visible = true; break;
      case 'draw': ax = [-.9, -1.0 + Math.sin(T * 4) * .06]; az = [.2, Math.sin(T * 2.3) * .12 - .1]; hx = .4; break;
      case 'read': ax = [-1.1, -1.1]; az = [.35, -.35]; hx = .3; r.book.visible = true; break;
      case 'knit': ax = [-1.0, -1.0]; az = [.3 + Math.sin(T * 5) * .08, -.3 + Math.sin(T * 5 + 1.5) * .08]; hx = .3; break;
      case 'tea': ax = [0, -1.0 - Math.max(0, Math.sin(T * .6)) * .9]; r.mug.visible = true; break;
      case 'warm': ax = [-1.3, -1.3]; az = [.15, -.15]; break;
      case 'browse': ax = [0, -2.3 + Math.sin(T * .8) * .25]; az = [0, -.1]; hx = -.15; break;
      case 'coffee':   // brew at the machine, then sip
        if (p.timer > p.dur * .55) { ax = [0, -1.25]; hx = .2; }
        else { ax = [0, -1.0 - Math.max(0, Math.sin(T * .9)) * .9]; r.mug.visible = true; p.heading = sp.h + .6; }
        break;
      case 'gamepad': ax = [-1.0 + Math.sin(T * 7) * .03, -1.0 - Math.sin(T * 8) * .03]; az = [.38, -.38]; hx = -.05; r.pad.visible = true; break;
      case 'football': { const goal = Math.sin(T * .35) > .93; ax = goal ? [-2.8, -2.8] : [-.35, -.35]; az = goal ? [-.2, .2] : [.15, -.15]; break; }
      case 'mix': ax = [-.9, -1.0]; az = [.3, Math.sin(T * 5) * .25 - .1]; hx = .4; r.bowl.visible = true; break;
      case 'type': ax = [-1.05 + Math.sin(T * 9) * .04, -1.05 - Math.sin(T * 9 + 1) * .04]; az = [.22, -.22]; hx = .1; break;
      case 'watch': ax = [-.35, -.35]; az = [.15, -.15]; hx = -.05; break;
      case 'wand': ax = [0, -1.0 + Math.sin(T * 2.6) * .2]; az = [0, Math.sin(T * 1.3) * .35]; hx = .25; break;
      case 'sweep': ax = [-.5 + Math.sin(T * 3) * .25, -.55 + Math.sin(T * 3) * .25]; az = [.2, -.2]; hx = .3; r.broom.visible = true; break;
      case 'vacuum': ax = [0, -.65 + Math.sin(T * 2) * .15]; hx = .25; r.vac.visible = true; break;
      case 'dust': ax = [0, -2.3 + Math.sin(T * 4) * .2]; az = [0, Math.sin(T * 3) * .3]; hx = -.2; r.duster.visible = true; break;
      case 'makebed': ax = [-1.3 + Math.sin(T * 2) * .15, -1.3 - Math.sin(T * 2) * .15]; hx = .45; break;
      case 'water': ax = [0, -1.2]; r.can.visible = true; hx = .2; p.heading = sp.h + Math.sin(T * .3) * .8; break;
      case 'lift': { const s = Math.sin(T * 1.6); ax = [-2.45 + s * .3, -2.45 + s * .3]; az = [.2, -.2]; hx = -.12; bob = Math.abs(s) * .035; break; }   // overhead presses on the smith machine
      case 'curl': { const s = Math.sin(T * 2); ax = [-1.1 - s * .6, -1.1 + s * .6]; az = [.12, -.12]; hx = .05; break; }   // dumbbell curls
      case 'throw': { const s = Math.sin(T * 1.8), hit = Math.max(0, s); ax = [-.3, -.9 - hit * 1.5]; az = [.2, -.2 + hit * .5]; hx = -.05; bob = Math.abs(s) * .02; p.heading = sp.h + hit * .3; break; }   // throwing the ball for the dogs
      case 'swing': { const s = Math.sin(T * 2.4), hit = Math.max(0, s); ax = [-.5, -.9 - hit * 1.3]; az = [.2, -.35 + hit * .9]; hx = -.05; bob = Math.abs(Math.sin(T * 2.4)) * .03; r.racket.visible = true; p.heading = sp.h + hit * .5; break; }   // rally
      case 'rake': { const sw = Math.sin(T * 1.5) * .25; ax = [-.55 + sw, -.6 + sw]; az = [.15, -.15]; hx = .35; r.rake.visible = true; growPile(dt); break; }
    }
  }
  if (p.lapCat && p.lapCat.mode === 'act' && p.lapCat.act === 'lap') {   // petting the cat on their lap
    ax = [-.6, -.75 + Math.sin(T * 1.8) * .15]; az = [.35, -.25]; hx = .4; r.book.visible = r.mug.visible = false;
  }
  const breathe = Math.sin(T * (lie ? 1.2 : 2)) * .012;
  r.body.position.y = hipY + bob; r.body.scale.set(1, 1 + breathe, 1);
  r.thighs.forEach((t, i) => { t.position.y = hipY + bob; t.rotation.x = th[i]; r.knees[i].rotation.x = kn[i]; });
  r.arms.forEach((a, i) => { a.rotation.x = ax[i]; a.rotation.z = az[i]; });
  r.head.rotation.x = hx;
  r.head.rotation.y = sp && sp.anim === 'chop' && Math.sin(T * .5) > .7 ? -.6 : 0;
  p.gy = (p.gy || 0) + ((outdoors(roomOf(p.x, p.z)) ? -.4 : 0) - (p.gy || 0)) * Math.min(1, dt * 6);
  r.setCoat(!!p.coat); r.beanie.visible = r.scarf.visible = !!p.coat && season === WINTER;   // outerwear from the front door
  r.setEyes(!lie && (T % 4.7) > .13);
  const want = p.wear + '-' + season + '-' + p.look;
  if (p.outfitKey !== want) {   // change clothes only when needed (textures are rebuilt)
    p.outfitKey = want;
    r.setOutfit(p.wear === 'pj' ? { ...PJS[p.id], ...(season === SUMMER && { short: true, shorts: true }) } : p.wear === 'workout' ? workoutOutfit(p.id, season) : OUTFITS[p.id][season][p.look]);
  }   // eyes closed while sleeping, and a little blink every few seconds   // bundled up outdoors in winter
  r.root.position.set(p.x, (lie ? .72 : 0) + p.gy, p.z); r.root.rotation.order = 'YXZ'; r.root.rotation.set(lie ? -Math.PI / 2 : 0, p.heading, 0);   // YXZ: tip over first, then turn, so the heading is the way the head points when lying (head toward -sin h, -cos h)
  if (sp && sp.anim === 'wand') {   // feather toy dances in front of them; stick runs from hand to toy
    wand.active = true; wandStick.visible = feather.visible = true;
    wand.pos.set(WAND_AT.x + Math.sin(T * 1.3) * .45, .06 + Math.abs(Math.sin(T * 2.6)) * .3, WAND_AT.z + Math.sin(T * .9) * .3);
    r.arms[1].children[1].getWorldPosition(tmpV);
    const dir = wand.pos.clone().sub(tmpV), len = dir.length();
    wandStick.position.copy(tmpV).addScaledVector(dir, .5); wandStick.scale.y = len; wandStick.quaternion.setFromUnitVectors(UP, dir.normalize());
    feather.position.copy(wand.pos); feather.rotation.set(Math.sin(T * 5) * .6, 0, Math.PI + Math.sin(T * 3) * .5);
  }
}

export function updateCat(c, gdt) {
  const dt = mdt;
  if (c.mode === 'walk') { c.y += (0 - c.y) * Math.min(1, dt * 8); if (stepPath(c, dt, c.pendingAct === 'playWait' ? 1.1 : .8)) { if (c.pendingAct === 'playWait') { c.mode = 'playWait'; } else startCatAct(c); } }
  else if (c.mode === 'act') {
    const sp = c.spot && CAT_SPOTS[c.spot]; c.y += ((c.act === 'lap' ? c.lapPos.y : sp ? sp.y : 0) - c.y) * Math.min(1, dt * 6);
    c.timer -= gdt;
    if (c.act === 'lap' && (!c.lapOf || c.lapOf.mode !== 'act' || c.lapOf.spot !== c.lapSpot)) c.timer = 0;
    if (c.act === 'wand') {
      if (!wand.active) c.timer = 0;
      else {   // chase the feather
        const i = cats.indexOf(c), tx = wand.pos.x + (i ? .17 : -.17), tz = wand.pos.z + (i ? .1 : -.1), dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
        if (d > .04) { const st = Math.min(d, 1.6 * dt); c.x += dx / d * st; c.z += dz / d * st; c.walkPhase += dt * 16; }
        c.heading = lerpAngle(c.heading, Math.atan2(wand.pos.x - c.x, wand.pos.z - c.z), Math.min(1, dt * 10));
        c.wandMoving = d > .12;
      }
    }
    if (c.act === 'beg' && !people.some(p => p.spot === 'cook' && p.mode === 'act')) c.timer = Math.min(c.timer, 1);
    if (c.act === 'nap' && night()) c.timer = Math.max(c.timer, 5);
    if (c.timer <= 0) chooseCat(c);
  } else if (c.mode === 'idle') chooseCat(c);

  const r = c.rig, T = mT + c.ph;
  let bodyY = .2, bodyRX = 0, headRX = 0, headY = .1, legS = 1, tailRX = -.7, tailRZ = Math.sin(T * 1.5) * .3, ts = [.85, .8, 1.55], swing = 0, hop = 0;
  const walking = c.mode === 'walk' || (c.mode === 'playing' && play && play.phase === 0);
  if (walking) { swing = Math.sin(c.walkPhase) * .6; bodyY += Math.abs(Math.sin(c.walkPhase)) * .012; tailRX = -1.0; }
  if (c.mode === 'playing' && play.phase === 1) { hop = Math.max(0, Math.sin(T * 5 + (c === play.cats[0] ? 0 : Math.PI))) * .22; bodyRX = -hop; tailRZ = Math.sin(T * 9) * .6; }
  if (c.mode === 'act') {
    if (c.act === 'nap' || c.act === 'lap') { legS = .01; bodyY = .1; ts = [.95, .72 + Math.sin(T * 1.1) * .02, 1.25]; headY = .02; headRX = .5; tailRX = -1.55; tailRZ = 1.3; }
    if (c.act === 'eat') { headRX = .75 + Math.sin(T * 7) * .08; bodyRX = .15; }
    if (c.act === 'groom' || c.act === 'beg') { bodyRX = -.55; bodyY = .23; tailRX = -1.5; headRX = c.act === 'groom' ? (Math.sin(T * 4) > .2 ? .55 : .1) : -.25 + Math.sin(T * 2) * .1; }
  }
  if (c.mode === 'act' && c.act === 'wand') {
    if (c.wandMoving) { swing = Math.sin(c.walkPhase) * .7; tailRX = -1.0; }
    else { hop = Math.max(0, Math.sin(T * 5)) * .2; bodyRX = -hop * 1.5; }
    tailRZ = Math.sin(T * 8) * .6;
  }
  r.body.position.y = bodyY + hop; r.body.rotation.x = bodyRX;
  r.torso.scale.set(...ts); r.head.position.y = headY; r.head.rotation.x = headRX;
  r.tail.rotation.set(tailRX, 0, tailRZ);
  r.legs.forEach((l, i) => { l.scale.y = legS; l.rotation.x = (i === 0 || i === 3 ? swing : -swing); });
  r.root.position.set(c.x, c.y, c.z); r.root.rotation.y = c.heading;
}

export function updatePlay() {
  const dt = mdt;
  if (!play) return;
  const [a, b] = play.cats;
  if (!play.start) { if (a.mode === 'playWait' && b.mode === 'playWait') { play.start = mT; a.mode = b.mode = 'playing'; a.bubbleT = b.bubbleT = 0; } return; }
  const e = mT - play.start; play.phase = Math.floor(e / 4) % 2;
  if (play.phase === 0) {
    const ang = e * 1.3;
    const at = play.at;
    [[a, ang], [b, ang - 1.0]].forEach(([c, t]) => { c.x = at.x + Math.cos(t) * .5; c.z = at.z + Math.sin(t) * .4; c.heading = Math.atan2(-Math.sin(t) * .5, Math.cos(t) * .4); c.walkPhase += dt * 14; });
    if (at === PLAY) { yarn.position.set(PLAY.x + Math.cos(ang + .5) * .5, .08, PLAY.z + Math.sin(ang + .5) * .4); yarn.rotation.x += dt * 6; }
  } else {
    a.heading = Math.atan2(b.x - a.x, b.z - a.z); b.heading = Math.atan2(a.x - b.x, a.z - b.z);
  }
  if (e > 40) { play = null; [a, b].forEach(c => { c.mode = 'idle'; c.last = 'play'; }); yarn.position.set(PLAY.x, .08, PLAY.z); }
}
