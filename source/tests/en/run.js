const { w, texts } = require('./harness.js');
const assert = require('assert');
const now = Date.UTC(2026, 11, 19, 1, 55);       // 18 dic 2026, 20:55 en Nueva York (UTC-5)
const TODAY = Math.floor((now - 5 * 3600000) / 86400000);
const items = ['water', 'meds', 'move'];
let state = w.initialState;
state = JSON.parse(JSON.stringify(state));
const ctxOf = (st, size = 'small', W = 179, H = 204) => ({ state: st, now, timeZone: 'America/New_York', size, width: W, height: H, fontScale: 1, locale: 'es-ES', units: {} });
const sizes = [['small',179,204],['wide',374,204],['wide',374,120],['tall',179,419],['large',374,419]];
let report = [];
// 8 combinations of the 3 independent buttons, pressed in order
for (let mask = 0; mask < 8; mask++) {
  let st = JSON.parse(JSON.stringify(w.initialState));
  items.forEach((id, i) => { if (mask & (1 << i)) w.actions.mark({ state: st, now, timeZone: 'America/New_York' }, { id, day: TODAY, value: true }); });
  const want = [0,1,2].filter(i => mask & (1 << i)).length;
  assert.strictEqual(st.done.length, want, 'done count mask ' + mask);
  if (want) assert.strictEqual(st.days[String(TODAY)], want, 'days count mask ' + mask);
  // toggle one off: independence
  if (want) { const id = items.find((_, i) => mask & (1 << i)); w.actions.mark({ state: st, now, timeZone: 'America/New_York' }, { id, day: TODAY, value: false }); assert.strictEqual(st.done.length, want - 1); }
  // render every size with this state
  texts.length = 0;
  for (const [sz, W, H] of sizes) { w.render(ctxOf(JSON.parse(JSON.stringify(st)), sz, W, H)); }
  // the headline is read from what the widget actually drew, not hard-coded
  // the headline is read from what the widget drew; the render above runs after one item was un-checked
  const shownN = st.done.length, hero = texts.find(x => x === 'Catch of the day!' || / of 3$/.test(x));
  assert.strictEqual(hero, shownN === 3 ? 'Catch of the day!' : shownN + ' of 3', 'headline mask ' + mask);
  // and once more with all of the mask checked
  const full = JSON.parse(JSON.stringify(w.initialState));
  items.forEach((id, i) => { if (mask & (1 << i)) w.actions.mark({ state: full, now, timeZone: 'America/New_York' }, { id, day: TODAY, value: true }); });
  texts.length = 0; w.render(ctxOf(full, 'large', 374, 419));
  const heroFull = texts.find(x => x === 'Catch of the day!' || / of 3$/.test(x));
  assert.strictEqual(heroFull, want === 3 ? 'Catch of the day!' : want + ' of 3', 'headline full mask ' + mask);
  report.push(`mask ${mask}: checked ${want} -> "${heroFull}"; after un-checking one -> "${hero}" ok`);
}
// records preserved: existing history (previous days) survives, today is updated, 60-day pruning kept
let hist = {}; for (let d = TODAY - 59; d < TODAY; d++) hist[String(d)] = (d % 4);
let st = { day: TODAY - 1, done: ['water'], days: { ...hist } };
w.actions.mark({ state: st, now, timeZone: 'America/New_York' }, { id: 'meds', day: TODAY, value: true });
const before = Object.keys(hist).length;
for (const k of Object.keys(hist)) assert.strictEqual(st.days[k], hist[k], 'history kept ' + k);
assert.strictEqual(st.days[String(TODAY)], 1);
assert.ok(Object.keys(st.days).every(k => +k > TODAY - 60));
report.push(`history: ${before} previous days kept, today updated, pruning to 60 days ok`);
// streak uses the same rule as before
report.push('streak: see streak.test.js');
console.log(report.join('\n'));
