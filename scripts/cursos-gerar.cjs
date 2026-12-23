// Monta data/aberturas.json: os cursos escritos em data/aberturas/*.txt + números das partidas abertas do Lichess (CC0)
// + a enciclopédia de nomes (lichess-org/chess-openings, CC0).
// Uso: node scripts/cursos-gerar.cjs <pasta com arvore.json, eco.json, erros.json, exerc.json>
const fs = require('fs'), path = require('path'), W = path.resolve(process.argv[2]), R = path.resolve(__dirname, '..');
globalThis.window = globalThis; const { Chess } = require(path.join(W, 'chess.cjs')), J = f => JSON.parse(fs.readFileSync(path.join(W, f), 'utf8'));
const T = J('arvore.json'), ECO = J('eco.json'), ERR = J('erros.json'), EX = J('exerc.json'), LIN = J('linhas.json'), AEV = J('aulas.json'), AULAS = { ...require('../data/aulas/ler.cjs'), ...require('../data/aulas-abertura.cjs') }, COMP = require('../data/completos/ler.cjs'), { lances } = require('./cursos-ler.cjs'), C = require('./cursos-ler.cjs')(path.join(R, 'data/aberturas'));
const K = f => f.split(' ').slice(0, 3).join(' '), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nf = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), pc = x => x.toFixed(x < 10 && x % 1 ? 1 : 0).replace('.', ',');
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };

/* posições: junta transposições */
const pos = new Map(), g = new Chess();
(function f(x) { const k = K(g.fen()); let o = pos.get(k); if (!o) pos.set(k, o = { n: 0, w: 0, d: 0, ch: {} }); o.n += x[0]; o.w += x[1]; o.d += x[2]; for (const m in x[3] || {}) { const y = x[3][m], h = o.ch[m] = o.ch[m] || [0, 0, 0]; h[0] += y[0]; h[1] += y[1]; h[2] += y[2]; g.move(m); f(y); g.undo(); } })(T);
const play = L => { const c = new Chess(); for (const m of L) c.move(m); return c; };

/* nomes em português */
const AD = { Accepted: 'aceito', Declined: 'recusado', Classical: 'clássica', Main: 'principal', Modern: 'moderna', Exchange: 'das trocas', Advance: 'do avanço', Closed: 'fechada', Open: 'aberta', Symmetrical: 'simétrica', Normal: 'normal', Old: 'antiga', Orthodox: 'ortodoxa', Accelerated: 'acelerada', Hyperaccelerated: 'hiperacelerada', Fianchetto: 'do fianqueto', 'Four Knights': 'dos quatro cavalos', 'Two Knights': 'dos dois cavalos', 'Three Knights': 'dos três cavalos', 'Four Pawns': 'dos quatro peões', 'Three Pawns': 'dos três peões', Dragon: 'do dragão', English: 'inglesa', Poisoned: 'envenenado', 'Poisoned Pawn': 'do peão envenenado', Italian: 'italiana', Russian: 'russa', Hungarian: 'húngara', Dutch: 'holandesa', Yugoslav: 'iugoslava', Scotch: 'escocesa', Berlin: 'de Berlim', Vienna: 'de Viena', Sämisch: 'Sämisch', Averbakh: 'Averbakh', Central: 'central', Semi: 'semi', Delayed: 'adiada', Improved: 'melhorada', Traditional: 'tradicional', Positional: 'posicional', Spanish: 'espanhola', Swiss: 'suíça', Czech: 'tcheca', Polish: 'polonesa', American: 'americana', Bishop: 'do bispo', "Bishop's": 'do bispo', "Queen's Knight": 'do cavalo da dama', "King's Knight": 'do cavalo do rei', Kingside: 'do flanco do rei', Queenside: 'do flanco da dama', Romantic: 'romântica', Leningrad: 'de Leningrado', Moscow: 'de Moscou', Winawer: 'Winawer' };
const FAM = { 'Italian Game': 'Abertura Italiana', 'Ruy Lopez': 'Abertura Espanhola', 'Sicilian Defense': 'Defesa Siciliana', 'French Defense': 'Defesa Francesa', 'Caro-Kann Defense': 'Defesa Caro-Kann', "Queen's Gambit": 'Gambito da Dama', "Queen's Gambit Declined": 'Gambito da Dama Recusado', "Queen's Gambit Accepted": 'Gambito da Dama Aceito', "King's Gambit": 'Gambito do Rei', "King's Gambit Accepted": 'Gambito do Rei Aceito', "King's Gambit Declined": 'Gambito do Rei Recusado', "King's Indian Defense": 'Índia do Rei', "King's Indian Attack": 'Ataque Índio do Rei', "Queen's Indian Defense": 'Índia da Dama', "Nimzo-Indian Defense": 'Defesa Nimzo-Índia', "Queen's Pawn Game": 'Jogo do Peão da Dama', "King's Pawn Game": 'Jogo do Peão do Rei', "Queen's Pawn": 'Peão da Dama', "Bishop's Opening": 'Abertura do Bispo', 'English Opening': 'Abertura Inglesa', 'Scotch Game': 'Abertura Escocesa', 'Four Knights Game': 'Quatro Cavalos', 'Three Knights Opening': 'Três Cavalos', 'Vienna Game': 'Partida Vienense', 'Center Game': 'Partida do Centro', 'Danish Gambit': 'Gambito Dinamarquês', 'Slav Defense': 'Defesa Eslava', 'Semi-Slav Defense': 'Defesa Semi-Eslava', 'Dutch Defense': 'Defesa Holandesa', 'Scandinavian Defense': 'Defesa Escandinava', "Petrov's Defense": 'Defesa Petrov', 'Russian Game': 'Defesa Petrov', 'Indian Defense': 'Defesa Índia', 'Old Indian Defense': 'Defesa Índia Antiga', 'Catalan Opening': 'Abertura Catalã', 'Hungarian Opening': 'Abertura Húngara', 'Polish Opening': 'Abertura Polonesa', 'London System': 'Sistema Londres', 'Modern Defense': 'Defesa Moderna', 'Elephant Gambit': 'Gambito Elefante', 'Latvian Gambit': 'Gambito Letão', 'Latvian Gambit Accepted': 'Gambito Letão Aceito', 'Tarrasch Defense': 'Defesa Tarrasch', 'Benoni Defense': 'Defesa Benoni' };
const NO = [['Defense', 'defesa'], ['Variation', 'variante'], ['Attack', 'ataque'], ['Gambit', 'gambito'], ['Countergambit', 'contragambito'], ['Counterattack', 'contra-ataque'], ['Opening', 'abertura'], ['System', 'sistema'], ['Game', 'partida'], ['Line', 'linha'], ['Trap', 'armadilha'], ['Formation', 'formação'], ['Invitation', 'convite'], ['Endgame', 'final'], ['Endings', 'finais'], ['Mate', 'mate']];
const MASC = new Set(['ataque', 'gambito', 'contragambito', 'contra-ataque', 'sistema', 'convite', 'final', 'mate']);
function seg(s) {
  s = s.trim(); if (FAM[s]) return FAM[s]; if (AV[s]) return AV[s]; if (s.startsWith('Reversed ')) return seg(s.slice(9)) + ' com cores trocadas'; let suf = '';
  let m = s.match(/^(.*?)\s*(Accepted|Declined|Refused|Deferred)$/); if (m && m[1]) { s = m[1]; suf = { Accepted: 'aceito', Declined: 'recusado', Refused: 'recusado', Deferred: 'adiado' }[m[2]]; }
  for (const [e, p] of NO) if (s === e || s.endsWith(' ' + e)) { let r = s === e ? '' : s.slice(0, -e.length - 1).replace(/'s$/, ''); let a = AD[r] || AD[s.slice(0, -e.length - 1)] || r; if (MASC.has(p) && /^(clássica|moderna|fechada|aberta|simétrica|antiga|ortodoxa|acelerada|hiperacelerada|inglesa|italiana|russa|húngara|holandesa|iugoslava|escocesa|adiada|melhorada|romântica|polonesa|americana|tcheca|suíça|espanhola)$/.test(a)) a = a.slice(0, -1) + 'o'; if (suf && !MASC.has(p)) suf = suf.slice(0, -1) + 'a'; return (p + (a ? ' ' + a : '') + (suf ? ' ' + suf : '')).replace(/inglêso|ingleso/, 'inglês').replace('escoceso', 'escocês').replace('holandeso', 'holandês').replace('poloneso', 'polonês'); }
  return s + (suf ? ' ' + suf : '');
}
const up = s => s.charAt(0).toUpperCase() + s.slice(1);
const AV = { Reversed: 'invertida', Fianchetto: 'fianqueto', Sicilian: 'siciliana', 'Reversed Sicilian': 'siciliana invertida', 'Fool\'s Mate': 'mate do louco', Symmetrical: 'simétrica', 'Main Line': 'linha principal', Deferred: 'adiada', Exchange: 'trocas', Classical: 'clássica' };
const nome = en => { const [f, r] = en.split(/:\s*/); return up(seg(f)) + (r ? ': ' + r.split(',').map(seg).join(', ') : ''); };

const arr = (c, m, cor) => { const x = new Chess(c.fen()).move(m); return [x.from, x.to, cor || 'g']; };
const SD = { w: 'brancas', b: 'pretas' }, num = (p, s) => Math.floor(p / 2) + 1 + (p % 2 ? '...' : '. ') + s;
const FIG = { K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' }; // notação em português nos textos prontos
const br = s => s.replace(/^[KQRBN]/, x => FIG[x]).replace(/=([QRBN])/, (_, x) => '=' + FIG[x]);
// nos textos, a notação sai em português (Nf3 vira Cf3)
const txt = s => String(s || '').replace(/(^|[^A-Za-z])([KQRBN])(?=[a-h]?[1-8]?x?[a-h][1-8])/g, (_, a, b) => a + FIG[b]);
for (const c of C) { c.t = txt(c.t); c.blurb = txt(c.blurb); c.ideia = txt(c.ideia); c.W = c.W.map(txt); c.B = c.B.map(txt); for (const l of c.L.concat(c.T)) { l.t0 = l.t; l.t = txt(l.t); for (const m of l.mv) if (m.c) m.c = txt(m.c); } }
const sai = [], usados = new Set(); let nEx = 0;
const tab = C.map(c => { const p = play(c.m); return { c, k: K(p.fen()), m: c.m.join(' ') }; });
// curso mais específico para uma sequência de lances
function cursoDe(L) { const p = new Chess(); let b = null; const see = i => { const k = K(p.fen()); for (const t of tab) if (t.k === k && (!b || t.c.m.length >= b.c.m.length)) b = t; }; see(0); for (const m of L) { p.move(m); see(); } return b && b.c; }
const ECON = new Map(); for (const [, en, , , mv] of ECO) ECON.set(K(play(mv.split(' ')).fen()), nome(en));
const errDe = {}; for (const e of ERR) { const c = cursoDe(e.p); if (c) (errDe[c.id] = errDe[c.id] || []).push(e); }

for (const c of C) {
  const p = play(c.m), fen = p.fen(), o = pos.get(K(fen)) || { n: 0, w: 0, d: 0, ch: {} }, wr = o.n ? (o.w + o.d / 2) / o.n * 100 : 0, turn = p.turn(), ids = new Set();
  const id = s => { let i = s, k = 2; while (ids.has(i)) i = s + '-' + k++; ids.add(i); return i; };
  // primeiros passos de cada lado, tirados da primeira linha do curso
  const passos = s => { const L = c.L.find(l => c.m.every((m, i) => l.mv[i] && l.mv[i].s === m)); if (!L) return []; const q = play(c.m), mexeu = new Set(), A = []; for (const m of L.mv.slice(c.m.length)) { const x = q.move(m.s); if (x.color === s && !mexeu.has(x.from) && !x.captured && A.length < 4) A.push([x.from, x.to, 'g']); mexeu.add(x.to); mexeu.add(x.from); } return A; };
  const li = L => '<ul>' + L.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
  const lin = l => ({ k: 'l', side: l.side || c.side, ask: 'all', mv: l.mv });
  const top = Object.entries(o.ch).sort((a, b) => b[1][0] - a[1][0]).filter(x => x[1][0] / o.n >= .02).slice(0, 7);
  const est = m => { const L = c.L.concat(c.T).find(l => c.m.concat(m).every((x, i) => l.mv[i] && l.mv[i].s === x)); return L ? L.t : ''; };
  const ch1 = [{ id: id('ideia'), k: 'c', title: 'A ideia', fen, html: '<p>' + esc(c.ideia) + '</p>' }, { id: id('primeiros'), k: 'l', title: 'Os primeiros lances', side: c.side, ask: 'all', mv: c.m.map(s => ({ s })) },
    { id: id('planos-w'), k: 'c', title: 'Planos das brancas', fen, ar: passos('w'), html: li(c.W) }, { id: id('planos-b'), k: 'c', title: 'Planos das pretas', fen, ar: passos('b'), html: li(c.B) }];
  if (o.n >= 100 && top.length) ch1.push({ id: id('pratica'), k: 'c', title: 'O que se joga na prática', fen, ar: top.slice(0, 3).map((x, i) => arr(p, x[0], 'gby'[i])),
    html: '<p>' + nf(o.n) + ' partidas desta posição na amostra: as brancas fizeram <b>' + pc(wr) + '%</b> dos pontos e as pretas, <b>' + pc(100 - wr) + '%</b>. O que as ' + SD[turn] + ' escolhem agora:</p><table class="ab-tb"><thead><tr><th>Lance</th><th>Jogado</th><th>Pontos das ' + SD[turn] + '</th></tr></thead><tbody>' + top.map(([m, h]) => { const s = (h[1] + h[2] / 2) / h[0] * 100, v = turn === 'w' ? s : 100 - s, e = est(m); return '<tr><td><b>' + esc(num(c.m.length, br(m))) + '</b>' + (e ? '<small>' + esc(e) + '</small>' : '') + '</td><td>' + pc(h[0] / o.n * 100) + '%</td><td><i style="--v:' + v.toFixed(0) + '%"></i>' + pc(v) + '%</td></tr>'; }).join('') + '</tbody></table>' });
  const ch = [{ id: 'ideia', title: 'A ideia da abertura', it: ch1 }, { id: 'linhas', title: 'Linhas principais', it: c.L.map(l => Object.assign({ id: id('l-' + slug(l.t)), title: l.t }, lin(l))) }];
  // aulas interativas escritas para o app (data/aulas-abertura.cjs), com avaliação do motor em aulas.json
  const AU = AULAS[c.id];
  if (AU) {
    const cap = AU.t.map(q => { const L = q.de.split(' '), p = play(L), f = p.fen(); if (q.k === 'Q') { const s = parseInt(hash(q.t), 36) % 3, o = [0, 1, 2].map(i => q.o[(i + s) % 3]); return { id: id('q-' + slug(q.t)), k: 'q', title: q.t, fen: f, flip: c.side === 'b' ? 1 : 0, q: txt(q.q), opts: o.map(txt), a: o.indexOf(q.o[0]), why: txt(q.w) }; }
      const w = {}; for (const k in q.no) w[k] = txt(q.no[k]); return { id: id('d-' + slug(q.t)), k: 'p', title: q.t, fen: f, pre: q.pre, sol: q.sol.split(' ').map(s => ({ s })), goal: txt(q.q), hint: txt(q.d), wrong: w, idea: txt(q.i) }; });
    ch.push({ id: 'treinador', title: 'Desafios do treinador', lead: 'Uma pergunta por vez, com dica e a explicação de cada erro comum.', it: cap });
    ch.push({ id: 'criativas', title: 'Ideias criativas', lead: 'Planos menos conhecidos, conferidos no Stockfish 19. Os que pedem mais cuidado estão avisados.', it: AU.i.map(q => { const mv = lances(q.mv); let k = 0; const p = new Chess(), s0 = mv.map(m => m.s); for (const m of mv) { p.move(m.s); if (m.c) m.c = txt(m.c); }
      const cp = AEV[s0.join(' ')], a = cp / 100 * (c.side === 'w' ? 1 : -1), L = mv[mv.length - 1]; let e = Math.abs(a) < .25 ? 'O motor dá posição igual.' : 'O motor dá ' + (a > 0 ? '+' : '−') + Math.abs(a).toFixed(1).replace('.', ',') + (a > 0 ? ' para você.' : a < -1.5 ? ' contra você: muito arriscado, só como surpresa.' : a < -.9 ? ' contra você: arriscado, melhor em partidas rápidas.' : ' contra você: jogável, mas exige precisão.');
      const o = pos.get(K(p.fen())); if (o && o.n >= 40) { const x = (o.w + o.d / 2) / o.n * 100; e += ' Na amostra de partidas reais, o seu lado fez ' + pc(Math.round(c.side === 'w' ? x : 100 - x)) + '% dos pontos em ' + nf(o.n) + ' partidas.'; } L.c = (L.c ? L.c + ' ' : '') + e;
      return { id: id('i-' + slug(q.t)), k: 'l', title: txt(q.t), side: c.side, ask: 'all', mv }; }) });
    ch.push({ id: 'modelo', title: 'Partidas-modelo', lead: 'Partidas reais comentadas. Nos lances-chave, você joga no lugar do mestre.', it: AU.m.map(q => ({ id: id('m-' + slug(q.t)), k: 'l', title: q.t, who: q.who, tx: txt(q.tx), side: q.side, ask: 'key', mv: lances(q.mv).map(m => { const o = { s: m.s.replace('^', '') }; if (m.s.includes('^')) o.key = 1; if (m.c) o.c = txt(m.c); return o; }) })) });
  }
  // capítulos aprofundados (data/completos), com a avaliação final do motor em aulas.json
  for (const h of COMP[c.id] || []) ch.push({ id: h.id, title: txt(h.title), lead: txt(h.lead), it: h.it.map(q => {
    if (q.k === 'L') { const mv = lances(q.mv); for (const m of mv) if (m.c) m.c = txt(m.c); const cp = AEV[mv.map(m => m.s).join(' ')], L = mv[mv.length - 1], a = cp / 100 * (c.side === 'w' ? 1 : -1);
      if (cp != null) L.c = (L.c ? L.c + ' ' : '') + (Math.abs(a) < .25 ? 'O motor dá posição igual.' : 'O motor dá ' + (a > 0 ? '+' : '−') + Math.abs(a).toFixed(1).replace('.', ',') + (a > 0 ? ' para você.' : ' contra você' + (a < -.6 ? ': jogável, mas exige precisão.' : ', dentro do normal para esta abertura.')));
      return { id: id('x-' + slug(q.t)), k: 'l', title: txt(q.t), side: c.side, ask: 'all', mv }; }
    const f = play(q.de.split(' ')).fen(); if (q.k === 'Q') { const s = parseInt(hash(q.t), 36) % 3, o = [0, 1, 2].map(i => q.o[(i + s) % 3]); return { id: id('xq-' + slug(q.t)), k: 'q', title: q.t, fen: f, flip: c.side === 'b' ? 1 : 0, q: txt(q.q), opts: o.map(txt), a: o.indexOf(q.o[0]), why: txt(q.w) }; }
    const w = {}; for (const k in q.no) w[k] = txt(q.no[k]); return { id: id('xd-' + slug(q.t)), k: 'p', title: txt(q.t), fen: f, sol: q.sol.split(' ').map(s => ({ s })), goal: txt(q.q), hint: txt(q.d), wrong: w, idea: txt(q.i) }; }) });
  // respostas mais comuns nas partidas reais, com a escolha conferida no motor (linhas.json)
  const vt = new Set(), pr = (LIN[c.id] || []).filter(x => x.cp > -130 || c.id === 'englund').map(x => {
    const g = new Chess(); let nm = '', k0 = K(fen); x.mv.forEach((m, i) => { g.move(m); const e = i >= x.i && ECON.get(K(g.fen())); if (e) nm = e; });
    let t = 'Contra ' + num(x.i, br(x.mv[x.i])), j = x.i + 2; while (vt.has(t) && j < x.mv.length) { t += ', ' + num(j, br(x.mv[j])); j += 2; } vt.add(t);
    const mv = x.mv.map((s, i) => { const o = { s }, f = x.info[i]; if (i === x.i) o.c = 'Jogado em ' + pc(f * 100) + '% das partidas que chegam aqui.'; return o; }), a = x.cp / 100, L = mv[mv.length - 1];
    if (x.cp !== 9999) L.c = Math.abs(a) < .25 ? 'Posição igual para o motor. Daqui em diante, siga os planos da abertura.' : Math.abs(a) > 50 ? 'Vitória decidida.' : 'O motor dá ' + (a > 0 ? '+' : '−') + Math.abs(a).toFixed(1).replace('.', ',') + (a > 0 ? ' para você.' : ' contra você' + (a < -.6 ? ': jogável, mas exige precisão.' : ', dentro do normal para esta abertura.'));
    return { id: id('r-' + hash(x.mv.join(' '))), k: 'l', title: t + (nm ? ' · ' + nm.replace(/^[^:]+: /, '') : ''), side: c.side, ask: 'all', auto: 1, mv }; });
  if (pr.length) ch.push({ id: 'pratica', title: 'O que você vai enfrentar', lead: 'As respostas mais comuns nas partidas reais, em ordem de frequência. As suas jogadas são as mais usadas entre as que o Stockfish aprova.', it: pr });
  const arm = [];
  for (const t of c.T) {
    arm.push(Object.assign({ id: id('t-' + slug(t.t)), title: t.t }, lin(t)));
    const e = EX[c.id + '|' + t.t0]; if (e) { nEx++; arm.push({ id: id('tx-' + slug(t.t)), k: 'p', title: 'Sua vez: ' + t.t, fen: e.antes, pre: e.erro, sol: e.sol.map(s => ({ s })), goal: 'As ' + SD[t.side === 'w' ? 'b' : 'w'] + ' erraram com ' + br(e.erro) + '. Castigue.', idea: e.mate ? 'A linha termina em mate forçado.' : 'É o lance que decide a armadilha: os outros perdem a chance.' }); }
  }
  if (arm.length) ch.push({ id: 'armadilhas', title: 'Armadilhas', it: arm });
  const er = (errDe[c.id] || []).map(e => { const x = EX['e|' + e.dep]; if (!x || usados.has(e.dep)) return null; usados.add(e.dep); const s = e.fen.split(' ')[1], pq = s === c.side ? 'Não caia nessa: veja como as ' + SD[s === 'w' ? 'b' : 'w'] + ' castigam.' : 'Castigue.'; return { q: e.n, it: { id: id('e-' + hash(e.dep.split(' ').slice(0, 3).join(' '))), k: 'p', title: 'O erro ' + num(e.p.length, br(e.m)), fen: e.fen, pre: e.m, sol: x.sol.map(s => ({ s })), goal: num(e.p.length, br(e.m)) + ' foi jogado em ' + pc(e.n / e.tot * 100) + '% das ' + nf(e.tot) + ' partidas com esta posição, e é um erro grave. ' + pq, idea: (x.mate ? 'Termina em mate forçado. ' : '') + 'O certo era ' + br(x.certo) + '.' } }; }).filter(Boolean).sort((a, b) => b.q - a.q).slice(0, 12);
  if (er.length) { nEx += er.length; ch.push({ id: 'erros', title: 'Erros que aparecem nas partidas', lead: 'Tirados de partidas reais entre 1200 e 2400 e conferidos com o Stockfish. São os tropeços que o seu adversário comete, ou que você precisa evitar.', it: er.map(x => x.it) }); }
  sai.push({ id: 'ab-' + c.id, title: c.t, side: c.side, hue: c.hue, glyph: c.gl, lv: c.lv, link: c.link, blurb: c.blurb, m: c.m, fen, n: o.n, w: +wr.toFixed(1), ch });
}
/* enciclopédia */
const pref = []; for (const c of C) for (const f of c.fam) pref.push([f, 'ab-' + c.id]); pref.sort((a, b) => b[0].length - a[0].length);
const vis = new Set(), enc = [];
for (const [eco, en, , , mv] of ECO) { if (vis.has(mv)) continue; vis.add(mv); const o = pos.get(K(play(mv.split(' ')).fen())), n = o ? o.n : 0, P = pref.filter(([f]) => en === f || en.startsWith(f + ':') || en.startsWith(f + ',') || en.startsWith(f + ' ')), x = P.filter(q => q[0].length === P[0][0].length).map(q => q[1]); enc.push([eco, nome(en), en, mv, n, n ? +((o.w + o.d / 2) / n * 100).toFixed(1) : 0, [...new Set(x)]]); }
for (const c of sai) c.v = enc.filter(e => e[6].includes(c.id)).length;
const out = { v: 1, base: { n: T[0], mes: 'novembro de 2026' }, cursos: sai, enc };
fs.writeFileSync(path.join(R, 'data/aberturas.json'), JSON.stringify(out));
console.log('cursos', sai.length, 'itens', sai.reduce((a, c) => a + c.ch.reduce((b, h) => b + h.it.length, 0), 0), 'exercícios', nEx, 'enciclopédia', enc.length, 'com curso', enc.filter(e => e[6].length).length, 'KB', Math.round(fs.statSync(path.join(R, 'data/aberturas.json')).size / 1024));
console.log('sem variantes:', sai.filter(c => !c.v).map(c => c.id).join(' ')); console.log('poucos dados:', sai.filter(c => c.n < 300).map(c => c.id + ':' + c.n).join(' '));
console.log(enc.filter((_, i) => i % 260 === 7).map(e => e[2] + '  →  ' + e[1]).join('\n'));
