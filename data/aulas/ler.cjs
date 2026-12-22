// Lê os textos das aulas (1-*.txt, 2-*.txt, 3-*.txt) e as partidas-modelo (partidas.json).
const fs = require('fs'), path = require('path');
const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'partidas.json'), 'utf8')), O = {};
for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith('.txt')).sort()) {
  let c = null, id = '', g = null, nota = null;
  const seq = de => { if (de[0] !== '#') return { de }; const m = de.match(/^#(\d+)([wb])$/), n = (m[1] - 1) * 2 + (m[2] === 'b' ? 1 : 0), L = g.mv.split(' '); return { de: L.slice(0, n - 1).join(' '), pre: L[n - 1] }; };
  for (const l of fs.readFileSync(path.join(__dirname, f), 'utf8').split(/\r?\n/)) {
    if (!l.trim() || l[0] === '#') continue;
    if (l[0] === '@') { id = l.slice(1).trim(); g = G[id]; c = O[id] = { t: [], i: [], m: [] }; nota = null; continue; }
    const p = l.slice(2).split(' | ').map(s => s.trim()), k = l.slice(0, 2);
    if (k === 'P ') { const no = {}; for (const x of p[5].split(/; (?=\S+ = )/)) { const i = x.indexOf(' = '); if (i < 0) throw Error(id + ' ' + p[0] + ': ' + x); no[x.slice(0, i).trim()] = x.slice(i + 3); } c.t.push({ k: 'P', t: p[0], ...seq(p[1]), sol: p[2], q: p[3], d: p[4], no, i: p[6] }); }
    else if (k === 'Q ') c.t.push({ k: 'Q', t: p[0], de: seq(p[1]).de, q: p[2], o: p[3].split('; '), w: p[4] });
    else if (k === 'I ') c.i.push({ t: p[0], mv: l.slice(2 + l.slice(2).indexOf(' | ') + 3) });
    else if (k === 'M ') { const [a, b] = g.who.split(' · ')[0].split(' x '), s = x => x.split(' ').pop(); nota = {}; const r = g.who.endsWith('0-1') ? 'b' : 'w';
      c.m.push({ t: s(a) + ' x ' + s(b), who: g.who, side: r, tx: l.slice(2), g: g.mv.split(' '), nota }); }
    else { const m = l.match(/^(\d+)([wb])(\*?)\s*(.*)$/); if (!m || !nota) throw Error(id + ': ' + l); nota[(m[1] - 1) * 2 + (m[2] === 'b' ? 1 : 0)] = { key: m[3] ? 1 : 0, c: m[4] }; }
  }
}
for (const id in O) for (const m of O[id].m) m.mv = m.g.map((s, i) => { const n = m.nota[i]; return s + (n && n.key ? '^' : '') + (n && n.c ? ' {' + n.c + '}' : ''); }).join(' ');
module.exports = O;
