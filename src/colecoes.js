/* ============================================================
   Coleções criadas pela pessoa: por tema, coladas (link do
   Lichess, posição ou PGN) ou montadas aos poucos com “Guardar”.
   ============================================================ */
const MCMAX = 200, mcRaw = () => store.get('cols', []), mcSave = L => { store.set('cols', L); cloudPrefsPush(); };
/* exercício que já vem no app guarda só o código; os outros guardam a posição inteira */
const mcPack = p => p.tx && !PZX.some(l => l.startsWith(p.id + ';')) ? p.id : { id: p.id, fen: p.fen, mv: p.mv.join(' '), r: p.r || 0, th: p.th || '', t: p.t || '', f: p.first ? 1 : 0, u: p.u };
let MCI = null, MCN = 0;
function mcItem(x) {
  if (typeof x === 'string') { const n = temaList().length; if (!MCI || MCN !== n) { MCI = new Map(puzList().concat(temaList()).map(p => [p.id, p])); MCN = n; } return MCI.get(x) || null; }
  return { id: x.id, fen: x.fen, mv: x.mv.split(' '), r: x.r || 0, th: x.th || '', t: x.t || '', first: !!x.f, u: x.u };
}
function userCols() {
  return mcRaw().filter(c => !c.del).map(c => {
    const it = c.it.map(mcItem).filter(Boolean), k = it.length > 40 ? Math.ceil(it.length / 20) : 1, z = Math.ceil(it.length / k), h = [...c.id].reduce((a, x) => a * 31 + x.charCodeAt(0) >>> 0, 7);
    return { id: c.id, t: c.t, cat: 'minhas', kind: 'pz', mine: 1, by: 'Criada por você', cv: [['duelo', 'sol', 'olho', 'arcos', 'noite', 'feixe'][h % 6], h % 10, ['knight', 'queen', 'rook', 'bishop', 'pawn', 'king'][(h >> 4) % 6]], d: c.d || 'Coleção criada por você.', n: it.length, ch: it.length ? Array.from({ length: k }, (_, i) => ({ t: k === 1 ? 'Exercícios' : 'Parte ' + (i + 1), items: it.slice(i * z, i * z + z) })).filter(x => x.items.length) : [] };
  });
}
function mcNew(t, items, d) {
  const id = 'me-' + Date.now().toString(36), L = mcRaw(); L.unshift({ id, t: String(t).trim().slice(0, 60) || 'Minha coleção', d: d || '', it: items.slice(0, MCMAX).map(mcPack), m: Date.now() }); mcSave(L);
  const M = store.get('colMine', []); M.unshift(id); store.set('colMine', M); return id;
}
function mcAdd(id, items) {
  const L = mcRaw(), c = L.find(x => x.id === id); if (!c) return 0; const have = new Set(c.it.map(x => x.id || x)); let n = 0;
  for (const p of items) { if (have.has(p.id) || c.it.length >= MCMAX) continue; c.it.push(mcPack(p)); have.add(p.id); n++; } c.m = Date.now(); mcSave(L); return n;
}
/* junta com as coleções que vieram de outro aparelho: vale a versão mais nova de cada uma */
function mcMerge(P) { if (!Array.isArray(P)) return; const M = new Map(mcRaw().map(c => [c.id, c])); for (const c of P) if (c && c.id && Array.isArray(c.it) && (!M.has(c.id) || (c.m || 0) > (M.get(c.id).m || 0))) M.set(c.id, c); store.set('cols', [...M.values()].sort((a, b) => (b.m || 0) - (a.m || 0))); }

let MCF = { th: [], n: 20, tab: 'tema' };
function mcOpen(th, n) { MCF = { th: (th || []).slice(), n: n || 20, tab: 'tema' }; $('#menuIn').innerHTML = ''; mcSheet(); }
function mcSheet() {
  const tab = MCF.tab, nm = $('#mcName') ? $('#mcName').value : '', tb = (k, t) => '<button type="button" data-mctab="' + k + '" aria-pressed="' + (tab === k) + '">' + t + '</button>';
  sheet('<h2>Nova coleção</h2><label class="spill sm"><input id="mcName" maxlength="60" placeholder="Nome da coleção" aria-label="Nome da coleção" autocomplete="off" value="' + esc(nm) + '"></label><div class="seg mctabs">' + tb('tema', 'Por tema') + tb('cola', 'Colar') + tb('vazia', 'Vazia') + '</div>' +
    (tab === 'tema' ? '<div class="chips mcth">' + TEMAS.map(t => '<button type="button" class="chip" data-mcth="' + t[0] + '" aria-pressed="' + MCF.th.includes(t[0]) + '">' + t[1] + '</button>').join('') + '</div><h3>Quantos exercícios</h3><div class="seg">' + [20, 40, 80].map(n => '<button type="button" data-mcn="' + n + '" aria-pressed="' + (MCF.n === n) + '">' + n + '</button>').join('') + '</div>' : tab === 'cola' ? mcPasteHtml() : '<p class="muted">A coleção começa vazia. Depois, toque em “Guardar” em qualquer exercício ou erro de partida para colocá-lo nela.</p>') +
    '<button type="button" class="bigbtn rose" data-mcgo>Criar coleção</button>', 'mc');
}
const mcPasteHtml = () => '<textarea id="mcText" rows="6" aria-label="Exercícios" placeholder="https://lichess.org/training/00008&#10;6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1; Rd8#"></textarea><p class="muted" style="font-size:13px">Um por linha: o link de um exercício do Lichess, ou a posição (FEN), ponto e vírgula e a solução. Sem a solução, o motor encontra o lance. PGN com posição inicial também serve.</p><p id="mcMsg" class="mcmsg" role="status"></p>';
const hsh = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
function mcMoves(fen, txt) {
  const c = new Chess(fen), mv = [];
  for (const t of txt.replace(/\{[^}]*\}|\([^)]*\)/g, ' ').replace(/\d+\.+/g, ' ').replace(/1-0|0-1|1\/2-1\/2|\*/g, ' ').trim().split(/\s+/)) {
    if (!t) continue; let m; try { m = /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(t) ? c.move({ from: t.slice(0, 2), to: t.slice(2, 4), promotion: t[4] }) : c.move(t.replace(/[!?]+$/, '')); } catch (e) { throw new Error('O lance ' + t + ' não existe nessa posição'); } mv.push(m.from + m.to + (m.promotion || ''));
  }
  return mv;
}
async function mcSolve(fen) {
  await Engine.init(); const r = await Engine.go(fen, 1600), me = fen.split(' ')[1]; if (!r.best) throw new Error('Não há lance nessa posição');
  const n = isMateFor(r, me) ? Math.abs(r.mate) * 2 - 1 : 1; return r.pv.length >= n ? r.pv.slice(0, n) : [r.best];
}
async function mcParse(txt, say) {
  const out = [], bad = [], T = txt.replace(/\r/g, '').trim(); if (!T) return { out, bad };
  const own = (fen, mv, t) => out.push({ id: 'x' + hsh(fen + mv.join()), fen, mv, r: 0, th: '', t: t || '', first: true, u: '' });
  if (/^\[\w+ "/m.test(T)) {
    for (const g of T.split(/\n\s*\n(?=\[)/)) { const f = (g.match(/\[FEN "([^"]+)"/) || [])[1], b = g.replace(/^\[.*\]\s*$/gm, '').trim(), t = (g.match(/\[(?:ChapterName|Event) "([^"]+)"/) || [])[1]; if (!f) { if (b) bad.push('PGN sem posição inicial'); continue; } try { const mv = mcMoves(f, b); own(f, mv.length ? mv : await mcSolve(f), t); } catch (e) { bad.push(e.message); } }
    return { out, bad };
  }
  const L = T.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 60); let i = 0;
  for (const l of L) {
    say(++i + ' de ' + L.length); const id = (l.match(/lichess\.org\/(?:[a-z-]+\/)?training\/(?:[a-zA-Z0-9]+\/)?([A-Za-z0-9]{5})\b/) || l.match(/^([A-Za-z0-9]{5})$/) || [])[1];
    try {
      if (id) { let p = mcItem(id); if (!p) { p = temaParse(liLine(await liJson('https://lichess.org/api/puzzle/' + id))); p.tx = null; await sleep(300); } out.push(p); continue; }
      const m = l.match(/^([pnbrqkPNBRQK1-8]+(?:\/[pnbrqkPNBRQK1-8]+){7})\s+([wb])(?:\s+(-|[KQkqA-Ha-h]+))?(?:\s+(-|[a-h][36]))?(?:\s+\d+)?(?:\s+\d+)?\s*(?:[;|]\s*(.*))?$/); if (!m) throw new Error('Não entendi “' + l.slice(0, 40) + '”');
      const fen = [m[1], m[2], m[3] || '-', m[4] || '-', '0', '1'].join(' '); try { new Chess(fen); } catch (e) { throw new Error('Posição impossível: ' + m[1].slice(0, 24) + '…'); }
      const sol = (m[5] || '').trim(); own(fen, sol ? mcMoves(fen, sol) : await mcSolve(fen));
    } catch (e) { bad.push(/http_404/.test(e.message) ? 'O Lichess não tem o exercício ' + id : /http_|fetch/i.test(e.message) ? 'Sem resposta do Lichess para ' + (id || 'um exercício') : e.message); }
  }
  return { out, bad };
}
async function mcGo(b, addTo) {
  const say = t => { const m = $('#mcMsg'); if (m) m.textContent = t; }, nm = $('#mcName') ? $('#mcName').value.trim() : ''; let items = [], t = nm, d = '';
  if (!addTo && MCF.tab === 'tema') {
    if (!MCF.th.length) { toast('Escolha pelo menos um tema'); return; }
    const used = new Set(), z = Math.ceil(MCF.n / MCF.th.length); for (const k of MCF.th) for (let i = 0; i < z && items.length < MCF.n; i++) { const p = temaPick(k, used); if (p) items.push(p); }
    items.sort((a, c) => a.r - c.r); t = t || MCF.th.slice(0, 3).map(temaNome).join(', '); d = 'Temas: ' + MCF.th.map(temaNome).join(', ') + '.';
  } else if (addTo || MCF.tab === 'cola') {
    b.disabled = true; let r; try { r = await mcParse($('#mcText').value, n => say('Lendo ' + n + '…')); } catch (e) { r = { out: [], bad: ['Não consegui ler esse texto'] }; } b.disabled = false; if (!$('#mcText')) return;
    if (!r.out.length) { say(r.bad[0] || 'Cole pelo menos um exercício'); return; } items = r.out; if (r.bad.length) toast(plN(r.bad.length, 'linha ignorada', 'linhas ignoradas') + ': ' + r.bad[0]);
  }
  if (addTo) { const n = mcAdd(addTo, items); closeSheet(); toast(n ? plN(n, 'exercício adicionado', 'exercícios adicionados') : 'Esses exercícios já estavam na coleção'); if (S.view === 'colecao') renderColecao(); return; }
  const id = mcNew(t, items, d); closeSheet(); haptic('ok'); location.hash = 'colecao/' + id;
}
/* “Guardar”: põe o exercício da tela, ou um erro de partida, numa coleção */
let GUARD = null;
function guardar(p) {
  GUARD = p; const L = mcRaw().filter(c => !c.del);
  sheet('<h2>Guardar em</h2>' + L.map(c => optRow('data-gcol="' + c.id + '"', esc(c.t), plN(c.it.length, 'exercício', 'exercícios'), c.it.some(x => (x.id || x) === p.id))).join('') + '<label class="spill sm" style="margin-top:12px"><input id="gNew" maxlength="60" placeholder="Nome da nova coleção" aria-label="Nome da nova coleção" autocomplete="off"></label><button type="button" class="bigbtn rose" data-gcol="+">Criar e guardar</button>');
}
const ownColActs = () => '<button type="button" class="cbt" data-mcmore>' + li('mais', 16) + 'Adicionar exercícios</button><button type="button" class="cbt" data-mcren>Renomear</button><button type="button" class="cbt" data-mcdel>Apagar</button>';
const newColBtn = () => '<button type="button" class="btn small newcol" data-mcnew aria-label="Nova coleção">' + li('mais', 16) + 'Nova<span>coleção</span></button>';

document.addEventListener('click', e => {
  const t = e.target; if (!t.closest) return; const q = s => t.closest(s), cur = () => mcRaw().find(x => x.id === S.arg); let m;
  if (q('[data-mcnew]')) { mcOpen(); return; }
  if ((m = q('[data-mctab]'))) { MCF.tab = m.dataset.mctab; mcSheet(); return; }
  if ((m = q('[data-mcth]'))) { const k = m.dataset.mcth, i = MCF.th.indexOf(k); if (i >= 0) MCF.th.splice(i, 1); else MCF.th.push(k); m.setAttribute('aria-pressed', String(i < 0)); return; }
  if ((m = q('[data-mcn]'))) { MCF.n = +m.dataset.mcn; m.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === m))); return; }
  if ((m = q('[data-mcgo]'))) { mcGo(m, m.dataset.mcgo || ''); return; }
  if (q('[data-mcmore]')) { sheet('<h2>Adicionar exercícios</h2>' + mcPasteHtml() + '<button type="button" class="bigbtn rose" data-mcgo="' + esc(S.arg) + '">Adicionar</button>', 'mc'); return; }
  if (q('[data-mcren]')) { const c = cur(); if (c) sheet('<h2>Nome da coleção</h2><label class="spill sm"><input id="mcName" maxlength="60" value="' + esc(c.t) + '" aria-label="Nome da coleção"></label><button type="button" class="bigbtn rose" data-mcrenok>Salvar</button>'); return; }
  if (q('[data-mcrenok]')) { const L = mcRaw(), c = L.find(x => x.id === S.arg), v = $('#mcName').value.trim(); if (c && v) { c.t = v; c.m = Date.now(); mcSave(L); } closeSheet(); renderColecao(); return; }
  if (q('[data-mcdel]')) { const c = cur(); if (c) sheet('<h2>Apagar “' + esc(c.t) + '”?</h2><p class="muted">A coleção some deste aparelho e dos outros sincronizados. Os exercícios que você já resolveu continuam contando.</p><button type="button" class="bigbtn rose" data-mcdelok>Apagar coleção</button><button type="button" class="bigbtn ghost" data-nop>Cancelar</button>'); return; }
  if (q('[data-mcdelok]')) { const id = S.arg, L = mcRaw(), c = L.find(x => x.id === id); if (c) { c.del = 1; c.it = []; c.m = Date.now(); mcSave(L); } store.set('colMine', store.get('colMine', []).filter(x => x !== id)); closeSheet(); toast('Coleção apagada'); location.hash = 'descobrir'; return; }
  if (q('[data-guardar]')) { const A = S.arena; if (A && A.p) guardar(A.p); return; }
  if ((m = q('[data-gerro]'))) { const P = currentP(), i = +m.dataset.gerro, eb = P && P.evs && P.evs[i]; if (!eb || !eb.best) return; const fen = P.fens[i]; guardar({ id: 'x' + hsh(fen + eb.best), fen, mv: [eb.best], r: 0, th: '', t: 'vs ' + P.g.opp + ', lance ' + (Math.floor(i / 2) + 1), first: true, u: '' }); return; }
  if ((m = q('[data-gcol]')) && GUARD) { const id = m.dataset.gcol, p = GUARD; GUARD = null; if (id === '+') mcNew($('#gNew').value, [p]); else if (!mcAdd(id, [p])) { closeSheet(); toast('Já estava nessa coleção'); return; } closeSheet(); haptic('ok'); toast('Guardado'); }
});
