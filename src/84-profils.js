// ---------- les profils de joueurs comme dans les jeux du genre ----------
// chaque profil a un nom, ses propres touches (clavier et manette), un perso préféré et ses statistiques.
// On le choisit sur l'écran des persos ; ses touches s'appliquent alors à l'appareil de ce joueur (IN.devMap).
const PROF_MAX = 10;
let CTP = null;  // le profil dont on change les touches dans l'écran des commandes (null : les touches de base)
const profNew = n => ({ n, kb: null, pad: null, main: null, st: { g: 0, w: 0, ko: 0, by: {} } });
const profOf = (A, s) => s && s.prof >= 0 ? (A.save.profs || [])[s.prof] || null : null;
// les touches d'un profil pour un appareil ('k0', 'k1' ou 'p…'), ou null pour celles de base
function profMap(P, dev) { if (!P) return null; if (dev[0] === 'k') return P.kb ? P.kb[+dev[1]] : null; if (dev[0] === 'p') return P.pad; return null; }
// avant le combat : chaque joueur reprend les touches de son profil
function profApply(A) {
  IN.devMap = {};
  for (const s of A.slots) {
    if (s.dev === 'net-me') { for (const d of allDevs()) { const m = profMap(profOf(A, s), d); if (m) IN.devMap[d] = m; } continue; }  // en ligne : tous mes appareils prennent mes touches
    const m = s.dev && profMap(profOf(A, s), s.dev); if (m) IN.devMap[s.dev] = m;
  }
}
// sur l'écran des persos : changer de profil (stick droit, N / M, ou clic)
function profCycle(A, s, d) {
  const L = A.save.profs || []; if (!L.length || !s.dev || s.dev === 'cpu' || s.dev === 'net-them') return;
  let i = (s.prof ?? -1) + d; if (i < -1) i = L.length - 1; if (i >= L.length) i = -1;
  if (i >= 0 && A.slots.some(o => o !== s && o.prof === i)) i += d;  // un profil par joueur
  if (i < -1 || i >= L.length) i = -1;
  s.prof = i; (A.profDev || (A.profDev = {}))[s.dev] = i; sfx('move');
  const P = profOf(A, s); if (P && P.main) { const ci = CHARS.findIndex(C => C.id === P.main); if (ci >= 0 && !s.ready) s.cur = ci; }
  A.netPick?.();
}
// après le combat : les statistiques de chaque profil
function profStats(A, S, w) {
  A.slots.forEach((s, i) => { const P = profOf(A, s), F = S.fs[i]; if (!P || !F) return; const id = CHARS[F.ci].id;
    P.st.g++; if (w === i) P.st.w++; P.st.ko += F.st.kos; P.st.by[id] = (P.st.by[id] || 0) + 1; });
}
// l'écran : la liste à gauche, la fiche du profil choisi à droite
const PROF_ACT = ['Renommer', 'Perso préféré', 'Touches', 'Supprimer'];
function scrProfils(A, g, ev) {
  const L = A.save.profs || (A.save.profs = []); A.pfI = clamp(A.pfI | 0, 0, L.length); A.pfA = A.pfA | 0;
  const P = L[A.pfI] || null, add = () => { if (L.length >= PROF_MAX) return sfx('back'); L.push(profNew(A.tr('JOUEUR') + ' ' + (L.length + 1))); A.pfI = L.length - 1; A.pfEdit = { s: '', prev: new Set(IN.keys) }; A.persist(); sfx('ok'); achieve(A, 'profil'); };
  const act = k => { if (!P) return add();
    if (k === 0) { A.pfEdit = { s: '', prev: new Set(IN.keys) }; sfx('ok'); }
    else if (k === 1) { const i = CHARS.findIndex(C => C.id === P.main); P.main = CHARS[(i + 1) % CHARS.length].id; A.persist(); sfx('move'); }
    else if (k === 2) { CTP = P; sfx('ok'); go(A, 'commandes'); }
    else if (k === 3) { if (A.pfDel === A.pfI) { L.splice(A.pfI, 1); A.pfDel = -1; A.slots.forEach(s => { if (s.prof === A.pfI) s.prof = -1; else if (s.prof > A.pfI) s.prof--; }); A.profDev = {}; A.persist(); sfx('back'); } else { A.pfDel = A.pfI; sfx('move'); } } };
  if (A.pfEdit) {  // on écrit le nom au clavier : lettres, chiffres, espace ; Entrée pour valider, Échap pour annuler
    const E = A.pfEdit, nw = [...IN.keys].filter(k => !(E.prev || new Set()).has(k)); E.prev = new Set(IN.keys);
    for (const k of nw) {
      if (/^Key[A-Z]$/.test(k) && E.s.length < 12) E.s += k[3]; else if (/^(Digit|Numpad)[0-9]$/.test(k) && E.s.length < 12) E.s += k.slice(-1);
      else if (k === 'Space' && E.s.length && E.s.length < 12) E.s += ' '; else if (k === 'Backspace') E.s = E.s.slice(0, -1);
      else if (k === 'Enter' || k === 'NumpadEnter') { if (E.s.trim() && P) { P.n = E.s.trim(); A.persist(); } A.pfEdit = null; sfx('ok'); break; }
      else if (k === 'Escape') { A.pfEdit = null; sfx('back'); break; }
    }
    ev = [];
  }
  for (const e of ev) {
    if (e.k === 'back') { sfx('back'); go(A, 'main'); return; }
    if (e.k === 'up') { A.pfI = (A.pfI + L.length) % (L.length + 1); A.pfDel = -1; sfx('move'); }
    if (e.k === 'down') { A.pfI = (A.pfI + 1) % (L.length + 1); A.pfDel = -1; sfx('move'); }
    if (e.k === 'left' || e.k === 'right') { A.pfA = (A.pfA + (e.k === 'left' ? 3 : 1)) % 4; A.pfDel = -1; sfx('move'); }
    if (e.k === 'ok') act(A.pfA);
  }
  menuBack(A, g, A.W, A.H, 3, 0.62);
  A.ui(g);
  header(A, g, A.tr('PROFILS'));
  A.hint = [['A', 'Choisir', 'Entrée'], ['▲▼', 'Profil'], ['◀▶', 'Action'], ['B', 'Retour', 'Échap']];
  txt(g, A.tr('Chaque joueur a son nom, ses touches, son perso préféré et ses statistiques. On le choisit sur l\'écran des persos (stick droit, N / M, ou clic).'), 90, 160, 24, '#d8cdea', 'left', { w: 700, lw: 3, mw: 1500 });
  // la liste
  panel(A, g, 70, 200, 560, 760);
  L.concat([null]).forEach((Q, i) => { const y = 250 + i * 64, on = i === A.pfI;
    if (on) { g.fillStyle = 'rgba(255,90,42,0.85)'; g.fillRect(84, y - 42, 532, 56); }
    txt(g, Q ? Q.n : '+ ' + A.tr('Nouveau profil'), 110, y, Q ? 34 : 28, Q ? '#fff' : '#ffd34a', 'left', { it: 'italic', st: false, mw: 480 });
    hot(A, 84, y - 42, 532, 56, () => { if (A.pfI === i) { if (!Q) add(); } else { A.pfI = i; A.pfDel = -1; sfx('move'); } }); });
  // la fiche
  const x = 700, y = 200; panel(A, g, x, y, 1120, 760);
  if (!P) { txt(g, A.tr('A : créer un profil'), x + 560, y + 380, 40, '#ffffff', 'center', { it: 'italic' }); backBtn(A, g); return; }
  const E = A.pfEdit, nm = E ? E.s + ((A.t >> 4) % 2 ? '_' : ' ') : P.n;
  txt(g, nm, x + 60, y + 90, 64, E ? '#ffd34a' : '#ffffff', 'left', { it: 'italic', mw: 700 });
  if (E) txt(g, A.tr('Écris le nom au clavier, puis Entrée'), x + 60, y + 140, 26, '#ffd34a', 'left', { w: 700, lw: 3 });
  // le perso préféré
  const ci = Math.max(0, CHARS.findIndex(C => C.id === P.main));
  if (P.main) { const C = CHARS[ci]; g.save(); g.beginPath(); g.rect(x + 760, y + 20, 340, 720); g.clip(); glowAt(g, x + 930, y + 520, 320, (ELCOL[C.kitEl] || '#fff') + '44'); drawChar(g, ci, 0, idlePose(ci, A.t, 0), x + 930, y + 700, 2.2 * (172 / C.h) ** 0.5, -1, A.t, clothOf(A, 'pf')); g.restore(); }
  // les statistiques
  const st = P.st, top = Object.entries(st.by).sort((a, b) => b[1] - a[1]).slice(0, 3);
  [['Parties', st.g], ['Victoires', st.w + (st.g ? '  (' + Math.round(st.w / st.g * 100) + ' %)' : '')], ['Éjections', st.ko], ['Perso préféré', P.main ? CHARS[ci].nom : '—'],
    ['Plus joués', top.map(([id, n]) => (CHARS.find(C => C.id === id) || { nom: id }).nom + ' ' + n).join(' · ') || '—'],
    ['Touches', A.tr(P.kb || P.pad ? 'les siennes' : 'celles de base')]].forEach(([n, v], r) => {
    const yy = y + 220 + r * 62; txt(g, A.tr(n), x + 60, yy, 28, '#d8cdea', 'left', { w: 700, lw: 3 }); txt(g, String(v), x + 340, yy, 30, '#ffffff', 'left', { w: 800, lw: 3, mw: 420 }); });
  // les actions
  PROF_ACT.forEach((a, k) => { const bx = x + 40 + k * 180, by = y + 640, on = A.pfA === k, del = k === 3 && A.pfDel === A.pfI;
    slant(g, bx, by, 170, 64, on ? (del ? 'rgba(220,40,40,0.95)' : 'rgba(255,90,42,0.9)') : 'rgba(255,255,255,0.08)', 'rgba(255,255,255,0.3)', 0.15);
    txt(g, A.tr(del ? 'Sûr ?' : a), bx + 85, by + 41, 22, '#ffffff', 'center', { w: 800, lw: 3, mw: 150 });
    hot(A, bx, by, 170, 64, () => { A.pfA = k; act(k); }); });
  txt(g, A.tr('↑↓ : profil · ←→ : action · A : valider'), x + 560, y + 740, 22, '#c8bcd8', 'center', { w: 700, lw: 3 });
  backBtn(A, g);
}
