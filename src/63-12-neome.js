// NeoMe, mesuré sur son image de référence (unité H = demi-hauteur de la tête ; il regarde vers +x, l'image est retournée) :
// une tête en ellipse plus large que haute (1,37 × 1), deux cornes épaisses en cône qui montent des côtés du haut de la tête,
// l'arceau du casque par-dessus, le gros écouteur derrière (côté opposé au regard) et le petit devant, à moitié caché ; deux grands
// yeux ronds, celui de devant plus haut ; deux petites pattes posées sur le bord ; une coquille bien plus large que la tête
// (1,74 de demi-largeur), presque un demi-cercle, au bord en éclats irréguliers.
// En silhouette comme les autres persos : seuls les yeux et le casque brillent. Tout suit l'axe du corps (tête → bas).
SKINS.neome = { pals: [
    { acc: '#e040c0', eye: '#fff0ff' },  // rose, comme sur NeoDex
    { acc: '#38d8ff', eye: '#eefcff' },  // néon bleu
    { acc: '#ffc23a', eye: '#fff8e0' },  // or
    { acc: '#6ae05a', eye: '#f0ffe8' },  // vert
    { acc: '#ff5a3a', eye: '#fff0e8' },  // braise
    { acc: '#d8d8e8', eye: '#ffffff' } ],  // lune
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, ink = D.ink, ow = D.ow * 1.6, BLK = SIL.dark, SH = SIL.dark, IN = '#0e0a14';  // tout dans le même noir que les autres persos
    const ax = j.f1[0] - j.hd[0], ay = j.f1[1] - j.hd[1], L = Math.hypot(ax, ay) || 1, rot = Math.atan2(ay, ax) - Math.PI / 2;
    const H = R.head * 0.93, sx = 1.74, rimC = 0.72, sry = Math.max(1.1, L / H - rimC);  // la coquille : demi-largeur sx, bord à rimC, profondeur sry
    const fill = col => { g.lineWidth = ow; g.lineJoin = 'round'; g.strokeStyle = ink; g.stroke(); g.fillStyle = col; g.fill(); };
    const pts = (a, close) => { g.beginPath(); a.forEach((p, i) => i ? g.lineTo(p[0] * H, p[1] * H) : g.moveTo(p[0] * H, p[1] * H)); if (close) g.closePath(); };
    const glow = (x, y, r, a) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const gr = g.createRadialGradient(x * H, y * H, 0, x * H, y * H, r * H); gr.addColorStop(0, c.acc + 'aa'); gr.addColorStop(1, c.acc + '00'); g.fillStyle = gr; g.beginPath(); g.arc(x * H, y * H, r * H, 0, 7); g.fill(); g.restore(); };
    const ell = (x, y, rx, ry, a) => { g.beginPath(); g.ellipse(x * H, y * H, rx * H, ry * H, a || 0, 0, 7); };
    // le bord de devant de la coquille : six grands éclats cassés, de largeurs et de hauteurs différentes (chaque éclat : un sommet
    // irrégulier de deux ou trois pointes), séparés par des creux d'où partent les fêlures ; de gauche (derrière) à droite (devant)
    const SHARDS = [[-1.74, 0.62], [-1.62, 0.5], [-1.48, 0.58], [-1.3, 0.7], [-1.12, 0.66], [-0.95, 0.9], [-0.78, 0.76], [-0.6, 0.7], [-0.42, 0.78], [-0.25, 0.98], [-0.05, 0.8],
      [0.15, 0.72], [0.34, 0.8], [0.5, 0.97], [0.7, 0.8], [0.9, 0.7], [1.1, 0.66], [1.25, 0.88], [1.42, 0.68], [1.6, 0.6], [1.74, 0.66]];
    const rim = SHARDS, LT = mix(SIL.det, '#ffffff', 0.3);
    const shellPath = () => { pts(rim); g.ellipse(0, rimC * H, sx * H, sry * H, 0, 0, Math.PI); g.closePath(); };
    // les motifs lumineux dans la coquille : des taches (de base), des étoiles ou des cercles (tenues spéciales)
    const lit = (path, w = 0.06) => { path(); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.acc; g.globalAlpha = 0.8; g.lineWidth = w * H; g.lineJoin = 'round'; g.stroke(); g.restore(); };
    const starP = (x, y, r, a = 0) => () => { g.beginPath(); for (let i = 0; i < 10; i++) { const b = a - Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? 0.45 : 1) * r; g.lineTo((x + Math.cos(b) * q) * H, (y + Math.sin(b) * q) * H); } g.closePath(); };
    const paw = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); fill(BLK); };
    const att = V && V.mv;  // pendant un coup, les pattes suivent les bras (là où frappent les notes)
    g.save(); g.translate(j.hd[0], j.hd[1]); g.rotate(rot);
    // 1. l'intérieur et le bord arrière de la coquille, qui dépassent derrière la tête sur les côtés
    pts([[-1.66, 0.74], [-1.5, 0.52], [0, 0.42], [1.5, 0.52], [1.66, 0.76]], true); g.fillStyle = IN; g.fill();  // l'intérieur, sombre, caché par la tête et le bord
    // 2. le petit écouteur de devant, à moitié caché derrière la tête
    ell(1.13, 0.05, 0.25, 0.45, 0.1); fill(BLK); glow(1.2, 0.05, 0.35, 0.45);
    // 3. la tête
    ell(0, 0, 1.37, 1.0); fill(BLK);
    // 5. l'arceau du casque par-dessus le crâne, entre les cornes, rayé de lumière
    g.save(); g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = 0.3 * H; g.beginPath(); g.ellipse(0, 0.08 * H, 1.22 * H, 1.02 * H, 0, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
    g.strokeStyle = SH; g.lineWidth = 0.2 * H; g.stroke(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.acc; g.globalAlpha = 0.75; g.lineWidth = 0.06 * H;
    g.beginPath(); g.ellipse(0, 0.08 * H, 1.22 * H, 1.02 * H, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); g.restore();
    // 4. les cornes : des cônes épais qui dépassent bien du crâne, la pointe vers le haut, un peu vers le dedans (par-dessus l'arceau)
    pts([[0.42, -0.86], [0.5, -1.15], [0.46, -1.5], [0.72, -1.18], [1.02, -0.62]], true); fill(BLK); det(g, [[0.58 * H, -0.9 * H], [0.55 * H, -1.25 * H]], 1.2);
    pts([[-0.72, -0.72], [-0.88, -1.0], [-1.0, -1.32], [-1.16, -0.86], [-1.26, -0.42]], true); fill(BLK); det(g, [[-1.0 * H, -0.75 * H], [-1.02 * H, -1.1 * H]], 1.2);
    // 6. les deux grands yeux ronds (celui de devant plus haut)
    const eyes = () => { for (const [x, y, r] of [[0.5, 0.07, 0.25], [-0.28, 0.33, 0.25]]) { g.save(); g.globalCompositeOperation = 'lighter';
      const ge = g.createRadialGradient(x * H, y * H, 0, x * H, y * H, r * 2 * H); ge.addColorStop(0, '#ffffff'); ge.addColorStop(0.45, c.eye + 'aa'); ge.addColorStop(0.7, c.acc + '44'); ge.addColorStop(1, c.acc + '00'); g.fillStyle = ge; g.beginPath(); g.arc(x * H, y * H, r * 2 * H, 0, 7); g.fill(); g.restore();
      g.fillStyle = c.eye; g.beginPath(); g.arc(x * H, y * H, r * H, 0, 7); g.fill(); } }; eyes();
    // 7. le gros écouteur de derrière, qui dépasse de la tête ; sa face brille
    const pulse = 0.75 + Math.sin(t * 0.25) * 0.2;
    ell(-1.2, 0.33, 0.36, 0.5, -0.1); fill(BLK); ell(-1.28, 0.33, 0.3, 0.44, -0.1); fill(SH); glow(-1.28, 0.33, 0.55, pulse);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.acc; g.globalAlpha = pulse; g.lineWidth = 1.8; ell(-1.28, 0.33, 0.22, 0.34, -0.1); g.stroke(); g.restore();
    // 8. les petites pattes posées sur le bord (au repos)
    if (!att) { paw(1.1 * H, 0.52 * H, 0.24 * H); paw(-0.69 * H, 0.8 * H, 0.24 * H); }
    // 9. le devant de la coquille : les taches en petit trait lumineux, les éclats du bord soulignés
    shellPath(); fill(SH);
    g.save(); shellPath(); g.clip();
    if (c.shell === 'etoile') for (const [x, y, r, a] of [[-0.2, 1.6, 0.52, 0.1], [1.3, 1.08, 0.32, -0.3], [0.85, 1.95, 0.26, 0.4], [-1.32, 1.28, 0.3, -0.15], [0.45, 1.25, 0.16, 0], [-0.85, 1.95, 0.14, 0.3]]) { lit(starP(x, y, r, a)); glow(x, y, r * 1.2, 0.35); }
    else if (c.shell === 'cercle') for (const [x, y, r] of [[-0.2, 1.62, 0.55], [1.35, 1.1, 0.34], [0.9, 1.95, 0.27], [-1.35, 1.3, 0.32]]) { for (const k of [1, 0.62, 0.25]) lit(() => ell(x, y, r * k, r * k), k === 1 ? 0.06 : 0.045); }
    else for (const [x, y, r] of [[-0.2, 1.67, 0.56], [1.44, 1.04, 0.36], [0.93, 1.93, 0.3], [-1.44, 1.3, 0.34]]) { ell(x, y, r, r); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.acc; g.globalAlpha = 0.75; g.lineWidth = 0.06 * H; g.stroke(); g.restore(); }  // les taches de l'image, en petit trait lumineux comme la rayure du casque
    g.restore();
    // le haut de chaque éclat souligné de lumière
    det(g, rim.map(p => [p[0] * H, p[1] * H]), 2, LT);
    g.beginPath(); g.ellipse(0, rimC * H, sx * H, sry * H, 0, Math.PI * 0.08, Math.PI * 0.92); g.strokeStyle = SIL.det; g.globalAlpha = 0.6; g.lineWidth = 1.4; g.stroke(); g.globalAlpha = 1;  // le bas arrondi
    g.restore();
    if (att) { paw(j.w1[0], j.w1[1], R.head * 0.22); paw(j.w2[0], j.w2[1], R.head * 0.22); }
    const pr = att && NM_PROP[V.mv]; if (pr && V.af >= pr[0] && V.af <= pr[1]) nmProp(g, j, R.head, c, pr[2], t);
  } };
/// les armes de Bowser Jr, remplacées par des notes de musique lumineuses : [première image, dernière image, sorte] ; posées entre la patte (w2) et le bout (tip)
const NM_PROP = { jab: [3, 8, 'glove'], jab2: [3, 8, 'glove1'], jabr: [0, 8, 'glove'], jabf: [4, 14, 'glove'], ftilt: [5, 14, 'fork'], utilt: [5, 16, 'fork'], dtilt: [3, 28, 'glove'],
  dashatk: [6, 30, 'disc'], fsmash: [8, 40, 'drill'], usmash: [5, 26, 'helix'], dsmash: [8, 22, 'balls'], nair: [5, 20, 'gloves'], fair: [6, 24, 'ball'], bair: [8, 20, 'ball'],
  uair: [3, 15, 'hammer'], uspecH: [0, 20, 'hammer'], dair: [12, 40, 'drillD'], sspecS: [2, 16, 'gloves'] };
function nmProp(g, j, h, c, kind, t) {
  t /= 60;  // en secondes
  const w = j.w2, tp = j.tip, ang = Math.atan2(tp[1] - w[1], tp[0] - w[0]), hi = mix(c.acc, '#ffffff', 0.6), at = k => [w[0] + (tp[0] - w[0]) * k, w[1] + (tp[1] - w[1]) * k];
  // une note qui brille et bat la mesure (elle gonfle un peu à chaque temps)
  const nt = (x, y, s, rot, two, a) => { const b = 1 + Math.max(0, Math.sin(t * 6)) * 0.12; g.save(); g.globalAlpha = a == null ? 1 : a; g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(x, y, 0, x, y, s * 1.5); gr.addColorStop(0, c.acc + '77'); gr.addColorStop(1, c.acc + '00'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * 1.5, 0, 7); g.fill();
    g.shadowColor = c.acc; g.shadowBlur = s * 0.6; noteGlyph(g, x, y, s * b, hi, two, rot); g.restore(); };
  if (kind === 'glove' || kind === 'glove1' || kind === 'gloves') { for (const p of kind === 'glove' ? [w] : kind === 'glove1' ? [j.w1] : [j.w1, j.w2]) nt(p[0], p[1] - h * 0.1, h * 0.55, Math.sin(t * 5) * 0.3); return; }  // un coup de poing en note
  if (kind === 'fork') { const e = at(1.1); nt(e[0], e[1], h * 0.7, ang + Math.PI / 2, 1); return; }  // une double croche au bout du bras
  if (kind === 'ball' || kind === 'hammer') { const e = at(1.05), s = h * (kind === 'ball' ? 0.8 : 1.0); nt(e[0], e[1], s, ang + Math.PI / 2 + Math.sin(t * 4) * 0.2, kind === 'hammer');
    for (let i = 1; i <= 2; i++) { const q = at(1.05 - i * 0.35); nt(q[0], q[1], s * (0.5 - i * 0.1), ang + Math.PI / 2, 0, 0.6 - i * 0.2); } return; }  // une grosse note, et deux petites qui la suivent comme une traînée
  if (kind === 'disc') { const e = at(0.9); for (let i = 0; i < 5; i++) { const a = t * 4 + i * Math.PI * 0.4; nt(e[0] + Math.cos(a) * h * 0.8, e[1] + Math.sin(a) * h * 0.8, h * 0.4, a, i % 2); } return; }  // une ronde de notes qui tourne
  if (kind === 'drill' || kind === 'drillD') { const o = kind === 'drill' ? at(0.5) : [j.hip[0], j.hip[1] + h * 0.4], a = kind === 'drill' ? ang : Math.PI / 2, L = h * (kind === 'drill' ? 2.6 : 2.0), n = [-Math.sin(a), Math.cos(a)];
    for (let i = 0; i < 4; i++) { const k = ((i / 4 + t * 1.2) % 1), sw = Math.sin(k * 9 + t * 8) * h * 0.35 * (1 - k * 0.6), x = o[0] + Math.cos(a) * L * k + n[0] * sw, y = o[1] + Math.sin(a) * L * k + n[1] * sw;
      nt(x, y, h * (0.65 - k * 0.25), a + Math.PI / 2, i % 2, 1 - k * 0.5); } return; }  // une vrille de notes qui file en tourbillonnant
  if (kind === 'helix') { const o = [(j.w1[0] + j.w2[0]) / 2, Math.min(j.w1[1], j.w2[1]) - h * 0.3]; for (let i = 0; i < 3; i++) { const a = t * 6 + i * Math.PI * 2 / 3; nt(o[0] + Math.cos(a) * h * 0.9, o[1] + Math.sin(a) * h * 0.3, h * 0.5, Math.cos(a) * 0.4, i % 2); } return; }  // trois notes qui tournent au-dessus de lui
  if (kind === 'balls') for (const s of [-1, 1]) nt(j.hip[0] + s * 62, j.hip[1] + 4, h * 0.95, -0.3 * s, 1);  // deux grosses doubles croches de part et d'autre
}
