// Le tutoriel : dix petites leçons contre un mannequin, sur le Sanctuaire. On s'appuie sur l'entraînement (les vies ne baissent jamais,
// les flèches de la DI) ; chaque leçon a une liste d'objectifs à cocher dans l'ordre, détectés d'après les événements de la partie.
// Seulement en local : le tutoriel ne touche jamais la simulation en dehors des placements de départ (comme la démo de l'entraînement).
// une étape : [texte, nombre de fois, test (renvoie combien de fois c'est arrivé à cette image), replacer le joueur hors de l'arène après]
const TUTO = [
  { t: 'Bouger', tip: 'Pousse le stick à moitié pour marcher, à fond pour courir.', st: [
    ['Marche', 1, c => c.me.act === 'walk'],
    ['Cours : pousse le stick à fond', 1, c => c.me.act === 'run'],
    ["Accroupis-toi : le bas", 1, c => c.me.act === 'crouch']] },
  { t: 'Sauter', tip: 'Tu peux sauter une deuxième fois en l\'air. Un appui très court fait un petit saut.', st: [
    ['Saute ({j})', 1, c => c.ev.some(e => e.t === 'jump' && e.p === 0)],
    ["Saute encore en l'air : le double saut", 2, c => c.ev.filter(e => e.t === 'djump' && e.p === 0).length],
    ['Petit saut : un appui très court', 1, c => c.ev.some(e => e.t === 'jump' && e.p === 0 && !e.full)]] },
  { t: 'Attaquer', tip: '{a} avec ou sans direction : chaque direction donne un coup différent.', st: [
    ['Frappe le mannequin ({a})', 5, c => c.hits.length],
    ["Coup en l'air : saute puis {a}", 2, c => c.me.gnd < 0 ? c.hits.length : 0],
    ['Coup en courant : cours puis {a}', 1, c => c.ev.some(e => e.t === 'swing' && e.p === 0 && e.mv === 'dashatk')]] },
  { t: 'Les smashs', tip: 'Pousse le stick d\'un coup sec en appuyant sur {a} (ou {sm} au clavier). Garde le bouton pour charger.', dmg: 120, st: [
    ['Touche avec un smash', 2, c => c.hits.filter(() => /smash/.test(c.me.mv)).length],
    ['Charge un smash en gardant le bouton', 1, c => c.ev.some(e => e.t === 'charge' && e.p === 0) && /smash/.test(c.me.mv)],
    ['Éjecte le mannequin (il est à 120 %)', 1, c => c.dm.dead > 0]] },
  { t: 'Les spéciaux', tip: '{b} seul ou avec une direction : quatre coups spéciaux, un par direction.', st: [
    ['Spécial ({b})', 1, c => c.sw('nspec')],
    ['Spécial de côté : {b} + côté', 1, c => c.sw('sspec')],
    ['Spécial haut : {b} + haut (il te ramène sur l\'arène)', 1, c => c.sw('uspec')],
    ['Spécial bas : {b} + bas', 1, c => c.sw('dspec')]] },
  { t: 'Le bouclier', tip: 'Garde {s} : le bouclier rapetisse quand il prend des coups. Ne le garde pas trop longtemps !', dm: 'atk', st: [
    ['Bloque 3 coups du mannequin ({s})', 3, c => c.ev.filter(e => e.t === 'shield' && e.q === 0).length],
    ['Lâche le bouclier et frappe tout de suite', 2, c => c.S.f - c.tu.shF < 40 ? c.hits.length : 0]] },
  { t: 'Les esquives', tip: 'Pendant une esquive, tu ne peux pas être touché. En l\'air, une seule esquive par saut.', st: [
    ['Roulade : {s} + côté', 1, c => c.me.act === 'roll'],
    ['Esquive sur place : {s} + bas', 1, c => c.me.act === 'spot'],
    ["Esquive en l'air : saute puis {s}", 1, c => c.me.act === 'adodge']] },
  { t: 'Les prises', tip: 'La prise passe à travers le bouclier. Pendant que tu tiens le mannequin, pousse le stick pour le lancer.', st: [
    ['Attrape le mannequin ({g})', 1, c => c.ev.some(e => e.t === 'grab' && e.p === 0)],
    ['Frappe-le pendant que tu le tiens ({a})', 1, c => c.me.hold >= 0 ? c.hits.length : 0],
    ['Lance-le dans 3 directions', 3, c => c.ev.some(e => e.t === 'swing' && e.p === 0 && /throw$/.test(e.mv) && !c.tu.thr[e.mv] && (c.tu.thr[e.mv] = 1)) ? 1 : 0]] },
  { t: 'Les rebords', tip: 'Reviens avec le double saut et {b} + haut. Accroché au rebord, tu es invincible un instant.', place: 1, st: [
    ['Reviens et accroche-toi au rebord', 1, c => c.ev.some(e => e.t === 'ledge' && e.p === 0)],
    ["Remonte : vers l'arène", 1, c => c.me.act === 'lget', 1],
    ['Accroche-toi et roule : {s}', 1, c => c.me.act === 'lroll', 1],
    ['Accroche-toi et attaque : {a}', 1, c => c.sw('ledgeatk'), 1]] },
  { t: 'La DI', tip: 'Quand un coup t\'éjecte, pousse le stick vers le haut ou vers l\'arène : ta trajectoire tourne (flèche colorée) et tu survis plus longtemps.', dm: 'smash', pdmg: 90, st: [
    ['Fais-toi frapper en poussant le stick', 3, c => c.ev.filter(e => e.t === 'hit' && e.q === 0 && e.kb > 30 && c.me.kd0 && Math.abs(Math.atan2(c.me.kd0[1], c.me.kd0[0]) - e.ang) > 0.05).length]] }
];
// le nom de la touche de chaque action, d'après l'appareil qui joue (manette s'il y en a une, sinon le clavier 1)
function tutoKey(k) {
  if (padsNow().length) return k === 'sm' ? padName(0) + ' + stick' : padName((IN.pad || PAD0)[k][0]);
  return keyName((IN.devMap.k0 || KEYMAP[0])[k][0]);
}
const tutoFmt = (A, s) => A.tr(s).replace(/\{(\w+)\}/g, (_, k) => tutoKey(k));
function tutoStart(A, i = 0) {
  const me = A.save.last[0] ?? 0, kael = CHARS.findIndex(C => C.id === 'kael'), dum = me === kael ? CHARS.findIndex(C => C.id === 'volt') : kael;
  A.mode = 'cpu'; A.train = true; A.stg = 0; A.gm = 0; A.stocks = 3; A.evt = 0;
  A.slots = [{ dev: 'any', ci: me, pal: 0, ready: true, cpu: 0, cur: me }, { dev: 'cpu', ci: dum, pal: 0, ready: true, cpu: 1, cur: dum }];
  startMatch(A);
  A.save.last[1] = A.save.last[1] ?? dum;
  A.trn.boxes = false;
  const L = TUTO[i];
  A.tuto = { i, s: 0, n: 0, win: 0, shF: -99, thr: {}, gt: 0, mi: 0 };
  if (L.place) tutoPlace(A);
}
// le joueur dans le vide, à côté du rebord droit (pour la leçon des rebords)
function tutoPlace(A) {
  const S = A.S, F = S.fs[0], st = STAGES[S.st], L = st.ledges[1];
  Object.assign(F, { x: L.x + 150, y: L.y + 30, vx: -2, vy: -6, kx: 0, ky: 0, gnd: -1, dj: CHARS[F.ci].jumps - 1, ad: 0, ledge: -1, lgc: 0 });
  setAct(F, 'fall'); A.tuto.gt = 0;
}
// le mannequin : immobile, ou il vient frapper (bouclier), ou il sort un smash (DI)
function tutoDummyIn(A, i) {
  const S = A.S, D = S.fs[i], P = S.fs[0], m = TUTO[A.tuto.i].dm, dx = P.x - D.x, near = Math.abs(dx) < CHARS[D.ci].r + CHARS[P.ci].r + 70;
  if (!m || P.dead || D.dead || A.tuto.win) return NOIN;
  if (!near) return { x: sgn(dx) * 0.5, y: 0, cx: 0, cy: 0, b: 0 };
  if (D.face !== sgn(dx)) return { x: sgn(dx) * 0.3, y: 0, cx: 0, cy: 0, b: 0 };
  if (m === 'atk') return { x: 0, y: 0, cx: 0, cy: 0, b: S.f % 50 === 0 ? B_A : 0 };
  return { x: 0, y: 0, cx: S.f % 90 === 0 ? sgn(dx) : 0, cy: 0, b: 0 };
}
// après chaque image : on coche les objectifs
function tutoAfter(A) {
  const S = A.S, T = A.tuto, L = TUTO[T.i], me = S.fs[0], dm = S.fs[1];
  if (T.win) { if (--T.win === 0) { if (T.i + 1 < TUTO.length) tutoStart(A, T.i + 1); else tutoEnd(A, true); } return; }
  const ev = S.ev.filter(e => e.f === S.f - 1), hits = ev.filter(e => e.t === 'hit' && e.p === 0 && e.q === 1);
  if (ev.some(e => e.t === 'shield' && e.q === 0)) T.shF = S.f;
  if (L.pdmg && me.gnd >= 0 && me.act !== 'hurt') me.dmg = Math.max(me.dmg, L.pdmg);  // la DI : le joueur reste assez haut en dégâts pour être éjecté loin
  if (L.dmg && !dm.dead) dm.dmg = Math.max(dm.dmg, T.s >= 2 ? L.dmg : 0);
  const step = L.st[T.s], c = { S, me, dm, ev, hits, tu: T, sw: k => ev.some(e => e.t === 'swing' && e.p === 0 && e.mv === k) };
  T.n += +step[2](c) || 0;
  if (T.n >= step[1]) {
    T.n = 0; T.s++; sfx('pick');
    if (T.s >= L.st.length) { T.win = 110; sfx('go'); A.save.tuto = Math.max(A.save.tuto | 0, T.i + 1); achieve(A, 'tuto' + (T.i + 1)); if (TUTO.every((_, k) => A.save.ach.includes('tuto' + (k + 1)))) achieve(A, 'tuto'); return; }
    if (step[3]) tutoPlace(A);
  }
  // la leçon des rebords : remis dans le vide après un moment sur l'arène, s'il doit encore s'accrocher
  if (L.place && me.gnd >= 0 && freeAct(me.act) && ++T.gt > 70) tutoPlace(A);
}
function tutoEnd(A, done) {
  A.tuto = null; A.train = false; A.pause = false; musicPlay('menu');
  if (done) A.toasts.push({ s: A.tr('Tutoriel terminé !'), d: A.tr('Tu connais toutes les bases. À toi de jouer !'), t: 0 });
  go(A, 'main');
}
// la pause du tutoriel
const TUTO_MENU = ['Reprendre', 'Recommencer la leçon', 'Leçon suivante', 'Leçon précédente', 'Quitter le tutoriel'];
function tutoPause(A, ev) {
  const T = A.tuto, N = TUTO_MENU.length;
  const act = i => { const k = T.i; if (i === 0) A.pause = false; else if (i === 1) tutoStart(A, k); else if (i === 2) tutoStart(A, Math.min(TUTO.length - 1, k + 1)); else if (i === 3) tutoStart(A, Math.max(0, k - 1)); else tutoEnd(A, false); };
  for (const e of ev) {
    if (e.k === 'up') { T.mi = (T.mi + N - 1) % N; sfx('move'); }
    if (e.k === 'down') { T.mi = (T.mi + 1) % N; sfx('move'); }
    if (e.k === 'ok') { sfx('ok'); act(T.mi); return; }
  }
}
function drawTuto(A, g) {
  const T = A.tuto, L = TUTO[T.i];
  A.ui(g);
  const rows = L.st.length, h = 190 + rows * 52 + 64;
  g.fillStyle = 'rgba(8,8,16,0.8)'; g.fillRect(40, 40, 820, h); g.fillStyle = '#ffd23a'; g.fillRect(40, 40, 820, 8);
  txt(g, A.tr('LEÇON') + ' ' + (T.i + 1) + ' / ' + TUTO.length, 70, 92, 26, '#ffd23a', 'left', { st: false, w: 900 });
  txt(g, A.tr(L.t).toUpperCase(), 70, 150, 50, '#ffffff', 'left', { lw: 4 });
  L.st.forEach(([s, n], i) => {
    const y = 210 + i * 52, done = i < T.s, cur = i === T.s;
    g.fillStyle = done ? '#2ee08a' : cur ? '#ffffff' : 'rgba(255,255,255,0.25)'; g.fillRect(72, y - 14, 30, 30);
    if (done) txt(g, '✓', 87, y + 11, 28, '#0b0b14', 'center', { st: false, w: 900 });
    txt(g, tutoFmt(A, s) + (n > 1 ? '  (' + (done ? n : cur ? T.n : 0) + ' / ' + n + ')' : ''), 122, y + 11, 27, done ? '#9af0c0' : cur ? '#ffffff' : '#8a8aa0', 'left', { st: false, w: cur ? 800 : 600, mw: 720 });
  });
  txt(g, tutoFmt(A, L.tip), 70, 210 + rows * 52 + 30, 22, '#c8c8d8', 'left', { st: false, mw: 770 });
  if (T.win) { const k = Math.min(1, (110 - T.win) / 12); g.save(); g.globalAlpha = k;
    g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(560, 430); g.lineTo(1420, 430); g.lineTo(1360, 590); g.lineTo(500, 590); g.fill();
    txt(g, A.tr(T.i + 1 < TUTO.length ? 'BRAVO !' : 'TUTORIEL TERMINÉ !'), 960, 540, 96, '#0b0b14', 'center', { st: false }); g.restore(); }
  if (!A.pause) { txt(g, A.tr('Start ou Échap : menu du tutoriel'), 1880, 60, 22, '#c8c8d8', 'right', { w: 700, lw: 3 }); return; }
  g.fillStyle = 'rgba(8,4,16,0.65)'; g.fillRect(0, 0, UI_W, UI_H);
  txt(g, A.tr('TUTORIEL'), 960, 300, 72, '#ffffff', 'center', { it: 'italic' });
  TUTO_MENU.forEach((s, i) => {
    const y = 380 + i * 84, on = i === T.mi;
    if (on) tile(g, 600, y - 10, 720, 72, '#ffd23a', true, 0.2);
    txt(g, A.tr(s), 960, y + 38, 34, on ? '#0b0b14' : '#ffffff', 'center', { st: !on });
    hot(A, 600, y - 10, 720, 72, () => { T.mi = i; tutoPause(A, [{ k: 'ok' }]); }, () => { T.mi = i; });
  });
}
