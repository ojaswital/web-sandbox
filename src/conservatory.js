import * as THREE from 'three';
import { B, C, M, Sph, add, canvasTex, darkWood, fabric, glassMat, group, pick, smooth, soft, stone, wood } from './helpers.js';
import { chair, lampShade, pointLight, shades } from './house.js';
import { plant } from './plants.js';
import { CONS } from './layout.js';

// The glass house: a conservatory built against the kitchen's east wall (a door into the kitchen) with its own garden door in the east wall. It has no west wall of its own; the other walls are glass, so no cutaway is needed.
const W = CONS.east - CONS.west, D = CONS.south - CONS.north, cx = (CONS.west + CONS.east) / 2, cz = (CONS.north + CONS.south) / 2;
const EAVE = 2.3, RIDGE = 3.3;
const frame = M('#3d7f7a'), brick = M('#c99a75');
const tileTex = canvasTex(128, 128, g => { g.fillStyle = '#a85a38'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#d98a5f' : '#c9784f'; g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } }, [3, 3]);
tileTex.magFilter = THREE.NearestFilter;
const pane = (w, h, x, y, z, ry = 0) => { const p = add(new THREE.PlaneGeometry(w, h), glassMat, x, y, z); p.rotation.y = ry; p.castShadow = false; return p; };

// base, floor, dwarf walls
B(W + .3, .4, D + .3, stone, cx, -.25, cz); B(W, .1, D, M('#ffffff', { map: tileTex, flatShading: false }), cx, -.04, cz);
B(W, .5, .14, brick, cx, .25, CONS.north); B(W, .5, .14, brick, cx, .25, CONS.south); B(.14, .5, D, brick, CONS.east, .25, cz);
B(.3, .06, 1.0, stone, CONS.west + .1, -.02, 3.1);   // threshold of the door in the kitchen wall
B(.08, 2.1, .06, frame, CONS.east, 1.05, 1.15); B(.08, 2.1, .06, frame, CONS.east, 1.05, 2.05); B(.08, .06, 1.0, frame, CONS.east, 2.1, 1.6); B(.03, .16, .03, M('#c9a36b'), CONS.east - .06, 1.05, 1.9);   // the garden door in the east wall
// glass walls with a mullion about every metre, rails top and bottom
const nx = Math.round(W), nz = Math.round(D);
pane(W, EAVE - .5, cx, (EAVE + .5) / 2, CONS.north); pane(W, EAVE - .5, cx, (EAVE + .5) / 2, CONS.south); pane(D, EAVE - .5, CONS.east, (EAVE + .5) / 2, cz, Math.PI / 2);

for (let i = 0; i <= nx; i++) { const x = CONS.west + W * i / nx; [CONS.north, CONS.south].forEach(z => B(.07, EAVE - .5, .07, frame, x, (EAVE + .5) / 2, z)); }
for (let i = 0; i <= nz; i++) B(.07, EAVE - .5, .07, frame, CONS.east, (EAVE + .5) / 2, CONS.north + D * i / nz);
[CONS.north, CONS.south].forEach(z => { B(W + .1, .08, .1, frame, cx, EAVE, z); B(W, .05, .08, frame, cx, 1.4, z); });
B(.1, .08, D + .1, frame, CONS.east, EAVE, cz); B(.08, .05, D, frame, CONS.east, 1.4, cz);
// gabled glass roof, ridge running east-west
const rise = RIDGE - EAVE, half = D / 2, slope = Math.hypot(half, rise), ang = Math.atan2(rise, half);
[[-1, -(Math.PI / 2 + ang), -ang], [1, -(Math.PI / 2 - ang), ang]].forEach(([sd, rx, bx]) => {
  const zc = cz + sd * half / 2, yc = (EAVE + RIDGE) / 2;
  const r = add(new THREE.PlaneGeometry(W + .2, slope), glassMat, cx, yc, zc); r.rotation.x = rx; r.castShadow = false;
  for (let i = 0; i <= nx; i++) { const b = B(.05, .05, slope, frame, CONS.west + W * i / nx, yc, zc); b.rotation.x = sd < 0 ? -ang : ang; }
});
B(W + .2, .1, .1, frame, cx, RIDGE, cz);
[CONS.west, CONS.east].forEach(x => { const sh = new THREE.Shape([new THREE.Vector2(-half, 0), new THREE.Vector2(half, 0), new THREE.Vector2(0, rise)]), g = add(new THREE.ShapeGeometry(sh), glassMat, x, EAVE, cz); g.rotation.y = Math.PI / 2; g.castShadow = false; });

// ---------------------------------------------------------------- inside: potting bench, tiered stand, tea corner, lots of plants
const bench = (x, z, w, d) => { B(w, .07, d, wood, x, .85, z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B(.06, .85, .06, darkWood, x + a * (w / 2 - .06), .42, z + b * (d / 2 - .06))); B(w - .1, .05, d - .1, wood, x, .3, z); };
bench(cx - .3, CONS.north + .5, 4.2, .7);   // potting bench against the north wall
for (let i = 0; i < 6; i++) { const x = cx - 2.0 + i * .66; C(.12, .09, .16, 14, i % 2 ? smooth('#c2683f') : smooth('#efe2c8'), x, .96, CONS.north + .5); }
['succulent', 'small', 'succulent', 'small', 'succulent', 'small'].forEach((k, i) => plant(k, cx - 2.0 + i * .66, CONS.north + .5, 1, undefined, .88 + (i % 2 ? 0 : .02)));
C(.12, .1, .2, 10, '#5a8a9a', cx + 1.9, .97, CONS.north + .4); B(.3, .02, .12, '#c9a36b', cx + 1.6, .9, CONS.north + .7);   // watering can + trowel
// tiered plant stand along the east wall
[0, 1, 2].forEach(i => { B(.55 - i * .08, .05, 3.0, wood, CONS.east - .45 + i * .08, .35 + i * .5, cz - .3); });
['fern', 'small', 'succulent', 'small', 'fern', 'succulent', 'small', 'succulent'].forEach((k, j) => { const i = Math.floor(j / 4), dz = [-1.2, -.4, .4, 1.2][j % 4]; plant(k, CONS.east - .45 + i * .08, cz - .3 + dz, .8, undefined, .38 + i * .5); });
// big plants in the corners, floor pots along the south wall
plant('monstera', CONS.west + .6, CONS.north + .6, 1.3); plant('fiddle', CONS.east - .6, CONS.north + .5, 1.3); plant('fiddle', CONS.west + .7, CONS.north + 2.0, 1.2); plant('monstera', CONS.east - .6, CONS.south - .5, 1.2);
plant('snake', cx - 1.4, CONS.south - .45, 1.2); plant('fern', cx - .5, CONS.south - .45, 1.2); plant('snake', cx + .5, CONS.south - .45, 1.2); plant('fern', cx + 1.5, CONS.south - .45, 1.2);
plant('monstera', cx - 2.0, cz + .2, 1); plant('fern', cx - 1.0, cz - 1.3, 1);
// more green: a three-tier shelf on the west wall, plants under the potting bench, a row of pots between the south-wall plants and extra hanging baskets
[0, 1, 2].forEach(i => B(.34, .05, 2.9, wood, CONS.west + .27 + i * .02, .4 + i * .5, CONS.north + 1.75));
[-1.2, 1.2].forEach(dz => B(.05, 1.4, .05, darkWood, CONS.west + .2, .7, CONS.north + 1.75 + dz));
['fern', 'small', 'succulent', 'pothos', 'small', 'succulent', 'pothos', 'small', 'fern', 'succulent', 'small', 'pothos'].forEach((k, j) => { const i = Math.floor(j / 4); plant(k, CONS.west + .27 + i * .02, CONS.north + .55 + (j % 4) * .75, .7, undefined, .43 + i * .5); });
['succulent', 'small', 'fern', 'small', 'succulent'].forEach((k, i) => plant(k, cx - 1.7 + i * .85, CONS.north + .5, .8, undefined, .33));   // on the bench's lower shelf
[-.95, 0, 1.0].forEach(dx => plant('small', cx + dx, CONS.south - .45, .85));
plant('fern', CONS.west + .45, CONS.south - .35, 1.1); plant('pothos', CONS.east - .35, cz - 1.7, 1, undefined, 0);
[[cx - 2.3, cz - .5], [cx + 1.5, cz - .6], [cx - .3, cz + .6], [cx + 2.1, cz - 2.0], [cx - 2.0, cz + 1.3]].forEach(([x, z]) => { plant('hanging', x, z, .95, undefined, 2.0); C(.005, .005, .9, 4, '#8a7a60', x, 2.7, z); });
// a row of small plants along the top of the south dwarf wall, trailing pothos on the east one, and a few more tall ones in the corners
['small', 'succulent', 'pothos', 'small', 'succulent', 'fern', 'small', 'pothos', 'succulent', 'small', 'fern'].forEach((k, i) => plant(k, CONS.west + .6 + i * .46, CONS.south - .02, .7, undefined, .5));
['pothos', 'small', 'succulent', 'pothos', 'small'].forEach((k, i) => plant(k, CONS.east - .02, CONS.north + .6 + i * 1.0, .7, undefined, .5));
plant('fiddle', CONS.west + .6, CONS.south - .6, 1.0); plant('monstera', CONS.east - .7, cz - 1.9, 1.0);
[[cx + .2, cz + .2], [cx - 1.0, cz - .6], [cx + 1.0, cz + .9], [cx + 2.2, cz + .9], [cx - 2.4, cz + .5]].forEach(([x, z]) => { plant('hanging', x, z, .85, undefined, 2.15); C(.005, .005, .7, 4, '#8a7a60', x, 2.75, z); });
// hanging planters from the rafters
[[cx - 1.5, cz - 1.6], [cx + .5, cz - 1.6], [cx - 1.5, cz + 1.4], [cx + .8, cz + 1.4]].forEach(([x, z]) => { plant('hanging', x, z, 1, undefined, 2.0); C(.005, .005, .9, 4, '#8a7a60', x, 2.7, z); });
// tea corner: bench against the east wall (a person sits on it facing west), small round table, two stools
B(.5, .06, 1.9, wood, CONS.east - .35, .45, cz + .55); soft(.46, .09, 1.8, .03, fabric('#e0a22e'), CONS.east - .35, .51, cz + .55); [-.8, .8].forEach(dz => B(.06, .42, .06, darkWood, CONS.east - .35, .21, cz + .55 + dz));
soft(.14, .22, .4, .06, fabric('#c9632f'), CONS.east - .3, .72, cz + .1);
C(.34, .34, .04, 20, smooth('#3a3a3a'), CONS.east - 1.25, .66, cz + .55); C(.03, .03, .64, 8, '#3a3a3a', CONS.east - 1.25, .33, cz + .55); C(.2, .22, .03, 14, '#3a3a3a', CONS.east - 1.25, .02, cz + .55);
C(.05, .04, .07, 10, smooth('#efe2c4'), CONS.east - 1.35, .72, cz + .6); C(.05, .04, .07, 10, smooth('#efe2c4'), CONS.east - 1.15, .72, cz + .5);
chair(CONS.east - 1.95, cz + .55, Math.PI / 2, '#b98a5e');
// reading nook in the sunny south-centre: a squashy armchair with a throw, footstool, side table with a book and mug, floor lamp and a small rug (the reader faces north)
{
  const rust = fabric('#c9632f'), cream = fabric('#e6c48a'), RX = 9.2, RZ = 2.35;
  C(.95, .95, .02, 28, fabric('#2f6b6a'), RX, .012, RZ - .2); C(.78, .78, .022, 28, fabric('#efe0c4'), RX, .014, RZ - .2);
  const ch = group(RX, 0, RZ, Math.PI);
  soft(.95, .26, .9, .1, rust, 0, .17, 0, ch); soft(.74, .17, .7, .08, cream, 0, .36, .04, ch); soft(.95, .78, .22, .1, rust, 0, .58, -.38, ch).rotation.x = -.1;
  [-.5, .5].forEach(dx => soft(.18, .52, .9, .08, rust, dx, .36, 0, ch)); [-.36, .36].forEach(dx => [-.3, .3].forEach(dz => C(.03, .025, .12, 6, darkWood, dx, .05, dz, ch)));
  soft(.62, .05, .55, .02, fabric('#2f6b6a'), .15, .46, .1, ch).rotation.set(-.15, .3, .1); soft(.34, .3, .1, .07, fabric('#e0a22e'), -.3, .62, -.22, ch).rotation.set(-.15, .35, 0);
  C(.27, .27, .26, 16, cream, RX + .05, .15, RZ - .95); C(.25, .25, .03, 16, rust, RX + .05, .3, RZ - .95);   // footstool
  C(.2, .2, .03, 16, smooth('#3a3a3a'), RX + 1.0, .5, RZ - .15); C(.025, .025, .5, 8, '#3a3a3a', RX + 1.0, .25, RZ - .15); C(.14, .16, .02, 14, '#3a3a3a', RX + 1.0, .01, RZ - .15);
  B(.2, .05, .15, M('#5a8a9a'), RX + 1.0, .54, RZ - .15); B(.18, .04, .13, M('#c9a36b'), RX + 1.0, .585, RZ - .15); C(.04, .035, .07, 10, smooth('#efe2c4'), RX + 1.06, .6, RZ - .1);
  C(.15, .17, .03, 12, '#3a2418', RX - .95, .02, RZ - .05); C(.012, .012, 1.5, 6, '#3a2418', RX - .95, .75, RZ - .05); shades.push(lampShade(RX - .95, 1.55, RZ - .05));
}
pointLight('#ffe1a8', cx, 2.3, cz, 3.2);
