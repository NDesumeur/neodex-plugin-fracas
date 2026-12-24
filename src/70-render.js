// Le rendu d'une partie : caméra qui suit les combattants, persos, projectiles, traînées des coups, étincelles, éjections, et l'affichage
// des pourcentages en bas. Rien ici ne touche à la partie elle-même.
const ELEM = { n: ['#ffffff', '#ffe27a'], l: ['#fffbe0', '#7ad8ff'], f: ['#fff2a0', '#ff6a1a'], e: ['#ffffff', '#4af0ff'], w: ['#e8fbff', '#3aa0ff'], d: ['#f2d8ff', '#a03aff'], a: ['#ffffff', '#ffd24a'], v: ['#f0fff8', '#3ae0b0'], s: ['#fff4d0', '#e0a040'], p: ['#f0ffe0', '#7aff3a'], arm: ['#ffffff', '#c0c8d8'] };
const PCOL = ['#ff9a4a', '#4ab8ff', '#e86aff', '#5ae07a'];
const RIMC = PCOL.map(c => mix(c, '#ffffff', 0.3));  // le liseré de chaque joueur : on reconnaît son perso même quand ils se croisent
const FX = { shake: 1 };  // 0 : l'écran ne tremble pas (réglages)
function newView() { return { cam: { x: 0, y: -200, z: 1 }, shake: 0, flash: 0, flashC: '#fff', parts: [], combo: [null, null, null, null], trails: [[], [], [], []], cloth: [0, 1, 2, 3].map(() => ({ cape: {}, cape2: {}, hair: {} })), lastEv: -1, hud: [0, 0, 0, 0], ko: [], punch: 0, text: null, off: null, t: 0, slow: 0 }; }
const addP = (V, p) => { if (V.parts.length < 600) V.parts.push(p); };
// une note de musique (une croche, ou deux croches liées) : les coups de NeoMe
function noteGlyph(g, x, y, s, col, two, rot) {
  g.save(); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = Math.max(1.5, s * 0.14); g.lineCap = 'round';
  const head = hx => { g.beginPath(); g.ellipse(hx, s * 0.35, s * 0.32, s * 0.24, -0.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(hx + s * 0.28, s * 0.3); g.lineTo(hx + s * 0.28, -s * 0.6); g.stroke(); };
  if (two) { head(-s * 0.35); head(s * 0.45); g.lineWidth = Math.max(2, s * 0.2); g.beginPath(); g.moveTo(-s * 0.07, -s * 0.6); g.lineTo(s * 0.73, -s * 0.5); g.stroke(); }
  else { head(0); g.beginPath(); g.moveTo(s * 0.28, -s * 0.6); g.quadraticCurveTo(s * 0.75, -s * 0.35, s * 0.6, s * 0.05); g.stroke(); }
  g.restore();
}
function burst(V, x, y, n, col, sp, life, size, kind = 'spark') { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = sp * (0.3 + Math.random() * 0.9); addP(V, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, s: size * (0.5 + Math.random()), col, k: kind, rot: Math.random() * 6 }); } }
// lire les événements de la partie : étincelles, poussière, sons
function readEvents(S, V, sfx) {
  for (const e of S.ev) {
    if (e.f <= V.lastEv) continue;
    const el = ELEM[e.ty] || ELEM.n;
    switch (e.t) {
      case 'hit': {
        const big = e.kb > 120, n = Math.min(26, 5 + e.d * 1.1), ang = e.ang || 0;
        for (let i = 0; i < n; i++) { const a = ang + (Math.random() - 0.5) * (i < n / 2 ? 0.9 : 2.6), v = (6 + e.d * 0.6) * (0.4 + Math.random()); addP(V, { x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 16, max: 16, s: 3 + Math.random() * 3, col: el[1], k: 'spark' }); }
        addP(V, { x: e.x, y: e.y, life: 9, max: 9, s: 26 + e.d * 3.5 + (big ? 30 : 0), col: el[1], k: 'impact', rot: ang, seed: Math.random() * 99 });
        if (big) addP(V, { x: e.x, y: e.y, life: 12, max: 12, s: 60 + e.d * 6, col: el[0], k: 'ring' });
        if (e.p >= 0 && S.fs[e.p]) { const A = S.fs[e.p], c = V.combo[e.p]; if (A.st.combo >= 2) V.combo[e.p] = { n: A.st.combo, d: (c && c.n >= 1 ? c.d : 0) + e.d, life: 100 }; else V.combo[e.p] = { n: 1, d: e.d, life: 0 }; }
        // les petits éclats propres à celui qui frappe : [type, couleur, taille]
        { const cid = e.p >= 0 && S.fs[e.p] && e.ty !== 'arm' ? CHARS[S.fs[e.p].ci].id : null, sp = cid && HIT_BITS[cid];
          if (sp) for (let i = 0, n = Math.min(9, 3 + Math.floor(e.d / 3)); i < n; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * (3 + e.d * 0.3);
            addP(V, { x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (sp[0] === 'feather' ? 0 : 2), life: 28, max: 28, s: sp[2] * (0.7 + Math.random() * 0.6), col: sp[1], k: sp[0], rot: Math.random() * 6 }); } }
        if (e.ts) { addP(V, { x: e.x, y: e.y, life: 10, max: 10, s: 70, col: '#ffffff', k: 'star', rot: 0 }); burst(V, e.x, e.y, 10, '#e8f6ff', 12, 12, 3); sfx('sweet'); }  // la pointe de l'épée : un éclat net et un son plus clair
        if (e.ty === 'e') for (let i = 0; i < 4; i++) addP(V, { x: e.x, y: e.y, life: 10, max: 10, s: 60 + e.d * 4, col: el[1], k: 'bolt', rot: Math.random() * 6 });
        V.shake = Math.max(V.shake, Math.min(22, e.kb / 12)); V.punch = Math.max(V.punch, Math.min(0.035, e.d * 0.0022));
        // les gros coups : l'image se fige un instant (ralenti en partie locale), l'écran se rapproche et blanchit
        if (big) { V.flash = 0.25; V.flashC = el[1]; V.punch = Math.min(0.1, 0.05 + (e.kb - 120) / 3000); V.slow = Math.max(V.slow, Math.floor(Math.min(12, 4 + (e.kb - 120) / 14))); }
        // un coup qui va vraiment éjecter : on joue la suite sur une copie, et il faut sortir de l'écran PENDANT l'éjection (avant de
        // reprendre la main) ; un adversaire qui pourrait encore revenir ne compte pas. Dernière vie : long ralenti et zoom sur l'impact ;
        // sinon, un bref arrêt sur image avec zoom (seulement l'affichage : la partie, elle, ne change pas)
        if (e.q >= 0 && e.kb > 70 && !(V.fin && V.fin.life > 0) && S.fs[e.q] && S.fs[e.q].stocks >= 1 && S.fs.filter(F => !F.out).length >= 2) {
          const Sc = clone(S), none = Sc.fs.map(() => NOIN), T0 = S.fs[e.q], last = T0.stocks === 1 && S.mode !== 'temps' && S.fs.filter(F => !F.out).length === 2;
          for (let k = 0; k < 150; k++) { step(Sc, none); const G = Sc.fs[e.q];
            if (G.out || G.dead || G.stocks < T0.stocks) { if (last) { V.fin = { x: e.x, y: e.y, life: 100, max: 100 }; V.slow = 100; V.flash = 0.6; V.flashC = '#ffffff'; sfx('fin'); } else { V.fin = { x: e.x, y: e.y, life: 34, max: 34 }; V.slow = Math.max(V.slow, 22); V.flash = 0.35; V.flashC = '#ffffff'; } break; }
            if (k > 2 && G.act !== 'hurt') break; } }
        if (e.q >= 0) { V.hud[e.q] = 14; V.big = V.big || []; V.big[e.q] = Math.max(V.big[e.q] || 0, Math.min(40, e.d * 2.5)); const T = S.fs[e.q], cl = V.cloth[e.q], m = Math.min(14, 3 + e.kb * 0.06), ix = Math.cos(ang) * (T ? T.face : 1) * m, iy = Math.sin(ang) * m;
          if (cl) for (const k in cl) { const ch = cl[k]; if (ch && ch.p) ch.p.forEach((q, i) => { if (i) { const w = i / ch.p.length; q[2] -= ix * w; q[3] -= iy * w; } }); } }
        sfx(big ? 'smash' : e.d > 9 ? 'hitH' : 'hit', e.ty, e.p >= 0 && S.fs[e.p] && e.ty !== 'arm' ? CHARS[S.fs[e.p].ci].id : null); break;
      }
      case 'shield': addP(V, { x: e.x, y: e.y, life: 14, max: 14, s: 50, col: '#bfe8ff', k: 'ring' }); sfx('shield'); break;
      case 'break': burst(V, e.x, e.y, 30, '#9fe0ff', 12, 30, 7, 'shard'); V.flash = 0.3; V.flashC = '#9fe0ff'; V.shake = 14; sfx('break'); break;
      case 'ko': { const ang = Math.atan2(-e.y + -200, -e.x); V.ko.push({ x: e.x, y: e.y, a: ang, life: 50, col: PCOL[e.p] }); V.shake = 26; V.flash = 0.5; V.flashC = '#ffffff'; V.slow = Math.max(V.slow, 18);
        burst(V, e.x, e.y, 50, PCOL[e.p], 20, 40, 8); sfx('ko'); break; }
      case 'jump': case 'djump': for (let i = 0; i < 8; i++) addP(V, { x: e.x + (Math.random() - 0.5) * 40, y: e.y, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 2, life: 22, max: 22, s: 10 + Math.random() * 10, col: 'rgba(240,235,255,0.6)', k: 'dust' });
        if (e.t === 'djump') addP(V, { x: e.x, y: e.y, life: 14, max: 14, s: 46, col: '#ffffff', k: 'ring', flat: 1 }); sfx('jump'); break;
      case 'land': case 'dash': case 'thud': case 'tech': for (let i = 0; i < (e.t === 'thud' ? 14 : 6); i++) addP(V, { x: e.x + (Math.random() - 0.5) * 30, y: e.y - 4, vx: (Math.random() - 0.5) * 7 - (e.d || 0) * 2, vy: -Math.random() * 2.5, life: 24, max: 24, s: 12 + Math.random() * 12, col: 'rgba(230,225,240,0.55)', k: 'dust' });
        if (e.t === 'thud') { V.shake = Math.max(V.shake, 6); sfx('thud'); } else if (e.t === 'tech') { addP(V, { x: e.x, y: e.y - 40, life: 16, max: 16, s: 90, col: '#ffffff', k: 'ring' }); addP(V, { x: e.x, y: e.y - 40, life: 10, max: 10, s: 60, col: '#9fe8ff', k: 'star', rot: 0 }); V.flash = Math.max(V.flash, 0.18); V.flashC = '#cfefff'; sfx('tech'); } break;
      case 'swing': sfx('swing'); break;
      case 'grab': sfx('grab'); break;
      case 'parry': V.slow = 10; addP(V, { x: e.x, y: e.y, life: 16, max: 16, s: 90, col: '#ffffff', k: 'ring' }); addP(V, { x: e.x, y: e.y, life: 9, max: 9, s: 70, col: PCOL[e.p], k: 'star', rot: 0 }); sfx('counter'); break;
      case 'counter': V.flash = 0.35; V.flashC = '#ffffff'; V.slow = 8; addP(V, { x: e.x, y: e.y, life: 20, max: 20, s: 120, col: '#ffffff', k: 'ring' }); sfx('counter'); break;
      case 'stool': burst(V, e.x, e.y, 12, '#ffffff', 6, 16, 4, 'dust'); addP(V, { x: e.x, y: e.y, life: 12, max: 12, s: 50, col: PCOL[e.p], k: 'ring' }); sfx('thud'); sfx('jump'); break;
      case 'clank': burst(V, e.x, e.y, 22, '#ffffff', 11, 18, 4, 'spark'); addP(V, { x: e.x, y: e.y, life: 14, max: 14, s: 110, col: '#ffe9a0', k: 'ring' }); addP(V, { x: e.x, y: e.y, life: 12, max: 12, s: 80, col: '#ffe9a0', k: 'impact', rot: Math.PI / 2, seed: 3 }); V.flash = 0.2; V.flashC = '#fff3c0'; V.shake = Math.max(V.shake, 9); V.slow = Math.max(V.slow, 6); sfx('clank'); break;
      case 'board': addP(V, { x: e.x, y: e.y, life: e.big ? 16 : 12, max: e.big ? 16 : 12, s: e.big ? 150 : 115, col: '#6ad8ff', k: 'cut', rot: e.a, dir: e.dir }); burst(V, e.x, e.y, e.big ? 22 : 12, '#bfefff', e.big ? 10 : 7, 20, 4); if (e.big) { V.shake = Math.max(V.shake, 8); addP(V, { x: e.x, y: e.y, life: 14, max: 14, s: 90, col: '#6ad8ff', k: 'ring' }); } sfx('swing'); break;
      case 'wake': for (let i = 0; i < 5; i++) addP(V, { x: e.x + (Math.random() - 0.5) * 24, y: e.y + (Math.random() - 0.5) * 30, vx: -e.dir * (2 + Math.random() * 3), vy: -Math.random() * 2, life: 18, max: 18, s: 5 + Math.random() * 6, col: '#9fe6ff', k: 'glow' }); break;
      case 'aura': addP(V, { x: e.x, y: e.y, life: 8, max: 8, s: e.r * (e.big ? 1.3 : 1), col: '#c46bff', k: 'ring' }); for (let i = 0; i < (e.big ? 6 : 3); i++) addP(V, { x: e.x + (Math.random() - 0.5) * e.r, y: e.y + (Math.random() - 0.5) * e.r, life: 8, max: 8, s: 40 + Math.random() * 30, col: '#e2a8ff', k: 'bolt', rot: Math.random() * 6 }); if (e.big) sfx('refl'); break;
      case 'stare': for (let i = 0; i < 3; i++) addP(V, { x: e.x + e.dir * i * 50, y: e.y, life: 14 - i * 2, max: 14, s: 50 - i * 10, col: '#e2a8ff', k: 'ring' }); burst(V, e.x, e.y, 10, '#e2a8ff', 6, 14, 3); sfx('refl'); break;
      case 'refl': addP(V, { x: e.x, y: e.y, life: 14, max: 14, s: 60, col: '#c46bff', k: 'ring' }); sfx('refl'); break;
      case 'boom': burst(V, e.x, e.y, 40, '#ffb347', 14, 30, 9); addP(V, { x: e.x, y: e.y, life: 16, max: 16, s: e.r * 2.4, col: '#fff2a0', k: 'ring' }); V.shake = 14; sfx('boom'); break;
      case 'quake': V.shake = 16; for (let i = 0; i < 24; i++) addP(V, { x: e.x + (Math.random() - 0.5) * 300, y: e.y - 6, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 7, life: 30, max: 30, s: 8 + Math.random() * 10, col: '#8d929c', k: 'rock' }); sfx('quake'); break;
      case 'pillar': case 'spout': for (let i = 0; i < 20; i++) addP(V, { x: e.x + (Math.random() - 0.5) * 60, y: e.y, vx: (Math.random() - 0.5) * 3, vy: -6 - Math.random() * 10, life: 26, max: 26, s: 10 + Math.random() * 10, col: e.t === 'spout' ? 'rgba(120,200,255,0.8)' : '#8d929c', k: e.t === 'spout' ? 'drop' : 'rock' }); sfx('whoosh'); break;
      case 'column': for (let i = 0; i < 22; i++) addP(V, { x: e.x + (Math.random() - 0.5) * 50, y: e.y - Math.random() * 30, vx: (Math.random() - 0.5) * 2, vy: -8 - Math.random() * 12, life: 22, max: 22, s: 14 + Math.random() * 14, col: e.c, k: 'glow' }); sfx('whoosh'); break;  // pilier de lumière, colonne de feu
      case 'spring': burst(V, e.x, e.y, 14, '#ffe27a', 8, 20, 4); addP(V, { x: e.x, y: e.y - 6, life: 14, max: 14, s: 70, col: '#ffe27a', k: 'ring' }); break;
      case 'notes': for (let i = 0; i < (e.n || 5); i++) { const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 3;  // une gerbe de notes qui s'envolent
        addP(V, { x: e.x + Math.cos(a) * 10, y: e.y + Math.sin(a) * 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 28, max: 28, s: (e.s || 14) * (0.7 + Math.random() * 0.6), col: i % 2 ? '#ff6ad5' : '#c98aff', k: 'note', rot: (Math.random() - 0.5) * 0.7, two: Math.random() < 0.4 }); } break;
      case 'jet': addP(V, { x: e.x + (Math.random() - 0.5) * 20, y: e.y, vx: 0, vy: 6, life: 14, max: 14, s: 16, col: '#4af0ff', k: 'glow' }); break;
      case 'flap': for (let i = 0; i < 5; i++) addP(V, { x: e.x + (Math.random() - 0.5) * 50, y: e.y, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 2, life: 40, max: 40, s: 10, col: '#f39a3a', k: 'feather', rot: Math.random() * 6 }); sfx('flap'); break;
      case 'gust': addP(V, { x: e.x, y: e.y, life: 16, max: 16, s: e.r * 2.2, col: '#e8f8ff', k: 'ring' }); burst(V, e.x, e.y, 12, '#e8f8ff', 6, 20, 3); break;
      case 'tele': burst(V, e.x, e.y, 18, '#e8d8ff', 7, 24, 4); sfx('tele'); break;
      case 'charge': sfx('charge'); break;
      case 'heal': for (let i = 0; i < 16; i++) addP(V, { x: e.x + (Math.random() - 0.5) * 70, y: e.y + 30 - Math.random() * 40, vx: (Math.random() - 0.5) * 1.5, vy: -2 - Math.random() * 2.5, life: 30, max: 30, s: 4 + Math.random() * 4, col: e.col || '#8aff7a', k: 'glow' });
        addP(V, { x: e.x, y: e.y, life: 20, max: 20, s: 110, col: e.col || '#b8ffaa', k: 'ring' }); addP(V, { x: e.x, y: e.y - 40, vx: 0, vy: -1.2, life: 60, max: 60, s: 1, txt: '-' + e.d + ' %', col: e.col || '#8aff7a', k: 'txt' }); sfx('charge'); break;
      case 'stance': { const st = STANCES[e.k], col = st ? st.col : '#9aa0aa'; addP(V, { x: e.x, y: e.y + 50, life: 20, max: 20, s: 160, col, k: 'ring' }); if (st) burst(V, e.x, e.y + 50, 16, col, 8, 22, 4);
        addP(V, { x: e.x, y: e.y - 10, vx: 0, vy: -1, life: 60, max: 60, s: 1, txt: st ? st.nom : '…', col, k: 'txt' }); sfx(st ? 'charge' : 'whoosh'); break; }
      case 'venin': { burst(V, e.x, e.y, 10 + e.k * 4, '#8aff4a', 6 + e.k, 26, 5); addP(V, { x: e.x, y: e.y, life: 18, max: 18, s: 60 + e.k * 18, col: '#8aff4a', k: 'ring' });
        addP(V, { x: e.x, y: e.y - 40, vx: 0, vy: -1, life: 50, max: 50, s: 1, txt: '×' + e.k, col: '#b8ff7a', k: 'txt' }); break; }
      case 'soul': for (let i = 0; i < 3; i++) addP(V, { x: e.x + (Math.random() - 0.5) * 40, y: e.y + (Math.random() - 0.5) * 50, vx: (e.tx - e.x) / 18 + (Math.random() - 0.5), vy: (e.ty - e.y) / 18 + (Math.random() - 0.5), life: 18, max: 18, s: 5 + Math.random() * 4, col: '#c9a0ff', k: 'glow' }); break;
      case 'limit': burst(V, e.x, e.y, e.go ? 30 : 22, '#ffe27a', e.go ? 14 : 9, 26, 5); addP(V, { x: e.x, y: e.y, life: 22, max: 22, s: e.go ? 200 : 150, col: '#fff2b0', k: 'ring' }); V.flash = 0.18; V.flashC = '#ffe27a'; sfx('charge'); break;
      case 'ember': burst(V, e.x, e.y, 8 + e.n * 4, e.n >= 4 ? '#ffe08a' : '#ff8a3a', 6 + e.n, 18, 3 + e.n * 0.5); addP(V, { x: e.x, y: e.y, life: 12, max: 12, s: 50 + e.n * 18, col: '#ffb347', k: 'ring' }); break;
      case 'full': burst(V, e.x, e.y, 18, '#9ff6ff', 8, 22, 4); addP(V, { x: e.x, y: e.y, life: 18, max: 18, s: 120, col: '#bff8ff', k: 'ring' }); sfx('charge'); break;
      case 'zap': burst(V, e.x, e.y, 14, '#7af0ff', 11, 16, 3); addP(V, { x: e.x, y: e.y, life: 12, max: 12, s: e.r || 90, col: '#d8fbff', k: 'ring' }); addP(V, { x: e.x, y: e.y, vx: 0, vy: 0, life: 10, max: 10, s: (e.r || 90) * 0.7, col: '#4af0ff', k: 'glow' }); break;
      case 'ledge': sfx('ledge'); break;
      case 'pop': burst(V, e.x, e.y, 8, e.k === 'splash' || e.k === 'venom' || e.k === 'puddle' ? '#a8ff5a' : e.k === 'shadow' ? '#c46bff' : e.k === 'abs' ? '#9fd8ff' : '#ffffff', 4, 14, 3); break;
      case 'boing': burst(V, e.x, e.y, 10, '#b8ff8a', 5, 18, 3); addP(V, { x: e.x, y: e.y, life: 14, max: 14, s: 70, col: '#c8ff9a', k: 'ring', flat: 1 }); sfx('boing'); break;
      case 'shatter': burst(V, e.x, e.y - 10, 26, '#d8f4ff', 10, 28, 6, 'shard'); V.shake = Math.max(V.shake, 6); sfx('shatter'); break;
      case 'bell': V.shake = Math.max(V.shake, 8); sfx('bell'); break;
      case 'horn': case 'rumble': case 'wave': case 'wind': sfx(e.t); if (e.t === 'rumble') V.shake = Math.max(V.shake, 10); break;
      case 'game': V.text = { s: e.time ? 'TEMPS !' : 'FIN !', life: 140, col: '#ffffff' }; V.slow = Math.max(V.slow, 50); sfx('game'); break;
      case 'time': V.flash = 0.3; V.flashC = '#ffffff'; sfx('game'); break;
    }
  }
  V.lastEv = S.f - 1;
}
function stepFx(V) {
  for (const p of V.parts) { p.life--; if (p.vx != null) { p.x += p.vx; p.y += p.vy; if (p.k === 'dust') { p.vx *= 0.92; p.vy *= 0.92; } else if (p.k === 'rock' || p.k === 'drop' || p.k === 'shard' || p.k === 'nut' || p.k === 'chip') p.vy += 0.5; else if (p.k === 'feather') { p.vx = Math.sin(p.life * 0.15) * 2; p.vy = 1.4; } else { p.vx *= 0.9; p.vy *= 0.9; } } }
  V.parts = V.parts.filter(p => p.life > 0);
  for (const k of V.ko) k.life--; V.ko = V.ko.filter(k => k.life > 0);
  if (V.shake > 0) V.shake *= 0.86; if (V.shake < 0.3) V.shake = 0;
  if (V.flash > 0) V.flash = Math.max(0, V.flash - 0.03);
  if (V.punch > 0) V.punch = Math.max(0, V.punch - 0.006);
  for (let i = 0; i < 4; i++) { if (V.hud[i] > 0) V.hud[i]--; if (V.big && V.big[i] > 0) V.big[i]--; }
  if (V.fin && V.fin.life > 0) V.fin.life--;
  if (V.text && --V.text.life <= 0) V.text = null;
}
// les éclats de chaque perso quand il touche (seulement du dessin)
const HIT_BITS = { kael: ['spark', '#bfe9ff', 2], lyse: ['cut', '#d8f0ff', 10], gorrok: ['rock', '#7a6a58', 7], astra: ['star', '#ffe7a0', 9], volt: ['bolt', '#9fe8ff', 30], brasa: ['glow', '#ff8a30', 16],
  morgane: ['drop', '#5ab8ff', 7], nyx: ['glow', '#a06bff', 14], pip: ['feather', '#f39a3a', 10], sable: ['dust', '#d9b77a', 6], bastion: ['feather', '#6fbf5a', 9], fenra: ['glow', '#7fd8ff', 12],
  zephine: ['cut', '#ff9ad5', 10], ophis: ['drop', '#8ad94a', 6], mastoc: ['rock', '#8a7a68', 6], rouage: ['dust', '#e8eef2', 9], kiri: ['chip', '#d8433a', 6], ysolde: ['feather', '#f4f0e6', 9],
  ombrelierre: ['feather', '#3f7a3a', 8], octave: ['drop', '#1a1424', 8], mira: ['nut', '#9aa3ad', 6], neome: ['note', '#ff6bd5', 12] };
function drawFx(g, V, P, s) {
  g.save();
  for (const p of V.parts) {
    const [x, y] = P(p.x, p.y), k = p.life / p.max;
    if (p.k === 'txt') { g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, k * 2); g.font = `italic 900 ${Math.round(34 * s)}px Arial Black, Arial, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6 * s; g.strokeStyle = '#0a0612'; g.strokeText(p.txt, x, y); g.fillStyle = p.col; g.fillText(p.txt, x, y); }
    else if (p.k === 'spark') { g.globalCompositeOperation = 'lighter'; g.strokeStyle = p.col; g.globalAlpha = k; g.lineWidth = p.s * s * k + 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - p.vx * 2.4 * s, y - p.vy * 2.4 * s); g.stroke(); }
    else if (p.k === 'note') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, k * 1.6); g.shadowColor = p.col; g.shadowBlur = 8; noteGlyph(g, x, y, p.s * s, p.col, p.two, p.rot); g.shadowBlur = 0; }
    else if (p.k === 'ring') { g.globalCompositeOperation = 'lighter'; g.strokeStyle = p.col; g.globalAlpha = k; g.lineWidth = 6 * k * s + 1; g.beginPath(); if (p.flat) g.ellipse(x, y, p.s * (1.2 - k) * s * 1.6, p.s * (1.2 - k) * s * 0.4, 0, 0, 7); else g.arc(x, y, p.s * (1.15 - k) * s, 0, 7); g.stroke(); }
    else if (p.k === 'star') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.fillStyle = p.col; g.save(); g.translate(x, y); g.rotate(p.rot); g.beginPath(); for (let i = 0; i < 8; i++) { const r = (i % 2 ? 0.18 : 1) * p.s * s * (0.6 + (1 - k) * 0.6), a = i * Math.PI / 4; g.lineTo(Math.cos(a) * r * (i % 4 === 0 ? 1.6 : 1), Math.sin(a) * r); } g.fill(); g.restore(); }
    else if (p.k === 'cut') {  // une entaille d'eau : un croissant qui s'ouvre puis s'efface, cœur blanc
      const R = p.s * s * (1.15 - k * 0.25), a0 = -p.rot * Math.PI / 180; g.save(); g.translate(x, y); g.scale(p.dir || 1, 1); g.rotate(a0); g.globalCompositeOperation = 'lighter';
      for (const [col, w, al] of [[p.col, 14, 0.7], ['#ffffff', 5, 1]]) { g.strokeStyle = col; g.globalAlpha = k * al; g.lineWidth = w * s * (0.4 + k * 0.6); g.lineCap = 'round'; g.beginPath(); g.arc(-R * 0.55, 0, R, -1.05, 1.05); g.stroke(); }
      g.restore(); }
    else if (p.k === 'impact') {  // une étoile d'impact : pointes longues dans le sens du coup, cœur blanc
      g.globalCompositeOperation = 'lighter'; g.save(); g.translate(x, y); g.rotate(p.rot); const grow = (1 - k) * 0.6 + 0.55, R = p.s * s * grow;
      for (const [col, w] of [[p.col, 1], ['#ffffff', 0.45]]) { g.fillStyle = col; g.globalAlpha = k * (w < 1 ? 1 : 0.85); g.beginPath();
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + (hash(p.seed + i) - 0.5) * 0.5, long = i === 0 ? 1.7 : 0.45 + hash(p.seed + i * 7) * 0.7, r1 = R * long * w, r2 = R * 0.22 * w; g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a + Math.PI / 7) * r2, Math.sin(a + Math.PI / 7) * r2); } g.closePath(); g.fill(); }
      g.restore(); }
    else if (p.k === 'smoke') {  // une bouffée de fumée d'éjection, comme dans les jeux du genre : ombrée dessous, bosselée, elle gonfle puis s'efface
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, k * 1.8) * 0.9; const r = p.s * s * (0.5 + (1 - k) * 0.9), lump = (c, dx, dy, rr) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 3; i++) { const a = p.seed + i * 2.1; g.moveTo(x + dx + Math.cos(a) * rr * 0.45 + rr * 0.6, y + dy + Math.sin(a) * rr * 0.45); g.arc(x + dx + Math.cos(a) * rr * 0.45, y + dy + Math.sin(a) * rr * 0.45, rr * 0.6, 0, 7); } g.arc(x + dx, y + dy, rr * 0.7, 0, 7); g.fill(); };
      lump(p.sh, r * 0.1, r * 0.16, r); lump(p.col, 0, 0, r * 0.9); g.globalAlpha *= 0.55; lump('#ffffff', -r * 0.2, -r * 0.22, r * 0.45); }
    else if (p.k === 'bolt') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.strokeStyle = p.col; g.lineWidth = 2.5; g.beginPath(); let xx = x, yy = y; g.moveTo(xx, yy); for (let i = 0; i < 6; i++) { xx += Math.cos(p.rot) * p.s * s / 6 + (Math.random() - 0.5) * 14 * s; yy += Math.sin(p.rot) * p.s * s / 6 + (Math.random() - 0.5) * 14 * s; g.lineTo(xx, yy); } g.stroke(); }
    else if (p.k === 'dust') { g.globalCompositeOperation = 'source-over'; g.globalAlpha = k * 0.8; g.fillStyle = p.col; g.beginPath(); g.arc(x, y, p.s * s * (1.4 - k * 0.6), 0, 7); g.fill(); }
    else if (p.k === 'glow') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; const gr = g.createRadialGradient(x, y, 0, x, y, p.s * s); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, p.col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, p.s * s, 0, 7); g.fill(); }
    else { g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, k * 2); g.fillStyle = p.col; g.save(); g.translate(x, y); g.rotate(p.rot + (1 - k) * 4); if (p.k === 'feather') { g.beginPath(); g.ellipse(0, 0, p.s * s, p.s * s * 0.35, 0, 0, 7); g.fill(); } else if (p.k === 'drop') { g.beginPath(); g.arc(0, 0, p.s * s * 0.5, 0, 7); g.fill(); } else if (p.k === 'nut') { const r = p.s * s * 0.6; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * 1.047) * r, Math.sin(i * 1.047) * r); g.closePath(); g.moveTo(r * 0.4, 0); g.arc(0, 0, r * 0.4, 0, 7, true); g.fill('evenodd'); } else g.fillRect(-p.s * s / 2, -p.s * s / 2, p.s * s, p.s * s * 0.7); g.restore(); }
  }
  g.restore();
}
// les traînées des coups : la pointe de l'arme (ou le poing, le pied) pendant les images actives
function trailAnchor(C, M) {
  if (M.trailAt !== undefined) return M.trailAt;
  const h = (M.hits || []).find(x => x.at && x.at !== 'c' && [].concat(x.at)[0] !== 'c');
  return (M.trailAt = h ? [].concat(h.at)[0] : null);
}
// l'effet de lame des épées : un croissant lisse. Entre deux images, la lame tourne autour de la main (6 pas), donc un grand arc reste
// rond au lieu de faire des facettes. Un halo doux, le croissant qui s'efface vers l'arrière, un fil blanc au bord ; les smashs ont un
// liseré rouge en plus. tr : [pointe, base de la lame, main] à chaque image.
function drawSlash(g, tr, col, s, smash) {
  const pts = [], ang = (p, h) => Math.atan2(p[1] - h[1], p[0] - h[0]), len = (p, h) => Math.hypot(p[0] - h[0], p[1] - h[1]);
  for (let i = 0; i < tr.length; i++) {
    if (i) { const [t0, b0, h0] = tr[i - 1], [t1, b1, h1] = tr[i], a0 = ang(t0, h0); let da = ang(t1, h1) - a0; da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const L0 = len(t0, h0), L1 = len(t1, h1), l0 = len(b0, h0), l1 = len(b1, h1);
      for (let k = 1; k < 6; k++) { const u = k / 6, h = lerpP(h0, h1, u), a = a0 + da * u, L = L0 + (L1 - L0) * u, l = l0 + (l1 - l0) * u, c = Math.cos(a), n = Math.sin(a);
        pts.push([[h[0] + c * L, h[1] + n * L], [h[0] + c * l, h[1] + n * l]]); } }
    pts.push([tr[i][0], tr[i][1]]);
  }
  const n = pts.length; if (n < 2) return;
  const out = pts.map(p => p[0]), inn = pts.map((p, i) => { const k = i / (n - 1); return lerpP(p[0], p[1], 0.15 + 0.85 * k * k); });  // la queue s'affine en pointe
  const shape = (i0 = 0) => { g.beginPath(); g.moveTo(out[i0][0], out[i0][1]); for (let i = i0 + 1; i < n; i++) g.lineTo(out[i][0], out[i][1]); for (let i = n - 1; i >= i0; i--) g.lineTo(inn[i][0], inn[i][1]); g.closePath(); };
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round';
  g.shadowColor = smash ? '#ff4a3a' : col; g.shadowBlur = 16 * s; g.globalAlpha = 0.28; g.fillStyle = col; shape(); g.fill(); g.shadowBlur = 0; g.globalCompositeOperation = 'source-over';  // le halo en lumière ; le reste peint normalement, lisible même sur un ciel clair
  for (const [k, al, c] of [[0, 0.22, col], [0.45, 0.25, col], [0.75, 0.3, mix(col, '#ffffff', 0.55)]]) { g.globalAlpha = al; g.fillStyle = c; shape(Math.floor(k * (n - 1))); g.fill(); }  // trois couches : plus vif près de la lame
  if (smash) for (let i = 1; i < n; i++) { const k = i / (n - 1); g.globalAlpha = 0.3 + k * 0.7; g.strokeStyle = '#e8241c'; g.lineWidth = (1.4 + k * 6) * s;
    g.beginPath(); g.moveTo(out[i - 1][0], out[i - 1][1]); g.lineTo(out[i][0], out[i][1]); g.stroke(); }
  for (let i = 1; i < n; i++) { const k = i / (n - 1); g.globalAlpha = 0.2 + k * 0.8; g.strokeStyle = '#ffffff'; g.lineWidth = (0.5 + k * 2.6) * s;  // le fil blanc
    g.beginPath(); g.moveTo(out[i - 1][0], out[i - 1][1]); g.lineTo(out[i][0], out[i][1]); g.stroke(); }
  g.restore();
}
function drawTrail(g, tr, col, s) {
  const n = tr.length; if (n < 2) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  // chaque tranche entre deux images : plus vive près de la lame, le bord intérieur se resserre vers l'arrière (forme de croissant)
  for (let i = 1; i < n; i++) {
    const k0 = (i - 1) / (n - 1), k1 = i / (n - 1), [a0, b0] = tr[i - 1], [a1, b1] = tr[i];
    const in0 = lerpP(a0, b0, k0 * k0), in1 = lerpP(a1, b1, k1 * k1);
    g.globalAlpha = 0.18 + k1 * 0.55; g.fillStyle = col;
    g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(a1[0], a1[1]); g.lineTo(in1[0], in1[1]); g.lineTo(in0[0], in0[1]); g.closePath(); g.fill();
  }
  // le fil blanc au bord : fin à l'arrière, épais près de l'arme
  g.strokeStyle = mix(col, '#ffffff', 0.8); g.lineCap = 'round';
  for (let i = 1; i < n; i++) { const k = i / (n - 1); g.globalAlpha = 0.35 + k * 0.65; g.lineWidth = (0.6 + k * 3.4) * s; g.beginPath(); g.moveTo(tr[i - 1][0][0], tr[i - 1][0][1]); g.lineTo(tr[i][0][0], tr[i][0][1]); g.stroke(); }
  g.restore();
}
// la marionnette d'Ombre-Lierre : un pantin de bois articulé, des fils qui montent vers la main de sa maîtresse.
// Quand elle le fait frapper (p.atk), il tourne sur lui-même, les bras écartés.
function drawPuppet(g, p, P, s, t, S, pals) {
  const [x, y] = P(p.x, p.y), F = S && S.fs[p.o], pal = skinPal('ombrelierre', (pals && pals[p.o]) || 0), u = s * 1.0;
  const fly = p.k === 'puppetf', at = p.atk != null ? p.age - p.atk : 99, spin = at < 12 ? at / 12 : 0, fc = p.face || 1;
  g.save(); g.translate(x, y); if (fly) g.rotate(p.age * 0.3 * fc);
  const sx = Math.cos(spin * Math.PI * 2) * fc; g.scale(Math.abs(sx) < 0.15 ? 0.15 * Math.sign(sx || 1) : sx, 1);
  const sway = fly ? 0 : Math.sin(t * 0.05 + p.o) * 3, dk = '#140c1e';
  g.strokeStyle = dk; g.fillStyle = dk; g.lineCap = 'round';
  // les jambes, le bassin, le buste, la tête ronde ; les articulations sont des boules
  const hip = [0, -40 * u], sh = [sway * 0.3 * u, -70 * u], hd = [sway * 0.5 * u, -84 * u], arm = at < 12 ? 90 : 20 + sway * 3;
  g.lineWidth = 6 * u; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(hip[0], hip[1]); g.lineTo(k * 7 * u, -20 * u); g.lineTo(k * 6 * u, -2 * u); g.stroke(); }
  g.lineWidth = 11 * u; g.beginPath(); g.moveTo(hip[0], hip[1]); g.lineTo(sh[0], sh[1]); g.stroke();
  g.lineWidth = 5 * u; for (const k of [-1, 1]) { const a = rad(k * arm), e = [sh[0] + Math.sin(a) * 15 * u, sh[1] + Math.cos(a) * 15 * u], w = [e[0] + Math.sin(a) * 14 * u, e[1] + Math.cos(a) * 14 * u]; g.beginPath(); g.moveTo(sh[0], sh[1]); g.lineTo(e[0], e[1]); g.lineTo(w[0], w[1]); g.stroke(); }
  g.beginPath(); g.arc(hd[0], hd[1], 9 * u, 0, 7); g.fill();
  for (const q of [[0, -20], [0, -40], [0, -70]]) { g.beginPath(); g.arc(q[0] * u, q[1] * u, 3.4 * u, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'lighter'; g.fillStyle = pal.acc; g.shadowColor = pal.acc; g.shadowBlur = 8; g.beginPath(); g.arc(hd[0] + 3 * u, hd[1] - 1 * u, 2.2 * u, 0, 7); g.fill();  // un œil peint qui luit
  g.restore();
  // les fils : de la tête et des mains jusqu'à la main d'Ombre-Lierre (posée seulement, et si elle est encore là)
  if (!fly && F && !F.out && !F.dead) { const C = CHARS[F.ci], [hx, hy] = P(F.x + F.face * C.r * 0.8, F.y - C.h * 0.62); g.save(); g.strokeStyle = pal.str; g.globalAlpha = 0.35 + (at < 12 ? 0.4 : 0); g.lineWidth = 1;
    for (const o of [[-14, -66], [0, -92], [14, -66]]) { g.beginPath(); g.moveTo(x + o[0] * u, y + o[1] * u); g.quadraticCurveTo((x + hx) / 2, Math.max(y, hy) + 40 * s, hx, hy); g.stroke(); } g.restore(); }
}
// un projectile
function drawProj(g, p, P, s, t, S, pals) {
  if (p.k === 'puppet' || p.k === 'puppetf') { drawPuppet(g, p, P, s, t, S, pals); return; }
  const [x, y] = P(p.x, p.y), r = p.r * s, k = p.k;
  if (SOLID_PROJ[k]) { drawSolidProj(g, p, x, y, r, s, t); return; }
  if (k === 'chain') {  // la chaîne d'ombre de Nyx : des maillons sombres de sa main jusqu'à la griffe, qui vibrent un peu
    const O = S.fs[p.o], CO = CHARS[O.ci], [hx, hy] = P(O.x + O.face * CO.r * 1.1, O.y - CO.h * 0.6), L = Math.hypot(x - hx, y - hy), n = Math.max(2, Math.floor(L / (11 * s))), an = Math.atan2(y - hy, x - hx);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(176,90,255,0.35)'; g.lineWidth = 10 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(x, y); g.stroke();
    g.globalCompositeOperation = 'source-over'; g.lineWidth = 2.2 * s;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, wob = Math.sin(t * 0.6 + i * 1.3) * 2.5 * s * (1 - u); g.save(); g.translate(hx + (x - hx) * u - Math.sin(an) * wob, hy + (y - hy) * u + Math.cos(an) * wob); g.rotate(an + (i % 2 ? Math.PI / 2 : 0));
      g.fillStyle = '#16081f'; g.strokeStyle = '#c88aff'; g.beginPath(); g.ellipse(0, 0, 6.5 * s, (i % 2 ? 3 : 4) * s, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
    g.translate(x, y); g.rotate(an); g.fillStyle = '#16081f'; g.strokeStyle = '#e0b0ff'; g.lineWidth = 2.5 * s;
    for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(-r * 0.4, 0); g.quadraticCurveTo(r * 0.5, sg * r * 0.9, r * 1.1, sg * r * 0.25); g.quadraticCurveTo(r * 0.3, sg * r * 0.35, -r * 0.4, 0); g.fill(); g.stroke(); }
    g.restore(); return; }
  g.save(); g.globalCompositeOperation = 'lighter';
  const glow = (c, rr) => { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); };
  if (k === 'beam') { g.translate(x, y); g.scale(sgn(p.vx), 1); const gr = g.createLinearGradient(-r * 2, 0, r, 0); gr.addColorStop(0, 'rgba(120,200,255,0)'); gr.addColorStop(1, '#e8f8ff'); g.fillStyle = gr; g.beginPath(); g.arc(-r * 0.6, 0, r * 1.5, -1.1, 1.1); g.arc(-r * 1.4, 0, r * 1.5, 0.9, -0.9, true); g.fill(); g.restore(); return; }
  if (k === 'kunai' || k === 'feather') { g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(Math.atan2(p.vy, p.vx)); g.fillStyle = k === 'kunai' ? '#d8ecf6' : '#f39a3a'; g.strokeStyle = '#140c1e'; g.lineWidth = 2; g.beginPath(); g.moveTo(r * 1.8, 0); g.lineTo(-r * 0.8, -r * 0.45); g.lineTo(-r * 1.6, 0); g.lineTo(-r * 0.8, r * 0.45); g.closePath(); g.stroke(); g.fill(); g.restore(); return; }
  // NeoMe : la note-boulet (une grosse croche qui tourne doucement), la bombe de notes (une boule noire cerclée de notes qui clignote),
  // le métronome mécanique (un petit métronome qui marche, son balancier qui bat de plus en plus vite)
  if (k === 'bignote') { glow('#ff6ad5', r * 2.2); g.shadowColor = '#ff6ad5'; g.shadowBlur = 14; noteGlyph(g, x, y, r * 1.6, '#ffe0f6', p.age % 40 < 20, Math.sin(p.age * 0.15) * 0.3); g.restore(); return; }
  if (k === 'nbomb') { g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(Math.sin(p.age * 0.12) * 0.5);  // la coquille vide qui retombe en se balançant, et clignote avant d'exploser
    const sp = () => { g.beginPath(); g.moveTo(-r, -r * 0.1); for (let i = 0; i < 6; i++) { const x0 = -r + i * r / 3; g.lineTo(x0 + r / 6, -r * (i % 2 ? 0.35 : 0.55)); g.lineTo(x0 + r / 3, -r * 0.1); } g.ellipse(0, -r * 0.1, r, r * 0.95, 0, 0, Math.PI); g.closePath(); };
    g.fillStyle = '#0c0812'; g.beginPath(); g.ellipse(0, -r * 0.12, r * 0.96, r * 0.28, 0, 0, 7); g.fill();
    sp(); g.strokeStyle = '#140c1e'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#17111f'; g.fill(); if ((p.age >> 2) % 2 && p.age > 40) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ff6ad5'; g.lineWidth = 2.5; g.stroke(); g.restore(); }
    g.save(); sp(); g.clip(); g.strokeStyle = '#54436b'; g.lineWidth = 1.4; for (const [a, b, c] of [[-0.5, 0.35, 0.32], [0.25, 0.55, 0.4], [0.75, 0.15, 0.25]]) { g.beginPath(); g.arc(a * r, b * r, c * r, 0, 7); g.stroke(); } g.restore(); g.restore(); return; }
  if (k === 'metro') { const left = p.life - p.age, fl = left < 60 ? (p.age >> 2) % 2 : left < 140 ? (p.age >> 3) % 2 : 0; glow('#ff6ad5', r * (fl ? 3 : 2.2)); g.translate(x, y + r * 0.8); g.scale(sgn(p.vx) || p.face || 1, 1); const bob = Math.abs(Math.sin(p.age * 0.4)) * r * 0.2;  // une croche qui marche sur deux petites pattes, et clignote de plus en plus vite avant d'exploser
    g.strokeStyle = '#ffe0f6'; g.lineWidth = 2.5; g.lineCap = 'round'; for (const [lx, ph] of [[-r * 0.35, 0], [r * 0.25, Math.PI]]) { g.beginPath(); g.moveTo(lx, -r * 0.45); g.lineTo(lx + Math.sin(p.age * 0.4 + ph) * r * 0.35, 0); g.stroke(); }
    g.shadowColor = '#ff6ad5'; g.shadowBlur = fl ? 22 : 12;
    noteGlyph(g, 0, -r * 1.25 - bob, r * 1.7, fl ? '#ffffff' : '#ffe0f6', 0, Math.sin(p.age * 0.4) * 0.12); g.restore(); return; }
  // le colis piégé de Pip : une boîte en carton ficelée, une étiquette rouge, une petite lumière qui clignote de plus en plus vite
  if (k === 'parcel') { g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.fillStyle = '#c8955a'; g.strokeStyle = '#140c1e'; g.lineWidth = 2.5;
    g.beginPath(); g.rect(-r, -r * 0.8, r * 2, r * 1.6); g.fill(); g.stroke(); g.strokeStyle = '#6b4a2a'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r * 0.8); g.lineTo(0, r * 0.8); g.stroke();
    g.fillStyle = '#ff5a4a'; g.fillRect(r * 0.2, -r * 0.62, r * 0.6, r * 0.4); const left = p.life - p.age, bl = left < 120 ? 3 : 6;
    if ((p.age >> bl) % 2) { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(-r * 0.55, -r * 0.45, 3.5, 0, 7); g.fill(); } g.restore(); return; }
  // l'œuf-grenade de Pip : un œuf tacheté qui tourne et clignote en rouge avant d'exploser
  if (k === 'egg') { g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(p.age * 0.12 * (sgn(p.vx) || 1)); g.fillStyle = '#f6ecd6'; g.strokeStyle = '#140c1e'; g.lineWidth = 2.5;
    g.beginPath(); g.ellipse(0, 0, r * 0.8, r, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#b07a4a';
    for (const [a, b, c] of [[-0.3, -0.4, 0.18], [0.35, 0.1, 0.14], [-0.2, 0.45, 0.12]]) { g.beginPath(); g.arc(a * r, b * r, c * r, 0, 7); g.fill(); }
    if (p.life - p.age < 30 && (p.age >> 2) % 2) { g.fillStyle = 'rgba(255,74,58,0.55)'; g.beginPath(); g.ellipse(0, 0, r * 0.8, r, 0, 0, 7); g.fill(); } g.restore(); return; }
  if (k === 'boulder' || k === 'cannon' || k === 'bomb') { g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(p.age * 0.15 * sgn(p.vx)); const base = k === 'boulder' ? '#8d929c' : k === 'cannon' ? '#2a2a33' : '#8b5a2b'; g.strokeStyle = '#140c1e'; g.lineWidth = 3; g.beginPath(); if (k === 'boulder') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = r * (0.85 + hash(i) * 0.25); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); } else if (k === 'bomb') { g.rect(-r, -r * 0.8, r * 2, r * 1.6); } else g.arc(0, 0, r, 0, 7); g.stroke(); const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r); gr.addColorStop(0, shade(base, 0.4)); gr.addColorStop(1, shade(base, -0.3)); g.fillStyle = gr; g.fill();
    if (k === 'bomb') { g.fillStyle = '#f0d8a0'; g.fillRect(-r, -r * 0.12, r * 2, r * 0.24); if ((p.age >> 2) % 2) { g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(0, -r * 0.9, 4, 0, 7); g.fill(); } } g.restore(); return; }
  if (k === 'star') { glow('#ffd24a', r * 2.2); star(g, x, y, r, r * 0.45, '#ffe27a', null, t * 0.1); }
  else if (k === 'meteor') { const a = Math.atan2(p.vy, p.vx); for (let i = 0; i < 6; i++) { const q = [x - Math.cos(a) * i * r * 0.6, y - Math.sin(a) * i * r * 0.6]; const gr = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], r * (1.3 - i * 0.15)); gr.addColorStop(0, i ? 'rgba(255,140,40,0.6)' : '#ffffff'); gr.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = gr; g.beginPath(); g.arc(q[0], q[1], r * (1.3 - i * 0.15), 0, 7); g.fill(); } }
  else if (k === 'spark') { glow('#4af0ff', r * 1.9); g.strokeStyle = '#e8fdff'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 4; i++) { const a = t * 0.7 + i * 1.7 + p.age; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3); } g.stroke(); }
  else if (k === 'sball') {  // la boule d'ombre de Nyx : un cœur noir, un halo violet, des éclairs qui tournent autour
    glow('#c46bff', r * 2.2); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#12061e'; g.beginPath(); g.arc(x, y, r * 0.8, 0, 7); g.fill();
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#e2a8ff'; g.lineWidth = Math.max(1.5, r * 0.1); g.beginPath(); for (let i = 0; i < 5; i++) { const a = t * 0.3 + i * 1.26; g.moveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); g.lineTo(x + Math.cos(a + 0.4) * r * 1.2, y + Math.sin(a + 0.4) * r * 1.2); } g.stroke(); }
  else if (k === 'plasma') { glow('#4af0ff', r * 2); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 6; i++) { const a = t * 0.4 + i; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4); } g.stroke(); }
  else if (k === 'disc') { g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(p.age * 0.6); g.fillStyle = '#c9d0da'; g.strokeStyle = '#140c1e'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i < 16; i++) { const rr = i % 2 ? r : r * 0.75, a = i * Math.PI / 8; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.stroke(); g.fill(); g.fillStyle = '#4af0ff'; g.beginPath(); g.arc(0, 0, r * 0.3, 0, 7); g.fill(); g.restore(); return; }
  else if (k === 'fire') {  // la boule de feu de Brasa : une grosse boule qui laisse une traînée de flammes
    const d = sgn(p.vx) || 1; g.save();
    const halo = g.createRadialGradient(x, y, 0, x, y, r * 2.6); halo.addColorStop(0, 'rgba(255,190,80,0.55)'); halo.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = halo; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill();
    g.globalCompositeOperation = 'lighter';
    for (let i = 9; i >= 1; i--) { const k2 = i / 9, q = [x - d * i * r * 0.42, y + Math.sin(t * 0.6 + i * 1.3) * r * 0.25 * k2], rr = r * (1.05 - k2 * 0.7), gr = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], rr);
      gr.addColorStop(0, `rgba(255,${200 - i * 12},60,${0.75 - k2 * 0.5})`); gr.addColorStop(1, 'rgba(255,40,10,0)'); g.fillStyle = gr; g.beginPath(); g.arc(q[0], q[1], rr, 0, 7); g.fill(); }
    for (let i = 0; i < 6; i++) { const a = t * 0.35 + i * Math.PI / 3, fx = x + Math.cos(a) * r * 0.75, fy = y + Math.sin(a) * r * 0.75; g.fillStyle = 'rgba(255,150,40,0.7)'; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx - d * r * 0.9, fy - r * 0.18); g.lineTo(fx - d * r * 0.2, fy + r * 0.2); g.fill(); }  // les langues de feu qui tournent
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(70,14,4,0.75)'; g.lineWidth = Math.max(2, r * 0.12); g.beginPath(); g.arc(x, y, r * 0.95, 0, 7); g.stroke();
    const core = g.createRadialGradient(x + d * r * 0.15, y - r * 0.1, 0, x, y, r * 0.95); core.addColorStop(0, '#ffffff'); core.addColorStop(0.35, '#fff1a0'); core.addColorStop(0.75, '#ff9a2a'); core.addColorStop(1, '#e0400e');
    g.fillStyle = core; g.beginPath(); g.arc(x, y, r * 0.92, 0, 7); g.fill(); g.restore(); }
  else if (k === 'shadow') { glow('#a03aff', r * 2.2); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#12061e'; g.beginPath(); g.arc(x, y, r * 0.55, 0, 7); g.fill(); g.strokeStyle = '#c46bff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * 0.8, t * 0.2, t * 0.2 + 4); g.stroke(); }
  else if (k === 'seed') { glow('#9aff6a', r * 1.7); g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(Math.atan2(p.vy, p.vx)); g.fillStyle = '#1a2410'; g.strokeStyle = '#c8ff9a'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, r * 0.7, r * 0.48, 0, 0, 7); g.fill(); g.stroke(); g.restore(); return; }
  else if (k === 'leaf') { glow('#9aff6a', r * 1.6); g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(p.age * 0.35 * sgn(p.vx || 1)); g.fillStyle = '#16200e'; g.strokeStyle = '#c8ff9a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-r * 1.2, 0); g.quadraticCurveTo(0, -r * 0.9, r * 1.2, 0); g.quadraticCurveTo(0, r * 0.9, -r * 1.2, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.stroke(); g.restore(); return; }
  else if (k === 'spore') { const k2 = clamp(1 - p.age / (p.life || 30), 0, 1), gr = Math.min(1, p.age / 6); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + p.age * 0.04, d = r * 0.45 * gr; g.globalAlpha = 0.32 * k2; g.fillStyle = '#e8f6c8'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, r * 0.55 * gr, 0, 7); g.fill(); }
    g.globalAlpha = 0.8 * k2; g.fillStyle = '#b8e86a'; for (let i = 0; i < 12; i++) { const a = i * 2.4 + p.age * 0.07, d = r * (0.2 + (i % 4) * 0.2) * gr; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 2.2 * s, 0, 7); g.fill(); } }
  else if (k === 'arrow' || k === 'arrowx') { if (k === 'arrowx') glow('#ffb04a', r * 1.8); g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(Math.atan2(p.vy, p.vx)); const L = r * 3.2;
    g.strokeStyle = '#140c1e'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L * 0.7, 0); g.stroke();
    g.fillStyle = k === 'arrowx' ? '#ffd27a' : '#e8eef4'; g.strokeStyle = '#140c1e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L, 0); g.lineTo(L * 0.6, -r * 0.45); g.lineTo(L * 0.6, r * 0.45); g.closePath(); g.fill(); g.stroke();  // la pointe
    g.fillStyle = '#140c1e'; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(-L, 0); g.lineTo(-L - r * 0.5, s2 * r * 0.5); g.lineTo(-L + r * 0.6, s2 * r * 0.5); g.lineTo(-L + r * 0.9, 0); g.fill(); }  // l'empennage
    if (k === 'arrowx' && (p.age >> 2) % 2) { g.fillStyle = '#ff7a3a'; g.beginPath(); g.arc(L * 0.4, 0, 3, 0, 7); g.fill(); }
    g.restore(); return; }
  else if (k === 'trap' || k === 'trapf') { g.globalCompositeOperation = 'source-over'; g.translate(x, y); const op = k === 'trapf' ? 0.4 : 0.15 + Math.max(0, Math.sin(p.age * 0.08)) * 0.05;
    g.fillStyle = '#140c1e'; g.fillRect(-r * 0.9, -2, r * 1.8, 4);  // la planche
    g.strokeStyle = '#140c1e'; g.lineWidth = 2.4; g.lineCap = 'round';
    for (const s2 of [-1, 1]) { g.save(); g.scale(s2, 1); g.rotate(-op); g.beginPath(); g.arc(0, 0, r * 0.8, Math.PI, Math.PI * 1.5); g.stroke(); for (let i = 1; i <= 4; i++) { const a = Math.PI + i * Math.PI / 10; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); g.lineTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55); g.stroke(); } g.restore(); }
    g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffd27a'; g.globalAlpha = 0.5 + Math.sin(p.age * 0.12) * 0.3; g.beginPath(); g.arc(0, -3, 2.5, 0, 7); g.fill();  // le petit reflet qui trahit le piège
    g.restore(); return; }
  else if (k === 'ink') { const a = clamp(1 - Math.max(0, p.age - (p.life || 100) + 30) / 30, 0, 1); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 7; i++) { const an = i * 0.9 + p.age * 0.02, q = [x + Math.cos(an) * r * 0.45, y + Math.sin(an) * r * 0.3]; g.globalAlpha = 0.82 * a; g.fillStyle = i % 2 ? '#0c0814' : '#16101e'; g.beginPath(); g.arc(q[0], q[1], r * (0.55 + (i % 3) * 0.1), 0, 7); g.fill(); } }
  else if (k === 'pstrike') { const a = p.age / (p.life || 10); g.strokeStyle = '#f0e8ff'; g.lineWidth = 3 * s; g.globalAlpha = 1 - a; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, y, r * (0.5 + i * 0.22), p.age * 0.6 + i * 2, p.age * 0.6 + i * 2 + 2.2); g.stroke(); } }
  else if (k === 'claw') {  // le poing-fusée de Mira : la pince de devant qui vole, flamme derrière, mâchoires ouvertes
    const fw = sgn(p.vx || p.face || 1), back = p.vx * fw < 0; g.translate(x, y); g.scale(p.face || fw, 1);
    g.globalCompositeOperation = 'lighter'; const fl = r * (1 + Math.random() * 0.5), gr = g.createRadialGradient(-r * 1.2, 0, 0, -r * 1.2, 0, fl); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, back ? '#7af0ff' : '#ffb04a'); gr.addColorStop(1, '#ff4a2a00'); g.fillStyle = gr; g.beginPath(); g.arc(-r * 1.2, 0, fl, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#140c1e'; g.strokeStyle = RIMC[p.o] || '#ffffff'; g.lineWidth = 1.5;
    g.beginPath(); g.roundRect(-r * 1.1, -r * 0.5, r * 0.9, r, r * 0.25); g.fill(); g.stroke();
    for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(-r * 0.3, s2 * r * 0.35); g.quadraticCurveTo(r * 0.5, s2 * r * 1.0, r * 1.3, s2 * r * 0.3); g.lineTo(r * 1.0, s2 * r * 0.08); g.quadraticCurveTo(r * 0.4, s2 * r * 0.45, -r * 0.2, s2 * r * 0.1); g.closePath(); g.fill(); g.stroke(); } }
  else if (k === 'missile') {  // un missile du mécha de Mira : corps sombre, ogive, ailerons, flamme au cul
    const a = Math.atan2(p.vy, p.vx); g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(a);
    g.globalCompositeOperation = 'lighter'; const fl = r * (1.2 + Math.random() * 0.6); const gr = g.createRadialGradient(-r * 1.3, 0, 0, -r * 1.3, 0, fl); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, '#ffb04a'); gr.addColorStop(1, '#ff4a2a00'); g.fillStyle = gr; g.beginPath(); g.arc(-r * 1.3, 0, fl, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#140c1e'; g.strokeStyle = RIMC[p.o] || '#ffffff'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(r * 1.4, 0); g.quadraticCurveTo(r * 0.9, -r * 0.45, 0, -r * 0.42); g.lineTo(-r * 1.1, -r * 0.42); g.lineTo(-r * 1.5, -r * 0.9); g.lineTo(-r * 1.3, 0); g.lineTo(-r * 1.5, r * 0.9); g.lineTo(-r * 1.1, r * 0.42); g.lineTo(0, r * 0.42); g.quadraticCurveTo(r * 0.9, r * 0.45, r * 1.4, 0); g.fill(); g.stroke(); }
  else if (k === 'boil') {  // la vapeur de Rouage : une grosse boule bouillante bien visible (cœur blanc, bouffées qui tournent, contour sombre)
    glow('#ffd8a0', r * 2.4); g.globalCompositeOperation = 'source-over'; g.translate(x, y); if (p.vy > 12) g.scale(0.8, 1.6);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + p.age * 0.25, q = r * (0.55 + 0.12 * Math.sin(p.age * 0.4 + i)); g.fillStyle = '#140c1e'; g.beginPath(); g.arc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, q + 2.5, 0, 7); g.fill(); }
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + p.age * 0.25, q = r * (0.55 + 0.12 * Math.sin(p.age * 0.4 + i)); g.fillStyle = i % 2 ? '#f4f6fa' : '#ffe2b8'; g.beginPath(); g.arc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, q, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r * 0.45, 0, 7); g.fill(); }
  else if (k === 'steam') { const k2 = clamp(1 - p.age / (p.life || 20), 0, 1), gr = 0.5 + Math.min(1, p.age / 10) * 0.6; g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 5; i++) { const a = i * 1.3 + p.age * 0.1; g.globalAlpha = 0.45 * k2; g.fillStyle = '#eef2f6'; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.35 * gr, y + Math.sin(a) * r * 0.25 * gr, r * 0.5 * gr, 0, 7); g.fill(); } }
  else if (k === 'wisp') { glow('#9fd8ff', r * 2.4); g.globalCompositeOperation = 'lighter'; const a = Math.atan2(p.vy, p.vx || 0.01), fk = Math.sin(t * 0.5) * 0.15; g.translate(x, y); g.rotate(a + Math.PI / 2); g.fillStyle = '#d8f2ff'; g.beginPath(); g.moveTo(0, -r * 0.7); g.quadraticCurveTo(r * 0.7, 0, 0, r * (1.8 + fk)); g.quadraticCurveTo(-r * 0.7, 0, 0, -r * 0.7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r * 0.3, 0, 7); g.fill(); g.restore(); return; }
  else if (k === 'tornado') {  // la tornade de sable : des anneaux qui tournent, larges en haut, et des grains qui volent autour
    g.globalCompositeOperation = 'source-over'; const a = p.age * 0.55, fade = clamp(Math.min(p.age / 4, (p.life - p.age) / 5), 0, 1);
    for (let i = 0; i < 8; i++) { const yy = y + r * 1.25 - i * r * 0.36, w = r * (0.3 + i * 0.13), sx = Math.sin(a * 0.6 + i * 0.8) * r * 0.12;
      g.globalAlpha = (0.85 - i * 0.05) * fade; g.strokeStyle = i % 2 ? '#c49a58' : '#f0dca8'; g.lineWidth = (3.4 - i * 0.2) * s; g.lineCap = 'round';
      g.beginPath(); g.ellipse(x + sx, yy, w, w * 0.3, 0, a + i * 0.7, a + i * 0.7 + 4.4); g.stroke(); }
    g.fillStyle = '#e8cf94'; for (let i = 0; i < 10; i++) { const an = a * 1.4 + i * 0.63, hh = ((i * 37 + p.age * 3) % 100) / 100; g.globalAlpha = 0.8 * fade; g.beginPath(); g.arc(x + Math.cos(an) * r * (0.4 + hh), y + r * 1.2 - hh * r * 2.6, 2.2 * s, 0, 7); g.fill(); } }
  else if (k === 'gust') { glow('#cfefff', r * 1.5); g.strokeStyle = '#ffffff'; g.lineWidth = 2.2 * s; g.lineCap = 'round'; const a = p.age * 0.45 * sgn(p.vx || 1);
    for (let i = 0; i < 3; i++) { g.globalAlpha = 0.9 - i * 0.2; g.beginPath(); g.arc(x, y, r * (0.35 + i * 0.28), a + i * 2.1, a + i * 2.1 + 3.4); g.stroke(); } }
  else if (k === 'moon') { glow('#a03aff', r * 1.8); g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.scale(sgn(p.vx) || 1, 1); g.rotate(Math.sin(p.age * 0.3) * 0.15); g.fillStyle = '#12061e'; g.strokeStyle = '#d08aff'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, r, -1.9, 1.9); g.arc(-r * 0.45, 0, r * 0.85, 1.6, -1.6, true); g.closePath(); g.fill(); g.stroke(); g.restore(); return; }
  else if (k === 'scythe') { g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(p.age * 0.5); g.strokeStyle = '#140c1e'; g.lineWidth = 3; g.fillStyle = '#e6eef5'; g.beginPath(); g.arc(0, 0, r, 0, 2.6); g.arc(r * 0.25, -r * 0.1, r * 0.75, 2.6, 0, true); g.closePath(); g.stroke(); g.fill(); g.fillStyle = '#4a3020'; g.fillRect(-r, -3, r, 6); g.restore(); return; }
  else if (k === 'thorn') {  // une épine d'ombre qui jaillit du sol (la pointe monte en 4 images)
    const h = r * 2.6 * Math.min(1, p.age / 4), base = y + r; glow('#a03aff', r * 1.6); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#12061e'; g.strokeStyle = '#c46bff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - r * 0.55, base); g.lineTo(x - r * 0.1, base - h * 0.55); g.lineTo(x, base - h); g.lineTo(x + r * 0.2, base - h * 0.5); g.lineTo(x + r * 0.55, base); g.closePath(); g.fill(); g.stroke(); }
  else if (k === 'ice') {  // des pics de glace qui jaillissent du sol (Fenra), en éventail, la pointe monte en 4 images
    const h = r * 2.4 * Math.min(1, p.age / 4) * (p.age > p.life - 5 ? (p.life - p.age) / 5 : 1), base = y + r; glow('#6ad8ff', r * 1.5); g.globalCompositeOperation = 'source-over';
    for (const [dx, k2, lean] of [[-0.45, 0.6, -0.25], [0.4, 0.75, 0.2], [0, 1, 0]]) { const bx = x + dx * r, hh = h * k2; g.fillStyle = '#0c2438'; g.strokeStyle = '#bff2ff'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(bx - r * 0.3, base); g.lineTo(bx + lean * hh - r * 0.08, base - hh * 0.7); g.lineTo(bx + lean * hh, base - hh); g.lineTo(bx + lean * hh + r * 0.12, base - hh * 0.62); g.lineTo(bx + r * 0.3, base); g.closePath(); g.fill(); g.stroke(); } }
  else if (k === 'frost') {  // le souffle givrant : des volutes pâles et quelques éclats qui scintillent
    const a = 1 - p.age / p.life; glow('rgba(150,225,255,' + (0.5 * a).toFixed(2) + ')', r * (1.2 + p.age / p.life));
    g.fillStyle = 'rgba(230,250,255,' + (0.8 * a).toFixed(2) + ')'; for (let i = 0; i < 3; i++) { const q = hash(p.age + i * 7 + p.x * 0.01); g.fillRect(x + (q - 0.5) * r * 1.6, y + (hash(i + p.age) - 0.5) * r * 1.4, 2.5, 2.5); } }
  else if (k === 'tide') {  // la vague tranchante de Morgane : un grand croissant d'eau lumineux, cerné de sombre pour se voir sur toutes les arènes
    const fa = Math.min(1, (p.life - p.age) / 6, p.age / 2), H = r * 2.6, w = Math.sin(p.age * 0.9) * 0.06; glow('#5ad0ff', r * 3.2); g.globalCompositeOperation = 'source-over';
    g.translate(x, y); g.scale(sgn(p.vx) || 1, 1 + w); g.globalAlpha = fa;
    const tr = g.createLinearGradient(-r * 6, 0, 0, 0); tr.addColorStop(0, 'rgba(40,140,210,0)'); tr.addColorStop(1, 'rgba(110,215,255,0.6)'); g.fillStyle = tr;
    g.beginPath(); g.moveTo(0, -H * 0.8); g.quadraticCurveTo(-r * 3, -H * 0.3, -r * 6, 0); g.quadraticCurveTo(-r * 3, H * 0.3, 0, H * 0.8); g.closePath(); g.fill();
    const moon = () => { g.beginPath(); g.ellipse(0, 0, r * 1.15, H, 0, -Math.PI / 2, Math.PI / 2); g.ellipse(-r * 0.45, 0, r * 0.7, H * 0.88, 0, Math.PI / 2, -Math.PI / 2, true); g.closePath(); };
    moon(); g.lineWidth = Math.max(3, r * 0.22); g.strokeStyle = '#0b2a44'; g.stroke();
    const gr = g.createLinearGradient(-r, 0, r * 1.15, 0); gr.addColorStop(0, 'rgba(60,170,240,0.55)'); gr.addColorStop(0.6, '#7fdcff'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; moon(); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(2, r * 0.12); g.beginPath(); g.ellipse(0, 0, r * 1.05, H * 0.94, 0, -Math.PI / 2 + 0.25, Math.PI / 2 - 0.25); g.stroke();
    g.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { const q = hash(p.age * 0.7 + i * 5.3), a = -1.35 + i * 0.45; g.beginPath(); g.arc(Math.cos(a) * r * 1.2 + q * 8, Math.sin(a) * H + (q - 0.5) * 10, 2.5 + q * 3, 0, 7); g.fill(); } }
  else if (k === 'wave') { const gr = g.createLinearGradient(x, y + r, x, y - r * 2); gr.addColorStop(0, 'rgba(160,150,140,0.9)'); gr.addColorStop(1, 'rgba(200,190,180,0)'); g.globalCompositeOperation = 'source-over'; g.fillStyle = gr; g.beginPath(); g.moveTo(x - r, y + r * 0.6); g.lineTo(x - r * 0.2, y - r * 1.4); g.lineTo(x + r * 0.4, y - r * 0.5); g.lineTo(x + r, y + r * 0.6); g.fill(); }
  else if (k === 'shard') {  // l'éclat stellaire d'Astra : un losange de lumière étiré, une traînée derrière
    glow('#ffd24a', r * 1.8); g.translate(x, y); g.scale(sgn(p.vx) || 1, 1); const gr = g.createLinearGradient(-r * 4, 0, 0, 0); gr.addColorStop(0, 'rgba(255,210,74,0)'); gr.addColorStop(1, 'rgba(255,240,180,0.8)'); g.fillStyle = gr; g.fillRect(-r * 4, -r * 0.25, r * 4, r * 0.5);
    g.fillStyle = '#fff6d0'; g.beginPath(); g.moveTo(r * 1.4, 0); g.lineTo(0, -r * 0.45); g.lineTo(-r * 0.7, 0); g.lineTo(0, r * 0.45); g.closePath(); g.fill(); }
  else if (k === 'venom') {  // une boule de venin qui goutte en volant
    glow('#7aff3a', r * 2); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#1c3a0c'; g.strokeStyle = '#b8ff6a'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(x, y, r * 0.9, r * 0.75, Math.atan2(p.vy, p.vx), 0, 7); g.fill(); g.stroke();
    for (let i = 1; i <= 2; i++) { g.beginPath(); g.arc(x - p.vx * s * i * 1.4, y - p.vy * s * i * 1.4 + i * 3 * s, r * (0.38 - i * 0.1), 0, 7); g.fill(); g.stroke(); } }
  else if (k === 'puddle') {  // la flaque de venin : elle brille, bouillonne, et s'efface à la fin
    const a = Math.min(1, (p.life - p.age) / 30), w = r * Math.min(1, (p.age - (p.life - p.sl)) / 6 + 0.3);
    g.globalAlpha = a; const gr = g.createRadialGradient(x, y, 0, x, y, w * 1.3); gr.addColorStop(0, 'rgba(150,255,80,0.55)'); gr.addColorStop(1, 'rgba(80,200,40,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y - 2 * s, w * 1.3, w * 0.5, 0, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#16300a'; g.strokeStyle = '#a8ff5a'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y - 1.5 * s, w, w * 0.24, 0, 0, 7); g.fill(); g.stroke();
    for (let i = 0; i < 3; i++) { const q = (p.age * 0.03 + i / 3) % 1, bx = x + (hash(i * 13 + Math.floor(p.age * 0.03 + i / 3)) - 0.5) * w * 1.3; g.globalAlpha = a * (1 - q); g.beginPath(); g.arc(bx, y - 3 * s - q * 16 * s, (2 + q * 2.5) * s, 0, 7); g.stroke(); } }
  else if (k === 'skin') {  // la mue : la vieille peau du naga reste debout, pâle, puis s'efface
    g.restore(); g.save(); g.globalAlpha = 0.42 * (1 - p.age / p.life); drawChar(g, p.ci, 0, idlePose(p.ci, 0), x, y, s, p.face, 0, null, '#d8ffc0'); g.restore(); return; }
  else if (k === 'boom') { glow('#ffb347', r * 1.2); }
  else glow('#ffffff', r * 1.6);
  g.restore();
}

// les projectiles solides (couteaux, plume, rocher, boulet, bombe, disque, faux) : une silhouette sombre au liseré du joueur
const SOLID_PROJ = { kunai: 1, feather: 1, boulder: 1, cannon: 1, bomb: 1, disc: 1, scythe: 1 };
function drawSolidProj(g, p, x, y, r, s, t) {
  const k = p.k, rim = RIMC[p.o] || '#ffffff', spin = k === 'disc' ? p.age * 0.6 : k === 'scythe' ? p.age * 0.5 : k === 'kunai' || k === 'feather' ? Math.atan2(p.vy, p.vx) : p.age * 0.12 * sgn(p.vx);
  const shape = () => { g.beginPath();
    if (k === 'kunai') { g.moveTo(r * 2, 0); g.lineTo(-r * 0.4, -r * 0.5); g.lineTo(-r * 0.7, -r * 0.18); g.lineTo(-r * 1.8, -r * 0.18); g.lineTo(-r * 1.8, r * 0.18); g.lineTo(-r * 0.7, r * 0.18); g.lineTo(-r * 0.4, r * 0.5); }
    else if (k === 'feather') { g.moveTo(r * 1.9, 0); g.quadraticCurveTo(r * 0.2, -r * 0.9, -r * 1.6, -r * 0.15); g.lineTo(-r * 2.2, 0); g.lineTo(-r * 1.6, r * 0.15); g.quadraticCurveTo(r * 0.2, r * 0.6, r * 1.9, 0); }
    else if (k === 'boulder') { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = r * (0.82 + hash(i * 3.1) * 0.3); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } }
    else if (k === 'cannon') g.arc(0, 0, r, 0, 7);
    else if (k === 'bomb') { g.arc(0, r * 0.1, r * 0.9, 0, 7); g.rect(-r * 0.25, -r * 1.05, r * 0.5, r * 0.3); }
    else if (k === 'disc') { for (let i = 0; i < 16; i++) { const rr = i % 2 ? r : r * 0.72, a = i * Math.PI / 8; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } }
    else if (k === 'scythe') { g.arc(0, 0, r, 0, 2.6); g.arc(r * 0.25, -r * 0.1, r * 0.75, 2.6, 0, true); }
    g.closePath(); };
  g.save(); g.translate(x, y);
  // la traînée : des copies qui s'effacent derrière
  const sp = Math.hypot(p.vx, p.vy); if (sp > 6) { g.globalCompositeOperation = 'lighter'; for (let i = 1; i <= 3; i++) { g.save(); g.translate(-p.vx * i * 1.6 * s, -p.vy * i * 1.6 * s); g.rotate(spin); shape(); g.globalAlpha = 0.12 / i * 2; g.fillStyle = rim; g.fill(); g.restore(); } g.globalCompositeOperation = 'source-over'; }
  g.rotate(spin); shape(); g.lineWidth = 3.2 * s + 1; g.strokeStyle = rim; g.lineJoin = 'round'; g.stroke(); g.fillStyle = SIL.dark; g.fill();
  if (k === 'disc') { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#4af0ff'; g.beginPath(); g.arc(0, 0, r * 0.28, 0, 7); g.fill(); }
  if (k === 'scythe' || k === 'kunai') edgeGlow(g, '#e8fbff', () => { if (k === 'scythe') g.arc(0, 0, r, 0.2, 2.5); else { g.moveTo(r * 1.9, 0); g.lineTo(-r * 0.35, -r * 0.42); } }, 1.4 * s + 0.6);
  if (k === 'bomb' && (p.age >> 2) % 2) { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(0, -r * 1.15, 4 * s + 1, 0, 7); g.fill(); }
  g.restore();
}
function blendPose(vis, F, p) {
  const key = F.act + ':' + (F.act === 'att' ? F.mv : ''), N = F.act === 'att' ? 2 : 4;  // un coup part vite à l'écran aussi
  if (key !== vis.pk) { vis.pk = key; vis.from = F.act === 'hurt' || F.act === 'held' || F.act === 'knock' ? null : vis.last; }
  let o = p;
  if (vis.from && F.af < N) {
    const fr = Object.assign({}, vis.from), k = EASE.o((F.af + 1) / (N + 1));
    fr.r = (fr.r || 0) + Math.round(((p.r || 0) - (fr.r || 0)) / 360) * 360;  // ne pas dérouler un salto à l'envers
    o = Object.assign(mixPose(fr, p, k), { pl: p.pl });
  }
  vis.last = o; return o;
}
// dessiner un perso (dans une image à part, pour pouvoir le faire clignoter en blanc quand il est touché)
function drawFighter(g, S, F, V, P, s, look, t, palIdx) {
  const C = CHARS[F.ci], R = rigOf(C), sk = SKINS[C.id], vis = V.cloth[F.port];
  const pose = blendPose(vis, F, poseFor(F, C, S.f)), j = fk(R, pose);
  const jolt = F.act === 'hurt' && F.af < 10 ? 2.2 - F.af * 0.12 : 1;  // touché : la cape et les cheveux partent d'un coup dans le sens du coup
  vis.wind = [-(F.vx + F.kx * jolt) * 0.12 * F.face - 0.25, -(F.vy + F.ky * jolt) * 0.06]; vis.seed = F.port * 31;
  vis.att = F.act === 'att'; vis.stc = F.stc; vis.fuel = F.fuel || 0; vis.charge = F.act === 'att' ? F.chg : F.store;  // la charge gardée reste visible vis.dagger2 = true;
  const M = F.act === 'att' ? C.moves[F.mv] : null; vis.rarm = M ? M.rarm || 0 : 0; vis.rv = F.rv || 0; vis.mv = M ? F.mv : ''; vis.af = F.af; vis.vt = F.m && F.m.vw ? [(F.m.vw[0] - F.x) * F.face, F.m.vw[1] - F.y] : null; vis.reach = M && M.reach && F.af >= M.reach[0] - 3 && F.af <= M.reach[1] + 8 ? M.reach[2] * Math.abs(Math.sin(Math.min(1, (F.af - M.reach[0] + 3) / (M.reach[1] - M.reach[0] + 11)) * Math.PI * (M.reachN || 1))) : 0;  // reachN : plusieurs coups de suite
  // une longue arme, ou qui s'allonge (ancre, ruban) : le cadre du dessin grandit avec elle, sinon elle serait coupée ; box : un coup qui dessine loin (cordes, explosion)
  const box = Math.ceil(Math.max(C.h * 2.6, 2 * (C.h * 0.6 + (C.wpn || 0) + (vis.reach || 0)), 2 * (M && M.box || 0)) * s), off = V.off || (V.off = document.createElement('canvas'));
  const hs = M && M.hb && M.hb.length ? M.hb : null, s0 = hs ? Math.min(...hs.map(h => h.s)) : 0, e0 = hs ? Math.max(...hs.map(h => h.e)) : 0;
  const atkOn = hs && F.af >= s0 - 4 && F.af <= e0 + 4;  // de l'élan à la fin du coup
  const o = silPaint(off, box, s, F.face, atkOn ? mix(RIMC[F.port], '#ffffff', 0.35) : RIMC[F.port], (o, D) => { D.t = t; sk.draw(o, j, R, C, D, skinPal(C.id, palIdx), vis); }, atkOn ? 1.9 : 1, palTint(skinPal(C.id, palIdx), palIdx));
  // la lumière de l'arène : un deuxième liseré, du côté d'où vient la lumière (lave, lune, néons)
  const lt = STAGE_LIGHT[STAGES[S.st].id];
  if (lt) { const e = lt(F.x, F.y, t), k = clamp(e.k, 0, 1), rw = clamp(s * 2.4, 1.4, 6);  // une lueur large et douce, puis un bord net
    o.globalAlpha = k * 0.35; silRim(o, box, e.c, rw * 3.4, e.d); o.globalAlpha = k; silRim(o, box, e.c, rw * 1.4, e.d); o.globalAlpha = 1; }
  // clignotement quand il est touché
  if (F.flash > 0) { o.globalCompositeOperation = 'source-atop'; o.fillStyle = F.flash > 7 ? `rgba(255,255,255,${(F.flash - 7) / 6})` : PCOL[F.port]; o.globalAlpha = F.flash > 7 ? 1 : F.flash / 16; o.fillRect(0, 0, box, box); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; }
  // la traînée de fumée d'un perso éjecté loin
  if (F.act === 'hurt' && F.kb > 85 && F.hl <= 0 && Math.hypot(F.kx, F.ky) > 7) {
    // deux bouffées par image, réparties sur le trajet pour une traînée sans trous ; au-delà de 150, des étincelles en plus (le coup qui tue)
    const sp = Math.hypot(F.kx, F.ky), big = F.kb > 150;
    for (let i = 0; i < 2; i++) { const t = i / 2; addP(V, { x: F.x - F.kx * t + (Math.random() - 0.5) * 10, y: F.y - C.h * 0.5 - F.ky * t + (Math.random() - 0.5) * 10, vx: -F.kx * 0.04, vy: -F.ky * 0.04 - 0.3, life: 40, max: 40, s: 12 + Math.min(16, F.kb / 12), seed: Math.random() * 7, col: big ? '#f4f1f8' : '#d9d4e2', sh: big ? '#9a92ab' : '#7d758e', k: 'smoke' }); }
    if (big) addP(V, { x: F.x, y: F.y - C.h * 0.5, vx: -F.kx / sp * 6 + (Math.random() - 0.5) * 3, vy: -F.ky / sp * 6 + (Math.random() - 0.5) * 3, life: 12, max: 12, s: 3, col: Math.random() < 0.5 ? '#ffb347' : '#ff6a3d', k: 'spark' });
  }
  if (F.act === 'att' && M && M.chg && F.chg > 0 && F.af === M.chg - 1) {  // le coup chargé : plus il est chargé, plus il brille et pulse vite ; plein, un anneau
    const k = clamp(F.chg / (M.chgT || 60), 0, 1), cx = F.x, cy = F.y - C.h * 0.5;
    // comme dans les jeux du genre : le corps clignote franchement en jaune-blanc (plus vite une fois plein) et des éclats en étoile scintillent dessus
    const on = Math.floor(t / (k >= 1 ? 2 : 4)) % 2; o.globalCompositeOperation = 'source-atop'; o.fillStyle = on ? `rgba(255,246,190,${0.42 + k * 0.33})` : 'rgba(255,236,150,0.12)'; o.fillRect(0, 0, box, box); o.globalCompositeOperation = 'source-over';
    o.save(); o.globalCompositeOperation = 'lighter'; o.fillStyle = '#fffbe6';
    for (let i = 0; i < 3; i++) { const ph = (t + i * 5) % 15, a = Math.sin(ph / 15 * Math.PI), sd = Math.floor((t + i * 5) / 15) * 3 + i;  // chaque éclat vit 15 images à un endroit du corps
      const gx = box / 2 + (hash(sd) - 0.5) * C.h * 0.6 * s, gy = box * 0.72 - C.h * (0.15 + hash(sd + 7) * 0.75) * s, r = (5 + k * 7) * s * a, w = r * 0.18;
      o.globalAlpha = a; o.beginPath(); o.moveTo(gx, gy - r); o.lineTo(gx + w, gy - w); o.lineTo(gx + r, gy); o.lineTo(gx + w, gy + w); o.lineTo(gx, gy + r); o.lineTo(gx - w, gy + w); o.lineTo(gx - r, gy); o.lineTo(gx - w, gy - w); o.closePath(); o.fill(); }
    o.restore();
    if (t % 2 === 0) { const a = Math.random() * 6.28, d = C.h * (0.75 - k * 0.2); addP(V, { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: -Math.cos(a) * d / 13, vy: -Math.sin(a) * d / 13, life: 12, max: 12, s: 3 + k * 4, col: k >= 1 ? '#ffffff' : '#ffe27a', k: 'spark' }); }
    if (k >= 1 && t % 18 === 0) addP(V, { x: cx, y: cy, vx: 0, vy: 0, life: 16, max: 16, s: C.h * 0.75, col: '#ffe27a', k: 'ring' });
  }
  if (F.wt > 0) { o.save(); o.globalCompositeOperation = 'source-atop'; o.globalAlpha = 0.38 + Math.sin(t * 0.15) * 0.08; o.fillStyle = '#9a6aff'; o.fillRect(0, 0, box, box); o.restore(); }  // ralenti par Kiri : un voile violet
  if (F.psn > 0) {  // empoisonné : des taches de venin vertes sur le corps (3 par dose, toujours aux mêmes endroits), qui palpitent ; quelques gouttes tombent
    o.save(); o.globalCompositeOperation = 'source-atop'; o.fillStyle = '#6cff3a';
    for (let i = 0; i < F.psn * 3; i++) { const sd = F.port * 97 + i * 13, gx = box / 2 + (hash(sd) - 0.5) * C.h * 0.32 * s, gy = box * 0.72 - C.h * (0.08 + hash(sd + 5) * 0.8) * s, r = (4 + hash(sd + 9) * 6) * s;
      o.globalAlpha = 0.55 + Math.sin(t * 0.12 + i) * 0.15; o.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283, rr = r * (0.7 + hash(sd + k * 3) * 0.5); o[k ? 'lineTo' : 'moveTo'](gx + Math.cos(a) * rr, gy + Math.sin(a) * rr * 0.8); } o.closePath(); o.fill(); }
    o.restore();
    if (t % Math.max(3, 14 - F.psn * 2) === 0) addP(V, { x: F.x + (Math.random() - 0.5) * C.r * 2, y: F.y - Math.random() * C.h * 0.8, vx: 0, vy: 1.4, life: 22, max: 22, s: 2 + Math.random() * 2.5, col: '#8aff4a', k: 'glow' }); }
  if (F.stc) {  // une posture de Runa : un léger voile de sa couleur, qui faiblit dans les 2 dernières secondes
    const k = F.stT && F.stT < 120 ? F.stT / 120 : 1, col = STANCES[F.stc].col; o.globalCompositeOperation = 'source-atop'; o.globalAlpha = (0.13 + Math.sin(t * 0.2) * 0.05) * k; o.fillStyle = col; o.fillRect(0, 0, box, box); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
    if (t % 5 === 0) addP(V, { x: F.x + (Math.random() - 0.5) * C.r * 2.2, y: F.y - Math.random() * C.h * 0.9, vx: 0, vy: -1.6, life: 20, max: 20, s: 2.5 + Math.random() * 2.5, col, k: 'glow' }); }
  if (F.buf > 0) {  // la jauge de Pip pleine : il luit d'or et des étincelles montent de lui
    const k = F.buf < 120 ? F.buf / 120 : 1; o.globalCompositeOperation = 'source-atop'; o.fillStyle = `rgba(255,226,122,${(0.18 + Math.sin(t * 0.25) * 0.1) * k})`; o.fillRect(0, 0, box, box); o.globalCompositeOperation = 'source-over';
    if (t % 3 === 0) addP(V, { x: F.x + (Math.random() - 0.5) * C.r * 2.4, y: F.y - Math.random() * C.h, vx: 0, vy: -2.4, life: 22, max: 22, s: 3 + Math.random() * 3, col: '#ffe27a', k: 'glow' }); }
  const [sx, sy] = P(F.x, F.y);
  const hlx = F.hl > 0 && F.act === 'hurt' ? (Math.random() - 0.5) * 10 * s : F.act === 'att' && M && M.chg && F.chg > 0 && F.af === M.chg - 1 ? (Math.random() - 0.5) * (1.5 + Math.min(1, F.chg / (M.chgT || 60)) * 3) * s : 0;  // tremblement pendant l'arrêt sur coup, et pendant une charge
  g.save();
  if (F.inv > 0 && (F.act === 'plat' || F.inv > 30) && (t >> 2) % 2) g.globalAlpha = 0.55;
  if (F.act === 'adodge' || F.act === 'spot' || F.act === 'roll') g.globalAlpha = 0.7;
  let kx = 1, ky = 1;
  if (hs) { const vert = /^(u|d)(tilt|smash|air)$/.test(F.mv), str = (a, b) => { if (vert) { kx = b; ky = a; } else { kx = a; ky = b; } };
    if (F.hl > 0 && F.af >= s0) str(0.9, 1.07);  // il vient de toucher : écrasé contre le coup
    else if (F.af >= s0 - 3 && F.af < s0) str(0.95, 1.04);  // l'élan : il se tasse
    else if (F.af >= s0 && F.af <= s0 + 2) str(1.1, 0.94); }  // le coup part : il s'étire
  else if (F.act === 'land' && F.af < 5) { kx = 1.12 - F.af * 0.024; ky = 0.86 + F.af * 0.028; }
  else if (F.act === 'jsq') { kx = 1.07; ky = 0.93; }
  else if (F.act === 'fall' && F.m.jump && F.af < 7 && F.vy < 0) { kx = 0.9 + F.af * 0.014; ky = 1.1 - F.af * 0.014; }
  if (kx !== 1 || ky !== 1) { g.translate(sx + hlx, sy); g.scale(kx, ky); g.drawImage(off, 0, 0, box, box, -box / 2, -box * 0.72, box, box); }
  else g.drawImage(off, 0, 0, box, box, sx - box / 2 + hlx, sy - box * 0.72, box, box);
  g.restore();
  // un renvoi (refl) : un grand bouclier ovale bien visible devant le perso, qui ondule et brille le temps où il renvoie
  if (M && M.refl && F.af >= M.refl[0] - 1 && F.af <= M.refl[1] + 3) { const c = M.reflC || '#c46bff', on = F.af <= M.refl[1], k = on ? Math.min(1, (F.af - M.refl[0] + 2) / 3) : (M.refl[1] + 3 - F.af) / 3, [cx, cy] = P(F.x + F.face * C.r * 1.6, F.y - C.h * 0.5), w = C.h * 0.28 * s, h = C.h * 0.62 * s * (0.85 + 0.15 * k);
    g.save(); g.translate(cx, cy); g.globalAlpha = k; const gr = g.createRadialGradient(0, 0, 0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.05)'); gr.addColorStop(0.7, mix(c, '#000000', 0) + '55'); gr.addColorStop(1, c + 'cc');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.fill(); g.lineWidth = Math.max(3, 5 * s); g.strokeStyle = '#ffffff'; g.stroke();
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = c; g.lineWidth = Math.max(2, 3 * s);
    for (let i = 0; i < 3; i++) { const ph = (t * 0.15 + i / 3) % 1; g.globalAlpha = k * (1 - ph); g.beginPath(); g.ellipse(0, 0, w * (0.4 + ph * 0.75), h * (0.4 + ph * 0.75), 0, 0, 7); g.stroke(); }
    g.restore(); }
  if (M && M.teth && F.af >= M.teth.s - 3 && F.af <= M.teth.e + 9) drawTether(g, F, M.teth, j, P, s, t);
  // la traînée du coup
  const tr = V.trails[F.port];
  if (M && M.hb && M.hb.some(h => F.af >= h.s - 3 && F.af <= h.e + 1)) { const an = trailAnchor(C, M); if (an && j[an]) {
      const blade = (an === 'tip' || an === 'mid') && C.wpn, a = blade ? j.tip : j[an], par = { w2: 'e2', w1: 'e1', f2: 'k2', f1: 'k1', k2: 'hip', k1: 'hip', e2: 'sh', tip: 'w2', mid: 'w2' }[an] || 'hip';
      const b = blade ? lerpP(j.w2, j.tip, 0.35) : lerpP(j[par], a, 0.5), W = q => P(F.x + q[0] * F.face, F.y + q[1]);
      const e = blade ? [W(a), W(b), W(j.w2)] : [W(a), W(b)]; if (tr.length && tr[0].length !== e.length) tr.length = 0; tr.push(e); if (tr.length > (e.length > 2 ? 4 : 11)) tr.shift(); } }  // une lame : 4 images de traînée comme dans les jeux du genre
  else if (tr.length) tr.splice(0, 2);
  if (tr.length > 1 && !C.noTrail) { const ec = (ELEM[(M && M.hits && M.hits[0] && M.hits[0].t) || 'n'] || ELEM.n)[1];
    if (tr[0].length > 2) drawSlash(g, tr, ec === ELEM.n[1] ? '#9fd4ff' : ec, s, M && /smash$/.test(F.mv)); else drawTrail(g, tr, ec, s); }
  // le bouclier
  if (F.act === 'shield' || F.act === 'shst') { const k = F.sh / SHIELD_MAX, [bx, by, br] = shieldBubble(F), r = br * s, [cx, cy] = P(bx, by);
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r); gr.addColorStop(0, 'rgba(255,255,255,0.15)'); gr.addColorStop(0.75, PCOL[F.port] + '55'); gr.addColorStop(1, PCOL[F.port] + 'cc'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.restore(); }
  if (F.psn > 0) {  // les doses de venin d'Ophis : des gouttes vertes au-dessus de la tête, une par dose
    const [hx, hy] = P(F.x, F.y - C.h - 22), n = F.psn, w = 11 * s; g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const x = hx + (i - (n - 1) / 2) * w, y = hy + Math.sin(t * 0.15 + i) * 2 * s, r = 4 * s;
      g.fillStyle = '#7dff4a'; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x, y - r * 1.8); g.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x, y + r); g.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.8); g.fill(); }
    g.restore(); }
  if (F.act === 'dizzy') { const [hx, hy] = P(F.x, F.y - C.h - 20); for (let i = 0; i < 3; i++) { const a = t * 0.12 + i * 2.1; star(g, hx + Math.cos(a) * 30 * s, hy + Math.sin(a) * 8 * s, 8 * s, 3.5 * s, '#ffe27a', null); } }
}
// la prise de loin : une chaîne sombre ('c') ou un fil de magie ('m') qui part de la main, s'allonge puis revient
function drawTether(g, F, T, j, P, s, t) {
  const f = F.af, k = f <= T.e ? clamp((f - T.s + 3) / 3, 0, 1) : clamp(1 - (f - T.e) / 9, 0, 1);
  if (k <= 0) return;
  const hd = j[T.hand || 'w2'], W = q => P(F.x + q[0] * F.face, F.y + q[1]), a = W(hd), b = W([hd[0] + T.dx * k, hd[1]]);
  const n = Math.max(3, Math.round(T.dx * k / 16)), sag = (1 - k) * 18 * s + 4 * s;
  g.save(); g.lineCap = 'round';
  const pt = i => { const u = i / n; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * sag]; };
  if (T.k === 'm') {
    g.globalCompositeOperation = 'lighter'; const col = RIMC[F.port];
    for (const [w, al] of [[10, 0.18], [4, 0.6], [1.6, 1]]) { g.strokeStyle = w < 2 ? '#ffffff' : col; g.globalAlpha = al; g.lineWidth = w * s; g.beginPath(); for (let i = 0; i <= n; i++) { const p = pt(i), wob = Math.sin(t * 0.5 + i * 1.7) * 3 * s; i ? g.lineTo(p[0], p[1] + wob) : g.moveTo(p[0], p[1]); } g.stroke(); }
    star(g, b[0], b[1], 12 * s, 5 * s, '#ffffff', null);
  } else if (T.k === 'r') {  // un ruban qui ondule, fin au bout
    const Q = []; for (let i = 0; i <= n * 2; i++) { const p = pt(i / 2); Q.push([p[0], p[1] + Math.sin(t * 0.4 + i * 0.9) * 4 * s * (i / (n * 2))]); }
    g.fillStyle = SIL.dark; g.beginPath(); Q.forEach((p, i) => { const w = (4.5 - 3 * i / Q.length) * s; i ? g.lineTo(p[0], p[1] - w) : g.moveTo(p[0], p[1] - w); });
    for (let i = Q.length - 1; i >= 0; i--) { const w = (4.5 - 3 * i / Q.length) * s; g.lineTo(Q[i][0], Q[i][1] + w); } g.closePath(); g.fill();
    g.strokeStyle = RIMC[F.port]; g.globalAlpha = 0.75; g.lineWidth = 1.4 * s; g.beginPath(); Q.forEach((p, i) => { const w = (4.5 - 3 * i / Q.length) * s; i ? g.lineTo(p[0], p[1] - w) : g.moveTo(p[0], p[1] - w); }); g.stroke();
  } else {
    g.strokeStyle = SIL.dark; g.lineWidth = 5 * s;
    for (let i = 0; i < n; i++) { const p = pt(i + 0.5); g.beginPath(); g.ellipse(p[0], p[1], 7 * s, 4 * s, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, 7); g.stroke(); }
    g.strokeStyle = RIMC[F.port]; g.globalAlpha = 0.7; g.lineWidth = 1.4 * s;
    for (let i = 0; i < n; i++) { const p = pt(i + 0.5); g.beginPath(); g.ellipse(p[0], p[1] - 1.5 * s, 7 * s, 4 * s, Math.atan2(b[1] - a[1], b[0] - a[0]), Math.PI, Math.PI * 2); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = SIL.dark; g.beginPath(); g.moveTo(b[0] + 12 * s * F.face, b[1]); g.lineTo(b[0] - 4 * s * F.face, b[1] - 10 * s); g.lineTo(b[0] - 4 * s * F.face, b[1] + 10 * s); g.closePath(); g.fill();
    g.strokeStyle = RIMC[F.port]; g.lineWidth = 1.6 * s; g.stroke();
  }
  g.restore();
}
// la caméra : elle cadre tous les combattants, zoome quand ils se rapprochent, et tremble sur les gros coups
function updateCam(S, V, W, H) {
  const st = STAGES[S.st], al = S.fs.filter(F => !F.out && !F.dead);
  let x1 = 1e9, x2 = -1e9, y1 = 1e9, y2 = -1e9;
  const add = (x, y, h) => { x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y - h); y2 = Math.max(y2, y); };
  for (const F of al) {
    const C = CHARS[F.ci]; add(F.x, F.y, C.h);
    // éjecté : la caméra regarde déjà où il va (sa vitesse sur un quart de seconde), sans dépasser les bords de l'arène
    if ((F.act === 'hurt' || F.act === 'tumble') && F.kb > 60) { const vx = F.vx + F.kx, vy = F.vy + F.ky;
      add(clamp(F.x + vx * 14, st.blast.l + 200, st.blast.r - 200), clamp(F.y + vy * 14, st.blast.t + 300, st.blast.b - 200), C.h); }
    // hors de l'arène (en train de revenir) : on garde le bord le plus proche dans le cadre, pour voir où il doit remonter
    const so = solNear(st, F.x);
    if (F.x < so.x1 - 40 || F.x > so.x2 + 40 || F.y > so.y1 + 20) { const L = st.ledges.reduce((m, l) => Math.hypot(l.x - F.x, l.y - F.y) < Math.hypot(m.x - F.x, m.y - F.y) ? l : m); add(L.x - L.side * 160, L.y, 0); }
  }
  if (!al.length) { x1 = -500; x2 = 500; y1 = -500; y2 = 100; }
  x1 = Math.min(x1, st.span.x1 * 0.6); x2 = Math.max(x2, st.span.x2 * 0.6); y2 = Math.max(y2, 120); y1 = Math.min(y1, -360);
  const mw = (x2 - x1) + 520, mh = (y2 - y1) + 360, base = H / 1080;
  let z = Math.min(W / (mw * base), H / (mh * base)); z = clamp(z, 0.42, 1.25);
  const cx = clamp((x1 + x2) / 2, st.blast.l + 900, st.blast.r - 900), cy = clamp((y1 + y2) / 2 - 40, st.blast.t + 600, 200);
  // le zoom : il recule vite (personne ne sort du cadre) et revient en douceur ; un petit écart ne le fait pas bouger (pas de « pompage »)
  const c = V.cam; c.x = lerp(c.x, cx, 0.09); c.y = lerp(c.y, cy, 0.09);
  if (c.zt == null) c.zt = z; if (Math.abs(z - c.zt) / c.zt > 0.04 || z < c.zt) c.zt = z;
  c.z = lerp(c.z, c.zt, c.zt < c.z ? 0.12 : 0.035);
  let zz = c.z * (1 + V.punch);
  if (V.fin && V.fin.life > 0) { const k = Math.min(1, V.fin.life / 25) * Math.min(1, ((V.fin.max || V.fin.life0 || 100) - V.fin.life) / 8); c.x = lerp(c.x, V.fin.x, 0.25 * k); c.y = lerp(c.y, V.fin.y - 60, 0.25 * k); zz *= 1 + 0.7 * k; }
  const sh = V.shake * FX.shake;
  return { x: c.x + (Math.random() - 0.5) * sh * 2, y: c.y + (Math.random() - 0.5) * sh * 2, s: base * zz };
}
function renderMatch(g, S, V, W, H, opt) {
  const st = STAGES[S.st], look = STAGE_LOOK[st.id], t = V.t++;
  const cam = updateCam(S, V, W, H), P = (x, y) => [W / 2 + (x - cam.x) * cam.s, H / 2 + (y - cam.y) * cam.s], s = cam.s;
  g.setTransform(1, 0, 0, 1, 0, 0);
  // le fond et le sol en pixel art : peints dans une image PXS fois plus petite, agrandie sans lissage (68-stagesart.js)
  pixPass(g, W, H, look && look.rim, (lg, lw, lh) => drawBackdrop(lg, lw, lh, st, { x: cam.x, y: cam.y, s: cam.s / PXS }, t));
  pixPass(g, W, H, look && look.rim, lg => drawStageBody(lg, st, (x, y) => { const p = P(x, y); return [p[0] / PXS, p[1] / PXS]; }, s / PXS, t), 0);
  drawStageEvent(g, S, st, P, s, t, W, H, 0);
  // ombres au sol
  for (const F of S.fs) { if (F.out || F.dead) continue; const C = CHARS[F.ci]; let gy = null; for (const so of st.sol) if (F.x >= so.x1 && F.x <= so.x2 && F.y <= so.y1 + 2) gy = gy === null ? so.y1 : Math.min(gy, so.y1); for (const p of st.plats) if (F.x >= p.x1 && F.x <= p.x2 && F.y <= p.y + 2) gy = gy === null ? p.y : Math.min(gy, p.y);
    if (gy !== null) { const d = gy - F.y, k = clamp(1 - d / 500, 0.2, 1), [x, y] = P(F.x, gy); g.fillStyle = look.shadow; g.beginPath(); g.ellipse(x, y, C.r * 1.6 * k * s, 7 * k * s, 0, 0, 7); g.fill(); } }
  for (const F of S.fs) if (!F.out && !F.dead) { if (F.act === 'plat') { const [x, y] = P(F.x, F.y); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 2, x, y, 80 * s); gr.addColorStop(0, PCOL[F.port]); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 80 * s, y - 30 * s, 160 * s, 60 * s); g.fillStyle = '#ffffff'; g.fillRect(x - 60 * s, y, 120 * s, 5 * s); g.restore(); }
    if (!(F.m && F.m.hide)) drawFighter(g, S, F, V, P, s, look, t, opt.pal[F.port] || 0);
    else if (F.m.pool) { const [x, y] = P(F.x, F.y), rx = 46 * s, ry = 9 * s; g.save(); g.fillStyle = '#12061e'; g.beginPath(); g.ellipse(x, y - 2 * s, rx, ry, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#c46bff'; g.shadowColor = '#c46bff'; g.shadowBlur = 10; g.lineWidth = 2 * s; g.stroke(); g.restore(); } }  // pool : Nyx fondue dans son ombre  // hide : disparu (téléportation de Lyse)
  for (const p of S.pr) drawProj(g, p, P, s, t, S, opt.pal);
  drawStageEvent(g, S, st, P, s, t, W, H, 1);
  drawFx(g, V, P, s);
  if (opt.boxes) drawBoxes(g, S, P, s);
  // entraînement : pendant une éjection, la flèche grise montre la direction sans DI, la flèche de couleur celle que le stick a choisie
  if (opt.train) for (const F of S.fs) if (F.act === 'hurt' && F.kd0 && F.af < 45 && F.kb > 30) { const C = CHARS[F.ci], [x, y] = P(F.x, F.y - C.h / 2), L = (60 + F.kb * 0.5) * s, m = Math.hypot(F.kx, F.ky) || 1;
    const arrow = (dx, dy, col, w) => { const ex = x + dx * L, ey = y + dy * L, a = Math.atan2(dy, dx); g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
      g.beginPath(); g.moveTo(ex + Math.cos(a) * 10 * s, ey + Math.sin(a) * 10 * s); g.lineTo(ex + Math.cos(a + 2.5) * 12 * s, ey + Math.sin(a + 2.5) * 12 * s); g.lineTo(ex + Math.cos(a - 2.5) * 12 * s, ey + Math.sin(a - 2.5) * 12 * s); g.fill(); };
    g.save(); g.globalAlpha = Math.min(1, (45 - F.af) / 10); arrow(F.kd0[0], F.kd0[1], 'rgba(200,200,210,0.6)', 3 * s); arrow(F.kx / m, F.ky / m, PCOL[F.port], 4 * s); g.restore(); }
  // le tag au-dessus de chaque joueur
  for (const F of S.fs) { if (F.out || F.dead) continue; const C = CHARS[F.ci], [x, y] = P(F.x, F.y - C.h - 34); g.save(); g.fillStyle = PCOL[F.port]; g.strokeStyle = '#0a0612'; g.lineWidth = 3; g.font = `bold ${Math.round(Math.max(13, 18 * s))}px Arial Black, Arial, sans-serif`; g.textAlign = 'center'; const tag = F.cpu ? 'CPU ' + F.cpu : (opt.names && opt.names[F.port]) || 'J' + (F.port + 1); g.strokeText(tag, x, y - 8); g.fillText(tag, x, y - 8); g.beginPath(); g.moveTo(x - 8, y - 2); g.lineTo(x + 8, y - 2); g.lineTo(x, y + 8); g.closePath(); g.stroke(); g.fill(); g.restore(); }
  // les éjections : un rayon de lumière depuis le bord
  for (const k of V.ko) { const [x, y] = P(k.x, k.y), a = Math.atan2(H / 2 - y, W / 2 - x), L = Math.max(W, H) * 0.9, w = (k.life / 50) * 90; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.2, k.col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -w * 0.2); g.lineTo(L, -w); g.lineTo(L, w); g.lineTo(0, w * 0.2); g.fill(); g.restore(); }
  drawLanding(g, S, V, P, s, t);
  drawForeground(g, W, H, st, cam, t);
  drawGrade(g, W, H, st.id);
  drawOffscreen(g, S, V, P, s, W, H, t, opt);
  if (V.flash > 0) { g.fillStyle = V.flashC; g.globalAlpha = V.flash; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  drawHud(g, S, V, W, H, opt, t);
}
// où un perso éjecté va retomber : on joue la suite de la partie sur une copie (sans toucher à rien), toutes les 4 images
function drawLanding(g, S, V, P, s, t) {
  const L = V.land || (V.land = []);
  for (const F of S.fs) {
    const i = F.port; if (F.out || F.dead || F.gnd >= 0 || !(F.act === 'hurt' || F.act === 'tumble') || F.kb < 40) { L[i] = null; continue; }
    if (!L[i] || S.f - L[i].f >= 4 || S.f < L[i].f) {
      const Sc = clone(S), none = Sc.fs.map(() => NOIN); let at = null;
      for (let k = 0; k < 110; k++) { step(Sc, none); const G = Sc.fs[i]; if (G.out || G.dead) break; if (G.gnd >= 0) { at = { x: G.x, y: G.y, k }; break; } }
      L[i] = { f: S.f, at };
    }
    const a = L[i].at; if (!a || Math.hypot(a.x - F.x, a.y - F.y) < 140) continue;
    const [x, y] = P(a.x, a.y), C = CHARS[F.ci], r = C.r * 1.5 * s, pul = 0.75 + Math.sin(t * 0.3) * 0.25;
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = PCOL[i]; g.globalAlpha = 0.85 * pul; g.lineWidth = Math.max(2, 3 * s);
    g.beginPath(); g.ellipse(x, y, r, r * 0.28, 0, 0, 7); g.stroke();
    g.globalAlpha = 0.6 * pul; g.beginPath(); g.ellipse(x, y, r * 0.55, r * 0.15, 0, 0, 7); g.stroke();
    const cy = y - 30 * s - Math.sin(t * 0.3) * 6 * s; g.fillStyle = PCOL[i]; g.globalAlpha = 0.9;  // une flèche qui pointe vers le sol
    g.beginPath(); g.moveTo(x, cy + 14 * s); g.lineTo(x - 11 * s, cy); g.lineTo(x + 11 * s, cy); g.closePath(); g.fill();
    g.restore();
  }
}
// un perso hors de l'écran : une bulle au bord, avec son portrait et une flèche vers lui (plus petite quand il est loin)
function drawOffscreen(g, S, V, P, s, W, H, t, opt) {
  const base = H / 1080;
  for (const F of S.fs) {
    if (F.out || F.dead) continue;
    const C = CHARS[F.ci], [x, y] = P(F.x, F.y - C.h * 0.5), m = 10 * base;
    if (x > -C.r * s && x < W + C.r * s && y > -C.h * 0.5 * s && y < H + C.h * 0.5 * s) continue;
    const far = Math.hypot(Math.max(0, -x, x - W), Math.max(0, -y, y - H)) / base, r = clamp(58 - far * 0.04, 34, 58) * base;
    const bx = clamp(x, r + m, W - r - m), by = clamp(y, r + m, H - r - m), a = Math.atan2(y - by, x - bx);
    g.save();
    g.fillStyle = PCOL[F.port]; g.beginPath();  // la pointe vers le perso
    g.moveTo(bx + Math.cos(a) * r * 1.45, by + Math.sin(a) * r * 1.45); g.lineTo(bx + Math.cos(a + 0.55) * r * 0.9, by + Math.sin(a + 0.55) * r * 0.9); g.lineTo(bx + Math.cos(a - 0.55) * r * 0.9, by + Math.sin(a - 0.55) * r * 0.9); g.closePath(); g.fill();
    g.beginPath(); g.arc(bx, by, r, 0, 7); g.fillStyle = 'rgba(14,8,28,0.92)'; g.fill(); g.lineWidth = 4 * base; g.strokeStyle = PCOL[F.port]; g.stroke();
    g.beginPath(); g.arc(bx, by, r - 3 * base, 0, 7); g.clip();
    const pose = poseFor(F, C, S.f), sc = r * 1.5 / C.h;  // le perso entier, dans sa pose du moment
    drawChar(g, F.ci, opt.pal[F.port] || 0, pose, bx, by + C.h * sc * 0.48, sc, F.face, t, { cape: {}, cape2: {}, hair: {}, wind: [0, 0] }, RIMC[F.port]);
    g.restore();
    g.save(); g.font = `bold ${Math.round(16 * base)}px Arial Black, Arial, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#0a0612';
    const tx = Math.floor(F.dmg) + '%', ty = by + r + 18 * base > H - m ? by - r - 8 * base : by + r + 18 * base;
    g.strokeText(tx, bx, ty); g.fillStyle = dmgColor(F.dmg); g.fillText(tx, bx, ty); g.restore();
  }
}
// les pourcentages en bas : image du perso, nom, pourcentage qui rougit, vies
function dmgColor(d) { const k = clamp(d / 160, 0, 1); return k < 0.33 ? mix('#ffffff', '#ffe27a', k / 0.33) : k < 0.66 ? mix('#ffe27a', '#ff6a2a', (k - 0.33) / 0.33) : mix('#ff6a2a', '#b0101e', (k - 0.66) / 0.34); }
function drawHud(g, S, V, W, H, opt, t) {
  const n = S.fs.length, pw = Math.min(300, W / (n + 0.5)), ph = Math.min(110, H * 0.13), y0 = H - ph - Math.max(8, H * 0.015);
  for (let i = 0; i < n; i++) { const c = V.combo[i]; if (!c || c.life <= 0) continue; c.life--;
    const x0 = W / 2 + (i - (n - 1) / 2) * pw * 1.05, a = Math.min(1, c.life / 25), pop = 1 + Math.max(0, c.life - 88) / 12 * 0.3, sz = ph * 0.3 * pop;
    g.save(); g.globalAlpha = a; g.translate(x0 - pw * 0.08, y0 - ph * 0.16); g.rotate(-0.05); g.textAlign = 'center'; g.lineJoin = 'round';
    g.font = `italic 900 ${Math.round(sz)}px Arial Black, Arial, sans-serif`; g.lineWidth = sz * 0.16; g.strokeStyle = '#0a0612'; g.fillStyle = PCOL[i];
    const s1 = c.n + ' ' + opt.t('COUPS'), x2 = g.measureText(s1).width / 2 + sz * 0.3; g.strokeText(s1, 0, 0); g.fillText(s1, 0, 0);
    g.font = `italic 800 ${Math.round(sz * 0.55)}px Arial Black, Arial, sans-serif`; g.lineWidth = sz * 0.1; g.fillStyle = '#ffffff'; g.textAlign = 'left'; const s2 = Math.round(c.d) + ' %'; g.strokeText(s2, x2, 0); g.fillText(s2, x2, 0);
    g.restore(); }
  for (let i = 0; i < n; i++) {
    const F = S.fs[i], C = CHARS[F.ci], x0 = W / 2 + (i - (n - 1) / 2) * pw * 1.05 - pw / 2;
    const sh = V.hud[i] ? (Math.random() - 0.5) * V.hud[i] * 0.8 : 0;
    g.save(); g.translate(x0 + sh, y0 + sh);
    const gr = g.createLinearGradient(0, 0, pw, 0); gr.addColorStop(0, PCOL[i] + 'cc'); gr.addColorStop(1, 'rgba(10,6,20,0.55)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(ph * 0.3, 0); g.lineTo(pw, 0); g.lineTo(pw - ph * 0.3, ph); g.lineTo(0, ph); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.stroke();
    // portrait : la tête du perso dans un rond
    const pr = ph * 0.42, pcx = pr + 10, pcy = ph * 0.48;
    g.save(); g.beginPath(); g.arc(pcx, pcy, pr, 0, 7); g.fillStyle = '#140c22'; g.fill(); g.clip();
    const R = rigOf(C), pose = P({ y: 6, t: 8 }), j = fk(R, pose), sc = pr * 1.9 / (R.head * 2.4 + R.torso * 0.5);
    g.fillStyle = mix(RIMC[i], '#140c22', 0.55); g.fillRect(pcx - pr, pcy - pr, pr * 2, pr * 2);
    drawChar(g, F.ci, opt.pal[i] || 0, pose, pcx - j.hd[0] * sc, pcy - j.hd[1] * sc + pr * 0.25, sc, 1, 0, { cape: {}, cape2: {}, hair: {}, wind: [0, 0] }, RIMC[i]);
    g.restore();
    g.strokeStyle = PCOL[i]; g.lineWidth = 3; g.beginPath(); g.arc(pcx, pcy, pr, 0, 7); g.stroke();
    g.font = `bold ${Math.round(ph * 0.17)}px Arial Black, Arial, sans-serif`; g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.fillText((opt.names && opt.names[i] ? opt.names[i] + ' · ' : '') + C.nom.toUpperCase(), pr * 2 + 20, ph * 0.26);
    if (F.out) { g.font = `bold ${Math.round(ph * 0.34)}px Arial Black, Arial, sans-serif`; g.fillStyle = '#8a8098'; g.fillText(opt.t('ÉLIMINÉ'), pr * 2 + 20, ph * 0.68); }
    else if (S.mode === 'endu') { const hp = Math.max(0, Math.ceil(ENDU_HP - F.dmg)), k = hp / ENDU_HP, fs = Math.round(ph * 0.46), col = k > 0.5 ? '#9aff8a' : k > 0.25 ? '#ffd24a' : '#ff5a4a', x = pr * 2 + 20;
      g.font = `italic bold ${fs}px Arial Black, Impact, sans-serif`; g.lineWidth = 6; g.strokeStyle = '#0a0612'; g.strokeText(hp, x, ph * 0.76); g.fillStyle = col; g.fillText(hp, x, ph * 0.76);
      const nw = g.measureText(hp).width; g.font = `bold ${Math.round(ph * 0.16)}px Arial Black, Arial, sans-serif`; g.lineWidth = 4; g.strokeText(opt.t('PV'), x + nw + 6, ph * 0.76); g.fillText(opt.t('PV'), x + nw + 6, ph * 0.76);
      const bw = pw - x - ph * 0.45, by = ph * 0.33; g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x, by, bw, 7); g.fillStyle = col; g.fillRect(x, by, bw * k, 7); g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 1; g.strokeRect(x, by, bw, 7); }
    else { const txt = Math.floor(F.dmg) + '%', bk = V.big ? (V.big[i] || 0) / 40 : 0, fs = Math.round(ph * 0.5 * (1 + bk * 0.35)), jx = bk ? (Math.random() - 0.5) * bk * 14 : 0, jy = bk ? (Math.random() - 0.5) * bk * 10 : 0;
      g.font = `italic bold ${fs}px Arial Black, Impact, sans-serif`; g.lineWidth = 6; g.strokeStyle = '#0a0612'; g.strokeText(txt, pr * 2 + 20 + jx, ph * 0.74 + jy); g.fillStyle = bk > 0.05 ? mix(dmgColor(F.dmg), '#ff2a1a', Math.min(1, bk * 1.6)) : dmgColor(F.dmg); g.fillText(txt, pr * 2 + 20 + jx, ph * 0.74 + jy); }
    if (S.mode === 'temps') { const sc = F.st.kos - F.st.falls, s = (sc > 0 ? '+' : '') + sc; g.font = `italic bold ${Math.round(ph * 0.3)}px Arial Black, Impact, sans-serif`; g.textAlign = 'right'; g.lineWidth = 5; g.strokeStyle = '#0a0612';
      g.strokeText(s, pw - ph * 0.42, ph * 0.74); g.fillStyle = sc > 0 ? '#9aff8a' : sc < 0 ? '#ff8a7a' : '#ffffff'; g.fillText(s, pw - ph * 0.42, ph * 0.74); g.textAlign = 'left'; }
    if (C.gauge) { const G = C.gauge(F), x = pr * 2 + 20, bw = pw - x - ph * 0.45, by = S.mode === 'endu' ? ph * 0.94 : ph * 0.33, pul = G.full ? 0.75 + Math.sin(t * 0.3) * 0.25 : 1;
      g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x, by, bw, 8); g.globalAlpha = pul; g.fillStyle = G.col; g.fillRect(x, by, bw * clamp(G.k, 0, 1), 8); g.globalAlpha = 1;
      g.strokeStyle = G.full ? '#ffffff' : 'rgba(255,255,255,0.4)'; g.lineWidth = G.full ? 2 : 1; g.strokeRect(x, by, bw, 8); }
    if (S.mode !== 'temps') for (let k = 0; k < F.stocks; k++) { g.beginPath(); g.arc(pr * 2 + 26 + k * 18, ph * 0.9, 6, 0, 7); g.fillStyle = PCOL[i]; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); }
    g.restore();
  }
  // le chrono (au temps) : en haut au milieu, rouge et plus gros les 10 dernières secondes
  if (S.mode === 'temps' && S.over === -1) { const s = Math.ceil(S.tl / 60), end = s <= 10, fs = Math.round(H * (end ? 0.075 : 0.05)), tt = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    g.save(); g.font = `italic 900 ${fs}px Arial Black, Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round'; g.lineWidth = fs * 0.14; g.strokeStyle = '#0a0612'; g.strokeText(tt, W / 2, H * 0.03);
    g.fillStyle = end ? (S.tl % 60 < 30 ? '#ff4a3a' : '#ffd24a') : '#ffffff'; g.fillText(tt, W / 2, H * 0.03); g.restore(); }
  // mort subite : écrit sous le compte à rebours
  if (S.mode === 'ms' && S.go > 0) { const fs = Math.round(H * 0.06); g.save(); g.font = `italic 900 ${fs}px Arial Black, Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = fs * 0.14; g.strokeStyle = '#0a0612'; g.strokeText(opt.t('MORT SUBITE'), W / 2, H * 0.6); g.fillStyle = '#ff5a4a'; g.fillText(opt.t('MORT SUBITE'), W / 2, H * 0.6); g.restore(); }
  // le compte à rebours, puis « FRACAS ! »
  let big = null;
  if (S.go > 0) big = S.go > 110 ? '3' : S.go > 70 ? '2' : S.go > 30 ? '1' : 'FRACAS !';
  else if (S.f < 190 && !opt.boxes && !opt.train) big = 'FRACAS !';
  if (V.text) big = V.text.s;
  if (big) big = opt.t(big);
  if (big) { const k = S.go > 0 ? ((S.go - 1) % 40) / 40 : 0.5, fs = Math.round(H * (big.length > 2 ? 0.14 : 0.22) * (1 + k * 0.25)); g.save(); g.font = `italic 900 ${fs}px Arial Black, Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = fs * 0.09; g.strokeStyle = '#0a0612'; g.strokeText(big, W / 2, H * 0.42); const gr = g.createLinearGradient(0, H * 0.42 - fs / 2, 0, H * 0.42 + fs / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#ffe27a'); gr.addColorStop(1, '#ff7a2a'); g.fillStyle = gr; g.fillText(big, W / 2, H * 0.42); g.restore(); }
  if (opt.pause) {
    g.save(); g.fillStyle = 'rgba(8,4,16,0.6)'; g.fillRect(0, 0, W, H);
    const by = H * 0.36, bh = H * 0.2, sk = H * 0.04;  // la bande en biais
    g.fillStyle = 'rgba(14,8,28,0.92)'; g.beginPath(); g.moveTo(0, by + sk); g.lineTo(W, by - sk); g.lineTo(W, by + bh - sk); g.lineTo(0, by + bh + sk); g.closePath(); g.fill();
    g.fillStyle = '#ff8a2a'; g.fillRect(0, by + bh + sk - 3, W, 3);
    const fs = Math.round(H * 0.1); g.font = `italic 900 ${fs}px Arial Black, Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const ty = by + bh * 0.42; g.lineWidth = fs * 0.09; g.strokeStyle = '#0a0612'; g.strokeText(opt.t('PAUSE'), W / 2, ty);
    const gr = g.createLinearGradient(0, ty - fs / 2, 0, ty + fs / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#ffe27a'); gr.addColorStop(1, '#ff7a2a'); g.fillStyle = gr; g.fillText(opt.t('PAUSE'), W / 2, ty);
    const hs = Math.round(H * 0.026); g.font = `bold ${hs}px Arial, sans-serif`; g.fillStyle = '#e8e0f8'; g.fillText(opt.t('Start ou Échap : reprendre · B ou G : quitter la partie'), W / 2, by + bh * 0.8);
    g.restore(); }
  if (opt.net) { g.save(); g.font = `bold ${Math.round(H * 0.02)}px Arial, sans-serif`; g.textAlign = 'right'; g.fillStyle = opt.net.col || '#9fe8ff'; g.fillText(opt.net.txt, W - 14, 24); g.restore(); }
}
