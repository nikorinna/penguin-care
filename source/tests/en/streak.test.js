// Streak, midnight, daylight-saving and time-zone tests. Usage: node streak.test.js <widget.js>
// Taps go through the widget's own `mark` action and the streak is read from the text the widget draws.
const assert = require('assert');
const { w, texts } = require('./harness.js');
const ITEMS = ['water', 'meds', 'move'];

// wall-clock time in a zone -> epoch ms (iterates on the zone offset, so it is exact across DST)
const fmt = z => new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
function localMs(zone, y, m, d, h = 12, mi = 0) {
  let t = Date.UTC(y, m - 1, d, h, mi);
  for (let i = 0; i < 3; i++) {
    const p = Object.fromEntries(fmt(zone).formatToParts(new Date(t)).map(x => [x.type, +x.value]));
    t += Date.UTC(y, m - 1, d, h, mi) - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  }
  return t;
}
const dayNo = (zone, ms) => { const p = Object.fromEntries(fmt(zone).formatToParts(new Date(ms)).map(x => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day) / 86400000; };
const ctxAt = (state, now, timeZone, size = 'tall') => ({ state, now, timeZone, size, width: size === 'tall' ? 179 : 374, height: 419, fontScale: 1, locale: 'es-ES', units: {} });
function tap(state, now, zone, id, value = true) { w.actions.mark(ctxAt(state, now, zone), { id, day: dayNo(zone, now), value }); }
function completeAt(state, now, zone, ids = ITEMS) { for (const id of ids) tap(state, now, zone, id); }
function shown(state, now, zone) { texts.length = 0; w.render(ctxAt(JSON.parse(JSON.stringify(state)), now, zone)); const t = texts.find(x => /^\d+-day streak$/.test(x)); return +t.match(/\d+/)[0]; }
const fresh = () => JSON.parse(JSON.stringify(w.initialState));
// completes N consecutive local days starting at (y,m,d), at the given local hour
function days(state, zone, y, m, d, n, h = 20) { for (let i = 0; i < n; i++) { const dt = new Date(Date.UTC(y, m - 1, d + i)); completeAt(state, localMs(zone, dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), h), zone); } }
const NY = 'America/New_York';
const results = [];
function check(name, got, want) { const ok = got === want; results.push({ name, got, want, ok }); }

// 1. long streaks
for (const n of [1, 59, 60, 61, 90, 180, 365]) {
  const s = fresh(); days(s, NY, 2030, 1, 1, n);
  const last = new Date(Date.UTC(2030, 0, n));
  const evening = localMs(NY, last.getUTCFullYear(), last.getUTCMonth() + 1, last.getUTCDate(), 21);
  check(`${n} consecutive days`, shown(s, evening, NY), n);
  check(`${n} days: stored history keys <= 60`, Object.keys(s.days).length <= 60, true);
  if (n === 365) check('365 days: whole state under 1.5 KB', JSON.stringify(s).length < 1536, true);
}
// 2. missed days
{ const s = fresh(); days(s, NY, 2030, 3, 1, 10); days(s, NY, 2030, 3, 12, 5);
  check('10 days, 1 missed, 5 days', shown(s, localMs(NY, 2030, 3, 16, 21), NY), 5); }
{ const s = fresh(); days(s, NY, 2030, 3, 1, 10);
  check('morning after a complete day (today not done yet)', shown(s, localMs(NY, 2030, 3, 11, 8), NY), 10);
  check('day after a missed day', shown(s, localMs(NY, 2030, 3, 12, 8), NY), 0);
  completeAt(s, localMs(NY, 2030, 3, 11, 20), NY, ['water', 'meds']);
  check('partial day (2 of 3) ends the streak next morning', shown(s, localMs(NY, 2030, 3, 12, 8), NY), 0); }
// 3. un-checking today and checking again
{ const s = fresh(); days(s, NY, 2030, 5, 1, 11); const t = localMs(NY, 2030, 5, 11, 21);
  check('11 days', shown(s, t, NY), 11);
  tap(s, t, NY, 'meds', false); check('un-check one item today', shown(s, t, NY), 10);
  tap(s, t, NY, 'meds', true); check('check it again', shown(s, t, NY), 11);
  const s1 = fresh(); days(s1, NY, 2030, 5, 1, 1); tap(s1, localMs(NY, 2030, 5, 1, 21), NY, 'move', false);
  check('un-check the only complete day', shown(s1, localMs(NY, 2030, 5, 1, 21), NY), 0); }
// 4. midnight
{ const s = fresh(); days(s, NY, 2030, 6, 1, 3);
  completeAt(s, localMs(NY, 2030, 6, 4, 23, 59), NY);
  check('complete at 23:59', shown(s, localMs(NY, 2030, 6, 4, 23, 59), NY), 4);
  check('00:01 next day: streak kept, day not done yet', shown(s, localMs(NY, 2030, 6, 5, 0, 1), NY), 4);
  const before = JSON.stringify(s);
  w.actions.mark(ctxAt(s, localMs(NY, 2030, 6, 5, 0, 1), NY), { id: 'water', day: dayNo(NY, localMs(NY, 2030, 6, 4, 23, 59)), value: false });
  check("tap on yesterday's picture after midnight is ignored", JSON.stringify(s), before); }
// 5. daylight-saving changes (New York: 2030-03-10 spring forward, 2030-11-03 fall back)
for (const [label, m, d] of [['spring forward', 3, 8], ['fall back', 11, 1]]) {
  for (const h of [0, 23]) {
    const s = fresh(); days(s, NY, 2030, m, d, 5, h);
    const ds = [0, 1, 2, 3, 4].map(i => dayNo(NY, localMs(NY, 2030, m, d + i, h)));
    check(`DST ${label}, taps at ${h}:00: consecutive day numbers`, ds.every((v, i) => i === 0 || v === ds[i - 1] + 1), true);
    check(`DST ${label}, taps at ${h}:00: streak`, shown(s, localMs(NY, 2030, m, d + 4, h), NY), 5);
  }
}
// 6. time-zone changes
{ const s = fresh(); days(s, NY, 2030, 7, 1, 20);              // 20 days in New York, last on Jul 20
  days(s, 'Europe/Madrid', 2030, 7, 21, 5);                     // fly east, keep going
  check('New York -> Madrid', shown(s, localMs('Europe/Madrid', 2030, 7, 25, 21), 'Europe/Madrid'), 25); }
{ const s = fresh(); days(s, 'Asia/Tokyo', 2030, 8, 1, 10);   // last on Aug 10 in Tokyo
  // eastward over the International Date Line (Asia -> Americas): the local date repeats, Aug 10 again in Los Angeles
  completeAt(s, localMs('America/Los_Angeles', 2030, 8, 10, 20), 'America/Los_Angeles');
  check('Tokyo -> Los Angeles (eastward over the date line, a date repeats): no double count', shown(s, localMs('America/Los_Angeles', 2030, 8, 10, 20), 'America/Los_Angeles'), 10);
  days(s, 'America/Los_Angeles', 2030, 8, 11, 3);
  check('… and the streak continues afterwards', shown(s, localMs('America/Los_Angeles', 2030, 8, 13, 20), 'America/Los_Angeles'), 13); }
{ const s = fresh(); days(s, 'America/Los_Angeles', 2030, 9, 1, 10); // last on Sep 10 in LA (evening)
  // westward over the International Date Line (Americas -> Asia): the local date jumps from Sep 10 to Sep 12
  days(s, 'Asia/Tokyo', 2030, 9, 12, 2);
  check('Los Angeles -> Tokyo (westward over the date line, a date is skipped): streak restarts by the calendar-day rule', shown(s, localMs('Asia/Tokyo', 2030, 9, 13, 21), 'Asia/Tokyo'), 2); }
// 7. upgrade from the v10 state shape (no `run` key)
{ const today = dayNo(NY, localMs(NY, 2030, 10, 15, 9)); const old = { day: today - 1, done: ['water', 'meds', 'move'], days: {} };
  for (let i = 1; i <= 45; i++) old.days[String(today - i)] = 3;
  check('v10 state, 45-day streak, before any tap', shown(old, localMs(NY, 2030, 10, 15, 9), NY), 45);
  completeAt(old, localMs(NY, 2030, 10, 15, 20), NY);
  check('… after completing today', shown(old, localMs(NY, 2030, 10, 15, 20), NY), 46); }

// 8. rollback to v10 for a while, then v10.1 again: a stale `run` must not hide the real streak
{ const today = dayNo(NY, localMs(NY, 2030, 12, 15, 9));
  const s = { day: today - 1, done: ['water', 'meds', 'move'], days: {}, run: { start: today - 40, end: today - 10 } };
  for (let i = 1; i <= 9; i++) s.days[String(today - i)] = 3;   // 9 complete days recorded by v10 after the stale run
  check('stale run after a rollback: streak from history', shown(s, localMs(NY, 2030, 12, 15, 9), NY), 9);
  completeAt(s, localMs(NY, 2030, 12, 15, 20), NY);
  check('… and continues after completing today', shown(s, localMs(NY, 2030, 12, 15, 20), NY), 10); }

const bad = results.filter(r => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}: got ${r.got}, expected ${r.want}`);
console.log(`\n${results.length - bad.length} passed, ${bad.length} failed`);
process.exitCode = bad.length ? 1 : 0;
