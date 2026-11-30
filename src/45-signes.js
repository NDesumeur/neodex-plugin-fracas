// Les coups signatures : 3 ou 4 coups par perso qui ne ressemblent qu'à lui (en plus de ses spéciaux).
// Ils gardent leur propre rythme (own : pas remis sur les images de référence de 45-moves.js) ; beaucoup frappent plusieurs fois.
// rap() : un petit coup d'un enchaînement à plusieurs touches (recul fixe et faible, l'adversaire reste dans le coup)
const rap = (s, at, r, d, el, id, o) => hit(s, s, at, r, d, 100, 6, 0, Object.assign({ id, w: 0, hl: 0.5, t: el, ln: 1 }, o || {}));
const raps = (s, e, every, at, r, d, el, o) => { const out = []; let id = 10; for (let f = s; f <= e; f += every) out.push(rap(f, at, r, d, el, id++, o)); return out; };
// une pose qui tourne sur elle-même de r0 à r1 degrés entre les images a et b
const spinTo = (q, a, b, r0, r1) => [[a, Object.assign({}, q, { r: r0 }), 'o'], [b, Object.assign({}, q, { r: r1 }), 'lin']];
const own = (o, air) => Object.assign({ own: 1 }, air ? { air: 1 } : {}, o);
// un coup aérien : on peut agir 13 images après sa dernière zone, comme les autres aériens (45-kit.js)
const aer = o => { const e = Math.max(...o.hits.map(h => h.e)), ia = e + 13; return own(ia < o.f ? Object.assign({ ia }, o) : o, 1); };
const TUCK = { l1: -20, k1: 80, l2: 30, k2: 90 };

const SIG = {
  // Kael : l'escrimeur de l'aube, sur les images de Marth (Smash Ultimate, REF-SSBU.md) : chaque coup sort, touche et finit aux mêmes
  // images ; la pointe de l'épée frappe plus fort que le reste (KAEL_TP : dégâts pointe / reste). Les arcs et le corps suivent les
  // animations de Marth (ultimateframedata.com) : K(S, …) tient la lame à l'angle S (0 en bas, 90 devant, 180 en haut, 270 derrière).
  kael: (C, b, dm) => { const R = C.h * 0.1, TP = KAEL_TP, K = KAEL_K, A = (...a) => Object.assign({}, ...a),
      TK = { l1: 22, k1: 116, l2: 56, k2: 104 },  // en l'air, genoux ramenés sous lui
      GD = P(STYLE.kael.idle(0)),  // chaque coup part de sa garde et y revient
      // Marth frappe bas et large : genoux pliés, fentes profondes, la main libre part devant pour l'équilibre
      ST = { y: 18, l1: -30, k1: 24, l2: 34, k2: 40 },                           // campé, genoux pliés
      WD = { y: 24, l1: -40, k1: 12, l2: 42, k2: 50 },                           // large, après un coup
      LG = { y: 38, l1: -60, k1: 4, l2: 66, k2: 96 },                            // la fente profonde
      CR = { y: 34, l1: -26, k1: 76, l2: 36, k2: 84 },                           // accroupi
      KN = { y: 58, l1: -40, k1: 136, l2: 62, k2: 112 },                         // un genou presque à terre
      PR = { y: 66, l1: -56, k1: 144, l2: 76, k2: 134 },                         // presque couché, l'estoc au ras du sol
      TOE = { y: -8, l1: -12, k1: 8, l2: 14, k2: 6 };                            // sur la pointe des pieds
    // la fin du jab 1 (la lame derrière la hanche, la main libre devant) : le jab 2 en part
    const J1E = K(-72, A({ t: 6, x: 8, A: -40, E: 22, a1: 76, e1: 22 }, WD));
    return {
      // jab : accroupi, la lame à l'horizontale derrière la hanche (3) ; il se redresse et tranche à hauteur d'épaule (5-6) ; la lame
      // file derrière lui en remontant, la main à la poitrine (10), puis retombe derrière la hanche, la main libre tendue devant (18)
      jab: own({ f: 25, nx: 'jab2', nw: 8, pose: [[0, GD], [3, K(-92, A({ t: 6, A: 22, E: 44, a1: 40, e1: 60 }, CR, { y: 26 }))], [5, K(92, A({ t: 8, x: 8, A: 90, E: 2, a1: -60, e1: 30 }, ST)), 'o'],
          [6, K(120, A({ t: 8, x: 8, A: 106, E: 8, a1: -60, e1: 30 }, ST))], [10, K(218, A({ t: 4, x: 8, A: 40, E: 118, a1: 80, e1: 14 }, WD))], [18, J1E], [25, GD]],
        hits: TP(5, 6, R * 0.95, 5 * dm, 3 * dm, 361, 16, 18) }),
      // jab 2 : très bas, la lame pendue devant le genou (2) ; un revers à hauteur d'épaule (4-5) ; la lame passe derrière son dos (8)
      // et finit à l'horizontale derrière la hanche (16)
      jab2: own({ f: 28, pose: [[0, J1E], [2, K(12, A({ t: 14, A: 14, E: 16, a1: 60, e1: 40 }, CR, { y: 38 }))], [4, K(94, A({ t: 10, x: 10, A: 92, E: 2, a1: -40, e1: 30 }, ST, { y: 24 })), 'o'],
          [5, K(122, A({ t: 10, x: 10, A: 108, E: 6, a1: -40, e1: 30 }, ST, { y: 24 }))], [8, K(250, A({ t: 6, x: 10, A: 60, E: 120, a1: 40, e1: 50 }, WD))], [16, K(-88, A({ t: 4, x: 10, A: -50, E: 30, a1: 50, e1: 40 }, WD))], [28, GD]],
        hits: TP(4, 5, R * 1.1, 6 * dm, 4 * dm, 361, 34, 70) }),
      // incliné avant : accroupi, la lame à l'horizontale derrière la hanche (3-5) ; il plonge en fente très basse, la lame part du sol
      // devant lui (8) et remonte jusqu'au ciel (11) ; il reste plongé, la lame dressée puis inclinée vers l'arrière (13-28)
      ftilt: own({ f: 33, pose: [[0, GD], [3, K(-90, A({ t: 8, A: -6, E: 50, a1: 40, e1: 50 }, CR, { y: 24 }))], [5, K(-96, A({ t: 14, x: 2, A: -20, E: 44, a1: 40, e1: 40 }, CR))],
          [7, K(-72, A({ t: 26, x: 10, A: -30, E: 12, a1: 50, e1: 30 }, LG, { y: 30 }))], [8, K(56, A({ t: 36, x: 16, A: 58, E: 2, a1: -40, e1: 30 }, LG)), 'lin'], [9, K(95, A({ t: 34, x: 16, A: 92, E: 3, a1: -60 }, LG)), 'lin'],
          [11, K(166, A({ t: 30, x: 16, A: 150, E: 8, a1: -80, e1: 20 }, LG)), 'o'], [13, K(192, A({ t: 32, x: 16, A: 168, E: 14, a1: -80, e1: 20 }, LG))], [20, K(200, A({ t: 32, x: 16, A: 172, E: 16, a1: -80, e1: 24 }, LG))],
          [28, K(228, A({ t: 30, x: 16, A: 188, E: 22, a1: -70, e1: 30 }, LG))], [33, GD]],
        hits: TP(8, 11, R, 12 * dm, 9 * dm, 361, 30, 90) }),
      // incliné haut : il s'accroupit et le reste : la lame basse devant (4), un arc de devant jusque derrière au-dessus de sa tête
      // (6-8 puis 9-12), et elle finit à l'horizontale derrière son épaule
      utilt: own({ exact: 1, f: 33, pose: [[0, GD], [4, K(40, A({ t: 14, A: 36, E: 10, a1: -30 }, CR))], [6, K(80, A({ t: 12, A: 76, E: 4 }, CR, { y: 38 })), 'lin'], [7, K(130, A({ t: 10, A: 120, E: 6 }, CR, { y: 38 })), 'lin'],
          [9, K(180, A({ t: 6, A: 168, E: 6, a1: -60 }, CR, { y: 38 })), 'lin'], [11, K(236, A({ t: 12, A: 204, E: 22, a1: -20 }, CR, { y: 42 })), 'lin'], [12, K(266, A({ t: 18, A: 206, E: 50, a1: 20 }, CR, { y: 44 })), 'o'],
          [22, K(268, A({ t: 18, A: 204, E: 54, a1: 30 }, CR, { y: 44 }))], [33, GD]],
        hits: TP(6, 8, R, 6 * dm, 5 * dm, 88, 40, 100, { id: 1 }).concat(TP(9, 12, R, 10 * dm, 6 * dm, 88, 40, 108, { id: 1 })) }),
      // incliné bas : presque couché, les genoux sous lui, un estoc à l'horizontale au ras du sol (7-8), la main libre devant
      dtilt: own({ f: 23, pose: [[0, GD], [4, K(84, A({ t: 50, A: 50, E: 50, a1: 96, e1: 10 }, PR))], [7, K(92, A({ t: 56, x: 14, A: 90, E: 2, a1: 100, e1: 8 }, PR)), 'o'], [12, K(91, A({ t: 56, x: 14, A: 89, E: 2, a1: 100, e1: 8 }, PR))], [23, GD]],
        hits: TP(7, 8, R * 0.95, 10 * dm, 7 * dm, 25, 30, 60) }),
      // en courant : il glisse en fente, la lame levée derrière lui (6-10) passe en bas et tranche devant lui (13), jusqu'au ciel (16) ;
      // il finit plongé, la lame dressée devant lui
      dashatk: own({ f: 49, keepv: 1, slide: 1, on: (S, F) => { F.vx *= 0.92; }, pose: [[0, P({ t: 10 })], [6, K(214, A({ t: 20, x: 6, A: 150, E: 50, a1: 40 }, WD))], [10, K(-60, A({ t: 34, x: 10, A: -30, E: 14, a1: 50 }, LG, { y: 30 }))],
          [13, K(70, A({ t: 36, x: 16, A: 66, E: 4, a1: -40 }, LG)), 'lin'], [16, K(166, A({ t: 22, x: 20, A: 152, E: 8, a1: -80 }, LG)), 'o'], [24, K(176, A({ t: 26, x: 20, A: 120, E: 50, a1: -60 }, LG))],
          [36, K(176, A({ t: 20, x: 16, A: 110, E: 60, a1: -50 }, WD))], [49, GD]],
        hits: TP(13, 16, R, 13 * dm, 9.5 * dm, 80, 60, 70) }),
      // smash avant : accroupi, la lame basse derrière lui (la charge, image 3) ; il se relève (5), bondit sur les pointes, les bras
      // ouverts (7), la lame au-dessus de sa tête (9) ; elle s'abat devant lui (10-13) et il plonge en fente très basse, la pointe au sol
      fsmash: own({ f: 51, chg: 3, pose: [[0, GD], [3, K(-84, A({ t: 18, x: -6, A: -56, E: 20, a1: 70, e1: 30 }, CR))], [5, K(-70, A({ t: 4, x: -4, A: -40, E: 16, a1: 60, e1: 30 }, ST))],
          [7, K(240, A({ t: -12, x: -4, A: 200, E: 20, a1: 70, e1: 10 }, TOE, { y: -14 }))], [9, K(200, A({ t: -10, x: -2, A: 180, E: 14, a1: 40, e1: 50 }, TOE))], [10, K(150, A({ t: 8, x: 8, A: 140, E: 6, a1: 0 }, ST)), 'lin'],
          [11, K(96, A({ t: 30, x: 18, A: 96, E: 2, a1: -60 }, LG, { y: 26 })), 'lin'], [13, K(36, A({ t: 46, x: 28, A: 52, E: 0, a1: -90, e1: 10 }, LG, { y: 46 })), 'o'],
          [20, K(26, A({ t: 46, x: 28, A: 44, E: 0, a1: -90, e1: 10 }, LG, { y: 46 }))], [35, K(60, A({ t: 26, x: 20, A: 50, E: 14, a1: -60 }, WD))], [51, GD]],
        hits: TP(10, 13, R * 1.1, 18 * dm, 13 * dm, 361, 34, 100) }),
      // smash haut : penché, accroupi, la lame dressée devant sa poitrine (la charge, image 5) ; il se détend et pique tout droit vers le
      // ciel sur la pointe des pieds (13-17) ; il garde la lame en l'air, puis la ramène devant lui (40)
      usmash: own({ exact: 1, f: 58, chg: 5, pose: [[0, GD], [5, K(176, A({ t: 26, A: 40, E: 120, a1: -40 }, CR))], [11, K(178, A({ t: 28, A: 38, E: 124, a1: -40 }, CR, { y: 40 }))],
          [13, K(180, A({ t: -4, A: 172, E: 4, a1: -60, e1: 20 }, TOE)), 'o'], [25, K(182, A({ t: -2, A: 172, E: 6, a1: -60, e1: 20 }, ST, { y: 8 }))], [40, K(172, A({ t: 8, A: 60, E: 96, a1: -40 }, ST))], [58, GD]],
        hits: [hit(13, 14, ['c'], R * 1.3, 3 * dm, 90, 60, 0, { t: 'l', id: 2, w: 0, dx: 30, dy: 52 })].concat(TP(13, 17, R * 1.2, 17 * dm, 13 * dm, 88, 36, 100)) }),
      // smash bas : la lame croisée derrière lui (4) ; un genou presque à terre, au ras du sol devant (6-7) ; la lame passe sur son dos
      // (17) et balaie derrière lui au ras du sol, plus fort (21-23)
      dsmash: own({ f: 55, chg: 4, pose: [[0, GD], [4, K(230, A({ t: 10, A: 40, E: 120, a1: 40 }, CR))], [6, K(86, A({ t: 34, x: 8, A: 82, E: 2, a1: -90 }, KN)), 'o'], [11, K(84, A({ t: 34, x: 8, A: 80, E: 2, a1: -90 }, KN))],
          [17, K(266, A({ t: 24, A: 160, E: 92, a1: 40 }, KN))], [21, K(-86, A({ t: 20, x: -8, A: -80, E: 2, a1: 90 }, KN)), 'o'], [30, K(-88, A({ t: 20, x: -8, A: -82, E: 2, a1: 90 }, KN))], [55, GD]],
        hits: TP(6, 7, R, 12 * dm, 8 * dm, 30, 32, 92, { id: 1 }).concat(TP(21, 23, R, 17 * dm, 12 * dm, 30, 34, 96, { id: 2, ax: 1 })) }),
      // neutre aérien (Marth) : genoux ramenés haut, bras en croix (3-4, la lame en arrière vers le bas), la lame passe au-dessus de lui et
      // tranche devant (6-7) ; bras en croix à nouveau, la lame levée derrière (10-14) ; puis un tour complet : devant (15-16), derrière (17-18),
      // de nouveau devant (19-21) ; il retombe recroquevillé, les bras ouverts
      nair: (NT => own({ f: 49, ll: 7, pose: [[0, GD], [1, K(-36, A({ t: -2, A: -50, E: 12, a1: 60, e1: 24 }, NT))], [3, K(-58, A({ t: -4, A: -92, E: 6, a1: 84, e1: 10 }, NT))], [4, K(-62, A({ t: -4, A: -96, E: 6, a1: 86, e1: 8 }, NT))],
          [5, K(172, A({ t: 2, A: 150, E: 10, a1: 30, e1: 40 }, NT)), 'lin'], [6, K(104, A({ t: 10, A: 98, E: 4, a1: -40, e1: 30 }, NT)), 'lin'], [7, K(70, A({ t: 14, A: 76, E: 2, a1: -50, e1: 30 }, NT)), 'o'],
          [8, K(38, A({ t: 14, A: 48, E: 6, a1: -40, e1: 34 }, NT))], [10, K(228, A({ t: -6, A: 236, E: 8, a1: 80, e1: 12 }, NT))], [12, K(236, A({ t: -6, A: 240, E: 8, a1: 84, e1: 10 }, NT))],
          [14, K(258, A({ t: -2, A: 250, E: 12, a1: 70, e1: 30 }, NT))], [15, K(104, A({ t: 8, A: 96, E: 4, a1: -30, e1: 30 }, NT)), 'lin'], [16, K(78, A({ t: 10, A: 80, E: 2, a1: -40, e1: 30 }, NT)), 'lin'],
          [17, K(-74, A({ t: 4, A: -70, E: 4, a1: 60, e1: 20 }, NT)), 'lin'], [18, K(-92, A({ t: 2, A: -88, E: 4, a1: 70, e1: 16 }, NT)), 'lin'], [19, K(52, A({ t: 10, A: 50, E: 4, a1: -30, e1: 30 }, NT)), 'lin'],
          [21, K(88, A({ t: 12, A: 86, E: 2, a1: -40, e1: 30 }, NT)), 'o'], [26, K(28, A({ t: 16, A: 34, E: 10, a1: -60, e1: 40 }, NT))], [35, K(44, A({ t: 8, A: 50, E: 8, a1: -80, e1: 20 }, NT))], [49, GD]],
        hits: TP(6, 7, R, 5 * dm, 3.5 * dm, 361, 30, 40, { id: 1 }).concat(TP(15, 21, R, 9.5 * dm, 7 * dm, 361, 32, 90, { id: 2 })) }, 1))({ l1: 62, k1: 124, l2: 86, k2: 118 }),
      // avant aérien : la lame passe de la hanche au-dessus de sa tête, puis tombe en arc devant lui (6-8), genoux ramenés
      fair: own({ f: 37, ll: 10, pose: [[0, GD], [2, K(-66, A({ t: 4, A: -30, E: 30 }, TK))], [5, K(206, A({ t: -12, A: 184, E: 18 }, TK))], [6, K(136, A({ t: 0, A: 130, E: 6 }, TK)), 'lin'],
          [7, K(94, A({ t: 8, A: 94, E: 2 }, TK)), 'lin'], [8, K(46, A({ t: 14, A: 58, E: 0 }, TK)), 'lin'], [11, K(12, A({ t: 16, A: 30, E: 4 }, TK)), 'o'], [18, K(10, A({ t: 14, A: 28, E: 6 }, TK))], [37, GD]],
        hits: TP(6, 8, R, 11.5 * dm, 8 * dm, 361, 30, 92) }, 1),
      // arrière aérien : la lame dressée devant son visage, il se retourne (image 5, turn) et tranche en remontant, du bas jusqu'au-dessus
      // de lui (7-11) ; il reste tourné ensuite, comme Marth
      bair: own({ f: 39, ll: 10, turn: 5, pose: [[0, GD], [3, K(166, A({ t: -4, A: 96, E: 64 }, TK))], [5, K(-4, A({ t: 8, A: 4, E: 16 }, TK))], [7, K(50, A({ t: 10, A: 52, E: 2 }, TK)), 'lin'],
          [9, K(96, A({ t: 6, A: 94, E: 4 }, TK)), 'lin'], [11, K(142, A({ t: 0, A: 136, E: 8 }, TK)), 'o'], [17, K(166, A({ t: -4, A: 156, E: 12 }, TK))], [39, GD]],
        hits: TP(7, 11, R, 12.5 * dm, 9 * dm, 361, 30, 98) }, 1),
      // haut aérien : un arc au-dessus de sa tête, de devant vers derrière (5-9)
      uair: own({ f: 45, ll: 8, pose: [[0, GD], [3, K(76, A({ A: 72, E: 6 }, TK))], [5, K(116, A({ A: 110, E: 6 }, TK)), 'lin'], [9, K(238, A({ t: -8, A: 212, E: 20 }, TK)), 'lin'], [11, K(262, A({ t: -10, A: 224, E: 26 }, TK)), 'o'], [45, GD]],
        hits: TP(5, 9, R, 13 * dm, 9.5 * dm, 85, 34, 100) }, 1),
      // bas aérien : la lame levée derrière lui passe sous ses pieds, de derrière vers devant (9-13) ; tout droit en dessous (11),
      // la pointe envoie vers le bas
      dair: own({ f: 59, ll: 14, pose: [[0, GD], [5, K(-170, A({ t: -8, A: -150, E: 16 }, TK))], [8, K(-160, A({ t: -6, A: -140, E: 14 }, TK))], [9, K(-88, A({ t: 4, A: -80, E: 6 }, TK)), 'lin'], [10, K(-44, A({ t: 8, A: -40, E: 4 }, TK)), 'lin'],
          [11, K(0, A({ t: 10, A: 2, E: 2 }, TK)), 'lin'], [12, K(40, A({ t: 8, A: 40, E: 2 }, TK)), 'lin'], [13, K(62, A({ t: 6, A: 60, E: 2 }, TK)), 'o'], [20, K(80, A({ t: 4, A: 76, E: 4 }, TK))], [59, GD]],
        hits: [hit(11, 11, ['tip'], R * 1.15, 15 * dm, 270, 30, 84, { t: 'l', id: 1 })].concat(TP(9, 13, R, 14 * dm, 12 * dm, 361, 30, 84, { id: 1 })) }, 1),
    }; },
  // Lyse : la ninja du vent, sur les images de Sheik (Smash Ultimate, ultimateframedata.com) : chaque coup sort, touche et finit aux
  // mêmes images, avec les dégâts de Sheik. La dague dans la main de devant, les coups de pied comme Sheik ; au sol, le pied d'appui
  // reste posé (le genou ne passe jamais sous le sol), en l'air les genoux sont ramenés.
  lyse: (C, b, dm) => { const R = C.h * 0.1, BL = ['tip', 'mid'], BW = ['tip', 'mid', 'w2'], FT = ['f2', 'k2'], BK = ['f1', 'k1'], A = (...a) => Object.assign({}, ...a);
    const GD = P(STYLE.lyse.idle(0)), V = { t: 'v' }, v = o => A(V, o),
      ARM = { a1: -28, e1: 92, a2: 82, e2: 22, w: -6 },                    // les bras de la garde
      ST = { y: 26, l1: -34, k1: 12, l2: 34, k2: 16 },                     // la garde basse
      LG = { y: 36, l1: -52, k1: 4, l2: 58, k2: 66 },                      // la fente, le genou de devant plié
      KS = { y: 6, l1: -8, k1: 6 },                                        // debout sur la jambe de derrière (coups de pied)
      CR = { y: 44, l1: 40, k1: 120, l2: 64, k2: 0 },                      // accroupie, la jambe de devant tendue au ras du sol
      CB = { y: 44, l1: -64, k1: 0, l2: 40, k2: 120 },                     // accroupie, la jambe de derrière tendue au ras du sol
      LW = { y: 40, l1: 30, k1: 110, l2: 50, k2: 70 },                     // ramassée
      TK = { l1: 22, k1: 116, l2: 56, k2: 104 },                           // en l'air, genoux ramenés
      AG = P(A(ARM, TK, { t: 14 }));                                       // la garde en l'air
    const J1 = P(A({ t: 30, x: 8, a2: 70, e2: 0, w: 0, a1: -60, e1: 40 }, ST, { y: 30 }));
    const s1 = P(A({ t: 28, x: 10, a2: 72, e2: 0, w: 0, a1: -50, e1: 50 }, ST, { y: 30 })), s2 = P(A({ t: 26, x: 10, a2: 36, e2: 30, w: 10, a1: -30, e1: 70 }, ST, { y: 30 }));
    return {
      // jab 1 : la dague part de l'épaule et tranche devant (2) ; jab 2 : un revers qui remonte (3) ; puis la rafale, et le coup final
      jab: own({ exact: 1, f: 17, nx: 'jab2', nw: 4, pose: [[0, GD], [1, P(A({ t: 18, a2: 150, e2: 70, w: -20, a1: -40, e1: 80 }, ST))], [2, J1, 'o'], [5, J1], [17, GD]],
        hits: [hit(2, 2, BW, R * 0.95, 2, 361, 15, 20, V)] }),
      jab2: own({ exact: 1, f: 17, nx: 'jabr', nw: 5, pose: [[0, J1], [2, P(A({ t: 24, x: 8, a2: 20, e2: 30, w: 20, a1: 40, e1: 60 }, ST, { y: 30 }))],
          [3, P(A({ t: 26, x: 10, a2: 110, e2: 10, w: 10, a1: -50, e1: 40 }, ST, { y: 32 })), 'o'], [6, P(A({ t: 26, x: 10, a2: 114, e2: 14, w: 10, a1: -50, e1: 40 }, ST, { y: 32 }))], [17, GD]],
        hits: [hit(3, 3, BW, R, 1.6, 361, 15, 20, V)] }),
      jabr: Object.assign({}, b.jabr, { exact: 1, pose: [[0, s2], [2, s1, 'o'], [4, s1], [6, s2, 'o'], [8, s2]] }),
      jabf: own({ exact: 1, f: 35, pose: [[0, s2], [3, P(A({ t: 10, a2: 20, e2: 30, w: 30, a1: 30, e1: 60 }, ST, { y: 34 }))], [5, P(A({ t: 34, x: 18, a2: 100, e2: 0, w: 0, a1: -70, e1: 20 }, LG)), 'o'],
          [12, P(A({ t: 34, x: 18, a2: 104, e2: 4, w: 0, a1: -70, e1: 20 }, LG))], [35, GD]],
        hits: [hit(5, 6, BL, R * 1.1, 2, 361, 42, 110, V)] }),
      // les inclinés de Sheik : un coup de pied vif devant qui enchaîne sur lui-même (5-8), un coup de pied tout droit vers le haut
      // qui touche deux fois (5-8 puis 16-23), et un balayage au ras du sol qui soulève (5-6)
      ftilt: own({ exact: 1, f: 24, pose: [[0, GD], [3, P(A({ t: -10, l2: 60, k2: 90, a1: -30, a2: 40, e2: 50 }, KS))], [5, P(A({ t: -22, l2: 112, k2: 0, a1: -40, e1: 30, a2: 20, e2: 40, w: 0 }, KS)), 'o'],
          [9, P(A({ t: -22, l2: 110, k2: 4, a1: -40, e1: 30, a2: 20, e2: 40, w: 0 }, KS))], [24, GD]],
        hits: [hit(5, 8, FT, R * 0.95, 3, 75, 55, 40, V)] }),
      utilt: own({ exact: 1, f: 32, pose: [[0, GD], [3, P(A({ t: -6, l2: 90, k2: 70, a1: -30, a2: 30 }, KS))], [5, P(A({ t: -16, l2: 124, k2: 0, a1: -40, a2: 30, e2: 40, w: 0 }, KS)), 'lin'],
          [8, P(A({ t: -26, l2: 172, k2: 0, a1: -40, a2: 30, e2: 40, w: 0 }, KS)), 'o'], [23, P(A({ t: -26, l2: 170, k2: 4, a1: -40, a2: 30, e2: 40, w: 0 }, KS))], [32, GD]],
        hits: [hit(5, 8, FT, R, 3, 92, 40, 30, v({ id: 1 })), hit(16, 23, FT, R * 1.05, 4, 90, 60, 70, v({ id: 2 }))] }),
      dtilt: own({ exact: 1, f: 26, pose: [[0, GD], [3, P(A({ t: 14, a1: -20, e1: 60, a2: 50, e2: 40, w: 0 }, CR, { l2: 30, k2: 60 }))], [5, P(A({ t: 6, x: 4, a1: -60, e1: 30, a2: 40, e2: 30, w: 0 }, CR)), 'o'],
          [10, P(A({ t: 6, x: 4, a1: -60, e1: 30, a2: 40, e2: 30, w: 0 }, CR))], [26, GD]],
        hits: [hit(5, 6, FT, R * 0.95, 4.5, 80, 50, 40, V)] }),
      // attaque en course : un bond, la dague tendue devant (5-6, puis plus faible 7-8)
      dashatk: Object.assign({}, b.dashatk, own({ exact: 1, f: 34, pose: [[0, P(A({ t: 36, a2: 150, e2: 40, w: -10, a1: -50, e1: 60 }, ST))], [3, P(A({ t: 30, a2: 170, e2: 20, w: 0, a1: -60, e1: 40 }, ST, { y: 30 }))],
          [5, P(A({ t: 36, x: 20, a2: 66, e2: 0, w: 0, a1: -80, e1: 20 }, LG)), 'o'], [8, P(A({ t: 36, x: 20, a2: 60, e2: 4, w: 0, a1: -80, e1: 20 }, LG))], [20, P(A({ t: 30, x: 14, a2: 50, e2: 20, w: 0, a1: -60, e1: 40 }, LG, { y: 32 }))], [34, GD]],
        hits: [hit(5, 6, BW, R * 1.1, 7, 65, 50, 62, v({ id: 1 })), hit(7, 8, BW, R, 5, 65, 40, 55, v({ id: 1 }))] })),
      // smash avant : deux coups de pied devant, le genou armé puis la jambe qui claque (12, puis plus haut 20-21) ; charge à l'image 3
      fsmash: own({ exact: 1, f: 44, chg: 3, pose: [[0, GD], [3, P(A({ t: 4, x: -6, a2: 140, e2: 60, w: -10, a1: -60, e1: 60 }, ST, { y: 30, l1: -40, l2: 26 }))],
          [10, P(A({ t: -6, a2: 120, e2: 60, a1: -70, e1: 50, w: -10 }, KS, { l2: 70, k2: 110 }))], [12, P(A({ t: -18, a2: 110, e2: 50, a1: -60, e1: 40, w: -10 }, KS, { l2: 96, k2: 0 })), 'o'],
          [15, P(A({ t: -8, a2: 116, e2: 56, a1: -64, e1: 46, w: -10 }, KS, { l2: 74, k2: 100 }))], [18, P(A({ t: -14, a2: 120, e2: 50, a1: -60, e1: 40, w: -10 }, KS, { l2: 96, k2: 120 }))],
          [20, P(A({ t: -26, a2: 120, e2: 40, a1: -50, e1: 30, w: -10 }, KS, { l2: 116, k2: 0 })), 'o'], [25, P(A({ t: -24, a2: 120, e2: 40, a1: -50, e1: 30, w: -10 }, KS, { l2: 112, k2: 6 }))],
          [36, P(A({ t: 10 }, ARM, ST))], [44, GD]],
        hits: [hit(12, 12, FT, R * 1.05, 5, 100, 6, 0, v({ id: 1, w: 0, hl: 0.5, ln: 1 })), hit(20, 21, FT, R * 1.1, 8, 361, 50, 108, v({ id: 2 }))] }),
      // smash haut : ramassée (charge à l'image 6), les bras intangibles de 8 à 15, elle jaillit sur la pointe des pieds, les deux mains au ciel (11, puis 14-15)
      usmash: own({ exact: 1, f: 52, chg: 6, intArm: [8, 15], pose: [[0, GD], [6, P(A({ t: 20, a2: -10, e2: 20, a1: -20, e1: 20, w: 0 }, { y: 40, l1: -30, k1: 60, l2: 40, k2: 70 }))],
          [9, P(A({ t: 4, a2: 100, e2: 30, a1: 60, e1: 40, w: 0 }, { y: 20, l1: -24, k1: 30, l2: 28, k2: 30 }))], [11, P(A({ t: 6, x: 8, a2: 112, e2: 0, a1: 104, e1: 4, w: 40 }, { y: 6, l1: -14, k1: 6, l2: 16, k2: 6 })), 'o'], [13, P(A({ t: -6, a2: 178, e2: 0, a1: 172, e1: 0, w: 0 }, { y: 2, l1: -12, k1: 4, l2: 12, k2: 4 })), 'o'],
          [15, P(A({ t: -8, a2: 184, e2: 4, a1: 176, e1: 4, w: 0 }, { y: 2, l1: -12, k1: 4, l2: 12, k2: 4 }))], [30, P(A({ t: 10, a2: 120, e2: 40, a1: 100, e1: 40, w: 0 }, ST))], [52, GD]],
        hits: [hit(11, 11, ['w2', 'w1', 'tip'], R * 1.25, 15, 88, 38, 92, v({ id: 1 })), hit(14, 15, ['w2', 'w1', 'tip'], R * 1.1, 11, 88, 34, 88, v({ id: 1 }))] }),
      // smash bas : accroupie, un balayage devant (8-9), puis elle pivote et fauche derrière (15-16) ; charge à l'image 1
      dsmash: own({ exact: 1, f: 48, chg: 1, pose: [[0, GD], [1, P(A({ t: 16, a2: 60, e2: 30, a1: -40, e1: 50, w: 0 }, LW))], [6, P(A({ t: 10, a2: 40, e2: 20, a1: -60, e1: 30, w: 0 }, LW, { l2: 60, k2: 60 }))],
          [8, P(A({ t: 4, x: 4, a2: 30, e2: 20, a1: -70, e1: 20, w: 0 }, CR)), 'o'], [9, P(A({ t: 4, x: 4, a2: 30, e2: 20, a1: -70, e1: 20, w: 0 }, CR))], [12, P(A({ t: 10, a2: 50, e2: 30, a1: -40, e1: 40, w: 0 }, LW))],
          [15, P(A({ t: 30, x: -4, a2: 80, e2: 20, a1: -40, e1: 30, w: 0 }, CB)), 'o'], [16, P(A({ t: 30, x: -4, a2: 80, e2: 20, a1: -40, e1: 30, w: 0 }, CB))], [30, P(A({ t: 10, a2: 50, e2: 30, a1: -40, e1: 40, w: 0 }, LW, { y: 36 }))], [48, GD]],
        hits: [hit(8, 9, FT, R * 1.1, 4, 361, 55, 90, v({ id: 1 })), hit(15, 16, BK, R * 1.1, 6, 361, 62, 110, v({ id: 2 }))] }),
      // neutre aérien (Sheik) : un coup de pied tendu en tournant, net au début (3-6), plus faible ensuite (7-30) ; moins fort qu'avant (retour de Nolan)
      nair: own({ exact: 1, f: 49, ll: 6, pose: [[0, AG], [2, P({ t: -6, l2: 70, k2: 60, l1: -20, k1: 90, a1: -60, a2: -40, e2: 30, w: 0 })],
          [3, P({ t: -14, l2: 96, k2: 0, l1: -20, k1: 100, a1: -70, e1: 20, a2: -50, e2: 30, w: 0, r: 0 }), 'o'], [12, P({ t: -14, l2: 96, k2: 0, l1: -20, k1: 100, a1: -70, e1: 20, a2: -50, e2: 30, w: 0, r: -360 }), 'lin'],
          [30, P({ t: -14, l2: 92, k2: 6, l1: -20, k1: 100, a1: -70, e1: 20, a2: -50, e2: 30, w: 0, r: -360 })], [49, Object.assign({}, AG, { r: -360 })]],
        hits: [hit(3, 6, FT, R * 1.05, 6, 361, 30, 100, v({ id: 1 })), hit(7, 30, FT, R * 0.95, 4, 361, 20, 80, v({ id: 1 }))] }, 1),
      // avant aérien : la main armée au-dessus de la tête s'abat devant en arc (5-7), le bout de la dague plus fort
      fair: aer({ exact: 1, f: 34, ll: 5, pose: [[0, AG], [3, P(A({ t: -10, a2: 196, e2: 20, w: 10, a1: -60, e1: 40 }, TK))], [5, P(A({ t: 16, a2: 120, e2: 0, w: 0, a1: -70, e1: 30 }, TK)), 'o'],
          [7, P(A({ t: 26, a2: 40, e2: 0, w: 0, a1: -60, e1: 30 }, TK)), 'lin'], [12, P(A({ t: 22, a2: 30, e2: 20, w: 0, a1: -50, e1: 40 }, TK))], [34, AG]],
        hits: [hit(5, 7, ['tip'], R * 1.05, 4.5, 50, 32, 88, v({ id: 1 })), hit(5, 7, ['mid', 'w2'], R, 3.8, 50, 30, 84, v({ id: 1 }))] }),
      // arrière aérien (retour de Nolan) : un coup de pied arrière très vif (3-5), peu de dégâts et peu de recul, pour enchaîner
      bair: aer({ exact: 1, f: 26, ll: 5, pose: [[0, AG], [2, P(A({ t: 30, h: 10, a2: 40, e2: 60, a1: 20, e1: 60 }, { l1: 30, k1: 130, l2: 60, k2: 110 }))],
          [3, P(A({ t: 40, h: 14, a2: 60, e2: 30, a1: -10, e1: 40, w: 0 }, { l1: -100, k1: 0, l2: 50, k2: 100 })), 'o'], [6, P(A({ t: 38, h: 14, a2: 60, e2: 30, a1: -10, e1: 40, w: 0 }, { l1: -96, k1: 6, l2: 50, k2: 100 }))],
          [14, P(A({ t: 20 }, ARM, TK))], [26, AG]],
        hits: [hit(3, 5, BK, R * 1.05, 4, 45, 34, 30, v({ id: 1, ax: 1 }))] }),  // ax : vers l'arrière, là où il touche
      // haut aérien : penchée en arrière, les jambes battent en ciseaux au-dessus d'elle (4, 8, 12) puis un dernier coup les deux pieds au ciel (23-24)
      uair: aer({ exact: 1, f: 43, ll: 13, pose: [[0, AG], [3, P(A({ t: -30, a2: 60, e2: 40, a1: -40, e1: 60 }, { l1: 40, k1: 100, l2: 150, k2: 20 }))],
          [4, P(A({ t: -36, a2: 60, e2: 40, a1: -40, e1: 60 }, { l1: 60, k1: 80, l2: 176, k2: 0 })), 'o'], [8, P(A({ t: -36, a2: 60, e2: 40, a1: -40, e1: 60 }, { l1: 170, k1: 0, l2: 90, k2: 90 }))],
          [12, P(A({ t: -36, a2: 60, e2: 40, a1: -40, e1: 60 }, { l1: 70, k1: 90, l2: 176, k2: 0 }))], [16, P(A({ t: -36, a2: 60, e2: 40, a1: -40, e1: 60 }, { l1: 166, k1: 4, l2: 172, k2: 2 }))],
          [21, P(A({ t: -30, a2: 50, e2: 50, a1: -30, e1: 60 }, { l1: 70, k1: 110, l2: 100, k2: 120 }))], [23, P(A({ t: -40, a2: 70, e2: 30, a1: -50, e1: 50 }, { l1: 150, k1: 10, l2: 182, k2: 0 })), 'o'],
          [28, P(A({ t: -38, a2: 70, e2: 30, a1: -50, e1: 50 }, { l1: 146, k1: 14, l2: 178, k2: 4 }))], [43, AG]],
        hits: raps(4, 12, 4, ['f2', 'f1'], R * 1.05, 1, 'v').concat([hit(23, 24, ['f2', 'k2', 'f1'], R * 1.15, 4, 85, 55, 130, v({ id: 20 }))]) }),
      // bas aérien (retour de Nolan : plus vif, il enfonce) : un court arrêt en l'air, elle se ramasse, puis plonge en biais le pied en
      // avant (9-12, il enfonce fort) ; plus faible ensuite (13-25)
      // posée pendant la plongée : un coup au ras du sol (1-2), comme Sheik, puis la retombée
      dair: aer({ exact: 1, f: 44, ll: 18, land: (S, F, C) => { if (F.af >= 9 && F.af <= 25) { startMove(S, F, 'dairl'); return; }
          F.ll = F.af < 8 || F.af > 31 ? 3 : 18; if (C.alc && F.m.con) F.ll = Math.max(3, Math.ceil(F.ll / 2)); setAct(F, 'land'); },
        on: (S, F, f) => { if (F.gnd >= 0) return; if (f < 9) { F.vy = Math.min(F.vy, 2); F.vx *= 0.9; } else if (f <= 25) { F.vy = 24; F.vx = F.face * 7; } },
        pose: [[0, AG], [4, P(A({ t: -20, a2: 150, e2: 40, a1: 120, e1: 40, w: 0 }, { l1: 30, k1: 120, l2: 70, k2: 130 }))], [8, P(A({ t: -30, a2: 160, e2: 30, a1: 130, e1: 30, w: 0 }, { l1: 20, k1: 120, l2: 80, k2: 140 }))],
          [9, P(A({ t: -30, h: 10, a2: 160, e2: 20, a1: 140, e1: 20, w: 0 }, { l1: 10, k1: 60, l2: 40, k2: 0 })), 'o'], [25, P(A({ t: -30, h: 10, a2: 164, e2: 20, a1: 144, e1: 20, w: 0 }, { l1: 10, k1: 64, l2: 38, k2: 2 }))],
          [33, P(A({ t: 4 }, ARM, TK))], [44, AG]],
        hits: [hit(9, 12, FT, R * 1.15, 10, 270, 45, 95, v({ id: 1 })), hit(13, 25, FT, R, 2, 70, 30, 40, v({ id: 1 }))] }),
      dairl: own({ exact: 1, f: 22, pose: [[0, P(A({ t: 30, a2: 120, e2: 30, a1: 100, e1: 30, w: 0 }, LW))], [2, P(A({ t: 24, a2: 60, e2: 20, a1: -40, e1: 40, w: 0 }, LW)), 'o'], [22, GD]],
        hits: [hit(1, 2, ['f2', 'k2', 'f1', 'k1'], R * 1.2, 4, 45, 60, 50, V)] }) };
  },
  // Gorrok : le golem des cimes, sur les images de Ganondorf (Smash Ultimate, ultimateframedata.com) : chaque coup sort, touche et finit
  // aux mêmes images, avec les dégâts de Ganondorf. Là où Ganondorf a son épée (les smashs), Gorrok frappe des deux poings. Au sol, le pied
  // d'appui reste posé ; en l'air, les genoux sont ramenés.
  gorrok: (C, b, dm) => { const R = C.h * 0.1, FS = ['w2', 'e2'], BF = ['w2', 'w1'], FT = ['f2', 'k2'], A = (...a) => Object.assign({}, ...a);
    const GD = P(STYLE.gorrok.idle(0)),
      ST = { y: 14, l1: -24, k1: 14, l2: 26, k2: 18 },                     // debout, lourd
      WD = { y: 30, l1: -40, k1: 10, l2: 46, k2: 50 },                     // campé large
      LG = { y: 36, l1: -52, k1: 4, l2: 60, k2: 70 },                      // la fente
      KS = { y: 6, l1: -10, k1: 8 },                                       // sur la jambe de derrière (coups de pied)
      CR = { y: 40, l1: 45, k1: 120, l2: 57, k2: 0 },                      // accroupi, la jambe de devant tendue au ras du sol
      TK = { l1: 20, k1: 100, l2: 50, k2: 96 },                            // en l'air, genoux ramenés
      AG = P(A({ t: 16, a1: 12, e1: 20, a2: 22, e2: 24 }, TK)),            // la garde en l'air
      B1 = { a1: 12, e1: 20 }, B2 = { a2: 22, e2: 24 };                    // le bras de derrière, celui de devant, au repos
    const HUP = P(A({ t: -16, a1: 190, e1: 10, a2: 186, e2: 10 }, WD, { y: 22 }));  // les deux poings levés au-dessus de la tête
    return {
      // jab (Ganondorf) : le bras de devant ramené contre la poitrine, puis un revers du poing devant, à hauteur d'épaule, en avançant
      // d'un pas (7-8) ; l'autre bras ne bouge pas
      jab: own({ exact: 1, f: 26, nx: '', pose: [[0, GD], [4, P(A({ t: 10, a2: 150, e2: 120 }, B1, ST))], [7, P(A({ t: 26, x: 10, a2: 84, e2: 0 }, B1, LG)), 'o'],
          [12, P(A({ t: 24, x: 10, a2: 88, e2: 6 }, B1, LG))], [26, GD]],
        hits: [hit(7, 8, FS, R * 1.1, 11, 361, 40, 70)] }),
      // avant incliné (Ganondorf) : un coup de pied tendu devant à hauteur de hanche, le buste en arrière, les bras restent le long du corps
      // (10-12), le pied plus fort que le genou
      ftilt: own({ exact: 1, f: 39, pose: [[0, GD], [6, P(A({ t: 6 }, B1, B2, KS, { l2: 70, k2: 110 }))], [10, P(A({ t: -14 }, B1, B2, KS, { l2: 96, k2: 0 })), 'o'],
          [16, P(A({ t: -14 }, B1, B2, KS, { l2: 94, k2: 4 }))], [39, GD]],
        hits: [hit(10, 12, ['f2'], R * 1.1, 14, 361, 30, 92, { id: 1 }), hit(10, 12, ['k2'], R, 13, 361, 30, 90, { id: 1 })] }),
      // haut incliné (le coup de pied volcan de Ganondorf) : les poings serrés le long du corps, il lève la jambe tendue très lentement
      // devant lui, puis la détend vers le ciel dans une explosion (60-61, plus faible 62-63)
      utilt: own({ exact: 1, f: 95, pose: [[0, GD], [6, P(A({ t: 8 }, B1, B2, KS, { l2: 20, k2: 10 }))], [30, P(A({ t: 2 }, B1, B2, KS, { l2: 80, k2: 0 }))],
          [56, P(A({ t: -6 }, B1, B2, KS, { l2: 120, k2: 0 }))], [60, P(A({ t: -14 }, B1, B2, KS, { l2: 140, k2: 0 })), 'o'], [62, P(A({ t: -22 }, B1, B2, KS, { l2: 170, k2: 0 }))],
          [72, P(A({ t: -20 }, B1, B2, KS, { l2: 166, k2: 4 }))], [95, GD]],
        on: (S, F, f) => { if (f === 60) evt(S, { t: 'quake', x: F.x + F.face * 40, y: F.y - C.h * 1.1 }); },
        hits: [hit(60, 61, FT, R * 1.5, 24, 80, 30, 88, { id: 1 }), hit(62, 63, FT, R * 1.3, 13, 80, 30, 80, { id: 1 })] }),
      // bas incliné (Ganondorf) : accroupi, la jambe de devant part au ras du sol (10-12), les bras restent près du corps
      dtilt: own({ exact: 1, f: 35, pose: [[0, GD], [6, P(A({ t: 20 }, B1, B2, CR, { l2: 30, k2: 70 }))], [10, P(A({ t: 12, x: 6 }, B1, B2, CR)), 'o'],
          [16, P(A({ t: 12, x: 6 }, B1, B2, CR))], [35, GD]],
        hits: [hit(10, 12, FT, R * 1.1, 14, 30, 50, 70)] }),
      // attaque en course (Ganondorf) : une charge de l'épaule, penché en avant, le bras de devant collé au corps (10-12 net, 13-19 plus faible)
      dashatk: Object.assign({}, b.dashatk, own({ exact: 1, f: 37, pose: [[0, P(A({ t: 30 }, B1, B2, ST))], [7, P(A({ t: 16, x: -6, a2: 10, e2: 60 }, B1, WD))],
          [10, P(A({ t: 44, x: 18, a2: 0, e2: 30 }, B1, LG)), 'o'], [19, P(A({ t: 42, x: 18, a2: 2, e2: 32 }, B1, LG))], [37, GD]],
        hits: [hit(10, 12, ['c', 'e2'], R * 1.35, 15, 40, 50, 80, { id: 1 }), hit(13, 19, ['c', 'e2'], R * 1.2, 11, 40, 40, 70, { id: 1 })] })),
      // les smashs de Donkey Kong, à deux bras :
      // smash avant : les deux bras armés loin derrière (charge à l'image 14), puis lancés devant pour frapper des deux mains jointes
      // (22-23) ; les bras et la tête ne peuvent pas être touchés de 20 à 26, il encaisse pendant l'élan
      fsmash: own({ exact: 1, f: 54, chg: 14, arm: [3, 19], intArm: [20, 26], intHead: [20, 26], pose: [[0, GD], [14, P(A({ t: -10, x: -10, a1: -60, e1: 20, a2: -50, e2: 20 }, WD))],
          [20, P(A({ t: 0, x: -6, a1: -40, e1: 10, a2: -30, e2: 10 }, WD))], [22, P(A({ t: 36, x: 22, a1: 78, e1: 4, a2: 84, e2: 4 }, LG)), 'o'], [30, P(A({ t: 36, x: 22, a1: 76, e1: 8, a2: 82, e2: 8 }, LG))], [54, GD]],
        on: (S, F, f) => { if (f === 22) evt(S, { t: 'thud', x: F.x + F.face * C.h * 0.5, y: F.y - C.h * 0.4 }); },
        hits: [hit(22, 23, ['w2', 'w1'], R * 1.4, 22, 361, 38, 94, { id: 1 }), hit(22, 23, ['e2', 'e1'], R * 1.2, 21, 361, 36, 92, { id: 1 })] }),
      // smash haut : ramassé, les bras écartés vers le bas (charge à l'image 6), il se dresse, les bras remontent devant lui et frappent des deux
      // mains au-dessus de sa tête (14-15) ; les bras et la tête ne peuvent pas être touchés de 12 à 15
      usmash: own({ exact: 1, f: 49, chg: 6, arm: [2, 11], intArm: [12, 15], intHead: [12, 15], pose: [[0, GD], [6, P(A({ t: 24, a1: -40, e1: 10, a2: 50, e2: 10 }, WD, { y: 40 }))],
          [12, P(A({ t: 16, a1: 20, e1: 10, a2: 30, e2: 10 }, WD, { y: 30 }))], [14, P(A({ t: 10, a1: 60, e1: 4, a2: 66, e2: 4 }, ST)), 'o'], [15, P(A({ t: -6, a1: 176, e1: 4, a2: 180, e2: 4 }, ST, { y: 6 })), 'lin'], [22, P(A({ t: -6, a1: 178, e1: 6, a2: 182, e2: 6 }, ST, { y: 6 }))], [49, GD]],
        hits: [hit(14, 15, ['w2', 'w1', 'e2', 'e1'], R * 1.4, 19, 88, 34, 92)] }),
      // smash bas : les bras levés (charge à l'image 2), puis les deux poings écrasés au sol, un devant, un derrière (11-12, puis 13-14
      // plus fort) ; les bras ne peuvent pas être touchés de 11 à 14
      dsmash: own({ exact: 1, f: 55, chg: 2, intArm: [11, 14], pose: [[0, GD], [2, P(A({ t: 4, a1: 150, e1: 30, a2: 160, e2: 30 }, WD, { y: 20 }))],
          [11, P(A({ t: 20, a1: -60, e1: 4, a2: 56, e2: 4 }, WD, { y: 40 })), 'o'], [20, P(A({ t: 20, a1: -60, e1: 6, a2: 56, e2: 6 }, WD, { y: 40 }))], [55, GD]],
        on: (S, F, f) => { if (f === 11) for (const d of [1, -1]) evt(S, { t: 'thud', x: F.x + F.face * d * C.h * 0.35, y: F.y }); },
        hits: [hit(11, 12, ['w2'], R * 1.3, 17, 32, 40, 90, { id: 1, ax: 1 }), hit(11, 12, ['w1'], R * 1.3, 17, 32, 40, 90, { id: 2, ax: 1 }),
          hit(13, 14, ['w2', 'e2'], R * 1.2, 18, 32, 42, 92, { id: 1, ax: 1 }), hit(13, 14, ['w1', 'e1'], R * 1.2, 18, 32, 42, 92, { id: 2, ax: 1 })] }),
      // neutre aérien (Ganondorf) : deux coups de pied, le pied de devant (7-8 net, 9-12 plus faible) puis l'autre, plus haut et plus fort
      // (17-18 net, 19-26) ; en descendant vite après le premier, il touche le sol avant le second (qui ne sort pas) ; ac : sans retombée
      // s'il se pose avant l'image 4 ou dès la 37
      nair: own({ exact: 1, f: 40, ll: 10, ac: [4, 37], pose: [[0, AG], [4, P({ t: -4, l2: 40, k2: 100, l1: -10, k1: 90, a1: -40, e1: 60, a2: 40, e2: 60 })],
          [7, P({ t: -14, l2: 94, k2: 0, l1: -20, k1: 100, a1: -60, e1: 30, a2: -30, e2: 40 }), 'o'], [12, P({ t: -14, l2: 90, k2: 6, l1: -20, k1: 100, a1: -60, e1: 30, a2: -30, e2: 40 })],
          [14, P({ t: -6, l2: 30, k2: 100, l1: -10, k1: 100, a1: -40, e1: 60, a2: 30, e2: 60 })], [17, P({ t: -20, l1: 104, k1: 0, l2: -30, k2: 80, a1: -60, e1: 30, a2: -40, e2: 40 }), 'o'],
          [26, P({ t: -20, l1: 100, k1: 6, l2: -30, k2: 80, a1: -60, e1: 30, a2: -40, e2: 40 })], [40, AG]],
        hits: [hit(7, 8, ['f2', 'k2'], R * 1.1, 7, 361, 30, 60, { id: 1 }), hit(9, 12, ['f2', 'k2'], R, 5.25, 361, 20, 50, { id: 1 }),
          hit(17, 18, ['f1', 'k1'], R * 1.15, 12, 361, 30, 98, { id: 2 }), hit(19, 26, ['f1', 'k1'], R * 1.05, 9.5, 361, 26, 90, { id: 2 })] }, 1),
      // avant aérien (Ganondorf) : le poing de devant levé au-dessus de la tête, puis abattu devant lui en arc (14-19), le bout plus fort ;
      // l'autre bras ne bouge pas
      fair: aer({ exact: 1, f: 44, ll: 13, pose: [[0, AG], [10, P(A({ t: -16, a2: 200, e2: 10 }, B1, TK))], [14, P(A({ t: 20, a2: 100, e2: 0 }, B1, TK)), 'o'],
          [19, P(A({ t: 28, a2: 40, e2: 4 }, B1, TK)), 'lin'], [28, P(A({ t: 24, a2: 36, e2: 10 }, B1, TK))], [44, AG]],
        hits: [hit(14, 19, ['w2'], R * 1.35, 18, 361, 32, 90, { id: 1 }), hit(14, 19, ['e2'], R * 1.15, 17, 361, 30, 88, { id: 1 })] }),
      // arrière aérien (Ganondorf, relevé image par image sur le gif d'ultimateframedata) : il ne se retourne pas. Ramassé, les deux
      // poings devant la poitrine (1-5), il arme le bras de derrière en travers (7), puis penche tout le buste vers l'arrière et lance un revers,
      // le bras de derrière tendu à l'horizontale derrière lui, la jambe de devant tendue devant pour l'équilibre (10 net, 11-12) ; il tient
      // la pose jusqu'à 25 puis se ramasse. ax : l'adversaire part du côté où il est touché (derrière)
      bair: own({ exact: 1, f: 35, ll: 11, pose: [[0, AG], [4, P({ t: 0, a1: 110, e1: 100, a2: 120, e2: 100, l1: 40, k1: 110, l2: 60, k2: 110 })],
          [7, P({ t: -10, a1: 40, e1: 120, a2: 100, e2: 110, l1: 20, k1: 100, l2: 60, k2: 80 })], [10, P({ t: -32, a1: -72, e1: 0, a2: 60, e2: 110, l1: -20, k1: 100, l2: 70, k2: 20 }), 'o'],
          [13, P({ t: -36, a1: -70, e1: 4, a2: 40, e2: 60, l1: -24, k1: 90, l2: 80, k2: 10 })], [25, P({ t: -30, a1: -60, e1: 20, a2: 50, e2: 80, l1: -10, k1: 100, l2: 70, k2: 40 })], [35, AG]],
        hits: [hit(10, 10, ['w1', 'e1'], R * 1.3, 18.5, 361, 30, 95, { id: 1, ax: 1 }), hit(11, 12, ['w1', 'e1'], R * 1.2, 17, 361, 28, 92, { id: 1, ax: 1 })] }, 1),
      // haut aérien : un coup de pied retourné qui passe de devant à derrière au-dessus de lui (8-16), plus fort au début
      uair: aer({ exact: 1, f: 33, ll: 11, pose: [[0, AG], [5, P(A({ t: 10, a1: -40, e1: 40, a2: -20, e2: 40 }, { l1: 20, k1: 110, l2: 70, k2: 120 }))],
          [8, P(A({ t: -10, a1: -50, e1: 30, a2: -30, e2: 30 }, { l1: 20, k1: 110, l2: 130, k2: 10 })), 'o'], [12, P(A({ t: -24, a1: -50, e1: 30, a2: -30, e2: 30 }, { l1: 20, k1: 110, l2: 180, k2: 0 })), 'lin'],
          [16, P(A({ t: -34, a1: -50, e1: 30, a2: -30, e2: 30 }, { l1: 20, k1: 110, l2: 228, k2: 4 }))], [24, P(A({ t: -10 }, TK))], [33, AG]],
        hits: [hit(8, 10, FT, R * 1.25, 13, 80, 30, 90, { id: 1 }), hit(11, 13, FT, R * 1.15, 12, 80, 30, 86, { id: 1 }), hit(14, 16, FT, R * 1.05, 8, 80, 26, 80, { id: 1 })] }),
      // bas aérien : les genoux ramenés, puis les deux pieds écrasés vers le bas (16-18) ; il enfonce
      dair: aer({ exact: 1, f: 44, ll: 16, pose: [[0, AG], [12, P(A({ t: 4, a1: 140, e1: 40, a2: 130, e2: 40 }, { l1: 50, k1: 140, l2: 70, k2: 150 }))],
          [16, P(A({ t: 0, a1: 150, e1: 30, a2: 140, e2: 30 }, { l1: -6, k1: 4, l2: 12, k2: 4 })), 'o'], [24, P(A({ t: 0, a1: 150, e1: 30, a2: 140, e2: 30 }, { l1: -6, k1: 8, l2: 12, k2: 8 }))], [44, AG]],
        hits: [hit(16, 18, ['f1', 'f2'], R * 1.2, 19, 270, 30, 80, { id: 1 }), hit(16, 18, ['k1', 'k2'], R * 1.1, 17, 270, 28, 76, { id: 1 })] }) };
  },
  // Astra suit les images de Palutena, mais frappe avec son bâton (retour de Nolan) : il est dans la main de devant (bras 2) ;
  // l'aide S garde le bâton à l'angle voulu (sa : 0 vers le bas, 90 devant, 180 vers le ciel). Les éclats de lumière sont des points (pt) au bout du bâton.
  astra: (C, b, dm) => { const R = C.h * 0.1, A = (...a) => Object.assign({}, ...a), L = { t: 'a' }, l = o => A(L, o), ST = ['tip', 'w2'];
    const S = (...a) => { const q = A({ a2: 30, e2: 52, sa: 180 }, ...a); q.w = q.sa - (q.a2 + q.e2 + (q.t || 0) * 0.6); delete q.sa; return P(q); };
    const GD = P(STYLE.astra.idle(0)),
      WS = { l1: -20, k1: 10, l2: 24, k2: 14 },                            // debout, pieds écartés
      LG = { y: 20, l1: -44, k1: 6, l2: 50, k2: 50 },                      // la fente, le genou de devant plié
      KN = { y: 52, l1: -45, k1: 110, l2: 76, k2: 84 },                    // à genou, le genou de derrière au ras du sol
      CR = { y: 46, l1: -50, k1: 100, l2: 50, k2: 100 },                   // accroupie
      TK = { l1: -14, k1: 70, l2: 30, k2: 80 },                            // en l'air, genoux un peu ramenés
      AGo = { t: 4, a1: 58, e1: 66 }, AG = S(AGo, TK),                     // la garde en l'air
      F1 = { a1: 60, e1: 70 };                                             // la main libre ramenée devant la poitrine
    // un éclat de lumière : à dx devant le point (dy vers le bas), immobile par rapport à elle
    const glow = (s, e, at, dx, dy, r, d, a, bb, g, o) => hit(s, e, [at], r, d, a, bb, g, l(A({ pt: 1, dx, dy }, o)));
    // le bâton qui fait des tours complets autour d'elle, bras tendu (neutre aérien)
    const spin = (a2, o) => S(A({ t: 0, a1: -40, e1: 30, a2, e2: 0, sa: a2 }, TK, o));
    return {
      // jab 1 : un coup de pointe du bâton (8-9) ; la rafale : le bâton tournoie devant ; le final : il se tend, un éclat au bout (3)
      jab: own({ exact: 1, f: 23, nx: 'jabr', nw: 10, pose: [[0, GD], [4, S(F1, { t: -4, x: -2, a2: 30, e2: 80, sa: 100 }, WS)], [8, S(F1, { t: 14, x: 8, a2: 84, e2: 0, sa: 86 }, LG), 'o'], [12, S(F1, { t: 12, x: 8, a2: 80, e2: 6, sa: 88 }, LG)], [23, GD]],
        hits: [hit(8, 9, ST, R * 1.2, 3, 361, 20, 25, l({ id: 1 }))] }),
      jabr: Object.assign({}, b.jabr, { exact: 1, pose: [[0, S({ t: 8, a2: 70, e2: 0, a1: 40, e1: 60, sa: -10 }, WS)], [2, S({ t: 8, a2: 72, e2: 0, a1: 40, e1: 60, sa: 80 }, WS), 'o'],
        [4, S({ t: 8, a2: 70, e2: 0, a1: 40, e1: 60, sa: 260 }, WS)], [6, S({ t: 8, a2: 72, e2: 0, a1: 40, e1: 60, sa: 440 }, WS), 'o'], [8, S({ t: 8, a2: 70, e2: 0, a1: 40, e1: 60, sa: 350 }, WS)]] }),
      jabf: own({ exact: 1, f: 38, pose: [[0, S({ t: 8, a2: 70, e2: 0, a1: 40, e1: 60, sa: -10 }, WS)], [3, S({ t: 18, x: 10, a2: 74, e2: 0, a1: 30, e1: 70, sa: 80 }, LG), 'o'], [10, S({ t: 18, x: 10, a2: 72, e2: 4, a1: 30, e1: 70, sa: 80 }, LG)], [38, GD]],
        hits: [hit(3, 4, ST, R * 1.4, 3.5, 361, 60, 90, l({ id: 1 })), glow(3, 4, 'tip', 10, 0, R * 1.4, 3.5, 361, 60, 90, { id: 1 })] }),
      // incliné avant : elle lève le bâton derrière sa tête, recule le buste, puis l'abat devant elle en grand arc (14-17), le bout reste
      // allumé un moment devant (18-23, plus faible)
      ftilt: own({ exact: 1, f: 58, pose: [[0, GD], [5, S(F1, { t: -6, x: -2, a2: 140, e2: 30, sa: 190 }, WS)], [11, S(F1, { t: -18, x: -8, h: -8, a2: 172, e2: 34, sa: 236 }, WS, { l2: 30, k2: 24 })],
          [14, S(F1, { t: 12, x: 8, a2: 120, e2: 0, sa: 110 }, LG), 'o'], [17, S(F1, { t: 22, x: 12, h: 6, a2: 82, e2: 0, sa: 70 }, LG), 'o'], [23, S(F1, { t: 22, x: 12, h: 6, a2: 78, e2: 4, sa: 66 }, LG)],
          [36, S(F1, { t: 14, x: 8, a2: 60, e2: 30, sa: 110 }, LG, { y: 14 })], [58, GD]],
        hits: [hit(14, 17, ST, R * 1.3, 7, 40, 30, 80, l({ id: 1 })), glow(14, 17, 'tip', 0, 0, R * 1.5, 7, 40, 30, 80, { id: 1 }),
          hit(18, 23, ['tip'], R * 1.1, 6, 40, 26, 74, l({ id: 1 })), glow(18, 23, 'tip', 0, 0, R * 1.3, 6, 40, 26, 74, { id: 1 })] }),
      // incliné haut : à genou, le bâton tournoie au-dessus de sa tête (8-22, un coup toutes les 3 images), puis il éjecte (24-25)
      utilt: own({ exact: 1, f: 54, pose: [[0, GD], [5, S({ t: 10, h: 6, a1: 120, e1: 30, a2: 150, e2: 10, sa: 90 }, KN)], [8, S({ t: 4, h: -10, a1: 150, e1: 20, a2: 172, e2: 0, sa: 270 }, KN), 'o'], [11, S({ t: 0, h: -12, a1: 150, e1: 20, a2: 172, e2: 0, sa: 450 }, KN), 'lin'],
          [14, S({ t: 6, h: -10, a1: 150, e1: 20, a2: 172, e2: 0, sa: 630 }, KN), 'lin'], [17, S({ t: 0, h: -12, a1: 150, e1: 20, a2: 172, e2: 0, sa: 810 }, KN), 'lin'], [20, S({ t: 6, h: -10, a1: 150, e1: 20, a2: 172, e2: 0, sa: 990 }, KN), 'lin'],
          [24, S({ t: -4, h: -16, a1: 160, e1: 10, a2: 176, e2: 0, sa: 1170 }, KN, { y: 40 }), 'lin'], [26, S({ t: -6, h: -16, a1: 160, e1: 10, a2: 176, e2: 0, sa: 1260 }, KN, { y: 40 })], [40, S({ t: 4, a2: 120, e2: 30, sa: 1260 }, KN)], [54, A(GD, { w: GD.w + 1080 })]],
        hits: raps(8, 22, 3, ['w2'], R * 2.6, 1.4, 'a', { pt: 1 }).concat([hit(24, 25, ST, R * 1.5, 4.5, 90, 50, 110, l({ id: 2 }))]) }),
      // incliné bas : accroupie, le bâton armé derrière elle fauche au ras du sol vers l'avant (14-17), le bout reste allumé (18-22)
      dtilt: own({ exact: 1, f: 38, pose: [[0, GD], [8, S(F1, { t: 22, x: -4, a2: 10, e2: 30, sa: -70 }, CR)], [14, S(F1, { t: 28, x: 6, a2: 64, e2: 0, sa: 88 }, CR), 'o'], [17, S(F1, { t: 30, x: 8, a2: 72, e2: 0, sa: 100 }, CR)],
          [22, S(F1, { t: 30, x: 8, a2: 70, e2: 4, sa: 100 }, CR)], [38, GD]],
        hits: [hit(14, 17, ST, R * 1.3, 8.5, 30, 40, 70, l({ id: 1 })), glow(14, 17, 'tip', 0, 0, R * 1.4, 8.5, 30, 40, 70, { id: 1 }), glow(18, 22, 'tip', 0, 0, R * 1.2, 6, 30, 34, 60, { id: 1 })] }),
      // attaque en course : elle se fend, le bâton pointé devant elle (6-9, puis plus faible 10-17)
      dashatk: Object.assign({}, b.dashatk, own({ exact: 1, f: 39, pose: [[0, S(F1, { t: 22, a2: 40, e2: 70, sa: 120 }, WS)], [6, S(F1, { t: 28, x: 16, a2: 88, e2: 0, sa: 88 }, LG), 'o'], [17, S(F1, { t: 26, x: 16, a2: 86, e2: 4, sa: 90 }, LG)], [39, GD]],
        hits: [hit(6, 9, ST, R * 1.4, 11, 60, 50, 70, l({ id: 1 })), glow(6, 9, 'tip', 0, 0, R * 1.4, 11, 60, 50, 70, { id: 1 }), hit(10, 17, ST, R * 1.2, 7, 60, 40, 60, l({ id: 1 }))] })),
      // smash avant : le bâton levé loin derrière (charge à 10), puis abattu devant elle à l'horizontale : une gerbe de lumière au bout (18-20)
      fsmash: own({ exact: 1, f: 62, chg: 10, pose: [[0, GD], [10, S(F1, { t: -16, x: -10, h: -10, a2: 176, e2: 30, sa: 240 }, WS, { l2: 30, k2: 24 })], [18, S(F1, { t: 20, x: 16, h: 6, a2: 96, e2: 0, sa: 90 }, LG), 'o'],
          [24, S(F1, { t: 18, x: 16, h: 6, a2: 92, e2: 4, sa: 88 }, LG)], [40, S(F1, { t: 12, x: 10, a2: 70, e2: 30, sa: 120 }, LG, { y: 14 })], [62, GD]],
        hits: [hit(18, 20, ST, R * 1.4, 16, 361, 34, 98, l({ id: 1 })), glow(18, 20, 'tip', 30, 0, R * 2, 13, 361, 30, 94, { id: 1 })] }),
      // smash haut : à genou, le bâton à plat devant elle (charge à 12) ; une colonne de lumière jaillit devant (18-29 puis plus faible 30-35),
      // plus forte au pied de la colonne
      usmash: own({ exact: 1, f: 62, chg: 12, pose: [[0, GD], [12, S({ t: 10, a2: 70, e2: 20, a1: -30, e1: 40, sa: 100 }, KN)], [18, S({ t: 16, a2: 96, e2: 0, a1: -50, e1: 20, sa: 90 }, KN), 'o'], [35, S({ t: 16, a2: 94, e2: 4, a1: -50, e1: 20, sa: 90 }, KN)], [62, GD]],
        hits: [hit(18, 29, ['c'], R * 1.9, 16, 90, 30, 100, l({ id: 1, pt: 1, dx: 90, dy: 50 })), hit(18, 29, ['c'], R * 1.9, 12, 90, 30, 100, l({ id: 1, pt: 1, dx: 90, dy: -60 })), hit(18, 29, ['c'], R * 1.9, 9, 90, 30, 100, l({ id: 1, pt: 1, dx: 90, dy: -170 })),
          hit(30, 35, ['c'], R * 1.9, 13, 90, 28, 96, l({ id: 1, pt: 1, dx: 90, dy: 50 })), hit(30, 35, ['c'], R * 1.9, 9, 90, 28, 96, l({ id: 1, pt: 1, dx: 90, dy: -60 })), hit(30, 35, ['c'], R * 1.9, 7, 90, 28, 96, l({ id: 1, pt: 1, dx: 90, dy: -170 }))] }),
      // smash bas : le bâton levé bien droit (charge à 13), puis planté dans le sol devant elle ; la lumière éclate des deux côtés (17-19)
      dsmash: own({ exact: 1, f: 67, chg: 13, pose: [[0, GD], [13, S({ t: -8, h: -10, a1: 150, e1: 20, a2: 172, e2: 0, sa: 180 }, WS)], [17, S({ t: 22, h: 8, a1: 90, e1: 30, a2: 70, e2: 0, sa: 4 }, WS, { y: 18 }), 'o'],
          [24, S({ t: 20, h: 8, a1: 92, e1: 30, a2: 68, e2: 4, sa: 4 }, WS, { y: 18 })], [67, GD]],
        hits: [-1, 1].flatMap(s => [hit(17, 19, ['c'], R * 1.7, 15, 30, 35, 95, l({ id: 1, pt: 1, dx: s * 60, dy: 60, ax: 1 })), hit(17, 19, ['c'], R * 1.8, 13, 30, 32, 92, l({ id: 1, pt: 1, dx: s * 125, dy: 60, ax: 1 }))]) }),
      // neutre aérien (Palutena) : le bâton fait des tours autour d'elle, bras tendu (5-26, un coup toutes les 3 images), puis il éjecte (29-30)
      nair: own({ exact: 1, f: 50, ll: 12, pose: [[0, AG], [3, spin(120)], [5, spin(90), 'lin'], [9, spin(-90), 'lin'], [13, spin(-270), 'lin'], [17, spin(-450), 'lin'], [21, spin(-630), 'lin'], [25, spin(-810), 'lin'],
          [29, spin(-990, { t: 8 }), 'o'], [31, spin(-1000, { t: 8 })], [50, S(AGo, TK, { a2: 30 - 1080, sa: 180 - 1080 })]],
        hits: raps(5, 26, 3, ['c'], R * 1.9, 1.2, 'a').concat(raps(5, 26, 3, ['tip'], R * 1.2, 1.2, 'a'), [hit(29, 31, ['tip', 'c'], R * 1.5, 5, 361, 40, 110, l({ id: 2 }))]) }, 1),
      // avant aérien : le bâton levé au-dessus d'elle s'abat devant en arc (9-11), un éclat au bout
      fair: aer({ exact: 1, f: 43, ll: 9, pose: [[0, AG], [5, S(F1, { t: -10, a2: 168, e2: 10, sa: 200 }, TK)], [9, S(F1, { t: 10, a2: 120, e2: 0, sa: 120 }, TK), 'o'], [11, S(F1, { t: 16, a2: 76, e2: 0, sa: 66 }, TK), 'lin'],
          [16, S(F1, { t: 14, a2: 56, e2: 10, sa: 44 }, TK)], [43, AG]],
        hits: [hit(9, 11, ST, R * 1.4, 10, 361, 30, 90, l({ id: 1 })), glow(9, 11, 'tip', 0, 0, R * 1.6, 10, 361, 30, 90, { id: 1 })] }),
      // arrière aérien : sans se retourner, elle pique derrière elle avec le bâton (8-10), un éclat au bout ; le bras est intangible (7-10).
      // Il éjecte derrière elle.
      bair: aer({ exact: 1, f: 48, ll: 10, intArm: [7, 10], pose: [[0, AG], [5, S(F1, { t: 10, a2: 70, e2: 60, sa: 130 }, TK)], [8, S(F1, { t: -14, x: -4, h: 8, a2: -96, e2: 0, sa: -96 }, TK), 'o'], [13, S(F1, { t: -12, x: -4, h: 8, a2: -94, e2: 4, sa: -94 }, TK)], [48, AG]],
        hits: [hit(8, 10, ST, R * 1.4, 12, 361, 30, 95, l({ id: 1, ax: 1 })), glow(8, 10, 'tip', 0, 0, R * 1.7, 12, 361, 30, 95, { id: 1, ax: 1 })] }),
      // haut aérien : le bâton tournoie à plat au-dessus de sa tête (10-22, un coup toutes les 3 images), puis il éjecte (24-25)
      uair: aer({ exact: 1, f: 50, ll: 14, pose: [[0, AG], [7, S({ t: 0, a2: 150, e2: 10, sa: 90 }, TK)], [10, S({ t: -2, a2: 174, e2: 0, sa: 270 }, TK), 'o'], [16, S({ t: -2, a2: 174, e2: 0, sa: 630 }, TK), 'lin'],
          [22, S({ t: -2, a2: 174, e2: 0, sa: 990 }, TK), 'lin'], [25, S({ t: -2, a2: 176, e2: 0, sa: 1170 }, TK), 'lin'], [36, S({ t: 0, a2: 120, e2: 30, sa: 1260 }, TK)], [50, A(AG, { w: AG.w + 1080 })]],
        hits: raps(10, 22, 3, ['w2'], R * 2.6, 1, 'a', { pt: 1 }).concat([hit(24, 25, ST, R * 1.5, 5, 85, 60, 120, l({ id: 2 }))]) }),
      // bas aérien : le bâton levé, puis planté sous elle (10-11) ; l'éclat au bout envoie vers le bas
      dair: aer({ exact: 1, f: 57, ll: 11, pose: [[0, AG], [7, S(F1, { t: -8, a2: 150, e2: 20, sa: 180 }, TK)], [10, S(F1, { t: 8, a2: 20, e2: 0, sa: 2 }, TK), 'o'], [15, S(F1, { t: 8, a2: 22, e2: 4, sa: 4 }, TK)], [57, AG]],
        hits: [hit(10, 11, ST, R * 1.3, 11, 270, 28, 80, l({ id: 1 })), glow(10, 11, 'tip', 0, 4, R * 1.6, 11, 270, 28, 80, { id: 1 })] }),
    }; },
  // Volt : un mélange de Samus et de Mega Man (retour de Nolan), images exactes. De Samus : le jab en deux coups, le coup de pied
  // incliné, la charge à l'épaule, le canon du smash avant, le balayage du smash bas, les aériens neutre, arrière (avec la décharge
  // dans le dos), haut (la perceuse) et bas. De Mega Man : l'uppercut (incliné haut), la glissade (incliné bas), la sphère
  // électrique au-dessus de la tête (smash haut) et la lame qui s'abat devant (avant aérien).
  volt: (C, b, dm) => { const R = C.h * 0.1, E = 'e', A = (...a) => Object.assign({}, ...a), e = o => A({ t: E }, o);
    const GD = P(STYLE.volt.idle(0)),
      ARM = { a1: 40, e1: 100, a2: 52, e2: 100 },                          // la garde, poings levés
      ST = { y: 10, l1: -20, k1: 10, l2: 24, k2: 14 },                     // debout
      LG = { y: 24, l1: -46, k1: 6, l2: 52, k2: 50 },                      // fente, genou de devant plié
      KS = { y: 6, l1: -10, k1: 8 },                                       // sur la jambe de derrière (coups de pied)
      CR = { y: 50, l1: -40, k1: 100, l2: 56, k2: 100 },                   // accroupi
      TK = { l1: -12, k1: 80, l2: 26, k2: 90 },                            // en l'air, genoux ramenés
      AG = P(A(ARM, TK, { t: 6 }));                                        // la garde en l'air
    const zap = (S, F, dx, dy, r) => evt(S, { t: 'zap', x: F.x + F.face * dx, y: F.y - dy, r });
    const J1 = P(A({ t: 14, x: 8, a1: 30, e1: 100, a2: 90, e2: 0 }, ST));
    const kick = l => [[0, GD], [5, P(A(ARM, { t: 6, l2: l - 10, k2: 120 }, KS))], [8, P(A(ARM, { t: -18 + (90 - l) * 0.2, a2: 40, l2: l, k2: 0 }, KS)), 'o'], [11, P(A(ARM, { t: -18 + (90 - l) * 0.2, a2: 40, l2: l - 2, k2: 6 }, KS))], [32, GD]];
    const ft = l => own({ exact: 1, f: 32, pose: kick(l), hits: [hit(8, 10, ['f2'], R * 1.1, 10, 361, 30, 80, e({ id: 1 })), hit(8, 10, ['k2'], R, 8, 361, 26, 74, e({ id: 1 }))] });
    return {
      // jab : un direct du poing (3-4), puis il remonte le bras-canon en arc (6-9)
      jab: own({ exact: 1, f: 16, nx: 'jab2', nw: 5, pose: [[0, GD], [1, P(A(ARM, { t: 2, x: -2 }, ST))], [3, J1, 'o'], [6, J1], [16, GD]],
        hits: [hit(3, 4, ['w2'], R * 1.1, 3, 361, 20, 25, e({ id: 1 }))] }),
      jab2: own({ exact: 1, f: 28, nx: '', pose: [[0, J1], [3, P(A({ t: 4, a1: 30, e1: 100, a2: 20, e2: 100 }, ST))], [6, P(A({ t: 12, x: 10, a1: 30, e1: 100, a2: 110, e2: 0 }, LG)), 'o'],
          [9, P(A({ t: 10, x: 10, a1: 30, e1: 100, a2: 136, e2: 0 }, LG))], [28, GD]],
        on: (S, F, f) => { if (f === 6) zap(S, F, 110, 150, 50); },
        hits: [hit(6, 9, ['w2', 'e2'], R * 1.3, 8, 50, 40, 80, e({ id: 1 }))] }),
      // incliné avant (Samus) : un coup de pied tendu à hauteur de poitrine (8-10), le pied plus fort ; incliné vers le haut ou le bas
      ftilt: ft(90), ftiltU: ft(118), ftiltD: ft(66),
      // incliné haut (Mega Man) : accroupi, puis un uppercut qui le soulève (6, puis plus faible 7-9 et 10-16) ; long à finir
      utilt: own({ exact: 1, f: 69, pose: [[0, GD], [3, P(A({ t: 24, a1: 20, e1: 100, a2: -10, e2: 120 }, CR))], [6, P(A({ t: 16, x: 10, h: -4, a1: -40, e1: 60, a2: 70, e2: 10 }, { y: 30, l1: -30, k1: 60, l2: 30, k2: 60 })), 'o'], [8, P(A({ t: -8, x: 6, h: -10, a1: -40, e1: 60, a2: 170, e2: 0 }, { y: 0, l1: -14, k1: 6, l2: 10, k2: 20 }))],
          [10, P(A({ t: -10, x: 6, h: -12, a1: -40, e1: 60, a2: 180, e2: 0 }, { y: 0, l1: -14, k1: 6, l2: 10, k2: 20 }))], [16, P(A({ t: -8, x: 6, a1: -40, e1: 60, a2: 176, e2: 4 }, ST))], [40, P(A({ t: 4, a1: 30, e1: 90, a2: 120, e2: 40 }, ST))], [69, GD]],
        on: (S, F, f) => { if (f === 6) zap(S, F, 30, 230, 60); },
        hits: [hit(6, 6, ['w2', 'e2'], R * 1.3, 17, 82, 32, 92, e({ id: 1 })), hit(7, 9, ['w2', 'e2'], R * 1.2, 12, 82, 30, 86, e({ id: 1 })), hit(10, 16, ['w2'], R * 1.1, 8, 82, 26, 70, e({ id: 1 }))] }),
      // incliné bas (Mega Man) : il glisse au ras du sol, le pied devant (5-8, puis plus faible 9-21)
      dtilt: own({ exact: 1, f: 45, keepv: 1, slide: 1, on: (S, F, f) => { if (f >= 5 && f <= 21) F.vx = F.face * Math.max(2, 12 - (f - 5) * 0.6); else if (f > 21) F.vx *= 0.8; },
        pose: [[0, GD], [3, P(A(ARM, { t: 20 }, CR))], [5, P({ y: 66, t: -34, h: 16, a1: -70, e1: 30, a2: -50, e2: 30, l2: 70, k2: 0, l1: -80, k1: -20 }), 'o'], [21, P({ y: 66, t: -32, h: 16, a1: -68, e1: 34, a2: -48, e2: 34, l2: 70, k2: 4, l1: -80, k1: -18 })],
          [30, P(A(ARM, { t: 16 }, CR))], [45, GD]],
        hits: [hit(5, 8, ['f2', 'k2'], R * 1.1, 8, 70, 60, 40, e({ id: 1 })), hit(9, 21, ['f2', 'k2'], R, 5, 70, 40, 30, e({ id: 1 }))] }),
      // attaque en course (Samus) : une charge à l'épaule (8-9, puis plus faible 10-18)
      dashatk: Object.assign({}, b.dashatk, own({ exact: 1, f: 40, pose: [[0, P(A(ARM, { t: 20 }, ST))], [5, P(A({ t: 30, a1: 20, e1: 110, a2: 0, e2: 120 }, ST))], [8, P(A({ t: 42, x: 18, h: 10, a1: -20, e1: 110, a2: -10, e2: 120 }, LG)), 'o'],
          [18, P(A({ t: 40, x: 18, h: 10, a1: -18, e1: 110, a2: -8, e2: 120 }, LG))], [40, GD]],
        hits: [hit(8, 9, ['e2', 'e1'], R * 1.5, 10, 65, 60, 60, e({ id: 1 })), hit(10, 18, ['e2', 'e1'], R * 1.3, 6, 65, 40, 50, e({ id: 1 }))] })),
      // smash avant (Samus) : le poing ramené à la poitrine (charge à 4), puis le bras-canon tendu : une décharge au bout (10-11)
      fsmash: own({ exact: 1, f: 47, chg: 4, pose: [[0, GD], [4, P(A({ t: -10, x: -8, a1: 40, e1: 100, a2: 10, e2: 140 }, ST, { l2: 36, k2: 30 }))], [10, P(A({ t: 20, x: 16, h: 6, a1: -30, e1: 40, a2: 90, e2: 0 }, LG)), 'o'],
          [16, P(A({ t: 18, x: 16, h: 6, a1: -30, e1: 40, a2: 88, e2: 4 }, LG))], [47, GD]],
        on: (S, F, f) => { if (f === 10) zap(S, F, 150, 110, 90); },
        hits: [hit(10, 11, ['w2', 'e2'], R * 1.3, 12, 361, 30, 100, e({ id: 1 })), hit(10, 11, ['w2'], R * 1.6, 14, 361, 32, 102, e({ id: 1, pt: 1, dx: 30 }))] }),
      // smash haut (Mega Man) : les deux mains au ciel, une sphère électrique au-dessus de lui frappe 6 fois (8-28), puis éclate (31)
      usmash: own({ exact: 1, f: 67, chg: 5, pose: [[0, GD], [5, P(A({ t: 16, a1: 20, e1: 90, a2: 30, e2: 90 }, ST, { y: 26 }))], [8, P(A({ t: -4, h: -14, a1: 168, e1: 10, a2: 172, e2: 10 }, ST)), 'o'],
          [28, P(A({ t: -4, h: -14, a1: 166, e1: 14, a2: 170, e2: 14 }, ST))], [31, P(A({ t: -8, h: -16, a1: 176, e1: 0, a2: 178, e2: 0 }, ST, { y: 2 })), 'o'], [40, P(A({ t: -6, a1: 170, e1: 6, a2: 172, e2: 6 }, ST))], [67, GD]],
        on: (S, F, f) => { if ([8, 11, 15, 19, 23, 27, 31].includes(f)) zap(S, F, 10, C.h + 40, f === 31 ? 110 : 60); },
        hits: [8, 11, 15, 19, 23, 27].map((f, i) => rap(f, ['w2'], R * 2.2, i < 2 ? 2 : 1.5, E, 10 + i, { pt: 1, dy: -30 })).concat([rap(8, ['c'], R * 1.8, 2, E, 10, { dx: 30 })], [hit(31, 32, ['w2'], R * 2.4, 6, 90, 50, 120, e({ id: 20, pt: 1, dy: -30 }))]) }),
      // smash bas (Samus) : accroupi, un balayage du pied devant (9-10), puis derrière (17-18)
      dsmash: own({ exact: 1, f: 43, chg: 3, pose: [[0, GD], [3, P(A(ARM, { t: 20 }, CR))], [9, P(A({ t: 20, a1: -60, e1: 30, a2: 40, e2: 60 }, CR, { l2: 86, k2: 0 })), 'o'], [12, P(A(ARM, { t: 20 }, CR))],
          [17, P(A({ t: 24, a1: 60, e1: 40, a2: -40, e2: 40 }, CR, { l1: -88, k1: 0, l2: 40, k2: 110 })), 'o'], [20, P(A({ t: 24, a1: 60, e1: 40, a2: -40, e2: 40 }, CR, { l1: -86, k1: 4, l2: 40, k2: 110 }))], [43, GD]],
        hits: [hit(9, 10, ['f2', 'k2'], R * 1.2, 10, 30, 40, 90, e({ id: 1 })), hit(17, 18, ['f1', 'k1'], R * 1.2, 12, 30, 42, 95, e({ id: 2, ax: 1 }))] }),
      // neutre aérien (Samus) : un coup de pied devant (8-11), puis il tourne et frappe derrière (14-15, plus faible 16-22)
      nair: own({ exact: 1, f: 44, ll: 9, pose: [[0, AG], [5, P(A(ARM, { t: 4, l2: 80, k2: 120, l1: -10, k1: 80 }))], [8, P(A({ t: -14, a1: 60, e1: 60, a2: 30, e2: 80, l2: 92, k2: 0, l1: -20, k1: 90 })), 'o'],
          [11, P(A({ t: -14, a1: 60, e1: 60, a2: 30, e2: 80, l2: 90, k2: 6, l1: -20, k1: 90 }))], [14, P(A({ t: 16, a1: 40, e1: 60, a2: 60, e2: 80, l1: -94, k1: 0, l2: 30, k2: 100 })), 'o'],
          [22, P(A({ t: 16, a1: 40, e1: 60, a2: 60, e2: 80, l1: -90, k1: 6, l2: 30, k2: 100 }))], [44, AG]],
        hits: [hit(8, 11, ['f2', 'k2'], R * 1.1, 10, 361, 30, 90, e({ id: 1 })), hit(14, 15, ['f1', 'k1'], R * 1.1, 9, 361, 30, 90, e({ id: 2, ax: 1 })), hit(16, 22, ['f1', 'k1'], R, 8, 361, 26, 80, e({ id: 2, ax: 1 }))] }, 1),
      // avant aérien (Mega Man) : une lame électrique sort de son poing et s'abat devant lui en arc (9-11), plus faible ensuite (12-17)
      fair: aer({ exact: 1, f: 39, ll: 11, pose: [[0, AG], [5, P(A({ t: -12, a1: 30, e1: 100, a2: 176, e2: 20 }, TK))], [9, P(A({ t: 4, a1: 30, e1: 100, a2: 140, e2: 0 }, TK)), 'o'], [11, P(A({ t: 16, a1: 30, e1: 100, a2: 60, e2: 0 }, TK)), 'lin'],
          [17, P(A({ t: 18, a1: 30, e1: 100, a2: 40, e2: 10 }, TK))], [39, AG]],
        on: (S, F, f) => { if (f === 10) zap(S, F, 100, 110, 50); },
        hits: [hit(9, 11, ['w2', 'e2'], R * 1.4, 8.5, 45, 40, 80, e({ id: 1 })), hit(9, 11, ['w2'], R * 1.5, 8, 45, 40, 80, e({ id: 1, pt: 1, dx: 26 })), hit(12, 17, ['w2'], R * 1.1, 5, 45, 30, 60, e({ id: 1 }))] }),
      // arrière aérien (Samus) : un coup de pied en arrière (9-10, plus faible 11-14) et une décharge électrique qui sort de son dos
      bair: aer({ exact: 1, f: 40, ll: 14, pose: [[0, AG], [6, P(A(ARM, { t: 10, l1: -40, k1: 120, l2: 30, k2: 90 }))], [9, P(A({ t: 30, x: 4, a1: -60, e1: 40, a2: -50, e2: 40, l1: -104, k1: 0, l2: 30, k2: 100 })), 'o'],
          [14, P(A({ t: 28, x: 4, a1: -58, e1: 44, a2: -48, e2: 44, l1: -100, k1: 6, l2: 30, k2: 100 }))], [40, AG]],
        on: (S, F, f) => { if (f === 9) zap(S, F, -C.r * 1.6, C.h * 0.55, 100); },
        hits: [hit(9, 10, ['f1'], R * 1.2, 14, 361, 30, 95, e({ id: 1, ax: 1 })), hit(9, 10, ['k1'], R * 1.1, 12, 361, 30, 92, e({ id: 1, ax: 1 })), hit(9, 10, ['c'], R * 1.5, 12, 361, 30, 92, e({ id: 1, ax: 1, dx: -C.r * 1.5 })),
          hit(11, 14, ['f1', 'k1'], R * 1.05, 9, 361, 26, 80, e({ id: 1, ax: 1 }))] }),
      // haut aérien (Samus) : LA PERCEUSE, les poings joints au-dessus de la tête, il tourne en vrille (5, puis 7-14 toutes les 3 images, puis 16-17)
      uair: aer({ exact: 1, f: 38, ll: 18, pose: [[0, AG], [4, P(A({ t: -6, a1: 172, e1: 0, a2: 178, e2: 0 }, TK)), 'o']].concat([6, 8, 10, 12, 14, 16].map((f, i) => [f, P(A({ t: i % 2 ? -2 : -8, a1: i % 2 ? 178 : 168, e1: 0, a2: i % 2 ? 168 : 182, e2: 0 }, TK))]), [[26, P(A({ t: 0, a1: 150, e1: 20, a2: 154, e2: 20 }, TK))], [38, AG]]),
        hits: [rap(5, ['w2', 'w1'], R * 1.2, 3, E, 9)].concat(raps(7, 14, 3, ['w2', 'w1'], R * 1.3, 1.2, E), [hit(16, 17, ['w2', 'w1'], R * 1.4, 4, 88, 45, 130, e({ id: 30 }))]) }),
      // bas aérien (Samus) : le bras-canon levé s'abat sous lui ; au milieu du geste il envoie vers le bas (19-21)
      dair: aer({ exact: 1, f: 47, ll: 12, pose: [[0, AG], [10, P(A({ t: -10, a1: 40, e1: 100, a2: 170, e2: 30 }, TK))], [17, P(A({ t: 8, a1: 40, e1: 100, a2: 60, e2: 0 }, TK)), 'o'], [19, P(A({ t: 12, a1: 40, e1: 100, a2: 10, e2: 0 }, TK)), 'lin'],
          [23, P(A({ t: 12, a1: 40, e1: 100, a2: -10, e2: 4 }, TK))], [47, AG]],
        hits: [hit(17, 18, ['w2', 'e2'], R * 1.2, 10, 361, 30, 80, e({ id: 1 })), hit(19, 21, ['w2'], R * 1.4, 14, 270, 24, 80, e({ id: 1 })), hit(22, 23, ['w2', 'e2'], R * 1.1, 10, 361, 30, 80, e({ id: 1 }))] }),
    };
  },
  // Brasa : le moine enchaîne les paumes en l'air, lève une colonne de feu et frappe bas d'une paume rasante
  brasa: (C, b, dm) => { const R = C.h * 0.1, F_ = 'f', pa = (a2, a1) => P(Object.assign({ t: 16, a2, e2: a2 > 80 ? 0 : 100, a1, e1: a1 > 80 ? 0 : 100 }, TUCK));
    const upP = P({ y: -10, t: -6, a2: 176, e2: 0, a1: 176, e1: 0, l1: -10, k1: 10, l2: 10, k2: 10 });
    return {
      fair: aer({ f: 40, ll: 10, pose: [[0, P()], [3, pa(92, 30)], [5, pa(30, 92)], [7, pa(92, 30)], [9, pa(30, 92)], [11, pa(92, 30)], [14, P(Object.assign({ t: 26, x: 8, a2: 92, e2: 0, a1: 92, e1: 0 }, TUCK)), 'o'], [20, P(Object.assign({ t: 26, x: 8, a2: 90, e2: 4, a1: 90, e1: 4 }, TUCK))], [40, P()]],
        hits: [3, 5, 7, 9, 11].map((f, i) => rap(f, [i % 2 ? 'w1' : 'w2'], R * 0.95, 1.5 * dm, F_, 10 + i)).concat([hit(14, 16, ['w2', 'w1'], R * 1.1, 5 * dm, 361, 32, 96, { id: 20, t: F_ })]) }),
      usmash: own({ f: 46, chg: 5, pose: [[0, P()], [5, P({ y: 30, t: 18, a2: 0, e2: 90, a1: 0, e1: 90, l1: -30, k1: 70, l2: 40, k2: 80 })], [9, upP, 'o'], [20, upP], [46, P()]],
        on: (S, F, f) => { if (f === 9) evt(S, { t: 'column', x: F.x + F.face * 8, y: F.y, c: '#ff8a3a', p: F.port }); },
        hits: raps(9, 15, 2, ['w2', 'w1'], R * 1.2, 1.5 * dm, F_).concat([hit(16, 18, ['w2', 'w1'], R * 1.6, 10 * dm, 90, 40, 110, { id: 30, t: F_ })]) }),
      dtilt: own({ f: 24, pose: [[0, P()], [3, P({ y: 38, t: 26, a2: -20, e2: 90, a1: 40, e1: 80, l1: 10, k1: 104, l2: 50, k2: 40 })],
          [5, P({ y: 40, t: 34, x: 10, a2: 70, e2: 0, a1: 20, e1: 90, l1: 10, k1: 104, l2: 60, k2: 30 }), 'o'], [11, P({ y: 40, t: 34, x: 10, a2: 68, e2: 4, a1: 20, e1: 90, l1: 10, k1: 104, l2: 60, k2: 30 })], [24, P()]],
        hits: [hit(5, 7, ['w2', 'e2'], R * 1.05, 7 * dm, 78, 50, 45, { t: F_ })] }) };
  },
  // Morgane : la capitaine des abysses, sur les images de Cloud (Smash Ultimate, ultimateframedata.com) : l'ancre se manie comme la
  // grande épée de Cloud, à deux mains, large et lourde. Chaque coup sort, touche et finit aux mêmes images, avec les dégâts de Cloud ;
  // la tête de l'ancre frappe un peu plus fort que le manche. M2(S, …) tient l'ancre à l'angle S (0 en bas, 90 devant, 180 en haut,
  // 270 derrière) avec la main libre sur le manche ; M1 la tient d'une seule main.
  // Nyx : la sorcière de l'ombre sur le corps et les coups de Mewtwo (ultimateframedata) : longues jambes fines, une queue d'ombre qui
  // fouette (ftilt, utilt, dtilt, bair, uair), les griffes et la magie pour le reste. Tous `exact` : mêmes images et dégâts que Mewtwo.
  // N(a2, o) : bras de devant tendu à l'angle a2, la griffe dans son prolongement ; TL(q, qk, o) : la queue à l'angle q (0 bas, 90 devant,
  // 180 haut, 270 derrière), courbée de qk au bout.
  nyx: (C, b, dm) => { const R = C.h * 0.1, D = { t: 'd' }, A = (...a) => Object.assign({}, ...a), CL = ['tip', 'mid', 'w2'], BOTH = ['tip', 'mid', 'w2', 'w1'], TT = ['tt', 'tm'],
      GD = P(STYLE.nyx.idle(0)), N = (a2, o) => NYX_P(a2, o), TL = (q, qk, o) => P(A({ q, qk }, o)),
      ST = { y: 12, l1: -24, k1: 20, l2: 28, k2: 30 }, LG = { y: 30, l1: -50, k1: 6, l2: 56, k2: 70 }, CR = { y: 36, l1: -20, k1: 90, l2: 40, k2: 96 },
      TK = { l1: 10, k1: 100, l2: 40, k2: 96 }, two = o => P(A({ e1: 0, e2: 0, w: 0 }, o)),
      // la queue frappe plus fort au bout (tt) qu'au milieu (tm), comme les coups de queue de Mewtwo (près / loin)
      TQ = (s, e, r, dt, dm2, a, bb, g, o) => [hit(s, e, ['tt'], r, dt, a, bb, g, A({}, D, o)), hit(s, e, ['tm'], r * 1.1, dm2, a, bb - 2, g - 4, A({}, D, o))];
    return {
      // jab : un revers de griffe (5-6), puis la rafale de magie (B_A gardé) et la poussée finale
      jab: own({ exact: 1, f: 21, nx: 'jabr', nw: 7, pose: [[0, GD], [2, N(30, { t: 4 })], [5, N(96, A({ t: 12, x: 6 }, ST)), 'o'], [8, N(100, A({ t: 12, x: 6 }, ST))], [21, GD]], hits: [hit(5, 6, CL, R, 3 * dm, 361, 10, 20, D)] }),
      // incliné avant : la queue part de derrière et fouette devant elle à hauteur de taille (10-11)
      ftilt: own({ exact: 1, f: 35, pose: [[0, GD], [5, TL(250, -40, A({ t: 18, x: -4, a1: -40, a2: 40 }, ST))], [8, TL(330, -20, A({ t: 22, a1: -50, a2: 30 }, ST))], [10, TL(400, 10, A({ t: 26, x: 8, a1: -60, a2: 20 }, LG)), 'lin'],
          [11, TL(440, 20, A({ t: 26, x: 8, a1: -60, a2: 20 }, LG)), 'o'], [20, TL(444, 24, A({ t: 22, x: 6 }, ST))], [35, GD]],
        hits: TQ(10, 11, R * 1.15, 11 * dm, 9 * dm, 361, 30, 92) }),
      // incliné haut : la queue passe de devant à derrière en arc au-dessus de sa tête (8, puis plus faible 9-13)
      utilt: own({ exact: 1, f: 29, pose: [[0, GD], [4, TL(80, 20, A({ t: 14 }, ST))], [8, TL(150, 20, A({ t: 0 }, ST)), 'lin'], [11, TL(220, 20, A({ t: -10 }, ST)), 'lin'], [13, TL(260, 10, A({ t: -12 }, ST)), 'o'], [29, GD]],
        hits: TQ(8, 8, R * 1.15, 7 * dm, 6 * dm, 95, 40, 110, { id: 1 }).concat(TQ(9, 13, R, 5 * dm, 4 * dm, 95, 36, 100, { id: 1 })) }),
      // incliné bas : accroupie, la queue balaie le sol devant elle (6-7)
      dtilt: own({ exact: 1, f: 23, pose: [[0, GD], [3, TL(320, -10, A({ t: 26 }, CR))], [6, TL(430, 10, A({ t: 30, x: 6 }, CR)), 'o'], [12, TL(432, 10, A({ t: 30, x: 6 }, CR))], [23, GD]],
        hits: TQ(6, 7, R * 1.15, 5 * dm, 4.5 * dm, 80, 50, 50) }),
      // en courant : elle file et pousse les deux mains devant elle dans un éclat d'ombre (10-11, puis plus faible jusqu'à 20)
      dashatk: own({ exact: 1, f: 38, keepv: 1, slide: 1, on: (S, F, f) => { F.vx *= 0.9; if (f === 10) evt(S, { t: 'pop', k: 'shadow', x: F.x + F.face * 90, y: F.y - 90 }); },
        pose: [[0, P({ t: 14 })], [6, two(A({ t: 4, x: -4, a1: 40, a2: 50, e1: 60, e2: 60 }, ST))], [10, two(A({ t: 22, x: 14, a1: 92, a2: 88 }, LG)), 'o'], [20, two(A({ t: 22, x: 14, a1: 90, a2: 86 }, LG))], [38, GD]],
        hits: [hit(10, 11, BOTH, R * 1.3, 12 * dm, 50, 60, 70, A({ id: 1 }, D)), hit(12, 20, BOTH, R * 1.1, 6 * dm, 60, 40, 50, A({ id: 1 }, D))] }),
      // smash avant : les mains ramenées à la hanche (12, la charge), puis une boule d'ombre éclate entre ses paumes tendues (19-22) ; plus fort au loin
      fsmash: own({ exact: 1, f: 52, chg: 12, on: (S, F, f) => { if (f === 19) evt(S, { t: 'boom', x: F.x + F.face * 120, y: F.y - 96, r: 60 }); },
        pose: [[0, GD], [8, two(A({ t: -10, x: -8, a1: 40, a2: 50, e1: 80, e2: 80 }, ST))], [12, two(A({ t: -14, x: -10, a1: 30, a2: 40, e1: 100, e2: 100 }, ST))], [19, two(A({ t: 20, x: 14, a1: 94, a2: 90 }, LG)), 'o'], [30, two(A({ t: 18, x: 12, a1: 92, a2: 88 }, LG))], [52, GD]],
        hits: [hit(19, 22, ['tip'], R * 1.6, 20 * dm, 361, 30, 96, A({ dx: 30 }, D)), hit(19, 22, ['mid', 'w2', 'w1'], R * 1.2, 16 * dm, 361, 30, 92, D)] }),
      // smash haut : les deux mains levées, la magie crépite au-dessus de sa tête (9, 14, 18) puis éclate (22-25)
      usmash: own({ exact: 1, f: 68, chg: 2, on: (S, F, f) => { if (f === 22) evt(S, { t: 'boom', x: F.x, y: F.y - 230, r: 54 }); },
        pose: [[0, GD], [6, two(A({ t: 16, y: 20, a1: 60, a2: 70, e1: 30, e2: 30 }, ST))], [9, two(A({ t: 14, y: 16, a1: 96, a2: 104 }, ST)), 'o'], [14, two(A({ t: -6, a1: 176, a2: 184 }, ST)), 'lin'], [25, two(A({ t: -8, a1: 178, a2: 186 }, ST))], [40, two(A({ t: -4, a1: 160, a2: 168, e1: 20, e2: 20 }, ST))], [68, GD]],
        hits: [rap(9, BOTH, R * 1.5, 2 * dm, 'd', 11, { hs: 12, ln: 3 }), rap(14, BOTH.concat(['hd']), R * 1.6, 2 * dm, 'd', 12, { hs: 12, ln: 3 }), rap(18, BOTH.concat(['hd']), R * 1.6, 2 * dm, 'd', 13, { hs: 12, ln: 3 }), hit(22, 25, BOTH.concat(['hd']), R * 1.5, 10 * dm, 88, 40, 100, A({ id: 14 }, D))] }),
      // smash bas : les mains plongent vers le sol devant ses pieds, l'ombre éclate des deux côtés (21-23)
      dsmash: own({ exact: 1, f: 40, chg: 15, on: (S, F, f) => { if (f === 21) evt(S, { t: 'quake', x: F.x, y: F.y }); },
        pose: [[0, GD], [12, two(A({ t: -6, a1: 150, a2: 160, e1: 30, e2: 30 }, ST))], [15, two(A({ t: -8, a1: 160, a2: 170, e1: 30, e2: 30 }, ST))], [21, two(A({ t: 40, x: 6, a1: 20, a2: 30 }, CR)), 'o'], [28, two(A({ t: 40, x: 6, a1: 22, a2: 32 }, CR))], [40, GD]],
        hits: [hit(21, 23, BOTH, R * 1.5, 16 * dm, 30, 40, 90, D), hit(21, 23, ['f1', 'f2'], R * 1.5, 16 * dm, 30, 40, 90, A({ ax: 1 }, D))] }),
      // neutre aérien (Mewtwo) : elle se roule en boule, bras croisés, genoux remontés, la queue enroulée autour d'elle ; une boule
      // d'éclairs d'ombre l'entoure (7 à 27, six touches) et la dernière repousse
      nair: aer({ exact: 1, f: 49, ll: 10, on: (S, F, f) => { if ([7, 11, 15, 19, 23, 27].includes(f)) evt(S, { t: 'aura', x: F.x, y: F.y - C.h * 0.55, r: C.h * 0.55, big: f === 27 ? 1 : 0 }); },
        pose: [[0, GD], [4, P(A({ t: 20, a1: 40, e1: 110, a2: 50, e2: 110, w: 0, q: 250, qk: -60 }, TK))], [7, P({ t: 34, y: -10, a1: 50, e1: 130, a2: 60, e2: 130, w: 0, l1: 60, k1: 140, l2: 76, k2: 140, q: 200, qk: -80 }), 'o'],
          [28, P({ t: 34, y: -10, a1: 50, e1: 130, a2: 60, e2: 130, w: 0, l1: 60, k1: 140, l2: 76, k2: 140, q: 200, qk: -80 })], [34, P(A({ t: 4, a1: -60, e1: 40, a2: 70, e2: 40, w: 0 }, TK)), 'o'], [49, GD]],
        hits: [7, 11, 15, 19, 23].map((f, i) => hit(f, f + 1, ['hip', 'sh', 'hd', 'k1', 'k2'], R * 1.7, 1.6 * dm, 100, 6, 0, A({ id: 10 + i, w: 0, hl: 0.5, ln: 2 }, D))).concat([hit(27, 28, ['hip', 'sh', 'hd', 'k1', 'k2'], R * 1.9, 4 * dm, 361, 40, 120, A({ id: 20 }, D))]) }),
      // avant aérien : la griffe passe au-dessus de sa tête et retombe devant elle (7-9)
      fair: aer({ exact: 1, f: 39, ll: 8, pose: [[0, GD], [4, N(180, A({ t: -10 }, TK))], [7, N(110, A({ t: 6 }, TK)), 'lin'], [9, N(40, A({ t: 14 }, TK)), 'o'], [16, N(30, A({ t: 12 }, TK))], [39, GD]],
        hits: [hit(7, 9, CL, R * 1.2, 13 * dm, 70, 40, 90, D)] }),
      // arrière aérien : la queue fouette derrière elle (13-17)
      bair: aer({ exact: 1, f: 39, ll: 10, pose: [[0, GD], [8, TL(40, 20, A({ t: 20 }, TK))], [13, TL(-30, -10, A({ t: 10 }, TK)), 'lin'], [15, TL(-90, -20, A({ t: -6 }, TK)), 'o'], [24, TL(-96, -24, A({ t: -4 }, TK))], [39, GD]],
        hits: TQ(13, 17, R * 1.2, 13 * dm, 11 * dm, 361, 30, 100, { ax: 1 }) }),
      // haut aérien : la queue passe de derrière à devant au-dessus de sa tête (10-14)
      uair: aer({ exact: 1, f: 39, ll: 8, pose: [[0, GD], [6, TL(280, -20, A({ t: 10 }, TK))], [10, TL(220, 0, A({ t: 0 }, TK)), 'lin'], [12, TL(160, 10, A({ t: -6 }, TK)), 'lin'], [14, TL(110, 20, A({ t: -8 }, TK)), 'o'], [39, GD]],
        hits: TQ(10, 14, R * 1.2, 12 * dm, 10 * dm, 88, 40, 96) }),
      // bas aérien : la paume frappe vers le bas sous elle (15-18), envoie vers le sol
      dair: aer({ exact: 1, f: 47, ll: 11, pose: [[0, GD], [8, N(140, A({ t: -10, e2: 40 }, TK))], [15, N(0, A({ t: 10 }, TK)), 'o'], [22, N(4, A({ t: 10 }, TK))], [47, GD]],
        hits: [hit(15, 18, ['tip', 'mid'], R * 1.2, 15 * dm, 270, 20, 90, D), hit(15, 18, ['w2'], R * 1.1, 14 * dm, 290, 20, 84, D)] }),
    };
  },
  morgane: (C, b, dm) => { const R = C.h * 0.12, W = 'w', BL = ['tip', 'mid'], FT = ['f2', 'k2'], A = (...a) => Object.assign({}, ...a), M1 = KAEL_K,
      M2 = (S, o) => { const Ar = o.A ?? S - 12, t = o.t ?? NEUTRAL.t; return KAEL_K(S, A({ a1: Ar - t * 0.6 + 8, e1: (o.E ?? 16) + 14 }, o)); },
      AN = (s, e, r, dt, ds, a, bb, g, o) => [hit(s, e, ['tip'], r, dt, a, bb + 4, g + 2, A({ t: W }, o)), hit(s, e, ['mid', 'w2'], r * 1.05, ds, a, bb - 2, g - 6, A({ t: W }, o))],
      GD = P(STYLE.morgane.idle(0)),
      TK = { l1: 22, k1: 116, l2: 56, k2: 104 },                       // en l'air, genoux ramenés
      ST = { y: 16, l1: -28, k1: 22, l2: 32, k2: 36 },                 // campée, genoux pliés
      WD = { y: 22, l1: -40, k1: 12, l2: 42, k2: 50 },                 // large, après un coup
      LG = { y: 36, l1: -58, k1: 4, l2: 64, k2: 92 },                  // la fente profonde
      CR = { y: 32, l1: -26, k1: 76, l2: 36, k2: 84 },                 // accroupie
      KN = { y: 56, l1: -40, k1: 132, l2: 62, k2: 110 },               // un genou presque à terre
      TOE = { y: -6, l1: -12, k1: 8, l2: 14, k2: 6 },                  // sur la pointe des pieds
      SL = { y: 62, l1: 24, k1: 120, l2: 84, k2: 4 };                  // la glissade : jambe de devant tendue au ras du sol
    const J1E = M2(64, A({ t: 8, x: 6, A: 62, E: 8 }, WD)), J2E = M2(150, A({ t: 2, x: 6, A: 140, E: 10 }, ST));
    return {
      // jab 1 : l'ancre ramenée derrière la hanche (2), un revers à l'horizontale devant elle (4-5)
      jab: own({ exact: 1, f: 29, nx: 'jab2', nw: 8, pose: [[0, GD], [2, M2(-60, A({ t: 4, A: -40, E: 30 }, ST))], [4, M2(90, A({ t: 10, x: 8, A: 84, E: 4 }, ST)), 'o'], [5, M2(108, A({ t: 10, x: 8, A: 100, E: 6 }, ST))], [12, J1E], [29, GD]],
        hits: AN(4, 5, R, 2.5 * dm, 2.2 * dm, 361, 16, 14) }),
      // jab 2 : l'ancre repart du sol et remonte en diagonale devant elle (5-6)
      jab2: own({ exact: 1, f: 32, nx: 'jab3', nw: 9, pose: [[0, J1E], [2, M2(-20, A({ t: 12, A: -6, E: 20 }, CR))], [5, M2(100, A({ t: 6, x: 10, A: 96, E: 4 }, ST)), 'lin'], [6, M2(140, A({ t: 2, x: 10, A: 132, E: 8 }, ST)), 'o'], [14, J2E], [32, GD]],
        hits: AN(5, 6, R, 2 * dm, 1.8 * dm, 361, 18, 14) }),
      // jab 3 : elle ramène l'ancre contre elle, puis l'enfonce droit devant en fente (6-7)
      jab3: own({ exact: 1, f: 37, pose: [[0, J2E], [3, M2(84, A({ t: -8, x: -8, A: 70, E: 70 }, ST))], [6, M2(92, A({ t: 26, x: 24, A: 92, E: 0 }, LG)), 'o'], [7, M2(92, A({ t: 26, x: 24, A: 92, E: 0 }, LG))], [20, M2(80, A({ t: 20, x: 18, A: 80, E: 8 }, WD))], [37, GD]],
        hits: AN(6, 7, R * 1.05, 3.5 * dm, 3 * dm, 361, 40, 100) }),
      // incliné avant : l'ancre levée au-dessus de sa tête (7), elle s'abat en diagonale devant elle jusqu'au sol (9-10)
      ftilt: own({ exact: 1, f: 35, pose: [[0, GD], [4, M2(200, A({ t: -10, x: -4, A: 180, E: 20 }, ST))], [7, M2(212, A({ t: -14, A: 190, E: 14 }, TOE))], [9, M2(120, A({ t: 14, x: 10, A: 118, E: 4 }, ST)), 'lin'],
          [10, M2(60, A({ t: 30, x: 16, A: 62, E: 2 }, LG)), 'o'], [18, M2(42, A({ t: 30, x: 16, A: 48, E: 4 }, LG))], [35, GD]],
        hits: AN(9, 10, R * 1.1, 11 * dm, 9.5 * dm, 361, 30, 90) }),
      // incliné haut : un arc au-dessus d'elle, de devant jusque derrière (6-9)
      utilt: own({ exact: 1, f: 32, pose: [[0, GD], [3, M2(50, A({ t: 14, A: 44, E: 10 }, CR))], [6, M2(100, A({ t: 6, A: 96, E: 4 }, ST)), 'lin'], [7, M2(150, A({ t: 0, A: 144, E: 6 }, ST)), 'lin'],
          [8, M2(200, A({ t: -6, A: 180, E: 14 }, ST)), 'lin'], [9, M2(240, A({ t: -10, A: 200, E: 30 }, ST)), 'o'], [18, M2(250, A({ t: -8, A: 204, E: 38 }, ST))], [32, GD]],
        hits: AN(6, 9, R * 1.05, 8 * dm, 7 * dm, 88, 40, 100, { id: 1 }) }),
      // incliné bas : une glissade les pieds devant, l'ancre traînée derrière elle d'une main (7-8, puis plus faible jusqu'à 17)
      dtilt: own({ exact: 1, f: 40, on: (S, F, f) => { if (F.gnd >= 0 && f >= 6 && f <= 18) F.vx = F.face * (f < 12 ? 14 : 8); },  // une longue glissade, comme Cloud
        pose: [[0, GD], [4, M1(-80, A({ t: -10, A: -60, E: 30, a1: 80, e1: 20 }, CR))], [7, M1(-110, A({ t: -30, A: -90, E: 20, a1: 110, e1: 10 }, SL)), 'o'], [17, M1(-112, A({ t: -30, A: -92, E: 20, a1: 110, e1: 10 }, SL))], [40, GD]],
        hits: [hit(7, 8, FT, R * 1.3, 7 * dm, 78, 56, 45, { t: W, id: 1 }), hit(9, 17, FT, R * 1.15, 5 * dm, 78, 44, 40, { t: W, id: 1 })] }),
      // en courant : l'ancre levée (5) s'abat devant elle en pleine course (9-13, puis plus faible jusqu'à 18)
      dashatk: own({ exact: 1, f: 45, keepv: 1, slide: 1, on: (S, F) => { F.vx *= 0.92; }, pose: [[0, P({ t: 10 })], [5, M2(210, A({ t: -6, A: 190, E: 16 }, TOE))], [9, M2(130, A({ t: 10, x: 10, A: 126, E: 4 }, ST)), 'lin'],
          [11, M2(80, A({ t: 24, x: 16, A: 80, E: 2 }, LG)), 'lin'], [13, M2(40, A({ t: 34, x: 20, A: 46, E: 2 }, LG)), 'o'], [18, M2(30, A({ t: 34, x: 20, A: 40, E: 4 }, LG))], [30, M2(40, A({ t: 22, x: 14, A: 44, E: 10 }, WD))], [45, GD]],
        hits: AN(9, 13, R * 1.05, 11 * dm, 9 * dm, 60, 50, 70, { id: 1 }).concat(AN(14, 18, R, 8 * dm, 6.5 * dm, 60, 40, 60, { id: 1 })) }),
      // smash avant : trois coups comme Cloud ; l'ancre basse derrière elle (la charge, 5), un revers devant (19), elle remonte (24),
      // passe au-dessus de sa tête et s'abat devant en fente profonde (28-31)
      fsmash: own({ exact: 1, f: 66, chg: 5, pose: [[0, GD], [5, M2(250, A({ t: -12, x: -8, A: 200, E: 30 }, CR))], [16, M2(232, A({ t: -14, A: 196, E: 20 }, ST))], [19, M2(90, A({ t: 16, x: 10, A: 88, E: 4 }, ST)), 'o'],
          [21, M2(40, A({ t: 18, x: 12, A: 46, E: 6 }, ST))], [24, M2(150, A({ t: 6, x: 12, A: 140, E: 8 }, ST)), 'o'], [26, M2(220, A({ t: -10, x: 8, A: 190, E: 24 }, TOE))],
          [28, M2(110, A({ t: 20, x: 26, A: 108, E: 2 }, LG)), 'lin'], [30, M2(60, A({ t: 36, x: 32, A: 62, E: 0 }, LG)), 'o'], [44, M2(42, A({ t: 34, x: 30, A: 48, E: 2 }, LG))], [66, GD]],
        hits: [rap(19, BL, R * 1.1, 3 * dm, W, 10), rap(24, BL, R * 1.1, 2 * dm, W, 11)].concat(AN(28, 31, R * 1.15, 13 * dm, 12 * dm, 361, 34, 100, { id: 2 })) }),
      // smash haut : accroupie, l'ancre basse devant (la charge, 5) ; un grand arc au-dessus d'elle, de devant jusque derrière (12-16)
      usmash: own({ exact: 1, f: 45, chg: 5, pose: [[0, GD], [5, M2(60, A({ t: 20, A: 56, E: 20 }, CR))], [10, M2(70, A({ t: 16, A: 66, E: 10 }, CR))], [12, M2(76, A({ t: 12, x: 6, A: 74, E: 2 }, ST)), 'lin'],
          [13, M2(140, A({ t: 0, A: 136, E: 4 }, TOE)), 'lin'], [15, M2(220, A({ t: -10, A: 192, E: 16 }, TOE)), 'lin'], [16, M2(250, A({ t: -12, A: 204, E: 30 }, ST)), 'o'], [26, M2(256, A({ t: -10, A: 206, E: 36 }, ST))], [45, GD]],
        hits: AN(12, 14, R * 1.15, 13 * dm, 11 * dm, 88, 36, 100, { id: 1 }).concat(AN(15, 16, R * 1.05, 8 * dm, 7 * dm, 100, 34, 96, { id: 1 })) }),
      // smash bas : un genou presque à terre, un balayage devant au ras du sol (8-9), l'ancre passe sur son dos et balaie derrière (21-23)
      dsmash: own({ exact: 1, f: 49, chg: 2, pose: [[0, GD], [2, M2(250, A({ t: 10, A: 200, E: 40 }, CR))], [8, M2(86, A({ t: 30, x: 8, A: 82, E: 2 }, KN)), 'o'], [13, M2(84, A({ t: 30, x: 8, A: 80, E: 2 }, KN))],
          [17, M2(200, A({ t: 20, A: 170, E: 40 }, KN))], [21, M2(-86, A({ t: 20, x: -8, A: -80, E: 2 }, KN)), 'o'], [30, M2(-88, A({ t: 20, x: -8, A: -82, E: 2 }, KN))], [49, GD]],
        hits: AN(8, 9, R, 3 * dm, 3 * dm, 80, 60, 20, { id: 1 }).concat(AN(21, 23, R * 1.05, 13 * dm, 11 * dm, 30, 36, 102, { id: 2, ax: 1 })) }),
      // neutre aérien : l'ancre fait le tour d'elle, d'au-dessus vers devant, sous ses pieds, puis derrière (5-15)
      nair: own({ exact: 1, f: 38, ll: 9, pose: [[0, GD], [2, M2(210, A({ t: -8, A: 190, E: 20 }, TK))], [5, M2(150, A({ t: 0, A: 144, E: 6 }, TK)), 'lin'], [7, M2(90, A({ t: 8, A: 88, E: 2 }, TK)), 'lin'],
          [9, M2(30, A({ t: 10, A: 36, E: 4 }, TK)), 'lin'], [12, M2(-50, A({ t: 4, A: -44, E: 8 }, TK)), 'lin'], [15, M2(-120, A({ t: -4, A: -100, E: 16 }, TK)), 'o'], [24, M2(-130, A({ t: -4, A: -104, E: 20 }, TK))], [38, GD]],
        hits: AN(5, 15, R * 1.05, 8 * dm, 7 * dm, 361, 30, 80) }, 1),
      // avant aérien : l'ancre levée très haut derrière sa tête (14), elle l'abat devant elle (18-19 : la tête de l'ancre envoie vers le bas),
      // puis l'ancre reste basse (plus faible jusqu'à 25)
      fair: own({ exact: 1, f: 53, ll: 11, pose: [[0, GD], [6, M2(150, A({ t: -6, A: 140, E: 30 }, TK))], [14, M2(200, A({ t: -14, A: 184, E: 20 }, TK))], [18, M2(110, A({ t: 8, A: 106, E: 2 }, TK)), 'lin'],
          [19, M2(40, A({ t: 18, A: 46, E: 2 }, TK)), 'lin'], [22, M2(-10, A({ t: 22, A: 6, E: 4 }, TK)), 'o'], [32, M2(-14, A({ t: 20, A: 2, E: 6 }, TK))], [53, GD]],
        hits: [hit(18, 19, ['tip'], R * 1.15, 14 * dm, 270, 30, 84, { t: W, id: 1 }), hit(18, 19, ['mid', 'w2'], R * 1.05, 13 * dm, 361, 30, 90, { t: W, id: 1 }), hit(20, 25, BL, R, 11 * dm, 361, 24, 84, { t: W, id: 1 })] }, 1),
      // arrière aérien (Cloud) : l'épée-ancre levée au-dessus de la tête, elle se retourne (5) et l'abat en grand arc derrière elle,
      // du haut vers le bas (11-12), puis se remet dans son sens (30)
      bair: own({ exact: 1, f: 42, ll: 8, turn: 5, turnB: 30, pose: [[0, GD], [4, M2(176, A({ t: -8, A: 168, E: 14 }, TK))], [9, M2(216, A({ t: -16, A: 196, E: 20 }, TK))],
          [11, M2(130, A({ t: 10, x: 6, A: 124, E: 4 }, TK)), 'lin'], [12, M2(56, A({ t: 22, x: 10, A: 60, E: 2 }, TK)), 'o'], [22, M2(40, A({ t: 20, x: 8, A: 46, E: 6 }, TK))],
          [30, M2(4, A({ t: 6, A: 10, E: 20 }, TK))], [42, GD]],
        hits: AN(11, 12, R * 1.15, 13 * dm, 11 * dm, 361, 30, 96) }, 1),
      // haut aérien : l'ancre passe de devant à au-dessus de sa tête (8-9) et y reste (plus faible jusqu'à 23)
      uair: own({ exact: 1, f: 44, ll: 9, pose: [[0, GD], [4, M2(80, A({ t: 6, A: 76, E: 30 }, TK))], [8, M2(150, A({ t: 0, A: 146, E: 4 }, TK)), 'lin'], [9, M2(186, A({ t: -4, A: 180, E: 4 }, TK)), 'o'], [23, M2(192, A({ t: -4, A: 184, E: 6 }, TK))], [44, GD]],
        hits: AN(8, 9, R * 1.1, 11 * dm, 9 * dm, 88, 34, 100, { id: 1 }).concat(AN(10, 23, R, 8 * dm, 6 * dm, 88, 30, 80, { id: 1 })) }, 1),
      // bas aérien : l'ancre levée (6), elle la plante tout droit sous ses pieds (11-13 : envoie vers le bas) et l'y laisse (jusqu'à 39)
      dair: own({ exact: 1, f: 64, ll: 16, pose: [[0, GD], [6, M2(170, A({ t: -10, A: 160, E: 30 }, TK))], [11, M2(0, A({ t: 14, A: 2, E: 2 }, TK)), 'o'], [39, M2(0, A({ t: 14, A: 2, E: 2 }, TK))], [64, GD]],
        hits: [hit(11, 13, ['tip'], R * 1.15, 13 * dm, 270, 30, 84, { t: W, id: 1 }), hit(11, 13, ['mid', 'w2'], R * 1.05, 12 * dm, 280, 26, 80, { t: W, id: 1 }), hit(14, 39, BL, R, 8 * dm, 280, 20, 70, { t: W, id: 1 })] }, 1)
    }; },
  // Nyx : la sorcière fait jaillir des épines d'ombre du sol, tourne dans son voile et trace une lune noire au-dessus d'elle
  // Pip : le petit coursier ailé, sur Falco (coups de pied, coups d'aile, salto) et Banjo-Kazooie (la roulade, le coup de bec en
  // avant aérien, les trois coups de pattes derrière). Tous `exact` : mêmes images et dégâts que le modèle (ultimateframedata).
  pip: (C, b, dm) => { const R = C.h * 0.1, A = (...a) => Object.assign({}, ...a), GD = P(STYLE.pip.idle(0)),
      ST = { y: 10, l1: -20, k1: 20, l2: 24, k2: 30 }, CR = { y: 30, l1: -20, k1: 90, l2: 40, k2: 96 }, TK = { l1: 10, k1: 100, l2: 40, k2: 96 },
      FT = ['f2', 'k2'], FB = ['f1', 'k1'], LEGS = ['f1', 'f2', 'k1', 'k2'], WG = ['w2', 'e2'],
      BALL = { t: 40, a1: 120, e1: 120, a2: 110, e2: 120, l1: 60, k1: 130, l2: 70, k2: 130 },
      // un petit coup qui garde l'adversaire dans le coup suivant (comme rap, sur plusieurs images)
      lk = (s, e, at, r, d, id, o) => hit(s, e, at, r, d * dm, 100, 6, 0, A({ id, w: 0, hl: 0.5, ln: 1 }, o));
    return {
      // jab (Falco) : un coup d'aile devant (2), un coup de l'autre aile (3), puis la rafale de coups de pied et le coup final
      jab: own({ exact: 1, f: 22, nx: 'jab2', nw: 7, pose: [[0, GD], [1, P(A(ST, { t: 10, a2: 40, e2: 60 }))], [2, P(A(ST, { t: 18, x: 6, a2: 92, e2: 0, w: 0, a1: -20 })), 'o'], [6, P(A(ST, { t: 18, x: 6, a2: 90, e2: 4, w: 0, a1: -20 }))], [22, GD]],
        hits: [hit(2, 3, WG, R * 1.1, 1.5 * dm, 361, 10, 20)] }),
      jab2: own({ exact: 1, f: 25, nx: 'jabr', nw: 7, pose: [[0, P(A(ST, { t: 18, x: 6, a2: 90, e2: 4, a1: -20 }))], [3, P(A(ST, { t: 20, x: 8, a1: 92, e1: 0, a2: -20, e2: 30 })), 'o'], [7, P(A(ST, { t: 20, x: 8, a1: 90, e1: 4, a2: -20, e2: 30 }))], [25, GD]],
        hits: [hit(3, 4, ['w1', 'e1'], R * 1.1, 1.5 * dm, 361, 10, 20)] }),
      // incliné avant (Falco) : un coup de pied tendu à hauteur de taille (6-8)
      ftilt: own({ exact: 1, f: 24, pose: [[0, GD], [3, P(A(ST, { t: -6, l2: 60, k2: 90, a1: -30, a2: 40 }))], [6, P(A(ST, { t: -12, l2: 88, k2: 0, a1: -40, a2: 30 }, { y: 4 })), 'o'], [10, P(A(ST, { t: -12, l2: 86, k2: 4, a1: -40, a2: 30 }, { y: 4 }))], [24, GD]],
        hits: [hit(6, 8, FT, R * 1.15, 6 * dm, 361, 30, 90), hit(6, 8, ['hip'], R * 1.2, 6 * dm, 361, 30, 90)] }),
      // incliné haut (Falco) : la patte passe devant (5) puis au-dessus de sa tête (12) et l'envoie en l'air
      utilt: own({ exact: 1, f: 29, pose: [[0, GD], [3, P(A(ST, { t: -4, l2: 70, k2: 80, a1: -30, a2: 30 }))], [5, P(A(ST, { t: -16, l2: 130, k2: 10, a1: -40, a2: 20 })), 'o'], [12, P(A(ST, { t: -30, l2: 190, k2: 0, a1: -50, a2: 10 })), 'lin'], [16, P(A(ST, { t: -30, l2: 200, k2: 4, a1: -50, a2: 10 }))], [29, GD]],
        hits: [lk(5, 9, FT, R * 1.1, 3.5, 1), hit(12, 16, FT, R * 1.15, 4 * dm, 88, 50, 120, { id: 2 })] }),
      // incliné bas (Falco) : accroupi, il balaie le sol d'un coup de patte (8-10) et l'envoie en l'air
      dtilt: own({ exact: 1, f: 29, pose: [[0, GD], [5, P(A(CR, { t: 20, l2: 30, k2: 100 }))], [8, P(A(CR, { t: 24, l2: 92, k2: 0, a1: 60, a2: 60 }, { y: 40 })), 'o'], [12, P(A(CR, { t: 24, l2: 90, k2: 4, a1: 60, a2: 60 }, { y: 40 }))], [29, GD]],
        hits: [hit(8, 10, FT, R * 1.2, 13 * dm, 78, 40, 80), hit(8, 10, ['hip'], R * 1.1, 10.5 * dm, 78, 40, 76)] }),
      // en courant (Banjo) : il se roule en boule et file en avant (9-12, puis plus faible jusqu'à 20)
      dashatk: own({ exact: 1, f: 36, keepv: 1, slide: 1, on: (S, F) => { F.vx *= 0.94; },
        pose: [[0, P({ t: 20 })]].concat(spinTo(P(BALL), 6, 22, 0, 720), [[30, P(A(BALL, { r: 720 }))], [36, GD]]),
        hits: [hit(9, 12, ['c'], 40, 12 * dm, 45, 50, 70, { id: 1 }), hit(13, 20, ['c'], 36, 8 * dm, 45, 40, 60, { id: 1 })] }),
      // smash avant (Falco) : l'aile ramenée derrière (la charge), puis un grand coup d'aile devant (17-19)
      fsmash: own({ exact: 1, f: 48, chg: 10, pose: [[0, GD], [10, P(A(ST, { t: -14, x: -6, a2: 200, e2: 20, a1: 60 }))], [17, P(A(ST, { t: 26, x: 12, a2: 80, e2: 0, w: 0, a1: -40 }, { l2: 50, k2: 40, y: 18 })), 'o'], [24, P(A(ST, { t: 26, x: 12, a2: 60, e2: 10, a1: -40 }, { l2: 50, k2: 40, y: 18 }))], [48, GD]],
        hits: [hit(17, 19, ['w2'], R * 1.4, 16 * dm, 361, 30, 98), hit(17, 19, ['e2'], R * 1.1, 12 * dm, 361, 28, 92)] }),
      // smash haut (Falco) : un salto arrière, un premier coup de patte (7) puis le grand (13-20)
      usmash: own({ exact: 1, f: 49, chg: 4, noPlant: 1, pose: [[0, GD], [4, P(A({ t: 20, l1: -20, k1: 80, l2: 30, k2: 90, a1: 30, a2: 30 }, { y: 20 }))],
          [7, P({ y: -20, t: 0, l2: 150, k2: 0, l1: -20, k1: 60, a1: -60, a2: -50, r: -90 }), 'o'], [13, P({ y: -24, t: 0, l2: 170, k2: 0, l1: -20, k1: 60, a1: -60, a2: -50, r: -200 }), 'lin'],
          [20, P({ y: -10, t: 0, l2: 160, k2: 10, l1: -20, k1: 60, a1: -60, a2: -50, r: -330 }), 'lin'], [28, P(A(ST, {}, { r: -360 }))], [49, P({ r: -360 })]],
        hits: [lk(7, 12, FT, R * 1.2, 4, 1), hit(13, 20, FT, R * 1.3, 13 * dm, 85, 40, 105, { id: 2 })] }),
      // smash bas (Falco) : le grand écart, une patte de chaque côté (8-10)
      dsmash: own({ exact: 1, f: 46, chg: 4, pose: [[0, GD], [4, P(A(CR, { t: 10, a1: 120, a2: 120 }))], [8, P({ y: 44, t: 0, l1: -96, k1: 0, l2: 96, k2: 0, a1: 150, a2: 150 }), 'o'], [14, P({ y: 44, t: 0, l1: -94, k1: 2, l2: 94, k2: 2, a1: 150, a2: 150 })], [46, GD]],
        hits: [hit(8, 10, FT, R * 1.2, 15 * dm, 30, 30, 92), hit(8, 10, FB, R * 1.2, 15 * dm, 30, 30, 92, { ax: 1 })] }),
      // neutre aérien (Falco) : il tourne sur lui-même pattes tendues (3, 6, 10) et la dernière touche repousse (17-18)
      nair: aer({ exact: 1, f: 46, ll: 9, pose: [[0, GD]].concat(spinTo(P({ t: 0, a1: -90, e1: 0, a2: 90, e2: 0, w: 0, l1: -60, k1: 0, l2: 60, k2: 0 }), 3, 18, 0, 1080), [[24, P(A(TK, { r: 1080 }))], [46, P({ r: 1080 })]]),
        hits: [lk(3, 5, LEGS, R * 1.05, 3, 10, { ln: 2 }), lk(6, 9, LEGS, R * 1.05, 2, 11, { ln: 2 }), lk(10, 13, LEGS, R * 1.05, 2, 12, { ln: 2 }), hit(17, 18, LEGS, R * 1.15, 4 * dm, 361, 30, 100, { id: 20 })] }),
      // avant aérien (Banjo, le coup de bec de Kazooie) : il se ramasse puis plonge la tête la première, bec en avant (15-17)
      fair: aer({ exact: 1, f: 51, ll: 11, pose: [[0, GD], [8, P(A(TK, { t: -24, h: -20, a1: 150, a2: 160 }))], [15, P(A(TK, { t: 60, h: 20, x: 10, a1: -100, a2: -90, e1: 0, e2: 0 })), 'o'], [22, P(A(TK, { t: 56, h: 16, x: 8, a1: -100, a2: -90 }))], [51, GD]],
        hits: [hit(15, 17, ['hd'], R * 1.4, 15 * dm, 361, 30, 96), hit(15, 17, ['sh'], R * 1.2, 12 * dm, 361, 28, 90)] }),
      // arrière aérien (Banjo) : trois coups de pattes derrière lui (8, 12, puis le dernier qui éjecte à 16)
      bair: aer({ exact: 1, f: 43, ll: 18, pose: [[0, GD], [5, P(A(TK, { t: 20 }))], [8, P({ t: 26, l1: -110, k1: 0, l2: 40, k2: 96 }), 'o'], [11, P(A(TK, { t: 24 }))], [12, P({ t: 26, l1: 10, k1: 100, l2: -110, k2: 0 }), 'o'], [15, P(A(TK, { t: 24 }))],
          [16, P({ t: 30, l1: -116, k1: 0, l2: -104, k2: 0 }), 'o'], [24, P({ t: 28, l1: -112, k1: 4, l2: -100, k2: 4 })], [43, GD]],
        hits: [lk(8, 9, FB, R * 1.1, 1.6, 1, { ax: 1 }), lk(12, 13, FT, R * 1.1, 1.6, 2, { ax: 1 }), hit(16, 17, LEGS, R * 1.2, 4.8 * dm, 361, 45, 110, { id: 3, ax: 1 })] }),
      // haut aérien (Falco) : un salto, la patte frappe au-dessus de sa tête (7-11)
      uair: aer({ exact: 1, f: 33, ll: 9, pose: [[0, GD], [4, P(A(TK, { t: 10 }))], [7, P({ t: -10, l2: 170, k2: 0, l1: 10, k1: 100, a1: -60, a2: -40, r: -40 }), 'o'], [11, P({ t: -10, l2: 200, k2: 0, l1: 10, k1: 100, a1: -60, a2: -40, r: -90 }), 'lin'], [20, P(A(TK, { r: -360 }))], [33, P({ r: -360 })]],
        hits: [hit(7, 11, FT, R * 1.2, 9 * dm, 85, 35, 110)] }),
      // bas aérien (Falco) : les deux pattes tendues vers le bas (10-14, envoie vers le sol), puis plus faible
      dair: aer({ exact: 1, f: 43, ll: 11, pose: [[0, GD], [6, P(A(TK, { t: 0, a1: 150, a2: 160 }))], [10, P({ t: 0, l1: -8, k1: 0, l2: 8, k2: 0, a1: 160, a2: 170, y: -10 }), 'o'], [24, P({ t: 0, l1: -8, k1: 4, l2: 8, k2: 4, a1: 160, a2: 170, y: -10 })], [43, GD]],
        hits: [hit(10, 14, ['f1', 'f2'], R * 1.15, 13 * dm, 280, 25, 85), hit(15, 24, ['f1', 'f2'], R, 8 * dm, 60, 30, 70)] }),
    };
  },
  // Sable : la chasseuse de primes sur le corps et les coups de Zero Suit Samus (ultimateframedata) : de longues jambes qui frappent
  // presque tout (bottes à réacteurs), le pistolet paralysant dans la main de devant. Tous `exact` : mêmes images et dégâts que ZSS.
  sable: (C, b, dm) => { const R = C.h * 0.1, A = (...a) => Object.assign({}, ...a), GD = P(STYLE.sable.idle(0)),
      ST = { y: 12, l1: -24, k1: 20, l2: 28, k2: 30 }, CR = { y: 34, l1: -20, k1: 90, l2: 40, k2: 96 }, TK = { l1: 10, k1: 100, l2: 40, k2: 96 },
      FT = ['f2', 'k2'], FB = ['f1', 'k1'], LEGS = ['f1', 'f2', 'k1', 'k2'], US = LEGS.concat(['hip', 'w1', 'w2']), E = { t: 'e' },
      HS = { y: 24, t: 0, a1: 180, e1: 0, a2: 180, e2: 0, r: 180 },  // en équilibre sur les mains
      lk = (s, e, at, r, d, id, o) => hit(s, e, at, r, d * dm, 100, 6, 0, A({ id, w: 0, hl: 0.5, ln: 1 }, o));
    return {
      // jab : un coup de poing (2-3), un autre de l'autre main (2-3), puis un coup de coude qui projette en biais (3-4 : 3 %, 45°, 60 / 100)
      jab: own({ exact: 1, f: 23, nx: 'jab2', nw: 6, pose: [[0, GD], [2, P(A(ST, { t: 14, x: 6, a2: 92, e2: 0, a1: -20 })), 'o'], [6, P(A(ST, { t: 14, x: 6, a2: 90, e2: 4, a1: -20 }))], [23, GD]],
        hits: [hit(2, 3, ['w2', 'e2'], R * 1.1, 1.5 * dm, 361, 20, 50)] }),
      jab2: own({ exact: 1, f: 25, nx: 'jab3', nw: 6, pose: [[0, P(A(ST, { t: 14, x: 6, a2: 90, e2: 4, a1: -20 }))], [2, P(A(ST, { t: 18, x: 8, a1: 92, e1: 0, a2: -10, e2: 40 })), 'o'], [6, P(A(ST, { t: 18, x: 8, a1: 90, e1: 4, a2: -10, e2: 40 }))], [25, GD]],
        hits: [hit(2, 3, ['w1', 'e1'], R * 1.1, 1.5 * dm, 361, 30, 40)] }),
      jab3: own({ exact: 1, f: 34, pose: [[0, GD], [2, P(A(ST, { t: 6, a2: 40, e2: 130 }))], [3, P(A(ST, { t: 22, x: 12, a2: 85, e2: 120, a1: -30 })), 'o'], [8, P(A(ST, { t: 22, x: 12, a2: 84, e2: 122, a1: -30 }))], [34, GD]],
        hits: [hit(3, 4, ['e2', 'sh'], R * 1.3, 3 * dm, 45, 60, 100)] }),
      // incliné avant : un coup de pied tendu, plus fort au bout du pied (6-8)
      ftilt: own({ exact: 1, f: 28, pose: [[0, GD], [3, P(A(ST, { t: -6, l2: 60, k2: 90, a1: -30, a2: 40 }))], [6, P(A(ST, { t: -16, l2: 92, k2: 0, a1: -40, a2: 30 })), 'o'], [10, P(A(ST, { t: -16, l2: 90, k2: 4, a1: -40, a2: 30 }))], [28, GD]],
        hits: [hit(6, 8, ['f2'], R * 1.1, 8 * dm, 361, 30, 100), hit(6, 8, ['k2', 'hip'], R * 1.15, 6.5 * dm, 361, 30, 100)] }),
      // incliné haut : la jambe monte devant elle et ramène l'adversaire au-dessus d'elle (3-4), puis le coup de hache (9-10 : 7 %, 90°)
      utilt: own({ exact: 1, f: 45, pose: [[0, GD], [3, P(A(ST, { t: -10, l2: 150, k2: 0, a1: -40, a2: 20 })), 'o'], [6, P(A(ST, { t: -20, l2: 190, k2: 0, a1: -50, a2: 10 }))], [9, P(A(ST, { t: -10, l2: 140, k2: 0, a1: -40, a2: 20 })), 'o'],
          [14, P(A(ST, { t: -6, l2: 120, k2: 10 }))], [45, GD]],
        hits: [hit(3, 4, FT, R * 1.15, 5 * dm, 130, 50, 35, { id: 1, ln: 1 }), hit(9, 10, FT, R * 1.25, 7 * dm, 90, 70, 90, { id: 2 })] }),
      // incliné bas : accroupie, un coup de pied rasant qui envoie en l'air (8-9)
      dtilt: own({ exact: 1, f: 30, pose: [[0, GD], [5, P(A(CR, { t: 20, l2: 30, k2: 100 }))], [8, P(A(CR, { t: 24, l2: 90, k2: 0, a1: 60, a2: 60 }, { y: 40 })), 'o'], [12, P(A(CR, { t: 24, l2: 88, k2: 4, a1: 60, a2: 60 }, { y: 40 }))], [29, GD]],
        hits: [hit(8, 9, ['f2'], R * 1.2, 8 * dm, 70, 60, 85), hit(8, 9, ['k2', 'hip'], R * 1.1, 6 * dm, 70, 60, 85)] }),
      // en courant : elle saute les deux pieds en avant (7-9, puis plus faible jusqu'à 19)
      dashatk: own({ exact: 1, f: 51, keepv: 1, slide: 1, noPlant: 1, on: (S, F) => { F.vx *= 0.93; },
        pose: [[0, P({ t: 14 })], [4, P(A(TK, { t: -10, y: -10 }))], [7, P({ t: -30, y: -10, l1: 80, k1: 10, l2: 96, k2: 0, a1: -60, a2: -40 }), 'o'], [19, P({ t: -30, y: -8, l1: 78, k1: 14, l2: 94, k2: 4, a1: -60, a2: -40 })], [32, P(A(ST, { t: 6 }))], [51, GD]],
        hits: [hit(7, 9, LEGS, R * 1.2, 8 * dm, 70, 100, 40, { id: 1 }), hit(10, 19, LEGS, R * 1.1, 5 * dm, 60, 80, 40, { id: 1 })] }),
      // smash avant : un premier coup de pied (13-14) qui garde l'adversaire, puis un grand coup de pied tendu (26-28)
      fsmash: own({ exact: 1, f: 64, chg: 9, pose: [[0, GD], [9, P(A(ST, { t: 6, l2: 40, k2: 80, a1: 40, a2: 20 }))], [13, P(A(ST, { t: -16, l2: 92, k2: 0, a1: -40, a2: 30 })), 'o'], [18, P(A(ST, { t: -10, l2: 60, k2: 40 }))],
          [22, P(A(ST, { t: 20, l2: 20, k2: 60, a1: 60, a2: 50 }))], [26, P(A(ST, { y: 6, t: -24, l2: 100, k2: 0, a1: -50, a2: 30 })), 'o'], [32, P(A(ST, { y: 6, t: -24, l2: 98, k2: 4, a1: -50, a2: 30 }))], [64, GD]],
        hits: [hit(13, 14, FT, R * 1.2, 5 * dm, 40, 0, 100, { id: 1, w: 68, ln: 1 }), hit(26, 28, ['f2'], R * 1.3, 11 * dm, 361, 28, 106, { id: 2 }), hit(26, 28, ['k2', 'hip'], R * 1.2, 11 * dm, 361, 28, 97, { id: 2 })] }),
      // smash haut : en équilibre sur les mains, les jambes ouvertes tournent au-dessus d'elle (10-11, petits coups, puis 28-29)
      usmash: own({ exact: 1, f: 48, chg: 4, noPlant: 1, pose: [[0, GD], [4, P(A(CR, { t: 30, a1: 120, a2: 110 }))],
          ...[10, 14, 17, 20, 23, 26].map((f, i) => [f, P(A(HS, i % 2 ? { l1: 80, k1: 0, l2: -80, k2: 0 } : { l1: -80, k1: 0, l2: 80, k2: 0 })), i ? 'lin' : 'o']),
          [28, P(A(HS, { l1: -20, k1: 0, l2: 20, k2: 0 })), 'o'], [36, P(A(CR, { t: 20 }))], [48, GD]],
        hits: [hit(10, 11, US, R * 1.4, 4 * dm, 110, 0, 30, { id: 1, w: 150, ln: 1 })].concat([14, 17, 20, 23, 26].map((f, i) => hit(f, f, US, R * 1.4, 0.8 * dm, 90, 45, 25, { id: 2 + i, ln: 2 })),
          [hit(28, 29, US, R * 1.5, 3 * dm, 80, 45, 212, { id: 8 })]) }),
      // smash bas : le pistolet pointé au sol devant elle, une décharge paralysante (20-24, devant seulement) : l'adversaire reste figé, prêt à prendre un smash
      dsmash: own({ exact: 1, f: 41, chg: 15, on: (S, F, f) => { if (f === 20) evt(S, { t: 'boom', x: F.x + F.face * 40, y: F.y - 10, r: 46 }); },
        pose: [[0, GD], [15, P(A(CR, { t: 10, a2: 40, e2: 30, a1: 20 }))], [20, P(A(CR, { t: 20, a2: 0, e2: 0, a1: 30 })), 'o'], [26, P(A(CR, { t: 20, a2: 2, e2: 2, a1: 30 }))], [41, GD]],
        hits: [hit(20, 24, ['w2'], R * 1.5, 8 * dm, 60, 0, 90, A({ hs: 44, dx: 30, dy: 10 }, E)), hit(20, 24, ['w2'], R * 1.3, 6 * dm, 60, 0, 85, A({ hs: 40, dx: 70, dy: 14 }, E))] }),  // hs : paralysée, elle reste figée
      // neutre aérien : un coup de pied devant (10-11), puis un autre derrière (15-16)
      nair: aer({ exact: 1, f: 51, ll: 8, pose: [[0, GD], [6, P(A(TK, { t: 10 }))], [10, P({ t: 0, l1: 10, k1: 100, l2: 92, k2: 0, a1: -40, a2: 30 }), 'o'], [13, P(A(TK, {}))], [15, P({ t: 10, l1: -100, k1: 0, l2: 40, k2: 96, a1: 40, a2: -20 }), 'o'],
          [22, P({ t: 10, l1: -98, k1: 4, l2: 40, k2: 96 })], [51, GD]],
        hits: [hit(10, 11, FT, R * 1.2, 8 * dm, 55, 38, 96, { id: 1 }), hit(15, 16, FB, R * 1.2, 8 * dm, 55, 38, 96, { id: 2, ax: 1 })] }),
      // avant aérien : deux coups de pied devant (6-7 qui garde l'adversaire, puis 13-14)
      fair: aer({ exact: 1, f: 46, ll: 10, pose: [[0, GD], [3, P(A(TK, { t: 6 }))], [6, P({ t: -6, l1: 10, k1: 100, l2: 88, k2: 0, a1: -40, a2: 30 }), 'o'], [10, P(A(TK, { t: 4 }))], [13, P({ t: -10, l1: 92, k1: 0, l2: 30, k2: 100, a1: -40, a2: 30 }), 'o'],
          [20, P({ t: -10, l1: 90, k1: 4, l2: 30, k2: 100 })], [46, GD]],
        hits: [hit(6, 7, FT, R * 1.15, 5 * dm, 361, 55, 50, { id: 1, ln: 1 }), hit(13, 14, FB, R * 1.2, 7 * dm, 361, 40, 104, { id: 2 })] }),
      // arrière aérien : un coup de pied de mule derrière elle (8-9), plus fort au bout du pied
      bair: aer({ exact: 1, f: 40, ll: 10, pose: [[0, GD], [5, P(A(TK, { t: 20 }))], [8, P({ t: 30, l1: 10, k1: 100, l2: -110, k2: 0, a1: 60, a2: 40 }), 'o'], [14, P({ t: 28, l1: 10, k1: 100, l2: -108, k2: 4 })], [40, GD]],
        hits: [hit(8, 9, ['f2'], R * 1.2, 12 * dm, 361, 42, 98, { id: 1, ax: 1 }), hit(8, 9, ['k2'], R * 1.1, 10 * dm, 361, 42, 98, { id: 1, ax: 1 })] }),
      // haut aérien : un ciseau, les jambes passent au-dessus de sa tête (6-12 : 6,5 %, 80°) ; il s'enchaîne sur lui-même
      uair: aer({ exact: 1, f: 34, ia: 25, ll: 5, pose: [[0, GD], [3, P(A(TK, { t: 10 }))], [6, P({ t: -10, l1: 120, k1: 0, l2: 200, k2: 0, a1: -60, a2: -40 }), 'o'], [12, P({ t: -10, l1: 200, k1: 0, l2: 130, k2: 0, a1: -60, a2: -40 }), 'lin'], [18, P(A(TK, {}))], [34, GD]],
        hits: [hit(6, 12, LEGS, R * 1.2, 6.5 * dm, 80, 30, 125)] }),
      // bas aérien : elle s'arrête en l'air (1-13), puis plonge en biais talon en avant (14 jusqu'au sol) : le talon envoie au sol (6 %, 278°),
      // le reste de la jambe vers le haut (5 %, 80°) ; si elle touche quelqu'un, elle rebondit dessus et peut agir de nouveau
      dair: aer({ exact: 1, f: 67, ll: 24, pose: [[0, GD], [8, P(A(TK, { t: -10, a1: 150, a2: 160 }))], [14, P({ t: 20, l1: 20, k1: 30, l2: 30, k2: 0, a1: 140, a2: 150 }), 'o'], [49, P({ t: 20, l1: 20, k1: 30, l2: 30, k2: 2, a1: 140, a2: 150 })], [67, GD]],
        on: (S, F, f) => { if (f < 14) F.vy = Math.min(F.vy, 1); if (f >= 14 && f <= 49) { F.vx = F.face * 10; F.vy = 24; } },
        onHit: (S, A) => { A.vy = -15; A.vx *= 0.3; setAct(A, 'fall'); },
        hits: [hit(14, 49, ['f2'], R * 1.15, 6 * dm, 278, 35, 90, { id: 1 }), hit(14, 49, ['k2', 'hip'], R * 1.1, 5 * dm, 80, 35, 60, { id: 1 })] }),
    };
  },
};
