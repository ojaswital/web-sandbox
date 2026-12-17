import * as THREE from 'three';
import { B, C, M, Sph, add, darkWood, fabric, lightWood, smooth, soft, wood } from './helpers.js';
import { chair, lampShade, pointLight, relocate, shades } from './house.js';
import { plant } from './plants.js';
import { scene } from './scene.js';

const livFrom = scene.children.length;   // drawn in the old living room's place (x -11..0, z 0..4.3), then moved by (3, -5.7)
// The east end of the living room: the fireplace, TV and sofa stand on the north wall between the bedroom doors (carried over and turned in house.js),
// so this end is left open, with a sideboard under the south window.
// sideboard under the south window, with lamp and plants
B(1.5, .8, .42, wood, -3.3, .4, 4.0); B(1.6, .04, .47, darkWood, -3.3, .82, 4.0);
[-.5, 0, .5].forEach(dx => B(.4, .55, .02, darkWood, -3.3 + dx, .42, 3.78));
plant('small', -3.75, 4.0, .9, undefined, .84); plant('succulent', -2.85, 4.0, 1, undefined, .84);
// a corner for reading in the new half, under the south window (the bath is round the corner to the west)
soft(.8, .28, .8, .1, fabric('#2f6b6a'), -7.4, .28, 3.5); soft(.7, .5, .16, .06, fabric('#2f6b6a'), -7.4, .55, 3.85); [-.45, .45].forEach(dx => soft(.14, .28, .7, .05, fabric('#2f6b6a'), -7.4 + dx, .45, 3.5));
soft(.34, .2, .4, .08, fabric('#c9632f'), -7.4, .5, 3.6).rotation.y = .4;
C(.2, .2, .04, 14, smooth('#3a2418'), -6.55, .5, 3.9); C(.03, .03, .5, 8, '#3a2418', -6.55, .25, 3.9);
plant('fiddle', -8.0, 3.85, 1); plant('monstera', -1.0, 0.5, 1);
// dog corner: two cushioned beds (one by the fireplace, one by the kitchen end) and a feeding mat with two bowls in the kitchen's west aisle
[[-6.4, 1.3, '#a8683c', .62], [-1.2, 1.4, '#2f6b6a', .45]].forEach(([x, z, c, r]) => {
  C(r, r, .1, 24, fabric(c), x, .05, z); add(new THREE.TorusGeometry(r - .04, .07, 10, 28), fabric(c), x, .1, z).rotation.x = Math.PI / 2; C(r - .1, r - .1, .06, 24, fabric('#efe0c4'), x, .09, z);
});
relocate(livFrom, 3, -5.7, []);
const kitFrom = scene.children.length;   // the feeding mat and bowls: the kitchen's west aisle, moved by (2, 0)
B(.55, .015, 1.0, fabric('#c9632f'), .4, .008, 1.17); [.95, 1.4].forEach((z, i) => { C(.1, .08, .06, 12, '#c9c9c9', .3, .03, z); C(.085, .085, .01, 12, i ? '#6a9fb5' : '#8a5a3a', .3, .06, z); });
relocate(kitFrom, 2, 0, []);

// shoe rack and a small stool by the front door (west wall, z -5.0..-4.2), against the low wall to the cat room
{
  const rx = -7.15, rz = -5.5;
  [-.48, .48].forEach(dx => [-.12, .12].forEach(dz => B(.04, .5, .04, darkWood, rx + dx, .25, rz + dz)));
  [.12, .3, .5].forEach(y => B(1.0, .03, .3, wood, rx, y, rz));
  [['#c9632f', -.3], ['#2f6b6a', -.05], ['#e0a22e', .2], ['#3a2418', .38]].forEach(([c, dx], i) => { [.12, .3].forEach((y, k) => { if ((i + k) % 3 !== 2) { soft(.2, .09, .1, .03, fabric(c), rx + dx, y + .07, rz - .04); soft(.2, .09, .1, .03, fabric(c), rx + dx, y + .07, rz + .08); } }); });
  plant('small', rx + .1, rz, .9, undefined, .5);
  const sx = -6.35, sz = -5.45;
  C(.19, .19, .05, 16, wood, sx, .4, sz); [0, 2.1, 4.2].forEach(a => C(.018, .022, .4, 6, darkWood, sx + Math.cos(a) * .12, .2, sz + Math.sin(a) * .12));
  soft(.3, .05, .3, .02, fabric('#c9632f'), sx, .44, sz);
}
