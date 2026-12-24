/* ============================================================
   Ficha de treino (escolher temas e treinar só eles) e foco da
   semana (um ponto fraco por vez, medido nas partidas).
   Exercícios: banco aberto do Lichess (domínio público, CC0).
   ============================================================ */
/* a ordem desta lista é a mesma de src/temas.txt: não reordenar */
const TEMAS = [
  ['mateIn1', 'Mate em 1', 'mate', 'm'], ['mateIn2', 'Mate em 2', 'mate', 'm'], ['mateIn3', 'Mate em 3', 'mate', 'm'], ['mateIn4', 'Mate em 4', 'mate', 'm'], ['mateIn5', 'Mate em 5 ou mais', 'mate', 'm'],
  ['backRankMate', 'Mate do corredor', 'padrao', 'm'], ['smotheredMate', 'Mate sufocado', 'padrao', 'm'], ['anastasiaMate', 'Mate de Anastásia', 'padrao', 'm'], ['arabianMate', 'Mate árabe', 'padrao', 'm'], ['bodenMate', 'Mate de Boden', 'padrao', 'm'],
  ['hookMate', 'Mate do gancho', 'padrao', 'm'], ['doubleBishopMate', 'Mate dos dois bispos', 'padrao', 'm'], ['dovetailMate', 'Mate de Cozio', 'padrao', 'm'], ['swallowstailMate', 'Mate cauda de andorinha', 'padrao', 'm'], ['epauletteMate', 'Mate das dragonas', 'padrao', 'm'],
  ['operaMate', 'Mate da ópera', 'padrao', 'm'], ['pillsburysMate', 'Mate de Pillsbury', 'padrao', 'm'], ['morphysMate', 'Mate de Morphy', 'padrao', 'm'], ['cornerMate', 'Mate do canto', 'padrao', 'm'], ['killBoxMate', 'Mate da caixa', 'padrao', 'm'],
  ['triangleMate', 'Mate do triângulo', 'padrao', 'm'], ['vukovicMate', 'Mate de Vukovic', 'padrao', 'm'], ['blindSwineMate', 'Mate das torres na sétima', 'padrao', 'm'], ['balestraMate', 'Mate da balestra', 'padrao', 'm'],
  ['fork', 'Garfo', 'tat', 'g'], ['pin', 'Cravada', 'tat', 'c'], ['skewer', 'Espeto', 'tat', 'c'], ['discoveredAttack', 'Ataque descoberto', 'tat', 'd'], ['discoveredCheck', 'Xeque descoberto', 'tat', 'd'], ['doubleCheck', 'Xeque duplo', 'tat', 'd'],
  ['hangingPiece', 'Peça pendurada', 'tat', 's'], ['trappedPiece', 'Peça encurralada', 'tat', 's'], ['capturingDefender', 'Eliminar o defensor', 'tat', 's'], ['deflection', 'Desvio', 'comb', 'x'], ['attraction', 'Atração', 'comb', 'x'],
  ['interference', 'Interferência', 'comb', 'x'], ['intermezzo', 'Lance intermediário', 'comb', 'q'], ['clearance', 'Abrir linha ou casa', 'comb', 'x'], ['xRayAttack', 'Raio X', 'comb', 'c'], ['sacrifice', 'Sacrifício', 'comb', 'x'], ['zugzwang', 'Zugzwang', 'comb', 'q'],
  ['quietMove', 'Lance silencioso', 'comb', 'q'], ['defensiveMove', 'Lance de defesa', 'comb', 'f'], ['kingsideAttack', 'Ataque no roque pequeno', 'ataque', 'k'], ['queensideAttack', 'Ataque no roque grande', 'ataque', 'k'], ['attackingF2F7', 'Ataque em f2 ou f7', 'ataque', 'k'],
  ['exposedKing', 'Rei exposto', 'ataque', 'k'], ['advancedPawn', 'Peão avançado', 'peao', 'p'], ['promotion', 'Promoção', 'peao', 'p'], ['underPromotion', 'Promoção a outra peça', 'peao', 'p'], ['enPassant', 'En passant', 'peao', 'p'], ['castling', 'Roque', 'peao', 'q'],
  ['pawnEndgame', 'Final de peões', 'final', 'e'], ['rookEndgame', 'Final de torres', 'final', 'e'], ['bishopEndgame', 'Final de bispos', 'final', 'e'], ['knightEndgame', 'Final de cavalos', 'final', 'e'], ['queenEndgame', 'Final de damas', 'final', 'e'], ['queenRookEndgame', 'Final de dama e torre', 'final', 'e'],
  ['endgame', 'Finais em geral', 'final', 'e'], ['middlegame', 'Meio-jogo', 'fase', ''], ['opening', 'Abertura', 'fase', 'a']
];
const TGRUPO = [['mate', 'Mates'], ['tat', 'Táticas'], ['comb', 'Combinações e lances finos'], ['ataque', 'Ataque ao rei'], ['final', 'Finais'], ['peao', 'Peões e lances especiais'], ['fase', 'Fases da partida'], ['padrao', 'Mates com nome']];
const TIDX = new Map(TEMAS.map((t, i) => [t[0], i])), temaNome = k => (TEMAS[TIDX.get(k)] || [0, k])[1];
const tcod = n => String.fromCharCode(n < 26 ? 97 + n : n < 52 ? 39 + n : n - 4), tdec = s => { const c = s.charCodeAt(0); return c >= 97 ? c - 97 : c >= 65 ? c - 39 : c + 4; };
let TLIST = null, TBY = null, PZX = [];
const temaParse = l => { const p = l.split(';'), tx = [...p[4]].map(tdec); return { id: p[0], fen: p[1] + ' 0 1', mv: p[2].split(' '), r: +p[3], tx, th: [...new Set(tx.map(i => TEMAS[i] ? TEMAS[i][3] : '').join(''))].join('') }; };
function temaList() { if (!TLIST) { TLIST = TEMAS_RAW.split('\n').filter(Boolean).concat(PZX).map(temaParse); TBY = null; } return TLIST; }
function temaBy(k) { const L = temaList(); if (!TBY) { TBY = new Map(); for (const p of L) for (const t of p.tx) { const a = TBY.get(t); if (a) a.push(p); else TBY.set(t, [p]); } } return TBY.get(TIDX.get(k)) || []; }
kv.get('pzx').then(v => { if (Array.isArray(v) && v.length) { PZX = v; TLIST = null; } }).catch(() => {});

/* ---------- a ficha escolhida e o progresso de hoje ---------- */
const FLV = [['facil', 'Mais fácil', -260], ['auto', 'No meu nível', 0], ['dificil', 'Mais difícil', 260]];
const ficha = () => Object.assign({ on: [], n: 10, lv: 'auto', mix: 0 }, store.get('ficha', {}));
function fichaSet(o) { store.set('ficha', Object.assign(ficha(), o, { t: Date.now() })); cloudPrefsPush(); }
function fichaDia() { const k = dayKey(new Date()), d = store.get('fichaD', {}); return d.k === k ? d : { k, c: {}, ok: {} }; }
const fichaOn = () => ficha().on.filter(k => TIDX.has(k));
const fichaFalta = () => { const f = ficha(), d = fichaDia(); return fichaOn().map(k => [k, Math.max(0, f.n - (d.c[k] || 0))]); };
const fichaNivel = lv => Math.max(500, Math.min(2700, libRating() + (FLV.find(x => x[0] === (lv || ficha().lv)) || FLV[1])[2]));
/* um exercício do tema, perto do nível, de preferência inédito */
function temaPick(k, used, lv) {
  const R = fichaNivel(lv), done = store.get('libDone', {}), L = temaBy(k).filter(p => !used.has(p.id));
  for (const [w, ok] of [[130, 0], [260, 0], [450, 0], [450, 1], [5000, 0], [5000, 2]]) {
    const c = L.filter(p => Math.abs(p.r - R) <= w && (ok === 2 || (ok ? done[p.id] !== 1 : done[p.id] == null)));
    if (c.length >= (ok === 2 ? 1 : 3)) { const p = c[Math.floor(Math.random() * c.length)]; used.add(p.id); return Object.assign({}, p, { tema: k }); }
  }
  const p = L[Math.floor(Math.random() * L.length)]; if (p) used.add(p.id); return p ? Object.assign({}, p, { tema: k }) : null;
}
const temaFresh = k => { const R = fichaNivel(), d = store.get('libDone', {}); return temaBy(k).filter(p => Math.abs(p.r - R) <= 300 && d[p.id] == null).length; };
/* monta a fila e abre o treino; par = [[tema, quantos], …] */
function fichaGo(par, o) {
  o = Object.assign({ mix: ficha().mix }, o); const used = new Set(), blk = par.filter(x => x[1] > 0).map(([k, n]) => Array.from({ length: n }, () => temaPick(k, used, o.lv)).filter(Boolean).sort((a, b) => a.r - b.r)).filter(b => b.length);
  if (!blk.length) { toast('Escolha pelo menos um tema'); return; }
  let q = []; if (o.mix) { const B = blk.map(b => b.slice()); while (B.some(b => b.length)) for (const b of B) if (b.length) q.push(b.shift()); } else q = blk.flat();
  openQueue(Object.assign({ title: 'Ficha de treino', sub0: '', q, fi: 1, used, tk: blk.map(b => b[0].tema), tn: Object.fromEntries(blk.map(b => [b[0].tema, b.length])), tf: {}, tp: {} }, o));
  if (navigator.onLine !== false) for (const k of par.map(x => x[0])) if (temaFresh(k) < 8) { temaMais(k).catch(() => {}); break; }
}
function treinarAgora() {
  const F = fichaFalta(), left = F.filter(x => x[1]);
  if (left.length) return fichaGo(left);
  if (F.length) return fichaGo(F.map(([k]) => [k, Math.min(5, ficha().n)]), { sub0: 'Rodada extra' });
  if (S.games.length && rtPassos(rtTc()).some(x => !x.ok && x.id !== 'jogo')) return rtGo();
  if (guiaTop()) return guiaGo();
  if (focoNow()) return focoGo();
  fichaGo([['mateIn1', 3], ['hangingPiece', 4], ['fork', 3]], { title: 'Treino do dia', mix: 1 });
}
function fichaMark(A) {
  const k = A.p.tema, d = fichaDia(); if (!A.fo && !A.ga) { d.c[k] = (d.c[k] || 0) + 1; if (!A.fail) d.ok[k] = (d.ok[k] || 0) + 1; store.set('fichaD', d); }
  const s = store.get('temaSc', {}), v = s[k] = s[k] || [0, 0]; v[1]++; if (!A.fail) v[0]++; store.set('temaSc', s); badgeSoon();
  A.tf[k] = (A.tf[k] || 0) + 1; if (!A.fail) A.tp[k] = (A.tp[k] || 0) + 1;
  if (!A.fail) bumpDaily(); if (A.fo) focoMark(); if (A.ga) guiaMark(A.ga, 'th');
}
/* quem pula ou vê a solução ganha outro do mesmo tema no lugar, para a série fechar */
function fichaRepoe(A) { const k = A.p && A.p.tema, p = k && temaPick(k, A.used); if (!p) return; let i = A.qi; while (i < A.q.length && A.q[i].tema === k) i++; A.q.splice(i, 0, p); }
{
  const C = ARX.col, solved = C.solved, panel = C.panel, act0 = C.action, nav = C.nav, back = C.back, end = C.endPanel, start = C.start;
  C.nav = () => S.arena && S.arena.ga ? 'guia' : S.arena && S.arena.fi ? 'ficha' : nav();
  C.back = () => S.arena && S.arena.fi ? (S.arena.ga ? ['#guia', 'Voltar ao guia'] : S.arena.fo ? ['#inicio', 'Voltar ao início'] : ['#ficha', 'Voltar à ficha']) : back();
  C.start = function () { const A = S.arena; if (A && A.fi) { A.tf = {}; A.tp = {}; } return start.call(this); };
  C.solved = function () { const A = S.arena; if (A.fi && !A.done) fichaMark(A); solved.call(this); };
  C.panel = function () { const A = S.arena; if (!A || !A.fi || A.end) return panel.call(this); if (A.kind === 'col') acPanel(fichaPanel(A)); };
  C.endPanel = function () { const A = S.arena; if (!A.fi) return end.call(this); acPanel(fichaFim(A)); };
  C.action = function (a) { const A = S.arena; if (A.fi && !A.done && (a === 'lskip' || a === 'lsol')) fichaRepoe(A); return act0.call(this, a); };
}
const serie = (n, tot) => '<span class="fs" aria-hidden="true">' + (tot <= 12 ? Array.from({ length: tot }, (_, i) => '<i' + (i < n ? ' class="on"' : '') + '></i>').join('') : '<u><b style="width:' + Math.min(100, n / tot * 100) + '%"></b></u>') + '</span>';
const fRow = (k, n, t, extra, cur) => '<div class="frow' + (n >= t ? ' ok' : cur ? ' cur' : '') + '"><span class="fbox">' + (n >= t ? li('check', 14, 2.4) : '') + '</span><b>' + esc(temaNome(k)) + '</b>' + serie(n, t) + (extra || '<em>' + n + '/' + t + '</em>') + '</div>';
function fichaPanel(A) {
  let h = coachPz(A);
  if (!A.done) h += '<div class="vxacts"><button class="btn small" type="button" data-ar="lhint"' + (A.hint ? ' disabled' : '') + '>Dica</button><button class="btn small" type="button" data-ar="lsol">Ver solução</button><button class="btn small" type="button" data-ar="lskip">Trocar este</button></div>';
  else h += '<p class="muted" style="font-size:13px">' + esc(temaNome(A.p.tema)) + ' · Rating ' + A.p.r + '</p><div class="vxacts"><button class="btn primary" type="button" data-ar="lnext">' + (A.qi >= A.q.length ? 'Concluir' : 'Próximo') + '</button><button class="btn small" type="button" data-guardar>Guardar</button><a class="btn small" href="https://lichess.org/training/' + esc(A.p.id) + '" target="_blank" rel="noopener">Ver no Lichess</a></div>';
  return h + '<div class="flist">' + A.tk.map(k => fRow(k, A.tf[k] || 0, A.tn[k], '', !A.mix && !A.done && A.p && A.p.tema === k)).join('') + '</div><p class="muted" style="font-size:12.5px">Seu rating de exercícios: <b class="mono" style="color:var(--ink)">' + libRating() + '</b>' + (A.d != null ? ' (' + (A.d >= 0 ? '+' : '−') + Math.abs(A.d) + ')' : '') + '</p>';
}
function fichaFim(A) {
  const gx = A.ga && (guiaPasso(A.ga) ? A.ga : guiaOrdem().find(a => !guiaFeito(a))), gp = gx && guiaPasso(gx);
  const sum = o => A.tk.reduce((s, k) => s + (o[k] || 0), 0), worst = A.tk.filter(k => A.tf[k] >= 3).sort((a, b) => (A.tp[a] || 0) / A.tf[a] - (A.tp[b] || 0) / A.tf[b])[0];
  return '<div class="qend">' + ic3('medalha', 76) + '<b>' + (A.fo && !A.ga ? 'Treino do foco feito' : 'Treino completo') + '</b><span class="muted">' + sum(A.tp) + ' de ' + sum(A.tf) + ' de primeira</span></div><div class="flist">' + A.tk.map(k => '<div class="frow ok"><span class="fbox">' + li('check', 14, 2.4) + '</span><b>' + esc(temaNome(k)) + '</b><em>' + (A.tp[k] || 0) + ' de ' + (A.tf[k] || 0) + '</em></div>').join('') + '</div>' +
    (worst && (A.tp[worst] || 0) / A.tf[worst] < .6 ? '<p class="muted" style="font-size:13.5px">' + esc(temaNome(worst)) + ' foi o mais difícil hoje. Vale repetir amanhã.</p>' : '') +
    (A.ga ? (gp ? '<p class="muted" style="text-align:center">Próximo passo em ' + GUIA[gx].t + ': ' + esc(gp.d) + '.</p>' : '') + '<div class="vxacts" style="justify-content:center">' + (gp ? '<button class="btn primary" type="button" data-gis="' + gx + ':' + gp.id + '">' + gp.t + '</button>' : '') + '<a class="btn' + (gp ? '' : ' primary') + '" href="#guia">Voltar ao guia</a></div>' : '') + (A.ga ? '' : '<div class="vxacts" style="justify-content:center"><a class="btn primary" href="#' + (A.fo ? 'inicio' : 'ficha') + '">' + (A.fo ? 'Voltar ao início' : 'Voltar à ficha') + '</a><button class="btn" type="button" data-fmais="' + (A.fo ? 'foco' : 'ficha') + '">Mais uma rodada</button></div>');
}

/* ---------- buscar mais no Lichess (sem conta) ---------- */
let TBUSY = false;
async function liJson(u) {
  try { const r = await fetch(u, { headers: { Accept: 'application/json' } }); if (!r.ok) throw new Error('http_' + r.status); return await r.json(); }
  catch (e) { if (window.native && window.native.fetchText && !/^http_/.test(e.message)) return JSON.parse(await window.native.fetchText(u)); throw e; }
}
/* a API manda a partida e o número do lance; aqui vira posição + lance do adversário + solução */
function liLine(x) {
  const sans = x.game.pgn.trim().split(/\s+/), n = x.puzzle.initialPly, c = new Chess(); for (let i = 0; i < n; i++) c.move(sans[i]);
  const fen = c.fen().split(' ').slice(0, 4).join(' '), m = c.move(sans[n]); for (const u of x.puzzle.solution) c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  return [x.puzzle.id, fen, [m.from + m.to + (m.promotion || '')].concat(x.puzzle.solution).join(' '), x.puzzle.rating, x.puzzle.themes.map(t => TIDX.get(t)).filter(i => i != null).map(tcod).join('')].join(';');
}
async function temaMais(k) {
  if (TBUSY) return 0; TBUSY = true;
  try {
    const R = fichaNivel(), D = ['easiest', 'easier', 'normal', 'harder', 'hardest'], d0 = R < 950 ? 0 : R < 1250 ? 1 : R < 1650 ? 2 : R < 2050 ? 3 : 4, tried = store.get('pzxT', {}), wk = Date.now() - 7 * 864e5;
    const dk = [0, 1, -1, 2, -2, 3, -3, 4, -4].map(x => d0 + x).find(x => x >= 0 && x < 5 && (tried[k + x] || 0) < wk); if (dk == null) return 0;
    const j = await liJson('https://lichess.org/api/puzzle/batch/' + k + '?nb=50&difficulty=' + D[dk]), have = new Set(temaList().map(p => p.id)); let n = 0;
    for (const x of j.puzzles || []) { if (have.has(x.puzzle.id)) continue; try { PZX.push(liLine(x)); have.add(x.puzzle.id); n++; } catch (e) { /* partida que não dá para refazer */ } }
    tried[k + dk] = Date.now(); store.set('pzxT', tried); if (PZX.length > 4000) PZX = PZX.slice(-4000);
    if (n) { TLIST = null; await kv.set('pzx', PZX); } return n;
  } finally { TBUSY = false; }
}
async function fichaBuscar(b) {
  const L = fichaOn(); if (!L.length) { toast('Marque os temas primeiro'); return; } b.disabled = true; let n = 0;
  try { for (const k of L) { b.textContent = 'Buscando ' + temaNome(k) + '…'; n += await temaMais(k); await sleep(700); } toast(n ? plN(n, 'exercício novo', 'exercícios novos') + ' do Lichess' : 'Você já tem tudo o que o Lichess oferece agora para esses temas'); }
  catch (e) { toast(/429/.test(e.message) ? 'O Lichess pediu uma pausa. Tente daqui a um minuto' : 'Não consegui falar com o Lichess. Confira a internet'); }
  if (S.view === 'ficha') renderFicha();
}

/* ---------- tela da ficha ---------- */
const FPRE = [['Básico', ['mateIn1', 'hangingPiece', 'fork']], ['Tática', ['fork', 'pin', 'skewer', 'discoveredAttack']], ['Ataque', ['mateIn2', 'kingsideAttack', 'sacrifice']], ['Finais', ['pawnEndgame', 'rookEndgame', 'promotion']]];
function fichaResumo() {
  const f = ficha(), d = fichaDia(), on = fichaOn(), tot = on.length * f.n, n = on.reduce((s, k) => s + Math.min(f.n, d.c[k] || 0), 0);
  return { f, d, on, tot, n, done: on.length > 0 && n >= tot };
}
const fichaBtn = X => X.done ? 'Mais uma rodada' : X.n ? 'Continuar' : 'Começar';
function renderFicha() {
  const el = $('#fiMain'), X = fichaResumo(), { f, d, on } = X, sc = store.get('temaSc', {}), cur = FPRE.find(p => p[1].length === on.length && p[1].every(x => on.includes(x)));
  const chk = t => { const k = t[0], i = on.includes(k), v = sc[k]; return '<button type="button" class="fck" data-ftema="' + k + '" aria-pressed="' + i + '"><span class="fbox">' + (i ? li('check', 14, 2.4) : '') + '</span><span><b>' + esc(t[1]) + '</b><em>' + (v && v[1] >= 5 ? Math.round(v[0] / v[1] * 100) + '% de acerto' : plN(temaBy(k).length, 'exercício', 'exercícios')) + '</em></span></button>'; };
  el.innerHTML = '<div class="pghead"><button class="rback" type="button" data-back aria-label="Voltar">' + li('volta', 22) + '</button><h1>Ficha de treino</h1></div><p class="fi-lead">Marque o que você quer treinar. Daqui em diante, o treino só traz esses temas, até você mudar a ficha.</p><div class="fi-cols"><aside class="fi-side"><section class="pcard"><div class="fi-h"><b>Hoje</b><span>' + (on.length ? X.n + ' de ' + X.tot : '') + '</span></div>' +
    (on.length ? '<div class="flist">' + on.map(k => fRow(k, Math.min(f.n, d.c[k] || 0), f.n, '<button type="button" class="fx" data-ftema="' + k + '" aria-label="Tirar ' + esc(temaNome(k)) + '">' + li('x', 16) + '</button>')).join('') + '</div><button type="button" class="b3d rose fi-go" data-treinar><b>' + fichaBtn(X) + '</b></button>' : '<p class="muted">Nada marcado ainda. Escolha os temas na lista ou comece por uma ficha pronta.</p>') + '</section>' +
    '<section class="fi-opt"><h2>Exercícios por tema</h2><div class="seg" role="group" aria-label="Exercícios por tema">' + [5, 10, 15, 20].map(n => '<button type="button" data-fopt="n:' + n + '" aria-pressed="' + (f.n === n) + '">' + n + '</button>').join('') + '</div><h2>Dificuldade</h2><div class="seg" role="group" aria-label="Dificuldade">' + FLV.map(x => '<button type="button" data-fopt="lv:' + x[0] + '" aria-pressed="' + (f.lv === x[0]) + '">' + x[1] + '</button>').join('') + '</div><button type="button" class="fi-mix" role="switch" aria-checked="' + !!f.mix + '" data-fopt="mix:' + (f.mix ? 0 : 1) + '"><span><b>Misturar os temas</b><em>Você não sabe qual vem, como na partida</em></span><i class="fsw"></i></button></section>' +
    (on.length ? '<div class="fi-more"><button type="button" class="btn small" data-fsave>Salvar como coleção</button><button type="button" class="btn small" data-fnew>Buscar mais no Lichess</button></div>' : '') + '</aside><div class="fi-main"><div class="fi-pre"><span>Fichas prontas</span>' + FPRE.map((p, i) => '<button type="button" class="chip" data-fpre="' + i + '" aria-pressed="' + (cur === p) + '">' + p[0] + '</button>').join('') + (on.length ? '<button type="button" class="chip" data-fpre="x">Limpar</button>' : '') + '</div>' +
    TGRUPO.map(g => '<section><h2>' + g[1] + '</h2><div class="fgrid">' + TEMAS.filter(t => t[2] === g[0]).map(chk).join('') + '</div></section>').join('') + '<p class="cnote">Exercícios de partidas reais, do banco aberto do Lichess (domínio público).</p></div></div>' +
    (on.length ? '<div class="fi-bar"><span><b>' + plN(on.length, 'tema', 'temas') + '</b><em>' + (X.done ? 'feito por hoje' : plN(X.tot - X.n, 'exercício', 'exercícios')) + '</em></span><button type="button" class="b3d rose" data-treinar><b>' + fichaBtn(X) + '</b></button></div>' : '');
}

/* ============================================================
   Foco da semana
   ============================================================ */
const FOCO = {
  hang: { t: 'Peças penduradas', u: 'peças penduradas', d: 'Antes de soltar a peça, olhe quem pode capturá-la na casa nova.', th: [['hangingPiece', 5], ['trappedPiece', 2], ['defensiveMove', 3]] },
  tactic: { t: 'Táticas que passam', u: 'táticas perdidas', d: 'Procure peças soltas e reis expostos: é ali que a tática mora.', th: [['fork', 4], ['pin', 2], ['skewer', 2], ['discoveredAttack', 2]] },
  mate: { t: 'Mates', u: 'mates perdidos ou permitidos', d: 'Conte os xeques, os seus e os do adversário, antes de cada lance.', th: [['mateIn1', 3], ['mateIn2', 4], ['backRankMate', 3]] },
  endgame: { t: 'Finais', u: 'erros no final', d: 'Com poucas peças, o rei vira peça de ataque.', th: [['pawnEndgame', 4], ['rookEndgame', 4], ['promotion', 2]] },
  opening: { t: 'Abertura', u: 'erros na abertura', d: 'Desenvolva, roque cedo e não mova a mesma peça duas vezes.', th: [['opening', 6], ['attackingF2F7', 4]] },
  time: { t: 'Erros com pouco tempo', u: 'erros com pouco tempo', d: 'Treine lances simples e rápidos: xeques, capturas e ameaças.', th: [['mateIn1', 4], ['hangingPiece', 3], ['fork', 3]] },
  middle: { t: 'Meio-jogo', u: 'erros no meio-jogo', d: 'A cada lance do adversário, pergunte o que ele quer fazer.', th: [['kingsideAttack', 3], ['exposedKing', 3], ['middlegame', 4]] }
};
/* erros de cada tipo numa partida só, com as mesmas regras do treino */
function gTags(P) {
  if (P.ft && P.ftS === P.asig) return P.ft; const o = { hang: 0, tactic: 0, mate: 0, opening: 0, middle: 0, endgame: 0, time: 0 }, g = P.g, me = g.c;
  for (let i = 0; i < P.moves.length; i++) {
    if (P.moves[i].color !== me || !BAD[P.cls[i].k]) continue; const ph = phAt(P, i); o[ph === 'abertura' ? 'opening' : ph === 'final' ? 'endgame' : 'middle']++;
    if (g.clk && g.clk[i] != null && +g.ctl && g.clk[i] < +g.ctl * .15) o.time++;
    const eb = P.evs[i], ea = P.evs[i + 1]; if (isMateFor(eb, me)) o.mate++; if (isMateFor(ea, other(me)) && !isMateFor(eb, other(me))) o.mate++;
    const tf = factsOk(P) && P.facts.tr[i] != null ? P.facts.tr[i] : trFact(P.fens, P.moves, P.evs, i, me); if (tf & 1) o.hang++; if (tf & 2) o.tactic++;
  }
  P.ft = o; P.ftS = P.asig; return o;
}
function focoRate(k, L) { let n = 0, g = 0; for (const x of L) { const P = prep(x); if (!P.cls) continue; g++; n += gTags(P)[k]; } return g ? { v: n / g, g } : null; }
const focoReady = () => S.games.length > 0 && analyzedReady() && analyzedGames().length >= 3;
const focoLast = n => rtBase(rtTc()).slice(0, n);
/* “meio-jogo” é genérico demais para virar foco: só ganha se sobrar muito */
function focoRank() { const L = focoLast(30), w = x => x.r.v * (x.k === 'middle' ? .4 : 1); return Object.keys(FOCO).map(k => ({ k, r: focoRate(k, L) })).filter(x => x.r && x.r.v > 0).sort((a, b) => w(b) - w(a)); }
function focoStart(k) {
  const old = store.get('foco', null), h = (old && old.h || []).slice(-11); if (old && old.k) { const st = focoStat(old); h.push({ k: old.k, t: old.t, a: old.base && old.base.v, b: st.now ? st.now.v : null }); }
  store.set('foco', { k, tc: rtPouco(rtTc()) ? '' : rtTc(), t: Date.now(), base: focoReady() ? focoRate(k, focoLast(20)) : null, d: {}, h }); cloudPrefsPush();
}
/* o foco atual; se não há, escolhe pelo que mais custa nas partidas */
function focoNow() {
  const f = store.get('foco', null); if (f && FOCO[f.k]) { if (!f.base && focoReady()) { f.base = focoRate(f.k, focoLast(60).filter(g => g.end * 1000 < f.t).slice(0, 20)); store.set('foco', f); } return f; }
  if (!focoReady()) return null; const R = focoRank(); if (!R.length) return null; focoStart(R[0].k); return store.get('foco', null);
}
function focoStat(f) { const L = analyzedReady() ? analyzedGames().filter(g => g.end * 1000 >= f.t && (!f.tc || g.tc === f.tc)) : []; return { now: L.length ? focoRate(f.k, L) : null, day: Math.floor((Date.now() - f.t) / 864e5) }; }
function focoMark() { const f = store.get('foco', null); if (!f) return; const k = dayKey(new Date()); f.d[k] = (f.d[k] || 0) + 1; store.set('foco', f); cloudPrefsPush(); }
function focoGo() { const f = focoNow(); if (!f) { location.hash = 'ficha'; return; } fichaGo(FOCO[f.k].th, { title: 'Foco: ' + FOCO[f.k].t, fo: 1, mix: 1, lv: 'auto' }); }
function focoSheet() {
  const f = focoNow(), R = focoReady() ? focoRank() : [], on = k => f && f.k === k;
  sheet('<h2>Foco da semana</h2>' + (R.length ? '<p class="muted" style="margin-bottom:8px">Erros por partida, nas suas últimas 30 partidas analisadas.</p>' + R.map(x => optRow('data-focoset="' + x.k + '"', FOCO[x.k].t, sp(x.r.v, 1) + ' por partida', on(x.k))).join('') : Object.keys(FOCO).map(k => optRow('data-focoset="' + k + '"', FOCO[k].t, FOCO[k].d, on(k))).join('')));
}
function focoCard() {
  const f = focoNow(), hd = a => '<section class="pcard foco"><div class="fi-h"><b>Foco da semana</b>' + (a || '') + '</div>';
  if (!f) return hd() + '<p class="muted">' + (!S.games.length ? 'Sincronize as suas partidas e eu aponto o erro que mais custa para você.' : analyzedReady() ? 'Analise pelo menos três partidas e eu aponto o erro que mais custa para você.' : 'Lendo as suas partidas para escolher o foco…') + '</p>' + (!S.games.length ? '<button type="button" class="btn small" data-open-sync>Sincronizar</button>' : analyzedReady() ? '<button type="button" class="btn small" data-analyze-batch>Analisar as últimas</button>' : '') + '</section>';
  const D = FOCO[f.k], st = focoStat(f), over = st.day >= 7, a = f.base, b = st.now, up = a && b && b.v > a.v + .05, dn = a && b && b.v < a.v - .05, two = (x, y) => '<div class="vxacts"><button type="button" class="btn small primary" data-foconext="' + x + '">' + (x === 'new' ? 'Próximo foco' : 'Mais uma semana') + '</button><button type="button" class="btn small" data-foconext="' + y + '">' + (y === 'new' ? 'Próximo foco' : 'Repetir este') + '</button></div>';
  const days = Array.from({ length: 7 }, (_, i) => { const x = new Date(f.t); x.setDate(x.getDate() + i); const k = dayKey(x), n = f.d[k] || 0; return '<i class="' + (n >= 10 ? 'on' : n ? 'mid' : '') + (k === dayKey(new Date()) ? ' now' : '') + '" title="' + plN(n, 'exercício', 'exercícios') + '"><u>' + x.toLocaleDateString('pt-BR', { weekday: 'narrow' }) + '</u></i>'; }).join('');
  return hd('<button type="button" class="lnk" data-focosel>Trocar</button>') + '<h3>' + D.t + '</h3><p class="muted">' + D.d + '</p><div class="fplac"><span><em>Antes</em><b>' + (a ? sp(a.v, 1) : '—') + '</b></span>' + li('seta', 20) + '<span class="' + (dn ? 'good' : up ? 'bad' : '') + '"><em>Agora</em><b>' + (b ? sp(b.v, 1) : '—') + '</b></span><p>' + D.u + ' por partida' + (b ? ', em ' + plN(b.g, 'partida nova', 'partidas novas') : '. Jogue e sincronize: o placar mede só as partidas novas') + '</p></div><div class="fdays" role="img" aria-label="Dias de treino do foco nesta semana">' + days + '</div>' +
    (over ? '<p class="muted">' + (!b ? 'A semana fechou sem partidas novas para medir.' : dn ? 'A semana fechou e o número caiu. Dá para passar ao próximo.' : 'A semana fechou e o número ainda não caiu. Mais uma semana costuma ajudar.') + '</p>' + (dn ? two('new', 'same') : two('same', 'new')) : '<button type="button" class="btn small" data-focogo>Treinar o foco</button>') + '</section>';
}
/* o cartão principal do Início: decide sozinho o que treinar */
function treinoCard() {
  const X = fichaResumo(), fo = X.on.length ? null : focoNow();
  return '<section class="pcard tnow"><div class="fi-h"><b>Treino de hoje</b><a class="lnk" href="#ficha">' + (X.on.length ? 'Mudar a ficha' : 'Montar a minha ficha') + '</a></div>' + (X.on.length ? '<div class="flist">' + X.on.slice(0, 4).map(k => fRow(k, Math.min(X.f.n, X.d.c[k] || 0), X.f.n)).join('') + '</div>' + (X.on.length > 4 ? '<p class="muted" style="font-size:13px">e mais ' + (X.on.length - 4) + '</p>' : '') : '<p class="muted">' + (fo ? '10 exercícios curtos para o seu foco da semana: ' + FOCO[fo.k].t.toLowerCase() + '.' : '10 exercícios curtos no seu nível: mate em 1, peça pendurada e garfo.') + '</p>') +
    '<button type="button" class="b3d rose" data-treinar>' + li('play', 20) + '<b>' + (X.done ? 'Mais uma rodada' : X.n ? 'Continuar o treino' : 'Treinar agora') + '</b></button>' + (X.done ? '<p class="pc-n">Ficha de hoje completa</p>' : '') + '</section>';
}

/* ---------- todos os treinos e ferramentas, numa tela só ---------- */
function renderTodos() {
  const row = (ic, t, d, a) => '<' + (a[0] === 'h' ? 'a' : 'button type="button"') + ' class="prow" ' + a + '><span class="pic">' + ic + '</span><span class="prow-t"><b>' + t + '</b><span>' + d + '</span></span>' + li('seta', 22) + '</' + (a[0] === 'h' ? 'a' : 'button') + '>', sec = (t, L) => '<section><h2 class="sec2">' + t + '</h2><div class="plist card2">' + L.map(x => row(...x)).join('') + '</div></section>';
  $('#tdMain').innerHTML = '<div class="pghead"><button class="rback" type="button" data-back aria-label="Voltar">' + li('volta', 22) + '</button><h1>Todos os treinos</h1></div><div class="tdg">' +
    sec('Exercícios', [[li('bandeira', 24), 'Rota 2200', 'Rapid e blitz: diagnóstico, plano do dia e prova', 'href="#rota"'], [li('alvo', 24), 'Guia de treino', 'O que treinar, com base nos seus erros', 'href="#guia"'], [li('quebra', 24), 'Ficha de treino', 'Escolha os temas e treine só eles', 'href="#ficha"'], [li('rep', 24), 'Seus erros, de novo', 'Posições das suas partidas', 'data-pz="mine"'], [li('bussola', 24), 'Coleções', 'Prontas ou criadas por você', 'href="#descobrir"'], [li('capelo', 24), 'Academia', 'Aulas, finais e visão de tabuleiro', 'href="#academia"'], [li('livro', 24), 'Biblioteca', 'Livros e estudos com revisão', 'href="#biblioteca"'], [li('rep', 24), 'Repertório', 'As suas aberturas', 'href="#repertorio"'], [li('grade', 24), 'Outros modos', 'Plano da semana, desafio e mais', 'href="#treino"']]) +
    sec('Jogar', [[li('cerebro', 24), 'Contra o computador', 'Stockfish ou Maia, no nível que quiser', 'data-playset="sf"'], [li('formas', 24), 'Com um amigo', 'Os dois neste aparelho', 'href="#mesa/amigo"'], [li('relogio', 24), 'Treino de relógio', 'Com meta de tempo', 'data-ar="open:clock"'], [li('trofeu', 24), 'Vitórias que escaparam', 'Recomece das suas partidas', 'data-ar="open:convert"'], [li('bandeira', 24), 'Jornada', 'O caminho do peão, terra por terra', 'href="#jornada"']]) +
    sec('Partidas e ferramentas', [[li('busca', 24), 'Revisar uma partida', 'Precisão, símbolos e o treinador', 'href="#analise"'], [li('mais', 24), 'Gravador', 'Anote uma partida lance a lance', 'href="#mesa/gravador"'], [li('relogio', 24), 'Relógio de xadrez', 'Para jogar no tabuleiro de verdade', 'href="#relogio"'], [li('estrela', 24), 'Compartilhar', 'Cartão da última partida analisada', 'data-sharelast']]) +
    '<section><h2 class="sec2">Hoje</h2>' + hojeHtml(S.games[0]) + '</section><section>' + conqHtml() + '</section></div>';
}

document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return; const q = s => t.closest(s), stay = () => { const y = scrollY; renderFicha(); scrollTo(0, y); }; let m;
  if (q('[data-treinar]')) { treinarAgora(); return; }
  if (q('[data-focogo]')) { focoGo(); return; }
  if (q('[data-focosel]')) { focoSheet(); return; }
  if ((m = q('[data-focoset]'))) { const f = store.get('foco', null); if (!f || f.k !== m.dataset.focoset) focoStart(m.dataset.focoset); closeSheet(); refreshShell(); return; }
  if ((m = q('[data-foconext]'))) { const f = store.get('foco', null); if (m.dataset.foconext === 'same') focoStart(f.k); else { const R = focoReady() ? focoRank().filter(x => x.k !== f.k) : []; focoStart(R.length ? R[0].k : f.k); } refreshShell(); return; }
  if ((m = q('[data-fmais]'))) { if (m.dataset.fmais === 'foco') focoGo(); else treinarAgora(); return; }
  if ((m = q('[data-ftema]'))) { const k = m.dataset.ftema, on = fichaOn(), i = on.indexOf(k), fck = m.classList.contains('fck'); if (i >= 0) on.splice(i, 1); else if (on.length >= 12) { toast('Até 12 temas por ficha'); return; } else on.push(k); fichaSet({ on }); haptic('move'); stay(); const b = fck && $('#fiMain .fck[data-ftema="' + k + '"]'); if (b) b.focus({ preventScroll: true }); return; }
  if ((m = q('[data-fopt]'))) { const [k, v] = m.dataset.fopt.split(':'); fichaSet({ [k]: k === 'lv' ? v : +v }); stay(); return; }
  if ((m = q('[data-fpre]'))) { fichaSet({ on: m.dataset.fpre === 'x' ? [] : FPRE[+m.dataset.fpre][1].slice() }); stay(); return; }
  if ((m = q('[data-fnew]'))) { fichaBuscar(m); return; }
  if (q('[data-fsave]')) { mcOpen(fichaOn(), 40); }
});
