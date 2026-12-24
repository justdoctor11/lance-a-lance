/* ============================================================
   Adotar uma abertura no repertório: as linhas do curso entram no treino,
   e as posições da abertura que ela substitui saem.
   ============================================================ */
const repAbGet = () => store.get('repAb', {});
const repAbOn = () => Object.entries(repAbGet()).filter(([, x]) => x.on).sort((a, b) => b[1].t - a[1].t);
const repAbK = () => Object.entries(repAbGet()).map(([k, x]) => k + x.t).join();
const repAdotada = id => !!(repAbGet()[id] || {}).on;
/* linhas do curso que começam na posição inicial, as principais primeiro; partidas-modelo, armadilhas e ideias criativas ficam de fora */
function repAbLinhas(c) {
  const fora = { modelo: 1, armadilhas: 1, criativas: 1, erros: 1, treinador: 1 }, p = { linhas: 0, pratica: 1, ideia: 3 }, H = c.ch.filter(h => !fora[h.id]).sort((a, b) => (p[a.id] ?? 2) - (p[b.id] ?? 2));
  return H.flatMap(h => h.it.filter(i => i.k === 'l' && !i.fen && i.side === c.side).map(i => i.mv.slice(0, REP_PLY).map(m => m.s)));
}
function repAdota(c, on) {
  const o = repAbGet(); o[c.id] = on ? { on: 1, t: Date.now(), c: c.side, n: c.title, L: repAbLinhas(c) } : { on: 0, t: Date.now() };
  store.set('repAb', o); cloudPrefsPush(); return repBuild();
}
/* posição -> lance adotado. A abertura adotada por último e a primeira linha dela mandam; onde duas linhas discordam, a segunda para */
let RAM = null, RAMK = '';
function repAbMapa() {
  const K = repAbK(); if (RAM && RAMK === K) return RAM; RAMK = K;
  const M = RAM = new Map(); for (const [id, x] of repAbOn()) for (const L of x.L) {
    const g = new Chess(), path = []; let prev = null; for (let i = 0; i < L.length; i++) {
      const fen = g.fen(), meu = g.turn() === x.c, k = x.c + '|' + posKey(fen); let m = null; if (meu && M.has(k) && M.get(k).san !== L[i]) break; try { m = g.move(L[i]); } catch (e) { m = null; } if (!m) break;
      if (meu && i && !M.has(k)) M.set(k, { key: k, c: x.c, fen, ply: i, path: path.slice(), last: prev, san: m.san, uci: m.from + m.to + (m.promotion || ''), id, nome: x.n }); path.push(m.san); prev = [m.from, m.to];
    }
  } return M;
}
function repAbMistura(cards) {
  const M = repAbMapa(); if (!M.size) return cards; const by = new Map(cards.map(x => [x.key, x]));
  const fica = cards.filter(x => {
    if (M.has(x.key)) return false; const g = new Chess(); for (const s of x.path) { if (g.turn() === x.c) { const a = M.get(x.c + '|' + posKey(g.fen())); if (a && a.san !== s) return false; } try { g.move(s); } catch (e) { return true; } } return true;
  });
  const novas = [...M.values()].sort((a, b) => a.ply - b.ply).map(a => { const y = by.get(a.key), mv = y ? y.mvs : [], t = mv.find(e => e.san === a.san) || { san: a.san, uci: a.uci, n: 0, pts: 0, an: 0, bad: 0, loss: 0 };
    return { key: a.key, c: a.c, fen: a.fen, ply: a.ply, path: a.path, last: a.last, n: y ? y.n : 0, mvs: mv, target: t, fix: null, ok: [a.san], op: y ? y.op : '', gid: y ? y.gid : '', ab: a.id, nome: a.nome }; });
  return { novas, fica };
}
const repAbBtn = c => { const on = repAdotada(c.id); return '<div class="ad-l"><button type="button" class="btn small' + (on ? '' : ' accent') + '" data-adota="' + c.id + '" aria-pressed="' + on + '">' + li(on ? 'x' : 'mais', 16, 2.2) + (on ? 'Tirar do repertório' : 'Colocar no repertório') + '</button><span class="muted">' + (on ? 'Está no seu repertório de ' + SIDE[c.side] + '. O treino cobra estas linhas.' : 'As linhas entram no treino e substituem a abertura que você joga hoje nessa posição.') + '</span></div>'; };
const repAbLista = () => { const L = repAbOn(); return L.length ? '<div class="ad-s"><span class="label">Aberturas adotadas</span>' + L.map(([id, x]) => '<button type="button" class="chip" data-abgo="' + id + '">' + esc(x.n) + ' · ' + SIDE[x.c] + '</button>').join('') + '</div>' : ''; };
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-adota]'); if (!b) return; const c = bibCourse(b.dataset.adota); if (!c) return; const on = !repAdotada(c.id);
  repAdota(c, on).then(() => { const n = REPT.cards.filter(x => x.ab === c.id).length; toast(on ? c.title + ' no repertório: ' + plN(n, 'posição para treinar', 'posições para treinar') : c.title + ' saiu do repertório'); widgetPush(); if (S.view === 'biblioteca') { const y = scrollY; bibCoursePage(); scrollTo(0, y); } });
});
