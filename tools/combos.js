// cherche les vrais enchaînements de chaque perso : après un coup de départ, quels coups touchent encore l'adversaire avant qu'il
// puisse agir (il ne fait rien, sans influence). Sert à régler les dégâts, angles et fins de coups pour qu'on puisse faire des combos.
//   node tools/combos.js [id du perso] [pourcentages, ex. 20,60,100]
//   node tools/combos.js --ecrit : choisit les combos sûrs de l'entraînement, les vérifie contre les 10 persos sur les 4 arènes
//                                  et réécrit COMBOS dans src/47-combos.js
// Les entrées viennent de src/47-combos.js (comboStart, comboFollow, comboInput) : la démo de l'entraînement joue exactement la même chose.
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = fs.readdirSync(SRC).filter(f => /^[1-4]\d-.*\.js$/.test(f)).sort();
const X = vm.runInNewContext(files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({ newMatch, step, clone, CHARS, STAGES, NOIN, comboPlace, comboInput });', { console, Math });
const write = process.argv.includes('--ecrit'), check = process.argv.includes('--verifie'), args = process.argv.slice(2).filter(a => !/^--/.test(a));
const only = args[0] && args[0] !== 'all' ? args[0] : null, PCS = (args[1] || '20,60,100').split(',').map(Number);
const VICTIM = 0;  // Kael : poids moyen
// les suites à essayer : [images d'avance, genre, coup, grand saut, images de saut] (voir comboFollow)
function followups() {
  const out = [];
  for (const mv of [0, 2, 5, 9, 14, 20]) {  // avancer d'abord quelques images vers lui
    for (const k of ['jab', 'ftilt', 'utilt', 'dtilt', 'fsmash', 'usmash', 'dsmash', 'grab']) out.push([mv, 'g', k, 0, 0]);
    if (mv) out.push([mv, 'r', 'dashatk', 0, 0]);
    for (const full of [0, 1]) for (const wait of [3, 6, 10, 14, 18, 24]) for (const k of ['nair', 'fair', 'bair', 'uair', 'dair']) out.push([mv, 'a', k, full, wait]);
  }
  return out;
}
const FOLLOW = followups();
const STARTERS = ['jab', 'ftilt', 'utilt', 'dtilt', 'dashatk', 'fsmash', 'usmash', 'dsmash', 'nair', 'fair', 'uair', 'bair', 'dair', 'fthrow', 'bthrow', 'uthrow', 'dthrow'];
function match(st, ci, vi) { const S = X.newMatch({ st, ps: [{ ci }, { ci: vi }], stocks: 3, seed: 1 }); S.go = 0; return S; }
// met le combat juste après le coup de départ (l'adversaire vient d'être touché) ; null si le coup ne touche pas
// fix = [dx, at] : rejoue un départ déjà trouvé
function opener(ci, k, p, st = 1, vi = VICTIM, fix) {
  const ats = fix ? [fix[1]] : /air$/.test(k) ? [4, 9, 14, 19, 24] : [0], dxs = [];
  if (fix) dxs.push(fix[0]); else for (let dx = 40; dx <= 260; dx += 15) dxs.push(dx);
  for (const at of ats) for (const dx of dxs) {
    const S = match(st, ci, vi); X.comboPlace(S, dx, p);
    const c = { s: k, at, fo: null, ph: 0, t: 0, d0: p };
    for (let f = 0; f < 70 && c.ph === 0; f++) { const inp = X.comboInput(c, S); if (c.ph === 0) X.step(S, [inp, X.NOIN]); }
    if (c.ph === 1) return { S, c, dx, at };
  }
  return null;
}
// joue la suite depuis l'état d'après le coup de départ : le coup qui touche encore, 'grab' si la prise attrape, sinon null
function tryFollow(O, fo) {
  const S = X.clone(O.S), [A, V] = S.fs, c = Object.assign({}, O.c, { fo });
  for (let f = 0; f < 120; f++) {
    const was = V.act === 'hurt', d0 = V.dmg;
    X.step(S, [X.comboInput(c, S), X.NOIN]);
    if (V.dmg > d0 && was && !(A.act === 'att' && A.mv === O.c.s) && A.mv !== '') return A.mv;
    if (!was && V.act !== 'hurt' && f > 2) return null;
    if (V.act === 'held') return 'grab';
  }
  return null;
}
// tout ce que trouve un perso : [%, départ, dx, at, suite, coup de la suite]
function search(C, pcs) {
  const out = [];
  for (const p of pcs) for (const k of STARTERS) {
    const O = opener(C.idx, k, p); if (!O) continue;
    const seen = new Set();
    for (const fo of FOLLOW) { const r = tryFollow(O, fo); if (r && !seen.has(r)) { seen.add(r); out.push([p, k, O.dx, O.at, fo, r]); } }
  }
  return out;
}
// contre quels persos le combo marche, sur les 4 arènes à la fois (bits)
function mask(ci, cb) {
  let m = 0;
  for (let vi = 0; vi < X.CHARS.length; vi++) {
    let ok = true;
    for (let st = 0; st < X.STAGES.length && ok; st++) { const O = opener(ci, cb[1], cb[0], st, vi, [cb[2], cb[3]]); ok = !!O && tryFollow(O, cb[4]) === cb[5]; }
    if (ok) m |= 1 << vi;
  }
  return m;
}
const bits = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };
// --verifie : chaque combo enregistré marche encore contre les mêmes persos (à lancer après chaque changement de coups)
if (check) {
  const LIST = JSON.parse(fs.readFileSync(path.join(SRC, '47-combos.js'), 'utf8').match(/^const COMBOS = (\{.*\});$/m)[1]);
  const bad = []; let n = 0;
  for (const C of X.CHARS) for (const cb of LIST[C.id] || []) { n++; const m = mask(C.idx, cb); if ((m & cb[6]) !== cb[6]) bad.push(C.nom + ' : ' + cb[1] + ' > ' + cb[5] + ' à ' + cb[0] + ' % ne marche plus contre ' + X.CHARS.filter((_, i) => (cb[6] & ~m) & (1 << i)).map(c => c.nom).join(', ')); }
  if (bad.length) { console.error("ÉCHEC (relancer node tools/combos.js --ecrit si c'est voulu) :\n" + bad.join('\n')); process.exit(1); }
  console.log("combos OK : les " + n + " combos sûrs de l'entraînement marchent toujours");
}
if (!write && !check) for (const C of X.CHARS) {
  if (only && C.id !== only) continue;
  const all = search(C, PCS);
  console.log('\n' + C.id);
  for (const p of PCS) {
    const by = {}; for (const [q, k, , , , r] of all) if (q === p) (by[k] = by[k] || []).push(r);
    console.log('  ' + p + ' % : ' + (Object.entries(by).map(([k, r]) => k + ' > ' + r.join('/')).join('  |  ') || 'aucun'));
  }
  console.log('  total : ' + all.length);
}
if (write) {
  const out = {}, MAXN = 8, MINV = 4;
  for (const C of X.CHARS) {
    if (only && C.id !== only) continue;
    // les candidats qui marchent contre le plus de persos ; un même départ deux fois au plus, jamais deux fois la même paire
    const cands = search(C, PCS).map(cb => cb.concat(mask(C.idx, cb))).filter(cb => bits(cb[6]) >= MINV);
    cands.sort((a, b) => bits(b[6]) - bits(a[6]));
    const pick = [], used = {}, pair = new Set(); let nThr = 0;  // trois lancers au plus : on veut surtout des combos de coups
    for (const round of [1, 2]) for (const cb of cands) {
      if (pick.length >= MAXN) break;
      const key = cb[1] + '>' + cb[5];
      if (pair.has(key) || (used[cb[1]] || 0) >= round || (/throw$/.test(cb[1]) && nThr >= 3)) continue;
      if (/throw$/.test(cb[1])) nThr++;
      pair.add(key); used[cb[1]] = (used[cb[1]] || 0) + 1; pick.push(cb);
    }
    pick.sort((a, b) => a[0] - b[0]);
    out[C.id] = pick;
    console.log(C.id.padEnd(8) + pick.length + ' combos : ' + pick.map(cb => cb[1] + ' > ' + cb[5] + ' (' + cb[0] + ' %, ' + bits(cb[6]) + ' persos)').join(', '));
  }
  const p = path.join(SRC, '47-combos.js'); let s = fs.readFileSync(p, 'utf8');
  const prev = (s.match(/^const COMBOS = (\{.*\});$/m) || [])[1], merged = Object.assign(prev ? JSON.parse(prev) : {}, out);
  s = s.replace(/^const COMBOS = .*;$/m, () => 'const COMBOS = ' + JSON.stringify(merged) + ';');
  fs.writeFileSync(p, s);
  console.log('\nsrc/47-combos.js réécrit');
}
