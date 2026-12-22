"""Step 1 of 3 (needs the Claude Android widget checker, not included). Writes one folder per picture set: the shipped
widget, configured where needed with tools/configure.mjs, and its first state replaced by a fictional record from
demo-states.json.
    python3 promo/make_render_inputs.py      -> build/renders/{es,en}/{s0..s3}/  and  build/renders/examples/<name>/s2/
es = source/widget as shipped (Agua · Medi · Activa); en = examples/en-water-meds-move.json; the customization gallery uses
the other examples at state s2 (2 of 3, a 12-day streak), with each example's ids in place of the demo ids.
Then run the widget checker on each folder; it writes sheet-1.png (four sizes), sheet-2.png (after tapping) and
sheet-4.png (dark mode) into it. The demo day 20809 is 22 December 2026: render on that date in a fixed time zone,
or move the day numbers in demo-states.json to your render date."""
import json, os, shutil, subprocess
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
INIT = '  initialState: { day: null, done: [], days: {}, marks: {}, run: null },'
EXAMPLES = ['en-read-study-write', 'en-draw-paint-craft', 'en-walk-yoga-sleep', 'es-cafe-te-siesta']
states = json.load(open(os.path.join(ROOT, 'promo', 'demo-states.json')))

def configured(name):
    out = os.path.join(ROOT, 'build', 'configured', name)
    subprocess.run(['node', os.path.join(ROOT, 'tools', 'configure.mjs'), os.path.join(ROOT, 'examples', name + '.json'), out], check=True, capture_output=True)
    return out

def write(src_dir, out, state):
    js = open(os.path.join(src_dir, 'widget.js'), encoding='utf8').read(); assert js.count(INIT) == 1
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, 'widget.js'), 'w', encoding='utf8').write(js.replace(INIT, '  initialState: ' + json.dumps(state, ensure_ascii=False) + ','))
    shutil.copy(os.path.join(src_dir, 'widget.json'), out)

SRC = {'es': os.path.join(ROOT, 'source', 'widget'), 'en': configured('en-water-meds-move')}
for lang, d in SRC.items():
    for st, value in states[lang].items(): write(d, os.path.join(ROOT, 'build', 'renders', lang, st), value)
for name in EXAMPLES:
    cfg = json.load(open(os.path.join(ROOT, 'examples', name + '.json'), encoding='utf8'))
    demo = states[cfg['language']]['s2']; demo_ids = [a['id'] for a in json.load(open(os.path.join(ROOT, 'examples', ('es-agua-medi-activa' if cfg['language'] == 'es' else 'en-water-meds-move') + '.json'), encoding='utf8'))['activities']]
    ids = [a['id'] for a in cfg['activities']]
    value = dict(demo, done=[ids[demo_ids.index(x)] for x in demo['done']])
    write(configured(name), os.path.join(ROOT, 'build', 'renders', 'examples', name, 's2'), value)
print('ok: build/renders')
