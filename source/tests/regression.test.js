// Regression tests: rollback to v10 and upgrade again, and the local date moving backwards.
// Usage: node regression.test.js <candidate widget.js> <v10 widget.js>
// One state object is shared by both versions, as it would be on the phone.
const { load } = require('./loader.js');
const NEW = load(process.argv[2]), OLD = load(process.argv[3]);
const ITEMS = ['agua', 'te', 'sol'];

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
const ctxAt = (state, now, timeZone) => ({ state, now, timeZone, size: 'tall', width: 179, height: 419, fontScale: 1, locale: 'es-ES', units: {} });
const tap = (V, s, now, zone, id, value = true) => V.w.actions.mark(ctxAt(s, now, zone), { id, day: dayNo(zone, now), value });
const complete = (V, s, now, zone, ids = ITEMS) => ids.forEach(id => tap(V, s, now, zone, id));
function view(V, s, now, zone) {          // what the widget draws: headline and streak
  V.texts.length = 0; V.w.render(ctxAt(JSON.parse(JSON.stringify(s)), now, zone));
  const hero = V.texts.find(x => x === '¡Pesca lograda!' || / de 3$/.test(x));
  const streak = +V.texts.find(x => /^Racha /.test(x)).match(/\d+/)[0];
  return { hero, streak, n: hero === '¡Pesca lograda!' ? 3 : +hero[0] };
}
const NY = 'America/New_York', at = (d, h = 20) => localMs(NY, 2031, 1, d, h);   // January 2031, day d
const fresh = () => JSON.parse(JSON.stringify(NEW.w.initialState));
const results = [];
const check = (name, got, want) => results.push({ name, got, want, ok: JSON.stringify(got) === JSON.stringify(want) });
const daysOf = (V, s, from, n) => { for (let d = from; d < from + n; d++) complete(V, s, at(d), NY); };

// R1. five days in v10.1, back to v10, un-check one item on day 5, then v10.1 again
{ const s = fresh(); daysOf(NEW, s, 1, 5);
  tap(OLD, s, at(5, 21), NY, 'te', false);
  check('R1 rollback, un-check on day 5, upgrade: streak', view(NEW, s, at(5, 22), NY).streak, 4);
  check('R1 … headline', view(NEW, s, at(5, 22), NY).hero, '2 de 3'); }
// R2. five days in v10.1, back to v10, complete day 6, then v10.1 again
{ const s = fresh(); daysOf(NEW, s, 1, 5); daysOf(OLD, s, 6, 1);
  check('R2 rollback, complete day 6, upgrade: streak', view(NEW, s, at(6, 22), NY).streak, 6);
  complete(NEW, s, at(7), NY);
  check('R2 … and day 7 in v10.1', view(NEW, s, at(7, 22), NY).streak, 7); }
// R3. same with a 65-day streak (older days already pruned from the 60-day history)
{ const s = fresh(); daysOf(NEW, s, 1, 65); daysOf(OLD, s, 66, 1);
  check('R3 65 days, rollback, complete day 66, upgrade: streak', view(NEW, s, at(66, 22), NY).streak, 66);
  complete(NEW, s, at(67), NY);
  check('R3 … and day 67 in v10.1', view(NEW, s, at(67, 22), NY).streak, 67); }
// R3b. 65 days, rollback, v10 un-checks day 65, upgrade
{ const s = fresh(); daysOf(NEW, s, 1, 65); tap(OLD, s, at(65, 21), NY, 'agua', false);
  check('R3b 65 days, rollback, un-check day 65, upgrade: streak', view(NEW, s, at(65, 22), NY).streak, 64); }
// R3c. rollback long enough to miss a day, then upgrade
{ const s = fresh(); daysOf(NEW, s, 1, 10); daysOf(OLD, s, 12, 3);
  check('R3c rollback with a missed day, upgrade: streak', view(NEW, s, at(14, 22), NY).streak, 3); }

// R4. local date moves backwards (eastward over the date line: Tokyo -> Honolulu repeats a date)
const TK = 'Asia/Tokyo', HN = 'Pacific/Honolulu';
{ const s = fresh();
  complete(NEW, s, localMs(TK, 2031, 3, 1, 20), TK);                      // Mar 1 complete
  complete(NEW, s, localMs(TK, 2031, 3, 2, 8), TK, ['agua']);             // Mar 2: 1 item, in the morning in Tokyo
  // fly to Honolulu: it is Mar 1 again there
  const back = localMs(HN, 2031, 3, 1, 18);
  check('R4 back on Mar 1: still shown as complete', view(NEW, s, back, HN).hero, '¡Pesca lograda!');
  check('R4 back on Mar 1: Mar 2 record kept', s.days[String(dayNo(TK, localMs(TK, 2031, 3, 2, 8)))], 1);
  tap(NEW, s, back, HN, 'sol', false);                                     // un-check one item on Mar 1
  check('R4 un-check on Mar 1: Mar 1 now 2', s.days[String(dayNo(HN, back))], 2);
  check('R4 … Mar 2 record still 1', s.days[String(dayNo(TK, localMs(TK, 2031, 3, 2, 8)))], 1);
  // the date moves forward to Mar 2 again: the item checked in Tokyo must still be there
  const fwd = localMs(HN, 2031, 3, 2, 9);
  check('R4 forward to Mar 2: headline', view(NEW, s, fwd, HN).hero, '1 de 3');
  tap(NEW, s, fwd, HN, 'te');
  check('R4 add an item on Mar 2: count is 2, not 1', s.days[String(dayNo(HN, fwd))], 2);
  check('R4 streak consistent with history (Mar 1 incomplete)', view(NEW, s, fwd, HN).streak, 0); }
// R5. date moves back to a day with a partial record
{ const s = fresh();
  complete(NEW, s, localMs(TK, 2031, 4, 1, 20), TK, ['agua', 'te']);       // Apr 1: 2 items
  complete(NEW, s, localMs(TK, 2031, 4, 2, 8), TK);                       // Apr 2: complete
  const back = localMs(HN, 2031, 4, 1, 18);
  check('R5 back on Apr 1: shows 2 de 3', view(NEW, s, back, HN).hero, '2 de 3');
  tap(NEW, s, back, HN, 'sol');
  check('R5 completing Apr 1 keeps both earlier items (3, not 1)', s.days[String(dayNo(HN, back))], 3);
  check('R5 Apr 2 record untouched', s.days[String(dayNo(TK, localMs(TK, 2031, 4, 2, 8)))], 3);
  check('R5 streak back on Apr 1', view(NEW, s, back, HN).streak, 1);
  check('R5 streak on Apr 2 again', view(NEW, s, localMs(HN, 2031, 4, 2, 12), HN).streak, 2); }
// R6. back to a day whose partial record was written by v10 (which items is unknown): never lowered
{ const s = fresh();
  complete(OLD, s, localMs(TK, 2031, 5, 1, 20), TK, ['agua', 'te']);       // v10 records May 1: 2 items
  complete(NEW, s, localMs(TK, 2031, 5, 2, 8), TK, ['sol']);              // v10.1 on May 2
  const back = localMs(HN, 2031, 5, 1, 18);
  check('R6 back on May 1 (v10 record): headline shows the recorded count', view(NEW, s, back, HN).hero, '2 de 3');
  tap(NEW, s, back, HN, 'sol');
  check('R6 a tap does not change a record it cannot reconstruct', s.days[String(dayNo(HN, back))], 2); }
// R8. audit sequence: v10 records 2 items on a day; v10.1 records the next day; the date moves back;
// marking and un-marking on the v10 day must not guess which items, nor change its stored count
{ const s = fresh();
  complete(OLD, s, localMs(TK, 2031, 6, 1, 20), TK, ['agua', 'te']);       // v10: Jun 1, 2 items
  complete(NEW, s, localMs(TK, 2031, 6, 2, 8), TK, ['sol']);              // v10.1: Jun 2, 1 item
  const back = localMs(HN, 2031, 6, 1, 18), day1 = String(dayNo(HN, back)), day2 = String(dayNo(TK, localMs(TK, 2031, 6, 2, 8)));
  const before = JSON.stringify({ d: s.days[day1], m: (s.marks ?? {})[day1] });
  check('R8 back on the v10 day: shows 2 de 3', view(NEW, s, back, HN).hero, '2 de 3');
  tap(NEW, s, back, HN, 'sol', true);
  check('R8 mark an item: still 2 de 3', view(NEW, s, back, HN).hero, '2 de 3');
  check('R8 mark an item: stored record unchanged', JSON.stringify({ d: s.days[day1], m: (s.marks ?? {})[day1] }), before);
  tap(NEW, s, back, HN, 'sol', false);
  check('R8 un-mark it: still 2 de 3', view(NEW, s, back, HN).hero, '2 de 3');
  check('R8 un-mark it: stored count still 2', s.days[day1], 2);
  tap(NEW, s, back, HN, 'agua', false);
  check('R8 un-mark an item that may have been checked: count still 2', s.days[day1], 2);
  check('R8 Jun 2 record untouched', [s.days[day2], (s.marks ?? {})[day2]], [1, 4]);
  check('R8 forward to Jun 2 again: shows 1 de 3', view(NEW, s, localMs(HN, 2031, 6, 2, 9), HN).hero, '1 de 3'); }

// R9. documented limitation: during a rollback, v10 swaps WHICH items are checked on a day but keeps the count.
// v10.1 can't detect the swap in its per-day item record. Counts, history and streak stay correct; only the
// identities shown when that day is revisited after the local date moves backwards can be stale.
{ const s = fresh();
  complete(NEW, s, localMs(TK, 2031, 7, 1, 20), TK, ['agua', 'te']);       // v10.1: Jul 1 = agua + te
  tap(OLD, s, localMs(TK, 2031, 7, 1, 21), TK, 'te', false);               // rollback to v10, same day:
  tap(OLD, s, localMs(TK, 2031, 7, 1, 21), TK, 'sol', true);               //   te -> sol, count still 2
  complete(NEW, s, localMs(TK, 2031, 7, 2, 8), TK, ['agua']);             // v10.1 again on Jul 2
  const back = localMs(HN, 2031, 7, 1, 18), d1 = String(dayNo(HN, back));
  check('R9 limitation: count on the swapped day stays correct', [view(NEW, s, back, HN).hero, s.days[d1]], ['2 de 3', 2]);
  check('R9 limitation (documented): the stale item record is not detected', (s.marks ?? {})[d1], 3); }

// R7. storage stays bounded
{ const s = fresh(); daysOf(NEW, s, 1, 200);
  check('R7 200 days: history entries', Object.keys(s.days).length <= 60, true);
  check('R7 200 days: per-day item record entries', Object.keys(s.marks ?? {}).length <= 60, true);
  check('R7 200 days: streak', view(NEW, s, at(200, 22), NY).streak, 200);
  check('R7 200 days: state under 2 KB', JSON.stringify(s).length < 2048, true); }

const bad = results.filter(r => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}: got ${JSON.stringify(r.got)}, expected ${JSON.stringify(r.want)}`);
console.log(`\n${results.length - bad.length} passed, ${bad.length} failed`);
process.exitCode = bad.length ? 1 : 0;
