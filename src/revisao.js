/* ============================================================
   Revisão da partida: símbolos, resultado final com precisão e
   contagem, revisão guiada e partidas contra o computador.
   Símbolos do Chess.com, usados com autorização (ver
   vendor/chesscom/LEIA-ME.txt). A análise é do nosso motor.
   ============================================================ */
/* teoria: posições das aberturas do Lichess (domínio público, CC0) */
let LIVRO = null;
function livroKey(f) { const s = f.split(' ').slice(0, 3).join(' '); let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) + c) | 0; } return ((a >>> 0) * 1048576 + ((b >>> 0) & 1048575)).toString(36).padStart(11, '0').slice(-9); }
function livro(fen) {
  if (!LIVRO) { LIVRO = new Map(); const L = LIVRO_RAW.split('\n'), u = L[0]; for (let i = 0; i < u.length; i += 9) LIVRO.set(u.slice(i, i + 9), ''); for (let i = 1; i < L.length; i++) LIVRO.set(L[i].slice(0, 9), L[i].slice(9)); }
  return LIVRO.get(livroKey(fen));
}
/* até que lance a partida seguiu a teoria, e o nome da última abertura reconhecida */
function livroDe(P) { if (P.livro) return P.livro; let n = 0, nome = ''; for (let i = 1; i < P.fens.length; i++) { const v = livro(P.fens[i]); if (v == null) break; n = i; if (v) nome = v; } return (P.livro = { n, nome }); }

const CCOR = { brill: '#26c2a3', great: '#749bbf', best: '#81b64c', exc: '#81b64c', good: '#95b776', book: '#d5a47d', inacc: '#f7c631', mistake: '#ffa459', miss: '#ff7769', blunder: '#fa412d', forced: '#96af8b', dz: '#8d8f98', hard: '#8f86b8' };
const CCX = { dz: '<path fill="#fff" d="M4.6 7.9h8.8v2.2H4.6z"/>', hard: '<path fill="#fff" d="M9 3.6 14.2 9 9 14.4 3.800 9Zm0 3L6.700 9 9 11.400 11.300 9Z"/>' };
const cci = (k, s) => '<svg class="cci" viewBox="0 0 18 19" width="' + (s || 20) + '" height="' + (s || 20) + '" aria-hidden="true">' + (CCI[k] || '<path opacity=".3" d="M9 .5a9 9 0 1 0 9 9 9 9 0 0 0-9-9Z"/><circle cx="9" cy="9" r="9" fill="' + (CCOR[k] || '#8d8f98') + '"/>' + (CCX[k] || '')) + '</svg>';

const RVK = ['brill', 'great', 'book', 'best', 'exc', 'good', 'inacc', 'mistake', 'miss', 'blunder'];
const notaK = a => a >= 95 ? 'best' : a >= 88 ? 'exc' : a >= 78 ? 'good' : a >= 65 ? 'inacc' : a >= 50 ? 'mistake' : 'blunder';
function rvFases(P) {
  const F = { abertura: { w: [], b: [], lw: 0, lb: 0 }, 'meio-jogo': { w: [], b: [], lw: 0, lb: 0 }, final: { w: [], b: [], lw: 0, lb: 0 } };
  P.cls.forEach((c, i) => { const s = P.moves[i].color, f = F[phAt(P, i)]; if (!f) return; f[s].push(c.acc); if (c.k === 'book') f['l' + s]++; });
  return Object.entries(F).filter(([, f]) => f.w.length + f.b.length >= 2).map(([t, f]) => ({ t: cap(t), k: s => !f[s].length ? null : f['l' + s] === f[s].length ? 'book' : notaK(avg(f[s])) }));
}
function rvGraph(P) {
  const n = Math.max(1, P.moves.length), ys = P.evs.map(e => 100 - wpWhite(e)), X = i => i / n * 100;
  return '<div class="rvg" data-rvg role="img" aria-label="Avaliação ao longo da partida"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,100 ' + ys.map((y, i) => (X(i) * 10).toFixed(1) + ',' + y.toFixed(1)).join(' ') + ' 1000,100" fill="#fff"/><line x1="0" x2="1000" y1="50" y2="50" stroke="#8b8987" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>' +
    P.cls.map((c, i) => ['brill', 'great', 'mistake', 'miss', 'blunder'].includes(c.k) ? '<i style="left:' + X(i + 1).toFixed(2) + '%;top:' + Math.max(6, Math.min(94, ys[i + 1])).toFixed(1) + '%;background:' + CCOR[c.k] + '"></i>' : '').join('') + '</div>';
}
/* o que o treinador diz ao abrir a revisão: só fatos desta partida */
function rvFala(P) {
  const g = P.g, r = resultOf(g).k, me = g.c, a = P.acc[me], b = P.acc[other(me)], L = P.cls.map((c, i) => ({ c, i })).filter(x => P.moves[x.i].color === me), w = L.filter(x => BAD[x.c.k]).sort((x, y) => y.c.loss - x.c.loss)[0], s = L.find(x => x.c.k === 'brill') || L.find(x => x.c.k === 'great');
  const abre = r === 'W' ? (a >= b ? 'Vitória justa: você foi mais preciso que o adversário.' : 'Você venceu mesmo com menos precisão que o adversário.') : r === 'L' ? (a >= b ? 'Você foi mais preciso e mesmo assim perdeu. Um momento decidiu.' : 'Derrota, mas dá para ver onde a partida virou.') : 'Partida empatada.';
  const num = i => moveNum(i) + fig(P.moves[i].san);
  return [abre, s ? 'Seu melhor momento foi ' + num(s.i) + '.' : '', w && w.c.loss >= 8 ? 'O lance que mais custou foi ' + num(w.i) + ', que tirou ' + Math.round(w.c.loss) + ' pontos da sua chance de vitória.' : 'Você não cometeu nenhum erro grave.'].filter(Boolean).join(' ');
}
function rvSummary(P) {
  const g = P.g, me = g.c, op = other(me), cnt = (s, k) => P.cls.reduce((n, c, i) => n + (c.k === k && P.moves[i].color === s ? 1 : 0), 0), R = resultOf(g), B = livroDe(P), nm = g.bot ? g.opp : esc(g.opp);
  const acc = s => '<span class="rvacc ' + s + '">' + sp(P.acc[s], 1) + '</span>', rows = RVK.concat(P.cls.some(c => c.k === 'hard') ? ['hard'] : []);
  labelsTick(P);
  return coachCard(R.k === 'W' ? 'solved' : R.k === 'L' ? 'reveal' : 'turn', R.label.trim(), esc(rvFala(P))) + rvGraph(P) +
    '<div class="rvt"><div class="rvr nm"><span></span><b>' + esc(contaMeu(g)) + '</b><i></i><b>' + nm + '</b></div><div class="rvr av"><span></span><b>' + meAv(44) + '</b><i></i><b>' + (g.bot ? '<span class="rvop">' + oppIcon(g.maia ? 'maia' : 'sf', 32) + '</span>' : avatar(g.opp, 44)) + '</b></div><div class="rvr"><span>Precisão</span><b>' + acc(me) + '</b><i></i><b>' + acc(op) + '</b></div><hr>' +
    rows.map(k => '<div class="rvr" style="--c:' + CCOR[k] + '"><span>' + CLS[k].t + '</span><b>' + cnt(me, k) + '</b><i>' + cci(k, 22) + '</i><b>' + cnt(op, k) + '</b></div>').join('') + '<hr>' +
    rvFases(P).map(f => { const x = f.k(me), y = f.k(op), z = k => k ? '<em title="' + CLS[k].t + '">' + cci(k, 22) + '</em>' : '—'; return '<div class="rvr"><span>' + f.t + '</span><b>' + z(x) + '</b><i></i><b>' + z(y) + '</b></div>'; }).join('') + '</div>' +
    '<button type="button" class="b3d rvgo" data-rvgo><b>Começar revisão</b></button>' +
    (B.nome ? '<p class="muted rvn">' + esc(opNameRaw(B.nome.replace(/^\S+ /, '').replace(/'/g, ''))) + ' · teoria até o lance ' + Math.ceil(B.n / 2) + '</p>' : '') + labelsNote(P) +
    (P.dz != null ? '<p class="muted rvn">A partida ficou decidida no lance ' + (Math.floor(P.dz / 2) + 1) + '. A precisão conta só os lances até ali.</p>' : '');
}
const rvVazio = g => '<div class="rvv">' + ic3('lupa', 76) + '<b>Revisão da partida</b><p class="muted">O motor olha lance a lance e mostra a sua precisão, os melhores lances e onde a partida virou.</p><button class="b3d rvgo" type="button" data-analyze="' + g.id + '"><b>Revisar a partida</b></button><div class="prog" data-prog="' + g.id + '"><i style="width:0"></i></div><button type="button" class="lnk" data-rvgo>Só ver os lances</button></div>';

/* ---------- revisão guiada ---------- */
const RVT = { brill: 'é brilhante', great: 'é um ótimo lance', best: 'é o melhor lance', exc: 'é excelente', good: 'é um bom lance', book: 'é teoria', inacc: 'é uma imprecisão', mistake: 'é um erro', miss: 'deixa passar uma chance', blunder: 'é uma capivarada', forced: 'é o único lance legal', dz: 'não muda mais o resultado', hard: 'deixa passar uma chance difícil' };
const rvNota = (P, i) => { const c = P.cls[i]; return c.k === 'brill' || c.k === 'great' || c.k === 'mistake' || c.k === 'blunder' || c.k === 'miss' || (c.k === 'inacc' && P.moves[i].color === P.g.c); };
function rvHead(P, i, c, num) {
  const m = P.moves[i], mine = m.color === P.g.c; let nx = -1; if (P.cls) for (let j = i + 1; j < P.cls.length; j++) if (rvNota(P, j)) { nx = j; break; }
  const b = []; if (c && mine && BAD[c.k] && P.evs[i].best) b.push('<button type="button" class="btn small accent" data-rvtry="' + i + '">Tentar de novo</button>', '<button type="button" class="btn small" data-gerro="' + i + '">Guardar</button>');
  if (P.cls) b.push(nx >= 0 ? '<button type="button" class="btn small" data-goto="' + (nx + 1) + '">Próximo momento</button>' : '<button type="button" class="btn small" data-rvsum>Ver o resultado</button>');
  return '<div class="rvh">' + (c ? cci(c.k, 30) : '') + '<p><b>' + esc(num + fig(m.san)) + '</b>' + (c ? ' ' + RVT[c.k] : '') + '</p>' + (P.evs ? '<span class="rvev ' + (wpWhite(P.evs[i + 1]) >= 50 ? 'w' : 'b') + '">' + evTxt(P.evs[i + 1]) + '</span>' : '') + '</div>' + (b.length ? '<div class="vxacts">' + b.join('') + '</div>' : '');
}
/* tela de resultado: no celular ela ocupa a tela toda, como no Chess.com */
function rvMode(P, n) { const on = !!(P && (P.cls || P.g.bot) && n === 0 && S.rvSum && !S.guess && !S.vx && !S.vxSetup); const L = $('#v-analise').classList; L.toggle('rvsum', on); L.toggle('rvp', !!(P && P.cls) && !on); return on; }

/* ---------- partidas contra o computador ---------- */
let BOTG = [];
const BOTREADY = kv.get('botg').then(v => { if (Array.isArray(v)) BOTG = v.concat(BOTG.filter(g => !v.some(x => x.id === g.id))); }).catch(() => {});
const gameById = id => S.games.find(g => g.id === id) || BOTG.find(g => g.id === id) || null;
/* guarda a partida no aparelho, fora das estatísticas das partidas reais */
function botSave(A) {
  if (A.gid) return A.gid; if (!A.moves || A.moves.length < 4 || A.fens[0].split(' ').slice(0, 4).join(' ') !== START.split(' ').slice(0, 4).join(' ')) return null;
  const w = A.status === 'won', d = A.status === 'drawn', last = new Chess(A.fens[A.fens.length - 1]), how = last.isCheckmate() ? 'checkmated' : A.kind === 'clock' && (A.clock.t.w <= 0 || A.clock.t.b <= 0) ? 'timeout' : 'resigned', dr = last.isStalemate() ? 'stalemate' : last.isInsufficientMaterial() ? 'insufficient' : 'repetition', C = A.kind === 'clock' ? A.clock : null;
  const maia = !!A.human, elo = maia ? A.human : A.elo || null, g = { id: 'bot' + Date.now().toString(36), bot: 1, maia: maia ? 1 : 0, tc: !C ? 'classical' : C.base + 40 * C.inc < 180 ? 'bullet' : C.base + 40 * C.inc < 480 ? 'blitz' : 'rapid', ctl: String(C ? C.base : 0), end: Math.round(Date.now() / 1000), c: A.user, opp: A.cfg && A.cfg.name || (maia ? 'Maia' : 'Stockfish'), oR: elo, mR: null, res: d ? dr : w ? 'win' : how, oRes: d ? dr : w ? how : 'win', eco: '', op: '', mv: A.moves.map(m => m.san).join(' '), clk: [] };
  g.op = livroDe({ fens: A.fens }).nome.replace(/^\S+ /, '').replace(/'/g, '') || 'Partida contra o computador';
  BOTG.unshift(g); BOTG = BOTG.slice(0, 60); kv.set('botg', BOTG); A.gid = g.id; return g.id;
}
function botReview(id) { closeSheet(); openGame(id, 0); if (!S.an[id]) runAnalysis(id); }
/* resultado da partida, com a revisão como ação principal */
function arEndSheet(A) {
  if (A.jr != null || (A.kind !== 'bot' && A.kind !== 'clock')) return; const id = botSave(A); if (!id) return;
  setTimeout(() => { if (S.arena !== A || S.view !== 'arena') return; const w = A.status === 'won', d = A.status === 'drawn', opp = BOTG[0].opp + (BOTG[0].oR ? ' ' + BOTG[0].oR : '');
    sheet((d ? '' : reiArt(w ? 'win' : 'loss')) + '<div class="qend rve">' + (d ? ic3('maos', 96) : '') + '<b>' + (w ? 'Você venceu!' : d ? 'Empate' : 'Você perdeu') + '</b><span class="muted">' + esc(A.msg || '') + '</span></div><div class="rvvs"><span>' + meAv(52) + '<b>' + esc(S.me) + '</b></span><strong>' + (w ? '1 – 0' : d ? '½ – ½' : '0 – 1') + '</strong><span>' + '<span class="rvop g">' + oppIcon(BOTG[0].maia ? 'maia' : 'sf', 38) + '</span>' + '<b>' + esc(opp) + '</b></span></div><button type="button" class="b3d rvgo" data-botrv="' + id + '"><b>Revisão da partida</b></button><div class="vxacts" style="justify-content:center;margin-top:14px"><button type="button" class="btn" data-ar="restart">Jogar de novo</button><button type="button" class="btn" data-nop>Ver o tabuleiro</button></div>', 'rves'); reiPara(); wpSound('sons/resultado/result-' + (w || d ? 'win' : 'loss') + '.mp3', .7); }, 900);
}
function botSheet() { sheet('<h2>Jogadas no app</h2>' + (BOTG.length ? BOTG.slice(0, 30).map(g => { const R = resultOf(g); return optRow('data-botrv="' + g.id + '"', 'vs ' + esc(g.opp) + (g.oR ? ' ' + g.oR : ''), R.label.trim() + ' · ' + dateLabel(g.end) + (S.an[g.id] ? ' · revisada' : ''), false, '<span class="res ' + R.k + '">' + R.short + '</span>'); }).join('') : '<p class="muted">As partidas que você terminar aqui, online ou contra o computador, ficam guardadas para revisar.</p>')); }

document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return; const q = s => t.closest(s); let m;
  if (q('[data-rvgo]')) { S.rvSum = false; setPly(1); scrollTo(0, 0); return; }
  if (q('[data-rvsum]')) { S.rvSum = true; setPly(0); scrollTo(0, 0); return; }
  if ((m = q('[data-rvtry]'))) { const P = currentP(); if (!P || !P.cls) return; S.vx = null; S.vxSetup = null; $('#vxBar').hidden = true; S.guess = { gid: P.g.id, list: [+m.dataset.rvtry], idx: 0, pts: 0, res: [], phase: 'ask', one: 1 }; guessShow(); if (innerWidth < 1080) scrollTo(0, 0); return; }
  if ((m = q('[data-rvg]'))) { const P = currentP(), r = m.getBoundingClientRect(), n = Math.max(1, Math.round((e.clientX - r.left) / r.width * P.moves.length)); S.rvSum = false; setPly(n); scrollTo(0, 0); return; }
  if ((m = q('[data-botrv]'))) { botReview(m.dataset.botrv); return; }
  if (q('[data-rvbot]')) { const id = S.arena && botSave(S.arena); if (id) botReview(id); else toast('Esta partida começou de outra posição e não dá para revisar'); return; }
  if (q('[data-botgames]')) { botSheet(); }
});
