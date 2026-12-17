import * as THREE from 'three';
import { canvasTex } from './helpers.js';

// The bedroom carpet (shared by the bedroom and the guest room) and the colours of the rugs on it. ?carpet=denim|sage|ochre|greige tries another palette; no param = the default.
const SETS = {
  default: { cols: ['#c9c3a6', '#bfb99a', '#d2ccb0'], line: '#8f8a6c', rings: ['#8fa58a', '#f3e3c3', '#c9632f', '#f3e3c3'], rug: '#e6c48a' },
  denim:   { cols: ['#b7c4d6', '#abbace', '#c3cfde'], line: '#7b8ea8', rings: ['#5f7fa6', '#f3ecdd', '#c9a15a', '#f3ecdd'], rug: '#d9c08a' },
  sage:    { cols: ['#c4cdb6', '#b9c2aa', '#cdd4c0'], line: '#8a9576', rings: ['#9fb59a', '#f7e9e4', '#d99a8f', '#f7e9e4'], rug: '#e8c9c0' },
  ochre:   { cols: ['#dac99d', '#cfbc8d', '#e2d3ab'], line: '#a28e5c', rings: ['#3d4f7a', '#f3e8cf', '#d9a03f', '#f3e8cf'], rug: '#3d4f7a' },
  greige:  { cols: ['#d8d1c6', '#cdc5b8', '#dfd9cf'], line: '#a39a8c', rings: ['#a89f92', '#f3efe8', '#7b8a99', '#f3efe8'], rug: '#9aa7b3' },
};
export const CARPET = SETS[new URLSearchParams(location.search).get('carpet')] || SETS.default;
export const carpetTex = canvasTex(256, 256, g => {
  for (let r = 0; r < 8; r++) for (let s = -1; s < 3; s++) { g.fillStyle = CARPET.cols[(r * 2 + s + 3) % 3]; g.fillRect(s * 128 + (r % 2) * 64, r * 32, 128, 32); g.fillStyle = CARPET.line; g.fillRect(s * 128 + (r % 2) * 64, r * 32, 2, 32); }
  g.fillStyle = CARPET.line; for (let r = 0; r < 8; r++) g.fillRect(0, r * 32, 256, 2);
}, [2.5, 2]);
carpetTex.magFilter = THREE.NearestFilter;
// the texture repeats once per floor box, so a bigger room would get bigger planks: scale the UVs to the bedroom's 5 x 3.5 m so every floor has the same plank size
export const fitPlanks = (mesh, w, d) => { const uv = mesh.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 5, uv.getY(i) * d / 3.5); return mesh; };
