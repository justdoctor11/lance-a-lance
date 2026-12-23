// Capítulos aprofundados: @curso, C id | título | resumo, L título | lances {comentário}, Q e P como em data/aulas.
const fs = require('fs'), path = require('path'), O = {};
for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith('.txt')).sort()) {
  let c = null, h = null, base = '';
  for (const l of fs.readFileSync(path.join(__dirname, f), 'utf8').split(/\r?\n/)) {
    if (!l.trim()) continue; const k = l[0], p = l.slice(2).split(' | ').map(s => s.trim());
    if (k === '@') { c = O[l.slice(1).trim()] = []; base = ''; } else if (k === '=') base = l.slice(1).trim() + ' ';
    else if (k === 'C') c.push(h = { id: p[0], title: p[1], lead: p[2], it: [] });
    else if (k === 'L') h.it.push({ k, t: p[0], mv: p[1].replace(/^~ ?/, base) });
    else if (k === 'Q') h.it.push({ k, t: p[0], de: p[1].replace(/^~ ?/, base).trim(), q: p[2], o: p[3].split('; '), w: p[4] });
    else if (k === 'P') { const no = {}; for (const x of p[5].split(/; (?=\S+ = )/)) { const i = x.indexOf(' = '); no[x.slice(0, i)] = x.slice(i + 3); } h.it.push({ k, t: p[0], de: p[1].replace(/^~ ?/, base).trim(), sol: p[2], q: p[3], d: p[4], no, i: p[6] }); }
    else throw Error(f + ': ' + l.slice(0, 60));
  }
}
module.exports = O;
