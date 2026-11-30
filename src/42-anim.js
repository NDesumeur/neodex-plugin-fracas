// Les poses de tout ce qui n'est pas un coup : respirer, marcher, courir, sauter, tomber, se protéger, rouler, être touché, pendre au
// rebord… Calculées à partir de l'état du perso ; la partie s'en sert aussi pour savoir où est le corps qu'on peut toucher.
const mixPose = (a, b, k) => { const o = {}; for (const q in NEUTRAL) o[q] = a[q] + (b[q] - a[q]) * k; return o; };
// les pieds restent posés au sol : on garde l'écart des pieds de la pose, et on replie les jambes pour qu'ils touchent le sol
function plant(R, p) {
  const j = fk(R, p), hx = j.hip[0], hy = j.hip[1];
  const [l1, k1] = legIK(R, j.f1[0] - hx, -hy), [l2, k2] = legIK(R, j.f2[0] - hx, -hy);
  Object.assign(p, { l1, k1, l2, k2, pl: 1 });
  if (R.body === 'quad') { const [a1, e1] = frontIK(R, j.w1[0] - j.sh[0], -j.sh[1]), [a2, e2] = frontIK(R, j.w2[0] - j.sh[0], -j.sh[1]); Object.assign(p, { a1, e1, a2, e2 }); }
  return p;
}
// le cycle de marche ou de course : chaque pied est posé (il recule à la vitesse du sol, sans glisser) puis il passe devant en l'air
function gait(R, C, F, run) {
  const L = R.thigh + R.shin, stride = run ? C.h * (1.05 + C.run / 30) : C.h * 0.95, beta = run ? 0.36 : 0.6;
  const ph = (((F.x * (F.face || 1)) / stride) % 1 + 1) % 1;
  const foot = q => {
    q = (q % 1 + 1) % 1;
    if (q < beta) { const u = q / beta; return [stride * beta * (0.5 - u) + (run ? C.h * 0.06 : C.h * 0.02), 0, 0]; }
    const u = (q - beta) / (1 - beta), e = run ? Math.pow(u, 1.35) : u * u * (3 - 2 * u);
    const x0 = -stride * beta * 0.5 + (run ? C.h * 0.06 : C.h * 0.02), x1 = stride * beta * 0.5 + (run ? C.h * 0.06 : C.h * 0.02);
    // à la course, le talon remonte vers les fesses puis la jambe se tend devant
    return [x0 + (x1 - x0) * e, -(run ? C.h * 0.26 : C.h * 0.07) * Math.sin(Math.PI * Math.pow(u, run ? 0.7 : 1)), u];
  };
  const fa = foot(ph), fb = foot(ph + 0.5);
  // le bassin : plus bas quand on se reçoit, plus haut en poussant (deux fois par cycle)
  const bob = Math.cos(ph * Math.PI * 4), drop = run ? L * (0.08 + 0.04 * bob) : L * (0.05 + 0.025 * bob);
  const hipY = -L + drop, sw = Math.sin(ph * Math.PI * 2);
  if (R.body === 'tail' || R.body === 'wheel') {  // une queue ondule en glissant, une roue roule : rien ne marche
    const st = STYLE[C.id] && STYLE[C.id].walk || {}, wv = Math.sin(F.x * 0.03), yy = (st.y ?? 0) + drop * 0.3, [l1, k1] = legIK(R, -L * (st.tx ?? 0.5) * (1 + wv * 0.16), L - yy);  // st.y : il glisse plus bas, st.tx : la queue traîne plus loin
    return P({ y: yy, t: (run ? (st.rt ?? 22) : st.t ?? 8) + wv * 2, h: st.h ?? -3, l1, k1, l2: l1, k2: k1, a1: (st.a1 ?? 30) + wv * 10, e1: st.e1 ?? 40, a2: (st.a2 ?? 50) - wv * 10, e2: st.e2 ?? 40, w: st.w ?? NEUTRAL.w, pl: 1 });
  }
  const [l1, k1] = legIK(R, fa[0], fa[1] - hipY), [l2, k2] = legIK(R, fb[0], fb[1] - hipY);
  if (R.body === 'quad') {  // à quatre pattes : les pattes avant suivent le même pas, décalées d'un quart (au trot) ou presque ensemble (au galop)
    const st = STYLE[C.id] && STYLE[C.id].walk || {}, p = P({ y: drop, t: run ? (st.rt ?? 2) + bob * 4 : (st.t ?? 8) + bob, h: (st.h ?? 0) - (run ? bob * 6 : 0), l1, k1, l2, k2, pl: 1 });
    const j = fk(R, p), fc = foot(ph + (run ? 0.12 : 0.25)), fd = foot(ph + (run ? 0.62 : 0.75));  // pieds avant sous les épaules
    const [a1, e1] = frontIK(R, fc[0], fc[1] - j.sh[1]), [a2, e2] = frontIK(R, fd[0], fd[1] - j.sh[1]);
    return Object.assign(p, { a1, e1, a2, e2 });
  }
  return Object.assign(run
    ? P(Object.assign({ y: drop, t: 26 + bob * 3, h: -8 - bob * 2, x: 4, a1: 20 + sw * 62, e1: 95 - sw * 10, a2: 30 - sw * 62, e2: 95 + sw * 10, w: 100 }, STYLE[C.id] && STYLE[C.id].run ? STYLE[C.id].run(sw, bob) : {}, { l1, k1, l2, k2 }))  // run : la course propre au perso (le haut du corps)
    : walkPose(STYLE[C.id], drop, bob, sw, l1, k1, l2, k2), { pl: 1 });
}
// la marche : la façon de porter les bras et l'arme est propre à chaque perso (65-styles.js)
function walkPose(st, drop, bob, sw, l1, k1, l2, k2) {
  const s = st ? st.walk : { t: 7, h: -3, a1: 22, e1: 26, s1: 24, a2: 38, e2: 22, s2: 24 };
  return P({ y: drop, t: s.t + bob * 1.5, h: s.h ?? -3, x: (s.sway || 0) * sw, l1, k1, l2, k2, a1: s.a1 + sw * s.s1, e1: s.e1 + Math.max(0, sw) * s.s1 * 0.7,
    a2: s.a2 - sw * s.s2, e2: s.e2 + Math.max(0, -sw) * s.s2 * 0.7, w: s.w ?? NEUTRAL.w });
}
// touché : le corps part dans le sens du coup puis se reprend. Rejeté en arrière (coup de face), plié en avant (coup dans le dos),
// cambré bras en l'air (coup vers le haut), écrasé (coup vers le bas). Un petit coup : un sursaut bref ; un gros : tout le corps encaisse.
function hurtPose(F) {
  const f = F.af, s = clamp(F.kb / 80, 0.35, 1), snap = Math.exp(-f / (4 + s * 4)), k = (0.45 + 0.55 * snap) * s;
  const dx = F.hdx, dy = F.hdy;
  const back = { t: -30, h: -22, y: 6, x: -6, a1: 150, e1: 30, a2: 120, e2: 40, l1: -24, k1: 30, l2: 34, k2: 46 };
  const front = { t: 34, h: 16, y: 10, x: 8, a1: -40, e1: 40, a2: -20, e2: 50, l1: -34, k1: 20, l2: 20, k2: 50 };
  const up = { t: -18, h: -30, y: -2, a1: 175, e1: 10, a2: 165, e2: 14, l1: -6, k1: 50, l2: 16, k2: 70 };
  const down = { t: 40, h: 20, y: 26, a1: 100, e1: 80, a2: 90, e2: 90, l1: -40, k1: 100, l2: 40, k2: 110 };
  const side = dx > 0 ? front : back, wUp = clamp(-dy * 1.3 - 0.3, 0, 1), wDn = clamp(dy * 1.5 - 0.3, 0, 1);
  const v = (o, q) => o[q] ?? NEUTRAL[q], tgt = {};
  for (const q in back) tgt[q] = v(side, q) * (1 - wUp - wDn * (1 - wUp)) + v(up, q) * wUp + v(down, q) * wDn * (1 - wUp);
  const o = {}; for (const q in tgt) o[q] = NEUTRAL[q] + (tgt[q] - NEUTRAL[q]) * k;
  return P(o);
}
const PLANTED = new Set(['idle', 'plat', 'shoff', 'crouch', 'jsq', 'land', 'skid', 'shield', 'shst', 'reb', 'dizzy', 'getup']);
function poseFor(F, C, t) {
  const p = poseRaw(F, C, t);
  return PLANTED.has(F.act) && p !== NEUTRAL && !p.pl ? plant(rigOf(C), Object.assign({}, p)) : p;
}
function poseRaw(F, C, t) {
  const a = F.act, f = F.af;
  if (C.pz && C.pz[a]) { const q = C.pz[a](F, t, C); if (q) return q; }  // un corps à part (quatre pattes, queue…) a ses propres poses pour certains états
  switch (a) {
    case 'att': { const M = C.moves[F.mv]; if (!M) return NEUTRAL; const p = poseAt(M.pose, F.af); return (groundMove(M) || rigOf(C).body === 'wheel') && F.gnd >= 0 ? plantSupport(rigOf(C), p) : p; }  // une roue au sol reste toujours posée, même pendant un coup qui se fait aussi en l'air
    case 'idle': case 'plat': case 'shoff': { const st = STYLE[C.id]; if (st) return P(st.idle(t + F.port * 37));
      const b = Math.sin(t * 0.06 + F.port); return P({ y: 6 + b * 2.5, a1: 25 + b * 3, a2: 45 - b * 3, t: 8 + b }); }
    case 'walk': return gait(rigOf(C), C, F, false);
    case 'dash': case 'run': return gait(rigOf(C), C, F, true);
    case 'reb': return P({ t: -20, h: -12, y: 12, x: -6, a1: -10, e1: 30, a2: 10, e2: 40, l1: -24, k1: 30, l2: 26, k2: 30 });
    case 'skid': return P({ t: -16, y: 14, l1: -40, k1: 30, l2: 40, k2: 20, a1: -20, a2: 60 });
    case 'crouch': return P({ y: 44, t: 26, l1: -40, k1: 100, l2: 50, k2: 110, a1: 30, a2: 60, e2: 70 });
    case 'jsq': case 'land': return P({ y: a === 'land' ? 30 * Math.max(0, 1 - f / Math.max(1, F.ll)) + 8 : 26, t: 18, l1: -30, k1: 70, l2: 40, k2: 80, a1: 10, a2: 30 });
    case 'fall': case 'tumble': case 'help': case 'dizzyair': case 'trump': {
      if (a === 'tumble' || a === 'dizzyair') return P({ r: 240 * (1 - Math.exp(-f / 10)) + f * 3, t: -10, a1: 150, a2: 120, l1: 30, k1: 80, l2: 60, k2: 60 });
      if (a === 'help') return P({ t: -14, a1: 160, e1: 10, a2: 150, e2: 20, l1: -10, k1: 30, l2: 20, k2: 50, y: -4 });
      if (F.m.dj && f < 22) { const k = EASE.o(f / 22); return P({ r: k * 360, t: 10, y: -10, l1: 40, k1: 128, l2: 70, k2: 136, a1: 130, e1: 60, a2: 100, e2: 70, w: 80 }); }
      const up = P({ t: -6, y: -4, l1: -26, k1: 34, l2: 6, k2: 22, a1: 155, e1: 20, a2: 118, e2: 26, w: 34 });
      const tuck = P({ t: 14, y: -16, l1: 26, k1: 112, l2: 74, k2: 124, a1: 118, e1: 52, a2: 76, e2: 64, w: 64 });
      const down = P({ t: 2, y: -2, l1: -12, k1: 18, l2: 22, k2: 36, a1: 160 + Math.sin(t * 0.25) * 5, e1: 26, a2: 104, e2: 34, w: 76 });
      return F.vy < 0 ? mixPose(tuck, up, clamp(-F.vy / 15, 0, 1)) : mixPose(tuck, down, clamp(F.vy / 9, 0, 1));
    }
    case 'shield': case 'shst': return P({ t: -6, y: 16, a1: 70, e1: 80, a2: 80, e2: 80, l1: -30, k1: 30, l2: 30, k2: 40, w: 120 });
    case 'roll': case 'tech': case 'lroll': return P({ r: Math.min(1, f / 26) * 360 * (F.m.dir && F.m.dir !== F.face ? -1 : 1), y: 30, t: 30, l1: 40, k1: 120, l2: 60, k2: 130, a1: 120, a2: 110 });
    case 'spot': return P({ t: -24 * Math.sin(Math.min(1, f / 20) * Math.PI), y: 10, a1: -20, a2: -10 });
    case 'adodge': return P({ t: 20, y: -10, l1: 30, k1: 110, l2: 60, k2: 120, a1: 110, a2: 100, r: F.m.dir ? 0 : 0 });
    case 'hurt': case 'held': {
      if (a === 'hurt' && F.tum && F.gnd < 0) return P({ r: -(380 * (1 - Math.exp(-f / 12)) + f * 2), t: -20, a1: 170, a2: 140, l1: 40, k1: 60, l2: 70, k2: 30 });
      if (a === 'held') { const k = Math.sin(f * 0.35) * 4; return P({ t: -24 + k, h: -10, y: 4, a1: 140, e1: 30, a2: 110 + k * 2, e2: 40, l1: -20, k1: 30, l2: 30, k2: 40 }); }
      return hurtPose(F);
    }
    case 'knock': {  // tombé au sol : le corps rebondit une fois, bras et jambes qui suivent, puis il reste à plat
      const bo = f < 16 ? Math.abs(Math.sin(f * Math.PI / 8)) * Math.exp(-f / 6) : 0;
      return P({ r: -90 + bo * 14, y: C.h * 0.45 - bo * C.h * 0.16, t: bo * 10, a1: 150 + bo * 20, a2: 160 - bo * 30, l1: bo * 30, k1: 10 + bo * 40, l2: 10 + bo * 20, k2: 10 + bo * 30 });
    }
    case 'getupn': { const k = Math.min(1, f / 24); return P({ r: -90 * (1 - k), y: C.h * 0.45 * (1 - k) + 10 * k, t: 10, l1: -20, k1: 60 * (1 - k), l2: 30, k2: 60 * (1 - k) }); }
    case 'dizzy': { const s = Math.sin(t * 0.08); return P({ t: s * 14, h: s * 20, y: 10, a1: -10 + s * 10, a2: 10 - s * 10, e1: 20, e2: 20 }); }
    case 'ledge': { const s = Math.sin(t * 0.07) * 4; return P({ t: -8, a1: 172 + s, e1: 0, a2: 168 - s, e2: 4, l1: -10 + s, k1: 20, l2: 10 - s, k2: 30, y: C.h * 0.38, w: 150 }); }
    case 'lget': { const k = Math.min(1, f / 30); return P({ t: 30 * (1 - k) + 8 * k, y: 30 * (1 - k), a1: 172 * (1 - k) + 25 * k, a2: 168 * (1 - k) + 45 * k, l1: 60 * (1 - k), k1: 100 * (1 - k), l2: 70 * (1 - k), k2: 110 * (1 - k) }); }
    case 'hold': {  // la pose de sa prise, et un coup de genou (ou de pommeau) quand il frappe
      const hp = (C.moves.grab && C.moves.grab.hold) || P({ t: 22, x: 8, a1: 88, e1: 10, a2: 92, e2: 6, w: 90 });
      if (!F.m.pum || f > 9) return hp;
      const k = f < 3 ? f / 3 : 1 - (f - 3) / 6;
      return mixPose(hp, Object.assign({}, hp, C.wpn ? { t: hp.t + 14, x: hp.x + 8, a2: hp.a2 - 30, e2: 30 } : { t: hp.t + 8, l2: 72, k2: 104, x: hp.x + 4 }), k);
    }
    case 'getup': return P({ y: 40 });
    default: return NEUTRAL;
  }
}
