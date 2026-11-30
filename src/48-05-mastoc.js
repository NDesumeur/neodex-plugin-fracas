// 15. Mastoc, le catcheur masqué (remplace Lumen, 30/11, choix de Nolan) : un colosse en cape et masque, le premier perso « à prises » :
// des chopes, des lancers énormes, un contre qui renforce le coup suivant. Le corps et les coups d'Incineroar (ultimateframedata) :
// mêmes images et mêmes dégâts. Incineroar : poids 116, marche 0,62, course 1,18, élan 1,76, air 0,88, gravité 0,126, chute 1,76 / 2,816.
STYLE.mastoc = {  // le catcheur : large, voûté, les bras écartés devant lui comme prêt à empoigner
  idle: t => { const b = Math.sin(t * 0.045); return { t: 14 + b, h: 6, y: 22 + b * 1.5, l1: -34, k1: 30, l2: 34, k2: 34, a1: 62 + b * 3, e1: 78, a2: 80 - b * 3, e2: 66, w: 0 }; },
  walk: { t: 16, h: 6, a1: 60, e1: 80, s1: 6, a2: 78, e2: 66, s2: 6, sway: 3 },
  // il gonfle les biceps, les deux bras levés, et pousse un cri vers le ciel
  win: t => { const b = Math.sin(t * 0.09); return { t: -6, h: -16, y: 14, l1: -30, k1: 20, l2: 30, k2: 24, a1: 150 + b * 6, e1: 110, a2: 156 - b * 6, e2: 110, w: 0 }; },
};
JAB_AIM.mastoc = [30, 30, 30];
MOVES.mastoc = { arch: 'heavy', tempo: 1, pum: { d: 1.6, cd: 20, t: 'n' }, mv: (C, b, dm) => { const R = C.h * 0.1, A = (...a) => Object.assign({}, ...a), GD = P(STYLE.mastoc.idle(0)),
    ST = { y: 18, l1: -30, k1: 24, l2: 32, k2: 30 }, LG = { y: 30, l1: -50, k1: 10, l2: 56, k2: 60 }, CR = { y: 40, l1: -20, k1: 96, l2: 40, k2: 100 },
    TK = { l1: 10, k1: 100, l2: 40, k2: 96 }, FT = ['f2', 'k2'], BOTH = ['f1', 'f2', 'k1', 'k2'], ARMS = ['w1', 'w2', 'e1', 'e2'], N = { t: 'n' };
  return Object.assign(grabMv(C, { s: 7, f: 37, r: 0.12 }), {
    // jab : une manchette (5-6), un coup de genou (4-5), puis un coup de coude qui monte (4-5 : 6,7 %)
    jab: own({ exact: 1, f: 23, nx: 'jab2', nw: 8, pose: [[0, GD], [3, P(A(ST, { t: 8, a2: 140, e2: 70, a1: 40, e1: 90 }))], [5, P(A(ST, { t: 18, x: 6, a2: 92, e2: 10, a1: 40, e1: 90 })), 'o'], [9, P(A(ST, { t: 18, x: 6, a2: 90, e2: 14, a1: 40, e1: 90 }))], [23, GD]],
      hits: [hit(5, 6, ['w2', 'e2'], R * 1.1, 2.5 * dm, 361, 20, 25, N)] }),
    jab2: own({ exact: 1, f: 31, nx: 'jab3', nw: 13, pose: [[0, P(A(ST, { t: 18, x: 6, a2: 90, e2: 14 }))], [2, P(A(ST, { t: 6, l2: 60, k2: 100 }))], [4, P({ t: -4, x: 8, y: 6, l1: -20, k1: 20, l2: 90, k2: 120, a1: 70, e1: 90, a2: 40, e2: 100 }), 'o'], [9, P({ t: -4, x: 8, y: 6, l1: -20, k1: 20, l2: 88, k2: 122, a1: 70, e1: 90, a2: 40, e2: 100 })], [31, GD]],
      hits: [hit(4, 5, ['k2', 'hip'], R * 1.2, 2.8 * dm, 361, 20, 25, N)] }),
    jab3: own({ exact: 1, f: 37, pose: [[0, GD], [2, P(A(ST, { t: 10, a2: 20, e2: 140 }))], [4, P(A(LG, { t: 26, x: 14, a2: 130, e2: 150, a1: -30 })), 'o'], [10, P(A(LG, { t: 24, x: 14, a2: 132, e2: 148, a1: -30 }))], [37, GD]],
      hits: [hit(4, 5, ['e2', 'sh'], R * 1.35, 6.7 * dm, 361, 80, 60, N)] }),
    // incliné avant : une manchette du bras tendu, en avançant (12-14), plus forte au bout
    ftilt: own({ exact: 1, f: 36, pose: [[0, GD], [8, P(A(ST, { t: 0, x: -6, a2: 170, e2: 20, a1: 30 }))], [12, P(A(LG, { t: 30, x: 18, a2: 78, e2: 0, a1: -40, e1: 40 })), 'o'], [18, P(A(LG, { t: 28, x: 18, a2: 76, e2: 4, a1: -40, e1: 40 }))], [36, GD]],
      hits: [hit(12, 14, ['w2'], R * 1.25, 13 * dm, 25, 30, 90, N), hit(12, 14, ['e2', 'sh'], R * 1.2, 12 * dm, 25, 30, 88, N)] }),
    // incliné haut : un coup de tête vers le ciel (6-11), la tête intouchable pendant le coup
    utilt: own({ exact: 1, f: 34, intHead: [6, 11], pose: [[0, GD], [3, P(A(ST, { t: 26, h: 30, y: 26 }))], [6, P(A(ST, { t: -24, h: -50, y: 4, a1: -30, a2: -20 })), 'o'], [12, P(A(ST, { t: -22, h: -48, y: 4, a1: -30, a2: -20 }))], [34, GD]],
      hits: [hit(6, 11, ['hd'], R * 1.5, 9 * dm, 90, 60, 90, N), hit(6, 8, ['hip'], R * 1.5, 9 * dm, 90, 60, 90, { t: 'n', dx: 50, dy: -20 })] }),
    // incliné bas : accroupi, un balayage de la jambe (9-11)
    dtilt: own({ exact: 1, f: 29, pose: [[0, GD], [5, P(A(CR, { t: 30, l2: 30, k2: 100 }))], [9, P(A(CR, { t: 34, l2: 92, k2: 0, a1: 60, a2: 50 })), 'o'], [14, P(A(CR, { t: 34, l2: 90, k2: 4, a1: 60, a2: 50 }))], [29, GD]],
      hits: [hit(9, 11, FT, R * 1.2, 9 * dm, 75, 60, 60, N)] }),
    // en courant : un coup de genou sauté (8-11, puis plus faible jusqu'à 15)
    dashatk: own({ exact: 1, f: 41, keepv: 1, slide: 1, noPlant: 1, on: (S, F) => { F.vx *= 0.93; },
      pose: [[0, P({ t: 16 })], [5, P(A(TK, { t: 10, y: -6 }))], [8, P({ t: -8, y: -16, x: 10, l1: -40, k1: 60, l2: 100, k2: 140, a1: -60, e1: 40, a2: -40, e2: 60 }), 'o'], [15, P({ t: -8, y: -14, x: 10, l1: -40, k1: 60, l2: 98, k2: 140, a1: -60, e1: 40, a2: -40, e2: 60 })], [41, GD]],
      hits: [hit(8, 11, ['k2', 'hip'], R * 1.4, 13 * dm, 50, 70, 70, { t: 'n', id: 1 }), hit(12, 15, ['k2', 'hip'], R * 1.3, 9 * dm, 50, 60, 60, { t: 'n', id: 1 })] }),
    // smash avant : un coup de pied retourné sauté (enzuigiri, 16-18) : 20 % du pied
    fsmash: own({ exact: 1, f: 51, chg: 10, noPlant: 1, pose: [[0, GD], [10, P(A(ST, { t: 30, y: 30, a1: 60, a2: 40 }))], [14, P({ t: -30, y: -20, x: 8, l1: -20, k1: 60, l2: 70, k2: 40, a1: -100, e1: 30, a2: -60, e2: 40 })],
        [16, P({ t: -40, y: -26, x: 14, l1: -30, k1: 50, l2: 112, k2: 0, a1: -110, e1: 30, a2: -70, e2: 40 }), 'o'], [22, P({ t: -38, y: -24, x: 14, l1: -30, k1: 50, l2: 110, k2: 4, a1: -110, e1: 30, a2: -70, e2: 40 })], [51, GD]],
      hits: [hit(16, 18, ['f2'], R * 1.35, 20 * dm, 361, 30, 100, N), hit(16, 18, ['k2', 'hip'], R * 1.25, 16 * dm, 361, 30, 96, N)] }),
    // smash haut : les deux mains jointes frappent au-dessus de sa tête (13-18), bras intouchables
    usmash: own({ exact: 1, f: 47, chg: 7, intArm: [13, 18], pose: [[0, GD], [7, P(A(CR, { t: 20, a1: 0, e1: 60, a2: 10, e2: 60 }))], [13, P(A(ST, { t: -16, y: 4, a1: 150, e1: 10, a2: 160, e2: 10 })), 'o'], [16, P(A(ST, { t: -6, a1: 190, e1: 0, a2: 196, e2: 0 })), 'lin'], [18, P(A(ST, { t: 6, a1: 220, e1: 0, a2: 226, e2: 0 })), 'lin'], [47, GD]],
      hits: [hit(13, 18, ARMS, R * 1.4, 17 * dm, 90, 89, 61, N), hit(13, 14, ['sh'], R * 1.5, 17 * dm, 90, 89, 61, { t: 'n', dx: 40, dy: 60 })] }),
    // smash bas : il saute et retombe à plat ventre de tout son poids (18-20), des deux côtés
    dsmash: own({ exact: 1, f: 57, chg: 10, noPlant: 1, pose: [[0, GD], [10, P(A(CR, { t: 20 }))], [14, P({ t: 20, y: -50, l1: -60, k1: 30, l2: 60, k2: 30, a1: 120, e1: 40, a2: 130, e2: 40 })],
        [18, P({ t: 84, y: 44, l1: -80, k1: 10, l2: -70, k2: 10, a1: 160, e1: 30, a2: 170, e2: 30 }), 'o'], [30, P({ t: 84, y: 46, l1: -80, k1: 10, l2: -70, k2: 10, a1: 160, e1: 30, a2: 170, e2: 30 })], [44, P(A(CR, { t: 30 }))], [57, GD]],
      on: (S, F, f) => { if (f === 18) quakeAt(S, F, 30); },
      hits: [hit(18, 20, ['c', 'sh', 'hip', 'hd'], R * 1.6, 17 * dm, 40, 73, 70, { t: 'n', ax: 1 })] }),
    // neutre aérien : il s'étale bras et jambes ouverts (5-6 fort, puis plus faible jusqu'à 25)
    nair: aer({ exact: 1, f: 41, ll: 11, pose: [[0, GD], [3, P(A(TK, { t: 10 }))], [5, P({ t: 0, l1: -60, k1: 10, l2: 60, k2: 10, a1: -120, e1: 10, a2: 120, e2: 10 }), 'o'], [25, P({ t: 0, l1: -58, k1: 12, l2: 58, k2: 12, a1: -118, e1: 12, a2: 118, e2: 12 })], [41, GD]],
      hits: [hit(5, 6, ['c', 'w1', 'w2', 'f1', 'f2'], R * 1.3, 13 * dm, 361, 40, 90, { t: 'n', id: 1, ax: 1 }), hit(7, 25, ['c', 'w1', 'w2', 'f1', 'f2'], R * 1.2, 7 * dm, 361, 30, 70, { t: 'n', id: 1, ax: 1 })] }),
    // avant aérien : un coup de pied à deux pieds devant lui (dropkick : 8-10, plus fort aux pieds)
    fair: aer({ exact: 1, f: 44, ll: 14, pose: [[0, GD], [4, P(A(TK, { t: 20 }))], [8, P({ t: -50, l1: 92, k1: 0, l2: 96, k2: 0, a1: -60, e1: 40, a2: -40, e2: 40 }), 'o'], [14, P({ t: -48, l1: 90, k1: 4, l2: 94, k2: 4, a1: -60, e1: 40, a2: -40, e2: 40 })], [44, GD]],
      hits: [hit(8, 10, ['f1', 'f2'], R * 1.3, 13 * dm, 361, 35, 95, { t: 'n', id: 1 }), hit(8, 10, ['k1', 'k2'], R * 1.2, 12 * dm, 361, 35, 92, { t: 'n', id: 1 }), hit(11, 14, BOTH, R * 1.2, 9.6 * dm, 361, 30, 80, { t: 'n', id: 1 })] }),
    // arrière aérien : un coup de pied crocheté derrière lui (7-10), plus fort au pied
    bair: aer({ exact: 1, f: 41, ll: 11, pose: [[0, GD], [4, P(A(TK, { t: 20 }))], [7, P({ t: 30, l1: 10, k1: 100, l2: -110, k2: 10, a1: 60, e1: 40, a2: 40, e2: 50 }), 'o'], [12, P({ t: 28, l1: 10, k1: 100, l2: -108, k2: 14, a1: 60, e1: 40, a2: 40, e2: 50 })], [41, GD]],
      hits: [hit(7, 10, ['f2'], R * 1.3, 13 * dm, 361, 30, 100, { t: 'n', ax: 1 }), hit(7, 10, ['k2'], R * 1.2, 11 * dm, 361, 30, 96, { t: 'n', ax: 1 })] }),
    // haut aérien : un coup de pied en roue au-dessus de lui (7-11)
    uair: aer({ exact: 1, f: 31, ll: 8, pose: [[0, GD], [3, P(A(TK, { t: 10 }))], [7, P({ t: -20, l1: 30, k1: 60, l2: 150, k2: 0, a1: -60, e1: 40, a2: -40, e2: 40 }), 'o'], [11, P({ t: -20, l1: 30, k1: 60, l2: 220, k2: 0, a1: -60, e1: 40, a2: -40, e2: 40 }), 'lin'], [31, GD]],
      hits: [hit(7, 11, ['f2', 'k2'], R * 1.3, 9 * dm, 80, 66, 79, N)] }),
    // bas aérien : il écrase les deux pieds sous lui (16-19 : envoie vers le bas), puis plus faible
    dair: aer({ exact: 1, f: 44, ll: 16, pose: [[0, GD], [8, P(A(TK, { t: -10, a1: 140, a2: 150 }))], [16, P({ t: 6, l1: -6, k1: 0, l2: 6, k2: 0, a1: 150, e1: 30, a2: 160, e2: 30 }), 'o'], [24, P({ t: 6, l1: -6, k1: 4, l2: 6, k2: 4, a1: 150, e1: 30, a2: 160, e2: 30 })], [44, GD]],
      hits: [hit(16, 19, ['f1', 'f2'], R * 1.3, 15 * dm, 270, 30, 80, { t: 'n', id: 1 }), hit(16, 19, ['k1', 'k2'], R * 1.2, 14 * dm, 361, 40, 80, { t: 'n', id: 1 }), hit(20, 21, BOTH, R * 1.2, 9 * dm, 361, 30, 70, { t: 'n', id: 1 })] }),
    // les lancers d'Incineroar : le grand tourniquet (avant, lâché à 58), le suplex allemand (arrière, 30), le dos sur le genou (haut, 27),
    // l'étranglement soulevé puis plaqué (bas, 22)
    fthrow: { f: 81, exact: 1, thr: { f: 58, d: 12 * dm, a: 45, b: 60, g: 58, at: f => [Math.cos(f * 0.32) * 1.5, 60 + Math.sin(f * 0.32) * 10] },
      pose: [[0, P(A(ST, { t: 10, a1: 80, e1: 20, a2: 86, e2: 20 }))], [10, P(A(ST, { t: -16, a1: 90, e1: 0, a2: 96, e2: 0, h: -10 }))], [58, P(A(ST, { t: -16, a1: 92, e1: 0, a2: 98, e2: 0, h: -10 })), 'o'], [64, P(A(LG, { t: 20, a1: 40, a2: 60 }))], [81, GD]] },
    bthrow: { f: 51, exact: 1, thr: { f: 30, d: 14 * dm, a: 45, b: 60, g: 70, at: f => { const k = Math.min(1, f / 30); return [Math.cos(k * Math.PI) * 1.1, 40 + Math.sin(k * Math.PI) * 120]; } },
      pose: [[0, P(A(ST, { t: 10, a1: 80, e1: 30, a2: 86, e2: 30 }))], [14, P(A(ST, { t: -40, h: -30, a1: 150, e1: 30, a2: 156, e2: 30 }))], [30, P({ t: -110, h: -60, y: 30, l1: -40, k1: 90, l2: 30, k2: 100, a1: 200, e1: 30, a2: 206, e2: 30 }), 'o'], [40, P(A(CR, { t: -40 }))], [51, GD]] },
    uthrow: { f: 55, exact: 1, thr: { f: 27, d: 12 * dm, a: 85, b: 70, g: 60, at: f => f < 15 ? [0.6, 40 + f / 15 * 140] : [0.5, Math.max(70, 180 - (f - 15) / 12 * 110)] },
      pose: [[0, GD], [15, P(A(ST, { t: -6, a1: 170, e1: 10, a2: 176, e2: 10 }))], [27, P({ t: 10, y: 30, l1: -40, k1: 80, l2: 90, k2: 110, a1: 120, e1: 60, a2: 126, e2: 60 }), 'o'], [55, GD]] },
    dthrow: { f: 35, exact: 1, thr: { f: 22, d: 9 * dm, a: 75, b: 70, g: 45, at: f => f < 12 ? [1.2, 40 + f / 12 * 130] : [1.3, Math.max(0, 170 - (f - 12) / 10 * 170)] },
      on: (S, F, f) => { if (f === 22) quakeAt(S, F, 50); },
      pose: [[0, GD], [12, P(A(ST, { t: -10, a2: 160, e2: 10, a1: 40 }))], [22, P(A(CR, { t: 40, a2: 60, e2: 10, a1: 40 })), 'o'], [35, GD]] } }); } };
// le côté B : après la chope, le lancer dans les cordes (whip) : l'adversaire part loin puis revient ; B au bon moment (quand il revient,
// 28-40) : la corde à linge (whipL, 20 %) ; B trop tôt : le renversement par-dessus le dos (whipB, 12 %) ; rien : il rebondit sur son torse (whipC, 4 %)
const MST_BACK = f => { const k = f <= 20 ? f / 20 : Math.max(0, (40 - f) / 20); return [1.2 + k * 3.6, 30]; };
mk({ id: 'mastoc', bal: 0.99, nom: 'Mastoc', titre: 'Catcheur masqué', h: 192, r: 32, w: 116, walk: 6.3, run: 11.9, dash: 17.8, air: 8.9, aacc: 0.7, grav: 0.97, fall: 17.8, ffall: 28.4, jv: 24.9, shv: 16.8, djv: 25.3, jsq: 3, roll: 8.6,
  hurt: { arm: 0.06, leg: 0.065 }, bones: { thigh: 0.24, shin: 0.23, torso: 0.3, head: 0.1, sw: 0.14, ua: 0.17, fa: 0.16 }, kit: { dm: 1, el: 'n' },
  spec: {
    // CORDE À LINGE TOURNANTE (Darkest Lariat) : il tourne sur lui-même les bras tendus, plusieurs fois (5, 15, 23, 37, 50, 56), de moins en moins fort ;
    // intouchable au départ (5-6) ; on peut le diriger au stick
    nspec: { f: 84, air: 1, ll: 16, exact: 1, intArm: [8, 57],
      pose: [[0, P({ y: 20, t: 10, a1: 40, a2: 50 })]].concat([5, 10, 15, 20, 23, 30, 37, 44, 50, 54, 57].map((f, i) => [f, P({ t: 4, y: 14, l1: -30, k1: 20, l2: 30, k2: 20, a1: i % 2 ? 90 : -90, e1: 0, a2: i % 2 ? -90 : 90, e2: 0, w: 0 }), 'lin']), [[84, P()]]),
      on: (S, F, f, K) => { if (f === 1) F.m.f0 = F.face; if (f >= 5 && f <= 57) F.face = (Math.floor((f - 5) / 4) % 2 ? -1 : 1) * F.m.f0; if (f === 58) F.face = F.m.f0;  // il tourne vraiment : dos, face, dos…
        if (f >= 5 && f <= 6) F.inv = Math.max(F.inv, 1); if (f >= 5 && f <= 57) { F.vx = K.sx * (F.gnd >= 0 ? 4 : 3); if (F.gnd < 0) F.vy = Math.min(F.vy, 4); } },
      hits: [[5, 10, 16], [15, 16, 14], [23, 30, 12], [37, 44, 10], [50, 51, 8], [56, 57, 6]].map(([s, e, d], i) => hit(s, e, ['w1', 'w2', 'e1', 'e2'], 30, d, 45, 60, 70, { t: 'n', ax: 1, id: 1 })) },  // comme dans Smash : chacun n'est touché qu'une fois
    // LANCER DANS LES CORDES (Alolan Whip) : il fonce et attrape (16-32, armure pendant la course) ; voir MST_BACK pour la suite
    sspec: { f: 57, box: 380, ll: 16, exact: 1, cg: 'whip', arm: [1, 32], pose: [[0, P({ y: 16, t: 20 })], [12, P({ t: 30, x: 10, a2: 100, e2: 0, a1: 80, e1: 20, y: 26, l1: -50, k1: 10, l2: 56, k2: 60 })], [16, P({ t: 34, x: 16, y: 26, l1: -50, k1: 10, l2: 56, k2: 60, a2: 92, e2: 0, a1: 86, e1: 10 }), 'o'], [32, P({ t: 34, x: 16, y: 26, l1: -50, k1: 10, l2: 56, k2: 60, a2: 90, e2: 4, a1: 84, e1: 12 })], [57, P()]],
      on: (S, F, f) => { if (f >= 8 && f <= 30) F.vx = F.face * 10; else F.vx *= 0.8; },
      hits: [hit(16, 32, ['w2', 'w1', 'sh'], 34, 0, 0, 0, 0, { t: 'g' })] },
    whip: { f: 44, box: 380, exact: 1, thr: { f: 999, at: MST_BACK }, pose: [[0, P({ t: 20, a2: 80, a1: 70 })], [8, P({ t: -10, x: -4, a2: 20, e2: 30, a1: 40 })], [26, P({ t: 10, y: 16, l1: -40, k1: 30, l2: 40, k2: 40, a2: -70, e2: 10, a1: 50, e1: 60 })], [44, P({ t: 10, y: 16, l1: -40, k1: 30, l2: 40, k2: 40, a2: -80, e2: 10, a1: 50, e1: 60 })]],
      on: (S, F, f, K) => { if (K.press(B_B)) { if (f >= 28) { startMove(S, F, 'whipL'); return; } F.m.early = 1; } if (f === 40) startMove(S, F, F.m.early ? 'whipB' : 'whipC'); } },
    whipL: { f: 47, exact: 1, thr: { f: 7, d: 20, a: 40, b: 70, g: 100, at: () => [1.2, 40] }, pose: [[0, P({ t: 10, y: 16, a2: -80, e2: 10 })], [7, P({ t: 26, x: 12, y: 16, l1: -50, k1: 10, l2: 56, k2: 60, a2: 100, e2: 0, a1: -40 }), 'o'], [20, P({ t: 26, x: 12, y: 16, l1: -50, k1: 10, l2: 56, k2: 60, a2: 120, e2: 0, a1: -40 })], [47, P()]] },
    whipB: { f: 42, exact: 1, thr: { f: 8, d: 12, a: 100, b: 60, g: 60, at: f => { const k = Math.min(1, f / 8); return [1.2 - k * 2.2, 40 + Math.sin(k * Math.PI) * 120]; } }, pose: [[0, P({ t: 30, y: 30 })], [8, P({ t: -20, y: 10, a1: 160, a2: 170 }), 'o'], [42, P()]] },
    whipC: { f: 32, exact: 1, thr: { f: 6, d: 4, a: 45, b: 50, g: 30, at: () => [1.1, 50] }, pose: [[0, P({ t: 10 })], [6, P({ t: -16, h: -10, a1: -40, a2: -30 }), 'o'], [32, P()]] },
    // CROIX DE FEU (Cross Chop) : il bondit les bras croisés (armure 4-15, coups en montant 11-24), puis plonge en diagonale (38 jusqu'au sol)
    uspec: { f: 79, air: 1, help: 1, hll: 35, ll: 35, lg: 10, exact: 1, arm: [4, 15], noPlant: 1,
      pose: [[0, P({ y: 30, t: 20, a1: 20, a2: 30 })], [11, P({ t: -6, a1: 170, e1: 40, a2: 160, e2: 50, l1: -10, k1: 60, l2: 20, k2: 80 }), 'o'], [24, P({ t: -4, a1: 172, e1: 40, a2: 162, e2: 50, l1: -10, k1: 60, l2: 20, k2: 80 })], [38, P({ t: 50, a1: 100, e1: 60, a2: 110, e2: 60, l1: -40, k1: 40, l2: 40, k2: 30 }), 'o'], [79, P({ t: 52, a1: 102, e1: 60, a2: 112, e2: 60, l1: -40, k1: 40, l2: 40, k2: 30 })]],
      on: (S, F, f, K) => { if (f === 11) rise(F, 26, K.sx * 4); if (f > 11 && f < 38) F.vx = clamp(F.vx + K.sx * 0.3, -6, 6); if (f === 30) F.vy = Math.min(F.vy, 0); if (f >= 38) { F.vx = F.face * 5; F.vy = 22; } },
      land: (S, F) => { quakeAt(S, F, 30); F.ll = F.af >= 38 ? 35 : 20; setAct(F, 'land'); },
      hits: [hit(11, 12, ['w1', 'w2', 'hd'], 30, 3, 90, 60, 0, { t: 'n', id: 1, w: 0, ln: 1 }), hit(13, 15, ['w1', 'w2', 'hd'], 30, 3, 90, 60, 0, { t: 'n', id: 2, w: 0, ln: 1 }), hit(16, 24, ['w1', 'w2', 'hd'], 30, 6, 80, 60, 60, { t: 'n', id: 3 }),
        hit(38, 79, ['w1', 'w2', 'c'], 32, 13, 50, 60, 48, { t: 'n', id: 4 })] },
    // REVANCHE (Revenge) : il se met en garde, bras croisés (3-27) ; s'il est frappé, il riposte (8-9) et son prochain coup qui porte frappe
    // beaucoup plus fort (+50 % et +7,5 % par point de dégât encaissé, jusqu'à ×3)
    dspec: { f: 49, air: 1, ll: 12, exact: 1, ctr: [3, 27], pose: [[0, P()], [3, P({ t: -6, h: -10, y: 10, l1: -30, k1: 20, l2: 30, k2: 24, a1: 120, e1: 120, a2: 110, e2: 130 }), 'o'], [28, P({ t: -6, h: -10, y: 10, l1: -30, k1: 20, l2: 30, k2: 24, a1: 122, e1: 118, a2: 112, e2: 128 })], [49, P()]],
      onCtr: (S, F, A, h) => { F.inv = 14; F.rv = Math.min(2, (F.rv || 0) + 0.5 + 0.075 * (h.d || 0)); F.face = sgn(A.x - F.x) || F.face; evt(S, { t: 'limit', p: F.port, x: F.x, y: F.y - CHARS[F.ci].h * 0.5 }); startMove(S, F, 'revK'); } },
    revK: { f: 25, air: 1, ll: 8, exact: 1, noRv: 1, pose: [[0, P({ t: -6, a1: 120, e1: 120, a2: 110, e2: 130 })], [8, P({ t: 26, x: 12, a2: 92, e2: 0, a1: -40, l1: -40, k1: 10, l2: 50, k2: 40 }), 'o'], [25, P()]],
      hits: [hit(8, 9, ['w2', 'e2', 'sh'], 36, 2.4, 51, 40, 40, { t: 'n' })] },
  } });
