const { w, sandbox } = require('./harness.js');
const now = Date.UTC(2026, 11, 19, 1, 55);
const TODAY = Math.floor((now - 5 * 3600000) / 86400000);
const items = ['water', 'meds', 'move'];
for (let n = 0; n <= 3; n++) {
  let st = JSON.parse(JSON.stringify(w.initialState));
  items.slice(0, n).forEach(id => w.actions.mark({ state: st, now, timeZone: 'America/New_York' }, { id, day: TODAY, value: true }));
  for (const [sz, W, H] of [['small',179,204],['small',130,160],['wide',374,204],['tall',179,419],['large',374,419]]) {
    sandbox.__err = null;
    const tree = w.render({ state: st, now, timeZone: 'America/New_York', size: sz, width: W, height: H, fontScale: 1, locale: 'es-ES', units: {} });
    console.log(`n=${n} ${sz} ${W}x${H}:`, sandbox.__err ? 'ERROR ' + sandbox.__err.message : 'ok');
  }
}
