// liste les textes français affichés (passés à tr()/t() ou rangés dans les listes du jeu) et ceux qui manquent dans locales/en.json
//   node tools/i18n.js        (avec --all : tous les textes)
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', 'src');
const code = fs.readdirSync(SRC).sort().map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
const keys = new Set();
// les appels directs : tr('…'), A.tr("…"), opt.t('…')
for (const m of code.matchAll(/\b(?:tr|t)\(\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*\)/g)) keys.add(vm.runInNewContext(m[1]));
// les listes : succès, menu, arènes, persos, commandes, conseils, tableaux
const grab = re => { const m = code.match(re); return m ? vm.runInNewContext('(' + m[1] + ')') : null; };
for (const [, n, d] of grab(/const SUCCES = (\[[\s\S]*?\n\]);/)) { keys.add(n); keys.add(d); }
for (const [, l, d] of grab(/const MAIN = (\[[\s\S]*?\n\]);/)) { keys.add(l); keys.add(d); }
for (const v of Object.values(grab(/const STAGE_INFO = (\{[\s\S]*?\});/))) keys.add(v);
const sev = grab(/const STAGE_EVENT = (\{[\s\S]*?\});/); if (sev) for (const v of Object.values(sev)) keys.add(v);
for (const m of code.matchAll(/\bnom: (['"])(.*?)\1/g)) if (/ /.test(m[2])) keys.add(m[2]);   // noms des arènes
for (const m of code.matchAll(/\b(?:titre|genre): ("[^"]*"|'[^']*')/g)) keys.add(vm.runInNewContext(m[1]));
const cols = grab(/const cols = (\[[\s\S]*?\]\]\]\s*\]);/); if (cols) for (const [ti, rows] of cols) { keys.add(ti); for (const [a, b] of rows) { keys.add(a); keys.add(b); } }
const rowsM = grab(/const MOVE_ROWS = (\[[\s\S]*?\n\]);/); if (rowsM) for (const [, n, i] of rowsM) { keys.add(n); keys.add(i); }
const spec = grab(/const SPEC_INFO = (\{[\s\S]*?\n\});/); if (spec) for (const c of Object.values(spec)) for (const [n, d] of Object.values(c)) { keys.add(n); keys.add(d); }
const ctrl = grab(/const CTRL_ROWS = (\{[\s\S]*?\n\});/); if (ctrl) for (const l of Object.values(ctrl)) for (const [, n] of l) keys.add(n);
const ccols = grab(/const CTRL_COLS = (\[.*?\]);/); if (ccols) for (const [, n] of ccols) keys.add(n);
for (const n of ['Croix ↑', 'Croix ↓', 'Croix ←', 'Croix →', 'Espace', 'Maj gauche', 'Maj droite', 'Ctrl gauche', 'Ctrl droite', 'Échap', 'Retour arrière', 'Entrée', 'Entrée (pavé)']) keys.add(n);
const intro = grab(/const INTRO_LINES = (\{[\s\S]*?\n\});/); if (intro) for (const v of Object.values(intro)) keys.add(v);
for (const n of ['MODE_NAME', 'MODE_INFO']) { const o = grab(new RegExp('const ' + n + ' = (\{[^\n]*\});')); if (o) for (const v of Object.values(o)) keys.add(v); }
['Minutes', 'FIN !', 'TEMPS !', 'PV'].forEach(k => keys.add(k));
const tips = grab(/const tips = (\[[\s\S]*?\]);/); if (tips) tips.forEach(s => keys.add(s));
for (const m of code.matchAll(/\[\s*(['"])([^'"]+?)\1\s*,\s*(?:F =>|C\.stat|sv\.|\(\) =>)/g)) keys.add(m[2]);   // lignes des tableaux
// la barre des touches : [bouton, texte, touche du clavier]
for (const m of code.matchAll(/\[\s*'(?:A|B|X|Y|L|R|N|◀▶|▲▼)'\s*,\s*('(?:[^'\\]|\\.)*')(?:\s*,\s*('(?:[^'\\]|\\.)*'))?\s*\]/g)) { keys.add(vm.runInNewContext(m[1])); if (m[2]) keys.add(vm.runInNewContext(m[2])); }
// le tutoriel : titres, conseils, objectifs, menu de pause
const tuto = grab(/const TUTO = (\[[\s\S]*?\n\]);/); if (tuto) for (const L of tuto) { keys.add(L.t); keys.add(L.tip); for (const s of L.st) keys.add(s[0]); }
const tm = grab(/const TUTO_MENU = (\[.*?\]);/); if (tm) tm.forEach(s => keys.add(s));
for (const k of [...keys]) if (!/[a-zA-Zéèà]/.test(k) || /^(J\d|CPU|AMI)$/.test(k)) keys.delete(k);
const en = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'locales', 'en.json'), 'utf8'));
const all = process.argv.includes('--all'), miss = [...keys].filter(k => !(k in en)).sort();
const extra = Object.keys(en).filter(k => !keys.has(k));
console.log((all ? [...keys].sort() : miss).map(k => JSON.stringify(k)).join('\n'));
console.error(keys.size + ' textes, ' + miss.length + ' sans traduction' + (extra.length ? ', en trop : ' + extra.join(' | ') : ''));
