/* ============================================================
   Guia de treino: lê os erros das partidas recentes, diz o que mais
   custa caro e monta o caminho, um passo por vez.
   ============================================================ */
/* s/p = o que é contado (singular e plural); f = foco da semana equivalente; l = letras do banco de exercícios; th = temas padrão */
const GUIA = {
  fund: { t: 'Fundamentos', s: 'peça entregue', p: 'peças entregues', ic: 'alvo', f: 'hang', l: 's', al: ['solta', 'checklist'], d: 'Antes de soltar a peça, olhe quem pode capturá-la na casa nova.', th: ['hangingPiece', 'defensiveMove', 'trappedPiece'] },
  tat: { t: 'Táticas', s: 'tática perdida', p: 'táticas perdidas', ic: 'raio', f: 'tactic', l: 'gcdx', al: ['garfo', 'cravada', 'checklist'], d: 'Procure peças soltas e reis expostos: é ali que a tática mora.', th: ['fork', 'pin', 'discoveredAttack', 'skewer'] },
  mate: { t: 'Mates', s: 'mate perdido ou permitido', p: 'mates perdidos ou permitidos', ic: 'coroa', f: 'mate', l: 'm', al: ['rei'], d: 'Conte os xeques, os seus e os do adversário, antes de cada lance.', th: ['mateIn1', 'mateIn2', 'backRankMate'] },
  aber: { t: 'Aberturas', s: 'erro nos 10 primeiros lances', p: 'erros nos 10 primeiros lances', ic: 'rep', f: 'opening', l: 'a', al: ['abertura'], d: 'Desenvolva, roque cedo e não mova a mesma peça duas vezes.', th: ['opening', 'attackingF2F7'] },
  furo: { t: 'Furo no repertório', ic: 'livro', f: 'opening', l: 'a', al: ['abertura'], d: 'Uma linha que você joga sempre e que rende menos que as outras.', th: ['opening', 'attackingF2F7'] },
  estr: { t: 'Estratégia', s: 'erro de plano no meio-jogo', p: 'erros de plano no meio-jogo', ic: 'bussola', f: 'middle', l: 'kq', al: ['plano', 'converter', 'defesa'], d: 'A cada lance do adversário, pergunte o que ele quer fazer. Depois melhore a sua pior peça.', th: ['middlegame', 'exposedKing', 'kingsideAttack', 'quietMove'] },
  fin: { t: 'Finais', s: 'erro no final', p: 'erros no final', ic: 'bandeira', f: 'endgame', l: 'e', al: ['finais', 'peao'], d: 'Com poucas peças, o rei vira peça de ataque.', th: ['pawnEndgame', 'rookEndgame', 'promotion'] },
  tempo: { t: 'Relógio', s: 'erro com pouco tempo', p: 'erros com pouco tempo', ic: 'relogio', f: 'time', l: 'ms', al: ['relogio'], d: 'Gaste o tempo nos momentos críticos e jogue rápido o que é óbvio.', th: ['mateIn1', 'hangingPiece', 'fork'] }
};
const GN = 40, GNG = 150;
/* o guia lê o ritmo escolhido na Rota 2200 */
const gAc = () => acctKey() + ':' + rtTc();
const GFIN = { p: 'pawnEndgame', r: 'rookEndgame', b: 'bishopEndgame', n: 'knightEndgame', q: 'queenEndgame', qr: 'queenRookEndgame' };
/* em que áreas cai um erro (a mesma posição pode contar em duas: um garfo perdido no final) */
function gAreas(P, i) {
  const g = P.g, me = g.c, eb = P.evs[i], ea = P.evs[i + 1], ph = phAt(P, i), a = [];
  const tf = factsOk(P) && P.facts.tr[i] != null ? P.facts.tr[i] : trFact(P.fens, P.moves, P.evs, i, me);
  if (isMateFor(eb, me) || (isMateFor(ea, other(me)) && !isMateFor(eb, other(me)))) a.push('mate');
  if (tf & 1) a.push('fund'); if (tf & 2) a.push('tat');
  if (ph === 'abertura') a.push('aber'); else if (ph === 'final') a.push('fin'); else if (!a.length) a.push('estr');
  if (g.clk && g.clk[i] != null && +g.ctl && g.clk[i] < +g.ctl * .15) a.push('tempo');
  return a;
}
/* que tema de exercício imita aquele erro */
function gTema(P, i, k) {
  const eb = P.evs[i], ea = P.evs[i + 1];
  if (k === 'mate') { const m = eb && isMateFor(eb, P.g.c) ? eb : ea, n = Math.abs(m && m.mate || 0); return n ? 'mateIn' + Math.min(n, 4) : null; }
  if (k === 'fin') { const s = new Set(parseBoard(P.fens[i]).filter(x => x && x.t !== 'k' && x.t !== 'p').map(x => x.t)), q = [...s].sort().join(''); return GFIN[q || 'p'] || 'endgame'; }
  return null;
}
/* o nome do golpe: em "tat", o que você deixou passar; em "fund", o que o adversário ganhou em seguida */
function gGolpe(P, i, k) {
  const C = MEM.golpes = MEM.golpes || {}; let r = C[P.g.id]; if (!r || r[0] !== P.asig) r = C[P.g.id] = [P.asig, {}];
  const j = k.charAt(0) + i; if (!r[1][j]) { r[1][j] = gGolpeCalc(P, i, k); GNOVO = true; } return r[1][j];
}
let GNOVO = false;
const cede = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
/* prepara os erros de uma lista de partidas em pedaços curtos, sem travar a tela, e guarda os nomes para a próxima vez */
async function guiaAquece(L) {
  if (!MEM.golpes) { const v = await Promise.race([kv.get('golpes1', {}), sleep(2000).then(() => ({}))]); MEM.golpes = Object.assign(v, MEM.golpes || {}); }
  let t = performance.now(); const pausa = async () => { if (performance.now() - t > 9) { await cede(); t = performance.now(); } };
  for (const g of L) {
    const P = prep(g); await pausa(); if (!P.cls || (P.gd && P.gdS === P.asig)) continue;
    for (let i = 0; i < P.moves.length; i++) { if (P.moves[i].color !== g.c || !BAD[P.cls[i].k]) continue; for (const k of gAreas(P, i)) if (k === 'tat' || k === 'fund') { gGolpe(P, i, k); await pausa(); } }
    gErros(P); await pausa();
  }
  if (GNOVO) { GNOVO = false; kv.set('golpes1', MEM.golpes); }
}
function gGolpeCalc(P, i, k) {
  const meu = k === 'tat', e = P.evs[meu ? i : i + 1], fen = P.fens[meu ? i : i + 1]; if (!e || !e.pv || !e.pv.length) return [];
  const L = lineSan(fen, e.pv, 8), side = meu ? P.g.c : other(P.g.c); if (!L.length) return [];
  let n = L.length; const cap0 = L[0].m.captured, toma = cap0 && cap0 !== 'p'; if (!L[n - 1].san.includes('#')) {
    const R = settledSwing(fen, L, side);
    if (n === 1) return toma && !attackers(parseBoard(fen), sqI(L[0].m.to), other(side)).length ? ['hangingPiece'] : [];
    if (!R.sure || R.v < 2) return [];
    // peça deixada em tomada: a primeira captura já ganha material, mesmo depois da resposta
    if (toma && Math.min(R.steps[0], R.steps[1]) >= 2) return ['hangingPiece'];
    // corta a linha onde o ganho se confirma, para não contar o que vem depois
    n = R.at + 1; for (let j = 0; j <= R.at; j++) if (R.steps[j] >= R.v && !(L[j + 1] && L[j + 1].m.captured)) { n = j + 1; break; }
  }
  const pm = P.moves[meu ? i - 1 : i] || null; return temasLinha(fen, L.slice(0, n).map(x => x.m), pm).filter(t => t !== 'sacrifice' && !/^mateIn/.test(t)).slice(0, 2);
}
/* ---------- o que gente do seu nível acharia (Maia) ----------
   Guarda, por erro, a chance de um jogador do seu rating achar o melhor lance. Vai junto dos rótulos humanos (store hum, chave e<lance>). */
const HFACIL = 50, HDIF = 10, humRate = g => Math.max(600, Math.min(2600, g.mR || g.pmR || 1500));
function guiaHumOf(gid, i, best) { const h = ((MEM.hum || {})[gid] || {})['e' + i]; return h && h[1] === best ? h[0] : null; }
function guiaNivel(gid, i, best) { const h = gid ? guiaHumOf(gid, i, best) : null; return h == null ? 1 : h >= HFACIL ? 0 : h < HDIF ? 2 : 1; }
const HPESO = [1.5, 1, .5];
function guiaHumTxt(p) {
  const h = p && p.gid ? guiaHumOf(p.gid, p.ply, p.best) : null; if (h == null) return '';
  const n = Math.round(h / 10); return n >= 10 ? ' Quase todo jogador do seu nível acha este lance.' : n ? ' De cada 10 jogadores do seu nível, ' + n + (n === 1 ? ' acha' : ' acham') + ' este lance.' : ' Quase ninguém do seu nível acha este lance.';
}
function guiaHumFalta() {
  const out = []; if (!focoReady()) return out;
  for (const g of focoLast(GN)) { const P = prep(g); if (!P.cls) continue; for (const e of gErros(P)) { const b = P.evs[e.i] && P.evs[e.i].best; if (!e.leve && b && guiaHumOf(g.id, e.i, b) == null) out.push([g, P, e.i, b]); } }
  return out;
}
let GHUM = 0;
async function guiaHumGo() {
  if (GHUM || !store.get('maiaOk', false) || !focoReady()) return; const L = guiaHumFalta(); if (!L.length) return; GHUM = 1; let feito = 0;
  try {
    if (!maiaReady()) await maiaLoad(); if (!maiaReady()) return;
    const H = MEM.hum = MEM.hum || {};
    for (const [g, P, i, best] of L) {
      while (document.hidden || S.view === 'arena') await sleep(1500);
      const r = await maiaPredict(P.fens[i], humRate(g)), e = r.pol.find(x => x[0] === best);
      (H[g.id] = H[g.id] || {})['e' + i] = [Math.round((e ? e[1] : 0) * 1000) / 10, best]; if (++feito % 40 === 0) kv.set('hum', H);
    }
  } catch (e) { console.warn('guia Maia', e); }
  finally { GHUM = 0; if (feito) { kv.set('hum', MEM.hum); GDK = ''; guiaData(); } }
}
function guiaHumHtml() {
  if (store.get('maiaOk', false) && MAIA.st !== 'error') return ''; if (MAIA.st === 'loading') return '<p class="muted">Baixando… ' + Math.round(MAIA.prog) + '%</p>';
  return '<p class="muted">' + (MAIA.st === 'error' ? 'Não consegui baixar agora. Confira a internet e tente de novo.' : 'Quer saber quais destes erros gente do seu nível já evita? O guia passa a pedir esses primeiro.') + '</p><button class="btn small" type="button" data-maia="load">Comparar com o meu nível (baixa 58 MB)</button>';
}
function gErros(P) {
  if (P.gd && P.gdS === P.asig) return P.gd; const out = [];
  for (let i = 0; i < P.moves.length; i++) {
    const c = P.cls[i]; if (P.moves[i].color !== P.g.c || !BAD[c.k]) continue;
    const a = gAreas(P, i); out.push({ i, a, l: c.loss || 0, leve: c.k === 'inacc', th: a.map(k => k === 'tat' || k === 'fund' ? gGolpe(P, i, k) : [gTema(P, i, k)].filter(Boolean)) });
  }
  P.gd = out; P.gdS = P.asig; return out;
}
/* a linha de abertura que mais tira pontos: frequência vezes a distância da sua média */
function gFuro() {
  let best = null;
  for (const c of ['w', 'b']) { const root = repTree(c); if (root.n < 20) continue; const base = nodeScore(root); for (const h of repHoles(root, c)) { const w = h.n * (base - h.s); if (!best || w > best.w) best = { c, path: h.path, n: h.n, s: h.s, base, w }; } }
  return best;
}
let GD = null, GDK = '', GDA = '', GDT = 0;
/* rap: primeiro diagnóstico, só com as partidas do guia; exercícios e furo entram no completo */
function guiaCalc(rap) {
  const L = focoLast(GN), A = {}, N = [], cut = Math.min(15, Math.floor(L.length / 2)); for (const k in GUIA) A[k] = { k, n: 0, h: 0, fa: 0, c: 0, r: 0, o: 0, th: {}, m: 0, ex: null };
  L.forEach((g, gi) => {
    const P = prep(g); if (!P.cls) return; N.push(g.id);
    for (const e of gErros(P)) { const b = P.evs[e.i] && P.evs[e.i].best, hu = b ? guiaHumOf(g.id, e.i, b) : null, w = hu == null ? 1 : HPESO[guiaNivel(g.id, e.i, b)]; e.a.forEach((k, j) => {
      const x = A[k]; x.c += e.l * w; if (e.leve && (k === 'aber' || k === 'estr' || k === 'fin' || k === 'tempo')) return;
      x.n++; if (gi < cut) x.r++; else x.o++; for (const t of e.th[j]) x.th[t] = (x.th[t] || 0) + 1; if (hu != null) { x.h++; if (hu >= HFACIL) x.fa++; }
      if (!e.leve && P.evs[e.i] && P.evs[e.i].best && gi < 20 && (!x.ex || e.l * w > x.ex.l)) x.ex = { g: g.id, i: e.i, l: e.l * w };
    }); }
  });
  // para dar nome aos golpes, 40 partidas são poucas: olha mais para trás (só no diagnóstico completo)
  let ng = N.length; if (!rap) for (const g of focoLast(GNG).slice(GN)) { const P = prep(g); if (!P.cls) continue; ng++; for (const e of gErros(P)) e.a.forEach((k, j) => { if (k === 'tat' || k === 'fund') for (const t of e.th[j]) A[k].th[t] = (A[k].th[t] || 0) + 1; }); }
  const n = N.length, solved = store.get('solved', {}); if (!rap) for (const p of buildTraining().puzzles) if (!solved[p.key]) for (const k of p.a || []) if (A[k]) A[k].m++;
  const R = Object.values(A).filter(x => x.k !== 'furo' && x.n).map(x => {
    const a = cut ? x.r / cut : 0, b = n - cut ? x.o / (n - cut) : 0;
    return { k: x.k, h: x.h, fa: x.fa, g: Object.entries(x.th).filter(t => TIDX.has(t[0])).sort((p, q) => q[1] - p[1]).slice(0, 3), v: x.n / n, c: x.c / n * (x.k === 'tempo' ? .5 : 1), m: x.m, ex: x.ex, tr: cut >= 5 && x.n >= 5 ? (a < b * .8 ? -1 : a > b * 1.25 ? 1 : 0) : 0, th: Object.keys(x.th).filter(t => TIDX.has(t)).sort((p, q) => x.th[q] - x.th[p]).slice(0, 3) };
  }).sort((a, b) => b.c - a.c);
  let furo = null; if (!rap) try { furo = gFuro(); } catch (e) { furo = null; }
  return { n, ng, R, furo, rap: rap ? 1 : 0, sem: S.games.slice(0, 20).filter(g => !S.an[g.id]).length };
}
/* o diagnóstico guardado aparece na hora; o novo é calculado com a tela parada */
function guiaData() {
  const key = dataKey(); if (GD && GDK === key) return GD;
  if (GDA !== gAc()) { GDA = gAc(); GDK = ''; const o = store.get('guiaC', null); GD = o && o.a === GDA && o.d && o.d.R && o.d.ng != null ? o.d : null; }
  if (!GDT && S.games.length) GDT = setTimeout(async () => {
    try { if (!analyzedReady()) { const fim = warmPrep(); if (!GD) await guiaRap(); await fim; } if (focoReady()) { await guiaAquece(focoLast(GNG)); const k0 = gAc(); GD = guiaCalc(); if (k0 !== gAc()) return; GDA = k0; GDK = dataKey(); store.set('guiaC', { a: k0, d: GD }); } } catch (e) { console.warn('guia', e); }
    GDT = 0; if (GD && GDK && (S.view === 'inicio' || S.view === 'guia')) refreshShell(); if (GDK) guiaHumGo();
  }, 60);
  return GD;
}
async function guiaRap() {
  const a = gAc(), L = focoLast(GN); if (L.length < 3) return; await guiaAquece(L);
  if (a !== gAc() || GD) return; GD = guiaCalc(true); if (S.view === 'inicio' || S.view === 'guia') refreshShell();
}
const guiaTop = () => { const D = guiaData(); return D && D.R.length ? D.R[0] : null; };
const guiaArea = k => { const D = guiaData(); return D && D.R.find(x => x.k === k) || { k, v: 0, c: 0, m: 0, th: [], tr: 0 }; };
/* a ordem de treino do Início: os dois erros mais caros e o pior furo de abertura */
function guiaOrdem() { const D = guiaData(); if (!D) return []; const L = D.R.slice(0, D.furo ? 2 : 3).map(x => x.k); if (D.furo) L.push('furo'); return L; }
/* exercícios das áreas mais fracas na frente, sem mexer no resto da ordem */
function guiaSort(L) { const D = guiaData(); if (!D || !D.R.length) return L; const pr = {}; D.R.slice(0, 3).forEach((x, i) => { pr[x.k] = i; }); const w = p => Math.min(...(p.a || []).map(k => pr[k] == null ? 9 : pr[k]), 9) + guiaNivel(p.gid, p.ply, p.best) / 4; return L.map((p, i) => [w(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); }
const guiaLinha = F => 'Depois de ' + pathSan(F.path) + ', de ' + SIDE[F.c];
function guiaConta(x) {
  const G = GUIA[x.k], n10 = Math.round(x.v * 10);
  return x.v >= .95 ? sp(x.v, 1) + ' ' + G.p + ' por partida' : n10 ? n10 + ' ' + (n10 === 1 ? G.s : G.p) + ' a cada 10 partidas' : 'Quase nenhum erro recente';
}
const guiaPor = k => { const D = guiaData(); return k === 'furo' ? (D && D.furo ? guiaLinha(D.furo) + ': ' + sp(D.furo.s) + '% dos pontos' : '') : guiaConta(guiaArea(k)); };

/* ---------- os passos de cada área ---------- */
function guiaDia() { const k = dayKey(new Date()), d = store.get('guiaD', {}); return d.k === k ? d : { k, c: {} }; }
function guiaMark(a, st) {
  const d = guiaDia(), c = d.c[a] = d.c[a] || {}; c[st] = (c[st] || 0) + 1; store.set('guiaD', d); act('guia'); badgeSoon();
  if (st === 'mine' && c.mine === 3) { const x = guiaPasso(a); setTimeout(() => toast('Passo feito em ' + GUIA[a].t + (x ? '. O próximo está no Guia: ' + x.t.toLowerCase() : '')), 900); }
}
function guiaTemas(k) { const x = guiaArea(k), th = [...new Set(x.th.concat(GUIA[k].th))].slice(0, 4), n = [4, 3, 2, 1]; return th.map((t, i) => [t, th.length === 2 ? 5 : th.length === 3 ? [4, 3, 3][i] : n[i]]); }
function guiaPassos(k) {
  const x = guiaArea(k), G = GUIA[k], c = guiaDia().c[k] || {}, lidas = store.get('aulas', {}), al = AULAS.find(a => a.id === (G.al.find(i => !lidas[i]) || G.al[0])), hj = al && lidas[al.id], L = [];
  if (k === 'furo') { L.push({ id: 'linha', t: 'Treine esta linha', d: 'As suas posições dela, uma por uma', ok: c.linha >= 3 }, { id: 'arvore', t: 'Veja onde ela escapa', d: 'A árvore com as respostas dos adversários', ok: !!c.arvore }); if (theoryQueue().length) L.push({ id: 'teoria', t: 'Corrija a teoria', d: plN(theoryQueue().length, 'posição de abertura', 'posições de abertura') + ' em que você costuma errar', ok: !!c.teoria }); }
  else {
    if (x.m || c.mine) L.push({ id: 'mine', t: 'Refaça os seus erros', d: x.m ? plN(x.m, 'posição', 'posições') + ' das suas partidas' : 'Posições das suas partidas', ok: c.mine >= 3 });
    L.push({ id: 'th', t: 'Treine o tema', d: guiaTemas(k).slice(0, 3).map(t => temaNome(t[0])).join(', '), ok: c.th >= 5 });
  }
  if (al) L.push({ id: 'aula', t: 'Leia a aula', d: al.t, al: al.id, ok: !!hj });
  return L;
}
const guiaPasso = k => guiaPassos(k).find(x => !x.ok) || null;
const guiaFeito = k => guiaPassos(k).filter(x => x.id !== 'aula').every(x => x.ok);
async function guiaGo(k, st) {
  if (!k) { const L = guiaOrdem(); k = L.find(a => !guiaFeito(a)) || L[0]; if (!k) { location.hash = 'guia'; return; } }
  const L = guiaPassos(k), p = (st && L.find(x => x.id === st)) || L.find(x => !x.ok) || L.find(x => x.id === 'th') || L[0], F = guiaData() && guiaData().furo;
  if (p.id === 'mine') { S.pzArea = k; if (S.view === 'treino') { trTab('ex', true); setPzMode('area'); scrollTo(0, 0); } else { S.pendingPz = 'area'; location.hash = 'treino'; } return; }
  if (p.id === 'aula') { acOpen({ t: 'aula', id: p.al }); return; }
  if (p.id === 'teoria') { guiaMark(k, 'teoria'); S.pendingPz = 'theory'; location.hash = 'treino'; return; }
  if (p.id === 'arvore' || p.id === 'linha') {
    if (!F) return; if (p.id === 'linha') { S.repLine = F; if (await repStart('linha')) { arGo(() => repDraw()); return; } }
    guiaMark(k, 'arvore'); REP.c = F.c; REP.path = F.path.slice(); repSec('arvore'); location.hash = 'repertorio'; return;
  }
  const fo = store.get('foco', null);
  fichaGo(guiaTemas(k), { title: GUIA[k].t, ga: k, fo: fo && fo.k === GUIA[k].f ? 1 : 0, mix: 1, lv: 'auto' });
}

/* ---------- Início: o que treinar agora ---------- */
function guiaVazio(h) {
  const none = !S.games.length, poucas = !none && analyzedReady() && analyzedGames().length < 3;
  return h + '<p class="muted">' + (none ? 'Sincronize as suas partidas e eu mostro o que você mais erra e por onde começar.' : poucas ? 'Preciso de pelo menos três partidas analisadas para dizer o que você mais erra.' : analyzedReady() && GDK ? 'Nenhum erro que se repete nas partidas recentes. Continue com o treino do dia.' : 'Lendo as suas partidas para achar o que você mais erra…') + '</p>' + (none ? '<button type="button" class="btn small" data-open-sync>Sincronizar</button>' : poucas ? '<button type="button" class="btn small" data-analyze-batch>Analisar as últimas</button>' : '');
}
function guiaCard() {
  const D = guiaData(), L = guiaOrdem(), hd = '<div class="fi-h"><b>O que treinar agora</b><a class="lnk" href="#guia">Ver o guia</a></div>'; if (!L.length) return '<section class="pcard gi">' + guiaVazio(hd) + '</section>';
  return '<section class="pcard gi">' + hd + '<p class="muted gi-l">Os erros que mais custaram pontos nas suas últimas ' + plN(D.n, 'partida analisada', 'partidas analisadas') + '.</p><ol class="gi-o">' + L.map((k, i) => { const ok = guiaFeito(k), p = guiaPasso(k); return '<li><button type="button" class="gi-r' + (ok ? ' ok' : '') + '" data-gi="' + k + '"><span class="gi-n">' + (ok ? li('check', 16, 2.4) : i + 1) + '</span><span class="gi-t"><b>' + GUIA[k].t + '</b><span>' + esc(guiaPor(k)) + '</span><em>' + (ok ? 'Feito hoje' : p ? esc(p.t) : 'Treinar mais') + '</em></span>' + li('seta', 22) + '</button></li>'; }).join('') + '</ol>' + (D.sem >= 5 ? '<div class="gi-new"><span>' + D.sem + ' das suas 20 partidas mais recentes estão sem análise. Com elas, o guia fica mais certeiro.</span><button type="button" class="btn small" data-analyze-batch>Analisar</button></div>' : '') + '</section>';
}
/* frase da recepção */
function guiaFrase() { const k = guiaOrdem().find(a => !guiaFeito(a)); if (!k) return ''; return 'Comece por ' + GUIA[k].t.toLowerCase() + ': ' + (k === 'furo' ? 'há uma linha sua que rende pouco' : guiaConta(guiaArea(k))) + '.'; }

/* ---------- tela do guia ---------- */
function guiaGolpes(k, x) {
  let h = ''; const L = (x.g || []).filter(t => t[1] > 2);
  if ((k === 'tat' || k === 'fund') && L.length) h += '<p class="gi-g">' + (k === 'tat' ? 'O que mais passa: ' : 'O que mais custa: ') + L.map(t => '<b>' + temaNome(t[0]).toLowerCase() + '</b> (' + t[1] + ')').join(', ') + '. <span>Nas últimas ' + plN(guiaData().ng, 'partida', 'partidas') + '.</span></p>';
  if (x.h >= 5 && x.fa) h += '<p class="gi-g">Em <b>' + x.fa + ' de ' + x.h + '</b> destes erros, mais da metade dos jogadores do seu nível acha o lance certo. Eles vêm primeiro no treino.</p>';
  return h;
}
const GTR = { '-1': ['good', 'Melhorando'], 0: ['', 'Estável'], 1: ['bad', 'Piorando'] };
function guiaPos(k) {
  if (k === 'furo') { const F = guiaData().furo, c = new Chess(); try { F.path.forEach(m => c.move(m)); } catch (e) { return ''; } return '<figure class="gi-p">' + miniPos(c.fen(), F.c === 'b') + '<figcaption>' + sp(F.s) + '% dos pontos em ' + plN(F.n, 'partida', 'partidas') + '. A sua média de ' + SIDE[F.c] + ' é ' + sp(F.base) + '%.</figcaption></figure>'; }
  const x = guiaArea(k).ex, g = x && S.games.find(y => y.id === x.g), P = g && S.an[x.g] && prepIf(g); if (!P || !P.moves[x.i]) return '';
  return '<figure class="gi-p"><button type="button" data-openply="' + x.g + ':' + (x.i + 1) + '" aria-label="Abrir esta posição na análise">' + miniPos(P.fens[x.i], g.c === 'b') + '</button><figcaption>Contra ' + esc(g.opp) + ' você jogou ' + esc(fig(P.moves[x.i].san)) + '. O melhor era ' + esc(fig(sanOf(P.fens[x.i], P.evs[x.i].best))) + '.' + guiaHumTxt({ gid: x.g, ply: x.i, best: P.evs[x.i].best }) + '</figcaption></figure>';
}
function guiaPassosHtml(k) {
  const L = guiaPassos(k), nx = L.find(x => !x.ok);
  return '<ol class="gi-s">' + L.map((x, i) => '<li><button type="button" class="' + (x.ok ? 'ok' : x === nx ? 'now' : '') + '" data-gis="' + k + ':' + x.id + '"><span class="gi-n">' + (x.ok ? li('check', 16, 2.4) : i + 1) + '</span><span class="gi-t"><b>' + x.t + '</b><span>' + esc(x.d) + '</span></span>' + li('seta', 20) + '</button></li>').join('') + '</ol>';
}
function renderGuia() {
  const el = $('#giMain'), D = guiaData(), O = guiaOrdem(), head = '<div class="pghead"><button class="rback" type="button" data-back aria-label="Voltar">' + li('volta', 22) + '</button><h1>Guia de treino</h1></div>';
  if (!O.length) { el.innerHTML = head + '<section class="pcard gi">' + guiaVazio('') + '</section>'; return; }
  const k = GUIA[S.arg] ? S.arg : O.find(a => !guiaFeito(a)) || O[0], G = GUIA[k], x = guiaArea(k), nx = guiaPasso(k), mx = Math.max(...D.R.map(r => r.c), 1), tr = GTR[x.tr], pos = O.indexOf(k);
  const area = a => { const r = guiaArea(a), T = GTR[r.tr], F = D.furo; return '<a class="gi-a" href="#guia/' + a + '"' + (a === k ? ' aria-current="true"' : '') + '>' + li(GUIA[a].ic, 24) + '<span class="gi-t"><b>' + GUIA[a].t + (r.tr ? '<em class="' + T[0] + '">' + T[1] + '</em>' : '') + '</b><span>' + (a === 'furo' ? (F ? esc(pathSan(F.path)) + ', ' + sp(F.s) + '% dos pontos' : 'Nenhuma linha fraca com 10 partidas ou mais') : esc(guiaConta(r))) + '</span>' + (a === 'furo' ? '' : '<i class="gi-b"><u style="width:' + (r.c / mx * 100).toFixed(0) + '%"></u></i>') + '</span></a>'; };
  const todas = D.R.map(r => r.k).concat(Object.keys(GUIA).filter(a => a !== 'furo' && !D.R.some(r => r.k === a))); todas.splice(Math.min(2, todas.length), 0, 'furo');
  el.innerHTML = head + '<p class="fi-lead">Leitura das suas últimas ' + plN(D.n, 'partida analisada', 'partidas analisadas') + (rtPouco(rtTc()) ? ' de todos os ritmos' : ' de ' + RTC[rtTc()].t.toLowerCase()) + '. Quanto maior a barra, mais pontos aquele erro tirou de você.' + (D.R.some(r => r.h) ? ' Erros que o seu nível costuma evitar pesam mais.' : '') + (D.sem ? ' ' + (D.sem === 1 ? 'Uma das 20 mais recentes ainda está sem análise.' : D.sem + ' das 20 mais recentes ainda estão sem análise.') + ' <button type="button" class="lnk gi-an" data-analyze-batch>Analisar</button>' : '') + '</p><div class="gi-cols"><section class="pcard gi-m"><span class="label">' + (pos === 0 ? 'Comece por aqui' : pos > 0 ? pos + 1 + 'º da sua lista' : 'Área escolhida') + '</span><h2>' + G.t + '</h2><p class="gi-w">' + (k === 'furo' ? (D.furo ? esc(guiaLinha(D.furo)) + '.' : 'Nenhuma linha fraca por enquanto.') : esc(guiaConta(x)) + '.' + (x.tr ? ' <em class="' + tr[0] + '">' + tr[1] + ' nas últimas partidas.</em>' : '')) + '</p>' + guiaGolpes(k, x) + '<div class="gi-x">' + (k === 'furo' && !D.furo ? '' : guiaPos(k)) + '<div><p class="gi-d">' + G.d + '</p>' + (k === 'furo' && !D.furo ? '' : guiaPassosHtml(k)) + '</div></div>' + (k === 'furo' && !D.furo ? '' : '<button type="button" class="b3d rose" data-gi="' + k + '">' + li('play', 20) + '<b>' + (nx ? 'Começar: ' + nx.t.toLowerCase() : 'Mais uma rodada') + '</b></button>') + '</section><section class="pcard"><div class="fi-h"><b>Todas as áreas</b></div><nav class="gi-as" aria-label="Áreas de treino">' + todas.map(area).join('') + '</nav></section></div><div class="gi-f">' + focoCard() + '</div>' + '<div id="giHum" class="gi-h">' + guiaHumHtml() + '</div>';
}
document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return; let m;
  if ((m = t.closest('[data-gi]'))) { guiaGo(m.dataset.gi); return; }
  if ((m = t.closest('[data-gis]'))) { const [k, s] = m.dataset.gis.split(':'); guiaGo(k, s); }
});
