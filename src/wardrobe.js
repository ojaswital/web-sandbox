import { FALL, SPRING, SUMMER, WINTER } from './season.js';

// What Oj and Suj wear (the ids stay 'izzy' and 'nik' internally): an outfit per season, and pyjamas for the night.
// pyjamas: worn from bedtime until the morning coffee (short sleeves and shorts in summer)
export const PJS = {
  izzy: { top: 'pj', pattern: 'dots', color: '#f2c6cf', rib: '#ffffff', collar: 'crew', pants: '#f2c6cf', shoes: '#f6eee2' },
  nik: { top: 'pj', pattern: 'plaid', color: '#3d4f7a', rib: '#6d84b8', collar: 'crew', pants: '#3d4f7a', shoes: '#8a6a4a' },
};
// seasonal wardrobes
export const OUTFITS = {
  izzy: {   // Oj: striped sundress weather in spring and summer
    [SPRING]: { top: 'stripe', color: '#4a6fb5', rib: '#f4f1ea', collar: 'crew', short: true, pants: '#c9b79a', shoes: '#efe6d8' },
    [SUMMER]: { top: 'stripe', color: '#4a6fb5', rib: '#f4f1ea', collar: 'crew', short: true, shorts: true, pants: '#e8e0d0', shoes: '#e9d9c4' },
    [FALL]:   { top: 'knit', color: '#4f6fae', rib: '#3f5f9a', collar: 'crew', pants: '#26242a', shoes: '#f6eee2' },
    [WINTER]: { top: 'knit', color: '#efe6d8', rib: '#ddd2c0', band: ['#4a6fb5', '#f4f1ea'], collar: 'turtle', pants: '#26242a', shoes: '#8a5a3a' },
  },
  nik: {   // Suj: mostly black henleys
    [SPRING]: { top: 'knit', color: '#1c1c20', rib: '#2a2a30', collar: 'crew', buttons: true, pants: '#3a3a42', shoes: '#2a2420' },
    [SUMMER]: { top: 'tee', color: '#1c1c20', rib: '#2a2a30', collar: 'crew', buttons: true, short: true, shorts: true, pants: '#a8977a', shoes: '#ece7dc' },
    [FALL]:   { top: 'knit', color: '#232328', rib: '#2f2f36', collar: 'crew', buttons: true, pants: '#4a4a52', shoes: '#5a3d28' },
    [WINTER]: { top: 'knit', color: '#3a3a42', rib: '#2f2f36', band: ['#cfc7b8', '#8a3a30'], collar: 'crew', pants: '#2a2a30', shoes: '#2a2420' },
  },
};
// workout clothes for the gym, runs and tennis: short sleeves and shorts when it's warm, long sleeves and leggings when it's cold
const warm = s => s === SPRING || s === SUMMER;
export const workoutOutfit = (id, season) => id === 'izzy'
  ? { top: 'tee', color: '#e8738f', rib: '#f4f1ea', collar: 'crew', short: warm(season), shorts: warm(season), pants: '#2b2b33', shoes: '#f4f1ea' }
  : { top: 'tee', color: '#3b6ea5', rib: '#2a4a73', collar: 'crew', short: warm(season), shorts: warm(season), pants: '#2a2a30', shoes: '#ece7dc' };
