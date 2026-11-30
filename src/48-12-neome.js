// 21. NeoMe, la mascotte de NeoDex : une grosse tête d'ombre à cornes aux yeux lumineux, un casque de musique, enfoncée dans une
// coquille d'œuf brisée qu'elle ne quitte jamais. Les coups de Bowser Jr, image pour image, avec ses angles et ses éjections (ssbwiki :
// recul de base b, croissance g, comme dans Smash) : la coquille tient le rôle du Koopa Clown, et ses armes (fourchette, langue,
// meuleuse, perceuses, hélice, boulets, gants, marteau) deviennent des notes de musique et des disques que ses pattes font apparaître
// (le dessin les pose au bout de la patte, là où frappe le coup). Les chiffres de Bowser Jr (1 unité = 10,1 px) : poids 108, marche
// 0,924, course 1,566, air 1,134, chute 1,65 / 2,64, gravité 0,092 ; 2 sauts.
// Les pattes au repos agrippent le bord de la coquille, de chaque côté.
const NM = o => P(Object.assign({ y: -2, t: 4, l1: 0, k1: 8, a1: -110, e1: -10, a2: 115, e2: 10, w: 0 }, o));
// des notes qui jaillissent au point (dx devant, dy) aux images données : ce n'est que du dessin, la zone de coup est à part
const NB = (frames, dx, dy, n, s) => (S, F, f) => { if (frames.includes(f)) evt(S, { t: 'notes', x: F.x + F.face * dx, y: F.y + dy, n: n || 5, s: s || 14 }); };
MOVES.neome = { arch: 'heavy', tempo: 1, pum: { d: 1.3, cd: 5, t: 'n' }, mv: (C, b, dm) => { const A = (...a) => Object.assign({}, ...a), W = ['w2', 'tip'], TP = ['tip'],
    lk = (s, e, at, r, d, ang, bk, g, id, o) => hit(s, e, at, r, d * dm, ang, bk, g, A({ id, ln: 1 }, o)), D = d => d * dm;
  return Object.assign(grabMv(C, { s: 8, act: 2, f: 38, r: 0.14, pose: NM({ t: 14, x: 6, a1: 60, e1: 10, a2: 85, e2: 0 }) }), rapidJab(C, b, dm, 'n'), {
    // jab : la patte avant claque (4-5), puis la patte arrière (4-5) ; 2 %, angle de Sakurai, 25 / 25
    jab: own({ exact: 1, f: 18, nx: 'jab2', nw: 7, on: NB([4], 55, -40, 3, 10), pose: [[0, NM()], [2, NM({ a2: 50, e2: 70 })], [4, NM({ t: 12, x: 6, a2: 92, e2: 0 }), 'o'], [8, NM({ t: 12, x: 6, a2: 90, e2: 4 })], [18, NM()]],
      hits: [hit(4, 5, W, 18, D(2), 361, 25, 25)] }),
    jab2: own({ exact: 1, f: 20, nx: 'jabr', nw: 7, on: NB([4], 55, -40, 3, 10), pose: [[0, NM({ t: 12, x: 6, a2: 90, e2: 4 })], [4, NM({ t: 14, x: 8, a1: 92, e1: 0, a2: 40, e2: 60 }), 'o'], [8, NM({ t: 14, x: 8, a1: 90, e1: 4, a2: 40, e2: 60 })], [20, NM()]],
      hits: [hit(4, 5, ['e1', 'w1'], 20, D(2), 361, 25, 25, { dx: 14 })] }),
    // la rafale finit par un crochet de gant de notes qui monte (6-7)
    jabf: own({ exact: 1, f: 40, on: NB([6], 60, -60, 7, 15), pose: [[0, NM()], [3, NM({ t: -8, x: -4, a2: 30, e2: 60 })], [6, NM({ t: 16, x: 10, a2: 120, e2: 0 }), 'o'], [12, NM({ t: 16, x: 10, a2: 124, e2: 4 })], [40, NM()]],
      hits: [hit(6, 7, W, 22, D(3), 361, 60, 130)] }),
    // incliné avant : la fourche de notes pique devant (7-9) ; 8 % au bout, 6 % près d'elle, Sakurai, 72 / 70
    ftilt: own({ exact: 1, f: 30, on: NB([7], 80, -30, 5, 13), pose: [[0, NM()], [4, NM({ t: -6, x: -4, a2: 50, e2: 50 })], [7, NM({ t: 10, x: 10, a2: 92, e2: 0 }), 'o'], [12, NM({ t: 10, x: 10, a2: 90, e2: 4 })], [30, NM()]],
      hits: [hit(7, 9, TP, 22, D(8), 361, 72, 70, { id: 1 }), hit(7, 9, ['w2'], 18, D(6), 361, 72, 70, { id: 1 })] }),
    // incliné haut : la fourche balaie de devant à au-dessus d'elle (7-14) ; 6 %, 97°, 48 / 99 : la victime monte juste au-dessus
    utilt: own({ exact: 1, f: 27, on: NB([7, 11], 20, -120, 4, 12), pose: [[0, NM()], [4, NM({ a2: 80, e2: 40 })], [7, NM({ t: 0, a2: 130, e2: 0 }), 'o'], [14, NM({ t: -8, a2: 200, e2: 0 }), 'lin'], [30, NM()]],
      hits: [hit(7, 14, W, 24, D(6), 97, 48, 99, { hs: 32 })] }),
    // incliné bas : tassée, la patte lèche le sol deux fois (4-6, 12-14 : 2 %, ça tire vers elle) puis un coup sec (23-25 : 6 %, 40°, 20 / 150)
    dtilt: own({ exact: 1, f: 40, on: NB([4, 12, 23], 60, -6, 3, 11), pose: [[0, NM()], [4, NM({ y: 6, t: 20, a2: 70, e2: 0 }), 'o'], [8, NM({ y: 6, t: 16, a2: 50, e2: 40 })], [12, NM({ y: 6, t: 20, a2: 72, e2: 0 }), 'o'], [17, NM({ y: 6, t: 16, a2: 50, e2: 40 })],
        [23, NM({ y: 8, t: 22, a2: 76, e2: 0 }), 'o'], [28, NM({ y: 8, t: 22, a2: 74, e2: 2 })], [40, NM()]],
      hits: [lk(4, 6, W, 20, 2, 94, 17, 11, 1), lk(12, 14, W, 20, 2, 50, 17, 11, 2), hit(23, 25, W, 22, D(6), 40, 20, 150, { id: 3 })] }),
    // en courant : un disque qui tourne comme une meuleuse, tenu devant elle, frotte deux fois (8-12, puis 13-20 toutes les 3 images)
    // et le dernier coup éjecte (25-26 : 4 %, 50°, 100 / 70)
    dashatk: own({ exact: 1, f: 45, keepv: 1, slide: 1, on: (S, F, f) => { F.vx *= f < 22 ? 0.96 : 0.85; NB([8, 16, 25], 70, -40, 3, 11)(S, F, f); },
      pose: [[0, NM({ t: 10 })], [6, NM({ t: 12, a2: 120, e2: 0 })], [8, NM({ t: 14, a2: 95, e2: 0 }), 'o'], [13, NM({ t: 14, a2: 70, e2: 0 }), 'lin'], [16, NM({ t: 14, a2: 115, e2: 0 })], [20, NM({ t: 14, a2: 80, e2: 0 }), 'lin'], [25, NM({ t: 18, a2: 105, e2: 0 }), 'o'], [30, NM({ t: 16, a2: 100, e2: 0 })], [45, NM()]],
      hits: [lk(8, 12, W, 26, 2, 40, 45, 10, 1), lk(13, 14, W, 26, 2, 50, 35, 10, 2), lk(16, 17, W, 26, 2, 50, 35, 10, 3), lk(19, 20, W, 26, 2, 65, 35, 10, 4), hit(25, 26, W, 28, D(4), 50, 100, 70, { id: 5 })] }),
    // smash avant : deux perceuses de notes vrillent devant elle (18 à 32, toutes les 3 images : 1 %, elles retiennent) puis éclatent
    // (35-37 : 11 %, 46°, 40 / 136)
    fsmash: own({ exact: 1, f: 60, chg: 6, on: NB([18, 24, 30, 35], 85, -30, 4, 13), pose: [[0, NM()], [6, NM({ t: -10, x: -6, a1: -130, a2: 60, e2: 60 })], [18, NM({ t: 12, x: 10, a1: 80, e1: 10, a2: 90, e2: 0 }), 'o'], [32, NM({ t: 12, x: 10, a1: 82, e1: 10, a2: 92, e2: 0 })],
        [35, NM({ t: 18, x: 14, a1: 86, e1: 0, a2: 94, e2: 0 }), 'o'], [42, NM({ t: 16, x: 12, a1: 84, e1: 4, a2: 92, e2: 4 })], [60, NM()]],
      hits: [18, 21, 24, 27, 30].map((f, i) => lk(f, f + 1, W, 24, 1, i % 2 ? 361 : 93, 20, 0, 10 + i)).concat([hit(35, 37, W, 28, D(11), 46, 40, 136, { id: 20 })]) }),
    // smash haut : une hélice de notes tourne au-dessus de sa tête : un coup qui soulève (7-8), la victime prise dedans (9-18), puis
    // le coup qui éjecte tout droit (22-23 : 6 %, 85°, 38 / 175)
    usmash: own({ exact: 1, f: 50, chg: 4, on: NB([7, 12, 17, 22], 0, -150, 5, 14), pose: [[0, NM()], [4, NM({ y: 6, t: 14, a1: -60, a2: 60 })], [7, NM({ y: -6, t: -4, a1: 190, e1: 0, a2: 170, e2: 0 }), 'o'], [18, NM({ y: -6, t: -4, a1: 186, e1: 0, a2: 174, e2: 0 })],
        [22, NM({ y: -10, t: -6, a1: 182, e1: 0, a2: 178, e2: 0 }), 'o'], [30, NM({ y: -8, t: -4, a1: 180, e1: 0, a2: 176, e2: 0 })], [50, NM()]],
      hits: [hit(7, 8, W, 30, D(1), 102, 0, 100, { id: 1, w: 80, ln: 1 }), hit(7, 8, ['hip'], 38, D(1), 102, 0, 100, { id: 1, w: 80, ln: 1, dy: -20 })].concat([9, 12, 15, 18].map((f, i) => hit(f, f, W, 30, D(1.7), [105, 175, 140, 105][i], 0, 100, { id: 2 + i, w: 30, ln: 1 })), [hit(22, 23, W, 32, D(6), 85, 38, 175, { id: 7 })]) }),
    // smash bas : deux gros boulets de notes s'abattent de chaque côté de la coquille (12-14) : 18 %, 53°, 41 / 91
    dsmash: own({ exact: 1, f: 56, chg: 2, on: (S, F, f) => { if (f === 12) { evt(S, { t: 'notes', x: F.x + 64, y: F.y - 10, n: 6, s: 18 }); evt(S, { t: 'notes', x: F.x - 64, y: F.y - 10, n: 6, s: 18 }); evt(S, { t: 'quake', x: F.x, y: F.y }); } },
      pose: [[0, NM()], [2, NM({ y: -4, t: -4, a1: 200, e1: 20, a2: 160, e2: 20 })], [12, NM({ y: 4, t: 6, a1: -80, e1: 0, a2: 80, e2: 0 }), 'o'], [20, NM({ y: 4, t: 6, a1: -82, e1: 2, a2: 82, e2: 2 })], [56, NM()]],
      hits: [hit(12, 14, ['hip'], 32, D(18), 53, 41, 91, { dx: 62, dy: -10, ax: 1 }), hit(12, 14, ['hip'], 32, D(18), 53, 41, 91, { dx: -62, dy: -10, ax: 1 })] }),
    // neutre aérien : la coquille fait un tour, les deux pattes en gants de notes (Sakurai : 7-8 fort, 9-13, puis 14-19 faible)
    nair: aer({ exact: 1, f: 40, ll: 9, on: NB([7, 12], 0, -50, 6, 13), pose: [[0, NM()], [4, NM({ a1: -90, e1: 0, a2: 90, e2: 0 })]].concat(spinTo(NM({ a1: -90, e1: 0, a2: 90, e2: 0 }), 7, 19, 0, 360), [[26, NM({ r: 360 })], [40, NM({ r: 360 })]]),
      hits: [hit(7, 8, ['hip'], 52, D(8), 361, 50, 83, { id: 1, dy: -30 }), hit(9, 13, ['hip'], 50, D(7), 361, 40, 81, { id: 1, dy: -30 }), hit(14, 19, ['hip'], 48, D(5), 361, 30, 80, { id: 1, dy: -30 })] }),
    // avant aérien : un boulet de notes fait un grand tour devant elle (10-13 : 11 %, 14-17 : 9 %, 18-23 : 7 % ; 45°, 33 / 93)
    fair: aer({ exact: 1, f: 43, ll: 11, on: NB([10], 70, -30, 6, 16), pose: [[0, NM()], [6, NM({ t: -10, a2: 200, e2: 0 })], [10, NM({ t: 6, a2: 140, e2: 0 }), 'o'], [17, NM({ t: 10, a2: 60, e2: 0 }), 'lin'], [23, NM({ t: 8, a2: 10, e2: 0 }), 'lin'], [43, NM()]],
      hits: [hit(10, 13, W, 26, D(11), 45, 33, 93, { id: 1 }), hit(14, 17, W, 24, D(9), 45, 33, 93, { id: 1 }), hit(18, 23, W, 22, D(7), 45, 33, 93, { id: 1 })] }),
    // arrière aérien : le boulet part droit derrière elle (12-13 : 14 %, puis 14-18 : 10 % ; Sakurai, 30 / 92)
    bair: aer({ exact: 1, f: 45, ll: 11, on: NB([12], -80, -30, 6, 16), pose: [[0, NM()], [6, NM({ t: 10, a2: 60, e2: 60 })], [12, NM({ t: -8, a2: -92, e2: 0 }), 'o'], [18, NM({ t: -8, a2: -94, e2: 2 })], [45, NM()]],
      hits: [hit(12, 13, TP, 26, D(14), 361, 30, 92, { id: 1 }), hit(12, 13, ['w2'], 20, D(8), 361, 30, 92, { id: 1 }), hit(14, 18, W, 22, D(10), 361, 30, 92, { id: 1 })] }),
    // haut aérien : le marteau de notes frappe au-dessus d'elle, de derrière vers devant (6-9 : 10 %, 10-13 : 6,5 % ; 68°) : l'arme à enchaîner
    uair: aer({ exact: 1, f: 30, ia: 20, ll: 8, on: NB([6], 0, -140, 5, 14), pose: [[0, NM()], [3, NM({ a2: 250, e2: 0 })], [6, NM({ t: -4, a2: 205, e2: 0 }), 'o'], [13, NM({ t: 0, a2: 140, e2: 0 }), 'lin'], [30, NM()]],
      hits: [hit(6, 9, W, 26, D(10), 68, 30, 100, { id: 1, hs: 28 }), hit(10, 13, W, 22, D(6.5), 68, 30, 80, { id: 1, hs: 24 })] }),  // hs : sonnée assez longtemps pour le suivant (les enchaînements de la vidéo)
    // bas aérien : une perceuse de notes sous la coquille (15 à 38, toutes les 3 images : 1,5 %, elle tire vers le bas et retient),
    // puis le coup final (39 : 2,5 %, 64°, 70 / 124) ; on peut dériver pendant
    dair: aer({ exact: 1, f: 56, ll: 14, on: NB([15, 24, 33, 39], 0, 10, 3, 12), pose: [[0, NM()], [8, NM({ a1: -150, a2: 150 })], [15, NM({ y: -4, a1: -20, e1: 0, a2: 10, e2: 0, w: 0 }), 'o'], [39, NM({ y: -4, a1: -22, e1: 2, a2: 8, e2: 2 })], [56, NM()]],
      hits: [15, 18, 21, 24, 27, 30, 33, 36].map((f, i) => lk(f, f + 1, ['hip'], 30, 1.5, i % 2 ? 96 : 270, 30, 10, 10 + i, { dy: 22 })).concat([hit(39, 39, ['hip'], 32, D(2.5), 64, 70, 124, { id: 20, dy: 22 })]) }),
    // les lancers de Bowser Jr
    fthrow: Object.assign(thrw(b, 'fthrow', { f: 16, d: 7, a: 45, b: 60, g: 92, pre: [[14, 3]] }), { f: 34 }),
    bthrow: Object.assign(thrw(b, 'bthrow', { f: 24, d: 11, a: 45, b: 50, g: 70 }), { f: 50 }),
    uthrow: Object.assign(thrw(b, 'uthrow', { f: 18, d: 7, a: 75, b: 65, g: 60 }), { f: 37 }),
    dthrow: Object.assign(thrw(b, 'dthrow', { f: 50, d: 4, a: 30, b: 90, g: 55, pre: [16, 21, 26, 31, 36, 41, 46].map(f => [f, 1.2]) }), { f: 70 }) }); } };
STYLE.neome = {  // elle se balance au rythme de son casque, les pattes accrochées au bord de la coquille
  idle: t => { const b = Math.sin(t * 0.08), s = Math.sin(t * 0.04); return { t: 4 + s * 5, h: -2 + b * 4, y: -2 + Math.abs(b) * -3, l1: 0, k1: 8, a1: -110 + b * 6, e1: -10, a2: 115 - b * 6, e2: 10, w: 0 }; },
  walk: { t: 10, h: 0, y: -2, tx: 0.2, l1: 0, k1: 8, a1: -110, e1: -10, s1: 8, a2: 115, e2: 10, s2: 8, w: 0 },
  win: t => { const b = Math.sin(t * 0.15); return { t: b * 8, h: b * 10, y: -8 - Math.abs(b) * 10, l1: 0, k1: 8, a1: 200 + b * 20, e1: 0, a2: 160 - b * 20, e2: 0, w: 0 }; },  // elle danse, les deux pattes levées
};
JAB_AIM.neome = [20, 20];
mk({ id: 'neome', bal: 0.89, nom: 'NeoMe', titre: 'Mascotte de NeoDex', body: 'tail', h: 145, r: 33, w: 108, wpn: 34, walk: 9.3, run: 15.8, dash: 17.8, air: 11.5, aacc: 0.8, grav: 0.7, fall: 16.7, ffall: 26.7, jv: 20.6, shv: 14.5, djv: 20.6, roll: 8.8,
  hurt: { leg: 0.16, arm: 0.06 }, bones: { thigh: 0.06, shin: 0.06, torso: 0.2, head: 0.3, sw: 0.12, ua: 0.15, fa: 0.15 }, kit: { dm: 1, el: 'd' },
  pz: { crouch: () => NM({ y: 8, t: 16 }), jsq: () => NM({ y: 6, t: 10 }) },
  spec: {
    // NOTE-BOULET (le canon du Koopa Clown) : B gardé charge (jusqu'à 60 images), une grosse note part lentement et retombe au bout ;
    // 10 % de près, 7 % au loin (20 % / 14 % chargée) ; 48°, 90 / 52
    nspec: { f: 50, chg: 20, chgB: 1, air: 1, ll: 14, land: () => {}, pose: [[0, NM()], [12, NM({ t: -10, x: -4, a1: -130, a2: 60, e2: 60 })], [20, NM({ t: -10, x: -4, a1: -130, a2: 70, e2: 50 })], [24, NM({ t: 14, x: 8, a1: 80, e1: 10, a2: 90, e2: 0 }), 'o'], [50, NM()]],
      on: (S, F, f) => { if (f === 24) { const c = Math.min(60, F.chg) / 60, d = 10 + c * 10, dmin = 7 + c * 7;
        spawnProj(S, F, { k: 'bignote', dx: 70, dy: -50, vx: 11, vy: -2.5, g: 0.06, life: 100, r: 24 + c * 8, d, dd: (d - dmin) / 60, dmin, a: 48, b: 90, kg: 52, t: 'd' }); evt(S, { t: 'notes', x: F.x + F.face * 70, y: F.y - 50, n: 5, s: 12 }); } } },
    // CHARIOT DE COQUILLE (le kart de Bowser Jr) : la coquille file au ras du sol sans tourner sur elle-même (23 à 95). Pendant qu'elle
    // roule : saut pour en sortir à tout moment (même juste après avoir touché, le double saut est gardé), et A, B ou le stick en
    // arrière pour le dérapage, le gros coup (sspecS). Touche en roulant : 4 % qui envoie en l'air, juste au-dessus d'elle.
    sspec: { f: 105, air: 1, ll: 14, noPlant: 1, keepv: 1,
      pose: [[0, NM()], [10, NM({ y: 6, t: 20, a1: -60, e1: 0, a2: 70, e2: 0 })], [23, NM({ y: 6, t: 24, a1: -40, e1: 0, a2: 80, e2: 0 }), 'o'], [95, NM({ y: 6, t: 24, a1: -40, e1: 0, a2: 80, e2: 0 })], [105, NM()]],
      on: (S, F, f, K) => { const C = CHARS[F.ci];
        if (f < 23) F.vx *= 0.85;
        else if (f <= 95) { F.vx = F.face * Math.min(19, 5 + (f - 23) * 0.9); if (f % 5 === 0) evt(S, { t: 'notes', x: F.x - F.face * 40, y: F.y - 20, n: 2, s: 10 });
          if (K.press(B_J)) { if (F.gnd >= 0) { setAct(F, 'jsq'); F.m.tapj = 0; } else { F.vy = -C.djv * 0.85; setAct(F, 'fall'); } return; }
          if (f >= 26 && (K.press(B_A) || K.press(B_B) || K.sx * F.face < -0.6)) { startMove(S, F, 'sspecS'); return; } }
        else F.vx *= 0.88; },
      hits: [hit(23, 95, ['hip'], 40, 4, 70, 60, 95, { id: 1, dy: -20 })] },
    // le dérapage : la coquille freine en travers, les pattes fouettent ; 10 %, Sakurai, 65 / 75 (le coup qui tue)
    sspecS: { f: 40, air: 1, ll: 14, keepv: 1, slide: 1, noPlant: 1, on: (S, F, f) => { F.vx *= 0.9; if (f === 3) evt(S, { t: 'notes', x: F.x, y: F.y - 40, n: 8, s: 15 }); },
      pose: [[0, NM({ y: 6, t: 24, a1: -40, e1: 0, a2: 80, e2: 0 })], [3, NM({ y: 4, t: -24, a1: -100, e1: 0, a2: 100, e2: 0 }), 'o'], [14, NM({ y: 4, t: -18, a1: -96, e1: 4, a2: 96, e2: 4 })], [40, NM()]],
      hits: [hit(3, 14, ['hip'], 48, 10, 361, 65, 75, { id: 1, dy: -30 })] },
    // SORTIE EN FANFARE (l'Abandon de Bowser Jr) : la coquille éclate sous elle et la propulse très haut (17). La coquille vide retombe
    // doucement (5 % si elle tombe sur quelqu'un) et explose en touchant le sol ou un adversaire (13 %, 55°, 85 / 70). Pendant la montée,
    // A ou B (dès 26) : le marteau de notes (uspecH), qui tue.
    uspec: { f: 80, air: 1, help: 1, hll: 18, lg: 10, lgUp: 1, noPlant: 1, pose: [[0, NM()], [12, NM({ y: 10, t: 12, a1: -70, a2: 70 })], [17, NM({ y: -10, t: -6, a1: 200, e1: 10, a2: 160, e2: 10 }), 'o'], [40, NM({ t: -2, a1: 170, e1: 30, a2: 140, e2: 30 })], [80, NM()]],
      on: (S, F, f, K) => { if (f < 17) { F.vy = Math.min(F.vy, 1); F.vx *= 0.85; }
        if (f === 17) { evt(S, { t: 'notes', x: F.x, y: F.y, n: 10, s: 16 }); evt(S, { t: 'boom', x: F.x, y: F.y + 10, r: 40 }); rise(F, 25.8, K.sx * 4);
          spawnProj(S, F, { k: 'nbomb', dx: 0, dy: -20, vx: 1, vy: -3, g: 0.18, life: 120, r: 30, d: 5, a: 90, b: 40, kg: 60, boom: { r: 90, d: 13, a: 55, b: 85, kg: 70, all: 1 } }); }
        if (f >= 26 && (K.press(B_A) || K.press(B_B))) startMove(S, F, 'uspecH'); } },
    uspecH: { f: 39, air: 1, help: 1, hll: 18, on: NB([8, 13], 60, -40, 6, 16),
      pose: [[0, NM({ a2: 220, e2: 0 })], [8, NM({ t: 10, a2: 120, e2: 0 }), 'o'], [13, NM({ t: 10, a2: 70, e2: 0 }), 'o'], [20, NM({ a2: 60, e2: 0 })], [39, NM()]],
      hits: [hit(8, 9, ['w2', 'tip'], 30, 15, 361, 50, 90, { id: 1 }), hit(13, 14, ['w2', 'tip'], 26, 10, 361, 50, 90, { id: 1 })] },
    // MÉTRONOME MÉCANIQUE (le Mékakoopa) : elle le lâche (13) en cloche, il marche droit devant et fait demi-tour au bord ou au mur (un
    // seul à la fois). Il mord le premier adversaire qu'il touche (2 %) et ne le lâche plus, puis explose (7 %, 50°, 70 / 70). Il explose
    // aussi si quelqu'un le frappe, au bout de 5 secondes, ou s'il vole trop longtemps sans se poser.
    dspec: { f: 74, ia: 68, air: 1, ll: 12, pose: [[0, NM()], [8, NM({ y: 8, t: 20, a2: 60, e2: 40 })], [13, NM({ y: 10, t: 24, x: 6, a2: 50, e2: 0 }), 'o'], [24, NM({ y: 10, t: 24, x: 6, a2: 50, e2: 0 })], [74, NM()]],
      on: (S, F, f) => { if (f !== 13) return; if (S.pr.some(q => q.o === F.port && q.k === 'metro')) { F.af = Math.max(F.af, 40); return; }  // déjà un : raté, un peu d'attente
        spawnProj(S, F, { k: 'metro', dx: 40, dy: -50, vx: 3, vy: -5, g: 0.9, walk: 18, life: 300, r: 18, d: 2, a: 80, b: 0, kg: 0, hs: 50, latch: 40, pierce: 1, ghost: 1, hitme: 1, hitany: 1, hr: 30, boom: { r: 70, d: 7, a: 50, b: 70, kg: 70, all: 1 } }); } },
  } });
// pas de troisième coup de jab : après le deuxième, c'est la rafale (comme Bowser Jr)
delete CHARS[CHARS.length - 1].moves.jab3;
