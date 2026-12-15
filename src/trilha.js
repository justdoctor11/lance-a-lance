/* ============================================================
   Jornada, loja, mesa (dois jogadores e gravador) e relógio
   ============================================================ */

/* ---------- jornada: 5 tabuleiros de 8 fileiras ---------- */
const K0 = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/';
const JRB = [
  { t: 'Campo dos Peões', th: 'campina', steps: [
    { k: 'pz', t: 'Aquecimento', d: 'Três táticas simples. Acerte duas de primeira.', th: 's', n: 3, need: 2, lo: 400, hi: 800 },
    { k: 'end', t: 'A escada do rei', d: 'Dê mate com dama e rei.', id: 'qmate' },
    { k: 'pz', t: 'Barraca dos garfos', d: 'Quatro garfos. Acerte três de primeira.', th: 'g', n: 4, need: 3, lo: 500, hi: 950 },
    { k: 'mates', t: 'Coroa no corredor', d: 'Um lance e acabou: o mate do corredor.', i: 0 },
    { k: 'bot', t: 'Termine o serviço', d: 'Você joga de pretas com um cavalo a mais. Vença o Toco.', name: 'Toco', elo: 1350, user: 'b', fen: K0 + 'R1BQKBNR w KQkq - 0 1' },
    { k: 'flash', t: 'Relâmpago', d: 'Seis mates fáceis em 120 segundos. Acerte cinco.', th: 'm', n: 6, need: 5, lo: 400, hi: 800, tl: 120 },
    { k: 'pz', t: 'Peça presa', d: 'Quatro cravadas. Acerte três de primeira.', th: 'c', n: 4, need: 3, lo: 550, hi: 1050 },
    { k: 'boss', t: 'A torre do Toco', d: 'Ele joga sem a dama, mas não desiste. Vença de brancas.', name: 'Toco', elo: 1350, user: 'w', fen: 'rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' }] },
  { t: 'Praia das Torres', th: 'praia', steps: [
    { k: 'pz', t: 'Pegadas na areia', d: 'Quatro ataques descobertos. Acerte três.', th: 'd', n: 4, need: 3, lo: 700, hi: 1150 },
    { k: 'end', t: 'A parede', d: 'Mate com torre e rei.', id: 'rmate' },
    { k: 'mates', t: 'Coroa abafada', d: 'O cavalo salta, o rei não respira.', i: 1 },
    { k: 'bot', t: 'Maré a favor', d: 'Você tem uma torre a mais. Vença a Marola.', name: 'Marola', elo: 1350, user: 'w', fen: '1nbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQk - 0 1' },
    { k: 'end', t: 'A regra do quadrado', d: 'Seu rei alcança o peão? Segure o empate.', id: 'square' },
    { k: 'flash', t: 'Relâmpago', d: 'Seis táticas em 150 segundos. Acerte cinco.', th: 'g', n: 6, need: 5, lo: 500, hi: 950, tl: 150 },
    { k: 'pz', t: 'Material de graça', d: 'Cinco peças soltas. Acerte quatro.', th: 's', n: 5, need: 4, lo: 800, hi: 1250 },
    { k: 'boss', t: 'O farol da Marola', d: 'Ela joga sem uma torre e sem um cavalo. Vença de pretas.', name: 'Marola', elo: 1600, user: 'b', fen: K0 + '2BQKBNR w Kkq - 0 1' }] },
  { t: 'Bosque de Outono', th: 'outono', steps: [
    { k: 'pz', t: 'Folhas caindo', d: 'Quatro sacrifícios. Acerte três.', th: 'x', n: 4, need: 3, lo: 900, hi: 1400 },
    { k: 'end', t: 'Rei na sexta', d: 'Com o rei na 6ª fileira, o peão passa.', id: 'k6' },
    { k: 'mates', t: 'A escada', d: 'Duas peças pesadas, um rei na borda.', i: 3 },
    { k: 'bot', t: 'Lenha extra', d: 'Você tem um bispo a mais. Vença o Cedro.', name: 'Cedro', elo: 1600, user: 'b', fen: K0 + 'RN1QKBNR w KQkq - 0 1' },
    { k: 'end', t: 'A oposição', d: 'Ganhe a oposição e depois o final.', id: 'opp' },
    { k: 'flash', t: 'Relâmpago', d: 'Sete mates em 150 segundos. Acerte seis.', th: 'm', n: 7, need: 6, lo: 600, hi: 1050, tl: 150 },
    { k: 'pz', t: 'Ataque ao rei', d: 'Cinco ataques. Acerte quatro.', th: 'k', n: 5, need: 4, lo: 950, hi: 1450 },
    { k: 'boss', t: 'O moinho do Cedro', d: 'Ele joga sem uma torre. Vença de brancas.', name: 'Cedro', elo: 1600, user: 'w', fen: '1nbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQk - 0 1' }] },
  { t: 'Passo da Neve', th: 'neve', steps: [
    { k: 'pz', t: 'Pés frios', d: 'Quatro defesas. Acerte três.', th: 'f', n: 4, need: 3, lo: 1100, hi: 1600 },
    { k: 'end', t: 'Posição de Lucena', d: 'Construa a ponte e promova.', id: 'lucena' },
    { k: 'mates', t: 'Coroa de Anastásia', d: 'Cavalo e torre na coluna da borda.', i: 4 },
    { k: 'bot', t: 'Casaco a mais', d: 'Você tem um cavalo a mais. Vença a Geada.', name: 'Geada', elo: 1900, user: 'w', fen: 'r1bqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    { k: 'end', t: 'Defesa Philidor', d: 'Uma torre na terceira fileira segura tudo.', id: 'philidor' },
    { k: 'flash', t: 'Relâmpago', d: 'Sete táticas em 160 segundos. Acerte seis.', th: 'g', n: 7, need: 6, lo: 700, hi: 1150, tl: 160 },
    { k: 'pz', t: 'O lance silencioso', d: 'Quatro lances calmos. Acerte três.', th: 'q', n: 4, need: 3, lo: 1200, hi: 1750 },
    { k: 'boss', t: 'A torre da Geada', d: 'Ela joga sem um cavalo. Vença de pretas.', name: 'Geada', elo: 1600, user: 'b', fen: K0 + 'R1BQKBNR w KQkq - 0 1' }] },
  { t: 'Vale da Noite', th: 'noite', steps: [
    { k: 'pz', t: 'Primeiras estrelas', d: 'Cinco sacrifícios. Acerte quatro.', th: 'x', n: 5, need: 4, lo: 1300, hi: 1850 },
    { k: 'end', t: 'Dama contra peão', d: 'O peão está a um passo. Pare-o e vença.', id: 'qvp' },
    { k: 'mates', t: 'Coroa de Boden', d: 'Dois bispos cruzam as diagonais.', i: 9 },
    { k: 'bot', t: 'Só um peão', d: 'Partida com o peão f a menos para o Breu. Vença de brancas.', name: 'Breu', elo: 1600, user: 'w', fen: 'rnbqkbnr/ppppp1pp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    { k: 'end', t: 'Defesa Vančura', d: 'O empate mais elegante dos finais de torre.', id: 'vancura' },
    { k: 'flash', t: 'Relâmpago', d: 'Oito mates em 180 segundos. Acerte sete.', th: 'm', n: 8, need: 7, lo: 800, hi: 1300, tl: 180 },
    { k: 'pz', t: 'Cálculo no escuro', d: 'Cinco exercícios difíceis. Acerte três.', th: 'k', n: 5, need: 3, lo: 1600, hi: 2300 },
    { k: 'boss', t: 'O castelo do Breu', d: 'Partida inteira, sem vantagem nenhuma. Vença.', name: 'Breu', elo: 1600, user: 'w', fen: START }] }
];
const HEART_MS = 45 * 60000;
function jrState() {
  const j = store.get('jr', { n: 0, h: 3, t: 0 }); let ch = false;
  while (j.h < 3 && Date.now() - j.t >= HEART_MS) { j.h++; j.t = j.h < 3 ? j.t + HEART_MS : 0; ch = true; } if (ch) store.set('jr', j);
  const n = Math.min(j.n, JRB.length * 8), b = Math.min(JRB.length - 1, Math.floor(n / 8)); return { n, h: j.h, t: j.t, b, s: n - b * 8 };
}
let JSEL = null, JB = null;
function jrResult(n, ok) {
  const st = jrState(), j = store.get('jr', { n: 0, h: 3, t: 0 }); if (n !== st.n) return;
  if (ok) { const boss = n % 8 === 7; j.n = n + 1; store.set('jr', j); JSEL = null; JB = null; act('jr'); coinAdd(boss ? 80 : 20, boss ? 'trilha vencida' : 'fileira ' + (n % 8 + 1) + ' vencida'); if (boss) { store.set('packs', store.get('packs', 0) + 1); setTimeout(() => toast('A torre guardava um pacote. Abra no Perfil'), 2200); } sparkle($('#arPanel')); }
  else { j.h = Math.max(0, st.h - 1); if (!j.t) j.t = Date.now(); store.set('jr', j); toast(j.h ? 'Você perdeu um coração' : 'Sem corações. Um volta a cada 45 minutos'); }
  cloudPrefsPush();
}
function jrPick(s, seed) {
  const R = artRnd('jr' + seed), L = puzList().filter(p => p.th.includes(s.th) && p.r >= s.lo && p.r <= s.hi), out = []; const pool = L.length >= s.n ? L.slice() : puzList().filter(p => p.r >= s.lo && p.r <= s.hi);
  while (out.length < s.n && pool.length) out.push(pool.splice(Math.floor(R() * pool.length), 1)[0]); return out.sort((a, b) => a.r - b.r);
}
function jrGo(n) {
  const st = jrState(); n = n == null ? st.n : n; const s = JRB[Math.floor(n / 8)] && JRB[Math.floor(n / 8)].steps[n % 8]; if (!s) return;
  if (n === st.n && st.h <= 0) { jrHeartsSheet(); return; }
  S.jr = null; const tit = s.t, key = n === st.n ? n : -1;
  if (s.k === 'pz' || s.k === 'flash') { openQueue({ title: tit, sub0: JRB[Math.floor(n / 8)].t + ', fileira ' + (n % 8 + 1), q: jrPick(s, n + ':' + (store.get('jrTry', 0))), jr: key, need: s.need, tl: s.tl || 0 }); store.set('jrTry', store.get('jrTry', 0) + 1); return; }
  if (s.k === 'end') { const e = ENDS.find(x => x.id === s.id); arGo(() => { startLesson(e); S.jr = { n: key, key: 'end:' + e.id }; }); return; }
  if (s.k === 'mates') { const m = MATES[Math.min(s.i, MATES.length - 1)]; arGo(() => { startMate(m); S.jr = { n: key, key: 'mates:' + m.id }; }); return; }
  arGo(() => startBot({ name: s.name, elo: s.elo, user: s.user, fen: s.fen, jr: key, sub: JRB[Math.floor(n / 8)].t + ' · você de ' + SIDE[s.user] }));
}
function jrHeartsSheet() { const st = jrState(), min = Math.max(1, Math.ceil((HEART_MS - (Date.now() - st.t)) / 60000)); sheet('<div class="qend"><span class="jh2">' + hearts(st.h) + '</span><b>' + (st.h ? plN(st.h, 'coração', 'corações') : 'Sem corações') + '</b><span class="muted">' + (st.h >= 3 ? 'Todos cheios. Perder uma fileira custa um.' : 'O próximo volta em ' + min + ' min.') + '</span></div>' + (st.h < 3 ? '<button type="button" class="bigbtn rose" data-buyheart>Encher por ' + coinHtml(30) + '</button>' : '')); }
function renderJornada() {
  const st = jrState(), b = JB != null ? JB : st.b, B = JRB[b], cur = b < st.b ? 8 : b > st.b ? -1 : st.s, all = st.n >= JRB.length * 8; let sel = JSEL != null ? JSEL : cur < 0 ? 0 : Math.min(7, cur);
  const s = B.steps[sel], lock = b > st.b || (b === st.b && sel > st.s), dn = b * 8 + sel < st.n, left = 8 - Math.max(0, cur);
  $('#jrMain').innerHTML = '<div class="jr-bar"><a class="jbtn" href="#inicio" aria-label="Fechar">' + li('x', 22) + '</a><button type="button" class="jr-t" data-jrb><span>Trilha ' + (b + 1) + (cur < 0 ? ', fechada' : left > 0 ? ', ' + plN(left, 'passo', 'passos') : ', vencida') + '</span><b>' + esc(B.t) + li('baixo', 16) + '</b></button><button type="button" class="jhearts" data-jrh aria-label="' + plN(st.h, 'coração', 'corações') + '">' + hearts(st.h) + '</button><button type="button" class="jbtn" data-jrm aria-label="Mais">' + li('pontos', 22) + '</button></div><a class="jchip" href="#loja">' + jchip() + '</a>' +
    '<div class="jr-map" id="jrMap" data-noswipe style="background-image:url(\'' + mapArt(B.th) + '\')"><svg viewBox="0 0 ' + MAPW + ' ' + MAPH + '" class="' + (cur < 0 ? 'dim' : '') + '"><image href="' + mapArt(B.th) + '" width="390" height="860"/>' + mapNodes(B.steps, Math.max(0, cur), sel, true) + '</svg></div>' +
    '<div class="jr-sh"><div class="jr-c">' + (s.k === 'boss' ? ic3('torre', 58) : ic3(MAPIC[s.k], 58)) + '<span><b>Fileira ' + (sel + 1) + ', ' + esc(s.t.charAt(0).toLowerCase() + s.t.slice(1)) + '</b><span>' + esc(s.d) + '</span></span></div><button type="button" class="wbig" data-jrgo="' + (b * 8 + sel) + '"' + (lock ? ' disabled' : '') + '>' + (lock ? 'Vença as fileiras anteriores' : dn ? 'Jogar de novo' : all ? 'Jogar' : 'Jogar a fileira ' + (sel + 1)) + '</button></div>';
  const M = $('#jrMap'), y = MAPPT[sel][1] / MAPH * M.scrollHeight - M.clientHeight * .55; M.scrollTop = Math.max(0, y);
}

/* ---------- loja ---------- */
const SHOP = [
  { id: 'f-rosa', k: 'f', t: 'Romã', p0: 0, g: ['#e07a9c', '#c9506a', '#b0341c'], in: '#fbeff1', ink: '#b2506a' },
  { id: 'f-mar', k: 'f', t: 'Maré alta', r: 'Rara', p0: 220, g: ['#59c7d4', '#2b7fb8', '#163c7a'], in: '#eef6fb', ink: '#2b6f9e' },
  { id: 'f-mata', k: 'f', t: 'Mata fechada', r: 'Comum', p0: 160, g: ['#a7cf5a', '#4f9455', '#1c4b3a'], in: '#f2f8ee', ink: '#3f7d48' },
  { id: 'f-noite', k: 'f', t: 'Meia-noite', r: 'Épica', p0: 420, g: ['#7c6bd6', '#3d2f86', '#140f33'], in: '#f2effc', ink: '#5a49ad' },
  { id: 'f-ouro', k: 'f', t: 'Ouro velho', r: 'Lendária', p0: 700, g: ['#ffe29a', '#d9a13a', '#8a5312'], in: '#fff9e8', ink: '#a8761c' },
  { id: 'f-grafite', k: 'f', t: 'Grafite', r: 'Comum', p0: 160, g: ['#8c929b', '#4b5059', '#1c1f25'], in: '#f2f3f5', ink: '#4b5059' },
  { id: 'h-king', k: 'h', t: 'Rei em retícula', r: 'Rara', p0: 240, p: 'king' }, { id: 'h-queen', k: 'h', t: 'Dama em retícula', r: 'Rara', p0: 240, p: 'queen' }, { id: 'h-rook', k: 'h', t: 'Torre em retícula', r: 'Comum', p0: 140, p: 'rook' }, { id: 'h-bishop', k: 'h', t: 'Bispo em retícula', r: 'Comum', p0: 140, p: 'bishop' }, { id: 'h-pawn', k: 'h', t: 'Peão em retícula', r: 'Comum', p0: 90, p: 'pawn' },
  { id: 'b-outono', k: 'b', b: 'outono', t: 'Outono', r: 'Épica', p0: 300, c: ['#efe0bd', '#c8663a'] }, { id: 'b-ameixa', k: 'b', b: 'ameixa', t: 'Ameixa', r: 'Rara', p0: 220, c: ['#ead9e2', '#7d4361'] }, { id: 'b-musgo', k: 'b', b: 'musgo', t: 'Musgo', r: 'Rara', p0: 220, c: ['#e6e8cf', '#5f7346'] }, { id: 'b-cobre', k: 'b', b: 'cobre', t: 'Cobre', r: 'Épica', p0: 320, c: ['#e9c9a8', '#5b7f78'] }, { id: 'b-bruma', k: 'b', b: 'bruma', t: 'Bruma', r: 'Rara', p0: 220, c: ['#dfe3ea', '#6b7a95'] }, { id: 'b-carvao', k: 'b', b: 'carvao', t: 'Carvão em brasa', r: 'Lendária', p0: 480, c: ['#b9a49a', '#4a2f2b'] },
  { id: 'r-salto', k: 'r', t: 'Salto', r: 'Rara', p0: 260, p: 'knight', a: 'jump', g: ['#2fb58a', '#0f5f55'] }, { id: 'r-vaidade', k: 'r', t: 'Vaidade', r: 'Épica', p0: 380, p: 'queen', a: 'spin', g: ['#e07bb0', '#8c2b63'] }, { id: 'r-brabo', k: 'r', t: 'Brabo', r: 'Épica', p0: 380, p: 'king', a: 'shake', g: ['#f08a4b', '#a52a1e'] }, { id: 'r-sono', k: 'r', t: 'Soneca', r: 'Comum', p0: 180, p: 'bishop', a: 'breathe', g: ['#7aa6e8', '#2c4c96'] }, { id: 'r-marcha', k: 'r', t: 'Marcha', r: 'Comum', p0: 180, p: 'pawn', a: 'walk', g: ['#f2c14e', '#a86a13'] }, { id: 'r-muralha', k: 'r', t: 'Muralha', r: 'Rara', p0: 260, p: 'rook', a: 'breathe', g: ['#9a8cf0', '#4330a0'] }
];
const ITEMK = { f: 'moldura da carteirinha', h: 'arte da carteirinha', b: 'tabuleiro', r: 'retrato que se mexe' }, RC = { Comum: '#9aa3ad', Rara: '#6f9bff', 'Épica': '#e07bb0', 'Lendária': '#f5b23b' };
const portrait = (x, s) => '<span class="av liv" style="width:' + s + 'px;height:' + s + 'px;--a:' + x.g[0] + ';--b:' + x.g[1] + '" aria-hidden="true"><svg class="an-' + x.a + '" viewBox="0 0 24 24" width="' + Math.round(s * .72) + '" height="' + Math.round(s * .72) + '"><path d="' + PIECE[x.p] + '" fill="#fff6e6"/><path d="' + PIECE[x.p] + '" fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".7"/></svg></span>';
const miniBoard = (c, s) => '<svg viewBox="0 0 8 8" width="' + s + '" height="' + s + '" style="border-radius:3%" shape-rendering="crispEdges" aria-hidden="true"><path fill="' + c[0] + '" d="M0 0h8v8H0z"/><path fill="' + c[1] + '" d="' + Array.from({ length: 32 }, (_, i) => 'M' + ((i % 4) * 2 + (Math.floor(i / 4) % 2 ? 0 : 1)) + ' ' + Math.floor(i / 4) + 'h1v1h-1z').join('') + '"/></svg>';
function itemArt(x, s) {
  if (x.k === 'r') return portrait(x, s); if (x.k === 'b') return '<span class="mbw">' + miniBoard(x.c, Math.round(s * .86)) + '</span>';
  if (x.k === 'h') return '<img src="' + halftone(x.p, '#e8a4b4') + '" width="' + s + '" height="' + s + '" alt="">';
  return '<svg viewBox="0 0 34 54" height="' + s + '" aria-hidden="true"><defs><linearGradient id="g' + x.id + '" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="' + x.g[0] + '"/><stop offset=".55" stop-color="' + x.g[1] + '"/><stop offset="1" stop-color="' + x.g[2] + '"/></linearGradient></defs><rect width="34" height="54" rx="4" fill="url(#g' + x.id + ')"/><rect x="2" y="2" width="30" height="44" rx="2.600" fill="' + x.in + '"/><g transform="translate(7 12) scale(.83)" fill="' + x.ink + '" opacity=".75"><path d="' + PIECE.knight + '"/></g></svg>';
}
const shopWeek = () => dayKey(weekStart());
const shopFresh = () => store.get('shopSeen', '') !== shopWeek();
function shopStock() {
  const r = seeded('loja' + shopWeek()), L = SHOP.slice(1).map(x => [x, r()]).sort((a, b) => a[1] - b[1]).map(x => x[0]), dr = seeded('oferta' + dayKey(new Date())), deal = L[Math.floor(dr() * L.length)], bs = L.filter(x => x.k === 'b' && x !== deal), rs = L.filter(x => x.k === 'r' && x !== deal), fs = L.filter(x => (x.k === 'f' || x.k === 'h') && x !== deal);
  return { deal, shelf: fs.slice(0, 4), board: bs[0], por: rs.slice(0, 3) };
}
const price = (x, D) => D && D.id === x.id ? Math.round(x.p0 / 2 / 5) * 5 : x.p0;
let SHTAB = 'buy', SHT = 0;
const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':'); };
const toMid = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d - Date.now(); };
const toWeek = () => { const e = weekStart(); e.setDate(e.getDate() + 7); const h = Math.max(1, Math.round((e - Date.now()) / 36e5)); return h >= 24 ? Math.floor(h / 24) + 'd ' + h % 24 + 'h' : h + 'h'; };
function renderLoja() {
  const el = $('#ljMain'), K = shopStock(), inv = store.get('inv', []), D = K.deal, own = x => inv.includes(x.id), fala = ['Chegou coisa nova. Dá uma olhada!', 'Moeda aqui só se ganha jogando.', 'Sem pressa. Eu só durmo de dia.', 'O que sair hoje volta outra semana.'][new Date().getDate() % 4]; store.set('shopSeen', shopWeek());
  const buy = (x, cls) => own(x) ? '<button type="button" class="tag3 have ' + (cls || '') + '" data-equip="' + x.id + '">' + (isEq(x) ? 'Em uso' : 'Usar') + '</button>' : '<button type="button" class="tag3 ' + (cls || '') + '" data-buy="' + x.id + '">' + coinHtml(price(x, D)) + '</button>';
  let h = '<div class="lj-sc">' + lojaArt() + '<button type="button" class="lj-b" data-back aria-label="Voltar">' + li('volta', 22) + '</button><button type="button" class="lj-c" data-coinhow aria-label="Como ganhar moedas">' + coinHtml(coins()) + li('mais', 18, 2) + '</button><div class="lj-say"><b>CORUJA</b>' + fala + '</div></div><div class="lj-in"><h1 class="fred">Loja da Coruja</h1><p class="lj-s">Estoque novo em <b>' + toWeek() + '</b></p><div class="lj-seg" role="tablist"><button type="button" role="tab" data-sht="buy" aria-selected="' + (SHTAB === 'buy') + '">Comprar</button><button type="button" role="tab" data-sht="sell" aria-selected="' + (SHTAB === 'sell') + '">Vender</button></div>';
  if (SHTAB === 'sell') { const L = inv.map(id => SHOP.find(x => x.id === id)).filter(Boolean); h += L.length ? '<p class="lj-s">A Coruja paga metade do preço de tabela.</p><div class="lj-g">' + L.map(x => '<div class="lj-i">' + itemArt(x, 84) + '<b>' + esc(x.t) + '</b><button type="button" class="tag3" data-sell="' + x.id + '">' + coinHtml(Math.round(x.p0 / 2)) + '</button></div>').join('') + '</div>' : '<div class="lj-e">' + ic3('moeda', 60) + '<b>Nada para vender</b><span>O que você comprar ou tirar de pacotes aparece aqui.</span></div>'; }
  else h += '<div class="lj-2"><section class="deal"><div class="deal-a"><span class="deal-off">−50%</span>' + itemArt(D, 112) + '</div><div class="deal-t"><span>OFERTA DO DIA</span><b class="fred">' + esc(D.t) + '</b><em><i style="color:' + RC[D.r] + '">' + D.r + '</i> ' + ITEMK[D.k] + '</em><div class="deal-p"><s>' + D.p0 + '</s>' + coinHtml(price(D, D)) + '</div><span class="deal-c">' + li('relogio', 16) + '<u id="dealT">' + hms(toMid()) + '</u></span></div>' + (own(D) ? '<button type="button" class="ybtn" data-equip="' + D.id + '">' + (isEq(D) ? 'Em uso' : 'Usar') + '</button>' : '<button type="button" class="ybtn" data-buy="' + D.id + '">Comprar por ' + coinHtml(price(D, D)) + '</button>') + '</section><section><div class="lj-h"><h2 class="fred">Prateleira da semana</h2><span>' + li('relogio', 16) + toWeek() + '</span></div><div class="lj-g">' + K.shelf.map(x => '<div class="lj-i">' + itemArt(x, 84) + '<b>' + esc(x.t) + '</b><em style="color:' + RC[x.r] + '">' + x.r + '</em>' + buy(x) + '</div>').join('') + '</div></section></div><section class="lj-bd"><h2 class="fred">Tabuleiro da semana</h2><p class="lj-s">Um novo toda segunda.</p><div class="bigbd">' + miniBoard(K.board.c, 220) + '<i>PEÃO PASSADO</i></div><b class="fred">' + esc(K.board.t) + '</b><em><i style="color:' + RC[K.board.r] + '">' + K.board.r + '</i></em>' + buy(K.board) + '</section><section class="lj-po"><h2 class="fred">Retratos que se mexem</h2><p class="lj-s">Para o seu avatar no app.</p><div class="pos">' + K.por.map(x => '<div>' + portrait(x, 92) + '</div>').join('') + '</div>' + shelfSvg() + '<div class="pos tags">' + K.por.map((x, i) => '<div class="hang h' + i + '"><button type="button" ' + (own(x) ? 'data-equip="' + x.id + '"' : 'data-buy="' + x.id + '"') + '><b class="fred">' + esc(x.t) + '</b>' + (own(x) ? (isEq(x) ? 'Em uso' : 'Usar') : coinHtml(price(x, D))) + '</button></div>').join('') + '</div></section>';
  el.innerHTML = h + '<p class="lj-f">As moedas só se ganham treinando. Não há compra com dinheiro.</p></div>';
  clearInterval(SHT); SHT = setInterval(() => { const t = $('#dealT'); if (S.view !== 'loja' || !t) { clearInterval(SHT); return; } t.textContent = hms(toMid()); }, 1000);
}
const isEq = x => x.k === 'b' ? store.get('board', 'green') === x.b : EQ()[x.k] === x.id;
function equip(id) { const x = SHOP.find(y => y.id === id); if (!x) return; if (x.k === 'b') { store.set('board', isEq(x) ? 'green' : x.b); applyPrefs(); } else { const e = EQ(); if (e[x.k] === id) delete e[x.k]; else e[x.k] = id; store.set('eq', e); } cloudPrefsPush(); haptic('ok'); const y = scrollY; refreshShell(); scrollTo(0, y); }
function openPack() {
  const n = store.get('packs', 0); if (!n) { sheet('<div class="qend">' + ic3('pacote', 96) + '<b>Nenhum pacote</b><span class="muted">Resolva o exercício do dia três dias seguidos, ou vença uma torre da jornada.</span></div><button type="button" class="bigbtn rose" data-daily>Exercício do dia</button>'); return; }
  store.set('packs', n - 1); const inv = store.get('inv', []), L = SHOP.slice(1).filter(x => !inv.includes(x.id)), w = { Comum: 6, Rara: 4, 'Épica': 2, 'Lendária': 1 }; let x = null;
  if (L.length) { let t = Math.random() * L.reduce((s, y) => s + w[y.r], 0); for (const y of L) { t -= w[y.r]; if (t <= 0) { x = y; break; } } x = x || L[0]; inv.push(x.id); store.set('inv', inv); } const c = x ? 15 : 120; coinAdd(c); haptic('ok');
  sheet('<div class="qend open">' + (x ? itemArt(x, 128) : ic3('moeda', 110)) + '<b>' + (x ? esc(x.t) : c + ' moedas') + '</b><span class="muted">' + (x ? '<i style="color:' + RC[x.r] + ';font-style:normal">' + x.r + '</i> · ' + ITEMK[x.k] + ' · +' + c + ' moedas' : 'Você já tem tudo da loja') + '</span></div>' + (x ? '<button type="button" class="bigbtn rose" data-equip="' + x.id + '" data-closem>Usar agora</button>' : '<button type="button" class="bigbtn rose" data-nop>Fechar</button>')); if (S.view === 'perfil') renderPerfil();
}

/* ---------- mesa: dois jogadores no mesmo aparelho, ou gravador ---------- */
let MB = null, MS = null;
const mesaNew = mode => ({ mode, fens: [START], mv: [], ply: 0, flip: false, auto: mode === 'amigo' && store.get('mesaAuto', false), w: mode === 'amigo' ? 'Brancas' : S.me, b: mode === 'amigo' ? 'Pretas' : 'Adversário', res: '*' });
function renderMesa() {
  const mode = S.arg === 'gravador' ? 'gravador' : 'amigo'; if (!MS || MS.mode !== mode) MS = store.get('mesa:' + mode, null) || mesaNew(mode);
  $('#topT').textContent = mode === 'amigo' ? 'Dois jogadores' : 'Gravador'; if (!MB) MB = new Board($('#msBoard')); mesaDraw(false);
}
const mesaSave = () => store.set('mesa:' + MS.mode, MS);
function mesaDraw(anim) {
  const fen = MS.fens[MS.ply], c = new Chess(fen), m = MS.mv[MS.ply - 1], end = MS.ply === MS.mv.length, marks = {}; if (m) marks.last = [m.from, m.to];
  if (c.inCheck()) { const B = parseBoard(fen), k = B.findIndex(p => p && p.t === 'k' && p.c === c.turn()); if (k >= 0) marks.check = iSq(k); }
  MB.setFlip(MS.auto ? c.turn() === 'b' : MS.flip); MB.setPosition(fen, anim); MB.setMarks(marks);
  const over = c.isGameOver(); if (over && end) MS.res = c.isCheckmate() ? (c.turn() === 'w' ? '0-1' : '1-0') : '1/2-1/2';
  if (over || (MS.res !== '*' && end)) MB.setLive(null); else MB.setLive({ color: c.turn(), dests: () => destsOf(fen), marks, onMove: mesaMove });
  const bar = s => '<button type="button" class="mpl' + (c.turn() === s && !over ? ' on' : '') + '" data-msname="' + s + '"><i class="' + s + '"></i><b>' + esc(MS[s]) + '</b><span>' + (MS.res === '1-0' ? (s === 'w' ? '1' : '0') : MS.res === '0-1' ? (s === 'b' ? '1' : '0') : MS.res === '1/2-1/2' ? '½' : '') + '</span></button>', top = MB.flip ? 'w' : 'b';
  $('#msTop').innerHTML = bar(top); $('#msBot').innerHTML = bar(top === 'w' ? 'b' : 'w');
  $('#msCtl').innerHTML = [['-9999', 'desfaz', 'Início'], ['-1', 'volta', 'Lance anterior'], ['1', 'seta', 'Próximo lance'], ['flip', 'virar', 'Virar'], ['undo', 'lixo', 'Apagar o último lance']].slice(1).map(([a, i, t]) => '<button class="btn" type="button" data-ms="' + a + '" aria-label="' + t + '" title="' + t + '">' + li(i, 22) + '</button>').join('');
  let mv = ''; MS.mv.forEach((x, i) => { if (i % 2 === 0) mv += '<span class="mn2">' + (i / 2 + 1) + '.</span>'; mv += '<button type="button" data-msp="' + (i + 1) + '"' + (MS.ply === i + 1 ? ' aria-current="true"' : '') + '>' + esc(fig(x.san)) + '</button>'; });
  $('#msPanel').innerHTML = '<div class="ms-st"><b>' + (over ? (c.isCheckmate() ? 'Xeque-mate' : 'Empate') : MS.res !== '*' ? 'Partida encerrada' : c.inCheck() ? 'Xeque!' : SIDEC[c.turn()] + ' jogam') + '</b><span class="muted">' + (MS.mv.length ? plN(Math.ceil(MS.mv.length / 2), 'lance', 'lances') : MS.mode === 'amigo' ? 'Passem o aparelho a cada lance' : 'Faça no app cada lance da partida') + '</span></div>' +
    (MS.mode === 'amigo' ? '<button type="button" class="setr sw2" role="switch" aria-checked="' + !!MS.auto + '" data-ms="auto">' + li('virar', 22) + '<span><b>Virar a cada lance</b></span><i class="tgl"></i></button>' : '') + '<div class="ms-mv" data-noswipe>' + (mv || '<span class="muted">Os lances aparecem aqui.</span>') + '</div>' +
    '<div class="seg" role="group" aria-label="Resultado">' + [['1-0', '1–0'], ['1/2-1/2', '½'], ['0-1', '0–1'], ['*', 'Em jogo']].map(([v, t]) => '<button type="button" data-msr="' + v + '" aria-pressed="' + (MS.res === v) + '">' + t + '</button>').join('') + '</div>' +
    '<div class="vxacts">' + (MS.mode === 'gravador' ? '<button class="btn primary" type="button" data-ms="save"' + (MS.mv.length < 2 ? ' disabled' : '') + '>Salvar nas partidas</button>' : '') + '<button class="btn" type="button" data-ms="pgn"' + (MS.mv.length ? '' : ' disabled') + '>Copiar PGN</button><button class="btn" type="button" data-ms="new">Nova partida</button>' + (MS.mode === 'gravador' ? '<button class="btn" type="button" data-ms="paste">Colar PGN</button>' : '') + '<a class="btn" href="#relogio">Relógio</a></div>';
}
function mesaMove(f, t) {
  const c = new Chess(MS.fens[MS.ply]), P = c.get(f), promo = P && P.type === 'p' && (t[1] === '8' || t[1] === '1');
  if (promo) { sheet('<h2>Promover a</h2><div class="promob">' + [['q', 'Dama'], ['r', 'Torre'], ['b', 'Bispo'], ['n', 'Cavalo']].map(([k, n]) => '<button type="button" data-msq="' + f + t + k + '"><i class="pc ' + c.turn() + k + '"></i>' + n + '</button>').join('') + '</div>'); return; }
  mesaPlay(f, t);
}
function mesaPlay(f, t, p) {
  const c = new Chess(MS.fens[MS.ply]); let m; try { m = c.move({ from: f, to: t, promotion: p }); } catch (e) { mesaDraw(false); return; }
  MS.mv = MS.mv.slice(0, MS.ply); MS.fens = MS.fens.slice(0, MS.ply + 1); MS.mv.push({ from: m.from, to: m.to, san: m.san }); MS.fens.push(c.fen()); MS.ply++; haptic(m.captured ? 'cap' : 'move'); mesaSave(); mesaDraw(true);
}
function mesaStep(d) { if (!MS) return; const p = Math.max(0, Math.min(MS.mv.length, MS.ply + d)); if (p !== MS.ply) { MS.ply = p; mesaDraw(true); } }
function mesaPgn() {
  const d = new Date(), z = n => String(n).padStart(2, '0'), H = { Event: MS.mode === 'amigo' ? 'Partida amistosa' : 'Partida presencial', Site: 'Peão Passado', Date: d.getFullYear() + '.' + z(d.getMonth() + 1) + '.' + z(d.getDate()), Round: '-', White: MS.w, Black: MS.b, Result: MS.res, UTCDate: d.getUTCFullYear() + '.' + z(d.getUTCMonth() + 1) + '.' + z(d.getUTCDate()), UTCTime: z(d.getUTCHours()) + ':' + z(d.getUTCMinutes()) + ':' + z(d.getUTCSeconds()) };
  return Object.entries(H).map(([k, v]) => '[' + k + ' "' + String(v).replace(/["\\\]]/g, '') + '"]').join('\n') + '\n\n' + MS.mv.map((m, i) => (i % 2 ? '' : (i / 2 + 1) + '. ') + m.san).join(' ') + ' ' + MS.res + '\n';
}
async function mesaAct(a) {
  if (a === 'flip') { MS.flip = !MB.flip; MS.auto = false; mesaSave(); mesaDraw(false); } else if (a === 'auto') { MS.auto = !MS.auto; store.set('mesaAuto', MS.auto); mesaSave(); mesaDraw(false); }
  else if (a === 'undo') { if (!MS.mv.length) return; MS.mv.pop(); MS.fens.pop(); MS.ply = MS.mv.length; MS.res = '*'; mesaSave(); mesaDraw(true); }
  else if (a === 'new') { if (MS.mv.length && !MS.saved) { sheet('<h2>Começar outra partida?</h2><p class="muted">Os ' + plN(MS.mv.length, 'lance', 'lances') + ' desta partida serão apagados.</p><button type="button" class="bigbtn rose" data-msnew>Começar outra</button><button type="button" class="bigbtn ghost" data-nop>Cancelar</button>'); return; } mesaReset(); }
  else if (a === 'pgn') { try { await navigator.clipboard.writeText(mesaPgn()); toast('PGN copiado'); } catch (e) { sheet('<h2>PGN</h2><textarea class="pgnbox" readonly rows="8">' + esc(mesaPgn()) + '</textarea>'); } }
  else if (a === 'paste') { openSync(); setSrc('pgn'); }
  else if (a === 'save') {
    if (MS.res === '*') { toast('Marque o resultado antes de salvar'); return; } if (MS.w.toLowerCase() !== S.me.toLowerCase() && MS.b.toLowerCase() !== S.me.toLowerCase()) { toast('Um dos jogadores precisa ser ' + S.me); return; }
    const g = pgnToGame(mesaPgn(), S.me); if (!g) { toast('Partida curta demais para salvar'); return; } g.tc = 'classical'; g.ctl = '0'; for (const k of ['res', 'oRes']) if (g[k] === 'resigned') g[k] = 'lost'; /* o gravador não sabe o ritmo nem como a partida terminou */
    const n = importGames([g]); MS.saved = true; mesaSave(); toast(n ? 'Salva nas suas partidas' : 'Essa partida já estava salva'); if (n) openGame(g.id, 0);
  } else mesaStep(+a);
}
function mesaReset() { const o = MS; MS = mesaNew(o.mode); MS.w = o.w; MS.b = o.b; mesaSave(); closeSheet(); mesaDraw(false); }

/* ---------- relógio de xadrez ---------- */
const CK = { cfg: null, t: { w: 0, b: 0 }, n: { w: 0, b: 0 }, run: null, pause: true, at: 0, iv: 0, over: null };
const CKP = [['60+0', '1 min'], ['180+0', '3 min'], ['180+2', '3 + 2'], ['300+0', '5 min'], ['300+3', '5 + 3'], ['600+0', '10 min'], ['900+10', '15 + 10'], ['1800+0', '30 min'], ['5400+30', '90 + 30']];
function clkReset() { const c = CK.cfg = store.get('clk2', '300+0'), [b] = c.split('+').map(Number); CK.t = { w: b * 1000, b: b * 1000 }; CK.n = { w: 0, b: 0 }; CK.run = null; CK.pause = true; CK.over = null; clkWake(false); }
const clkLeft = s => Math.max(0, CK.t[s] - (CK.run === s && !CK.pause ? performance.now() - CK.at : 0));
function renderRelogio() {
  if (!CK.cfg) clkReset();
  const half = s => '<button type="button" class="ckh ' + s + '" data-ck="' + s + '"><span class="ckr"><span class="ckl">' + (s === 'w' ? 'BRANCAS' : 'PRETAS') + '</span><span class="ckt" id="ckT' + s + '"></span><span class="ckm" id="ckM' + s + '"></span></span></button>';
  $('#ckMain').innerHTML = '<div class="clkw">' + half('b') + '<div class="ckbar"><button type="button" data-ckx aria-label="Sair">' + li('x', 24) + '</button><button type="button" class="ckp" data-ckp aria-label="Pausar ou continuar"></button><button type="button" data-cks aria-label="Ajustar o relógio">' + li('sliders', 24) + '</button></div>' + half('w') + '</div>';
  clkPaint(); clearInterval(CK.iv); CK.iv = setInterval(clkTick, 100);
}
function clkPaint() {
  if (S.view !== 'relogio' || !$('#ckTw')) return;
  for (const s of ['w', 'b']) { const ms = clkLeft(s), x = ms < 20000 ? ms : Math.ceil(ms / 1000) * 1000, h = Math.floor(x / 36e5), m = Math.floor(x / 6e4) % 60, se = Math.floor(x / 1000) % 60, z = n => String(n).padStart(2, '0'); $('#ckT' + s).innerHTML = (h ? h + '<i>h</i> ' + z(m) + '<i>m</i>' : z(m) + '<i>m</i> ' + z(se) + (ms < 20000 && ms > 0 ? '<small>,' + Math.floor(ms / 100) % 10 + '</small>' : '') + '<i>s</i>'); $('#ckM' + s).textContent = CK.over === s ? 'TEMPO ESGOTADO' : plN(CK.n[s], 'LANCE', 'LANCES'); const el = $('.ckh.' + s); el.classList.toggle('act', CK.run === s && !CK.pause); el.classList.toggle('low', ms < 20000); el.classList.toggle('over', CK.over === s); }
  const p = $('.ckp'), ic = CK.pause ? 'play' : 'pause'; if (p.dataset.i !== ic) { p.dataset.i = ic; p.innerHTML = li(ic, 30); }
}
function clkTick() { if (S.view !== 'relogio') { clearInterval(CK.iv); clkPause(); return; } if (CK.run && !CK.pause && clkLeft(CK.run) <= 0) { CK.t[CK.run] = 0; CK.over = CK.run; CK.pause = true; sound('cap'); haptic('err'); clkWake(false); } clkPaint(); }
function clkPause() { if (CK.run && !CK.pause) { CK.t[CK.run] = clkLeft(CK.run); CK.pause = true; clkWake(false); } }
function clkResume() { if (CK.over) return; if (!CK.run) CK.run = 'w'; CK.at = performance.now(); CK.pause = false; clkWake(true); }
/* quem toca no próprio lado termina o lance */
function clkTap(s) {
  if (CK.over) return; if (!CK.run) { CK.run = s === 'b' ? 'w' : 'b'; if (s === 'w') CK.n.w++; CK.at = performance.now(); CK.pause = false; clkWake(true); sound('move'); haptic('move'); clkPaint(); return; }
  if (CK.pause) { clkResume(); clkPaint(); return; } if (CK.run !== s) return;
  const inc = +CK.cfg.split('+')[1] * 1000; CK.t[s] = clkLeft(s) + inc; CK.n[s]++; CK.run = other(s); CK.at = performance.now(); sound('move'); haptic('move'); clkPaint();
}
let WAKE = null;
async function clkWake(on) { try { if (on && navigator.wakeLock && !WAKE) WAKE = await navigator.wakeLock.request('screen'); else if (!on && WAKE) { const w = WAKE; WAKE = null; await w.release(); } } catch (e) { WAKE = null; } }
function clkSheet() { const c = CK.cfg, [b, i] = c.split('+').map(Number); sheet('<h2>Relógio</h2><div class="ckps">' + CKP.map(([v, t]) => '<button type="button" data-ckset="' + v + '" aria-pressed="' + (c === v) + '">' + t + '</button>').join('') + '</div><h3>Personalizado</h3><div class="ckc"><label>Minutos<input type="number" id="ckMin" min="1" max="300" value="' + Math.round(b / 60) + '"></label><label>Segundos por lance<input type="number" id="ckInc" min="0" max="180" value="' + i + '"></label></div><button type="button" class="bigbtn rose" data-ckok>Usar e zerar</button>'); }

/* ---------- toques desta parte; devolve true quando tratou ---------- */
function shellPlay(t, q) {
  let m;
  if ((m = q('[data-jn]'))) { JSEL = +m.dataset.jn; const y = $('#jrMap').scrollTop; renderJornada(); $('#jrMap').scrollTop = y; return true; }
  if ((m = q('[data-jrgo]'))) { jrGo(m.dataset.jrgo === '' ? null : +m.dataset.jrgo); return true; }
  if (q('[data-jrh]')) { jrHeartsSheet(); return true; }
  if (q('[data-buyheart]')) { if (!coinSpend(30)) { toast('Moedas insuficientes'); return true; } const j = store.get('jr', { n: 0, h: 3, t: 0 }); j.h = 3; j.t = 0; store.set('jr', j); closeSheet(); refreshShell(); return true; }
  if (q('[data-jrb]') || q('[data-jrm]')) { const st = jrState(); sheet('<h2>Trilhas</h2>' + JRB.map((B, i) => optRow('data-jrset="' + i + '"', esc(B.t), i < st.b || st.n >= 40 ? 'Vencida' : i === st.b ? st.s + ' de 8 fileiras' : 'Vença a anterior para abrir', (JB != null ? JB : st.b) === i, '<img class="jth" src="' + mapArt(B.th) + '" alt="">')).join('')); return true; }
  if ((m = q('[data-jrset]'))) { JB = +m.dataset.jrset; JSEL = null; closeSheet(); renderJornada(); return true; }
  if ((m = q('[data-sht]'))) { SHTAB = m.dataset.sht; const y = scrollY; renderLoja(); scrollTo(0, y); return true; }
  if ((m = q('[data-buy]'))) { const x = SHOP.find(y => y.id === m.dataset.buy), p = price(x, shopStock().deal), have = coins(); sheet('<div class="qend">' + itemArt(x, 120) + '<b>' + esc(x.t) + '</b><span class="muted"><i style="color:' + RC[x.r] + ';font-style:normal">' + x.r + '</i> · ' + ITEMK[x.k] + '</span></div>' + (have >= p ? '<button type="button" class="bigbtn rose" data-buyok="' + x.id + '">Comprar por ' + coinHtml(p) + '</button>' : '<p class="muted" style="text-align:center">Faltam ' + plN(p - have, 'moeda', 'moedas') + '.</p><button type="button" class="bigbtn rose" data-go="jornada">Ganhar na jornada</button>')); return true; }
  if ((m = q('[data-buyok]'))) { const x = SHOP.find(y => y.id === m.dataset.buyok), inv = store.get('inv', []); if (inv.includes(x.id)) { closeSheet(); return true; } if (!coinSpend(price(x, shopStock().deal))) { toast('Moedas insuficientes'); return true; } inv.push(x.id); store.set('inv', inv); cloudPrefsPush(); closeSheet(); toast(x.t + ' é seu'); const y = scrollY; refreshShell(); scrollTo(0, y); return true; }
  if ((m = q('[data-sell]'))) { const x = SHOP.find(y => y.id === m.dataset.sell); sheet('<h2>Vender ' + esc(x.t) + '?</h2><p class="muted">Ele sai do seu inventário.</p><button type="button" class="bigbtn rose" data-sellok="' + x.id + '">Vender por ' + coinHtml(Math.round(x.p0 / 2)) + '</button><button type="button" class="bigbtn ghost" data-nop>Cancelar</button>'); return true; }
  if ((m = q('[data-sellok]'))) { const x = SHOP.find(y => y.id === m.dataset.sellok), inv = store.get('inv', []), i = inv.indexOf(x.id); closeSheet(); if (i < 0) return true; inv.splice(i, 1); store.set('inv', inv); if (isEq(x)) { if (x.k === 'b') { store.set('board', 'green'); applyPrefs(); } else { const e = EQ(); delete e[x.k]; store.set('eq', e); } } coinAdd(Math.round(x.p0 / 2), 'venda'); renderLoja(); return true; }
  if ((m = q('[data-equip]'))) { if (m.hasAttribute('data-closem')) closeSheet(); equip(m.dataset.equip); return true; }
  if (q('[data-pack]')) { openPack(); return true; }
  if (q('[data-coinhow]')) { sheet('<h2>Como ganhar moedas</h2>' + [['bandeira', 'Vencer uma fileira da jornada', '20 moedas'], ['torre', 'Vencer a torre no fim da trilha', '80 moedas e um pacote'], ['pergaminho', 'Exercício do dia', '10 moedas; três dias seguidos rendem um pacote'], ['pacote', 'Abrir um pacote', '15 moedas e um item novo']].map(x => '<div class="mopt st"><span class="mopt-i">' + ic3(x[0], 38) + '</span><span class="mopt-t"><b>' + x[1] + '</b><span>' + x[2] + '</span></span></div>').join('')); return true; }
  if ((m = q('[data-ms]'))) { mesaAct(m.dataset.ms); return true; }
  if ((m = q('[data-msp]'))) { MS.ply = +m.dataset.msp; mesaDraw(true); return true; }
  if ((m = q('[data-msr]'))) { MS.res = m.dataset.msr; mesaSave(); mesaDraw(false); return true; }
  if ((m = q('[data-msq]'))) { const u = m.dataset.msq; closeSheet(); mesaPlay(u.slice(0, 2), u.slice(2, 4), u[4]); return true; }
  if (q('[data-msnew]')) { mesaReset(); return true; }
  if ((m = q('[data-msname]'))) { const s = m.dataset.msname; sheet('<h2>Quem joga de ' + SIDE[s] + '?</h2><label class="spill sm"><input id="msNm" maxlength="30" value="' + esc(MS[s]) + '" aria-label="Nome"></label><button type="button" class="bigbtn rose" data-msnm="' + s + '">Salvar</button>' + (MS.mode === 'gravador' ? '<button type="button" class="bigbtn ghost" data-msswap>Trocar as cores</button>' : '')); $('#msNm').select(); return true; }
  if ((m = q('[data-msnm]'))) { const v = $('#msNm').value.trim(); if (v) MS[m.dataset.msnm] = v; mesaSave(); closeSheet(); mesaDraw(false); return true; }
  if (q('[data-msswap]')) { const w = MS.w; MS.w = MS.b; MS.b = w; mesaSave(); closeSheet(); mesaDraw(false); return true; }
  if ((m = q('[data-ck]'))) { clkTap(m.dataset.ck); return true; }
  if (q('[data-ckp]')) { if (CK.pause) clkResume(); else clkPause(); clkPaint(); return true; }
  if (q('[data-ckx]')) { clkPause(); goBack(); return true; }
  if (q('[data-cks]')) { clkPause(); clkPaint(); clkSheet(); return true; }
  if ((m = q('[data-ckset]'))) { store.set('clk2', m.dataset.ckset); clkReset(); closeSheet(); clkPaint(); return true; }
  if (q('[data-ckok]')) { const b = Math.max(1, Math.min(300, +$('#ckMin').value || 5)), i = Math.max(0, Math.min(180, +$('#ckInc').value || 0)); store.set('clk2', b * 60 + '+' + i); clkReset(); closeSheet(); clkPaint(); return true; }
  return false;
}
document.addEventListener('keydown', e => { const n = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-jn]'); if (n) { e.preventDefault(); JSEL = +n.dataset.jn; renderJornada(); } });

/* ---------- progresso novo na sincronização entre aparelhos ---------- */
const SHELL_KEYS = ['colMine', 'colRate', 'jr', 'coins', 'inv', 'packs', 'eq', 'dpzOk', 'colOk'];
function shellSnap() { const o = {}; for (const k of SHELL_KEYS) { const v = store.get(k, null); if (v != null) o[k] = v; } return o; }
function shellMerge(p) {
  if (!p) return; const u = k => { if (Array.isArray(p[k])) { const L = store.get(k, []); for (const x of p[k]) if (!L.includes(x)) L.push(x); store.set(k, L); } };
  u('colMine'); u('inv'); if (p.colOk) store.set('colOk', Object.assign({}, p.colOk, store.get('colOk', {}))); if (p.dpzOk) store.set('dpzOk', Object.assign({}, p.dpzOk, store.get('dpzOk', {})));
  if (p.colRate) { const R = store.get('colRate', {}); for (const k in p.colRate) if (!R[k] || (p.colRate[k].t || 0) > (R[k].t || 0)) R[k] = p.colRate[k]; store.set('colRate', R); }
  if (p.jr) { const j = store.get('jr', { n: 0, h: 3, t: 0 }); if ((p.jr.n || 0) > j.n) store.set('jr', p.jr); }
  if (p.coins) { const c = store.get('coins', { t: 0, s: 0 }); store.set('coins', { t: Math.max(c.t || 0, p.coins.t || 0), s: Math.max(c.s || 0, p.coins.s || 0) }); }
  if (p.packs != null && store.get('packs', null) == null) store.set('packs', p.packs); if (p.eq && !Object.keys(store.get('eq', {})).length) store.set('eq', p.eq);
}
