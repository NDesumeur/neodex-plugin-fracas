// chaque coup de chaque perso : node tools/moves.js
// On lance le coup tout seul et on place le mannequin sur sa zone de coup image par image :
// - le coup doit toucher (sinon sa zone est cassée ou hors du dessin) ;
// - à 100 %, les smashs doivent éjecter fort (recul ≥ SMASH_KB) et les jabs rester faibles (recul ≤ JAB_KB, sauf le dernier coup).
// Affiche aussi le tableau des reculs pour comparer les persos.
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = fs.readdirSync(SRC).filter(f => /^[1-4]\d-.*\.js$/.test(f)).sort();
const code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({ newMatch, step, startMove, setAct, CHARS, NOIN, B_B })';
const X = vm.runInNewContext(code, { console, Math });
const SMASH_KB = 95, JAB_KB = 60;
// les coups qui ne frappent que dans une situation précise (contre, lancer, coup au sol après une chute…)
const SKIP = /^(grab|dgrab|[fbud]throw|getup|ledgeatk|counter|orbt)$/;  // orbt : le lancer des étincelles de Volt, qui n'existe qu'avec son bouclier

function tryMove(ci, key, dmg, free) {
  const C = X.CHARS[ci], M = C.moves[key], air = !!M.air;
  const S = X.newMatch({ st: 3, ps: [{ ci }, { ci: 8 }], stocks: 3, seed: 1 }); S.go = 0;
  const [A, B] = S.fs; A.x = 0; B.x = 300; A.face = 1; B.face = -1;
  for (let k = 0; k < 4; k++) X.step(S, [X.NOIN, X.NOIN]);
  if (air) { A.y = -320; A.gnd = -1; X.setAct(A, 'fall'); A.vy = 0; }
  B.dmg = dmg; X.startMove(S, A, key);
  const mk = A.mv, M2 = C.moves[mk];  // un coup peut passer à sa version en l'air dès le départ (l'uppercut de Brasa : uspec → uspecA)
  const hs = M2.hb.filter(h => h.t !== 'g'); let best = null; const ids = new Set();
  for (let k = 0; k < (M2.f || 30) + 20; k++) {
    const nf = A.af + 1, h = A.act === 'att' && A.mv === mk && hs.find(q => q.s <= nf && nf <= q.e);
    if (h && !(free && ids.size)) {  // le mannequin sur la zone (free : seulement jusqu'au premier coup, ensuite il vit sa vie) : le milieu de son buste au point qui frappe
      const x = A.x + ((h.x + (h.x2 ?? h.x)) / 2) * A.face, y = A.y + (h.y + (h.y2 ?? h.y)) / 2;
      B.x = x + 4 * A.face; B.vx = B.vy = 0; B.inv = 0;
      const by = y + X.CHARS[B.ci].h * 0.42;
      if (!air && by >= A.y - 2) { B.y = A.y; B.gnd = A.gnd; if (B.act !== 'hurt') X.setAct(B, 'idle'); }  // un coup au ras du sol : le mannequin est debout, on lui frappe les jambes
      else { B.y = by; B.gnd = -1; if (B.act !== 'hurt') X.setAct(B, 'fall'); }
    }
    X.step(S, [X.NOIN, X.NOIN]);
    for (const e of S.ev) if (e.f === S.f - 1 && e.t === 'hit' && e.p === 0 && e.q === 1) { best = Math.max(best || 0, e.kb); ids.add(S.f); }
  }
  return free ? ids.size : best;
}
// un coup sans zone à lui (projectile, invocation…) : le mannequin attend devant, à hauteur du buste, il doit être touché
function tryShot(ci, key, d) {
  const C = X.CHARS[ci], M = C.moves[key];
  const S = X.newMatch({ st: 3, ps: [{ ci }, { ci: 8 }], stocks: 3, seed: 1 }); S.go = 0;
  const [A, B] = S.fs; A.x = -d / 2; B.x = d / 2; A.face = 1; B.face = -1;
  for (let k = 0; k < 4; k++) X.step(S, [X.NOIN, X.NOIN]);
  X.startMove(S, A, key);  // au sol (les spéciaux marchent au sol comme en l'air)
  for (let k = 0; k < 150; k++) {
    B.inv = 0;
    X.step(S, [M.chgT && k === 30 ? { x: 0, y: 0, cx: 0, cy: 0, b: X.B_B } : X.NOIN, X.NOIN]);  // la charge à la manière du modèle : B encore pour tirer
    if (S.ev.some(e => e.f === S.f - 1 && e.t === 'hit' && e.p === 0 && e.q === 1)) return true;
  }
  return false;
}
// un coup au sol (devant, vers le haut, vers le bas) doit toucher Pip (le plus petit) debout devant, à une distance au moins : sinon il passe au-dessus
const FRONT = /^(jab|ftilt|fsmash|dtilt|dashatk|utilt|usmash|dsmash)$/;
function tryStanding(ci, key) {
  for (let dx = 30; dx <= 260; dx += 10) {
    const S = X.newMatch({ st: 3, ps: [{ ci }, { ci: 8 }], stocks: 3, seed: 1 }); S.go = 0;
    const [A, B] = S.fs; for (let k = 0; k < 4; k++) X.step(S, [X.NOIN, X.NOIN]);
    A.x = -100; B.x = -100 + X.CHARS[ci].r + X.CHARS[8].r + dx - 30; A.face = 1; B.face = -1;
    X.startMove(S, A, key);
    for (let k = 0; k < (X.CHARS[ci].moves[key].f || 30) + 10; k++) { X.step(S, [X.NOIN, X.NOIN]); if (S.ev.some(e => e.f === S.f - 1 && e.t === 'hit' && e.p === 0 && e.q === 1)) return dx; }
  }
  return 0;
}
const bad = [], table = [], shots = [];
for (let ci = 0; ci < X.CHARS.length; ci++) {
  const C = X.CHARS[ci]; let n = 0;
  const line = [];
  for (const key of Object.keys(C.moves)) {
    const M = C.moves[key]; if (SKIP.test(key) || M.thr) continue;  // thr : un lancer (les suites de la prise du côté B de Mastoc)
    if (!M.hb || !M.hb.some(h => h.t !== 'g')) { { const d = [70, 140, 220, 320, 460, 620].find(d => tryShot(ci, key, d)); shots.push(C.nom + ' ' + key + (d ? ' touche à ' + d + ' px' : (M.ctr || M.refl || M.abs ? ' (contre)' : M.util ? ' (sans coup)' : M.upOnly ? ' (au-dessus de lui)' : M.back ? ' (derrière lui)' : ' NE TOUCHE PAS'))); if (!d && !M.ctr && !M.refl && !M.abs && !M.util && !M.upOnly && !M.back) bad.push(C.nom + ' : ' + key + ' ne touche pas un mannequin devant'); }; continue; }
    n++;
    const kb0 = tryMove(ci, key, 0), kb = tryMove(ci, key, 100);
    if (kb0 === null) { bad.push(C.nom + ' : ' + key + ' ne touche pas le mannequin placé sur sa zone'); continue; }
    if (FRONT.test(key) && !tryStanding(ci, key)) bad.push(C.nom + ' : ' + key + ' passe au-dessus de Pip debout devant');
    if (/smash$/.test(key) && kb < SMASH_KB) bad.push(C.nom + ' : ' + key + ' éjecte trop peu à 100 % (' + Math.round(kb) + ')');
    if (/^jab2?$/.test(key) && C.moves[key].nx && kb > JAB_KB) bad.push(C.nom + ' : ' + key + ' éjecte trop pour un jab qui doit enchaîner (' + Math.round(kb) + ')');
    // un coup à plusieurs touches : sans aide, l'adversaire doit prendre au moins les deux tiers des coups (il reste dedans)
    const nId = new Set(M.hb.filter(h => h.t !== 'g').map(h => h.id | 0)).size;
    if (nId >= 4) { for (const dm of [0, 60]) { const got = tryMove(ci, key, dm, 1); if (got < Math.ceil(nId * 2 / 3)) bad.push(C.nom + ' : ' + key + ' à ' + dm + ' % : ' + got + ' coups sur ' + nId + " (l'adversaire s'échappe)"); } }
    line.push(key + ' ' + Math.round(kb) + (nId >= 4 ? ' (' + nId + ' coups)' : ''));
  }
  table.push(C.nom.padEnd(8) + ' ' + n + ' coups : ' + line.join(', '));
}
console.log('recul à 100 % :\n' + table.join('\n'));
console.log('\nspéciaux sans zone fixe (le mannequin attend devant) :\n' + shots.join(', '));
if (bad.length) { console.error('\nÉCHEC :\n' + bad.join('\n')); process.exit(1); }
console.log('\ncoups OK : chaque coup touche, les smashs éjectent, les jabs enchaînent');
