// 20. Octave, pieuvre des abysses : un grand manteau mou au-dessus de deux yeux, huit tentacules. Il avance sur un faisceau de
// tentacules (body 'tail' : hip → k1 → f1) et frappe avec les deux plus longs (les bras ; l'arme, wpn, prolonge celui de devant).
// Ses coups sont longs et touchent plusieurs fois. Trois sauts, il flotte un peu.
// Refait sur Mr. Game & Watch (choix de Nolan, 30/11) : cuisine, la rafale de tentacules (à la place du juge), le trampoline et le parachute, le seau d'encre.
const OC = (a2, o) => P(Object.assign({ y: 0, t: 6, l1: -8, k1: 24, a1: -30, e1: 60, e2: 0, w: 0 }, o, { a2 }));  // le tentacule de devant tendu dans l'angle a2
const OCL = { y: 20, t: 22, l1: -50, k1: 70 };  // tassé, le faisceau couché derrière
MOVES.octave = { arch: 'fighter', tempo: 1, pum: { d: 1.6, cd: 9, t: 'w' }, mv: (C, b, dm) => { const R = C.h * 0.1, W = { t: 'w' }, TP = ['tip', 'mid'], TW = ['tip', 'mid', 'w2'], T = TUCK;
  const low = o => Object.assign({}, OCL, o), A = (a, o) => OC(a, Object.assign({}, T, o));
  // des petites touches qui gardent l'adversaire dedans (il monte un peu, sans partir), puis le coup final
  const keep = (s, e, ev, at, r, d, a, ln) => multi(s, e, ev, at, r, d, a ?? 86, 24, 0, Object.assign({ ln: ln || 1 }, W));  // ln 2 : ramené contre son corps (les tentacules tournent autour)
  // les coups de Mr. Game & Watch (Smash Ultimate), image par image ; ses tentacules font les objets (torche, tortue, cloche…)
  return Object.assign(grabMv(C, { s: 6, f: 34, dx: 70, r: 0.12, teth: 'r', pose: OC(70, { t: 14, x: 8 }) }), {  // la prise : un tentacule qui part attraper loin
    jab: { f: 15, exact: 1, nx: 'jab2', nw: 8, pose: [[0, P()], [3, OC(130, { t: 2 })], [4, OC(76, { t: 14, x: 6 }), 'o'], [7, OC(74, { t: 14, x: 6 })], [15, P()]], hits: [hit(4, 5, TP, R * 1.1, 3 * dm, 361, 22, 20, W)] },
    // les tentacules pompent devant lui, plusieurs petits coups
    jab2: { f: 22, exact: 1, nx: 'jab3', nw: 18, pose: [[0, OC(74, { t: 14, x: 6 })], [5, OC(90, { t: 14, x: 8, a1: 60, e1: 0 }), 'o'], [8, OC(60, { t: 14, x: 6, a1: 90, e1: 0 }), 'lin'], [11, OC(90, { t: 14, x: 8, a1: 60, e1: 0 }), 'lin'], [14, OC(60, { t: 14, x: 6, a1: 90, e1: 0 }), 'lin'], [17, OC(90, { t: 14, x: 8, a1: 60, e1: 0 }), 'lin'], [22, P()]],
      hits: multi(5, 17, 6, TW.concat(['w1']), R * 1.2, 0.8 * dm, 361, 10, 0, Object.assign({ w: 20 }, W)) },
    jab3: { f: 34, exact: 1, pose: [[0, OC(90, { t: 14 })], [3, OC(150, { t: -6 })], [5, OC(84, { t: 20, x: 12, a1: 84, e1: 0 }), 'o'], [10, OC(84, { t: 20, x: 12, a1: 84, e1: 0 })], [34, P()]], hits: [hit(5, 6, TW.concat(['w1']), R * 1.3, 3 * dm, 361, 50, 120, W)] },
    // un coup de griffe du grand tentacule (le lion de Game & Watch) qui reste dehors un moment
    ftilt: { f: 37, exact: 1, pose: [[0, P()], [5, OC(160, { t: -6 })], [8, OC(80, { t: 18, x: 12 }), 'o'], [20, OC(76, { t: 18, x: 12 })], [37, P()]],
      hits: [hit(8, 9, TW, R * 1.3, 12 * dm, 361, 40, 90, W), hit(10, 20, TW, R * 1.1, 6 * dm, 361, 30, 70, Object.assign({ id: 1 }, W))] },
    // deux tentacules agitent des drapeaux au-dessus de lui, deux fois
    utilt: { f: 33, exact: 1, pose: [[0, P()], [8, OC(120, { a1: 60, e1: 30 })], [10, OC(175, { a1: 185, e1: 0, t: -4 }), 'o'], [15, OC(140, { a1: 210, e1: 0 })], [20, OC(180, { a1: 180, e1: 0, t: -4 }), 'o'], [33, P()]],
      hits: [hit(10, 12, TW.concat(['w1', 'hd']), R * 1.35, 7 * dm, 90, 40, 100, W), hit(10, 11, ['hip'], R * 1.5, 7 * dm, 90, 40, 100, Object.assign({ dx: 36 }, W)), hit(20, 22, TW.concat(['w1', 'hd']), R * 1.35, 7 * dm, 90, 40, 100, Object.assign({ id: 1 }, W))] },
    // tassé, un tentacule pousse au ras du sol (seulement sur ceux qui sont au sol)
    dtilt: { f: 42, exact: 1, pose: [[0, P()], [4, OC(40, low({}))], [6, OC(84, low({ x: 10 })), 'o'], [10, OC(84, low({ x: 10 }))], [42, P()]], hits: [hit(6, 8, TW, R * 1.25, 9 * dm, 80, 50, 80, W)] },
    // il roule en avant, le tentacule tendu
    dashatk: { f: 38, exact: 1, keepv: 1, slide: 1, on: (S, F) => { F.vx *= 0.92; }, pose: [[0, P({ t: 10 })], [6, OC(80, { t: 24, x: 12 }), 'o'], [19, OC(78, { t: 24, x: 12 })], [38, P()]],
      hits: [hit(6, 9, TW.concat(['sh']), R * 1.3, 10 * dm, 60, 60, 80, W), hit(10, 19, TW, R * 1.1, 6.5 * dm, 60, 50, 60, Object.assign({ id: 1 }, W))] },
    // smash avant : les deux grands tentacules s'abattent devant lui (la torche), le bout est le plus fort
    fsmash: { f: 42, exact: 1, chg: 7, pose: [[0, P()], [12, OC(200, { t: -14, x: -8, a1: 200, e1: 0 })], [17, OC(78, { t: 22, x: 16, a1: 80, e1: 0 }), 'o'], [22, OC(76, { t: 22, x: 16, a1: 78, e1: 0 })], [42, P()]],
      hits: [hit(17, 18, ['tip'], R * 1.35, 18 * dm, 48, 46, 97, W), hit(17, 18, ['mid', 'w2', 'w1'], R * 1.3, 14 * dm, 48, 42, 97, W)] },
    // smash haut : il rentre sous son manteau (rien ne le touche) et les tentacules jaillissent au-dessus
    usmash: { f: 38, exact: 1, chg: 15, on: (S, F, f) => { if (f >= 21 && f <= 25) F.inv = Math.max(F.inv, 1); }, pose: [[0, P()], [15, OC(40, low({ t: 10 }))], [21, OC(178, { y: -10, t: -4, a1: 182, e1: 0 }), 'o'], [26, OC(178, { y: -10, t: -4, a1: 182, e1: 0 })], [38, P()]],
      hits: [hit(21, 25, TW.concat(['w1', 'hd']), R * 1.5, 16 * dm, 88, 40, 98, Object.assign({ dy: -20 }, W)), hit(21, 22, ['hip'], R * 1.6, 16 * dm, 88, 40, 98, Object.assign({ dx: 40 }, W))] },
    // smash bas : deux tentacules frappent le sol des deux côtés (le marteau), le bout plus fort
    dsmash: { f: 37, exact: 1, chg: 6, pose: [[0, P()], [8, OC(170, { a1: 190, e1: 0, t: -4 })], [12, OC(20, low({ a1: -20, e1: 0 })), 'o'], [16, OC(18, low({ a1: -18, e1: 0 }))], [37, P()]],
      hits: [hit(12, 16, ['tip', 'w1'], R * 1.35, 15 * dm, 30, 40, 92, Object.assign({ ax: 1 }, W)), hit(12, 16, ['mid', 'e1'], R * 1.2, 13 * dm, 30, 40, 80, Object.assign({ ax: 1 }, W))] },
    // en l'air : tous les tentacules en roue autour de lui, plusieurs coups puis le dernier
    nair: { f: 42, exact: 1, air: 1, ll: 7, pose: [[0, P()], [6, A(60)], [7, A(90), 'o'], [12, A(270), 'lin'], [17, A(450), 'lin'], [23, A(630), 'o'], [42, P()]],
      hits: multi(7, 17, 5, ['hip'], R * 2.6, 3 * dm, 367, 40, 0, Object.assign({ ln: 1, dy: -40 }, W)).concat([hit(22, 23, ['hip'], R * 2.3, 4 * dm, 361, 40, 120, Object.assign({ id: 40, dy: -40 }, W))]) },
    // avant : il lâche une bombe d'encre devant lui, elle explose en touchant le sol (ou au bout d'un moment)
    fair: { f: 47, exact: 1, air: 1, ll: 17, pose: [[0, P()], [6, A(140)], [10, A(70), 'o'], [20, A(68)], [47, P()]],
      on: (S, F, f) => { if (f === 10) spawnProj(S, F, { k: 'ink', dx: 50, dy: -70, vx: 2, vy: 1, g: 0.5, life: 34, r: 16, d: 3, a: 70, b: 20, kg: 20, t: 'w', boom: { r: 64, d: 12, a: 45, b: 40, kg: 90 } }); },
      hits: [hit(10, 14, TW, R * 1.1, 3 * dm, 70, 20, 20, W)] },
    // arrière : une carapace de tortue tenue derrière lui, plusieurs coups
    bair: { f: 39, exact: 1, air: 1, ll: 18, pose: [[0, P()], [8, A(10)], [10, A(-80), 'o'], [22, A(-84)], [39, P()]],
      hits: [10, 14, 18].map((f, i) => hit(f, f + 1, TW, R * 1.4, 2 * dm, 367, 35, 0, Object.assign({ id: 10 + i, ln: 1, ax: 1 }, W))).concat([hit(22, 23, TW, R * 1.45, 3 * dm, 361, 35, 100, Object.assign({ id: 40, ax: 1 }, W))]) },
    // haut : il souffle des jets d'eau vers le haut, plusieurs coups
    uair: { f: 42, exact: 1, air: 1, ll: 12, on: (S, F, f) => { if (f === 9 || f === 21) evt(S, { t: 'gust', x: F.x, y: F.y - 180, r: 40 }); }, pose: [[0, P()], [8, A(150)], [9, A(178), 'o'], [37, A(180)], [42, P()]],
      hits: [9, 15, 21, 27, 33].map((f, i) => hit(f, f + 2, ['hip'], R * 1.9, 1.7 * dm, 96, 40, 0, Object.assign({ id: 10 + i, ln: 1, dy: -160 }, W))).concat([hit(37, 38, ['hip'], R * 2, 3 * dm, 88, 50, 120, Object.assign({ id: 40, dy: -170 }, W))]) },
    // bas : il fonce vers le bas, une clé de tentacule pointée ; le début envoie vers le bas
    dair: { f: 49, exact: 1, air: 1, ll: 22, on: (S, F, f) => { if (f >= 12 && f <= 40 && F.gnd < 0) F.vy = Math.max(F.vy, 15); }, pose: [[0, P()], [8, A(150)], [12, A(4), 'o'], [40, A(2)], [49, P()]],
      hits: [hit(12, 15, ['tip', 'mid'], R * 1.3, 11 * dm, 270, 30, 90, W), hit(16, 40, ['tip', 'mid'], R * 1.1, 3.5 * dm, 361, 22, 117, Object.assign({ id: 1 }, W))] },
    fthrow: thrw(b, 'fthrow', { f: 26, d: 8, a: 52, b: 60, g: 70 }), bthrow: thrw(b, 'bthrow', { f: 26, d: 8, a: 52, b: 60, g: 70 }),
    uthrow: thrw(b, 'uthrow', { f: 26, d: 12, a: 90, b: 70, g: 29 }), dthrow: thrw(b, 'dthrow', { f: 35, d: 4, a: 70, b: 70, g: 40 }) }); } };
STYLE.octave = {  // la pieuvre : elle ondule doucement, les deux grands tentacules qui serpentent
  idle: t => { const b = Math.sin(t * 0.06), s = Math.sin(t * 0.09); return { t: 6 + b * 2, h: -4, y: b * 3, l1: -8 + s * 8, k1: 24 - b * 10, a1: -30 + s * 10, e1: 60 + b * 20, a2: 50 - s * 10, e2: 40 + b * 20, w: 30 }; },
  walk: { t: 10, h: -2, tx: 0.2, l1: -10, k1: 30, a1: -30, e1: 60, s1: 8, a2: 50, e2: 40, s2: 8, w: 30 },
  win: t => { const b = Math.sin(t * 0.1); return { t: -6, h: -12, y: -6, l1: -10, k1: 30, a1: 160 + b * 20, e1: 40, a2: 170 - b * 20, e2: 40, w: 40 }; },  // les deux tentacules levés qui s'agitent
};
JAB_AIM.octave = [30, 30, 20];
mk({ id: 'octave', bal: 1.04, alc: 1, nom: 'Octave', titre: 'Pieuvre des abysses', body: 'tail', h: 150, r: 28, w: 96, wpn: 56, jumps: 3, djv: 14, walk: 5.6, run: 10.2, dash: 11, air: 8.4, aacc: 0.5, grav: 0.55, fall: 10, ffall: 15, jv: 16, shv: 11, roll: 8.6,
  hurt: { leg: 0.1, arm: 0.07 }, bones: { thigh: 0.24, shin: 0.3, torso: 0.16, head: 0.17, ua: 0.17, fa: 0.17 }, kit: { dm: 1, el: 'w' },
  pz: { crouch: () => OC(30, OCL), jsq: () => OC(30, { y: 10, t: 10, l1: -30, k1: 50 }) },
  spec: {
    // CUISINE (Chef) : il fait sauter deux boules d'encre en cloche devant lui avec son tentacule
    nspec: { f: 54, exact: 1, air: 1, ll: 12, pose: [[0, P()], [12, OC(60, { t: 4, a1: 40, e1: 40 })], [18, OC(150, { t: -6, a1: 40, e1: 40 }), 'o'], [30, OC(150, { t: -6 })], [54, P()]],
      on: (S, F, f) => { if (f === 18) for (const [vx, vy] of [[6, -11], [9, -9]]) spawnProj(S, F, { k: 'ink', dx: 40, dy: -120, vx, vy, g: 0.55, life: 70, r: 13, d: 5, a: 50, b: 30, kg: 40, t: 'w' }); },
      hits: [hit(18, 20, ['tip', 'mid', 'w2'], 18, 5, 50, 40, 40, { t: 'w' })] },
    // RAFALE DE TENTACULES (à la place du juge) : il fonce, ses huit tentacules fouettent devant lui à toute vitesse (six petits
    // coups qui gardent l'adversaire dedans), puis une grande claque qui éjecte
    sspec: { f: 52, exact: 1, air: 1, ll: 14, keepv: 1, pose: [[0, P()], [7, OC(150, { t: -8, x: -4 })], [10, OC(70, { t: 14, x: 14, a1: 100, e1: 20 }), 'o'], [13, OC(104, { t: 14, x: 14, a1: 60, e1: 20 })], [16, OC(62, { t: 14, x: 14, a1: 104, e1: 20 })], [19, OC(100, { t: 14, x: 14, a1: 56, e1: 20 })], [22, OC(66, { t: 14, x: 14, a1: 100, e1: 20 })], [25, OC(96, { t: 14, x: 14, a1: 60, e1: 20 })], [29, OC(84, { t: 20, x: 18, a1: 90, e1: 0 }), 'o'], [34, OC(84, { t: 20, x: 18, a1: 90, e1: 0 })], [52, P()]],
      on: (S, F, f) => { if (f >= 8 && f < 24) F.vx = F.face * 7; else F.vx *= 0.8; if (F.gnd < 0 && f < 34) F.vy = Math.min(F.vy, 2); },
      hits: multi(10, 27, 3, ['hip'], 42, 1.3, 367, 30, 0, { dx: 70, dy: -50, ln: 1, t: 'w' }).concat([hit(29, 32, ['hip'], 46, 5, 361, 50, 110, { dx: 84, dy: -50, t: 'w', id: 9 })]) },
    // FEU : un trampoline le lance en l'air, il touche en montant ; puis il redescend en parachute, sans être sans défense
    uspec: { f: 70, exact: 1, air: 1, once: 1, ia: 37, lg: 8, lgUp: 1, noPlant: 1, pose: [[0, OC(40, { y: 16, t: 10, l1: -40, k1: 70 })], [3, OC(170, { y: -10, t: -4, a1: 190, e1: 0, l1: 0, k1: 0 }), 'o'], [37, OC(178, { t: -4, a1: 182, e1: 0 })], [70, OC(178, { t: -4, a1: 182, e1: 0 })]],
      on: (S, F, f, K) => { if (f === 3) rise(F, 27, K.sx * 3); if (f >= 5 && f <= 13) F.inv = Math.max(F.inv, 1); if (f >= 37 && F.vy > 2.5) F.vy = 2.5; if (f >= 37) F.vx = lerp(F.vx, K.sx * 4, 0.1); },
      hits: [hit(3, 4, ['f1', 'k1', 'hd'], 32, 3, 80, 60, 40, { t: 'w' }), hit(9, 18, ['f1', 'k1', 'hd'], 28, 6, 80, 50, 60, { id: 1, t: 'w' })] },
    // SEAU D'ENCRE (Oil Panic) : il tend un seau qui avale les tirs (3 au plus) ; plein, le bas B renverse tout d'un coup devant lui
    dspec: { f: 43, exact: 1, air: 1, ll: 12, noPlant: 1, abs: [6, 30], oil: 1, pose: [[0, P()], [6, OC(60, { t: 4, a1: 60, e1: 20 }), 'o'], [30, OC(60, { t: 4, a1: 60, e1: 20 })], [43, P()]],
      st: (S, F) => { if (F.oil >= 3) { const d = F.oilD; F.oil = F.oilD = 0; startMove(S, F, 'oilDump'); F.m.d = d; } },
      on: (S, F) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 2.5); } },
    oilDump: { f: 49, exact: 1, air: 1, ll: 12, noPlant: 1, pose: [[0, OC(60, { t: 4 })], [2, OC(100, { t: 20, x: 10, a1: 90, e1: 0 }), 'o'], [26, OC(96, { t: 20, x: 10, a1: 90, e1: 0 })], [49, P()]],
      on: (S, F, f) => { if (f === 2) spawnProj(S, F, { k: 'ink', dx: 90, dy: -60, vx: 4, life: 24, r: 60, d: Math.max(16, F.m.d || 16), a: 45, b: 25, kg: 80, pierce: 1, ghost: 1, t: 'w' }); } },
  } });

