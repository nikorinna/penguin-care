"""Builds v10.3, the customizable edition, from stable v10.2, byte for byte. Written for this package (not part of the widget).

    python3 tools/build_customizable.py          # writes build/customizable/widget.js
    python3 tools/build_customizable.py --check  # also compares it with source/widget/widget.js

Changes from v10.2 (source/history/v10.2/widget.js), and nothing else:
1. One CONFIGURATION block at the top: LANGUAGE ("es" or "en") and ACTIVITIES (id, label, description), checked on load.
2. The widget's own words come from a table for each language (the v10.2 Spanish words and the v10.2 English demo's words).
3. The Wide layout uses the English demo's approved adjustment for both languages (igloo 18% of the width, 1 dp padding
   beside each label), and the igloo gets smaller, or is left out, where it would leave each label less than 36 dp.
4. A tick only counts activities that are in the configuration, so a renamed id can never make a day look complete.
Artwork, colours, sizes, state, actions and the midnight update are unchanged."""
import os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'source', 'history', 'v10.2', 'widget.js')

HEADER_OLD = "// Pingu Care: tres hábitos al día con un pingüino pixel art (sprites de 96 x 96, cara a 192; v10.2: contorno refinado), racha, iglú y 15 días.\n"
HEADER_NEW = """// Penguin Care v10.3 RC1, customizable edition (originally Pingu Care): three daily activities of your choice, a pixel-art penguin
// that goes fishing as you tick them, an igloo that lights up when all three are done, a streak and 15 days of history.
// Artwork and behaviour are those of stable v10.2 (sprites 96 x 96, face 192, refined contour). See GETTING-STARTED.md.
"""

ITEMS_OLD = """const ITEMS = [
  { id: "agua", name: "Agua", short: "Agua" },
  { id: "te", name: "Té", short: "Té" },
  { id: "sol", name: "Sol", short: "Sol" },
];
"""
CONFIG = """
// ═══════════════════════════ CONFIGURATION · CONFIGURACIÓN ═══════════════════════════
// This block is the only part you need to change. / Este bloque es lo único que hace falta cambiar.
//
// LANGUAGE: the widget's own words. "es" = Spanish (Durmiendo, Racha…), "en" = English (Sleeping, streak…).
const LANGUAGE = "es";
//
// ACTIVITIES: exactly three, in the order shown on the widget.
//   id           Saved with your records. Lower-case letters, digits, "-" or "_" (1 to 24). Choose it once and keep it:
//                changing an id clears that activity's tick for the current day only; past days stay as they are.
//   label        Shown under its button. Keep it short: run `node tools/check-labels.mjs` to test every widget size.
//   description  Read aloud by screen readers (TalkBack) in place of the label.
const ACTIVITIES = [
  { id: "agua", label: "Agua", description: "Hidratación" },
  { id: "medi", label: "Medi", description: "Medicación" },
  { id: "activa", label: "Activa", description: "Actividad física" },
];
// ═════════════════════════════════ END · FIN ═════════════════════════════════════════

const CONFIG_ERRORS = [
  ACTIVITIES.length !== 3 && "ACTIVITIES must list exactly 3 activities",
  new Set(ACTIVITIES.map(a => a.id)).size !== ACTIVITIES.length && "each id must be different",
  ...ACTIVITIES.map((a, i) => !/^[a-z0-9_-]{1,24}$/.test(a.id ?? "") && `activity ${i + 1}: id must be 1-24 lower-case letters, digits, - or _`),
  ...ACTIVITIES.map((a, i) => !(typeof a.label === "string" && a.label.trim() && !/\\n/.test(a.label)) && `activity ${i + 1}: label must be one line of text`),
  ...ACTIVITIES.map((a, i) => !(typeof a.description === "string" && a.description.trim()) && `activity ${i + 1}: description is missing`),
  !["es", "en"].includes(LANGUAGE) && 'LANGUAGE must be "es" or "en"',
].filter(Boolean);
if (CONFIG_ERRORS.length) throw new Error("Penguin Care CONFIGURATION: " + CONFIG_ERRORS.join("; "));
const ITEMS = ACTIVITIES.map(a => ({ id: a.id, name: a.description, short: a.label }));
// The widget's own words in each language (not part of the configuration).
const WORDS = {
  es: {
    stages: ["Durmiendo", "Caña lista", "Pescando", "Pescadito de hoy"], allDone: "¡Pesca lograda!", count: n => n + " de 3",
    streak: s => s === 0 ? "Racha 0 días" : "Racha " + s + (s === 1 ? " día" : " días"), last15: "Últimos 15 días",
    done: ", hecho", pending: ", pendiente", bar: n => n + " de 3 hechos", history: k => k + " de 15 días completos",
  },
  en: {
    stages: ["Sleeping", "Ready to fish", "Fishing", "Today's catch"], allDone: "Catch of the day!", count: n => n + " of 3",
    streak: s => s + "-day streak", last15: "Last 15 days",
    done: ", done", pending: ", not done", bar: n => n + " of 3 done", history: k => k + " of 15 days complete",
  },
}[LANGUAGE];
"""

EDITS = [
    (HEADER_OLD, HEADER_NEW),
    ("const M = Modifier, P = ColorProvider, gap = Arrangement.spacedBy;\n" + ITEMS_OLD,
     "const M = Modifier, P = ColorProvider, gap = Arrangement.spacedBy;\n" + CONFIG),
    ('const SUB = ["Durmiendo", "Caña lista", "Pescando", "Pescadito de hoy"];\n', 'const SUB = WORDS.stages;\n'),
    ('.semantics({ contentDescription: m.name + (on ? ", hecho" : ", pendiente") })',
     '.semantics({ contentDescription: m.name + (on ? WORDS.done : WORDS.pending) })'),
    ('  Text(label, M.fillMaxWidth(), { fontSize: 13,', '  Text(label, M.fillMaxWidth().padding({ horizontal: 1 }), { fontSize: 13,'),
    ('      const others = rec.ids.filter(id => id !== a.id);',
     '      const others = rec.ids.filter(id => id !== a.id && ITEMS.some(m => m.id === id)); // only activities in the configuration count'),
    ('    const hero = all ? "¡Pesca lograda!" : n + " de 3";', '    const hero = all ? WORDS.allDone : WORDS.count(n);'),
    ('    const racha = streak === 0 ? "Racha 0 días" : "Racha " + streak + (streak === 1 ? " día" : " días");', '    const racha = WORDS.streak(streak);'),
    ('.semantics({ contentDescription: n + " de 3 hechos" })', '.semantics({ contentDescription: WORDS.bar(n) })'),
    ('        line("Últimos 15 días", 11, K.soft),', '        line(WORDS.last15, 11, K.soft),'),
    ('.semantics({ contentDescription: span.filter(d => val(d) >= 3).length + " de 15 días completos" })',
     '.semantics({ contentDescription: WORDS.history(span.filter(d => val(d) >= 3).length) })'),
    ("""      const iw = W >= 300 ? Math.min(96, Math.floor(W * 0.22)) : 0;
      const colW = W - 2 * E - p - 8 - (iw ? iw + 8 : 0);""",
     """      // Igloo at 18% of the width (the English demo's approved Wide adjustment), smaller or left out where it would leave
      // each label less than 36 dp: then every label that passes tools/check-labels.mjs fits at any Wide width.
      const room = W - 2 * E - p - 8, fit = W >= 300 ? Math.min(96, Math.floor(W * 0.18), room - 8 - 3 * 36) : 0;
      const iw = fit >= 40 ? fit : 0;
      const colW = room - (iw ? iw + 8 : 0);"""),
]

def build():
    s = open(SRC, encoding='utf8').read()
    for a, b in EDITS:
        assert s.count(a) == 1, 'not found once: ' + a[:70]
        s = s.replace(a, b)
    return s

if __name__ == '__main__':
    out = os.path.join(ROOT, 'build', 'customizable', 'widget.js'); os.makedirs(os.path.dirname(out), exist_ok=True)
    s = build(); open(out, 'w', encoding='utf8').write(s)
    ship = os.path.join(ROOT, 'source', 'widget', 'widget.js')
    same = os.path.exists(ship) and open(ship, encoding='utf8').read() == s
    print(os.path.relpath(out, ROOT), 'identical to' if same else 'DIFFERS from', 'source/widget/widget.js')
    if '--check' in sys.argv and not same: sys.exit(1)
