// banc d'essai de l'ordinateur et de l'équilibrage : des parties ordinateur contre ordinateur, sans écran
//   node tools/cpubench.js [parties=200] [niveau=9] [niveau2=niveau]   (--miroir : le même perso des deux côtés, --evt : événements)
// affiche : durée moyenne, chutes toutes seules (sans avoir été touché), victoires par perso (taux), et les matchs les plus déséquilibrés
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const files = fs.readdirSync(SRC).filter(f => /^[1-4]\d-.*\.js$/.test(f) || /^5[0-9]-cpu/.test(f)).sort();
const X = vm.runInNewContext(files.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;({ newMatch, step, CHARS, STAGES, cpuInput });', { console, Math });
const args = process.argv.slice(2).filter(a => !a.startsWith('--')), mirror = process.argv.includes('--miroir'), evt = process.argv.includes('--evt') ? 1 : 0;
const N = +args[0] || 200, L1 = +args[1] || 9, L2 = +args[2] || L1, NC = X.CHARS.length;
let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const win = new Array(NC).fill(0), play = new Array(NC).fill(0), pair = {}, csd = new Array(NC).fill(0), cfall = new Array(NC).fill(0);
let frames = 0, sds = 0, falls = 0, timeouts = 0, lvWin = [0, 0];
const t0 = Date.now();
for (let n = 0; n < N; n++) {
  const a = Math.floor(rnd() * NC), b = mirror ? a : (a + 1 + Math.floor(rnd() * (NC - 1))) % NC, st = Math.floor(rnd() * X.STAGES.length);
  const sw = n % 2, ps = sw ? [{ ci: b, cpu: L2 }, { ci: a, cpu: L1 }] : [{ ci: a, cpu: L1 }, { ci: b, cpu: L2 }];
  const S = X.newMatch({ st, ps, stocks: 3, seed: n + 1, evt });
  let f = 0; for (; f < 60 * 60 * 6 && S.over === -1; f++) X.step(S, [X.cpuInput(S, 0), X.cpuInput(S, 1)]);
  frames += f; if (S.over === -1) { timeouts++; console.log(`sans fin : ${X.CHARS[ps[0].ci].id} contre ${X.CHARS[ps[1].ci].id}, arène ${X.STAGES[st].id}, graine ${n + 1}, vies ${S.fs.map(F => F.stocks)}, ${S.fs.map(F => F.act + ' ' + Math.round(F.x) + ',' + Math.round(F.y)).join(' | ')}`); continue; }
  for (const F of S.fs) { sds += F.st.sd; falls += F.st.falls; csd[F.ci] += F.st.sd; cfall[F.ci] += F.st.falls; }
  const w = S.over; if (w < 0) continue;
  const wl = S.fs[w].cpu === L1 ? 0 : 1; if (L1 !== L2) lvWin[wl]++;
  const wc = S.fs[w].ci, lc = S.fs[1 - w].ci;
  if (!mirror) { win[wc]++; play[wc]++; play[lc]++; const k = Math.min(wc, lc) + '-' + Math.max(wc, lc); pair[k] = pair[k] || [0, 0]; pair[k][wc < lc ? 0 : 1]++; }
}
console.log(`${N} parties niveau ${L1} contre ${L2}${mirror ? ' (miroir)' : ''}${evt ? ' (événements)' : ''} : ${(frames / N / 60).toFixed(0)} s en moyenne, ${timeouts} sans fin (6 min), chutes toutes seules ${sds} sur ${falls} (${(100 * sds / Math.max(1, falls)).toFixed(0)} %), ${((Date.now() - t0) / 1000).toFixed(0)} s de calcul`);
if (L1 !== L2) console.log(`victoires : niveau ${L1} ${lvWin[0]}, niveau ${L2} ${lvWin[1]}`);
if (!mirror) console.log('taux de victoire : ' + X.CHARS.map((C, i) => [C.id, play[i] ? win[i] / play[i] : 0, play[i]]).sort((p, q) => q[1] - p[1]).map(([id, r, p]) => { const i = X.CHARS.findIndex(C => C.id === id); return `${id} ${(r * 100).toFixed(0)} % (${p}, chutes seules ${csd[i]}/${cfall[i]})`; }).join(', '));
