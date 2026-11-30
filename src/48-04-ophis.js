// 14. Ophis, la dresseuse de vipères (refaite d'après le retour de Nolan : avant, un naga des marais). Debout, encapuchonnée en cobra,
// une vipère vivante enroulée autour du bras de devant (sa tête est au poing et jaillit pour mordre), un croc pour dague dans l'autre main.
// Son jeu : le venin s'empile (PSN, 30-sim.js). Chaque coup venimeux ajoute une dose à l'adversaire (6 au plus, gouttes vertes au-dessus
// de sa tête) ; chaque dose fait prendre 12 % de dégâts en plus, de tous les coups ; sans nouvelle dose, elles s'en vont une à une.
const OPV = (a2, o) => P(Object.assign({ e2: 0, w: 0, a1: 40, e1: 100 }, o, { a2 }));  // le bras de la vipère tendu, le croc ramené
STYLE.ophis = {  // la dresseuse : basse, de profil, le bras de la vipère tendu devant elle comme un serpent qui guette
  idle: t => { const b = Math.sin(t * 0.05), s = Math.sin(t * 0.03); return { t: 10, h: 4, y: 16 + b * 1.5, l1: -30, k1: 26, l2: 32, k2: 30, a1: 24 + b * 3, e1: 96, a2: 70 + s * 6, e2: 34 - s * 8, w: 0 }; },
  walk: { t: 12, a1: 24, e1: 90, s1: 6, a2: 66, e2: 34, s2: 3 },
  win: t => { const b = Math.sin(t * 0.06); return { t: -4, h: -6, y: 4, l1: -16, l2: 20, a1: 30, e1: 110, a2: 160 + b * 6, e2: 20 - b * 10, w: 0 }; },  // la vipère dressée au-dessus d'elle
};
MOVES.ophis = { arch: 'fighter', tempo: 1, pum: { d: 1.4, cd: 9, t: 'p' }, mv: (C, b) => { const air = o => Object.assign({ y: 10, l1: -30, k1: 60, l2: 20, k2: 70 }, o);
  return Object.assign(grabMv(C, { s: 7, f: 34, r: 0.1 }), {
    // la vipère jaillit du poing, tout droit devant (9-11)
    ftilt: lashMove(34, 9, 11, OPV(74, { t: 16, x: 10, l1: -36, k1: 6, l2: 46, k2: 26 }), OPV(140, { t: -6, x: -6 })),
    // elle recule le bras puis la vipère frappe de toute sa longueur (16-19)
    fsmash: lashMove(56, 16, 19, OPV(72, { t: 26, x: 18, l2: 60, k2: 26, l1: -50, k1: 6 }), OPV(200, { t: -16, x: -10, y: 6, l1: -10, k1: 30, l2: 34, k2: 40 }), { chg: 10 }),
    // en l'air, la vipère mord devant (10-12)
    fair: lashMove(40, 10, 12, OPV(84, air({ t: 10 })), OPV(150, air({ t: -8 })), { air: 1, ll: 10 }),
    // arrière aérien : un grand coup de queue (l'écharpe se raidit en queue de serpent) qui balaie loin derrière elle (8-12)
    bair: { f: 40, air: 1, ll: 10, exact: 1, pose: [[0, P()], [5, P(air({ t: 20, a2: 60, a1: 60 }))], [8, P(air({ t: -10, x: -4, a2: 110, a1: 120 })), 'o'], [14, P(air({ t: -10, x: -4, a2: 108, a1: 118 }))], [40, P()]],
      hits: [hit(8, 12, ['hip'], 26, 12, 361, 30, 100, { dx: -150, dy: 8, ax: 1, t: 'p' }), hit(8, 12, ['hip'], 24, 10, 361, 30, 96, { dx: -95, dy: 4, ax: 1, t: 'p' }), hit(8, 12, ['hip'], 22, 8, 361, 30, 90, { dx: -45, ax: 1, t: 'p' })] },
    // haut aérien : la vipère jaillit droit vers le haut et mord plusieurs fois très haut (8-24), juste au-dessus d'elle, sur une petite largeur
    uair: Object.assign(lashMove(46, 8, 24, OPV(178, air({ t: -4, a1: -20 })), OPV(120, air({ t: 6 })), { air: 1, ll: 10 }), { reachN: 4 }),
    fthrow: thrw(b, 'fthrow', { d: 6, a: 42, b: 62, g: 62, t: 'p' }), bthrow: thrw(b, 'bthrow', { d: 8, a: 45, b: 60, g: 78 }),
    uthrow: thrw(b, 'uthrow', { d: 7, a: 90, b: 62, g: 70 }), dthrow: thrw(b, 'dthrow', { d: 3, a: 75, b: 55, g: 40, pre: [[6, 1.5], [10, 1.5]], t: 'p' }) }); } };
JAB_AIM.ophis = [16, 16];
{ const C = mk({ id: 'ophis', bal: 0.79, nom: 'Ophis', titre: 'Dresseuse de vipères', venom: 1, h: 168, r: 25, w: 90, walk: 7.4, run: 12.8, dash: 13.6, air: 8.4, aacc: 0.52, grav: 0.78, fall: 13.4, ffall: 21, jv: 19, shv: 12.5, djv: 18, kit: { dm: 1.06, el: 'p' },
  over: { ftiltU: lashMove(34, 9, 11, OPV(108, { t: 6, x: 8, l1: -36, k1: 6, l2: 46, k2: 26 }), OPV(160, { t: -6, x: -6 })),
    ftiltD: lashMove(34, 9, 11, OPV(66, { t: 24, x: 10, y: 8, l1: -36, k1: 6, l2: 46, k2: 26 }), OPV(120, { t: -6, x: -6 })) },
  spec: {
    // CRACHAT : la vipère crache une goutte de venin tout droit, vite et loin (une dose)
    nspec: { f: 40, air: 1, ll: 10, pose: [[0, P()], [7, OPV(110, { t: -8, x: -4 })], [12, OPV(90, { t: 14, x: 8, l2: 40, k2: 24, l1: -30 }), 'o'], [22, OPV(88, { t: 12, x: 8, l2: 40, k2: 24, l1: -30 })], [40, P()]],
      on: (S, F, f) => { if (f === 12) spawnProj(S, F, { k: 'venom', dx: 62, dy: -104, vx: 16, vy: 0, g: 0.03, life: 40, r: 14, d: 5, a: 45, b: 30, kg: 30, t: 'p', ps: 2 }); } },
    // MORSURE : la vipère part loin devant (15-18) et plante ses crocs : toutes les doses de venin éclatent d'un coup
    // (+2,2 % par dose au bout, +1,6 % plus près, et chacune grossit déjà le coup) ; sans venin, elle en pose une
    sspec: Object.assign(lashMove(52, 15, 18, OPV(70, { t: 22, x: 14, l2: 52, k2: 28, l1: -44, k1: 6 }), OPV(170, { t: -12, x: -8 })), { air: 1, ll: 16,
      on: (S, F, f) => { if (F.gnd < 0 && f < 30) F.vy = Math.min(F.vy, 1.5); } }),
    // TOUPIE DE VIPÈRES (comme la Plante Piranha et son hélice) : les bras levés, ses vipères tournent au-dessus de sa tête comme des pales ;
    // elle monte longtemps en se dirigeant au stick (8-52), chaque pale mord et empoisonne, puis un dernier coup qui éjecte ; chute sans défense après
    uspec: { f: 74, air: 1, help: 1, lg: 10, lgUp: 1, hll: 22, noPlant: 1, pose: [[0, P({ y: 20, t: 14, a2: 30, e2: 40 })], [6, P({ t: -2, a1: 172, e1: 6, a2: 168, e2: 8, l1: -6, k1: 20, l2: 10, k2: 30 }), 'o'],
        [52, P({ t: -2, a1: 172, e1: 6, a2: 168, e2: 8, l1: -10, k1: 26, l2: 14, k2: 36 })], [60, P({ t: 4, a1: 150, e1: 20, a2: 140, e2: 20, l1: -10, k1: 40, l2: 20, k2: 50 })], [74, P()]],
      on: (S, F, f, K) => { if (f === 6) { toAir(F); F.ff = 0; } if (f >= 6 && f <= 52) { F.m.nograv = 1; F.vy = f < 12 ? -13 : -10; F.vx = clamp(F.vx + K.sx * 0.8, -6.5, 6.5); } if (f === 53) { F.m.nograv = 0; F.vy = -4; } },
      hits: [6, 11, 16, 21, 26, 31, 36, 41, 46].map((f, i) => hit(f, f + 2, ['hd'], 44, 1.6, 90, 40, 0, { id: 1 + i, w: 0, ln: 1, dy: -50, t: 'p', ps: 1 })).concat([hit(51, 53, ['hd'], 50, 6, 80, 60, 100, { id: 20, dy: -50, t: 'p', ps: 1 })]) },
    // FLAQUE : elle crache à ses pieds une flaque de venin qui reste 3 s ; qui marche dedans prend une dose toutes les demi-secondes
    dspec: { f: 40, air: 1, ll: 10, pose: [[0, P()], [6, OPV(120, { t: -10 })], [10, OPV(30, { t: 30, x: 8, y: 14, l2: 40, k2: 50, l1: -20, k1: 40 }), 'o'], [22, OPV(30, { t: 28, x: 8, y: 14, l2: 40, k2: 50, l1: -20, k1: 40 })], [40, P()]],
      on: (S, F, f) => { if (f !== 10) return; S.pr = S.pr.filter(q => !(q.o === F.port && q.k === 'puddle'));  // une seule flaque à la fois
        spawnProj(S, F, { k: 'venom', dx: 40, dy: -50, vx: 2.5, vy: 3, g: 0.6, life: 80, r: 12, d: 2, a: 70, b: 18, kg: 10, t: 'p', ps: 1, stick: 'puddle', sl: 180, sr: 38, sd: 1, reh: 30 }); } },
  } });
  // la vipère : les coups qui la lancent (le long du bras, au bout la gueule), puis les doses de venin sur tous ses coups
  // (deux pour les smashs ; la morsure en pose une seulement s'il n'y en a pas à faire éclater)
  const V = { t: 'p' };
  zLash(C, 'ftilt', 78, { r: 22, d: 7.5, a: 40, b: 34, g: 82 }, { r: 15, d: 5, a: 45, b: 30, g: 70 }, V);
  zLash(C, 'ftiltU', 78, { r: 22, d: 7.5, a: 55, b: 34, g: 82 }, { r: 15, d: 5, a: 55, b: 30, g: 70 }, V);
  zLash(C, 'ftiltD', 78, { r: 22, d: 7.5, a: 25, b: 34, g: 82 }, { r: 15, d: 5, a: 30, b: 30, g: 70 }, V);
  zLash(C, 'fsmash', 132, { r: 26, d: 15, a: 38, b: 34, g: 98 }, { r: 17, d: 10, a: 45, b: 30, g: 86 }, V);
  zLash(C, 'uair', 210, { r: 18, d: 2, a: 90, b: 40, g: 0, w: 0, ln: 1 }, { r: 15, d: 1.5, a: 90, b: 40, g: 0, w: 0, ln: 1 }, V);
  { const M = C.moves.uair, s = M.reach[0], e = M.reach[1];  // chaque morsure est un coup à part ; la dernière éjecte vers le haut
    M.hb = M.hb.map(h => { const k = Math.floor((h.s - s) * 4 / (e - s + 1)), last = h.s >= e - 2; const o = Object.assign({}, h, { id: 10 + k }, last ? { id: 20, d: h.r > 16 ? 6 : 4.5, b: 50, g: 105, ln: 0, a: 88 } : {}); if (last) delete o.w; return o; }); }
  zLash(C, 'fair', 70, { r: 22, d: 8, a: 45, b: 30, g: 88 }, { r: 15, d: 6, a: 50, b: 28, g: 76 }, V);
  zLash(C, 'sspec', 190, { r: 28, d: 11, a: 40, b: 60, g: 80, ps: 3 }, { r: 18, d: 8, a: 45, b: 50, g: 70, ps: 2 }, V);
  for (const k in C.moves) { const M = C.moves[k], sm = /smash$/.test(k); if (!M.hb || /throw$/.test(k)) continue;
    M.hb = M.hb.map(h => h.t === 'g' || h.ps != null ? h : Object.assign({}, h, { ps: sm ? 2 : 1 })); }
  dmgScale(C, 0.82); }  // Nolan (30/11) : encore trop forte
