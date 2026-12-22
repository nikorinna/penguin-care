#!/usr/bin/env node
// Checks the three activities in the CONFIGURATION block before you publish:
//   node tools/check-labels.mjs [widget.js, default source/widget/widget.js]
//   node tools/check-labels.mjs --json examples/en-read-study-write.json
// For every widget size and shape the widget supports, it works out the room each label gets (the same formulas as
// widget.js), measures the label in the widget's font (Roboto SemiBold, tools/label-metrics.json) at the sizes the
// widget may use (13, 12 and 11 sp), and reports:
//   OK        fits everywhere with 2 dp to spare, and at least 3 dp (one word space) between neighbouring labels
//   TIGHT     fits, but two labels come closer than 3 dp somewhere and can read as one word
//   TOO LONG  would be cut somewhere, even at 11 sp
// The final word is the widget checker's, which renders the real widget; this check is a quick, conservative guide.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const METRICS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'label-metrics.json'), 'utf8')).advances;
const SPARE = 2;       // dp a label must leave free in its column at 11 sp, so a slightly wider phone font still fits
const GAP = 3;         // dp between neighbouring labels: about one word space at 13 sp (closer reads as one word)
const SIZES = [13, 12, 11];

export function readConfig(js) {
  const i = js.indexOf('const LANGUAGE = '), j = js.indexOf('// ═════════════════════════════════ END · FIN');
  if (i < 0 || j < 0) throw new Error('configuration block not found');
  return vm.runInNewContext(js.slice(i, j) + '\n({ language: LANGUAGE, activities: ACTIVITIES.map(({ id, label, description }) => ({ id, label, description })) })', {});
}

export function measure(text, sp) {
  let w = 0, unknown = [];
  for (const ch of text) { const a = METRICS[ch]; if (a === undefined) { unknown.push(ch); w += 1.0; } else w += a; }
  return { w: w * sp, unknown };
}

// Room for one label (dp) in every layout, from widget.js render(): [name, W, H, column width]
function columns() {
  const out = [];
  for (let W = 130; W <= 249; W++) {                      // Small and Tall: three equal columns across the inner width
    const E = W < 150 ? 12 : 16;
    out.push(['Small', W, 160, (W - 2 * E) / 3], ['Tall', W, 280, (W - 2 * E) / 3]);
  }
  for (let W = 250; W <= 800; W += 2) {
    out.push(['Large', W, 280, (W - 32) / 3]);
    for (let H = 99; H < 160; H++) {                        // Wide, flat (a phone on its side)
      const E = H < 130 ? 12 : 16, p = Math.max(48, Math.min(H - 2 * E, 80));
      out.push(['Wide (flat)', W, H, (W - 2 * E - p - 8) / 3]);
    }
    for (let H = 160; H < 280; H += 2) {                    // Wide
      const E = 16, p = Math.max(72, Math.min(H - 2 * E, 150, Math.floor(W * 0.4)));
      const room = W - 2 * E - p - 8, fit = W >= 300 ? Math.min(96, Math.floor(W * 0.18), room - 8 - 3 * 36) : 0;
      const iw = fit >= 40 ? fit : 0;
      out.push(['Wide', W, H, (room - (iw ? iw + 8 : 0)) / 3]);
    }
  }
  return out;
}
const COLS = columns();

export function checkConfig(cfg) {
  const lines = [], acts = cfg.activities ?? [];
  let ok = true, tight = false;
  if (acts.length !== 3) { ok = false; lines.push('✗ exactly 3 activities are needed, found ' + acts.length); }
  const ids = acts.map(a => a.id);
  if (new Set(ids).size !== ids.length) { ok = false; lines.push('✗ two activities share an id'); }
  for (const [k, a] of acts.entries()) {
    if (!/^[a-z0-9_-]{1,24}$/.test(a.id ?? '')) { ok = false; lines.push(`✗ activity ${k + 1}: id "${a.id}" must be 1-24 lower-case letters, digits, - or _`); }
    if (!(a.description ?? '').trim()) { ok = false; lines.push(`✗ activity ${k + 1}: description is missing`); }
    if (!(a.label ?? '').trim() || /\n/.test(a.label)) { ok = false; lines.push(`✗ activity ${k + 1}: label must be one line of text`); }
  }
  if (!['es', 'en'].includes(cfg.language)) { ok = false; lines.push('✗ language must be "es" or "en"'); }
  if (!ok) return { ok, verdict: 'INVALID', report: lines.join('\n') };

  // the narrowest column of each layout decides whether a label fits; every column is checked for spacing
  let worstFit = null, worstGap = null;
  for (const [name, W, H, col] of COLS) {
    const avail = col - 2;   // 1 dp padding each side of every label
    const chosen = acts.map(a => { for (const s of SIZES) { const m = measure(a.label, s); if (m.w <= avail) return { s, w: m.w }; } return { s: 11, w: measure(a.label, 11).w }; });
    for (const [k, a] of acts.entries()) {
      const spare = avail - SPARE - measure(a.label, 11).w;
      if (!worstFit || spare < worstFit.spare) worstFit = { spare, name, W, H, label: a.label, k };
    }
    for (let k = 0; k < 2; k++) {
      const g = col - (chosen[k].w + chosen[k + 1].w) / 2;
      if (!worstGap || g < worstGap.g) worstGap = { g, name, W, H, pair: [acts[k].label, acts[k + 1].label] };
    }
  }
  for (const a of acts) {
    const m = measure(a.label, 11);
    lines.push(`  ${JSON.stringify(a.label).padEnd(14)} ${String(a.label.length).padStart(2)} characters, ${m.w.toFixed(1).padStart(5)} dp at 11 sp` + (m.unknown.length ? `  (not measured: ${m.unknown.join(' ')}; counted as wide letters)` : '') + `   id ${a.id}, read aloud as "${a.description}"`);
  }
  if (worstFit.spare < 0) { ok = false; lines.push(`✗ TOO LONG: "${worstFit.label}" needs ${(-worstFit.spare).toFixed(1)} dp more in ${worstFit.name} ${worstFit.W}×${worstFit.H} dp. Use a shorter label (about 6 narrow letters at most).`); }
  else if (worstGap.g < GAP) { tight = true; lines.push(`! TIGHT: "${worstGap.pair[0]}" and "${worstGap.pair[1]}" come ${worstGap.g.toFixed(1)} dp apart in ${worstGap.name} ${worstGap.W}×${worstGap.H} dp (comfortable: ${GAP} dp). They may read as one word.`); }
  lines.push(`  narrowest room: ${worstFit.spare.toFixed(1)} dp beyond the required ${SPARE} dp for "${worstFit.label}" (${worstFit.name} ${worstFit.W}×${worstFit.H}); closest labels: ${worstGap.g.toFixed(1)} dp ("${worstGap.pair[0]}" / "${worstGap.pair[1]}", ${worstGap.name} ${worstGap.W}×${worstGap.H})`);
  const verdict = !ok ? 'TOO LONG' : tight ? 'TIGHT' : 'OK';
  lines.unshift(`${verdict === 'OK' ? '✓' : verdict === 'TIGHT' ? '!' : '✗'} ${verdict}: ${acts.map(a => a.label).join(' · ')}  (language ${cfg.language})`);
  return { ok: verdict === 'OK', verdict, spare: worstFit.spare, gap: worstGap.g, report: lines.join('\n') };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const cfg = a[0] === '--json' ? JSON.parse(fs.readFileSync(a[1], 'utf8'))
    : readConfig(fs.readFileSync(a[0] || path.join(ROOT, 'source/widget/widget.js'), 'utf8'));
  const r = checkConfig(cfg);
  console.log(r.report);
  process.exit(r.ok ? 0 : 1);
}
