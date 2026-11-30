// 19. Ombre-Lierre, marionnettiste : légère et fragile, elle se bat avec les fils qui pendent de sa croix de bois (l'arme, wpn : les
// fils tendus frappent au bout comme un fouet). Refaite sur Harmonie et Luma (choix de Nolan, 30/11) : sa marionnette de bois se bat
// avec elle (voir lumaTick), elle l'envoie au loin, lance des éclats d'étoiles, s'élance d'une étoile, attire les tirs.
const OL = (a2, o) => P(Object.assign({ t: 2, a1: 30, e1: 70, e2: 0, w: 0 }, o, { a2 }));  // les fils tendus dans le prolongement du bras
const OLD = { y: 22, t: 22, l1: -30, k1: 110, l2: 40, k2: 80 };  // accroupie, la robe étalée
const puppetOf = (S, F) => S.pr.find(q => q.o === F.port && (q.k === 'puppet' || q.k === 'puppetf'));
MOVES.ombrelierre = { arch: 'light', tempo: 0.95, pum: { d: 1, cd: 6 }, mv: (C, b, dm) => { const R = C.h * 0.1, N = { t: 'n' }, TP = ['tip', 'mid'], T = TUCK;
  const low = o => Object.assign({}, OLD, o), A = (a, o) => OL(a, Object.assign({}, T, o));
  // les coups d'Harmonie (Smash Ultimate), image par image ; ses fils font la baguette, sa marionnette fait Luma (LUMA_HIT)
  return Object.assign(grabMv(C, { s: 6, f: 39, dx: 60, r: 0.1, teth: 'm', hand: 'w2', pose: OL(40, { t: 12, x: 6, a1: 70, e1: 10 }) }), {
    jab: { f: 20, exact: 1, nx: 'jab2', nw: 9, pose: [[0, P()], [3, OL(120, { t: 4 })], [5, OL(66, { t: 14, x: 6 }), 'o'], [8, OL(64, { t: 14, x: 6 })], [20, P()]], hits: [hit(5, 5, TP, R * 1.1, 2 * dm, 361, 22, 20, N)] },
    jab2: { f: 24, exact: 1, nx: 'jab3', nw: 13, pose: [[0, OL(64, { t: 14, x: 6 })], [3, OL(30, { t: 14 })], [6, OL(96, { t: 10, x: 8 }), 'o'], [9, OL(96, { t: 10, x: 8 })], [24, P()]], hits: [hit(6, 7, TP, R * 1.1, 2 * dm, 361, 22, 20, N)] },
    // un éclat de fils qui jaillit devant elle
    jab3: { f: 35, exact: 1, pose: [[0, OL(96, { t: 8 })], [4, OL(160, { t: -4 })], [7, OL(84, { t: 16, x: 10, a1: 80, e1: 0 }), 'o'], [12, OL(84, { t: 16, x: 10, a1: 80, e1: 0 })], [35, P()]], hits: [hit(7, 8, TP.concat(['w1']), R * 1.35, 3 * dm, 361, 50, 120, N)] },
    // elle flotte et donne un coup des deux pieds devant
    ftilt: { f: 37, exact: 1, pose: [[0, P()], [4, OL(30, { y: -10, t: -6, l1: 20, k1: 90, l2: 30, k2: 100 })], [7, OL(30, { y: -14, t: -24, l1: 84, k1: 0, l2: 90, k2: 0 }), 'o'], [12, OL(30, { y: -14, t: -24, l1: 82, k1: 2, l2: 88, k2: 2 })], [37, P()]],
      hits: [hit(7, 9, ['f1', 'f2', 'k2'], R * 1.25, 7.5 * dm, 361, 30, 90, N)] },
    // un anneau de fils tourne au-dessus de sa tête
    utilt: { f: 40, exact: 1, pose: [[0, P()], [4, OL(60, { t: 6 })], [7, OL(160, { t: -6 }), 'o'], [10, OL(240, { t: -6 }), 'lin'], [17, OL(380, { t: -6 }), 'lin'], [40, P()]],
      hits: [hit(7, 10, TP.concat(['w2', 'hd']), R * 1.4, 10 * dm, 90, 50, 100, Object.assign({ dy: -20 }, N)), hit(7, 8, ['hip'], R * 1.5, 10 * dm, 90, 50, 100, Object.assign({ dx: 36 }, N)), hit(11, 17, TP.concat(['hd']), R * 1.3, 8 * dm, 90, 40, 90, N)] },
    // une glissade, la jambe tendue
    dtilt: { f: 32, exact: 1, keepv: 1, on: (S, F, f) => { if (f >= 5 && f <= 8) F.vx = F.face * 6; else F.vx *= 0.8; }, pose: [[0, P()], [3, OL(30, low({ l2: 50, k2: 60 }))], [5, OL(30, low({ y: 30, l2: 88, k2: 0 })), 'o'], [9, OL(30, low({ y: 30, l2: 88, k2: 0 }))], [32, P()]], hits: [hit(5, 8, ['f2', 'k2'], R * 1.1, 5.5 * dm, 70, 60, 60, N)] },
    // elle s'élance et monte, deux coups
    dashatk: { f: 40, exact: 1, keepv: 1, slide: 1, on: (S, F) => { F.vx *= 0.93; }, pose: [[0, P({ t: 10 })], [6, OL(84, { t: 20, x: 10 }), 'o'], [17, OL(160, { t: -10, y: -16 }), 'o'], [22, OL(162, { t: -10, y: -16 })], [40, P()]],
      hits: [hit(6, 9, TP.concat(['w2', 'sh']), R * 1.2, 3 * dm, 80, 60, 0, Object.assign({ ln: 2 }, N)), hit(17, 19, TP.concat(['w2', 'hd']), R * 1.3, 4 * dm, 75, 60, 100, Object.assign({ id: 1 }, N))] },
    // smash avant : la paume en avant, un souffle d'étoiles
    fsmash: { f: 51, exact: 1, chg: 9, pose: [[0, P()], [12, OL(200, { t: -10, x: -8, a1: 40, e1: 120 })], [16, OL(88, { t: 18, x: 16, a1: 88, e1: 0 }), 'o'], [22, OL(86, { t: 18, x: 16, a1: 86, e1: 2 })], [51, P()]],
      hits: [hit(16, 18, TP.concat(['w1', 'w2']), R * 1.45, 12 * dm, 361, 40, 98, N)] },
    // smash haut : la tête renversée, un arc au-dessus d'elle
    usmash: { f: 47, exact: 1, chg: 3, pose: [[0, P()], [6, OL(40, low({ t: 16 }))], [8, OL(120, { y: -10, t: -16, h: -30 }), 'o'], [16, OL(220, { y: -10, t: -16, h: -30 }), 'lin'], [47, P()]],
      hits: [hit(8, 16, ['hd', 'sh', 'tip'], R * 1.5, 12 * dm, 88, 40, 98, Object.assign({ dy: -30 }, N)), hit(8, 9, ['hip'], R * 1.6, 12 * dm, 88, 40, 98, Object.assign({ dx: 40 }, N))] },
    // smash bas : un coup de pied devant puis derrière, au ras du sol
    dsmash: { f: 41, exact: 1, chg: 3, pose: [[0, P()], [4, OL(30, low({}))], [6, OL(30, low({ l2: 88, k2: 0 })), 'o'], [12, OL(30, low({ l2: 20, k2: 60 }))], [17, OL(30, low({ l1: -92, k1: 0 })), 'o'], [41, P()]],
      hits: [hit(6, 7, ['f2', 'k2'], R * 1.2, 7 * dm, 30, 40, 90, N), hit(17, 18, ['f1', 'k1'], R * 1.25, 9 * dm, 30, 40, 92, Object.assign({ id: 1, ax: 1 }, N))] },
    // en l'air : les fils font une roue autour d'elle
    nair: { f: 43, exact: 1, air: 1, ll: 8, pose: [[0, P()], [8, A(60)], [9, A(90), 'o'], [19, A(450), 'lin'], [31, A(450)], [43, P()]],
      hits: [hit(9, 9, TP.concat(['hip']), R * 1.5, 10 * dm, 361, 40, 90, Object.assign({ ax: 1 }, N)), hit(10, 19, TP.concat(['hip']), R * 1.4, 7 * dm, 361, 30, 80, Object.assign({ ax: 1, id: 1 }, N))] },
    // avant : un pédalage des deux pieds, plusieurs coups puis un éclat
    fair: { f: 59, exact: 1, air: 1, ll: 16, pose: [[0, P()], [9, OL(30, { t: -20, l1: 60, k1: 60, l2: 20, k2: 100 })], [10, OL(30, { t: -24, l1: 90, k1: 0, l2: 30, k2: 90 }), 'o'], [13, OL(30, { t: -24, l1: 30, k1: 90, l2: 90, k2: 0 }), 'lin'], [16, OL(30, { t: -24, l1: 90, k1: 0, l2: 30, k2: 90 }), 'lin'], [19, OL(30, { t: -24, l1: 30, k1: 90, l2: 90, k2: 0 }), 'lin'], [22, OL(30, { t: -24, l1: 90, k1: 0, l2: 92, k2: 0 }), 'o'], [59, P()]],
      hits: multi(10, 19, 3, ['f1', 'f2'], R * 1.25, 1 * dm, 367, 40, 0, Object.assign({ ln: 1 }, N)).concat([hit(22, 22, ['f1', 'f2'], R * 1.4, 4 * dm, 361, 40, 120, Object.assign({ id: 40 }, N))]) },
    // arrière : un coup des deux pieds derrière elle
    bair: { f: 54, exact: 1, air: 1, ll: 10, pose: [[0, P()], [6, OL(30, { t: 10, l1: 20, k1: 110, l2: 30, k2: 120 })], [9, OL(30, { t: 24, l1: -100, k1: 4, l2: -94, k2: 6 }), 'o'], [14, OL(30, { t: 24, l1: -98, k1: 6, l2: -92, k2: 8 })], [54, P()]],
      hits: [hit(9, 11, ['f1', 'f2', 'k1'], R * 1.3, 11 * dm, 361, 30, 100, Object.assign({ ax: 1 }, N))] },
    // haut : un anneau de fils au-dessus de sa tête
    uair: { f: 49, exact: 1, air: 1, ll: 11, pose: [[0, P()], [6, A(120)], [8, A(180), 'o'], [14, A(300), 'lin'], [19, A(360), 'o'], [49, P()]],
      hits: [hit(8, 10, TP.concat(['hd']), R * 1.4, 10 * dm, 80, 40, 100, Object.assign({ dy: -20 }, N)), hit(11, 14, TP.concat(['hd']), R * 1.3, 5 * dm, 80, 30, 90, Object.assign({ id: 1 }, N))] },
    // bas : les deux talons, et un anneau de fils sous elle
    dair: { f: 49, exact: 1, air: 1, ll: 12, pose: [[0, P()], [12, OL(30, { t: -4, l1: 30, k1: 120, l2: 40, k2: 130 })], [17, OL(4, { t: 0, l1: 4, k1: 0, l2: -4, k2: 0 }), 'o'], [26, OL(2, { t: 0, l1: 4, k1: 0, l2: -4, k2: 0 })], [49, P()]],
      hits: [hit(17, 17, ['f1', 'f2', 'tip'], R * 1.4, 8 * dm, 280, 30, 80, N), hit(18, 25, ['f1', 'f2'], R * 1.3, 6 * dm, 361, 30, 70, Object.assign({ id: 1 }, N))] },
    fthrow: thrw(b, 'fthrow', { f: 28, d: 9, a: 45, b: 60, g: 70 }), bthrow: thrw(b, 'bthrow', { f: 30, d: 11, a: 45, b: 60, g: 76 }),
    uthrow: thrw(b, 'uthrow', { f: 13, d: 7, a: 90, b: 60, g: 80 }), dthrow: thrw(b, 'dthrow', { f: 13, d: 9, a: 70, b: 60, g: 50 }) }); } };
STYLE.ombrelierre = {  // la marionnettiste : droite et lente, la croix de bois tenue devant elle, les fils qui pendent
  idle: t => { const b = Math.sin(t * 0.05); return { t: 2 + b, h: -4, y: b, a1: 30 + b * 4, e1: 70, a2: 50 + b * 3, e2: 60, w: -110 }; },
  walk: { t: 6, rt: 14, h: -4, a1: 30, e1: 70, s1: 4, a2: 50, e2: 60, s2: 3, w: -110 },
  win: t => { const b = Math.sin(t * 0.08); return { t: -4, h: -10, a1: 150, e1: 30, a2: 160 + b * 8, e2: 20, w: -170 }; },  // elle lève sa croix, les fils dansent
};
JAB_AIM.ombrelierre = [30, 35, 20];
// LA MARIONNETTE (Luma d'Harmonie) : elle se tient devant Ombre-Lierre, reliée par les fils, et refait chacun de ses coups un peu après
// (LUMA_HIT : où et combien) ; envoyée au loin (neutral B), elle reste là et frappe de là-bas, 1,5 fois plus fort.
// 40 points de vie (p.hp, 30-sim) : cassée, il faut attendre 10 s (F.hcd) pour qu'une nouvelle arrive.
const LUMA_HP = 40, LUMA_BACK = 600, SWAP_CD = 1200;
const LUMA_HIT = { jab: [40, -60, 30, 1.5, 361, 20, 20], jab2: [40, -60, 30, 1.5, 361, 20, 20], jab3: [40, -60, 34, 3, 361, 40, 90], ftilt: [50, -60, 34, 4.5, 361, 40, 80], ftiltU: [50, -80, 34, 4.5, 361, 40, 80], ftiltD: [50, -40, 34, 4.5, 361, 40, 80],
  utilt: [0, -110, 40, 6, 90, 50, 100], dtilt: [40, -20, 30, 3.5, 30, 40, 60], dashatk: [40, -50, 34, 3, 70, 60, 60], fsmash: [60, -60, 38, 7, 361, 40, 100], usmash: [0, -120, 44, 6, 88, 40, 100],
  dsmash: [0, -20, 64, 5, 30, 40, 90], nair: [0, -60, 50, 3, 361, 40, 90], fair: [50, -60, 34, 3, 361, 40, 90], bair: [-50, -60, 34, 4, 361, 40, 90], uair: [0, -110, 40, 4, 88, 40, 100], dair: [0, 10, 40, 5, 270, 30, 80] };
const lumaOf = (S, F) => S.pr.find(q => q.o === F.port && q.luma && !q.dead);
function lumaTick(S, F) { const C = CHARS[F.ci]; let p = lumaOf(S, F);
  if (!p) { if (F.lw) { F.lw = 0; F.hcd = LUMA_BACK; } if (F.hcd > 0 || F.dead) return;  // cassée : elle revient au bout de 10 s
    p = { o: F.port, x: F.x + F.face * 48, y: F.y, vx: 0, vy: 0, g: 0, ax: 0, r: 22, hr: 30, life: 1e9, age: 0, hit: [], face: F.face, k: 'puppet', ghost: 1, nohit: 1, pierce: 1, stuck: 1, hitme: 1, hitany: 1, hp: LUMA_HP, luma: 1, tet: 1, sv: 0 };
    S.pr.push(p); evt(S, { t: 'tele', x: p.x, y: p.y - 60, p: F.port }); }
  F.lw = 1; p.life = p.age + 1e9;
  if (p.tet) { const tx = F.x + F.face * 48, ty = F.y; p.x += (tx - p.x) * 0.35; p.y += (ty - p.y) * 0.35; p.face = F.face; }
  else if (p.sv) { p.x += p.sv; const d = Math.sign(p.sv) * 1.1; p.sv = Math.abs(p.sv) <= 1.1 ? 0 : p.sv - d; }
  // elle refait le coup d'Ombre-Lierre, deux images après elle
  const M = F.act === 'att' && C.moves[F.mv], L = M && LUMA_HIT[F.mv];
  if (L && M.hb && M.hb.length) { const s0 = Math.min(...M.hb.map(h => h.s)); if (F.af === s0 + 2) { const k = p.tet ? 1 : 1.5, fc = p.tet ? F.face : p.face;
    p.atk = p.age; S.pr.push({ o: F.port, x: p.x + L[0] * fc, y: p.y + L[1], vx: 0, vy: 0, g: 0, ax: 0, r: L[2], life: 6, age: 0, hit: [], face: fc, k: 'pstrike', pierce: 1, ghost: 1, d: L[3] * k * 0.88 * (C.bal || 1), a: L[4], b: L[5], kg: L[6], t: 'n' }); } } }
mk({ id: 'ombrelierre', bal: 1.29, nom: 'Ombre-Lierre', titre: 'Marionnettiste', h: 160, r: 22, w: 70, wpn: 70, walk: 6.2, run: 11, dash: 11.8, air: 8.4, aacc: 0.55, grav: 0.56, fall: 9.8, ffall: 15.5, jv: 16.8, shv: 11, djv: 15, jumps: 2, roll: 9,
  hurt: { leg: 0.1, arm: 0.07 }, bones: { thigh: 0.26, shin: 0.27, torso: 0.28, head: 0.12, ua: 0.16, fa: 0.15 }, kit: { dm: 0.9, el: 'n' },
  pz: { crouch: () => OL(30, OLD) },
  gauge: F => F.stCd > 0 ? { k: 1 - F.stCd / SWAP_CD, col: '#8a8f99' } : { k: 1, col: '#c46bff', full: 1 },
  spec: {
    // ENVOI DE LA MARIONNETTE (Luma Shot) : garder B charge ; la marionnette file devant et frappe en passant, puis reste là-bas.
    // Si elle est déjà loin, le neutral B la rappelle
    nspec: { f: 34, exact: 1, air: 1, ll: 12, chg: 6, chgB: 1, pose: [[0, P()], [6, OL(150, { t: -8, a1: 150, e1: 20 }), 'o'], [10, OL(70, { t: 12, x: 6, a1: 40, e1: 40 })], [34, P()]],
      on: (S, F, f) => { if (f !== 10) return; const p = lumaOf(S, F); if (!p) return; if (!p.tet) { p.tet = 1; return; }
        const c = Math.min(1, F.chg / 60), v = 18 + c * 14; p.tet = 0; p.sv = F.face * v; p.face = F.face;
        S.pr.push({ o: F.port, x: p.x, y: p.y - 50, vx: F.face * v, vy: 0, g: 0, ax: -F.face * 1.1, r: 30, life: Math.ceil(v / 1.1), age: 0, hit: [], face: F.face, k: 'pstrike', pierce: 0, ghost: 1, d: (5 + c * 11) * 0.88 * (CHARS[F.ci].bal || 1), a: 40, b: 40, kg: 60, t: 'n' }); } },
    // LIERRE D'OMBRE : trois épines de lierre noir jaillissent du sol l'une après l'autre devant elle (à la place des éclats d'étoiles)
    sspec: { f: 51, exact: 1, air: 1, ll: 14, pose: castP(51, 10, { wind: { a2: 160, e2: 20, w: 0 }, hit: { a2: 80, e2: 0, w: 0 } }),
      on: (S, F, f) => { const n = [10, 16, 22].indexOf(f); if (n < 0) return;
        spawnProj(S, F, { k: 'thorn', dx: 80 + n * 70, dy: -24, vx: 0, life: 18, r: 22, d: 3, a: 80, b: 30, kg: 40, pierce: 1, ghost: 1, t: 'n' }); } },
    // ÉTOILE D'ÉLAN (Launch Star) : une étoile s'allume et la projette loin dans la direction du stick ; puis sans défense
    uspec: { f: 60, exact: 1, air: 1, help: 1, lg: 8, lgUp: 1, hll: 22, pose: [[0, OL(40, { y: 16, t: 10 })], [24, OL(178, { y: -10, t: -6, a1: 170, e1: 10, l1: 0, k1: 10 }), 'o'], [60, OL(180, { t: -6, a1: 172, e1: 10 })]],
      on: (S, F, f, K) => { if (f < 24) { if (F.gnd < 0) F.vy = Math.min(F.vy, 1); return; }
        if (f === 24) { let x = K.sx, y = K.sy; if (Math.hypot(x, y) < 0.4) { x = 0; y = -1; } if (y > 0.2) y = 0.2; const d = Math.hypot(x, y) || 1; F.m.dx = x / d; F.m.dy = y / d; toAir(F); F.ff = 0; if (x) F.face = sgn(x); evt(S, { t: 'gust', x: F.x, y: F.y - 60, r: 60 }); }
        if (f <= 44) { F.vx = F.m.dx * 18; F.vy = F.m.dy * 18; F.m.nograv = 1; } else { F.m.nograv = 0; F.vx *= 0.9; } },
      hits: [hit(24, 26, ['hd', 'sh'], 28, 1, 80, 40, 0, { w: 30 })] },
    // ÉCHANGE D'OMBRE : elle prend la place de sa marionnette, qui prend la sienne. Une fois toutes les 20 s (F.stCd, la jauge se recharge)
    dspec: { f: 30, exact: 1, air: 1, ll: 10, util: 1, rec: (S, F, st) => { const p = lumaOf(S, F); if (!p || F.stCd > 0) return false; const s = solNear(st, p.x); return p.x > s.x1 + 20 && p.x < s.x2 - 20 && p.y <= s.y1 + 4; }, pose: [[0, P()], [6, OL(150, { t: -4, a1: 150, e1: 20 }), 'o'], [30, P()]],
      on: (S, F, f) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 2); if (f !== 8) return; const p = lumaOf(S, F);
        if (!p || F.stCd > 0) { evt(S, { t: 'pop', x: F.x, y: F.y - 130, k: 'abs', p: F.port }); return; }
        const x = F.x, y = F.y; evt(S, { t: 'tele', x, y: y - 60, p: F.port }); F.x = p.x; F.y = p.y; p.x = x; p.y = y; p.tet = 0; p.sv = 0;
        leaveLedge(S, F); toAir(F); F.vx = F.vy = 0; F.stCd = SWAP_CD; evt(S, { t: 'tele', x: F.x, y: F.y - 60, p: F.port }); } },
  } });
CHARS.find(c => c.id === 'ombrelierre').tick = lumaTick;
dmgScale(CHARS.find(c => c.id === 'ombrelierre'), 0.88);  // un peu moins de dégâts (Nolan, 30/11)
