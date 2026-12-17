import * as THREE from 'three';
import { B, C, M, Sph, add, canvasTex, darkWood, fabric, group, smooth, soft, wood } from './helpers.js';
import { scene } from './scene.js';
import { CARPET, carpetTex, fitPlanks } from './carpets.js';
import { bed2, lampShade, pointLight, relocate, shades } from './house.js';
import { plant } from './plants.js';

// The primary bedroom (x 2..7, z -10.7..-5.7): drawn in the old guest room's place (x -11..-5) and moved by (12, -7). Its door opens onto the living room (south wall, x 2.6..3.4);
// the walk-in closet and ensuite open off its west wall (see wing.js). Walls and windows live in house.js.
fitPlanks(B(5, .1, 5, M('#ffffff', { map: carpetTex, flatShading: false }), 4.5, -.04, -8.2), 5, 5);
const roomFrom = scene.children.length;

const teal = fabric('#2f6b6a'), mustard = fabric('#e0a22e'), rust = fabric('#c9632f'), linen = fabric('#f7f2e8');
// round rug at the foot of the bed
[1.1, .9, .65, .4].map((r, i) => [r, CARPET.rings[i]]).forEach(([r, c], i) => { const m = C(r, r, .02, 40, fabric(c), -7.5, .01 + i * .002, -1.75); m.scale.z = .8; });
// queen bed, drawn against the north wall and then turned so its head stands on the east wall (no window, door or cupboard there)
const bedFrom = scene.children.length;
soft(1.7, .3, 2.1, .05, wood, -8.2, .15, -2.45); B(1.85, 1.1, .12, darkWood, -8.2, .65, -3.43);
soft(1.6, .22, 2.0, .06, linen, -8.2, .41, -2.45); soft(1.66, .2, 1.3, .08, teal, -8.2, .55, -2.0); soft(1.68, .05, .5, .03, mustard, -8.2, .67, -1.55);
[-8.55, -7.85].forEach(x => soft(.62, .15, .4, .07, fabric('#fbf8f1'), x, .6, -3.15)); soft(.5, .16, .14, .07, rust, -8.2, .68, -2.85).rotation.x = -.3;
// bedside tables with lamps
[-9.45, -6.95].forEach(x => { B(.45, .5, .4, wood, x, .25, -3.25); C(.05, .07, .22, 8, '#efe2c8', x, .61, -3.3); shades.push(lampShade(x, .82, -3.3)); });
{ const moved = scene.children.slice(bedFrom), g = group(-8.5, 0, 6.45, -Math.PI / 2); moved.forEach(o => g.add(o)); }   // (x, z) -> (-z - 8.5, x + 6.45)
// dresser under the west window wall, with a plant on top
B(1.4, .85, .5, wood, -7.8, .425, -3.2); [-.35, .35].forEach(dx => B(.5, .3, .02, darkWood, -7.8 + dx, .5, -2.94)); plant('succulent', -7.45, -3.2, 1, undefined, .86);
soft(.2, .06, .3, .02, fabric('#f3e3c3'), -8.15, .9, -3.2); soft(.2, .06, .3, .02, fabric('#4d8f8a'), -8.15, .96, -3.2);
// reading chair in the south-west corner, turned to face the room and the bed (local +x is the way the sitter looks; a person sits here facing north-east)
{ const ch = group(-7.6, 0, .5, Math.PI / 4); soft(.8, .28, .8, .1, mustard, 0, .28, 0, ch); soft(.16, .6, .9, .06, mustard, -.4, .55, 0, ch); [-.4, .4].forEach(dz => soft(.7, .2, .14, .05, mustard, 0, .5, dz, ch));
  soft(.34, .22, .4, .08, rust, -.25, .55, -.05, ch).rotation.y = .4; }
C(.14, .16, .03, 12, '#3a2418', -8.5, .02, 1.0); C(.012, .012, 1.5, 6, '#3a2418', -8.5, .75, 1.0); shades.push(lampShade(-8.5, 1.55, 1.0));
// plants
plant('monstera', -5.6, -3.1, .9); plant('fiddle', -9.6, -3.25, 1); plant('snake', -5.6, -.25, 1); plant('small', -9.4, -3.25, 1, undefined, .5);
pointLight('#ffc27a', -8, 1.5, -1.0, 2.6);
relocate(roomFrom, 12, -7, []);

// bedroom 3 (x -8..-4, z -1.2..4.3): a copy of bedroom 2 mirrored north-south so its door faces the living room and the bed head stays on the east (study) wall; lights stay with the original
const bed3 = bed2.clone(true); bed3.position.set(-4, 0, -.2); bed3.scale.z = -1;
const lights = []; bed3.traverse(o => o.isLight && lights.push(o)); lights.forEach(o => o.parent.remove(o));
scene.add(bed3);
