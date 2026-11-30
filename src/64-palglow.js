// Les persos dont la silhouette n'avait presque aucun détail de couleur (changer de couleur ne se voyait pas) : quelques lueurs qui
// suivent la couleur choisie, posées par-dessus la silhouette noire. Seulement du dessin.
const spineN = (j, k, off) => { const p = lerpJ(j.hip, j.sh, k), a = Math.atan2(j.sh[1] - j.hip[1], j.sh[0] - j.hip[0]) + Math.PI / 2; return [p[0] + Math.cos(a) * off, p[1] + Math.sin(a) * off]; };
const glowLine = (g, col, pts, w) => edgeGlow(g, col, () => { g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); }, w);
const PALGLOW = {
  lyse(g, j, R, D, c) {  // le bandeau, la ceinture, le fil du poignard
    glowLine(g, c.scarf, [headPt(j, R, -1.0, -0.42), headPt(j, R, 0.95, -0.42)], 1.7);
    glowLine(g, c.belt, [spineN(j, 0.1, -R.sw * 0.7), spineN(j, 0.1, R.sw * 0.7)], 1.3);
    const d = dirv(j.wa), w = j.w2, L = R.wpn; glowLine(g, c.eye, [[w[0] + d[0] * L * 0.2, w[1] + d[1] * L * 0.2], [w[0] + d[0] * L, w[1] + d[1] * L]], 1.3);
  },
  pip(g, j, R, D, c) {  // les lunettes d'aviateur, le foulard
    glowLine(g, c.gog, [headPt(j, R, 0.2, -0.55), headPt(j, R, 0.55, -0.62), headPt(j, R, 0.92, -0.5)], 2);
    glowLine(g, c.scarf, [spineN(j, 0.95, -R.sw * 0.6), spineN(j, 0.9, 0), spineN(j, 0.95, R.sw * 0.6)], 1.6);
  },
  sable(g, j, R, D, c) {  // les lignes de la combinaison, le long du corps et de la jambe de devant
    glowLine(g, c.glow, [spineN(j, 0.05, R.sw * 0.45), spineN(j, 0.5, R.sw * 0.55), spineN(j, 0.92, R.sw * 0.35)], 1.3);
    glowLine(g, c.glow, [lerpJ(j.hip, j.k2, 0.15), lerpJ(j.hip, j.k2, 0.9)], 1.1);
    glowLine(g, c.suit, [spineN(j, 0.12, -R.sw * 0.65), spineN(j, 0.12, R.sw * 0.65)], 1.3);
  },
  ysolde(g, j, R, D, c) {  // la bandoulière du carquois, le brassard
    glowLine(g, c.acc, [spineN(j, 0.95, -R.sw * 0.5), spineN(j, 0.1, R.sw * 0.6)], 1.3);
    glowLine(g, c.acc, [lerpJ(j.e2, j.w2, 0.35), lerpJ(j.e2, j.w2, 0.75)], 1.6);
  },
  gorrok(g, j, R, D, c) {  // les runes gravées dans les dalles de la poitrine et du ventre
    const a = spineN(j, 0.62, R.sw * 0.45), b = spineN(j, 0.28, R.sw * 0.4), s = R.sw * 0.22;
    glowLine(g, c.rune, [[a[0] - s, a[1] - s], [a[0] + s * 0.2, a[1] - s * 0.1], [a[0] - s * 0.3, a[1] + s * 0.4], [a[0] + s, a[1] + s]], 1.4);
    glowLine(g, c.rune, [[b[0] - s, b[1]], [b[0], b[1] - s * 0.6], [b[0] + s, b[1]]], 1.2);
  },
};
for (const id in PALGLOW) { const d0 = SKINS[id].draw, f = PALGLOW[id];
  SKINS[id].draw = function (g, j, R, C, D, c, V) { d0.call(this, g, j, R, C, D, c, V); if (D.sil) f(g, j, R, D, c); }; }
