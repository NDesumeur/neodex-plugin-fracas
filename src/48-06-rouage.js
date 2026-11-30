// 16. Rouage, machine à vapeur sur une roue (body 'wheel' : une tige qui se tasse au-dessus d'une seule roue). Léger et très
// rapide. Il cogne avec ses deux poings à piston.
// Refait sur Pichu (choix de Nolan, 30/11) : petit et vif, la vapeur à la place de l'électricité, et sa chaudière le brûle un peu.
const RO = o => P(Object.assign({ t: 4, pl: 1, a1: 40, e1: 90, a2: 60, e2: 100, w: 0 }, o));  // en garde, les deux poings levés
// la surchauffe (comme Pichu qui se blesse avec son électricité) : quand le coup touche, la chaudière le brûle un peu
const boil = d => (S, A) => { A.dmg = Math.min(999, A.dmg + d); };
MOVES.rouage = { arch: 'light', pum: { d: 1.4, cd: 13 }, mv: (C, b, dm) => { const R = C.h * 0.1, N = { t: 'n' }, F2 = ['w2', 'e2'], F1 = ['w1', 'e1'], FB = F1.concat(F2), A = o => RO(Object.assign({ pl: 0 }, o));
  const SPIN = (r, o) => Object.assign(RO(Object.assign({ a1: -90, e1: 0, a2: 90, e2: 0, t: 6 }, o)), { r });
  const puff = (dx, dy, vx) => (S, F) => spawnProj(S, F, { k: 'steam', dx, dy, vx: vx || 0, life: 10, r: 24, d: 0.1, a: 361, b: 0, kg: 0, pierce: 1, ghost: 1 });
  // les coups de Pichu (Smash Ultimate), image par image ; la vapeur remplace l'électricité, et comme lui il se brûle un peu (boil)
  return Object.assign(grabMv(C, { s: 6, f: 31, r: 0.12, pose: RO({ t: 16, x: 10, a1: 70, e1: 10, a2: 80, e2: 0 }) }), {
    // des petits crochets très rapides, puis un coup des deux poings
    jab: { f: 16, exact: 1, nx: 'jab2', nw: 7, pose: [[0, P()], [1, RO({ a2: 40, e2: 120, t: 0 })], [2, RO({ a2: 88, e2: 10, t: 12, x: 6 }), 'o'], [5, RO({ a2: 86, e2: 12, t: 12, x: 6 })], [16, P()]], hits: [hit(2, 3, F2, R * 1.1, 1.4 * dm, 361, 18, 15, N)] },
    jab2: { f: 16, exact: 1, nx: 'jab3', nw: 7, pose: [[0, RO({ a2: 86, e2: 12, t: 12, x: 6 })], [1, RO({ a1: 40, e1: 120, a2: 50, e2: 110, t: 4 })], [2, RO({ a1: 90, e1: 10, a2: 50, e2: 110, t: 14, x: 8 }), 'o'], [5, RO({ a1: 88, e1: 12, a2: 50, e2: 110, t: 14, x: 8 })], [16, P()]], hits: [hit(2, 3, F1, R * 1.1, 1.4 * dm, 361, 18, 15, N)] },
    jab3: { f: 24, exact: 1, pose: [[0, RO({ t: 4 })], [2, RO({ a1: 20, e1: 120, a2: 20, e2: 120, t: -6 })], [3, RO({ a1: 90, e1: 0, a2: 92, e2: 0, t: 16, x: 10 }), 'o'], [7, RO({ a1: 88, e1: 2, a2: 90, e2: 2, t: 16, x: 10 })], [24, P()]], hits: [hit(3, 4, FB, R * 1.2, 3 * dm, 361, 50, 90, N)] },
    // un poing tendu, une bouffée de vapeur au bout (5-12)
    ftilt: { f: 24, exact: 1, on: (S, F, f) => { if (f === 5) puff(80, -90, 2)(S, F); }, onHit: boil(1.2), pose: [[0, P()], [3, RO({ a2: 10, e2: 120, t: -4 })], [5, RO({ a2: 90, e2: 0, t: 16, x: 14 }), 'o'], [12, RO({ a2: 88, e2: 2, t: 16, x: 14 })], [24, P()]],
      hits: [hit(5, 12, ['w2'], R * 1.4, 8 * dm, 361, 40, 80, N), hit(5, 12, ['e2', 'hip'], R * 1.2, 7 * dm, 361, 40, 75, Object.assign({ dx: 20 }, N))] },
    // les deux bras balaient au-dessus de lui (7-14) : il enchaîne
    utilt: { f: 23, exact: 1, pose: [[0, P()], [5, RO({ a1: -20, e1: 30, a2: 160, e2: 20, t: 6 })], [7, RO({ a1: 60, e1: 10, a2: 170, e2: 0, t: 0 }), 'o'], [11, RO({ a1: 170, e1: 0, a2: 120, e2: 10, t: -6 }), 'lin'], [14, RO({ a1: 200, e1: 0, a2: 60, e2: 10, t: 0 })], [23, P()]],
      hits: [hit(7, 14, FB.concat(['hd']), R * 1.4, 5 * dm, 96, 40, 110, N), hit(7, 9, ['hip'], R * 1.5, 5 * dm, 96, 40, 110, Object.assign({ dx: 34 }, N))] },
    // tassé, un poing au ras du sol (7-8)
    dtilt: { f: 18, exact: 1, pose: [[0, P()], [5, RO({ y: 24, t: 26, a2: 40, e2: 60 })], [7, RO({ y: 24, t: 28, a2: 62, e2: 0, x: 10 }), 'o'], [9, RO({ y: 24, t: 28, a2: 60, e2: 4, x: 10 })], [18, P()]], hits: [hit(7, 8, F2.concat(['hip']), R * 1.25, 6 * dm, 80, 40, 60, N)] },
    // il se jette tête la première sur sa roue (6-9 fort, 10-15 plus faible)
    dashatk: { f: 34, exact: 1, keepv: 1, slide: 1, on: (S, F, f) => { F.vx *= f < 15 ? 0.97 : 0.82; }, pose: [[0, RO({ t: 14 })], [6, RO({ t: 40, x: 18, a1: 120, e1: 0, a2: 120, e2: 0 }), 'o'], [15, RO({ t: 40, x: 18, a1: 120, e1: 0, a2: 120, e2: 0 })], [34, P()]],
      hits: [hit(6, 9, ['hd', 'sh'], R * 1.4, 8 * dm, 70, 60, 70, N), hit(10, 15, ['hd', 'sh'], R * 1.3, 6 * dm, 70, 50, 60, Object.assign({ id: 1 }, N))] },
    // smash avant : un jet de vapeur à bout portant, cinq petites brûlures puis la grosse bouffée qui éjecte
    fsmash: { f: 53, exact: 1, chg: 8, onHit: boil(0.4), on: (S, F, f) => { if (f === 16 || f === 31) puff(100, -90, 3)(S, F); },
      pose: [[0, P()], [12, RO({ a1: 20, e1: 120, a2: 20, e2: 120, t: -14, x: -10 })], [16, RO({ a1: 90, e1: 0, a2: 92, e2: 0, t: 18, x: 18 }), 'o'], [33, RO({ a1: 88, e1: 2, a2: 90, e2: 2, t: 18, x: 18 })], [53, P()]],
      hits: multi(16, 28, 3, ['hip'], R * 1.8, 2 * dm, 367, 30, 0, Object.assign({ dx: 80, dy: -40, ln: 1 }, N)).concat([hit(31, 33, ['hip'], R * 2, 8 * dm, 361, 45, 120, Object.assign({ dx: 90, dy: -40, id: 40 }, N))]) },
    // smash haut : un coup de tête vers le ciel, très fort (9-11)
    usmash: { f: 40, exact: 1, chg: 6, pose: [[0, P()], [6, RO({ y: 22, t: 18, a1: 60, e1: 60, a2: 60, e2: 60 })], [9, RO({ y: -16, t: -10, a1: 170, e1: 0, a2: 180, e2: 0 }), 'o'], [13, RO({ y: -16, t: -10, a1: 170, e1: 0, a2: 180, e2: 0 })], [40, P()]],
      hits: [hit(9, 11, ['hd', 'sh'].concat(FB), R * 1.5, 14 * dm, 88, 32, 100, N), hit(9, 10, ['hip'], R * 1.6, 12 * dm, 88, 32, 100, Object.assign({ dx: 36 }, N))] },
    // smash bas : il tourne sur sa roue en crachant de la vapeur des deux côtés, plusieurs coups puis le dernier éjecte
    dsmash: { f: 50, exact: 1, chg: 5, onHit: boil(0.3), pose: [[0, P()], [6, RO({ y: 10, a1: -90, e1: 0, a2: 90, e2: 0, t: 6 })], [8, SPIN(0, { y: 10 }), 'o'], [12, SPIN(180, { y: 10 }), 'lin'], [16, SPIN(360, { y: 10 }), 'lin'], [20, SPIN(540, { y: 10 }), 'lin'], [24, SPIN(720, { y: 10 }), 'lin'], [50, P()]],
      hits: [8, 11, 15, 19].map((f, i) => hit(f, f + 1, ['hip'], R * 2.2, 1.5 * dm, 367, 40, 0, Object.assign({ ln: 1, id: i, dy: -20 }, N))).concat([hit(23, 24, ['hip'], R * 2.4, 8 * dm, 35, 50, 110, Object.assign({ ax: 1, id: 9, dy: -20 }, N))]) },
    // en l'air : il se roule en boule et tourne (3-9 fort, 10-27 faible)
    nair: { f: 39, exact: 1, air: 1, ll: 7, pose: [[0, P()], [3, A({ a1: -90, e1: 0, a2: 90, e2: 0, t: 30 }), 'o'], [27, Object.assign(A({ a1: -90, e1: 0, a2: 90, e2: 0, t: 30 }), { r: -540 }), 'lin'], [39, P()]],
      hits: [hit(3, 9, ['hip'], R * 1.9, 7 * dm, 361, 40, 80, Object.assign({ dy: -40 }, N)), hit(10, 27, ['hip'], R * 1.7, 5 * dm, 361, 30, 70, Object.assign({ dy: -40, id: 1 }, N))] },
    // avant : il tourne sur lui-même, la roue en avant, quatre coups
    fair: { f: 39, exact: 1, air: 1, ll: 12, onHit: boil(0.45), pose: [[0, P()], [8, A({ t: 30 })], [10, Object.assign(A({ t: 60 }), { r: 0 }), 'o'], [23, Object.assign(A({ t: 60 }), { r: 360 }), 'lin'], [39, P()]],
      hits: [10, 14, 18].map((f, i) => hit(f, f + 2, ['hip'], R * 1.8, 3.5 * dm, 367, 30, 0, Object.assign({ dx: 40, dy: -40, ln: 1, id: i }, N))).concat([hit(22, 23, ['hip'], R * 1.9, 3.5 * dm, 361, 40, 120, Object.assign({ dx: 40, dy: -40, id: 9 }, N))]) },
    // arrière : la chaudière crache derrière lui, six petits jets
    bair: { f: 54, exact: 1, air: 1, ll: 18, onHit: boil(0.3), on: (S, F, f) => { if (f === 5 || f === 26) puff(-80, -90, -2)(S, F); }, pose: [[0, P()], [5, A({ t: -14, a1: 40, a2: 40 }), 'o'], [31, A({ t: -14, a1: 40, a2: 40 })], [54, P()]],
      hits: [5, 11, 15, 19, 26].map((f, i) => hit(f, f + 1, ['hip'], R * 1.9, 2 * dm, 367, 30, 0, Object.assign({ dx: -70, dy: -40, ln: 1, id: i }, N))).concat([hit(30, 31, ['hip'], R * 2, 2.5 * dm, 361, 50, 120, Object.assign({ dx: -70, dy: -40, id: 9 }, N))]) },
    // haut : les deux poings fouettent au-dessus de sa tête (4-9), il jongle
    uair: { f: 26, exact: 1, air: 1, ll: 11, pose: [[0, P()], [2, A({ a1: 120, e1: 40, a2: 60, e2: 40 })], [4, A({ a1: 170, e1: 0, a2: 190, e2: 0 }), 'o'], [9, A({ a1: 200, e1: 0, a2: 160, e2: 0 })], [26, P()]],
      hits: [hit(4, 9, FB.concat(['hd']), R * 1.4, 4 * dm, 80, 40, 110, N)] },
    // bas : il pique tête la première, entouré de vapeur (le début envoie vers le bas)
    dair: { f: 47, exact: 1, air: 1, ll: 22, onHit: boil(1.8), on: (S, F, f) => { if (f >= 14 && f <= 26) F.vy = Math.max(F.vy, 11); }, pose: [[0, P()], [10, A({ y: -14, t: -20 })], [14, Object.assign(A({ a1: 170, a2: 170, e1: 0, e2: 0 }), { r: 180 }), 'o'], [26, Object.assign(A({ a1: 170, a2: 170, e1: 0, e2: 0 }), { r: 180 })], [47, P()]],
      hits: [hit(14, 17, ['hip'], R * 1.7, 13 * dm, 270, 30, 80, Object.assign({ dy: 20 }, N)), hit(18, 26, ['hip'], R * 1.6, 12 * dm, 361, 30, 80, Object.assign({ dy: 20, id: 1 }, N))] },
    // les lancers de Pichu : cinq brûlures puis il le jette (avant), il roule en arrière (arrière), deux coups de tête (haut), assis dessus (bas)
    fthrow: thrw(b, 'fthrow', { f: 43, d: 6, a: 45, b: 60, g: 70, pre: [[11, 1.5], [15, 1.5], [19, 1.5], [23, 1.5]] }), bthrow: thrw(b, 'bthrow', { f: 49, d: 9, a: 45, b: 70, g: 60 }),
    uthrow: thrw(b, 'uthrow', { f: 35, d: 5, a: 88, b: 60, g: 70, pre: [[14, 5]] }), dthrow: thrw(b, 'dthrow', { f: 39, d: 4, a: 70, b: 70, g: 40, pre: [[14, 4]] }) }); } };
STYLE.rouage = {  // la machine : en équilibre sur sa roue, elle tangue un peu ; la garde haute
  idle: t => { const b = Math.sin(t * 0.07), s = Math.sin(t * 0.035); return RO({ t: 4 + s * 3, h: -2, y: 4 + b * 2, a1: 40 + b * 3, a2: 60 - b * 3 }); },
  walk: { t: 12, rt: 18, h: 0, a1: 40, e1: 90, s1: 4, a2: 60, e2: 100, s2: 4 },
  win: t => { const b = Math.sin(t * 0.09); return RO({ t: -6, h: -10, y: -12 + b * 3, a1: 175, e1: 10, a2: 60 + b * 20, e2: 110 }); },  // un poing levé, il cogne l'autre
};
JAB_AIM.rouage = [20, 20];
mk({ id: 'rouage', bal: 1.38, nom: 'Rouage', titre: 'Machine à vapeur', body: 'wheel', h: 140, r: 24, w: 62, walk: 6.6, run: 13.8, dash: 14, air: 7.8, aacc: 0.55, grav: 0.8, fall: 13.5, ffall: 18.5, jv: 18, shv: 12, djv: 16, jumps: 2, trac: 0.8, roll: 9.6, jsq: 3,
  hurt: { leg: 0.12, arm: 0.08 }, bones: { thigh: 0.14, shin: 0.16, torso: 0.34, head: 0.12, ua: 0.17, fa: 0.19 }, kit: { dm: 1.12, el: 'n' },
  pz: { crouch: () => RO({ y: 24, t: 16 }), jsq: () => RO({ y: 20 }), land: (F) => RO({ y: 20 * Math.max(0, 1 - F.af / Math.max(1, F.ll)) + 4 }) },
  spec: {
    // BOULE DE VAPEUR (Fatal-Foudre) : une boule de vapeur brûlante qui roule au sol devant lui (il se brûle un peu en la lâchant)
    nspec: { f: 51, exact: 1, air: 1, ll: 14, pose: [[0, P()], [12, RO({ t: -6, a2: 40, e2: 120 })], [18, RO({ t: 14, x: 6, a2: 70, e2: 0 }), 'o'], [30, RO({ t: 10, a2: 70, e2: 0 })], [51, P()]],
      on: (S, F, f) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 3); if (f === 18) { F.dmg = Math.min(999, F.dmg + 0.8);
        spawnProj(S, F, { k: 'boil', dx: 56, dy: -50, vx: 7, vy: F.gnd < 0 ? 4 : 0, g: 0.9, walk: 16, life: F.gnd < 0 ? 100 : 84, r: 30, d: 5, a: 60, b: 40, kg: 40, t: 'n' }); } } },
    // COUP DE BÉLIER (Coud'Krâne) : garder B charge la chaudière ; il part tête la première, plus loin et plus fort s'il a chargé
    sspec: { f: 70, exact: 1, air: 1, ll: 18, chg: 6, chgB: 1, keepv: 1, onHit: (S, A, T) => { T.dmg += (A.m.c || 0) * 16; boil(2.1)(S, A); },
      pose: [[0, P()], [6, RO({ y: 18, t: 24, a1: -40, a2: -40 }), 'o'], [17, RO({ t: 50, x: 20, a1: 140, e1: 0, a2: 140, e2: 0 }), 'o'], [40, RO({ t: 50, x: 20, a1: 140, e1: 0, a2: 140, e2: 0 })], [70, P()]],
      on: (S, F, f) => { if (f === 7) F.m.c = Math.min(1, F.chg / 60); const c = F.m.c || 0; if (f >= 17 && f < 40) { F.vx = F.face * (11 + c * 9); if (F.gnd < 0) F.vy = Math.min(F.vy, 1); } else if (f >= 40) F.vx *= 0.85;
        if (f === 17) evt(S, { t: 'jet', x: F.x, y: F.y, p: F.port }); },
      hits: [hit(17, 39, ['hd', 'sh'], 22, 4, 361, 50, 70, { t: 'n' })] },
    // AGILITÉ : deux jets de vapeur très rapides, chacun dans la direction du stick ; il se brûle un peu à chaque jet. Puis sans défense
    uspec: { f: 68, exact: 1, air: 1, help: 1, hll: 22, lg: 14, lgUp: 1, pose: [[0, RO({ y: 20 })], [8, RO({ y: -4, t: 20, a1: -40, a2: -40, pl: 0 }), 'o'], [68, RO({ t: 10, pl: 0 })]],
      on: (S, F, f, K) => { if (f < 8) { if (F.gnd < 0) F.vy = Math.min(F.vy, 1); return; }
        const go = (n) => { let x = K.sx, y = K.sy; if (Math.hypot(x, y) < 0.4) { x = 0; y = -1; } const d = Math.hypot(x, y) || 1; if (n && Math.abs(x / d - F.m.dx) + Math.abs(y / d - F.m.dy) < 0.5) return 0;
          F.m.dx = x / d; F.m.dy = y / d; toAir(F); F.ff = 0; if (x) F.face = sgn(x); F.dmg = Math.min(999, F.dmg + (n ? 1.4 : 0.9)); evt(S, { t: 'jet', x: F.x, y: F.y, p: F.port }); return 1; };
        if (f === 8) go(0); if (f === 22 && go(1)) F.m.two = 1;
        if (f < 20 || (F.m.two && f >= 22 && f < 34)) { F.vx = F.m.dx * 26; F.vy = F.m.dy * 26; F.m.nograv = 1; } else { F.m.nograv = 0; F.vx *= 0.8; if (F.vy < 0) F.vy *= 0.7; } },
      hits: [hit(8, 17, ['hd', 'sh'], 26, 2, 80, 40, 30, { t: 'n' })] },
    // COUP DE CHAUDIÈRE (Tonnerre) : un jet de vapeur tombe du ciel sur lui ; s'il le touche, une grosse explosion de vapeur tout autour
    // (la chaudière lui fait mal : 4,2 %), et il est intouchable pendant l'explosion
    dspec: { f: 66, exact: 1, air: 1, ll: 14, pose: [[0, P()], [9, RO({ t: -8, a1: 170, e1: 0, a2: 170, e2: 0 }), 'o'], [24, RO({ t: -8, a1: 170, e1: 0, a2: 170, e2: 0 })], [28, RO({ y: 14, t: 20, a1: -60, a2: -60 }), 'o'], [66, P()]],
      on: (S, F, f) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 2);
        if (f === 9) spawnProj(S, F, { k: 'boil', dx: 0, dy: -460, vy: 28, life: 15, r: 42, d: 6, a: 270, b: 30, kg: 60, pierce: 1, ghost: 1, t: 'n' });
        if (f === 25) { F.dmg = Math.min(999, F.dmg + 4.2); evt(S, { t: 'column', x: F.x, y: F.y - 230, c: 'rgba(255,240,220,0.85)' }); evt(S, { t: 'boom', x: F.x, y: F.y - 70, r: 120 }); } if (f >= 26 && f <= 35) F.inv = Math.max(F.inv, 1); },
      hits: [hit(25, 30, ['hip'], 110, 12, 70, 50, 100, { dy: -60, t: 'n' })] },
  } });
