// Label check tests: every example passes, known-long labels are refused, and the verdicts agree with what the
// widget runtime's checker reported for the same labels (see TESTING.md § Label limits).
// Usage: node labels.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkConfig, readConfig, measure } from '../../tools/check-labels.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { if (ok) pass++; else { fail++; console.log('FAIL ' + name + (extra ? ': ' + extra : '')); } };
const cfg = (language, labels) => ({ language, activities: labels.map((label, i) => ({ id: 'a' + i, label, description: label })) });

for (const f of fs.readdirSync(path.join(ROOT, 'examples')).filter(f => f.endsWith('.json'))) {
  const r = checkConfig(JSON.parse(fs.readFileSync(path.join(ROOT, 'examples', f), 'utf8')));
  check('example ' + f, r.verdict === 'OK', r.report);
}
check('shipped configuration', checkConfig(readConfig(fs.readFileSync(path.join(ROOT, 'source/widget/widget.js'), 'utf8'))).verdict === 'OK');

// What the widget runtime's checker reported on 2026-12-22 for the same labels. This check is deliberately a little stricter.
const KNOWN = [
  ['es', ['Agua', 'Medic.', 'Actívate'], 'TOO LONG'],   // checker: "Actívate" and "Medic." cut
  ['es', ['Agua', 'Dosis', 'Muévete'], 'TOO LONG'],     // checker: "Muévete" cut
  ['es', ['Agua', 'Medic.', 'Mover'], 'TOO LONG'],      // checker: "Medic." fits by less than 1% in the narrowest Small and Tall
  ['es', ['Agua', 'Medi', 'Mueve'], 'TOO LONG'],        // checker: passes, but "Mueve" keeps only about 0.2 dp in the narrowest Small; this check wants 2
  ['es', ['Agua', 'Medi', 'Activa'], 'OK'],             // checker: passes
  ['es', ['Agua', 'Dosis', 'Mover'], 'OK'],             // checker: passes
  ['en', ['Water', 'Meds', 'Move'], 'OK'],              // checker: passes (the English demo)
  ['es', ['Agua', 'Té', 'Sol'], 'OK'],                  // checker: passes (v10.2)
];
for (const [lang, labels, want] of KNOWN) {
  const r = checkConfig(cfg(lang, labels));
  check(`${labels.join(' · ')} is ${want}`, r.verdict === want, r.verdict + '\n' + r.report);
}
check('a long English label is refused', checkConfig(cfg('en', ['Floss', 'Vitamins', 'Steps'])).verdict === 'TOO LONG');
check('accented letters are measured, not guessed', measure('Café', 11).unknown.length === 0 && measure('Ñuñoa', 11).unknown.length === 0 && measure('Ü', 11).unknown.length === 0);
check('letters outside Latin scripts are flagged', measure('読書', 11).unknown.length === 2);
check('wide letters count more', measure('MMM', 11).w > measure('iii', 11).w * 2);
check('invalid configurations are reported', checkConfig({ language: 'es', activities: [{ id: 'A', label: 'x', description: 'x' }] }).verdict === 'INVALID');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
