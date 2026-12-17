import { B, C, M, Sph } from './helpers.js';
import { COURT } from './layout.js';

// The tennis court north-east of the house: a half-size hard court (11.9 x 5.5 m inside the lines) with a net, a low fence and a bench.
// Its gate is on the south side (x 16.9): the path round the east end of the house is the 'Y-N' door in nav.js.
const CX = (COURT.west + COURT.east) / 2, CZ = (COURT.north + COURT.south) / 2, Y = -.38;   // centre of the court; the surface's top face
const surf = M('#3f6f9a', { flatShading: false }), run = M('#2f5470', { flatShading: false }), line = M('#f4f1e8', { flatShading: false });
B(12.8, .04, 6.4, run, CX, Y - .02, CZ);                    // run-off area
B(11.9, .045, 5.5, surf, CX, Y - .017, CZ);                 // inside the lines
const L = (w, d, x, z) => B(w, .006, d, line, x, Y + .006, z);
const hl = 11.9 / 2, hw = 5.5 / 2, sw = hw - .69, sv = 3.2, t = .05;   // half length / width, singles half width, service line distance from the net
L(11.9, t, CX, CZ - hw); L(11.9, t, CX, CZ + hw); L(t, 5.5, CX - hl, CZ); L(t, 5.5, CX + hl, CZ);                 // doubles outline
L(11.9, t, CX, CZ - sw); L(11.9, t, CX, CZ + sw);                                                                  // singles sidelines
[-sv, sv].forEach(d => L(t, sw * 2, CX + d, CZ)); L(sv * 2, t, CX, CZ);                                            // service lines + centre line
[-hl, hl].forEach(d => L(.25, t, CX + d * .98, CZ));                                                               // centre marks
// net: two posts, tape, mesh (thin and slightly see-through)
const netMat = M('#e8e8e8', { transparent: true, opacity: .35, flatShading: false }); netMat.side = 2;
[-1, 1].forEach(s => C(.035, .035, .55, 8, M('#2a2a2e'), CX, Y + .27, CZ + s * (hw + .25)));
B(.02, .28, 2 * (hw + .25), netMat, CX, Y + .2, CZ); B(.025, .03, 2 * (hw + .25), line, CX, Y + .35, CZ);
// fence: posts every 2 m, three rails, open gate gap on the south side
const post = M('#3a3f44'), rail = M('#5a6168');
const x0 = COURT.west + .15, x1 = COURT.east - .15, z0 = COURT.north + .3, z1 = COURT.south - .25;   // fence runs just inside the court block
const runX = (z, gap) => { for (let x = x0; x <= x1 + .01; x += 1.6) if (!(gap && Math.abs(x - CX - .4) < .8)) B(.06, 1.8, .06, post, x, Y + .9, z); [.5, 1.1, 1.75].forEach(y => { if (!gap) B(x1 - x0, .03, .03, rail, (x0 + x1) / 2, Y + y, z); else { B(17.1 - x0, .03, .03, rail, (x0 + 17.1) / 2, Y + y, z); B(x1 - 18.7, .03, .03, rail, (18.7 + x1) / 2, Y + y, z); } }); };
const runZ = x => { for (let z = z0; z <= z1 + .01; z += 1.6) B(.06, 1.8, .06, post, x, Y + .9, z); [.5, 1.1, 1.75].forEach(y => B(.03, .03, z1 - z0, rail, x, Y + y, (z0 + z1) / 2)); };
runX(z0); runX(z1, true); runZ(x0); runZ(x1);
// courtside: bench, a ball basket with balls and a water cooler
B(1.2, .06, .35, M('#b98a5e'), CX - 2, Y + .42, z1 - .5); [-.5, .5].forEach(s => B(.06, .4, .3, post, CX - 2 + s, Y + .2, z1 - .5));
C(.16, .13, .28, 10, M('#c9a36b'), CX + 2.2, Y + .14, z1 - .5); for (let i = 0; i < 5; i++) Sph(.033, M('#d6e04a'), CX + 2.2 + (i % 3 - 1) * .06, Y + .3 + (i > 2 ? .05 : 0), z1 - .5 + (i % 2) * .05);
C(.1, .1, .4, 10, M('#2f6b6a'), CX + 2.9, Y + .2, z1 - .5);
[[CX - 3.1, CZ + .8], [CX + 2.4, CZ - 1.0], [CX + 4.0, CZ + 1.6]].forEach(([x, z]) => Sph(.033, M('#d6e04a'), x, Y + .04, z));   // stray balls
