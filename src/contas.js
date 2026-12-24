/* ============================================================
   Contas: uma principal e quantas outras a pessoa quiser, do
   Chess.com e do Lichess. As que estão ligadas entram juntas nos
   treinos, nos erros, nas aberturas e nas estatísticas.
   ============================================================ */
const contasL = () => store.get('accts', []);
const contaDe = k => contasL().find(a => acctKeyOf(a) === k);
const contasOutras = () => contasL().filter(a => acctKeyOf(a) !== acctKey());
const contasOn = () => contasOutras().filter(a => a.on === 1);
const contaMeu = g => g.pu || S.me, contaPlat = g => g.pf || S.plat;
function contaJogos(k) {
  const M = MEM.games['games:' + k] || []; if (k !== SEEDK || !SEED_GAMES.length) return M.slice();
  const ids = new Set(M.map(g => g.id)); return SEED_GAMES.filter(g => !ids.has(g.id)).concat(M);
}
function contaMuda(k, o) {
  const L = contasL(); let a = L.find(x => acctKeyOf(x) === k); const i = k.indexOf(':');
  if (!a) { a = { p: k.slice(0, i), u: k.slice(i + 1) }; L.push(a); }
  Object.assign(a, o, { t: Date.now() }); store.set('accts', L); cloudPrefsPush(); return a;
}
/* cópias das partidas das outras contas, refeitas só quando chega partida nova */
const CTX = new Map();
function contaExtras(a) {
  const k = acctKeyOf(a), src = MEM.games['games:' + k], n = src ? src.length : -1, c = CTX.get(k);
  if (c && c.src === src && c.n === n && c.u === a.u) return c.out;
  // ratings de contas diferentes não se misturam: o da partida fica guardado em pmR e poR
  const out = contaJogos(k).map(g => Object.assign({}, g, { pf: a.p, pu: a.u, pk: k, mR: null, oR: null, pmR: g.mR, poR: g.oR }));
  CTX.set(k, { src, n, u: a.u, out }); return out;
}
{ // até a versão 1.5 havia um botão só para todas as contas
  const L = contasL(); if (store.get('combine', false) && L.some(a => a.on == null)) { for (const a of L) if (a.on == null) a.on = 1; store.set('accts', L); } store.set('combine', false);
}

/* ---------- buscar partidas ---------- */
const CTJ = {}; let CTFILA = Promise.resolve();
const contaErro = (code, a) => code === 'nouser' ? 'Não existe ' + a.u + ' no ' + PLAT[a.p] + '. Confira a grafia.' : code === 'nogames' ? 'Essa conta ainda não tem partidas públicas.' : code === 'no_mcp' ? 'A busca automática só funciona no aplicativo. Aqui, use “Colar PGN”.' : code === 'http_429' ? 'O ' + PLAT[a.p] + ' pediu uma pausa. O que já veio está salvo; continuo depois.' : 'A leitura parou no meio. O que já veio está salvo; tente de novo.';
const pgnsMes = tx => { const L = []; tx.replace(/"pgn":"((?:[^"\\]|\\.)*)"/g, (_, x) => { try { L.push(JSON.parse('"' + x + '"')); } catch (e) { /* trecho truncado */ } return ''; }); return L; };
const pgnHora = p => { const d = (p.match(/\[UTCDate "([\d.]+)"\]/) || [])[1], t = (p.match(/\[UTCTime "([\d:]+)"\]/) || [])[1]; return d ? Math.round(Date.parse(d.replace(/\./g, '-') + 'T' + (t || '00:00:00') + 'Z') / 1000) || 0 : 0; };
const contaVista = k => { const T = store.get('acctT', {}); T[k] = Date.now(); store.set('acctT', T); };
/* a grafia certa do nome vem das próprias partidas */
function contaGrafia(a, p) { const m = p && [...p.matchAll(/\[(?:White|Black) "([^"]*)"\]/g)].map(x => x[1]).find(n => n.toLowerCase() === a.u.toLowerCase()); if (m && m !== a.u && contaDe(acctKeyOf(a))) contaMuda(acctKeyOf(a), { u: m }); }
/* o Lichess responde ora em PGN, ora em JSON (uma partida por linha, com o PGN dentro): vale para os dois */
function liPgns(tx) {
  tx = String(tx || '').trim(); if (!tx) return [];
  const L = tx[0] === '{' ? tx.split('\n').map(l => { try { const o = JSON.parse(l); return o.pgn || (o.variant && o.variant !== 'standard' ? '[Variant "x"]' : ''); } catch (e) { return ''; } }).filter(Boolean).map(p => p.trim()) : splitPgns(tx);
  if (!L.length) throw { code: 'formato' }; // resposta estranha não quer dizer que as partidas acabaram
  return L;
}
const liUrl = (u, q) => 'https://lichess.org/api/games/user/' + encodeURIComponent(u) + '?clocks=true&opening=true&pgnInJson=true&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence' + q;
const liLe = async (a, q) => liPgns(await browserText(liUrl(a.u, '&max=' + LIPG + q), t => t.includes('[Event') || t.trim().length < 400));
const LIPG = 300;
/* até a versão 1.5 o app não lia o relógio das partidas sincronizadas: uma vez por conta, volta aos meses em que ele falta */
const semRel = g => g.tc !== 'daily' && !(g.clk && g.clk.length), relFalta = k => !store.get('relR', {})[k] && contaJogos(k).some(semRel);
function relEnche(k, P) {
  const imp = MEM.games['games:' + k], F = new Map(contaJogos(k).filter(semRel).map(g => [g.id, g])), I = new Set(imp); let n = 0; if (!F.size) return 0;
  for (const p of P) { const g = F.get(pgnId(p)); if (!g) continue; const c = pgnClk(p); if (!c.length || c.length !== g.mv.split(' ').length) continue; if (I.has(g)) g.clk = c; else imp.push(Object.assign({}, g, { clk: c })); n++; }
  if (n) { CTX.delete(k); HAB = null; CLK = null; } return n;
}
/* histórico completo, continuando de onde parou. say(texto) mostra o andamento */
async function contaBusca(a, say) {
  const k = acctKeyOf(a), key = 'games:' + k, mkey = 'months:' + k, R = { total: 0, added: 0, rel: 0, failed: [], trunc: [] }, conserta = relFalta(k);
  if (!MEM.games[key]) MEM.games[key] = await kv.get(key, []);
  const known = new Set(contaJogos(k).map(g => g.id)), poe = async P => { if (conserta) R.rel += relEnche(k, P); const L = await parseNew(P, a.u, known); for (const g of L) known.add(g.id); R.total += P.length; R.added += importGames(L, true, k); contaGrafia(a, P[0]); return L; };
  const quanto = () => R.total ? ' · ' + plN(R.total, 'partida lida', 'partidas lidas') : '';
  if (a.p === 'chesscom') {
    say('Abrindo a lista de meses no Chess.com…');
    const arch = await browserText('https://api.chess.com/pub/player/' + encodeURIComponent(a.u.toLowerCase()) + '/games/archives', t => t.includes('"archives"') || /"code"\s*:\s*0|not found/i.test(t));
    if (!arch.includes('"archives"')) throw { code: 'nouser' };
    const all = Array.from(new Set(arch.match(/https:\/\/api\.chess\.com\/pub\/player\/[^"\s]+\/games\/\d{4}\/\d{2}/g) || [])); if (!all.length) throw { code: 'nogames' };
    let done = await kv.get(mkey, {}); if (!done || typeof done !== 'object') done = {};
    if (conserta) for (const g of contaJogos(k)) if (semRel(g)) { const d = new Date(g.end * 1000), f = '/' + d.getUTCFullYear() + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); for (const u in done) if (u.endsWith(f)) delete done[u]; }
    const latest = all[all.length - 1], todo = all.filter(u => done[u] == null || u === latest).reverse();
    try {
      for (let i = 0; i < todo.length; i++) {
        const u = todo[i], mes = u.slice(-7).replace('/', '-'); say('Lendo ' + mes.slice(5) + '/' + mes.slice(0, 4) + ' · mês ' + (i + 1) + ' de ' + todo.length + quanto());
        let tx; try { tx = await browserText(u, t => monthOk(t, u)); } catch (e) { if (e && e.code && !['empty', 'tool_error', 'upstream_error', 'rede', 'nouser', 'http_500', 'http_502', 'http_503', 'http_504'].includes(e.code)) throw e; R.failed.push(mes); if (R.failed.length > 3 && R.failed.length > i / 2) throw { code: 'rede' }; continue; }
        const L = await poe(pgnsMes(tx));
        if (!monthComplete(tx)) R.trunc.push(mes + ' (' + L.length + ' lidas)'); else if (u !== latest) done[u] = L.length;
        if (i % 6 === 5) { await saveGames(k); await kv.set(mkey, done); }
      }
    } finally { await saveGames(k); await kv.set(mkey, done); }
  } else {
    // hi: até onde já li para a frente; lo: até onde já li para trás; all: o histórico acabou
    let M = await kv.get(mkey, null); if (typeof M === 'number') { const L = contaJogos(k); M = { hi: M, lo: L.length ? Math.min(...L.map(g => g.end)) : 0, all: L.length < 2500 }; }
    if (!M || typeof M !== 'object') M = { hi: 0, lo: 0, all: false };
    if (conserta && !M.rel) M = { hi: M.hi, lo: 0, all: false, rel: 1 };
    say('Lendo as partidas no Lichess…');
    try {
      if (M.hi) { let ate = 0, topo = M.hi; for (;;) { const P = await liLe(a, '&since=' + (M.hi * 1000 + 1000) + (ate ? '&until=' + (ate * 1000 - 1) : '')); if (!P.length) break; await poe(P); const h = P.map(pgnHora).filter(Boolean); topo = Math.max(topo, ...h); say('Lendo as novas no Lichess' + quanto()); if (P.length < LIPG || !h.length) break; ate = Math.min(...h); } M.hi = topo; }
      while (!M.all) {
        const P = await liLe(a, M.lo ? '&until=' + (M.lo * 1000 - 1) : ''), h = P.map(pgnHora).filter(Boolean); if (P.length) await poe(P);
        if (h.length) { M.hi = Math.max(M.hi, ...h); M.lo = Math.min(...h); } if (P.length < LIPG || !h.length) M.all = true;
        say('Lendo o histórico no Lichess' + quanto()); await saveGames(k); await kv.set(mkey, M);
      }
    } finally { await saveGames(k); await kv.set(mkey, M); }
  }
  if (!R.failed.length) { contaVista(k); const F = store.get('relR', {}); F[k] = 1; store.set('relR', F); } if (!contaJogos(k).length) throw { code: 'nogames' };
  return R;
}
/* só o que é recente, para a sincronização de poucos em poucos minutos */
async function contaNovas(a) {
  const k = acctKeyOf(a), key = 'games:' + k, now = new Date(), v = store.get('acctT', {})[k] || 0, mes = n => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - n, 1));
  if (!MEM.games[key]) MEM.games[key] = await kv.get(key, []);
  const J = contaJogos(k), known = new Set(J.map(g => g.id)); let L = [];
  if (relFalta(k) || (k !== acctKey() ? !v || v < +mes(1) : v && v < +mes(1))) { await contaBusca(a, () => {}); return contaJogos(k).filter(g => !known.has(g.id)); }
  if (a.p === 'chesscom') {
    const ms = [now]; if (now.getUTCDate() <= 2 || (v && v < +mes(0))) ms.push(mes(1));
    for (const d of ms) { const u = 'https://api.chess.com/pub/player/' + encodeURIComponent(a.u.toLowerCase()) + '/games/' + d.getUTCFullYear() + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); L = L.concat(await parseNew(pgnsMes(await browserText(u, t => monthOk(t, u))), a.u, known)); }
  } else {
    const last = J.reduce((m, g) => Math.max(m, g.end), 0), P = await liLe(a, last ? '&since=' + (last * 1000 + 1000) : '');
    if (P.length >= LIPG && last) { await contaBusca(a, () => {}); return contaJogos(k).filter(g => !known.has(g.id)); }
    L = await parseNew(P, a.u, known);
  }
  contaVista(k); L = L.filter(g => !known.has(g.id)); if (L.length) { importGames(L, true, k); await saveGames(k); }
  return L;
}
function contaDiz(k, m, e) { CTJ[k] = { m, e: e ? 1 : 0 }; const el = $$('[data-ctm]').filter(x => x.dataset.ctm === k); if (el.length) el.forEach(x => { x.textContent = m; }); else contaPinta(1); }
/* redesenha a tela atual sem tirar a pessoa do lugar */
function contaPinta(so) {
  if (S.view === 'ajustes') { const y = window.scrollY; renderAjustes(); window.scrollTo(0, y); return; }
  if (S.view === 'academia') { if (!S.acPane) renderAcademia(); return; }
  if (!so && !['arena', 'mesa', 'relogio', 'analise', 'jornada'].includes(S.view) && !(S.view === 'biblioteca' && S.bib && S.bib.pg === 'play') && $('#sync').hidden) showView(S.view);
}
function contasRefaz() { loadData(); TRAIN = null; HAB = null; if (S.acf && S.acf !== acctKey() && !contasOn().some(a => acctKeyOf(a) === S.acf)) S.acf = ''; badgeSoon(); updateLive(); contaPinta(); }
/* uma conta de cada vez: os sites não gostam de muitos pedidos juntos */
function contaSinc(k, nova) {
  if (CTJ[k] && !CTJ[k].e) return CTFILA;
  contaDiz(k, 'Na fila…');
  return CTFILA = CTFILA.then(async () => {
    const a = contaDe(k) || (k === acctKey() ? { p: S.plat, u: S.me } : null); if (!a) { delete CTJ[k]; return; }
    try {
      const R = await contaBusca(a, m => contaDiz(k, m)); delete CTJ[k];
      if (!contaDe(k) && k !== acctKey()) return; // tiraram a conta no meio do caminho
      contasRefaz(); if (R.failed.length) contaDiz(k, 'Faltou ler ' + plN(R.failed.length, 'mês', 'meses') + '. Toque em Atualizar para tentar de novo.', 1);
      toast(nova ? plN(contaJogos(k).length, 'partida', 'partidas') + ' de ' + (contaDe(k) || a).u + ' entraram nos treinos' : R.added ? plN(R.added, 'partida nova', 'partidas novas') + ' de ' + a.u : a.u + ' está em dia');
      if (k === acctKey() || a.on === 1) analyzeLatest(nova ? 15 : 10, g => (g.pk || acctKey()) === k);
    } catch (e) {
      const c = e && e.code || 'desconhecido', txt = contaErro(c, a); if (!e || !e.code) console.warn('contas', e);
      if (nova && c === 'nouser') { delete CTJ[k]; contaTira(k); toast(txt); return; }
      contasRefaz(); contaDiz(k, txt, 1);
    }
  });
}
function contasTudo() { contaSinc(acctKey()); for (const a of contasOutras()) contaSinc(acctKeyOf(a)); }

/* ---------- mexer nas contas ---------- */
function contaNova(p, u) {
  u = String(u || '').trim().replace(/^@/, ''); if (!/^[\w-]{2,30}$/.test(u)) return 'Digite só o nome de usuário, sem espaços.';
  const k = p + ':' + u.toLowerCase(); if (k === acctKey()) return 'Essa já é a sua conta principal.';
  const X = store.get('acctX', {}); delete X[k]; store.set('acctX', X);
  const tem = contaDe(k); contaMuda(k, { on: 1, u: tem ? tem.u : u }); contaSinc(k, !tem); return '';
}
/* tira a conta e as partidas dela deste aparelho (dá para buscar de novo) */
function contaTira(k) {
  store.set('accts', contasL().filter(a => acctKeyOf(a) !== k)); const X = store.get('acctX', {}); X[k] = Date.now(); store.set('acctX', X);
  const T = store.get('acctT', {}); delete T[k]; store.set('acctT', T); delete MEM.games['games:' + k]; CTX.delete(k); if (!CTJ[k] || CTJ[k].e) delete CTJ[k];
  kv.set('games:' + k, []); kv.set('months:' + k, null); cloudPrefsPush(); contasRefaz();
}
async function contaPrincipal(k) {
  const a = contaDe(k); if (!a) return; const velha = acctKey(), nome = S.me, junta = a.on === 1 || contasOn().length > 0;
  if (S.games.some(g => !g.pf)) contaMuda(velha, { u: nome, on: junta ? 1 : 0 });
  await switchAccount(a.u, a.p); S.acf = ''; contasRefaz(); toast('Conta principal: ' + a.u + ' · ' + PLAT[a.p]);
}
const contaPergunta = (u, p) => bibDialog({ title: u + ' é outra conta sua?', text: 'A sua conta principal é ' + S.me + ', do ' + PLAT[S.plat] + '.', choices: [['add', 'Juntar às minhas contas', 1], ['main', 'Usar como conta principal']] });
/* listas que chegam de outro aparelho */
function contasFunde(L, X) {
  const x = store.get('acctX', {}); for (const k in X || {}) x[k] = Math.max(x[k] || 0, X[k]);
  const M = new Map(contasL().map(a => [acctKeyOf(a), a]));
  for (const a of Array.isArray(L) ? L : []) { if (!a || !PLAT[a.p] || !a.u) continue; const k = acctKeyOf(a), b = M.get(k); if (!b || (a.t || 0) > (b.t || 0)) M.set(k, a); }
  for (const [k, a] of M) if (x[k] > (a.t || 0) && k !== acctKey()) M.delete(k);
  store.set('accts', [...M.values()]); store.set('acctX', x);
}

/* ---------- telas ---------- */
const contaIc = (p, s) => ic3(p === 'lichess' ? 'lichess' : 'chesscom', s || 18);
const contaAn = k => contaJogos(k).reduce((n, g) => n + (S.an[g.id] ? 1 : 0), 0);
function contaLinha(a, main) {
  const k = acctKeyOf(a), J = CTJ[k], arr = main || MEM.games['games:' + k], n = arr ? contaJogos(k).length : null;
  return '<div class="ctr' + (main ? ' on' : '') + '"><span class="ctr-a">' + (main ? meAv(46) : avatar(a.u, 46)) + '<i>' + contaIc(a.p, 20) + '</i></span><span class="ctr-t"><b>' + esc(a.u) + '</b><span>' + PLAT[a.p] + (n != null ? ' · ' + plN(n, 'partida', 'partidas') : '') + '</span>' + (n ? '<span>' + plN(contaAn(k), 'analisada', 'analisadas') + '</span>' : '') + '</span>' +
    (main ? '<span class="tag plain">Principal</span>' : '<button type="button" class="ctsw" role="switch" aria-checked="' + (a.on === 1) + '" data-ctsw="' + esc(k) + '" aria-label="Usar as partidas de ' + esc(a.u) + ' nos treinos"><i class="tgl"></i></button>') +
    '<button type="button" class="ibtn" data-ctmais="' + esc(k) + '" aria-label="Opções de ' + esc(a.u) + '">' + li('pontosv', 22) + '</button>' + (J ? '<p class="ctr-m' + (J.e ? ' err' : '') + '" role="status"><i></i><span data-ctm="' + esc(k) + '">' + esc(J.m) + '</span></p>' : '') + '</div>';
}
function contasHtml(p) {
  const eu = { p: S.plat, u: S.me }, O = contasOutras().filter(a => !p || a.p === p), on = contasOn(), me = onMe().u, sug = me && (!p || p === 'lichess') && 'lichess:' + me.toLowerCase() !== acctKey() && !contaDe('lichess:' + me.toLowerCase()), falta = S.games.filter(g => !S.an[g.id]).length;
  let h = '<div class="ctl">' + (!p || p === S.plat ? contaLinha(eu, true) : '') + O.map(a => contaLinha(a)).join('') + '</div>';
  if (sug) h += '<button type="button" class="ctsug" data-ctsug="' + esc(me) + '">' + contaIc('lichess', 34) + '<span><b>Juntar ' + esc(me) + '</b><span>É a conta que você ligou no Jogar online</span></span>' + li('mais', 22) + '</button>';
  h += '<button type="button" class="bigbtn rose" data-ctadd="' + (p || '') + '">' + li('mais', 20, 2) + 'Adicionar conta' + (p ? ' do ' + PLAT[p] : '') + '</button><button type="button" class="bigbtn ghost" data-cttudo>' + li('sincro', 20) + 'Atualizar ' + (contasOutras().length ? 'todas as contas' : 'as partidas') + '</button>';
  if (!p) {
    h += '<p class="setn">' + (on.length ? 'Os treinos, os erros, as aberturas e as estatísticas usam <b>' + plN(S.games.length, 'partida', 'partidas') + '</b> de ' + plN(on.length + 1, 'conta', 'contas') + '. ' : 'Ligue o botão ao lado de uma conta para as partidas dela entrarem nos treinos. ') + 'Os gráficos de rating seguem a conta principal, porque cada site calcula o rating de um jeito.</p>';
    if (falta && S.games.length) h += '<div class="ctan"><span><b>' + plN(falta, 'partida sem análise', 'partidas sem análise') + '</b><span>Só as analisadas mostram erros e viram exercícios</span></span><button type="button" class="wbtn sec" data-ctan>Analisar 20</button></div>';
  }
  return h + '<button type="button" class="linkbtn ctpgn" data-ctpgn>Colar partidas em PGN</button>';
}
function contaSheet(p) {
  p = p || (contasL().concat({ p: S.plat }).some(a => a.p === 'lichess') ? 'chesscom' : 'lichess');
  sheet('<h2>Adicionar conta</h2><p class="muted">O app lê as partidas públicas pelo nome de usuário. Nunca pede senha.</p><div class="ctpl" role="group" aria-label="Site">' + ['chesscom', 'lichess'].map(x => '<button type="button" data-ctp="' + x + '" aria-pressed="' + (x === p) + '">' + contaIc(x, 40) + PLAT[x] + '</button>').join('') + '</div><label class="spill sm">' + li('pessoa', 20) + '<input id="ctU" maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" placeholder="Nome de usuário" aria-label="Nome de usuário"></label><p class="ctx" id="ctE" role="alert"></p><button type="button" class="bigbtn rose" data-ctok>Adicionar e juntar</button>');
  setTimeout(() => { const i = $('#ctU'); if (i) i.focus({ preventScroll: true }); }, 260);
}
function contaOk() {
  const i = $('#ctU'), b = $('.ctpl [aria-pressed="true"]'); if (!i || !b) return; const er = contaNova(b.dataset.ctp, i.value);
  if (er) { $('#ctE').textContent = er; i.focus(); return; } closeSheet(); if (S.view !== 'ajustes') toast('Buscando as partidas em segundo plano');
}
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ctU') { e.preventDefault(); contaOk(); } });
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-ctsw],[data-ctmais],[data-ctadd],[data-ctp],[data-ctok],[data-cttudo],[data-ctan],[data-ctsug],[data-ctdo],[data-ctf],[data-ctpgn]'); if (!t) return; const d = t.dataset;
  if (d.ctp) { $$('.ctpl button').forEach(b => b.setAttribute('aria-pressed', String(b === t))); return; }
  if ('ctok' in d) return contaOk();
  if ('ctadd' in d) return contaSheet(d.ctadd);
  if ('ctpgn' in d) { openSync(); setSrc('pgn'); return; }
  if ('cttudo' in d) return contasTudo();
  if ('ctan' in d) return analyzeLatest(20);
  if (d.ctsug) { contaNova('lichess', d.ctsug); contaPinta(); return; }
  if ('ctf' in d) { S.acf = d.ctf; S.limit = 60; closeSheet(); renderPartidas(); renderAcervo(); return; }
  if (d.ctsw) { const k = d.ctsw, a = contaDe(k); if (!a) return; const on = a.on !== 1; contaMuda(k, { on: on ? 1 : 0 }); haptic('move'); if (on && !MEM.games['games:' + k]) MEM.games['games:' + k] = await kv.get('games:' + k, []); contasRefaz(); if (on && !contaJogos(k).length) contaSinc(k, true); else toast(on ? 'As partidas de ' + a.u + ' entraram nos treinos' : 'As partidas de ' + a.u + ' saíram dos treinos'); return; }
  if (d.ctmais) {
    const k = d.ctmais, main = k === acctKey(), a = main ? { p: S.plat, u: S.me } : contaDe(k); if (!a) return;
    sheet('<h2>' + esc(a.u) + '</h2>' + optRow('data-ctdo="sinc|' + esc(k) + '"', 'Atualizar as partidas', 'Busca o que falta do histórico', false, li('sincro', 24)) + (main ? '' : optRow('data-ctdo="main|' + esc(k) + '"', 'Tornar principal', 'O nome e os gráficos de rating passam a ser desta conta', false, li('coroa', 24)) + optRow('data-ctdo="tira|' + esc(k) + '"', 'Tirar do app', 'As partidas dela saem deste aparelho', false, li('lixo', 24)))); return;
  }
  if (d.ctdo) {
    const i = d.ctdo.indexOf('|'), f = d.ctdo.slice(0, i), k = d.ctdo.slice(i + 1), a = contaDe(k); closeSheet();
    if (f === 'sinc') return contaSinc(k); if (f === 'main') return contaPrincipal(k);
    if (f === 'tira' && a && await bibDialog({ title: 'Tirar ' + a.u + '?', text: 'As partidas dela saem dos treinos e deste aparelho. A conta no ' + PLAT[a.p] + ' não muda, e você pode adicionar de novo quando quiser.', ok: 'Tirar', danger: 1 })) { contaTira(k); toast(a.u + ' saiu do app'); }
  }
});
/* filtro por conta na lista de partidas */
const contaF = g => !S.acf || (g.pk || acctKey()) === S.acf;
const contaSelo = g => contasOn().length ? '<span class="ctag">' + contaIc(contaPlat(g), 13) + esc(contaMeu(g)) + '</span> · ' : '';
const contaSelNome = () => { const a = S.acf && S.acf !== acctKey() ? contaDe(S.acf) : null; return a ? a.u : !S.acf && contasOn().length ? 'Todas as contas' : S.me; };
function contaSelSheet() {
  const O = contasOn(), op = (k, t, s, ic) => optRow('data-ctf="' + esc(k) + '"', t, s, (S.acf || '') === k, ic);
  sheet('<h2>Contas</h2>' + (O.length ? op('', 'Todas as contas', plN(S.games.length, 'partida', 'partidas') + ' juntas', li('base', 26)) + op(acctKey(), esc(S.me), PLAT[S.plat] + ' · principal', meAv(36)) + O.map(a => op(acctKeyOf(a), esc(a.u), PLAT[a.p], avatar(a.u, 36))).join('') : optRow('data-nop', esc(S.me), PLAT[S.plat] + ' · conta principal', true, meAv(36))) + optRow('data-go="ajustes/conta"', O.length ? 'Gerenciar contas' : 'Adicionar outra conta', 'Chess.com e Lichess, quantas quiser', false, li('engrenagem', 24)));
}

/* ---------- Números: cada conta lado a lado ---------- */
function contasStats() {
  const el = $('#stContas'); if (!el) return; const O = contasOn(); el.hidden = !O.length; if (!O.length) { el.innerHTML = ''; return; }
  const ready = analyzedReady(), L = [{ p: S.plat, u: S.me }].concat(O).map((a, i) => {
    const k = acctKeyOf(a), G = S.games.filter(g => (g.pk || acctKey()) === k), r = {}, c = { W: 0, D: 0, L: 0 }; let n = 0, gr = 0, ac = 0, na = 0;
    for (const g of G) { c[rk(g)]++; const m = g.mR || g.pmR; if (m && !r[g.tc]) r[g.tc] = m; if (ready && S.an[g.id]) { const P = prepIf(g); if (P && P.cls) { n++; P.cls.forEach((x, j) => { if (x.k === 'blunder' && P.moves[j].color === g.c) gr++; }); if (P.acc && P.acc[g.c] != null) { ac += P.acc[g.c]; na++; } } } }
    return { a, i, n: G.length, r, c, an: n, e: n ? gr / n : null, ac: na ? ac / na : null, sc: G.length ? (c.W + c.D / 2) / G.length * 100 : null };
  });
  const B = L.filter(x => x.an >= 10 && x.e != null).sort((x, y) => x.e - y.e), dif = B.length > 1 && B[B.length - 1].e - B[0].e >= .3 ? '<p class="ctd">Você entrega menos em <b>' + esc(B[0].a.u) + '</b>: ' + sp(B[0].e, 1) + ' capivaradas por partida, contra ' + sp(B[B.length - 1].e, 1) + ' em <b>' + esc(B[B.length - 1].a.u) + '</b>.</p>' : '';
  el.innerHTML = '<div class="stack" style="gap:2px"><h2 class="h-card">Suas contas</h2><p class="sub">' + plN(S.games.length, 'partida', 'partidas') + ' juntas em todos os números desta página, menos nos de rating</p></div><div class="ctg">' + L.map(x => '<div><div class="ctg-h">' + (x.i ? avatar(x.a.u, 34) : meAv(34)) + '<span><b>' + esc(x.a.u) + '</b><span>' + contaIc(x.a.p, 14) + PLAT[x.a.p] + '</span></span></div><dl>' +
    [['Partidas', x.n.toLocaleString('pt-BR')], ['Aproveitamento', x.sc == null ? '—' : sp(x.sc) + '%']].concat(['bullet', 'blitz', 'rapid', 'classical'].filter(t => x.r[t]).map(t => [TC[t], x.r[t]]), [['Precisão média', x.ac == null ? '—' : sp(x.ac) + '%'], ['Capivaradas por partida', x.e == null ? '—' : sp(x.e, 1)], ['Analisadas', x.an.toLocaleString('pt-BR')]]).map(([t, v]) => '<div><dt>' + t + '</dt><dd>' + v + '</dd></div>').join('') + '</dl></div>').join('') + '</div>' + dif;
}
