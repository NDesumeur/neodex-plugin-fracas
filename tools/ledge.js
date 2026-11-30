// le rebord, comme dans Smash : node tools/ledge.js
// pour chaque option (se relever, attaque, saut, roulade, se laisser tomber), Kael accroché au rebord droit du Sanctuaire doit
// finir là où il faut (comme dans Ultimate, les options ne ralentissent pas au-dessus de 100 %)
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = fs.readdirSync(SRC).filter(f => /^[1-4]\d-.*\.js$/.test(f)).sort();
const X = vm.runInNewContext(files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({ newMatch, step, STAGES, B_A, B_B, B_J, B_S, LEDGE_HANG, CHARS })', { console, Math });
const assert = (c, m) => { if (!c) { console.error('ÉCHEC : ' + m); process.exit(1); } };
const N = { x: 0, y: 0, b: 0 }, st = X.STAGES[0], L = st.ledges.find(l => l.side === 1);
// Kael tombe à côté du rebord droit et l'attrape, puis on tient une entrée pendant n images
function hang(dmg) {
  const S = X.newMatch({ st: 0, ps: [{ ci: 0 }, { ci: 3 }], stocks: 3, seed: 1 }); S.go = 0;
  const F = S.fs[0]; Object.assign(F, { x: L.x + 30, y: L.y + 40, vx: -1, vy: 2, gnd: -1, act: 'fall', af: 0, dmg }); S.fs[1].x = -400;
  for (let i = 0; i < 40 && F.act !== 'ledge'; i++) X.step(S, [N, N]);
  assert(F.act === 'ledge', 'Kael n\'attrape pas le rebord (' + F.act + ')');
  for (let i = 0; i < 10; i++) X.step(S, [N, N]);
  return S;
}
function opt(dmg, inp) {
  const S = hang(dmg), F = S.fs[0]; X.step(S, [inp, N]); let n = 1;
  while (n < 200 && !(F.gnd >= 0 && (F.act === 'idle' || F.act === 'walk')) && F.act !== 'fall') { X.step(S, [N, N]); n++; }
  return { S, F, n };
}
const out = [];
for (const dmg of [0, 120]) {
  const g = opt(dmg, { x: -1, y: 0, b: 0 }); assert(g.F.gnd >= 0 && g.F.x < L.x, dmg + ' % : se relever ne le pose pas sur le sol'); out.push(`relevé ${dmg} % : ${g.n} images`);
  const a = opt(dmg, { x: 0, y: 0, b: X.B_A }); assert(a.F.gnd >= 0 && a.F.x < L.x, dmg + ' % : l\'attaque du rebord ne le pose pas'); out.push(`attaque ${dmg} % : ${a.n}`);
  const r = opt(dmg, { x: 0, y: 0, b: X.B_S }); assert(r.F.gnd >= 0 && r.F.x < L.x - 100, dmg + ' % : la roulade ne l\'emmène pas loin'); out.push(`roulade ${dmg} % : ${r.n}`);
  const S = hang(dmg), F = S.fs[0]; X.step(S, [{ x: 0, y: 0, b: X.B_J }, N]); let top = F.y; for (let i = 0; i < 40; i++) { X.step(S, [N, N]); top = Math.min(top, F.y); }
  assert(top < L.y - 60, dmg + ' % : le saut du rebord ne monte pas au-dessus du sol'); out.push(`saut ${dmg} % : ${Math.round(L.y - top)} px au-dessus`);
}
{ const S = hang(0), F = S.fs[0]; X.step(S, [{ x: 0, y: 1, b: 0 }, N]); assert(F.act === 'fall' && F.ledge < 0, 'bas : il ne lâche pas le rebord'); out.push('lâcher : OK'); }
console.log('rebord OK : ' + out.join(', '));
// et le neutral B de Kael (Brise-bouclier) : chargé en l'air, il continue une fois au sol au lieu de s'arrêter
{ const S = X.newMatch({ st: 0, ps: [{ ci: 0 }, { ci: 3 }], stocks: 3, seed: 1 }); S.go = 0; const F = S.fs[0]; S.fs[1].x = 400;
  Object.assign(F, { x: 0, y: -60, vx: 0, vy: 0, gnd: -1, act: 'fall', af: 0 }); const B = { x: 0, y: 0, b: X.B_B };
  let landed = -1; for (let i = 0; i < 70; i++) { X.step(S, [B, N]); if (landed < 0 && F.gnd >= 0) landed = i; if (landed >= 0 && i === landed + 3) break; }
  assert(landed >= 0, 'neutral B : Kael ne retombe pas'); assert(F.act === 'att' && F.mv === 'nspec', 'neutral B : il s\'arrête en touchant le sol (' + F.act + ')');
  console.log('neutral B OK : il continue au sol'); }
// et le up B de Kael (Coup du dauphin) : comme celui de Marth, il monte un peu plus haut que la plateforme du haut ; celui de Lyse
// (Volute) monte encore plus haut, 550 px (retour de Nolan) ; celui de Gorrok (Plongeon des ténèbres de Ganondorf) jusqu'à la plateforme du haut
for (const [ci, nm, want] of [[0, 'Kael', 0], [1, 'Lyse', 540], [2, 'Gorrok', 0], [3, 'Astra', 690], [4, 'Volt', 450], [6, 'Morgane', 0], [7, 'Nyx', 0], [8, 'Pip', 0], [9, 'Sable', 0], [X.CHARS.findIndex(c => c.id === 'neome'), 'NeoMe', 0]]) { const S = X.newMatch({ st: 0, ps: [{ ci }, { ci: 3 }], stocks: 3, seed: 1 }); S.go = 0; const F = S.fs[0]; S.fs[1].x = 600; const y0 = F.y; let top = F.y;
  for (let i = 0; i < 60; i++) { X.step(S, [i ? (ci === 4 ? { x: 0, y: -1, b: X.B_B } : N) : { x: 0, y: -1, b: X.B_B }, N]); top = Math.min(top, F.y); }
  const hi = Math.min(...st.plats.map(p => p.y)); assert(y0 - top > Math.max(ci === 2 ? -hi : -hi + 20, want), 'up B de ' + nm + ' : il ne monte que de ' + Math.round(y0 - top) + ' px, pas assez haut');
  console.log('up B de ' + nm + ' OK : ' + Math.round(y0 - top) + ' px (plateforme du haut à ' + -hi + ')'); }
// et la recovery comme dans Smash : sous chaque arène, collé au mur ou la tête sous le sol près du bord, le up B ne bloque pas
// (on glisse contre le mur ou sous le bord) et Kael attrape le rebord ; Lyse et Gorrok aussi
for (const [ci, nm] of [[0, 'Kael'], [1, 'Lyse'], [2, 'Gorrok'], [3, 'Astra'], [4, 'Volt'], [6, 'Morgane'], [7, 'Nyx'], [8, 'Pip'], [9, 'Sable'], [X.CHARS.findIndex(c => c.id === 'neome'), 'NeoMe'], [X.CHARS.findIndex(c => c.id === 'mira'), 'Mira']]) { const res = [];
  X.STAGES.forEach((sg, si) => sg.ledges.forEach(L => {
    const s = sg.sol.find(q => q.x1 === L.x || q.x2 === L.x);
    for (const [nom, dx, y, hold] of [['mur', 22, L.y + 230, -1], ['dessous', -40, s.y2 + X.CHARS[ci].h + 20, -1]]) {
      const S = X.newMatch({ st: si, ps: [{ ci }, { ci: 3 }], stocks: 3, seed: 1 }); S.go = 0; const F = S.fs[0]; S.fs[1].x = -L.side * 300;
      Object.assign(F, { x: L.x + L.side * dx, y, vx: 0, vy: 0, gnd: -1, act: 'fall', af: 0, dj: 0 });
      // Lyse, Astra et Nyx filent là où pointe le stick (comme Sheik, Palutena, Mewtwo) : contre le mur on vise en haut vers l'arène, sous le bord tout droit vers le haut
      const st2 = ci === 1 || ci === 3 || ci === 7 ? (nom === 'mur' ? { x: hold * L.side * 0.6, y: -0.8, b: 0 } : { x: 0, y: -1, b: 0 }) : ci === 4 ? { x: hold * L.side * 0.6, y: -1, b: X.B_B } : { x: hold * L.side, y: 0, b: 0 };
      let ok = false; for (let i = 0; i < 120 && !ok; i++) { X.step(S, [i > 2 ? (ci === 4 && F.y < L.y - 30 ? { x: hold * L.side, y: 0, b: 0 } : st2) : { x: 0, y: -1, b: X.B_B }, N]); ok = F.act === 'ledge' || F.act === 'lget' || F.gnd >= 0 && F.y <= L.y + 1; }
      assert(ok, `recovery : ${sg.id} ${L.side > 0 ? 'droite' : 'gauche'} (${nom}) : ${nm} n'atteint pas le rebord (${F.act}, x ${Math.round(F.x)}, y ${Math.round(F.y)})`);
      res.push(1);
    } }));
  console.log('recovery de ' + nm + ' OK : ' + res.length + ' essais (mur et dessous, chaque rebord de chaque arène)'); }
