// In-game time: the clock, play speed, weekdays and the midnight rollover.
export const Q = new URLSearchParams(location.search);
const now = new Date();   // every load starts at 6:30 am; the real clock and weekday are only used once real time is chosen (?hour= and ?day= override the start)
export const REAL = 1 / 60;   // 'real time': one in-game minute per real minute
export let simT = 0, mT = 0, mdt = 0, hour = +(Q.get('hour') ?? (Q.get('speed') === 'real' ? now.getHours() + now.getMinutes() / 60 : 6.5)), speed = Q.get('speed') === 'real' ? REAL : +(Q.get('speed') ?? 1);   // ?speed=real starts the clock at the real time too
// simT / the dt that advanceClock returns count in-game minutes (timers, durations); mT / mdt are the pace everything *moves* at: never slower than 1x, so people still walk at a natural pace in real time
const dayListeners = [];
export const onNewDay = fn => dayListeners.push(fn);   // runs at midnight, after the day counter moves on
export function advanceClock(dt) {   // 1 in-game minute = 1 second at 1x; returns sim seconds elapsed
  const sdt = dt * speed; simT += sdt; hour += sdt / 60; mdt = Math.max(sdt, dt); mT += mdt;
  if (hour >= 24) { hour -= 24; dayIdx++; dayListeners.forEach(fn => fn()); }
  return sdt;
}
export const walkPace = () => speed < 1 ? 1.7 : 1;   // in real time everyone walks at a natural pace (~1.3 m/s) instead of the sped-up-world .75
export const speedLabel = () => speed < 1 ? 'Real time' : speed + '×';
export function cycleSpeed() { const steps = [1, 2, 5, 20, REAL]; speed = steps[(steps.indexOf(speed) + 1) % steps.length]; if (speed === REAL) syncReal(); return speed; }
function syncReal() {   // switching to real time: jump to the visitor's actual time of day and weekday, and re-plan the day
  const n = new Date(); hour = n.getHours() + n.getMinutes() / 60; dayIdx = (n.getDay() + 6) % 7; dayListeners.forEach(fn => fn());
}
export const night = () => hour >= 22 || hour < 6.5;
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export let dayIdx = +(Q.get('day') ?? (now.getDay() + 6) % 7);   // the weekday still starts as today's   // DAYS starts on Monday; getDay() starts on Sunday
export const weekend = () => dayIdx % 7 >= 5;
