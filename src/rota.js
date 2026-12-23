/* ============================================================
   Rota 2200: um caminho para o rapid e outro para o blitz.
   Cada um lê só as partidas do seu ritmo: o que você deixa de ver, se o seu jeito
   de jogar combina com a abertura, o relógio, o treino do dia e uma prova a cada 4 semanas.
   ============================================================ */
const RTC = { blitz: { t: 'Blitz', meta: 2200, passo: 100, lim: 15, jogos: 6, dica: 'de preferência em 5 minutos' }, rapid: { t: 'Rapid', meta: 2200, passo: 50, lim: 60, jogos: 1, dica: 'de 10 ou 15 minutos' } };
const RTN = 160; // partidas analisadas que entram na leitura
const rtGet = () => Object.assign({ tc: 'blitz', prova: [], d: {}, set: {}, pl: {} }, store.get('rota', {}));
function rtSet(o) { store.set('rota', Object.assign(rtGet(), o, { t: Date.now() })); cloudPrefsPush(); }
const rtTc = () => { const v = rtGet().tc; return RTC[v] ? v : 'blitz'; };
const rtJogos = tc => S.games.filter(g => g.tc === tc);
const rtAnal = tc => analyzedGames().filter(g => g.tc === tc);
/* com menos de 8 partidas analisadas do ritmo, a leitura usa todas e avisa */
const rtPouco = tc => rtAnal(tc).length < 8;
const rtBase = tc => (rtPouco(tc) ? analyzedGames() : rtAnal(tc)).slice().sort((a, b) => b.end - a.end);

/* ---------- cada lance do meio-jogo: a posição pedia ação ou calma? o que foi jogado? ---------- */
const rtFil = (sq, c) => c === 'w' ? +sq[1] : 9 - +sq[1];
function rtAtivo(m) {
  if (m.captured || m.promotion || /[+#]/.test(m.san)) return true;
  const a = rtFil(m.from, m.color), b = rtFil(m.to, m.color);
  if (m.piece !== 'p') return b >= 5 && b > a;
  if (b >= 5 || ('fgh'.includes(m.to[0]) && b - a === 2)) return true;
  const B = parseBoard(m.after), i = sqI(m.to), f = i % 8, up = m.color === 'w' ? 8 : -8; // ruptura: o peão passa a atacar um peão
  return [-1, 1].some(d => { const x = f + d >= 0 && f + d < 8 ? B[i + up + d] : null; return !!(x && x.t === 'p' && x.c !== m.color); });
}
/* [lance, quem, tipo do melhor, tipo do jogado, perda, sinais do melhor] */
function rtLances(P) {
  if (P.rt && P.rtS === P.asig) return P.rt; const out = [];
  for (let i = 16; i < P.moves.length; i++) {
    const e = P.evs[i], c = P.cls[i]; if (!e || !e.best || !c || c.k === 'forced' || c.k === 'book' || c.dz || c.wb < 8 || c.wb > 95) continue;
    const b = (lineSan(P.fens[i], [e.best])[0] || {}).m; if (!b) continue; const a = rtFil(b.from, b.color), z = rtFil(b.to, b.color), dist = Math.max(Math.abs(b.from.charCodeAt(0) - b.to.charCodeAt(0)), Math.abs(b.from[1] - b.to[1]));
    out.push({ i, eu: P.moves[i].color === P.g.c, fim: phAt(P, i) === 'final', pede: rtAtivo(b) ? 'a' : 'c', fez: rtAtivo(P.moves[i]) ? 'a' : 'c', l: c.loss, bad: !!BAD[c.k], v: [b.piece, /[+#]/.test(b.san) ? 'xeque' : b.captured ? 'captura' : 'quieto', z < a ? 'recua' : '', dist >= 4 ? 'longe' : ''].filter(Boolean) });
  }
  P.rt = out; P.rtS = P.asig; return out;
}
const RTV = { n: ['lances de cavalo', 'Antes de decidir, olhe todos os saltos dos seus cavalos.'], b: ['lances de bispo', 'Percorra as diagonais inteiras, inclusive para trás.'], r: ['lances de torre', 'Procure a coluna aberta e a sétima fileira.'], q: ['lances de dama', 'Veja as casas em que a dama ataca duas coisas.'], p: ['lances de peão', 'Pergunte se há uma ruptura antes de mexer uma peça.'], k: ['lances de rei', 'No final, o rei é uma peça de ataque.'], xeque: ['xeques', 'Conte todos os xeques, mesmo os que parecem ruins.'], captura: ['capturas', 'Liste todas as capturas antes de escolher.'], quieto: ['lances quietos', 'Quando não há golpe, melhore a pior peça.'], recua: ['lances para trás', 'O olho só procura para a frente. Inclua os recuos.'], longe: ['lances de longo alcance', 'Olhe as linhas de ponta a ponta do tabuleiro.'] };

/* ---------- abertura e plano ---------- */
const RTPL = new Map();
function rtPlano(g) { const k = g.c + String(g.op || ''); let v = RTPL.get(k); if (v === undefined) { const n = String(g.op || '').replace(/['’]/g, ''); v = PLANOS.find(p => p.c === g.c && p.re.test(n)) || null; RTPL.set(k, v); } return v; }
const rtPts = L => L.length ? L.reduce((s, g) => s + (rk(g) === 'W' ? 1 : rk(g) === 'D' ? .5 : 0), 0) / L.length * 100 : null;
/* o lance da ruptura e se ela saiu até o 18º lance */
function rtRup(g, p) { const L = String(g.mv || '').split(' ', 36), a = g.c === 'w' ? 0 : 1; for (let i = a + 6; i < L.length; i += 2) if (p.rup.includes(L[i].replace(/[+#!?]/g, ''))) return i; return -1; }

/* ---------- a leitura completa de um ritmo ---------- */
const RT = { d: {}, k: {}, busy: '' };
async function rtLer(tc) {
  const key = dataKey(), L = rtBase(tc).slice(0, RTN), D = { n: 0, pouco: rtPouco(tc), me: { aa: 0, ac: 0, ca: 0, cc: 0 }, op: { aa: 0, ac: 0, ca: 0, cc: 0 }, eme: { aa: 0, ac: 0, ca: 0, cc: 0 }, v: {}, tot: [0, 0], cego: 0, perdeu: 0, rap: 0, gra: 0, conv: [0, 0], ab: {} };
  let t = performance.now(); const pausa = async () => { if (performance.now() - t > 9) { await cede(); t = performance.now(); } };
  for (const g of L) {
    const P = prep(g); await pausa(); if (!P.cls) continue; D.n++; const p = rtPlano(g), A = p ? D.ab[p.id] = D.ab[p.id] || { n: 0, f: 0, e: 0 } : null, sp0 = spentList(g), low = (+g.ctl || 0) * .15; if (A) A.n++;
    for (const x of rtLances(P)) {
      if (!x.fim) { const q = x.pede + x.fez; D[x.eu ? 'me' : 'op'][q]++; if (x.eu && x.bad) { D.eme[q]++; if (A && x.l >= 10) { if (q === 'ca') A.f++; if (q === 'ac') A.e++; } } }
      if (!x.eu) continue; D.tot[1]++; if (x.bad) D.tot[0]++; for (const k of x.v) { const r = D.v[k] = D.v[k] || [0, 0]; r[1]++; if (x.bad) r[0]++; }
      if (x.l >= 20 && sp0 && sp0[x.i] != null && g.clk && g.clk[x.i] > low) { D.gra++; if (sp0[x.i] <= (tc === 'blitz' ? 2 : 5)) D.rap++; }
    }
    for (const e of gErros(P)) { if (e.leve) continue; if (e.a.includes('fund')) D.cego++; else if (e.a.includes('tat')) D.perdeu++; }
    if (P.evs.slice(10).some(e => sideWp(e, g.c) >= 85)) { D.conv[1]++; D.conv[0] += rk(g) === 'W' ? 1 : rk(g) === 'D' ? .5 : 0; }
    await pausa();
  }
  RT.d[tc] = D; RT.k[tc] = key; return D;
}
function rtDados(tc) {
  if (RT.d[tc] && RT.k[tc] === dataKey()) return RT.d[tc];
  if (!RT.busy && S.games.length) {
    RT.busy = tc; setTimeout(async () => {
      try { if (!analyzedReady()) await warmPrep(); await guiaAquece(rtBase(tc).slice(0, RTN)); await rtLer(tc); } catch (e) { console.warn('rota', e); RT.k[tc] = dataKey(); RT.d[tc] = RT.d[tc] || { n: 0 }; }
      RT.busy = ''; if (S.view === 'rota' || S.view === 'inicio') refreshShell();
    }, 80);
  }
  return RT.d[tc] || null;
}

/* ---------- rating e degraus ---------- */
function rtRating(tc) {
  const G = rtJogos(tc).filter(g => g.mR && !g.pf).sort((a, b) => b.end - a.end); if (!G.length) return null;
  const now = G[0].mR, lim = G[0].end - 30 * 86400, old = G.find(g => g.end < lim) || G[G.length - 1], R = RTC[tc], deg = Math.min(R.meta, (Math.floor(now / R.passo) + 1) * R.passo), W = G.slice(0, 30), ini = W.map(g => g.mR);
  return { now, d: G.length > 5 ? now - old.mR : null, deg, falta: Math.max(0, R.meta - now), n: G.length, spark: G.slice(0, 40).map(g => g.mR).reverse(), min: Math.min(...ini), hoje: G.filter(g => dayKey(new Date(g.end * 1000)) === dayKey(new Date())).length, sem: G.filter(g => g.end * 1000 >= +weekStart(new Date())).length };
}

/* ---------- o que está custando ---------- */
const rtPc = (a, b) => b ? a / b * 100 : 0;
function rtAchados(tc, D) {
  const out = []; if (!D || !D.n) return out; const me = D.me, op = D.op, base = rtPc(D.tot[0], D.tot[1]);
  // 1. o que você deixa de ver
  const V = Object.entries(D.v).filter(([k, v]) => RTV[k] && v[1] >= 60).map(([k, v]) => ({ k, p: rtPc(v[0], v[1]), n: v[1] })).filter(x => x.p - base > 170 * Math.sqrt(base / 100 * (1 - base / 100) / x.n)) /* só o que a amostra sustenta */.sort((a, b) => (b.p - base) * Math.sqrt(b.n) - (a.p - base) * Math.sqrt(a.n)).slice(0, 2), tx = D.cego + D.perdeu;
  if (V.length || tx >= 6) {
    const mais = D.cego >= D.perdeu;
    out.push({ ic: 'busca', t: 'O que você deixa de ver', h: (V.length ? 'Você erra mais quando o melhor é um destes: ' + V.map(x => '<b>' + RTV[x.k][0] + '</b> (' + sp(x.p) + '% de erro)').join(' e ') + '. A sua média é ' + sp(base) + '%.' : '') + (tx >= 6 ? ' Nos lances graves, ' + (mais ? 'o mais comum é <b>não ver a resposta do adversário</b>: ' + D.cego + ' vezes, contra ' + D.perdeu + ' golpes seus que passaram.' : 'o mais comum é <b>deixar passar o seu próprio golpe</b>: ' + D.perdeu + ' vezes, contra ' + D.cego + ' respostas do adversário não vistas.') : ''), d: V.length ? RTV[V[0].k][1] : mais ? 'Antes de soltar a peça, procure a melhor resposta dele.' : 'A cada lance do adversário, pergunte o que ele deixou solto.', b: ['rec', 'Treinar reconhecimento'] });
  }
  // 2. ação ou calma
  const agi = rtPc(me.aa + me.ca, me.aa + me.ca + me.ac + me.cc), agiO = rtPc(op.aa + op.ca, op.aa + op.ca + op.ac + op.cc), nC = me.ca + me.cc, nA = me.aa + me.ac;
  if (nC + nA >= 150) {
    const f = D.eme.ca, e = D.eme.ac, forca = f >= e, igual = Math.abs(f - e) < 1.6 * Math.sqrt(f + e);
    out.push({ ic: 'bussola', t: agi > agiO + 4 ? 'Você joga para a frente' : agi < agiO - 4 ? 'Você joga com cautela' : 'Seu estilo é equilibrado', h: Math.round(agi) + '% dos seus lances no meio-jogo são de ação (xeque, captura, ruptura ou avanço). Seus adversários fazem ' + Math.round(agiO) + '%. ' + (igual ? 'Você erra quase igual dos dois lados: <b>' + f + '</b> vezes por forçar quando a posição pedia calma e <b>' + e + '</b> por esperar quando ela pedia ação.' : forca ? 'O que mais custa é <b>forçar quando a posição pedia calma</b>: ' + D.eme.ca + ' erros, contra ' + D.eme.ac + ' por esperar demais.' : 'O que mais custa é <b>esperar quando a posição pedia ação</b>: ' + D.eme.ac + ' erros, contra ' + D.eme.ca + ' por forçar.'), d: igual ? 'Antes de cada lance, decida primeiro: esta posição pede ação ou uma peça melhor?' : forca ? 'Antes de atacar, conte: tenho mais peças ali do que ele?' : 'Se o seu lance não muda nada, procure uma ruptura.', b: ['plano', 'Treinar ação ou calma'] });
  }
  // 3. relógio
  const G = rtJogos(tc).slice().sort((a, b) => b.end - a.end).slice(0, 300), P = G.filter(g => rk(g) === 'L'), to = P.filter(g => g.res === 'timeout').length, lon = P.filter(g => String(g.mv).split(' ').length >= 90), tl = lon.filter(g => g.res === 'timeout').length, segs = tc === 'blitz' ? 2 : 5;
  if (P.length >= 10 && (rtPc(to, P.length) >= 12 || (D.gra >= 8 && rtPc(D.rap, D.gra) >= 20))) out.push({ ic: 'relogio', t: 'Relógio', h: (to ? '<b>' + Math.round(rtPc(to, P.length)) + '%</b> das suas derrotas são por tempo' + (lon.length >= 8 ? '. Nas partidas de 45 lances ou mais, ' + Math.round(rtPc(tl, lon.length)) + '%' : '') + '.' : '') + (D.gra >= 8 ? ' E ' + D.rap + ' dos ' + D.gra + ' erros graves com tempo sobrando saíram em até ' + segs + ' segundos.' : ''), d: 'Jogue rápido o que é simples e guarde o tempo para capturas, xeques e trocas.', b: ['relogio', 'Treino de relógio'] });
  // 4. vitórias que escapam
  if (D.conv[1] >= 8) { const c = rtPc(D.conv[0], D.conv[1]); if (c < 88) out.push({ ic: 'trofeu', t: 'Vitórias que escapam', h: 'Em ' + D.conv[1] + ' partidas você chegou a 85% de chance de vencer e fez <b>' + Math.round(c) + '%</b> dos pontos.', d: 'Com vantagem, troque peças, tire o contrajogo e só depois ataque.', b: ['conv', 'Treinar conversão'] }); }
  return out;
}
/* aberturas do ritmo, com o encaixe entre o plano e o que você faz */
function rtAberturas(tc, D) {
  const by = new Map(), G = rtJogos(tc).slice().sort((a, b) => b.end - a.end).slice(0, 600); for (const g of G) { const p = rtPlano(g); if (!p) continue; let x = by.get(p.id); if (!x) by.set(p.id, x = { p, L: [], s: [], n: [] }); x.L.push(g); const i = rtRup(g, p); if (String(g.mv).split(' ').length >= 30) (i >= 0 ? x.s : x.n).push(g); }
  const tot = rtPts(G), min = Math.max(5, Math.round(G.length * .015)), L = [...by.values()].filter(x => x.L.length >= min).sort((a, b) => b.L.length - a.L.length).slice(0, 10).map(x => {
    const v = rtPts(x.L), a = D && D.ab && D.ab[x.p.id], c = x.p.r === 'c', ag = x.p.r === 'a'; let al = '';
    if (a && a.n >= 5) { const df = 1.2 * Math.sqrt(a.f + a.e); if (!ag && a.f - a.e >= Math.max(3, df)) al = 'Em ' + a.n + ' partidas analisadas, você errou ' + a.f + ' vezes por forçar e ' + a.e + ' por esperar, e esta abertura ' + (c ? 'pede calma' : 'pede preparo') + '.'; else if (!c && a.e - a.f >= Math.max(3, df)) al = 'Em ' + a.n + ' partidas analisadas, você errou ' + a.e + ' vezes por esperar e ' + a.f + ' por forçar, e esta abertura ' + (ag ? 'pede ação' : 'dá chances de agir') + '.'; }
    return { p: x.p, n: x.L.length, v, dif: v - tot, al, rup: x.s.length + x.n.length >= 8 && x.n.length ? { p: rtPc(x.s.length, x.s.length + x.n.length), s: x.s.length >= 8 ? rtPts(x.s) : null, n: x.n.length >= 8 ? rtPts(x.n) : null } : null };
  });
  const R = {}; for (const g of G) { const p = rtPlano(g); if (p) (R[p.r] = R[p.r] || []).push(g); }
  return { L, tot, n: G.length, R: ['a', 'e', 'c'].filter(k => R[k] && R[k].length >= 20).map(k => ({ k, n: R[k].length, v: rtPts(R[k]) })) };
}

/* ---------- o treino do dia ---------- */
function rtDia(tc) { const k = dayKey(new Date()), d = rtGet().d; return (d.k === k && d[tc]) || {}; }
function rtMarca(tc, s, n) { const k = dayKey(new Date()), o = rtGet().d, d = o.k === k ? o : { k }; d[tc] = d[tc] || {}; d[tc][s] = (d[tc][s] || 0) + (n || 1); rtSet({ d }); }
const rtUltProva = tc => rtGet().prova.filter(x => x.tc === tc).sort((a, b) => b.t - a.t)[0] || null;
const rtProvaDue = tc => { const u = rtUltProva(tc); return !u || Date.now() - u.t > 28 * 864e5; };
function rtPassos(tc) {
  const c = rtDia(tc), L = [], R = RTC[tc], hj = rtJogos(tc).filter(g => dayKey(new Date(g.end * 1000)) === dayKey(new Date())).length, dow = new Date().getDay(), top = (RT.d[tc] || {}).n ? guiaOrdem().find(k => k !== 'furo') : null;
  if (rtProvaDue(tc) || c.prova) L.push({ id: 'prova', t: rtUltProva(tc) ? 'Prova do mês' : 'Prova inicial', d: '20 posições, até ' + R.lim + ' segundos cada', ok: !!c.prova });
  if (tc === 'blitz') L.push({ id: 'rec', t: 'Reconhecimento', d: rtSetTxt(tc), ok: !!c.rec });
  else L.push({ id: 'calc', t: 'Cálculo sem mover as peças', d: '4 posições difíceis, a linha inteira de cabeça', ok: !!c.calc });
  if (top) L.push({ id: 'mine', t: 'Refaça os seus erros', d: 'Em ' + GUIA[top].t.toLowerCase() + ', o que mais custa agora', ok: (((guiaDia().c || {})[top] || {}).mine || 0) >= 3 });
  if (tc === 'rapid' && dow % 3 === 1) L.push({ id: 'fim', t: 'Um final essencial', d: 'Contra a tabela, até vencer ou empatar', ok: !!c.fim });
  else if (tc === 'rapid' && dow % 3 === 2) L.push({ id: 'conv', t: 'Converta uma vitória que escapou', d: 'Recomece de uma partida sua', ok: !!c.conv });
  else L.push({ id: 'plano', t: 'Ação ou calma?', d: '8 posições suas: o que a abertura e a posição pedem', ok: !!c.plano });
  L.push({ id: 'jogo', t: tc === 'blitz' ? 'Jogue até ' + R.jogos + ' partidas' : 'Jogue uma partida e revise', d: (hj ? plN(hj, 'partida', 'partidas') + ' hoje. ' : '') + (tc === 'blitz' ? cap(R.dica) + '. Pare depois de duas derrotas seguidas' : cap(R.dica) + '. Marque os seus erros antes de abrir o motor'), ok: hj >= 1 });
  return L;
}
function rtGo(s, tc) {
  tc = tc || rtTc();
  if (!s) { const p = rtPassos(tc).find(x => !x.ok); if (!p) { location.hash = 'rota'; return; } s = p.id; }
  if (s === 'mine') { const k = guiaOrdem().find(x => x !== 'furo'); if (k) guiaGo(k, 'mine'); else location.hash = 'guia'; return; }
  if (s === 'fim') { rtMarca(tc, 'fim'); openArena('end'); return; }
  if (s === 'conv') { rtMarca(tc, 'conv'); openArena('convert'); return; }
  if (s === 'relogio') { openArena('clock'); return; }
  if (s === 'jogo') { const g = S.games.find(x => x.tc === tc); if (tc === 'rapid' && g && S.an[g.id] && !store.get('self', {})[g.id]) { selfOpen(g.id); return; } window.open(S.plat === 'lichess' ? 'https://lichess.org/' : 'https://www.chess.com/play/online', '_blank', 'noopener'); return; }
  S.arena = { kind: s, lobby: true, tc }; if (location.hash === '#arena') { S.view = ''; route(); } else location.hash = 'arena';
}

/* ============================================================
   Treinos da rota
   ============================================================ */
KIND_LAB.rec = 'Rota 2200'; KIND_LAB.prova = 'Rota 2200'; KIND_LAB.calc = 'Rota 2200'; KIND_LAB.plano = 'Rota 2200';
const rtFimBtn = again => '<div class="vxacts" style="justify-content:center"><a class="btn primary" href="#rota">Voltar à rota</a>' + (again ? '<button class="btn" type="button" data-ar="go">' + again + '</button>' : '') + '</div>';
const rtBar = (i, n, ok) => '<div class="qprog" role="img" aria-label="' + i + ' de ' + n + '">' + Array.from({ length: n }, (_, k) => '<i class="' + (k < i - 1 ? 'on' : k === i - 1 ? 'cur' : '') + '"></i>').join('') + '</div>';
const rtMed = L => { const a = L.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };
const rtById = id => { if (!RT.ix || RT.ixL !== temaList()) { RT.ixL = temaList(); RT.ix = new Map(puzList().concat(RT.ixL).map(p => [p.id, p])); } return RT.ix.get(id); };

/* exercício com tempo por posição: um erro ou o fim do tempo encerra a posição */
const RTX = Object.assign(Object.create(ARX.lib), {
  needPrep: false, noLobby: true, nav: () => 'inicio', back: () => ['#rota', 'Voltar à rota'],
  load() {
    const A = S.arena; if (A.qi >= A.q.length) return this.finish(); const p = A.q[A.qi++], c = new Chess(p.fen);
    Object.assign(A, { p, fen: p.fen, k: 0, fail: false, hint: false, done: false, saw: false, used: 0, last: null, side: c.turn() === 'w' ? 'b' : 'w', d: null });
    AR.setLive(null); AR.setArrows([]); AR.setFlip(A.side === 'b'); AR.setPosition(p.fen, false); AR.setMarks({}); arHead(A.title, 'Você joga de ' + SIDE[A.side]); this.panel(); this.tick();
    const tok = A.tok = {}; setTimeout(() => { if (S.arena === A && A.tok === tok) this.reply(); }, 500);
  },
  tick() {
    stopArenaTimers(); const A = S.arena; let t = performance.now();
    ARTICK = setInterval(() => {
      if (S.arena !== A || A.done || A.end) { stopArenaTimers(); return; } const n = performance.now(), dt = n - t; t = n;
      if (document.hidden || S.view !== 'arena' || !A.k) return; A.used += Math.min(dt, 400); const b = $('#rtT'); if (b) b.style.transform = 'scaleX(' + Math.max(0, 1 - A.used / A.lim / 1000).toFixed(3) + ')';
      if (A.used >= A.lim * 1000) this.perdeu('tempo');
    }, 100);
  },
  move(f, t) { const A = S.arena; ARX.lib.move.call(this, f, t); if (S.arena === A && A.fail && !A.done) this.perdeu('erro'); },
  rate() { /* com tempo e repetição, não mexe no rating de exercícios */ },
  redraw() { const A = S.arena; if (!A.p) return this.start(); if (A.end) { AR.setPosition(A.fen, false); arHead(A.title, ''); return this.panel(); } AR.setFlip(A.side === 'b'); AR.setPosition(A.fen, false); arHead(A.title, 'Você joga de ' + SIDE[A.side]); if (!A.done) { if (A.k) this.arm(); this.tick(); } this.panel(); },
  solved() { const A = S.arena; if (A.done) return; A.done = true; A.ok++; A.res.push({ id: A.p.id, ok: 1, s: A.used / 1000, r: A.p.r }); AR.setLive(null); AR.setMarks(A.last ? { last: A.last, ok: A.last[1] } : {}); haptic('ok'); bumpDaily(); act('lib'); this.panel(); this.segue(500); },
  segue(ms) { const A = S.arena, tok = A.tok = {}; setTimeout(() => { if (S.arena === A && A.tok === tok && !A.end) this.load(); }, ms); },
  finish() { const A = S.arena; if (A.end) return; A.end = 1; stopArenaTimers(); AR.setLive(null); this.fim(A); this.panel(); }
});

/* ---------- Reconhecimento: a mesma série de 20 até sair no automático ---------- */
const RTSN = 20;
function rtSetNovo(tc) {
  const R = libRating() - 200, dn = new Set((rtGet().set[tc] || {}).ids || []), g = [...((guiaArea('tat').g) || []), ...((guiaArea('fund').g) || [])].map(x => x[0]), th = [...new Set(g.concat(['fork', 'hangingPiece', 'pin', 'mateIn1', 'discoveredAttack', 'backRankMate', 'skewer', 'mateIn2', 'trappedPiece', 'deflection']))].filter(k => TIDX.has(k)).slice(0, 8), ids = [];
  for (let k = 0; ids.length < RTSN && k < 400; k++) { const L = temaBy(th[k % th.length]).filter(p => p.mv.length <= 4 && Math.abs(p.r - R) <= (k < 80 ? 150 : k < 160 ? 300 : 900) && !dn.has(p.id)); if (!L.length) continue; const p = L[Math.floor(Math.random() * L.length)]; dn.add(p.id); ids.push(p.id); }
  return { ids, c: 0, h: [], t: Date.now() };
}
function rtSetAt(tc) { const s = rtGet().set, x = s[tc]; if (x && x.ids && x.ids.length && !x.fim && x.ids.every(rtById)) return x; const n = rtSetNovo(tc); s[tc] = Object.assign(n, { feitas: ((x || {}).feitas || 0) + (x && x.fim ? 1 : 0) }); rtSet({ set: s }); return s[tc]; }
function rtSetTxt(tc) { const x = rtGet().set[tc], h = x && !x.fim && x.h && x.h[x.h.length - 1]; return h ? 'Volta ' + (x.c + 1) + ' da mesma série. Na última: ' + h.ok + ' de ' + RTSN + ', ' + sp(h.s, 1) + ' s por posição' : 'Série nova: 20 posições, até 15 segundos cada'; }
ARX.rec = Object.assign(Object.create(RTX), {
  lobby() {
    const A = S.arena, tc = A.tc || (A.tc = rtTc()), x = rtSetAt(tc), p = rtById(x.ids[0]); arHead('Reconhecimento', 'A mesma série, até sair no automático'); lobbyPreview(p.fen, new Chess(p.fen).turn() === 'w' ? 'b' : 'w');
    acPanel('<p>No blitz não dá tempo de calcular tudo: você precisa reconhecer. São 20 posições fáceis de propósito, com os golpes que mais passam nas suas partidas. Você repete a mesma série em dias diferentes até acertar 18 em até 6 segundos cada. Aí vem outra.</p>' + (x.h.length ? '<div class="rt-h">' + x.h.slice(-6).map((h, i) => '<span><em>Volta ' + (x.h.length - Math.min(6, x.h.length) + i + 1) + '</em><b>' + h.ok + '/' + RTSN + '</b><i>' + sp(h.s, 1) + ' s</i></span>').join('') + '</div>' : '') + (x.feitas ? '<p class="muted">' + plN(x.feitas, 'série dominada', 'séries dominadas') + '</p>' : '') + '<div class="vxacts"><button class="btn primary" type="button" data-ar="go">' + (x.c ? 'Começar a volta ' + (x.c + 1) : 'Começar') + '</button></div>');
  },
  start() { stopArenaTimers(); const tc = (S.arena && S.arena.tc) || rtTc(), x = rtSetAt(tc); S.arena = { kind: 'rec', lobby: false, tc, title: 'Reconhecimento', lim: 15, q: shuffle(x.ids.map(rtById)), qi: 0, ok: 0, n: 0, res: [] }; arBoard(); $('#arClkTop').innerHTML = ''; $('#arClkBot').innerHTML = ''; this.load(); },
  async perdeu(por) {
    const A = S.arena; if (A.done) return; A.done = true; A.why = por; A.res.push({ id: A.p.id, ok: 0, s: A.lim, r: A.p.r }); stopArenaTimers(); AR.setLive(null); haptic('err'); act('feito'); const tok = A.tok = {}, viva = () => S.arena === A && A.tok === tok; this.panel(); await sleep(por === 'erro' ? 650 : 100); if (!viva()) return;
    // volta ao momento do erro e mostra a solução
    const c = new Chess(A.p.fen); for (let i = 0; i < A.k; i++) { const u = A.p.mv[i]; c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } A.fen = c.fen(); AR.setPosition(A.fen, true); await sleep(350);
    while (viva() && A.k < A.p.mv.length) { this.play(A.p.mv[A.k]); A.k++; AR.setMarks({ last: A.last }); await sleep(650); } if (viva()) { A.pode = 1; this.panel(); }
  },
  fim(A) {
    const s = rtGet().set, x = s[A.tc]; if (!x) return; const ok = A.ok, seg = rtMed(A.res.map(r => r.s)); x.h = (x.h || []).concat({ ok, s: +seg.toFixed(1), t: Date.now() }).slice(-20); x.c = (x.c || 0) + 1; A.seg = seg; A.dom = ok >= 18 && seg <= 6; if (A.dom) x.fim = 1; rtSet({ set: s }); rtMarca(A.tc, 'rec'); if (A.dom) sparkle($('#arPanel'));
  },
  panel() {
    const A = S.arena; if (!A || A.kind !== 'rec' || A.lobby) return; if (A.end) { const p = rtGet().set[A.tc].h, a = p[p.length - 2]; return acPanel('<div class="qend">' + ic3(A.dom ? 'medalha' : 'fogo', 76) + '<b>' + (A.dom ? 'Série dominada' : A.ok + ' de ' + A.q.length) + '</b><span class="muted">' + sp(A.seg, 1) + ' segundos por posição' + (a ? '. Na volta anterior: ' + a.ok + ' de ' + RTSN + ' em ' + sp(a.s, 1) + ' s' : '') + '</span></div><p class="muted" style="text-align:center">' + (A.dom ? 'A próxima série traz posições novas.' : 'Volte amanhã à mesma série. O descanso faz parte do treino.') + '</p>' + rtFimBtn('')); }
    acPanel(rtBar(A.qi, A.q.length) + '<div style="display:flex;justify-content:space-between;gap:8px"><span class="label">' + A.qi + ' de ' + A.q.length + '</span><span class="mono muted">' + A.ok + ' certas</span></div><div class="ac-timer" aria-hidden="true"><i id="rtT" style="transform:scaleX(' + Math.max(0, 1 - A.used / A.lim / 1000).toFixed(3) + ')"></i></div>' + (!A.done ? '<p><b>Ache o golpe.</b> O primeiro lance já vale.</p>' : A.res.length && A.res[A.res.length - 1].ok ? '<div class="fb ok">Certo em ' + sp(A.used / 1000, 1) + ' s.</div>' : '<div class="fb no">' + (A.why === 'tempo' ? 'Acabou o tempo.' : 'Não era esse.') + ' Veja o padrão: ' + esc(A.p.tx.map(i => TEMAS[i]).filter(t => t && t[2] !== 'fase' && t[2] !== 'final').map(t => t[1].toLowerCase()).slice(0, 2).join(' e ') || 'ganho de material') + '.</div>' + (A.pode ? '<div class="vxacts"><button class="btn primary" type="button" data-ar="lnext">' + (A.qi < A.q.length ? 'Próxima' : 'Ver resultado') + '</button></div>' : '')));
  },
  action(a) { const A = S.arena; if (a === 'lnext' && A.done && A.pode) { A.pode = 0; this.load(); } if (a === 'restart') this.start(); }
});

/* ---------- Prova: escada de dificuldade, sem dicas; mede se o treino está funcionando ---------- */
function rtProvaQ() {
  const R = Math.max(1000, Math.min(2200, libRating())), done = store.get('libDone', {}), used = new Set(rtGet().prova.flatMap(x => x.ids || [])), L = temaList().filter(p => done[p.id] == null && !used.has(p.id) && p.mv.length >= 2), out = [];
  for (let i = 0; i < 20; i++) { const alvo = R - 500 + i * 1000 / 19; let c = []; for (const w of [60, 150, 400, 3000]) { c = L.filter(p => Math.abs(p.r - alvo) <= w && !used.has(p.id)); if (c.length >= 3) break; } if (!c.length) break; const p = c[Math.floor(Math.random() * c.length)]; used.add(p.id); out.push(p); }
  return out;
}
/* o rating que melhor explica acertos e erros; com margem */
function rtEstima(res) {
  const ok = res.filter(r => r.ok).length, L = res.concat([{ r: rtMed(res.map(x => x.r)), ok: .5 }]); let lo = 300, hi = 3200; // meio ponto fictício evita infinito em 0 ou 20
  for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2, e = L.reduce((s, r) => s + 1 / (1 + Math.pow(10, (r.r - m) / 400)), 0); if (e < ok + .5) lo = m; else hi = m; }
  const v = L.reduce((s, r) => { const p = 1 / (1 + Math.pow(10, (r.r - lo) / 400)); return s + p * (1 - p); }, 0); return { r: Math.round(lo / 10) * 10, m: Math.round(1 / (Math.sqrt(v) * Math.LN10 / 400) / 10) * 10 };
}
ARX.prova = Object.assign(Object.create(RTX), {
  lobby() {
    const A = S.arena, tc = A.tc || (A.tc = rtTc()), u = rtGet().prova.filter(x => x.tc === tc); arHead('Prova de ' + RTC[tc].t.toLowerCase(), 'Para medir, não para treinar'); lobbyPreview('r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', 'w');
    acPanel('<p>20 posições novas, da mais fácil à mais difícil, com até ' + RTC[tc].lim + ' segundos cada. Sem dica e com uma tentativa só. Repita a cada 4 semanas: se o número subir, o treino está funcionando.</p>' + rtProvaHist(u) + '<div class="vxacts"><button class="btn primary" type="button" data-ar="go">Começar a prova</button></div>');
  },
  start() { stopArenaTimers(); const tc = (S.arena && S.arena.tc) || rtTc(); S.arena = { kind: 'prova', lobby: false, tc, title: 'Prova de ' + RTC[tc].t.toLowerCase(), lim: RTC[tc].lim, q: rtProvaQ(), qi: 0, ok: 0, n: 0, res: [] }; arBoard(); $('#arClkTop').innerHTML = ''; $('#arClkBot').innerHTML = ''; this.load(); },
  perdeu() { const A = S.arena; if (A.done) return; A.done = true; A.tok = {}; A.res.push({ id: A.p.id, ok: 0, s: A.used / 1000, r: A.p.r }); stopArenaTimers(); AR.setLive(null); haptic('err'); act('feito'); this.panel(); this.segue(700); },
  fim(A) {
    const E = rtEstima(A.res), d = store.get('libDone', {}); for (const r of A.res) d[r.id] = r.ok ? 1 : 0; store.set('libDone', d); A.E = E; A.ant = rtUltProva(A.tc);
    rtSet({ prova: rtGet().prova.concat({ t: Date.now(), tc: A.tc, ok: A.ok, n: A.res.length, r: E.r, m: E.m, s: +rtMed(A.res.map(r => r.s)).toFixed(1), ids: A.res.map(r => r.id) }).slice(-40) }); rtMarca(A.tc, 'prova');
  },
  panel() {
    const A = S.arena; if (!A || A.kind !== 'prova' || A.lobby) return;
    if (A.end) { const x = A.ant, df = x ? A.E.r - x.r : 0, er = A.res.filter(r => !r.ok).length; return acPanel('<div class="qend">' + ic3('pergaminho', 76) + '<b>' + A.E.r + '</b><span class="muted">' + A.ok + ' de ' + A.res.length + ' certas. A margem é de ' + A.E.m + ' pontos para mais ou para menos</span></div><p class="muted" style="text-align:center">' + (x ? (Math.abs(df) <= Math.max(A.E.m, x.m) ? 'Perto da prova anterior (' + x.r + '): ainda não dá para dizer que mudou.' : df > 0 ? 'Subiu ' + df + ' desde a prova anterior.' : 'Caiu ' + -df + ' desde a prova anterior.') : 'Este é o seu ponto de partida.') + ' É um rating de exercícios, não de partidas.</p>' + (er ? '<div class="vxacts" style="justify-content:center"><button class="btn" type="button" data-ar="rever">Rever ' + (er === 1 ? 'a que errei' : 'as ' + er + ' que errei') + '</button></div>' : '') + rtFimBtn('')); }
    acPanel(rtBar(A.qi, A.q.length) + '<div style="display:flex;justify-content:space-between;gap:8px"><span class="label">' + A.qi + ' de ' + A.q.length + '</span></div><div class="ac-timer" aria-hidden="true"><i id="rtT" style="transform:scaleX(' + Math.max(0, 1 - A.used / A.lim / 1000).toFixed(3) + ')"></i></div><p>' + (A.done ? 'Anotado.' : '<b>' + SIDEC[A.side] + ' jogam.</b> Uma tentativa só.') + '</p>' + (A.done ? '' : '<div class="vxacts"><button class="btn small" type="button" data-ar="passo">Não sei</button></div>'));
  },
  action(a) { const A = S.arena; if (a === 'passo' && !A.done) return this.perdeu(); if (a === 'rever' && A.end) openQueue({ title: 'O que você errou na prova', sub0: '', q: A.res.filter(r => !r.ok).map(r => rtById(r.id)).filter(Boolean), rota: 1 }); }
});
const rtProvaHist = u => u.length ? '<div class="rt-h">' + u.slice().sort((a, b) => a.t - b.t).slice(-6).map(x => '<span><em>' + dateLabel(x.t / 1000) + '</em><b>' + x.r + '</b><i>' + x.ok + '/' + x.n + '</i></span>').join('') + '</div>' : '';
{ const C = ARX.col, nav = C.nav, back = C.back, end = C.endPanel; C.nav = () => S.arena && S.arena.rota ? 'inicio' : nav(); C.back = () => S.arena && S.arena.rota ? ['#rota', 'Voltar à rota'] : back(); C.endPanel = function () { const A = S.arena; if (!A.rota) return end.call(this); acPanel('<div class="qend">' + ic3('medalha', 76) + '<b>Revisão feita</b><span class="muted">' + A.ok + ' de ' + A.q.length + ' de primeira</span></div>' + rtFimBtn('')); }; }

/* ---------- Cálculo: o tabuleiro não anda; você toca a casa de saída e a de chegada ---------- */
function rtCalcQ(n) {
  const R = Math.max(1700, libRating() + 100), d = store.get('libDone', {}), L = temaList().filter(p => p.mv.length >= 6 && d[p.id] == null), out = [];
  for (let i = 0; i < n; i++) { let c = []; for (const w of [120, 300, 600, 3000]) { c = L.filter(p => Math.abs(p.r - R - i * 60) <= w && !out.includes(p)); if (c.length >= 3) break; } if (!c.length) break; out.push(c[Math.floor(Math.random() * c.length)]); } return out;
}
ARX.calc = Object.assign(Object.create(ARX.lib), {
  needPrep: false, nav: () => 'inicio', back: () => ['#rota', 'Voltar à rota'],
  lobby() { const A = S.arena; A.tc = A.tc || rtTc(); arHead('Cálculo', 'A linha inteira, sem mover as peças'); lobbyPreview('r2q1rk1/ppp2ppp/2n1bn2/2b1p3/4P3/2NP1N2/PPP1BPPP/R1BQ1RK1 w - - 0 9', 'w'); acPanel('<p>O tabuleiro fica parado. Toque a casa de onde a peça sai e a casa para onde ela vai. O app escreve a resposta do adversário, e você segue calculando sem ver as peças andarem.</p><p class="muted">Sem relógio e sem dica. No rapid, é este trabalho que separa quem vê três lances de quem vê seis.</p><div class="vxacts"><button class="btn primary" type="button" data-ar="go">Começar (4 posições)</button></div>'); },
  start() { stopArenaTimers(); const tc = (S.arena && S.arena.tc) || rtTc(); S.arena = { kind: 'calc', lobby: false, tc, title: 'Cálculo', q: rtCalcQ(4), qi: 0, ok: 0, n: 0 }; arBoard(); $('#arClkTop').innerHTML = ''; $('#arClkBot').innerHTML = ''; this.load(); },
  load() {
    const A = S.arena; if (A.qi >= A.q.length) { A.end = 1; rtMarca(A.tc, 'calc'); return this.panel(); } const p = A.q[A.qi++], c = new Chess(p.fen), u = p.mv[0], m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    Object.assign(A, { p, base: c.fen(), fen: c.fen(), k: 1, fail: false, done: false, saw: false, sel: null, msg: '', L: [], err: 0, d: null, side: c.turn(), last: [m.from, m.to], n0: 1 }); AR.setLive(null); AR.setArrows([]); this.redraw();
  },
  redraw() { const A = S.arena; if (!A.p) return this.start(); AR.setFlip(A.side === 'b'); AR.setPosition(A.done || A.end ? A.fen : A.base, false); AR.setMarks(A.done ? {} : { last: A.last, sel: A.sel }); arHead(A.title, 'Você joga de ' + SIDE[A.side]); this.panel(); },
  tap(e) {
    const A = S.arena; if (A.done || A.end || !A.p) return; const i = AR.sqAt(e); if (i == null) return; const q = iSq(i), B = parseBoard(A.fen), x = B[i];
    if (x && x.c === A.side) { A.sel = q; A.msg = ''; AR.setMarks({ last: A.last, sel: q }); this.panel(); return; }
    if (!A.sel) { A.msg = 'vazia'; this.panel(); return; }
    const f = A.sel, want = A.p.mv[A.k], c = new Chess(A.fen); A.sel = null; let m = null; try { m = c.move({ from: f, to: q, promotion: want.slice(0, 4) === f + q && want[4] ? want[4] : 'q' }); } catch (z) { m = null; }
    AR.setMarks({ last: A.last }); if (!m) { A.msg = 'ilegal'; this.panel(); return; }
    if (f + q === want.slice(0, 4) || (A.k === A.p.mv.length - 1 && c.isCheckmate())) {
      A.L.push(m.san); A.k++; if (A.k < A.p.mv.length) { const u = A.p.mv[A.k], r = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); A.L.push(r.san); A.k++; } A.fen = c.fen(); A.msg = 'ok'; haptic('move'); if (A.k >= A.p.mv.length) return this.fecha(); this.panel(); return;
    }
    A.bad = fig(m.san); A.err++; A.msg = 'no'; haptic('err'); if (!A.fail) { A.fail = true; this.rate(0); } this.panel();
  },
  async fecha() {
    const A = S.arena; A.done = true; if (!A.fail) { this.rate(1); A.ok++; haptic('ok'); bumpDaily(); act('lib'); } else act('feito'); this.panel(); const tok = A.tok = {}; const c = new Chess(A.base); AR.setPosition(A.base, false); let k = 1;
    while (S.arena === A && A.tok === tok && k < A.p.mv.length) { await sleep(560); if (S.arena !== A || A.tok !== tok || S.view !== 'arena') break; const u = A.p.mv[k++], m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); AR.setPosition(c.fen(), true); AR.setMarks({ last: [m.from, m.to] }); }
    if (S.arena === A && A.tok === tok) { const z = new Chess(A.base); for (const u of A.p.mv.slice(1)) z.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); A.fen = z.fen(); }
  },
  linha(A) { let n = A.n0, h = '', b = A.side === 'b'; A.L.forEach((s, i) => { const w = (i % 2 === 0) !== b; if (w) h += (i ? ' ' : '') + n + '. ' + esc(fig(s)); else { h += (i === 0 ? n + '... ' : ' ') + esc(fig(s)); n++; } }); return h; },
  panel() {
    const A = S.arena; if (!A || A.kind !== 'calc' || A.lobby) return; if (A.end) return acPanel('<div class="qend">' + ic3('medalha', 76) + '<b>Cálculo de hoje feito</b><span class="muted">' + A.ok + ' de ' + A.q.length + ' sem nenhum erro</span></div>' + rtFimBtn('Mais 4 posições'));
    const M = { ok: 'Certo. Siga calculando a partir daí.', no: (A.bad || '') + ' não é o lance. Refaça a conta desde o começo.', vazia: 'Na posição que você calculou, não há peça sua nessa casa.', ilegal: 'Esse lance não é possível na posição calculada.' };
    acPanel(rtBar(A.qi, A.q.length) + '<div style="display:flex;justify-content:space-between;gap:8px"><span class="label">' + A.qi + ' de ' + A.q.length + '</span><span class="mono muted">Rating ' + A.p.r + '</span></div><div class="rt-ln mono" aria-live="polite">' + (A.L.length ? this.linha(A) : '<span class="muted">A sua linha aparece aqui</span>') + '</div>' + (A.done ? '<div class="fb ' + (A.fail ? 'hint' : 'ok') + '">' + (A.saw ? 'Esta era a linha. Percorra de novo na cabeça antes de seguir.' : A.fail ? 'Você chegou ao fim, com correções no caminho.' : 'Linha completa, sem mover uma peça.') + '</div><div class="vxacts"><button class="btn primary" type="button" data-ar="lnext">' + (A.qi < A.q.length ? 'Próxima' : 'Concluir') + '</button><button class="btn small" type="button" data-guardar>Guardar</button></div>' : (A.msg ? '<div class="fb ' + (A.msg === 'ok' ? 'ok' : A.msg === 'no' ? 'no' : 'hint') + '">' + M[A.msg] + '</div>' : '<p><b>' + SIDEC[A.side] + ' jogam.</b> ' + (A.sel ? 'Agora toque a casa de chegada.' : 'Calcule até o fim e toque a casa de saída.') + '</p>') + '<div class="vxacts"><button class="btn small" type="button" data-ar="lsol">Ver a linha</button></div>'));
  },
  action(a) { const A = S.arena; if (a === 'restart') return this.start(); if (a === 'lnext' && A.done) return this.load(); if (a === 'lsol' && !A.done) { A.saw = true; if (!A.fail) { A.fail = true; this.rate(0); } const c = new Chess(A.fen); while (A.k < A.p.mv.length) { const u = A.p.mv[A.k++]; A.L.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); } A.sel = null; return this.fecha(); } }
});

/* ---------- Ação ou calma? posições suas em que o tipo de lance decidiu ---------- */
function rtPool(tc) {
  const out = []; for (const g of rtBase(tc).slice(0, 150)) { const P = prepIf(g); if (!P || !P.cls) continue; const p = rtPlano(g); for (const x of rtLances(P)) if (x.eu && !x.fim && x.l >= 10 && x.pede !== x.fez) out.push({ gid: g.id, i: x.i, pede: x.pede, l: x.l, p }); } return out;
}
ARX.plano = {
  needPrep: true, nav: () => 'inicio', back: () => ['#rota', 'Voltar à rota'],
  lobby() {
    const A = S.arena; A.tc = A.tc || rtTc(); const n = rtPool(A.tc).length; arHead('Ação ou calma?', 'O que a posição pede'); lobbyPreview('rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3', 'w');
    acPanel('<p>Atacar numa abertura calma, ou esperar numa que pede iniciativa, custa pontos mesmo sem capivarada. Estas posições são das suas partidas. Diga se a hora era de agir ou de melhorar as peças, e compare com o motor.</p><p class="muted"><b>Agir</b> é dar xeque, capturar, romper com um peão ou avançar uma peça no campo dele. <b>Melhorar</b> é reagrupar, defender ou preparar.</p>' + (n >= 4 ? '<div class="vxacts"><button class="btn primary" type="button" data-ar="go">Começar (' + Math.min(8, n) + ' posições)</button></div>' : '<p>Ainda faltam partidas analisadas para montar este treino.</p><div class="vxacts"><button class="btn primary" type="button" data-rtan="' + A.tc + '">Analisar mais 10</button></div>'));
  },
  start() {
    stopArenaTimers(); const tc = (S.arena && S.arena.tc) || rtTc(), vis = rtGet().pl, k = x => x.gid + ':' + x.i, T = shuffle(rtPool(tc)).sort((a, b) => (vis[k(a)] || 0) - (vis[k(b)] || 0)), a = T.filter(x => x.pede === 'a').slice(0, 4), c = T.filter(x => x.pede === 'c').slice(0, 4), L = a.concat(c); for (const x of T) if (L.length < Math.min(8, T.length) && !L.includes(x)) L.push(x);
    if (!L.length) return this.lobby(); S.arena = { kind: 'plano', lobby: false, tc, title: 'Ação ou calma?', items: shuffle(L), r: 0, ok: 0 }; arBoard(); $('#arClkTop').innerHTML = ''; $('#arClkBot').innerHTML = ''; AR.setLive(null); this.load();
  },
  load() { const A = S.arena, x = A.items[A.r], g = S.games.find(y => y.id === x.gid), P = prep(g), pm = P.moves[x.i - 1]; Object.assign(A, { g, P, x, pick: null, fen: P.fens[x.i], last: pm ? [pm.from, pm.to] : null }); this.redraw(); },
  redraw() {
    const A = S.arena; if (!A.items) return this.start(); if (A.over) return this.panel(); const m = A.P.moves[A.x.i], b = A.P.evs[A.x.i].best; AR.setFlip(A.g.c === 'b'); AR.setPosition(A.fen, false); AR.setMarks(A.last ? { last: A.last } : {});
    AR.setArrows(A.pick == null ? [] : [{ from: m.from, to: m.to, cls: 'a-alt' }, { from: b.slice(0, 2), to: b.slice(2, 4), cls: 'a-best' }]); arHead(A.title, A.x.p ? A.x.p.t : 'vs ' + A.g.opp); this.panel();
  },
  panel() {
    const A = S.arena; if (A.lobby) return this.lobby(); let h = roundHead(A, plu(A.ok, 'acerto', 'acertos'));
    if (A.over) return acPanel(h + '<div class="qend">' + ic3('medalha', 76) + '<b>' + A.ok + ' de ' + A.items.length + '</b><span class="muted">' + (A.f > A.e ? 'Você escolheu agir mais vezes do que devia' : A.e > A.f ? 'Você esperou mais vezes do que devia' : A.f ? 'Errou dos dois lados na mesma medida' : 'Leitura perfeita nesta rodada') + '</span></div>' + rtFimBtn('Mais uma rodada'));
    const x = A.x, p = x.p, c = A.P.cls[x.i];
    if (A.pick == null) h += '<p><b>' + SIDEC[A.g.c] + ' jogam.</b> O que a posição pede?</p>' + (p ? '<p class="muted">' + esc(p.t) + ' · ' + RITMO[p.r][0].toLowerCase() + '</p>' : '') + '<div class="ac-opts"><button type="button" class="ac-opt" data-ar="pa"><span class="label">Xeque, captura, ruptura</span><b>Agir</b></button><button type="button" class="ac-opt" data-ar="pc"><span class="label">Reagrupar, defender</span><b>Melhorar</b></button></div>';
    else {
      const L = lineSan(A.fen, [A.P.evs[x.i].best]), bm = L[0] && L[0].m; let id = ''; if (bm) try { const F = factsFor(A.fen, bm, x.i); id = ideaShort(F, bm); } catch (e) { id = ''; }
      h += '<div class="fb ' + (A.pick === x.pede ? 'ok' : 'no') + '">' + (A.pick === x.pede ? 'Certo. ' : 'Não. ') + (x.pede === 'a' ? 'Era hora de agir.' : 'Era hora de melhorar a posição.') + '</div><p>O motor prefere <b>' + esc(fig(L[0].san)) + '</b>' + (id ? ', que ' + esc(id) : '') + '. Na partida você jogou ' + esc(fig(A.P.moves[x.i].san)) + ', e a sua chance de vencer foi de ' + sp(c.wb) + '% para ' + sp(c.wa) + '%.</p>' + (p ? '<p class="muted"><b>' + esc(p.t) + ':</b> ' + esc(fig(p.pede)) + '</p>' : '') + '<div class="vxacts"><button class="btn primary" type="button" data-ar="pn">' + (A.r + 1 < A.items.length ? 'Próxima' : 'Ver resultado') + '</button><button class="btn small" type="button" data-openply="' + x.gid + ':' + x.i + '">Ver na partida</button></div>';
    }
    acPanel(h);
  },
  action(a) {
    const A = S.arena; if (a === 'restart') return this.start(); if (A.over) return;
    if ((a === 'pa' || a === 'pc') && A.pick == null) { A.pick = a[1]; const ok = A.pick === A.x.pede; if (ok) A.ok++; else if (A.pick === 'a') A.f = (A.f || 0) + 1; else A.e = (A.e || 0) + 1; const pl = rtGet().pl; pl[A.x.gid + ':' + A.x.i] = Date.now(); const ks = Object.keys(pl); if (ks.length > 400) for (const k of ks.sort((x, y) => pl[x] - pl[y]).slice(0, ks.length - 400)) delete pl[k]; rtSet({ pl }); haptic(ok ? 'ok' : 'err'); bumpDaily(); act('feito'); this.redraw(); return; }
    if (a === 'pn' && A.pick != null) { A.r++; if (A.r < A.items.length) return this.load(); A.over = true; A.f = A.f || 0; A.e = A.e || 0; AR.setArrows([]); rtMarca(A.tc, 'plano'); this.panel(); }
  }
};

/* ============================================================
   Tela da rota e cartão do Início
   ============================================================ */
function rtMeta(tc, R) {
  if (!R) return '<p class="muted">Ainda não há partidas de ' + RTC[tc].t.toLowerCase() + ' com rating. Sincronize a sua conta para começar.</p><button type="button" class="btn small" data-open-sync>Sincronizar</button>';
  const m = RTC[tc].meta, a = Math.min(m - 200, Math.floor((R.now - 100) / 100) * 100), pos = x => Math.max(0, Math.min(100, (x - a) / (m - a) * 100));
  return '<div class="rt-n"><b>' + R.now + '</b><span>' + (R.falta ? 'faltam <strong>' + R.falta + '</strong> para ' + m : 'meta alcançada') + '</span></div><div class="rt-b" role="img" aria-label="' + R.now + ' de ' + m + '"><u style="width:' + pos(R.now).toFixed(1) + '%"></u>' + (R.deg < m ? '<i style="left:' + pos(R.deg).toFixed(1) + '%"></i>' : '') + '</div><div class="rt-e"><span>' + a + '</span>' + (R.deg < m ? '<span>Próximo degrau: <b>' + R.deg + '</b></span>' : '') + '<span>' + m + '</span></div>' + (R.d != null ? '<p class="muted">' + (R.d > 0 ? 'Subiu ' + R.d : R.d < 0 ? 'Caiu ' + -R.d : 'Estável') + ' nos últimos 30 dias de jogo. ' + (R.sem ? plN(R.sem, 'partida', 'partidas') + ' nesta semana.' : 'Nenhuma partida nesta semana.') + '</p>' : '');
}
const rtSeg = tc => '<div class="seg rt-s" role="group" aria-label="Ritmo da rota">' + Object.keys(RTC).map(k => '<button type="button" data-rttc="' + k + '" aria-pressed="' + (k === tc) + '">' + RTC[k].t + '</button>').join('') + '</div>';
const rtPassosHtml = L => { const nx = L.find(x => !x.ok); return '<ol class="gi-s">' + L.map((x, i) => '<li><button type="button" class="' + (x.ok ? 'ok' : x === nx ? 'now' : '') + '" data-rtgo="' + x.id + '"><span class="gi-n">' + (x.ok ? li('check', 16, 2.4) : i + 1) + '</span><span class="gi-t"><b>' + x.t + '</b><span>' + x.d + '</span></span>' + li('seta', 20) + '</button></li>').join('') + '</ol>'; };
function rtFreio(tc) { const t = S.games.length ? tiltState() : null; return t && S.games[0].tc === tc ? '<div class="fb no rt-f"><b>' + t.run + ' derrotas seguidas.</b> Pare por hoje ou faça uma pausa. Depois de duas derrotas, seus pontos costumam cair de ' + sp(t.normal) + '% para ' + sp(t.after) + '%.</div>' : ''; }
function rotaCard() {
  const tc = rtTc(), R = rtRating(tc), hd = '<div class="fi-h"><b>Rota 2200</b><a class="lnk" href="#rota">Ver a rota</a></div>'; if (!S.games.length) return '<section class="pcard gi">' + guiaVazio(hd) + '</section>';
  rtDados(tc); const L = rtPassos(tc), nx = L.find(x => !x.ok);
  return '<section class="pcard gi rt-c">' + hd + rtSeg(tc) + rtMeta(tc, R) + rtFreio(tc) + (nx ? '<button type="button" class="b3d rose" data-rtgo="' + nx.id + '">' + li('play', 20) + '<b>' + nx.t + '</b></button><p class="pc-n">Passo ' + (L.indexOf(nx) + 1) + ' de ' + L.length + ' de hoje</p>' : '<p class="pc-n">Treino de hoje completo</p>') + '</section>';
}
function rtAbHtml(tc, D) {
  const X = rtAberturas(tc, D); if (!X.L.length) return ''; const b = X.R.length > 1 ? X.R.slice().sort((p, q) => q.v - p.v) : [];
  return '<section class="pcard gi"><div class="fi-h"><b>Suas aberturas e o que elas pedem</b></div>' + (b.length ? '<div class="rt-r">' + X.R.map(r => '<span><em>' + RITMO[r.k][0] + '</em><b>' + sp(r.v) + '%</b><i>' + plN(r.n, 'partida', 'partidas') + '</i></span>').join('') + '</div><p class="muted gi-l">' + (b[0].v - b[b.length - 1].v >= 85 * Math.sqrt(1 / b[0].n + 1 / b[b.length - 1].n) ? 'Você faz mais pontos nas aberturas em que a posição ' + RITMO[b[0].k][0].toLowerCase() + '. Vale dar preferência a elas, ou estudar o plano das outras.' : 'A diferença entre os estilos de abertura ainda é pequena para tirar conclusão.') + '</p>' : '') +
    X.L.map(x => '<details class="rt-a"><summary><span class="gi-t"><b>' + esc(x.p.t) + '</b><span>De ' + SIDE[x.p.c] + ', ' + plN(x.n, 'partida', 'partidas') + (repAdotada(x.p.ab) ? ' · no repertório' : '') + (x.al ? ' · <em>plano fora de lugar</em>' : '') + '</span></span><span class="rt-tag ' + x.p.r + '">' + RITMO[x.p.r][0].replace('Pede ', '') + '</span><b class="rt-v ' + (x.n >= 20 && x.dif >= 4 ? 'good' : x.n >= 20 && x.dif <= -4 ? 'bad' : '') + '">' + sp(x.v) + '%</b></summary><div>' + (x.al ? '<p class="rt-al">' + x.al + '</p>' : '') + '<p><b>O plano.</b> ' + esc(fig(x.p.pede)) + '</p><p><b>O que não combina.</b> ' + esc(fig(x.p.evite)) + '</p>' + (x.rup ? '<p class="muted">Você joga a ruptura (' + x.p.rup.map(r => (x.p.c === 'b' ? '...' : '') + r).join(' ou ') + ') em ' + sp(x.rup.p) + '% das partidas.' + (x.rup.s != null && x.rup.n != null ? ' Com ela, fez ' + sp(x.rup.s) + '% dos pontos; sem ela, ' + sp(x.rup.n) + '%.' : '') + '</p>' : '') + '<button type="button" class="btn small" data-abgo="' + x.p.ab + '">Abrir o curso</button></div></details>').join('') + '</section>';
}
function renderRota() {
  const el = $('#rtMain'), ab = new Set($$('.rt-a[open]', el).map(x => x.querySelector('b').textContent)), tc = rtTc(), R = rtRating(tc), D = rtDados(tc), L = rtPassos(tc), nx = L.find(x => !x.ok), sem = rtJogos(tc).filter(g => !S.an[g.id]).length, H = rtAchados(tc, D), U = rtGet().prova.filter(x => x.tc === tc);
  const wait = !D && S.games.length;
  el.innerHTML = '<div class="pghead"><button class="rback" type="button" data-back aria-label="Voltar">' + li('volta', 22) + '</button><h1>Rota 2200</h1></div>' + rtSeg(tc) + '<div class="gi-cols rt-cols"><div class="rt-col"><section class="pcard gi o1">' + rtMeta(tc, R) + rtFreio(tc) + '</section>' +
    '<section class="pcard gi o3"><div class="fi-h"><b>O que está custando pontos</b></div>' + (D && D.pouco && S.games.length ? '<p class="muted gi-l">Você tem poucas partidas de ' + RTC[tc].t.toLowerCase() + ' analisadas. Por enquanto, esta leitura mistura todos os ritmos.</p>' : D && D.n ? '<p class="muted gi-l">Leitura das suas últimas ' + plN(D.n, 'partida analisada', 'partidas analisadas') + ' de ' + RTC[tc].t.toLowerCase() + '.</p>' : '') +
    (wait ? '<p class="muted">Lendo as suas partidas…</p>' : H.length ? H.map(x => '<div class="rt-x">' + li(x.ic, 24) + '<div><h3>' + x.t + '</h3><p>' + x.h + '</p><p class="muted">' + x.d + '</p><button type="button" class="btn small" data-rtgo="' + x.b[0] + '">' + x.b[1] + '</button></div></div>').join('') : '<p class="muted">Ainda não há partidas analisadas o bastante para esta leitura.</p>') +
    (sem ? '<div class="gi-new"><span id="rtAn">' + rtAnTxt(tc, sem) + '</span><button type="button" class="btn small" data-rtan="' + tc + '"' + (RT.an ? ' disabled' : '') + '>Analisar 10</button></div>' : '') + '</section></div><div class="rt-col"><section class="pcard gi o2"><div class="fi-h"><b>Treino de hoje</b><span>' + L.filter(x => x.ok).length + ' de ' + L.length + '</span></div>' + rtPassosHtml(L) + (nx ? '<button type="button" class="b3d rose" data-rtgo="' + nx.id + '">' + li('play', 20) + '<b>Começar: ' + nx.t.toLowerCase() + '</b></button>' : '<p class="pc-n">Treino de hoje completo</p>') + '</section>' + (D ? rtAbHtml(tc, D) : '') +
    '<section class="pcard gi"><div class="fi-h"><b>Prova</b>' + (U.length ? '<span>a cada 4 semanas</span>' : '') + '</div>' + (U.length ? rtProvaHist(U) : '<p class="muted gi-l">20 posições para medir o ponto de partida. Refaça a cada 4 semanas para saber se o treino funciona.</p>') + '<button type="button" class="btn small" data-rtgo="prova">' + (U.length ? 'Refazer agora' : 'Fazer a prova') + '</button></section><a class="gi-a rt-g" href="#guia">' + li('alvo', 24) + '<span class="gi-t"><b>Guia de treino</b><span>Todos os erros, por área</span></span>' + li('seta', 20) + '</a></div></div>';
  $$('.rt-a', el).forEach(x => { if (ab.has(x.querySelector('b').textContent)) x.open = true; });
}

/* ---------- análise das partidas do ritmo ---------- */
const rtAnTxt = (tc, n) => RT.an ? 'Analisando com o Stockfish. Faltam ' + RT.an + ' desta leva.' : (n === 1 ? 'Uma partida de ' : n.toLocaleString('pt-BR') + ' partidas de ') + RTC[tc].t.toLowerCase() + (n === 1 ? ' ainda está' : ' ainda estão') + ' sem análise.';
function rtAnalisa(tc, n) {
  if (RT.an) return; const L = rtJogos(tc).filter(g => !S.an[g.id] && !ANALYZING.has(g.id)).sort((a, b) => b.end - a.end).slice(0, n); if (!L.length) return; RT.an = L.length;
  for (const g of L) QUEUE = QUEUE.then(() => ENGINE_FAIL ? null : analyzeGame(g)).catch(() => { ENGINE_FAIL = true; toast('O motor não carregou neste aparelho'); }).then(() => { RT.an--; TRAIN = null; if (S.view === 'rota') { if (RT.an) { const e = $('#rtAn'); if (e) e.textContent = rtAnTxt(tc, 0); } else renderRota(); } if (!RT.an && !ENGINE_FAIL) toast('Análise concluída: ' + plN(L.length, 'partida', 'partidas')); });
  if (S.view === 'rota') renderRota(); else toast('Analisando ' + plN(L.length, 'partida', 'partidas') + ' em segundo plano');
}
/* no computador, as partidas de rapid antigas são analisadas aos poucos, com a janela aberta e sem treino em andamento */
async function rtFundo() {
  if (!NATIVE || NATIVE.platform !== 'windows') return;
  for (let k = 0; k < 40; k++) {
    while (document.hidden || S.view === 'arena' || S.view === 'analise' || ANALYZING.size || RT.an) await sleep(5000);
    const g = rtJogos('rapid').filter(x => !S.an[x.id] && !ANALYZING.has(x.id)).sort((a, b) => b.end - a.end)[0]; if (!g || ENGINE_FAIL) return;
    try { await analyzeGame(g); TRAIN = null; } catch (e) { return; } await sleep(2500);
  }
}
setTimeout(() => gpDoneP().then(rtFundo).catch(() => {}), 45000);

document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return; let m;
  if ((m = t.closest('[data-rttc]'))) { if (m.dataset.rttc !== rtTc()) { rtSet({ tc: m.dataset.rttc }); GD = null; GDK = ''; } const y = scrollY; refreshShell(); scrollTo(0, y); const b = $('#v-' + S.view + ' [data-rttc="' + m.dataset.rttc + '"]'); if (b) b.focus({ preventScroll: true }); return; }
  if ((m = t.closest('[data-rtgo]'))) { rtGo(m.dataset.rtgo); return; }
  if ((m = t.closest('[data-rtan]'))) rtAnalisa(m.dataset.rtan, 10);
});
