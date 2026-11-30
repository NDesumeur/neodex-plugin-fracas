// temps de réponse au sol : node tools/lag.js
// Pour chaque situation, on appuie un peu avant que le perso puisse agir (la touche reste en mémoire) et on compte
// les images entre le moment où il devrait pouvoir agir et celui où l'action part vraiment. Tout doit être à 0.
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = fs.readdirSync(SRC).filter(f => /^[1-4]\d-.*\.js$/.test(f)).sort();
const code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({ newMatch, step, CHARS, NOIN, B_A, B_B, B_J, B_S, B_G })';
const X = vm.runInNewContext(code, { console, Math });
const I = (b, x = 0, y = 0) => ({ x, y, cx: 0, cy: 0, b });
// une partie : le perso testé au centre, le mannequin loin
function solo(ci) {
  const S = X.newMatch({ st: 3, ps: [{ ci }, { ci: 0 }], stocks: 3, seed: 1 }); S.go = 0;
  S.fs[0].x = 0; S.fs[1].x = 400;
  for (let k = 0; k < 6; k++) X.step(S, [X.NOIN, X.NOIN]);
  return S;
}
const F0 = S => S.fs[0];
// avance jusqu'à ce que cond soit vraie (au plus n images), en donnant l'entrée in(k) ; renvoie le nombre d'images
function until(S, cond, inp, n = 200) { for (let k = 0; k < n; k++) { if (cond(S)) return k; X.step(S, [inp(k), X.NOIN]); } return -1; }
const att = (S, mv) => F0(S).act === 'att' && (!mv || F0(S).mv === mv) && F0(S).af <= 1;
const rows = [], bad = [];
function check(name, lag) { rows.push(name.padEnd(46) + (lag < 0 ? 'jamais' : lag + ' image' + (lag > 1 ? 's' : ''))); if (lag !== 0) bad.push(name + ' : ' + (lag < 0 ? "l'action ne part pas" : lag + ' image(s) de retard')); }

for (const ci of [0, 2, 8]) {
  const nom = X.CHARS[ci].nom;
  // 1. au repos, attaque : le jab part à l'image même de l'appui
  { const S = solo(ci); X.step(S, [I(X.B_A), X.NOIN]); check(nom + ' : repos → jab', att(S, 'jab') ? 0 : 1); }
  // 2 à 4 : un état qui se termine (coup, atterrissage, retrait du bouclier) : attaque appuyée 3 images avant la fin,
  // le jab doit partir à l'image même où l'état se termine
  const after = (name, S, st, end) => {
    if (until(S, s => F0(s).act === st, () => I(0)) < 0) return check(name, -1);
    const E = end(S); until(S, s => F0(s).af >= E - 4 || F0(s).act !== st, () => I(0)); X.step(S, [I(X.B_A), X.NOIN]);
    const af1 = F0(S).af, w = until(S, s => att(s, 'jab'), () => I(0)); check(name, w < 0 ? -1 : w - (E - af1));
  };
  { const S = solo(ci); X.step(S, [I(X.B_A, 0, -0.6), X.NOIN]); after(nom + ' : fin du coup vers le haut → jab', S, 'att', s => X.CHARS[ci].moves[F0(s).mv].f); }
  { const S = solo(ci); X.step(S, [I(X.B_J), X.NOIN]); until(S, s => F0(s).gnd < 0, () => I(X.B_J)); after(nom + ' : atterrissage → jab', S, 'land', s => F0(s).ll); }
  { const S = solo(ci); until(S, s => F0(s).act === 'shield', () => I(X.B_S), 20); for (let k = 0; k < 10; k++) X.step(S, [I(X.B_S), X.NOIN]);
    after(nom + ' : bouclier lâché → jab', S, 'shoff', () => 11); }
  { const S = solo(ci); until(S, s => F0(s).act === 'shield', () => I(X.B_S), 20); X.step(S, [I(X.B_S, 1), X.NOIN]); after(nom + ' : fin de roulade → jab', S, 'roll', () => 30); }
  // 5. accroupi, on relâche le bas et on attaque : jab à l'image même
  { const S = solo(ci); for (let k = 0; k < 8; k++) X.step(S, [I(0, 0, 1), X.NOIN]); X.step(S, [I(X.B_A), X.NOIN]); check(nom + ' : accroupi → jab', att(S, 'jab') ? 0 : 1); }
  // 6. en marchant : jab (stick lâché) à l'image même
  { const S = solo(ci); for (let k = 0; k < 8; k++) X.step(S, [I(0, 0.5), X.NOIN]); X.step(S, [I(X.B_A), X.NOIN]); check(nom + ' : marche → jab', att(S, 'jab') ? 0 : 1); }
  // 7. en courant : attaque = attaque en courant à l'image même
  { const S = solo(ci); X.step(S, [I(0, 1), X.NOIN]); for (let k = 0; k < 20; k++) X.step(S, [I(0, 1), X.NOIN]); X.step(S, [I(X.B_A, 1), X.NOIN]); check(nom + ' : course → attaque en courant', att(S, 'dashatk') ? 0 : 1); }
  // 8. demi-tour en marchant : le perso se retourne à l'image même
  { const S = solo(ci); for (let k = 0; k < 8; k++) X.step(S, [I(0, 0.5), X.NOIN]); X.step(S, [I(0, -0.5), X.NOIN]); check(nom + ' : marche, demi-tour', F0(S).face === -1 ? 0 : 1); }
  // 9. au repos, saut : l'élan commence à l'image même
  { const S = solo(ci); X.step(S, [I(X.B_J), X.NOIN]); check(nom + ' : repos → saut', F0(S).act === 'jsq' ? 0 : 1); }
}
// 10. annuler sur coup : un ftilt qui a touché part en spécial dès la fin de l'arrêt sur coup ; raté, il ne s'annule pas
for (let ci = 0; ci < X.CHARS.length; ci++) {
  const nom = X.CHARS[ci].nom;
  for (const hitIt of [1, 0]) {
    const S = X.newMatch({ st: 3, ps: [{ ci }, { ci: 0 }], stocks: 3, seed: 1 }); S.go = 0;
    const [A, V] = S.fs; A.x = 0; V.x = hitIt ? X.CHARS[ci].r + X.CHARS[0].r + 20 : 600; A.face = 1; V.face = -1;
    for (let k = 0; k < 4; k++) X.step(S, [X.NOIN, X.NOIN]);
    X.step(S, [I(X.B_A, 0.5), X.NOIN]);
    if (hitIt) {
      const t = until(S, S => V.dmg > 0 && A.hl === 0, () => X.NOIN, 40);
      if (t < 0) { bad.push(nom + " : le ftilt ne touche pas l'adversaire collé"); continue; }
    } else for (let k = 0; k < 8; k++) X.step(S, [X.NOIN, X.NOIN]);
    const was = A.mv; X.step(S, [I(X.B_B), X.NOIN]);
    const ok = A.act === 'att' && A.mv !== was && /spec/.test(A.mv);
    if (hitIt) check(nom + ' : ftilt touché → spécial', ok ? 0 : 1);
    else if (ok && was === 'ftilt') bad.push(nom + " : un ftilt raté s'annule en spécial");
  }
}
console.log(rows.join('\n'));
if (bad.length) { console.error('\nRETARD :\n' + bad.join('\n')); process.exit(1); }
console.log('\nréponse OK : aucune image de retard au sol');
// les déplacements perso par perso (pour information) : images pour atteindre 90 % de la marche et de la course, demi-tour en courant
console.log('\ndéplacements (images) :');
for (let ci = 0; ci < X.CHARS.length; ci++) {
  const C = X.CHARS[ci], reach = (x, v) => { const S = solo(ci); for (let k = 1; k < 60; k++) { X.step(S, [I(0, x), X.NOIN]); if (Math.abs(F0(S).vx) >= v * 0.9) return k; } return -1; };
  const S = solo(ci); for (let k = 0; k < 30; k++) X.step(S, [I(0, 1), X.NOIN]); let t = 0; X.step(S, [I(0, -1), X.NOIN]); while (F0(S).face !== -1 && t < 60) { X.step(S, [I(0, -1), X.NOIN]); t++; }
  console.log(C.nom.padEnd(8) + ' marche ' + String(reach(0.5, C.walk * 0.5)).padStart(2) + ', course ' + String(reach(1, C.run)).padStart(2) + ', demi-tour en courant ' + (t + 1));
}
