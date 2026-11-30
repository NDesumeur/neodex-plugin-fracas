// La simulation d'une partie : déplacements, sauts, rebords, boucliers, esquives, prises, coups et éjections, dans l'esprit des jeux de
// combat à plateformes : plus on a de pourcentage, plus on part loin, et on perd une vie en sortant de l'écran.
// Unités : pixels d'un écran 1080p (un perso fait 130 à 200 de haut), vitesses en pixels par image. y descend.
const PSHIELD = 4, STALE = [0.08, 0.07594, 0.07188, 0.06782, 0.06376, 0.0597, 0.05564, 0.05158, 0.04752];
const KB_SCALE = 0.24, KB_DECAY = 0.41, HITSTUN = 0.4, LEDGE_HANG = 300, SHIELD_MAX = 50, RESPAWN_Y = -470;
const BUF = 9;  // une touche appuyée reste en mémoire 9 images : le coup sort dès que le perso peut agir (comme dans Smash)
const AIR_ACTS = new Set(['fall', 'help', 'tumble', 'adodge', 'ledge', 'lget', 'lroll', 'plat', 'trump', 'dead']);

const ORB_OFF = new Set(['shield', 'shst', 'adodge', 'roll', 'spot', 'held']);
const FUEL_MAX = 143;  // Volt : images de vol de ses réacteurs (le Robo Burner de R.O.B.)
function newFighter(ci, port, x, face, stocks, cpu) {
  const C = CHARS[ci];
  return { ci, port, x, y: 0, py: 0, vx: 0, vy: 0, kx: 0, ky: 0, face, dmg: 0, stocks, cpu: cpu | 0,
    act: 'idle', af: 0, mv: '', gnd: 0, dj: C.jumps - 1, ff: 0, ad: 0, hs: 0, hl: 0, inv: 0, sh: SHIELD_MAX, shx: 0, shy: 0, ss: 0, ll: 0,
    hit: [], ledge: -1, lt: 0, lc: 0, vb: 0, wt: 0, lw: 0, oil: 0, oilD: 0, lgc: 0, jl: 0, hold: -1, held: -1, gt: 0, mash: 0, chg: 0, store: 0, pg: 0, buf: 0, hcd: 0, stc: 0, stT: 0, stCd: 0, psn: 0, psT: 0, rv: 0, fuel: 0, orbs: 0, tsx: 99, tsy: 99, nx: 0, ny: 0, tech: 99, drop: 0, bb: [0, 0, 0, 0, 0], bc: 0, bcx: 0, bcy: 0, bsm: 0, bsx: 1,
    pin: { x: 0, y: 0, cx: 0, cy: 0, b: 0 }, dead: 0, out: false, kb: 0, tum: 0, hdx: -1, hdy: 0, ngr: 0, by: -1, byF: 0, flash: 0, dizzy: 0, kd: 0, sv: 0,
    m: {}, st: { kos: 0, falls: 0, sd: 0, dealt: 0, taken: 0, combo: 0, best: 0, hits: 0, smash: 0, spec: 0, meteor: 0, ledge: 0, perfect: 0, psh: 0 }, stq: [] };
}
// cfg : { st: indice de l'arène, ps: [{ ci, cpu }], stocks, seed, mode, min }
// les modes : 'vies' (le dernier debout), 'temps' (le plus d'éjections en min minutes), 'endu' (des points de vie), 'ms' (mort subite : une vie, 300 %)
const MODES = ['vies', 'temps', 'endu', 'ms'], ENDU_HP = 150;
function newMatch(cfg) {
  const st = STAGES[cfg.st], n = cfg.ps.length, mode = MODES.includes(cfg.mode) ? cfg.mode : 'vies';
  const lives = mode === 'temps' ? 99 : mode === 'ms' ? 1 : cfg.stocks || 3;
  const fs = cfg.ps.map((p, i) => { const x = st.spawn[i]; const F = newFighter(p.ci, i, x, x < 0 ? 1 : -1, lives, p.cpu); F.gnd = 0; if (mode === 'ms') F.dmg = 300; return F; });
  platPos(st, 0, !!cfg.evt);
  return { f: 0, st: cfg.st, fs, pr: [], rng: (cfg.seed | 0) || 12345, over: -1, endT: 0, lo: st.ledges.map(() => -1), ev: [], n, go: 150, mode, eon: cfg.evt ? 1 : 0, tl: mode === 'temps' ? clamp(cfg.min | 0 || 2, 1, 5) * 3600 : 0 };
}
// la fin du temps : le meilleur score (éjections moins chutes) gagne ; à égalité, mort subite entre les ex aequo
function timeUp(S, st) {
  const sc = S.fs.map(F => F.out ? -1e9 : F.st.kos - F.st.falls), top = Math.max(...sc), win = S.fs.filter((F, i) => sc[i] === top);
  if (win.length === 1) { S.over = win[0].port; S.endT = 0; evt(S, { t: 'game', w: S.over, time: 1 }); return; }
  S.mode = 'ms'; S.pr = []; S.lo = st.ledges.map(() => -1);
  S.fs = S.fs.map((F, i) => { if (!win.includes(F)) { F.out = true; F.act = 'dead'; return F; }
    const x = st.spawn[i], N = newFighter(F.ci, F.port, x, x < 0 ? 1 : -1, 1, F.cpu); N.gnd = 0; N.dmg = 300; N.st = F.st; return N; });
  S.go = 150; evt(S, { t: 'time' });
}
const evt = (S, e) => { e.f = S.f; S.ev.push(e); };

// la boîte qu'on peut toucher : une gélule verticale entre les pieds et la tête
// la bulle du bouclier : centre décalé par le stick (bouclier incliné), rayon qui rétrécit quand il s'use
function shieldBubble(F) { const C = CHARS[F.ci], k = F.sh / SHIELD_MAX; return [F.x + (F.shx || 0) * C.h * 0.16, F.y - C.h * 0.5 + (F.shy || 0) * C.h * 0.16, C.h * (0.32 + 0.3 * k)]; }
// un coup qui passe hors de la bulle touche le corps (comme dans Smash : un bouclier usé laisse dépasser les pieds ou la tête)
function inBubble(F, x, y, r) { const [cx, cy, R] = shieldBubble(F); return Math.hypot(x - cx, y - cy) <= R + r * 0.6; }
// le corps qu'on peut toucher : des gélules sur la tête, le buste, les bras et les jambes, prises sur la pose dessinée à l'écran
// (comme dans Smash, l'arme elle-même ne se fait pas toucher). C.hurt peut grossir une partie (robe, gros bras de pierre…).
const HURT = new WeakMap();
function hurtCaps(S, F) {
  const c = HURT.get(F); if (c && c.f === S.f && c.a === F.act && c.af === F.af && c.x === F.x && c.y === F.y) return c.caps;
  const C = CHARS[F.ci], R = rigOf(C), j = fk(R, poseFor(F, C, S.f)), H = C.h, z = C.hurt || {};
  const rl = H * (z.arm || 0.042), rg = H * (z.leg || 0.05), rt = C.r * (z.torso || 1), rh = R.head * (z.head || 0.9);
  const cap = (a, b, r) => [F.x + a[0] * F.face, F.y + a[1], F.x + b[0] * F.face, F.y + b[1], r];
  const caps = [cap(j.hd, j.hd, rh), cap(j.hip, j.sh, rt), cap(j.sh, j.e1, rl), cap(j.e1, j.w1, rl), cap(j.sh, j.e2, rl), cap(j.e2, j.w2, rl),
    cap(j.hip, j.k1, rg), cap(j.k1, j.f1, rg), cap(j.hip, j.k2, rg), cap(j.k2, j.f2, rg)];
  // intArm / intHead : pendant ces images du coup, les bras (ou la tête) ne peuvent pas être touchés (smash haut de Sheik, smashs de Donkey Kong)
  const M = F.act === 'att' && C.moves[F.mv], in2 = w => w && F.af >= w[0] && F.af <= w[1];
  if (M && (in2(M.intArm) || in2(M.intHead))) { const arm = in2(M.intArm), hd = in2(M.intHead); for (let i = caps.length - 1; i >= 0; i--) if (arm && i >= 2 && i <= 5 || hd && i === 0) caps.splice(i, 1); }
  HURT.set(F, { f: S.f, a: F.act, af: F.af, x: F.x, y: F.y, caps }); return caps;
}
// le point du segment [a, b] le plus proche de p
function segPt(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? clamp(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0; return [ax + dx * t, ay + dy * t]; }
// deux segments : [distance², x, y] avec (x, y) le point de contact sur le premier
function segSeg(ax, ay, bx, by, cx, cy, dx, dy) {
  const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
  const d1 = o(cx, cy, dx, dy, ax, ay), d2 = o(cx, cy, dx, dy, bx, by), d3 = o(ax, ay, bx, by, cx, cy), d4 = o(ax, ay, bx, by, dx, dy);
  if (d1 * d2 < 0 && d3 * d4 < 0) { const t = d1 / (d1 - d2); return [0, ax + (bx - ax) * t, ay + (by - ay) * t]; }  // ils se croisent
  let best = null;
  const keep = (d2, x, y) => { if (!best || d2 < best[0]) best = [d2, x, y]; };
  for (const [px, py] of [[ax, ay], [bx, by]]) { const q = segPt(px, py, cx, cy, dx, dy); keep((px - q[0]) ** 2 + (py - q[1]) ** 2, px, py); }
  for (const [px, py] of [[cx, cy], [dx, dy]]) { const q = segPt(px, py, ax, ay, bx, by); keep((px - q[0]) ** 2 + (py - q[1]) ** 2, q[0], q[1]); }
  return best;
}
// une zone de coup (segment [h1, h2], rayon hr) touche-t-elle le corps de T ? renvoie le point de contact, sinon null
function touchBody(S, T, x1, y1, x2, y2, hr) {
  let best = null;
  for (const c of hurtCaps(S, T)) { const r = segSeg(x1, y1, x2, y2, c[0], c[1], c[2], c[3]); if (r[0] <= (hr + c[4]) ** 2 && (!best || r[0] < best[0])) best = r; }
  return best && [best[1], best[2]];
}

// une image de toute la partie ; ins[i] : les touches du joueur i pour cette image
function step(S, ins) {
  const st = STAGES[S.st];
  stageTick(S, st);
  if (S.go > 0) { S.go--; S.f++; for (const F of S.fs) F.pin = ins[F.port] || NOIN; return; }  // « 3, 2, 1, GO »
  if (S.over !== -1) { S.endT++; S.f++; return; }
  for (const F of S.fs) stepFighter(S, st, F, ins[F.port] || NOIN);
  bodyPush(S, st);
  stepProj(S, st);
  resolveHits(S);
  for (const F of S.fs) blastCheck(S, st, F);
  if (S.mode === 'temps' && S.tl > 0 && --S.tl === 0) { timeUp(S, st); S.f++; return; }
  if (S.ev.length > 40) S.ev = S.ev.filter(e => S.f - e.f < 120);
  const alive = S.fs.filter(F => !F.out);
  if (S.n > 1 && alive.length <= 1) { S.over = alive.length ? alive[0].port : -2; S.endT = 0; evt(S, { t: 'game', w: S.over }); }
  S.f++;
}

// F.m.tb : retourné pendant un coup qui doit le remettre dans son sens (arrière aérien de Morgane) ; coupé avant, il se remet quand même
function setAct(F, a) { if (F.m && F.m.tb) F.face = -F.face; F.act = a; F.af = 0; F.hit = []; F.m = {}; }
function startMove(S, F, key) {
  const C = CHARS[F.ci], M = C.moves[key]; if (!M) return false;
  if (M.once) { if (F.vb) return false; F.vb = 1; }  // une seule fois avant de retoucher le sol, une plateforme ou un rebord (F.vb)
  if (F.m && F.m.tb) F.face = -F.face; F.act = 'att'; F.mv = key; F.af = 0; F.hit = []; F.chg = 0; F.m = {};
  // la charge gardée : pleine (ou sans plein, comme Gorrok), elle part tout de suite ; à moitié (canon de Volt, comme Samus), il reprend la charge là où il l'avait laissée
  if (M.store && F.store) { F.chg = F.store; F.store = 0; if (!M.chgT || F.chg >= M.chgT) F.m.stored = 1; }
  if (M.st) M.st(S, F, C);
  if (/smash$/.test(key)) F.st.smash++; if (/spec$/.test(key)) F.st.spec++;
  evt(S, { t: 'swing', p: F.port, mv: key });
  return true;
}
function toAir(F) { F.gnd = -1; }
function land(S, st, F, g) {
  const C = CHARS[F.ci], a = F.act;
  // un chapeau de champignon (événement de la grotte) : on rebondit au lieu de se poser, sauf touché
  const bp = g >= 100 && S.eon ? st.plats[g - 100] : null;
  if (bp && bp.bounce && a !== 'hurt' && a !== 'tumble' && a !== 'dizzyair') { F.y = bp.y - 1; F.vy = -bp.bounce; F.ky = 0; F.ff = 0; F.dj = C.jumps - 1; F.ad = 0;
    if (a !== 'att') setAct(F, 'fall'); evt(S, { t: 'boing', x: F.x, y: bp.y }); return; }
  F.gnd = g; F.y = surfY(st, g); F.vy = 0; F.ky = 0; F.ff = 0; F.dj = C.jumps - 1; F.ad = 0; F.lc = 0; F.vb = 0;
  if (a === 'hurt' || a === 'tumble') {
    if (F.tech <= 20) { setAct(F, 'tech'); F.vx = 0; F.kx = 0; evt(S, { t: 'tech', x: F.x, y: F.y }); return; }
    if (a === 'tumble' || F.kb >= 80) { setAct(F, 'knock');  // à terre seulement après une vraie culbute (comme Smash) : un lancer à 0 % ne couche pas
    F.kx *= 0.3; F.vx = 0; evt(S, { t: 'thud', x: F.x, y: F.y }); return; }
    if (a === 'hurt' && F.hs > 0) return;  // retombé pendant qu'il est touché : il reste sonné jusqu'au bout (ce qui permet d'enchaîner)
  }
  if (a === 'att') { const M = C.moves[F.mv];
    if (M.air && F.af < M.f) { if (M.land) { M.land(S, F, C); return; }
      const hb = M.hb || [], s0 = hb.length ? hb.reduce((m, h) => Math.min(m, h.s), 99) : 0, e0 = hb.length ? hb.reduce((m, h) => Math.max(m, h.e), 0) : 99;
      F.ll = /air$/.test(F.mv) && hb.length && (M.ac ? F.af < M.ac[0] || F.af >= M.ac[1] : F.af < s0 - 1 || F.af > e0 + 6) ? 3 : M.ll || 8;  // ac : les images sans retombée, si le coup les donne
      if (C.alc && F.m.con && /air$/.test(F.mv)) F.ll = Math.max(3, Math.ceil(F.ll / 2));  // les persos agiles : un aérien qui a touché se pose deux fois plus vite
      setAct(F, 'land'); return; }
    if (M.air) { F.ll = 3; setAct(F, 'land'); return; } return; }
  if (a === 'help') { F.ll = F.m.hll || 22; setAct(F, 'land'); return; }
  if (a === 'adodge') { F.ll = F.m.dir ? 10 : 4; setAct(F, 'land'); F.vx *= 0.5; return; }
  if (a === 'dizzyair') { setAct(F, 'dizzy'); F.dizzy = 230; return; }
  F.ll = 2; setAct(F, 'land');  // un atterrissage simple : 2 images au sol (comme dans Smash Ultimate)
  evt(S, { t: 'land', x: F.x, y: F.y, p: F.port });
}

// la jauge de Pip (comme la Limite de Cloud) : pleine, 15 s plus rapide et plus fort, puis elle repart de 0
const LIMIT_T = 900, BUFC = [];
const buffed = ci => BUFC[ci] || (BUFC[ci] = Object.assign(Object.create(CHARS[ci]), { walk: CHARS[ci].walk * 1.2, run: CHARS[ci].run * 1.2, dash: CHARS[ci].dash * 1.2, air: CHARS[ci].air * 1.15, aacc: CHARS[ci].aacc * 1.2, jv: CHARS[ci].jv * 1.05, djv: CHARS[ci].djv * 1.05 }));
// les postures de Runa (bas B) : chacune change ses forces et ses faiblesses pendant 15 s, puis 4 s d'attente avant la suivante
// st : ses stats (multipliées) ; dm : dégâts portés ; kd : éjection portée ; dt : dégâts reçus ; kt : éjection reçue
const STANCES = [null,  // les Arts Monado de Shulk (Smash Ultimate) : t, leur durée en images
  { nom: 'Vitesse', col: '#5ad8ff', t: 480, st: { walk: 1.6, run: 1.8, dash: 1.8, air: 1.4, aacc: 1.4, jv: 0.85, djv: 0.85 }, dm: 0.7 },
  { nom: 'Saut', col: '#b8ff5a', t: 360, st: { jv: 1.35, djv: 1.35, shv: 1.25, grav: 0.85, air: 1.3 }, dt: 1.3 },
  { nom: 'Armure', col: '#ffb04a', t: 480, st: { walk: 0.75, run: 0.72, dash: 0.75, air: 0.8, jv: 0.86, djv: 0.86 }, kt: 0.68 },
  { nom: 'Force', col: '#ff4a5a', t: 600, st: {}, dm: 1.4, kd: 0.65, dt: 1.3 },
  { nom: 'Bouclier', col: '#c08aff', t: 360, st: { run: 0.8, dash: 0.8, air: 0.85, jv: 0.8, djv: 0.8 }, dm: 0.5, kd: 0.8, dt: 0.5, kt: 0.6 }];
const STANCE_T = 900, STANCE_CD = 840, STC = {};
// le venin d'Ophis : chaque coup venimeux (ps) ajoute des doses sur la victime (5 au plus) ; chaque dose lui fait prendre 5 % de dégâts
// et 4 % d'éjection en plus (de tous les coups), sans dégâts de poison ; sans nouvelle dose pendant 3 s, elles s'en vont une à une ; pop : la morsure les vide d'un coup
const PSN_MAX = 5, PSN_HOLD = 180, PSN_DEC = 60, PSN_MUL = 0.05, PSN_KB = 0.04;  // +5 % de dégâts et +4 % d'éjection par dose (5 au plus)
const stanceC = (ci, k) => STC[ci + '_' + k] || (STC[ci + '_' + k] = Object.assign(Object.create(CHARS[ci]), Object.fromEntries(Object.entries(STANCES[k].st).map(([q, m]) => [q, CHARS[ci][q] * m]))));
const stv = (F, k) => F && F.stc ? STANCES[F.stc][k] || 1 : 1;
function limitOn(S, F) { F.pg = 100; F.buf = LIMIT_T; evt(S, { t: 'limit', p: F.port, x: F.x, y: F.y - CHARS[F.ci].h * 0.5 }); }
function limitAdd(S, F, v) { if (!CHARS[F.ci].lim || F.buf > 0) return; F.pg = Math.min(100, F.pg + v); if (F.pg >= 100) limitOn(S, F); }
function stepFighter(S, st, F, I) {
  if (F.out) return;
  if (F.buf > 0 && --F.buf === 0) F.pg = 0;
  if (F.hcd > 0) F.hcd--;  // le soin de Bastion se recharge
  if (F.stT > 0 && --F.stT === 0) { F.stc = 0; F.stCd = STANCE_CD; evt(S, { t: 'stance', p: F.port, x: F.x, y: F.y - CHARS[F.ci].h, k: 0 }); }  // la posture s'éteint
  else if (F.stCd > 0) F.stCd--;
  // le bouclier d'étincelles de Volt : il s'éteint au bout du temps, ou s'il se protège, esquive ou se fait attraper
  if (F.orbs > 0 && (--F.orbs === 0 || ORB_OFF.has(F.act))) F.orbs = 0;
  if (F.fuel > 0 && F.gnd >= 0) F.fuel--;  // le gaz des réacteurs de Volt se recharge au sol
  if (F.psn > 0 && --F.psT <= 0) { F.psn--; F.psT = PSN_DEC; }  // le venin ne ronge pas : il s'en va dose par dose
  if (CHARS[F.ci].tick) CHARS[F.ci].tick(S, F, I);  // ce qu'un perso fait à chaque image (la marionnette d'Ombre-Lierre)
  const C = F.buf > 0 ? buffed(F.ci) : F.stc ? stanceC(F.ci, F.stc) : CHARS[F.ci], P = F.pin;
  if (F.flash > 0) F.flash--;
  bufIn(F, I, P);
  // le temps ralenti (bas B de Kiri, comme le Witch Time de Bayonetta) : il ne bouge qu'une image sur quatre
  if (F.wt > 0 && --F.wt % 4) { F.pin = I; F.din = I; return; }
  if (F.hl > 0) {
    if (F.act === 'hurt' && (Math.abs(P.x) < 0.7 && Math.abs(I.x) > 0.7 || Math.abs(P.y) < 0.7 && Math.abs(I.y) > 0.7)) {
      const m = Math.hypot(I.x, I.y) || 1; F.x += I.x / m * 6;
      if (F.gnd < 0) F.y += I.y / m * 6; else { const s = surfAt(st, F.gnd); F.x = clamp(F.x, s.x1, s.x2); }
    }
    F.hl--; F.pin = I; F.din = I; return; }  // arrêt sur coup : tout le monde se fige un instant
  if (F.dead > 0) { if (--F.dead === 0) respawn(S, st, F); F.pin = I; return; }
  if (F.inv > 0) F.inv--;
  if (F.lgc > 0) F.lgc--;
  if (F.ngr > 0) F.ngr--;
  if (F.drop > 0) F.drop--;
  if (F.act !== 'shield' && F.act !== 'shst' && F.sh < SHIELD_MAX) F.sh = Math.min(SHIELD_MAX, F.sh + 0.07);
  const sx = I.x, sy = I.y, dig = !!(I.b & B_T), hold = b => I.b & b, edge = b => (I.b & b) && !(P.b & b);
  // press : la touche a été appuyée il y a moins de BUF images ; elle est « consommée » si le perso change d'action cette image
  let used = 0;
  const press = b => { if (F.bb[31 - Math.clz32(b)] > 0) { used |= b; return true; } return false; };
  const cp = () => { if (F.bc > 0 && (F.bcx || F.bcy)) { used |= 32; return true; } return false; };
  if (edge(B_S)) F.tech = 0; else F.tech = Math.min(99, F.tech + 1);
  // au clavier (stick tout ou rien), le haut ne fait pas sauter : on saute avec la touche de saut, et le haut sert aux coups vers le haut
  const tapX = F.tsx === 0, tapUp = !dig && !(I.b & B_NJ) && F.tsy === 0 && sy < 0, tapDown = F.tsy === 0 && sy > 0;
  const K = { sx, sy, press, hold, edge, cp, cx: F.bcx, cy: F.bcy, tapX, tapUp, tapDown, I, dig };
  F.af++;
  F.py = F.y;
  const a0 = F.act, m0 = F.mv, f0 = F.af;
  // un état qui se termine rend la main à l'image même (comme dans Smash) : la touche en mémoire part tout de suite, sans image perdue
  const free = () => { setAct(F, 'idle'); groundAct(S, st, F, C, K); };
  switch (F.act) {
    case 'idle': case 'walk': case 'dash': case 'run': case 'skid': case 'crouch': groundAct(S, st, F, C, K); break;
    case 'land': if (F.af >= F.ll) free(); else groundFric(F, C); break;
    case 'jsq': {
      // saut + attaque ensemble : petit saut et le coup aérien tout de suite ; stick vers le haut + attaque pendant l'élan : smash ou spécial vers le haut
      if (F.af <= 2 && F.bb[0] >= BUF - 1) F.m.sh = 1;
      if (I.b & B_SH) F.m.sh = 1;  // deux touches de saut en même temps : petit saut
      if (F.m.tapj && F.af <= C.jsq) { if (edge(B_A) && !F.m.sh) { startMove(S, F, 'usmash'); break; } if (edge(B_B)) { startMove(S, F, 'uspec'); break; } }
      if (F.af >= C.jsq) jumpOff(S, F, C, K, !F.m.sh && (hold(B_J) || (sy < -0.5 && F.m.tapj))); groundFric(F, C); break; }
    case 'att': moveAct(S, st, F, C, K); break;
    case 'shield': shieldAct(S, F, C, K); break;
    case 'shst': if (F.af >= F.ss) { if (hold(B_S)) setAct(F, 'shield'); else free(); } else groundFric(F, C); break;
    case 'shoff': if (F.af >= 11) free(); else groundFric(F, C); break;
    case 'reb': if (F.af >= F.rb) free(); else groundFric(F, C); break;
    case 'roll': { const d = F.m.dir, t = F.af; F.vx = t < 6 ? d * C.roll * t / 6 : t < 22 ? d * C.roll : d * C.roll * Math.max(0, (30 - t) / 8); if (t >= 4 && t <= 19) F.inv = Math.max(F.inv, 1); if (t >= 30) { F.face = -d; F.vx = 0; free(); } break; }
    case 'spot': if (F.af >= 3 && F.af <= 18) F.inv = Math.max(F.inv, 1); F.vx = 0; if (F.af >= 26) free(); break;
    case 'hold': holdAct(S, F, C, K); break;
    case 'held': heldAct(S, F, C, K); break;
    case 'knock': F.kx *= 0.85; if (F.jl) { if (F.af >= 24) { F.jl = 0; setAct(F, 'getupn'); } break; } if (F.af > 14 && (press(B_A) || press(B_B) || press(B_G) || press(B_J) || press(B_S) || Math.abs(sx) > 0.6 || sy < -0.6 || F.af > 100)) {
      if (press(B_A)) startMove(S, F, 'getup'); else if (Math.abs(sx) > 0.6) { setAct(F, 'roll'); F.m.dir = sgn(sx); } else { setAct(F, 'getupn'); } } break;
    case 'getupn': F.inv = Math.max(F.inv, 1); if (F.af >= 28) free(); break;
    case 'tech': if (F.af <= 20) F.inv = Math.max(F.inv, 1); if (F.af === 1 && Math.abs(sx) > 0.5) { setAct(F, 'roll'); F.m.dir = sgn(sx); F.st.perfect++; break; } if (F.af >= 26) free(); break;
    case 'dizzy': F.vx *= 0.8; if (--F.dizzy <= 0 || F.af > 300) setAct(F, 'idle'); if (I.b && !P.b) F.dizzy -= 3; break;
    case 'dizzyair': break;
    case 'hurt': if (F.tum && F.gnd < 0 && F.af >= 40 && F.hs > 1 && (F.bb[0] || F.bb[1] || F.bb[3] || F.bc)) F.hs = 1;
      if (--F.hs <= 0) { if (F.gnd >= 0) free(); else { setAct(F, F.tum ? 'tumble' : 'fall'); } } break;
    case 'tumble': case 'fall': airAct(S, st, F, C, K); break;
    case 'help': if (Math.abs(sx) > 0.2) F.vx = clamp(F.vx + sx * C.aacc * 0.6, -C.air * 0.65, C.air * 0.65); break;
    case 'adodge': adodgeAct(S, F, C, K); break;
    case 'ledge': ledgeAct(S, st, F, C, K); break;
    case 'lget': case 'lroll': { const L = st.ledges[F.ledge], d = -L.side, T = F.act === 'lget' ? 30 : 40, t = Math.min(1, F.af / T);
      F.inv = Math.max(F.inv, 1); F.x = L.x + L.side * C.r * 0.8 + d * (C.r * 1.4 + (F.act === 'lroll' ? 140 : 0)) * EASE.io(t); F.y = L.y + C.h * 0.72 * (1 - EASE.o(Math.min(1, t * 1.6)));
      if (F.af >= T) { F.y = L.y; F.gnd = L.s; leaveLedge(S, F); free(); } break; }
    case 'trump': if (F.af > 28) setAct(F, 'fall'); break;
    case 'plat': F.vx = F.vy = 0; F.inv = Math.max(F.inv, 90); if (F.af > 30 && (I.b || Math.abs(sx) > 0.3 || Math.abs(sy) > 0.3) || F.af > 300) { setAct(F, 'fall'); F.inv = 100; } break;
  }
  if (used && (F.act !== a0 || F.mv !== m0 || F.af !== f0)) { for (let i = 0; i < 5; i++) if (used & (1 << i)) F.bb[i] = 0; if (used & 32) F.bc = 0; }
  physics(S, st, F, C, K);
  F.pin = I; F.din = I;
}
// chaque image (même pendant l'arrêt sur coup) : les coups secs du stick et la mémoire des touches
function bufIn(F, I, P) {
  const sx = I.x, sy = I.y;
  // un coup sec du stick (« smash ») : il passe du centre au bord en moins de 4 images
  if (Math.abs(sx) >= 0.75 && Math.abs(P.x) < 0.75 && F.nx <= 4) F.tsx = 0; else F.tsx = Math.min(99, F.tsx + 1);
  if (Math.abs(sy) >= 0.75 && Math.abs(P.y) < 0.75 && F.ny <= 4) F.tsy = 0; else F.tsy = Math.min(99, F.tsy + 1);
  F.nx = Math.abs(sx) < 0.3 ? 0 : Math.min(99, (F.nx | 0) + 1); F.ny = Math.abs(sy) < 0.3 ? 0 : Math.min(99, (F.ny | 0) + 1);
  const run = F.hl <= 0;
  for (let i = 0; i < 5; i++) { const b = 1 << i; if ((I.b & b) && !(P.b & b)) F.bb[i] = BUF; else if (run && F.bb[i] > 0) F.bb[i]--; }
  // le saut gardé appuyé pendant un coup ou une prise au sol reste en mémoire jusqu'à la fin (comme Smash) : sinon, appuyé tôt, il se perdait
  if ((I.b & B_J) && F.gnd >= 0 && (F.act === 'att' || F.act === 'hold') && F.bb[2] < 2) F.bb[2] = 2;
  if ((I.cx || I.cy) && !(P.cx || P.cy)) { F.bc = BUF; F.bcx = I.cx; F.bcy = I.cy; } else if (run && F.bc > 0) F.bc--;
  // l'attaque retient si c'était un smash (stick donné d'un coup sec juste avant ou en même temps) : même sortie en retard, elle reste un smash
  if ((I.b & B_A) && !(P.b & B_A)) { F.bsx = sgn(sx); F.bsm = (I.b & B_T) ? 0 : F.tsx <= 4 && Math.abs(sx) > 0.7 ? 1 : F.tsy <= 4 && sy < -0.7 ? 2 : F.tsy <= 4 && sy > 0.7 ? 3 : 0; }
}
// on ne se traverse pas : au sol, deux persos qui se chevauchent se repoussent, et celui qui fonce dans l'autre ralentit
const NOPUSH = new Set(['roll', 'lget', 'lroll', 'ledge', 'held', 'hold', 'dead', 'plat', 'spot', 'tech', 'getupn']);
// deux persos au sol ne rentrent pas l'un dans l'autre : leurs bustes se touchent à peine (avant 0,9 : ils se chevauchaient de moitié et les jabs passaient au-dessus des petits)
const PUSH = 1.2;
const thru = F => F.act === 'att' && CHARS[F.ci].moves[F.mv] && CHARS[F.ci].moves[F.mv].thru;  // un coup qui traverse l'adversaire (la passe tranchante de Kiri)
function bodyPush(S, st) {
  const fs = S.fs;
  for (let i = 0; i < fs.length; i++) for (let k = i + 1; k < fs.length; k++) {
    const A = fs[i], B = fs[k];
    if (A.out || B.out || A.dead || B.dead || A.gnd < 0 || A.gnd !== B.gnd || NOPUSH.has(A.act) || NOPUSH.has(B.act) || thru(A) || thru(B)) continue;
    const CA = CHARS[A.ci], CB = CHARS[B.ci], min = (CA.r + CB.r) * PUSH, dx = B.x - A.x, ov = min - Math.abs(dx);
    if (ov <= 0) continue;
    const d = dx < 0 ? -1 : 1, s = surfAt(st, A.gnd);
    A.x = clamp(A.x - d * ov * 0.5, s.x1, s.x2); B.x = clamp(B.x + d * ov * 0.5, s.x1, s.x2);
    const rest = min - Math.abs(B.x - A.x);  // l'un est au bord : l'autre recule de tout le reste
    if (rest > 0.01) { A.x = clamp(A.x - d * rest, s.x1, s.x2); B.x = clamp(B.x + d * rest, s.x1, s.x2); }
    if (A.vx * d > 0) A.vx *= 0.55; if (B.vx * d < 0) B.vx *= 0.55;
  }
}

// au sol, libre : sauter, se protéger, prendre, attaquer, marcher, courir
function groundAct(S, st, F, C, K, ia) {
  const { sx, sy, press, hold, tapX, tapDown, cPress, I } = K;
  if (F.orbs > 0 && (press(B_A) || press(B_B)) && C.moves.orbt) { startMove(S, F, 'orbt'); return; }
  // stick vers le haut d'un coup sec + attaque ou spécial en même temps : le coup sort, pas de saut
  if (K.tapUp && !press(B_J) && F.bb[0] >= BUF - 2 && press(B_A) && F.act !== 'run') { startMove(S, F, 'usmash'); return; }
  if (K.tapUp && !press(B_J) && F.bb[1] >= BUF - 2 && press(B_B)) { startMove(S, F, 'uspec'); return; }
  if ((press(B_J) || (K.tapUp && F.act !== 'run')) && F.act === 'skid' && F.m.turn) F.face = -F.face;  // saut pendant le demi-tour : on part dos au sens de la course
  if (press(B_J) || (K.tapUp && F.act !== 'run')) { setAct(F, 'jsq'); F.m.tapj = !press(B_J); F.m.sh = F.bb[0] >= BUF - 1 || F.bc >= BUF - 1 ? 1 : 0; return; }
  if (hold(B_S) && press(B_A) || press(B_G)) { startMove(S, F, (F.act === 'run' || F.act === 'dash') && C.moves.dgrab ? 'dgrab' : 'grab'); return; }
  if (hold(B_S) && F.sh > 0) { setAct(F, 'shield'); F.vx *= 0.3; F.bb[3] = 0; return; }
  if (press(B_B)) { specialFrom(S, F, sx, sy); return; }
  if (K.cp()) { if (K.cx) F.face = K.cx; startMove(S, F, K.cy < 0 ? 'usmash' : K.cy > 0 ? 'dsmash' : (F.act === 'run' || F.act === 'dash') ? 'dashatk' : 'fsmash'); return; }
  if (press(B_A)) {
    if (F.act === 'run' || (F.act === 'dash' && F.af > 3)) { startMove(S, F, 'dashatk'); return; }
    if (F.bsm === 1) { F.face = F.bsx; startMove(S, F, 'fsmash'); return; }
    if (F.bsm === 2) { startMove(S, F, 'usmash'); return; }
    if (F.bsm === 3) { startMove(S, F, 'dsmash'); return; }
    const side = Math.abs(sx) > 0.35 && Math.abs(sy) < Math.abs(sx) * 1.2;
    if (side) { F.face = sgn(sx); startMove(S, F, sy < -0.25 ? 'ftiltU' : sy > 0.25 ? 'ftiltD' : 'ftilt'); return; }
    if (sy < -0.4) { startMove(S, F, 'utilt'); return; }
    if (sy > 0.4) { startMove(S, F, 'dtilt'); return; }
    if (Math.abs(sx) > 0.35) { F.face = sgn(sx); startMove(S, F, 'ftilt'); return; }
    startMove(S, F, 'jab'); return;
  }
  if (ia && Math.abs(sx) <= 0.25 && sy <= 0.6 && !tapX && !tapDown) return;
  if (tapDown && F.gnd >= 100) { toAir(F); F.y += 3; F.drop = 12; setAct(F, 'fall'); return; }  // se laisser tomber d'une plateforme
  const a = F.act;
  if (a === 'dash') {
    if (tapX && sgn(sx) !== F.face) { F.face = sgn(sx); F.af = 0; }  // aller-retour rapide
    F.vx = F.face * C.dash * (F.af < 3 ? 0.6 : 1);
    if (F.af >= 12) { if (Math.abs(sx) > 0.5 && sgn(sx) === F.face) setAct(F, 'run'); else setAct(F, 'skid'); }
    return;
  }
  if (a === 'run') {
    if (Math.abs(sx) < 0.4) { setAct(F, 'skid'); return; }
    if (sgn(sx) !== F.face) { setAct(F, 'skid'); F.m.turn = 1; return; }
    F.vx = lerp(F.vx, F.face * C.run, C.racc); return;
  }
  // demi-tour en courant : on freine, on se retourne et on repart en courant si on tient toujours la direction
  if (a === 'skid') { F.vx *= 0.82; if (F.af >= C.skid) { if (F.m.turn) { F.face = -F.face; if (Math.abs(sx) > 0.5 && sgn(sx) === F.face) { setAct(F, 'run'); F.vx = F.face * C.run * 0.45; return; } } setAct(F, 'idle'); } return; }
  if (sy > 0.6) { if (a !== 'crouch') setAct(F, 'crouch'); groundFric(F, C); return; }
  if (tapX) { F.face = sgn(sx); setAct(F, 'dash'); F.vx = F.face * C.dash * 0.6; evt(S, { t: 'dash', x: F.x, y: F.y, p: F.port, d: F.face }); return; }
  if (Math.abs(sx) > 0.25) { F.face = sgn(sx); if (a !== 'walk') setAct(F, 'walk'); F.vx = lerp(F.vx, sx * C.walk, C.wacc); return; }
  if (a !== 'idle') setAct(F, 'idle');
  groundFric(F, C);
}
const groundFric = (F, C) => { const tr = C.trac * GLISSE; F.vx = Math.abs(F.vx) <= tr ? 0 : F.vx - sgn(F.vx) * tr; };
function specialFrom(S, F, sx, sy) {
  if (sy < -0.5) return startMove(S, F, 'uspec');
  if (sy > 0.5) return startMove(S, F, 'dspec');
  if (Math.abs(sx) > 0.4) { F.face = sgn(sx); return startMove(S, F, 'sspec'); }
  return startMove(S, F, 'nspec');
}
function jumpOff(S, F, C, K, full) {
  toAir(F); setAct(F, 'fall'); F.m.jump = 1;
  F.vy = -(full ? C.jv : C.shv); F.vx = F.vx * 0.85 + K.sx * C.air * 0.3; { const cap = Math.max(C.air * 1.1, Math.min(Math.abs(F.vx), C.run) * 0.85); F.vx = clamp(F.vx, -cap, cap); }  // l'élan de la course est gardé en partie
  evt(S, { t: 'jump', x: F.x, y: F.y, p: F.port, full });
}

// en l'air, libre (chute, saut, culbute)
function airAct(S, st, F, C, K, ia) {
  const { sx, sy, press } = K;
  if (F.orbs > 0 && (press(B_A) || press(B_B)) && C.moves.orbt) { startMove(S, F, 'orbt'); return; }
  if (press(B_J) && footstool(S, F, C)) return;
  if ((press(B_J) || K.tapUp) && F.dj > 0) { F.dj--; F.vy = -C.djv; F.vx = sx * C.air * 0.95; F.ff = 0; setAct(F, 'fall'); F.m.dj = 1; evt(S, { t: 'djump', x: F.x, y: F.y, p: F.port }); return; }
  if (press(B_S) && !F.ad) { F.ad = 1; setAct(F, 'adodge'); const m = Math.hypot(sx, sy); if (m > 0.4) { F.m.dir = 1; F.m.dx = sx / m; F.m.dy = sy / m; F.vx = F.m.dx * 15; F.vy = F.m.dy * 15; } else { F.m.dir = 0; F.vy = Math.min(F.vy, 2); } return; }
  if (press(B_B)) { specialFrom(S, F, sx, sy); return; }
  const cP = K.cp();
  if (cP || press(B_A)) {
    let x = cP ? K.cx : Math.abs(sx) > 0.4 ? sgn(sx) : 0, y = cP ? K.cy : sy < -0.5 ? -1 : sy > 0.5 ? 1 : 0;
    if (!cP && Math.abs(sy) > Math.abs(sx)) x = 0; else if (!cP && x) y = 0;
    startMove(S, F, y < 0 ? 'uair' : y > 0 ? 'dair' : x === 0 ? 'nair' : x === F.face ? 'fair' : 'bair'); return;
  }
  if (ia) return;
  airDrift(F, C, K);
  if (K.tapDown && F.vy > -2 && !F.ff) { F.ff = 1; F.vy = C.ffall; }
}
// le saut sur la tête (comme dans Smash) : en l'air, sauter au-dessus d'un adversaire rebondit sur lui sans user le double saut ;
// au sol il reste plié un instant, en l'air il est plaqué vers le bas
function footstool(S, F, C) {
  if (F.vy < -4) return false;
  for (const T of S.fs) {
    if (T === F || T.out || T.dead || T.inv > 0 || ['held', 'hold', 'ledge', 'lget', 'lroll', 'plat', 'knock'].includes(T.act)) continue;
    const CT = CHARS[T.ci], top = T.y - CT.h;
    if (Math.abs(F.x - T.x) > (C.r + CT.r) * 0.8 || F.y < top - 34 || F.y > top + CT.h * 0.35) continue;
    F.vy = -C.jv; F.ff = 0; setAct(F, 'fall'); F.m.jump = 1;
    T.kx = T.ky = 0; T.vx *= 0.3; T.tum = 0; T.kb = 0;
    if (T.gnd >= 0) { setAct(T, 'hurt'); T.hs = 26; } else { setAct(T, 'hurt'); T.hs = 22; T.vy = Math.max(T.vy, 11); }
    T.mv = ''; T.by = F.port; T.byF = S.f;
    evt(S, { t: 'stool', x: T.x, y: top, p: F.port, q: T.port });
    return true;
  }
  return false;
}
function airDrift(F, C, K) {
  const sx = K.sx;
  // plus vite que sa vitesse en l'air (l'élan d'une course) : l'élan s'use doucement, sauf si on tire le stick en arrière
  if (Math.abs(F.vx) > C.air && sx * F.vx >= 0) F.vx -= sgn(F.vx) * Math.max(C.adrag, 0.1) * 0.6;
  else if (Math.abs(sx) > 0.2) F.vx = clamp(F.vx + sx * C.aacc, -C.air, C.air); else F.vx = Math.abs(F.vx) <= C.adrag ? 0 : F.vx - sgn(F.vx) * C.adrag;
}
function adodgeAct(S, F, C, K) {
  const t = F.af;
  if (t >= 3 && t <= 26) F.inv = Math.max(F.inv, 1);
  if (F.m.dir) { if (t < 20) { const k = Math.pow(0.88, t); F.vx = F.m.dx * 15 * k; F.vy = F.m.dy * 15 * k; F.m.nograv = 1; } else F.m.nograv = 0; }
  if (t >= (F.m.dir ? 44 : 38)) { setAct(F, 'fall'); }
}

function shieldAct(S, F, C, K) {
  const { sx, sy, press, hold, tapX, tapDown } = K;
  F.sh -= 0.14; F.vx *= 0.7;
  const m = Math.hypot(sx, sy); F.shx = lerp(F.shx || 0, m > 0.3 ? sx / Math.max(1, m) : 0, 0.35); F.shy = lerp(F.shy || 0, m > 0.3 ? sy / Math.max(1, m) : 0, 0.35);
  if (F.sh <= 0) { shieldBreak(S, F); return; }
  if (press(B_B) && sy < -0.5) { startMove(S, F, 'uspec'); return; }
  if (K.cp() && K.cy < 0) { startMove(S, F, 'usmash'); return; }
  if (press(B_J) || K.tapUp) { setAct(F, 'jsq'); F.m.tapj = !press(B_J); return; }
  if (press(B_A) || press(B_G)) { startMove(S, F, 'grab'); return; }
  if (tapX) { setAct(F, 'roll'); F.m.dir = sgn(sx); return; }
  if (tapDown) { setAct(F, 'spot'); return; }
  if (!hold(B_S)) setAct(F, 'shoff');
}
function shieldBreak(S, F) {
  F.sh = 18; toAir(F); F.vy = -17; F.vx = 0; setAct(F, 'dizzyair'); evt(S, { t: 'break', x: F.x, y: F.y - CHARS[F.ci].h / 2 });
}

// tenir un adversaire : coups de genou (A) ou lancer dans une direction ; il s'échappe en tapotant
function holdAct(S, F, C, K) {
  const T = S.fs[F.hold]; if (!T || T.act !== 'held') { F.hold = -1; setAct(F, 'idle'); return; }
  F.gt++; F.vx = 0;
  T.x = F.x + F.face * (C.r + CHARS[T.ci].r) * 1.3; T.y = F.y;
  if (F.gt > 70 + T.dmg * 0.9 - T.mash * 6) { release(S, F, T); return; }
  const { sx, sy, press, I } = K, pm = C.pum || { d: 1.3, cd: 9 };
  if (press(B_A) && F.af > pm.cd) { F.af = 0; F.m.pum = 1; T.dmg = Math.min(999, T.dmg + pm.d); F.st.dealt += pm.d; T.st.taken += pm.d; T.flash = 5; F.hl = T.hl = 3; evt(S, { t: 'hit', x: T.x, y: T.y - CHARS[T.ci].h * 0.6, d: pm.d, kb: 10, ty: pm.t || 'n', p: F.port, q: T.port }); return; }
  let x = Math.abs(sx) > 0.6 ? sgn(sx) : I.cx, y = sy < -0.6 ? -1 : sy > 0.6 ? 1 : I.cy;
  if (Math.abs(sy) > Math.abs(sx) && (Math.abs(sy) > 0.6)) x = 0;
  if (F.af > 4 && (x || y)) startMove(S, F, y < 0 ? 'uthrow' : y > 0 ? 'dthrow' : x === F.face ? 'fthrow' : 'bthrow');
}
function heldAct(S, F, C, K) {
  const { edge } = K;
  if (edge(B_A) || edge(B_B) || edge(B_J) || edge(B_S) || (Math.abs(K.sx) > 0.7 && Math.abs(F.pin.x) < 0.7)) F.mash++;
  const H = S.fs[F.held]; if (!H || (H.act !== 'hold' && !(H.act === 'att' && CHARS[H.ci].moves[H.mv].thr))) { F.held = -1; setAct(F, 'fall'); toAir(F); }
}
function release(S, H, T) {
  H.hold = -1; T.held = -1; setAct(H, 'idle'); H.vx = -H.face * 5;
  setAct(T, 'fall'); toAir(T); T.vx = H.face * 6; T.vy = -6; T.mash = 0;
}

// un coup en cours : ses images, la charge des smashs, la fin, et ce qu'on peut faire à la fin (IASA)
const CANCEL = { jab: 1, jab2: 1, jab3: 1, ftilt: 1, utilt: 1, dtilt: 1 };
function moveAct(S, st, F, C, K) {
  const M = C.moves[F.mv], { hold, press, edge, I } = K;
  // retourner un spécial (comme dans Smash) : stick en arrière au tout début, le perso se retourne ; en l'air, son élan aussi
  if (M.brev && F.af <= 3 && !F.m.brev && Math.abs(K.sx) > 0.5 && sgn(K.sx) === -F.face) { F.face = -F.face; F.m.brev = 1; if (F.gnd < 0) F.vx = -F.vx; }
  // charge gardée : pendant la charge, le bouclier (ou une roulade) l'arrête et la garde pour plus tard
  if (M.store && F.af === M.chg && !F.m.stored && F.chg > 0 && (press(B_S) || M.chgT && press(B_J))) {  // le canon de Volt se range aussi en sautant (Samus) ; au sol, il saute aussitôt
    F.store = F.chg; if (F.gnd >= 0 && press(B_J)) { setAct(F, 'jsq'); F.m.tapj = 0; } else setAct(F, F.gnd < 0 ? 'fall' : 'idle'); evt(S, { t: 'charge', p: F.port }); return; }
  // charge à la Samus (chgT : le plein, en images) : elle monte seule ; B tire, pleine elle se range d'elle-même
  if (M.chgT && F.af === M.chg && !F.m.stored) {
    if (F.chg >= M.chgT) { F.store = M.chgT; setAct(F, F.gnd < 0 ? 'fall' : 'idle'); evt(S, { t: 'full', p: F.port, x: F.x, y: F.y - C.h * 0.5 }); return; }
    if (!(F.chg > 0 && press(B_B))) { F.chg++; F.af--; if (F.chg % 10 === 1) evt(S, { t: 'charge', p: F.port }); }
  }
  if (M.chg && !M.chgT && F.af === M.chg && F.chg < 60 && !F.m.stored && (M.chgB ? hold(B_B) : (hold(B_A) || I.cx || I.cy))) { F.chg++; F.af--; if (F.chg % 10 === 1) evt(S, { t: 'charge', p: F.port }); }
  if (M.turn && F.af === M.turn) F.face = -F.face;  // il se retourne pendant le coup (l'arrière aérien de Kael, comme Marth)
  if (M.turnB && F.af === M.turn) F.m.tb = 1;
  if (M.turnB && F.af === M.turnB && F.m.tb) { F.face = -F.face; F.m.tb = 0; }  // et se remet dans son sens (l'arrière aérien de Morgane, comme Cloud)
  if (M.on) M.on(S, F, F.af, K, C);
  if (F.act !== 'att') return;  // le coup a changé l'action (prise réussie, contre…)
  if (M.thr && F.hold >= 0) { const T = S.fs[F.hold], o = M.thr.at ? M.thr.at(F.af) : [1.3, 0]; T.x = F.x + F.face * (C.r + CHARS[T.ci].r) * o[0]; T.y = F.y - o[1]; }
  if (M.thr && M.thr.pre && F.hold >= 0) for (const [fr, d] of M.thr.pre) if (F.af === fr) { const T = S.fs[F.hold]; T.dmg = Math.min(999, T.dmg + d); F.st.dealt += d; T.st.taken += d; T.flash = 5; F.hl = T.hl = 3; evt(S, { t: 'hit', x: T.x, y: T.y - CHARS[T.ci].h * 0.55, d, kb: 12, ty: M.thr.t || 'n', p: F.port, q: T.port }); }
  if (M.thr && F.af === M.thr.f) throwRelease(S, F, C, M);
  if (M.nx && press(B_A) && F.af >= M.nw && F.af < M.f) { startMove(S, F, M.nx); return; }
  // un enchaînement au millième (jf) : la touche pile dans la fenêtre (depuis l'image où le coup a touché, ou depuis le début du coup si rel),
  // sans mémoire de touche, et le coup suivant part (le combo secret de Brasa)
  if (M.jf && F.m.con) { const j = M.jf, o = j.rel ? 0 : F.m.cf | 0;
    if (F.af >= o + j.lo && F.af <= o + j.hi && edge(j.b) && (!j.dy || K.sy * j.dy > 0.5)) { startMove(S, F, j.to); evt(S, { t: 'ember', x: F.x, y: F.y - C.h * 0.5, n: j.n || 1 }); return; } }
  if (M.nxB && press(B_B) && F.af >= M.nw && F.af < M.f) { const k = M.nxB, v = K.sy < -0.5 && C.moves[k + 'u'] ? k + 'u' : K.sy > 0.5 && C.moves[k + 'd'] ? k + 'd' : k; startMove(S, F, v); return; }
  // annuler sur coup (comme dans Smash, en plus léger) : un coup au sol qui a touché s'annule en spécial, l'attaque haute aussi en saut
  if (F.m.con && F.gnd >= 0 && CANCEL[F.mv] && (press(B_B) || (F.mv === 'utilt' && press(B_J)))) { setAct(F, 'idle'); groundAct(S, st, F, C, K); return; }
  if (F.gnd < 0) { if (!M.nodrift) airDrift(F, C, K); if (K.tapDown && F.vy > -2 && !F.ff && !M.noff) { F.ff = 1; F.vy = C.ffall; } }
  else if (!M.keepv) groundFric(F, C);
  if (M.ia && F.af >= M.ia) { const mv = F.mv; if (F.gnd >= 0) groundAct(S, st, F, C, K, true); else airAct(S, st, F, C, K, true); if (F.act !== 'att' || F.mv !== mv || F.af === 0) return; }
  if (F.af >= M.f) {
    if (M.help && F.gnd < 0) { setAct(F, 'help'); F.m.hll = M.hll || 22; return; }
    setAct(F, F.gnd >= 0 ? 'idle' : 'fall');
    if (F.gnd >= 0) groundAct(S, st, F, C, K); else airAct(S, st, F, C, K);  // la main est rendue à l'image même
  }
}
function throwRelease(S, F, C, M) {
  const T = S.fs[F.hold]; if (!T) return;
  const h = M.thr, back = F.mv === 'bthrow';
  F.hold = -1; T.held = -1; T.mash = 0; T.ngr = 45;  // tout juste lancé, on ne peut pas le rattraper aussitôt (pas de prises en boucle)
  if (back) { T.x = F.x - F.face * (C.r + CHARS[T.ci].r); }
  toAir(T);
  applyHit(S, F, T, { d: h.d, a: h.a, b: h.b, g: h.g, t: h.t || 'n' }, back ? -F.face : F.face, T.x, T.y - CHARS[T.ci].h * 0.5, true);
}

// le rebord : on s'y accroche, on remonte, on roule, on saute ou on attaque ; au bout de 5 s on lâche
function ledgeAct(S, st, F, C, K) {
  const L = st.ledges[F.ledge], { sx, sy, press } = K;
  F.vx = F.vy = 0; F.lt++;
  F.x = L.x + L.side * C.r * 0.8; F.y = L.y + C.h * 0.72; F.face = -L.side;
  if (F.lt > LEDGE_HANG) { leaveLedge(S, F); setAct(F, 'fall'); F.lgc = 40; return; }
  if (F.af < 8) return;
  const toward = sx * F.face > 0.5;
  if (press(B_J) || K.tapUp) { leaveLedge(S, F); setAct(F, 'fall'); F.vy = -C.jv * 1.02; F.vx = F.face * 2; F.inv = Math.max(F.inv, 4); F.y = L.y - 4; evt(S, { t: 'jump', x: F.x, y: F.y, p: F.port, full: true }); return; }
  if (press(B_A)) { startMove(S, F, 'ledgeatk'); return; }
  if (press(B_S)) { setAct(F, 'lroll'); return; }
  if (toward || sy < -0.6) { setAct(F, 'lget'); return; }
  if (sy > 0.6 || sx * F.face < -0.5) { leaveLedge(S, F); setAct(F, 'fall'); F.lgc = 30; F.x += L.side * 6; return; }
}
function leaveLedge(S, F) { if (F.ledge >= 0 && S.lo[F.ledge] === F.port) S.lo[F.ledge] = -1; F.ledge = -1; }
function tryLedge(S, st, F, C) {
  // lgUp : ce coup attrape le rebord même en montant (Pip qui bat des ailes collé au bord s'y accroche)
  // help : une recovery (up B) attrape aussi le rebord en montant, comme dans Smash
  if (F.lgc > 0 || F.pin.y > 0.6 || F.vy < -1 && !(F.act === 'att' && (C.moves[F.mv].lgUp || C.moves[F.mv].help))) return false;
  const ok = F.act === 'fall' || F.act === 'help' || F.act === 'tumble' || (F.act === 'adodge' && F.af > 20) || (F.act === 'att' && C.moves[F.mv].lg && F.af > (C.moves[F.mv].lg | 0));
  if (!ok) return false;
  for (let i = 0; i < st.ledges.length; i++) {
    const L = st.ledges[i], dx = (F.x - L.x) * L.side, hy = F.y - C.h * 0.85;
    if (dx < -14 || dx > C.r + 60 || Math.abs(hy - L.y) > 48) continue;
    const o = S.lo[i];
    if (o >= 0 && o !== F.port) { const O = S.fs[o]; if (O.act === 'ledge' && O.af < 8 + 0) continue; if (O.act === 'ledge') { O.ledge = -1; setAct(O, 'trump'); O.vx = L.side * 7; O.vy = -7; O.inv = 0; } }
    S.lo[i] = F.port; F.ledge = i; F.lt = 0; setAct(F, 'ledge'); F.vx = F.vy = F.kx = F.ky = 0; F.ff = 0; F.dj = C.jumps - 1; F.vb = 0;  // l'esquive aérienne ne revient qu'en touchant le sol
    F.inv = Math.max(F.inv, F.lc ? 0 : 36); F.lc++; F.st.ledge++;  // invincible à la 1re prise du rebord seulement, jusqu'à ce qu'il retouche le sol
    evt(S, { t: 'ledge', x: L.x, y: L.y, p: F.port });
    return true;
  }
  return false;
}

function respawn(S, st, F) {
  const C = CHARS[F.ci];
  Object.assign(F, { x: 0, y: RESPAWN_Y, vx: 0, vy: 0, kx: 0, ky: 0, dmg: 0, gnd: -1, dj: C.jumps - 1, ad: 0, ff: 0, hs: 0, inv: 120, sh: SHIELD_MAX, hold: -1, held: -1, ledge: -1, by: -1, tum: 0 });
  setAct(F, 'plat');
}

// la physique de l'image : vitesses, gravité, recul, sol, murs, plateformes, rebords
function physics(S, st, F, C, K) {
  if (F.act === 'ledge' || F.act === 'lget' || F.act === 'lroll' || F.act === 'held' || F.act === 'plat' || F.dead || (F.act === 'att' && F.m.climb)) return;
  // le recul s'use petit à petit, dans sa direction
  const ks = Math.hypot(F.kx, F.ky);
  if (ks > 0) { const n = Math.max(0, ks - KB_DECAY); F.kx *= n / ks; F.ky *= n / ks; }
  if (F.gnd >= 0) {
    F.vy = 0; F.ky = 0;
    if (F.act === 'hurt' || F.act === 'knock') F.kx *= 0.9;
    const nx = F.x + F.vx + F.kx, s = surfAt(st, F.gnd);
    if (nx < s.x1 || nx > s.x2) {
      const canFall = ['walk', 'dash', 'run', 'idle', 'hurt', 'skid', 'tumble', 'dizzy'].includes(F.act) || (F.act === 'att' && C.moves[F.mv].slide);
      if (canFall) { F.x = nx; toAir(F); if (F.act !== 'hurt' && F.act !== 'att') setAct(F, 'fall'); if (F.act === 'dizzy') setAct(F, 'fall'); }
      else { F.x = clamp(nx, s.x1, s.x2); F.vx = 0; F.kx = 0; }
    } else F.x = nx;
    if (F.gnd >= 0) F.y = surfY(st, F.gnd);
    return;
  }
  // en l'air
  const grav = (F.act === 'att' && C.moves[F.mv].grav != null) ? C.moves[F.mv].grav * C.grav : C.grav;
  if (!(F.act === 'adodge' && F.m.nograv) && !(F.act === 'att' && F.m.nograv) && !(F.act === 'hurt' && F.lnk && F.hs > 0)) {
    F.vy += grav; const cap = F.ff ? C.ffall : C.fall;
    if (F.vy > cap) F.vy = F.ff ? C.ffall : Math.max(cap, F.vy - grav * 2);
    if (F.act === 'help' && C.glide && F.vy > C.glide) F.vy = C.glide;
    // glideJ : saut gardé appuyé en descente (en chute ou pendant un coup en l'air), elle plane
    if (C.glideJ && !F.ff && F.vy > C.glideJ && K.hold(B_J) && (F.act === 'fall' || F.act === 'att' && C.moves[F.mv].air)) F.vy = C.glideJ;
  }
  const py = F.y, px = F.x;
  F.x += F.vx + F.kx; F.y += F.vy + F.ky;
  const down = F.vy + F.ky >= 0;
  // le sol et les plateformes, par au-dessus
  if (down) {
    for (let i = 0; i < st.sol.length; i++) { const s = st.sol[i]; if (py <= s.y1 + 0.5 && F.y >= s.y1 && F.x >= s.x1 - 1 && F.x <= s.x2 + 1) { F.x = clamp(F.x, s.x1, s.x2); land(S, st, F, i); return; } }
    const through = F.drop > 0 || (K.sy > 0.6 && F.act !== 'hurt' && F.act !== 'tumble');
    if (!through) for (let i = 0; i < st.plats.length; i++) { const p = st.plats[i]; if (py <= p.y + 0.5 && F.y >= p.y && F.x >= p.x1 && F.x <= p.x2) { land(S, st, F, 100 + i); return; } }
  }
  // les côtés et le dessous du sol : on ne passe pas au travers
  for (const s0 of st.sol) {
    // comme le dessin (et Smash), l'île se rétrécit sous le rebord : le mur penche vers l'intérieur, on glisse dessus
    const ins = Math.max(0, F.y - C.h - s0.y1 - 30) * 0.45, s = { x1: s0.x1 + ins, x2: s0.x2 - ins, y1: s0.y1, y2: s0.y2 };
    const w = C.r * 0.6;
    if (s.x1 < s.x2 && F.y > s.y1 + 0.5 && F.y - C.h < s.y2 && F.x > s.x1 - w && F.x < s.x2 + w) {
      if (py - C.h >= s.y2 - 1 && F.y - C.h < s.y2) {
        // comme Smash : près du bord, la tête glisse sous le sol vers l'extérieur sans perdre la montée
        const dl = F.x - (s.x1 - w), dr = s.x2 + w - F.x;
        if (F.act !== 'hurt' && Math.min(dl, dr) < C.r + 70) { F.x = dl < dr ? Math.max(s.x1 - w, F.x - 14) : Math.min(s.x2 + w, F.x + 14); if (F.x > s.x1 - w && F.x < s.x2 + w) F.y = s.y2 + C.h; F.vx = 0; continue; }
        F.y = s.y2 + C.h; F.vy = Math.max(0, F.vy); F.ky = Math.abs(F.ky) * 0.5; continue;
      }
      const left = Math.abs(F.x - (s.x1 - w)) < Math.abs(F.x - (s.x2 + w));
      F.x = left ? s.x1 - w : s.x2 + w;
      // tech au mur : bouclier pressé moins de 20 images avant le choc, il se plaque au mur et repart (invincible un instant)
      if (F.act === 'hurt' && Math.abs(F.kx) > 4 && F.tech <= 20) { F.kx = F.ky = 0; F.vx = left ? -3 : 3; F.vy = -5; F.hs = 0; setAct(F, 'fall'); F.inv = Math.max(F.inv, 20); F.st.perfect++; evt(S, { t: 'tech', x: F.x, y: F.y - C.h / 2 }); }
      else if (F.act === 'hurt' && Math.abs(F.kx) > 4) { F.kx = -F.kx * 0.55; F.ky *= 0.7; evt(S, { t: 'thud', x: F.x, y: F.y - C.h / 2 }); } else { F.vx = 0; F.kx = 0; }
    }
  }
  if (F.act !== 'hurt') tryLedge(S, st, F, C);
}

// les touches : chaque boîte de coup active contre la gélule des autres (boucliers, prises, esquives)
function resolveHits(S) {
  const fs = S.fs;
  clanks(S);
  for (const A of fs) {
    if (A.out || A.dead || A.act !== 'att' || A.hl > 0) continue;
    const C = CHARS[A.ci], M = C.moves[A.mv]; if (!M.hb) continue;
    for (const h of M.hb) {
      if (A.af < h.s || A.af > h.e) continue;
      const x1 = A.x + h.x * A.face, y1 = A.y + h.y, x2 = h.x2 === undefined ? x1 : A.x + h.x2 * A.face, y2 = h.y2 === undefined ? y1 : A.y + h.y2;
      // hitme : un tir que son lanceur fait sauter en le frappant (le colis piégé de Pip)
      if (h.t !== 'g') for (const p of S.pr) if (p.hitme && (p.o === A.port ? !p.hp : p.hitany) && !p.dead) { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy, u = L ? clamp(((p.x - x1) * dx + (p.y - y1) * dy) / L, 0, 1) : 0;
        if (Math.hypot(x1 + dx * u - p.x, y1 + dy * u - p.y) <= h.r + (p.hr || p.r)) { if (!p.hp) p.dead = 1; else { const k = A.port * 1e7 + (S.f - A.af) * 100 + (h.id | 0); if (!(p.hk || (p.hk = [])).includes(k)) { p.hk.push(k); if (p.hk.length > 16) p.hk.shift(); p.hp -= h.d; p.fl = 8; if (p.hp <= 0) p.dead = 1; } } } }  // hp : la marionnette d'Ombre-Lierre a des points de vie
      for (const T of fs) {
        if (T === A || T.out || T.dead || T.inv > 0 || T.act === 'plat') continue;
        const key = T.port * 100 + (h.id | 0);
        if (A.hit.includes(key)) continue;
        if (h.t === 'g') { if (T.gnd < 0 || T.act === 'held' || T.act === 'hold' || A.hold >= 0 || T.ngr > 0) continue; }
        const ct = touchBody(S, T, x1, y1, x2, y2, h.r); if (!ct) continue;
        const [hx, hy] = ct;
        A.hit.push(key);
        if (h.t === 'g') { grabbed(S, A, T); break; }
        const TM = T.act === 'att' ? CHARS[T.ci].moves[T.mv] : null;
        if (TM && TM.ctr && T.af >= TM.ctr[0] && T.af <= TM.ctr[1]) { A.hl = 10; TM.onCtr(S, T, A, h); evt(S, { t: 'counter', x: T.x, y: T.y - CHARS[T.ci].h * 0.5, p: T.port }); continue; }
        const chg = (1 + Math.min(60, A.chg) / 60 * (M.chgK || 0.4)) * (A.m.dmul || 1) * (A.buf > 0 ? 1.15 : 1) * stv(A, 'dm') * (1 + (A.rv || 0));  // rv : la Revanche de Mastoc  // chgK : ce que la charge ajoute ; dmul : la riposte d'un contre
        if (T.act === 'shoff' && T.af <= 5 && h.t !== 'u') { parry(S, A, T, h, hx, hy); continue; }
        if (T.act === 'shield' && T.af <= PSHIELD && h.t !== 'u') { pshield(S, A, T, h, hx, hy); continue; }
        if ((T.act === 'shield' || T.act === 'shst') && h.t !== 'u' && inBubble(T, hx, hy, h.r)) { shieldHit(S, A, T, h, chg, hx, hy); continue; }
        applyHit(S, A, T, h, h.rev && sgn(T.x - A.x) !== A.face ? -A.face : (h.ax ? sgn(T.x - A.x) || A.face : A.face), hx, hy, false, chg);
        if (A.rv && !M.noRv) { A.rv = 0; evt(S, { t: 'pop', x: hx, y: hy, k: 'abs', p: A.port }); }  // la Revanche part avec le premier coup qui porte
        if (M.onHit) M.onHit(S, A, T, h);
      }
    }
  }
}
// deux coups au sol qui se croisent s'entrechoquent (comme dans Smash) : moins de 9 % d'écart, les deux reculent ; sinon seul le plus faible
const activeHb = F => { if (F.act !== 'att' || F.hl > 0 || F.gnd < 0) return []; const M = CHARS[F.ci].moves[F.mv]; return (M.hb || []).filter(h => h.t !== 'g' && F.af >= h.s && F.af <= h.e); };
function clanks(S) {
  const fs = S.fs;
  for (let i = 0; i < fs.length; i++) for (let k = i + 1; k < fs.length; k++) {
    const A = fs[i], B = fs[k]; if (A.out || B.out || A.dead || B.dead) continue;
    const ha = activeHb(A), hb = activeHb(B); if (!ha.length || !hb.length) continue;
    let pair = null;
    for (const a of ha) { if (A.hit.includes(B.port * 100 + (a.id | 0))) continue; for (const b of hb) { if (B.hit.includes(A.port * 100 + (b.id | 0))) continue;
      if (Math.hypot(A.x + a.x * A.face - B.x - b.x * B.face, A.y + a.y - B.y - b.y) < a.r + b.r) { pair = [a, b]; break; } } if (pair) break; }
    if (!pair) continue;
    const [a, b] = pair, dd = a.d - b.d; A.hl = B.hl = Math.floor(clamp(Math.max(a.d, b.d) * 0.45 + 4, 3, 14));
    evt(S, { t: 'clank', x: (A.x + a.x * A.face + B.x + b.x * B.face) / 2, y: (A.y + a.y + B.y + b.y) / 2 });
    if (dd < 9) { for (const h of hb) B.hit.push(A.port * 100 + (h.id | 0)); B.rb = 10 + Math.round(b.d * 0.8); setAct(B, 'reb'); }
    if (dd > -9) { for (const h of ha) A.hit.push(B.port * 100 + (h.id | 0)); A.rb = 10 + Math.round(a.d * 0.8); setAct(A, 'reb'); }
  }
}
function grabbed(S, A, T) {
  if (T.hold >= 0) { const V = S.fs[T.hold]; V.held = -1; setAct(V, 'fall'); }
  const cg = A.act === 'att' && CHARS[A.ci].moves[A.mv].cg;  // une prise spéciale (côté B de Mastoc) : elle part tout de suite sur son propre lancer
  A.hold = T.port; A.gt = 0; setAct(A, 'hold'); A.vx = 0;
  T.held = A.port; T.mash = 0; setAct(T, 'held'); T.vx = T.vy = T.kx = T.ky = 0; T.face = -A.face;
  evt(S, { t: 'grab', x: T.x, y: T.y - CHARS[T.ci].h * 0.5, p: A.port });
  if (cg) startMove(S, A, cg);
}
// la parade (bouclier lâché moins de 6 images avant le coup) : aucun dégât, celui qui frappe reste figé plus longtemps
function parry(S, A, T, h, hx, hy) {
  const hl = Math.floor(clamp(h.d * 0.45 + 4, 3, 14));
  T.hl = hl; setAct(T, 'idle'); T.inv = Math.max(T.inv, 2);
  if (A && !h.proj) A.hl = hl + 14;
  evt(S, { t: 'parry', x: hx, y: hy, p: T.port });
}
function pshield(S, A, T, h, hx, hy) {
  T.hl = 0; T.vx = 0; T.st.psh++;
  if (A && !h.proj) { A.hl = Math.floor(clamp(h.d * 0.45 + 4, 3, 14)); if (A.gnd >= 0) A.vx = -sgn(T.x - A.x) * Math.min(4, h.d * 0.12); moveMul(A); }
  evt(S, { t: 'parry', x: hx, y: hy, p: T.port, ps: 1 });
}
// les coups répétés s'usent (comme dans Smash) : la file des 9 derniers coups qui ont touché ; un coup absent de la file est « frais »
function staleMul(A) { if (!A || !A.mv) return 1; let m = 1, fresh = 1; A.stq.forEach((k, i) => { if (k === A.mv) { m -= STALE[i]; fresh = 0; } }); return fresh ? 1.05 : m; }
// le multiplicateur est calculé au premier coup qui porte, puis le coup entre dans la file (un coup à plusieurs touches compte une fois)
function moveMul(A) { if (!A || !A.mv) return 1; if (A.m.stm == null) { A.m.stm = staleMul(A); A.stq.unshift(A.mv); if (A.stq.length > 9) A.stq.length = 9; } return A.m.stm; }
function shieldHit(S, A, T, h, chg, hx, hy) {
  const d = h.d * chg * (h.proj ? 1 : moveMul(A));
  T.sh -= d * 1.15 + (h.sd || 0);
  T.ss = Math.floor(d * 0.55 + 3); setAct(T, 'shst');
  T.vx = sgn(T.x - A.x) * Math.min(9, 1.5 + d * 0.28);
  const hl = Math.floor(clamp(d * 0.45 + 4, 3, 14)); T.hl = hl; if (!h.proj) A.hl = hl;
  if (!h.proj && A.gnd >= 0) A.vx = -sgn(T.x - A.x) * Math.min(5, d * 0.15);
  evt(S, { t: 'shield', x: hx, y: hy, d, p: A.port, q: T.port });
  if (T.sh <= 0) shieldBreak(S, T);
}
// le coup porte : pourcentage, recul (plus fort avec le pourcentage, moins fort sur les lourds), angle, influence du stick (DI)
function applyHit(S, A, T, h, dir, hx, hy, isThrow, chg = 1) {
  const CA = A && CHARS[A.ci], pn = T.psn | 0;  // le venin d'Ophis : empoisonnée, la cible prend plus de dégâts de tous les coups
  const CT = CHARS[T.ci], d = h.d * chg * (h.proj ? 1 : moveMul(A)) * stv(T, 'dt') * (1 + pn * PSN_MUL) + (h.pop ? h.pop * pn * (CA.bal || 1) : 0);
  if (h.pop && pn) { T.psn = 0; evt(S, { t: 'venin', x: T.x, y: T.y - CT.h * 0.5, k: pn, p: A.port }); }
  else if (h.ps && CA) { T.psn = Math.min(PSN_MAX, (T.psn | 0) + h.ps); T.psT = PSN_HOLD; }
  const wasHurt = T.act === 'hurt' || T.act === 'tumble' && T.af < 2 || T.act === 'held';
  const down = T.act === 'knock', downAf = T.af;
  if (T.hold >= 0) { const V = S.fs[T.hold]; if (V) { V.held = -1; setAct(V, 'fall'); toAir(V); } T.hold = -1; }
  if (T.ledge >= 0) leaveLedge(S, T);
  T.dmg = Math.min(999, T.dmg + d);
  // drain : l'attaquant reprend une part des dégâts portés en soin (le drain d'âme de Sable)
  if (h.drain && A) { const v = Math.round(d * h.drain * 10) / 10; A.dmg = Math.max(0, A.dmg - v); evt(S, { t: 'heal', x: A.x, y: A.y - CHARS[A.ci].h * 0.6, d: v, p: A.port, col: '#c9a0ff' }); }
  const p = T.dmg;
  let kb = h.w != null ? ((((h.w * 10 / 20 + 1) * 200 / (CT.w + 100) * 1.4) + 18) * (h.g / 100)) + h.b
    : ((((p / 10 + p * d / 20) * 200 / (CT.w + 100) * 1.4) + 18) * (h.g / 100)) + h.b;
  // la rage : à partir de 60 %, plus on a de pourcentage, plus on éjecte fort (12 % de plus au plus, atteint à 160 %)
  if (A) kb *= 1 + clamp((A.dmg - 60) / 100, 0, 1) * 0.12;
  kb *= stv(A, 'kd') * stv(T, 'kt');  // les postures de Runa
  if (T.act === 'crouch' && h.w == null) kb *= 0.85;  // accroupi, on recule moins
  kb *= 1 + pn * PSN_KB;  // le venin d'Ophis : éjecté plus loin
  kb = Math.min(kb, 400);
  const TM = T.act === 'att' ? CHARS[T.ci].moves[T.mv] : null;
  if (TM && TM.arm && T.af >= TM.arm[0] && T.af <= TM.arm[1] && kb < 160) {  // armure : il encaisse sans broncher
    const hl = Math.floor(clamp(d * 0.5 + 4, 3, 16)); T.hl = hl; if (A && !h.proj) { A.hl = hl; A.m.con = 1; } T.flash = 6; T.st.taken += d; if (A) { A.st.dealt += d; A.st.hits++; if (!h.proj) A.m.cf = A.af; limitAdd(S, A, d * 0.6); } limitAdd(S, T, d * 0.4);
    evt(S, { t: 'hit', x: hx, y: hy, d, kb: 20, ty: 'arm', p: A ? A.port : -1, q: T.port, ang: 0 }); return;
  }
  let ang = h.a;
  if (ang === 361) ang = (kb < 60 && T.gnd >= 0) ? 0 : 40;
  if (T.gnd >= 0 && ang > 180 && ang < 360 && kb > 50) { ang = 360 - ang; kb *= 0.8; }  // coup vers le bas sur un perso au sol : il rebondit
  let th = rad(ang); let vx = Math.cos(th) * dir, vy = -Math.sin(th);
  // DI : le stick de la victime tourne un peu la direction (18° au plus), perpendiculairement
  T.kd0 = [vx, vy];  // la direction sans DI (dessinée à l'entraînement, à côté de la vraie)
  const di = T.din || NOIN, m = Math.hypot(di.x, di.y);
  if (m > 0.3 && kb > 30) { const la = Math.atan2(vy, vx), sa = Math.atan2(di.y, di.x), perp = Math.sin(sa - la) * Math.min(1, m); const na = la + perp * rad(18); vx = Math.cos(na); vy = Math.sin(na); }
  const v = kb * KB_SCALE;
  T.kx = vx * v; T.ky = vy * v; T.vx = 0; T.vy = 0; T.ff = 0;
  // un petit coup d'un enchaînement à plusieurs touches (ln) : la victime suit l'attaquant et est ramenée vers la zone, jusqu'au dernier coup
  // (ln 2 : une arme qui tourne tout autour du perso, la victime est ramenée vers son corps pour rester dans le cercle)
  // (ln 3 : une magie au-dessus de la tête, la victime est ramenée juste au-dessus des mains levées : le smash haut de Nyx)
  if (h.ln && A) { const CA = CHARS[A.ci], px = h.ln === 2 ? A.x + A.face * CA.r : h.ln === 3 ? A.x + A.face * CA.r * 0.6 : hx, py = h.ln === 2 ? A.y - CA.h * 0.5 : h.ln === 3 ? A.y - CA.h * 1.05 : hy;
    T.kx = A.vx + (px - T.x) * 0.3; T.ky = (A.gnd < 0 ? A.vy : 0) + (py - (T.y - CT.h * 0.5)) * 0.3; T.hs = Math.max(T.hs, 10); }
  T.hdx = vx * T.face; T.hdy = vy;  // d'où vient le coup, vu par la victime (pour la pose : rejeté en arrière, en avant, vers le haut, écrasé)
  T.hs = Math.max(Math.floor(kb * HITSTUN), h.hs | 0); T.kb = kb;
  T.lnk = h.ln ? 1 : 0;  // pris dans un coup à plusieurs touches : il ne tombe pas tant qu'il est sonné (même un lourd qui tombe vite reste dedans)
  T.tum = kb >= 80 ? 1 : 0;
  setAct(T, 'hurt'); T.mv = '';
  // jab lock (comme Smash) : un petit coup sur un perso qui vient de tomber à terre (8 premières images) le garde au sol ; il se
  // relève ensuite tout seul, et on ne peut pas le bloquer deux fois de suite (pas de boucle)
  if (down && kb < 60 && T.gnd >= 0 && downAf <= 8 && !T.jl) { setAct(T, 'knock'); T.jl = 1; T.kx = dir * 1.5; T.ky = 0; T.hs = 0; T.tum = 0; }
  // flip : le coup le retourne (Confusion) ; dz : il reste étourdi s'il regardait l'attaquant et qu'il est au sol (Entrave, comme Mewtwo)
  if (h.flip) T.face = -T.face;
  if (h.dz && T.gnd >= 0 && T.face === -dir) { setAct(T, 'dizzy'); T.dizzy = Math.min(200, h.dz + p * 0.6); T.kx = T.ky = 0; T.hs = 0; }
  if (T.gnd >= 0) { if (T.ky < -3.5 || kb >= 60) { toAir(T); T.y -= 1; } else { T.ky = 0; } }
  if (vy > 0.5 && T.gnd < 0 && A && kb > 60) A.st.meteor++;
  const hl = isThrow ? 4 : Math.floor(clamp((d * 0.65 + 5) * (h.t === 'e' ? 1.5 : 1) * (h.hl || 1), 3, 26));
  T.hl = hl; if (A && !h.proj && !isThrow) { A.hl = hl; A.m.con = 1; A.m.cf = A.af; }
  T.flash = 10; T.held = -1;
  if (A) {
    T.by = A.port; T.byF = S.f;
    A.st.dealt += d; A.st.hits++; limitAdd(S, A, d * 0.6);
    if (wasHurt || T.act === 'held') A.st.combo++; else A.st.combo = 1;
    A.st.best = Math.max(A.st.best, A.st.combo);
  }
  T.st.taken += d; limitAdd(S, T, d * 0.4);
  evt(S, { t: 'hit', x: hx, y: hy, d, kb, ty: h.t || 'n', p: A ? A.port : -1, q: T.port, ang: Math.atan2(vy, vx), big: kb > 120, ts: h.ts ? 1 : 0 });  // ts : la pointe de l'épée (Kael)
}

// les projectiles : boules, éclairs, lames… ils avancent, touchent et disparaissent
function spawnProj(S, F, o) {
  const p = Object.assign({ o: F.port, x: F.x + (o.dx || 0) * F.face, y: F.y + (o.dy || 0), vx: (o.vx || 0) * F.face, vy: o.vy || 0, g: 0, r: 16, life: 60, t: 0, hit: [], face: F.face, k: 'orb', pierce: 0, d: 5, a: 30, b: 30, kg: 60 }, o);
  p.vx = (o.vx || 0) * F.face; p.ax = (o.ax || 0) * F.face; p.age = 0; p.hit = []; p.x0 = F.x; p.d *= CHARS[F.ci].bal || 1; p.b *= CHARS[F.ci].bal || 1;
  if (o.fin) p.fin = Object.assign({}, o.fin, { d: o.fin.d * (CHARS[F.ci].bal || 1), b: o.fin.b * (CHARS[F.ci].bal || 1) });
  S.pr.push(p); return p;
}
function stepProj(S, st) {
  for (const p of S.pr) {
    p.age++; p.vy += p.g || 0; p.vx += p.ax || 0; p.x += p.vx; p.y += p.vy;
    // walk : il marche sur le sol (walk = sa demi-hauteur), fait demi-tour au bord, tombe s'il n'a plus de sol et saute s'il vole trop longtemps (le Mékakoopa)
    if (p.walk && !p.lt) { const g0 = st.sol.find(s => p.x > s.x1 && p.x < s.x2 && p.y + p.walk >= s.y1 - 2 && p.y + p.walk <= s.y1 + Math.max(14, p.vy + 2));
      if (g0) { p.y = g0.y1 - p.walk; p.vy = 0; p.air = 0; p.g = 0; const ah = p.x + sgn(p.vx) * p.walk; if (ah <= g0.x1 || ah >= g0.x2) p.vx = -p.vx; }
      else { p.vy = Math.min(p.vy + 0.9, 18); if ((p.air = (p.air | 0) + 1) > 50) p.dead = 1; } }
    // latch : agrippé à sa victime (lt), il la retient sur place jusqu'à l'explosion
    if (p.lt && p.hold != null) { const T = S.fs[p.hold]; if (!T || T.dead || T.out) p.hold = null; else { T.x = p.x; T.y = Math.max(T.y, p.y - 4); T.kx = T.ky = 0; T.hs = Math.max(T.hs, 2); } }
    if (p.orb != null) { const O = S.fs[p.o]; if (!O || !O.orbs) p.dead = 1; else { const a = p.age * 0.16 + p.orb * Math.PI / 2; p.x = O.x + Math.cos(a) * p.rad; p.y = O.y - CHARS[O.ci].h * 0.5 + Math.sin(a) * p.rad * 0.85; p.face = O.face; } }
    if (p.dd) p.d = Math.max(p.dmin || 0, p.d - p.dd);  // dd : un tir qui perd de sa force en volant
    if (p.rehit && p.age === p.rehit) p.hit = [];
    if (p.every && p.age % p.every === 0) p.hit = [];  // every : une tornade qui touche toutes les n images
    // fin : le dernier coup, plus fort, juste avant que le tir disparaisse (la tornade éjecte ce qu'elle emportait)
    // car : ceux que la tornade emporte restent en son centre tant qu'ils sont sonnés
    if (p.car) for (const n of p.car) { const T = S.fs[n]; if (!T || T.act !== 'hurt' || T.hl > 0) continue; const CH = CHARS[T.ci].h;
      T.x += p.vx + (p.x - T.x) * 0.25; T.kx = 0; T.ky = p.vy + (Math.min(p.y, T.y - CH * 0.5) - (T.y - CH * 0.5)) * 0.3 - 0.8; }
    if (p.fin && p.age === p.life - p.fin.n) { Object.assign(p, { w: null }, p.fin, { fin: 0, ln: 0, every: 0, car: null, hit: [] }); }
    if (p.home != null) { const T = S.fs[p.home]; if (T && !T.dead && !T.out) { const dx = T.x - p.x, dy = T.y - CHARS[T.ci].h / 2 - p.y, m = Math.hypot(dx, dy) || 1; p.vx = lerp(p.vx, dx / m * p.sp, 0.06); p.vy = lerp(p.vy, dy / m * p.sp, 0.06); } }
    if (p.age >= p.life) p.dead = 1;
    if (p.reh && p.stuck && p.age % p.reh === 0) p.hit = [];  // une flaque touche de nouveau de temps en temps
    for (const s of st.sol) if (!p.ghost && p.x > s.x1 && p.x < s.x2 && p.y > s.y1 && p.y < s.y2) {
      if (p.stick && p.vy > 0) { Object.assign(p, { y: s.y1, vx: 0, vy: 0, g: 0, ax: 0, k: p.stick, stick: 0, stuck: 1, life: p.age + p.sl, r: p.sr || p.r, d: p.sd ?? p.d, ghost: 1, pierce: p.spierce ?? 1, nohit: p.snohit || p.nohit, hit: [] }); evt(S, { t: 'pop', x: p.x, y: p.y, k: 'splash', p: p.o }); }  // le venin reste au sol en flaque
      else if (p.bounce && p.vy > 0 && (!p.bnear || Math.abs(p.x - p.x0) < p.bnear) && (!p.bmax || (p.nb | 0) < p.bmax)) { p.y = s.y1; p.vy = -p.vy * p.bounce; p.nb = (p.nb | 0) + 1; } else p.dead = 1; }  // bnear / bmax : rebondir seulement près du lanceur, et pas plus de bmax fois
    if (p.dead) { evt(S, { t: 'pop', x: p.x, y: p.y, k: p.k, p: p.o }); continue; }
    if (p.nohit) continue;  // un leurre (la mue d'Ophis) : on le voit, il ne touche personne
    for (const T of S.fs) {
      if (T.port === p.o || T.out || T.dead || T.inv > 0 || T.act === 'plat' || p.hit.includes(T.port)) continue;
      if (!touchBody(S, T, p.x, p.y, p.x, p.y, p.r)) continue;
      const TM = T.act === 'att' ? CHARS[T.ci].moves[T.mv] : null;
      if (TM && TM.refl && T.af >= TM.refl[0] && T.af <= TM.refl[1]) { p.vx = -p.vx * 1.15; p.vy *= -0.5; p.ax = -(p.ax || 0); p.o = T.port; p.hit = []; p.d *= 1.25; p.home = null; p.face = -p.face; p.age = Math.max(0, p.age - 20); evt(S, { t: 'refl', x: p.x, y: p.y, p: T.port }); break; }
      // abs : ce coup avale les tirs (la mèche de Lumen) ; ils le soignent un peu
      if (TM && TM.abs && T.af >= TM.abs[0] && T.af <= TM.abs[1]) { if (TM.oil) { T.oil = Math.min(3, (T.oil | 0) + (p.d >= 20 ? 3 : p.d > 10 ? 2 : 1)); T.oilD = Math.min(48, (T.oilD || 0) + Math.min(16, p.d * 2)); } else T.dmg = Math.max(0, T.dmg - p.d);  // oil : le seau d'Octave garde ce qu'il avale
        p.dead = 1; evt(S, { t: 'pop', x: p.x, y: p.y, k: 'abs', p: T.port }); break; }
      p.hit.push(T.port);
      const A = S.fs[p.o], h = { d: p.d, a: p.a, b: p.b, g: p.kg, t: p.t || 'n', proj: 1, w: p.w, ps: p.ps, hs: p.hs };
      if (T.act === 'shoff' && T.af <= 5) { parry(S, A, T, h, p.x, p.y); }
      else if (T.act === 'shield' && T.af <= PSHIELD) pshield(S, A, T, h, p.x, p.y);
      else if ((T.act === 'shield' || T.act === 'shst') && inBubble(T, p.x, p.y, p.r)) shieldHit(S, A, T, h, 1, p.x, p.y);
      else { applyHit(S, A, T, h, sgn(p.vx) || p.face, p.x, p.y, false);
        if (p.latch && !p.lt && T.act === 'hurt') { p.lt = 1; p.life = p.age + p.latch; p.vx = p.vy = p.g = 0; p.hold = T.port; p.x = T.x; }  // il mord : il ne lâche plus
        // ln : la victime est emportée dans le tir (elle suit son centre) jusqu'au coup de la fin
        if (p.ln && T.act === 'hurt') { if (T.gnd >= 0) { toAir(T); T.y -= 1; } T.hs = Math.max(T.hs, (p.every || 6) + 6); (p.car || (p.car = [])).includes(T.port) || p.car.push(T.port); }
        // pull : la chaîne ramène la victime jusque devant son lanceur (la vitesse qui s'use la pose juste devant lui), encore sonnée à l'arrivée
        if (p.pull && A && T.act === 'hurt') { const D = Math.max(0, Math.abs(A.x - T.x) - CHARS[A.ci].r - CHARS[T.ci].r - 16), gr = T.gnd >= 0;
          // la vitesse de départ qui parcourt D, avec l'usure du recul (et le frottement au sol, voir physics)
          const run = v => { let x = 0, n = 0; while (v > 0.05 && n < 200) { v = Math.max(0, v - KB_DECAY); if (gr) v *= 0.9; x += v; n++; } return [x, n]; };
          let v = 0; while (v < 60 && run(v)[0] < D) v += 0.5;
          T.kx = sgn(A.x - T.x) * v; T.ky = gr ? 0 : -3; T.hs = Math.max(T.hs, run(v)[1] + 8); } }
      if (!p.pierce) { p.dead = 1; break; }
    }
  }
  // deux tirs de joueurs différents qui se croisent s'entrechoquent : à force égale (moins de 4 d'écart) les deux disparaissent,
  // sinon le plus faible disparaît et le plus fort continue, affaibli (les pièges posés, marionnettes et explosions ne comptent pas)
  const pc = S.pr.filter(p => !p.dead && !p.nohit && !p.stuck && !p.hitme && p.orb == null && !p.lt && p.k !== 'boom' && p.d > 0);
  for (let i = 0; i < pc.length; i++) for (let j = i + 1; j < pc.length; j++) { const a = pc[i], b = pc[j];
    if (a.dead || b.dead || a.o === b.o || Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r) continue;
    if (Math.abs(a.d - b.d) < 4) { a.dead = b.dead = 1; } else { const [w, k] = a.d > b.d ? [b, a] : [a, b]; w.dead = 1; k.d -= w.d * 0.5; }
    evt(S, { t: 'clank', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); }
  if (S.pr.some(p => p.dead)) {
    const booms = S.pr.filter(p => p.dead && p.boom);
    S.pr = S.pr.filter(p => !p.dead);
    for (const p of booms) { const b = p.boom; S.pr.push({ o: p.o, x: p.x, y: p.y, vx: 0, vy: 0, r: b.r, life: 6, age: 0, hit: b.all ? [] : p.hit.slice(), face: p.face, k: 'boom', d: b.d, a: b.a, b: b.b, kg: b.kg, t: 'f', pierce: 1, ghost: 1 }); evt(S, { t: 'boom', x: p.x, y: p.y, r: b.r }); }
  }
}

function blastCheck(S, st, F) {
  if (F.out || F.dead) return;
  const b = st.blast, worn = S.mode === 'endu' && F.dmg >= ENDU_HP && !F.hs;  // endurance : plus de points de vie, il tombe sur place
  if (F.x < b.l || F.x > b.r || F.y > b.b || F.y < b.t || worn) {
    evt(S, { t: 'ko', x: clamp(F.x, b.l, b.r), y: clamp(F.y, b.t, b.b), p: F.port, by: F.by, side: worn ? 'e' : F.x < b.l ? 'l' : F.x > b.r ? 'r' : F.y > b.b ? 'b' : 't' });
    F.stocks--; F.st.falls++; F.store = 0;
    if (F.by >= 0 && S.f - F.byF < 420) S.fs[F.by].st.kos++; else F.st.sd++;
    if (F.hold >= 0) { const V = S.fs[F.hold]; if (V) { V.held = -1; setAct(V, 'fall'); } F.hold = -1; }
    if (F.held >= 0) { const H = S.fs[F.held]; if (H) { H.hold = -1; setAct(H, 'idle'); } F.held = -1; }
    leaveLedge(S, F); F.stc = F.stT = F.stCd = F.wt = F.psn = F.rv = F.fuel = F.orbs = F.oil = F.oilD = 0;
    F.vx = F.vy = F.kx = F.ky = 0; F.act = 'dead'; F.af = 0;
    if (F.stocks <= 0) { F.out = true; } else F.dead = 80;
  }
}
