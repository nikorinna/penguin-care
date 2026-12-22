#!/usr/bin/env node
// Writes a configuration into a copy of the widget, without touching anything else in it.
//   node tools/configure.mjs examples/en-read-study-write.json [output folder, default build/configured/<name>]
// The JSON file holds { "language": "es" | "en", "activities": [ { "id", "label", "description" } x 3 ] }.
// It then runs tools/check-labels.mjs on the result. Publishing still needs the widget checker (see GETTING-STARTED.md).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkConfig, readConfig } from './check-labels.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const START = '// LANGUAGE: the widget', END = '// ═════════════════════════════════ END · FIN';

export function configure(source, cfg) {
  const i = source.indexOf('const LANGUAGE = '), j = source.indexOf(END);
  if (i < 0 || j < 0 || source.indexOf(START) < 0) throw new Error('configuration block not found in widget.js');
  const head = source.slice(i, source.indexOf('\n', i) + 1);
  const a = source.indexOf('const ACTIVITIES = [', i), b = source.indexOf('];\n', a) + 3;
  if (a < 0 || a > j) throw new Error('ACTIVITIES not found in the configuration block');
  const q = s => JSON.stringify(s);
  const list = 'const ACTIVITIES = [\n' + cfg.activities.map(x => `  { id: ${q(x.id)}, label: ${q(x.label)}, description: ${q(x.description)} },\n`).join('') + '];\n';
  return source.slice(0, i) + `const LANGUAGE = ${q(cfg.language)};\n` + source.slice(i + head.length, a) + list + source.slice(b);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) { console.error('usage: node tools/configure.mjs <config.json> [output folder]'); process.exit(2); }
  const cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
  const out = process.argv[3] || path.join(ROOT, 'build', 'configured', path.basename(file, '.json'));
  const js = configure(fs.readFileSync(path.join(ROOT, 'source/widget/widget.js'), 'utf8'), cfg);
  const back = readConfig(js);
  if (JSON.stringify(back) !== JSON.stringify({ language: cfg.language, activities: cfg.activities.map(({ id, label, description }) => ({ id, label, description })) }))
    throw new Error('the configuration did not round-trip; check quotes and special characters');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'widget.js'), js);
  fs.copyFileSync(path.join(ROOT, 'source/widget/widget.json'), path.join(out, 'widget.json'));
  console.log('wrote ' + path.relative(process.cwd(), out) + '/widget.js and widget.json');
  const r = checkConfig(back);
  console.log(r.report);
  process.exit(r.ok ? 0 : 1);
}
