import * as THREE from 'three';
import { B, C, M, Sph, add, canvasTex, darkWood, fabric, lightWood, smooth, soft, wood } from './helpers.js';
import { LOW_H, WALL_H, floors, lampShade, pointLight, relocate, shades, walls } from './house.js';
import { plant } from './plants.js';
import { carpetTex, fitPlanks } from './carpets.js';
import { scene } from './scene.js';
// Three rooms built here: the cat room (north half of the middle block, x 0..5, z -3.5..-0.1), the study's floor (east wing, x 5..11, z -3.5..1.4; its furniture is
// carried over from house.js) the bathroom in the living room's south-west corner (x -11..-8.4, z 2..4.3) and the pantry/laundry (x 5..8.2, z 1.4..4.3). Walls and windows live in house.js.
// ---------------------------------------------------------------- floors
const plank = (cols, line, rep) => canvasTex(256, 256, g => {
  for (let r = 0; r < 8; r++) for (let s = -1; s < 3; s++) { g.fillStyle = cols[(r * 2 + s + 3) % 3]; g.fillRect(s * 128 + (r % 2) * 64, r * 32, 128, 32); g.fillStyle = line; g.fillRect(s * 128 + (r % 2) * 64, r * 32, 2, 32); }
  g.fillStyle = line; for (let r = 0; r < 8; r++) g.fillRect(0, r * 32, 256, 2);
}, rep);
const zellige = canvasTex(128, 128, g => {   // small glazed teal tiles with cream grout
  g.fillStyle = '#efe3c8'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = ['#4d8f8a', '#5a9d97', '#6aa8a2'][(i * 7 + j * 13) % 3]; g.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); }
}, [3, 2]);
const catFloor = plank(['#d9b98c', '#d0ae80', '#e0c297'], '#a8825a', [2.5, 2]);
for (const t of [catFloor, zellige]) t.magFilter = THREE.NearestFilter;
const floorMat = map => M('#ffffff', { map, flatShading: false });
fitPlanks(B(3.6, .1, 5, floorMat(carpetTex), -6.2, -.04, -8.2), 3.6, 5);          // cat room
fitPlanks(B(2.5, .1, 2.4, floorMat(carpetTex), .75, -.04, -9.5), 2.5, 2.4);         // walk-in closet
B(2.5, .1, 2.6, floorMat(zellige), .75, -.035, -7.0);                              // ensuite
B(2.6, .1, 2.5, floorMat(zellige), -6.7, -.035, -2.45);                            // bathroom (south-west corner of the living room)
fitPlanks(B(6, .1, 4.1, floorMat(carpetTex), -1, -.04, .85), 6, 4.1);              // study (same floor as the bedrooms)
fitPlanks(B(6, .1, 1.4, floorMat(carpetTex), -1, -.04, 3.6), 6, 1.4);              // gym (under the rubber mat)

// ================================================================ cat room (drawn in the old place, then turned: (x, z) -> (z - 4.5, -x - 5.7); the old north wall is the west wall)
const catFrom = scene.children.length;
const sisal = M('#c9a36b', { flatShading: false }), plush = fabric('#efe0c4'), teal = fabric('#2f6b6a'), mustard = fabric('#e0a22e'), rust = fabric('#c9632f');
// round rug: rust, cream, teal and mustard rings (the cats' play spot is its middle; the yarn ball lives there)
// (rug removed for now)
// cat tree in the south-east corner (beside the kitchen door): sisal post, three plush perches, a scratching step
B(1.0, .1, 1.0, darkWood, 4.2, .05, -.9); C(.1, .1, 1.75, 10, sisal, 4.2, .9, -.9);
[[3.85, .62, -.55, .8], [4.45, 1.18, -1.05, .7], [3.9, 1.75, -1.15, .75]].forEach(([x, y, z, s]) => { soft(s, .1, s, .04, plush, x, y, z); C(.07, .07, .08, 8, sisal, x + (x > 4.1 ? -.2 : .2), y - .08, z); });
C(.06, .06, .6, 8, sisal, 3.6, .3, -.3);
// window seat under the north window
B(1.5, .42, .5, wood, 3.3, .21, -3.25); soft(1.44, .1, .46, .04, teal, 3.3, .47, -3.25);
soft(.3, .22, .4, .08, mustard, 2.8, .64, -3.1).rotation.y = .3; soft(.3, .22, .36, .08, rust, 3.8, .62, -3.1).rotation.y = -.25;
// beds along the south wall: two donuts, and a cosy cave in the north-east corner
[[1.4, '#e0a22e'], [2.1, '#2f6b6a']].forEach(([x, c]) => { C(.36, .36, .13, 22, fabric(c), x, .065, -1.95); C(.22, .22, .14, 22, fabric('#f3e3c3'), x, .07, -1.95); });   // (clear of the door, which is at old z -1.2..-.4)
add(new THREE.SphereGeometry(.46, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), fabric('#c9632f'), 4.5, 0, -3.0); B(.03, .3, .32, '#2a1d17', 4.06, .16, -3.0);
// scratching post, feeding station on the west wall, litter box, toys
C(.2, .24, .06, 12, darkWood, .5, .03, -3.1); C(.07, .07, .9, 10, sisal, .5, .5, -3.1); soft(.3, .06, .3, .02, plush, .5, .98, -3.1);
B(.5, .015, 1.4, teal, .35, .01, -1.75); [-2.2, -1.75].forEach((z, i) => { C(.1, .08, .06, 12, '#efe2c4', .3, .045, z); C(.085, .085, .01, 12, i ? '#6a9fb5' : '#c9763f', .3, .075, z); });
C(.07, .07, .22, 10, smooth('#cfe3ea'), .3, .11, -1.3);   // water bottle fountain
B(.75, .55, .95, lightWood, 1.2, .275, -3.0); B(.3, .36, .03, '#2a1d17', 1.2, .25, -2.51); plant('succulent', 1.2, -3.0, 1, undefined, .55);
C(.22, .18, .25, 14, smooth('#c9a36b'), 1.9, .125, -3.05); [[.0, '#c9632f'], [.09, '#e0a22e'], [-.08, '#2f6b6a']].forEach(([dx, c], i) => Sph(.07, M(c, { flatShading: false }), 1.9 + dx, .3 + i * .03, -3.05, undefined, 8));
Sph(.05, M('#f3e3c3'), 3.0, .05, -1.0, undefined, 8);
// floor lamp, plants
C(.14, .16, .03, 12, '#3a2418', 3.25, .02, -.3); C(.012, .012, 1.5, 6, '#3a2418', 3.25, .75, -.3); shades.push(lampShade(3.25, 1.55, -.3));
plant('fern', 4.6, -3.15, 1); plant('snake', 2.9, -.25, 1);
pointLight('#ffc27a', 2.5, 1.5, -1.8, 3);
relocate(catFrom, -4.5, -5.7, []).rotation.y = Math.PI / 2;
{ const g = walls[2].tall, sign = canvasTex(256, 96, c => { c.fillStyle = '#2f6b6a'; c.fillRect(0, 0, 256, 96); c.strokeStyle = '#f3e3c3'; c.lineWidth = 4; c.strokeRect(6, 6, 244, 84); c.fillStyle = '#f3e3c3'; c.font = 'bold 40px Georgia, serif'; c.textAlign = 'center'; c.fillText('CAT CLUB', 128, 58); c.font = '18px sans-serif'; c.fillText('dogs welcome too', 128, 82); });
  B(1.0, .38, .04, wood, 4.05, 1.4, -.09, g); add(new THREE.PlaneGeometry(.92, .34), M('#ffffff', { map: sign, flatShading: false }), 4.05, 1.4, -.12, g).rotation.y = Math.PI; }   // on the west wall (local x from z -10.775, inside is local -z)

// ================================================================ bathroom (x -8..-5.4, z -3.7..-1.2; drawn in the old place and moved by (3, -5.7); the door is in its north wall at x -7.2..-6.4)
const bathFrom = scene.children.length;
const porcelain = smooth('#f4efe6');
// tub along the east wall
soft(.8, .55, 1.9, .14, porcelain, -8.95, .275, 3.15); add(new THREE.BoxGeometry(.56, .02, 1.66), M('#8fc9c9', { transparent: true, opacity: .85, roughness: .1, flatShading: false }), -8.95, .56, 3.15).castShadow = false;
[[-.28, -.7], [.28, -.7], [-.28, .7], [.28, .7]].forEach(([dx, dz]) => C(.05, .03, .12, 8, '#c9a36b', -8.95 + dx, .04, 3.15 + dz));
[[.05, .05], [-.12, .35], [.15, .55], [0, .75], [-.1, -.3], [.14, .1]].forEach(([dx, dz]) => Sph(.07, M('#ffffff', { flatShading: false }), -8.95 + dx, .6, 2.95 + dz, undefined, 8));
C(.025, .025, .22, 8, '#c9a36b', -8.95, .67, 2.2); B(.04, .04, .18, '#c9a36b', -8.95, .78, 2.28);
// vanity with a sink against the west wall (the round mirror hangs on the wall itself, below)
B(.5, .82, 1.1, wood, -10.65, .41, 2.85); B(.56, .05, 1.2, '#efe2c8', -10.65, .845, 2.85); C(.2, .16, .09, 18, porcelain, -10.65, .91, 2.85); C(.018, .018, .22, 8, '#c9a36b', -10.8, 1.0, 2.85); B(.1, .03, .03, '#c9a36b', -10.74, 1.1, 2.85);
soft(.3, .22, .06, .02, fabric('#f3e3c3'), -10.65, .9, 2.4); soft(.3, .22, .06, .02, fabric('#4d8f8a'), -10.65, .96, 2.4);
plant('succulent', -10.65, 3.2, 1, undefined, .87);
// toilet under the south window, hamper, bath mat, plant
soft(.5, .36, .38, .1, porcelain, -10.1, .18, 3.95); soft(.44, .05, .34, .04, smooth('#efe6d6'), -10.1, .39, 3.95); soft(.18, .46, .4, .05, porcelain, -10.1, .5, 4.2);
C(.2, .17, .5, 12, smooth('#c9a36b'), -9.55, .25, 4.05); C(.21, .21, .04, 12, fabric('#e0a22e'), -9.55, .52, 4.05);
B(.6, .02, .9, mustard, -9.7, .01, 3.0); B(.5, .021, .8, fabric('#f3e3c3'), -9.7, .011, 3.0);
plant('fern', -10.7, 4.05, .8);
pointLight('#ffd9a0', -9.7, 1.6, 3.1, 2.2);
relocate(bathFrom, 3, -5.7, []);
// wallpaper: sage green with trailing vines and little flowers (planes on the inside faces of the four walls; the tall exterior walls carry it up to the ceiling)
const wallpaper = canvasTex(256, 256, g => {
  g.fillStyle = '#74a878'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '30,70,40'},.05)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  const FL = ['#f4a6b8', '#f7c948', '#ff8a65', '#b8a2e0', '#8fd3e8', '#ffffff'];
  [[64, 0], [192, 2.6]].forEach(([cx, ph], v) => {
    const px = y => cx + Math.sin(y / 256 * Math.PI * 4 + ph) * 22;
    g.strokeStyle = '#2f6b45'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let y = -4; y <= 260; y += 4) g.lineTo(px(y), y); g.stroke();
    for (let y = 10; y < 256; y += 26) {   // leaves alternate sides along the vine
      const s = (y / 26 | 0) % 2 ? 1 : -1, x = px(y); g.fillStyle = (y / 26 | 0) % 3 ? '#3f8a55' : '#58a46a';
      g.save(); g.translate(x, y); g.rotate(s * .9); g.beginPath(); g.ellipse(s * 12, 0, 13, 6, 0, 0, 7); g.fill(); g.restore();
    }
    for (let k = 0; k < 4; k++) {   // flowers: five petals round a yellow centre
      const y = 24 + k * 64 + v * 30, x = px(y) + (k % 2 ? 20 : -20), c = FL[(k * 2 + v * 3) % FL.length];
      g.fillStyle = c; for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, 0, 7); g.fill(); }
      g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
    }
  });
  [[128, 40], [128, 150], [0, 100], [256, 100], [128, 230]].forEach(([x, y], k) => { g.fillStyle = FL[(k + 2) % FL.length]; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = '#f2b632'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); });   // small buds between the vines
});
wallpaper.wrapS = wallpaper.wrapT = THREE.RepeatWrapping;
const wpMat = M('#ffffff', { map: wallpaper, flatShading: false });
function paper(w, h, x, y, z, ry, parent, mat = wpMat) {   // a wall panel with the pattern tiled about every 1.3 m
  const geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 1.3, uv.getY(i) * h / 1.3);
  const m = add(geo, mat, x, y, z, parent); m.castShadow = false; m.rotation.y = ry; return m;
}
const FACE = .075 + .012;   // half the wall thickness plus a hair
paper(.8, LOW_H, -7.6, LOW_H / 2, -3.7 + FACE, 0); paper(1.0, LOW_H, -5.9, LOW_H / 2, -3.7 + FACE, 0);   // north wall (low) either side of the door
paper(2.5, LOW_H, -5.4 - FACE, LOW_H / 2, -2.45, -Math.PI / 2);                                           // east wall (low)
// west wall (x -8): local x runs along the wall from z -10.775, inside is local -z, so the plane faces -z (rotated half a turn); the window is at s 8.575..9.375
[[7.075, 8.575], [9.375, 9.575]].forEach(([a, b]) => paper(b - a, WALL_H, (a + b) / 2, WALL_H / 2, -FACE, Math.PI, walls[2].tall));
paper(.8, .9, 8.975, .45, -FACE, Math.PI, walls[2].tall); paper(.8, WALL_H - 2.2, 8.975, (WALL_H + 2.2) / 2, -FACE, Math.PI, walls[2].tall);
paper(2.5, LOW_H, 8.325, LOW_H / 2, -FACE, Math.PI, walls[2].low);
{ // round mirror over the sink, on the west wall
  const g = walls[2].tall, z = -.09;
  add(new THREE.CircleGeometry(.34, 28), M('#cfe3ea', { roughness: .15, metalness: .5, flatShading: false }), 7.925, 1.5, z - .004, g).rotation.y = Math.PI;
  add(new THREE.TorusGeometry(.35, .028, 8, 28), M('#c9a36b', { flatShading: false }), 7.925, 1.5, z, g);
}

// ================================================================ pantry / laundry (drawn in the old place, then turned: (x, z) -> (z + 2.4, -x + 3.8), so the old west wall with the door is the south wall)
const pantFrom = scene.children.length;
const enamel = smooth('#e9edef'), steel = M('#9aa3a8', { flatShading: false });
[[5.7, 'washer'], [6.5, 'dryer']].forEach(([x, k]) => { B(.7, .88, .66, enamel, x, .44, 3.9); C(.22, .22, .04, 18, smooth('#3a4a52'), x, .46, 3.55).rotation.x = Math.PI / 2; C(.16, .16, .02, 18, smooth('#8fb8c4'), x, .46, 3.53).rotation.x = Math.PI / 2; B(.62, .04, .12, steel, x, .9, 3.98); });
B(1.45, .04, .7, wood, 6.1, .9, 3.9);   // a folding board over both
soft(.5, .16, .4, .06, fabric('#e0a22e'), 6.1, .98, 3.9); soft(.46, .12, .36, .06, fabric('#f3e3c3'), 6.1, 1.12, 3.9);   // a stack of folded towels
// sink + counter on the north wall, with a drying rack above
B(1.5, .86, .55, wood, 7.2, .43, 1.7); B(1.6, .05, .6, '#e9e1d2', 7.2, .88, 1.7); C(.2, .16, .09, 18, steel, 6.9, .93, 1.7); C(.018, .018, .24, 8, steel, 6.9, 1.02, 1.55);
B(1.4, .03, .3, darkWood, 7.2, 1.7, 1.55); [6.75, 7.2, 7.65].forEach((x, i) => C(.05, .05, .24, 8, ['#c9763f', '#7d9a58', '#c9a36b'][i], x, 1.84, 1.55));
// shelves on the east wall with jars and baskets
[0, 1, 2].forEach(i => B(.34, .05, 2.3, wood, 8.0, .35 + i * .55, 3.0)); [1.85, 4.15].forEach(z => B(.05, 1.3, .05, darkWood, 8.1, .65, z));
[.35, .9, 1.45].forEach((y, i) => [2.1, 2.6, 3.1, 3.6].forEach((z, j) => { if ((i + j) % 3 === 2) soft(.26, .16, .34, .05, fabric('#c9a36b'), 8.0, y + .1, z); else C(.07, .07, .2, 8, ['#c9632f', '#e0a22e', '#7d9a58', '#efe2c4'][(i + j) % 4], 8.0, y + .13, z); }));
// laundry basket, mat, plants
C(.25, .21, .45, 12, smooth('#c9a36b'), 5.6, .225, 2.2); soft(.4, .06, .4, .03, fabric('#f3e3c3'), 5.6, .47, 2.2);
B(.9, .02, .6, mustard, 6.1, .01, 3.3); plant('pothos', 5.3, 1.6, .8, undefined, .0); plant('fern', 7.8, 4.05, .9);
pointLight('#ffd9a0', 6.6, 1.6, 2.9, 2.4);

relocate(pantFrom, 2.4, 3.8, []).rotation.y = Math.PI / 2;

// ================================================================ gym: the south-west corner of the study (x -4..-.9, z 2.9..4.3), so the south window (x -.8..1.6) stays sunny
{
const rubber = M('#2b2b2e', { flatShading: false }), steel = M('#9aa0a6', { metalness: .6, roughness: .35, flatShading: false }), black = M('#1e1e20'), teal2 = M('#2f6b6a'), gold = M('#e0a22e');
B(3.1, .03, 1.3, rubber, -2.45, .02, 3.62);   // rubber carpet
[-1, 1].forEach(a => B(3.1, .005, .03, gold, -2.45, .037, 3.62 + a * .6));   // gold edge stripes
// smith machine against the south wall: two guide rails on a base, top beam, sliding bar with plates, safety catches
const smith = (x, z) => {
  B(1.9, .06, .1, black, x, .07, z + .05); B(.1, .06, .5, black, x - .65, .07, z - .15); B(.1, .06, .5, black, x + .65, .07, z - .15);   // base frame
  [-.65, .65].forEach(s => { B(.07, 2.2, .07, black, x + s, 1.17, z); C(.012, .012, 2.0, 6, steel, x + s, 1.17, z - .06); B(.07, .05, .12, steel, x + s, .8, z - .03); B(.07, .05, .12, steel, x + s, 1.0, z - .03); });   // uprights, guide rods, catches
  B(1.45, .08, .1, black, x, 2.27, z); B(1.35, .05, .06, teal2, x, 2.2, z - .04);   // top beam
  C(.018, .018, 1.9, 8, steel, x, 1.78, z - .12).rotation.z = Math.PI / 2;   // the bar (at overhead-press height)
  [-.78, -.72, .72, .78].forEach(s => C(.2, .2, .04, 14, Math.abs(s) > .75 ? black : teal2, x + s * 1.18, 1.78, z - .12).rotation.z = Math.PI / 2);   // plates
  [-.85, .85].forEach(s => B(.07, .08, .1, gold, x + s, 1.78, z - .12));   // collars
  B(.5, .04, .04, steel, x, 1.3, z - .28);   // grab bar
};
smith(-2.6, 4.05);
// flat bench along the north edge of the mat, weight plate tree in the south-west corner and a barbell on it
B(1.2, .06, .34, black, -2.9, .4, 3.15); [-.45, .45].forEach(dx => B(.32, .4, .06, steel, -2.9 + dx, .2, 3.15)); B(1.1, .1, .3, M('#c9632f'), -2.9, .46, 3.15);
C(.025, .025, 1.1, 6, steel, -3.75, .6, 3.5); B(.34, .05, .34, black, -3.75, .05, 3.5);
[[.2, .25, teal2], [.35, .2, black], [.5, .17, gold], [.65, .14, teal2]].forEach(([y, r, c]) => C(r, r, .05, 14, c, -3.75, y, 3.5));
// dumbbell rack standing at the sunny end of the mat, with two tiers
B(.42, .06, 1.1, black, -1.1, .52, 3.6); B(.42, .06, 1.1, black, -1.1, .88, 3.6); [3.1, 4.1].forEach(zz => B(.4, .9, .05, black, -1.1, .45, zz));
for (let i = 0; i < 5; i++) { const z = 3.2 + i * .2, r = .06 + (i % 3) * .015; [.55, .91].forEach(y => { C(.012, .012, .26, 6, steel, -1.1, y + r + .03, z).rotation.x = Math.PI / 2; [-.12, .12].forEach(d => Sph(r, i % 2 ? teal2 : black, -1.1 + d, y + r + .03, z).scale.set(1, 1, .8)); }); }
// kettlebells and a foam roller on the mat
[[-1.95, 3.15, .11, '#2f6b6a'], [-1.7, 3.2, .13, '#1e1e20'], [-1.45, 3.15, .15, '#e0a22e']].forEach(([x, z, r, c]) => { Sph(r, M(c), x, .05 + r, z); C(.012, .012, .12, 6, M(c), x, .05 + r * 2 + .03, z).scale.x = 3; });
C(.08, .08, .6, 12, M('#d8cdb8'), -2.0, .13, 3.55).rotation.z = Math.PI / 2;
pointLight('#ffe0b0', -2.4, 2.2, 3.4, 2.2);
plant('monstera', 1.5, 3.8, 1); plant('small', 1.75, 3.1, 1);   // plants in the sunny corner
}

// ================================================================ cat room (and dog room) wallpaper: dusty blue with paw prints, bones, little fish and hearts
const petPaper = canvasTex(256, 256, g => {
  g.fillStyle = '#9fbdd0'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '120,80,40'},.05)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  const at = (x, y, r, fn) => { g.save(); g.translate(x, y); g.rotate(r); fn(); g.restore(); };
  const ell = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };
  const paw = (x, y, r, c) => at(x, y, r, () => { g.fillStyle = c; ell(0, 6, 13, 10); [[-14, -8], [-5, -16], [5, -16], [14, -8]].forEach(([a, b]) => ell(a, b, 5, 6.5, a * .03)); });
  const bone = (x, y, r, c) => at(x, y, r, () => { g.fillStyle = c; g.fillRect(-18, -4, 36, 8); [[-18, -5], [-18, 5], [18, -5], [18, 5]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 6, 0, 7); g.fill(); }); });
  const fish = (x, y, r, c) => at(x, y, r, () => { g.fillStyle = c; ell(0, 0, 18, 9); g.beginPath(); g.moveTo(14, 0); g.lineTo(30, -10); g.lineTo(30, 10); g.fill(); g.fillStyle = '#9fbdd0'; g.beginPath(); g.arc(-9, -2, 2.4, 0, 7); g.fill(); });
  const heart = (x, y, s, c) => at(x, y, 0, () => { g.fillStyle = c; g.beginPath(); g.moveTo(0, s); g.bezierCurveTo(-s * 1.6, -s * .2, -s * .6, -s * 1.3, 0, -s * .4); g.bezierCurveTo(s * .6, -s * 1.3, s * 1.6, -s * .2, 0, s); g.fill(); });
  paw(60, 58, -.3, '#fbf1d8'); paw(196, 190, .4, '#fbf1d8'); paw(126, 150, 2.9, '#f2c15a');
  bone(190, 58, .5, '#fbf1d8'); bone(52, 196, -.5, '#fbf1d8'); bone(246, 126, 1.5, '#d9e6ee'); bone(10, 126, 1.5, '#d9e6ee');
  fish(128, 22, 0, '#f2c15a'); fish(128, 238, 3.14, '#f0a48a');
  heart(125, 94, 5, '#f7bfcd'); heart(20, 36, 4, '#f7bfcd'); heart(236, 224, 4, '#f7bfcd'); heart(150, 206, 3.5, '#c9b6ec'); heart(100, 214, 3, '#c9b6ec');
});
petPaper.wrapS = petPaper.wrapT = THREE.RepeatWrapping;
{
  const pm = M('#ffffff', { map: petPaper, flatShading: false }), P = (w, h, x, y, z, ry, parent) => paper(w, h, x, y, z, ry, parent, pm);
  const N = walls[0], Wst = walls[2];
  // north wall (cat room is local s .075..3.675, its window s 1.075..2.475, y 1.0..2.3); inside is local +z
  P(1.0, WALL_H, .575, WALL_H / 2, FACE, 0, N.tall); P(1.2, WALL_H, 3.075, WALL_H / 2, FACE, 0, N.tall); P(1.4, 1.0, 1.775, .5, FACE, 0, N.tall); P(1.4, WALL_H - 2.3, 1.775, (WALL_H + 2.3) / 2, FACE, 0, N.tall);
  P(3.6, LOW_H, 1.875, LOW_H / 2, FACE, 0, N.low);
  // west wall (cat room is local s .075..5.075, its window s .875..2.475); inside is local -z
  P(.8, WALL_H, .475, WALL_H / 2, -FACE, Math.PI, Wst.tall); P(2.6, WALL_H, 3.775, WALL_H / 2, -FACE, Math.PI, Wst.tall); P(1.6, 1.0, 1.675, .5, -FACE, Math.PI, Wst.tall); P(1.6, WALL_H - 2.3, 1.675, (WALL_H + 2.3) / 2, -FACE, Math.PI, Wst.tall);
  P(5.0, LOW_H, 2.575, LOW_H / 2, -FACE, Math.PI, Wst.low);
  P(5.0, LOW_H, -4.4 - FACE, LOW_H / 2, -8.2, -Math.PI / 2);                                                    // wall to bedroom 2 (low)
  P(2.3, LOW_H, -6.85, LOW_H / 2, -5.7 - FACE, Math.PI); P(.5, LOW_H, -4.65, LOW_H / 2, -5.7 - FACE, Math.PI);   // wall to the living room, either side of the door
}

// ================================================================ walk-in closet (x -.5..2, z -10.7..-8.3) and ensuite bath (z -8.3..-5.7), both opening off the primary bedroom
{
const rail = M('#b8bcc0', { metalness: .5, roughness: .4, flatShading: false }), cols = ['#e6d3c3', '#7d9a8a', '#c9763f', '#8fa8d0', '#d9a0a0', '#efe2c8', '#4d6a8a', '#c9a36b'];
// closet: hanging rail along the north wall with clothes, shelves with folded stacks on the west wall, a shoe rack, an ottoman
C(.015, .015, 2.2, 6, rail, .75, 1.75, -10.45).rotation.z = Math.PI / 2; B(.04, 1.8, .04, darkWood, -.3, .9, -10.45); B(.04, 1.8, .04, darkWood, 1.8, .9, -10.45);
for (let i = 0; i < 17; i++) { const h = i % 5 === 0 ? 1.1 : .75; B(.05, h, .34, fabric(cols[i % cols.length]), -.2 + i * .12, 1.7 - h / 2, -10.45); }
[.3, .8, 1.3].forEach((y, k) => { B(.34, .04, 2.2, wood, -.3, y, -9.5); for (let i = 0; i < 5; i++) soft(.28, .12, .3, .03, fabric(cols[(i + k * 2) % cols.length]), -.3, y + .08, -10.4 + i * .42); });
B(.4, .25, .9, lightWood, 1.7, .125, -9.3); [0, 1, 2].forEach(i => B(.3, .08, .26, M(['#3a2418', '#c9763f', '#efe2c8'][i]), 1.7, .3 + .01 + i * .0, -9.6 + i * .3));
soft(.6, .4, .6, .1, fabric('#e0a22e'), .75, .2, -9.3); B(.9, .02, 1.2, fabric('#e6d3c3'), .75, .012, -9.5);
pointLight('#ffd9a0', .75, 1.9, -9.5, 1.8);
// ensuite (all its walls are low interior walls, so everything stands on the floor): double vanity on the west wall, walk-in shower in the north-east corner, toilet by the south wall
const porc = smooth('#f4efe6');
B(.5, .84, 1.4, wood, -.2, .42, -7.0); B(.56, .05, 1.5, '#efe2c8', -.2, .865, -7.0); [-.4, .4].forEach(dz => { C(.18, .15, .08, 16, porc, -.2, .92, -7.0 + dz); C(.016, .016, .2, 8, '#c9a36b', -.38, 1.0, -7.0 + dz); });
B(.05, 1.25, 1.4, M('#cfd8dc', { metalness: .3, roughness: .1, flatShading: false }), -.4, 1.5, -7.0); B(.06, 1.3, 1.46, M('#c9a36b'), -.405, 1.5, -7.0);
soft(.4, .36, .32, .1, porc, 1.2, .18, -6.15); soft(.16, .46, .34, .05, porc, 1.2, .5, -5.95);
B(1.0, .06, 1.0, '#8fb8c4', 1.4, .03, -7.8); [[.5, 0], [0, .5]].forEach(([dx, dz]) => B(dx ? .03 : 1.0, 1.9, dx ? 1.0 : .03, M('#cfe3ea', { transparent: true, opacity: .35, roughness: .1, flatShading: false }), 1.4 - dx, .95, -7.8 + dz * 1.0));
C(.012, .012, 1.9, 6, rail, 1.85, 1.0, -8.2); C(.07, .07, .03, 12, rail, 1.7, 1.9, -8.2).rotation.x = Math.PI / 2;
B(.6, .02, .9, fabric('#e0a22e'), .3, .012, -6.3); plant('fern', 1.8, -6.0, .8); soft(.3, .12, .2, .04, fabric('#f3e3c3'), -.2, .93 + .06, -6.5); 
pointLight('#ffd9a0', .75, 1.8, -7.0, 1.8);
}

// ================================================================ ensuite wallpaper: warm clay-rose with cream leafy sprigs and little gold dots (all four walls are low interior walls)
{
  const ensPaper = canvasTex(256, 256, g => {
    g.fillStyle = '#d6a08a'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,240,220' : '120,60,40'},.05)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
    const sprig = (x, y, r, c) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 26); g.lineTo(0, -26); g.stroke();
      for (let k = -2; k <= 2; k++) [-1, 1].forEach(s => { g.save(); g.translate(0, k * 9); g.rotate(s * .9); g.beginPath(); g.ellipse(s * 8, 0, 8, 3.6, 0, 0, 7); g.fill(); g.restore(); });
      g.beginPath(); g.ellipse(0, -30, 4, 7, 0, 0, 7); g.fill(); g.restore(); };
    sprig(64, 64, .25, '#f6e8d0'); sprig(192, 192, -.25, '#f6e8d0'); sprig(192, 64, -.5, '#c98a6c'); sprig(64, 192, .5, '#c98a6c');
    [[128, 128], [0, 128], [256, 128], [128, 0], [128, 256], [128, 40], [128, 216], [30, 20], [226, 236]].forEach(([x, y], k) => { g.fillStyle = k % 2 ? '#f0c872' : '#e8b45a'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); });
  });
  ensPaper.wrapS = ensPaper.wrapT = THREE.RepeatWrapping;
  const pm = M('#ffffff', { map: ensPaper, flatShading: false }), P = (w, h, x, z, ry) => paper(w, h, x, h / 2, z, ry, undefined, pm);
  P(2.5, LOW_H, .75, -8.3 + FACE, 0);                                          // north wall (shared with the closet), faces south into the ensuite
  P(2.5, LOW_H, .75, -5.7 - FACE, Math.PI);                                    // south wall (to the living room), faces north
  P(2.6, LOW_H, -.5 + FACE, -7.0, Math.PI / 2);                                // west wall (to bedroom 2), faces east
  P(.8, LOW_H, 2 - FACE, -7.9, -Math.PI / 2); P(1.0, LOW_H, 2 - FACE, -6.2, -Math.PI / 2);   // east wall (to the primary), either side of the door
}
