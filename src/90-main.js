// Le point d'entrée du plugin : la toile, la boucle à 60 images par seconde, la souris, la sauvegarde, l'écran « En ligne ».
const CSS = `
.frWrap{position:fixed;inset:0;background:#07040e;overflow:hidden;user-select:none}
.frWrap canvas{position:absolute;inset:0;width:100%;height:100%;display:block;outline:none;cursor:default}
.frNet{position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);width:min(620px,92%);display:flex;flex-direction:column;gap:14px;align-items:stretch;font:600 17px "Segoe UI",Arial,sans-serif;color:#fff}
.frNet[hidden]{display:none}
.frNet .row{display:flex;gap:10px}
.frNet button{flex:1;padding:16px 18px;border:0;border-radius:0;clip-path:polygon(14px 0,100% 0,calc(100% - 14px) 100%,0 100%);background:#ffffff;color:#0b0b14;font:900 22px "Segoe UI Black","Arial Black",sans-serif;cursor:pointer;box-shadow:inset 10px 0 0 #2ee08a}
.frNet button.sec{background:rgba(12,12,22,.9);color:#fff;box-shadow:none}
.frNet button:hover,.frNet button:focus-visible{background:#2ee08a;color:#0b0b14;outline:none}
.frNet input{flex:1;padding:12px 14px;border:0;border-bottom:4px solid #2ee08a;border-radius:0;background:rgba(12,12,22,.92);color:#fff;font:900 26px "Consolas",monospace;letter-spacing:8px;text-transform:uppercase;text-align:center}
.frNet .msg{min-height:52px;padding:12px 14px;background:rgba(12,12,22,.88);border-left:6px solid #2ee08a;line-height:1.4}
.frNet .or{text-align:center;color:#c8bcd8}
`;
function scrOnline(A, g, ev) {
  for (const e of ev) if (e.k === 'back') { sfx('back'); A.netLeave(); A.netUI(false); go(A, 'main'); return; }
  menuBack(A, g, A.W, A.H, 3, 0.55);
  A.ui(g);
  header(A, g, A.tr('EN LIGNE'), A.tr('Salon à deux'));
  wrapTxt(g, A.tr("Un ami crée un salon et te donne son code ; tu l'écris ici. Dans le salon, vous changez de perso et relancez autant que vous voulez, jusqu'à ce que l'un de vous le quitte. Les deux PC se parlent en direct : la partie ne passe pas par le serveur."), 90, 210, 1740, 40, 30, '#e8e6f0');
  A.hint = [['B', 'Retour', 'Échap']];
}
const SAVE0 = () => ({ v: 1, games: 0, wins: 0, cpuWins: 0, cpuBest: 0, netWins: 0, kos: 0, ledges: 0, bestCombo: 0, byChar: {}, stages: [], ach: [], last: [0, 2], set: { mus: 0.5, sfx: 0.8, hq: true, auto: true, tapj: true, shake: true, rumble: true, dz: 0.22 }, keys: null, pad: null });

export default async function (ctx) {
  const view = ctx.view || document.body;
  if (!ctx.host) { view.textContent = "Ce plugin doit être approuvé par NeoDex pour s'ouvrir."; return; }
  const tr = ctx.t || (s => s), host = ctx.host, folder = ctx.folder;
  host.addStyle(CSS);
  view.innerHTML = `<div class="frWrap"><canvas id="frCv" tabindex="0" aria-label="Fracas"></canvas>
    <div class="frNet" id="frNet" hidden>
      <div class="row"><button id="frHost">${tr('Créer un salon')}</button></div>
      <div class="or">${tr('ou')}</div>
      <div class="row"><input id="frCode" maxlength="8" placeholder="${tr('CODE')}" autocomplete="off" spellcheck="false"><button id="frJoin">${tr('Rejoindre')}</button></div>
      <div class="msg" id="frMsg">${tr('Choisis : créer un salon ou rejoindre celui d\'un ami.')}</div>
      <div class="row"><button class="sec" id="frBack">${tr('Retour')}</button></div>
    </div></div>`;
  const $ = id => view.querySelector('#' + id), cv = $('frCv'), g = cv.getContext('2d');
  let save = SAVE0();
  // 'local-save' : succès, records, réglages, statistiques (jamais envoyé) ; 'profils' : seulement ce qui doit suivre le joueur d'un PC à l'autre
  // (léger, et écrit seulement quand un profil change vraiment : la synchro de NeoDex ne repart pas après chaque partie)
  let old = false;
  try { let d = await folder.read('local-save'); if (!d) { d = await folder.read('save'); old = !!d; } if (d && d.v === 1) save = Object.assign(SAVE0(), d, { set: Object.assign(SAVE0().set, d.set || {}) }); } catch {}
  const profIds = () => (save.profs || []).forEach(P => { P.id = P.id || Math.random().toString(36).slice(2, 10); });
  const profDoc = () => JSON.stringify((save.profs || []).map(P => ({ id: P.id, n: P.n, kb: P.kb, pad: P.pad, main: P.main })));
  const profPull = async () => { try { const d = await folder.read('profils'); if (!d || !Array.isArray(d.list)) return;
    const mine = new Map((save.profs || []).map(P => [P.id, P]));  // les statistiques restent celles de ce PC
    save.profs = d.list.slice(0, PROF_MAX).map(q => Object.assign(mine.get(q.id) || profNew(q.n), { id: String(q.id), n: String(q.n || '').slice(0, 12), kb: q.kb || null, pad: q.pad || null, main: q.main || null })); lastProf = profDoc(); } catch {} };
  profIds(); let lastProf = ''; await profPull();
  let saveT = 0; const persist = () => { clearTimeout(saveT); saveT = setTimeout(() => { folder.write('local-save', save).catch(() => {}); profIds(); const pd = profDoc(); if (pd !== lastProf) { lastProf = pd; folder.write('profils', { v: 1, list: JSON.parse(pd) }).catch(() => {}); } }, 400); };
  if (old) { persist(); setTimeout(() => { try { folder.remove('save').catch(() => {}); } catch {} }, 1500); }  // l'ancienne sauvegarde (avant 1.x) : reprise une fois puis effacée pour ne pas partir en synchro
  ctx.onOpen?.(() => { profPull(); A.netInvite?.(); });
  AU.vol.mus = save.set.mus; AU.vol.sfx = save.set.sfx; applyControls(save);
  const A = newApp({ save, persist, tr, W: 0, H: 0, u: 1, ox: 0, oy: 0,
    unlock: id => { ctx.games?.unlock(id).catch(() => {}); },
    record: (id, v) => { if (Number.isFinite(+v) && v > 0) ctx.games?.record(id, +v).catch(() => {}); } });
  // la toile suit la taille de la fenêtre ; en « haute qualité », elle suit aussi la finesse de l'écran ;
  // en « automatique », elle part en haute qualité et baisse sa finesse (autoK) si les images mettent trop de temps à se dessiner
  A.autoK = 1; A.ft = 0; A.ftN = 0;
  A.resize = () => {
    const r = cv.getBoundingClientRect(), d = save.set.auto !== false ? Math.min(1.5, devicePixelRatio || 1) * A.autoK : save.set.hq ? Math.min(1.5, devicePixelRatio || 1) : Math.min(1, devicePixelRatio || 1);
    const W = Math.max(320, Math.round(r.width * d)), H = Math.max(180, Math.round(r.height * d));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    A.W = W; A.H = H; A.u = Math.min(W / UI_W, H / UI_H); A.ox = (W - UI_W * A.u) / 2; A.oy = (H - UI_H * A.u) / 2;
  };
  A.ui = g => g.setTransform(A.u, 0, 0, A.u, A.ox, A.oy);
  A.fullscreen = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else view.querySelector('.frWrap').requestFullscreen?.().catch(() => {}); };
  new ResizeObserver(() => A.resize()).observe(cv); A.resize();
  // l'écran « En ligne » : boutons et champ du code, par-dessus la toile
  const netBox = $('frNet');
  A.netUI = on => { netBox.hidden = !on; if (on) setTimeout(() => $('frHost').focus(), 50); };
  A.netUIUpdate = () => { $('frMsg').textContent = A.net.msg; };
  netAttach(A, ctx); setTimeout(() => A.netInvite(), 300);  // ouvert par une invitation d'un ami
  $('frHost').onclick = () => { sfx('ok'); A.netHost(); };
  $('frJoin').onclick = () => { sfx('ok'); A.netJoin($('frCode').value); };
  $('frCode').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') $('frJoin').click(); if (e.key === 'Escape') $('frBack').click(); };
  $('frBack').onclick = () => { sfx('back'); A.netLeave(); A.netUI(false); go(A, 'main'); };
  // la souris : survol et clic sur les zones des menus
  const toUI = e => { const r = cv.getBoundingClientRect(), k = cv.width / r.width; return [((e.clientX - r.left) * k - A.ox) / A.u, ((e.clientY - r.top) * k - A.oy) / A.u]; };
  const hitAt = (x, y) => { for (let i = A.hits.length - 1; i >= 0; i--) { const h = A.hits[i]; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h; } return null; };
  cv.addEventListener('pointermove', e => { const h = hitAt(...toUI(e)); cv.style.cursor = h ? 'pointer' : 'default'; if (h && h.hov) h.hov(); });
  cv.addEventListener('pointerdown', e => { auInit(); AU.ac && AU.ac.resume(); cv.focus(); if (e.button !== 0) return; const h = hitAt(...toUI(e)); if (h) h.fn(); });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  const detach = inputAttach(window);
  window.addEventListener('keydown', () => { auInit(); AU.ac && AU.ac.state === 'suspended' && AU.ac.resume(); }, { once: true });
  // la boucle : la logique avance par pas fixes de 1/60 s, le dessin une fois par image de l'écran
  const STEP = 1000 / 60, screens = { title: scrTitle, main: scrMain, select: scrSelect, stage: scrStage, results: scrResults, trophees: scrTrophees, commandes: scrCommandes, profils: scrProfils, coups: scrCoups, reglages: scrReglages, online: scrOnline };
  let acc = 0, last = performance.now(), wasOn = true;
  const runFrame = now => {
    acc += clamp(now - last, 0, 250); last = Math.max(last, now);
    const on = document.visibilityState === 'visible' && (document.body.classList.contains('on') || !A.seenVis);
    if (!on) { if (wasOn && A.scr === 'play' && A.mode !== 'net') A.pause = true; if (wasOn && AU.ac) AU.ac.suspend().catch(() => {}); wasOn = false; if (A.scr === 'play' && A.mode === 'net') while (acc >= STEP) { playLogic(A); acc -= STEP; } else acc = 0; return; }
    if (!wasOn) { wasOn = true; AU.ac && AU.ac.resume().catch(() => {}); }
    // une image de jeu par image d'écran à 60 Hz même si l'écran a un peu d'avance (sinon : une image sautée puis deux d'un coup,
    // ce qui se sent comme un retard) ; le rythme reste exact car on retire toujours STEP
    let n = 0; while (acc >= STEP * 0.8 && n < 5) { acc -= STEP; n++; }
    if (acc > STEP * 5) acc = 0;
    if (!n) return;
    const t0 = performance.now(); padWatch(A); const ev0 = menuEvents(), ev = A.scr !== 'play' && A.k < 8 ? [] : ev0;  // juste après un changement d'écran, on n'écoute pas encore : un appui ne saute pas deux écrans
    A.hits = [];
    const scr0 = A.scr;
    if (A.scr === 'play') { playInput(A, ev); for (let i = 0; i < n && A.scr === 'play'; i++) playLogic(A); if (A.scr === 'play') playDraw(A, g); }
    // l'appui qui vient de quitter la partie (« Quitter le tutoriel ») ne doit pas aussi valider le menu où l'on arrive (il relançait le tutoriel)
    if (A.scr !== 'play') { A.t++; A.k++; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#07040e'; g.fillRect(0, 0, A.W, A.H); (screens[A.scr] || scrMain)(A, g, scr0 === 'play' ? [] : ev); }
    A.netSync();
    A.ui(g); drawHints(A, g); drawToasts(A, g);
    if (A.fade > 0) {  // le changement d'écran : un volet sombre en biais glisse vers la droite et découvre le nouvel écran
      g.setTransform(1, 0, 0, 1, 0, 0); const W = A.W, H = A.H, sk = H * 0.35, e = 1 - A.fade, x0 = -sk + (1 - (1 - e) * (1 - e)) * (W + sk * 2);
      g.fillStyle = '#07040e'; g.beginPath(); g.moveTo(x0 + sk, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(x0, H); g.closePath(); g.fill();
      g.strokeStyle = '#ff8a3a'; g.lineWidth = Math.max(3, H * 0.006); g.beginPath(); g.moveTo(x0 + sk, 0); g.lineTo(x0, H); g.stroke();
      A.fade = Math.max(0, A.fade - 0.07);
    }
    // le temps de calcul et de dessin de l'image, lissé ; toutes les 2 s de partie, la qualité automatique s'ajuste
    A.ft = A.ft * 0.95 + (performance.now() - t0) * 0.05;
    if (save.set.auto !== false && A.scr === 'play' && ++A.ftN % 120 === 0) {
      const k = A.ft > 11 ? Math.max(0.55, A.autoK - 0.15) : A.ft < 5 ? Math.min(1, A.autoK + 0.15) : A.autoK;
      if (k !== A.autoK) { A.autoK = k; A.resize(); } }
  };
  // NeoDex dit à la vue si elle est affichée (classe « on ») ; tant qu'il n'a rien dit, on considère qu'elle l'est
  new MutationObserver(() => { A.seenVis = true; }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const frame = now => { requestAnimationFrame(frame); runFrame(now); };
  requestAnimationFrame(frame);
  // pour les essais automatiques (test-neodex.js)
  cv.__fr = { A, runFrame, poseAt, poseFor, winPose, hurtCaps, P, ff: n => { for (let i = 0; i < n && A.scr === 'play'; i++) playLogic(A); }, drawChar, drawLogo, idlePose, rigOf, fk, SKINS, menuBack, CHARS, STAGES, newMatch, step, cpuInput, SUCCES, IN, go, startMatch, resetSlots, netPlayNew, netPlayTick, netPlayRecv, netPacket, stateHash, clone };
  void detach;
}
