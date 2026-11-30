// Le squelette des persos : des os (cuisses, tibias, buste, bras, avant-bras, tête) et des poses en angles. Une pose donne la position de
// chaque articulation (cinématique directe). Les mêmes poses servent au dessin ET aux boîtes de coup : l'épée touche là où on la voit.
// Angles en degrés : bras et jambes, 0 = vers le bas, 90 = devant, 180 = en haut ; e (coude) plie l'avant-bras vers l'avant ;
// k (genou) plie le tibia vers l'arrière ; t penche le buste en avant ; w tourne l'arme par rapport à l'avant-bras ; r tourne tout le corps.
// q / qk : la queue (seulement si le perso en a une, bones.tail) : q son angle au départ des hanches, qk la courbe du bout
const NEUTRAL = { x: 0, y: 6, t: 8, h: 0, a1: 25, e1: 70, a2: 45, e2: 60, l1: -16, k1: 12, l2: 18, k2: 16, w: 60, r: 0, sq: 1, q: 305, qk: -75 };
const P = o => Object.assign({}, NEUTRAL, o);
function rigOf(C) {
  const H = C.h, b = C.bones || {};
  return { thigh: H * (b.thigh || 0.25), shin: H * (b.shin || 0.25), torso: H * (b.torso || 0.29), neck: H * (b.neck || 0.035), head: H * (b.head || 0.105),
    ua: H * (b.ua || 0.17), fa: H * (b.fa || 0.16), wpn: C.wpn || 0, sw: H * (b.sw || 0.11), hw: H * (b.hw || 0.07), tail: H * (b.tail || 0), body: C.body || '' };
}
const dirv = a => [Math.sin(rad(a)), Math.cos(rad(a))];
// les articulations d'une pose, repère du perso (x devant, y vers le bas, pieds en 0)
// Trois autres corps utilisent les mêmes articulations (donc les mêmes zones qu'on touche et qui frappent) :
//  - 'quad' : à quatre pattes. Le buste est couché (sh à l'avant), les « bras » sont les pattes avant, les jambes les pattes arrière.
//  - 'tail' : pas de jambes mais une queue (serpent, esprit qui flotte) : hip → k1 → f1, la deuxième jambe la double.
//  - 'wheel' : une roue sous une tige qui se tasse ; posé, la roue reste au sol.
function fk(R, p) {
  if (R.body === 'quad') return fkQuad(R, p);
  const hip = [p.x, -(R.thigh + R.shin) + p.y];
  const tv = [Math.sin(rad(p.t)), -Math.cos(rad(p.t))];
  const sh = [hip[0] + tv[0] * R.torso, hip[1] + tv[1] * R.torso];
  const ha = rad(p.t + p.h), hd = [sh[0] + Math.sin(ha) * (R.neck + R.head), sh[1] - Math.cos(ha) * (R.neck + R.head)];
  const arm = (a, e) => { const u = dirv(a + p.t * 0.6), el = [sh[0] + u[0] * R.ua, sh[1] + u[1] * R.ua], f = dirv(a + e + p.t * 0.6), wr = [el[0] + f[0] * R.fa, el[1] + f[1] * R.fa]; return [el, wr, a + e + p.t * 0.6]; };
  const leg = (l, k) => { const u = dirv(l), kn = [hip[0] + u[0] * R.thigh, hip[1] + u[1] * R.thigh], s = dirv(l - k), ft = [kn[0] + s[0] * R.shin, kn[1] + s[1] * R.shin]; return [kn, ft, l - k]; };
  let [e1, w1, fa1] = arm(p.a1, p.e1), [e2, w2, fa2] = arm(p.a2, p.e2), [k1, f1, sa1] = leg(p.l1, p.k1), [k2, f2, sa2] = leg(p.l2, p.k2);
  if (R.body === 'tail') { k2 = k1; f2 = f1; sa2 = sa1; }
  else if (R.body === 'wheel') { const L = R.thigh + R.shin; f1 = f2 = [hip[0], p.pl ? 0 : hip[1] + L]; k1 = k2 = [hip[0], (hip[1] + f1[1]) / 2]; sa1 = sa2 = 0; }
  else if (p.pl) { sa1 *= clamp(-f1[1] / (R.shin * 0.35), 0, 1); sa2 *= clamp(-f2[1] / (R.shin * 0.35), 0, 1); }  // pied posé : à plat sur le sol
  const wa = fa2 + p.w, wd = dirv(wa), tip = [w2[0] + wd[0] * R.wpn, w2[1] + wd[1] * R.wpn], mid = [w2[0] + wd[0] * R.wpn * 0.55, w2[1] + wd[1] * R.wpn * 0.55];
  const o = { hip, sh, hd, e1, w1, e2, w2, k1, f1, k2, f2, tip, mid, fa1, fa2, sa1, sa2, wa, ha: p.t + p.h, t: p.t, r: p.r || 0, pl: p.pl || 0 };
  // la queue (Nyx, sur le corps de Mewtwo) : deux os depuis le bas du dos ; tm au milieu, tt au bout, qui frappent comme le reste
  if (R.tail) { const tb = [hip[0] - tv[0] * R.torso * 0.08, hip[1] - tv[1] * R.torso * 0.08], u = dirv(p.q), v = dirv(p.q + p.qk), L = R.tail * 0.5;
    o.tb = tb; o.tm = [tb[0] + u[0] * L, tb[1] + u[1] * L]; o.tt = [o.tm[0] + v[0] * L, o.tm[1] + v[1] * L]; }
  if (p.r) {  // salto, vrille : tout le corps tourne autour du bassin
    const th = rad(p.r), c = Math.cos(th), sn = Math.sin(th), cx = hip[0], cy = hip[1] - R.torso * 0.3;
    for (const k of ['hip', 'sh', 'hd', 'e1', 'w1', 'e2', 'w2', 'k1', 'f1', 'k2', 'f2', 'tip', 'mid', ...(R.tail ? ['tb', 'tm', 'tt'] : [])]) { const [x, y] = o[k], dx = x - cx, dy = y - cy; o[k] = [cx + dx * c - dy * sn, cy + dx * sn + dy * c]; }
    for (const k of ['fa1', 'fa2', 'sa1', 'sa2', 'wa']) o[k] -= p.r; o.ha += p.r; o.t += p.r;
  }
  return o;
}
// à quatre pattes : le buste couché (t = 8 : à l'horizontale, le devant un peu plus haut ; t < 0 : il se cabre), la tête devant,
// les pattes avant partent de sh (a = 30 : droite sous l'épaule, coude replié vers l'arrière avec e), les pattes arrière de hip
function fkQuad(R, p) {
  const qa = 84 + (p.t - 8) * 0.6, tv = [Math.sin(rad(qa)), -Math.cos(rad(qa))];
  const hip = [p.x - tv[0] * R.torso * 0.5, -(R.thigh + R.shin) + p.y], sh = [hip[0] + tv[0] * R.torso, hip[1] + tv[1] * R.torso];
  const ha = qa - 55 + p.h, hd = [sh[0] + Math.sin(rad(ha)) * (R.neck + R.head), sh[1] - Math.cos(rad(ha)) * (R.neck + R.head)];
  const arm = (a, e) => { const ua = a - 30, fa = ua + e * 0.3, u = dirv(ua), el = [sh[0] + u[0] * R.ua, sh[1] + u[1] * R.ua], f = dirv(fa); return [el, [el[0] + f[0] * R.fa, el[1] + f[1] * R.fa], fa]; };
  const leg = (l, k) => { const u = dirv(l), kn = [hip[0] + u[0] * R.thigh, hip[1] + u[1] * R.thigh], s = dirv(l - k); return [kn, [kn[0] + s[0] * R.shin, kn[1] + s[1] * R.shin], l - k]; };
  let [e1, w1, fa1] = arm(p.a1, p.e1), [e2, w2, fa2] = arm(p.a2, p.e2), [k1, f1, sa1] = leg(p.l1, p.k1), [k2, f2, sa2] = leg(p.l2, p.k2);
  if (p.pl) { sa1 *= clamp(-f1[1] / (R.shin * 0.35), 0, 1); sa2 *= clamp(-f2[1] / (R.shin * 0.35), 0, 1); }
  const o = { hip, sh, hd, e1, w1, e2, w2, k1, f1, k2, f2, tip: w2, mid: e2, fa1, fa2, sa1, sa2, wa: fa2, ha, t: qa, r: p.r || 0, pl: p.pl || 0 };
  if (p.r) {
    const th = rad(p.r), c = Math.cos(th), sn = Math.sin(th), cx = (hip[0] + sh[0]) / 2, cy = (hip[1] + sh[1]) / 2;
    for (const k of ['hip', 'sh', 'hd', 'e1', 'w1', 'e2', 'w2', 'k1', 'f1', 'k2', 'f2']) { const [x, y] = o[k], dx = x - cx, dy = y - cy; o[k] = [cx + dx * c - dy * sn, cy + dx * sn + dy * c]; }
    o.tip = o.w2; o.mid = o.e2;
    for (const k of ['fa1', 'fa2', 'sa1', 'sa2', 'wa']) o[k] -= p.r; o.ha += p.r; o.t += p.r;
  }
  return o;
}
// une patte avant qui va chercher un point (repère de l'épaule) : le coude reste derrière ; rend [a, e] pour fkQuad
function frontIK(R, fx, fy) {
  const U = R.ua, Fa = R.fa, d = clamp(Math.hypot(fx, fy), Math.abs(U - Fa) + 0.5, U + Fa - 0.01);
  const a0 = deg(Math.atan2(fx, fy)), al = deg(Math.acos(clamp((U * U + d * d - Fa * Fa) / (2 * U * d), -1, 1))), ga = deg(Math.acos(clamp((U * U + Fa * Fa - d * d) / (2 * U * Fa), -1, 1)));
  const ua = a0 - al; return [ua + 30, (180 - ga) / 0.3];
}
// la pose à l'image f d'une suite d'images clés [[f, pose, adoucissement]]
function poseAt(kf, f) {
  if (!kf || !kf.length) return NEUTRAL;
  if (f <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) {
    if (f <= kf[i][0]) {
      const [f0, a] = kf[i - 1], [f1, b, e] = kf[i], t = (EASE[e || 'io'])((f - f0) / Math.max(1, f1 - f0)), o = {};
      for (const k in NEUTRAL) o[k] = a[k] + (b[k] - a[k]) * t;
      return o;
    }
  }
  return kf[kf.length - 1][1];
}
// les boîtes de coup d'un coup, posées sur l'arme ou les membres image par image (calculées une fois au chargement)
// spec : { s, e, at: ['tip', 'mid', 'w2', 'f2', …], r, d, a, b, g, t, id, dx, dy }
// d'où part le segment de chaque point qui frappe (main → coude, pointe → main, pied → genou…)
const SEG_FROM = { tip: 'w2', mid: 'w2', w2: 'e2', w1: 'e1', f2: 'k2', f1: 'k1' };
// les segments de la tête de l'arme, repère du perso
function headSegs(k, j) {
  const d = dirv(j.wa), n = [d[1], -d[0]], tp = j.tip, at = (u, v) => [tp[0] + n[0] * u + d[0] * v, tp[1] + n[1] * u + d[1] * v];
  if (k === 'scythe') { const m = at(-40, -15), e = at(-70, -60); return [[tp[0], tp[1], m[0], m[1]], [m[0], m[1], e[0], e[1]]]; }  // la faux est dessinée avec flip -1
  const an = Math.atan2(d[1], d[0]), cc = at(0, -30), f = s => [cc[0] + Math.cos(an + 1.35 * s) * 36, cc[1] + Math.sin(an + 1.35 * s) * 36], top = at(0, 6), f1 = f(-1), f2 = f(1);
  return [[f1[0], f1[1], top[0], top[1]], [top[0], top[1], f2[0], f2[1]]];
}
function bakeHits(C, M) {
  if (!M.hits) return;
  const R = rigOf(C), out = [];
  for (const h of M.hits) {
    for (let f = h.s; f <= h.e; f++) {
      const q = poseAt(M.pose, f), j = fk(R, groundMove(M) ? plantSupport(R, q) : q);
      const ats = [].concat(h.at || 'w2'), blade = R.wpn > 0 && ats.includes('tip'), ts = blade && h.ts;  // ts : seul le bout de la lame (du milieu à la pointe), comme la pointe forte de Marth
      for (const at of ats) {
        if (blade && at === 'mid') continue;  // la lame entière est déjà couverte par le segment de la pointe
        const pt = at === 'c' ? [0, -C.h * 0.5] : j[at], from = h.pt ? null : ts && at === 'tip' ? j.mid : SEG_FROM[at] && (at !== 'tip' && at !== 'mid' || R.wpn > 0) ? j[SEG_FROM[at]] : null;
        const o = { s: f, e: f, x: pt[0] + (h.dx || 0), y: pt[1] + (h.dy || 0), r: h.r, d: h.d, a: h.a, b: h.b, g: h.g, t: h.t, id: h.id | 0, w: h.w, rev: h.rev, ax: h.ax, sd: h.sd, hl: h.hl, ln: h.ln, drain: h.drain, ps: h.ps, pop: h.pop, hs: h.hs, flip: h.flip, dz: h.dz };
        if (h.t === 'g') { o.x2 = j.sh[0]; o.y2 = j.sh[1]; }  // la prise : de l'épaule à la main, ou au bout de la chaîne (un adversaire collé est attrapé aussi)
        else if (from && h.t !== 'g') { o.x2 = from[0] + (h.dx || 0); o.y2 = from[1] + (h.dy || 0); o.r = Math.max(8, h.r * (at === 'tip' || at === 'mid' ? 0.55 : 0.75)); }
        out.push(o);
        // l'arme se tient à bout de bras : l'avant-bras qui la tient frappe aussi (sinon un adversaire collé, entre le corps et la main, n'est jamais touché)
        if (blade && !ts && at === 'tip' && h.t !== 'g' && !h.pt) out.push(Object.assign({}, o, { x: j.w2[0], y: j.w2[1], x2: j.e2[0], y2: j.e2[1], r: Math.max(9, h.r * 0.5) }));
        // la lame courbe de la faux et les pattes de l'ancre dépassent la pointe : elles frappent aussi (mêmes formes que blade() dans 60-draw.js)
        if (blade && at === 'tip' && h.t !== 'g' && !h.pt && C.whead) for (const sg of headSegs(C.whead, j)) out.push(Object.assign({}, o, { x: sg[0], y: sg[1], x2: sg[2], y2: sg[3], r: Math.max(9, h.r * 0.5) }));
        // un coup de poing : tout le bras tendu frappe, de l'épaule au poing (un adversaire collé est sous le coude, pas au bout du poing)
        if ((at === 'w2' || at === 'w1' || blade && !ts && at === 'tip') && (from || blade) && h.t !== 'g' && !h.pt) { const e = at === 'w1' ? j.e1 : j.e2; out.push(Object.assign({}, o, { x: e[0], y: e[1], x2: j.sh[0], y2: j.sh[1], r: Math.max(8, h.r * 0.6) })); }
      }
    }
  }
  M.hb = (M.hb || []).concat(out);
}
// une jambe à deux os qui va chercher un point (repère de la hanche : x devant, y vers le bas) ; le genou plie toujours vers l'avant
function legIK(R, fx, fy) {
  const T = R.thigh, Sn = R.shin, d = clamp(Math.hypot(fx, fy), Math.abs(T - Sn) + 0.5, T + Sn - 0.01);
  const a0 = deg(Math.atan2(fx, fy)), al = deg(Math.acos(clamp((T * T + d * d - Sn * Sn) / (2 * T * d), -1, 1))), ga = deg(Math.acos(clamp((T * T + Sn * Sn - d * d) / (2 * T * Sn), -1, 1)));
  return [a0 + al, 180 - ga];
}
// pendant un coup au sol : le pied le plus bas reste posé, l'autre aussi s'il est près du sol (un coup de pied en l'air reste en l'air)
function plantSupport(R, p) {
  if (p.r) return p;
  const j = fk(R, p), hx = j.hip[0], hy = j.hip[1], L = R.thigh + R.shin, low = j.f1[1] >= j.f2[1] ? 1 : 2;
  const o = Object.assign({}, p, { pl: 1 });
  // une queue n'est recollée au sol que si son bout y est déjà (sinon le coup de queue en l'air resterait collé par terre)
  for (const n of [1, 2]) if (n === low && R.body !== 'tail' || j['f' + n][1] > -L * 0.3) { const [l, k] = legIK(R, j['f' + n][0] - hx, -hy); o['l' + n] = l; o['k' + n] = k; }
  if (R.body === 'quad') for (const n of [1, 2]) if (j['w' + n][1] > -L * 0.3) { const [a, e] = frontIK(R, j['w' + n][0] - j.sh[0], -j.sh[1]); o['a' + n] = a; o['e' + n] = e; }
  return o;
}
function groundMove(M) { return M && !M.air && !M.noPlant; }
