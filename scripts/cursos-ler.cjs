// Lê data/aberturas/*.txt (cursos de abertura escritos para o app) e devolve os cursos em memória.
// @id|título|lado|famílias do banco|matiz|peça da capa|nível|link oficial   M lances   > resumo   = ideia   W/B planos   L linha   T armadilha|lado
const fs = require('fs'), path = require('path');
function lances(s) {
  const mv = []; let m; const re = /\{([^}]*)\}|(\S+)/g;
  while ((m = re.exec(s))) { if (m[1] != null) { if (mv.length) mv[mv.length - 1].c = m[1].trim(); } else { const g = m[2].match(/^(.*?)([!?]{0,2})$/); mv.push(g[2] ? { s: g[1], g: g[2] } : { s: g[1] }); } }
  return mv;
}
module.exports = function ler(dir) {
  const C = []; let c = null, it = null;
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.txt')).sort()) for (const raw of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
    const l = raw.trim(); if (!l) continue; const k = l[0], r = l.slice(1).trim();
    if (it) { it.mv = lances(l); it = null; continue; }
    if (k === '@') { const [id, t, side, fam, hue, gl, lv, link] = r.split('|'); C.push(c = { id, t, side, fam: fam.split(';'), hue: +hue, gl, lv: +lv, link: link || '', W: [], B: [], L: [], T: [] }); }
    else if (k === '>') c.blurb = r; else if (k === '=') c.ideia = r; else if (/^M /.test(l)) c.m = r.split(' ');
    else if (/^[WB] /.test(l)) c[k] = r.split(';').map(x => x.trim()); else if (/^L /.test(l)) c.L.push(it = { t: r }); else if (/^T /.test(l)) { const [t, s] = r.split('|'); c.T.push(it = { t, side: s }); }
    else throw new Error(f + ': linha estranha: ' + l.slice(0, 80));
  }
  return C;
};
module.exports.lances = lances;
