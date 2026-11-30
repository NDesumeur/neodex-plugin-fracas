// Les événements des arènes (on peut les couper avant le match) : plateformes qui bougent, lave qui monte, vagues, dirigeable, vent,
// pont, stalactites, cloche, champignons qui font rebondir. Tout dépend seulement de l'image S.f : le jeu en ligne et les reprises
// retrouvent exactement la même chose sur chaque machine.
let GLISSE = 1;  // la glisse du sol de l'arène en cours (1 : normal, plus petit : ça glisse), lue par groundFric
const ihash = n => (Math.imul((n | 0) ^ 0x9e3779b9, 2654435761) >>> 0) / 4294967296;
const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
// où on en est dans un cycle de P images qui commence par un temps calme : u, le numéro du cycle n
const cyc = (f, P) => ({ u: f % P, n: Math.floor(f / P) });

// la forge : toutes les 30 s le sol rougeoit (2 s), puis la lave monte par-dessus le sol (1 s), y reste 3 s et redescend
function lavaAt(f) { const { u } = cyc(f, 1800), LOW = 520, TOP = -30;
  if (u < 1380) return null;
  if (u < 1500) return { y: LOW, warn: (u - 1380) / 120 };
  if (u < 1560) return { y: LOW + (TOP - LOW) * ease((u - 1500) / 60) };
  if (u < 1740) return { y: TOP + Math.sin(u * 0.2) * 4 };
  return { y: TOP + (LOW - TOP) * ease((u - 1740) / 60) }; }
// le récif : toutes les 25 s une grande vague traverse l'arène, une fois de gauche à droite, une fois l'inverse
function waveAt(f) { const { u, n } = cyc(f, 1500), d = n % 2 ? -1 : 1;
  if (u < 1200) return null;
  if (u < 1260) return { x: -d * 1000, d, warn: (u - 1200) / 60 };
  return { x: -d * 1000 + d * 2000 * (u - 1260) / 240, d }; }
// les toits : toutes les 40 s un dirigeable passe lentement au-dessus ; on peut monter sur son pont
function shipAt(f) { const { u, n } = cyc(f, 2400), d = n % 2 ? -1 : 1;
  if (u < 1400) return null;
  const k = (u - 1400) / 1000; return [d * (-1250 + 2500 * k), Math.sin(f * 0.03) * 6]; }
// le jardin : toutes les 20 s une rafale de vent souffle 5 s, d'un côté puis de l'autre
function windAt(f) { const { u, n } = cyc(f, 1200), d = n % 2 ? -1 : 1;
  if (u < 840) return null;
  if (u < 900) return { d, k: 0, warn: (u - 840) / 60 };
  return { d, k: Math.sin(Math.PI * (u - 900) / 300) }; }
// le train : toutes les 25 s un pont passe au-dessus du train ; le feu clignote 3 s avant ; rester bas pour ne pas le prendre
const BRIDGE_Y = -250;
function bridgeAt(f) { const { u } = cyc(f, 1500);
  if (u < 1260) return null;
  if (u < 1440) return { x: 1500, warn: (u - 1260) / 180 };
  return { x: 1500 - 3000 * (u - 1440) / 60, v: 50 }; }
// le glacier : toutes les 15 s trois stalactites tremblent (2 s), puis tombent l'une après l'autre et éclatent au sol
function iciclesAt(f) { const { u, n } = cyc(f, 900), out = [];
  if (u < 600) return out;
  for (let i = 0; i < 3; i++) { const x = Math.round(-470 + ((i + ihash(n * 7 + i) * 0.8 + 0.1) / 3) * 940), t0 = 720 + i * 24, k = (u - t0) / 34;
    if (u < t0) out.push({ x, y: -900, warn: (u - 600) / (t0 - 600) });
    else if (k < 1) out.push({ x, y: -900 + 900 * k * k });
    else if (u < t0 + 70) out.push({ x, y: 0, broke: (u - t0 - 34) / 36 }); }
  return out; }
// l'horloge : chaque seconde, les plateformes avancent d'un cran (montée en 8 images) ; toutes les 30 s la cloche sonne et repousse tout le monde
const TICK_V = [0, 1, 2, 3, 4, 3, 2, 1], TICK_H = [0, 1, 2, 1, 0, -1, -2, -1];
function tickOff(p, f) { const s = Math.floor(f / 60) + p.tick, k = ease((f % 60) / 8), L = p.tx ? TICK_H : TICK_V, a = L[(s - 1 + 800) % 8], b = L[(s + 800) % 8], v = a + (b - a) * k;
  return p.tx ? [v * 60, 0] : [0, -v * 32]; }
function bellAt(f) { const { u } = cyc(f, 1800); return u >= 1680 ? (u - 1680) / 120 : null; }  // 0 : premier coup ; le souffle part à 0.5
const BELL_F = 1740;

// place chaque plateforme pour l'image f (bx1, bx2, by : sa place de départ)
function platPos(st, f, on) {
  for (const p of st.plats) {
    if (p.bx1 == null) { p.bx1 = p.x1; p.bx2 = p.x2; p.by = p.y; }
    let dx = 0, dy = 0, hide = false;
    if (on && p.mv) { const v = p.mv, w = f / v.per * 2 * Math.PI + (v.ph || 0), sn = Math.sin(w); dx = (v.ax || 0) * sn; dy = (v.ay || 0) * sn + (v.ar || 0) * sn * sn; }
    if (on && p.tick != null) [dx, dy] = tickOff(p, f);
    if (p.ship) { const r = on ? shipAt(f) : null; if (r) [dx, dy] = r; else hide = true; }
    p.hide = hide;
    if (hide) { p.x1 = p.x2 = 1e6; p.y = p.by; continue; }
    p.x1 = p.bx1 + dx; p.x2 = p.bx2 + dx; p.y = p.by + dy;
  }
}
// un coup de l'arène (sans attaquant) ; une seule fois par seconde pour un même perso
function stageHit(S, F, h, dir, x, y) {
  if (F.out || F.dead || F.act === 'plat' || F.act === 'held' || F.inv > 0 || (F.evh | 0) > S.f) return;
  F.evh = S.f + 60; applyHit(S, null, F, h, dir, x, y, false);
}
const EV_HIT = {
  lava: { d: 12, a: 88, b: 75, g: 45, t: 'f' }, wave: { d: 7, a: 28, b: 62, g: 38, t: 'w' }, bridge: { d: 13, a: 32, b: 78, g: 58 },
  ice: { d: 11, a: 270, b: 42, g: 50 } };
const evFree = F => !F.out && !F.dead && F.act !== 'plat' && F.act !== 'held' && F.act !== 'ledge' && F.act !== 'lget' && F.act !== 'lroll';
const STAGE_EV = {
  forge(S) { const L = lavaAt(S.f); if (!L || L.warn != null) return; if (S.f % 1800 === 1500) evt(S, { t: 'rumble' });
    for (const F of S.fs) if (F.y > L.y - 4) stageHit(S, F, EV_HIT.lava, F.x < 0 ? 1 : -1, F.x, L.y); },
  recif(S) { const W = waveAt(S.f); if (!W) return; if (W.warn === 0) evt(S, { t: 'wave' }); if (W.warn != null) return;
    for (const F of S.fs) if (Math.abs(F.x - W.x) < 70 && F.y > -170) stageHit(S, F, EV_HIT.wave, W.d, F.x, F.y - 60); },
  jardin(S, st) { const w = windAt(S.f); if (!w || !w.k) { if (w && w.warn === 0) evt(S, { t: 'wind' }); return; }
    for (const F of S.fs) { if (!evFree(F) || F.hl > 0) continue;
      if (F.gnd < 0) F.x += 2.3 * w.k * w.d;
      else { const s = surfAt(st, F.gnd); F.x = clamp(F.x + 0.8 * w.k * w.d, s.x1, s.x2); } } },
  train(S) { const B = bridgeAt(S.f); if (!B) return; if (B.warn === 0) evt(S, { t: 'horn' }); if (B.warn != null) return;
    for (const F of S.fs) { const C = CHARS[F.ci]; if (F.y - C.h < BRIDGE_Y + 20 && F.x <= B.x + B.v + 40 && F.x >= B.x - 60) stageHit(S, F, EV_HIT.bridge, -1, F.x, BRIDGE_Y); } },
  glacier(S) { for (const I of iciclesAt(S.f)) { if (I.warn != null || I.broke != null) { if (I.broke === 0) evt(S, { t: 'shatter', x: I.x, y: 0 }); continue; }
    for (const F of S.fs) { const C = CHARS[F.ci]; if (Math.abs(F.x - I.x) < 34 + C.r * 0.4 && I.y > F.y - C.h && I.y - 90 < F.y) stageHit(S, F, EV_HIT.ice, F.x < I.x ? -1 : 1, I.x, I.y); } } },
  horloge(S) { const u = S.f % 1800; if (u === 1680) evt(S, { t: 'bell' }); if (u !== BELL_F) return;
    for (const F of S.fs) if (evFree(F)) { F.kx += (F.x < 0 ? -1 : 1) * 9; if (F.gnd < 0) F.ky -= 3; } },
};
// à chaque image, avant les combattants : les plateformes bougent (et emportent ceux qui sont dessus), puis l'événement de l'arène
function stageTick(S, st) {
  const on = !!S.eon;
  GLISSE = st.ice || 1;
  if (!on && !st.plats.some(p => p.ship)) { platPos(st, S.f, false); return; }
  platPos(st, S.f - 1, on); const old = st.plats.map(p => p.x1);
  platPos(st, S.f, on);
  for (const F of S.fs) if (!F.out && F.gnd >= 100) { const i = F.gnd - 100, p = st.plats[i];
    if (p.hide) { toAir(F); if (F.act !== 'att') setAct(F, 'fall'); continue; }
    F.x += p.x1 - old[i]; F.y = p.y; }
  if (!on || S.go > 0 || S.over !== -1) return;
  const E = STAGE_EV[st.id]; if (E) E(S, st);
}
