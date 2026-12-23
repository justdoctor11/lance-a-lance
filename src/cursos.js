/* ---------- Cursos de abertura e enciclopédia ----------
   Os dados (data/aberturas.json, montado por scripts/cursos-gerar.cjs) ficam num arquivo solto, lido só quando a pessoa
   abre a Biblioteca ou tem revisão de abertura marcada. Cada curso é um curso comum da Biblioteca (mesma revisão, mesmo tocador). */
const ABR = { d: null, p: null, by: {}, rec: null, recK: '', q: '', f: 'todas', o: 'pop', eq: '', en: 40, sel: '' };
const abOn = id => String(id || '').startsWith('ab-');
function abLoad() {
  return ABR.p || (ABR.p = arteBuf(ARQ.aber).then(b => {
    const d = JSON.parse(new TextDecoder().decode(b)), base = id => ABR.by[id];
    for (const c of d.cursos) { c.builtin = 1; c.ab = 1; c.src = 'abertura'; c.sub = ABNIV[c.lv] + ' · de ' + SIDE[c.side]; ABR.by[c.id] = c; }
    // variantes com nome: entram como capítulo opcional do curso; as famílias sem curso ficam num curso só da enciclopédia
    const E = ABR.by['ab-enc'] = { id: 'ab-enc', title: 'Enciclopédia de aberturas', sub: 'Todas as linhas com nome', side: 'w', hue: 210, glyph: 'wq', builtin: 1, ab: 1, src: 'abertura', m: [], ch: [] }, V = {};
    d.enc.forEach((e, i) => { const mv = e[3].split(' '); e.id = 'v-' + strHash(e[3]).replace(':', ''); e.cur = e[6][0] || 'ab-enc';
      for (const c of e[6].length ? e[6].map(base) : [E]) (V[c.id] = V[c.id] || []).push({ id: e.id, k: 'l', title: e[6].length ? e[1].replace(/^[^:]+: /, '') : e[1], side: e[6].length ? c.side : mv.length % 2 ? 'w' : 'b', ask: 'all', n: e[4], w: e[5], mv: mv.map((s, j) => j === mv.length - 1 ? { s, c: e[1] + ' (' + e[0] + ').' + (e[4] >= 30 ? ' Na amostra: ' + e[4].toLocaleString('pt-BR') + ' partidas, ' + pct1(e[5]) + '% dos pontos para as brancas.' : '') } : { s }) }); });
    for (const id in V) ABR.by[id].ch.push({ id: 'variantes', opt: 1, title: 'Todas as variantes com nome', lead: 'Opcional: não conta para a conclusão do curso. Das mais jogadas para as mais raras.', it: V[id].sort((a, b) => b.n - a.n) });
    ABR.d = d; return d;
  }).catch(e => { ABR.p = null; throw e; }));
}
const ABNIV = { 1: 'Para começar', 2: 'Intermediário', 3: 'Avançado' };
const pct1 = x => (Math.round(x * 10) / 10).toLocaleString('pt-BR');
// quem tem revisão de abertura marcada precisa dos cursos para contar o que vence hoje
function abSeUsa() { if (ABR.d || ABR.p) return; const p = bprog(); if (Object.keys(p.c).some(abOn)) abLoad().then(() => { if (S.view !== 'biblioteca' || (S.bib && S.bib.pg !== 'play')) refreshShell(); }).catch(() => {}); }

/* ---------- desenho de uma posição (sem interação) ---------- */
function abMini(fen, flip) {
  let h = '', r = 0; for (const row of fen.split(' ')[0].split('/')) { let f = 0; for (const x of row) { if (x > '0' && x < '9') { f += +x; continue; } h += '<i class="pc ' + (x < 'a' ? 'w' : 'b') + x.toLowerCase() + '" style="left:' + (flip ? 7 - f : f) * 12.5 + '%;top:' + (flip ? 7 - r : r) * 12.5 + '%"></i>'; f++; } r++; }
  return '<span class="ab-mb" aria-hidden="true">' + h + '</span>';
}
const abBar = (w, side) => '<span class="ab-wb" title="Brancas ' + pct1(w) + '%, pretas ' + pct1(100 - w) + '%"><i style="width:' + w + '%"></i></span>';
const abScore = c => c.side === 'w' ? c.w : 100 - c.w;

/* ---------- as partidas do usuário em cada abertura ----------
   Vale também para ordem trocada: compara o conjunto de lances de cada lado até a posição do curso. */
function abRec() {
  const k = dataKey(); if (ABR.rec && ABR.recK === k) return ABR.rec;
  const R = {}, by = new Map(), key = (L, n) => L.slice(0, n).filter((_, i) => !(i % 2)).sort().join(' ') + '|' + L.slice(0, n).filter((_, i) => i % 2).sort().join(' ');
  for (const c of ABR.d.cursos) { const n = c.m.length; if (!by.has(n)) by.set(n, new Map()); const m = by.get(n), q = key(c.m, n); if (!m.has(q)) m.set(q, []); m.get(q).push(c.id); }
  for (const g of S.games) { const L = String(g.mv || '').split(' ', 14); for (const [n, m] of by) { if (L.length < n) continue; const ids = m.get(key(L, n)); if (!ids) continue; const v = rk(g) === 'W' ? 1 : rk(g) === 'D' ? .5 : 0; for (const id of ids) { const r = R[id] = R[id] || { w: [0, 0], b: [0, 0] }; r[g.c][0]++; r[g.c][1] += v; } } }
  ABR.recK = k; return (ABR.rec = R);
}
const abMeu = c => { const r = abRec()[c.id], x = r && r[c.side]; return x && x[0] >= 5 ? { n: x[0], s: x[1] / x[0] * 100 } : null; };
// o que estudar primeiro: aberturas que você joga muito e em que rende abaixo da média da amostra
function abSug() {
  return ABR.d.cursos.map(c => ({ c, r: abMeu(c) })).filter(x => x.r && x.r.n >= 5 && !(bstats(x.c).pct >= 1)).map(x => Object.assign(x, { p: Math.sqrt(x.r.n) * (12 + Math.max(0, abScore(x.c) - x.r.s)) * (1 + x.c.m.length / 12) })).sort((a, b) => b.p - a.p).slice(0, 4);
}

/* ---------- catálogo ---------- */
const abN = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ABF = [['todas', 'Todas'], ['w', 'De brancas'], ['b', 'De pretas'], ['gambito', 'Gambitos'], ['minhas', 'As que eu jogo'], ['curso', 'Em andamento']], ABO = [['pop', 'Mais jogadas'], ['win', 'Maior aproveitamento'], ['lv', 'Mais fáceis primeiro'], ['az', 'A a Z']];
function abLista() {
  const q = abN(ABR.q).split(/\s+/).filter(Boolean);
  let L = ABR.d.cursos.filter(c => ABR.f === 'w' || ABR.f === 'b' ? c.side === ABR.f : ABR.f === 'gambito' ? /gambito|contragambito/.test(abN(c.title + ' ' + c.blurb)) : ABR.f === 'minhas' ? !!abMeu(c) : ABR.f === 'curso' ? (s => s.done && s.pct < 1)(bstats(c)) : true);
  if (q.length) L = L.filter(c => { const t = abN(c.title + ' ' + c.blurb + ' ' + c.m.join(' ') + ' ' + c.ch.filter(h => !h.opt).map(h => h.it.map(i => i.title).join(' ')).join(' ')); return q.every(x => t.includes(x)); });
  const by = { pop: (a, b) => b.n - a.n, win: (a, b) => (b.n >= 300) - (a.n >= 300) || abScore(b) - abScore(a), lv: (a, b) => a.lv - b.lv || b.n - a.n, az: (a, b) => a.title.localeCompare(b.title, 'pt-BR') }[ABR.o];
  if (ABR.f === 'minhas') return L.sort((a, b) => abMeu(b).n - abMeu(a).n);
  return L.sort(by);
}
function abCard(c) {
  const st = bstats(c), r = abMeu(c);
  return '<button type="button" class="card ab-card" data-bib="open:' + c.id + '">' + abMini(c.fen, c.side === 'b') + '<span class="ab-cb"><span class="ab-tags"><em class="ab-sd ' + c.side + '">' + (c.side === 'w' ? 'Brancas' : 'Pretas') + '</em><em>' + ABNIV[c.lv] + '</em></span><b>' + esc(c.title) + '</b><span class="muted bib-sub">' + esc(c.blurb) + '</span>' +
    '<span class="ab-nums"><span><b>' + (c.n >= 100 ? pct1(abScore(c)) + '%' : '—') + '</b>dos pontos</span><span><b>' + c.n.toLocaleString('pt-BR') + '</b>partidas</span>' + (r ? '<span class="me"><b>' + Math.round(r.s) + '%</b>você (' + r.n + ')' + '</span>' : '') + '</span>' +
    (st.done ? '<span class="bar"><i style="width:' + Math.round(st.pct * 100) + '%;background:var(--accent)"></i></span><span class="bib-meta"><span>' + st.done + ' de ' + st.n + '</span>' + (st.due ? '<span class="bib-due">' + st.due + ' para revisar</span>' : st.pct >= 1 ? '<span class="bib-ok">concluído</span>' : '') + '</span>' : '') + '</span></button>';
}
const abGridHtml = () => { const L = abLista(); return L.length ? '<div class="ab-grid">' + L.map(abCard).join('') + '</div>' : '<p class="muted ab-vazio">' + (ABR.q ? 'Nenhum curso com “' + esc(ABR.q) + '”. <button class="lnk" type="button" data-bib="abenc:q">Procurar na enciclopédia</button>' : ABR.f === 'curso' ? 'Você ainda não começou nenhum curso de abertura.' : 'Nenhuma partida sua nestas aberturas ainda.') + '</p>'; };
function abHomeHtml() {
  if (!ABR.d) { abLoad().then(() => { if (S.view === 'biblioteca' && S.bib.pg === 'home') bibHome(); }).catch(() => { const el = $('#abLoad'); if (el) el.innerHTML = 'Não consegui abrir os cursos de abertura. <button class="lnk" type="button" data-bib="tab:ab">Tentar de novo</button>'; }); return '<p class="muted" id="abLoad">Abrindo os cursos de abertura…</p>'; }
  const D = ABR.d, sg = S.games.length ? abSug() : [];
  let h = '';
  if (sg.length) h += '<section class="stack" style="gap:12px"><div class="stack" style="gap:2px"><h2 class="st-group" style="margin:0">Comece por estas</h2><p class="muted" style="font-size:13.5px">As que mais aparecem nas suas partidas, com prioridade para onde você rende menos</p></div><div class="ab-sug">' + sg.map(({ c, r }) => { const df = Math.round(r.s - abScore(c)); return '<button type="button" class="card ab-s" data-bib="open:' + c.id + '">' + abMini(c.fen, c.side === 'b') + '<span class="stack" style="gap:3px;min-width:0"><b>' + esc(c.title) + '</b><span class="muted">Você fez ' + Math.round(r.s) + '% em ' + plN(r.n, 'partida', 'partidas') + '</span><span class="' + (df < 0 ? 'ab-dn' : 'ab-up') + '">' + (df < 0 ? Math.abs(df) + ' pontos abaixo da média' : df ? df + ' pontos acima da média' : 'na média') + '</span></span></button>'; }).join('') + '</div></section>';
  h += '<section class="stack" style="gap:14px"><div class="ab-tools"><label class="spill sm">' + li('busca', 20) + '<input id="abQ" type="search" placeholder="Buscar abertura, linha ou armadilha" value="' + esc(ABR.q) + '" autocomplete="off" spellcheck="false" aria-label="Buscar cursos de abertura"></label><label class="ab-ord"><span>Ordem</span><select id="abO" aria-label="Ordem dos cursos">' + ABO.map(([k, t]) => '<option value="' + k + '"' + (ABR.o === k ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label></div>' +
    '<div class="chips" role="group" aria-label="Filtro">' + ABF.map(([k, t]) => '<button type="button" class="chip" data-bib="abf:' + k + '" aria-pressed="' + (ABR.f === k) + '">' + t + '</button>').join('') + '</div><div id="abGrid">' + abGridHtml() + '</div></section>';
  h += '<button type="button" class="card ab-encb" data-bib="abenc"><span class="ab-eic">' + li('livro', 30) + '</span><span class="stack" style="gap:3px;min-width:0;flex:1"><b>Enciclopédia de aberturas</b><span class="muted">' + D.enc.length.toLocaleString('pt-BR') + ' linhas com nome, com busca, tabuleiro e treino</span></span>' + li('seta', 20) + '</button>' +
    '<p class="muted ab-fonte">Porcentagens: ' + D.base.n.toLocaleString('pt-BR') + ' partidas públicas do Lichess de ' + esc(D.base.mes) + ', entre jogadores de 1200 a 2400, sem bullet. Aproveitamento conta vitória como 1 e empate como meio ponto. Uma abertura com número alto não ganha sozinha: em gambitos raros, parte vem da surpresa.</p>';
  return h;
}

/* ---------- página do curso: cabeçalho ---------- */
function abHead(c, st, nx, botoes) {
  const r = abRec()[c.id], x = r && r[c.side], o = r && r[c.side === 'w' ? 'b' : 'w'], cnt = k => { const h = c.ch.find(q => q.id === k); return h ? h.it.length : 0; }, arm = (c.ch.find(q => q.id === 'armadilhas') || { it: [] }).it.filter(i => i.k === 'l').length;
  return '<section class="card ab-head"><div class="ab-hb">' + abMini(c.fen, c.side === 'b') + '<span class="mono ab-mv">' + esc(abMoves(c.m)) + '</span></div><div class="stack" style="gap:10px;min-width:0"><span class="ab-tags"><em class="ab-sd ' + c.side + '">Para jogar de ' + SIDE[c.side] + '</em><em>' + ABNIV[c.lv] + '</em></span><h1 class="ab-h1">' + esc(c.title) + '</h1><p class="muted">' + esc(c.blurb) + '</p>' +
    '<div class="ab-res">' + (c.n >= 100 ? '<div><span>Brancas <b>' + pct1(c.w) + '%</b></span><span><b>' + pct1(100 - c.w) + '%</b> Pretas</span></div>' + abBar(c.w) : '') + '<small class="muted">' + (c.n >= 100 ? c.n.toLocaleString('pt-BR') + ' partidas na amostra' : 'Rara: há poucas partidas na amostra para mostrar porcentagem') + (x && x[0] ? '. Você fez <b>' + Math.round(x[1] / x[0] * 100) + '%</b> em ' + x[0] + ' de ' + SIDE[c.side] : '') + (o && o[0] ? (x && x[0] ? ' e' : '. Você fez') + ' <b>' + Math.round(o[1] / o[0] * 100) + '%</b> em ' + o[0] + ' enfrentando' : '') + '</small></div>' +
    '<div class="bib-cst"><span><b class="mono">' + st.done + '</b>/' + st.n + ' concluídos</span><span><b class="mono">' + c.ch.filter(h => !h.opt && !{ ideia: 1, modelo: 1, armadilhas: 1, criativas: 1 }[h.id]).reduce((n, h) => n + h.it.filter(i => i.k === 'l').length, 0) + '</b> linhas</span>' + (arm ? '<span><b class="mono">' + arm + '</b> ' + (arm === 1 ? 'armadilha' : 'armadilhas') + '</span>' : '') + (cnt('erros') ? '<span><b class="mono">' + cnt('erros') + '</b> ' + (cnt('erros') === 1 ? 'erro real' : 'erros reais') + '</span>' : '') + (c.v ? '<span><b class="mono">' + c.v + '</b> variantes</span>' : '') + '</div>' +
    '<div class="bar bib-cbar"><i style="width:' + Math.round(st.pct * 100) + '%;background:var(--accent)"></i></div>' + botoes + repAbBtn(c) + (c.link ? '<a class="ab-ofi" href="https://www.chess.com' + esc(c.link) + '" target="_blank" rel="noopener">Ver também a aula do Chess.com ' + li('fora', 16) + '</a>' : '') + '</div></section>';
}
// linhas montadas com as partidas reais: a explicação de cada lance seu vem do mesmo leitor de posições da análise
function abIdeia(P, side) {
  P.mvs.forEach((m, i) => { if (m.c || m.col !== side || i < 4) return; try { const x = new Chess(P.fens[i]).move(m.s), F = factsFor(P.fens[i], x, i); F.pins = F.pins.filter(q => 'kq'.includes(q.to.t) && q.pinned.t !== 'p'); const t = ideaShort(F, x); if (t) m.c = cap(t) + '.'; } catch (e) { /* sem comentário */ } });
}
const abMoves = L => { let t = ''; L.forEach((s, i) => { t += i % 2 ? ' ' + fig(s) : (i ? ' ' : '') + (i / 2 + 1) + '. ' + fig(s); }); return t; };

/* ---------- enciclopédia ---------- */
function abEncPage() {
  if (!ABR.d) { $('#bibMain').innerHTML = '<p class="muted">Abrindo a enciclopédia…</p>'; abLoad().then(() => { if (S.view === 'biblioteca' && S.bib.pg === 'enc') abEncPage(); }).catch(() => { $('#bibMain').innerHTML = '<p class="muted">Não consegui abrir a enciclopédia.</p>'; }); return; }
  $('#bibMain').innerHTML = '<div><button class="btn small" type="button" data-bib="home">← Biblioteca</button></div><div class="stack" style="gap:4px"><h2 class="ab-h1">Enciclopédia de aberturas</h2><p class="sub">Procure pelo nome em português ou inglês, pelo código (B90) ou pelos lances (e4 c5 Nf3)</p></div><label class="spill sm">' + li('busca', 20) + '<input id="abE" type="search" placeholder="Ex.: Najdorf, C50, d4 d5 c4" value="' + esc(ABR.eq) + '" autocomplete="off" spellcheck="false" aria-label="Buscar na enciclopédia"></label><div id="abEnc">' + abEncList() + '</div>';
}
function abEncList() {
  const raw = ABR.eq.trim(), q = abN(raw), mvq = /^(\d+\.+\s*)?([a-h][1-8]|[NBRQK][a-h1-8x])/.test(raw) ? raw.replace(/\d+\.+\s*/g, '').replace(/\s+/g, ' ') : '';
  let L = ABR.d.enc; if (mvq) L = L.filter(e => e[3].startsWith(mvq)); else if (q) { const w = q.split(/\s+/); L = L.filter(e => { const t = e.t || (e.t = abN(e[0] + ' ' + e[1] + ' ' + e[2])); return w.every(x => t.includes(x)); }); }
  L = mvq ? L.slice().sort((a, b) => a[3].length - b[3].length || b[4] - a[4]) : L.slice().sort((a, b) => b[4] - a[4]);
  if (!L.length) return '<p class="muted ab-vazio">Nada com “' + esc(raw) + '”.</p>';
  return '<p class="muted" style="font-size:13px;margin-bottom:8px">' + plN(L.length, 'linha', 'linhas') + (q ? '' : ', das mais jogadas para as mais raras') + '</p><div class="card ab-el">' + L.slice(0, ABR.en).map(e => {
    const on = ABR.sel === e.id; let x = '';
    if (on) { const c = new Chess(), mv = e[3].split(' '); for (const s of mv) c.move(s); const cs = e[6].map(k => ABR.by[k]), cur = cs[0]; x = '<div class="ab-ex">' + abMini(c.fen(), cur ? cur.side === 'b' : false) + '<div class="stack" style="gap:10px;min-width:0"><p class="muted" lang="en">' + esc(e[2]) + '</p>' + (e[4] >= 30 ? '<div class="ab-res"><div><span>Brancas <b>' + pct1(e[5]) + '%</b></span><span><b>' + pct1(100 - e[5]) + '%</b> Pretas</span></div>' + abBar(e[5]) + '</div>' : '<p class="muted" style="font-size:13px">Rara: há poucas partidas na amostra para mostrar porcentagem.</p>') + '<div class="vxacts"><button type="button" class="btn small primary" data-bib="abv:' + e.id + '">Ver no tabuleiro</button><button type="button" class="btn small" data-bib="abt:' + e.id + '">Treinar a linha</button>' + cs.map(q => '<button type="button" class="btn small" data-bib="open:' + q.id + '">Curso: ' + esc(q.title) + '</button>').join('') + '</div></div></div>'; }
    return '<div class="ab-er' + (on ? ' on' : '') + '"><button type="button" data-bib="abs:' + e.id + '" aria-expanded="' + on + '"><span class="mono ab-eco">' + e[0] + '</span><span class="stack" style="gap:2px;min-width:0;flex:1"><b>' + esc(e[1]) + '</b><small class="muted mono">' + esc(abMoves(e[3].split(' '))) + '</small></span><span class="ab-en">' + (e[4] ? e[4].toLocaleString('pt-BR') : '—') + '</span></button>' + x + '</div>';
  }).join('') + '</div>' + (L.length > ABR.en ? '<button type="button" class="btn" style="margin-top:12px" data-bib="abmais">Mostrar mais</button>' : '');
}
const abEncUp = () => { const el = $('#abEnc'); if (el) el.innerHTML = abEncList(); };
function abAction(cmd, arg) {
  if (cmd === 'tab') { store.set('bibTab', arg); bibHome(); return 1; }
  if (cmd === 'abf') { ABR.f = arg; $$('[data-bib^="abf:"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bib === 'abf:' + arg))); const g = $('#abGrid'); if (g) g.innerHTML = abGridHtml(); return 1; }
  if (cmd === 'abenc') { if (arg === 'q') ABR.eq = ABR.q; ABR.en = 40; bibGo('enc'); return 1; }
  if (cmd === 'abs') { ABR.sel = ABR.sel === arg ? '' : arg; abEncUp(); return 1; }
  if (cmd === 'abmais') { ABR.en += 60; abEncUp(); return 1; }
  if (cmd === 'abv' || cmd === 'abt') { const e = ABR.d.enc.find(x => x.id === arg); if (e) bpStart(cmd === 'abv' ? 'study' : 'learn', [{ cid: e.cur, iid: e.id }]); return 1; }
  if (cmd === 'varm') { S.bib.vn = (S.bib.vn || 30) + 60; bibCoursePage(); return 1; }
  return 0;
}
let abT = 0;
document.addEventListener('input', e => {
  if (e.target.id === 'abQ') { ABR.q = e.target.value; clearTimeout(abT); abT = setTimeout(() => { const g = $('#abGrid'); if (g) g.innerHTML = abGridHtml(); }, 120); }
  if (e.target.id === 'abE') { ABR.eq = e.target.value; ABR.en = 40; clearTimeout(abT); abT = setTimeout(abEncUp, 140); }
});
document.addEventListener('change', e => { if (e.target.id === 'abO') { ABR.o = e.target.value; const g = $('#abGrid'); if (g) g.innerHTML = abGridHtml(); } });
// de outras telas: data-abgo="id do curso" ou "" para o catálogo
document.addEventListener('click', e => {
  const b = e.target.closest('[data-abgo]'); if (!b) return; e.preventDefault(); const id = b.dataset.abgo; store.set('bibTab', 'ab');
  abLoad().then(() => bibLoadUser()).then(() => { S.bib = S.bib || { open: {} }; S.bib.pg = id ? 'course' : 'home'; S.bib.cid = id; if (S.view === 'biblioteca') bibRender(); else location.hash = 'biblioteca'; }).catch(() => toast('Não consegui abrir os cursos de abertura.'));
});
/* curso que corresponde a uma abertura do repertório: o mais específico que cobre boa parte das partidas */
function abDe(o) {
  if (!ABR.d) return null; let b = null; const key = (L, n) => L.slice(0, n).filter((_, i) => !(i % 2)).sort().join(' ') + '|' + L.slice(0, n).filter((_, i) => i % 2).sort().join(' '), G = o.games.slice(0, 60).map(g => String(g.mv || '').split(' ', 14));
  for (const c of ABR.d.cursos) { const n = c.m.length, k = key(c.m, n), v = G.filter(L => key(L, n) === k).length / G.length; if (v >= .45 && (!b || n + (c.side === o.c ? 2 : 0) > b.p)) b = { c, p: n + (c.side === o.c ? 2 : 0) }; }
  return b && b.c;
}
setTimeout(abSeUsa, 2500);
