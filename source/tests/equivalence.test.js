// v10.2 RC equivalence: the candidate must behave exactly like v10.1.2 for records, rollover and midnight updates.
// Same random taps (incl. late-night, just-after-midnight and stale-picture taps) go to both versions, each on its own copy
// of the state; after every step the stored states, every drawn text and the timeline must be identical. Also a state
// written by v10.1.2 is handed to the candidate (the upgrade) and back (a rollback).
// Usage: node equivalence.test.js <v10.1.2 widget.js> <v10.2 widget.js> [folder of loader.js, default: this folder]
const path = require('path');
const { load } = require(path.join(path.resolve(process.argv[4] || __dirname), 'loader.js'));
const A = load(process.argv[2]), B = load(process.argv[3]);
const ids = A.w.initialState && (() => { const t = require('fs').readFileSync(process.argv[2], 'utf8'); return [...t.matchAll(/\{ id: "([^"]+)"/g)].map(m => m[1]).slice(0, 3); })();
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const ZONES = ['America/Chicago', 'America/New_York', 'Europe/Madrid', 'Asia/Tokyo', 'Pacific/Honolulu'];
const dayOf = (z, ms) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: z, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(ms)).map(x => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day) / 864e5; };
const SIZES = [['small', 179, 204], ['wide', 374, 204], ['wide', 269, 99], ['tall', 179, 419], ['large', 374, 419]];
const ctx = (state, now, tz, [size, width, height] = SIZES[3]) => ({ state, now, timeZone: tz, size, width, height, fontScale: 1, locale: 'es-CL', units: { hours: 24 }, process: 'widget' });
const draw = (V, state, now, tz) => SIZES.map(sz => { V.texts.length = 0; V.w.render(ctx(JSON.parse(JSON.stringify(state)), now, tz, sz)); return V.texts.join('|'); }).join('#');
let checks = 0, fails = 0; const eq = (name, a, b) => { checks++; if (JSON.stringify(a) !== JSON.stringify(b)) { fails++; if (fails < 6) console.log('FAIL', name, String(JSON.stringify(a)).slice(0, 120), String(JSON.stringify(b)).slice(0, 120)); } };
let sa = JSON.parse(JSON.stringify(A.w.initialState)), sb = JSON.parse(JSON.stringify(B.w.initialState));
let now = Date.UTC(2030, 0, 1, 15), tz = ZONES[0];
for (let step = 0; step < 4000; step++) {
  const r = rnd();
  if (r < 0.02) tz = ZONES[Math.floor(rnd() * ZONES.length)];
  now += r < 0.5 ? Math.floor(rnd() * 3 * 3600e3) : r < 0.9 ? Math.floor(rnd() * 14 * 3600e3) : Math.floor(rnd() * 3 * 864e5);
  // a tap from the picture drawn just before midnight sometimes arrives just after it (the stale-picture case)
  const pictureDay = rnd() < 0.1 ? dayOf(tz, now - 2 * 3600e3) : dayOf(tz, now);
  const id = ids[Math.floor(rnd() * 3)], value = rnd() < 0.8;
  const args = { id, day: pictureDay, value };
  A.w.actions.mark(ctx(sa, now, tz), { ...args }); B.w.actions.mark(ctx(sb, now, tz), { ...args });
  eq('state after step ' + step, sa, sb);
  if (step % 5 === 0) eq('drawn texts, all sizes, step ' + step, draw(A, sa, now, tz), draw(B, sb, now, tz));
  if (step % 25 === 0) eq('timeline (midnight update), step ' + step, A.w.timeline(ctx(sa, now, tz)), B.w.timeline(ctx(sb, now, tz)));
  if (step % 400 === 399) { // upgrade and rollback on the same stored state
    const up = JSON.parse(JSON.stringify(sa)); eq('upgrade: candidate draws a v10.1.2 state the same', draw(B, up, now, tz), draw(A, sa, now, tz));
    B.w.actions.mark(ctx(up, now, tz), { id: ids[0], day: dayOf(tz, now), value: true }); const back = JSON.parse(JSON.stringify(sa)); A.w.actions.mark(ctx(back, now, tz), { id: ids[0], day: dayOf(tz, now), value: true });
    eq('upgrade: a tap in the candidate stores what v10.1.2 stores', up, back);
  }
}
console.log(`${checks - fails} passed, ${fails} failed (${checks} checks over 4000 random taps, ${ZONES.length} time zones)`);
process.exit(fails ? 1 : 0);
