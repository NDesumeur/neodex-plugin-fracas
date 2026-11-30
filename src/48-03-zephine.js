// 13. Zéphine, danseuse du vent : très légère, quatre sauts, elle plane en gardant saut appuyé. Une baguette à chaque main ;
// le grand ruban de la main de devant frappe : il est tendu jusqu'au bout de l'arme (wpn) et garde la trace de son chemin,
// si bien qu'on voit exactement où le coup est passé.
// Refaite d'après le retour de Nolan, sur la logique de Min Min : ses rubans sont ses bras. A fouette avec le ruban de devant,
// très loin mais lentement (coup incliné, smash, aériens) ; B fouette avec le ruban de derrière, qui finit en bourrasque ;
// A et B ensemble : les deux rubans à la fois (DUO). Le bout du ruban frappe plus fort que le reste.
const ZA = (a2, o) => P(Object.assign({ e2: 0, w: 0, a1: -120, e1: 20 }, o, { a2 }));  // le bras du ruban tendu, l'autre levé en arrière
const ZTOE = { y: -8, l1: -6, k1: 6, l2: 14, k2: 10 };  // sur la pointe des pieds
const ZLOW = { y: 36, l1: 6, k1: 110, l2: 58, k2: 70 };  // accroupie, une jambe tendue
// un fouet : l'élan (le bras ramené), puis le bras tendu dans la direction du coup tant que le ruban est dehors ; exact : ces images sont
// celles du coup (pas recalées sur un type de perso). Les zones sont posées le long du ruban après mk (zLash, en bas du fichier).
const lashMove = (f, s, e, hitP, windP, o = {}) => Object.assign({ f, exact: 1, hb: [], pose: [[0, P()], [Math.max(2, s - 7), windP], [s, hitP, 'o'], [e + 10, hitP], [f, P()]] }, o);
// A et B ensemble : un coup de A qui voit B dans ses 3 premières images (ou l'inverse) devient le DUO
const duoBtn = (F, K, b) => K && K.hold(b) || F.bb[31 - Math.clz32(b)] > 0;  // tenue, ou appuyée il y a un instant
const duoOn = b => (S, F, f, K) => { if (f <= 3 && duoBtn(F, K, b)) startMove(S, F, 'duo'); };
MOVES.zephine = { arch: 'light', tempo: 0.92, pum: { d: 1, cd: 6, t: 'v' }, mv: (C, b, dm) => { const R = C.h * 0.1, V = { t: 'v' }, RB = ['tip', 'mid'], T = TUCK;
  const A1 = { t: 'v', id: 1 }, toe = o => Object.assign({}, ZTOE, o), low = o => Object.assign({}, ZLOW, o), air = o => Object.assign({}, T, o);
  return Object.assign(grabMv(C, { s: 18, f: 56, dx: 150, r: 0.12, teth: 'r', pose: P({ t: 10, x: 4, a1: -30, e1: 30, a2: 80, e2: 0, w: 0 }) }), {
    // deux petits coups de poignet, puis le ruban fait une roue complète devant elle
    jab: tune(b.jab, { f: 24, exact: 1, nx: 'jab2', nw: 10, on: duoOn(B_B), pose: [[0, P()], [3, ZA(140, { t: 4 })], [5, ZA(80, { t: 12, x: 6 }), 'o'], [9, ZA(78, { t: 12, x: 6 })], [24, P()]] }, [hit(5, 6, RB.concat(['w2']), R, 2.5 * dm, 361, 8, 16, V)]),
    jab2: tune(b.jab2, { f: 31, exact: 1, nx: 'jab3', nw: 15, pose: [[0, ZA(78, { t: 12, x: 6 })], [5, ZA(50, { t: 14 })], [8, ZA(84, { t: 12, x: 8 }), 'o'], [12, ZA(86, { t: 12, x: 8 })], [31, P()]] }, [hit(8, 9, RB.concat(['w2']), R, 2 * dm, 361, 10, 18, V)]),
    jab3: tune(b.jab3 || b.jab2, { f: 35, exact: 1, pose: [[0, ZA(110, { t: 8 })], [3, ZA(90, { t: 10, x: 6 })], [6, ZA(180, { t: 6, x: 8 }), 'lin'], [9, ZA(270, { t: 6, x: 8 }), 'lin'], [12, ZA(360, { t: 8, x: 8 }), 'lin'], [15, ZA(450, { t: 12, x: 10 }), 'o'], [32, P()]] },
      [hit(6, 7, RB, R * 1.15, 5.5 * dm, 361, 50, 80, { id: 40, t: 'v' })]),
    // FOUET : un grand pas, le ruban de devant part tout droit, très loin (15-18) ; A et B ensemble au départ : DUO
    ftilt: lashMove(58, 15, 24, ZA(88, { t: 14, x: 10, l1: -40, k1: 8, l2: 52, k2: 30 }), ZA(200, { t: -8, x: -6 }), { on: duoOn(B_B) }),
    // FONTAINE : sur la pointe des pieds, le bras levé, le ruban fait des boucles au-dessus d'elle
    utilt: { f: 41, exact: 1, pose: [[0, P()], [3, ZA(60, toe({ t: -2 }))], [5, ZA(140, toe({ t: -8 })), 'lin'], [7, ZA(165, toe({ t: -8 })), 'lin'], [9, ZA(140, toe({ t: -8 })), 'lin'], [11, ZA(165, toe({ t: -8 })), 'lin'], [13, ZA(155, toe({ t: -8 })), 'o'], [30, P()]],
      hits: [hit(5, 7, RB.concat(['w2', 'hip']), R * 1.2, 7 * dm, 85, 50, 100, { id: 40, t: 'v' }), hit(5, 7, ['hip'], R * 1.5, 7 * dm, 85, 50, 100, { id: 40, t: 'v', dx: 40, dy: 50 }), hit(8, 13, RB, R * 1.1, 5 * dm, 85, 40, 90, { id: 40, t: 'v' })] },
    // accroupie, le ruban file au ras du sol
    dtilt: { f: 34, exact: 1, pose: [[0, P()], [3, ZA(10, low({ t: 30 }))], [6, ZA(50, low({ t: 34, x: 10 })), 'o'], [12, ZA(48, low({ t: 34, x: 10 }))], [34, P()]], hits: [hit(6, 7, RB, R, 7 * dm, 75, 60, 60, V)] },
    // GRAND JETÉ : en courant, elle bondit jambes écartées, le ruban monte du sol jusqu'au-dessus d'elle
    dashatk: { f: 38, exact: 1, keepv: 1, slide: 1, on: (S, F) => { F.vx *= 0.93; }, pose: [[0, P({ t: 10 })], [3, ZA(15, { t: 14, y: -6, l1: -60, k1: 20, l2: 60, k2: 20 })], [6, ZA(70, { t: 6, y: -16, x: 10, l1: -76, k1: 4, l2: 76, k2: 4, a1: -130 }), 'lin'],
        [9, ZA(150, { t: -4, y: -22, x: 16, l1: -80, k1: 0, l2: 80, k2: 0, a1: -130 }), 'o'], [16, ZA(152, { t: -4, y: -20, x: 16, l1: -80, k1: 0, l2: 80, k2: 0, a1: -130 })], [36, P()]],
      hits: [hit(7, 10, RB.concat(['w2', 'hip', 'f2']), R * 1.1, 10 * dm, 50, 70, 60, A1), hit(11, 16, RB.concat(['w2', 'hip', 'f2']), R * 1.1, 8 * dm, 50, 60, 55, A1)] },
    // GRAND FOUET : elle recule le buste, puis le ruban part droit devant de tout son long (18-22), plus fort au bout
    fsmash: lashMove(65, 17, 29, ZA(86, { t: 22, x: 16, l2: 62, k2: 26, l1: -52, k1: 6 }), ZA(220, { t: -18, x: -10, y: 6, l1: -10, k1: 30, l2: 36, k2: 40 }), { chg: 10, on: duoOn(B_B) }),
    // ENVOL DU RUBAN : accroupie, elle se dresse d'un coup sur une pointe et le ruban monte du sol jusqu'au ciel
    usmash: { f: 53, exact: 1, chg: 4, pose: [[0, P()], [4, ZA(40, { y: 20, t: 16, l1: -30, k1: 60, l2: 30, k2: 60 })], [8, ZA(70, toe({ t: 8 })), 'lin'], [12, ZA(180, toe({ t: -6 })), 'o'], [20, ZA(182, toe({ t: -6 }))], [48, P()]],
      hits: [hit(8, 10, RB.concat(['w2']), R * 1.25, 16 * dm, 85, 35, 95, A1), hit(11, 16, RB.concat(['w2']), R * 1.2, 14 * dm, 85, 32, 92, A1)] },
    // le ruban balaie le sol devant elle puis derrière
    dsmash: { f: 48, exact: 1, chg: 3, pose: [[0, P()], [3, ZA(60, low({ t: 24 }))], [6, ZA(20, low({ t: 24 })), 'o'], [7, ZA(-30, low({ t: 20, x: -4 })), 'lin'], [8, ZA(-70, low({ t: 18, x: -8 })), 'o'], [48, P()]],
      hits: [hit(6, 8, RB, R * 1.1, 15 * dm, 30, 30, 90, { t: 'v', id: 1 }), hit(6, 8, RB, R * 1.1, 13 * dm, 30, 30, 88, { t: 'v', id: 1, ax: 1 })] },
    // en l'air : une roue de ruban tout autour d'elle
    nair: { f: 37, exact: 1, air: 1, ll: 12, on: duoOn(B_B), pose: [[0, P()], [6, ZA(90, T)], [10, ZA(180, T), 'lin'], [14, ZA(270, T), 'lin'], [18, ZA(360, T), 'lin'], [23, ZA(450, T), 'o'], [37, P()]],
      hits: [hit(10, 23, RB, R * 1.05, 8.5 * dm, 361, 30, 90, V)] },  // la roue touche une fois, de quelque côté qu'on soit
    // en l'air, le ruban part droit devant (12-15), derrière (14-17), vers le haut (11-15) ou vers le bas (13-16, le bout envoie vers le bas)
    fair: lashMove(53, 15, 22, ZA(82, T), ZA(170, T), { air: 1, ll: 10, on: duoOn(B_B) }),
    bair: lashMove(53, 15, 22, ZA(-78, air({ t: -10, x: -4 })), ZA(20, air({ t: 10 })), { air: 1, ll: 10 }),
    uair: lashMove(38, 7, 13, ZA(178, T), ZA(90, T), { air: 1, ll: 8 }),
    dair: lashMove(54, 15, 22, ZA(4, T), ZA(110, T), { air: 1, ll: 25 }),
    fthrow: Object.assign(thrw(b, 'fthrow', { f: 13, d: 4, a: 45, b: 60, g: 60, pre: [[12, 5]], t: 'v' }), { f: 29 }), bthrow: Object.assign(thrw(b, 'bthrow', { f: 31, d: 9, a: 45, b: 60, g: 70, pre: [[27, 5]], t: 'v' }), { f: 49 }),
    uthrow: Object.assign(thrw(b, 'uthrow', { f: 11, d: 8, a: 90, b: 70, g: 60, pre: [[10, 2]], t: 'v' }), { f: 54 }), dthrow: Object.assign(thrw(b, 'dthrow', { f: 16, d: 4, a: 70, b: 60, g: 45, pre: [[15, 4]], t: 'v' }), { f: 45 }) }); } };
STYLE.zephine = {  // la danseuse : sur la pointe des pieds, le bras du ruban bas devant, l'autre levé en arrière
  idle: t => { const b = Math.sin(t * 0.05); return { t: -2, h: -6, x: b * 2, y: -4 + b * 1.2, l1: -14, k1: 4, l2: 18, k2: 24, a1: -120 + b * 4, e1: 20, a2: 60 + b * 4, e2: 20, w: 20 - b * 8 }; },
  walk: { t: 2, h: -4, a1: -110, e1: 20, s1: 8, a2: 60, e2: 20, s2: 8, w: 20, sway: 3 },
  win: t => { const b = Math.sin(t * 0.08); return { t: -8, h: -14, y: -6, l1: -4, k1: 4, l2: 40, k2: 110, a1: 160, e1: 10, a2: 170 + b * 30, e2: 0, w: 0 }; },
};
JAB_AIM.zephine = [25, 20];
mk({ id: 'zephine', bal: 1.18, alc: 1, nom: 'Zéphine', titre: 'Danseuse des rubans', h: 168, r: 22, w: 74, wpn: 80, noTrail: 1, jumps: 4, djv: 14.5, walk: 7.4, run: 13, dash: 13.6, air: 9, aacc: 0.6, grav: 0.56, fall: 10.2, ffall: 16, jv: 17.5, shv: 11.5, roll: 10, glideJ: 2.4,
  hurt: { leg: 0.075, arm: 0.06 }, bones: { torso: 0.3, head: 0.105, ua: 0.17, fa: 0.16 }, kit: { dm: 1, el: 'v', mix: ['jab3', 'dtilt'] },
  over: { ftiltU: lashMove(58, 15, 24, ZA(100, { t: 4, x: 8, l1: -40, k1: 8, l2: 52, k2: 30 }), ZA(220, { t: -8, x: -6 }), { on: duoOn(B_B) }),
    ftiltD: lashMove(58, 15, 24, ZA(52, { t: 22, x: 10, l1: -40, k1: 8, l2: 52, k2: 30, y: 8 }), ZA(180, { t: -8, x: -6 }), { on: duoOn(B_B) }) },
  spec: {
    // ZÉPHYR : le ruban de derrière part droit devant (16-19) ; B gardé jusqu'au bout : il lâche une bourrasque qui file encore plus loin
    nspec: { f: 52, air: 1, ll: 14, exact: 1, rarm: 1, hb: [], pose: [[0, P()], [9, ZA(40, { t: -10, x: -6, a1: -150, e1: 40 })], [16, ZA(60, { t: 14, x: 10, a1: 76, e1: 0, l1: -40, k1: 8, l2: 52, k2: 30 }), 'o'], [29, ZA(60, { t: 14, x: 10, a1: 76, e1: 0, l1: -40, k1: 8, l2: 52, k2: 30 })], [52, P()]],
      on: (S, F, f, K) => { if (f <= 3 && duoBtn(F, K, B_A)) { startMove(S, F, 'duo'); return; } if (F.gnd < 0) F.vy = Math.min(F.vy, 2.5);
      } },
    // DUO : les deux rubans partent ensemble droit devant (20-24), plus loin et plus fort ; long à sortir, long à finir
    duo: { f: 64, air: 1, ll: 16, exact: 1, rarm: 2, hb: [], pose: [[0, P()], [12, ZA(220, { t: -16, x: -8, a1: -170, e1: 30 })], [20, ZA(74, { t: 18, x: 12, a1: 74, e1: 0, l1: -44, k1: 8, l2: 56, k2: 30 }), 'o'], [34, ZA(74, { t: 18, x: 12, a1: 74, e1: 0, l1: -44, k1: 8, l2: 56, k2: 30 })], [64, P()]],
      on: (S, F) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 2.5); } },
    // RAFALE HAUTE : le ruban de derrière fouette en diagonale vers le haut, sur place (contre ceux qui sautent ou reviennent)
    sspec: { f: 54, air: 1, ll: 14, exact: 1, rarm: 1, hb: [], pose: [[0, P()], [10, ZA(30, { t: -12, x: -6, a1: -160, e1: 40 })], [17, ZA(50, { t: 4, x: 8, y: -6, a1: 128, e1: 0, l1: -30, k1: 6, l2: 44, k2: 24 }), 'o'], [30, ZA(50, { t: 4, x: 8, y: -6, a1: 128, e1: 0, l1: -30, k1: 6, l2: 44, k2: 24 })], [54, P()]],
      on: (S, F) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 2.5); } },
    // ENVOLÉE : elle s'élance, le bras levé, le ruban en boucles au-dessus d'elle ; puis elle redescend doucement
    uspec: { f: 56, air: 1, help: 1, lg: 8, lgUp: 1, hll: 20, pose: [[0, P({ y: 20, t: 10, a2: 40 })], [6, ZA(180, { y: -10, t: -6, a1: 170, e1: 0, l1: -6, k1: 6, l2: 30, k2: 60 }), 'o'], [10, ZA(160, { t: -6, a1: 170, e1: 0, l1: -6, k1: 6, l2: 30, k2: 60 }), 'lin'],
        [14, ZA(195, { t: -6, a1: 170, e1: 0, l1: -6, k1: 6, l2: 30, k2: 60 }), 'lin'], [18, ZA(165, { t: -6, a1: 170, e1: 0, l1: -6, k1: 6, l2: 30, k2: 60 }), 'lin'], [22, ZA(192, { t: -6, a1: 170, e1: 0, l1: -6, k1: 6, l2: 30, k2: 60 }), 'lin'], [26, ZA(180, { t: -6, a1: 170, e1: 0, l1: -6, k1: 6, l2: 30, k2: 60 }), 'o'], [56, P()]],
      on: (S, F, f, K) => { if (f === 6) rise(F, 24, K.sx * 5); if (f > 26 && F.vy > 3) F.vy = 3; },
      hits: raps(6, 22, 4, ['tip', 'mid', 'w2'], 28, 1.6, 'v').concat([hit(24, 26, ['tip', 'mid', 'w2'], 28, 5, 80, 60, 98, { id: 40, t: 'v' })]) },
    // TOURBILLON : elle tourne sur elle-même, les deux rubans en cercle autour d'elle (plusieurs petits coups, puis un dernier qui éjecte) ;
    // en l'air, elle tombe moins vite pendant la toupie
    dspec: { f: 48, air: 1, ll: 14, pose: [[0, P()], [5, ZA(200, { t: -6, a1: 20, e1: 0 })], [8, ZA(90, { t: 4, a1: -90, e1: 0, w: 0 }), 'lin'], [12, ZA(-90, { t: 4, a1: 90, e1: 0 }), 'lin'], [16, ZA(-270, { t: 4, a1: 270, e1: 0 }), 'lin'],
        [20, ZA(-450, { t: 4, a1: 450, e1: 0 }), 'lin'], [24, ZA(-630, { t: 4, a1: 630, e1: 0 }), 'lin'], [28, ZA(-810, { t: 4, a1: 810, e1: 0 }), 'o'], [48, P()]],
      on: (S, F, f) => { if (F.gnd < 0 && f < 30) F.vy = Math.min(F.vy, 1.5); if (f === 8) evt(S, { t: 'gust', x: F.x, y: F.y - 70, r: 70 }); },
      hits: raps(8, 24, 4, ['c'], 92, 1.4, 'v', { ax: 1, ln: 2 }).concat([hit(26, 28, ['c'], 100, 5, 55, 55, 96, { id: 40, t: 'v', ax: 1 })]) },
  } });

// Les fouets : à chaque image active, une zone le long du ruban tendu (de la main jusqu'avant le bout) et une au bout, plus forte
// (le bout passe en premier). arm 1 : le ruban de derrière ; arm 2 : les deux. len : de combien le ruban dépasse la baguette.
const ZEP_TIP = {};
// baisser les dégâts d'un perso après coup (toutes ses zones de coup et ses lancers ; l'éjection de base ne bouge pas)
function dmgScale(C, k) { const sc = h => h && h.d != null ? Object.assign({}, h, { d: h.d * k }, h.sw && h.sw.d != null ? { sw: Object.assign({}, h.sw, { d: h.sw.d * k }) } : {}) : h;
  for (const n in C.moves) { const M = C.moves[n], o = {}; for (const key of ['hb', 'hits']) if (Array.isArray(M[key])) o[key] = M[key].map(sc);
    if (M.thr && M.thr.d) o.thr = Object.assign({}, M.thr, { d: M.thr.d * k }); C.moves[n] = Object.assign({}, M, o); } }
// Min Min : les deux rubans sont deux bras. Dès que le ruban d'une touche a fini de frapper, l'autre touche lance le ruban de l'autre bras
// sans attendre la fin du coup. Garder la touche jusqu'au bout du coup ajoute l'effet (une bourrasque part du bout du ruban), mais coûte
// ZHOLD images de plus à la fin, et plus de relais.
const ZHOLD = 14;
const zRelay = (F, K, b) => b === B_B ? (K && Math.abs(K.sx) > 0.5 ? 'sspec' : 'nspec') : F.gnd < 0 ? (K && K.sx * F.face < -0.5 ? 'bair' : 'fair') : K && K.sy < -0.5 ? 'ftiltU' : K && K.sy > 0.5 ? 'ftiltD' : 'ftilt';
function zArm(C, k, btn, gust) {
  const M = C.moves[k], e = M.reach[1], prev = M.on, ob = btn === B_A ? B_B : B_A, oi = 31 - Math.clz32(ob);
  C.moves[k] = Object.assign({}, M, { on: (S, F, f, K) => {
    if (prev) { prev(S, F, f, K); if (F.act !== 'att' || F.mv !== k || F.af !== f) return; }
    if (f === e && K && K.hold(btn)) { F.m.held = 1; F.m.xl = ZHOLD; const z = ZEP_TIP[k]; spawnProj(S, F, Object.assign({ k: 'gust', dx: z[0], dy: z[1], life: 26, r: 24, d: 3, a: 45, b: 30, kg: 50, pierce: 1, t: 'v' }, gust)); }
    if (f > e && !F.m.held && F.bb[oi] > 0) { F.bb[oi] = 0; startMove(S, F, zRelay(F, K, ob)); return; }
    if (f === M.f - 2 && F.m.xl > 0) { F.m.xl--; F.af--; } } });
}
function zLash(C, k, len, tip, body, o = {}) {
  const M = C.moves[k], R = rigOf(C), out = [], b = C.bal || 1, s = Math.min(...M.pose.filter(q => q[2] === 'o').map(q => q[0])), e = M.pose.find(q => q[0] > s)[0] - 10;
  for (let f = s; f <= e; f++) { const q = poseAt(M.pose, f), j = fk(R, groundMove(M) ? plantSupport(R, q) : q), u = len * Math.abs(Math.sin(Math.min(1, (f - s + 3) / (e - s + 11)) * Math.PI * (M.reachN || 1)));  // la même courbe que le dessin (70-render)
    for (const n of M.rarm === 2 ? [2, 1] : [M.rarm === 1 ? 1 : 2]) {
      const w = n === 2 ? j.w2 : j.w1, d = dirv(n === 2 ? j.wa : j.fa1), L = C.wpn + u, at = v => [w[0] + d[0] * v, w[1] + d[1] * v], p1 = at(Math.max(0, L - tip.r * 2)), p2 = at(L);
      if (f === s) ZEP_TIP[k] = at(C.wpn + len);
      out.push(Object.assign({ s: f, e: f, x: p2[0], y: p2[1], t: 'v', id: 1 }, o, tip), Object.assign({ s: f, e: f, x: p1[0], y: p1[1], t: 'v', id: 1 }, o, body, { r: body.r }));
      if (f < s + 4) for (const v of [0, L * 0.5]) out.push(Object.assign({ s: f, e: f, x: at(v)[0], y: at(v)[1], t: 'v', id: 1 }, o, body, { r: body.r * 1.3 })); } }
  C.moves[k] = Object.assign({}, M, { hb: out.map(h => Object.assign(h, { d: h.d * b, b: h.b * b })), reach: [s, e, len] });
}
{ const Z = CHARS[CHARS.length - 1], T = (r, d, a, b, g) => ({ r, d, a, b, g });
  zLash(Z, 'ftilt', 400, T(26, 8, 361, 40, 80), T(20, 8, 361, 40, 80));
  zLash(Z, 'ftiltU', 400, T(26, 8, 50, 40, 80), T(20, 8, 50, 40, 80));
  zLash(Z, 'ftiltD', 400, T(26, 8, 30, 40, 80), T(20, 8, 30, 40, 80));
  zLash(Z, 'fsmash', 460, T(30, 12, 361, 40, 96), T(22, 12, 361, 40, 96));
  zLash(Z, 'fair', 360, T(24, 8, 361, 35, 85), T(18, 8, 361, 35, 85));
  zLash(Z, 'bair', 360, T(24, 9, 361, 40, 92), T(18, 9, 361, 40, 92), { ax: 1 });
  zLash(Z, 'uair', 140, T(22, 6.5, 80, 40, 120), T(16, 4.5, 80, 35, 110));
  zLash(Z, 'dair', 140, T(22, 11, 270, 20, 80), T(16, 9, 361, 30, 70));
  zLash(Z, 'nspec', 400, T(26, 9, 40, 45, 80), T(20, 9, 40, 45, 80));
  zLash(Z, 'sspec', 380, T(26, 10, 60, 45, 84), T(20, 10, 60, 45, 84));
  zLash(Z, 'duo', 420, T(30, 15, 45, 50, 92), T(22, 15, 45, 50, 92));
  // les deux bras de Min Min : chaque ruban a sa touche (A celui de devant, B celui de derrière)
  for (const k of ['ftilt', 'ftiltU', 'ftiltD', 'fsmash', 'fair', 'bair']) zArm(Z, k, B_A, k === 'bair' ? { vx: -11 } : { vx: k === 'ftiltD' ? 9 : 11, vy: k === 'ftiltU' ? -5 : k === 'ftiltD' ? 3 : 0 });
  zArm(Z, 'nspec', B_B, { vx: 12, life: 34, r: 30, d: 4, b: 40, kg: 60 }); zArm(Z, 'sspec', B_B, { vx: 8, vy: -8, life: 30, r: 28, d: 4, a: 60, b: 40, kg: 60 });
  dmgScale(Z, 0.82); }  // Nolan (30/11) : encore trop fort
