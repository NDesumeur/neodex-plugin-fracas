// 17. Kiri, mante religieuse : grand, fin, rapide. Ses avant-bras sont deux faux dentelées (l'arme, wpn, prolonge l'avant-bras de devant ;
// celle de derrière est dessinée pareille). Au repos il garde les faux repliées devant lui, comme en prière.
// Ses coups sont à lui (Nolan, 30/11) : des pinces qui claquent plusieurs fois et enchaînent ; pinces voraces, ruée qui attrape,
// envol des pinces, et le ralenti de Bayonetta (bas B).
const KI = o => P(Object.assign({ t: 8, h: -6, a1: 128, e1: -116, a2: 140, e2: -122, w: 0 }, o));  // les deux faux repliées devant la poitrine
const KS = (a2, o) => KI(Object.assign({ e2: 0 }, o, { a2 }));  // la faux de devant dépliée, dans l'angle a2
MOVES.kiri = { arch: 'light', tempo: 0.97, pum: { d: 1.4, cd: 8 }, mv: (C, b, dm) => { const R = C.h * 0.1, N = { t: 'n' }, TP = ['tip', 'mid'], TW = ['tip', 'mid', 'w1'], T = TUCK;
  const A = o => KI(Object.assign({}, T, o));
  // ses coups à lui (choix de Nolan, 30/11) : des coups de pinces qui claquent plusieurs fois (367 : ils gardent l'adversaire dedans),
  // puis un dernier claquement qui l'envoie juste assez pour enchaîner
  const snaps = (fs, at, r, d, o) => fs.map((f, i) => hit(f, f + 1, at, r, d * dm, 367, 30, 0, Object.assign({ ln: 1, id: i, hs: 8 }, N, o)));
  const fin = (f, e, at, r, d, a, bb, g, o) => hit(f, e, at, r, d * dm, a, bb, g, Object.assign({ id: 40 }, N, o));
  const OPEN = (a2, o) => KS(a2, Object.assign({ e1: 0, a1: a2 + 30 }, o)), SHUT = (a2, o) => KS(a2, Object.assign({ e1: 0, a1: a2 - 6 }, o));  // les deux pinces ouvertes, refermées
  const clack = (s, n, ev, a2, o) => { const q = []; for (let i = 0; i < n; i++) q.push([s + i * ev, OPEN(a2, o), 'o'], [s + i * ev + 1, SHUT(a2, o), 'o']); return q; };
  return Object.assign(grabMv(C, { s: 8, f: 34, dx: 50, r: 0.13, pose: SHUT(80, { t: 26, x: 14, l1: -32, k1: 18, l2: 36, k2: 24 }) }), {
    // deux pinçons rapides, puis les deux pinces claquent trois fois et repoussent
    jab: { f: 18, exact: 1, nx: 'jab2', nw: 7, pose: [[0, P()], [2, OPEN(76, { t: 14 })], [3, SHUT(76, { t: 18, x: 8 }), 'o'], [6, SHUT(74, { t: 18, x: 8 })], [18, P()]], hits: [hit(3, 4, TW, R * 1.15, 1.8 * dm, 361, 22, 20, N)] },
    jab2: { f: 18, exact: 1, nx: 'jab3', nw: 7, pose: [[0, SHUT(74, { t: 18, x: 8 })], [2, OPEN(90, { t: 16 })], [3, SHUT(90, { t: 20, x: 10 }), 'o'], [6, SHUT(88, { t: 20, x: 10 })], [18, P()]], hits: [hit(3, 4, TW, R * 1.15, 1.8 * dm, 361, 22, 20, N)] },
    jab3: { f: 30, exact: 1, pose: [[0, P()]].concat(clack(3, 3, 3, 84, { t: 22, x: 12 }), [[13, SHUT(84, { t: 24, x: 14 })], [30, P()]]),
      hits: snaps([3, 6, 9], ['hip'], R * 1.7, 1, { dx: 60, dy: -36 }).concat([fin(11, 12, TW.concat(['hip']), R * 1.5, 3, 361, 50, 90, { dx: 30, dy: -36 })]) },
    // les pinces tendues claquent deux fois devant lui
    ftilt: { f: 30, exact: 1, pose: [[0, P()], [4, OPEN(150, { t: -6 })]].concat(clack(7, 2, 3, 86, { t: 22, x: 16 }), [[16, SHUT(86, { t: 22, x: 16 })], [30, P()]]),
      hits: snaps([7], TW.concat(['hip']), R * 1.4, 3, { dx: 40, dy: -40 }).concat([fin(10, 12, TW.concat(['hip']), R * 1.4, 5, 361, 45, 70, { dx: 40, dy: -40 })]) },
    // les pinces claquent au-dessus de sa tête, trois fois : il jongle
    utilt: { f: 28, exact: 1, pose: [[0, P()], [3, OPEN(120, { t: 6 })]].concat(clack(5, 3, 3, 175, { t: -6, y: -6 }), [[16, SHUT(178, { t: -6 })], [28, P()]]),
      hits: snaps([5, 8], ['hip'], R * 1.8, 1.5, { dx: 20, dy: -140 }).concat([hit(5, 6, ['hip'], R * 1.6, 1.5 * dm, 367, 30, 0, Object.assign({ dx: 40, ln: 1, id: 7 }, N))]).concat([fin(11, 13, ['hip'], R * 1.9, 3.5, 88, 50, 100, { dx: 20, dy: -140 })]) },
    // tassé, un pinçon au ras du sol qui fait sauter
    dtilt: { f: 20, exact: 1, pose: [[0, P()], [3, OPEN(40, { y: 22, t: 32 })], [5, SHUT(70, { y: 22, t: 34, x: 10 }), 'o'], [9, SHUT(70, { y: 22, t: 34, x: 10 })], [20, P()]], hits: [hit(5, 6, TW.concat(['hip']), R * 1.25, 4.5 * dm, 80, 40, 90, Object.assign({ dx: 30 }, N))] },
    // en glissant, les pinces claquent trois fois
    dashatk: { f: 34, exact: 1, keepv: 1, slide: 1, on: (S, F, f) => { F.vx *= f < 16 ? 0.96 : 0.82; }, pose: [[0, KI({ t: 14 })]].concat(clack(6, 3, 3, 84, { t: 26, x: 16 }), [[18, SHUT(84, { t: 26, x: 16 })], [34, P()]]),
      hits: snaps([6, 9], ['hip'], R * 1.8, 2, { dx: 60, dy: -36 }).concat([fin(12, 14, ['hip'], R * 1.9, 4, 75, 60, 80, { dx: 60, dy: -36 })]) },
    // smash avant : les pinces grandes ouvertes se referment deux fois, puis une grosse tenaille
    fsmash: { f: 50, exact: 1, chg: 8, pose: [[0, P()], [10, OPEN(150, { t: -14, x: -8 })]].concat(clack(13, 2, 3, 84, { t: 24, x: 18 }), [[19, SHUT(84, { t: 26, x: 20 }), 'o'], [26, SHUT(84, { t: 26, x: 20 })], [50, P()]]),
      hits: snaps([13, 16], ['hip'], R * 2, 2, { dx: 80, dy: -40 }).concat([fin(19, 21, ['hip'], R * 2, 11, 361, 40, 104, { dx: 80, dy: -40 })]) },
    // smash haut : les pinces en ciseaux au-dessus de lui, trois claquements puis le dernier
    usmash: { f: 48, exact: 1, chg: 6, pose: [[0, P()], [8, OPEN(110, { y: 14, t: 18 })]].concat(clack(11, 3, 3, 178, { y: -10, t: -6 }), [[20, SHUT(178, { y: -12, t: -6 }), 'o'], [26, SHUT(178, { y: -12, t: -6 })], [48, P()]]),
      hits: snaps([11, 14, 17], ['hip'], R * 2, 1.5, { dx: 10, dy: -150 }).concat([hit(11, 12, ['hip'], R * 1.7, 1.5 * dm, 367, 30, 0, Object.assign({ dx: 44, ln: 1, id: 7 }, N))]).concat([fin(20, 22, ['hip'], R * 2.1, 10, 88, 40, 100, { dx: 10, dy: -150 })]) },
    // smash bas : une pince de chaque côté, deux claquements puis les deux tenailles
    dsmash: { f: 48, exact: 1, chg: 4, pose: [[0, P()], [6, KI({ y: 14, t: 10, a1: 150, e1: 30, a2: 150, e2: 30 })], [9, KI({ y: 24, t: 6, a1: -60, e1: 0, a2: 60, e2: 0 }), 'o'], [11, KI({ y: 24, t: 6, a1: -40, e1: 0, a2: 40, e2: 0 }), 'o'], [13, KI({ y: 24, t: 6, a1: -60, e1: 0, a2: 60, e2: 0 }), 'o'], [15, KI({ y: 24, t: 6, a1: -40, e1: 0, a2: 40, e2: 0 }), 'o'], [17, KI({ y: 24, t: 6, a1: -62, e1: 0, a2: 62, e2: 0 }), 'o'], [48, P()]],
      hits: snaps([9, 12], ['hip'], R * 2.4, 2, { dy: -20 }).concat([fin(15, 16, ['hip'], R * 2.5, 9, 32, 40, 98, { ax: 1, dy: -20 })]) },
    // en l'air : les pinces écartées de chaque côté, elles claquent cinq fois (sans tourner)
    nair: { f: 44, exact: 1, air: 1, ll: 7, pose: [[0, P()], [5, A({ a1: -90, e1: 0, a2: 90, e2: 0 }), 'o'], [8, A({ a1: -70, e1: 0, a2: 70, e2: 0 }), 'o'], [11, A({ a1: -90, e1: 0, a2: 90, e2: 0 }), 'o'], [14, A({ a1: -70, e1: 0, a2: 70, e2: 0 }), 'o'], [17, A({ a1: -90, e1: 0, a2: 90, e2: 0 }), 'o'], [22, A({ a1: -96, e1: 0, a2: 96, e2: 0 })], [44, P()]],
      hits: snaps([5, 8, 11, 14, 17], ['hip'], R * 2, 1.3, { dy: -36 }).concat([fin(21, 22, ['hip'], R * 2.1, 3.5, 361, 50, 90, { dy: -36 })]) },
    // avant : trois pinçons devant, le dernier envoie un peu : il enchaîne
    fair: { f: 38, exact: 1, air: 1, ll: 9, pose: [[0, P()], [4, OPEN(150, Object.assign({ t: -6 }, T))]].concat(clack(6, 3, 3, 84, Object.assign({ t: 16 }, T)), [[18, SHUT(84, Object.assign({ t: 16 }, T))], [38, P()]]),
      hits: snaps([6, 9], ['hip'], R * 1.8, 2, { dx: 60, dy: -36 }).concat([fin(12, 13, ['hip'], R * 1.9, 4, 50, 50, 80, { dx: 60, dy: -36 })]) },
    // arrière : il se retourne à moitié et deux grands coups de pinces derrière lui, le 2e éjecte
    bair: { f: 42, exact: 1, air: 1, ll: 10, pose: [[0, P()], [6, KI({ t: 20, a1: -40, a2: -30 })], [8, KI({ t: 24, a1: -100, e1: 0, a2: -94, e2: 0 }), 'o'], [10, KI({ t: 20, a1: -60, e1: -60, a2: -50, e2: -60 }), 'o'], [11, KI({ t: 26, a1: -104, e1: 0, a2: -98, e2: 0 }), 'o'], [42, P()]],
      hits: snaps([8], ['hip'], R * 1.8, 3, { dx: -60, dy: -36 }).concat([fin(11, 13, ['hip'], R * 1.9, 9, 361, 40, 100, { dx: -60, dy: -36 })]) },
    // haut : les pinces en ciseaux au-dessus de lui, plusieurs claquements puis le dernier
    uair: { f: 36, exact: 1, air: 1, ll: 10, pose: [[0, P()], [3, OPEN(120, Object.assign({ t: 0 }, T))]].concat(clack(5, 4, 3, 178, Object.assign({ t: -6 }, T)), [[18, SHUT(178, Object.assign({ t: -6 }, T))], [36, P()]]),
      hits: snaps([5, 8, 11], ['hip'], R * 1.9, 1.3, { dy: -150 }).concat([fin(14, 15, ['hip'], R * 2, 4, 85, 50, 110, { dy: -150 })]) },
    // bas : les pinces piquent sous lui trois fois, le dernier pinçon envoie vers le bas
    dair: { f: 44, exact: 1, air: 1, ll: 14, pose: [[0, P()], [6, KI({ t: -6, a1: 200, a2: 200, e1: 0, e2: 0 })]].concat(clack(9, 3, 3, 0, { t: 0 }), [[22, SHUT(0, { t: 0 })], [44, P()]]),
      hits: snaps([9, 12], ['hip'], R * 1.8, 2, { dy: 40 }).concat([fin(15, 16, ['hip'], R * 1.9, 6, 280, 40, 70, { dy: 40 })]) },
    // les lancers : la pince serre et pince (avant), il le jette par-dessus son épaule (arrière), en l'air (haut), au sol (bas)
    fthrow: thrw(b, 'fthrow', { f: 30, d: 5, a: 40, b: 60, g: 80, pre: [[10, 1.5], [15, 1.5], [20, 1.5]] }), bthrow: thrw(b, 'bthrow', { f: 26, d: 9, a: 45, b: 60, g: 74 }),
    uthrow: thrw(b, 'uthrow', { f: 22, d: 5, a: 90, b: 70, g: 60 }), dthrow: thrw(b, 'dthrow', { f: 26, d: 4, a: 75, b: 70, g: 40, pre: [[12, 1], [17, 1]] }) }); } };
STYLE.kiri = {  // la mante : debout, les faux repliées en prière, elle se balance lentement
  idle: t => { const b = Math.sin(t * 0.06), s = Math.sin(t * 0.025); return KI({ t: 8 + s * 3, h: -6 + b * 4, y: b * 1.5, a1: 128 + b * 3, a2: 140 - b * 3 }); },
  walk: { t: 10, rt: 22, h: -6, a1: 128, e1: -116, s1: 4, a2: 140, e2: -122, s2: 4 },
  win: t => { const b = Math.sin(t * 0.08); return KI({ t: -8, h: -14, a1: 160 + b * 6, e1: 40, a2: 200 - b * 6, e2: 40 }); },  // les deux faux levées en V
};
JAB_AIM.kiri = [35, 35];
mk({ id: 'kiri', bal: 1.18, nom: 'Kiri', titre: 'Mante religieuse', h: 170, r: 24, w: 86, wpn: 40, walk: 6.8, run: 12.4, dash: 13, air: 8.4, aacc: 0.5, grav: 0.7, fall: 11, ffall: 17, jv: 17, shv: 11.5, djv: 15, jumps: 2, roll: 9,
  hurt: { leg: 0.1, arm: 0.07 }, bones: { thigh: 0.27, shin: 0.3, torso: 0.27, head: 0.11, ua: 0.16, fa: 0.2 }, kit: { dm: 0.98, el: 'n' },
  spec: {
    // PINCES VORACES : les deux pinces claquent devant lui encore et encore ; marteler B fait durer, puis un claquement qui éjecte
    nspec: { f: 46, exact: 1, air: 1, ll: 12, demoB: 1, pose: [[0, P()], [4, KS(150, { t: -6, e1: 0, a1: 180 })]].concat([6, 9, 12, 15, 18, 21].map((f, i) => [f, KS(84, { t: 20, x: 12, e1: 0, a1: i % 2 ? 78 : 114 }), 'o'])).concat([[24, KS(86, { t: 24, x: 16, e1: 0, a1: 80 }), 'o'], [46, P()]]),
      on: (S, F, f, K) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 1.5); if (f === 21 && K.press(B_B) && (F.m.x || 0) < 3) { F.m.x = (F.m.x || 0) + 1; F.af = 8; } },
      hits: multi(6, 21, 3, ['hip'], 40, 1.2, 367, 30, 0, { dx: 70, dy: -70, ln: 1, t: 'n' }).concat([hit(24, 26, ['hip'], 44, 4, 361, 50, 110, { dx: 74, dy: -70, id: 40, t: 'n' })]) },
    // RUÉE VORACE : il fonce, pinces ouvertes ; s'il attrape quelqu'un, il le mitraille de pinçons puis le jette
    sspec: { f: 46, exact: 1, air: 1, ll: 16, keepv: 1, pose: [[0, P()], [6, KS(150, { t: -8, e1: 0, a1: 180 })], [10, KS(84, { t: 30, x: 20, e1: 0, a1: 120 }), 'o'], [24, KS(84, { t: 30, x: 20, e1: 0, a1: 120 })], [46, P()]],
      onHit: (S, A) => { A.m.got = 1; },
      on: (S, F, f) => { if (f >= 10 && f < 24) { F.vx = F.face * 15; if (F.gnd < 0) F.vy = Math.min(F.vy, 1); } else if (f >= 24) F.vx *= 0.8; if (f === 10) evt(S, { t: 'gust', x: F.x, y: F.y - 60, r: 40 });
        if (F.m.got && f > 10) { F.vx = 0; startMove(S, F, 'vorace'); } },
      hits: [hit(10, 23, ['hip'], 40, 2, 367, 30, 0, { dx: 60, dy: -70, ln: 1, t: 'n' })] },
    vorace: { f: 46, exact: 1, air: 1, ll: 12, pose: [[0, KS(84, { t: 22, x: 12, e1: 0, a1: 120 })]].concat([3, 7, 11, 15, 19].map((f, i) => [f, KS(84, { t: 22, x: 12, e1: 0, a1: i % 2 ? 120 : 80 }), 'o'])).concat([[24, KS(60, { t: 30, x: 16, e1: 0, a1: 60 }), 'o'], [46, P()]]),
      on: (S, F) => { F.vx = 0; if (F.gnd < 0) F.vy = Math.min(F.vy, 0.5); },
      hits: multi(3, 19, 4, ['hip'], 44, 1.5, 367, 30, 0, { dx: 56, dy: -70, ln: 1, t: 'n' }).concat([hit(24, 26, ['hip'], 46, 5, 45, 60, 100, { dx: 60, dy: -70, id: 40, t: 'n' })]) },
    // ENVOL DES PINCES : il monte tout droit, les pinces claquent au-dessus de sa tête, plusieurs coups (vers le stick, un peu) ; puis sans défense
    uspec: { f: 58, exact: 1, air: 1, help: 1, lg: 10, lgUp: 1, hll: 22, pose: [[0, KI({ y: 20, t: 14 })], [8, KI({ y: -10, t: -6, a1: 150, e1: 0, a2: 210, e2: 0 }), 'o'], [12, KI({ y: -10, t: -6, a1: 176, e1: 0, a2: 184, e2: 0 }), 'o'], [16, KI({ y: -10, t: -6, a1: 150, e1: 0, a2: 210, e2: 0 }), 'o'], [20, KI({ y: -10, t: -6, a1: 176, e1: 0, a2: 184, e2: 0 }), 'o'], [24, KI({ y: -10, t: -6, a1: 150, e1: 0, a2: 210, e2: 0 }), 'o'], [32, KI({ y: -10, t: -6, a1: 176, e1: 0, a2: 184, e2: 0 })], [58, KI({ t: -6, a1: 170, e1: 0, a2: 190, e2: 0 })]],
      on: (S, F, f, K) => { if (f < 8) { if (F.gnd < 0) F.vy = Math.min(F.vy, 1); return; } if (f === 8) { toAir(F); F.ff = 0; evt(S, { t: 'gust', x: F.x, y: F.y - 60, r: 50 }); }
        if (f < 32) { F.vy = -15; F.vx = K.sx * 5; F.m.nograv = 1; } else { F.m.nograv = 0; F.vx *= 0.9; } },
      hits: multi(8, 28, 4, ['hip'], 44, 1.3, 367, 40, 0, { dy: -110, ln: 1, t: 'n' }).concat([hit(31, 33, ['hip'], 48, 4, 80, 60, 110, { dy: -110, id: 40, t: 'n' })]) },
    // RALENTI (le Witch Time de Bayonetta) : il attend, les pinces jointes ; si on le frappe, il esquive et le temps ralentit
    // pour l'attaquant (2 s, il ne bouge qu'une image sur quatre, F.wt) : Kiri a le temps de le punir
    dspec: { f: 56, exact: 1, air: 1, ll: 10, ctr: [5, 24], pose: [[0, P()], [5, KI({ t: -6, y: 10, a1: 150, e1: -140, a2: 156, e2: -146 }), 'o'], [24, KI({ t: -6, y: 10, a1: 150, e1: -140, a2: 156, e2: -146 })], [56, P()]],
      onCtr: (S, F, A) => { A.wt = 120; A.hl = 0; F.inv = 14; evt(S, { t: 'gust', x: F.x, y: F.y - 80, r: 70 }); startMove(S, F, 'kiriwt'); } },
    kiriwt: { f: 14, exact: 1, air: 1, ll: 4, util: 1, pose: [[0, KI({ t: -16, x: -10, y: 6 })], [6, KI({ t: -10, x: -6 }), 'o'], [14, P()]], on: (S, F, f) => { if (f < 6) F.vx = -F.face * 6; else F.vx *= 0.7; } },
  } });
