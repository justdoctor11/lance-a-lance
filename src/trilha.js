/* ============================================================
   Jornada, loja, mesa (dois jogadores e gravador) e relógio
   ============================================================ */

/* ---------- jornada: passos escritos à mão, um grupo por capítulo ---------- */
const K0 = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/';
const JRB = [
  { t: 'Campo dos Peões', th: 'campina', steps: [
    { k: 'pz', t: 'Aquecimento', d: 'Três táticas simples. Acerte duas de primeira.', th: 's', n: 3, need: 2, lo: 400, hi: 800 },
    { k: 'end', t: 'A escada do rei', d: 'Dê mate com dama e rei.', id: 'qmate' },
    { k: 'pz', t: 'Barraca dos garfos', d: 'Quatro garfos. Acerte três de primeira.', th: 'g', n: 4, need: 3, lo: 500, hi: 950 },
    { k: 'mates', t: 'Coroa no corredor', d: 'Um lance e acabou: o mate do corredor.', i: 0 },
    { k: 'bot', t: 'Termine o serviço', d: 'Você joga de pretas com um cavalo a mais. Vença o Woody.', name: 'Woody', elo: 1350, user: 'b', fen: K0 + 'R1BQKBNR w KQkq - 0 1' },
    { k: 'flash', t: 'Relâmpago', d: 'Seis mates fáceis em 120 segundos. Acerte cinco.', th: 'm', n: 6, need: 5, lo: 400, hi: 800, tl: 120 },
    { k: 'pz', t: 'Peça presa', d: 'Quatro cravadas. Acerte três de primeira.', th: 'c', n: 4, need: 3, lo: 550, hi: 1050 },
    { k: 'boss', t: 'A torre do Woody', d: 'Ele joga sem a dama, mas não desiste. Vença de brancas.', name: 'Woody', elo: 1350, user: 'w', fen: 'rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' }] },
  { t: 'Praia das Torres', th: 'praia', steps: [
    { k: 'pz', t: 'Pegadas na areia', d: 'Quatro ataques descobertos. Acerte três.', th: 'd', n: 4, need: 3, lo: 700, hi: 1150 },
    { k: 'end', t: 'A parede', d: 'Mate com torre e rei.', id: 'rmate' },
    { k: 'mates', t: 'Coroa abafada', d: 'O cavalo salta, o rei não respira.', i: 1 },
    { k: 'bot', t: 'Maré a favor', d: 'Você tem uma torre a mais. Vença a Spark.', name: 'Spark', elo: 1350, user: 'w', fen: '1nbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQk - 0 1' },
    { k: 'end', t: 'A regra do quadrado', d: 'Seu rei alcança o peão? Segure o empate.', id: 'square' },
    { k: 'flash', t: 'Relâmpago', d: 'Seis táticas em 150 segundos. Acerte cinco.', th: 'g', n: 6, need: 5, lo: 500, hi: 950, tl: 150 },
    { k: 'pz', t: 'Material de graça', d: 'Cinco peças soltas. Acerte quatro.', th: 's', n: 5, need: 4, lo: 800, hi: 1250 },
    { k: 'boss', t: 'O farol da Spark', d: 'Ela joga sem uma torre e sem um cavalo. Vença de pretas.', name: 'Spark', elo: 1600, user: 'b', fen: K0 + '2BQKBNR w Kkq - 0 1' }] },
  { t: 'Bosque de Outono', th: 'outono', steps: [
    { k: 'pz', t: 'Folhas caindo', d: 'Quatro sacrifícios. Acerte três.', th: 'x', n: 4, need: 3, lo: 900, hi: 1400 },
    { k: 'end', t: 'Rei na sexta', d: 'Com o rei na 6ª fileira, o peão passa.', id: 'k6' },
    { k: 'mates', t: 'A escada', d: 'Duas peças pesadas, um rei na borda.', i: 3 },
    { k: 'bot', t: 'Lenha extra', d: 'Você tem um bispo a mais. Vença a Echo.', name: 'Echo', elo: 1600, user: 'b', fen: K0 + 'RN1QKBNR w KQkq - 0 1' },
    { k: 'end', t: 'A oposição', d: 'Ganhe a oposição e depois o final.', id: 'opp' },
    { k: 'flash', t: 'Relâmpago', d: 'Sete mates em 150 segundos. Acerte seis.', th: 'm', n: 7, need: 6, lo: 600, hi: 1050, tl: 150 },
    { k: 'pz', t: 'Ataque ao rei', d: 'Cinco ataques. Acerte quatro.', th: 'k', n: 5, need: 4, lo: 950, hi: 1450 },
    { k: 'boss', t: 'O moinho da Echo', d: 'Ela joga sem uma torre. Vença de brancas.', name: 'Echo', elo: 1600, user: 'w', fen: '1nbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQk - 0 1' }] },
  { t: 'Passo da Neve', th: 'neve', steps: [
    { k: 'pz', t: 'Pés frios', d: 'Quatro defesas. Acerte três.', th: 'f', n: 4, need: 3, lo: 1100, hi: 1600 },
    { k: 'end', t: 'Posição de Lucena', d: 'Construa a ponte e promova.', id: 'lucena' },
    { k: 'mates', t: 'Coroa de Anastásia', d: 'Cavalo e torre na coluna da borda.', i: 4 },
    { k: 'bot', t: 'Casaco a mais', d: 'Você tem um cavalo a mais. Vença o Frost.', name: 'Frost', elo: 1900, user: 'w', fen: 'r1bqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    { k: 'end', t: 'Defesa Philidor', d: 'Uma torre na terceira fileira segura tudo.', id: 'philidor' },
    { k: 'flash', t: 'Relâmpago', d: 'Sete táticas em 160 segundos. Acerte seis.', th: 'g', n: 7, need: 6, lo: 700, hi: 1150, tl: 160 },
    { k: 'pz', t: 'O lance silencioso', d: 'Quatro lances calmos. Acerte três.', th: 'q', n: 4, need: 3, lo: 1200, hi: 1750 },
    { k: 'boss', t: 'A torre do Frost', d: 'Ele joga sem um cavalo. Vença de pretas.', name: 'Frost', elo: 1600, user: 'b', fen: K0 + 'R1BQKBNR w KQkq - 0 1' }] },
  { t: 'Vale da Noite', th: 'noite', steps: [
    { k: 'pz', t: 'Primeiras estrelas', d: 'Cinco sacrifícios. Acerte quatro.', th: 'x', n: 5, need: 4, lo: 1300, hi: 1850 },
    { k: 'end', t: 'Dama contra peão', d: 'O peão está a um passo. Pare-o e vença.', id: 'qvp' },
    { k: 'mates', t: 'Coroa de Boden', d: 'Dois bispos cruzam as diagonais.', i: 9 },
    { k: 'bot', t: 'Só um peão', d: 'Partida com o peão f a menos para a Nyx. Vença de brancas.', name: 'Nyx', elo: 1600, user: 'w', fen: 'rnbqkbnr/ppppp1pp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' },
    { k: 'end', t: 'Defesa Vančura', d: 'O empate mais elegante dos finais de torre.', id: 'vancura' },
    { k: 'flash', t: 'Relâmpago', d: 'Oito mates em 180 segundos. Acerte sete.', th: 'm', n: 8, need: 7, lo: 800, hi: 1300, tl: 180 },
    { k: 'pz', t: 'Cálculo no escuro', d: 'Cinco exercícios difíceis. Acerte três.', th: 'k', n: 5, need: 3, lo: 1600, hi: 2300 },
    { k: 'boss', t: 'O castelo da Nyx', d: 'Partida inteira, sem vantagem nenhuma. Vença.', name: 'Nyx', elo: 1600, user: 'w', fen: START }] }
];
/* 24 terras em 6 capítulos. Cada terra vai da 3ª à 8ª fileira: cinco pedras e a torre. */
const RDT = ['Campina Musgosa', 'Colinas em Brasa', 'Brejo do Moinho', 'Bosque das Lanternas', 'Cânion de Cobre', 'Praia da Maré Baixa', 'Planície de Sal', 'Serra do Trovão', 'Lago de Vidro', 'Dunas de Âmbar', 'Charneca da Névoa', 'Ponte de Ferro', 'Trilha das Amoras', 'Campo das Estrelas', 'Passo da Neve', 'Vale das Cinzas', 'Costa dos Corais', 'Estepe do Vento', 'Morro do Corvo', 'Campos de Mel', 'Mercado da Noite', 'Ruínas Submersas', 'Porto da Lua', 'Jardim do Sage'];
const RDHOST = [['Woody', 'o'], ['Spark', 'a'], ['Echo', 'a'], ['Frost', 'o'], ['Nyx', 'a'], ['Sage', 'o']];
const RDTH = {
  m: [['Um lance e fim', 'Ache o mate.'], ['O rei sem saída', 'Feche a rede em volta do rei.'], ['Xeque final', 'Termine a partida aqui.'], ['Sem respirar', 'Mate, e sem dar chance.']],
  s: [['Peça solta', 'Alguém ficou sem defesa.'], ['De graça', 'Leve o que está sobrando.'], ['Bolso furado', 'Uma peça caiu no caminho.']],
  g: [['Garfo', 'Ataque dois de uma vez.'], ['Dois alvos', 'Uma peça, duas ameaças.'], ['Pulo duplo', 'Um lance, dois problemas para o rival.']],
  c: [['Cravada', 'Quem está na frente não pode sair.'], ['Na mesma linha', 'Procure a fila de peças.'], ['O espeto', 'O valioso sai, o de trás fica.']],
  d: [['Descoberto', 'Mova uma peça e revele outra.'], ['Cortina', 'O ataque está escondido.'], ['Duplo ataque', 'Duas peças falam ao mesmo tempo.']],
  x: [['Sacrifício', 'Dê para receber.'], ['O desvio', 'Tire o defensor do lugar.'], ['Vale a pena', 'O material volta com juros.']],
  k: [['Ataque ao rei', 'O rei está exposto. Aproveite.'], ['Portão aberto', 'As linhas apontam para o rei.'], ['Caça', 'Leve o rei para o lado errado.']],
  f: [['Segure firme', 'Só um lance defende tudo.'], ['Escudo', 'Ache a defesa antes do ataque.'], ['Calma', 'A ameaça tem resposta.']],
  q: [['Lance silencioso', 'Sem xeque e sem captura.'], ['Passo leve', 'O melhor lance não faz barulho.'], ['Sutileza', 'Melhore uma peça e a posição cai.']]
};
/* vantagem que o adversário dá, da maior para a menor */
const RDGIFT = [['qr', 'sem a dama e sem uma torre'], ['q', 'sem a dama'], ['rn', 'sem uma torre e sem um cavalo'], ['r', 'sem uma torre'], ['n', 'sem um cavalo'], ['f', 'sem o peão da coluna f'], ['', 'com tudo: partida inteira, sem vantagem']];
function rdFen(user, g) {
  const r = [...'rnbqkbnr'], cut = { q: 3, r: 0, n: 1 }; for (const c of g) if (cut[c] != null) r[cut[c]] = '1';
  const row = r.join('').replace('11', '2'), pw = g === 'f' ? 'ppppp1pp' : 'pppppppp', no = g.includes('r');
  return user === 'w' ? row + '/' + pw + '/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ' + (no ? 'k' : 'kq') + ' - 0 1' : 'rnbqkbnr/pppppppp/8/8/8/8/' + pw.toUpperCase() + '/' + row.toUpperCase() + ' w ' + (no ? 'K' : 'KQ') + 'kq - 0 1';
}
const RDX = [
  [{ k: 'mates', t: 'O mate do pastor', d: 'Todo mundo cai uma vez. Hoje é você quem dá.', i: 6 }, { k: 'mates', t: 'O mate do beijo', d: 'A dama encosta, o rei dela protege.', i: 2 }],
  [{ k: 'end', t: 'Oposição para defender', d: 'Segure o empate com o rei na frente.', id: 'oppd' }, { k: 'mates', t: 'O mate de Damiano', d: 'Um peão avançado abre a porta.', i: 8 }],
  [{ k: 'end', t: 'Ruptura de peões', d: 'Três contra três, e um deles passa.', id: 'brk' }, { k: 'mates', t: 'O mate da dragona', d: 'As próprias torres prendem o rei.', i: 7 }],
  [{ k: 'end', t: 'O canto salva', d: 'Peão de torre: chegue ao canto e empate.', id: 'rookpawn' }, { k: 'mates', t: 'O mate árabe', d: 'Torre e cavalo, lado a lado.', i: 5 }],
  [{ k: 'end', t: 'Peão afastado', d: 'Use o peão longe para distrair o rei.', id: 'outside' }, { k: 'end', t: 'O bispo errado', d: 'A casa do canto não é da cor dele. Empate.', id: 'wrongb' }]
];
const RDSAGE = [
  { k: 'end', t: 'Casas-chave', d: 'O rei chega primeiro, o peão vem depois.', id: 'keysq' }, { k: 'end', t: 'Fora do quadrado', d: 'O rei não alcança. Corra.', id: 'runsq' }, { k: 'end', t: 'Defenda as casas-chave', d: 'Agora é você quem segura.', id: 'keysqd' },
  { k: 'bot', t: 'Chá com vantagem', d: 'Você tem um cavalo a mais. Vença o Sage.', g: 4 }, { k: 'end', t: 'Dois bispos', d: 'O par de bispos leva o rei ao canto.', id: 'bb' }, { k: 'end', t: 'Cores opostas', d: 'Um peão a menos e mesmo assim empate.', id: 'ocb' }, { k: 'end', t: 'Bispo e cavalo', d: 'O mate mais difícil dos básicos.', id: 'kbn' },
  { k: 'flash', t: 'Relâmpago', d: 'Oito táticas em 170 segundos. Acerte sete.', th: 'g', n: 8, need: 7, lo: 900, hi: 1400, tl: 170 }, { k: 'pz', t: 'Cálculo longo', d: 'Três exercícios difíceis. Acerte dois.', th: 'x', n: 3, need: 2, lo: 1900, hi: 2600 }];
/* o tipo de cada pedra, na ordem em que o WhitePawn as pintou: c charada, t trio, f final */
const RDPAT = 'ccftc ctcfc cfctf cctfc ctcfc cctfc ccftc cfctf cctfc ccftc cfctf ctcfc cfctf ctcfc cctfc ccftc cfctf ccftc ctcfc cctfc ctcfc cctfc cfctf ctcfc'.split(' ');
const RDL = (() => {
  const TH = ['msg', 'mgds', 'mxkd', 'gfqcm', 'xkqdm', 'xqfkm'], LO = [400, 650, 850, 1050, 1250, 1500], HI = [900, 1150, 1450, 1750, 2050, 2400], KEEP = [[0, 0, 1], [1, 1, 2], [2, 2, 3], [3, 3, 4], [4, 4, 5], [4, 5, 6]], FIN = ['Termine o serviço', 'Só falta ganhar', 'Não deixe escapar', 'Feche a conta', 'Vantagem na mão'], used = {}, out = []; let fn = 0;
  const type = s => s.k === 'bot' ? 'f' : s.k === 'flash' || s.n > 1 ? 't' : 'c';
  for (let c = 0; c < 6; c++) {
    const own = c < 5 ? JRB[c].steps : [], src = c < 5 ? own.slice(0, 7).concat(RDX[c]) : RDSAGE, at = {}, [host, art] = RDHOST[c], who = art.toUpperCase() + ' ' + host + ' joga '; let z = 0;
    /* os passos escritos à mão se espalham pelas pedras do mesmo tipo */
    for (const ty of 'ctf') { const free = []; for (let f = 0; f < 20; f++) if (RDPAT[c * 4 + Math.floor(f / 5)][f % 5] === ty) free.push(f); const L = src.filter(s => type(s) === ty); L.forEach((s, i) => { at[free[Math.min(free.length - 1, Math.floor((i + .5) * free.length / L.length))]] = s; }); }
    for (let l = 0; l < 4; l++) {
      const b = c * 4 + l, steps = [];
      for (let i = 0; i < 5; i++) {
        const f = l * 5 + i, ty = RDPAT[b][i], lo = Math.round(LO[c] + (HI[c] - 300 - LO[c]) * f / 19), user = (b + i) % 2 ? 'b' : 'w'; let s = at[f];
        if (s && s.g != null) s = { k: 'bot', t: s.t, d: s.d, name: host, elo: 1600, user, fen: rdFen(user, RDGIFT[s.g][0]) };
        else if (!s && ty === 'f') { const g = Math.max(0, KEEP[c][Math.min(2, l)] - 1); s = { k: 'bot', t: FIN[fn++ % FIN.length], d: who + RDGIFT[g][1] + '. Vença de ' + SIDE[user] + '.', name: host, elo: c < 2 ? 1350 : 1600, user, fen: rdFen(user, RDGIFT[g][0]) }; }
        else if (!s) { const th = TH[c][z++ % TH[c].length], k = used[th] = (used[th] || 0) + 1, T = RDTH[th][(k - 1) % RDTH[th].length], tri = ty === 't'; s = { k: 'pz', t: T[0], d: tri ? T[1] + ' São três: acerte dois de primeira.' : T[1], th, n: tri ? 3 : 1, need: tri ? 2 : 1, lo, hi: lo + 300 }; }
        steps.push(s);
      }
      if (l === 3 && c < 5) steps.push(Object.assign({}, own[7], { t: 'A torre d' + art + ' ' + host }));
      else { const g = l === 3 ? 6 : KEEP[c][l], user = b % 2 ? 'b' : 'w'; steps.push({ k: 'boss', t: 'A torre d' + art + ' ' + host, d: (l === 3 ? 'A última torre. ' : '') + who + RDGIFT[g][1] + '. Vença de ' + SIDE[user] + '.', name: host, elo: c < 2 ? 1350 : l === 3 ? 1900 : 1600, user, fen: rdFen(user, RDGIFT[g][0]) }); }
      out.push({ t: RDT[b], host, steps });
    }
  }
  return out;
})();
const RDEND = RDL.length * 6, HEART_MS = 45 * 60000;
/* a jornada antiga tinha 5 trilhas de 8 fileiras; cada uma virou um capítulo de 4 terras */
const jrConv = o => { const n = Math.min(40, o.n || 0); return Object.assign({}, o, { n: Math.floor(n / 8) * 24 + (n % 8) * 3 }); };
function jrGet() { let j = store.get('road', null); if (!j) { const o = store.get('jr', null); if (!o) return { n: 0, h: 3, t: 0 }; j = jrConv(o); store.set('road', j); } return j; }
function jrState() {
  const j = jrGet(); let ch = false;
  while (j.h < 3 && Date.now() - j.t >= HEART_MS) { j.h++; j.t = j.h < 3 ? j.t + HEART_MS : 0; ch = true; } if (ch) store.set('road', j);
  const n = Math.min(j.n, RDEND), b = Math.min(RDL.length - 1, Math.floor(n / 6)); return { n, h: j.h, t: j.t, b, s: n - b * 6 };
}
let JSEL = null, JSEEN = null;
function jrResult(n, ok) {
  const st = jrState(), j = jrGet(); if (n !== st.n) return;
  if (ok) {
    const keep = n % 6 === 5, chap = n % 24 === 23; JSEEN = n; j.n = n + 1; store.set('road', j); act('jr'); coinAdd(chap ? 100 : keep ? 30 : 10, chap ? 'capítulo vencido' : keep ? 'terra conquistada' : 'fileira ' + (n % 6 + 3) + ' vencida');
    if (chap) { store.set('packs', store.get('packs', 0) + 1); setTimeout(() => toast('A torre guardava um pacote e uma peça de coleção'), 2200); roadGrant(true); } sparkle($('#arPanel'));
  } else { j.h = Math.max(0, st.h - 1); if (!j.t) j.t = Date.now(); store.set('road', j); toast(j.h ? 'Você perdeu um coração' : 'Sem corações. Um volta a cada 45 minutos'); }
  cloudPrefsPush();
}
function jrPick(s, seed) {
  const R = artRnd('jr' + seed), L = puzList().filter(p => p.th.includes(s.th) && p.r >= s.lo && p.r <= s.hi), out = []; const pool = L.length >= s.n ? L.slice() : puzList().filter(p => p.r >= s.lo && p.r <= s.hi);
  while (out.length < s.n && pool.length) out.push(pool.splice(Math.floor(R() * pool.length), 1)[0]); return out.sort((a, b) => a.r - b.r);
}
function jrGo(n) {
  const st = jrState(); n = n == null ? st.n : n; const B = RDL[Math.floor(n / 6)], s = B && B.steps[n % 6]; if (!s) return;
  if (n === st.n && st.h <= 0) { jrHeartsSheet(); return; }
  S.jr = null; const tit = s.t, key = n === st.n ? n : -1;
  if (s.k === 'pz' || s.k === 'flash') { openQueue({ title: tit, sub0: B.t + ', fileira ' + (n % 6 + 3), q: jrPick(s, n + ':' + (store.get('jrTry', 0))), jr: key, need: s.need, tl: s.tl || 0 }); store.set('jrTry', store.get('jrTry', 0) + 1); return; }
  if (s.k === 'end') { const e = ENDS.find(x => x.id === s.id); arGo(() => { startLesson(e); S.jr = { n: key, key: 'end:' + e.id }; }); return; }
  if (s.k === 'mates') { const m = MATES[Math.min(s.i, MATES.length - 1)]; arGo(() => { startMate(m); S.jr = { n: key, key: 'mates:' + m.id }; }); return; }
  arGo(() => startBot({ name: s.name, elo: s.elo, user: s.user, fen: s.fen, jr: key, sub: B.t + ' · você de ' + SIDE[s.user] }));
}
function jrHeartsSheet() { const st = jrState(), min = Math.max(1, Math.ceil((HEART_MS - (Date.now() - st.t)) / 60000)); sheet('<div class="qend"><span class="jh2">' + hearts(st.h) + '</span><b>' + (st.h ? plN(st.h, 'coração', 'corações') : 'Sem corações') + '</b><span class="muted">' + (st.h >= 3 ? 'Todos cheios. Perder uma fileira custa um.' : 'O próximo volta em ' + min + ' min.') + '</span></div>' + (st.h < 3 ? '<button type="button" class="bigbtn rose" data-buyheart>Encher por ' + coinHtml(30) + '</button>' : '')); }
const jrCur = (st, b) => b < st.b ? 6 : b > st.b ? -1 : st.s;
/* só as terras perto da tela ficam montadas */
function roadPaint(force) {
  const M = $('#jrMap'), R = M && M.firstElementChild; if (!R || !R.clientWidth) return; const st = jrState(), k = R.clientWidth / RDW, a = M.scrollTop / k, z = (M.scrollTop + M.clientHeight) / k, want = {};
  for (let b = 0; b < RDN; b++) if (rdTop(b) + RDH > a - 700 && rdTop(b) - 360 < z + 700) want[b] = 1;
  for (const g of $$('[data-rd]', R)) if (!want[g.dataset.rd] || (force && !g.classList.contains('rdg'))) g.remove(); else if (!force) want[g.dataset.rd] = 2; else want[g.dataset.rd] = 3;
  for (const b0 in want) {
    if (want[b0] === 2) continue; const b = +b0, cur = jrCur(st, b), s = Math.floor(JSEL / 6) === b ? JSEL % 6 : -1, pc = y => (y / RDALL * 100).toFixed(4) + '%', box = ' data-rd="' + b + '" viewBox="0 0 864 1296" style="top:' + pc(rdTop(b)), top = b === RDN - 1;
    R.insertAdjacentHTML('beforeend', (want[b0] === 3 ? '' : '<svg class="rdg"' + box + ';z-index:' + (30 - b) + '" aria-hidden="true">' + rdGround(b, cur > 5) + '</svg>') + '<svg class="rdn"' + box + '">' + rdNodes(b, RDL[b].steps, cur, s, true) + '</svg>' + (cur < 0 ? '<i class="rdf' + (b === st.b + 1 ? ' first' : '') + '" data-rd="' + b + '" style="top:' + pc(rdTop(b) - (top ? 0 : 217)) + ';height:' + pc(top ? RDH : RDP) + '"></i>' : ''));
  }
  const mid = (a + z) / 2, v = Math.max(0, Math.min(RDN - 1, Math.round((RDALL - RDH / 2 - mid) / RDP))), far = Math.abs(rdTop(st.b) + RDS[Math.min(6, st.s)][1] - mid) * k > M.clientHeight * .8;
  if (M.dataset.v !== String(v)) { M.dataset.v = v; const c = jrCur(st, v), L = 6 - Math.max(0, c); $('#jrMain .jr-t').innerHTML = '<span>Terra ' + (v + 1) + (c < 0 ? ', na névoa' : c > 5 ? ', conquistada' : L === 1 ? ', falta 1 passo' : ', faltam ' + L + ' passos') + '</span><b>' + esc(RDL[v].t) + li('baixo', 16) + '</b>'; $('#jrMain .jr-bg').style.backgroundImage = 'url("' + rdImg('terra-' + rd2(v)) + '")'; }
  $('#jrBack').hidden = !far;
}
function roadSee(n, smooth) { const M = $('#jrMap'), R = M.firstElementChild, y = (rdTop(Math.floor(n / 6)) + RDS[n % 6 + 1][1] + 60) * R.clientWidth / RDW; M.scrollTo({ top: Math.max(0, y - M.clientHeight * .52), behavior: smooth && !calmo() ? 'smooth' : 'instant' }); }
/* o peão pula para a pedra que acabou de ganhar */
function roadHop(st) {
  const from = JSEEN; JSEEN = null; if (from == null || from !== st.n - 1) return;
  if (st.s === 0 || st.s === 6) { wpSound('sons/jornada/promocao.mp3', .7); return; }
  const g = $('#jrMap .rdp'); if (!g || calmo()) return; const A = RDS[st.s - 1], B = RDS[st.s];
  wpSound('sons/jornada/pulo.mp3', .7); g.animate([{ transform: 'translate(' + (A[0] - B[0]) + 'px,' + (A[1] - B[1]) + 'px)' }, { transform: 'translate(0px,0px)' }], { duration: 620, easing: 'ease-in-out' });
  $('.rdh', g).animate([{ transform: 'translateY(0px)', easing: 'ease-out' }, { transform: 'translateY(-95px)', easing: 'ease-in' }, { transform: 'translateY(0px)' }], { duration: 620 }).onfinish = () => wpSound('sons/jornada/chegada.mp3', .5);
}
function jrSheet() {
  const st = jrState(), n = JSEL, s = RDL[Math.floor(n / 6)].steps[n % 6], lock = n > st.n, dn = n < st.n;
  $('#jrMain .jr-sh').innerHTML = '<div class="jr-c">' + (s.k === 'boss' ? face(s.name.toLowerCase(), 58, dn ? 'sad' : '') : '<img class="jr-k" src="' + rdImg('passo-' + rdKind(s)) + '" alt="">') + '<span><b>Fileira ' + (n % 6 + 3) + ', ' + esc(s.t.charAt(0).toLowerCase() + s.t.slice(1)) + '</b><span>' + esc(s.d) + '</span></span></div><button type="button" class="wbig" data-jrgo="' + n + '"' + (lock ? ' disabled' : '') + '>' + (lock ? 'Vença as fileiras anteriores' : dn ? 'Jogar de novo' : 'Jogar a fileira ' + (n % 6 + 3)) + '</button>';
}
const jrPickStep = n => { JSEL = n; jrSheet(); roadPaint(true); };
function renderJornada() {
  const st = jrState(); JSEL = Math.min(RDEND - 1, st.n);
  $('#jrMain').innerHTML = '<i class="jr-bg" aria-hidden="true"></i><div class="jr-bar"><a class="jbtn" href="#inicio" aria-label="Fechar">' + li('x', 22) + '</a><button type="button" class="jr-t" data-jrb></button><button type="button" class="jhearts" data-jrh aria-label="' + plN(st.h, 'coração', 'corações') + '">' + hearts(st.h) + '</button><button type="button" class="jbtn" data-jrm aria-label="Mais">' + li('pontos', 22) + '</button></div><a class="jchip" href="#loja">' + jchip() + '</a>' +
    '<div class="jr-map" id="jrMap" data-noswipe><div class="rd" style="aspect-ratio:' + RDW + '/' + RDALL + '"></div></div><button type="button" class="jr-back" id="jrBack" data-jrback hidden>Voltar ao seu peão</button><div class="jr-sh"></div>';
  jrSheet(); const M = $('#jrMap'); roadSee(JSEL); roadPaint(); let raf = 0; M.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; roadPaint(); }); }, { passive: true });
  if (window.ResizeObserver) { let w = M.clientWidth; new ResizeObserver(() => { if (M.isConnected && M.clientWidth && M.clientWidth !== w) { w = M.clientWidth; roadSee(JSEL); roadPaint(); } }).observe(M); }
  roadHop(st);
}
function jrLands() {
  const st = jrState(); let h = '<h2>Terras</h2>';
  RDL.forEach((B, i) => { if (i % 4 === 0) h += '<h3>Capítulo ' + (i / 4 + 1) + ', com ' + RDHOST[i / 4][1] + ' ' + B.host + '</h3>'; h += optRow('data-jrset="' + i + '"', esc(B.t), i * 6 + 6 <= st.n ? 'Conquistada' : i === st.b ? st.s + ' de 6 passos' : 'Ainda na névoa', i === st.b, '<img class="jth" src="' + rdImg('mini-' + rd2(i)) + '" alt="">'); });
  sheet(h);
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
const ITEMK = { f: 'moldura da carteirinha', h: 'arte da carteirinha', b: 'tabuleiro', r: 'retrato que se mexe', s: 'peça de coleção' }, RC = { Comum: '#9aa3ad', Rara: '#6f9bff', 'Épica': '#e07bb0', 'Lendária': '#f5b23b', Street: '#4b69ff', Fresh: '#8847ff', Hype: '#e0567f', Heat: '#eb4b4b', Grail: '#e4ae39' };
const portrait = (x, s) => x.w ? wpPortrait(x.w, s) : '<span class="av liv" style="width:' + s + 'px;height:' + s + 'px;--a:' + x.g[0] + ';--b:' + x.g[1] + '" aria-hidden="true"><svg class="an-' + x.a + '" viewBox="0 0 24 24" width="' + Math.round(s * .72) + '" height="' + Math.round(s * .72) + '"><path d="' + PIECE[x.p] + '" fill="#fff6e6"/><path d="' + PIECE[x.p] + '" fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".7"/></svg></span>';
const miniBoard = (c, s) => '<svg viewBox="0 0 8 8" width="' + s + '" height="' + s + '" style="border-radius:3%" shape-rendering="crispEdges" aria-hidden="true"><path fill="' + c[0] + '" d="M0 0h8v8H0z"/><path fill="' + c[1] + '" d="' + Array.from({ length: 32 }, (_, i) => 'M' + ((i % 4) * 2 + (Math.floor(i / 4) % 2 ? 0 : 1)) + ' ' + Math.floor(i / 4) + 'h1v1h-1z').join('') + '"/></svg>';
function itemArt(x, s) {
  if (isWp(x)) return wpArt(x, s);
  if (x.k === 'r') return portrait(x, s); if (x.k === 'b') return '<span class="mbw">' + miniBoard(x.c, Math.round(s * .86)) + '</span>';
  if (x.k === 'h') return '<img src="' + halftone(x.p, '#e8a4b4') + '" width="' + s + '" height="' + s + '" alt="">';
  return '<svg viewBox="0 0 34 54" height="' + s + '" aria-hidden="true"><defs><linearGradient id="g' + x.id + '" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="' + x.g[0] + '"/><stop offset=".55" stop-color="' + x.g[1] + '"/><stop offset="1" stop-color="' + x.g[2] + '"/></linearGradient></defs><rect width="34" height="54" rx="4" fill="url(#g' + x.id + ')"/><rect x="2" y="2" width="30" height="44" rx="2.600" fill="' + x.in + '"/><g transform="translate(7 12) scale(.83)" fill="' + x.ink + '" opacity=".75"><path d="' + PIECE.knight + '"/></g></svg>';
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
  if ((m = q('[data-jn]'))) { jrPickStep(+m.dataset.jn); return true; }
  if (q('[data-jrback]')) { jrPickStep(Math.min(RDEND - 1, jrState().n)); roadSee(JSEL, true); return true; }
  if ((m = q('[data-jrgo]'))) { jrGo(m.dataset.jrgo === '' ? null : +m.dataset.jrgo); return true; }
  if (q('[data-jrh]')) { jrHeartsSheet(); return true; }
  if (q('[data-buyheart]')) { if (!coinSpend(30)) { toast('Moedas insuficientes'); return true; } const j = jrGet(); j.h = 3; j.t = 0; store.set('road', j); closeSheet(); refreshShell(); return true; }
  if (q('[data-jrb]') || q('[data-jrm]')) { jrLands(); return true; }
  if ((m = q('[data-jrset]'))) { const b = +m.dataset.jrset, st = jrState(); closeSheet(); jrPickStep(Math.min(RDEND - 1, b === st.b ? st.n : b * 6)); roadSee(JSEL); roadPaint(); return true; }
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
document.addEventListener('keydown', e => { const n = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-jn]'); if (n) { e.preventDefault(); jrPickStep(+n.dataset.jn); } });

/* ---------- progresso novo na sincronização entre aparelhos ---------- */
const SHELL_KEYS = ['colMine', 'colRate', 'jr', 'road', 'coins', 'inv', 'packs', 'eq', 'dpzOk', 'colOk', 'pouch', 'cols', 'ficha', 'foco', 'rota', 'repAb', 'temaSc', 'accts', 'acctX'];
function shellSnap() { const o = {}; for (const k of SHELL_KEYS) { const v = store.get(k, null); if (v != null) o[k] = v; } return o; }
function shellMerge(p) {
  if (!p) return; const u = k => { if (Array.isArray(p[k])) { const L = store.get(k, []); for (const x of p[k]) if (!L.includes(x)) L.push(x); store.set(k, L); } };
  if (p.accts || p.acctX) contasFunde(p.accts, p.acctX);
  u('colMine'); u('inv'); mcMerge(p.cols); for (const k of ['ficha', 'foco']) if (p[k] && (p[k].t || 0) > (store.get(k, {}).t || 0)) store.set(k, p[k]); if (p.colOk) store.set('colOk', Object.assign({}, p.colOk, store.get('colOk', {}))); if (p.dpzOk) store.set('dpzOk', Object.assign({}, p.dpzOk, store.get('dpzOk', {})));
  if (p.temaSc) { const a = store.get('temaSc', {}); for (const k in p.temaSc) { const x = p.temaSc[k], y = a[k]; if (Array.isArray(x) && (!y || x[1] > y[1])) a[k] = x; } store.set('temaSc', a); }
  if (p.repAb) { const a = store.get('repAb', {}); for (const k in p.repAb) if (!a[k] || p.repAb[k].t > a[k].t) a[k] = p.repAb[k]; store.set('repAb', a); }
  if (p.rota) { const a = store.get('rota', {}), b = p.rota, n = (b.t || 0) > (a.t || 0) ? b : a, v = new Map((a.prova || []).concat(b.prova || []).map(x => [x.t, x])); store.set('rota', Object.assign({}, n, { prova: [...v.values()].sort((x, y) => x.t - y.t).slice(-40) })); }
  if (p.colRate) { const R = store.get('colRate', {}); for (const k in p.colRate) if (!R[k] || (p.colRate[k].t || 0) > (R[k].t || 0)) R[k] = p.colRate[k]; store.set('colRate', R); }
  if (p.road || p.jr) { const r = p.road || jrConv(p.jr); if ((r.n || 0) > jrGet().n) store.set('road', r); }
  if (p.coins) { const c = store.get('coins', { t: 0, s: 0 }); store.set('coins', { t: Math.max(c.t || 0, p.coins.t || 0), s: Math.max(c.s || 0, p.coins.s || 0) }); }
  if (p.packs != null && store.get('packs', null) == null) store.set('packs', p.packs); if (p.pouch && p.pouch > store.get('pouch', '')) store.set('pouch', p.pouch); if (p.eq && !Object.keys(store.get('eq', {})).length) store.set('eq', p.eq);
}
