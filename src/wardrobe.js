import { FALL, SPRING, SUMMER, WINTER } from './season.js';

// What Oj and Suj wear (the ids stay 'izzy' and 'nik' internally): an outfit per season, and pyjamas for the night.
// pyjamas: worn from bedtime until the morning coffee (short sleeves and shorts in summer)
export const PJS = {
  izzy: { top: 'pj', pattern: 'dots', color: '#f2c6cf', rib: '#ffffff', collar: 'crew', pants: '#f2c6cf', shoes: '#f6eee2' },
  nik: { top: 'pj', pattern: 'plaid', color: '#3d4f7a', rib: '#6d84b8', collar: 'crew', pants: '#3d4f7a', shoes: '#8a6a4a' },
};
// seasonal wardrobes: five day outfits per season for each of them, one picked each day (never the same two days running)
export const OUTFITS = {
  izzy: {   // Oj: striped sundress weather in spring and summer
    [SPRING]: [
      { top: 'stripe', color: '#4a6fb5', rib: '#f4f1ea', collar: 'crew', short: true, pants: '#c9b79a', shoes: '#efe6d8' },
      { top: 'tee', color: '#8fa88a', rib: '#e6efe0', collar: 'crew', short: true, pants: '#e8dcc6', shoes: '#f4f1ea' },
      { top: 'knit', color: '#e8b4b8', rib: '#d99aa0', collar: 'crew', pants: '#c9b79a', shoes: '#efe6d8' },
      { top: 'stripe', color: '#c9503f', rib: '#f4f1ea', collar: 'crew', short: true, pants: '#5b7da8', shoes: '#f4f1ea' },
      { top: 'tee', color: '#e0a22e', rib: '#f6e2a8', collar: 'crew', short: true, pants: '#7a8a6a', shoes: '#efe6d8' },
    ],
    [SUMMER]: [
      { top: 'stripe', color: '#4a6fb5', rib: '#f4f1ea', collar: 'crew', short: true, shorts: true, pants: '#e8e0d0', shoes: '#e9d9c4' },
      { top: 'tee', color: '#f08a6f', rib: '#ffffff', collar: 'crew', short: true, shorts: true, pants: '#f4ead6', shoes: '#f4f1ea' },
      { top: 'stripe', color: '#3f8a6a', rib: '#f4f1ea', collar: 'crew', short: true, shorts: true, pants: '#6b8fbd', shoes: '#e9d9c4' },
      { top: 'tee', color: '#a99bd0', rib: '#ece6f6', collar: 'crew', short: true, shorts: true, pants: '#efe8d8', shoes: '#f4f1ea' },
      { top: 'stripe', color: '#f0c040', rib: '#ffffff', collar: 'crew', short: true, shorts: true, pants: '#4a6fb5', shoes: '#efe6d8' },
    ],
    [FALL]: [
      { top: 'knit', color: '#4f6fae', rib: '#3f5f9a', collar: 'crew', pants: '#26242a', shoes: '#f6eee2' },
      { top: 'knit', color: '#b5543f', rib: '#9a4430', collar: 'crew', pants: '#3a3a42', shoes: '#f6eee2' },
      { top: 'knit', color: '#d9a02e', rib: '#b8861f', collar: 'crew', pants: '#4a3a2f', shoes: '#5a3d28' },
      { top: 'knit', color: '#4f6f55', rib: '#3f5a45', collar: 'crew', pants: '#26242a', shoes: '#efe6d8' },
      { top: 'stripe', color: '#8a3a4a', rib: '#efe6d8', collar: 'crew', pants: '#26242a', shoes: '#5a3d28' },
    ],
    [WINTER]: [
      { top: 'knit', color: '#efe6d8', rib: '#ddd2c0', band: ['#4a6fb5', '#f4f1ea'], collar: 'turtle', pants: '#26242a', shoes: '#8a5a3a' },
      { top: 'knit', color: '#4a4a52', rib: '#3a3a42', collar: 'turtle', pants: '#26242a', shoes: '#3a2418' },
      { top: 'knit', color: '#3f6a55', rib: '#2f5a45', collar: 'turtle', pants: '#2a2a30', shoes: '#8a5a3a' },
      { top: 'knit', color: '#8a3a4a', rib: '#6a2a35', band: ['#efe2c8', '#c96a68'], collar: 'crew', pants: '#26242a', shoes: '#3a2418' },
      { top: 'knit', color: '#d9c8a8', rib: '#c4b08a', collar: 'crew', pants: '#4a4a52', shoes: '#8a5a3a' },
    ],
  },
  nik: {   // Suj: mostly black henleys, with a few other colours
    [SPRING]: [
      { top: 'knit', color: '#1c1c20', rib: '#2a2a30', collar: 'crew', buttons: true, pants: '#3a3a42', shoes: '#2a2420' },
      { top: 'knit', color: '#2f3f5f', rib: '#26344f', collar: 'crew', buttons: true, pants: '#3a3a42', shoes: '#2a2420' },
      { top: 'knit', color: '#5a6a4a', rib: '#4a5a3a', collar: 'crew', buttons: true, pants: '#a8977a', shoes: '#5a3d28' },
      { top: 'tee', color: '#8a8f96', rib: '#6a6f76', collar: 'crew', pants: '#3a3a42', shoes: '#ece7dc' },
      { top: 'knit', color: '#3a3a42', rib: '#2f2f36', collar: 'crew', buttons: true, pants: '#a8977a', shoes: '#2a2420' },
    ],
    [SUMMER]: [
      { top: 'tee', color: '#1c1c20', rib: '#2a2a30', collar: 'crew', buttons: true, short: true, shorts: true, pants: '#a8977a', shoes: '#ece7dc' },
      { top: 'tee', color: '#efece4', rib: '#d8d4c8', collar: 'crew', short: true, shorts: true, pants: '#a8977a', shoes: '#ece7dc' },
      { top: 'tee', color: '#2f3f5f', rib: '#26344f', collar: 'crew', short: true, shorts: true, pants: '#d8cdb8', shoes: '#ece7dc' },
      { top: 'tee', color: '#7a9a8a', rib: '#6a8a7a', collar: 'crew', short: true, shorts: true, pants: '#5a6a7a', shoes: '#ece7dc' },
      { top: 'stripe', color: '#2f4a7a', rib: '#f4f1ea', collar: 'crew', short: true, shorts: true, pants: '#a8977a', shoes: '#ece7dc' },
    ],
    [FALL]: [
      { top: 'knit', color: '#232328', rib: '#2f2f36', collar: 'crew', buttons: true, pants: '#4a4a52', shoes: '#5a3d28' },
      { top: 'knit', color: '#3f5a4a', rib: '#2f4a3a', collar: 'crew', buttons: true, pants: '#3a3a42', shoes: '#5a3d28' },
      { top: 'knit', color: '#6a4a35', rib: '#5a3d28', collar: 'crew', buttons: true, pants: '#3a3a42', shoes: '#2a2420' },
      { top: 'knit', color: '#2a3550', rib: '#1f2a40', collar: 'crew', buttons: true, pants: '#4a4a52', shoes: '#5a3d28' },
      { top: 'knit', color: '#6a6f76', rib: '#5a5f66', collar: 'crew', pants: '#2a2a30', shoes: '#2a2420' },
    ],
    [WINTER]: [
      { top: 'knit', color: '#3a3a42', rib: '#2f2f36', band: ['#cfc7b8', '#8a3a30'], collar: 'crew', pants: '#2a2a30', shoes: '#2a2420' },
      { top: 'knit', color: '#1c1c20', rib: '#2a2a30', collar: 'turtle', pants: '#2a2a30', shoes: '#2a2420' },
      { top: 'knit', color: '#6a2a35', rib: '#551f2a', collar: 'crew', buttons: true, pants: '#2a2a30', shoes: '#2a2420' },
      { top: 'knit', color: '#2a3550', rib: '#1f2a40', band: ['#e6dfd0', '#3a4a6a'], collar: 'crew', pants: '#2a2a30', shoes: '#5a3d28' },
      { top: 'knit', color: '#c9bfa8', rib: '#b5aa90', collar: 'crew', pants: '#2a2a30', shoes: '#5a3d28' },
    ],
  },
};
// workout clothes for the gym, runs and tennis: short sleeves and shorts when it's warm, long sleeves and leggings when it's cold
const warm = s => s === SPRING || s === SUMMER;
export const workoutOutfit = (id, season) => id === 'izzy'
  ? { top: 'tee', color: '#e8738f', rib: '#f4f1ea', collar: 'crew', short: warm(season), shorts: warm(season), pants: '#2b2b33', shoes: '#f4f1ea' }
  : { top: 'tee', color: '#3b6ea5', rib: '#2a4a73', collar: 'crew', short: warm(season), shorts: warm(season), pants: '#2a2a30', shoes: '#ece7dc' };
