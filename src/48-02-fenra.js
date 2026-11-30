// 12. Runa (avant : Fenra la louve, refaite d'après le retour de Nolan), la lame aux cinq runes. Une grande épée longue et lente
// (repères : Shulk dans Smash Ultimate) ; bas B change de posture : Vitesse, Saut, Armure, Force, Bouclier (STANCES, 30-sim.js).
// L'identifiant reste « fenra » : les sauvegardes, les succès et les statistiques suivent.
// Ses coups normaux : les images de Shulk, à la portée de sa grande lame
FRAMES.monado = { jab: [5, 1, 25], jab2: [5, 1, 33], jab3: [6, 2, 44], ftilt: [12, 2, 43], utilt: [11, 13, 39], dtilt: [10, 2, 31], dashatk: [12, 2, 40],
  fsmash: [23, 1, 67], usmash: [18, 16, 67], dsmash: [18, 25, 82], nair: [13, 18, 59, 6], fair: [14, 5, 41, 10], bair: [19, 3, 54, 11], uair: [14, 13, 54, 9], dair: [14, 12, 60, 14] };  // les vraies images de Shulk (ultimateframedata)
STYLE.fenra = {  // la guerrière : de trois quarts, la grande lame tenue basse en travers, pointe vers l'avant
  idle: t => { const b = Math.sin(t * 0.045); return { t: 6, h: -2, y: 12 + b * 1.4, l1: -26, k1: 20, l2: 28, k2: 22, a1: 30, e1: 70 + b * 3, a2: 46 + b * 2, e2: 30, w: 38 - b * 2 }; },
  walk: { t: 8, a1: 30, e1: 64, s1: 6, a2: 46, e2: 30, s2: 4, w: 38 },
  win: t => { const b = Math.sin(t * 0.05); return { t: -2, h: -8, y: 4, l1: -18, l2: 22, a1: -20, e1: 40, a2: 178 + b * 2, e2: 0, w: 0 }; },  // la lame dressée vers le ciel, les runes allumées
};
MOVES.fenra = { arch: 'monado', tempo: 1, pum: { d: 1.6, cd: 9 }, mv: (C, b) => Object.assign(grabMv(C, { s: 7, f: 36, r: 0.1 }), {
  fthrow: thrw(b, 'fthrow', { d: 7, a: 40, b: 60, g: 70 }), bthrow: thrw(b, 'bthrow', { d: 9, a: 45, b: 55, g: 84 }),
  uthrow: thrw(b, 'uthrow', { d: 8, a: 90, b: 70, g: 72 }), dthrow: thrw(b, 'dthrow', { d: 5, a: 70, b: 60, g: 46 }) }) };
mk({ id: 'fenra', bal: 1.07, nom: 'Runa', titre: 'Lame aux cinq runes', h: 174, r: 26, w: 97, wpn: 118, walk: 7.6, run: 12.4, dash: 13.2, air: 8.6, aacc: 0.5, grav: 0.8, fall: 13.4, ffall: 20.5, jv: 19, shv: 12.5, djv: 18, kit: { dm: 1.05 },
  // la jauge : le temps qui reste à la posture (de sa couleur), puis l'attente (grise) ; pleine et claire quand elle peut en prendre une
  spec: {
    // VISION (le contre de Shulk, bas B) : elle voit le coup venir (7-41) ; frappée, elle s'efface et riposte d'une taille en avançant,
    // plus forte si le coup reçu était fort
    dspec: { f: 69, air: 1, ll: 10, ctr: [7, 41], pose: guardP(69, 6, 42),
      onCtr: (S, F, A, h) => { F.face = sgn(A.x - F.x); startMove(S, F, 'ctrhit'); F.inv = 24; F.m.dmul = Math.max(1, (h && h.d || 0) * 1.3 / 10); } },
    ctrhit: { f: 40, air: 1, ll: 10, on: (S, F, f) => { if (f >= 3 && f <= 8) F.vx = F.face * 9; else F.vx *= 0.8; },
      pose: [[0, P({ t: -14, a2: 200, e2: 0, w: 10, x: -6 })], [5, P({ t: 30, x: 22, a2: 66, e2: 0, w: 0, l2: 52, k2: 30, l1: -52, k1: 0 }), 'o'], [16, P({ t: 30, x: 22, a2: 60, e2: 0, w: 0, l2: 52, k2: 30, l1: -52 })], [40, P()]],
      hits: [hit(5, 8, ['tip', 'mid', 'w2'], 28, 10, 361, 60, 90)] },
    // ENTAILLE DORSALE (Back Slash) : un bond en arc vers l'avant, la lame tombe de haut à l'image 22 ; dans le dos de l'adversaire,
    // elle fait plus mal (+6 %, comme Shulk : 16 au lieu de 10)
    sspec: { f: 71, air: 1, ll: 24, keepv: 1, on: (S, F, f) => { if (f === 8) { toAir(F); F.vx = F.face * 9; F.vy = -12; } if (f > 32 && F.gnd >= 0) F.vx *= 0.8; },
      pose: [[0, P()], [7, P({ y: 22, t: 22, a2: 160, e2: 10, w: 20, l1: -30, k1: 80, l2: 40, k2: 90 })], [18, P({ t: -18, a2: 196, e2: 0, w: 10, l1: -20, k1: 60, l2: 30, k2: 90 })],
        [22, P({ t: 36, x: 10, a2: 56, e2: 0, w: 0, l1: -30, k1: 40, l2: 30, k2: 80 }), 'o'], [40, P({ t: 34, x: 10, a2: 50, e2: 4, w: 0, l1: -30, k1: 40, l2: 30, k2: 80 })], [71, P()]],
      hits: [hit(22, 31, ['tip', 'mid', 'w2'], 30, 10, 361, 50, 82)],
      onHit: (S, A, T) => { if (sgn(T.x - A.x) === T.face) { T.dmg += 6 * (CHARS[A.ci].bal || 1); evt(S, { t: 'pop', x: T.x, y: T.y - CHARS[T.ci].h, k: 'abs', p: A.port }); } } },
    // TAILLE AÉRIENNE (Air Slash) : elle monte en taillant (10-14) ; B de nouveau avant l'image 28 : une deuxième taille plus haut
    // qui éjecte ; chute sans défense après
    uspec: { f: 56, air: 1, help: 1, lg: 12, hll: 24,
      pose: [[0, P({ y: 20, t: 16, a2: 20, e2: 30, w: 0, l1: -30, k1: 70, l2: 40, k2: 80 })], [10, P({ t: 6, x: 6, a2: 96, e2: 0, w: 0, l1: -20, k1: 50, l2: 30, k2: 70 }), 'o'],
        [14, P({ t: -12, a2: 182, e2: 0, w: 0, l1: -20, k1: 60, l2: 30, k2: 90 }), 'o'], [30, P({ t: -12, a2: 186, e2: 0, w: 0, l1: -20, k1: 60, l2: 30, k2: 90 })], [56, P({ a2: 150, e2: 20, w: 20 })]],
      on: (S, F, f, K) => { if (f === 10) rise(F, 21, K.sx * 3); if (!K.hold(B_B)) F.m.rel = 1; else if (F.m.rel && f >= 11 && f <= 28) F.m.two = 1;
        if (f === 30 && F.m.two) startMove(S, F, 'uspec2'); },
      hits: [hit(10, 14, ['tip', 'mid', 'w2'], 30, 5, 80, 66, 30, { id: 1 })] },
    uspec2: { f: 44, air: 1, help: 1, lg: 10, hll: 24, st: (S, F) => { rise(F, 13, F.vx / 2); },
      pose: [[0, P({ t: 20, a2: 40, e2: 0, w: 0 })], [3, P({ t: -14, a2: 178, e2: 0, w: 0, l1: -20, k1: 60, l2: 30, k2: 90 }), 'o'], [12, P({ t: -16, a2: 186, e2: 0, w: 0, l1: -20, k1: 60, l2: 30, k2: 90 })], [44, P({ a2: 150, e2: 20, w: 20 })]],
      hits: [hit(3, 7, ['tip', 'mid', 'w2'], 32, 4.5, 70, 64, 110, { id: 2 })] },
    // LES RUNES (les Arts Monado) : elle lève la lame, une rune s'allume : la posture suivante (Vitesse → Saut → Armure → Force →
    // Bouclier → Vitesse…), comme les Arts de Shulk (neutral B) ; elle reste jusqu'à la suivante, sans jauge ni attente (choix de Nolan)
    nspec: { f: 28, air: 1, ll: 8, util: 1,
      pose: [[0, P()], [6, P({ t: -6, h: -10, a1: 150, e1: 30, a2: 170, e2: 0, w: 0 })], [9, P({ t: -8, h: -14, a1: 160, e1: 20, a2: 178, e2: 0, w: 0 }), 'o'], [16, P({ t: -8, h: -14, a1: 160, e1: 20, a2: 178, e2: 0, w: 0 })], [28, P()]],
      on: (S, F, f) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 3); if (f !== 9) return;
        F.stc = F.stc % 5 + 1; F.stT = 0; evt(S, { t: 'stance', p: F.port, x: F.x, y: F.y - 120, k: F.stc }); } },  // la rune reste jusqu'à la suivante : on tourne en boucle, sans attente
  } });
// les jabs de Shulk durent longtemps (25 et 33 images) mais s'enchaînent tôt : la suite se lance dès l'image 10
{ const M = CHARS.find(c => c.id === 'fenra').moves; M.jab.nw = 10; M.jab2.nw = 11; }
