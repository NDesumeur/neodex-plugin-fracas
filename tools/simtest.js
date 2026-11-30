// essai de la simulation seule, sans écran : node tools/simtest.js
// des parties à touches aléatoires pour chaque perso et chaque arène : pas d'erreur, pas de NaN, des coups qui touchent,
// la même partie deux fois de suite (déterminisme), et un retour en arrière (rollback) qui retombe exactement au même endroit
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = fs.readdirSync(SRC).filter(f => /^[1-4]\d-.*\.js$/.test(f) || /^5[0-9]-cpu/.test(f) || /^88-net/.test(f)).sort();
const code = files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({ newMatch, step, clone, stateHash, CHARS, STAGES, NOIN, B_A, B_B, B_J, B_S, B_G, B_SH, B_NJ, inBubble, cpuInput: typeof cpuInput === "function" ? cpuInput : null, netPlayNew, netPlayTick, netPlayRecv, netPacket });';
const X = vm.runInNewContext(code, { console, Math });
const assert = (c, m) => { if (!c) { console.error('ÉCHEC : ' + m); process.exit(1); } };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const randIn = () => { const b = [X.B_A, X.B_B, X.B_J, X.B_S, X.B_G].reduce((a, v) => a | (rnd() < 0.12 ? v : 0), 0); return { x: Math.round((rnd() * 2 - 1) * 100) / 100, y: Math.round((rnd() * 2 - 1) * 100) / 100, cx: rnd() < 0.05 ? (rnd() < 0.5 ? -1 : 1) : 0, cy: 0, b }; };
let totalHits = 0, kos = 0;
const t0 = Date.now();
for (let ci = 0; ci < X.CHARS.length; ci++) {
  for (let si = 0; si < X.STAGES.length; si++) {
    seed = 1000 + ci * 7 + si;
    const ins = []; for (let f = 0; f < 3000; f++) ins.push([randIn(), randIn()]);
    const run = () => { const S = X.newMatch({ st: si, ps: [{ ci }, { ci: (ci + 3) % X.CHARS.length }], stocks: 3, seed: 99 }); for (let f = 0; f < ins.length; f++) X.step(S, ins[f]); return S; };
    const A = run(), B = run();
    for (const F of A.fs) for (const k of ['x', 'y', 'vx', 'vy', 'dmg']) assert(Number.isFinite(F[k]), X.CHARS[ci].id + ' : ' + k + ' pas un nombre (' + F.act + ')');
    assert(X.stateHash(A) === X.stateHash(B), X.CHARS[ci].id + ' : deux parties identiques divergent');
    totalHits += A.fs.reduce((a, F) => a + F.st.hits, 0); kos += A.fs.reduce((a, F) => a + F.st.falls, 0);
    // rollback : on sauve à l'image 1000, on avance, on revient, on rejoue : même résultat
    const S = X.newMatch({ st: si, ps: [{ ci }, { ci: (ci + 3) % X.CHARS.length }], stocks: 3, seed: 99 });
    for (let f = 0; f < 1000; f++) X.step(S, ins[f]);
    const save = X.clone(S); for (let f = 1000; f < 1400; f++) X.step(S, ins[f]); const h1 = X.stateHash(S);
    const S2 = X.clone(save); for (let f = 1000; f < 1400; f++) X.step(S2, ins[f]);
    assert(X.stateHash(S2) === h1, X.CHARS[ci].id + ' : le rollback ne retombe pas au même endroit');
  }
}
// chaque coup de chaque perso existe et a une durée
for (const C of X.CHARS) for (const k of ['jab', 'jab2', 'jab3', 'ftilt', 'utilt', 'dtilt', 'dashatk', 'fsmash', 'usmash', 'dsmash', 'nair', 'fair', 'bair', 'uair', 'dair', 'nspec', 'sspec', 'uspec', 'dspec', 'grab', 'fthrow', 'bthrow', 'uthrow', 'dthrow', 'getup', 'ledgeatk'])
  if (k !== 'jab3' || (C.moves.jab2 && C.moves.jab2.nx === 'jab3')) assert(C.moves[k] && C.moves[k].f > 0, C.id + ' : coup ' + k + ' absent');  // jab 3 : seulement si le jab 2 y mène
// une éjection : Kael à 120 % pris par le smash avant de Gorrok part hors de l'arène
{
  const S = X.newMatch({ st: 0, ps: [{ ci: 2 }, { ci: 0 }], stocks: 3, seed: 1 }); S.go = 0;
  S.fs[0].x = -60; S.fs[1].x = 40; S.fs[0].face = 1; S.fs[1].dmg = 120;
  const ins = f => [f < 1 ? { x: 1, y: 0, cx: 0, cy: 0, b: 0 } : f === 1 ? { x: 1, y: 0, cx: 0, cy: 0, b: X.B_A } : X.NOIN, X.NOIN];
  for (let f = 0; f < 400; f++) X.step(S, [f === 0 ? { x: 0, y: 0, cx: 0, cy: 0, b: 0 } : f === 1 ? { x: 1, y: 0, cx: 0, cy: 0, b: X.B_A } : X.NOIN, X.NOIN]);
  assert(S.fs[1].stocks === 2, "le smash de Gorrok à 120 % devait éjecter Kael (vies : " + S.fs[1].stocks + ', % : ' + S.fs[1].dmg.toFixed(1) + ', action : ' + S.fs[0].mv + ')');
}
// les commandes : touches gardées en mémoire, petit saut, clavier, on ne se traverse pas, parade
{
  const I = (o = {}) => Object.assign({ x: 0, y: 0, cx: 0, cy: 0, b: 0 }, o);
  const solo = (ci = 0) => { const S = X.newMatch({ st: 0, ps: [{ ci }, { ci: 1 }], stocks: 3, seed: 1 }); S.go = 0; S.fs[1].x = 600; return S; };
  // l'attaque appuyée pendant la retombée d'un saut sort dès que le perso peut agir
  { const S = solo(), F = S.fs[0]; X.step(S, [I({ b: X.B_J }), X.NOIN]); let f = 0; while (F.gnd < 0 || F.act === 'jsq' || f < 3) { X.step(S, [X.NOIN, X.NOIN]); if (++f > 200) break; }
    assert(F.act === 'land', 'saut : pas de retombée (' + F.act + ')'); X.step(S, [I({ b: X.B_A }), X.NOIN]); for (let k = 0; k < 6 && F.act !== 'att'; k++) X.step(S, [X.NOIN, X.NOIN]);
    assert(F.act === 'att' && F.mv === 'jab', "mémoire des touches : l'attaque appuyée pendant la retombée n'est pas sortie (" + F.act + ' ' + F.mv + ')'); }
  // saut + attaque ensemble : petit saut avec un coup aérien
  { const S = solo(), F = S.fs[0]; let top = 0, mv = ''; X.step(S, [I({ b: X.B_J | X.B_A }), X.NOIN]);
    for (let k = 0; k < 60; k++) { X.step(S, [I({ b: X.B_J | X.B_A }), X.NOIN]); top = Math.min(top, F.y); if (F.act === 'att') mv = F.mv; }
    assert(mv === 'nair', 'saut + attaque : pas de coup aérien (' + mv + ')'); assert(-top < X.CHARS[0].jv ** 2 / (2 * X.CHARS[0].grav) * 0.6, 'saut + attaque : ce devait être un petit saut (' + Math.round(-top) + ')'); }
  // deux touches de saut ensemble : petit saut sans coup ; un saut normal monte bien plus haut
  { const hop = b => { const S = solo(), F = S.fs[0]; let top = 0; for (let k = 0; k < 50; k++) { X.step(S, [I({ b: k < 30 ? b : 0 }), X.NOIN]); top = Math.min(top, F.y); } return -top; };
    const sh = hop(X.B_J | X.B_SH), full = hop(X.B_J); assert(sh < full * 0.6, 'deux touches de saut : ce devait être un petit saut (' + Math.round(sh) + ' contre ' + Math.round(full) + ')'); }
  // saut au stick désactivé (réglage) : le stick vers le haut ne fait plus sauter
  { const up = b => { const S = solo(), F = S.fs[0]; X.step(S, [I({ b: b }), X.NOIN]); for (let k = 0; k < 20; k++) X.step(S, [I({ y: -1, b }), X.NOIN]); return F.gnd < 0; };
    assert(up(0) && !up(X.B_NJ), 'saut au stick : avec ' + up(0) + ', sans ' + up(X.B_NJ)); }
  // coup de côté incliné : la diagonale proche de l'horizontale l'oriente vers le haut ou le bas, la verticale donne le coup vers le haut
  for (const [x, y, want] of [[0.55, -0.4, 'ftiltU'], [0.55, 0.4, 'ftiltD'], [0.55, 0, 'ftilt']]) {
    const S = solo(), F = S.fs[0]; for (let k = 0; k < 12; k++) X.step(S, [I({ x, y }), X.NOIN]);
    X.step(S, [I({ x, y, b: X.B_A }), X.NOIN]); for (let k = 0; k < 4 && F.act !== 'att'; k++) X.step(S, [I({ x, y }), X.NOIN]);
    assert(F.act === 'att' && F.mv === want, 'coup incliné : ' + want + ' attendu (' + F.act + ' ' + F.mv + ')'); }
  // charge gardée (Volt) : on charge le canon, le bouclier la garde, le prochain neutre spécial part tout de suite avec elle
  { const S = solo(4), F = S.fs[0]; X.step(S, [I({ b: X.B_B }), X.NOIN]); for (let k = 0; k < 30; k++) X.step(S, [I({ b: X.B_B }), X.NOIN]);
    X.step(S, [I({ b: X.B_S }), X.NOIN]); const st = F.store; assert(st > 0 && F.act !== 'att', 'charge gardée : pas gardée (' + F.act + ' ' + st + ')');
    for (let k = 0; k < 20; k++) X.step(S, [X.NOIN, X.NOIN]); X.step(S, [I({ b: X.B_B }), X.NOIN]);
    assert(F.act === 'att' && F.mv === 'nspec' && F.chg === st && F.store === 0, 'charge gardée : pas reprise (' + F.mv + ' ' + F.chg + ')'); }
  // l'enchaînement d'épée de Kael : B de côté, puis B avec le haut : deuxième coup vers le haut
  { const S = solo(0), F = S.fs[0]; X.step(S, [I({ x: 1, b: X.B_B }), X.NOIN]); let got = '';
    for (let k = 0; k < 30 && !got; k++) { X.step(S, [I({ y: -1, b: k > 10 && k % 2 ? X.B_B : 0 }), X.NOIN]); if (F.mv === 'sspec2u') got = F.mv; }
    assert(got === 'sspec2u', "enchaînement d'épée : pas de deuxième coup vers le haut (" + F.mv + ')'); }
  // retourner un spécial : neutre spécial puis stick en arrière tout de suite, le perso se retourne
  { const S = solo(0), F = S.fs[0]; F.face = 1; X.step(S, [I({ b: X.B_B }), X.NOIN]); X.step(S, [I({ x: -1 }), X.NOIN]);
    assert(F.mv === 'nspec' && F.face === -1, 'spécial retourné : le perso ne se retourne pas (' + F.mv + ' ' + F.face + ')'); }
  // au clavier, tenir le haut ne fait pas sauter
  { const S = solo(), F = S.fs[0]; for (let k = 0; k < 30; k++) X.step(S, [I({ y: -1, b: 32 }), X.NOIN]); assert(F.gnd >= 0, 'clavier : le haut a fait sauter'); }
  // deux persos qui marchent l'un vers l'autre ne se traversent pas
  { const S = solo(2), [A, B] = S.fs; A.x = -200; B.x = 200; for (let k = 0; k < 160; k++) X.step(S, [I({ x: 0.6 }), I({ x: -0.6 })]);
    assert(A.x < B.x - 30, 'poussée : les persos se sont traversés (' + Math.round(A.x) + ' / ' + Math.round(B.x) + ')'); }
  // parade : lâcher le bouclier juste avant le coup, aucun dégât (et sans bouclier, le même coup touche)
  const jabOn = sh => { const S = solo(), [A, B] = S.fs; A.x = 0; B.x = 80; B.face = -1; A.face = 1;
    for (let k = 0; k < 4; k++) X.step(S, [X.NOIN, I({ b: sh ? X.B_S : 0 })]);
    X.step(S, [I({ b: X.B_A }), X.NOIN]); for (let k = 0; k < 20; k++) X.step(S, [X.NOIN, X.NOIN]); return B.dmg; };
  assert(jabOn(false) > 0, "parade : le coup d'essai ne touche pas"); assert(jabOn(true) === 0, 'parade : des dégâts malgré la parade');
  // bouclier parfait : levé juste avant le coup, aucune usure, celui qui frappe reste figé et le défenseur agit tout de suite
  const shAt = when => { const S = solo(), [A, B] = S.fs; A.x = 0; B.x = 80; B.face = -1; A.face = 1; let ps = null;
    for (let k = 0; k < 30; k++) { X.step(S, [k === 20 ? I({ b: X.B_A }) : X.NOIN, I({ b: k >= when ? X.B_S : 0 })]); if (ps == null && B.st.psh) ps = [B.hl, A.hl, B.act]; }
    return { B, ps }; };
  { const { B, ps } = shAt(21); assert(B.dmg === 0 && B.st.psh === 1, 'bouclier parfait : pas reconnu (' + B.st.psh + ', ' + B.dmg + ' %)');
    assert(ps[0] === 0 && ps[1] > 0 && ps[2] === 'shield', 'bouclier parfait : le défenseur doit agir tout de suite (' + ps + ')'); }
  { const { B } = shAt(2); assert(B.st.psh === 0 && B.sh < 45, "bouclier tenu depuis longtemps : il devait s'user (" + B.sh.toFixed(1) + ')'); }
  // coups usés : le même coup répété fait moins de dégâts, un coup neuf un peu plus
  const jabDmg = q => { const S = solo(), [A, B] = S.fs; A.x = 0; B.x = 80; B.face = -1; A.face = 1; A.stq = q; X.step(S, [I({ b: X.B_A }), X.NOIN]); for (let k = 0; k < 20; k++) X.step(S, [X.NOIN, X.NOIN]); return B.dmg; };
  assert(jabDmg(['jab', 'jab', 'jab']) < jabDmg([]), 'coups usés : pas de baisse des dégâts');
  // deux coups au sol qui se croisent s'entrechoquent : aucun dégât, les deux reculent
  { let ok = 0; for (let d = 60; d <= 240 && !ok; d += 10) { const S = X.newMatch({ st: 0, ps: [{ ci: 0 }, { ci: 0 }], stocks: 3, seed: 1 }), [A, B] = S.fs; S.go = 0; A.x = 0; B.x = d; A.face = 1; B.face = -1; let reb = 0;
      for (let k = 0; k < 30; k++) { X.step(S, k === 0 ? [I({ x: 0.5, b: X.B_A }), I({ x: -0.5, b: X.B_A })] : [X.NOIN, X.NOIN]); if (A.act === 'reb' && B.act === 'reb') reb = 1; }
      if (reb && A.dmg === 0 && B.dmg === 0) ok = d; }
    assert(ok, "choc des coups : deux coups inclinés face à face ne s'entrechoquent jamais"); }
  // saut sur la tête : on tombe sur l'adversaire au sol, on saute : on rebondit (le double saut reste) et il est plié un instant
  { const S = solo(), [A, B] = S.fs; B.x = 0; A.x = 0; A.y = B.y - X.CHARS[B.ci].h - 60; A.gnd = -1; A.act = 'fall'; let got = 0;
    for (let k = 0; k < 40 && !got; k++) { X.step(S, [I({ b: A.vy > 0 && A.y > B.y - X.CHARS[B.ci].h - 20 ? X.B_J : 0 }), X.NOIN]); if (B.act === 'hurt') got = 1; }
    assert(got && A.dj === X.CHARS[A.ci].jumps - 1 && A.vy < 0, 'saut sur la tête : pas de rebond (' + got + ', ' + A.dj + ', ' + A.vy.toFixed(1) + ')'); }
  // bouclier usé : la bulle rétrécit et un coup bas touche les pieds ; bouclier plein : rien ne passe
  { const S = solo(), B = S.fs[1], foot = [B.x + 20, B.y - 6];
    B.sh = 50; const full = X.inBubble(B, foot[0], foot[1], 10); B.sh = 6; const worn = X.inBubble(B, foot[0], foot[1], 10);
    B.sh = 6; B.shy = 1; const tilted = X.inBubble(B, foot[0], foot[1], 10);
    assert(full && !worn && tilted, 'bouclier : bulle pleine ' + full + ', usée ' + worn + ', usée inclinée vers le bas ' + tilted); }
  console.log('commandes : mémoire des touches, petit saut, deux touches de saut, saut au stick désactivable, coups inclinés, charge gardée, enchaînement d’épée, spécial retourné, clavier, poussée, parade, bouclier parfait, coups usés, chocs, saut sur la tête et bouclier usé OK');
}
if (X.cpuInput) {  // deux ordinateurs de niveau 9 jouent une partie entière
  const S = X.newMatch({ st: 0, ps: [{ ci: 0, cpu: 9 }, { ci: 5, cpu: 5 }], stocks: 2, seed: 5 });
  for (let f = 0; f < 60 * 60 * 4 && S.over === -1; f++) X.step(S, [X.cpuInput(S, 0), X.cpuInput(S, 1)]);
  assert(S.over !== -1, "deux ordinateurs n'ont pas fini une partie en 4 minutes");
  console.log('ordinateurs : partie finie en ' + Math.round(S.f / 60) + ' s, gagnant J' + (S.over + 1) + ' (niveau ' + S.fs[S.over]?.cpu + ')');
}
// en ligne : deux PC simulés, 4 à 9 images de retard, 20 % de paquets perdus, des touches au hasard ; les deux parties doivent rester identiques
{
  seed = 4242;
  const mk = me => X.netPlayNew(X.newMatch({ st: 1, ps: [{ ci: 4 }, { ci: 7 }], stocks: 3, seed: 77 }), me);
  const P = [mk(0), mk(1)], wire = [[], []]; let tick = 0, rb = 0;
  const keys = [[], []]; for (let f = 0; f < 2400; f++) { keys[0].push(randIn()); keys[1].push(randIn()); }
  for (tick = 0; tick < 2600; tick++) {
    for (let i = 0; i < 2; i++) {
      const N = P[i]; for (const m of wire[i].filter(m => m.at <= tick)) X.netPlayRecv(N, m.p); wire[i] = wire[i].filter(m => m.at > tick);
      if (N.rb < N.f) rb++;
      const inp = N.f < 2400 ? keys[i][N.f] : X.NOIN;
      X.netPlayTick(N, inp, () => { if (rnd() > 0.2) wire[1 - i].push({ at: tick + 4 + Math.floor(rnd() * 6), p: JSON.parse(JSON.stringify(X.netPacket(N))) }); }, 6);
    }
  }
  const common = [...P[0].hashes.keys()].filter(k => P[1].hashes.has(k));
  assert(common.length > 10, 'en ligne : trop peu de points de contrôle (' + common.length + ')');
  for (const k of common) assert(P[0].hashes.get(k) === P[1].hashes.get(k), "en ligne : les deux PC divergent à l'image " + k);
  assert(!P[0].desync && !P[1].desync, 'en ligne : désynchronisation signalée');
  console.log('en ligne : ' + common.length + ' contrôles identiques, ' + rb + ' retours en arrière, images ' + P[0].f + ' / ' + P[1].f + ', attentes ' + P[0].stall + ' / ' + P[1].stall);
}
// en ligne, le calage et la coupure : le 2e PC démarre 30 images après le 1er (le calage doit rattraper l'écart sans arrêt net),
// puis plus aucun paquet ne passe pendant 4 s ; à la reprise, chacun redemande les touches manquées (rs) et les parties restent identiques
{
  seed = 99;
  const mk = me => X.netPlayNew(X.newMatch({ st: 2, ps: [{ ci: 1 }, { ci: 5 }], stocks: 3, seed: 78 }), me);
  const P = [mk(0), mk(1)], wire = [[], []], keys = [[], []], CUT = [1200, 1440];
  for (let f = 0; f < 3000; f++) { keys[0].push(randIn()); keys[1].push(randIn()); }
  const post = (i, tick, p) => { if (tick < CUT[0] || tick >= CUT[1]) wire[1 - i].push({ at: tick + 5, p: JSON.parse(JSON.stringify(p)) }); };
  let st0 = 0;
  for (let tick = 0; tick < 3200; tick++) for (let i = 0; i < 2; i++) {
    if (i === 1 && tick < 30) continue;
    const N = P[i]; for (const m of wire[i].filter(m => m.at <= tick)) { if (m.p.t === 'rs') post(i, tick, X.netPacket(N, m.p.from)); else X.netPlayRecv(N, m.p); } wire[i] = wire[i].filter(m => m.at > tick);
    X.netPlayTick(N, N.f < 3000 ? keys[i][N.f] : X.NOIN, () => post(i, tick, X.netPacket(N)), 5);
    if (N.f - N.lastR > 9 && N.stall % 30 === 1) post(i, tick, { t: 'rs', from: N.lastR + 1 });
    if (tick === 1000) st0 = P[0].stall + P[1].stall;
  }
  assert(st0 < 40, 'en ligne : le calage laisse trop d\'arrêts nets (' + st0 + ')');
  assert(P[0].f > 2900 && P[1].f > 2900, 'en ligne : la partie ne reprend pas après la coupure (' + P[0].f + ' / ' + P[1].f + ')');
  const common = [...P[0].hashes.keys()].filter(k => P[1].hashes.has(k) && k > CUT[0]);
  assert(common.length > 5, 'en ligne : trop peu de contrôles après la coupure');
  for (const k of common) assert(P[0].hashes.get(k) === P[1].hashes.get(k), "en ligne : après la coupure, les deux PC divergent à l'image " + k);
  console.log('en ligne, calage et coupure : arrêts nets avant 1000 images ' + st0 + ', images de calage ' + P[0].skip + ' / ' + P[1].skip + ', ' + common.length + ' contrôles identiques après 4 s sans paquet');
}
// les modes de partie
{
  const NO = [X.NOIN, X.NOIN];
  // au temps : le chrono finit la partie ; à égalité (personne ne bouge), mort subite à 300 % avec une vie
  let S = X.newMatch({ st: 0, ps: [{ ci: 0 }, { ci: 1 }], stocks: 3, seed: 5, mode: 'temps', min: 1 });
  assert(S.tl === 3600 && S.fs[0].stocks === 99, 'au temps : chrono ou vies');
  for (let f = 0; f < 150 + 3600; f++) X.step(S, NO);
  assert(S.mode === 'ms' && S.go === 150 && S.fs.every(F => F.dmg === 300 && F.stocks === 1) && S.over === -1, 'au temps : égalité sans mort subite');
  // au temps : un score d'avance gagne à la fin
  S = X.newMatch({ st: 0, ps: [{ ci: 0 }, { ci: 1 }], stocks: 3, seed: 5, mode: 'temps', min: 1 });
  S.fs[0].st.kos = 1; for (let f = 0; f < 150 + 3600; f++) X.step(S, NO);
  assert(S.over === 0 && S.ev.some(e => e.t === 'game' && e.time), 'au temps : le meilleur score ne gagne pas');
  // endurance : à 150 de dégâts, éjecté sur place
  S = X.newMatch({ st: 0, ps: [{ ci: 0 }, { ci: 1 }], stocks: 2, seed: 5, mode: 'endu' });
  for (let f = 0; f < 160; f++) X.step(S, NO);
  S.fs[1].dmg = 151; X.step(S, NO);
  assert(S.fs[1].stocks === 1 && S.fs[1].act === 'dead', 'endurance : pas éjecté à 0 PV');
  // mort subite : une vie, 300 %
  S = X.newMatch({ st: 0, ps: [{ ci: 0 }, { ci: 1 }], stocks: 3, seed: 5, mode: 'ms' });
  assert(S.fs.every(F => F.dmg === 300 && F.stocks === 1), 'mort subite : départ');
  // des parties au hasard dans chaque mode : pas d'erreur, déterministes
  for (const mode of ['temps', 'endu', 'ms']) {
    seed = 77; const ins = []; for (let f = 0; f < 4000; f++) ins.push([randIn(), randIn()]);
    const run = () => { const S = X.newMatch({ st: 1, ps: [{ ci: 2 }, { ci: 7 }], stocks: 2, seed: 9, mode, min: 1 }); for (const i of ins) X.step(S, i); return S; };
    assert(X.stateHash(run()) === X.stateHash(run()), mode + ' : deux parties identiques divergent');
  }
  console.log('modes OK : au temps (fin, égalité → mort subite), endurance, mort subite');
}
assert(totalHits > 100, 'presque aucun coup ne touche (' + totalHits + ')');
// les événements des arènes : deux ordinateurs jouent 2 minutes avec les événements ; l'arène doit toucher quelqu'un (sauf les
// arènes sans coup : jardin, horloge, champignons, sanctuaire, toits), rien ne doit diverger, le rollback doit retomber pareil
if (X.cpuInput) {
  const evHits = {};
  for (let si = 0; si < X.STAGES.length; si++) {
    const id = X.STAGES[si].id, cfg = { st: si, ps: [{ ci: si % X.CHARS.length, cpu: 9 }, { ci: (si * 3 + 4) % X.CHARS.length, cpu: 1 }], stocks: 99, seed: 5, evt: 1 };  // un ordinateur lent : sur les grandes arènes, deux bons ordinateurs fuient toujours la lave, le train…
    const run = (S, f0, f1, cnt) => { for (let f = f0; f < f1; f++) { X.step(S, [X.cpuInput(S, 0), X.cpuInput(S, 1)]); if (cnt) for (const e of S.ev) if (e.f === S.f - 1 && e.t === 'hit' && e.p === -1) evHits[id] = (evHits[id] || 0) + 1; } };
    const A = X.newMatch(cfg); run(A, 0, 7200, 1); const B = X.newMatch(cfg); run(B, 0, 7200);
    for (const F of A.fs) for (const k of ['x', 'y', 'vx', 'vy', 'dmg']) assert(Number.isFinite(F[k]), id + ' (événements) : ' + k + ' pas un nombre');
    assert(X.stateHash(A) === X.stateHash(B), id + ' (événements) : deux parties identiques divergent');
    const S = X.newMatch(cfg); run(S, 0, 1700); const save = X.clone(S); run(S, 1700, 2100); const h1 = X.stateHash(S);
    run(save, 1700, 2100); assert(X.stateHash(save) === h1, id + ' (événements) : le rollback ne retombe pas au même endroit');
    if (['forge', 'recif', 'train', 'glacier'].includes(id)) assert(evHits[id] > 0, id + " : l'événement n'a touché personne en 2 minutes");
  }
  console.log('événements OK : ' + Object.entries(evHits).map(([k, v]) => k + ' ' + v).join(', '));
}
console.log('simulation OK : ' + X.CHARS.length + ' persos × ' + X.STAGES.length + ' arènes, ' + totalHits + ' coups portés, ' + kos + ' éjections, ' + (Date.now() - t0) + ' ms');
