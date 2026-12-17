// In-game time: the clock, play speed, weekdays and the midnight rollover.
export const Q = new URLSearchParams(location.search);
const FMT = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hourCycle: 'h23', hour: 'numeric', minute: 'numeric', second: 'numeric', weekday: 'short' });   // real time follows US Central (CST/CDT), wherever the laptop is
const central = () => { const o = {}; FMT.formatToParts(new Date()).forEach(x => o[x.type] = x.value); return { h: +o.hour + o.minute / 60 + o.second / 3600, day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(o.weekday) }; };
const now = central();   // real time is the default and follows US Central time whatever the laptop's timezone; ?speed=1 (or 2, 5, 20) starts at 6:30 am (?hour= and ?day= override the start)
export const REAL = 1 / 60;   // 'real time': one in-game minute per real minute
export let simT = 0, mT = 0, mdt = 0, hour = +(Q.get('hour') ?? (!Q.has('speed') || Q.get('speed') === 'real' ? now.h : 6.5)), speed = !Q.has('speed') || Q.get('speed') === 'real' ? REAL : +Q.get('speed');   // ?speed=real starts the clock at the real time too
// simT / the dt that advanceClock returns count in-game minutes (timers, durations); mT / mdt are the pace everything *moves* at: never slower than 1x, so people still walk at a natural pace in real time
const dayListeners = [];
export const onNewDay = fn => dayListeners.push(fn);   // runs at midnight, after the day counter moves on
export function advanceClock(dt) {   // 1 in-game minute = 1 second at 1x; returns sim seconds elapsed
  const sdt = dt * speed; simT += sdt; mdt = Math.max(sdt, dt); mT += mdt;
  if (speed < 1 && !Q.has('hour')) { const h = central().h; if (h < hour - 12) { dayIdx++; dayListeners.forEach(fn => fn()); } hour = h; return sdt; }   // real time just reads the laptop's clock, so it can never drift or lag behind (a slow frame rate would otherwise)
  hour += sdt / 60;
  if (hour >= 24) { hour -= 24; dayIdx++; dayListeners.forEach(fn => fn()); }
  return sdt;
}
// Walking is real walking, 2.5 mph (1.12 m/s of game time), sped up by the same factor as the clock: the clock runs 60x real time at 1x (one game minute per second),
// so people cover 67 m per real second at 1x, 134 at 2x, 335 at 5x and 1340 at 20x; in real time (1 game minute per real minute) 1.12 m/s. A 45 m walk costs ~40 game seconds at any speed.
// Movement runs at mdt (the clock's pace, never slower than 1x), hence the 60 below; walkers' own speeds in sim.js / dogs.js are written for .75 m/s, so this is the ratio to that.
export const WALK_MS = 1.118, WALK_BASE = .75;   // 2.5 mph in m/s
export const walkPace = () => (speed < 1 ? WALK_MS : WALK_MS * 60) / WALK_BASE;
export const strollPace = () => speed < 1 ? WALK_MS / WALK_BASE : 1;   // a stroll is an activity with a set length, so it only gets the natural pace in real time
export const speedLabel = () => speed < 1 ? 'Real time' : speed + '×';
export function cycleSpeed() { const steps = [REAL, 1, 2, 5, 20]; speed = steps[(steps.indexOf(speed) + 1) % steps.length]; if (speed === REAL) syncReal(); return speed; }
const syncListeners = [];
export const onRealSync = fn => syncListeners.push(fn);   // runs after the clock jumps to the real time
function syncReal() {   // switching to real time: jump to the visitor's actual time of day and weekday, and re-plan the day
  const n = central(); hour = n.h; dayIdx = n.day; dayListeners.forEach(fn => fn()); syncListeners.forEach(fn => fn());
}
export const night = () => hour >= 22 || hour < 6.5;
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export let dayIdx = +(Q.get('day') ?? now.day);   // the weekday still starts as today's   // DAYS starts on Monday; getDay() starts on Sunday
export const weekend = () => dayIdx % 7 >= 5;
