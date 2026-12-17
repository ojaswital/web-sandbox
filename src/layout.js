// The house footprint, in world units (1 unit ≈ 1 m): a 15 x 15 m square with the glass house as an extension on the east side.
// x runs west → east, z runs north (back) → south. Rows: bedrooms + cat room (z -10.7..-5.7), living room (-5.7..-1.2), study/gym/bedroom 3/kitchen (-1.2..4.3).
export const HOUSE = { west: -8, east: 7, north: -10.7, south: 4.3 };
export const ROW1_Z = -5.7, ROW2_Z = -1.2;   // living room's north and south walls
export const CAT_X = -4.4, BED2_X = -.5, PRIMARY_X = 2;   // north row: cat room | bedroom 2 | closet + ensuite | primary
export const CLOSET_Z = -8.3;                 // closet (north) | ensuite (south)
export const PANTRY_X = 3.8;                  // the living room ends here; the pantry/laundry is x 3.8..7 beside it
export const BATH_X = -5.4, BATH_Z = -3.7;    // the bathroom fills the south-west corner of the living room: x < BATH_X, z > BATH_Z
export const BED3_X = -4, KITCHEN_X = 2;   // south row: bedroom 3 | study (gym in its south-west corner) | kitchen
export const CONS = { west: 7.1, east: 12.5, north: -1.2, south: 4.3 };   // the glass house: an extension on the east side, joined to the kitchen
export const COURT = { west: 10, east: 23, north: -16.2, south: -8.4 };   // the tennis court north-east of the house; the farm lies between it and the glass house

export const ROOMS = [{ west: HOUSE.west, east: HOUSE.east, north: HOUSE.north, south: HOUSE.south }];
const inRect = (r, x, z, m) => x > r.west - m && x < r.east + m && z > r.north - m && z < r.south + m;
export const inCourt = (x, z) => inRect(COURT, x, z, 0);
export const inConservatory = (x, z, margin = 0) => inRect(CONS, x, z, margin);
// Is (x, z) within `margin` of the house or the glass house? Used to keep rain, fallen leaves and fireflies outside.
export const nearHouse = (x, z, margin = 0) => ROOMS.some(r => inRect(r, x, z, margin)) || inConservatory(x, z, margin);
