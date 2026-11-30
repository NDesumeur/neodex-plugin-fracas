// portée réelle des coups : node tools/reach.js
// Pour chaque perso, contre un petit (Pip), un moyen (Kael) et un gros (Gorrok) qui ne bougent pas :
// - le jab touche-t-il un adversaire collé ? l'enchaînement jab 1 → 2 → 3 suit-il ?
// - jusqu'où portent le jab et la prise (en pixels au-delà de la distance « collé ») ?
// Échoue si un jab ne touche pas collé, si l'enchaînement casse ou si une prise ne porte pas assez loin.
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = fs.readdirSync(SRC).filter(f => /^[1-4]\d-.*\.js$/.test(f)).sort();
const code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({ newMatch, step, CHARS, NOIN, B_A, B_G, PUSH })';
const X = vm.runInNewContext(code, { console, Math });
const I = b => ({ x: 0, y: 0, cx: 0, cy: 0, b });
const ci = id => X.CHARS.findIndex(c => c.id === id);
const TGT = ['pip', 'kael', 'gorrok', 'bastion'].map(ci);
// une partie à deux, posés au sol face à face à la distance d (centre à centre)
function duel(a, b, d) {
  const S = X.newMatch({ st: 3, ps: [{ ci: a }, { ci: b }], stocks: 3, seed: 1 }); S.go = 0;
  const [A, B] = S.fs; A.x = -d / 2; B.x = d / 2; A.face = 1; B.face = -1;
  for (let k = 0; k < 4; k++) X.step(S, [X.NOIN, X.NOIN]);
  A.x = -d / 2; B.x = d / 2; return S;
}
const near = (a, b) => (X.CHARS[a].r + X.CHARS[b].r) * X.PUSH;
// les coups qui touchent B pendant n images, en appuyant sur les touches données image par image
function play(S, keys, n) {
  const got = [];
  for (let k = 0; k < n; k++) { X.step(S, [I(keys(k)), X.NOIN]); for (const e of S.ev) if (e.f === S.f - 1 && e.t === 'hit' && e.p === 0) got.push(S.fs[0].mv); }
  return got;
}
const jabHits = (a, b, d) => play(duel(a, b, d), k => k === 0 ? X.B_A : 0, 30).length > 0;
const grabs = (a, b, d) => { const S = duel(a, b, d); play(S, k => k === 0 ? X.B_G : 0, 30); return S.fs[1].act === 'held' || S.fs[0].hold >= 0; };
const range = (test, a, b) => { let d = near(a, b); if (!test(a, b, d)) return -1; while (d < 600 && test(a, b, d + 4)) d += 4; return Math.round(d - near(a, b)); };
let bad = [];
const rows = [];
for (let a = 0; a < X.CHARS.length; a++) {
  const C = X.CHARS[a], row = [C.nom.padEnd(8)];
  for (const b of TGT) {
    const j = range(jabHits, a, b), g = range(grabs, a, b);
    // l'enchaînement : A toutes les 5 images, collé
    const chain = new Set(play(duel(a, b, near(a, b)), k => k % 5 === 0 && k < 40 ? X.B_A : 0, 60));
    row.push(('jab +' + j).padEnd(9) + ('prise +' + g).padEnd(11) + ('suite ' + chain.size).padEnd(8));
    if (j < 0) bad.push(C.nom + ' : le jab ne touche pas ' + X.CHARS[b].nom + ' collé');
    const twoJabs = !!X.CHARS[a].moves.jab.nx;
    if (twoJabs && chain.size < 2) bad.push(C.nom + " : l'enchaînement du jab casse contre " + X.CHARS[b].nom + ' (' + [...chain].join(', ') + ')');
    if (g < 25) bad.push(C.nom + ' : la prise porte trop court contre ' + X.CHARS[b].nom + ' (+' + g + ')');
  }
  rows.push(row.join(' | '));
}
console.log('             contre Pip                    | contre Kael                   | contre Gorrok                 | contre Bastion');
console.log(rows.join('\n'));
if (bad.length) { console.error('\nÉCHEC :\n' + bad.join('\n')); process.exit(1); }
console.log('\nportée OK : tous les jabs touchent collé, les enchaînements suivent, les prises portent');
