// Customization tests: the configuration block, every example in examples/, and what happens when labels or ids change.
// Usage: node custom.test.js [widget.js, default ../widget/widget.js]  (its own configuration is tested too)
// For each configuration it checks, in every widget size: a clean first state, all four penguin stages, the all-done
// state, labels and screen-reader descriptions, the daily rollover and midnight update, streaks and the 15-day history.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const SRC = path.resolve(process.argv[2] || path.join(ROOT, 'source/widget/widget.js'));
const BASE = fs.readFileSync(SRC, 'utf8');

// ---- a sandbox that records drawn text and screen-reader descriptions
function load(js) {
  const texts = [], descs = [];
  const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), apply: () => any });
  const mod = new Proxy(function () {}, { get: (t, k) => (k === 'semantics' ? o => { descs.push(o.contentDescription); return mod; } : k === Symbol.toPrimitive ? () => 0 : mod), apply: () => mod });
  const sb = {};
  for (const n of ['Arrangement','Alignment','FontWeight','TextAlign','TextAutoSize','TextOverflow','RoundedCornerShape','CircleShape','CornerRadius','Offset','Size','ContentScale','Stroke','StrokeCap','Spacer','Icon','Path','MaterialTheme','Image','LazyColumn','Button','FilledIconButton','TextButton','IconButton']) sb[n] = any;
  Object.assign(sb, { Modifier: mod, ColorProvider: (a) => a, Surface: (a, c) => c, Box: () => any, Column: () => any, Row: () => any, action: () => any, console,
    Canvas: (m, o, fn) => { fn({ drawPath() {}, drawRect() {}, drawRoundRect() {}, drawCircle() {}, drawOval() {}, translate(x, y, f) { f && f(); } }); return any; },
    Text: (...a) => { texts.push(a[0]); return any; } });
  vm.createContext(sb); vm.runInContext(js, sb);
  return { w: sb.widget, texts, descs };
}
const withConfig = cfg => {
  const i = BASE.indexOf('const LANGUAGE = '), a = BASE.indexOf('const ACTIVITIES = [', i), b = BASE.indexOf('];\n', a) + 3;
  const q = JSON.stringify;
  return BASE.slice(0, i) + `const LANGUAGE = ${q(cfg.language)};\n` + BASE.slice(BASE.indexOf('\n', i) + 1, a)
    + 'const ACTIVITIES = [\n' + cfg.activities.map(x => `  { id: ${q(x.id)}, label: ${q(x.label)}, description: ${q(x.description)} },\n`).join('') + '];\n' + BASE.slice(b);
};

// ---- time helpers (a fixed zone, so the test is the same everywhere)
const TZ = 'America/Chicago', DAY = 86400000;
process.env.TZ = TZ; // timeline() uses the phone's own clock zone, which is the widget's zone on a real phone
const dayNo = ms => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(ms)).map(x => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day) / DAY; };
const at = (d, h, m = 0) => { let t = d * DAY + (h + 6) * 3600e3 + m * 60e3; while (dayNo(t) > d) t -= 3600e3; while (dayNo(t) < d) t += 3600e3; return t; };
const START = dayNo(Date.UTC(2031, 2, 2, 18));
const SIZES = [['small', 179, 204], ['small', 130, 160], ['wide', 374, 204], ['wide', 250, 160], ['wide', 340, 180], ['wide', 374, 99], ['tall', 179, 419], ['tall', 130, 280], ['large', 374, 419], ['large', 250, 280]];
const ctx = (state, now, [size, width, height] = SIZES[0]) => ({ state, now, timeZone: TZ, size, width, height, fontScale: 1, locale: 'es', units: { hours: 24 }, process: 'widget' });
const WORDS = {
  es: { stages: ['Durmiendo', 'Caña lista', 'Pescando', 'Pescadito de hoy'], all: '¡Pesca lograda!', count: n => n + ' de 3', streak: s => s === 0 ? 'Racha 0 días' : 'Racha ' + s + (s === 1 ? ' día' : ' días'), done: ', hecho', pending: ', pendiente', hist: k => k + ' de 15 días completos' },
  en: { stages: ['Sleeping', 'Ready to fish', 'Fishing', "Today's catch"], all: 'Catch of the day!', count: n => n + ' of 3', streak: s => s + '-day streak', done: ', done', pending: ', not done', hist: k => k + ' of 15 days complete' },
};

let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { if (ok) pass++; else { fail++; console.log('FAIL ' + name + (extra ? ': ' + extra : '')); } };
const render = (V, s, now, sz) => { V.texts.length = 0; V.descs.length = 0; V.w.render(ctx(JSON.parse(JSON.stringify(s)), now, sz)); return { texts: [...V.texts], descs: [...V.descs] }; };
const tap = (V, s, now, id, value = true) => V.w.actions.mark(ctx(s, now), { id, day: dayNo(now), value });

function testConfig(name, cfg) {
  const V = load(withConfig(cfg)), Wd = WORDS[cfg.language], ids = cfg.activities.map(a => a.id);
  const s = JSON.parse(JSON.stringify(V.w.initialState));
  check(`${name}: clean first state`, JSON.stringify(s) === JSON.stringify({ day: null, done: [], days: {}, marks: {}, run: null }));
  // day 1: all four stages, in every size
  for (let n = 0; n <= 3; n++) {
    const now = at(START, 9 + n);
    if (n) tap(V, s, now, ids[n - 1]);
    for (const sz of SIZES) {
      const r = render(V, s, now, sz), tag = `${name}: ${n}/3 ${sz.join(' ')}`;
      check(tag + ' headline', r.texts.includes(n === 3 ? Wd.all : Wd.count(n)), r.texts.slice(0, 3).join(' | '));
      if (!(sz[0] === 'small' || (sz[0] === 'wide' && sz[2] < 160))) check(tag + ' stage', r.texts.includes(Wd.stages[n]));
      for (const a of cfg.activities) {
        check(tag + ' label ' + a.label, r.texts.includes(a.label));
        const on = ids.indexOf(a.id) < n;
        check(tag + ' description ' + a.id, r.descs.includes(a.description + (on ? Wd.done : Wd.pending)), r.descs.join(' | '));
      }
      if (sz[0] === 'tall' || sz[0] === 'large') check(tag + ' streak line', r.texts.includes(Wd.streak(n === 3 ? 1 : 0)));
    }
  }
  check(`${name}: day 1 stored`, s.days[String(START)] === 3 && s.marks[String(START)] === 7 && s.done.length === 3);
  // midnight: the timeline asks for a redraw one second after local midnight, and that picture starts the new day
  const late = at(START, 23, 30), tl = V.w.timeline(ctx(s, late));
  check(`${name}: midnight update scheduled`, tl.length === 1 && tl[0].at > late && dayNo(tl[0].at) === START + 1 && dayNo(tl[0].at - 2000) === START);
  const r0 = render(V, s, at(START + 1, 0, 1), ['large', 374, 419]);
  check(`${name}: rollover resets to 0 and keeps the streak and history`, r0.texts.includes(Wd.count(0)) && r0.texts.includes(Wd.stages[0]) && r0.texts.includes(Wd.streak(1)) && r0.descs.includes(Wd.hist(1)), r0.texts.join(' | '));
  // a tap on yesterday's picture after midnight does nothing
  const before = JSON.stringify(s); V.w.actions.mark(ctx(s, at(START + 1, 0, 2)), { id: ids[0], day: START, value: false });
  check(`${name}: stale tap after midnight ignored`, JSON.stringify(s) === before);
  // five complete days, then a missed day
  for (let d = 1; d <= 4; d++) ids.forEach((id, k) => tap(V, s, at(START + d, 8 + k), id));
  const r5 = render(V, s, at(START + 4, 20), ['tall', 179, 419]);
  check(`${name}: 5-day streak`, r5.texts.includes(Wd.streak(5)) && r5.descs.includes(Wd.hist(5)), r5.texts.join(' | '));
  const r7 = render(V, s, at(START + 6, 9), ['tall', 179, 419]);
  check(`${name}: missed day ends the streak, history kept`, r7.texts.includes(Wd.streak(0)) && r7.descs.includes(Wd.hist(5)));
  // un-tick
  tap(V, s, at(START + 6, 10), ids[1]); tap(V, s, at(START + 6, 11), ids[1], false);
  check(`${name}: un-tick`, s.days[String(START + 6)] === 0 && s.done.length === 0);
  return s;
}

// the configuration inside the widget under test (yours, if you pass your own widget.js)
const own = vm.runInNewContext(BASE.slice(BASE.indexOf('const LANGUAGE = '), BASE.indexOf('// ═════════════════════════════════ END · FIN')) + '\n({ language: LANGUAGE, activities: ACTIVITIES.map(({ id, label, description }) => ({ id, label, description })) })', {});
testConfig('this widget (' + own.activities.map(a => a.label).join(' · ') + ')', own);
const examples = fs.readdirSync(path.join(ROOT, 'examples')).filter(f => f.endsWith('.json')).sort();
for (const f of examples) testConfig(f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(ROOT, 'examples', f), 'utf8')));
testConfig('long ids and accents', { language: 'es', activities: [{ id: 'a_1', label: 'Ñu', description: 'Señal Ñ' }, { id: 'paso-2', label: 'Úl', description: 'Último' }, { id: 'x'.repeat(24), label: 'Çà', description: 'Çà et là' }] });

// ---- changing the configuration on a state that already has records
{
  const A = { language: 'es', activities: [{ id: 'agua', label: 'Agua', description: 'Hidratación' }, { id: 'medi', label: 'Medi', description: 'Medicación' }, { id: 'activa', label: 'Activa', description: 'Actividad física' }] };
  const VA = load(withConfig(A)), s = JSON.parse(JSON.stringify(VA.w.initialState));
  for (let d = 0; d < 3; d++) A.activities.forEach((a, k) => tap(VA, s, at(START + d, 8 + k), a.id));
  tap(VA, s, at(START + 3, 8), 'agua'); tap(VA, s, at(START + 3, 9), 'medi');
  // labels, descriptions and language change; ids stay: everything is kept
  const B = { language: 'en', activities: [{ id: 'agua', label: 'Water', description: 'Water' }, { id: 'medi', label: 'Meds', description: 'Medication' }, { id: 'activa', label: 'Move', description: 'Physical activity' }] };
  const VB = load(withConfig(B)), rb = render(VB, s, at(START + 3, 10), ['large', 374, 419]);
  check('same ids, new labels: today and streak kept', rb.texts.includes('2 of 3') && rb.texts.includes('3-day streak') && rb.descs.includes('Water, done') && rb.descs.includes('Physical activity, not done'), rb.texts.join(' | '));
  // one id changes: only that activity's tick for today is lost; past days and the streak stay
  const C = { language: 'es', activities: [A.activities[0], { id: 'pastillas', label: 'Medi', description: 'Medicación' }, A.activities[2]] };
  const VC = load(withConfig(C)), sc = JSON.parse(JSON.stringify(s)), rc = render(VC, sc, at(START + 3, 10), ['large', 374, 419]);
  check('changed id: that tick is cleared, the streak stays', rc.texts.includes('1 de 3') && rc.texts.includes('Racha 3 días') && rc.descs.includes('Medicación, pendiente'), rc.texts.join(' | '));
  // the old id can no longer complete a day (v10.2 would have counted it): 2 real ticks + the stale one must not make 3
  tap(VC, sc, at(START + 3, 11), 'activa');
  check('changed id: a stale id never completes the day', sc.days[String(START + 3)] === 2 && !sc.done.includes('medi'), JSON.stringify(sc.done));
  tap(VC, sc, at(START + 3, 12), 'pastillas');
  check('changed id: ticking the new id completes the day', sc.days[String(START + 3)] === 3 && VC.w.render && render(VC, sc, at(START + 3, 13), ['tall', 179, 419]).texts.includes('Racha 4 días'));
}

// ---- configurations the widget must refuse, with a clear message
const bad = [
  ['two activities', { language: 'es', activities: [{ id: 'a', label: 'A', description: 'A' }, { id: 'b', label: 'B', description: 'B' }] }, 'exactly 3'],
  ['four activities', { language: 'es', activities: ['a', 'b', 'c', 'd'].map(x => ({ id: x, label: x, description: x })) }, 'exactly 3'],
  ['repeated id', { language: 'es', activities: [{ id: 'a', label: 'A', description: 'A' }, { id: 'a', label: 'B', description: 'B' }, { id: 'c', label: 'C', description: 'C' }] }, 'different'],
  ['upper-case id', { language: 'es', activities: [{ id: 'Agua', label: 'A', description: 'A' }, { id: 'b', label: 'B', description: 'B' }, { id: 'c', label: 'C', description: 'C' }] }, 'id must be'],
  ['empty label', { language: 'es', activities: [{ id: 'a', label: ' ', description: 'A' }, { id: 'b', label: 'B', description: 'B' }, { id: 'c', label: 'C', description: 'C' }] }, 'label'],
  ['missing description', { language: 'es', activities: [{ id: 'a', label: 'A', description: '' }, { id: 'b', label: 'B', description: 'B' }, { id: 'c', label: 'C', description: 'C' }] }, 'description'],
  ['unknown language', { language: 'fr', activities: [{ id: 'a', label: 'A', description: 'A' }, { id: 'b', label: 'B', description: 'B' }, { id: 'c', label: 'C', description: 'C' }] }, 'LANGUAGE'],
];
for (const [name, cfg, want] of bad) {
  let msg = ''; try { load(withConfig(cfg)); } catch (e) { msg = String(e.message); }
  check('refuses ' + name, msg.includes('Penguin Care CONFIGURATION') && msg.includes(want), msg || 'loaded without error');
}

console.log(`\n${pass} passed, ${fail} failed (${examples.length + 2} configurations, ${SIZES.length} sizes each)`);
process.exit(fail ? 1 : 0);
