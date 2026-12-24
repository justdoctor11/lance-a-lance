/* ============================================================
   A casca do app: navegação, início, descobrir, coleções,
   partidas (acervo), treinador, perfil e ajustes.
   Tudo aqui lê os dados reais do app e chama os treinos que já
   existiam; nenhuma tela antiga foi removida.
   ============================================================ */
const plN = (n, a, b) => n.toLocaleString('pt-BR') + ' ' + (n === 1 ? a : b);
const ROOTS = { descobrir: 1, partidas: 1, inicio: 1, treinador: 1, perfil: 1 };
const PARENT = { rota: 'inicio', guia: 'rota', ficha: 'treino', todos: 'inicio', colecao: 'descobrir', biblioteca: 'descobrir', analise: 'partidas', stats: 'partidas', painel: 'inicio', jornada: 'inicio', mesa: 'inicio', relogio: 'inicio', arena: 'treino', treino: 'inicio', repertorio: 'treinador', academia: 'treinador', conquistas: 'perfil', loja: 'perfil', ajustes: 'perfil' };
const VTITLE = { painel: 'Seu dia', analise: 'Análise', treino: 'Exercícios', arena: 'Treino', stats: 'Números', conquistas: 'Conquistas', academia: 'Academia', repertorio: 'Repertório', biblioteca: 'Biblioteca', mesa: 'Tabuleiro' };
const OWNHEAD = { rota: 1, guia: 1, ficha: 1, todos: 1, colecao: 1, jornada: 1, relogio: 1, loja: 1, ajustes: 1 };
const FULL = { jornada: 1, relogio: 1 };

/* ---------- navegação ---------- */
let NAVN = 0;
window.addEventListener('hashchange', () => { NAVN++; });
function goBack() {
  if (NAVN > 0) { NAVN -= 2; history.back(); return; }
  location.hash = PARENT[S.view] || 'inicio';
}
function shellNav(v, nv) {
  const chain = []; let x = nv || v; while (x && chain.length < 5) { chain.push(x); x = PARENT[x]; } if (nv !== v) chain.push(v);
  for (const nav of [$('#rail'), $('#bnav')]) {
    const links = [...nav.querySelectorAll('[data-v]')], hit = chain.map(c => links.find(a => a.dataset.v === c)).find(Boolean);
    links.forEach(a => { if (a === hit) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  const root = document.documentElement; root.dataset.view = v; root.toggleAttribute('data-full', !!FULL[v]);
  $('#top').hidden = !!(ROOTS[v] || OWNHEAD[v]);
  $('#topT').textContent = VTITLE[v] || '';
}
/* chamada em toda troca de tela, depois que ela aparece */
function shellShow(v) {
  if (v !== 'arena') S.jr = null;
  shellNav(v, v === 'arena' ? (S.arena && ARX[S.arena.kind] ? (ARX[S.arena.kind].nav ? ARX[S.arena.kind].nav() : 'academia') : S.arena && S.arena.kind === 'rep' ? 'repertorio' : S.jr || (S.arena && S.arena.kind === 'bot') ? 'inicio' : 'treino') : v);
  if (v === 'arena' && S.arena) $('#topT').textContent = S.jr || S.arena.jr != null ? 'Jornada' : S.arena.kind === 'bot' ? 'Partida' : S.arena.kind === 'online' ? 'Partida online' : 'Treino';
  shellRender(v);
}
function shellRender(v) {
  if (v === 'inicio') renderInicio();
  else if (v === 'descobrir') renderDescobrir();
  else if (v === 'rota') renderRota();
  else if (v === 'guia') renderGuia();
  else if (v === 'ficha') renderFicha();
  else if (v === 'todos') renderTodos();
  else if (v === 'colecao') renderColecao();
  else if (v === 'partidas') renderAcervo();
  else if (v === 'treinador') renderTreinador();
  else if (v === 'perfil') renderPerfil();
  else if (v === 'ajustes') renderAjustes();
  else if (v === 'loja') renderLoja();
  else if (v === 'jornada') renderJornada();
  else if (v === 'mesa') renderMesa();
  else if (v === 'relogio') renderRelogio();
  else if (v === 'treino') renderTrMine();
  paintMe();
}
const refreshShell = () => { if (SHELLV[S.view]) shellRender(S.view); };
const SHELLV = { rota: 1, guia: 1, ficha: 1, todos: 1, inicio: 1, descobrir: 1, colecao: 1, partidas: 1, treinador: 1, perfil: 1, ajustes: 1, loja: 1, jornada: 1 };
function paintMe() { $$('[data-me]').forEach(el => { const h = meAv(+el.dataset.me || 28); if (el.__h !== h) { el.innerHTML = h; el.__h = h; } }); }

/* ---------- folha de opções (menus, seletores) ---------- */
let SHTM = 0;
function sheet(html, cls) { const m = $('#menu'); clearTimeout(SHTM); m.classList.remove('out'); $('#menuIn').style.transform = ''; $('#menuIn').className = 'msheet ' + (cls || ''); $('#menuIn').innerHTML = '<span class="mgrab" aria-hidden="true"></span>' + html; m.hidden = false; const f = $('#menuIn').querySelector('button,input,a'); if (f && matchMedia('(pointer:fine)').matches) f.focus({ preventScroll: true }); }
/* a folha desce antes de sumir; quem abrir outra no meio do caminho aproveita a mesma */
function closeSheet() {
  const m = $('#menu'); if (m.hidden || m.classList.contains('out')) return;
  const fim = () => { m.hidden = true; m.classList.remove('out'); $('#menuIn').innerHTML = ''; $('#menuIn').style.transform = ''; };
  clearTimeout(SHTM); if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { fim(); return; }
  m.classList.add('out'); SHTM = setTimeout(fim, 200);
}
/* puxar a folha para baixo com o dedo fecha */
{
  const el = $('#menuIn'); let d = null;
  el.addEventListener('touchstart', e => { d = e.touches.length === 1 && innerWidth < 700 && el.scrollTop <= 0 && !e.target.closest('input,select,textarea,[data-noswipe]') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now(), on: 0, dy: 0 } : null; }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (!d) return; const dy = e.touches[0].clientY - d.y, dx = e.touches[0].clientX - d.x;
    if (!d.on) { if (dy < 6) { if (dy < -4) d = null; return; } if (Math.abs(dx) > dy) { d = null; return; } d.on = 1; el.style.animation = 'none'; el.style.transition = 'none'; }
    if (e.cancelable) e.preventDefault(); d.dy = Math.max(0, dy); el.style.transform = 'translateY(' + d.dy + 'px)';
  }, { passive: false });
  const solta = () => {
    if (!d || !d.on) { d = null; return; } const v = d.dy / Math.max(1, performance.now() - d.t), go = d.dy > el.offsetHeight * .35 || (d.dy > 40 && v > .5); d = null;
    el.style.transition = 'transform .2s cubic-bezier(0,0,.2,1)'; el.style.transform = go ? 'translateY(100%)' : ''; setTimeout(() => { el.style.transition = ''; }, 210);
    if (go) { const m = $('#menu'); m.classList.add('out'); clearTimeout(SHTM); SHTM = setTimeout(() => { m.hidden = true; m.classList.remove('out'); el.innerHTML = ''; el.style.transform = ''; el.style.animation = ''; }, 200); } else setTimeout(() => { if ($('#menu').hidden) el.style.animation = ''; }, 260);
  };
  el.addEventListener('touchend', solta, { passive: true }); el.addEventListener('touchcancel', solta, { passive: true });
}
const optRow = (attr, t, d, on, ic) => '<button type="button" class="mopt" ' + attr + (on ? ' aria-pressed="true"' : '') + '>' + (ic ? '<span class="mopt-i">' + ic + '</span>' : '') + '<span class="mopt-t"><b>' + t + '</b>' + (d ? '<span>' + d + '</span>' : '') + '</span>' + (on ? li('check', 20, 2) : '') + '</button>';

/* ---------- moedas, pacotes e itens ---------- */
const coins = () => { const c = store.get('coins', { t: 0, s: 0 }); return Math.max(0, (c.t || 0) - (c.s || 0)); };
function coinAdd(n, why) { const c = store.get('coins', { t: 0, s: 0 }); c.t = (c.t || 0) + n; store.set('coins', c); cloudPrefsPush(); if (why) toast('+' + n + ' moedas · ' + why); }
function coinSpend(n) { if (coins() < n) return false; const c = store.get('coins', { t: 0, s: 0 }); c.s = (c.s || 0) + n; store.set('coins', c); cloudPrefsPush(); return true; }
const coinHtml = n => '<span class="coin">' + ic3('moeda', 20) + '<b>' + n.toLocaleString('pt-BR') + '</b></span>';

/* ============================================================
   Coleções: exercícios do banco aberto do Lichess, finais,
   padrões de mate, livros e posições das suas partidas
   ============================================================ */
const CATS = [
  ['taticas', 'Táticas', 'alvo', '#E5849A'], ['aberturas', 'Aberturas', 'livro', '#7FB0E5'], ['meiojogo', 'Meio-jogo', 'grade', '#C9A87F'], ['finais', 'Finais', 'bandeira', '#7FD1A6'], ['mates', 'Mates', 'coroa', '#D9B34F'],
  ['estrategia', 'Estratégia', 'fluxo', '#9B8FE0'], ['calculo', 'Cálculo', 'cerebro', '#6FC7C1'], ['estudos', 'Estudos', 'quebra', '#B75D69'], ['suas', 'Das suas partidas', 'formas', '#8A8F98'], ['minhas', 'Criadas por você', 'estrela', '#E0A458']
];
const catOf = k => CATS.find(c => c[0] === k) || CATS[8];
const COLDEF = [
  { id: 'garfos', t: 'Garfos por toda parte', cat: 'taticas', th: 'g', n: 48, cv: ['duelo', 0, 'knight'], d: 'Uma peça, dois alvos. Cavalos, damas e até peões atacando duas coisas de uma vez, do garfo que salta aos olhos ao que precisa ser preparado.' },
  { id: 'cravadas', t: 'Ninguém se mexe', cat: 'taticas', th: 'c', n: 42, cv: ['grades', 6, 'king'], d: 'Cravadas e espetos: a peça da frente não pode sair, ou sai e entrega a de trás. Procure sempre as linhas que terminam no rei.' },
  { id: 'descobertos', t: 'Por trás da cortina', cat: 'taticas', th: 'd', n: 42, cv: ['olho', 1, 'bishop'], d: 'O ataque que aparece quando outra peça sai da frente. O lance que abre a linha quase sempre ameaça alguma coisa também.' },
  { id: 'soltas', t: 'Material de graça', cat: 'taticas', th: 's', n: 42, cv: ['queda', 7, 'rook'], d: 'Peças soltas, presas ou sobrecarregadas. Antes de qualquer plano, conte quem defende o quê.' },
  { id: 'sacrificios', t: 'Entregar para ganhar', cat: 'taticas', th: 'x', n: 42, cv: ['sol', 3, 'queen'], d: 'Sacrifícios, atrações e desvios. Aqui o lance certo costuma parecer um erro no primeiro segundo.' },
  { id: 'matesrapidos', t: 'Mate à vista', cat: 'mates', th: 'm', n: 48, hi: 1500, cv: ['queda', 3, 'queen'], d: 'O rei já não tem para onde ir. Olhe xeques, capturas e casas de fuga, nessa ordem.' },
  { id: 'matesduros', t: 'Sem saída', cat: 'mates', th: 'm', n: 42, lo: 1500, cv: ['grades', 8, 'queen'], d: 'Redes de mate que exigem um lance quieto, um sacrifício ou a sequência exata. Calcule até o fim antes de tocar na peça.' },
  { id: 'padroes', t: 'Mates com nome', cat: 'mates', kind: 'mates', cv: ['noite', 5, 'queen'], d: 'Corredor, abafado, Anastásia, árabe, Boden: os desenhos clássicos que todo jogador reconhece de longe. Aprenda um por vez, contra o tabuleiro.' },
  { id: 'finais', t: 'Finais que todo mundo deve saber', cat: 'finais', kind: 'ends', cv: ['sol', 9, 'king'], d: 'Lucena, Philidor, oposição, casas-chave. Você joga as posições contra uma defesa perfeita, com a tabela de finais do Lichess quando há internet.' },
  { id: 'ginasio', t: 'Ginásio de finais', cat: 'finais', kind: 'ends', gin: 1, cv: ['grades', 7, 'king'], by: 'Peão Passado', d: 'Trinta tipos de final, do mate com a dama aos finais de torre, com uma dúzia de posições de cada. Na maioria, só um ou dois lances mantêm o resultado: jogue até o fim contra a defesa perfeita e descubra se você sabe mesmo.' },
  { id: 'taticafinal', t: 'Tática com poucas peças', cat: 'finais', th: 'e', n: 48, cv: ['noite', 4, 'rook'], d: 'Com o tabuleiro vazio, cada tempo vale ouro. Combinações e lances únicos tirados de finais de verdade.' },
  { id: 'peaopassado', t: 'O peão que não para', cat: 'finais', th: 'p', n: 42, cv: ['feixe', 2, 'pawn'], d: 'Peões avançados, promoções e corridas até a última fileira. A especialidade da casa.' },
  { id: 'ataque', t: 'Ataque ao rei', cat: 'meiojogo', th: 'k', n: 48, cv: ['feixe', 3, 'queen'], d: 'Roques abertos, colunas livres e peças apontadas para o mesmo lado. Encontre o golpe que justifica o ataque.' },
  { id: 'defesa', t: 'Segure a posição', cat: 'meiojogo', th: 'f', n: 42, cv: ['arcos', 2, 'rook'], d: 'A posição parece ruim e só um lance resolve. Treino de sangue-frio: antes de atacar, veja o que o outro lado quer.' },
  { id: 'armadilhas', t: 'Armadilhas de abertura', cat: 'aberturas', th: 'a', n: 42, cv: ['arcos', 0, 'knight'], d: 'Golpes que aparecem antes do lance quinze. Bons para punir quem decorou lances sem entender as ideias.' },
  { id: 'quietos', t: 'O lance silencioso', cat: 'estrategia', th: 'q', n: 36, cv: ['noite', 0, 'bishop'], d: 'Nem xeque, nem captura: um lance calmo que deixa o adversário sem resposta. Os mais difíceis de enxergar.' },
  { id: 'longos', t: 'Cálculo de fôlego', cat: 'calculo', long: 1, n: 36, cv: ['olho', 4, 'king'], d: 'Linhas com quatro ou mais lances seus. Não mova até ver a posição final na cabeça.' },
  { id: 'dificeis', t: 'Só para teimosos', cat: 'calculo', lo: 2100, n: 36, cv: ['sol', 5, 'rook'], d: 'Os exercícios mais difíceis do acervo, de qualquer tema. Se sair o primeiro em cinco minutos, está ótimo.' }
];
const OWNDEF = { padroes: 1, finais: 1, ginasio: 1 }; // as outras desta lista só continuam para quem já tinha salvado
let COLS = null, LEG = null;
function pzPick(c) {
  let L = puzList().filter(p => (!c.th || p.th.includes(c.th)) && p.r >= (c.lo || 0) && p.r <= (c.hi || 9999) && (!c.long || p.mv.length >= 8)).sort((a, b) => a.r - b.r || (a.id < b.id ? -1 : 1));
  if (L.length > c.n) { const k = L.length / c.n; L = Array.from({ length: c.n }, (_, i) => L[Math.floor(i * k)]); }
  return L;
}
function collections() { return COLS || (COLS = wpCols().concat(buildCols(COLDEF.filter(c => OWNDEF[c.id])))); }
function buildCols(L) {
  return L.map(c => {
    const C = Object.assign({ by: 'Peão Passado' }, c);
    if (c.kind === 'mates') C.ch = [1, 2, 3].map(n => ({ t: n === 1 ? 'Mate em um' : 'Mate em ' + n, items: MATES.filter(m => n === 3 ? m.n >= 3 : m.n === n) })).filter(x => x.items.length);
    else if (c.kind === 'ends') { const E = c.gin ? GIN : ENDS, g = [...new Set(E.map(e => e.g))]; C.ch = g.map(x => ({ t: x, items: E.filter(e => e.g === x), sub: c.gin ? (FING.tipos.find(y => y.t === x) || {}).idea : '' })); }
    else { const L = pzPick(c), k = Math.ceil(L.length / 3), nm = ['Aquecimento', 'Ritmo de jogo', 'Sob pressão']; C.kind = 'pz'; C.ch = [0, 1, 2].map(i => { const it = L.slice(i * k, i * k + k); return { t: nm[i], items: it, sub: it.length ? 'rating ' + it[0].r + ' a ' + it[it.length - 1].r : '' }; }).filter(x => x.items.length); }
    C.n = C.ch.reduce((s, x) => s + x.items.length, 0); return C;
  });
}
const BOOKCAT = { 'xv-aberturas': ['aberturas', 2, 'knight', 'arcos'], 'xv-estrategias': ['estrategia', 9, 'bishop', 'sol'], 'xv-taticas': ['taticas', 5, 'queen', 'duelo'], 'xv-finais': ['finais', 7, 'king', 'queda'], 'xv-minhas': ['suas', 1, 'pawn', 'feixe'], lc: ['estudos', 2, 'rook', 'noite'] };
function allCols() {
  let BC = []; try { BC = bibCourses(); } catch (e) { BC = []; }
  const books = BC.map((c, i) => { const b = BOOKCAT[c.id] || ['estudos', i + 3, 'pawn', 'sol']; const n = c.ch.reduce((s, x) => s + x.it.length, 0); return { id: 'livro-' + c.id, t: c.title, cat: b[0], cv: [b[3], b[1], b[2]], kind: 'book', bid: c.id, by: c.sub || 'Seu curso', n, unit: ['item', 'itens'], ch: c.ch.map(x => ({ t: x.t || x.title || 'Capítulo', items: x.it })), d: c.desc || 'Livro interativo da sua Biblioteca: leia, jogue as linhas no tabuleiro e revise na hora certa.' }; });
  return collections().concat(books, ownCols(), userCols());
}
/* posições tiradas das partidas do usuário; só aparecem quando existem */
function ownCols() {
  if (!S.games.length || !analyzedReady()) return [];
  let T, Ls; try { T = buildTraining(); Ls = lists(); } catch (e) { return []; }
  const out = [], add = (id, t, n, go, cv, d, unit) => { if (n) out.push({ id, t, cat: 'suas', kind: 'go', go, n, unit: unit || ['posição', 'posições'], cv, by: S.me, d, ch: [] }); };
  add('meus-erros', 'Seus erros, de novo', T.puzzles.length, 'data-pz="mine"', ['olho', 8, 'pawn'], 'Posições das suas partidas em que havia um lance bem melhor. O que você errar volta até ficar na memória.');
  add('puna', 'Puna o erro', punishQueue().length, 'data-pz="punish"', ['duelo', 3, 'knight'], 'O adversário acabou de errar, e na partida você deixou passar. Agora não.');
  add('converter', 'Vitórias que escaparam', Ls.conv.length, 'data-ar="open:convert"', ['sol', 1, 'queen'], 'Você estava ganhando e o ponto foi embora. Recomece do momento decisivo e feche a partida contra o motor.', ['partida', 'partidas']);
  add('defender', 'Salve a partida', Ls.def.length, 'data-ar="open:defend"', ['grades', 4, 'rook'], 'Posições um pouco piores que viraram derrota. Volte e segure.', ['partida', 'partidas']);
  return out;
}
const colById = id => allCols().find(c => c.id === id) || (COLDEF.some(c => c.id === id) ? (LEG || (LEG = buildCols(COLDEF.filter(c => !OWNDEF[c.id])))).find(c => c.id === id) : undefined);
const mineCols = () => store.get('colMine', []).map(colById).filter(Boolean);
const itemDone = (c, it) => c.kind === 'pz' ? store.get('libDone', {})[it.id] === 1 || !!store.get('colOk', {})[it.id] : c.kind === 'mates' ? !!(done()['mates:' + it.id] || {}).ok : c.kind === 'ends' ? !!(done()['end:' + it.id] || {}).ok : false;
function colProg(c) { if (c.kind === 'book') { const b = bibCourses().find(x => x.id === c.bid); return b ? bstats(b).done : 0; } let n = 0; for (const ch of c.ch) for (const it of ch.items) if (itemDone(c, it)) n++; return n; }
const colSub = c => c.kind === 'pz' || c.kind === 'mates' || c.kind === 'ends' ? plN(c.n, 'exercício', 'exercícios') + ' · ' + plN(c.ch.length, 'capítulo', 'capítulos') : plN(c.n, (c.unit || ['item'])[0], (c.unit || [0, 'itens'])[1]) + (c.ch.length ? ' · ' + plN(c.ch.length, 'capítulo', 'capítulos') : '');
const colCard = c => '<a class="dcard" href="#colecao/' + esc(c.id) + '"><span class="dcard-im">' + coverArt(c.id, c.cv) + '</span><span class="dcard-b"><b>' + esc(c.t) + '</b><span>' + colSub(c) + '</span></span></a>';
/* o que mais combina com os erros do usuário; sem dados, a ordem da casa */
function recCols() {
  const L = collections(), want = (() => { try { return analyzedReady() && S.games.length ? libMine() : ''; } catch (e) { return ''; } })(), sc = store.get('libSc', {});
  const score = c => (c.th && [...c.th].some(x => want.includes(x)) ? 3 : 0) + (c.th && sc[c.th] && sc[c.th][1] >= 4 ? 1 - sc[c.th][0] / sc[c.th][1] : 0) - (colProg(c) >= c.n ? 5 : 0);
  return { list: L.map((c, i) => [c, score(c) - i * .001]).sort((a, b) => b[1] - a[1]).map(x => x[0]), own: !!want };
}

/* ---------- descobrir ---------- */
let DQ = '', DCAT = '';
function renderDescobrir() {
  const el = $('#dsMain'); DCAT = S.arg === 'todas' || (S.arg && CATS.some(c => c[0] === S.arg)) ? S.arg : '';
  if (!el.firstChild) el.innerHTML = '<div class="dsearch"><label class="spill">' + li('busca', 22) + '<input id="dsQ" type="search" placeholder="Buscar adversários e exercícios" autocomplete="off" spellcheck="false" aria-label="Buscar adversários e exercícios"></label>' + newColBtn() + '</div><div id="dsBody"></div>';
  if ($('#dsQ').value !== DQ) $('#dsQ').value = DQ; dsBody();
}
function dsBody() {
  const b = $('#dsBody'); if (!b) return;
  if (DQ.trim()) { b.innerHTML = dsSearch(DQ.trim()); return; }
  if (DCAT) {
    const c = DCAT === 'todas' ? [0, 'Todas as coleções'] : catOf(DCAT), L = allCols().filter(x => DCAT === 'todas' || x.cat === DCAT);
    b.innerHTML = '<div class="pghead"><a class="rback" href="#descobrir" aria-label="Voltar">' + li('volta', 22) + '</a><h1>' + c[1] + '</h1></div>' + (L.length ? '<div class="dgrid">' + L.map(colCard).join('') + '</div>' : emptyHtml('board', 'Nada aqui ainda', DCAT === 'minhas' ? 'Toque em Nova coleção e monte a sua, por tema ou colando exercícios.' : DCAT === 'suas' ? 'Sincronize e analise partidas para criar coleções com os seus próprios erros.' : 'Nenhuma coleção nesta categoria.'));
    return;
  }
  const all = allCols(), R = recCols(), day = Math.floor(Date.now() / 864e5), base = collections(), hero = Array.from({ length: 5 }, (_, i) => base[(day * 3 + i * 4) % base.length]).filter((c, i, a) => a.indexOf(c) === i), mine = mineCols(), wide = matchMedia('(min-width: 900px)').matches;
  const opp = topOpp(wide ? 12 : 5);
  if (wide) { b.innerHTML = dsWide(all, mine, R, opp); return; }
  b.innerHTML = '<div class="hcar" id="hcar" data-noswipe>' + hero.map(c => '<a class="hcard" href="#colecao/' + c.id + '">' + coverArt(c.id, c.cv) + '<span class="hcap"><b>' + esc(c.t) + '</b><span>' + colSub(c) + '</span></span></a>').join('') + '</div><div class="hdots" id="hdots" aria-hidden="true">' + hero.map((_, i) => '<i' + (i ? '' : ' class="on"') + '></i>').join('') + '</div>' +
    (mine.length ? '<h2 class="sec">Meus exercícios</h2><div class="shr" data-noswipe>' + mine.map(c => { const p = colProg(c); return colCard(c).replace(colSub(c), p + ' de ' + c.n + (c.kind === 'pz' ? ' resolvidos' : ' feitos')); }).join('') + '</div>' : '') +
    '<h2 class="sec">' + (R.own ? 'Para o que você mais erra' : 'Para começar') + '</h2><div class="shr" data-noswipe>' + R.list.slice(0, 8).map(colCard).join('') + '</div>' +
    '<h2 class="sec">Categorias</h2><div class="cgrid">' + CATS.map(c => { const n = all.filter(x => x.cat === c[0]).length; return '<a class="ccard" href="#descobrir/' + c[0] + '"><span style="color:' + c[3] + '">' + li(c[2], 24) + '</span><span><b>' + c[1] + '</b><span>' + plN(n, 'coleção', 'coleções') + '</span></span></a>'; }).join('') + '</div>' +
    (opp.length ? '<h2 class="sec">Adversários frequentes</h2><div class="plist">' + opp.map(oppRow).join('') + '</div>' : '');
  const hc = $('#hcar'); let t = 0;
  hc.addEventListener('scroll', () => { if (t) return; t = requestAnimationFrame(() => { t = 0; const cs = [...hc.children], mid = hc.scrollLeft + hc.clientWidth / 2; let k = 0, bd = 1e9; cs.forEach((c, i) => { const d = Math.abs(c.offsetLeft - hc.offsetLeft + c.offsetWidth / 2 - mid); if (d < bd) { bd = d; k = i; } }); if (hc.scrollLeft < 8) k = 0; if (hc.scrollLeft > hc.scrollWidth - hc.clientWidth - 8) k = cs.length - 1; [...$('#hdots').children].forEach((d, i) => d.classList.toggle('on', i === k)); }); }, { passive: true });
}
/* a página Descobrir do computador: linhas de quatro, categorias em três colunas */
const drow = c => { const p = c.kind === 'go' ? 0 : colProg(c); return '<a class="drow" href="#colecao/' + esc(c.id) + '"><span class="drow-i">' + coverArt(c.id, c.cv) + (p && p >= c.n ? '<i class="drow-ok">' + li('check', 12) + '</i>' : '') + '</span><span class="drow-t"><i>' + catOf(c.cat)[1] + '</i><b>' + esc(c.t) + '</b><em>' + esc(String(c.by || '').replace(/\s·.*$/, '')) + ' · ' + (p && p < c.n ? p + ' de ' + c.n : c.kind === 'pz' || c.kind === 'mates' || c.kind === 'ends' ? plN(c.n, 'exercício', 'exercícios') : plN(c.n, (c.unit || ['item'])[0], (c.unit || [0, 'itens'])[1])) + '</em></span></a>'; };
const dhead = (t, d, a) => '<div class="dhead"><span><h2>' + t + '</h2>' + (d ? '<p>' + d + '</p>' : '') + '</span>' + (a || '') + '</div>';
function dsWide(all, mine, R, opp) {
  const W = all.filter(c => c.wp), own = all.filter(c => c.cat === 'suas' || c.kind === 'book').slice(0, 8), va = '<a class="vall" href="#descobrir/todas">Ver todas ' + li('seta', 14) + '</a>';
  return '<header class="dh1"><h1>Descobrir xadrez</h1><p>Explore coleções de exercícios, treine com as suas próprias partidas e reveja quem você mais enfrenta.</p></header>' +
    (mine.length ? dhead('Meus exercícios', 'O que você guardou para treinar') + '<div class="d4">' + mine.slice(0, 8).map(drow).join('') + '</div>' : '') +
    dhead('Exercícios novos', 'As coleções do WhitePawn', va) + '<div class="d4">' + W.slice(0, 12).map(drow).join('') + '</div>' +
    (R.own ? dhead('Para o que você mais erra', 'Escolhidas pelos erros das suas partidas') + '<div class="d4">' + R.list.slice(0, 4).map(drow).join('') + '</div>' : '') +
    dhead('Por categoria') + '<div class="d3">' + CATS.map(c => { const n = all.filter(x => x.cat === c[0]).length; return '<a class="dcat" href="#descobrir/' + c[0] + '" style="--c:' + c[3] + '"><span>' + li(c[2], 18) + '</span><span><b>' + c[1] + '</b><em>' + plN(n, 'coleção', 'coleções') + '</em></span></a>'; }).join('') + '</div>' +
    (own.length ? dhead('Dos seus livros e partidas', 'Posições que saíram do que você joga e lê') + '<div class="d4">' + own.map(drow).join('') + '</div>' : '') +
    (opp.length ? dhead('Adversários frequentes', 'Quem você mais enfrenta') + '<div class="d4 ppl">' + opp.map(o => '<button type="button" class="dopp" data-dos="' + esc(o.opp) + '">' + avatar(o.opp, 32) + '<span><b>' + esc(o.opp) + '</b><em>' + plN(o.n, 'partida', 'partidas') + ' · ' + o.w + 'V ' + o.d + 'E ' + o.l + 'D</em></span></button>').join('') + '</div>' : '');
}
/* tabuleiro pequeno e parado, no tema em uso */
function miniPos(fen, flip) { return '<span class="board mpos" aria-hidden="true">' + parseBoard(fen).map((p, i) => { if (!p) return ''; const k = flip ? 63 - i : i; return '<i class="pc ' + p.c + p.t + '" style="left:' + (k % 8) * 12.5 + '%;top:' + (k >> 3) * 12.5 + '%"></i>'; }).join('') + '</span>'; }
/* a posição que a pessoa vai resolver (já com o lance do adversário) */
function itemPos(it) { if (!it.mv || it.first) return it.fen; try { const c = new Chess(it.fen), u = it.mv[0]; c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); return c.fen(); } catch (e) { return it.fen; } }
function topOpp(n, q) {
  const M = new Map(); for (const g of S.games) { if (!g.opp) continue; const k = g.opp.toLowerCase(); if (q && !k.includes(q)) continue; const o = M.get(k) || { n: 0, opp: g.opp, w: 0, l: 0, d: 0, t: 0 }; o.n++; const r = rk(g); o[r === 'W' ? 'w' : r === 'L' ? 'l' : 'd']++; o.t = Math.max(o.t, g.end); M.set(k, o); }
  return [...M.values()].sort((a, b) => b.n - a.n || b.t - a.t).slice(0, n);
}
const oppRow = o => '<button type="button" class="prow" data-dos="' + esc(o.opp) + '">' + avatar(o.opp, 44) + '<span class="prow-t"><b>@' + esc(o.opp) + '</b><span>' + plN(o.n, 'partida', 'partidas') + ' · ' + o.w + 'V ' + o.d + 'E ' + o.l + 'D</span></span>' + li('seta', 22) + '</button>';
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function dsSearch(q) {
  const k = norm(q), C = allCols().filter(c => norm(c.t + ' ' + catOf(c.cat)[1] + ' ' + c.d).includes(k)).slice(0, 12), O = topOpp(12, q.toLowerCase().replace(/^@/, ''));
  const A = AULAS.filter(a => norm(a.t + ' ' + a.lead).includes(k)).slice(0, 5), E = ENDS.filter(e => norm(e.t).includes(k)).slice(0, 5);
  let h = '';
  if (C.length) h += '<h2 class="sec">Coleções</h2><div class="dgrid">' + C.map(colCard).join('') + '</div>';
  if (O.length) h += '<h2 class="sec">Adversários</h2><div class="plist">' + O.map(oppRow).join('') + '</div>';
  if (A.length) h += '<h2 class="sec">Aulas</h2><div class="plist">' + A.map(a => '<a class="prow" href="#academia" data-golesson="' + a.id + '"><span class="pic">' + li('capelo', 22) + '</span><span class="prow-t"><b>' + esc(a.t) + '</b><span>Academia</span></span>' + li('seta', 22) + '</a>').join('') + '</div>';
  if (E.length) h += '<h2 class="sec">Finais</h2><div class="plist">' + E.map(e => '<button type="button" class="prow" data-end="' + e.id + '"><span class="pic">' + li('bandeira', 22) + '</span><span class="prow-t"><b>' + esc(e.t) + '</b><span>' + esc(e.g) + '</span></span>' + li('seta', 22) + '</button>').join('') + '</div>';
  if (/^[\w-]{3,25}$/.test(q) && !O.some(o => o.opp.toLowerCase() === q.toLowerCase())) h += '<h2 class="sec">No ' + PLAT[S.plat] + '</h2><div class="plist"><button type="button" class="prow" data-dos="' + esc(q) + '">' + avatar(q, 44) + '<span class="prow-t"><b>Ver o dossiê de @' + esc(q) + '</b><span>Lê as partidas públicas desse jogador</span></span>' + li('seta', 22) + '</button></div>';
  return h || emptyHtml('board', 'Nada encontrado', 'Tente um tema (“garfo”), um final (“Lucena”) ou o nome de um adversário.');
}

/* ---------- página da coleção ---------- */
function renderColecao() {
  const el = $('#colMain'), c = colById(S.arg); if (!c) { el.innerHTML = '<div class="pghead"><a class="rback" href="#descobrir" aria-label="Voltar">' + li('volta', 22) + '</a><h1>Coleção</h1></div>' + emptyHtml('board', 'Coleção não encontrada', analyzedReady() ? 'Ela pode ter sido ocultada na Biblioteca.' : 'Ainda estou lendo as suas partidas. Volte em alguns segundos.'); if (!analyzedReady()) warmPrep().then(() => { if (S.view === 'colecao') renderColecao(); }); return; }
  const cat = catOf(c.cat), p = colProg(c), mine = store.get('colMine', []).includes(c.id), rt = (store.get('colRate', {}) || {})[c.id], first = c.ch.findIndex(ch => ch.items.some(it => !itemDone(c, it))), wide = matchMedia('(min-width: 900px)').matches;
  const star = n => [1, 2, 3, 4, 5].map(i => '<button type="button" class="st' + (i <= n ? ' on' : '') + '" data-rate="' + i + '" aria-label="' + i + (i > 1 ? ' estrelas' : ' estrela') + '">' + li('estrela', 18) + '</button>').join('');
  const lista = c.kind === 'pz' || c.kind === 'mates' || c.kind === 'ends', chip = (ic, t, col) => '<span class="cchip"' + (col ? ' style="--c:' + col + '"' : '') + '>' + li(ic, 15) + t + '</span>', go = '<button type="button" class="cbt" data-colgo="' + Math.max(0, first) + '">' + li('play', 16) + (p >= c.n ? 'Jogar de novo' : p ? 'Continuar' : mine ? 'Começar' : 'Experimentar') + '</button>';
  let n = 0; COLIT = lista ? c.ch.flatMap(ch => ch.items) : [];
  el.innerHTML = '<nav class="cnav"><button class="rback" type="button" data-back aria-label="Voltar">' + li('volta', 20) + '</button><a href="#descobrir">' + li('bussola', 16) + 'Descobrir</a><i>/</i><b>' + esc(c.t) + '</b></nav><div class="chero"><div class="chero-bg" aria-hidden="true">' + coverArt(c.id, c.cv) + '</div><div class="chero-i">' + coverArt(c.id, c.cv) + '</div><div class="chero-t"><h1>' + esc(c.t) + '</h1><p>' + esc(String(c.by).replace(/\s·.*$/, '')) + '</p><div class="cchips"><a href="#descobrir/' + cat[0] + '">' + chip(cat[2], cat[1], cat[3]) + '</a>' + chip('capelo', lista ? plN(c.n, 'exercício', 'exercícios') : plN(c.n, (c.unit || ['item'])[0], (c.unit || [0, 'itens'])[1])) + (c.ch.length ? chip('formas', plN(c.ch.length, 'capítulo', 'capítulos')) : '') + (rt && rt.s ? chip('estrela', rt.s + ',0', '#e9b949') : '') + (p ? chip('check', p + ' de ' + c.n, '#4cb782') : '') + '</div><div class="cacts">' +
    (c.kind === 'go' ? '<button type="button" class="cbt pri" ' + c.go + '>' + li('play', 16) + 'Treinar agora</button>' : c.kind === 'book' ? '<button type="button" class="cbt pri" data-book="' + esc(c.bid) + '">' + li('livro', 16) + (p ? 'Continuar o livro' : 'Abrir o livro') + '</button>' : mine ? (c.n ? go.replace('cbt', 'cbt pri') : '') + (c.mine ? ownColActs() : '') + '<button type="button" class="cbt" data-coladd' + (c.mine ? ' hidden' : '') + '>' + li('check', 16) + 'Nos meus exercícios</button>' : '<button type="button" class="cbt pri" data-coladd>' + li('mais', 16) + 'Adicionar aos meus</button>' + go) + '</div></div></div>' +
    '<p class="cdesc">' + esc(c.d) + '</p><section class="csec"><h2>Sua avaliação</h2><div class="rate"><div class="rate-n">' + (rt && rt.s ? '<b>' + rt.s + ',0</b>' : '') + '<div class="stars">' + star(rt ? rt.s : 0) + '</div><span>' + (rt && rt.s ? 'sua nota' : 'toque para avaliar') + '</span></div><div class="rate-t"><textarea id="colNote" rows="3" maxlength="400" placeholder="Uma anotação sobre esta coleção, só para você" aria-label="Anotação">' + esc(rt && rt.n || '') + '</textarea></div></div></section>' +
    (c.kind === 'go' ? '' : '<section class="csec"><h2>O que tem dentro <span>' + colSub(c) + '</span></h2><div class="cin"><div>' + c.ch.map((ch, i) => { const d = ch.items.filter(it => itemDone(c, it)).length, cnt = '<em>' + (d ? d + ' de ' : '') + (lista ? plN(ch.items.length, 'exercício', 'exercícios') : ch.items.length) + '</em>';
      if (!lista) return '<button type="button" class="cch-b" data-book="' + esc(c.bid) + '"><b>' + esc(ch.t) + '</b>' + cnt + li('seta', 16) + '</button>';
      return '<details class="cdet"' + (wide || i === Math.max(0, first) ? ' open' : '') + '><summary><b>' + esc(ch.t) + '</b>' + cnt + li('baixo', 16) + '</summary>' + (ch.sub ? '<p>' + esc(ch.sub) + '</p>' : '') + '<div class="cits">' + ch.items.map((it, k) => '<button type="button" data-colit="' + i + ':' + k + '" data-n="' + n++ + '"><i>' + n + '</i><span>' + esc(it.t || cap(LIB_NAME[(it.th || '')[0]] || 'Exercício')) + '</span>' + (itemDone(c, it) ? li('check', 14) : '') + '</button>').join('') + '</div></details>'; }).join('') + '</div>' + (lista && wide ? '<aside class="cpv" id="colPv"></aside>' : '') + '</div></section>') + (c.gin ? '<p class="cnote">Posições criadas para o Peão Passado e conferidas uma a uma na tabela de finais do Lichess.</p>' : '') + (c.wp ? '<p class="cnote">Coleção montada por mono424 no WhitePawn, usada aqui com autorização. As posições vêm do banco aberto do Lichess.</p>' : '');
  colPv(0);
}
let COLIT = [];
function colPv(n) { const el = $('#colPv'), it = COLIT[n]; if (!el || !it || el.dataset.n === String(n)) return; el.dataset.n = n; const f = itemPos(it), w = f.split(' ')[1]; el.innerHTML = miniPos(f, w === 'b') + '<p><i>' + (n + 1) + '</i> <b>' + esc(it.t || 'Exercício') + '</b></p><span>' + SIDEC[w] + ' jogam' + (it.r ? ' · rating ' + it.r : '') + '</span>' + (it.d ? '<p class="cpv-d">' + esc(it.d) + '</p>' : ''); }
document.addEventListener('pointerover', e => { const b = e.target.closest && e.target.closest('[data-colit]'); if (b) colPv(+b.dataset.n); });
document.addEventListener('focusin', e => { const b = e.target.closest && e.target.closest('[data-colit]'); if (b) colPv(+b.dataset.n); });
const KIND_COL = 'col';
KIND_LAB.col = 'Coleção'; KIND_LAB.bot = 'Partida'; GOALTXT.play = 'Vença a partida.';
/* joga uma fila fixa de exercícios (capítulo, exercício do dia, degrau da jornada) */
function openQueue(o) {
  closeSheet();
  stopArenaTimers();
  S.arena = Object.assign({ kind: 'col', lobby: false, n: 0, ok: 0, run: 0, qi: 0, t0: Date.now() }, o);
  if (location.hash === '#arena') { S.view = ''; route(); } else location.hash = 'arena';
}
function colPlay(c, i, k) {
  const ch = c.ch[i]; if (!ch) return;
  if (k != null) { const it = ch.items[k]; if (c.kind === 'mates') arGo(() => startMate(it)); else if (c.kind === 'ends') arGo(() => startLesson(it)); else openQueue({ title: c.t, sub0: ch.t, q: ch.items.slice(k), col: c.id, ch: i }); return; }
  if (c.kind === 'mates') { const m = ch.items.find(x => !itemDone(c, x)) || ch.items[0]; arGo(() => startMate(m)); return; }
  if (c.kind === 'ends') { const e = ch.items.find(x => !itemDone(c, x)) || ch.items[0]; arGo(() => startLesson(e)); return; }
  const left = ch.items.filter(x => !itemDone(c, x));
  openQueue({ title: c.t, sub0: ch.t, q: left.length ? left : ch.items, col: c.id, ch: i });
}
function arGo(fn) { closeSheet(); arBoard(); fn(); if (location.hash === '#arena') { S.view = ''; route(); } else location.hash = 'arena'; }
ARX.col = Object.assign(Object.create(ARX.lib), {
  needPrep: false, noLobby: true,
  nav: () => S.arena && S.arena.jr != null ? 'jornada' : S.arena && S.arena.daily ? 'inicio' : 'descobrir',
  back: () => S.arena && S.arena.jr != null ? ['#jornada', 'Voltar à jornada'] : S.arena && S.arena.daily ? ['#inicio', 'Voltar ao início'] : ['#colecao/' + ((S.arena && S.arena.col) || ''), 'Voltar à coleção'],
  lobby() { this.start(); },
  start() {
    const A = S.arena; if (!A || !A.q) return; stopArenaTimers(); arBoard(); $('#arClkTop').innerHTML = ''; $('#arClkBot').innerHTML = '';
    Object.assign(A, { lobby: false, n: 0, ok: 0, run: 0, qi: 0, end: null, t0: Date.now() });
    if (A.tl) ARTICK = setInterval(() => { if (S.arena !== A) { clearInterval(ARTICK); return; } const s = Math.ceil(A.tl - (Date.now() - A.t0) / 1000), el = $('#qTimer'); if (el) el.textContent = Math.max(0, s) + ' s'; if (s <= 0 && !A.end) { this.finish(); } }, 250);
    this.load();
  },
  load() {
    const A = S.arena; if (A.qi >= A.q.length) return this.finish();
    const p = A.q[A.qi++], c = new Chess(p.fen);
    Object.assign(A, { p, fen: p.fen, k: 0, fail: false, hint: false, done: false, saw: false, msg: '', last: null, side: p.first ? c.turn() : c.turn() === 'w' ? 'b' : 'w', d: null });
    AR.setLive(null); AR.setArrows([]); AR.setFlip(A.side === 'b'); AR.setPosition(p.fen, false); AR.setMarks({});
    arHead(A.title, (A.sub0 ? A.sub0 + ' · ' : '') + 'Você joga de ' + SIDE[A.side]); this.panel();
    if (p.first) { this.arm(); return; }
    const tok = A.tok = {}; setTimeout(() => { if (S.arena === A && A.tok === tok) this.reply(); }, 650);
  },
  redraw() { const A = S.arena; if (!A.p) return this.start(); if (A.end) { AR.setPosition(A.fen, false); arHead(A.title, A.sub0 || ''); return this.endPanel(); } AR.setFlip(A.side === 'b'); AR.setPosition(A.fen, false); arHead(A.title, (A.sub0 ? A.sub0 + ' · ' : '') + 'Você joga de ' + SIDE[A.side]); this.arm(); this.panel(); },
  solved() {
    const A = S.arena; A.done = true; AR.setLive(null); AR.setMarks(A.last ? { last: A.last, ok: A.last[1] } : {});
    if (!A.fail) { this.rate(1); A.ok++; A.run++; haptic('ok'); act('lib'); } else { A.run = 0; act('feito'); if (A.col && !A.saw) { const d = store.get('colOk', {}); d[A.p.id] = 1; store.set('colOk', d); } }
    A.n++; A.msg = ''; if (A.daily && !A.saw) dpzDone();
    if (A.tl && A.qi < A.q.length) { const tok = A.tok = {}; this.panel(); setTimeout(() => { if (S.arena === A && A.tok === tok && !A.end) this.load(); }, 420); return; }
    this.panel();
  },
  async solution() { const A = S.arena; A.saw = true; return ARX.lib.solution.call(this); },
  panel() {
    const A = S.arena; if (!A || A.kind !== 'col') return; if (A.end) return this.endPanel();
    const tot = A.q.length, i = A.qi; let h = '<div class="qprog" role="img" aria-label="' + i + ' de ' + tot + '">' + (tot <= 24 ? A.q.map((_, k) => '<i class="' + (k < i - 1 || (k === i - 1 && A.done) ? 'on' : k === i - 1 ? 'cur' : '') + '"></i>').join('') : '<i class="wide"><b style="width:' + (i / tot * 100) + '%"></b></i>') + '</div><div style="display:flex;justify-content:space-between;gap:8px"><span class="label">' + (tot > 1 ? i + ' de ' + tot : A.p.r ? 'Rating ' + A.p.r : '') + '</span><span class="mono muted">' + (A.tl ? '<span id="qTimer">' + Math.max(0, Math.ceil(A.tl - (Date.now() - A.t0) / 1000)) + ' s</span>' : A.ok + ' de primeira') + '</span></div>';
    if (!A.done) {
      h = coachPz(A) + h;
      h += '<div class="vxacts"><button class="btn small" type="button" data-ar="lhint"' + (A.hint ? ' disabled' : '') + '>Dica</button><button class="btn small" type="button" data-ar="lsol">Ver solução</button>' + (tot > 1 ? '<button class="btn small" type="button" data-ar="lskip">Pular</button>' : '') + '</div>';
    } else {
      const th = [...A.p.th].map(c => LIB_NAME[c]).filter(Boolean);
      h = coachPz(A) + h + '<p class="muted" style="font-size:13px">' + [A.p.t ? '<b>' + esc(A.p.t) + '</b>' : '', A.p.r ? 'Rating ' + A.p.r : '', th.length && !A.p.t ? esc(th.join(', ')) : ''].filter(Boolean).join(' · ') + '</p>' + (A.p.d ? '<p class="muted" style="font-size:13.5px">' + esc(A.p.d) + '</p>' : '');
      h += '<div class="vxacts"><button class="btn primary" type="button" data-ar="lnext">' + (A.qi >= A.q.length ? 'Concluir' : 'Próximo') + '</button>' + '<button class="btn small" type="button" data-guardar>Guardar</button>' + (A.p.u === '' ? '' : '<a class="btn small" href="https://lichess.org/' + esc(A.p.u || 'training/' + A.p.id) + '" target="_blank" rel="noopener">Ver no Lichess</a>') + '</div>';
    }
    acPanel(h);
  },
  finish() {
    const A = S.arena; if (A.end) return; stopArenaTimers(); AR.setLive(null);
    const need = A.need || 0; A.end = { ok: A.ok >= need && (!A.tl || A.n >= need) }; if (A.jr != null) jrResult(A.jr, A.end.ok); this.endPanel();
  },
  endPanel() {
    const A = S.arena, j = A.jr != null;
    acPanel('<div class="qend">' + ic3(j ? (A.end.ok ? 'bandeira' : 'fogo') : 'medalha', 76) + '<b>' + (j ? (A.end.ok ? 'Fileira vencida!' : 'Quase lá') : A.daily ? 'Exercício do dia feito' : 'Capítulo concluído') + '</b><span class="muted">' + A.ok + ' de ' + A.q.length + ' de primeira' + (j && A.need ? ' · precisava de ' + A.need : '') + '</span></div><div class="vxacts" style="justify-content:center">' + (j ? '<a class="btn primary" href="#jornada">Voltar à jornada</a>' + (A.end.ok ? '' : '<button class="btn" type="button" data-jrgo>Tentar de novo</button>') : A.daily ? '<a class="btn primary" href="#inicio">Voltar ao início</a>' : '<a class="btn primary" href="#colecao/' + esc(A.col || '') + '">Voltar à coleção</a><button class="btn" type="button" data-ar="restart">Refazer</button>') + '</div>');
  },
  action(a) { const A = S.arena; if (a === 'restart') return this.start(); if (a === 'lskip') { if (!A.done) { A.n++; A.run = 0; } return this.load(); } if (a === 'lsol') return this.solution(); if (a === 'lnext') return this.load(); if (a === 'lhint') { if (A.done) return; A.hint = true; if (!A.fail) { A.fail = true; this.rate(0); } this.arm(); this.panel(); } }
});

/* coleções salvas também aparecem na tela de exercícios */
function renderTrMine() {
  const el = $('#trMine'); if (!el) return; const L = mineCols(), J = dpzInfo(), f = itemPos(J.p), w = f.split(' ')[1], nx = L.map(c => { if (c.kind !== 'pz' || colProg(c) >= c.n) return null; let k = 0; for (let i = 0; i < c.ch.length; i++) for (let j = 0; j < c.ch[i].items.length; j++, k++) if (!itemDone(c, c.ch[i].items[j])) return { c, i, j, k, it: c.ch[i].items[j] }; return null; }).filter(Boolean)[0];
  const bar = (p, n) => '<span class="pzbar"><i><u style="width:' + (p / Math.max(1, n) * 100).toFixed(1) + '%"></u></i>' + p + ' de ' + n + '</span>', arrow = t => '<span class="pzgo"><b>' + t + '</b><i>' + li('frente', 18) + '</i></span>';
  let h = '<a class="pzc" href="#ficha"><span class="pzc-t"><em>Ficha de treino</em><b>' + (fichaOn().length ? esc(fichaOn().slice(0, 3).map(temaNome).join(', ')) + (fichaOn().length > 3 ? ' e mais ' + (fichaOn().length - 3) : '') : 'Escolha os temas e treine só eles') + '</b></span>' + arrow(fichaOn().length ? 'Abrir' : 'Montar') + li('seta', 22) + '</a><button type="button" class="pzc" data-daily>' + miniPos(f, w === 'b') + '<span class="pzc-t"><em>Exercício do dia</em><b>' + (J.done ? 'Feito. O próximo chega amanhã' : SIDEC[w] + ' jogam') + '</b><span>Pacote de peça no terceiro dia seguido.</span><span class="dl-l">' + J.days.map((d, i) => (i ? '<i class="dl-w' + (J.days[i - 1].ok ? ' on' : '') + '"></i>' : '') + '<span class="dl-d' + (d.ok ? ' ok' : '') + (d.today ? ' now' : '') + '"><span>' + (i === 2 ? ic3('pacote', 40) : d.ok ? li('check', 16) : '') + '</span>' + d.t + '</span>').join('') + '</span></span>' + arrow(J.done ? 'Rever' : 'Resolver') + '</button>';
  if (nx) { const g = itemPos(nx.it), s = g.split(' ')[1]; h += '<button type="button" class="pzc" data-colres="' + esc(nx.c.id) + ':' + nx.i + '">' + miniPos(g, s === 'b') + '<span class="pzc-t"><em>' + esc(nx.c.t) + '</em><b>' + (nx.k + 1) + '. ' + esc(nx.it.t || 'Exercício') + '</b><span class="pzc-s"><span class="cchip"><i class="pdot ' + s + '"></i>' + SIDEC[s] + '</span>' + bar(colProg(nx.c), nx.c.n) + '</span></span>' + arrow('Continuar') + '</button>'; }
  h += '<div class="pzh"><h2>Meus exercícios</h2><a href="#descobrir">' + (L.length ? 'Descobrir mais' : 'Descobrir') + '</a></div>' + (L.length ? '<div class="pzg">' + L.map(c => { const p = c.kind === 'go' ? 0 : colProg(c); return '<a class="pzk" href="#colecao/' + esc(c.id) + '"><span>' + coverArt(c.id, c.cv) + '</span><b>' + esc(c.t) + '</b>' + bar(p, c.n) + '</a>'; }).join('') + '</div>' : emptyHtml('board', 'Monte a sua lista', 'Escolha coleções por tema em Descobrir. Elas aparecem aqui com o seu progresso.', '<a class="btn" href="#descobrir">Ver as coleções</a>'));
  el.innerHTML = h;
}

/* ============================================================
   Início
   ============================================================ */
const TCS = [['0+0', 'Sem relógio', 'mais'], ['60+0', '1+0 Bullet'], ['180+0', '3+0 Blitz'], ['180+2', '3+2 Blitz'], ['300+0', '5+0 Blitz'], ['600+0', '10+0 Rápida'], ['900+10', '15+10 Rápida']];
const OPPS = [['sf', 'Stockfish', 'Motor, da força 1350 à máxima'], ['maia', 'Maia', 'Joga e erra como um humano do nível escolhido'], ['lichess', 'Lichess', 'Abre o site; a partida volta na sincronização'], ['chesscom', 'Chess.com', 'Abre o site; a partida volta na sincronização']];
const oppK = () => store.get('playOpp', 'sf');
function oppIcon(k, s) { return k === 'sf' ? ic3('bot', s) : k === 'maia' ? ic3('amigo', s) : k === 'chesscom' ? ic3('peaoverde', s) : '<span class="lic" style="width:' + s + 'px;height:' + s + 'px"><svg viewBox="0 0 24 24" width="' + Math.round(s * .74) + '" height="' + Math.round(s * .74) + '" fill="currentColor" aria-hidden="true"><path d="' + PIECE.knight + '"/></svg></span>'; }
function renderInicio() {
  const el = $('#inMain'), jr = jrState(), st = streakDays(), T = badgeTotals(store.get('bdg', {}));
  const B = RDL[jr.b], left = 6 - jr.s, upd = UPD.kind === 'app' || UPD.kind === 'shell', g = S.games[0], J = dpzInfo();
  el.innerHTML = casaBar(st) + (upd && !S.updHide ? '<div class="updcard">' + LOGO(34) + '<span><b>Versão nova</b><span>' + (UPD.kind === 'app' ? 'Já baixada, pronta para abrir' : 'Instalador ' + esc(UPD.ver) + ' baixado') + '</span></span><button type="button" class="wbtn" data-upd="' + (UPD.kind === 'app' ? 'reload' : 'shell') + '">Atualizar</button><button type="button" class="xbtn" data-updhide aria-label="Agora não">' + li('x', 20) + '</button></div>' : '') +
    casaHero(rankName(T.rank)) + '<div class="incols two"><div class="inA2"><div class="in4"><div class="jcard"><a class="jmap" href="#jornada" aria-label="Abrir a jornada">' + rdCard(jr.b, B.steps, jr.s) + '</a><span class="jchip">' + jchip() + '</span><span class="jhearts">' + hearts(jr.h) + '</span><a class="b3d white" href="#jornada"><b>' + (jr.n ? 'Seguir caminho' : 'Começar a jornada') + '</b><span>' + (jr.n >= RDEND ? 'Todas as terras conquistadas' : esc(B.t) + ', ' + (left === 1 ? 'falta 1 passo' : 'faltam ' + left + ' passos')) + '</span></a></div></div><div class="in8">' + casaAtalhos() + '</div><div class="in9" id="onCard">' + onCard() + '</div><div class="in5"><section class="pcard daily"><button type="button" class="dl-h" data-daily>' + ic3('pergaminho', 56) + '<span><b>Exercício do dia</b><span>' + esc(J.t) + '</span></span>' + (J.done ? '<em class="okk">' + li('check', 20, 2.200) + '</em>' : li('seta', 24)) + '</button><div class="dl-l">' + J.days.map((d, i) => (i ? '<i class="dl-w' + (J.days[i - 1].ok ? ' on' : '') + '"></i>' : '') + '<span class="dl-d' + (d.ok ? ' ok' : '') + (d.today ? ' now' : '') + '"><span>' + (i === 2 ? ic3('pacote', 46) : d.ok || d.today ? ic3('fogo', 26) : '') + '</span>' + d.t + '</span>').join('') + '</div></section></div></div><div class="inB2"><div class="in3">' + rotaCard() + '</div><div class="in7">' + casaRating() + '</div><div class="in6 plist card2">' + [g && ['data-open="' + g.id + '"', '<span class="res ' + resultOf(g).k + '">' + resultOf(g).short + '</span>', 'Revisar a última partida', 'vs ' + esc(g.opp) + ' · ' + dateLabel(g.end)], ['href="#todos"', li('grade', 24), 'Todos os treinos', 'Jogar, academia, análise e mais']].filter(Boolean).map(x => '<' + (x[0][0] === 'h' ? 'a' : 'button type="button"') + ' class="prow" ' + x[0] + '><span class="pic">' + x[1] + '</span><span class="prow-t"><b>' + x[2] + '</b><span>' + x[3] + '</span></span>' + li('seta', 22) + '</' + (x[0][0] === 'h' ? 'a' : 'button') + '>').join('') + '</div></div></div>' + casaSemana();
}
const LOGO = s => '<img class="logo" src="@ICONE@" width="' + s + '" height="' + s + '" alt="">';
const hearts = n => [0, 1, 2].map(i => '<svg width="24" height="22" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20.500C5 15 1.500 11.500 1.500 7.200A5.200 5.200 0 0 1 12 5a5.200 5.200 0 0 1 10.500 2.200c0 4.300-3.500 7.800-10.500 13.300z" fill="' + (i < n ? '#f0625f' : 'rgba(255,255,255,.16)') + '"/>' + (i < n ? '<path d="M5 7a3 3 0 0 1 2.500-2.600" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".6" fill="none"/>' : '') + '</svg>').join('');
const jchip = () => ic3('loja', 22) + '<span>' + (shopFresh() ? 'Loja com estoque novo' : 'Loja aberta') + '</span>';
function hojeHtml(g) {
  const n = dailyCount(), due = repReady() ? repDue() : null, W = S.games.length ? weekChallenges() : null, dn = W ? W.list.filter(x => x.done).length : 0;
  const row = (ic, t, d, a) => '<' + (a[0] === 'h' ? 'a' : 'button type="button"') + ' class="prow" ' + a + '><span class="pic">' + ic + '</span><span class="prow-t"><b>' + t + '</b><span>' + d + '</span></span>' + li('seta', 22) + '</' + (a[0] === 'h' ? 'a' : 'button') + '>';
  return '<div class="plist card2">' + row('<svg viewBox="0 0 36 36" width="36" height="36"><circle cx="18" cy="18" r="14" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="18" cy="18" r="14" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (Math.min(1, n / GOAL) * 88).toFixed(1) + ' 88" transform="rotate(-90 18 18)"/></svg>', n >= GOAL ? 'Meta do dia batida' : 'Meta do dia', n + ' de ' + GOAL + ' exercícios', 'data-pz="mine"') +
    (due ? row(li('rep', 24), 'Revisar o repertório', plN(due, 'posição pendente', 'posições pendentes'), 'data-ar="open:rep"') : '') +
    (g ? row('<span class="res ' + resultOf(g).k + '">' + resultOf(g).short + '</span>', 'vs ' + esc(g.opp), esc(opName(g)) + ' · ' + dateLabel(g.end), 'data-open="' + g.id + '"') : row(li('sincro', 24), 'Sincronize suas partidas', 'Chess.com, Lichess ou PGN', 'data-open-sync')) +
    (W ? row(li('trofeu', 24), 'Desafios da semana', dn + ' de 3 completos', 'href="#treinador/semana"') : '') + row(li('sol', 24), 'O seu dia', 'Resumo, rating e prioridades', 'href="#painel"') + '</div>';
}
function conqHtml() {
  ensureBadgeDefs(); const B = store.get('bdg', {}), X = badgeStats(), got = BADGES.filter(b => B[b.id] && B[b.id].l).length;
  const near = BADGES.map(b => ({ b, p: badgeProgress(b, X) })).filter(x => x.p.l < bMax(x.b) && !x.b.rare).sort((a, b) => b.p.f - a.p.f).slice(0, 3);
  return '<div class="sechead"><h2 class="sec2">Conquistas</h2><a href="#conquistas">' + got + ' de ' + BADGES.length + '</a></div><div class="pcard aq">' + near.map(x => '<a href="#conquistas" class="aqi"><span>' + badgeSvg(x.b.id, Math.min(x.p.l + 1, bMax(x.b)), 58, x.p.l ? '' : 'ghost') + '</span><b>' + esc(x.b.t) + '</b><i><u style="width:' + (x.p.f * 100).toFixed(0) + '%"></u></i></a>').join('') + '</div>';
}
/* exercício do dia: escolhido uma vez por dia, perto do rating do usuário */
function dpzToday() {
  const k = dayKey(new Date()); let d = store.get('dpz', {}); if (d.k === k) { const p = puzList().find(x => x.id === d.id); if (p) return p; }
  const R = libRating(), rnd = seeded('dia' + k + S.me), L0 = puzList().filter(p => Math.abs(p.r - R) <= 260 && p.mv.length >= 4), gt = guiaTop(), LG = gt ? L0.filter(p => [...p.th].some(c => GUIA[gt.k].l.includes(c))) : [], L = LG.length >= 15 ? LG : L0, p = (L.length ? L : puzList())[Math.floor(rnd() * (L.length || puzList().length))];
  store.set('dpz', { k, id: p.id }); return p;
}
function dpzInfo() {
  const p = dpzToday(), ok = store.get('dpzOk', {}), day = i => { const d = new Date(); d.setDate(d.getDate() + i); return d; }, dn = !!ok[dayKey(day(0))]; let run = 0; while (ok[dayKey(day(-1 - run))]) run++;
  const pos = run % 3, n = parseBoard(p.fen).filter(Boolean).length, goal = p.th.includes('m') ? 'dê mate' : p.th.includes('f') ? 'ache a defesa' : p.th.includes('e') ? 'vença o final' : p.th.includes('p') ? 'promova o peão' : 'ganhe material';
  return { p, done: dn, t: dn ? 'Feito. O próximo chega amanhã' : plN(n, 'peça', 'peças') + ' no tabuleiro, ' + goal, days: [0, 1, 2].map(i => { const o = i - pos; return { ok: o < 0 || (o === 0 && dn), today: o === 0, t: o === 0 ? 'Hoje' : cap(day(o).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')) }; }) };
}
function dpzDone() {
  const ok = store.get('dpzOk', {}), k = dayKey(new Date()); if (ok[k]) return; ok[k] = 1; store.set('dpzOk', ok); act('dpz');
  const i = dpzInfo(); coinAdd(10, 'exercício do dia'); if (i.days[2].today) { store.set('packs', store.get('packs', 0) + 1); setTimeout(() => toast('3 dias seguidos: você ganhou um pacote. Abra no Perfil'), 1800); }
}
function playNow() {
  const k = oppK(), tc = store.get('playTc', '300+0'), pc = store.get('playCol', 'r'), col = pc === 'r' ? (Math.random() < .5 ? 'w' : 'b') : pc;
  if (k === 'lichess' || k === 'chesscom') { closeSheet(); const a = document.createElement('a'); a.href = k === 'lichess' ? 'https://lichess.org/' : 'https://www.chess.com/play/online'; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); return; }
  store.set('arStyle', k === 'maia' ? 'human' : 'engine');
  if (k === 'maia' && !maiaReady()) { if (MAIA.st === 'off' && store.get('maiaOk', false)) maiaLoad(); sheet('<h2>O Maia precisa ser baixado</h2><div id="maiaBox">' + maiaBoxHtml() + '</div><p class="muted" style="font-size:13px">Quando terminar, toque em Jogar de novo.</p>'); return; }
  arGo(() => { if (tc === '0+0') startBot({ name: k === 'maia' ? 'Maia' : 'Stockfish', user: col, elo: store.get('arElo', 1600) }); else startClock({ tc, color: col }); });
}
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
function startBot(c) {
  arStart({ kind: 'bot', title: 'vs ' + c.name, sub: c.sub || 'Você de ' + SIDE[c.user] + (c.jr == null ? ' · sem relógio' : ''), fen: c.fen || START, user: c.user, elo: c.elo, goal: 'play', cfg: c, jr: c.jr, noHuman: c.jr != null });
}
/* chamada pela arena antes das ações padrão; devolve true quando a ação é daqui */
function shellArena(a) {
  const A = S.arena; if (!A) return false;
  if (a === 'restart' && (A.jr != null ? A.jr : S.jr && S.jr.key === A.key ? S.jr.n : -1) === jrState().n && jrState().h <= 0) { jrHeartsSheet(); return true; }
  if (A.kind === 'bot') {
    if (a === 'restart') { startBot(A.cfg); return true; }
    if (a === 'next' || a === 'lobby') { location.hash = A.jr != null ? 'jornada' : 'inicio'; return true; }
    if (a === 'resign') { arFinish(false, 'Você desistiu.'); return true; }
  }
  if (S.jr && A.key === S.jr.key && a === 'next') { location.hash = 'jornada'; return true; }
  return false;
}
function shellArFinish(A, ok) {
  if (A.kind === 'bot' && A.jr != null) jrResult(A.jr, ok);
  else if (S.jr && A.key === S.jr.key) { if (ok || !A.jrLost) jrResult(S.jr.n, ok); if (!ok) A.jrLost = true; }
}

/* ============================================================
   Acervo de partidas
   ============================================================ */
let DBTAB = 'col', DBQ = '';
const DBC = [['all', 'Todas as partidas', 'base'], ['blitz', 'Blitz', 'raio'], ['rapid', 'Rápidas', 'relogio'], ['W', 'Vitórias', 'trofeu'], ['L', 'Derrotas', 'alvo'], ['D', 'Empates', 'fluxo'], ['todo', 'Sem análise', 'busca']];
function renderAcervo() {
  const sel = DBC.some(c => c[0] === S.arg) ? S.arg : ''; $('#v-partidas').classList.toggle('listing', !!sel);
  if (sel && S.filter !== sel) { S.filter = sel; S.limit = 60; renderPartidas(); }
  $('#dbT').textContent = (DBC.find(c => c[0] === S.filter) || DBC[0])[1];
  const n = k => k === 'all' ? S.games.length : k === 'todo' ? S.games.filter(g => !S.an[g.id]).length : k === 'blitz' || k === 'rapid' ? S.games.filter(g => g.tc === k).length : S.games.filter(g => resultOf(g).k === k).length;
  const el = $('#dbHome'); const opps = DBTAB === 'opp';
  el.innerHTML = '<button type="button" class="acsel" data-acsel>' + meAv(40) + '<b>' + esc(S.me) + '</b>' + li('baixo', 22) + '</button><div class="dbbar"><div class="sgp" role="tablist"><button type="button" role="tab" data-dbt="col" aria-selected="' + !opps + '">Coleções</button><button type="button" role="tab" data-dbt="opp" aria-selected="' + opps + '">Adversários</button></div><button type="button" class="ibtn" data-dbq aria-label="Buscar">' + li('busca', 24) + '</button></div>' +
    (DBQ !== '' || S.dbq ? '<label class="spill sm">' + li('busca', 20) + '<input id="dbQ" type="search" placeholder="Adversário ou abertura" value="' + esc(DBQ) + '" aria-label="Buscar partidas"></label>' : '') + '<div id="dbList">' + dbList() + '</div>';
  function dbn(k) { return n(k); } renderAcervo.n = dbn;
}
function dbList() {
  const row = (a, ic, t, d, on) => '<' + (a[0] === 'h' ? 'a' : 'button type="button"') + ' class="prow dbr" ' + a + (on ? ' aria-current="true"' : '') + '><span class="pic">' + ic + '</span><span class="prow-t"><b>' + t + '</b><span>' + d + '</span></span>' + li('seta', 22) + '</' + (a[0] === 'h' ? 'a' : 'button') + '>';
  const q = norm(DBQ.trim());
  if (q) { const L = S.games.filter(g => norm(g.opp + ' ' + opName(g)).includes(q)); return '<p class="dbn">' + plN(L.length, 'partida encontrada', 'partidas encontradas') + '</p><div class="plist">' + L.slice(0, 60).map(g => { const R = resultOf(g); return row('data-open="' + g.id + '"', '<span class="res ' + R.k + '">' + R.short + '</span>', 'vs ' + esc(g.opp), esc(opName(g)) + ' · ' + dateLabel(g.end, true)); }).join('') + '</div>'; }
  if (DBTAB === 'opp') { const L = topOpp(80); return L.length ? '<div class="plist">' + L.map(oppRow).join('') + '</div>' : emptyHtml('pawn', 'Nenhum adversário ainda', 'Sincronize as suas partidas.'); }
  const n = k => k === 'all' ? S.games.length : k === 'todo' ? S.games.filter(g => !S.an[g.id]).length : k === 'blitz' || k === 'rapid' ? S.games.filter(g => g.tc === k).length : S.games.filter(g => resultOf(g).k === k).length;
  return '<div class="plist">' + DBC.map(c => row('href="#partidas/' + c[0] + '"', li(c[2], 25), c[1], plN(n(c[0]), 'partida', 'partidas'), S.filter === c[0])).join('') + row('data-botgames', li('cerebro', 25), 'Jogadas no app', plN(BOTG.length, 'partida', 'partidas')) + row('href="#stats"', li('grafico', 25), 'Números', 'Aberturas, fases, relógio e recordes') + row('href="#mesa/gravador"', li('mais', 25), 'Gravar uma partida', 'Anote lance a lance ou cole um PGN') + '</div>';
}

/* ============================================================
   Treinador: conversas montadas com os dados do usuário
   ============================================================ */
function threads() {
  const g = S.games[0], n = dailyCount(), st = streakDays(), W = S.games.length ? weekChallenges() : null, dn = W ? W.list.filter(x => x.done).length : 0, rdy = analyzedReady(), due = repReady() ? repDue() : null, bd = (() => { try { return bdue().length; } catch (e) { return 0; } })();
  const T = rdy && S.games.length ? buildTraining() : null, pr = T && T.prios[0], R = [];
  const say = (...x) => x.filter(Boolean).map(t => '<div class="bub">' + t + '</div>').join('');
  R.push({ id: 'hoje', t: 'Plano de hoje', ic: 'sol', c: 3, last: streakOn() ? 'Ofensiva garantida hoje' : 'Falta 1 exercício ou revisão', un: !streakOn(), body: () => say((st > 1 ? 'São <b>' + st + ' dias seguidos</b> de treino. ' : '') + (streakOn() ? 'A ofensiva de hoje já está garantida.' : 'Basta <b>1 exercício ou 1 revisão</b> para manter a ofensiva hoje.'), 'Monto uma sessão curta misturando revisão, erros seus, repertório e tática:') + '<div class="bub wide plan2">' + planHtml() + '</div>', q: [['Começar o treino de hoje', 'data-today'], ['Ver o painel do dia', 'href="#painel"']] });
  if (g) R.push({ id: 'partida', t: 'Última partida', ic: 'peao', c: 1, last: resultOf(g).label + ' contra ' + g.opp, un: !S.an[g.id], at: g.end, body: () => say('Olhei a sua partida mais recente.') + '<div class="bub wide stack" style="gap:12px">' + lastGameCard() + '</div>', q: [['Abrir a análise', 'data-openply="' + g.id + ':0"'], ['Todas as partidas', 'href="#partidas"']] });
  if (pr) R.push({ id: 'erros', t: 'O que mais te custa pontos', ic: 'alvo', c: 0, last: LESSONS[pr.k].t, un: false, body: () => say('Nas partidas analisadas contei <b>' + T.errs + ' erros graves</b>. Estes são os motivos que mais se repetem:') + '<div class="bub wide">' + T.prios.slice(0, 3).map(p => '<div class="errp"><b>' + esc(LESSONS[p.k].t) + '</b><em>' + p.n + '</em><span>' + esc(p.extra || LESSONS[p.k].d) + '</span><i><u style="width:' + Math.min(100, p.n / Math.max(1, T.errs) * 100).toFixed(0) + '%"></u></i></div>').join('') + '</div>' + say('O que funciona contra <b>' + esc(LESSONS[pr.k].t.toLowerCase()) + '</b>:<ul>' + LESSONS[pr.k].how.map(h => '<li>' + esc(h) + '</li>').join('') + '</ul>'), q: [['Abrir o meu guia', 'href="#guia"'], ['Treinar os meus erros', 'data-pz="mine"'], ['Puzzles desse tema', 'data-aclib="me"']] });
  if (W) R.push({ id: 'semana', t: 'Desafios da semana', ic: 'trofeu', c: 4, last: dn + ' de 3 completos', un: dn < 3, body: () => say('Três desafios novos toda segunda, escolhidos pelo seu ritmo.') + '<div class="bub wide wk stack" style="gap:14px">' + weeklyHtml() + '</div>', q: [['Ver conquistas', 'href="#conquistas"']] });
  R.push({ id: 'repertorio', t: 'Repertório', ic: 'rep', c: 5, last: due == null ? 'Suas aberturas, lance a lance' : due ? plN(due, 'posição pendente', 'posições pendentes') : 'Em dia', un: !!due, body: () => { const L = AGG && AGG.openings ? AGG.openings.slice(0, 3) : []; return say(due ? 'Há <b>' + plN(due, 'posição', 'posições') + '</b> para revisar antes que você esqueça.' : 'O repertório sai das suas próprias partidas: eu comparo o que você joga com o que o motor recomenda.', L.length && 'O que você mais joga: ' + L.map(o => '<b>' + esc(opName({ op: o.name })) + '</b> de ' + SIDE[o.color] + ' (' + o.n + ')').join(', ') + '.'); }, q: [[due ? 'Revisar agora' : 'Treinar o repertório', 'data-ar="open:rep"'], ['Abrir a árvore', 'href="#repertorio"']] });
  R.push({ id: 'biblioteca', t: 'Biblioteca', ic: 'estante', c: 2, last: bd ? plN(bd, 'item para revisar', 'itens para revisar') : plN(allCols().filter(c => c.kind === 'book').length, 'livro na estante', 'livros na estante'), un: !!bd, body: () => say('Seus livros com tabuleiro. Você lê, joga as linhas e eu aviso quando revisar.', bd ? 'Hoje há <b>' + plN(bd, 'item', 'itens') + '</b> esperando.' : ''), q: [bd ? ['Revisar agora', 'data-bibgo="review"'] : ['Abrir a estante', 'href="#biblioteca"'], ['Adicionar um livro', 'data-bibgo="add"']] });
  R.push({ id: 'academia', t: 'Academia', ic: 'capelo', c: 6, last: plN(AULAS.length, 'aula', 'aulas') + ' e jogos de visão', un: false, body: () => say('Aulas curtas com exemplos das suas partidas, e três jogos: achar a capivarada, memória e saber quando gastar o relógio.', 'No fim há um relatório pronto para mandar ao seu treinador de verdade.'), q: [['Abrir a Academia', 'href="#academia"'], ['Jogo da capivarada', 'data-ar="open:capi"'], ['Memória', 'data-ar="open:mem"']] });
  R.push({ id: 'numeros', t: 'Números', ic: 'grafico', c: 7, last: plN(S.games.length, 'partida', 'partidas') + ' no acervo', un: false, body: () => say(S.games.length ? 'Você tem <b>' + plN(S.games.length, 'partida', 'partidas') + '</b>, <b>' + analyzedGames().length.toLocaleString('pt-BR') + '</b> analisadas pelo motor.' : 'Sincronize a sua conta para eu ter números.'), q: [['Ver as estatísticas', 'href="#stats"']] });
  return R;
}
function renderTreinador() {
  const WHO = { hoje: ['woody', 'happy'], partida: ['frost'], erros: ['spark', 'angry'], semana: ['nyx'], repertorio: ['echo'], biblioteca: ['sage'], academia: ['sage', 'happy'], numeros: ['frost', 'surprised'] }, fc = (t, s) => WHO[t.id] ? face(WHO[t.id][0], s, WHO[t.id][1]) : ''; const L = threads(), wide = matchMedia('(min-width: 900px)').matches, cur = L.find(t => t.id === S.arg) || (wide ? L[0] : null);
  $('#v-treinador').classList.toggle('open', !!cur && !!S.arg);
  $('#tcList').innerHTML = '<div class="tc-h"><h1>Treinador</h1></div><div class="tc-l">' + L.map(t => '<a class="tcr" href="#treinador/' + t.id + '"' + (cur === t ? ' aria-current="true"' : '') + '>' + fc(t, 46) + '<span class="prow-t"><b>' + t.t + '</b><span>' + esc(t.last) + '</span></span>' + (t.un ? '<i class="und" aria-label="pendente"></i>' : '') + '</a>').join('') + '</div>';
  $('#tcConv').innerHTML = cur ? '<div class="tc-ch"><a class="rback" href="#treinador" aria-label="Voltar">' + li('volta', 22) + '</a>' + fc(cur, 34) + '<b>' + cur.t + '</b></div><div class="tc-m">' + cur.body() + '<div class="qr">' + cur.q.map(([t, a]) => a[0] === 'h' ? '<a ' + a + '>' + t + '</a>' : '<button type="button" ' + a + '>' + t + '</button>').join('') + '</div></div>' : '';
  if (!analyzedReady()) warmPrep().then(() => { if (S.view === 'treinador') renderTreinador(); });
}

/* ============================================================
   Perfil
   ============================================================ */
const EQ = () => store.get('eq', {});
function meAv(s) { const r = EQ().r && SHOP.find(x => x.id === EQ().r); return r ? portrait(r, s) : avatar(S.me, s, 0); }
function idCard(png) {
  const e = EQ(), f = SHOP.find(x => x.id === e.f) || SHOP[0], h = SHOP.find(x => x.id === e.h), p = h ? h.p : 'knight', T = badgeTotals(store.get('bdg', {})), since = store.get('since', 0) || (() => { const t = S.games.length ? Math.min(...S.games.map(g => g.end)) * 1000 : Date.now(); return new Date(t).getFullYear(); })();
  const nm = S.me.length > 14 ? 34 * 14 / S.me.length : 34, mrz = ('PPID<' + norm(S.me).toUpperCase().replace(/[^A-Z0-9]/g, '<') + '<<<<<<<<<<<<<<<<<<<<<<<<').slice(0, 28), num = ('<' + String(S.games.length).padStart(5, '0') + '<' + String(T.xp).padStart(6, '0') + '<' + (S.plat === 'lichess' ? 'LIC' : 'CDC') + '<<<<<<<<<<<<<<<<').slice(0, 28), ff = png ? "Segoe UI, Roboto, sans-serif" : 'Inter, system-ui, sans-serif';
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 340 544" class="idsvg" role="img" aria-label="Carteirinha de ' + esc(S.me) + '"><defs><linearGradient id="idf" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="' + f.g[0] + '"/><stop offset=".55" stop-color="' + f.g[1] + '"/><stop offset="1" stop-color="' + f.g[2] + '"/></linearGradient><linearGradient id="idi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf4f6"/><stop offset=".45" stop-color="' + f.in + '"/><stop offset="1" stop-color="#f4dfe3"/></linearGradient><linearGradient id="ids" x1="0" y1="1" x2="1" y2="0"><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="idc"><rect x="15" y="15" width="310" height="462" rx="18"/></clipPath></defs><rect width="340" height="544" rx="28" fill="url(#idf)"/><rect x=".75" y=".75" width="338.500" height="542.500" rx="27.300" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.500"/><rect x="15" y="15" width="310" height="462" rx="18" fill="url(#idi)"/><g clip-path="url(#idc)"><path d="M0 420 340 250v120L0 540z" fill="#8a5560" opacity=".13"/><rect x="15" y="15" width="310" height="462" fill="url(#ids)"/></g><g transform="translate(31 30)" color="#1c1418"><g transform="scale(.42)"><g fill="none" stroke="#1c1418" stroke-width="3" stroke-linecap="round"><path d="M4 13V8a4 4 0 0 1 4-4h5M35 4h5a4 4 0 0 1 4 4v5M44 35v5a4 4 0 0 1-4 4h-5M13 44H8a4 4 0 0 1-4-4v-5"/></g><g transform="translate(5.500 4) scale(1.540)" fill="#1c1418"><path d="' + PIECE.pawn + '"/></g></g><text x="27" y="15.500" font-family="' + ff + '" font-size="14.500" font-weight="500" fill="#1c1418">Peão Passado ID</text></g><image href="' + halftone(p, f.ink) + '" x="35" y="84" width="270" height="270"/><g transform="translate(282 58) rotate(9)"><g>' + Array.from({ length: 16 }, (_, i) => '<path d="M0-33 6-20H-6z" transform="rotate(' + i * 22.5 + ')" fill="#f6c518"/>').join('') + '<circle r="26" fill="#f6c518"/><circle r="22" fill="none" stroke="#1c1418" stroke-width="1.600"/></g><g transform="translate(-9 -17) scale(.75)" fill="#1c1418"><path d="' + PIECE[RANKS[T.rank.i].p] + '"/></g><text y="12" text-anchor="middle" font-family="' + ff + '" font-size="' + (RANKS[T.rank.i].n.length > 6 ? 7.5 : 9) + '" font-weight="800" fill="#1c1418">' + esc(RANKS[T.rank.i].n.toUpperCase()) + '</text></g><text x="31" y="436" font-family="' + ff + '" font-size="' + nm.toFixed(1) + '" font-weight="600" letter-spacing="-1" fill="#23171b">@' + esc(S.me) + '</text><text x="31" y="458" font-family="' + ff + '" font-size="12.500" fill="#23171b" opacity=".62">partidas desde ' + since + ' · ' + plN(S.games.length, 'partida', 'partidas') + '</text><g transform="translate(277 432) scale(1.350)" fill="none" stroke="' + f.ink + '" stroke-width="1.200" stroke-linecap="round">' + FPRINT.replace(/<\/?svg[^>]*>/g, '') + '</g><g font-family="Geist Mono, Consolas, monospace" font-size="12.500" fill="#1c0a0a" opacity=".42" letter-spacing="1.200"><text x="27" y="506">' + esc(mrz) + '</text><text x="27" y="522">' + esc(num) + '</text></g></svg>';
}
let PFB = null;
/* um quadradinho por dia, mais verde quanto mais exercícios */
const HFD = new Intl.DateTimeFormat('pt-BR'), HFM = new Intl.DateTimeFormat('pt-BR', { month: 'short' });
function heat(d) {
  const t = new Date(), st = new Date(t); st.setDate(st.getDate() - 7 * 52 - (st.getDay() + 6) % 7); let h = '', n = 0, dias = 0, ms = '', last = -1;
  for (let i = 0, x = new Date(st); x <= t; i++, x.setDate(x.getDate() + 1)) { const v = d[dayKey(x)] || 0; n += v; if (v) dias++; h += '<i class="q' + (v ? Math.min(4, 1 + Math.floor(v / 5)) : 0) + '" title="' + HFD.format(x) + ': ' + plN(v, 'exercício', 'exercícios') + '"></i>'; if (i % 7 === 0 && x.getMonth() !== last && x.getDate() <= 7) { last = x.getMonth(); ms += '<span style="grid-column:' + (i / 7 + 1) + '">' + HFM.format(x).replace('.', '') + '</span>'; } }
  return '<div class="heat"><div class="heat-in" data-noswipe><div class="heat-m">' + ms + '</div><div class="heat-g">' + h + '</div></div><p><b>' + n.toLocaleString('pt-BR') + '</b> exercícios em <b>' + dias + '</b> dias · <b>' + streakDays() + '</b> seguidos agora</p></div>';
}
function renderPerfil() {
  ensureBadgeDefs();
  const el = $('#pfMain'), B = store.get('bdg', {}), inv = store.get('inv', []), packs = store.get('packs', 0), bn = { classic: 'Clássico', wood: 'Madeira', walnut: 'Nogueira', marble: 'Mármore', slate: 'Ardósia', leather: 'Couro', green: 'Torneio', blue: 'Azul', sand: 'Areia', ice: 'Gelo', amethyst: 'Ametista', coral: 'Coral', night: 'Noturno' }, bk = store.get('board', 'green'), sb = SHOP.find(x => x.b === bk) || CCBOARDS.find(x => x.id === bk), xs = store.get('daily', {});
  const got = BADGES.filter(b => B[b.id] && B[b.id].l).sort((a, b) => B[b.id].t - B[a.id].t), miss = BADGES.filter(b => !(B[b.id] && B[b.id].l)), own = inv.map(id => SHOP.find(x => x.id === id)).filter(Boolean), e = EQ();
  const cell = (a, im, t, d, off) => '<' + (a[0] === 'h' ? 'a' : 'button type="button"') + ' class="inv' + (off ? ' off' : '') + '" ' + a + '><span>' + im + '</span><b>' + t + '</b><em>' + d + '</em></' + (a[0] === 'h' ? 'a' : 'button') + '>';
  el.innerHTML = '<div class="pf-top"><button type="button" class="ibtn" data-idshare aria-label="Compartilhar a carteirinha">' + li('qr', 26) + '</button><a class="ibtn" href="#ajustes" aria-label="Ajustes">' + li('engrenagem', 26) + '</a></div><div class="pf-cols"><div class="pf-a"><div class="idwrap" id="idWrap">' + idCard() + '</div><button type="button" class="pill big" data-goinv>' + li('caixa', 20) + 'Inventário</button></div><div class="pf-b">' +
    '<h2 class="capt">Seu conjunto</h2><a class="shelfset" href="#ajustes/tabuleiro" aria-label="Trocar o tabuleiro"><span class="setwrap" style="--set-tint:' + (sb && sb.c ? sb.c[1] : '#769656') + '">' + (sb && sb.wp ? placa3d(sb.wp, '100cqi', { flat: 1, top: '<span id="pfBoard"></span>' }) + '<em>' + esc(sb.t) + ' <b style="color:' + RC[sb.r] + '">' + sb.r + '</b></em>' : '<span class="wp-set"><span class="wp-set__board"><i class="wp-set__corner is-tl"></i><i class="wp-set__corner is-tr"></i><i class="wp-set__corner is-bl"></i><i class="wp-set__corner is-br"></i><span id="pfBoard"></span></span><span class="wp-set__foot"><span class="wp-set__name">' + esc(sb ? sb.t : bn[bk] || bk) + '</span></span></span>') + '</span>' + wpImg('loja/shelf.webp', 'shelfimg') + '</a>' +
    '<a class="rowpill" href="#loja">' + ic3('loja', 62) + '<span><b>Loja do Otto</b><span>Novidades toda semana</span></span>' + coinHtml(coins()) + li('seta', 24) + '</a>' +
    '<button type="button" class="rowpill" data-pack>' + ic3('pacote', 54) + '<span><b>Pacotes</b><span>' + (packs ? plN(packs, 'pronto para abrir', 'prontos para abrir') : 'Três exercícios do dia seguidos rendem um') + '</span></span>' + li('seta', 24) + '</button>' +
    '<a class="rowpill" href="#conquistas">' + ic3('coroa', 50) + '<span><b>Conquistas</b><span>' + got.length + ' de ' + BADGES.length + ' insígnias</span></span>' + li('seta', 24) + '</a></div></div>' +
    '<h2 class="capt">Seu ano</h2>' + heat(xs) +
    '<h2 class="capt" id="invH">Inventário <span>' + plN(own.length + got.length + (packs ? 1 : 0), 'item', 'itens') + '</span></h2><div class="invg">' + (packs ? cell('data-pack', ic3('pacote', 76), 'Pacote', packs > 1 ? packs + ' para abrir' : 'Pronto para abrir') : '') + own.map(x => cell('data-equip="' + x.id + '"', itemArt(x, 76), esc(x.t), isEq(x) ? 'Em uso' : isWp(x) ? '<i style="color:' + RC[x.r] + '">' + x.r + '</i>' : 'Tocar para usar')).join('') + got.map(b => cell('href="#conquistas"', badgeSvg(b.id, B[b.id].l, 74), esc(b.t), bTierName(b, B[b.id].l))).join('') + miss.slice(0, Math.max(3, 12 - own.length)).map(b => cell('href="#conquistas"', badgeSvg(b.id, 0, 74), esc(b.t), 'Ainda não', 1)).join('') + '</div>';
  // tabuleiro e calendário entram no quadro seguinte: a tela aparece antes
  requestAnimationFrame(() => { const bx = $('#pfBoard'); if (!bx) return; PFB = new Board(bx); PFB.setPosition(START, false); const ht = $('.heat-in'); if (ht) ht.scrollLeft = 9999; });
}
async function shareId() {
  const svg = idCard(true); let bl = null;
  try { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', '<svg width="1020" height="1632" ')); await im.decode(); const c = document.createElement('canvas'); c.width = 1020; c.height = 1632; c.getContext('2d').drawImage(im, 0, 0, 1020, 1632); bl = await new Promise(r => c.toBlob(r, 'image/png')); } catch (e) { bl = null; }
  if (!bl) { toast('Não consegui montar a imagem neste aparelho'); return; }
  S.cardBlob = bl; S.cardName = 'peao-passado-' + S.me + '.png'; $('#cardTitle').textContent = 'Sua carteirinha'; $('#cardImg').innerHTML = '<img src="' + URL.createObjectURL(bl) + '" alt="Carteirinha de ' + esc(S.me) + '" style="width:auto;height:auto;max-width:100%;max-height:60vh;margin:auto;display:block">'; $('#card').hidden = false;
}

/* ============================================================
   Ajustes
   ============================================================ */
const PIECESETS = [['classic', 'Clássicas'], ['moderno', 'Moderno'], ['caliente', 'Caliente'], ['lance', 'Lance'], ['staunty', 'Staunty'], ['maestro', 'Maestro'], ['california', 'California'], ['cardinal', 'Cardinal'], ['merida', 'Merida'], ['chessnut', 'Chessnut'], ['fantasy', 'Fantasia'], ['spatial', 'Espacial']];
const BOARDSETS = [['green', 'Torneio'], ['classic', 'Clássico'], ['wood', 'Madeira'], ['walnut', 'Nogueira'], ['marble', 'Mármore'], ['slate', 'Ardósia'], ['leather', 'Couro'], ['blue', 'Azul'], ['sand', 'Areia'], ['ice', 'Gelo'], ['amethyst', 'Ametista'], ['coral', 'Coral'], ['night', 'Noturno']];
const SETPG = { conta: 'Contas', lichess: 'Conta do Lichess', chesscom: 'Conta do Chess.com', aparelhos: 'Sincronizar aparelhos', lembrete: 'Lembrete diário', revisoes: 'Revisões', motor: 'Adversários e motor', tempos: 'Ritmo preferido', sons: 'Sons do tabuleiro', tema: 'Aparência do app', tabuleiro: 'Tabuleiro', pecas: 'Peças', animacao: 'Animação das peças', creditos: 'Créditos e licenças', versao: 'Versão e atualizações' };
let SETB = null;
function renderAjustes() {
  const pg = SETPG[S.arg] ? S.arg : '', wide = matchMedia('(min-width: 900px)').matches, show = pg || (wide ? 'conta' : '');
  $('#v-ajustes').classList.toggle('subpg', !!pg);
  const row = (id, ic, t) => '<a class="setr" href="#ajustes/' + id + '"' + (show === id ? ' aria-current="true"' : '') + '>' + li(ic, 24) + '<span><b>' + t + '</b></span>' + li('seta', 20) + '</a>', sw = (k, ic, t, d, on) => '<button type="button" class="setr sw2" role="switch" aria-checked="' + on + '" data-sw="' + k + '">' + li(ic, 24) + '<span><b>' + t + '</b>' + (d ? '<span>' + d + '</span>' : '') + '</span><i class="tgl"></i></button>', ext = (u, ic, t) => '<a class="setr" href="' + u + '" target="_blank" rel="noopener">' + li(ic, 24) + '<span><b>' + t + '</b></span>' + li('fora', 18) + '</a>';
  const touch = matchMedia('(pointer:coarse)').matches || (NATIVE && NATIVE.platform === 'android');
  $('#stList').innerHTML = '<div class="pghead"><a class="rback" href="#perfil" aria-label="Voltar">' + li('volta', 22) + '</a><h1>Ajustes</h1></div><a class="accard" href="#ajustes/conta">' + meAv(56) + '<span><b>' + esc(S.me) + '</b><span>Conta principal · ' + PLAT[S.plat] + '</span></span>' + li('seta', 22) + '</a>' +
    '<h2>Contas ligadas</h2>' + row('lichess', 'cavalo', 'Conta do Lichess') + row('chesscom', 'peao', 'Conta do Chess.com') + (NATIVE ? row('aparelhos', 'nuvem', 'Sincronizar aparelhos') : '') +
    '<h2>Funcionamento</h2>' + row('lembrete', 'sino', 'Lembrete diário') + row('revisoes', 'cerebro', 'Revisões') + row('motor', 'raio', 'Adversários e motor') + row('tempos', 'relogio', 'Ritmo preferido') + sw('auto', 'sincro', 'Sincronização ao vivo', 'Busca partidas novas enquanto o app está aberto', store.get('auto', true)) + sw('snd', 'som', 'Sons dos lances', '', store.get('snd', true)) + (touch ? sw('hap', 'vibra', 'Vibração', '', store.get('hap', true)) + sw('swipe', 'mao', 'Deslizar entre as abas', '', store.get('swipe', true)) : '') + sw('confirm', 'check', 'Confirmar o lance', 'Toque duas vezes na casa de destino', store.get('confirm', false)) + sw('premove', 'relogio', 'Pré-lances', 'Deixe vários lances na fila enquanto o adversário pensa', preOn()) + sw('arrows', 'lapis', 'Setas e casas marcadas', touch ? 'Pelo botão Setas, ou segurando o dedo numa casa' : 'Com o botão direito do mouse: arraste ou clique', store.get('arrows', true)) +
    '<h2>Aparência</h2>' + row('tema', 'lapis', 'Aparência do app') + row('tabuleiro', 'tabuleiro', 'Tabuleiro') + row('pecas', 'peao', 'Peças') + row('animacao', 'raio', 'Animação das peças') + row('sons', 'som', 'Sons do tabuleiro') + sw('coords', 'grade', 'Coordenadas', 'Letras e números na borda do tabuleiro', store.get('coords', 'on') === 'on') + sw('glass', 'brilho', 'Transições', 'Desligue para deixar o app mais leve', store.get('glass', 'on') === 'on') + sw('boardfx', 'brilho', 'Tabuleiros vivos', 'Lava, neve e folhas em movimento nos tabuleiros do WhitePawn. Baixa até 1 MB por tabuleiro, uma vez só', store.get('boardfx', true)) + sw('boardamb', 'som', 'Som ambiente do tabuleiro', 'Vento, mar, fogo, conforme o tabuleiro', store.get('boardamb', true)) +
    '<h2>Sobre</h2>' + row('versao', 'info', 'Versão e atualizações') + row('creditos', 'estante', 'Créditos e licenças') + ext('https://lichess.org/training', 'quebra', 'Exercícios do Lichess') + ext('https://github.com/justdoctor11/lance-a-lance', 'link', 'Código do app') +
    '<p class="setv">Versão ' + esc(window.__SHELL || '') + (window.__APP_BUILD ? ' · build ' + window.__APP_BUILD : '') + '</p>';
  const P = $('#stPage'); P.innerHTML = show ? '<div class="pghead"><a class="rback" href="#ajustes" aria-label="Voltar">' + li('volta', 22) + '</a><h1>' + SETPG[show] + '</h1></div><div class="setb">' + setPage(show) + '</div>' : '';
  if (show === 'tabuleiro' || show === 'pecas' || show === 'animacao') { SETB = new Board($('#setBoard')); SETB.setPosition(DEMO, false); if (show === 'animacao') animDemo(); }
}
const DEMO = 'r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 6';
/* o tabuleiro de exemplo joga sozinho para mostrar o estilo escolhido */
function animDemo() {
  const c = new Chess(DEMO), L = ['Bg5', 'h6', 'Bh4', 'g5', 'Bg3', 'Bg4', 'O-O', 'Nd4', 'Nd5', 'Bxf3', 'gxf3', 'Nxd5'], B = SETB; let n = 0;
  const go = () => {
    if (SETB !== B || !B.el.isConnected || S.view !== 'ajustes') return;
    if (n < L.length) { const m = c.move(L[n++]); B.setPosition(c.fen(), true, true); B.setMarks({ last: [m.from, m.to] }); }
    else { n = 0; c.load(DEMO); B.setPosition(DEMO, false); B.setMarks({}); }
    setTimeout(go, 950);
  };
  setTimeout(go, 350);
}
function acctPage(p) {
  const L = store.get('accts', []).filter(a => a.p === p), main = S.plat === p, nm = PLAT[p], cnt = a => a.p === S.plat && a.u.toLowerCase() === S.me.toLowerCase() ? S.games.filter(g => !g.pf).length : (MEM.games['games:' + a.p + ':' + a.u.toLowerCase()] || []).length, list = main && !L.some(a => a.u.toLowerCase() === S.me.toLowerCase()) ? [{ p, u: S.me }].concat(L) : L, last = store.get('syncAt', 0);
  return '<div class="acp">' + (p === 'chesscom' ? ic3('peaoverde', 128) : '<span class="lic big">' + '<svg viewBox="0 0 24 24" width="84" height="84" fill="currentColor" aria-hidden="true"><path d="' + PIECE.knight + '"/></svg></span>') + '<h2>Suas partidas do ' + nm + ', aqui</h2><p>O app lê as partidas públicas da conta pelo nome de usuário. Nunca pede senha.</p></div>' + list.map(a => { const on = a.p === S.plat && a.u.toLowerCase() === S.me.toLowerCase(); return '<div class="acl">' + avatar(a.u, 46) + '<span><b><i class="stdot' + (on ? ' on' : '') + '"></i>' + esc(a.u) + '</b><span>' + plN(cnt(a), 'partida', 'partidas') + (on ? ' · conta principal' : '') + '</span></span>' + (on ? '<button type="button" class="btn small" data-open-sync>Sincronizar</button>' : '<button type="button" class="btn small" data-acacct="main:' + store.get('accts', []).indexOf(a) + '">Tornar principal</button>') + '</div>'; }).join('') + '<button type="button" class="bigbtn ghost" data-addacc="' + p + '">' + li('mais', 20, 2) + 'Adicionar uma conta do ' + nm + '</button><p class="setn">As partidas ficam em Partidas, no acervo deste aparelho' + (last ? '' : '') + '.</p>';
}
function setPage(p) {
  const sg = (name, val, opts) => '<div class="seg" role="group">' + opts.map(([v, t]) => '<button type="button" data-pref="' + name + ':' + v + '" aria-pressed="' + (val === v) + '">' + t + '</button>').join('') + '</div>';
  if (p === 'lichess' || p === 'chesscom') return acctPage(p);
  if (p === 'conta') return '<div class="acl">' + meAv(56) + '<span><b>' + esc(S.me) + '</b><span>' + PLAT[S.plat] + ' · ' + plN(S.games.length, 'partida', 'partidas') + '</span></span><button type="button" class="btn small primary" data-open-sync>Sincronizar</button></div><h3>Todas as contas</h3>' + acctsHtml();
  if (p === 'aparelhos') return syncPrefsHtml();
  if (p === 'lembrete') { const rh = store.get('remH', -1); return '<p class="muted">Um aviso por dia com o que falta para a meta e o repertório' + (NATIVE && NATIVE.platform === 'android' ? '' : '. Neste aparelho, funciona com o app aberto') + '.</p><div class="plist card2">' + [[-1, 'Desligado'], [7, '7h'], [12, '12h'], [18, '18h'], [20, '20h'], [21, '21h'], [22, '22h']].map(([h, t]) => '<button type="button" class="prow" data-remset="' + h + '"><span class="prow-t"><b>' + t + '</b></span>' + (rh === h ? li('check', 22, 2) : '') + '</button>').join('') + '</div>'; }
  if (p === 'motor') { const e = store.get('arElo', 1600), m = maiaElo(); return '<p class="muted">Usado em Jogar, no treino de relógio e nas posições das suas partidas.</p><h3>Adversário</h3>' + sgAct('style', arHuman() ? 'human' : 'engine', [['engine', 'Stockfish'], ['human', 'Maia (humano)']]) + (arHuman() ? '<h3>Nível do Maia</h3>' + sgAct('melo', m, [1100, 1300, 1500, 1700, 1900].map(x => [x, x])) + '<div id="maiaBox">' + maiaBoxHtml() + '</div>' : '<h3>Força do Stockfish</h3>' + sgAct('elo', e, AR_ELOS)) + '<p class="setn">A análise das partidas usa sempre o Stockfish na força máxima.</p>'; }
  if (p === 'revisoes') return '<p class="muted">O app marca cada exercício, linha ou posição para voltar quando você está perto de esquecer. Vale para os seus erros, o repertório e os cursos.</p><div class="plist card2">' + RVMETA.map(([v, t, d]) => '<button type="button" class="prow" data-setar="ret:' + v + '"><span class="prow-t"><b>' + t + '</b><span>' + d + '</span></span>' + (rvMeta() === v ? li('check', 22, 2) : '') + '</button>').join('') + '</div><p class="setn">A mudança vale a partir da próxima revisão de cada item. Nada do que você já fez se perde.</p>';
  if (p === 'tempos') return '<p class="muted">O ritmo que aparece no botão Jogar.</p><div class="plist card2">' + TCS.map(([v, t]) => '<button type="button" class="prow" data-settc="' + v + '"><span class="prow-t"><b>' + t + '</b></span>' + (store.get('playTc', '300+0') === v ? li('check', 22, 2) : '') + '</button>').join('') + '</div>';
  if (p === 'sons') return '<p class="muted">Toque em um som para ouvir. Você pode trocar cada um por um arquivo seu; ele fica guardado só neste aparelho.</p><div class="plist card2">' + SNDK.map(([k, t]) => '<div class="prow sndr"><button type="button" class="prow-t" data-sndplay="' + k + '" aria-label="Ouvir: ' + t + '"><b>' + t + '</b><span>' + (SNDOWN[k] ? esc(SNDOWN[k].n) : SNDCC[k] ? 'Chess.com' : 'Som do app') + '</span></button>' + (SNDOWN[k] ? '<button type="button" class="btn small" data-sndclear="' + k + '" aria-label="Voltar ao som do app: ' + t + '">Tirar</button>' : '') + '<button type="button" class="btn small" data-sndpick="' + k + '" aria-label="Trocar: ' + t + '">Trocar</button></div>').join('') + '</div><button type="button" class="bigbtn" data-sndpick="">' + li('som', 20) + 'Importar vários arquivos</button><p class="setn">Ao importar vários, o app reconhece cada som pelo nome: move-self, move-opponent, capture, castle, promote e move-check.</p>' + (Object.keys(SNDOWN).length ? '<button type="button" class="bigbtn ghost" data-sndclear="">Voltar a todos os sons do app</button>' : '');
  if (p === 'tema') return '<div class="themes">' + [['dark', 'Escuro'], ['oled', 'Preto'], ['light', 'Claro'], ['system', 'Sistema']].map(([v, t]) => '<button type="button" class="thm t-' + v + '" data-pref="theme:' + v + '" aria-pressed="' + (store.get('theme', 'dark') === v) + '"><span><i></i><i></i><i></i></span>' + t + '</button>').join('') + '</div>';
  if (p === 'tabuleiro') { const inv = store.get('inv', []), cur = store.get('board', 'green'), WB = SHOP.filter(x => x.wp), old = SHOP.filter(x => x.k === 'b' && !x.wp && inv.includes(x.id)); return '<div class="setbd"><div id="setBoard"></div></div><h3>WhitePawn</h3><div class="swatches big">' + WB.sort((a, b) => inv.includes(b.id) - inv.includes(a.id)).map(x => inv.includes(x.id) ? '<button type="button" class="sw" data-pref="board:' + x.b + '" aria-pressed="' + (cur === x.b) + '">' + wpImg('placas/' + x.wp + '.webp', 'swpl') + esc(x.t) + '</button>' : '<a class="sw lock" href="#loja">' + wpImg('placas/' + x.wp + '.webp', 'swpl') + esc(x.t) + '</a>').join('') + '</div><p class="setn">Os esmaecidos aparecem na Loja do Otto.</p><h3>Do app</h3><div class="swatches">' + BOARDSETS.map(([v, t]) => '<button type="button" class="sw" data-pref="board:' + v + '" aria-pressed="' + (cur === v) + '"><span class="swb" data-board="' + v + '"></span>' + t + '</button>').join('') + old.map(x => '<button type="button" class="sw" data-pref="board:' + x.b + '" aria-pressed="' + (cur === x.b) + '"><span class="swb" data-board="' + x.b + '"></span>' + esc(x.t) + '</button>').join('') + '</div><h3>Chess.com</h3><div class="swatches">' + CCBOARDS.map(x => '<button type="button" class="sw" data-pref="board:' + x.id + '" aria-pressed="' + (cur === x.id) + '"><span class="swb" style="background:url(' + x.u() + ') 0 0/400% 400%"></span>' + esc(x.t) + '</button>').join('') + '</div>'; }
  if (p === 'animacao') return '<div class="setbd"><div id="setBoard"></div></div><div class="plist card2">' + Object.entries(ANIMS).map(([k, a]) => '<button type="button" class="prow" data-pref="panim:' + k + '" aria-pressed="' + (panim() === k) + '"><span class="prow-t"><b>' + a[0] + '</b><span>' + a[2] + '</span></span>' + (panim() === k ? li('check', 22, 2) : '') + '</button>').join('') + '</div><p class="setn">Um lance feito arrastando não desliza, porque a peça já está na casa.</p>';
  if (p === 'pecas') return '<div class="setbd"><div id="setBoard"></div></div>' + setSw('WhitePawn', WPSETS) + skSw() + '<h3>Do app</h3><div class="swatches">' + PIECESETS.map(([v, t]) => '<button type="button" class="sw" data-pref="pieces:' + v + '" aria-pressed="' + (store.get('pieces', 'wp-mallow') === v) + '"><span class="swp" data-pieces="' + v + '"><i class="pc wn"></i><i class="pc bq"></i></span>' + t + '</button>').join('') + '</div>' + setSw('Chess.com', CCSETS) + setSw('Do seu pacote', OWNSETS) + packBtns();
  if (p === 'versao') return '<div class="acp">' + LOGO(72) + '<h2>Peão Passado</h2><p>Versão ' + esc(window.__SHELL || '—') + (window.__APP_BUILD ? ', build ' + window.__APP_BUILD : '') + (NATIVE ? (NATIVE.platform === 'android' ? ' (Android)' : NATIVE.portable ? ' (Windows portátil)' : ' (Windows)') : ' (navegador)') + '</p></div>' + (window.__checkUpdate ? '<button type="button" class="bigbtn ghost" data-upd="check">' + li('sincro', 20) + 'Procurar atualização</button>' : '') + '<p class="setn">As atualizações do app chegam sozinhas.</p>';
  if (p === 'creditos') return '<div class="stack muted" style="gap:12px;font-size:14px"><p><b>Motor.</b> Stockfish 19 (GPLv3), na versão Stockfish.js de Nathan Rugg e Chess.com; código em github.com/nmrugg/stockfish.js. Revisões: ts-fsrs (MIT) e srs-kit (BSD), da Open Spaced Repetition. Cursos de abertura: textos escritos para o Peão Passado; números de partidas do banco aberto do Lichess e nomes de lichess-org/chess-openings (CC0). Adversário humano: Maia, da Universidade de Toronto. Tabela de finais e exercícios: Lichess (exercícios em domínio público, CC0).</p><p>' + esc($('.foot').textContent) + '</p><p><b>Chess.com.</b> As peças e os tabuleiros das listas Chess.com e os sons dos lances pertencem ao Chess.com e são usados com autorização, sem fins comerciais. O Peão Passado não tem vínculo oficial com o Chess.com.</p><p><b>WhitePawn.</b> O visual, as peças e os tabuleiros das listas WhitePawn, as peças de coleção, os retratos, os personagens, a Loja do Otto, os ícones, as capas e as coleções de exercícios pertencem ao WhitePawn e são usados com autorização, para fins pessoais e educacionais, sem comercialização. As coleções foram montadas por mono424 e traduzidas para o português. O Peão Passado não tem parceria nem vínculo oficial com o WhitePawn.</p><p><b>Fontes.</b> Inter (The Inter Project Authors), Fredoka (The Fredoka Project Authors) e Geist Mono (Vercel), todas sob a SIL Open Font License 1.1.</p><p><b>Ilustrações.</b> Os mapas da jornada, as insígnias e a carteirinha são originais do app.</p></div>';
  return '';
}
/* peças de coleção: cada uma troca só a sua no tabuleiro */
function skSw() {
  const inv = store.get('inv', []), L = SHOP.filter(x => x.k === 's').sort((a, b) => inv.includes(b.id) - inv.includes(a.id));
  return '<h3>Peças de coleção</h3><p class="muted" style="font-size:13.5px">Cada uma troca só a sua peça, em qualquer conjunto.</p><div class="swatches big">' + L.map(x => inv.includes(x.id) ? '<button type="button" class="sw" data-equip="' + x.id + '" aria-pressed="' + isEq(x) + '">' + wpImg('skins/' + x.sk + '.webp', 'swsk') + esc(x.t) + '</button>' : '<a class="sw lock" href="#' + (x.road ? 'jornada' : 'loja') + '">' + wpImg('skins/' + x.sk + '.webp', 'swsk') + esc(x.t) + '</a>').join('') + '</div><p class="setn">As esmaecidas saem de pacotes, da Loja do Otto ou das torres da jornada.</p>';
}
const setSw = (h, L) => L.length ? '<h3>' + h + '</h3><div class="swatches">' + L.map(x => '<button type="button" class="sw" data-pref="pieces:' + x.id + '" aria-pressed="' + (document.documentElement.dataset.pieces === x.id) + '"><span class="swp"><i class="pc" style="background-image:url(' + x.u('wn') + ')' + x.z('wn') + '"></i><i class="pc" style="background-image:url(' + x.u('bq') + ')' + x.z('bq') + '"></i></span>' + esc(x.t) + '</button>').join('') + '</div>' : '';
const packBtns = () => '<button type="button" class="bigbtn' + (OWNSETS.length ? ' ghost' : '') + '" data-sndpick="pack">' + li('caixa', 20) + (OWNSETS.length ? 'Trocar o pacote' : 'Importar pacote') + '</button>' + (OWNSETS.length ? '<button type="button" class="bigbtn ghost" data-packclear>Remover as peças do pacote</button>' : '') + '<p class="setn">Um pacote é um arquivo .json com peças e sons. Ele fica guardado só neste aparelho.</p>';
const sgAct = (k, val, opts) => '<div class="seg" role="group">' + opts.map(([v, t]) => '<button type="button" data-setar="' + k + ':' + v + '" aria-pressed="' + (String(val) === String(v)) + '">' + t + '</button>').join('') + '</div>';

/* ============================================================
   Toques da casca
   ============================================================ */
document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return; const q = s => t.closest(s); let m;
  if (wpPlay(t, q, e)) return;
  if (t.id === 'menu' || q('.mgrab')) { closeSheet(); return; }
  if (q('#goBack') || q('[data-back]')) { goBack(); return; }
  if (q('[data-coladd]')) { const L = store.get('colMine', []), i = L.indexOf(S.arg); if (i >= 0) L.splice(i, 1); else L.unshift(S.arg); store.set('colMine', L); cloudPrefsPush(); haptic('ok'); toast(i >= 0 ? 'Removida dos seus exercícios' : 'Adicionada aos seus exercícios'); const y = scrollY; renderColecao(); scrollTo(0, y); return; }
  if ((m = q('[data-colit]'))) { const [i, k] = m.dataset.colit.split(':'); colPlay(colById(S.arg), +i, +k); return; }
  if ((m = q('[data-colgo]'))) { colPlay(colById(S.arg), +m.dataset.colgo); return; }
  if ((m = q('[data-colres]'))) { const [id, i] = m.dataset.colres.split(':'); colPlay(colById(id), +i); return; }
  if ((m = q('[data-rate]'))) { const R = store.get('colRate', {}), o = R[S.arg] || {}; o.s = +m.dataset.rate; o.t = Date.now(); R[S.arg] = o; store.set('colRate', R); cloudPrefsPush(); const y = scrollY; renderColecao(); scrollTo(0, y); return; }
  if ((m = q('[data-book]'))) { const id = m.dataset.book; S.bib = S.bib || { pg: 'home', open: {} }; S.bib.pg = 'course'; S.bib.cid = id; location.hash = 'biblioteca'; setTimeout(() => bibGo('course', { cid: id }), 60); return; }
  if ((m = q('[data-bibgo]'))) { const a = m.dataset.bibgo; location.hash = 'biblioteca'; setTimeout(() => bibAction(a), 80); return; }
  if ((m = q('[data-end]'))) { const x = ENDS.find(y => y.id === m.dataset.end); if (x) arGo(() => startLesson(x)); return; }
  if ((m = q('[data-golesson]'))) { e.preventDefault(); acOpen({ t: 'aula', id: m.dataset.golesson }); return; }
  if (q('[data-daily]')) { const J = dpzInfo(); openQueue({ title: 'Exercício do dia', sub0: new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }), q: [J.p], daily: 1 }); return; }
  if (q('[data-play]')) { playNow(); return; }
  if ((m = q('[data-playset]'))) { store.set('playOpp', m.dataset.playset); renderInicio(); oppSheet(); return; }
  if ((m = q('[data-settc]'))) { store.set('playTc', m.dataset.settc); oppSheet(); return; }
  if ((m = q('[data-setopp]'))) { store.set('playOpp', m.dataset.setopp); renderInicio(); oppSheet(); return; }
  if ((m = q('[data-setar]'))) { const [k, v] = m.dataset.setar.split(':'); if (k === 'style') { store.set('arStyle', v); store.set('playOpp', v === 'human' ? 'maia' : 'sf'); } else if (k === 'elo') store.set('arElo', +v); else if (k === 'melo') store.set('maiaElo', +v); else if (k === 'col') store.set('playCol', v); else if (k === 'ret') store.set('retencao', +v); refreshShell(); if (!$('#menu').hidden) oppSheet(); return; }
  if ((m = q('[data-go]'))) { closeSheet(); location.hash = m.dataset.go; return; }
  if (q('[data-streak]')) { const st = streakDays(), d = store.get('daily', {}), ac = store.get('act', {}), days = Array.from({ length: 14 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - 13 + i); return x; }); sheet('<div class="qend">' + ic3('fogo', 84) + '<b>' + plN(st, 'dia seguido', 'dias seguidos') + '</b><span class="muted">' + (streakOn() ? 'O dia de hoje já conta.' : 'Falta o dia de hoje.') + ' Basta 1 exercício ou 1 revisão por dia</span></div><div class="stk">' + days.map(x => { const n = d[dayKey(x)] || 0; return '<span class="' + (dayOn(dayKey(x), d, ac) ? 'ok' : '') + '" title="' + plN(n, 'exercício', 'exercícios') + '"><i></i>' + x.getDate() + '</span>'; }).join('') + '</div><button type="button" class="bigbtn rose" data-gi="">' + (streakOn() ? 'Treinar mais' : 'Treinar agora') + '</button>'); return; }
  if (q('[data-updhide]')) { S.updHide = true; renderInicio(); return; }
  if (q('[data-sharelast]')) { const g = S.games.find(x => S.an[x.id]) || null; if (!g) { toast('Analise uma partida para criar o cartão'); return; } $('#cardTitle').textContent = 'Cartão da partida'; S.gid = g.id; warmPrep().then(() => { prep(g); openCard(); }); return; }
  if ((m = q('[data-dbt]'))) { DBTAB = m.dataset.dbt; DBQ = ''; S.dbq = false; renderAcervo(); return; }
  if (q('[data-dbq]')) { S.dbq = !S.dbq; if (!S.dbq) DBQ = ''; renderAcervo(); const i = $('#dbQ'); if (i) i.focus(); return; }
  if (q('[data-acsel]')) { const L = store.get('accts', []); sheet('<h2>Contas</h2>' + optRow('data-nop', esc(S.me), PLAT[S.plat] + ' · conta principal', true, meAv(36)) + L.map((a, i) => acctKeyOf(a) === acctKey() ? '' : optRow('data-acacct="main:' + i + '"', esc(a.u), PLAT[a.p], false, avatar(a.u, 36))).join('') + optRow('data-go="ajustes/conta"', 'Gerenciar contas', 'Adicionar, juntar ou trocar', false, li('engrenagem', 24))); return; }
  if (q('[data-nop]')) { closeSheet(); return; }
  if (q('[data-idshare]')) { shareId(); return; }
  if (q('[data-goinv]')) { $('#invH').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (q('[data-draw]')) { drawMode(!DRAWING); return; }
  if ((m = q('[data-sw]'))) { const k = m.dataset.sw; if (k === 'coords' || k === 'glass') store.set(k, store.get(k, 'on') === 'on' ? 'off' : 'on'); else { const def = k !== 'confirm'; store.set(k, !store.get(k, def)); if (k === 'snd' && store.get('snd', true)) sound('move'); if (k === 'hap') haptic('ok'); if (k === 'auto') updateLive(); if (k === 'arrows') drawMode(false); } applyPrefs(); m.setAttribute('aria-checked', String(m.getAttribute('aria-checked') !== 'true')); return; }
  if ((m = q('[data-sndplay]'))) { if (!store.get('snd', true)) toast('Os sons dos lances estão desligados'); sound(m.dataset.sndplay); return; }
  if ((m = q('[data-sndpick]'))) { sndPick(m.dataset.sndpick); return; }
  if (q('[data-packclear]')) { packClear().then(() => { if (S.view === 'ajustes') renderAjustes(); }); return; }
  if ((m = q('[data-sndclear]'))) { sndClear(m.dataset.sndclear).then(() => { if (S.view === 'ajustes') renderAjustes(); }); return; }
  if ((m = q('[data-remset]'))) { setReminder(+m.dataset.remset); renderAjustes(); return; }
  if ((m = q('[data-addacc]'))) { openSync(); setSrc(m.dataset.addacc); $('#syncUser').value = ''; return; }
  if (shellPlay(t, q)) return;
  // qualquer ação escolhida dentro de um menu fecha o menu
  if (q('#menu') && q('[data-ar],[data-pz],[data-acacct],a')) closeSheet();
});
let SNDIN = null;
function sndPick(k) {
  if (!SNDIN) { SNDIN = document.createElement('input'); SNDIN.type = 'file'; SNDIN.id = 'sndFile'; SNDIN.hidden = true; document.body.appendChild(SNDIN); SNDIN.addEventListener('change', async () => {
    const fs = [...SNDIN.files], pk = SNDIN.dataset.k === 'pack'; SNDIN.value = ''; if (!fs.length) return;
    if (pk) { const x = await packImport(fs[0]); toast(x && (x.sets || x.snd) ? 'Pacote importado: ' + plN(x.sets, 'conjunto', 'conjuntos') + ' de peças e ' + plN(x.snd, 'som', 'sons') : 'Esse arquivo não é um pacote do Peão Passado'); if (S.view === 'ajustes') renderAjustes(); return; }
    const r = await sndImport(fs, SNDIN.dataset.k);
    toast((r.ok ? plN(r.ok, 'som trocado', 'sons trocados') : 'Nenhum som trocado') + (r.bad.length ? '. Não reconheci: ' + r.bad.slice(0, 3).join(', ') : '')); if (S.view === 'ajustes') renderAjustes();
  }); }
  SNDIN.accept = k === 'pack' ? '' : 'audio/*,.mp3,.ogg,.wav,.m4a'; SNDIN.multiple = !k; SNDIN.dataset.k = k; SNDIN.click();
}
function oppSheet() {
  const k = oppK(), col = store.get('playCol', 'r');
  sheet('<h2>Adversário</h2>' + OPPS.map(x => optRow('data-setopp="' + x[0] + '"', x[1], x[2], x[0] === k, oppIcon(x[0], 34))).join('') + (k === 'sf' ? '<h3>Força</h3>' + sgAct('elo', store.get('arElo', 1600), AR_ELOS) : k === 'maia' ? '<h3>Nível</h3>' + sgAct('melo', maiaElo(), [1100, 1300, 1500, 1700, 1900].map(x => [x, x])) + '<div id="maiaBox">' + maiaBoxHtml() + '</div>' : '') + (k === 'sf' || k === 'maia' ? '<h3>Você joga de</h3>' + sgAct('col', col, [['r', 'Sorteio'], ['w', 'Brancas'], ['b', 'Pretas']]) + '<h3>Ritmo</h3><div class="tcs">' + TCS.map(x => '<button type="button" class="chip" data-settc="' + x[0] + '" aria-pressed="' + (x[0] === store.get('playTc', '300+0')) + '">' + x[1] + '</button>').join('') + '</div>' : '') + '<button type="button" class="bigbtn rose" data-play>' + (k === 'sf' || k === 'maia' ? 'Jogar' : 'Abrir o ' + (OPPS.find(x => x[0] === k) || [])[1]) + '</button>');
}
document.addEventListener('input', e => {
  if (e.target.id === 'dsQ') { DQ = e.target.value; dsBody(); }
  if (e.target.id === 'dbQ') { DBQ = e.target.value; $('#dbList').innerHTML = dbList(); }
});
document.addEventListener('change', e => { if (e.target.id === 'colNote') { const R = store.get('colRate', {}), o = R[S.arg] || {}; o.n = e.target.value; o.t = Date.now(); R[S.arg] = o; store.set('colRate', R); cloudPrefsPush(); toast('Anotação salva'); } });
/* atalhos: G e depois E, D, J, M, P, R ou X */
let GKEY = 0;
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#menu').hidden && !$('#menu').classList.contains('out')) { closeSheet(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input,textarea,select'))) return;
  if (S.view === 'mesa' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { mesaStep(e.key === 'ArrowLeft' ? -1 : 1); return; }
  if (S.view === 'relogio' && e.key === ' ') { e.preventDefault(); clkTap(CK.run || 'w'); return; }
  if (e.key === 'g' || e.key === 'G') { GKEY = Date.now(); return; }
  if (Date.now() - GKEY < 1200) { const to = { e: 'descobrir', d: 'partidas', j: 'inicio', m: 'treinador', p: 'perfil', r: 'repertorio', x: 'treino' }[e.key.toLowerCase()]; GKEY = 0; if (to) { e.preventDefault(); e.stopImmediatePropagation(); location.hash = to; } }
}, true);
addEventListener('hashchange', () => { if (DRAWING) drawMode(false); });
/* a tela larga mostra duas colunas no Treinador e nos Ajustes */
matchMedia('(min-width: 900px)').addEventListener('change', () => { if (S.view === 'treinador' || S.view === 'ajustes') shellRender(S.view); });
window.addEventListener('lal-update', () => { if (S.view === 'inicio') setTimeout(renderInicio, 0); });
