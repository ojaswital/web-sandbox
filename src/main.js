import * as THREE from 'three';
import { camAz, camera, phone, renderer, scene, updateCamera } from './scene.js';
import { animateHouse, feather, lights, wand, wandStick } from './house.js';
import { animateYard } from './yard.js';
import { updateRobot } from './robot.js';
import { advanceClock, hour, simT } from './clock.js';
import { dogs, updateDog, updateDogPlay } from './dogs.js';
import { cats, people, updateCat, updateMeals, updateMovieNight, updatePerson, updatePlay } from './sim.js';
import { updateBubble } from './bubbles.js';
import { lampLevel, updateDay } from './daycycle.js';
import { fireLit, onSeason, updateWeather } from './season.js';
import { buildGrid } from './navgrid.js';
import { DOORS, bendAround } from './nav.js';
import { collectPlants } from './watering.js';
import { updateStatus } from './ui.js';
import { Q } from './clock.js';
import { freezeStatic } from './freeze.js';
import { applyTheme } from './theme.js';
import './plants.js';
import './wing.js';           // cat room + bathroom
import './guest.js';          // guest bedroom
import './living.js';         // dining area etc. in the extended living room
import './court.js';          // tennis court in the north-east corner
import './conservatory.js';   // glass plant room in the yard
import './characters.js';
import './audio.js';

// ---------------------------------------------------------------- main loop
const clock = new THREE.Clock();
const doing = (spot, test = () => true) => people.some(p => p.mode === 'act' && p.spot === spot && test(p));

function frame() {
  const dt = Math.min(.05, clock.getDelta()), T = clock.elapsedTime, sdt = advanceClock(dt);

  // world: time of day, weather, camera
  updateWeather(simT); updateCamera(dt); updateDay();
  animateHouse({ T, simT, camAz, lit: fireLit(hour), lamp: lampLevel, using: spot => doing(spot),
                 brewing: doing('coffee', p => p.timer > p.dur * .55), baking: doing('bake'), cooking: doing('cook') });
  animateYard(dt, T, { camAz, lamp: lampLevel });

  // life: household routines, Oj and Suj, the cats
  updateMeals(); updateMovieNight();
  wand.active = false; wandStick.visible = feather.visible = false;
  updateRobot();
  people.forEach(p => updatePerson(p, sdt));
  updatePlay(sdt);
  cats.forEach(c => updateCat(c, sdt));
  updateDogPlay(sdt); dogs.forEach(d => updateDog(d, sdt));
  people.forEach(p => updateBubble(p, false, sdt)); cats.forEach(c => updateBubble(c, true, sdt)); dogs.forEach(d => updateBubble(d, true, sdt));

  updateStatus();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
applyTheme(scene, new URLSearchParams(location.search).get('palette') ?? 'boho');   // decor palette (boho by default; ?palette=original, japandi or moody), before merging
collectPlants(scene);   // find every plant for the watering round before the meshes are merged
const frozen = freezeStatic(scene);   // merge everything that never moves
onSeason(() => buildGrid(scene, DOORS));   // walkers avoid furniture and walls: map what blocks, and again whenever the seasonal decor swaps
[...people, ...cats, ...dogs].forEach(a => { if (a.mode === 'walk' && a.path.length) a.path = bendAround(a.x, a.z, a.path); });   // paths made during startup, before the map existed
if (phone) lights.slice(3).forEach(l => l.visible = false);   // phones: keep the main lamps, skip the extra lamp lights (each light costs every pixel)
if (Q.has('debug')) { window.cozy = { renderer, scene, people, cats, dogs, buildGrid }; console.log('static meshes merged:', frozen); }   // ?debug: inspect from the console, e.g. cozy.renderer.info
frame();
