// L'ordinateur, du niveau 1 (il hésite, rate ses retours, ne se protège presque pas) au niveau 9 (réagit vite, choisit le bon coup selon
// la position et le pourcentage, se protège, esquive, revient sur l'arène, oriente son éjection). Il ne triche pas : il joue avec les
// mêmes touches qu'un joueur, calculées à partir de ce qu'il voit. Son hasard à lui est dans F.ai (jamais celui de la partie).
const CPU_G = ['jab', 'ftilt', 'utilt', 'dtilt', 'fsmash', 'usmash', 'dsmash', 'grab', 'nspec', 'sspec', 'dspec'];
const CPU_A = ['nair', 'fair', 'bair', 'uair', 'dair', 'nspec', 'sspec'];
const cpuReach = {};
function reachOf(C, key) {
  const id = C.id + ':' + key; if (cpuReach[id]) return cpuReach[id];
  const M = C.moves[key], hb = M.hb || [];
  const s0 = hb.length ? Math.min(...hb.map(h => h.s)) : 99;
  const boxes = hb.filter(h => h.s <= s0 + 4);
  // un projectile : sa portée d'après sa vitesse et sa durée (ou là où il s'arrête s'il revient, comme un disque)
  const src = M.on ? String(M.on) : '', proj = /spawnProj/.test(src);
  let range = 0;
  if (proj) { const num = (re, d) => +((src.match(re) || [0, d])[1]), vx = num(/vx: ([\d.]+)/, 10), life = num(/life: (\d+)/, 60), ax = num(/ax: -([\d.]+)/, 0);
    range = /home/.test(src) ? 900 : ax ? vx * vx / (2 * ax) + 60 : vx * life + 60; }
  return (cpuReach[id] = { s0, e1: hb.length ? Math.max(...hb.map(h => h.e)) : 0, boxes, proj, range, d: boxes.reduce((a, h) => Math.max(a, h.d || 0), 0), kb: boxes.reduce((a, h) => Math.max(a, (h.b || 0) + (h.g || 0)), 0) });
}
// le danger de l'arène (événements) pour ce perso : où aller, sauter, descendre, ne pas sauter
function cpuHazard(S, st, F) {
  if (!S.eon) return null;
  const id = st.id, near = () => st.plats.filter(p => !p.hide).reduce((a, p) => !a || Math.abs((p.x1 + p.x2) / 2 - F.x) < Math.abs((a.x1 + a.x2) / 2 - F.x) ? p : a, null);
  if (id === 'forge') { const L = lavaAt(S.f + 40); if (!L || F.gnd >= 100) return L ? { stay: 1 } : null; const p = near(); if (!p) return null; const px = (p.x1 + p.x2) / 2;
    const under = Math.abs(px - F.x) < (p.x2 - p.x1) / 2 + 40;
    return { x: under && F.gnd < 0 ? sgn(px - F.x) * 0.4 : sgn(px - F.x), jump: under && F.gnd >= 0, djump: F.gnd < 0 && F.vy > 0 && F.y > p.y - 10 && F.dj > 0, stay: 1 }; }
  if (id === 'train') { const B = bridgeAt(S.f + 30); if (!B || B.x < F.x - 120) return null; return { down: 1, nojump: 1 }; }
  if (id === 'glacier') { for (const I of iciclesAt(S.f + 20)) if (I.broke == null && Math.abs(F.x - I.x) < 100) return { x: sgn(F.x - I.x) || 1 }; return null; }
  if (id === 'recif') { const W = waveAt(S.f + 25); if (!W || W.warn != null && W.warn < 0.5) return null; const ahead = (F.x - W.x) * W.d; return ahead > 0 && ahead < 260 && F.gnd >= 0 ? { jump: 1 } : null; }
  return null;
}
const cpuMir = (i, s) => Object.assign({}, i, { x: i.x * s, cx: i.cx * s });
// une touche gardée d'une image à l'autre n'est pas un nouvel appui : on retient ce qui était enfoncé (ai.pb) pour relâcher avant de rappuyer
function cpuInput(S, port) {
  const o = cpuDecide(S, port), ai = S.fs[port].ai; if (!ai) return o;
  if (o.cx && o.cx === ai.pcx) o.cx = 0; if (o.cy && o.cy === ai.pcy) o.cy = 0;  // pareil pour le stick droit (les smashs, les aériens)
  ai.pb = o.b; ai.pcx = o.cx; ai.pcy = o.cy; return o;
}
function cpuDecide(S, port) {
  const F = S.fs[port], L = F.cpu, st = STAGES[S.st];
  const out = { x: 0, y: 0, cx: 0, cy: 0, b: 0 };
  if (!F.ai) F.ai = { r: (port + 1) * 7919 + S.st * 31, t: 0, x: 0, y: 0, hold: 0, wait: 0, mode: '', pcd: 60 };
  const ai = F.ai, R = () => { ai.r = (Math.imul(ai.r, 1103515245) + 12345) & 0x7fffffff; return ai.r / 0x7fffffff; };
  if (F.out || F.dead || S.go > 0 || S.over !== -1) return out;
  if (ai.pcd > 0) ai.pcd--;  // il ne lance pas ses projectiles sans arrêt : il attend un peu entre deux
  const C = CHARS[F.ci], sol = solNear(st, F.x), skill = L / 9;
  const foes = S.fs.filter(T => T !== F && !T.out && !T.dead);
  if (!foes.length) return out;
  const T = foes.reduce((a, b) => Math.abs(b.x - F.x) + Math.abs(b.y - F.y) < Math.abs(a.x - F.x) + Math.abs(a.y - F.y) ? b : a);
  const CT = CHARS[T.ci], dx = T.x - F.x, dy = (T.y - CT.h / 2) - (F.y - C.h / 2), adx = Math.abs(dx);
  const press = b => { if (!((ai.pb | 0) & b)) out.b |= b; }, stick = (x, y) => { out.x = clamp(x, -1, 1); out.y = clamp(y, -1, 1); };
  // hors de l'arène : ni au-dessus d'un sol ni au-dessus d'une plateforme (les arènes en deux îles, le dirigeable)
  const offstage = !(st.sol.some(s => F.x >= s.x1 - 10 && F.x <= s.x2 + 10 && F.y <= s.y1 + 5) || st.plats.some(p => !p.hide && F.x >= p.x1 && F.x <= p.x2 && F.y <= p.y + 5));
  const homeX = clamp(F.x, sol.x1 + 120, sol.x2 - 120), toStage = sgn(homeX - F.x);
  // en hitstun : il oriente son éjection (DI) vers le haut et l'arène, plus ou moins bien selon le niveau
  if (F.act === 'hurt') { if (R() < skill) stick(toStage * 0.7, -0.7);
    // juste avant de toucher le sol : appuyer sur bouclier pour se relever d'un coup (tech) au lieu de rester couché
    if (F.gnd < 0 && F.vy + F.ky > 1 && (st.sol.some(s => F.x > s.x1 && F.x < s.x2 && F.y > s.y1 - 110 && F.y < s.y1) || st.plats.some(p => !p.hide && F.x > p.x1 && F.x < p.x2 && F.y > p.y - 110 && F.y < p.y)) && R() < skill * 0.9) press(B_S);
    return out; }
  if (F.act === 'tumble' || F.act === 'fall' && F.tum) { if (F.y > -40 && F.vy > 0 && R() < skill * 0.5) press(B_S); }
  if (F.act === 'knock') { if (F.af > 20 + (9 - L) * 8) { const r = R(); if (r < 0.3) press(B_A); else if (r < 0.6) stick(toStage, 0); else press(B_J); } return out; }
  if (F.act === 'held') { if (R() < skill * 0.6) press([B_A, B_B, B_J][Math.floor(R() * 3)]); return out; }
  if (F.act === 'ledge') { if (F.af > 10 + (9 - L) * 6 + R() * 30) { const r = R(); if (r < 0.35) stick(toStage, 0); else if (r < 0.55) press(B_J); else if (r < 0.75) press(B_A); else press(B_S); } return out; }
  if (F.act === 'plat') { if (F.af > 40 + R() * 60) stick(toStage * 0.5, 0); return out; }
  if (F.act === 'hold') {  // lancer vers le bord le plus proche, ou vers le haut à fort pourcentage
    if (F.gt < 6 + (9 - L) * 2) return out;
    if (F.gt < 30 && R() < 0.15) { press(B_A); return out; }
    const edge = sgn(F.x) || 1;
    if (T.dmg > 110 && R() < 0.5) stick(0, -1); else if (T.dmg < 50 && R() < 0.5) stick(0, 1); else stick(edge, 0);
    return out;
  }
  if (F.act === 'help' || F.act === 'hurt') { stick(toStage, 0); return out; }
  // revenir sur l'arène
  if (offstage && F.gnd < 0) {
    if (L <= 2 && R() < 0.02) return out;  // les petits niveaux se trompent parfois
    stick(toStage, 0);
    const ledge = st.ledges.reduce((a, l) => Math.abs(l.x - F.x) < Math.abs(a.x - F.x) ? l : a);
    const below = F.y > ledge.y + 40, far = Math.abs(F.x - ledge.x) > 140;
    // les réacteurs de Volt : B reste appuyé tant qu'il est sous le rebord
    if (F.act === 'att' && F.mv === 'uspec' && CHARS[F.ci].moves.uspec.ia && F.y > ledge.y - 80) { stick(toStage * 0.6, -1); out.b |= B_B; return out; }
    // un spécial du bas qui sert à revenir (l'échange d'Ombre-Lierre) : rec dit s'il ramène sur l'arène maintenant
    const rec = C.moves.dspec && C.moves.dspec.rec;
    if (rec && (F.act === 'fall' || F.act === 'tumble') && (below || far) && rec(S, F, st)) { stick(0, 1); press(B_B); return out; }
    if (F.vy > 0 && (below || far) && F.dj > 0 && (F.act === 'fall' || F.act === 'tumble')) { press(B_J); return out; }
    if (F.vy > 2 && F.dj === 0 && (below || far) && (F.act === 'fall' || F.act === 'tumble') && (F.y > ledge.y - 60 || far)) { stick(toStage * 0.5, -1); press(B_B); return out; }
    return out;
  }
  // enchaîner : un coup qui vient de toucher et qui ouvre un combo sûr contre ce perso (la même liste que l'entraînement, 47-combos.js)
  if (ai.cb) { const c = ai.cb;
    if (c.t0 < 0 && !['att', 'hold', 'jsq', 'land'].includes(F.act)) c.t0 = c.t;
    c.t++;
    if (c.t0 < 0) { if (c.t > 90) ai.cb = null; else return out; }
    else { const k = c.t - 1 - c.t0; if (k > c.end || F.act === 'hurt' || F.act === 'held') ai.cb = null; else return cpuMir(comboFollow(c.fo)(k), c.side); } }
  if (!ai.cb && F.mv && T.by === port && S.f - T.byF < 3 && (T.act === 'hurt' || T.act === 'tumble') && ai.cm !== T.byF && typeof COMBOS !== 'undefined') {
    ai.cm = T.byF;
    const cb = (COMBOS[C.id] || []).find(q => q[1] === F.mv && T.dmg >= q[0] - 12 && T.dmg <= q[0] + 22 && (q[6] >> T.ci & 1));
    if (cb && R() < skill * 0.95) { const fo = cb[4]; ai.cb = { fo, t: 0, t0: -1, side: sgn(T.x - F.x) || F.face, end: fo[0] + (fo[1] === 'a' ? 1 + fo[4] : 0) + 1 }; }
  }
  // un coup qui n'a rien touché : il s'en souvient 3 s et le choisira moins (sinon il relance la même prise ratée sans fin)
  if (F.act === 'att' && F.mv) { ai.lm = F.mv; ai.lc = F.m.con ? 1 : 0; }
  else if (ai.lm) { if (!ai.lc) { ai.miss = ai.miss || {}; ai.miss[ai.lm] = S.f; } ai.lm = ''; }
  // deux coups qui se cognent (rebond) : on ne repart pas pile au même moment que lui, sinon ils se cognent à l'infini
  if (F.act === 'reb') { ai.reb = 1; return out; }
  if (ai.reb) { ai.reb = 0; const r = R(); if (r < 0.4) { ai.wait = 4 + Math.floor(R() * 12); return out; } if (r < 0.7 && F.gnd >= 0) { press(B_S); ai.hold = B_S; ai.wait = 6 + Math.floor(R() * 8); return out; } }
  // punir hors du bouclier : son coup est fini et il est tout près
  if (F.act === 'shield' && T.act === 'att' && T.mv && adx < 150 + C.r && T.af > reachOf(CT, T.mv).e1 && R() < skill * 0.8) { ai.wait = 0; ai.hold = 0; if (dy < -60) out.cy = -1; else press(B_G); return out; }
  if (F.act === 'att' || F.act === 'jsq' || F.act === 'land' || F.act === 'roll' || F.act === 'spot' || F.act === 'adodge' || F.act === 'shst' || F.act === 'lget' || F.act === 'lroll' || F.act === 'tech' || F.act === 'getupn' || F.act === 'dizzy') {
    if (F.act === 'att' && CHARS[F.ci].moves[F.mv].nx && R() < 0.7) press(B_A);  // finir l'enchaînement du jab
    // la charge à la manière du modèle : il tire quand l'autre est à portée, sinon il range parfois la charge pour plus tard
    const Mc = F.act === 'att' && CHARS[F.ci].moves[F.mv];
    if (Mc && Mc.chgT && F.af === Mc.chg && F.chg > 8) { if (adx < 420 && Math.abs(dy) < 120 && R() < 0.08 + skill * 0.1) press(B_B); else if (F.chg > 40 && R() < 0.01) press(B_S); return out; }
    if (F.act === 'att' && CHARS[F.ci].moves[F.mv].chg && (T.dmg > 60 || CHARS[F.ci].moves[F.mv].chgB && adx > 260 && F.chg < 40) && R() < skill) { press(B_A); if (C.moves[F.mv].chgB) out.b = B_B; }
    if (F.act === 'shst' && R() < skill * 0.4) { if (adx < 90) press(B_G); }
    return out;
  }
  // le temps de réaction : il ne décide que toutes les quelques images
  if (ai.wait > 0) { ai.wait--; out.x = ai.x; out.y = ai.y; if (ai.hold) out.b |= ai.hold; return out; }
  ai.hold = 0;
  // se protéger : l'adversaire attaque tout près
  const threat = T.act === 'att' && adx < 190 + (CT.wpn || 0) && Math.abs(dy) < 160 && T.af < 14;
  if (threat && F.gnd >= 0 && R() < skill * 0.85) {
    const r = R();
    if (r < 0.55) { ai.hold = B_S; ai.wait = 8 + Math.floor(R() * 10); press(B_S); return out; }
    if (r < 0.75) { press(B_S); stick(0, 1); return out; }  // esquive sur place
    if (r < 0.9) { stick(-sgn(dx), 0); press(B_S); return out; }
    if (C.moves.dspec.ctr && T.af < 8) { stick(0, 1); press(B_B); return out; }  // un contre, s'il en a un
    press(B_J); return out;
  }
  if (threat && F.gnd < 0 && !F.ad && !offstage && R() < skill * 0.25) { press(B_S); return out; }  // jamais hors de l'arène : il perdrait son retour
  // un projectile arrive sur lui (dans moins de 16 images) : bouclier, saut par-dessus ou esquive
  const pj = S.pr.find(p => p.o !== F.port && !p.nohit && !p.ghost && p.d > 0 && sgn(F.x - p.x) * sgn(p.vx || 1e-9) > 0 && (Math.abs(F.x - p.x) - p.r - C.r) / Math.max(1, Math.abs(p.vx)) < 16
    && Math.abs(p.y + p.vy * Math.min(16, Math.abs(F.x - p.x) / Math.max(1, Math.abs(p.vx))) - (F.y - C.h / 2)) < C.h / 2 + p.r);
  if (pj && !ai.pj && R() < skill * 0.8) { ai.pj = 8;
    if (F.gnd >= 0) { const r = R(); if (r < 0.5) { ai.hold = B_S; ai.wait = 10; press(B_S); } else if (r < 0.85 && pj.y > F.y - C.h * 0.8) { press(B_J); ai.hold = B_J; ai.wait = 6; } else press(B_S); return out; }
    if (!F.ad && !offstage && R() < 0.4) { press(B_S); return out; } }
  if (ai.pj) ai.pj--;
  // les événements de l'arène : monter avant la lave, rester bas sous le pont, s'écarter des stalactites, sauter la vague
  const hz = cpuHazard(S, st, F);
  if (hz && R() < 0.35 + skill * 0.65) {
    if (hz.down) { if (F.gnd >= 100) { stick(0, 1); ai.y = 1; ai.wait = 3; return out; } if (F.gnd < 0 && F.vy > 0) { stick(sgn(dx) * 0.3, 1); return out; } }
    if (hz.x != null) { stick(hz.x, 0); if (hz.jump || hz.djump) { press(B_J); ai.hold = B_J; } ai.x = out.x; ai.y = 0; ai.wait = hz.jump ? 7 : 2; return out; }
    if (hz.jump && F.gnd >= 0) { press(B_J); ai.hold = B_J; ai.wait = 6; return out; }
  }
  // il est à découvert (fin de coup, atterrissage lourd, couché, sonné) : on le punit presque toujours
  const open = T.act === 'land' && T.ll > 6 || T.act === 'att' && T.mv && T.af > reachOf(CT, T.mv).e1 + 2 || T.act === 'knock' || T.act === 'dizzy' || T.act === 'shoff';
  // choisir un coup qui toucherait là où sera l'adversaire
  const moves = F.gnd >= 0 ? CPU_G : CPU_A;
  let best = null, bs = 0;
  for (const k of moves) {
    const M = C.moves[k]; if (!M) continue;
    const rc = reachOf(C, k);
    if (rc.proj) { if (ai.pcd <= 0 && adx > 220 && adx < rc.range * 0.85 && Math.abs(dy) < 120 && sgn(dx) === F.face) { const sc = 0.6 + R() * 0.6; if (sc > bs) { bs = sc; best = k; } } continue; }
    if (!rc.boxes.length) continue;
    const t = rc.s0, px = T.x + (T.vx + T.kx) * t - (F.x + F.vx * t), py = T.y + (T.vy + T.ky) * t * 0.5 - F.y;
    let face = F.face; if (F.gnd >= 0 && /^(fsmash|ftilt|sspec)$/.test(k)) face = sgn(px) || F.face;  // une prise part toujours devant lui
    let ok = false;
    for (const h of rc.boxes) { const hx = h.x * face, hy = h.y; const yy = clamp(hy, py - CT.h + CT.r, py - CT.r); if ((px - hx) ** 2 + (yy - hy) ** 2 <= (h.r + CT.r) ** 2) { ok = true; break; } }
    if (!ok) continue;
    let sc = (rc.d + 2) * (1 + rc.kb / 200) * (0.5 + R());
    if (T.dmg > 95 && /smash|fair|bair/.test(k)) sc *= 1 + skill * 2;
    if (T.dmg < 60 && /jab|tilt|nair|uair|grab/.test(k)) sc *= 1.4;
    if ((T.act === 'shield' || T.act === 'shst') && k === 'grab') sc *= 4;
    if (k === 'grab' && (T.act === 'shield' || T.act === 'idle')) sc *= 1.3;
    if (ai.miss && S.f - (ai.miss[k] || -1e9) < 180) sc *= 0.3;
    if (rc.s0 > 12 && !open) sc *= T.dmg > 90 ? 0.8 : 0.35 + (1 - skill) * 0.4;  // un coup lent ne part que sur une ouverture (ou pour finir)
    if (sc > bs) { bs = sc; best = k; }
  }
  if (best && F.gnd >= 0 && /^(dashatk|sspec)$/.test(best) && (F.face > 0 ? sol.x2 - F.x : F.x - sol.x1) < 220) best = null;  // pas de coup qui fonce vers le vide
  if (best && R() < (open ? 0.3 + skill * 0.7 : 0.15 + 0.85 * skill ** 1.5)) {
    const want = best;
    if (reachOf(C, want).proj) ai.pcd = Math.floor(60 + R() * 90 - L * 3);
    ai.wait = Math.max(0, Math.floor((9 - L) * 1.6 + R() * (10 - L) * (open ? 0.3 : 1)));
    if (F.gnd >= 0) {
      const side = sgn(dx) || F.face;
      if (want === 'jab') press(B_A);
      else if (want === 'ftilt') { stick(side * 0.5, 0); press(B_A); }
      else if (want === 'utilt') { stick(0, -0.5); press(B_A); }
      else if (want === 'dtilt') { stick(0, 0.5); press(B_A); }
      else if (want === 'fsmash') { out.cx = side; }
      else if (want === 'usmash') { out.cy = -1; }
      else if (want === 'dsmash') { out.cy = 1; }
      else if (want === 'grab') press(B_G);
      else if (want === 'nspec') press(B_B);
      else if (want === 'sspec') { stick(side, 0); press(B_B); }
      else if (want === 'dspec') { stick(0, 1); press(B_B); }
    } else {
      const side = F.face;
      if (want === 'nair') press(B_A);
      else if (want === 'fair') out.cx = side;
      else if (want === 'bair') out.cx = -side;
      else if (want === 'uair') out.cy = -1;
      else if (want === 'dair') out.cy = 1;
      else if (want === 'nspec') press(B_B);
      else if (want === 'sspec') { stick(sgn(dx), 0); press(B_B); }
    }
    return out;
  }
  // se déplacer : s'approcher, sauter vers lui, ne pas tomber de l'arène
  const want = adx > 70 + (C.wpn || 0) * 0.6 ? sgn(dx) : 0;
  let mx = want, my = 0;
  if (F.gnd >= 0) {
    const nj = hz && hz.nojump;
    if (!nj && dy < -110 && adx < 260 && R() < 0.15 + skill * 0.3) { press(B_J); ai.hold = B_J; ai.wait = 4; }
    else if (!nj && adx > 130 && adx < 320 && Math.abs(dy) < 60 && R() < 0.03 + skill * 0.05) { press(B_J); mx = want; }  // petit saut vers lui : le coup aérien sortira en l'air
    else if (want && adx > 330 && R() < 0.5) mx = want;
    else if (want) mx = want * 0.6;
    // freiner avant le bord : une course ou un sprint emporte loin (plus loin encore sur la glace)
    const other = solNear(st, T.x) !== sol;  // il est sur l'autre île (jardin) : on traverse le ravin d'un grand saut
    if (F.gnd < 100 && mx) { const room = mx > 0 ? sol.x2 - F.x : F.x - sol.x1, run = F.act === 'dash' || F.act === 'run' ? Math.abs(F.vx) * 7 : Math.abs(mx) > 0.8 ? C.dash * 18 : 30;
      if (other && sgn(dx) === sgn(mx)) { mx = sgn(dx); if (room < 120 && !(hz && hz.nojump)) { press(B_J); ai.hold = B_J; ai.wait = 8; } }
      else if (room < run / GLISSE ** 0.5 + 40) mx = 0; }
    if (F.gnd >= 100 && dy > 120 && !(hz && hz.stay) && R() < 0.1) { stick(0, 1); ai.y = 1; }
  } else {
    mx = sgn(dx) * 0.8;
    // ne pas le suivre dans le vide sans saut pour revenir
    if (F.dj === 0 && !st.sol.some(s => F.x + F.vx * 20 > s.x1 + 10 && F.x + F.vx * 20 < s.x2 - 10)) mx = toStage;
    if (!(hz && hz.nojump) && dy < -60 && F.dj > 0 && F.vy > 0 && R() < 0.08 + skill * 0.1) press(B_J);
    if (F.vy > 0 && dy > 60 && R() < skill * 0.05) my = 1;
  }
  stick(mx, my || out.y);
  ai.x = out.x; ai.y = out.y; ai.wait = Math.floor((9 - L) * 1.4 + R() * 4);
  return out;
}
