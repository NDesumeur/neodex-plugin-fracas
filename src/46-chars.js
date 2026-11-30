// Les 10 combattants : leurs mensurations, leur façon de bouger (poids, vitesse, sauts, gravité) et leurs quatre coups spéciaux.
// Poids : plus il est haut, moins on part loin. Gravité et chute : un perso « flottant » tombe lentement.
// les grands envols (haut + B) montent 10 % plus vite, donc environ 20 % plus haut : on revient de plus bas (retour de Nolan, 26/11)
// l'uppercut façon Ryu : armé bas (0), poing devant à hauteur de menton (a), poing vers le haut au décollage (b), puis tout droit en l'air
const shoP = (f, a, b) => { const up = P({ y: -10, t: -8, a2: 172, e2: 0, a1: -40, e1: 60, w: 0, l1: -10, k1: 50, l2: 30, k2: 100 });
  return [[0, P({ y: 24, t: 20, x: 4, a2: -30, e2: 100, a1: 40, e1: 80, w: 0, l1: -30, k1: 80, l2: 40, k2: 80 })], [a, P({ y: 14, t: 24, x: 10, a2: 78, e2: 28, a1: -20, e1: 60, w: 0, l1: -40, k1: 50, l2: 50, k2: 60 }), 'o'],
    [b, P({ y: 0, t: 6, x: 6, a2: 128, e2: 10, a1: -30, e1: 50, w: 0, l1: -30, k1: 60, l2: 30, k2: 90 }), 'o'], [b + 3, up], [b + 18, up], [f, P()]]; };
const rise = (F, vy, vx) => { toAir(F); F.vy = -(vy >= 18 ? vy * 1.1 : vy); F.vx = vx; F.ff = 0; };
const nearestFoe = (S, F) => { let b = null, bd = 1e9; for (const T of S.fs) if (T !== F && !T.out && !T.dead) { const d = Math.abs(T.x - F.x) + Math.abs(T.y - F.y); if (d < bd) { bd = d; b = T.port; } } return b; };
const stickDir = (K, def) => { const m = Math.hypot(K.sx, K.sy); return m > 0.4 ? [K.sx / m, K.sy / m] : def; };
const multi = (s, e, every, at, r, d, a, b, g, o) => { const out = []; let id = 10; for (let f = s; f <= e; f += every) out.push(hit(f, Math.min(e, f + 1), at, r, d, a, b, g, Object.assign({ id: id++, ln: 1 }, o || {}))); return out; };
// des poses toutes faites pour les spéciaux
const castP = (f, k, o = {}) => [[0, P()], [k - 6, P(Object.assign({ t: -8, a2: 150, e2: 30, w: 30, a1: 60, e1: 50 }, o.wind))], [k, P(Object.assign({ t: 20, x: 8, a2: 92, e2: 0, w: 0, a1: 20, e1: 90, l2: 30, k2: 20, l1: -24 }, o.hit)), 'o'], [k + 10, P(Object.assign({ t: 18, x: 8, a2: 88, e2: 4, w: 0, a1: 20, e1: 90, l2: 30, k2: 20, l1: -24 }, o.hit))], [f, P()]];
const riseP = (f, k, o = {}) => [[0, P({ y: 24, t: 14, a2: 10, e2: 40, w: 0 })], [k, P(Object.assign({ y: -12, t: -8, a2: 178, e2: 0, w: 0, a1: 40, e1: 60, l1: -10, k1: 50, l2: 30, k2: 90 }, o.hit)), 'o'], [k + 14, P(Object.assign({ t: -10, a2: 182, e2: 0, w: 0, l1: -20, k1: 70, l2: 40, k2: 100 }, o.hit))], [f - 8, P({ a2: 120, e2: 20, w: 30, l1: -10, k1: 50, l2: 30, k2: 70 })], [f, P()]];
const spinP = (f, s, e, turns) => [[0, P({ y: 10, a1: -60, a2: 120, e1: 10, e2: 10, w: 0 })], [s, P({ a1: -90, a2: 92, e1: 0, e2: 0, w: 0, l1: -10, k1: 40, l2: 20, k2: 50, r: 0 })], [e, P({ a1: -90, a2: 92, e1: 0, e2: 0, w: 0, l1: -10, k1: 40, l2: 20, k2: 50, r: 360 * turns }), 'lin'], [f, P({ r: 360 * turns })]];
const burstP = (f, k) => [[0, P()], [k - 6, P({ y: 24, t: 20, a1: 40, e1: 100, a2: 50, e2: 100, w: 90 })], [k, P({ y: -4, t: -12, a1: -110, e1: 0, a2: 130, e2: 0, w: 0, l1: -30, k1: 10, l2: 30, k2: 10 }), 'o'], [k + 14, P({ y: -4, t: -12, a1: -112, e1: 4, a2: 128, e2: 4, w: 0, l1: -30, k1: 10, l2: 30, k2: 10 })], [f, P()]];
const thrustP = (f, s, e) => [[0, P({ t: 6, a2: 50, e2: 50, w: 30 })], [s - 1, P({ t: -6, a2: 40, e2: 80, w: 40, x: -8, y: 12 })], [s, P({ t: 34, x: 20, a2: 92, e2: 0, w: -2, l2: 70, k2: 10, l1: -70, k1: 10, y: 8, a1: -40, e1: 20 }), 'o'], [e, P({ t: 34, x: 20, a2: 92, e2: 0, w: -2, l2: 70, k2: 10, l1: -70, k1: 10, y: 8, a1: -40, e1: 20 })], [f, P()]];
const diveP = (f, s) => [[0, P({ y: -10, l1: 40, k1: 110, l2: 60, k2: 120, a1: 150, a2: 150 })], [s, P({ t: -30, l2: 40, k2: 0, l1: -30, k1: 90, a1: 160, e1: 20, a2: -20, e2: 30, r: 40 }), 'o'], [f - 6, P({ t: -30, l2: 40, k2: 0, l1: -30, k1: 90, a1: 160, a2: -20, r: 40 })], [f, P()]];
const guardP = (f, a, b) => [[0, P()], [a, P({ t: -10, y: 12, a2: 120, e2: 30, w: 70, a1: 110, e1: 50, l1: -30, k1: 30, l2: 30, k2: 40 }), 'o'], [b, P({ t: -10, y: 12, a2: 120, e2: 30, w: 70, a1: 110, e1: 50, l1: -30, k1: 30, l2: 30, k2: 40 })], [f, P()]];
const reachP = (f, s, e) => [[0, P()], [s - 4, P({ t: -14, a2: 170, e2: 10, w: 20, x: -6 })], [s, P({ t: 26, x: 14, a2: 90, e2: 0, w: 0, a1: -30, l2: 40, k2: 30, l1: -40, k1: 0 }), 'o'], [e + 6, P({ t: 26, x: 14, a2: 88, e2: 2, w: 0, a1: -30, l2: 40, k2: 30, l1: -40, k1: 0 })], [f, P()]];
const telep = (S, F, K, f, at, dist, def) => { if (f === at) { const [dx, dy] = stickDir(K, def); toAir(F); F.x += dx * dist; F.y += Math.min(dy, 0.25) * dist; F.vx = dx * 3; F.vy = 0; F.inv = Math.max(F.inv, 8); F.m.nograv = 1; evt(S, { t: 'tele', x: F.x, y: F.y - CHARS[F.ci].h / 2, p: F.port }); } if (f === at + 10) F.m.nograv = 0; };

// par perso : [de combien le jab 1, 2, 3 plonge en avant], réglé avec tools/reach.js pour toucher même Pip collé
const JAB_AIM = { kael: [20], lyse: [10], gorrok: [30], astra: [15], volt: [25, 20], brasa: [15, 10], morgane: [20, 20], nyx: [30, 35, 20], sable: [20], fenra: [20, 20] };
const CHARS = [];
function mk(c) {
  const C = Object.assign({ w: 100, h: 165, r: 26, walk: 7.5, run: 12.5, dash: 13.5, air: 8.5, aacc: 0.55, adrag: 0.12, grav: 0.75, fall: 13, ffall: 20, jv: 19, shv: 12.5, djv: 18, jumps: 2, trac: 0.9, roll: 9, jsq: 3, wpn: 0 }, c);
  // le poids se sent dans les pieds : un léger démarre et freine vite, un lourd met plus de temps (réglable perso par perso)
  const wk = (C.w - 72) / 66;
  C.wacc = C.wacc ?? clamp(0.42 - wk * 0.2, 0.2, 0.42); C.racc = C.racc ?? clamp(0.32 - wk * 0.14, 0.16, 0.32); C.skid = C.skid ?? Math.round(7 + wk * 5);
  // les coups de base, puis ce qui est propre au perso (45-moves.js), au rythme du perso
  const base = (c.kitF || kit)(C, c.kit || {}), X = MOVES[c.id] || {};  // kitF : les coups de base d'un autre corps (à quatre pattes…)
  if (X.mv) Object.assign(base, X.mv(C, base, (c.kit && c.kit.dm) || 1));
  if (SIG[c.id]) Object.assign(base, SIG[c.id](C, base, (c.kit && c.kit.dm) || 1));  // ses coups signatures (45-signes.js)
  if (X.pum) C.pum = X.pum;
  // les coups normaux sur les images de leur type (Smash Ultimate) ; un coup sans image de référence garde le rythme du perso
  // (exact : un coup recopié image par image sur son modèle de Smash Ultimate garde ses images telles quelles)
  for (const k of NORMALS) if (base[k] && !base[k].exact) base[k] = X.arch && FRAMES[X.arch][k] && !base[k].own ? reframe(base[k], FRAMES[X.arch][k]) : retime(base[k], X.tempo || 1);
  if (base.ftilt && base.ftilt.hits) { base.ftiltU = angleTilt(base.ftilt, 1); base.ftiltD = angleTilt(base.ftilt, -1); }
  else if (base.ftilt) base.ftiltU = base.ftiltD = base.ftilt;  // un coup sans os qui frappe (les lianes de Bastion) : pas de version inclinée
  if (c.nd) for (const k of NORMALS) if (base[k] && base[k].hits) base[k] = Object.assign({}, base[k], { hits: base[k].hits.map(h => h.t === 'g' ? h : Object.assign({}, h, { d: h.d * c.nd })) });
  C.moves = Object.assign(base, c.over || {}, c.spec);
  // le jab fond vers l'avant pour toucher même un petit perso collé : pas plus grand, genoux pliés, buste penché, bras un peu plus bas,
  // les pieds restent posés au sol (JAB_AIM : de combien il plonge pour jab 1, 2, 3, réglé avec tools/reach.js)
  const aim = JAB_AIM[c.id] || [], RG = rigOf(C), low = q => { const j = fk(RG, q); return Math.max(j.f1[1], j.f2[1]); };
  ['jab', 'jab2', 'jab3'].forEach((k, n) => { const M = C.moves[k], d = aim[n] | 0; if (!d || !M || !M.pose) return;
    C.moves[k] = Object.assign({}, M, { pose: M.pose.map(([f, q, e], i, L) => {
      if (!i || i === L.length - 1) return [f, q, e];
      const o = Object.assign({}, q, { l1: q.l1 - d * 0.8, k1: q.k1 + d * 0.3, l2: q.l2 + d, k2: q.k2 + d * 0.5, t: q.t + d * 0.7, a2: q.a2 - d * 0.5, a1: q.a1 - d * 0.3, x: q.x + d * 0.3 });
      o.y += low(q) - low(o); return [f, o, e]; }) }); });
  // tous les spéciaux se retournent (B-reverse de Smash), le side B aussi pour revenir vers le rebord
  for (const k of ['nspec', 'sspec', 'uspec', 'dspec']) if (C.moves[k]) C.moves[k] = Object.assign({}, C.moves[k], { brev: 1 });
  // l'élan : un coup qui passait tout droit du repos à la frappe recule d'abord un peu dans l'autre sens (anticipation), sans changer ses images
  for (const k in C.moves) { const M = C.moves[k], hs = (M.hits || []).filter(h => h.t !== 'g');
    if (!M.pose || !hs.length) continue;
    const s0 = Math.min(...hs.map(h => h.s)), w = Math.round(s0 * 0.55), hitK = M.pose.find(q => q[0] >= s0);
    if (s0 <= 3 || M.pose.some(q => q[0] > 0 && q[0] < s0) || !hitK || w < 2) continue;
    const base = M.pose[0][1], wind = mixPose(base, hitK[1], -0.3);
    // le haut du corps seulement : les jambes et la hauteur restent celles du départ (sinon les pieds passent sous le sol)
    for (const q of ['y', 'r', 'l1', 'k1', 'l2', 'k2']) wind[q] = base[q] || 0;
    C.moves[k] = Object.assign({}, M, { pose: [M.pose[0], [w, Object.assign({}, base, wind, { pl: base.pl }), 'o']].concat(M.pose.slice(1)) }); }
  // les coups vers le haut balaient d'abord devant : la zone suit le bras (ou l'arme) dès qu'il passe devant le perso en montant,
  // sinon un adversaire debout collé (surtout un petit) n'est jamais touché
  for (const k of ['utilt', 'usmash']) { const M = C.moves[k], hs = M && (M.hits || []).filter(h => h.t !== 'g');
    if (!M || !M.pose || !hs.length || C.body || M.exact) continue;  // exact : un coup recopié image par image (Kael, Marth)  // un autre corps : ses coups vers le haut sont faits pour
    const s0 = Math.min(...hs.map(h => h.s)), dir = f => { const q = poseAt(M.pose, f); return q.a2 + (q.t || 0) * 0.6; };
    let f = s0; while (f - 1 >= 2 && f > s0 - 8 && dir(f - 1) >= 40 && dir(f - 1) <= dir(f) + 1) f--;
    // le bras saute d'en bas à au-dessus de l'horizontale en une image : on ajoute l'image où il passe devant (vers 65°),
    // la pose suivante arrive une image plus tard
    const d0 = dir(f - 1), d1 = dir(f);
    if (d0 < 40 && d1 > 80) {
      const front = mixPose(poseAt(M.pose, f - 1), poseAt(M.pose, f), (65 - d0) / (d1 - d0)), next = M.pose.some(q => q[0] === f + 1);
      // une image clé déjà là : elle passe à l'image suivante (ou cède sa place si la suivante est prise)
      M.pose = M.pose.filter(q => !(q[0] === f && next)).map(q => q[0] === f ? [f + 1, q[1], q[2]] : q).concat([[f, front, 'lin']]).sort((a, b) => a[0] - b[0]); }
    if (f < s0) C.moves[k] = Object.assign({}, M, { hits: M.hits.map(h => h.s === s0 && h.t !== 'g' ? Object.assign({}, h, { s: f }) : h) }); }
  for (const k in C.moves) { const M = C.moves[k]; M.f = M.f || 30;
    if (M.pose && M.pose.length > 2) { const L = M.pose[M.pose.length - 1]; if (!L[2]) M.pose = M.pose.slice(0, -1).concat([[L[0], L[1], 'o']]); }
    bakeHits(C, M); M.key = k; }
  // l'équilibrage (D) : bal multiplie tous ses dégâts et son éjection de base (donc le pourcentage où il fait mourir), réglé avec tools/cpubench.js
  if (C.bal && C.bal !== 1) for (const k in C.moves) { const M = C.moves[k], b = C.bal;
    if (M.hb) M.hb = M.hb.map(h => Object.assign({}, h, { d: h.d * b }, h.b && !h.ln && !/^jab/.test(k) ? { b: h.b * b } : {}));  // les jabs et les coups liés gardent leur recul : ils doivent enchaîner
    if (M.thr) M.thr = Object.assign({}, M.thr, { d: M.thr.d * b }, M.thr.b != null ? { b: M.thr.b * b } : {}, M.thr.pre ? { pre: M.thr.pre.map(([f, d]) => [f, d * b]) } : {}); }
  // pour l'écran de choix : l'élément du perso et ses points forts, de 1 à 5
  const kt = c.kit || {}, s5 = v => clamp(Math.round(v), 1, 5);
  C.kitEl = kt.el || 'n'; C.statV = s5((C.run - 9) / 1.6 + 1); C.statW = s5((C.w - 62) / 15); C.statP = s5(((kt.dm || 1) * (C.bal || 1) - 0.92) * 18 + (C.w - 70) / 25 + 1.5); C.statJ = s5((C.jumps - 2) * 1.5 + (C.jv - 16.5) / 1.1 + 2 + (C.glide ? 1 : 0));
  C.idx = CHARS.length; CHARS.push(C); return C;
}

// 1. Kael, chevalier de l'aube : épée longue, équilibré
mk({ id: 'kael', bal: 0.83, nom: 'Kael', titre: "Chevalier de l'aube", h: 172, r: 27, w: 90, wpn: 96, grav: 0.95, fall: 16, ffall: 25.5, jv: 25.4, shv: 17.6, djv: 25.4,  // sauts de Marth : complet et double 2 fois sa taille, petit saut 1 fois
  // les chiffres de Marth (1 unité de Smash = 10,1 px, Battlefield = 160 unités) : poids 90, marche 1,575, course 1,964, premier pas 2,1,
  // air 1,071, chute 1,58 / 2,528
  walk: 15.9, run: 19.8, dash: 21.2, air: 10.8, aacc: 0.6,
  kit: { el: 'l' }, bones: { thigh: 0.27, shin: 0.265, torso: 0.255, head: 0.1, sw: 0.105 },  // le corps de Marth : tout en jambes, taille haute et fine
  spec: (() => { const R = 172 * 0.1, K = KAEL_K, GD = P(STYLE.kael.idle(0)), lg = { l2: 40, k2: 26, l1: -30, k1: 0 }, A = (...a) => Object.assign({}, ...a);
    // la danse de l'épée en l'air : elle freine la chute
    const dance = (S, F, f) => { F.vx *= 0.86; if (F.gnd < 0 && f < 14) F.vy = Math.min(F.vy, 1.5); };
    // chaque coup : l'élan (s - 2), la lame qui balaie pendant les 2 images de frappe, la pose tenue, puis la garde ; poses relevées sur les gifs de Marth
    const step = (f, nx, nw, from, [wd, h0, h1, hd], s, d, a, b, g, o) => Object.assign({ f, air: 1, ll: 10, keepv: 1, on: dance,
      pose: [[0, from], [s - 2, wd], [s, h0, 'lin'], [s + 1, h1, 'o'], [s + 6, hd], [f - 12, hd], [f, GD]],
      hits: [hit(s, s + 1, ['tip', 'mid'], R * 1.15, d, a, b, g, { t: 'l' })] }, nx ? { nxB: nx, nw } : {}, o || {});
    const LU = { y: 16, x: 12, l1: -52, k1: 8, l2: 58, k2: 68 }, L4 = { y: 26, x: 20, l1: -60, k1: 8, l2: 66, k2: 70 }, CR = { y: 24, l1: 4, k1: 92, l2: 44, k2: 88 }, HI = { y: -8, l1: -12, k1: 26, l2: 18, k2: 36 };
    const d1 = [K(-110, A({ t: -6, A: -56, E: 30, a1: 50, e1: 40 }, CR)), K(60, A({ t: 20, A: 64, E: 6, a1: -60, e1: 20 }, LU)), K(112, A({ t: 24, A: 104, E: 4, a1: -64, e1: 16 }, LU)), K(156, A({ t: 22, A: 132, E: 22, a1: -50, e1: 30 }, LU))],
      d2 = [K(204, A({ t: -6, A: 172, E: 30, a1: -30, e1: 40 }, CR)), K(132, A({ t: 22, A: 116, E: 6, a1: -60, e1: 24 }, LU)), K(62, A({ t: 28, A: 70, E: 4, a1: -70, e1: 16 }, LU)), K(34, A({ t: 26, A: 50, E: 12, a1: -60, e1: 24 }, LU))],
      d2u = [K(30, A({ t: 22, A: 40, E: 20, a1: -40, e1: 40 }, CR)), K(112, A({ t: 4, A: 110, E: 4, a1: -50, e1: 30 }, HI)), K(172, A({ t: -8, A: 166, E: 2, a1: -40, e1: 40 }, HI)), K(186, A({ t: -10, A: 176, E: 6, a1: -36, e1: 46 }, HI))],
      d3 = [K(-90, A({ t: 8, A: -40, E: 30, a1: 60, e1: 30 }, CR)), K(72, A({ t: 30, A: 72, E: 4, a1: -66, e1: 16 }, LU)), K(122, A({ t: 28, A: 112, E: 4, a1: -70, e1: 12 }, LU)), K(128, A({ t: 28, A: 114, E: 8, a1: -72, e1: 12 }, LU))],
      d3u = [K(-40, A({ t: 6, A: -20, E: 30, a1: 40, e1: 40 }, CR)), K(122, A({ t: 0, A: 120, E: 4, a1: -50, e1: 30 }, HI)), K(184, A({ t: -10, A: 178, E: 2, a1: -40, e1: 40 }, HI)), K(190, A({ t: -8, A: 180, E: 10, a1: -36, e1: 46 }, HI))],
      d3d = [K(200, A({ t: 10, A: 170, E: 30, a1: -30, e1: 40 }, CR)), K(112, A({ t: 32, A: 92, E: 6, a1: -64, e1: 20 }, LU, { y: 26 })), K(72, A({ t: 36, A: 72, E: 4, a1: -70, e1: 14 }, LU, { y: 28 })), K(82, A({ t: 36, A: 78, E: 6, a1: -72, e1: 14 }, LU, { y: 28 }))],
      d4 = [K(222, A({ t: -10, A: 190, E: 30, a1: -20, e1: 30 }, HI)), K(152, A({ t: 30, A: 132, E: 6, a1: -80, e1: 16 }, L4)), K(96, A({ t: 36, A: 92, E: 0, a1: -104, e1: 10 }, L4)), K(102, A({ t: 36, A: 96, E: 0, a1: -110, e1: 10 }, L4))],
      d4u = [K(30, A({ t: 24, A: 40, E: 20, a1: -40, e1: 40 }, CR)), K(132, A({ t: 4, A: 130, E: 4, a1: -50, e1: 30 }, HI, { y: -10 })), K(178, A({ t: -12, A: 176, E: 2, a1: -40, e1: 40 }, HI, { y: -14 })), K(176, A({ t: -12, A: 174, E: 4, a1: -40, e1: 44 }, HI, { y: -14 }))],
      dx = K(88, A({ t: 38, A: 86, E: 0, a1: -100, e1: 10 }, L4, { y: 30 })), dr = K(80, A({ t: 30, A: 30, E: 70, a1: -80, e1: 20 }, L4, { y: 30 }));  // bas : l'estoc tendu, le bras ramené
    return {
    // BRISE-GARDE (Shield Breaker) : garde B pour charger (jusqu'à 1 s), puis un estoc droit devant 8 images après ; 8 % sans charge,
    // 24 % chargé à fond (chgK : la charge triple les dégâts) ; il fend les boucliers
    // (Marth : en fente, la lame ramenée à l'horizontale le long de la hanche, la main libre tendue devant ; puis tout le corps s'allonge)
    nspec: { f: 49, chg: 10, chgB: 1, chgK: 2, air: 1, ll: 14, land: () => {},  // comme le Brise-bouclier de Marth : lancé en l'air, il continue une fois au sol
      pose: [[0, GD], [10, K(-90, { t: 16, x: -8, y: 28, A: -40, E: 40, a1: 96, e1: 16, l1: -50, k1: 8, l2: 52, k2: 74 })],
        [18, K(91, { t: 46, x: 26, y: 24, A: 90, E: 0, a1: -100, e1: 6, l2: 62, k2: 76, l1: -66, k1: 0 }), 'o'], [26, K(91, { t: 46, x: 26, y: 24, A: 90, E: 0, a1: -100, e1: 6, l2: 62, k2: 76, l1: -66, k1: 0 })], [49, GD]],
      on: (S, F, f) => { if (f >= 17 && f <= 20) F.vx = F.face * 6; },
      hits: [hit(18, 21, ['tip'], 22, 9, 361, 50, 70, { t: 'l', sd: 34 }), hit(18, 21, ['mid', 'w2'], 20, 8, 361, 44, 62, { t: 'l', sd: 22 })] },
    // DANSE DE L'ÉPÉE (Dancing Blade) : quatre coups, B encore à chaque fois (sorties 9 / 5 / 4 / 7) ; le stick vers le haut ou le bas
    // change les trois derniers ; le quatrième éjecte (bas : une rafale d'estocs puis un dernier)
    sspec: step(40, 'sspec2', 12, GD, d1, 9, 3, 70, 30, 10, { on: (S, F, f) => { if (f === 4) F.vx = F.face * 7; dance(S, F, f); } }),
    sspec2: step(36, 'sspec3', 8, d1[3], d2, 5, 3, 60, 30, 10), sspec2u: step(36, 'sspec3', 8, d1[3], d2u, 5, 3, 88, 45, 20),
    sspec3: step(34, 'sspec4', 7, d2[3], d3, 4, 4, 60, 30, 10), sspec3u: step(34, 'sspec4', 7, d2u[3], d3u, 4, 4, 88, 45, 20), sspec3d: step(34, 'sspec4', 7, d2[3], d3d, 4, 3, 20, 30, 10),
    sspec4: step(48, '', 0, d3[3], d4, 7, 6, 361, 50, 90), sspec4u: step(48, '', 0, d3u[3], d4u, 7, 7, 82, 50, 92),
    sspec4d: Object.assign(step(56, '', 0, d3d[3], [dr, dx, dx, dx], 7, 2, 100, 6, 0), { pose: [[0, d3d[3]], [5, dr], [7, dx, 'o'], [9, dr], [11, dx, 'o'], [13, dr], [15, dx, 'o'], [17, dr], [19, dx, 'o'], [20, dr],
        [22, K(96, A({ t: 40, A: 94, E: 0, a1: -110, e1: 10 }, L4, { y: 32, x: 28 })), 'o'], [34, K(98, A({ t: 40, A: 96, E: 0, a1: -110, e1: 10 }, L4, { y: 32, x: 28 }))], [56, GD]],
      hits: [7, 11, 15, 19].map((f, n) => hit(f, f, ['tip', 'mid'], R * 1.1, 2, 100, 6, 0, { t: 'l', id: 10 + n, w: 0, hl: 0.5, ln: 1 })).concat([hit(22, 23, ['tip', 'mid'], R * 1.2, 5, 361, 48, 88, { t: 'l', id: 20 })]) }),
    // COUP DU DAUPHIN (Dolphin Slash) : il jaillit tout droit en tranchant (sortie 5, invincible jusque-là) ; le plus fort au départ
    // (Marth : ramassé très bas, la lame en arrière ; elle passe sous lui et frappe devant au ras du sol, puis il monte tout droit, corps tendu, lame au-dessus de la tête)
    uspec: { f: 40, air: 1, help: 1, lg: 14, hll: 24, st: (S, F) => { F.inv = Math.max(F.inv, 5); }, pose: [[0, GD],
      [2, K(-140, { t: 44, y: 40, A: -70, E: 20, a1: 40, e1: 40, l1: -6, k1: 110, l2: 62, k2: 122 })], [4, K(-60, { t: 54, y: 48, A: -30, E: 10, a1: 30, e1: 60, l1: -10, k1: 124, l2: 72, k2: 134 })],
      [5, K(60, { t: 40, y: 30, A: 50, E: 4, a1: -40, e1: 40, l1: -10, k1: 86, l2: 50, k2: 96 }), 'lin'], [6, K(130, { t: 18, y: 2, A: 124, E: 2, a1: -60, e1: 30, l1: -10, k1: 20, l2: 10, k2: 30 }), 'o'],
      [8, K(180, { t: -4, y: -10, A: 178, E: 0, a1: -30, e1: 50, l1: -4, k1: 6, l2: 6, k2: 10 })], [11, K(182, { t: -6, y: -10, A: 178, E: 2, a1: -30, e1: 50, l1: -6, k1: 10, l2: 8, k2: 14 })],
      [16, K(150, { t: 4, A: 140, E: 20, a1: -40, e1: 60, l1: -20, k1: 50, l2: 20, k2: 60 })], [28, K(170, { t: 6, A: 150, E: 20, a1: -30, e1: 50, l1: -30, k1: 90, l2: 40, k2: 100 })], [40, GD]],
    on: (S, F, f, Kb) => { if (f === 5) rise(F, 27.6, Kb.sx * 3); },  // comme Marth : un peu plus haut que la plateforme du haut (environ 470 px)
      hits: [hit(5, 6, ['tip', 'mid', 'w2'], 22, 11, 80, 70, 70, { id: 1, t: 'l' }), hit(7, 11, ['tip', 'mid'], 22, 7, 80, 50, 80, { id: 1, t: 'l' })] },
    // CONTRE : la garde tient des images 6 à 27 ; touché, il riposte 4 images plus tard avec 1,2 fois les dégâts reçus (8 % au moins)
    dspec: { f: 63, air: 1, ll: 10, ctr: [6, 27], pose: (g => [[0, GD], [5, g, 'o'], [28, g], [63, GD]])(K(176, { t: -6, y: 14, A: 60, E: 96, a1: -50, e1: 40, l1: -30, k1: 30, l2: 32, k2: 42 })),  // la lame dressée devant lui
      onCtr: (S, F, A, h) => { F.face = sgn(A.x - F.x); startMove(S, F, 'ctrhit'); F.inv = 22; F.m.dmul = Math.max(1, (h && h.d || 0) * 1.2 / 8); } },
    ctrhit: { f: 34, air: 1, ll: 10, pose: [[0, P({ t: -10, a2: 200, w: 10 })], [4, P({ t: 30, x: 20, a2: 60, e2: 0, w: 0, l2: 50, k2: 30, l1: -50, k1: 0 }), 'o'], [14, P({ t: 30, x: 20, a2: 56, e2: 0, w: 0, l2: 50, k2: 30, l1: -50 })], [34, P()]],
      hits: [hit(4, 7, ['tip', 'mid', 'w2'], 26, 8, 361, 55, 92, { t: 'l' })] },
  }; })() });

// 2. Lyse, ninja du vent : deux dagues, très rapide et légère
// le corps de Sheik : fine, longues jambes, petite tête, épaules étroites
const LYSE_BONES = { thigh: 0.265, shin: 0.26, torso: 0.26, head: 0.095, sw: 0.095 };
mk({ id: 'lyse', bal: 1.25, alc: 1, nom: 'Lyse', titre: 'Ninja du vent', h: 156, r: 23, bones: LYSE_BONES, w: 80, wpn: 42, walk: 8.6, run: 16, dash: 16.5, air: 9.6, aacc: 0.7, grav: 0.86, fall: 14.5, ffall: 22, jv: 20, shv: 13, djv: 19, trac: 1.15, roll: 10.5,
  kit: { dm: 0.88, el: 'v', mix: ['ftilt', 'nair', 'bair', 'uair', 'dtilt'] },
  // les poses des spéciaux partent de sa garde ; au départ (au sol), le pied d'appui est posé (pl)
  spec: (() => { const RG = rigOf({ h: 156, wpn: 42, bones: LYSE_BONES }), pl = o => plantSupport(RG, P(o)), A = (...a) => Object.assign({}, ...a), GD = pl(STYLE.lyse.idle(0)),
    ST = { y: 26, l1: -34, k1: 12, l2: 34, k2: 16 }, LG = { y: 36, l1: -52, k1: 4, l2: 58, k2: 66 }, LW = { y: 40, l1: 30, k1: 110, l2: 50, k2: 70 };
    return {
    // les kunaïs (Sheik : l'aiguille armée derrière la tête, lancée d'un coup de bras à l'horizontale)
    // moins fort qu'avant (retour de Nolan : on pouvait les lancer en boucle) : plus long à finir (comme les aiguilles de Sheik), moins de dégâts
    nspec: { f: 40, air: 1, ll: 6, pose: [[0, GD], [5, pl(A({ t: 6, a2: 200, e2: 60, w: 20, a1: 40, e1: 60 }, ST))], [9, pl(A({ t: 32, x: 8, a2: 70, e2: 0, w: 0, a1: -60, e1: 40 }, LG)), 'o'],
      [16, pl(A({ t: 32, x: 8, a2: 66, e2: 4, w: 0, a1: -60, e1: 40 }, LG))], [40, GD]], on: (S, F, f) => { if (f === 9) for (const vy of [-2.2, 0, 2.2]) spawnProj(S, F, { k: 'kunai', dx: 50, dy: -90, vx: 19, vy, life: 30, r: 11, d: 1.8, a: 361, b: 14, kg: 30 }); } },
    sspec: { f: 40, air: 1, ll: 12, keepv: 1, pose: [[0, GD], [6, pl(A({ t: 40, a2: 160, e2: 40, w: -10, a1: -40, e1: 60 }, LW))], [8, pl(A({ t: 46, x: 20, a2: 66, e2: 0, w: 0, a1: -90, e1: 10 }, LG)), 'o'],
      [16, pl(A({ t: 46, x: 20, a2: 62, e2: 4, w: 0, a1: -90, e1: 10 }, LG))], [26, pl(A({ t: 30, x: 10, a2: 50, e2: 20, w: 0, a1: -60, e1: 40 }, LG, { y: 32 }))], [40, GD]], on: (S, F, f) => { if (f >= 8 && f <= 15) { F.vx = F.face * 30; F.vy = 0; F.m.nograv = 1; F.inv = Math.max(F.inv, 1); if (f === 8) evt(S, { t: 'tele', x: F.x, y: F.y - 70, p: F.port }); } else if (f > 15) { F.m.nograv = 0; F.vx *= 0.7; } else F.vx *= 0.8; },
      hits: [hit(8, 16, ['c', 'tip'], 34, 8, 40, 60, 60, { t: 'v' })] },
    // VOLUTE : elle se ramasse, une explosion de fumée l'entoure et la cache, puis elle réapparaît plus loin, dans la direction choisie
    uspec: { f: 50, air: 1, help: 1, lg: 26, hll: 20, pose: [[0, GD], [8, pl(A({ t: 24, h: 10, a1: -70, e1: 100, a2: -60, e2: 100, w: 0 }, LW))], [10, P({ y: -6, t: -8, a1: 150, e1: 10, a2: 160, e2: 10, w: 0, l1: -10, k1: 20, l2: 14, k2: 30 }), 'o'],
        [22, P({ y: 14, t: 20, a1: -40, e1: 60, a2: -20, e2: 60, w: 0, l1: -10, k1: 90, l2: 30, k2: 100 })], [30, P({ y: 14, t: 20, a1: -40, e1: 60, a2: -20, e2: 60, w: 0, l1: -10, k1: 90, l2: 30, k2: 100 })], [50, GD]],
      on: (S, F, f, K) => { if (f < 10) { F.vy = Math.min(F.vy, 1.5); F.vx *= 0.9; }
        if (f === 10) { F.m.hide = 1; F.inv = Math.max(F.inv, 14); F.m.nograv = 1; F.vx = F.vy = 0; evt(S, { t: 'boom', x: F.x, y: F.y - 70, r: 58 }); }
        if (f > 10 && f < 22) { F.vx = 0; F.vy = 0; }
        // comme la Disparition de Sheik : invisible, elle file 10 images dans la direction du stick (550 px, plus haut que le up B
        // de Kael, retour de Nolan) ; elle glisse contre les murs et sous le bord, et attrape le rebord en route
        if (f === 22) { const [dx, dy] = stickDir(K, [0, -1]); toAir(F); F.m.tx = dx * 55; F.m.ty = Math.min(dy, 0.25) * 55; F.inv = Math.max(F.inv, 10); evt(S, { t: 'tele', x: F.x, y: F.y - 70, p: F.port }); }
        if (f >= 22 && f < 32) { F.vx = F.m.tx; F.vy = F.m.ty; F.m.nograv = 1; }
        if (f === 32) { F.m.hide = 0; F.m.nograv = 0; F.vx = F.m.tx / 55 * 3; F.vy = 0; evt(S, { t: 'tele', x: F.x, y: F.y - 70, p: F.port }); } },
      hits: [hit(10, 13, ['c'], 62, 9, 80, 62, 74, { t: 'v' })] },
    // le contre : la dague dressée devant le visage
    dspec: { f: 44, air: 1, ll: 10, ctr: [4, 22], pose: (g => [[0, GD], [3, g, 'o'], [24, g], [44, GD]])(pl(A({ t: 4, a2: 150, e2: 80, w: 30, a1: 120, e1: 60 }, ST, { y: 32 }))), onCtr: (S, F, A) => { F.x = A.x - A.face * (CHARS[A.ci].r + 40); F.face = A.face; F.y = Math.min(F.y, A.y); F.inv = 18; evt(S, { t: 'tele', x: F.x, y: F.y - 70, p: F.port }); startMove(S, F, 'subkick'); } },
    subkick: { f: 30, air: 1, ll: 8, pose: [[0, P({ t: 10, l2: 40, k2: 100 })], [4, P({ t: -22, x: 10, l2: 96, k2: 0, l1: -6, k1: 12, a1: 70, a2: -25 }), 'o'], [12, P({ t: -22, x: 10, l2: 94, k2: 2, l1: -6, k1: 12, a1: 70, a2: -25 })], [30, P()]],
      hits: [hit(3, 7, ['f2', 'k2'], 22, 11, 40, 50, 95, { t: 'v' })] },
  }; })() });

// 3. Gorrok, golem de pierre : énorme, lent, frappe très fort, armure sur son poing
mk({ id: 'gorrok', bal: 1.02, nom: 'Gorrok', titre: 'Golem des cimes', h: 212, r: 40, hurt: { arm: 0.075, leg: 0.065 }, w: 138, walk: 5.6, run: 9.6, dash: 10.5, air: 7, aacc: 0.38, adrag: 0.1, grav: 0.86, fall: 15, ffall: 22, jv: 18, shv: 11.5, djv: 16.5, trac: 0.8, roll: 7.5, jsq: 5,
  bones: { ua: 0.19, fa: 0.19, head: 0.085, torso: 0.31, thigh: 0.22, shin: 0.2, sw: 0.15 }, kit: { dm: 1.18, el: 'n', rm: 1.15 },
  // les spéciaux partent de sa garde et y reviennent, pieds posés (pl)
  spec: (() => { const RG = rigOf({ h: 212, bones: { ua: 0.19, fa: 0.19, head: 0.085, torso: 0.31, thigh: 0.22, shin: 0.2, sw: 0.15 } }), GD = plantSupport(RG, P(STYLE.gorrok.idle(0)));
    const sp = {
    // POING DU TITAN : il se ramasse, puis se dresse en rugissant, le poing armé loin derrière, qui rougeoie et attire les pierres pendant
    // la charge ; il l'abat en avant de tout son poids et le sol tremble
    nspec: { f: 62, chg: 12, chgB: 1, store: 1, arm: [12, 28], air: 1, ll: 20, on: (S, F, f) => { if (f === 26) evt(S, { t: 'quake', x: F.x + F.face * 110, y: F.y }); },
      pose: [[0, P()], [6, P({ t: 40, h: 30, y: 30, a2: 20, e2: 60, a1: 10, e1: 60, l2: 40, k2: 70, l1: -30, k1: 60 })], [12, P({ t: -26, h: -34, x: -16, y: 18, a2: -112, e2: 70, a1: 120, e1: 40, l2: 44, k2: 40, l1: -36, k1: 30 })],
        [26, P({ t: 38, x: 30, a2: 94, e2: 0, a1: -60, e1: 20, l2: 64, k2: 30, l1: -54, k1: 0, y: 16, h: 10 }), 'o'], [36, P({ t: 36, x: 30, a2: 92, e2: 2, a1: -60, e1: 20, l2: 64, k2: 30, l1: -54, k1: 0, y: 16, h: 10 })], [62, P()]],
      hits: [hit(26, 29, ['w2', 'e2'], 34, 19, 361, 42, 92)] },
    // le rocher (retour de Nolan) : il ne rebondit qu'une fois, et seulement s'il retombe à moins de 350 px de Gorrok (sur une plateforme proche) ; lancé au sol, il retombe vers 460 px et se brise ; 5 images de plus à la fin
    sspec: { f: 55, air: 1, ll: 16, pose: castP(55, 18, { wind: { a2: 200, e2: 10, a1: 180, e1: 10 }, hit: { a2: 110, a1: 100 } }), on: (S, F, f) => { if (f === 18) spawnProj(S, F, { k: 'boulder', dx: 50, dy: -170, vx: 10, vy: -8, g: 0.55, life: 100, r: 32, d: 13, a: 50, b: 55, kg: 75, bounce: 0.45, bnear: 350, bmax: 1 }); } },
    uspec: { f: 52, air: 1, help: 1, lg: 18, hll: 28, pose: riseP(52, 10, { hit: { a1: 178, e1: 0 } }), on: (S, F, f, K) => { if (f === 10) { rise(F, 25, K.sx * 3);  // comme le Plongeon des ténèbres de Ganondorf : jusqu'à la plateforme du haut (environ 430 px)
 evt(S, { t: 'pillar', x: F.x, y: F.y, p: F.port }); } },
      hits: [hit(8, 16, ['f1', 'f2', 'c'], 38, 10, 80, 60, 70, { id: 1 }), hit(17, 26, ['w2', 'w1'], 30, 6, 70, 40, 80, { id: 2 })] },
    dspec: { f: 54, air: 1, ll: 22, pose: [[0, P()], [14, P({ y: -10, t: -10, a1: 175, e1: 0, a2: 175, e2: 0, l2: 60, k2: 90 })], [20, P({ y: 40, t: 40, a1: 60, e1: 10, a2: 70, e2: 10, l1: -40, k1: 90, l2: 50, k2: 100 }), 'o'], [34, P({ y: 40, t: 40, a1: 60, a2: 70, l1: -40, k1: 90, l2: 50, k2: 100 })], [54, P()]],
      on: (S, F, f) => { if (f < 20 && F.gnd < 0) F.vy = Math.max(F.vy, 12); if (f === 20 && F.gnd >= 0) { for (const v of [12.5, -12.5]) spawnProj(S, F, { k: 'wave', dx: 30 * sgn(v), dy: -14, vx: v, life: 36, r: 28, d: 9, a: 80, b: 50, kg: 60, ghost: 1 }); evt(S, { t: 'quake', x: F.x, y: F.y }); } },
      hits: [hit(20, 22, ['w2', 'w1'], 36, 8, 270, 30, 60)] },
    };
    for (const k in sp) if (Array.isArray(sp[k].pose)) { const q = sp[k].pose.slice(); q[0] = [q[0][0], GD, q[0][2]]; q[q.length - 1] = [q[q.length - 1][0], GD, q[q.length - 1][2]]; sp[k] = Object.assign({}, sp[k], { pose: q }); }
    return sp; })() });

// 4. Astra, mage des étoiles : bâton, flotte, projectiles à tête chercheuse
mk({ id: 'astra', bal: 1.15, nom: 'Astra', titre: 'Mage des étoiles', h: 168, r: 25, hurt: { leg: 0.08 }, w: 88, wpn: 92, walk: 6.6, run: 10.6, dash: 11.6, air: 7.8, aacc: 0.45, grav: 0.56, fall: 10.5, ffall: 16, jv: 17.5, shv: 11.5, djv: 17, kit: { dm: 0.95, el: 'a', mix: ['dtilt', 'bair'] }, nd: 0.8,  // nd : ses coups normaux frappent moins fort (retour de Nolan)
  // les spéciaux partent de sa garde et y reviennent, pieds posés
  spec: (() => { const RG = rigOf({ h: 168, wpn: 92 }), GD = plantSupport(RG, P(STYLE.astra.idle(0))), sp = {
    // ÉTOILE FILANTE : plus lente à sortir et à finir qu'avant (retour de Nolan : plus de délai sur ses tirs)
    nspec: { f: 58, air: 1, ll: 16, pose: castP(58, 22, { wind: { t: -10, a2: 190, e2: 0, w: 0, a1: 180, e1: 20 }, hit: { t: 16, a2: 96, e2: 0, w: 0, a1: 88, e1: 18 } }), on: (S, F, f) => { if (f === 22) { const p = spawnProj(S, F, { k: 'star', dx: 70, dy: -110, vx: 6, life: 130, r: 20, d: 8, a: 45, b: 40, kg: 55, sp: 7.5, t: 'a' }); p.home = nearestFoe(S, F); } } },
    // ÉCLAT STELLAIRE : un coup sec du bâton, un éclat d'étoile file tout droit, très vite ; en l'air, elle s'arrête un instant
    sspec: { f: 42, air: 1, ll: 12, pose: castP(42, 13, { wind: { t: -10, a2: 150, e2: 10, w: 0, a1: 60, e1: 40 }, hit: { t: 18, a2: 92, e2: 0, w: 0, a1: 40, e1: 40, l1: -20, k1: 10, l2: 30, k2: 20 } }),
      on: (S, F, f) => { if (f < 18 && F.gnd < 0) F.vy = Math.min(F.vy, 1); if (f === 13) spawnProj(S, F, { k: 'shard', dx: 80, dy: -104, vx: 17, life: 34, r: 15, d: 7, a: 40, b: 36, kg: 50, t: 'a' }); } },
    // TÉLÉPORTATION (Palutena) : elle lève le bâton, disparaît (16), file 16 images dans la direction du stick (720 px, bien plus haut
    // que la Volute de Lyse) et réapparaît (32) ; intouchable pendant le trajet ; elle glisse contre les murs et attrape le rebord en route
    uspec: { f: 66, air: 1, help: 1, lg: 22, hll: 22, pose: [[0, GD], [12, P({ y: 6, t: -6, a1: 160, e1: 10, a2: 166, e2: 6, w: 8, l1: -16, k1: 20, l2: 18, k2: 24 }), 'o'], [16, P({ y: -6, t: -6, a1: 170, e1: 4, a2: 172, e2: 4, w: 4, l1: -10, k1: 30, l2: 14, k2: 40 })],
        [32, P({ t: 4, a1: 70, e1: 50, a2: 40, e2: 50, w: 90, l1: -20, k1: 60, l2: 30, k2: 70 })], [48, P({ t: 4, a1: 62, e1: 60, a2: 32, e2: 52, w: 96, l1: -14, k1: 40, l2: 20, k2: 50 })], [66, GD]],
      on: (S, F, f, K) => { if (f < 16) { F.vy = Math.min(F.vy, 1.5); F.vx *= 0.9; }
        if (f === 16) { const [dx, dy] = stickDir(K, [0, -1]); toAir(F); F.m.hide = 1; F.m.tx = dx * 45; F.m.ty = Math.min(dy, 0.25) * 45; F.inv = Math.max(F.inv, 17); evt(S, { t: 'tele', x: F.x, y: F.y - 70, p: F.port }); }
        if (f >= 16 && f < 32) { F.vx = F.m.tx; F.vy = F.m.ty; F.m.nograv = 1; }
        if (f === 32) { F.m.hide = 0; F.m.nograv = 0; F.vx = F.m.tx / 45 * 3; F.vy = 0; evt(S, { t: 'tele', x: F.x, y: F.y - 70, p: F.port }); } },
      hits: [hit(12, 15, ['c'], 58, 8, 80, 60, 70, { t: 'a' })] },
    dspec: { f: 58, air: 1, ll: 16, pose: burstP(58, 10), on: (S, F, f) => { if (F.gnd < 0) { F.vy *= 0.6; F.m.nograv = f < 36 ? 1 : 0; } },
      hits: multi(10, 30, 5, ['c'], 78, 2, 90, 30, 5, { t: 'a' }).concat([hit(32, 34, ['c'], 86, 7, 80, 70, 95, { id: 40, t: 'a' })]) },
    };
    for (const k of ['nspec', 'sspec', 'dspec']) { const q = sp[k].pose.map(([f, p, z]) => [f, plantSupport(RG, p), z]); q[0] = [0, GD]; q[q.length - 1] = [q[q.length - 1][0], GD]; sp[k] = Object.assign({}, sp[k], { pose: q }); }
    return sp; })() });

// 5. Volt, robot éclair : canon à charger, disque qui revient, réacteurs
mk({ id: 'volt', bal: 0.97, alc: 1, nom: 'Volt', titre: 'Automate éclair', h: 180, r: 31, w: 114, walk: 6.2, run: 10.6, dash: 11.4, air: 7.4, grav: 0.82, fall: 13.6, ffall: 21, jv: 18.5, djv: 17.5, kit: { dm: 1.04, el: 'e' }, bones: { head: 0.1, ua: 0.17, fa: 0.17 },
  // les spéciaux partent de sa garde et y reviennent, pieds posés
  spec: (() => { const RG = rigOf({ h: 180, bones: { head: 0.1, ua: 0.17, fa: 0.17 } }), GD = plantSupport(RG, P(STYLE.volt.idle(0))), sp = {
    // CANON À PLASMA (le tir chargé de Samus) : B pour se mettre en charge (13 images), la charge monte toute seule jusqu'au plein
    // (125 images) ; B encore : le tir part 3 images après ; bouclier (ou esquive en l'air) : il range la charge et la garde.
    // Pleine, la charge se range d'elle-même et Volt brille. En l'air aussi ; se poser n'arrête pas la charge.
    // Avec une charge gardée, B tire tout de suite (16 images à pleine charge) ; de 5 % sans charge à 28 % chargé à fond.
    nspec: { f: 44, chg: 13, chgT: 125, store: 1, air: 1, ll: 12, pose: castP(44, 16, { wind: { a2: 70, e2: 40, a1: 60 }, hit: { a2: 92, a1: 70, e1: 40 } }),
      land: (S, F) => { if (F.af > 13) { F.ll = 12; setAct(F, 'land'); } },
      on: (S, F, f) => { if (f === 16 && !F.m.shot) { const c = Math.min(125, F.chg) / 125; F.m.big = c >= 1; F.m.shot = 1;
          spawnProj(S, F, { k: 'plasma', dx: 75, dy: -112, vx: 14 + c * 4, life: 72, r: 12 + c * 30, d: 5 + c * 23, a: 361, b: 28 + c * 62, kg: 72, t: 'e', ch: c * 60 }); }
        if (f === 20 && F.m.big && !F.m.lag) { F.m.lag = 1; F.af -= 16; } } },  // à pleine charge, il met plus longtemps à se remettre du tir
    sspec: { f: 40, air: 1, ll: 12, pose: castP(40, 12, { hit: { a2: 100 } }), on: (S, F, f) => { if (f === 12) spawnProj(S, F, { k: 'disc', dx: 60, dy: -100, vx: 16, ax: -0.75, life: 64, r: 19, d: 6, a: 50, b: 40, kg: 40, pierce: 1, rehit: 26, t: 'e' }); } },
    // RÉACTEURS (le Robo Burner de R.O.B., retour de Nolan) : tant que B reste appuyé, il monte et se dirige au stick ; le gaz dure
    // 143 images de vol (F.fuel compte ce qui est brûlé) et se recharge au sol. Dès l'image 25 il peut lâcher B et attaquer ;
    // il n'est pas sans défense après. Sans gaz, les réacteurs toussent et il retombe.
    uspec: { f: 170, air: 1, ia: 25, lg: 8, lgUp: 1, hll: 22, st: (S, F) => { if (F.gnd >= 0) F.inv = Math.max(F.inv, 4); },
      pose: [[0, P({ y: 24, t: 10, a1: -30, e1: 40, a2: -30, e2: 40, l1: -30, k1: 60, l2: 30, k2: 70 })], [8, P({ y: -4, t: 0, a1: -40, e1: 20, a2: -40, e2: 20, l1: -6, k1: 10, l2: 6, k2: 10 }), 'o'],
        [170, P({ y: -4, t: 0, a1: -36, e1: 24, a2: -36, e2: 24, l1: -6, k1: 14, l2: 6, k2: 14 })]],
      on: (S, F, f, K) => { if (f < 6) return; const go = !F.m.cut && F.fuel < FUEL_MAX && (f < 25 || K.hold(B_B));
        if (go) { if (f === 6) { toAir(F); F.ff = 0; } F.fuel++; F.vy = lerp(F.vy, -10.5, 0.25); F.vx = lerp(F.vx, K.sx * 7, 0.15); F.m.nograv = 1; if (f % 4 === 0) evt(S, { t: 'jet', x: F.x, y: F.y, p: F.port }); }
        else { F.m.nograv = 0; if (!F.m.cut) { F.m.cut = 1; F.af = Math.max(F.af, 158); } } },
      hits: multi(6, 24, 6, ['f1', 'f2'], 26, 2, 280, 20, 10, { t: 'e' }) },
    // BOUCLIER D'ÉTINCELLES (le bouclier de feuilles de Mega Man, choix de Nolan) : 4 étincelles tournent autour de lui (9) et touchent
    // toutes les 8 images ; il bouge et saute librement ; A ou B les lance droit devant. Elles s'éteignent au bout de 5 s, ou s'il se protège.
    dspec: { f: 35, air: 1, ll: 10, pose: [[0, P()], [5, P({ y: 20, t: 14, a1: 30, e1: 100, a2: 40, e2: 100 })], [9, P({ y: 6, t: -6, a1: -100, e1: 10, a2: 110, e2: 10 }), 'o'], [16, P({ y: 6, t: -6, a1: -98, e1: 14, a2: 108, e2: 14 })], [35, P()]],
      on: (S, F, f) => { if (f === 9 && !F.orbs) { F.orbs = 300; for (let i = 0; i < 4; i++) spawnProj(S, F, { k: 'spark', orb: i, rad: 66, life: 300, r: 15, d: 1.5, a: 60, b: 10, kg: 20, every: 8, pierce: 1, ghost: 1, t: 'e' }); evt(S, { t: 'zap', x: F.x, y: F.y - 90, r: 80 }); } } },
    // les étincelles lancées : un geste du bras-canon, elles filent droit devant (3,8 % chacune)
    orbt: { f: 30, air: 1, ll: 8, pose: [[0, P()], [3, P({ t: -8, a1: 40, e1: 100, a2: 20, e2: 120 })], [6, P({ t: 16, x: 10, a1: -30, e1: 40, a2: 90, e2: 0 }), 'o'], [14, P({ t: 14, x: 10, a1: -30, e1: 40, a2: 88, e2: 4 })], [30, P()]],
      on: (S, F, f) => { if (f !== 5) return; F.orbs = 0; for (const p of S.pr) if (p.o === F.port && p.orb != null) Object.assign(p, { orb: null, vx: F.face * 12, vy: 0, face: F.face, life: p.age + 40, d: 3.8, a: 40, b: 30, kg: 50, every: 0, pierce: 0, hit: [] }); } },
    };
    for (const k of ['nspec', 'sspec', 'dspec', 'orbt']) { const q = sp[k].pose.map(([f, p, z]) => [f, plantSupport(RG, p), z]); q[0] = [0, GD]; q[q.length - 1] = [q[q.length - 1][0], GD]; sp[k] = Object.assign({}, sp[k], { pose: q }); }
    sp.uspec.pose[0] = [0, GD]; return sp; })() });

// 6. Brasa, moine du feu : poings et pieds enflammés, très offensive
mk({ id: 'brasa', bal: 1.06, nom: 'Brasa', titre: 'Moine de braise', h: 164, r: 25, w: 94, walk: 8, run: 14.6, dash: 15, air: 9.2, aacc: 0.6, grav: 0.9, fall: 15, ffall: 23, jv: 19.5, shv: 13, djv: 18.5, trac: 1.05, kit: { dm: 1.02, el: 'f' },
  spec: {
    nspec: { f: 36, air: 1, ll: 10, pose: castP(36, 12, { wind: { t: -10, x: -8, a1: 40, e1: 120, a2: 30, e2: 120, y: 12, l1: -30, k1: 30, l2: 30, k2: 30 }, hit: { t: 18, x: 14, a1: 88, e1: 0, a2: 92, e2: 0, y: 16, l1: -40, k1: 10, l2: 50, k2: 40 } }), on: (S, F, f, K) => { if (f === 12) { const hd = K.hold(B_B) ? 1 : 0; spawnProj(S, F, { k: 'fire', dx: 60, dy: -92, vx: hd ? 15 : 10.5, life: hd ? 52 : 66, r: 30, d: hd ? 8 : 6.5, a: 40, b: 42, kg: hd ? 55 : 45, t: 'f' }); } } },
    sspec: { f: 50, air: 1, ll: 16, keepv: 1, nodrift: 1, noff: 1, pose: [[0, P({ y: 10, l2: 60, k2: 100 })], [8, P({ t: -20, x: 10, l2: 96, k2: 0, l1: -20, k1: 90, a1: 110, a2: -30 }), 'o'], [26, P({ t: -20, x: 10, l2: 94, k2: 2, l1: -20, k1: 90, a1: 110, a2: -30 })], [50, P()]],
      on: (S, F, f) => { if (f < 8 && F.gnd < 0) { F.vy *= 0.5; F.vx *= 0.85; } else if (f >= 8 && f <= 26) { if (f === 8 && F.gnd >= 0) toAir(F); F.vx = F.face * 23; F.vy = -2; F.m.nograv = 1; } else if (f > 26) { F.m.nograv = 0; F.vx *= 0.88; } },
      hits: [hit(8, 26, ['f2', 'k2'], 24, 12, 40, 50, 90, { t: 'f' })] },
    // l'uppercut de braise, comme celui de Ryu : au sol, il part du sol (un pas en avant, le poing qui monte, invincible), très fort
    // tant qu'elle n'a pas décollé, puis elle s'envole en biais et retombe sans défense. En l'air : la version plus faible (uspecA).
    uspec: { f: 52, air: 1, help: 1, lg: 14, hll: 24, pose: shoP(52, 3, 6), st: (S, F) => { if (F.gnd < 0) F.mv = 'uspecA'; },
      on: (S, F, f, K) => { if (f <= 7) F.inv = Math.max(F.inv, 1); if (f < 6) F.vx = F.face * (f < 3 ? 2 : 6); if (f === 6) rise(F, 23, F.face * 3.5 + K.sx * 2); },
      hits: [hit(3, 6, ['w2', 'e2'], 34, 16, 80, 66, 110, { t: 'f' }), hit(7, 10, ['w2', 'e2'], 24, 7, 80, 50, 70, { t: 'f' }), hit(11, 18, ['w2'], 20, 3, 80, 45, 60, { t: 'f' })] },
    uspecA: { f: 48, air: 1, help: 1, lg: 14, hll: 24, pose: shoP(48, 2, 3), on: (S, F, f, K) => { if (f <= 4) F.inv = Math.max(F.inv, 1); if (f === 3) rise(F, 21, F.face * 3 + K.sx * 2); },
      hits: [hit(3, 5, ['w2', 'e2'], 30, 10, 80, 52, 90, { t: 'f' }), hit(6, 9, ['w2', 'e2'], 24, 5, 80, 45, 60, { t: 'f' }), hit(10, 16, ['w2'], 20, 2, 80, 40, 50, { t: 'f' })] },
    dspec: { f: 42, air: 1, ll: 16, pose: diveP(42, 8), st: (S, F) => { F.m.air = F.gnd < 0 ? 1 : 0; },
      on: (S, F, f) => { if (F.m.air && f >= 8) { F.vy = 19; F.vx = F.face * 13; F.m.nograv = 1; } else if (!F.m.air && f >= 8 && f <= 14) F.vx = F.face * 8; },
      // un vrai coup vers le bas (spike) pendant toute la descente, plus fort au début
      hits: [hit(8, 14, ['f2', 'k2'], 26, 13, 275, 42, 104, { t: 'f' }), hit(15, 34, ['f2', 'k2'], 22, 9, 280, 32, 80, { t: 'f' })] },
  } });

// 7. Morgane, capitaine des abysses : une épée-ancre géante maniée comme la grande épée de Cloud, et sa jauge de tempête (la Limite)
// les chiffres de Cloud (1 unité de Smash = 10,1 px) : poids 100, marche 1,155, course 2,167, premier pas 2,145, air 1,155, chute 1,68 / 2,688
mk({ id: 'morgane', bal: 0.78,
  nom: 'Morgane', titre: 'Capitaine des abysses', h: 164, r: 28, whead: 'anchor', w: 100, wpn: 130, walk: 11.7, run: 21.9, dash: 21.7, air: 11.7, aacc: 0.7,
  grav: 1, fall: 17, ffall: 27, jv: 23, shv: 15, djv: 22, kit: { dm: 1.1, el: 'w', mix: ['jab', 'jab2', 'dtilt'] },
  bones: { sw: 0.12 },
  spec: (() => { const R = 176 * 0.12, W = 'w', BL = ['tip', 'mid'], A = (...a) => Object.assign({}, ...a), GD = P(STYLE.morgane.idle(0)),
      // l'épée-ancre à deux mains à l'angle S (0 en bas, 90 devant, 180 en haut, 270 derrière)
      M2 = (S, o) => { const Ar = o.A ?? S - 12, t = o.t ?? NEUTRAL.t; return KAEL_K(S, A({ a1: Ar - t * 0.6 + 8, e1: (o.E ?? 16) + 14 }, o)); },
      ST = { y: 16, l1: -28, k1: 22, l2: 32, k2: 36 }, LG = { y: 36, l1: -58, k1: 4, l2: 64, k2: 92 }, CR = { y: 32, l1: -26, k1: 76, l2: 36, k2: 84 },
      KN = { y: 56, l1: -40, k1: 132, l2: 62, k2: 110 }, TOE = { y: -6, l1: -12, k1: 8, l2: 14, k2: 6 }, TK = { l1: 22, k1: 116, l2: 56, k2: 104 },
      sl = (s, e, at, d, a, b, g, o) => hit(s, e, at || BL, R * 1.15, d, a, b, g, A({ t: W }, o)),
      // en l'air, l'abordage freine la chute (comme le Cross Slash)
      hang = (S, F, f) => { F.vx *= 0.88; if (F.gnd < 0 && f < 40) F.vy = Math.min(F.vy, 1.5); },
      // une entaille d'eau à l'angle a (en degrés, 0 = devant, 90 = vers le haut), à la distance dx devant elle, et une traînée d'écume pendant l'élan
      cutE = (S, F, a, dx, dy, big) => evt(S, { t: 'board', x: F.x + F.face * dx, y: F.y - dy, a, dir: F.face, big: big ? 1 : 0, p: F.port }),
      wake = (S, F) => evt(S, { t: 'wake', x: F.x - F.face * 30, y: F.y - 20, dir: F.face }),
      wave = (S, F) => spawnProj(S, F, { k: 'tide', dx: 80, dy: -56, vx: 15, life: 42, r: 24, d: 8, dd: 0.05, dmin: 6, a: 45, b: 30, kg: 45 });
    // les poses communes : l'épée-ancre levée derrière la tête, puis abattue devant
    const UP = M2(214, A({ t: -12, x: -4, A: 190, E: 18 }, TOE)), DN = M2(40, A({ t: 30, x: 18, A: 46, E: 2 }, LG));
    return {
      // VAGUE TRANCHANTE (le Blade Beam de Cloud) : l'épée-ancre s'abat devant elle et lance une vague d'eau qui file au ras du sol
      // (sortie 18, 8 % qui retombent à 6 en volant) ; finie à 53
      nspec: { f: 53, air: 1, ll: 12, pose: [[0, GD], [12, UP], [17, M2(120, A({ t: 10, x: 10, A: 116, E: 4 }, ST)), 'lin'], [19, DN, 'o'], [32, DN], [53, GD]],
        on: (S, F, f) => { if (f === 18) wave(S, F); } },
      // ABORDAGE (le Cross Slash de Cloud) : elle fonce et frappe en diagonale (10) ; B encore : elle remonte (2) ; B encore : un revers
      // à l'horizontale (2), un coup en remontant (11) et elle abat l'épée-ancre de tout son poids (25), qui éjecte. 4 + 3 + 3 + 3 + 6 %
      sspec: { f: 40, air: 1, ll: 14, keepv: 1, nxB: 'sspec2', nw: 10, on: (S, F, f) => { if (f === 6) F.vx = F.face * 11; if (f >= 5 && f <= 10 && f % 2) wake(S, F); if (f === 10) cutE(S, F, 30, 110, 110); hang(S, F, f); },
        pose: [[0, GD], [4, M2(250, A({ t: -18, x: -10, A: 222, E: 22 }, CR))], [8, M2(200, A({ t: 18, x: 16, A: 186, E: 12 }, LG))], [10, M2(110, A({ t: 24, x: 22, A: 106, E: 4 }, LG)), 'lin'], [11, M2(40, A({ t: 32, x: 24, A: 46, E: 2 }, LG)), 'o'], [24, DN], [40, GD]], hits: [sl(10, 11, 0, 4, 60, 40, 20)] },
      sspec2: { f: 31, air: 1, ll: 12, keepv: 1, nxB: 'sspec3', nw: 14, on: (S, F, f) => { if (f === 1) { F.vx = F.face * 7; wake(S, F); } if (f === 2) cutE(S, F, 120, 90, 120); hang(S, F, f); },
        pose: [[0, DN], [2, M2(110, A({ t: 10, x: 14, A: 104, E: 4 }, ST)), 'lin'], [3, M2(172, A({ t: -4, x: 14, A: 166, E: 4 }, TOE)), 'o'], [16, M2(176, A({ t: -4, x: 12, A: 168, E: 6 }, ST))], [31, GD]],
        hits: [sl(2, 3, 0, 3, 80, 40, 20)] },
      sspec3: { f: 55, air: 1, ll: 16, keepv: 1, on: (S, F, f) => { if (f === 1 || f === 9 || f === 22) { F.vx = F.face * 7; wake(S, F); } if (f === 2) cutE(S, F, 0, 110, 90); if (f === 11) cutE(S, F, 100, 90, 120); if (f === 25) cutE(S, F, -60, 120, 80, 1); hang(S, F, f); },
        pose: [[0, M2(176, A({ t: -4, A: 168, E: 6 }, ST))], [2, M2(90, A({ t: 16, x: 14, A: 88, E: 2 }, ST)), 'o'], [7, M2(-40, A({ t: 20, x: 10, A: -20, E: 20 }, CR))],
          [11, M2(100, A({ t: 10, x: 14, A: 96, E: 4 }, ST)), 'lin'], [12, M2(160, A({ t: 0, x: 14, A: 154, E: 6 }, TOE)), 'o'], [21, UP],
          [25, M2(110, A({ t: 20, x: 20, A: 106, E: 2 }, LG)), 'lin'], [26, M2(30, A({ t: 36, x: 26, A: 38, E: 0 }, LG)), 'o'], [40, M2(26, A({ t: 34, x: 24, A: 34, E: 2 }, LG))], [55, GD]],
        hits: [sl(2, 3, 0, 3, 60, 40, 20, { id: 1 }), sl(11, 12, 0, 3, 88, 40, 20, { id: 2 }), sl(25, 26, 0, 6, 361, 50, 84, { id: 3 })] },
      // GRAND MÂT (le Climhazzard de Cloud) : accroupie, l'épée-ancre plantée devant ; elle bondit en tranchant vers le ciel (7, puis 10-15)
      // et emporte l'adversaire avec elle ; dès 20, B encore : elle replonge (Grand mât, la chute). Sans B, elle retombe sans défense.
      uspec: { f: 44, air: 1, help: 1, lg: 12, hll: 24, nxB: 'uspec2', nw: 20,
        pose: [[0, GD], [4, M2(30, A({ t: 26, x: 8, A: 36, E: 10 }, KN))], [7, M2(110, A({ t: 6, x: 8, A: 104, E: 4 }, ST)), 'lin'], [10, M2(178, A({ t: -6, A: 174, E: 2 }, TOE)), 'o'],
          [24, M2(184, A({ t: -8, A: 178, E: 4 }, TK))], [34, M2(160, A({ t: 4, A: 150, E: 20 }, TK))], [44, GD]],
        on: (S, F, f, K) => { if (f === 7) rise(F, 28, K.sx * 2.5); },  // un peu plus haut que la plateforme du haut, comme Cloud
        hits: [sl(7, 9, ['tip', 'mid', 'w2'], 3, 88, 70, 10, { id: 1 }), sl(10, 15, ['tip', 'mid', 'w2'], 4, 90, 66, 20, { id: 2 })] },
      // la chute : l'épée-ancre levée (8) puis pointée vers le sol, elle plonge tout droit (la pointe envoie vers le bas à 15-16)
      uspec2: { f: 60, air: 1, help: 1, ll: 7, hll: 7,
        pose: [[0, M2(184, A({ t: -8, A: 178, E: 4 }, TK))], [8, M2(206, A({ t: -14, A: 190, E: 18 }, TK))], [12, M2(60, A({ t: 20, A: 60, E: 2 }, TK)), 'lin'], [14, M2(0, A({ t: 16, A: 2, E: 2 }, TK)), 'o'], [60, M2(0, A({ t: 16, A: 2, E: 2 }, TK))]],
        on: (S, F, f) => { if (f >= 12 && F.gnd < 0) { F.vy = 24; F.vx *= 0.6; } },
        hits: [sl(15, 16, ['tip'], 7, 270, 30, 60), sl(15, 16, ['mid', 'w2'], 6, 290, 26, 50)] },
      // BOUCLIER DES MARÉES : l'épée-ancre dressée devant elle, un grand bouclier d'eau renvoie les projectiles (6 à 30) ; un petit coup au
      // début repousse celui qui est collé. En l'air, elle freine sa chute. Finie à 44.
      dspec: { f: 44, air: 1, ll: 10, refl: [6, 30], reflC: '#5ad0ff',
        pose: [[0, GD], [4, M2(200, A({ t: -6, x: 4, A: 180, E: 30 }, ST))], [6, M2(170, A({ t: 4, x: 10, A: 150, E: 40 }, CR)), 'o'], [30, M2(168, A({ t: 4, x: 10, A: 148, E: 40 }, CR))], [44, GD]],
        on: (S, F, f) => { if (F.gnd < 0 && f < 32) F.vy = Math.min(F.vy, 2); if (f === 6) evt(S, { t: 'spout', x: F.x + F.face * 50, y: F.y }); },
        hits: [hit(6, 7, ['tip', 'mid', 'w2'], R * 1.6, 3, 80, 50, 30, { t: W })] },
    }; })() });

// 8. Nyx, fille dragon de l'ombre (retour de Nolan : la queue vient de là), sur le corps et les coups de Mewtwo (retour de Nolan, 29/11) : grande, jambes fines, une queue d'ombre,
// très aérienne. Les chiffres de Mewtwo (1 unité = 10,1 px) : poids 79, marche 1,26, course 2,255, air 1,313, chute 1,55 / 2,48, 2 sauts.
mk({ id: 'nyx', bal: 0.97, alc: 1, nom: 'Nyx', titre: "Dragonne de l'ombre", h: 172, r: 24, hurt: { leg: 0.08 }, w: 79, wpn: 44, walk: 12.7, run: 22.8, dash: 22.8, air: 13.3, aacc: 0.7,
  grav: 0.9, fall: 15.7, ffall: 25, jv: 25, shv: 17.3, djv: 25, kit: { dm: 1, el: 'd', mix: ['ftilt', 'nair', 'bair', 'uair', 'dair', 'dtilt'] },
  bones: { thigh: 0.27, shin: 0.27, torso: 0.24, head: 0.095, ua: 0.16, fa: 0.15, tail: 0.6 },
  spec: (() => { const R = 172 * 0.1, A = (...a) => Object.assign({}, ...a), GD = P(STYLE.nyx.idle(0)), two = o => P(A({ e1: 0, e2: 0, w: 0 }, o)),
      ST = { y: 12, l1: -24, k1: 20, l2: 28, k2: 30 }, TK = { l1: 10, k1: 100, l2: 40, k2: 96 },
      CH = two(A({ t: 4, a1: 70, a2: 80, e1: 70, e2: 70 }, ST));  // les mains rapprochées devant la poitrine : la boule d'ombre grossit entre elles
    return {
      // CHAÎNE D'OMBRE (comme avant, retour de Nolan, mais moins loin) : une chaîne jaillit de sa main (12), file devant elle (environ
      // 290 px) et ramène celui qu'elle attrape, encore sonné, juste devant elle. Ratée, elle reste un moment sans défense.
      nspec: { f: 50, air: 1, ll: 14, pose: [[0, GD], [8, P(A({ t: -16, a2: 200, e2: 20, a1: 130, e1: 50, w: 0 }, ST))], [12, P(A({ t: 24, x: 12, a2: 92, e2: 0, w: 0, a1: -40, e1: 30 }, ST)), 'o'],
          [26, P(A({ t: 24, x: 12, a2: 92, e2: 0, w: 0, a1: -40, e1: 30 }, ST))], [32, P(A({ t: 6, a2: 60, e2: 50, w: 0, a1: -30, e1: 40 }, ST)), 'o'], [50, GD]],
        on: (S, F, f) => { if (f < 26 && F.gnd < 0) F.vy = Math.min(F.vy, 1.5); if (f === 12) spawnProj(S, F, { k: 'chain', dx: 50, dy: -100, vx: 24, life: 12, r: 20, d: 6, a: 0, b: 20, kg: 0, w: 0, pull: 1, t: 'd' }); } },
      // CONFUSION : un geste de la main lance une vague d'ombre devant elle : elle frappe, retourne celui qu'elle touche (10-13) et renvoie
      // les projectiles (10-33) ; en l'air, elle freine sa chute
      sspec: { f: 39, air: 1, ll: 12, refl: [10, 33], reflC: '#c46bff', pose: [[0, GD], [6, two(A({ t: -4, a1: -20, a2: 40, e2: 70 }, ST))], [10, two(A({ t: 14, x: 8, a1: -30, a2: 96 }, ST)), 'o'], [33, two(A({ t: 12, x: 6, a1: -30, a2: 94 }, ST))], [39, GD]],
        on: (S, F, f) => { if (F.gnd < 0 && f < 34) { F.vy = Math.min(F.vy, 2); F.vx *= 0.92; } if (f === 10) { evt(S, { t: 'gust', x: F.x + F.face * 90, y: F.y - 100, r: 70 }); evt(S, { t: 'aura', x: F.x + F.face * 90, y: F.y - 100, r: 80, big: 1 }); } },
        hits: [0, 60].map(dy => hit(10, 13, ['tip', 'mid', 'w2'], R * 2, 7, 50, 50, 60, { t: 'd', flip: 1, dx: 20, dy, id: 1 })) },
      // TÉLÉPORTATION : elle disparaît (9), file 10 images dans la direction du stick sans pouvoir être touchée et réapparaît (19)
      uspec: { f: 44, air: 1, help: 1, util: 1, hll: 18, lg: 12, pose: [[0, GD], [6, two(A({ t: -4, a1: 150, a2: 160, e1: 30, e2: 30 }, TK))], [19, two(A({ t: 4, a1: 40, a2: 50, e1: 40, e2: 40 }, TK))], [44, GD]],
        on: (S, F, f, K) => { if (f < 9) { F.vy = Math.min(F.vy, 1.5); F.vx *= 0.9; }
          if (f === 9) { const [dx, dy] = stickDir(K, [0, -1]); toAir(F); F.m.hide = 1; F.m.tx = dx * 52; F.m.ty = Math.min(dy, 0.25) * 52; F.inv = Math.max(F.inv, 11); evt(S, { t: 'tele', x: F.x, y: F.y - 80, p: F.port }); }
          if (f >= 9 && f < 19) { F.vx = F.m.tx; F.vy = F.m.ty; F.m.nograv = 1; }
          if (f === 19) { F.m.hide = 0; F.m.nograv = 0; F.vx = F.m.tx / 52 * 3; F.vy = 0; evt(S, { t: 'tele', x: F.x, y: F.y - 80, p: F.port }); } } },
      // ENTRAVE : ses yeux lancent un éclair d'ombre devant elle (16-23) ; celui qui la regardait reste étourdi, plus longtemps s'il a
      // beaucoup de pourcentage. Intouchable de 10 à 16.
      dspec: { f: 52, air: 1, ll: 12, pose: [[0, GD], [10, P(A({ t: -6, h: -8, a1: -30, a2: 30, e2: 60 }, ST))], [16, P(A({ t: 10, h: 6, x: 4, a1: -40, a2: 20, e2: 50 }, ST)), 'o'], [30, P(A({ t: 8, h: 4, a1: -40, a2: 20, e2: 50 }, ST))], [52, GD]],
        on: (S, F, f) => { if (f === 10) F.inv = Math.max(F.inv, 7); if (f === 16) evt(S, { t: 'stare', x: F.x + F.face * 40, y: F.y - 150, dir: F.face, p: F.port }); if (F.gnd < 0 && f < 30) F.vy = Math.min(F.vy, 2); },
        hits: [0, 55, 110].map(dy => hit(16, 23, ['hd'], R * 1.4, 1, 361, 30, 0, { t: 'd', dx: 80, dy, dz: 60, w: 0, id: 1 })) },
    }; })() });

// 9. Pip, petit coursier ailé (refait d'après le retour de Nolan) : le corps et les coups de Falco et de Banjo-Kazooie, plus de jauge.
// Les chiffres de Falco (1 unité = 10,1 px), sauf le poids (72, léger comme avant) : marche 1,344, course 1,619, air 0,977, chute 1,8 / 2,88, gravité 0,13 ; 2 sauts très hauts.
// le Phantasm de Pip : il freine, puis file à toute vitesse jusqu'à l'image e, puis reprend sa chute normale
const phant = (S, F, f, e) => { if (f < 13) { if (F.gnd < 0) F.vy = Math.min(F.vy, 1); F.vx *= 0.8; }
  if (f >= 13 && f <= e) { F.vx = F.face * 34; F.vy = 0; F.m.nograv = 1; evt(S, { t: 'jet', x: F.x - F.face * 30, y: F.y - 50, p: F.port }); }
  if (f === e + 1) { F.m.nograv = 0; F.vx = F.face * 6; } };
mk({ id: 'pip', bal: 1.25, alc: 1, nom: 'Pip', titre: 'Coursier des nuages', h: 122, r: 20, w: 72, walk: 13.6, run: 16.4, dash: 20.6, air: 9.9, aacc: 1, grav: 1.3, fall: 18.2, ffall: 29, jv: 31, shv: 19.4, djv: 31, roll: 9.5,
  bones: { head: 0.15, torso: 0.24, thigh: 0.22, shin: 0.22, ua: 0.16, fa: 0.15 }, kit: { dm: 1, el: 'v' },
  spec: {
    // COLIS PIÉGÉ : il pose un colis devant lui (un seul à la fois ; en l'air, il tombe et reste au sol). Il explose quand un adversaire
    // le touche, quand Pip le frappe avec n'importe quel coup, ou tout seul au bout de 10 s ; l'explosion envoie en l'air et ne touche jamais Pip.
    nspec: { f: 36, air: 1, ll: 10, pose: [[0, P()], [6, P({ y: 20, t: 30, a1: 60, e1: 30, a2: 70, e2: 20 })], [10, P({ y: 24, t: 36, x: 6, a1: 40, e1: 10, a2: 50, e2: 0 }), 'o'], [20, P({ y: 24, t: 36, x: 6, a1: 40, e1: 10, a2: 50, e2: 0 })], [36, P()]],
      on: (S, F, f) => { if (f !== 10) return; S.pr = S.pr.filter(q => !(q.o === F.port && q.k === 'parcel'));
        const air = F.gnd < 0, o = { k: 'parcel', dx: 50, dy: air ? -30 : -14, vx: 0, life: 600, r: 18, d: 0.5, a: 80, b: 10, kg: 0, ghost: air ? 0 : 1, hitme: 1, hr: 36, boom: { r: 80, d: 11, a: 80, b: 55, kg: 85, all: 1 } };
        if (air) Object.assign(o, { g: 0.9, stick: 'parcel', sl: 560, spierce: 0 });
        spawnProj(S, F, o); } },
    // FONCEUR FANTÔME (Falco Phantasm) : il file droit devant comme un éclair et frappe au passage. Au sol (13 à 22), il envoie droit
    // en l'air ; en l'air (sspecA), il va plus loin (13 à 26), envoie vers le bas (spike) et peut encore agir après
    sspec: { f: 50, air: 1, ll: 14, lg: 22, st: (S, F) => { if (F.gnd < 0) F.mv = 'sspecA'; }, pose: [[0, P()], [10, P({ y: 16, t: 30, a1: -60, a2: -50 })], [13, P({ t: 70, x: 10, a1: -110, e1: 0, a2: -100, e2: 0, l1: -60, k1: 10, l2: -40, k2: 10 }), 'o'], [22, P({ t: 70, x: 10, a1: -110, e1: 0, a2: -100, e2: 0, l1: -60, k1: 10, l2: -40, k2: 10 })], [34, P({ t: 20 })], [50, P()]],
      on: (S, F, f) => phant(S, F, f, 22), hits: [hit(13, 18, ['c'], 34, 7, 90, 60, 60)] },
    sspecA: { f: 54, air: 1, ll: 14, lg: 26, pose: [[0, P()], [10, P({ y: 16, t: 30, a1: -60, a2: -50 })], [13, P({ t: 70, x: 10, a1: -110, e1: 0, a2: -100, e2: 0, l1: -60, k1: 10, l2: -40, k2: 10 }), 'o'], [26, P({ t: 70, x: 10, a1: -110, e1: 0, a2: -100, e2: 0, l1: -60, k1: 10, l2: -40, k2: 10 })], [38, P({ t: 20 })], [54, P()]],
      on: (S, F, f) => phant(S, F, f, 26), hits: [hit(13, 22, ['c'], 34, 7, 270, 30, 70)] },
    // SAUT À RESSORT (Banjo) : un ressort jaillit sous ses pattes et le propulse très haut ; B gardé pendant l'élan (jusqu'à 16 images
    // de plus) : il monte encore plus haut. Le ressort frappe ceux qui sont dessus.
    uspec: { f: 42, air: 1, help: 1, hll: 16, lg: 18, lgUp: 1, pose: [[0, P()], [10, P({ y: 28, t: 16, l1: -30, k1: 90, l2: 40, k2: 100, a1: 30, a2: 30 })], [15, P({ y: -10, t: -6, a1: 160, a2: 170, e1: 0, e2: 0, l1: -6, k1: 4, l2: 8, k2: 4 }), 'o'], [30, P({ t: -4, a1: 140, a2: 150, l1: -10, k1: 30, l2: 20, k2: 40 })], [42, P()]],
      on: (S, F, f, K) => { if (f < 15) { F.vy = Math.min(F.vy, 1.5); F.vx *= 0.9; }
        if (f === 12 && K.hold(B_B) && (F.m.ch | 0) < 16) { F.m.ch = (F.m.ch | 0) + 1; F.af--; if (F.m.ch % 4 === 0) evt(S, { t: 'charge', p: F.port }); }
        if (f === 15) { evt(S, { t: 'spring', x: F.x, y: F.y }); rise(F, 31.6 + (F.m.ch | 0) * 0.33, K.sx * 5); } },
      hits: [hit(15, 17, ['f1', 'f2'], 20, 3, 80, 60, 60)] },
    // ŒUF-GRENADE (l'œuf arrière de Banjo) : il pousse un œuf derrière lui (10) ; il rebondit et explose au contact ou au bout d'un moment
    dspec: { f: 44, air: 1, ll: 10, back: 1, pose: [[0, P()], [6, P({ t: 30, l1: 20, k1: 80, a1: 40, a2: 50 })], [10, P({ t: 34, l1: -100, k1: 0, a1: 60, a2: 70 }), 'o'], [20, P({ t: 30, l1: -96, k1: 4, a1: 60, a2: 70 })], [44, P()]],
      on: (S, F, f) => { if (f === 10) spawnProj(S, F, { k: 'egg', dx: -40, dy: -40, vx: -7, vy: -9, g: 0.5, life: 90, r: 13, d: 0.5, a: 60, b: 10, kg: 10, bounce: 0.4, boom: { r: 70, d: 8.5, a: 60, b: 50, kg: 75, all: 1 } }); } },
  } });

/// 10. Sable, chasseuse de primes (refaite d'après le retour de Nolan, 29/11) : le corps et les coups de Zero Suit Samus, sans magie :
// combinaison moulante, queue de cheval, bottes à réacteurs, pistolet paralysant. Les chiffres de ZSS (1 unité = 10,1 px) : poids 80,
// marche 1,47, course 2,31, air 1,26, chute 1,7 / 2,72, gravité 0,12 ; 2 sauts.
const SAB_W = x => ({ x, y: -100, r: 34, d: 1.2, a: 100, b: 6, g: 0, w: 0, t: 'e', ln: 1 }), SAB_LEGS = ['f1', 'f2', 'k1', 'k2'], SAB_TK = { l1: 10, k1: 100, l2: 40, k2: 96 };
mk({ id: 'sable', bal: 1, alc: 1, nom: 'Sable', titre: 'Chasseuse de primes', h: 176, r: 23, w: 80, walk: 14.8, run: 23.3, dash: 24.4, air: 12.7, aacc: 0.95,
  grav: 0.92, fall: 17.2, ffall: 27.5, jv: 27, shv: 18, djv: 27, roll: 9.6, bones: { thigh: 0.275, shin: 0.27, torso: 0.25, head: 0.095, sw: 0.095, ua: 0.16, fa: 0.15 }, kit: { dm: 1, el: 'e' },
  spec: {
    // PISTOLET PARALYSANT : B gardé charge (jusqu'à 43 images), le tir part quand on lâche B ; celui qu'il touche reste paralysé
    // (4 % et recul fixe 21 sans charge, 6 % et recul fixe 70 chargé)
    nspec: { f: 35, chg: 10, chgB: 1, air: 1, ll: 12, pose: [[0, P()], [6, P({ t: 10, x: 4, a2: 80, e2: 20, a1: -20, e1: 60 })], [10, P({ t: 12, x: 6, a2: 92, e2: 0, a1: -20, e1: 60 })], [14, P({ t: 8, x: 2, a2: 100, e2: 0, a1: -20, e1: 60 }), 'o'], [35, P()]],
      on: (S, F, f) => { if (f === 14) { const c = Math.min(43, F.chg) / 43; spawnProj(S, F, { k: 'spark', dx: 80, dy: -104, vx: 16 + c * 6, life: 26 + c * 16, r: 10 + c * 6, d: 4 + c * 2, a: 361, b: 0, kg: 100, w: 21 + c * 49, hs: 34 + c * 26, t: 'e' }); } } },
    // FOUET PLASMA : le fouet jaillit du pistolet très loin devant : des décharges le long du fouet (22-29) qui retiennent, puis le
    // claquement du bout (31-35 : 8 %, 55°, 47 / 138), bien plus fort qu'au milieu ; en l'air, elle flotte pendant le coup
    sspec: { f: 55, air: 1, ll: 16, teth: { s: 20, e: 35, dx: 200, k: 'm', hand: 'w2' },
      pose: [[0, P()], [16, P({ t: -10, x: -6, a2: 150, e2: 20, a1: 40 })], [22, P({ t: 20, x: 10, a2: 92, e2: 0, a1: -30, l2: 40, k2: 30, l1: -40, k1: 0 }), 'o'], [35, P({ t: 20, x: 10, a2: 90, e2: 2, a1: -30, l2: 40, k2: 30, l1: -40, k1: 0 })], [55, P()]],
      on: (S, F) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 3); },
      hb: [Object.assign(SAB_W(170), { s: 22, e: 23, d: 1.5, id: 1 }), Object.assign(SAB_W(180), { s: 24, e: 25, d: 1.5, id: 2 }), Object.assign(SAB_W(190), { s: 26, e: 27, d: 1.5, id: 3 }), Object.assign(SAB_W(200), { s: 28, e: 29, d: 1.5, id: 4 }),
        { s: 31, e: 35, x: 240, y: -100, r: 40, d: 8, a: 55, b: 47, g: 138, t: 'e', id: 5 }, { s: 31, e: 35, x: 140, y: -100, r: 32, d: 5, a: 55, b: 40, g: 100, t: 'e', id: 5 }] },
    // COUP DE PIED PROPULSÉ : un coup de pied qui décolle et emporte (6), elle monte en tournant jambes tendues, l'adversaire pris dans
    // les petits coups (12-24, puis 28), puis le coup final qui tue (34-35 : 4 %, 48°, 50 / 209)
    uspec: { f: 60, air: 1, help: 1, hll: 18, lg: 10, noPlant: 1,
      pose: [[0, P({ y: 20, t: 16, l1: -30, k1: 80, l2: 40, k2: 90 })], [6, P({ t: -10, l1: -10, k1: 20, l2: 170, k2: 0, a1: -40, a2: -20 }), 'o']].concat(
        spinTo(P({ t: 0, l1: -60, k1: 0, l2: 60, k2: 0, a1: -100, a2: 100, e1: 0, e2: 0 }), 10, 28, 0, 720), [[34, P({ t: -10, l1: -10, k1: 30, l2: 180, k2: 0, a1: -60, a2: -40, r: 720 }), 'o'], [60, P({ r: 720 })]]),
      on: (S, F, f, K) => { if (f < 6) F.vx *= 0.8; if (f === 6) rise(F, 27, K.sx * 4); if (f > 6 && f < 34) F.vx += K.sx * 0.4; },
      hits: [hit(6, 7, SAB_LEGS, 36, 5, 84, 60, 0, { id: 1, ln: 1 })].concat(multi(12, 24, 4, SAB_LEGS, 34, 1.3, 90, 8, 0), [hit(34, 35, SAB_LEGS, 40, 4, 48, 50, 209, { id: 30 })]) },
    // SAUT PÉRILLEUX : un troisième saut en salto (intouchable de 3 à 12) qui ne la laisse pas sans défense. En retombant sur quelqu'un
    // (19-38), elle prend appui sur sa tête (8 %, vers le bas : enterre au sol, envoie au fond en l'air) et rebondit.
    // A ou B pendant le salto : le coup de talon qui plonge (dspecK : 14 %, 290°, le plus fort coup vers le bas)
    dspec: { f: 39, air: 1, noPlant: 1, pose: [[0, P({ y: 20, t: 16, l1: -30, k1: 80, l2: 40, k2: 90 })]].concat(spinTo(P(SAB_TK), 3, 30, 0, -360), [[39, P({ r: -360 })]]),
      on: (S, F, f, K) => { if (f === 3) { rise(F, 23, F.face * 7); F.inv = Math.max(F.inv, 10); } if (f >= 8 && (K.press(B_B) || K.press(B_A))) startMove(S, F, 'dspecK'); },
      onHit: (S, A) => { A.vy = -18; },
      hits: [hit(19, 38, ['f1', 'f2'], 28, 8, 270, 10, 85, { id: 1 })] },
    dspecK: { f: 59, air: 1, help: 1, hll: 18, pose: [[0, P(SAB_TK)], [6, P({ t: -20, l1: 10, k1: 100, l2: 180, k2: 0, a1: -60, a2: -40 })], [9, P({ t: 20, l1: 10, k1: 100, l2: 20, k2: 0, a1: 140, a2: 120 }), 'o'], [16, P({ t: 20, l1: 10, k1: 100, l2: 22, k2: 4, a1: 140, a2: 120 })], [59, P()]],
      on: (S, F, f) => { if (f === 9) { F.vy = Math.max(F.vy, 12); } },
      hits: [hit(9, 12, ['f2'], 36, 14, 290, 40, 100, { id: 1 }), hit(9, 12, ['k2'], 30, 12, 48, 30, 100, { id: 1 })] },
  } });
