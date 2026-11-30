// L'entraînement : contre un mannequin qui ne meurt jamais. On voit les zones qui frappent (rouge), les zones qu'on peut toucher
// (vert), les chiffres de chaque coup (dégâts, image où il touche, durée, avantage après le coup) et on peut regarder la démo de chaque coup.
// Seulement en local : la partie elle-même ne change pas, on ne fait que remettre les vies et choisir ce que fait le mannequin.
const TRAIN_DUMMY = ['Immobile', 'Saute', 'Se protège', "L'ordinateur"];
function trainNew(A) { A.trn = { dm: 0, boxes: true, mi: 0, demoI: 0, demo: null, last: null, adv: null, wait: null }; }
// le nom d'un coup, comme dans la liste des coups
function moveName(C, k) {
  const r = MOVE_ROWS.find(x => x[0] === k), sp = SPEC_INFO[C.id] && SPEC_INFO[C.id][k];
  return sp ? sp[0] : r ? r[1] : k;
}
const trainMoves = C => MOVE_ROWS.map(r => r[0]).filter(k => C.moves[k] && !/throw$/.test(k));
// ce que fait le mannequin (slot 1 quand c'est l'ordinateur)
function trainDummyIn(A, i) {
  const T = A.trn, S = A.S;
  if (A.tuto) return tutoDummyIn(A, i);
  if (T.dm === 3) return cpuInput(S, i);
  if (T.dm === 1) return { x: 0, y: 0, cx: 0, cy: 0, b: S.f % 70 < 8 ? B_J : 0 };
  if (T.dm === 2) return { x: 0, y: 0, cx: 0, cy: 0, b: B_G };
  return NOIN;
}
// la démo : le perso du joueur sort le coup choisi tout seul (saut d'abord pour les coups en l'air)
function trainDemoIn(A, I) {
  const D = A.trn.demo; if (!D) return I;
  const S = A.S, F = S.fs[0], air = /air$/.test(D.k);
  D.t++;
  if (D.t === 1 && air && F.gnd >= 0) return { x: 0, y: 0, cx: 0, cy: 0, b: B_J };
  if (D.t === (air ? 9 : 2)) { startMove(S, F, D.k); D.on = 1; }
  if (D.on && F.act !== 'att' && F.hl <= 0) A.trn.demo = null;
  if (D.t > 240) A.trn.demo = null;
  // les coups qu'on charge (B ou A gardé) ou qu'on martèle (demoB) : la démo les montre en entier
  const M = D.on && CHARS[F.ci].moves[D.k];
  if (M && M.chg && D.t < 50) return { x: 0, y: 0, cx: 0, cy: 0, b: M.chgB ? B_B : B_A };
  if (M && M.demoB && D.t % 4 === 0) return { x: 0, y: 0, cx: 0, cy: 0, b: B_B };
  return NOIN;
}
// après chaque image : les vies ne baissent jamais, et on mesure l'avantage du coup (qui peut rebouger le premier)
const freeAct = a => ['idle', 'walk', 'run', 'dash', 'fall', 'crouch', 'plat', 'shield', 'jsq', 'tumble', 'land'].includes(a);
function trainAfter(A) {
  const S = A.S, T = A.trn, me = S.fs[0], dm = S.fs[1];
  for (const F of S.fs) F.stocks = Math.max(F.stocks, 3);
  for (const e of S.ev) if (e.f === S.f - 1 && e.t === 'hit' && e.p === 0 && e.q === 1) {
    if (!A.tuto) { A.save.trainHits = (A.save.trainHits || 0) + 1; if (A.save.trainHits >= 500) achieve(A, 'mannequin'); if (A.save.trainHits >= 5000) achieve(A, 'mannequin5000'); }
    const C = CHARS[me.ci]; T.last = { k: me.mv, nm: moveName(C, me.mv), d: e.d, kb: Math.round(e.kb) }; T.wait = { a: null, d: null }; T.adv = null;
  }
  const W = T.wait; if (!W) return;
  if (W.a === null && freeAct(me.act) && me.hl <= 0) W.a = S.f;
  if (W.d === null && freeAct(dm.act) && dm.hl <= 0) W.d = S.f;
  if (W.a !== null && W.d !== null) { T.adv = W.d - W.a; T.wait = null; }
}
// la pause de l'entraînement : un petit menu
function trainPause(A, ev) {
  const T = A.trn, C = CHARS[A.S.fs[0].ci], mv = trainMoves(C), N = 5;
  const act = (d) => {
    if (T.mi === 0) T.dm = (T.dm + (d || 1) + 4) % 4;
    else if (T.mi === 1) { const F = A.S.fs[1]; F.dmg = d ? clamp(F.dmg + d * 10, 0, 300) : 0; }
    else if (T.mi === 2) { if (d) T.demoI = (T.demoI + d + mv.length) % mv.length; else { T.demo = { k: mv[T.demoI], t: 0 }; A.pause = false; } }
    else if (T.mi === 3) T.boxes = !T.boxes;
    else if (!d) { A.pause = false; musicPlay('menu'); A.slots.forEach(s => s.ready = false); A.cpuSel = false; go(A, 'select'); }
  };
  for (const e of ev) {
    if (e.k === 'up') { T.mi = (T.mi + N - 1) % N; sfx('move'); }
    if (e.k === 'down') { T.mi = (T.mi + 1) % N; sfx('move'); }
    if (e.k === 'left' || e.k === 'right') { act(e.k === 'left' ? -1 : 1); sfx('move'); }
    if (e.k === 'ok') { act(0); sfx('ok'); }
    if (A.scr !== 'play' || !A.pause) return;
  }
}
// une gélule (segment épais) en coordonnées de la partie
function boxCap(g, P, s, x1, y1, x2, y2, r, fill, line) {
  const [a, b] = P(x1, y1), [c, d] = P(x2, y2), R = r * s, an = Math.atan2(d - b, c - a);
  g.fillStyle = fill; g.strokeStyle = line; g.beginPath(); g.arc(a, b, R, an + Math.PI / 2, an - Math.PI / 2); g.arc(c, d, R, an - Math.PI / 2, an + Math.PI / 2); g.closePath(); g.fill(); g.stroke();
}
// les zones des coups : rouge = frappe, violet = prise, vert = le corps qu'on peut toucher
function drawBoxes(g, S, P, s) {
  g.save(); g.lineWidth = 2;
  for (const F of S.fs) {
    if (F.out || F.dead) continue;
    const inv = F.inv > 0; for (const c of hurtCaps(S, F)) boxCap(g, P, s, c[0], c[1], c[2], c[3], c[4], inv ? 'rgba(120,200,255,0.2)' : 'rgba(90,240,120,0.2)', inv ? '#8fd0ff' : '#5af07a');
    if (F.act !== 'att') continue;
    const M = CHARS[F.ci].moves[F.mv]; if (!M || !M.hb) continue;
    for (const h of M.hb) {
      if (F.af < h.s || F.af > h.e) continue;
      const gr = h.t === 'g', x1 = F.x + h.x * F.face, y1 = F.y + h.y;
      boxCap(g, P, s, x1, y1, h.x2 === undefined ? x1 : F.x + h.x2 * F.face, h.y2 === undefined ? y1 : F.y + h.y2, h.r, gr ? 'rgba(190,110,255,0.35)' : 'rgba(255,60,60,0.38)', gr ? '#d8a0ff' : '#ff5a5a');
    }
  }
  for (const p of S.pr) { const [x, y] = P(p.x, p.y); g.fillStyle = 'rgba(255,60,60,0.3)'; g.strokeStyle = '#ff5a5a'; g.beginPath(); g.arc(x, y, (p.r || 10) * s, 0, 7); g.fill(); g.stroke(); }
  g.restore();
}
// le panneau des chiffres (en haut à gauche) et le menu de pause
function drawTrain(A, g) {
  if (A.tuto) { drawTuto(A, g); return; }
  const S = A.S, T = A.trn, me = S.fs[0], C = CHARS[me.ci];
  A.ui(g);
  g.fillStyle = 'rgba(10,6,20,0.72)'; g.fillRect(40, 40, 560, 250); g.fillStyle = '#ff8a2a'; g.fillRect(40, 40, 6, 250);
  txt(g, A.tr('ENTRAÎNEMENT'), 70, 86, 34, '#ffffff', 'left', { it: 'italic' });
  const k = me.act === 'att' ? me.mv : T.last && T.last.k, st = k ? moveStats(C, k) : null;
  if (k && st) {
    txt(g, A.tr(moveName(C, k)), 70, 132, 28, '#ffd34a', 'left', { w: 700, lw: 3 });
    txt(g, A.tr('Touche à l’image') + ' ' + st.s + '   ·   ' + A.tr('Dure') + ' ' + st.f + ' ' + A.tr('images'), 70, 170, 24, '#e8e0f8', 'left', { w: 700, lw: 3 });
  } else txt(g, A.tr('Frappe le mannequin pour voir les chiffres'), 70, 150, 24, '#c8bcd8', 'left', { w: 700, lw: 3 });
  if (T.last) txt(g, A.tr('Dégâts') + ' ' + Math.round(T.last.d * 10) / 10 + ' %   ·   ' + A.tr('Éjection') + ' ' + T.last.kb, 70, 210, 24, '#e8e0f8', 'left', { w: 700, lw: 3 });
  if (T.adv !== null) txt(g, A.tr('Avantage') + ' ' + (T.adv > 0 ? '+' : '') + T.adv + ' ' + A.tr('images'), 70, 250, 24, T.adv >= 0 ? '#7af08a' : '#ff7a6a', 'left', { w: 700, lw: 3 });
  const cb = A.V.combo[0]; if (cb && cb.n >= 2) txt(g, A.tr('Combo') + ' ' + cb.n + ' · ' + Math.round(cb.d) + ' %', 580, 86, 26, '#ffd34a', 'right', { w: 700, lw: 3 });
  if (!A.pause) { txt(g, A.tr('Start ou Échap : menu de l’entraînement'), 1880, 60, 22, '#c8bcd8', 'right', { w: 700, lw: 3 }); return; }
  // le menu
  g.fillStyle = 'rgba(8,4,16,0.6)'; g.fillRect(0, 0, UI_W, UI_H);
  txt(g, A.tr('ENTRAÎNEMENT'), 960, 250, 72, '#ffffff', 'center', { it: 'italic' });
  const mv = trainMoves(C), dm = S.fs[1];
  const rows = [
    [A.tr('Mannequin'), A.tr(TRAIN_DUMMY[T.dm])], [A.tr('Dégâts du mannequin'), Math.round(dm.dmg) + ' %'],
    [A.tr('Démo du coup'), A.tr(moveName(C, mv[T.demoI] || 'jab'))],
    [A.tr('Zones des coups'), A.tr(T.boxes ? 'Visibles' : 'Cachées')], [A.tr("Quitter l'entraînement"), '']
  ];
  rows.forEach(([a, b], i) => {
    const y = 350 + i * 84, on = i === T.mi;
    row(A, g, 520, y - 10, 880, 72, on);
    txt(g, a, 560, y + 38, 34, on ? '#1a0a04' : '#ffffff', 'left', { it: 'italic', st: !on });
    if (b) txt(g, (on && i < 4 ? '◀  ' : '') + b + (on && i < 4 ? '  ▶' : ''), 1360, y + 38, 30, on ? '#1a0a04' : '#ffd34a', 'right', { it: 'italic', st: !on, mw: 500 });
    hot(A, 520, y - 10, 880, 72, () => { T.mi = i; if (i === 1 || i === 2 || i === 4) { const ev = [{ k: 'ok' }]; trainPause(A, ev); } else trainPause(A, [{ k: 'right' }]); }, () => { T.mi = i; });
  });
  txt(g, A.tr('↑↓ : choisir · ←→ : changer · A : valider (démo, remise à 0) · Start : reprendre'), 960, 900, 24, '#c8bcd8', 'center', { w: 700, lw: 3 });
}
