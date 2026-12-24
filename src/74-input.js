// Les commandes : manettes (disposition standard) et deux joueurs au clavier. Chaque appareil donne à chaque image une entrée
// { x, y, cx, cy, b } : stick au centième (pour que deux PC calculent la même chose), second stick « smash », boutons.
// Manette : stick gauche ou croix pour bouger, stick droit pour les smashs, le bouton marqué A attaque, celui marqué B fait les spéciaux, X et Y saut,
// LB et RB prise, LT et RT bouclier, Start pause.
// Clavier 1 : Z Q S D (W A S D en QWERTY) bouger, F attaque, G spécial, H smash, Espace saut, Maj gauche bouclier, E prise, C marcher.
// Clavier 2 : flèches bouger, K attaque, L spécial, J smash, O saut, P bouclier, U prise, M (point-virgule en QWERTY) marcher.
const KEYMAP = [
  { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', a: 'KeyF', b: 'KeyG', sm: 'KeyH', j: 'Space', s: 'ShiftLeft', g: 'KeyE', walk: 'KeyC', pause: 'Escape' },
  { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', a: 'KeyK', b: 'KeyL', sm: 'KeyJ', j: 'KeyO', s: 'KeyP', g: 'KeyU', walk: 'Semicolon', pause: 'Backspace' }
];
// chaque action peut avoir deux touches
for (const m of KEYMAP) for (const k in m) m[k] = [m[k]];
const KEYMAP0 = JSON.parse(JSON.stringify(KEYMAP));
// la manette : quels boutons font quoi (null : la disposition de base, qui suit ce qui est écrit sur les boutons)
const PAD0 = { a: [0], b: [1], j: [2, 3], s: [6, 7], g: [4, 5], pause: [9] };
const IN = { keys: new Set(), pads: [], menuPrev: {}, pad: null, devMap: {}, tapj: true, layout: null, dz: 0.22 };
// le nom d'une touche tel qu'il est écrit sur le clavier de la personne (AZERTY ou QWERTY), sinon d'après son code
const KEYN = { Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Quote: "'", BracketLeft: '[', BracketRight: ']', Backquote: '`', Minus: '-', Equal: '=', Space: 'Espace', ShiftLeft: 'Maj gauche', ShiftRight: 'Maj droite', ControlLeft: 'Ctrl gauche', ControlRight: 'Ctrl droite', AltLeft: 'Alt', Escape: 'Échap', Backspace: 'Retour arrière',
  Enter: 'Entrée', Tab: 'Tab', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', NumpadEnter: 'Entrée (pavé)' };
function keyName(code) { const l = IN.layout && IN.layout.get(code); if (l && l.trim()) return l.toUpperCase(); if (KEYN[code]) return KEYN[code]; return code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Pavé '); }
const PADN = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'L3', 'R3', 'Croix ↑', 'Croix ↓', 'Croix ←', 'Croix →'];
// les noms écrits sur une manette PlayStation et sur une manette Nintendo (le bouton du bas s'appelle B chez Nintendo)
const PADN_PS = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3'], PADN_NIN = ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3'];
const padKind = id => /054c|playstation|dualsense|dualshock|wireless controller/i.test(id || '') ? 'ps' : /nintendo|057e|pro controller|joy-con/i.test(id || '') ? 'nin' : 'xbox';
const padName = i => { const p = padsNow()[0], k = p ? padKind(p.id) : 'xbox'; return (k === 'ps' ? PADN_PS[i] : k === 'nin' ? PADN_NIN[i] : null) || PADN[i] || 'Bouton ' + i; };
// la disposition du clavier : demandée au départ puis de nouveau sur l'écran des commandes (le navigateur refuse parfois tant que la page n'a pas la main)
function loadLayout() { if (IN.layout || IN.layoutAsk) return; IN.layoutAsk = 1; try { navigator.keyboard.getLayoutMap().then(m => { IN.layout = m; }).catch(() => { IN.layoutAsk = 0; }); } catch { } }
loadLayout();
const q = v => Math.round(v * 100) / 100;
function padsNow() { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected); } catch { return []; } }
function dz(x, y) { const m = Math.hypot(x, y), z = IN.dz; if (m < z) return [0, 0]; const k = Math.min(1, (m - z) / Math.max(0.3, 0.92 - z)) / m; return [q(x * k), q(y * k)]; }  // zone morte réglable (Réglages)
// un appareil : 'k0', 'k1' (claviers) ou 'p' + indice de la manette
function readDev(dev) {
  if (dev === 'any') return Object.assign(readAny(), { pause: false, back: false });  // le tutoriel : n'importe quel appareil
  const o = { x: 0, y: 0, cx: 0, cy: 0, b: 0, pause: false, back: false };
  if (dev[0] === 'k') {
    const m = IN.devMap[dev] || KEYMAP[+dev[1]], K = c => c.some(x => IN.keys.has(x)), i = +dev[1];  // les touches du profil du joueur, sinon celles de base
    let x = (K(m.right) ? 1 : 0) - (K(m.left) ? 1 : 0); if (K(m.walk)) x *= 0.55;
    // un clavier n'a pas de stick : le jeu le sait (B_T), le haut ne fait donc pas sauter et les smashs passent par leur touche
    o.x = x; o.y = K(m.up) ? -1 : K(m.down) ? 1 : 0;
    if (K(m.sm)) { if (Math.abs(x) > 0.1) o.cx = Math.sign(x); else if (K(m.up)) o.cy = -1; else if (K(m.down)) o.cy = 1; }
    o.b = B_T | (K(m.a) ? B_A : 0) | (K(m.b) ? B_B : 0) | (K(m.j) ? B_J : 0) | (K(m.s) ? B_S : 0) | (K(m.g) ? B_G : 0) | (m.j.filter(x => IN.keys.has(x)).length > 1 ? B_SH : 0);
    o.pause = K(m.pause); o.back = K(m.pause);
    return o;
  }
  const p = padsNow().find(p => p.index === +dev.slice(1)); if (!p) return o;
  const bt = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5));
  let [x, y] = dz(p.axes[0] || 0, p.axes[1] || 0);
  if (bt(14)) x = -1; if (bt(15)) x = 1; if (bt(12)) y = -1; if (bt(13)) y = 1;
  const cx = p.axes[2] || 0, cy = p.axes[3] || 0;
  if (Math.hypot(cx, cy) > 0.6) { if (Math.abs(cx) > Math.abs(cy)) o.cx = Math.sign(cx); else o.cy = Math.sign(cy); }
  o.x = x; o.y = y;
  // les boutons suivent ce qui est écrit dessus comme dans les jeux du genre : sur une manette Nintendo, A est à droite et B en bas (l'inverse d'une manette Xbox)
  const nin = padKind(p.id) === 'nin', M = IN.devMap[dev] || IN.pad || Object.assign({}, PAD0, nin ? { a: [1], b: [0] } : {}), on = k => M[k].some(bt);
  o.b = (on('a') ? B_A : 0) | (on('b') ? B_B : 0) | (on('j') ? B_J : 0) | (on('s') ? B_S : 0) | (on('g') ? B_G : 0) | (IN.tapj ? 0 : B_NJ) | (M.j.filter(bt).length > 1 ? B_SH : 0);
  o.pause = on('pause'); o.back = bt(8);
  return o;
}
// les manettes des joueurs : quand l'une se débranche, la partie se met en pause ; quand une manette revient (Windows lui donne
// souvent un autre numéro), elle reprend la place du joueur qui l'a perdue, au lieu de passer pour un nouveau joueur
function padWatch(A) {
  const pads = padsNow(), S = A.slots || []; let lost = 0;
  for (const s of S) { if (!s.dev || s.dev[0] !== 'p') continue;
    const p = pads.find(p => 'p' + p.index === s.dev);
    if (p) { s.padId = p.id; s.padLost = false; } else if (!s.padLost) { s.padLost = true; lost++; } }
  const used = new Set(S.map(s => s.dev));
  for (const p of pads) { const d = 'p' + p.index; if (used.has(d)) continue;
    const L = S.filter(s => s.padLost), s = L.find(s => s.padId === p.id) || L[0]; if (!s) continue;
    if (IN.devMap[s.dev]) { IN.devMap[d] = IN.devMap[s.dev]; delete IN.devMap[s.dev]; }  // ses touches de profil la suivent
    s.dev = d; s.padId = p.id; s.padLost = false; used.add(d);
    IN.menuPrev[d] = { st: { ok: true, start: true, back: true, alt: true, l: true, r: true }, rep: {} };  // le bouton qui a réveillé la manette ne compte pas
  }
  if (lost && A.scr === 'play' && A.mode !== 'net' && A.S && A.S.over === -1 && !A.pause) { A.pause = true; A.padPause = true; sfx('back'); if (A.train) A.trn.mi = 0; if (A.tuto) A.tuto.mi = 0; }
  if (!A.pause) A.padPause = false;
}
// une entrée pour la partie (sans les champs du menu)
const simIn = o => ({ x: o.x, y: o.y, cx: o.cx, cy: o.cy, b: o.b });
function allDevs() { return ['k0', 'k1', ...padsNow().map(p => 'p' + p.index)]; }
// pour les menus : les directions et les boutons qui viennent d'être appuyés, par appareil (avec répétition quand on garde appuyé)
function menuEvents() {
  const out = [];
  for (const d of allDevs()) {
    const o = readDev(d), pr = IN.menuPrev[d] || { st: {}, rep: {} }, now = {
      up: o.y < -0.5 || (d[0] === 'k' && KEYMAP[+d[1]].up.some(x => IN.keys.has(x))), down: o.y > 0.5, left: o.x < -0.5, right: o.x > 0.5,
      ok: !!(o.b & B_A) || (d === 'k0' && IN.keys.has('Enter')) || (d === 'k1' && IN.keys.has('NumpadEnter')),
      // au clavier : Entrée valide, Échap (ou Retour arrière) revient en arrière ; Échap ne sert plus aussi de « Start »
      back: !!(o.b & B_B) || o.back, alt: !!(o.b & B_J), start: (d[0] === 'p' && o.pause) || (d === 'k0' && IN.keys.has('Enter')), l: !!(o.b & B_G), r: !!(o.b & B_S),
      mus: o.cx > 0.5 || (d === 'k0' && IN.keys.has('KeyM')), musL: o.cx < -0.5 || (d === 'k0' && IN.keys.has('KeyN'))  // le choix de la musique : stick droit, ou N / M
    };
    for (const k in now) {
      if (now[k] && !pr.st[k]) { out.push({ d, k }); pr.rep[k] = 18; }
      else if (now[k] && ['up', 'down', 'left', 'right'].includes(k) && --pr.rep[k] <= 0) { out.push({ d, k }); pr.rep[k] = 6; }
    }
    pr.st = now; IN.menuPrev[d] = pr;
  }
  return out;
}
function inputAttach(win) {
  const kd = e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; IN.keys.add(e.code); if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); };
  const ku = e => IN.keys.delete(e.code), bl = () => IN.keys.clear();
  win.addEventListener('keydown', kd); win.addEventListener('keyup', ku); win.addEventListener('blur', bl);
  return () => { win.removeEventListener('keydown', kd); win.removeEventListener('keyup', ku); win.removeEventListener('blur', bl); };
}
const devName = (d, t) => d[0] === 'k' ? t('Clavier') + ' ' + (+d[1] + 1) : t('Manette') + ' ' + (+d.slice(1) + 1);
// en ligne : n'importe quel appareil joue (le stick le plus penché, tous les boutons)
function readAny() {
  const o = { x: 0, y: 0, cx: 0, cy: 0, b: 0 };
  let dig = B_T;
  for (const d of allDevs()) { const r = readDev(d); if (Math.hypot(r.x, r.y) > Math.hypot(o.x, o.y)) { o.x = r.x; o.y = r.y; dig = r.b & B_T; } if (r.cx || r.cy) { o.cx = r.cx; o.cy = r.cy; } o.b |= r.b & ~B_T; }
  if (o.x || o.y) o.b |= dig;  // le stick vient d'un clavier : pas de saut en poussant vers le haut
  return o;
}
// la vibration à l'impact : qui est touché sent un coup selon sa force, qui touche un plus léger, une éjection fatale secoue longtemps
function padRumble(A, S) {
  if (A.save.set.rumble === false) return;
  const pads = padsNow(), devOf = port => A.mode === 'net' ? (port === A.net.me ? pads.map(p => 'p' + p.index) : []) : [A.slots[port] && A.slots[port].dev];
  const go = (port, k, ms) => { for (const d of devOf(port)) if (d && d[0] === 'p') { const p = pads.find(p => p.index === +d.slice(1)), va = p && p.vibrationActuator;
    try { if (va && va.playEffect) va.playEffect('dual-rumble', { duration: Math.round(ms), strongMagnitude: k, weakMagnitude: Math.min(1, k + 0.2) }).catch(() => {}); } catch { } } };
  for (const e of S.ev) { if (e.f <= A.V.lastEv) continue;
    if (e.t === 'hit') { const k = clamp(0.15 + e.d / 30 + (e.kb || 0) / 400, 0.15, 1); if (e.q >= 0) go(e.q, k, 60 + e.d * 6); if (e.p >= 0) go(e.p, k * 0.5, 40 + e.d * 3); }
    if (e.t === 'ko' && e.by >= 0) go(e.by, 1, 350); }
}
