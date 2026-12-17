import * as THREE from 'three';
import { B, C, M, Sph, add, group, keepGroup, mutableMat } from './helpers.js';
import { hour, mdt, onNewDay } from './clock.js';

// Robot vacuum + mop: sleeps on its dock by the living room's south wall and does one tour of the open floor a day (from 11:00; straight away if the page opens later).
const DOCK = [-1.55, -1.6];   // dock against the south wall (z -1.2) in the gap between the study door and the sideboard, robot nose to it
const ROUTE = [DOCK, [-1.55, -2.2], [1.5, -2.2], [2.0, -3.0], [2.0, -4.1], [.8, -4.0], [.7, -2.7], [.3, -2.2], [-1.55, -2.2], DOCK];
const SPEED = .35;   // per second of movement time (so it is quick at 20x and a slow crawl-about in real time)
const led = M('#3d9a6a', { emissive: '#3d9a6a', emissiveIntensity: .8, flatShading: false });   // green on the dock, cyan while working
const dock = group(DOCK[0], 0, DOCK[1] + .2, 0);
B(.34, .12, .16, M('#efe9de'), 0, .06, 0, dock); B(.18, .03, .12, M('#cfc8ba'), 0, .13, 0, dock); Sph(.015, led, .1, .09, .085, dock, 6);
const bot = group(DOCK[0], 0, DOCK[1], 0);
C(.17, .17, .07, 22, M('#f3efe6', { flatShading: false }), 0, .06, 0, bot); C(.15, .15, .01, 22, M('#2b2b2e', { flatShading: false }), 0, .1, 0, bot);
C(.045, .045, .03, 10, M('#2b2b2e'), 0, .12, -.03, bot); add(new THREE.TorusGeometry(.12, .008, 6, 28), led, 0, .106, 0, bot).rotation.x = Math.PI / 2;
B(.12, .02, .03, M('#8a8a90'), 0, .035, .14, bot);   // the mop pad peeking out at the front
keepGroup(dock, bot); mutableMat(led);
let state = 'docked', leg = 0, doneToday = false;
onNewDay(() => { doneToday = false; });
export function updateRobot() {
  if (state === 'docked') {
    if (doneToday || hour < 11 || hour >= 21) return;
    state = 'out'; leg = 1; doneToday = true; led.color.set('#5de0ff'); led.emissive.set('#5de0ff');
  }
  const [tx, tz] = ROUTE[leg], dx = tx - bot.position.x, dz = tz - bot.position.z, d = Math.hypot(dx, dz), st = SPEED * mdt;
  if (d > .01) bot.rotation.y = turnTo(bot.rotation.y, Math.atan2(dx, dz), Math.min(1, mdt * 6));
  if (d <= st) { bot.position.x = tx; bot.position.z = tz; if (++leg >= ROUTE.length) { state = 'docked'; led.color.set('#3d9a6a'); led.emissive.set('#3d9a6a'); bot.rotation.y = 0; } }
  else { bot.position.x += dx / d * st; bot.position.z += dz / d * st; }
}
function turnTo(a, b, k) { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * k; }
