import * as THREE from 'three';
import { floors, hobbyRug } from './house.js';
import { FREEZE, darkWood, frameMat, lightWood, stone, wallMat, wood } from './helpers.js';

// Decor palettes. ?palette=japandi|boho|moody recolours the house before freeze.js merges it (no palette = original look).
// h/s/l nudge every non-foliage material in HSL; `mul` tints painted textures (floors, rugs); `set` pins the key materials.
const PALETTES = {
  japandi: { s: .55, l: .04, mul: '#fffaf0', set: [[wallMat, '#f0ebe0'], [wood, '#b99a74'], [lightWood, '#d6bf9d'], [darkWood, '#4a3f36'], [frameMat, '#3a332d'], [stone, '#a9a59d']] },
  boho:    { h: -.01, s: 1.25, l: -.01, mul: '#ffe9cf', set: [[wallMat, '#e8c4a0'], [wood, '#a8683c'], [lightWood, '#d09a62'], [darkWood, '#5a3220'], [frameMat, '#2f6b6a']], draw: { rug: bohoRug, kitchen: bohoTiles } },
  moody:   { s: .8, l: -.12, mul: '#b8c0c4', set: [[wallMat, '#4c5a57'], [wood, '#4a3428'], [lightWood, '#7a5a42'], [darkWood, '#2a1d17'], [frameMat, '#1f2a2b'], [stone, '#5f5f60']] },
};
// boho-only paint jobs for the studio rug and the kitchen floor
function bohoRug(g) {   // round kilim: mustard, rust, teal and cream rings with a zigzag band
  const ring = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); };
  ring(128, '#f3e3c3'); ring(118, '#c9632f'); ring(104, '#f3e3c3'); ring(98, '#2f6b6a'); ring(84, '#e0a22e');
  g.fillStyle = '#c9632f'; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 62 : 80; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 7, 0, 7); g.fill(); }
  ring(52, '#f3e3c3'); ring(44, '#2f6b6a'); ring(28, '#e0a22e'); ring(12, '#c9632f');
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '60,40,30'},.06)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
}
function bohoTiles(g, w) {   // moroccan cement tiles: cream, teal quatrefoils with ochre centres
  const n = w / 2; g.fillStyle = '#f1e4c9'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const cx = i * n + n / 2, cy = j * n + n / 2, r = n * .2; g.fillStyle = '#2f6b6a';
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.beginPath(); g.arc(cx + dx * r, cy + dy * r, r, 0, 7); g.fill(); }
    g.fillStyle = '#e0a22e'; g.beginPath(); g.moveTo(cx, cy - r * .9); g.lineTo(cx + r * .9, cy); g.lineTo(cx, cy + r * .9); g.lineTo(cx - r * .9, cy); g.fill();
    g.strokeStyle = '#c9632f'; g.lineWidth = 2; g.strokeRect(i * n + 1, j * n + 1, n - 2, n - 2);
  }
}
// kitchen floor samples: ?ktile=checker|encaustic|terracotta|herringbone|hex (no param = the moroccan quatrefoils above); painted on a 128 px canvas that repeats every metre
const TILES = {
  checker(g, w) { const n = w / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#a9bd9c' : '#f4ecd8'; g.fillRect(i * n, j * n, n, n); } g.strokeStyle = '#d8cfb8'; g.lineWidth = 1; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * n, 0); g.lineTo(i * n, w); g.moveTo(0, i * n); g.lineTo(w, i * n); g.stroke(); } },
  encaustic(g, w) {   // mediterranean cement tile: denim star on cream, ochre dots in the corners
    const n = w / 2; g.fillStyle = '#f5eedd'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const cx = i * n + n / 2, cy = j * n + n / 2, r = n * .42; g.fillStyle = '#3f6aa0'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * .55 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.fill();
      g.fillStyle = '#f5eedd'; g.beginPath(); g.arc(cx, cy, r * .22, 0, 7); g.fill();
      g.fillStyle = '#d9a03f'; [[0, 0], [n, 0], [0, n], [n, n]].forEach(([dx, dy]) => { g.beginPath(); g.arc(i * n + dx, j * n + dy, n * .09, 0, 7); g.fill(); });
      g.strokeStyle = '#c9bfa6'; g.lineWidth = 1.5; g.strokeRect(i * n + .75, j * n + .75, n - 1.5, n - 1.5);
    }
  },
  terracotta(g, w) {   // saltillo squares in a few warm shades with pale grout
    const n = w / 4, cols = ['#c9714a', '#bf6a44', '#d07a52', '#b9633f']; g.fillStyle = '#e6d3b6'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = cols[(i * 3 + j * 5) % 4]; g.fillRect(i * n + 1.5, j * n + 1.5, n - 3, n - 3); }
  },
  herringbone(g, w) {   // pale grey-blue herringbone ceramic
    g.fillStyle = '#cfd8dc'; g.fillRect(0, 0, w, w); const cols = ['#9fb4bd', '#aabfc7', '#8fa7b2', '#b6c8cf'], s = w / 4;
    for (let r = -1; r < 5; r++) for (let c = -1; c < 5; c++) { g.fillStyle = cols[(r * 3 + c * 7 + 40) % 4]; if ((r + c) % 2) { g.fillRect(c * s + 1, r * s + s * .25, s - 2, s * .5 - 2); g.fillRect(c * s + s * .25 + 1, r * s + 1, s * .5 - 2, s - 2); } else g.fillRect(c * s + 1, r * s + s * .25, s - 2, s * .5 - 2); }
  },
  hex(g, w) {   // small white hexagons on charcoal grout with a few coloured ones
    g.fillStyle = '#4a4a50'; g.fillRect(0, 0, w, w); const r = w / 8, hx = r * Math.sqrt(3), cols = ['#f4f1ea', '#f4f1ea', '#f4f1ea', '#e6a86a', '#8fb3c4'];
    for (let row = -1; row < 10; row++) for (let col = -1; col < 10; col++) {
      const cx = col * hx + (row % 2 ? hx / 2 : 0), cy = row * r * 1.5; g.fillStyle = cols[(row * 7 + col * 3 + 11) % 5]; g.beginPath();
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g.lineTo(cx + Math.cos(a) * (r - 1.2), cy + Math.sin(a) * (r - 1.2)); } g.fill();
    }
  },
};
const redraw = (tex, fn, size) => { const c = tex.userData.canvas; if (size) c.width = c.height = size; fn(c.getContext('2d'), c.width); tex.needsUpdate = true; };
const hsl = {}, tmp = new THREE.Color(), rgb = {};
function retex(t, P, mul) {   // same HSL nudge, applied pixel by pixel to a canvas texture
  const c = t.userData.canvas, g = c.getContext('2d'), img = g.getImageData(0, 0, c.width, c.height), d = img.data; t.userData.themed = true;
  for (let i = 0; i < d.length; i += 4) {
    tmp.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, THREE.SRGBColorSpace).getHSL(hsl, THREE.SRGBColorSpace);
    tmp.setHSL((hsl.h + (P.h || 0) + 1) % 1, Math.min(1, hsl.s * (P.s ?? 1)), Math.min(1, Math.max(0, hsl.l + (P.l || 0))), THREE.SRGBColorSpace).multiply(mul);
    tmp.getRGB(rgb, THREE.SRGBColorSpace); d[i] = rgb.r * 255 + .5; d[i + 1] = rgb.g * 255 + .5; d[i + 2] = rgb.b * 255 + .5;
  }
  g.putImageData(img, 0, 0); t.needsUpdate = true;
}

export function applyTheme(scene, name) {
  const P = PALETTES[name]; if (!P) return;
  const skip = new Set(), mats = new Set();
  FREEZE.exclude.forEach(root => root.traverse(o => { if (o.material) [].concat(o.material).forEach(m => skip.add(m)); }));   // characters, fire: leave alone
  scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh) [].concat(o.material).forEach(m => m.color && !skip.has(m) && !FREEZE.mutable.has(m) && mats.add(m)); });
  const mul = new THREE.Color(P.mul || '#ffffff'), pinned = new Map(P.set);
  mats.forEach(m => {
    if (pinned.has(m)) { m.color.set(pinned.get(m)); return; }
    if (m.map?.userData.canvas && !m.map.userData.themed) retex(m.map, P, mul);   // floors, rugs: recolour the painted texture itself
    m.color.getHSL(hsl); if (hsl.h > .17 && hsl.h < .47 && hsl.s > .15) return;   // foliage and grass keep their green
    m.color.setHSL((hsl.h + (P.h || 0) + 1) % 1, Math.min(1, hsl.s * (P.s ?? 1)), Math.min(1, Math.max(0, hsl.l + (P.l || 0))));   // textured materials were already tinted pixel by pixel
  });
  if (P.draw) { redraw(hobbyRug, P.draw.rug); const kt = TILES[new URLSearchParams(location.search).get('ktile')] || TILES.terracotta; redraw(floors.K, kt, 128); }   // hand-painted textures win over the generic recolour
}
