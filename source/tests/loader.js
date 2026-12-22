// Loads any widget.js into its own stubbed sandbox, so two versions can share one state in a test.
const vm = require('vm'), fs = require('fs');
function load(file) {
  const texts = [];
  const any = new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any),
    apply: () => any,
  });
  const rec = (name) => new Proxy(function () {}, { get: (t, k) => any, apply: (t, th, args) => { if (name === 'Text') texts.push(args[0]); return any; } });
  const sandbox = {};
  for (const n of ['Modifier','ColorProvider','Arrangement','Alignment','FontWeight','TextAlign','TextAutoSize','TextOverflow','RoundedCornerShape','CircleShape','CornerRadius','Offset','Size','ContentScale','Stroke','StrokeCap','Surface','Box','Column','Row','Spacer','Text','Icon','Canvas','Path','MaterialTheme','Image','LazyColumn','action','Button','FilledIconButton','TextButton','IconButton'])
    sandbox[n] = n === 'Text' ? rec('Text') : any;
  sandbox.Modifier = any; sandbox.ColorProvider = (...a) => a[0];
  sandbox.Path = (s) => s; // drawing ignored
  sandbox.Canvas = (m, o, fn) => { try { fn({ drawPath(){}, drawRect(){}, drawRoundRect(){}, drawCircle(){}, drawOval(){}, translate(x,y,f){ f && f(); } }); } catch (e) { sandbox.__err = e; } return any; };
  sandbox.Surface = (a, c) => c; sandbox.Box = (...a) => any; sandbox.Column = (...a) => any; sandbox.Row = (...a) => any;
  sandbox.Text = (...a) => { texts.push(a[0]); return any; };
  sandbox.action = (...a) => any; sandbox.Stroke = any; sandbox.Offset = any; sandbox.Size = any;
  sandbox.console = console;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox);
    return { w: sandbox.widget, texts, sandbox };
  
}
module.exports = { load };
