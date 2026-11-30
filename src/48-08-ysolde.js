// 18. Ysolde, archère des cimes : agile, elle tient l'adversaire à distance. Son arc a des branches tranchantes (l'arme, wpn : la
// branche du haut, celle du bas est dessinée en miroir) ; de près elle frappe avec l'arc et donne des coups de pied.
// Refaite sur Pit (choix de Nolan, 30/11) : la flèche tendue, le poing d'assaut, l'envol, les gardiens. Quatre sauts.
const YS = o => P(Object.assign({ t: 4, a1: 40, e1: 60, a2: 70, e2: 30, w: 80 }, o));  // l'arc tenu droit devant elle
const YB = (a2, o) => YS(Object.assign({ e2: 0, w: 0 }, o, { a2 }));  // l'arc couché dans le prolongement du bras, comme une lame
MOVES.ysolde = { arch: 'light', tempo: 0.94, pum: { d: 1.2, cd: 7 }, mv: (C, b, dm) => { const R = C.h * 0.115, N = { t: 'n' }, TP = ['tip', 'mid'], T = TUCK;
  const A = o => YS(Object.assign({}, T, o));
  // les coups de Pit (Smash Ultimate), image par image ; les deux branches tranchantes de son arc font ses lames
  return Object.assign(grabMv(C, { s: 6, f: 34, r: 0.1 }), {
    jab: { f: 25, exact: 1, nx: 'jab2', nw: 9, pose: [[0, P()], [3, YS({ a2: 50, e2: 70, t: 2 })], [4, YB(76, { t: 16, x: 6 }), 'o'], [7, YB(74, { t: 16, x: 6 })], [25, P()]], hits: [hit(4, 5, TP.concat(['w2']), R * 1.1, 2 * dm, 361, 22, 20, N)] },
    jab2: { f: 29, exact: 1, nx: 'jab3', nw: 10, pose: [[0, YB(74, { t: 16, x: 6 })], [3, YB(150, { t: 6 })], [5, YB(60, { t: 18, x: 8 }), 'o'], [9, YB(58, { t: 18, x: 8 })], [29, P()]], hits: [hit(5, 6, TP.concat(['w2']), R * 1.1, 2 * dm, 361, 22, 20, N)] },
    // il finit d'un coup des deux lames poussé droit devant
    jab3: { f: 31, exact: 1, pose: [[0, YS({ t: 12 })], [2, YB(140, { t: -6 })], [3, YB(86, { t: 22, x: 12 }), 'o'], [8, YB(84, { t: 22, x: 12 })], [31, P()]], hits: [hit(3, 4, TP.concat(['w2']), R * 1.3, 4 * dm, 361, 50, 110, N)] },
    // une fente : l'arc piqué loin devant, le bout frappe le plus fort
    ftilt: { f: 39, exact: 1, pose: [[0, P()], [6, YB(120, { t: -8, x: -6 })], [10, YB(88, { t: 22, x: 22, l1: -40, k1: 10, l2: 56, k2: 40 }), 'o'], [15, YB(88, { t: 22, x: 22, l1: -40, k1: 10, l2: 56, k2: 40 })], [39, P()]],
      hits: [hit(10, 14, ['tip'], R * 1.15, 10 * dm, 361, 40, 90, N), hit(10, 14, ['mid', 'w2'], R * 1.1, 7 * dm, 361, 40, 80, N), hit(10, 12, ['hip'], R * 1.5, 7 * dm, 361, 40, 80, Object.assign({ dx: 50 }, N))] },
    // deux coups de pied vers le haut
    utilt: { f: 32, exact: 1, pose: [[0, P()], [5, YS({ t: -6, l2: 120, k2: 30 })], [6, YS({ t: -16, l2: 170, k2: 0 }), 'o'], [10, YS({ t: -6, l2: 40, k2: 40 })], [15, YS({ t: -18, l1: 170, k1: 0, l2: 20, k2: 30 }), 'o'], [32, P()]],
      hits: [hit(6, 8, ['f2', 'k2'], R * 1.2, 4 * dm, 100, 60, 40, N), hit(6, 7, ['hip'], R * 1.5, 4 * dm, 100, 60, 40, Object.assign({ dx: 34 }, N)), hit(15, 16, ['f1', 'k1'], R * 1.25, 5 * dm, 90, 70, 30, Object.assign({ id: 1 }, N))] },
    // accroupie, un petit coup de lame au ras du sol
    dtilt: { f: 25, exact: 1, pose: [[0, P()], [4, YB(40, { y: 24, t: 24 })], [6, YB(80, { y: 28, t: 30, x: 8 }), 'o'], [10, YB(80, { y: 28, t: 30, x: 8 })], [25, P()]], hits: [hit(6, 7, TP.concat(['w2']), R * 1.1, 6 * dm, 30, 50, 60, N)] },
    // en courant, la lame tombe devant elle
    dashatk: { f: 38, exact: 1, keepv: 1, slide: 1, on: (S, F) => { F.vx *= 0.93; }, pose: [[0, YS({ t: 6 })], [4, YB(170, { t: -6 })], [7, YB(60, { t: 26, x: 10 }), 'o'], [10, YB(56, { t: 26, x: 10 })], [38, P()]], hits: [hit(7, 9, TP.concat(['w2']), R * 1.25, 11 * dm, 60, 60, 74, N)] },
    // smash avant : deux coups de lame, le second très fort
    fsmash: { f: 54, exact: 1, chg: 3, pose: [[0, P()], [8, YB(160, { t: -8 })], [10, YB(80, { t: 16, x: 10 }), 'o'], [16, YB(200, { t: -10, x: -4 })], [21, YB(70, { t: 24, x: 18 }), 'o'], [27, YB(68, { t: 24, x: 18 })], [54, P()]],
      hits: [hit(10, 10, TP.concat(['w2']), R * 1.2, 5 * dm, 70, 50, 0, Object.assign({ ln: 2 }, N)), hit(21, 22, TP.concat(['w2']), R * 1.3, 10 * dm, 361, 50, 100, Object.assign({ id: 1 }, N))] },
    // smash haut : la lame tourne au-dessus d'elle, plusieurs coups puis le dernier qui éjecte
    usmash: { f: 51, exact: 1, chg: 2, pose: [[0, P()], [5, YB(170, { y: -6, t: -4 })], [8, YB(200, { y: -6, t: -4 }), 'lin'], [11, YB(160, { y: -6, t: -4 }), 'lin'], [14, YB(200, { y: -6, t: -4 }), 'lin'], [16, YB(180, { y: -10, t: -6 }), 'o'], [51, P()]],
      hits: [hit(6, 7, TP.concat(['w2', 'hd']), R * 1.3, 3 * dm, 96, 100, 0, Object.assign({ ln: 2 }, N)), hit(6, 7, ['hip'], R * 1.6, 3 * dm, 96, 100, 0, Object.assign({ ln: 2, dx: 34 }, N)), hit(10, 12, TP.concat(['w2', 'hd']), R * 1.3, 2 * dm, 96, 100, 0, Object.assign({ ln: 2, id: 1 }, N)), hit(15, 16, TP.concat(['w2', 'hd']), R * 1.4, 8 * dm, 88, 45, 110, Object.assign({ id: 2 }, N))] },
    // smash bas : un coup de lame devant, puis derrière
    dsmash: { f: 40, exact: 1, chg: 3, pose: [[0, P()], [3, YB(130, { y: 16, t: 10 })], [5, YB(60, { y: 24, t: 20 }), 'o'], [12, YB(-40, { y: 24, t: 20 }), 'lin'], [18, YB(-120, { y: 24, t: 10 }), 'o'], [40, P()]],
      hits: [hit(5, 6, TP.concat(['w2']), R * 1.25, 12 * dm, 48, 40, 98, N), hit(18, 20, TP.concat(['w2']), R * 1.25, 10 * dm, 361, 40, 90, Object.assign({ id: 1, ax: 1 }, N))] },
    // en l'air : l'arc tourne devant elle comme une hélice, plein de petits coups puis le dernier
    nair: { f: 54, exact: 1, air: 1, ll: 14, pose: [[0, P()], [3, YB(90, T)], [4, Object.assign(YB(90, T), { w: 0 }), 'o']].concat([7, 10, 13, 16, 19, 22, 25].map((f, i) => [f, YB(90 + (i + 1) * 180, T), 'lin'])).concat([[54, P()]]),
      hits: multi(4, 22, 3, ['hip'], R * 2.4, 0.7 * dm, 367, 40, 0, Object.assign({ ln: 2, ax: 1, dy: -50 }, N)).concat([hit(25, 25, TP.concat(['w2', 'hd']), R * 1.5, 4.5 * dm, 43, 40, 120, Object.assign({ id: 40, ax: 1 }, N))]) },
    // avant : l'arc tourne devant elle, trois coups
    fair: { f: 46, exact: 1, air: 1, ll: 12, pose: [[0, P()], [4, YB(160, T)], [5, YB(60, T), 'o'], [12, YB(-120, T), 'lin'], [14, YB(60, T), 'o'], [18, YB(240, T), 'lin'], [19, YB(80, T), 'o'], [46, P()]],
      hits: [hit(5, 5, TP.concat(['w2']), R * 1.2, 2.5 * dm, 367, 40, 0, Object.assign({ ln: 1 }, N)), hit(14, 15, TP.concat(['w2']), R * 1.2, 2.5 * dm, 367, 40, 0, Object.assign({ ln: 1, id: 1 }, N)), hit(18, 19, TP.concat(['w2']), R * 1.3, 6 * dm, 45, 40, 147, Object.assign({ id: 2 }, N))] },
    // arrière : la lame part loin derrière elle, le bout frappe fort
    bair: { f: 40, exact: 1, air: 1, ll: 8, pose: [[0, P()], [6, YB(30, T)], [10, YB(-90, Object.assign({ t: 10 }, T)), 'o'], [16, YB(-92, Object.assign({ t: 10 }, T))], [40, P()]],
      hits: [hit(10, 12, ['tip'], R * 1.2, 12 * dm, 43, 30, 105, Object.assign({ ax: 1 }, N)), hit(10, 12, ['mid', 'w2'], R * 1.1, 8 * dm, 361, 30, 90, Object.assign({ ax: 1 }, N))] },
    // haut : la lame tourne au-dessus de sa tête, plusieurs coups puis le dernier
    uair: { f: 40, exact: 1, air: 1, ll: 14, pose: [[0, P()], [8, YB(150, T)], [10, YB(180, T), 'o'], [14, YB(150, T), 'lin'], [18, YB(210, T), 'lin'], [22, YB(180, T), 'o'], [40, P()]],
      hits: multi(10, 19, 3, TP.concat(['w2']), R * 1.3, 1.5 * dm, 367, 40, 0, Object.assign({ ln: 1, dy: -30 }, N)).concat([hit(22, 23, TP.concat(['w2']), R * 1.4, 5 * dm, 80, 50, 143, Object.assign({ id: 40 }, N))]) },
    // bas : la lame frappe sous elle ; au premier instant elle envoie vers le bas (son meilleur météore)
    dair: { f: 36, exact: 1, air: 1, ll: 12, pose: [[0, P()], [6, YB(120, T)], [10, YB(4, T), 'o'], [14, YB(-10, T)], [36, P()]],
      hits: [hit(10, 10, TP.concat(['w2']), R * 1.3, 10 * dm, 270, 20, 90, N), hit(11, 12, TP.concat(['w2']), R * 1.2, 10 * dm, 361, 30, 80, Object.assign({ id: 1 }, N))] },
    fthrow: thrw(b, 'fthrow', { f: 14, d: 4, a: 45, b: 60, g: 80, pre: [[12, 6]] }), bthrow: thrw(b, 'bthrow', { f: 29, d: 8, a: 45, b: 60, g: 76 }),
    uthrow: thrw(b, 'uthrow', { f: 15, d: 7, a: 90, b: 60, g: 80, pre: [[13, 4]] }), dthrow: thrw(b, 'dthrow', { f: 16, d: 4, a: 70, b: 60, g: 50, pre: [[13, 2]] }) }); } };
STYLE.ysolde = {  // l'archère : légère sur ses appuis, l'arc tenu bas, le regard au loin
  idle: t => { const b = Math.sin(t * 0.07); return YS({ t: 3 + b * 1.5, h: -2, y: b * 1.5, a1: 30 + b * 3, e1: 50, a2: 40 + b * 2, e2: 30, w: 100 }); },
  walk: { t: 8, rt: 16, h: -2, a1: 30, e1: 50, s1: 6, a2: 40, e2: 30, s2: 4, w: 100 },
  win: t => { const b = Math.sin(t * 0.06); return YS({ t: -4, h: -12, a1: 80, e1: 150, a2: 100 + b * 4, e2: 0, w: 90 }); },  // elle tend l'arc vers le ciel
};
JAB_AIM.ysolde = [25, 25];
// la flèche tendue : la corde tirée jusqu'à la joue, la flèche part (plus vite et plus fort selon la charge)
const YDRAW = YS({ t: 2, a1: 88, e1: 150, a2: 90, e2: 0, w: 90 });
mk({ id: 'ysolde', bal: 1.17, nom: 'Ysolde', titre: 'Archère des cimes', h: 166, r: 23, w: 80, wpn: 58, walk: 6.6, run: 11.6, dash: 12.4, air: 8.6, aacc: 0.55, grav: 0.62, fall: 10.5, ffall: 16, jv: 17, shv: 11.5, djv: 14, jumps: 4, roll: 9.2,
  hurt: { leg: 0.1, arm: 0.07 }, bones: { thigh: 0.27, shin: 0.27, torso: 0.28, head: 0.12, ua: 0.17, fa: 0.17 }, kit: { dm: 1, el: 'n' },
  spec: {
    // FLÈCHE TENDUE (l'arc de Palutena) : garder B pour tendre la corde (plus vite et plus fort) ; stick en haut : elle tire vers le ciel
    nspec: { f: 46, exact: 1, chg: 10, chgB: 1, air: 1, ll: 12, pose: [[0, P()], [6, YS({ t: 2, a1: 90, e1: 30, a2: 90, e2: 0, w: 90 })], [10, YDRAW, 'o'], [16, YS({ t: 2, a1: 40, e1: 20, a2: 90, e2: 0, w: 90 }), 'o'], [26, YS({ t: 2, a1: 36, e1: 24, a2: 88, e2: 2, w: 90 })], [46, P()]],
      on: (S, F, f, K) => { if (f === 11) { const c = Math.min(1, F.chg / 60), up = K.sy < -0.5; spawnProj(S, F, { k: 'arrow', dx: up ? 10 : 60, dy: up ? -170 : -108, vx: up ? 1 : 15 + c * 9, vy: up ? -(15 + c * 9) : -0.6, g: up ? 0 : 0.09 - c * 0.06, life: 56, r: 12, d: 3.2 + c * 5.4, a: up ? 88 : 38, b: 34 + c * 20, kg: 40 + c * 30 }); } } },
    // FLÈCHE ÉCLATANTE (l'ancien côté B, repris à la demande de Nolan) : une flèche tirée en cloche, qui éclate là où elle tombe
    sspec: { f: 46, air: 1, ll: 14, pose: [[0, P()], [6, YS({ t: -4, a1: 120, e1: 120, a2: 130, e2: 0, w: 90 })], [12, YS({ t: -6, a1: 130, e1: 140, a2: 128, e2: 0, w: 90 }), 'o'], [16, YS({ t: -6, a1: 80, e1: 30, a2: 128, e2: 0, w: 90 }), 'o'], [46, P()]],
      on: (S, F, f) => { if (f === 13) spawnProj(S, F, { k: 'arrowx', dx: 40, dy: -140, vx: 10, vy: -9.5, g: 0.42, life: 80, r: 13, d: 4, a: 40, b: 30, kg: 30, boom: { r: 68, d: 9, a: 50, b: 44, kg: 62 } }); } },
    // ENVOL (Vol des anges) : elle part tout droit dans la direction du stick (pas vers le bas), intouchable au départ ; puis sans défense
    uspec: { f: 46, exact: 1, air: 1, help: 1, hll: 22, lg: 8, lgUp: 1, pose: [[0, YS({ y: 16, t: 10 })], [9, YS({ y: -8, t: -6, a1: 150, e1: 20, a2: 170, e2: 0, w: 90, l1: -10, k1: 50, l2: 30, k2: 90 }), 'o'], [46, YS({ t: -6, a1: 150, e1: 20, a2: 170, e2: 0, w: 90 })]],
      on: (S, F, f, K) => { if (f < 9) { if (F.gnd < 0) F.vy = Math.min(F.vy, 1); return; }
        if (f === 9) { let x = K.sx, y = K.sy; if (Math.hypot(x, y) < 0.4 || y > 0.1) { x = Math.hypot(x, y) < 0.4 ? 0 : x; y = y > 0.1 ? 0 : -1; } const d = Math.hypot(x, y) || 1; F.m.dx = x / d; F.m.dy = y / d; toAir(F); F.ff = 0; if (x) F.face = sgn(x); evt(S, { t: 'gust', x: F.x, y: F.y - 60, r: 50 }); }
        if (f <= 19) F.inv = Math.max(F.inv, 1); if (f <= 36) { F.vx = F.m.dx * 20; F.vy = F.m.dy * 20; F.m.nograv = 1; } else { F.m.nograv = 0; F.vx *= 0.9; } },
      hits: [hit(9, 12, ['hd', 'sh'], 28, 1, 80, 40, 0, { w: 30 })] },
    // PIÈGE (l'ancien bas B, repris) : elle pose un piège à mâchoires devant ses pieds (un seul à la fois) ; il se referme sur le premier qui marche dessus
    dspec: { f: 40, air: 1, ll: 12, pose: [[0, P()], [6, YS({ y: 24, t: 30, a1: 40, e1: 20, a2: 30, e2: 10 })], [10, YS({ y: 28, t: 34, x: 6, a1: 20, e1: 10, a2: 20, e2: 0 }), 'o'], [22, YS({ y: 28, t: 34, x: 6, a1: 20, e1: 10, a2: 20, e2: 0 })], [40, P()]],
      on: (S, F, f) => { if (f !== 10) return; S.pr = S.pr.filter(q => !(q.o === F.port && (q.k === 'trap' || q.k === 'trapf')));
        const air = F.gnd < 0, o = { k: air ? 'trapf' : 'trap', dx: 64, dy: air ? -40 : -8, vx: 0, life: 600, r: 26, d: 7, a: 88, b: 70, kg: 24, ghost: air ? 0 : 1 };
        if (air) Object.assign(o, { g: 0.9, stick: 'trap', sl: 560, spierce: 0 });
        spawnProj(S, F, o); } },
  } });
