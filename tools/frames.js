// tableau des coups de chaque perso : démarrage, fin des boîtes, durée, retombée, dégâts, recul à 100 % sur un poids moyen
//   node tools/frames.js [id du perso]
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = fs.readdirSync(SRC).filter(f => /^[1-4]\d-.*\.js$/.test(f)).sort();
const X = vm.runInNewContext(files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({ CHARS });', { console, Math });
const kbAt = (h, p) => h.w != null ? (((h.w * 10 / 20 + 1) * 200 / 200 * 1.4) + 18) * (h.g / 100) + h.b : ((((p / 10 + p * h.d / 20) * 200 / 200 * 1.4) + 18) * (h.g / 100)) + h.b;
// le pourcentage où le coup éjecte (recul d'environ 190 sur un poids 100, au centre d'une arène moyenne)
const koAt = h => { for (let p = 0; p <= 300; p += 2) if (kbAt(h, p) >= 190) return p; return 999; };
const only = process.argv[2];
for (const C of X.CHARS) {
  if (only && C.id !== only) continue;
  console.log('\n' + C.id + '  poids ' + C.w + '  course ' + C.run + '  saut ' + C.jv + '/' + C.shv);
  for (const k of Object.keys(C.moves)) {
    const M = C.moves[k], hb = M.hb || [];
    if (!hb.length) { console.log('  ' + k.padEnd(9) + ' total ' + M.f + (M.thr ? '  lancer ' + M.thr.d + ' % à ' + M.thr.f + ', ko ' + koAt(M.thr) : '')); continue; }
    const s = Math.min(...hb.map(h => h.s)), e = Math.max(...hb.map(h => h.e)), d = Math.max(...hb.map(h => h.d || 0)), big = hb.reduce((a, h) => (kbAt(h, 100) > kbAt(a, 100) ? h : a), hb[0]);
    console.log('  ' + k.padEnd(9) + ' dém ' + String(s).padStart(2) + '  fin ' + String(e).padStart(2) + '  total ' + String(M.f).padStart(2) + '  reste ' + String(M.f - e).padStart(2) + (M.ll ? '  retombée ' + M.ll : '') + '  dégâts ' + d.toFixed(1) + '  ko ' + koAt(big));
  }
}
