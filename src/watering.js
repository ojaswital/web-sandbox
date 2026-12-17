import * as THREE from 'three';
import { roomOf } from './nav.js';
import { gridReady, standNear } from './navgrid.js';

// The plant-watering round: every plant on the floor, a table or a sill, in the house and the plant room, is found once at startup (plants.js tags them),
// and every third day Oj waters the house while Suj waters the plant room, stopping beside each cluster of plants.
const raw = [], v = new THREE.Vector3();
export function collectPlants(scene) {   // before freeze.js merges the meshes (the tagged groups stay put afterwards, but this keeps the seasonal ones out)
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.userData.plantKind || o.userData.plantKind === 'hanging') return;   // hanging baskets are out of reach
    for (let p = o; p; p = p.parent) if (!p.visible) return;
    o.getWorldPosition(v); const room = roomOf(v.x, v.z);
    if (v.y < 1.25 && room !== 'Y' && room !== 'N') raw.push({ px: v.x, pz: v.z, room });   // the garden has its own watering (the mums)
  });
}
let stops = null;
export function waterStops() {   // built on first use (needs the navigation grid): where to stand for each cluster of plants, in the same room, facing the plant
  if (stops) return stops; if (!gridReady()) return []; stops = [];
  for (const q of raw) {
    const at = standNear(q.px, q.pz, (x, z) => roomOf(x, z) === q.room); if (!at) continue;
    if (stops.some(s => s.room === q.room && Math.hypot(s.x - at[0], s.z - at[1]) < .9)) continue;   // one stop covers neighbouring pots
    stops.push({ x: at[0], z: at[1], h: Math.atan2(q.px - at[0], q.pz - at[1]), room: q.room });
  }
  return stops;
}
export const countPlants = () => raw.length;
