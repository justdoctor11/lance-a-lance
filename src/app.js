(function () {
'use strict';
/*@CHESS@*/
/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const store = {
  get(k, d) { try { const v = localStorage.getItem('lal.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('lal.' + k, JSON.stringify(v)); } catch (e) { /* armazenamento indisponível */ } }
};
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
const pct = x => Math.round(x) + '%';
const kv = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise(res => {
    try { const r = indexedDB.open('lal', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null); }
    catch (e) { res(null); }
  }));
  return {
    async get(k, d) {
      const db = await open(); if (!db) return store.get(k, d);
      return new Promise(res => { try { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result === undefined ? store.get(k, d) : q.result); q.onerror = () => res(store.get(k, d)); } catch (e) { res(store.get(k, d)); } });
    },
    async set(k, v) {
      const db = await open(); if (!db) { store.set(k, v); return; }
      return new Promise(res => { try { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(); t.onerror = () => { store.set(k, v); res(); }; } catch (e) { store.set(k, v); res(); } });
    }
  };
})();
const MEM = { games: {}, an: null };
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- plataforma nativa (Windows / Android) ---------- */
const NATIVE = window.native ? window.native : (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) ? {
  platform: 'android',
  fetchText: async url => { const r = await fetch(url, { headers: { Accept: 'application/json, application/x-chess-pgn, */*' } }); if (r.status === 404) throw { code: 'nouser' }; if (!r.ok) throw { code: 'http_' + r.status }; return r.text(); }
} : null;
if (NATIVE) document.documentElement.classList.add('native', 'native-' + NATIVE.platform);

/* ---------- dados ---------- */
const SEEDX = window.__SEED || {}, seedJ = k => { const e = $('#seed-' + k), t = SEEDX[k] || (e && e.textContent); SEEDX[k] = ''; return t ? JSON.parse(t) : null; }; // até a 1.4.5 vinham dentro da página
const SEED_GAMES = seedJ('games') || [];
const SEED_AGG = seedJ('agg');
const SEED_OWNER = ($('#seed-owner') && $('#seed-owner').textContent.trim()) || 'alvess_ma';
const SEED_REP = seedJ('rep');
let AGG = SEED_AGG;
const PLAT = { chesscom: 'Chess.com', lichess: 'Lichess' };
const SEED_AN = seedJ('an') || {};
const S = { me: store.get('me', SEED_OWNER), plat: store.get('plat', 'chesscom'), games: [], an: {}, view: 'inicio', gid: null, ply: 0, flip: null, filter: 'all', puz: 0, src: store.get('plat', 'chesscom') };
const acctKey = () => S.plat + ':' + S.me.toLowerCase();
const isSeed = () => S.plat === 'chesscom' && S.me.toLowerCase() === SEED_OWNER;
function loadData() {
  const map = new Map();
  for (const g of (isSeed() ? SEED_GAMES : []).concat(MEM.games['games:' + acctKey()] || [])) map.set(g.id, g);
  // contas combinadas: as partidas das outras contas entram sem rating (ratings de sites diferentes não se comparam)
  let extra = false;
  if (store.get('combine', false)) for (const a of store.get('accts', [])) { const k = a.p + ':' + a.u.toLowerCase(); if (k === acctKey()) continue; for (const g of MEM.games['games:' + k] || []) if (!map.has(g.id)) { map.set(g.id, Object.assign({}, g, { pf: a.p, mR: null, oR: null, pmR: g.mR, poR: g.oR })); extra = true; } }
  S.games = Array.from(map.values()).sort((a, b) => b.end - a.end);
  S.an = Object.assign({}, SEED_AN, MEM.an || {});
  AGG = isSeed() && SEED_AGG && !extra ? SEED_AGG : computeAgg(S.games);
}
function computeAgg(games) {
  const A = { total: games.length, byTc: {}, byColor: { w: { W: 0, D: 0, L: 0 }, b: { W: 0, D: 0, L: 0 } }, lossHow: {}, winHow: {}, openings: [], rating: { rapid: [], blitz: [] } };
  const ops = {};
  for (const g of games.slice().sort((a, b) => a.end - b.end)) {
    const k = resultOf(g).k;
    const t = A.byTc[g.tc] = A.byTc[g.tc] || { W: 0, D: 0, L: 0 }; t[k]++;
    A.byColor[g.c][k]++;
    if (k === 'L') A.lossHow[g.res] = (A.lossHow[g.res] || 0) + 1;
    if (k === 'W') A.winHow[g.oRes] = (A.winHow[g.oRes] || 0) + 1;
    const nm = String(g.op || g.eco || 'Abertura').replace(/\s*\.\.\..*$/, '').replace(/\s\d+\..*$/, '').trim();
    const o = ops[nm + '|' + g.c] = ops[nm + '|' + g.c] || { name: nm, color: g.c, W: 0, D: 0, L: 0, n: 0 }; o[k]++; o.n++;
    if (A.rating[g.tc] && g.mR) A.rating[g.tc].push([g.end, g.mR]);
  }
  A.openings = Object.values(ops).sort((a, b) => b.n - a.n).slice(0, 14);
  for (const k of ['rapid', 'blitz']) { const r = A.rating[k]; if (r.length > 240) { const st = r.length / 240; const t = []; for (let i = 0; i < 240; i++) t.push(r[Math.floor(i * st)]); t.push(r[r.length - 1]); A.rating[k] = t; } }
  return A;
}
function acctLabel() { return S.me + ' · ' + PLAT[S.plat]; }
async function hydrate() {
  if (!MEM.an) MEM.an = await kv.get('an', {});
  if (!MEM.hum) MEM.hum = await kv.get('hum', {});
  const k = 'games:' + acctKey(); if (!MEM.games[k]) MEM.games[k] = await kv.get(k, []);
  if (store.get('combine', false)) for (const a of store.get('accts', [])) { const j = 'games:' + a.p + ':' + a.u.toLowerCase(); if (!MEM.games[j]) MEM.games[j] = await kv.get(j, []); }
}
async function switchAccount(user, plat) {
  const changed = user.toLowerCase() !== S.me.toLowerCase() || plat !== S.plat;
  S.me = user; S.plat = plat; store.set('me', user); store.set('plat', plat); store.set('meT', Date.now()); cloudPrefsPush();
  if (!changed) return false;
  S.gid = null; S.ply = 0; S.flip = null; S.puz = 0; S.limit = 60; S.vx = null; S.vxSetup = null; TRAIN = null;
  await hydrate();
  if (Cloud.on) { try { await cloudPullAccount(); } catch (e) { /* segue local */ } cloudWatchAn(); await cloudLoadReport(); } else REPORT = isSeed() ? SEED_REP : null;
  loadData(); refreshAll(); return true;
}
function refreshAll() {
  $('#acct').textContent = acctLabel(); updateLive(); badgeSoon();
  showView(S.view || 'inicio');
}

/* ---------- xadrez: tabuleiro, ataques, fatos ---------- */
const FILES = 'abcdefgh';
const sqI = s => (s.charCodeAt(0) - 97) + (s.charCodeAt(1) - 49) * 8;
const iSq = i => FILES[i % 8] + ((i >> 3) + 1);
const other = c => c === 'w' ? 'b' : 'w';
const V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const PN = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' };
const ART = { p: 'o', n: 'o', b: 'o', r: 'a', q: 'a', k: 'o' };
const pz = t => ART[t] + ' ' + PN[t];
const SIDE = { w: 'brancas', b: 'pretas' };
const SIDEC = { w: 'Brancas', b: 'Pretas' };
const FIG = { N: '♘', B: '♗', R: '♖', Q: '♕', K: '♔' };
const fig = san => String(san || '').replace(/[NBRQK]/g, c => FIG[c]);
const list = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function parseBoard(fen) {
  const b = new Array(64).fill(null); const rows = fen.split(' ')[0].split('/');
  for (let r = 0; r < 8; r++) { let f = 0; for (const ch of rows[r]) { if (ch >= '1' && ch <= '8') f += +ch; else { b[(7 - r) * 8 + f] = { t: ch.toLowerCase(), c: ch === ch.toUpperCase() ? 'w' : 'b' }; f++; } } }
  return b;
}
const on = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
const KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const KG = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
function attackers(B, idx, color) {
  const res = []; const f = idx % 8, r = idx >> 3;
  const pr = color === 'w' ? r - 1 : r + 1;
  for (const df of [-1, 1]) { const ff = f + df; if (on(ff, pr)) { const p = B[pr * 8 + ff]; if (p && p.c === color && p.t === 'p') res.push(pr * 8 + ff); } }
  for (const [a, b] of KN) { const ff = f + a, rr = r + b; if (on(ff, rr)) { const p = B[rr * 8 + ff]; if (p && p.c === color && p.t === 'n') res.push(rr * 8 + ff); } }
  for (const [a, b] of KG) { const ff = f + a, rr = r + b; if (on(ff, rr)) { const p = B[rr * 8 + ff]; if (p && p.c === color && p.t === 'k') res.push(rr * 8 + ff); } }
  for (const [dirs, types] of [[ORTH, 'rq'], [DIAG, 'bq']]) {
    for (const [a, b] of dirs) {
      let ff = f + a, rr = r + b;
      while (on(ff, rr)) { const p = B[rr * 8 + ff]; if (p) { if (p.c === color && types.includes(p.t)) res.push(rr * 8 + ff); break; } ff += a; rr += b; }
    }
  }
  return res;
}
function hanging(B, color) {
  const out = [];
  for (let i = 0; i < 64; i++) {
    const p = B[i]; if (!p || p.c !== color || p.t === 'k') continue;
    const atk = attackers(B, i, other(color)); if (!atk.length) continue;
    const def = attackers(B, i, color);
    const minA = Math.min.apply(null, atk.map(j => B[j].t === 'k' ? 100 : V[B[j].t]));
    if (minA === 100 && def.length) continue;
    if (!def.length || minA < V[p.t]) out.push({ idx: i, t: p.t, undef: !def.length });
  }
  return out.sort((a, b) => V[b.t] - V[a.t]);
}
function material(B) { const m = { w: 0, b: 0 }; for (const p of B) if (p) m[p.c] += V[p.t]; return m; }
function nonPawn(B) { let s = 0; for (const p of B) if (p && p.t !== 'p' && p.t !== 'k') s += V[p.t]; return s; }
function phaseOf(B, ply) { if (nonPawn(B) <= 20) return 'final'; return ply < 20 ? 'abertura' : 'meio-jogo'; }
function pinsFrom(B, idx) {
  const p = B[idx]; if (!p || !'brq'.includes(p.t)) return [];
  const dirs = p.t === 'r' ? ORTH : p.t === 'b' ? DIAG : ORTH.concat(DIAG); const out = [];
  for (const [a, b] of dirs) {
    let ff = idx % 8 + a, rr = (idx >> 3) + b, first = null;
    while (on(ff, rr)) {
      const q = B[rr * 8 + ff];
      if (q) {
        if (q.c === p.c) break;
        if (!first) { if (q.t === 'k') break; first = { t: q.t, idx: rr * 8 + ff }; }
        else { if (q.t === 'k' || V[q.t] > V[first.t]) out.push({ pinned: first, to: { t: q.t, idx: rr * 8 + ff }, abs: q.t === 'k' }); break; }
      }
      ff += a; rr += b;
    }
  }
  return out;
}
function lineSan(fen, ucis, max) {
  const out = []; if (!ucis || !ucis.length) return out;
  let c; try { c = new Chess(fen); } catch (e) { return out; }
  for (const u of ucis.slice(0, max || 8)) {
    try { const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); out.push({ san: m.san, m: m }); } catch (e) { break; }
  }
  return out;
}
function materialSwing(fen, line, side) {
  if (!line.length) return 0;
  const a = material(parseBoard(fen)), b = material(parseBoard(line[line.length - 1].m.after));
  return (b[side] - b[other(side)]) - (a[side] - a[other(side)]);
}
function legalCount(fen) { try { return new Chess(fen).moves().length; } catch (e) { return 0; } }

function factsFor(fenBefore, m, ply) {
  const B = parseBoard(fenBefore), A = parseBoard(m.after); const me = m.color, op = other(me);
  const F = { castle: null, capture: m.captured || null, check: m.san.includes('+'), mate: m.san.includes('#'), promo: m.promotion || null, threats: [], fork: null, pins: [], myHang: [], develop: false, center: false, earlyQueen: false, kingWalk: false };
  if (m.flags.includes('k')) F.castle = 'curto'; else if (m.flags.includes('q')) F.castle = 'longo';
  const to = sqI(m.to); const mover = m.promotion || m.piece;
  const hb = new Set(hanging(B, op).map(h => h.idx));
  F.threats = hanging(A, op).filter(h => !hb.has(h.idx));
  const tg = [];
  for (let j = 0; j < 64; j++) {
    const p = A[j]; if (!p || p.c !== op) continue;
    if (!attackers(A, j, me).includes(to)) continue;
    if (p.t === 'k' || V[p.t] > V[mover] || !attackers(A, j, op).length) tg.push({ t: p.t, sq: iSq(j) });
  }
  if (tg.length >= 2) F.fork = { by: mover, targets: tg };
  F.pins = pinsFrom(A, to);
  F.myHang = hanging(A, me);
  const home = me === 'w' ? '1' : '8';
  if (ply < 24 && (m.piece === 'n' || m.piece === 'b') && m.from[1] === home) F.develop = true;
  if (ply < 16 && m.piece === 'p' && 'cdef'.includes(m.from[0]) && !m.captured) F.center = true;
  if (ply < 14 && m.piece === 'q' && !m.captured && !F.check) F.earlyQueen = true;
  if (ply < 30 && m.piece === 'k' && !F.castle) F.kingWalk = true;
  return F;
}
function ideaShort(F, m) {
  if (F.mate) return 'dá xeque-mate';
  if (F.fork) return 'faz um garfo em ' + list(F.fork.targets.map(t => PN[t.t] + ' (' + t.sq + ')'));
  if (F.capture) return 'captura ' + pz(F.capture) + ' em ' + m.to + (F.check ? ' com xeque' : '');
  if (F.pins.length) { const p = F.pins[0]; return 'crava ' + pz(p.pinned.t) + ' em ' + iSq(p.pinned.idx) + ' contra ' + (p.to.t === 'k' ? 'o rei' : pz(p.to.t)); }
  if (F.promo) return 'promove a ' + PN[F.promo];
  if (F.check) return 'dá xeque';
  if (F.threats.length) return 'ameaça ' + list(F.threats.slice(0, 2).map(h => pz(h.t) + ' em ' + iSq(h.idx)));
  if (F.castle) return 'roca e protege o rei';
  if (F.develop) return 'desenvolve ' + pz(m.piece);
  return '';
}
function ideaSentences(F, m) {
  const s = [];
  if (F.mate) s.push('Xeque-mate. Fim de jogo.');
  if (F.castle) s.push('Roque ' + F.castle + ': o rei sai do centro e a torre entra no jogo.');
  if (F.capture) s.push('Captura ' + pz(F.capture) + ' em ' + m.to + '.');
  if (F.promo) s.push('Promove o peão a ' + PN[F.promo] + '.');
  if (F.check && !F.mate) s.push('Dá xeque: o adversário é obrigado a responder a ele.');
  if (F.fork) s.push('Garfo: ' + pz(F.fork.by) + ' ataca ' + list(F.fork.targets.map(t => pz(t.t) + ' em ' + t.sq)) + ' ao mesmo tempo.');
  if (F.pins.length) { const p = F.pins[0]; s.push('Crava ' + pz(p.pinned.t) + ' em ' + iSq(p.pinned.idx) + ' contra ' + (p.to.t === 'k' ? 'o rei' : pz(p.to.t)) + (p.abs ? '; cravado contra o rei, ele não pode sair.' : '.')); }
  if (!F.fork && F.threats.length && !F.mate) s.push('Cria ameaça contra ' + list(F.threats.slice(0, 2).map(h => pz(h.t) + ' em ' + iSq(h.idx))) + '.');
  if (F.develop) s.push('Desenvolve ' + pz(m.piece) + ': mais uma peça participando do jogo.');
  if (F.center) s.push('Avança um peão central para ocupar ou disputar o centro.');
  if (F.earlyQueen) s.push('Saída cedo da dama: ela pode virar alvo e fazer você perder tempos.');
  if (F.kingWalk) s.push('Move o rei sem rocar e perde o direito ao roque.');
  if (!s.length) {
    const q = { p: 'Lance de peão: ganha espaço ou prepara a ativação de uma peça.', k: 'Ativa o rei, peça forte quando há poucas peças no tabuleiro.', r: 'Reposiciona a torre em busca de coluna aberta ou mais atividade.', q: 'Reposiciona a dama para uma casa mais ativa.' }[m.piece];
    s.push(q || ('Reposiciona ' + pz(m.piece) + ' para uma casa melhor.'));
  }
  return s;
}

/* ---------- avaliação e classificação ---------- */
function evOf(r) { return r ? { cp: r[0], mate: r[1], best: r[2] && r[2] !== '(none)' ? r[2] : null, pv: r[3] ? String(r[3]).split(' ').filter(Boolean) : [], mated: r[4] || null } : null; }
function wpWhite(e) {
  if (!e) return 50;
  if (e.mate === 0 || e.mated) return e.mated === 'b' ? 100 : e.mated === 'w' ? 0 : 50;
  if (e.mate != null) return e.mate > 0 ? 100 : 0;
  const cp = Math.max(-1500, Math.min(1500, e.cp || 0));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}
function evTxt(e) {
  if (!e) return '—';
  if (e.mate === 0 || e.mated) return e.mated ? '#' : '0,0';
  if (e.mate != null) return (e.mate > 0 ? '+' : '−') + 'M' + Math.abs(e.mate);
  const v = (e.cp || 0) / 100; return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', ',');
}
const isMateFor = (e, side) => e && e.mate != null && e.mate !== 0 && (side === 'w' ? e.mate > 0 : e.mate < 0);
const CLS = { brill: { t: 'Brilhante', s: '!!' }, great: { t: 'Ótimo', s: '!' }, best: { t: 'Melhor', s: '★' }, exc: { t: 'Excelente', s: '✓✓' }, good: { t: 'Bom', s: '✓' }, inacc: { t: 'Imprecisão', s: '?!' }, mistake: { t: 'Erro', s: '?' }, blunder: { t: 'Capivarada', s: '??' }, miss: { t: 'Chance perdida', s: '✕' }, forced: { t: 'Único lance', s: '□' }, book: { t: 'Teoria', s: '≡' }, dz: { t: 'Posição decidida', s: '·' } , hard: { t: 'Chance difícil', s: '◇' }};
const BAD = { inacc: 1, mistake: 1, blunder: 1, miss: 1 };

const PREP = new Map();
function prep(g) {
  let P = PREP.get(g.id); if (P) return P;
  const c = new Chess(); const fens = [c.fen()]; const moves = [];
  for (const san of g.mv.split(' ')) { if (!san) continue; try { const m = c.move(san); moves.push(m); fens.push(c.fen()); } catch (e) { break; } }
  P = { g, fens, moves, evs: null, cls: null, acc: null };
  attachAnalysis(P); PREP.set(g.id, P); return P;
}
/* sacrifício: a peça vai para uma casa onde pode ser capturada com perda real de material */
function isSac(m, fenBefore, ea) {
  const t = m.promotion || m.piece; if (!'nbrq'.includes(t)) return false;
  const A = parseBoard(m.after), to = sqI(m.to), me = m.color, op = other(me);
  const atk = attackers(A, to, op); if (!atk.length) return false;
  const got = m.captured ? V[m.captured] : 0; if (V[t] - got < 2) return false;
  const def = attackers(A, to, me), minA = Math.min.apply(null, atk.map(j => A[j].t === 'k' ? 100 : V[A[j].t]));
  if (def.length && minA >= V[t]) return false; if (minA === 100 && def.length) return false;
  // na linha do motor o material realmente cai (não é só uma troca)
  const line = lineSan(m.after, ea && ea.pv ? ea.pv.slice(0, 4) : []);
  const end = line.length ? line[line.length - 1].m.after : m.after, a0 = material(parseBoard(fenBefore)), a1 = material(parseBoard(end));
  if ((a1[me] - a1[op]) - (a0[me] - a0[op]) > -2) return false;
  try { return new Chess(m.after).moves({ verbose: true }).some(x => x.to === m.to && x.captured); } catch (e) { return false; }
}
function attachAnalysis(P) {
  const raw = S.an[P.g.id];
  if (!raw || raw.length < P.fens.length) { P.evs = null; P.cls = null; P.acc = null; P.asig = ''; return; }
  P.asig = anSig(raw); P.evs = raw.map(evOf); classify(P);
}
function classify(P) {
  const out = [], F = factsOk(P) ? P.facts : null, HU = (MEM.hum || {})[P.g.id] || null;
  for (let i = 0; i < P.moves.length; i++) {
    const m = P.moves[i], side = m.color, eb = P.evs[i], ea = P.evs[i + 1];
    const b = wpWhite(eb), a = wpWhite(ea);
    const wb = side === 'w' ? b : 100 - b, wa = side === 'w' ? a : 100 - a;
    const loss = Math.max(0, wb - wa);
    const uci = m.from + m.to + (m.promotion || '');
    const isBest = !!eb && eb.best === uci;
    let k = isBest ? 'best' : loss < 2 ? 'exc' : loss < 10 ? 'good' : loss < 20 ? 'inacc' : loss < 30 ? 'mistake' : 'blunder';
    if (k !== 'best' && k !== 'exc' && k !== 'good' && (F ? F.forced.has(i) : legalCount(P.fens[i]) === 1)) k = 'forced';
    const prev = out[i - 1];
    if (prev && (prev.k === 'mistake' || prev.k === 'blunder') && BAD[k] && wb >= 60 && wa < wb - 10) k = 'miss';
    if ((k === 'best' || k === 'exc') && loss < 2) {
      if (wb < 92 && wa >= 40 && (F ? F.sac.has(i) : isSac(m, P.fens[i], P.evs[i + 1]))) k = 'brill';
      else if (k === 'best' && prev && (prev.k === 'mistake' || prev.k === 'blunder') && prev.loss >= 20 && wa >= 60) k = 'great';
    }
    let only = false;
    if (k === 'best' && typeof critOf === 'function') { const cr = critOf(P, i); if (cr && cr.gap >= 15 && cr.wp >= 30) { k = 'great'; only = true; } }
    // Maia: chance perdida que menos de 10% dos jogadores do nível achariam não conta como erro
    const hp = HU && HU[i] != null ? HU[i] : null;
    if (k === 'miss' && hp != null && hp < 10) k = 'hard';
    const acc = Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669));
    if (!BAD[k] && k !== 'forced' && i < livroDe(P).n) k = 'book';
    out.push({ k, loss, wb, wa, acc, uci, isBest, only, hp });
  }
  // zona decidida: do primeiro lance em que a partida fica decidida (97%+) e não volta mais
  const w = P.evs.map(wpWhite), N = w.length; let dz = null, dzSide = null;
  const lastSide = w[N - 1] >= 97 ? 'w' : w[N - 1] <= 3 ? 'b' : null;
  if (lastSide) { let j = N - 1; const dec = x => lastSide === 'w' ? x >= 97 : x <= 3; while (j > 0 && dec(w[j - 1])) j--; if (j < N - 2 && j >= 2) { dz = j; dzSide = lastSide; } }
  if (dz != null) for (let i = dz; i < out.length; i++) { out[i].dz = true; if (P.moves[i].color !== dzSide && !BAD[out[i].k] && out[i].k !== 'best' && out[i].k !== 'forced') out[i].k = 'dz'; }
  P.cls = out; P.dz = dz; P.dzSide = dzSide;
  const live = (x, i) => !x.dz || dz == null;
  const accOf = par => { const L = out.filter((x, i) => i % 2 === par && live(x, i)).map(x => x.acc); return L.length ? avg(L) : avg(out.filter((_, i) => i % 2 === par).map(x => x.acc)); };
  P.acc = { w: accOf(0), b: accOf(1) };
}

/* ---------- treinador ---------- */
function coachFor(P, i) {
  const m = P.moves[i], me = m.color, op = other(me), c = P.cls ? P.cls[i] : null;
  const F = factsFor(P.fens[i], m, i);
  const out = { F, idea: ideaSentences(F, m), verdict: [], punish: [], warn: [], best: null, reply: null, plans: plansFor(P, i) };
  if (!P.evs) { out.verdict.push('Esta partida ainda não passou pelo motor. Toque em “Analisar com o motor” para ver avaliação, melhor lance e plano.'); return out; }
  const eb = P.evs[i], ea = P.evs[i + 1];
  const lead = {
    brill: 'Lance brilhante: um sacrifício que o motor aprova. A peça pode ser capturada, mas a compensação vale mais.',
    great: c && c.only ? 'Ótimo lance: era o único que mantinha a posição. O segundo melhor perdia ' + ((typeof critOf === 'function' && critOf(P, i)) ? critOf(P, i).gap : 15) + ' pontos de chance de vitória.' : 'Ótimo lance: o adversário tinha acabado de errar e você encontrou a punição exata.',
    dz: 'Posição já decidida: desde o lance ' + (P.dz != null ? Math.floor(P.dz / 2) + 1 : '') + ' a vantagem das ' + SIDE[P.dzSide || 'w'] + ' não muda o resultado. Aqui o motor vê quase todos os lances como equivalentes; o que conta é o plano mais simples. Esses lances ficam fora da precisão.',
    best: 'Lance do motor: exatamente o que a posição pedia.',
    exc: 'Excelente: praticamente tão bom quanto a escolha do motor.',
    good: 'Lance razoável; existe algo um pouco mais preciso.',
    inacc: 'Imprecisão: a chance estimada de vitória das ' + SIDE[me] + ' caiu ' + Math.round(c.loss) + ' pontos percentuais.',
    mistake: 'Erro: a chance estimada de vitória das ' + SIDE[me] + ' caiu ' + Math.round(c.loss) + ' pontos percentuais.',
    blunder: 'Capivarada: o lance muda o rumo da partida (−' + Math.round(c.loss) + ' pontos percentuais de chance de vitória).',
    miss: 'Chance perdida: o adversário tinha acabado de errar e havia um lance para punir.' + (c.hp != null ? ' ' + Math.round(c.hp) + '% dos jogadores de ~' + humElo(me === P.g.c ? (P.g.mR || P.g.pmR) : (P.g.oR || P.g.poR)) + ' achariam o lance certo.' : ''),
    hard: 'Chance difícil: havia um lance para punir o erro do adversário, mas só ' + Math.round(c.hp || 0) + '% dos jogadores de ~' + humElo(me === P.g.c ? (P.g.mR || P.g.pmR) : (P.g.oR || P.g.poR)) + ' o encontrariam (estimativa do Maia). Não conta como erro.',
    forced: 'Único lance legal na posição.',
    book: 'Lance de teoria: a posição está nos livros de abertura.'
  }[c.k];
  out.verdict.push(lead);
  if (c.k !== 'best' && c.k !== 'book' && c.k !== 'brill' && c.k !== 'great' && c.k !== 'forced' && eb && eb.best && eb.best !== c.uci) {
    const bl = lineSan(P.fens[i], eb.pv.length ? eb.pv : [eb.best]);
    if (bl[0]) {
      const BF = factsFor(P.fens[i], bl[0].m, i); const why = ideaShort(BF, bl[0].m);
      out.best = { san: bl[0].san, line: bl.slice(0, 6), uci: eb.best, why };
      if (isMateFor(eb, me)) out.best.extra = 'Havia mate forçado em ' + Math.abs(eb.mate) + '.';
      else { const R2 = settledSwing(P.fens[i], bl.slice(0, 8), me); out.best.proof = R2; if (R2.sure && R2.v >= 2) out.best.extra = 'Na linha do motor, as ' + SIDE[me] + ' ganham cerca de ' + R2.v + ' pontos de material.'; }
    }
  }
  if (BAD[c.k] && ea && ea.best) {
    const rl = lineSan(m.after, ea.pv.length ? ea.pv : [ea.best]);
    if (rl[0]) {
      const RF = factsFor(m.after, rl[0].m, i + 1); const why = ideaShort(RF, rl[0].m);
      out.reply = { san: rl[0].san, line: rl.slice(0, 8), uci: ea.best };
      let s = 'Agora as ' + SIDE[op] + ' podem responder ' + fig(rl[0].san) + (why ? ', que ' + why : '') + '.';
      if (isMateFor(ea, op)) s += ' Há mate forçado em ' + Math.abs(ea.mate) + '.';
      else { const R2 = settledSwing(m.after, rl.slice(0, 8), op); out.reply.proof = R2; if (R2.sure && R2.v >= 2) s += ' Seguindo a linha do motor, as ' + SIDE[op] + ' ganham cerca de ' + R2.v + ' pontos de material.'; }
      out.punish.push(s);
    }
  }
  if (typeof critOf === 'function') { const cr = critOf(P, i); if (cr && cr.gap >= 15 && cr.wp >= 30 && c.k !== 'great') { const sl = lineSan(P.fens[i], [cr.best]); out.crit = 'Momento crítico: só um lance mantinha a posição' + (sl[0] ? ' (' + fig(sl[0].san) + ')' : '') + '; qualquer outro perdia ' + cr.gap + ' pontos de chance ou mais.'; } }
  if (F.myHang.length && !F.mate && c.k !== 'best' && c.k !== 'exc') {
    const h = F.myHang[0];
    out.warn.push('Atenção: ' + pz(h.t) + ' em ' + iSq(h.idx) + ' ficou ' + (h.undef ? 'sem defesa' : 'atacado por uma peça de menor valor') + '.');
  }
  return out;
}
function plansFor(P, i) { return plansAt(P.fens[i + 1], P.evs ? P.evs[i + 1] : null, i + 1); }
function plansAt(fen, ev, ply) {
  const A = parseBoard(fen), stm = fen.split(' ')[1], opp = other(stm);
  const res = { w: [], b: [] };
  if (ev && ev.best) {
    const l = lineSan(fen, ev.pv.length ? ev.pv : [ev.best]);
    if (l[0]) {
      const BF = factsFor(fen, l[0].m, ply); const sh = ideaShort(BF, l[0].m);
      if (isMateFor(ev, stm)) res[stm].push('Mate forçado em ' + Math.abs(ev.mate) + ': ' + l.slice(0, 5).map(x => fig(x.san)).join(' ') + '.');
      else res[stm].push('Melhor continuação: ' + fig(l[0].san) + (sh ? ', que ' + sh : '') + '.');
    }
  }
  const hang = hanging(A, stm);
  if (hang.length) {
    res[stm].push('Cuidado: ' + pz(hang[0].t) + ' em ' + iSq(hang[0].idx) + ' está ' + (hang[0].undef ? 'sem defesa' : 'mal defendido') + '.');
    res[opp].push('Alvo: ' + pz(hang[0].t) + ' das ' + SIDE[stm] + ' em ' + iSq(hang[0].idx) + '.');
  }
  for (const side of ['w', 'b']) for (const t of strategic(A, side, ply, fen.split(' ')[2])) if (res[side].length < 3) res[side].push(t);
  for (const side of ['w', 'b']) if (!res[side].length) res[side].push(side === stm ? 'Procure melhorar a pior peça e checar as ameaças do adversário antes de agir.' : 'Aguardar o lance do adversário e verificar xeques, capturas e ameaças.');
  return res;
}
function strategic(A, side, ply, rights) {
  rights = rights || '';
  const tips = []; const ph = phaseOf(A, ply); const m = material(A); const diff = m[side] - m[other(side)];
  if (ph === 'abertura') {
    const home = side === 'w' ? 0 : 7; let und = 0;
    for (const [f, t] of [[1, 'n'], [6, 'n'], [2, 'b'], [5, 'b']]) { const p = A[home * 8 + f]; if (p && p.c === side && p.t === t) und++; }
    if (und >= 2) tips.push('Ainda há ' + und + ' peças menores na posição inicial: desenvolva antes de atacar.');
    const k = A.findIndex(p => p && p.t === 'k' && p.c === side);
    if (ply >= 12 && (k === home * 8 + 4 || k === home * 8 + 3)) tips.push(rights.includes(side === 'w' ? 'K' : 'k') || rights.includes(side === 'w' ? 'Q' : 'q') ? 'O rei continua no centro: rocar deve ser prioridade.' : 'Rei preso no centro sem roque: evite abrir colunas perto dele.');
  }
  if (diff >= 3) tips.push('Com ' + diff + ' pontos a mais de material, troque peças e simplifique.');
  else if (diff <= -3) tips.push('Com ' + (-diff) + ' pontos a menos, busque atividade e evite trocas.');
  if (ph === 'final') {
    const pp = passed(A, side);
    tips.push(pp.length ? 'Peão passado em ' + list(pp) + ': empurre com apoio do rei e das peças.' : 'Final: ative o rei, que vira peça de ataque.');
  }
  return tips;
}
function passed(A, side) {
  const out = []; const dir = side === 'w' ? 1 : -1;
  for (let i = 0; i < 64; i++) {
    const p = A[i]; if (!p || p.t !== 'p' || p.c !== side) continue;
    const f = i % 8; let r = (i >> 3) + dir, free = true;
    while (r >= 0 && r < 8 && free) { for (const ff of [f - 1, f, f + 1]) if (on(ff, r)) { const q = A[r * 8 + ff]; if (q && q.t === 'p' && q.c !== side) free = false; } r += dir; }
    if (free) out.push(iSq(i));
  }
  return out;
}

/* ---------- tabuleiro ---------- */
/* ---------- animação, pré-lances e setas: valores medidos no tabuleiro do Chess.com ---------- */
const ANIMS = {
  none: ['Nenhum', 0, 'A peça aparece direto na casa'], slow: ['Lento', 500, 'Meio segundo por lance'], default: ['Médio (padrão)', 180, 'O padrão do Chess.com'], fast: ['Rápido', 100, 'Para partidas curtas'],
  natural: ['Natural', 180, 'Com um rastro fino e longo'], arcade: ['Arcade', 180, 'Com um rastro largo e curto'], dynamic: ['Dinâmico', 180, 'A peça salta ao ser tocada e inclina ao ser arrastada']
};
const panim = () => { const a = store.get('panim', 'default'); return ANIMS[a] ? a : 'default'; };
const preOn = () => store.get('premove', true) !== false;
const UCOL = { arrow: { none: '#ffaa00', shift: '#9fcf3f', ctrl: '#f8553f', alt: '#48c1f9' }, mark: { none: '#eb6150', shift: '#acce59', ctrl: '#ffaa00', alt: '#52b0dc' } };
const PRE_DELAY = 200;
let DRAWING = false;
const drawBtnOn = () => store.get('arrows', true) && matchMedia('(pointer:coarse)').matches;
/* com o botão Setas ligado, o dedo desenha em vez de mover */
function drawMode(v) { DRAWING = !!v; document.querySelectorAll('.board').forEach(b => b.classList.toggle('drawing', DRAWING)); document.querySelectorAll('[data-draw]').forEach(b => b.setAttribute('aria-pressed', String(DRAWING))); }
function boardFen(B, turn, castle) {
  const rows = []; for (let r = 7; r >= 0; r--) { let s = '', n = 0; for (let f = 0; f < 8; f++) { const p = B[r * 8 + f]; if (!p) n++; else { if (n) s += n; n = 0; s += p.c === 'w' ? p.t.toUpperCase() : p.t; } } rows.push(s + (n || '')); }
  return rows.join('/') + ' ' + turn + ' ' + castle + ' - 0 1';
}
/* a posição com os lances da fila já feitos; o que deixou de ser possível fica de fora */
function preFen(fen, q, color) {
  if (!q.length) return fen; const B = parseBoard(fen), x = fen.split(' ');
  for (const m of q) {
    const a = sqI(m.from), b = sqI(m.to), p = B[a]; if (!p || p.c !== color) continue;
    B[a] = null; B[b] = p.t === 'p' && (b >> 3 === 7 || b >> 3 === 0) ? { t: 'q', c: color } : p;
    if (p.t === 'k' && a % 8 === 4 && a >> 3 === b >> 3 && Math.abs(a - b) === 2) { const ra = b > a ? a + 3 : a - 4, rb = (a + b) / 2; if (B[ra] && B[ra].t === 'r' && B[ra].c === color) { B[rb] = B[ra]; B[ra] = null; } }
  }
  return boardFen(B, x[1], x[2] || '-');
}
/* destinos de um pré-lance: tudo que a peça alcançaria, porque a posição ainda vai mudar (inclui retomar numa casa sua) */
function preDests(fen, i) {
  const B = parseBoard(fen), p = B[i], out = []; if (!p) return out; const f = i % 8, r = i >> 3, add = (x, y) => { if (on(x, y)) out.push(iSq(y * 8 + x)); };
  if (p.t === 'p') { const d = p.c === 'w' ? 1 : -1; add(f, r + d); if (r === (d > 0 ? 1 : 6)) add(f, r + 2 * d); add(f - 1, r + d); add(f + 1, r + d); return out; }
  if (p.t === 'n') { for (const [x, y] of KN) add(f + x, r + y); return out; }
  const D = []; if (p.t !== 'b') D.push([1, 0], [-1, 0], [0, 1], [0, -1]); if (p.t !== 'r') D.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
  for (const [x, y] of D) for (let k = 1; k < (p.t === 'k' ? 2 : 8); k++) add(f + x * k, r + y * k);
  if (p.t === 'k' && i === (p.c === 'w' ? 4 : 60)) { const cs = fen.split(' ')[2] || ''; if (cs.includes(p.c === 'w' ? 'K' : 'k')) add(6, r); if (cs.includes(p.c === 'w' ? 'Q' : 'q')) add(2, r); }
  return out;
}
/* seta da pessoa, em casas de tamanho 1: cavalo em L, como no site */
function userArrow(x1, y1, x2, y2, col) {
  const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1), kn = (dx === 1 && dy === 2) || (dx === 2 && dy === 1), P = kn ? [[x1, y1], dy === 2 ? [x1, y2] : [x2, y1]] : [[x1, y1]];
  const [ax, ay] = P[P.length - 1], L = Math.hypot(x2 - ax, y2 - ay) || 1, ux = (x2 - ax) / L, uy = (y2 - ay) / L, bx = x2 - ux * .36, by = y2 - uy * .36, n = v => v.toFixed(3);
  return '<g opacity=".8"><polyline points="' + P.concat([[bx, by]]).map(p => n(p[0]) + ',' + n(p[1])).join(' ') + '" fill="none" stroke="' + col + '" stroke-width=".22"/><polygon points="' + n(x2) + ',' + n(y2) + ' ' + n(bx - uy * .26) + ',' + n(by + ux * .26) + ' ' + n(bx + uy * .26) + ',' + n(by - ux * .26) + '" fill="' + col + '"/></g>';
}

class Board {
  constructor(el) {
    this.el = el; el.classList.add('board'); el.classList.toggle('drawing', DRAWING);
    el.innerHTML = '<div class="layer marks"></div><div class="layer ums"></div><div class="layer pms"></div><div class="layer coords"></div><svg class="layer ptrail" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="layer pieces"></div><svg class="layer arrows" viewBox="0 0 8 8" aria-hidden="true"></svg><svg class="layer uarrows" viewBox="0 0 8 8" aria-hidden="true"></svg>';
    this.L = {}; for (const k of ['marks', 'ums', 'pms', 'coords', 'ptrail', 'pieces', 'arrows', 'uarrows']) this.L[k] = el.querySelector('.' + k);
    this.flip = false; this.items = []; this.fen = null; this.real = null; this.marks = {}; this.arrows = []; this.live = null; this.sel = null; this.drag = null;
    this.queue = []; this.uA = {}; this.uM = {}; this.dw = null; this.dyn = null;
    this.drawCoords(); this.bind(); fxWatch(this);
  }
  xy(i) { const f = i % 8, r = i >> 3; return this.flip ? [7 - f, r] : [f, 7 - r]; }
  tf(i) { const [x, y] = this.xy(i); return 'translate(' + (x * 100) + '%,' + (y * 100) + '%)'; }
  instant(fn) { this.el.classList.add('instant'); fn(); const t = this.itok = {}; requestAnimationFrame(() => requestAnimationFrame(() => { if (this.itok === t) this.el.classList.remove('instant'); })); }
  /* põe uma peça na casa sem deslizar, sem mexer na animação das outras */
  put(it, i) { const s = it.el.style; s.transition = 'none'; s.transform = this.tf(i); void it.el.offsetWidth; s.transition = ''; }
  drawCoords() {
    let h = '';
    for (let k = 0; k < 8; k++) {
      const fi = this.flip ? 7 - k : k, ri = this.flip ? k : 7 - k;
      h += '<span class="cf ' + (k % 2 === 0 ? 'on-d' : 'on-l') + '" style="left:' + (k * 12.5) + '%">' + FILES[fi] + '</span>';
      h += '<span class="cr ' + (k % 2 === 0 ? 'on-l' : 'on-d') + '" style="top:' + (k * 12.5) + '%">' + (ri + 1) + '</span>';
    }
    this.L.coords.innerHTML = h;
  }
  setFlip(f) {
    f = !!f; if (this.flip === f) return; this.flip = f; this.drawCoords(); this.L.ptrail.innerHTML = '';
    this.instant(() => { for (const it of this.items) it.el.style.transform = this.tf(it.idx); });
    this.setMarks(this.marks); this.setArrows(this.arrows); this.drawPre(); this.drawUser(); fxLayout(this);
  }
  /* fen é a posição de verdade; com pré-lances na fila, o que aparece é ela com a fila já jogada */
  setPosition(fen, animate, mute) {
    const was = this.real; this.real = fen;
    if (was !== fen) {
      this.clearUser(); fxPlay(this, was, fen, animate);
      if (animate && was && !mute) { const k = moveSound(was, fen, this.flip); sound(k); if (this.el.closest('#v-analise,#v-treino,#v-biblioteca')) haptic(k === 'cap' ? 'cap' : 'move'); }
    }
    const show = this.queue.length && this.live ? preFen(fen, this.queue, this.live.color) : fen;
    if (show === this.fen) { for (const it of this.items) if (!(this.drag && this.drag.it === it) && !(this.dyn && this.dyn.it === it)) it.el.style.transform = this.tf(it.idx); return; } // lance arrastado e recusado: a peça volta
    if (animate) this.render(show, true); else this.instant(() => this.render(show, false));
  }
  render(fen, animate) {
    const an = panim(), ms = ANIMS[an][1]; if (!ms) animate = false;
    const B = parseBoard(fen), target = []; this.dynStop();
    B.forEach((p, i) => { if (p) target.push({ idx: i, code: p.c + p.t }); });
    const cur = this.items, used = new Array(cur.length).fill(false), next = [], pending = [], slid = [], drop = this.dropped; this.dropped = null;
    for (const t of target) { const j = cur.findIndex((c, k) => !used[k] && c.code === t.code && c.idx === t.idx); if (j >= 0) { used[j] = true; next.push(cur[j]); } else pending.push(t); }
    const create = [];
    for (const t of pending) {
      let best = -1, bd = 99;
      cur.forEach((c, k) => { if (used[k] || c.code !== t.code) return; const d = Math.abs(c.idx % 8 - t.idx % 8) + Math.abs((c.idx >> 3) - (t.idx >> 3)); if (d < bd) { bd = d; best = k; } });
      if (best < 0) { create.push(t); continue; }
      used[best] = true; const it = cur[best], a = it.idx; it.idx = t.idx; next.push(it);
      if (this.drag && this.drag.it === it) this.dragStop();
      if (it.skx) it.skx();
      if (!animate) { this.put(it, t.idx); continue; }
      if (drop !== t.idx && it.el.dataset.sk && this.skGo(it, a, t.idx)) continue;
      it.el.style.transform = this.tf(t.idx);
      if (drop !== t.idx) { slid.push([a, t.idx]); it.el.classList.add('pcgo'); setTimeout(() => it.el.classList.remove('pcgo'), ms); }
    }
    cur.forEach((c, k) => {
      if (used[k]) return; if (this.drag && this.drag.it === c) this.dragStop();
      if (animate) { c.el.classList.add('ghost'); setTimeout(() => c.el.remove(), ms + 20); } else c.el.remove();
    });
    for (const t of create) {
      const el = document.createElement('div'); el.className = 'pc ' + t.code; el.style.transform = this.tf(t.idx); skDress(el, t.code);
      if (animate) { el.classList.add('ghost'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('ghost'))); }
      this.L.pieces.appendChild(el); next.push({ el, idx: t.idx, code: t.code });
    }
    this.items = next; this.fen = fen; fxRide(this);
    if (slid.length && slid.length < 3 && (an === 'natural' || an === 'arcade')) this.trail(slid, an === 'natural', ms);
  }
  /* peça de coleção: já fica na casa nova e o desenho percorre o caminho do seu jeito */
  skGo(it, a, b) {
    const s = this.L.pieces.clientWidth / 8, [x1, y1] = this.xy(a), [x2, y2] = this.xy(b), dx = (x2 - x1) * s, dy = (y2 - y1) * s, h = it.el.querySelector('.skh'); if (!s || !h) return false;
    h.style.transform = 'translate(' + -dx + 'px,' + -dy + 'px)';
    const stop = skPlay(it.el, it.el.dataset.sk, dx, dy, s, () => { it.skx = null; h.style.transform = ''; it.el.classList.remove('pcgo'); });
    if (!stop) { h.style.transform = ''; return false; }
    it.skx = stop; it.el.classList.add('pcgo'); this.put(it, b); return true;
  }
  /* Natural e Arcade: a linha cresce junto com a peça e some depois */
  trail(L, thin, ms) {
    this.L.ptrail.innerHTML = L.map(([a, b]) => { const [x1, y1] = this.xy(a), [x2, y2] = this.xy(b); return '<line x1="' + (x1 + .5) + '" y1="' + (y1 + .5) + '" x2="' + (x2 + .5) + '" y2="' + (y2 + .5) + '" pathLength="1" stroke="#fff" stroke-dasharray="1 2" stroke-linecap="round" stroke-width="' + (thin ? .36 : .56) + '" opacity="0"/>'; }).join('');
    for (const l of this.L.ptrail.children) if (l.animate) { l.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms }); l.animate([{ opacity: .55 }, { opacity: .5, offset: thin ? .26 : .36 }, { opacity: 0 }], { duration: thin ? 680 : 500 }); }
  }
  setMarks(m) { this.marks = m || {}; this.paint(this.marks); }
  paint(m) {
    let h = ''; this.shown = m;
    const add = (sq, cls, inner) => { if (!sq) return; h += '<div class="mk ' + cls + '" style="transform:' + this.tf(sqI(sq)) + '">' + (inner || '') + '</div>'; };
    if (m.last) { add(m.last[0], 'last'); add(m.last[1], 'last'); }
    if (m.ok) add(m.ok, 'ok'); if (m.bad) add(m.bad, 'bad');
    if (m.sel) add(m.sel, 'sel');
    if (m.check) add(m.check, 'chk');
    for (const s of m.risk || []) add(s, 'risk');
    for (const s of m.dots || []) add(s, 'dot');
    for (const s of m.caps || []) add(s, 'cap');
    for (const s of m.pick || []) add(s, 'pick');
    for (const s of m.okp || []) add(s, 'okp');
    for (const s of m.hangp || []) add(s, 'hangp');
    for (const s of m.wrongp || []) add(s, 'wrongp');
    for (const s of m.missp || []) add(s, 'missp');
    for (const s of m.hl || []) add(s[0], 'hl-' + s[1]);
    if (m.badge) add(m.badge.sq, '', '<span class="bdg k-' + m.badge.k + '">' + cci(m.badge.k) + '</span>');
    this.L.marks.innerHTML = h;
  }
  setArrows(list) {
    this.arrows = list || []; let h = '';
    for (const a of this.arrows) {
      const [x1, y1] = this.xy(sqI(a.from)), [x2, y2] = this.xy(sqI(a.to));
      h += '<polygon class="' + a.cls + '" points="' + arrowPts(x1 + .5, y1 + .5, x2 + .5, y2 + .5) + '"></polygon>';
    }
    this.L.arrows.innerHTML = h;
  }
  /* setas e casas marcadas pela pessoa */
  drawUser() {
    const c = s => { const [x, y] = this.xy(sqI(s)); return [x + .5, y + .5]; }, one = (k, col) => userArrow(...c(k.slice(0, 2)), ...c(k.slice(2)), col), d = this.dw;
    const M = Object.entries(this.uM); if (d && d.from === d.to && d.held) M.push([iSq(d.from), UCOL.mark[d.mod]]);
    this.L.ums.innerHTML = M.map(([s, col]) => '<div class="mk" style="transform:' + this.tf(sqI(s)) + ';background:' + col + '"></div>').join('');
    this.L.uarrows.innerHTML = Object.entries(this.uA).map(([k, col]) => one(k, col)).join('') + (d && d.to !== d.from ? one(iSq(d.from) + iSq(d.to), UCOL.arrow[d.mod]) : '');
  }
  clearUser() { if (!Object.keys(this.uA).length && !Object.keys(this.uM).length) return; this.uA = {}; this.uM = {}; this.drawUser(); }
  drawStart(e, i, held) { this.dw = { from: i, to: i, held, mod: e.altKey ? 'alt' : e.ctrlKey ? 'ctrl' : e.shiftKey ? 'shift' : 'none' }; try { this.el.setPointerCapture(e.pointerId); } catch (err) { /* sem captura */ } if (held) this.drawUser(); }
  drawEnd(ok) {
    const d = this.dw; this.dw = null; if (!d) return;
    if (ok) { const mark = d.from === d.to, O = mark ? this.uM : this.uA, k = iSq(d.from) + (mark ? '' : iSq(d.to)), col = UCOL[mark ? 'mark' : 'arrow'][d.mod]; if (O[k] === col) delete O[k]; else O[k] = col; }
    this.drawUser();
  }
  /* pré-lances */
  isPre() { return !!this.live && !!this.live.pm && (!!this.live.pre || this.queue.length > 0); }
  drawPre() { const s = new Set(); for (const m of this.queue) { s.add(m.from); s.add(m.to); } this.L.pms.innerHTML = [...s].map(q => '<div class="mk" style="transform:' + this.tf(sqI(q)) + '"></div>').join(''); }
  addPre(a, b) { this.queue.push({ from: iSq(a), to: iSq(b) }); sound('pre'); this.render(preFen(this.real, this.queue, this.live.color), true); this.drawPre(); this.arm(); }
  clearPre() {
    clearTimeout(this.pmT); this.pmT = 0; if (!this.queue.length) return false;
    this.queue = []; this.drawPre(); if (this.real && this.real !== this.fen) this.render(this.real, true); return true;
  }
  /* chegou a vez: joga o primeiro da fila, ou desfaz tudo se ele não vale mais */
  arm() {
    if (this.pmT || !this.queue.length || !this.live || this.live.pre) return;
    this.pmT = setTimeout(() => {
      this.pmT = 0; const L = this.live; if (!L || L.pre || !this.queue.length) return;
      const m = this.queue[0]; if (!(this.realDests()[m.from] || []).includes(m.to)) { this.unselect(); this.clearPre(); return; }
      this.queue.shift(); this.drawPre(); L.onMove(m.from, m.to);
    }, PRE_DELAY);
  }
  /* cfg: { color, dests, marks, onMove, pm: aceita pré-lances, pre: é a vez do adversário } */
  setLive(cfg) {
    const keep = !!(cfg && cfg.pm && this.live && this.live.pm), s = this.sel; this.live = cfg; this.sel = null; this.el.classList.toggle('live', !!cfg);
    if (!cfg || !cfg.pm) this.clearPre();
    if (keep && s != null) { const p = parseBoard(this.fen)[s]; if (p && p.c === cfg.color) this.select(s); else this.paint(this.marks); }
    this.arm();
  }
  sqAt(e) {
    const r = this.el.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return null;
    return (this.flip ? y : 7 - y) * 8 + (this.flip ? 7 - x : x);
  }
  realDests() { if (typeof this.live.dests === 'function') this.live.dests = this.live.dests(); return this.live.dests; }
  targets(i) { if (!this.live) return []; return this.isPre() ? preDests(this.fen, i) : this.realDests()[iSq(i)] || []; }
  select(i) {
    this.sel = i; const B = parseBoard(this.fen), d = this.targets(i).filter(s => { const p = B[sqI(s)]; return !p || p.c !== this.live.color; });
    this.paint(Object.assign({}, this.live.marks || {}, { sel: iSq(i), dots: d.filter(s => !B[sqI(s)]), caps: d.filter(s => B[sqI(s)]) }));
  }
  unselect() { this.sel = null; if (this.live) this.setMarks(this.live.marks || {}); }
  /* Dinâmico: a peça tocada vai de 125% a 100% em 0,2 s e, arrastada, inclina até 10° conforme a velocidade */
  dynStart(it) {
    if (panim() !== 'dynamic') return; this.dynStop();
    const d = this.dyn = { it, t0: performance.now(), t: performance.now(), rot: 0, goal: 0, last: 0, over: false, x: null, px: null };
    it.el.style.transition = 'none';
    const step = () => {
      if (this.dyn !== d) return; const now = performance.now(), dt = Math.max(0, (now - d.t) / 1000), k = Math.min(1, (now - d.t0) / 200) - 1; d.t = now;
      const sc = 1.25 - .25 * (k * k * (2.70158 * k + 1.70158) + 1), v = d.x != null && d.px != null ? d.x - d.px : 0; d.px = d.x;
      if (Math.abs(v) > 1) { d.last = Math.abs(v); d.over = false; d.goal = Math.max(-10, Math.min(10, d.rot + v * .3)); }
      else {
        if (!d.over && Math.abs(d.rot) < .3) { d.goal = -Math.sign(d.rot) * d.last * .03; d.over = true; }
        else d.goal -= Math.sign(d.rot) * Math.min(1, Math.abs(d.rot) / 10) * 400 * dt;
        if (Math.abs(d.goal) < .3) { d.goal = 0; d.over = false; }
      }
      d.rot += .15 * (d.goal - d.rot); const held = this.drag && this.drag.it === it;
      if (!held && k >= 0 && Math.abs(d.rot) < .05) { this.dynStop(); return; }
      it.el.style.transform = (held && this.drag.tf || this.tf(it.idx)) + ' rotate(' + d.rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      requestAnimationFrame(step);
    };
    step();
  }
  dynStop() { const d = this.dyn; if (!d) return; this.dyn = null; d.it.el.style.transform = this.drag && this.drag.it === d.it && this.drag.tf || this.tf(d.it.idx); void d.it.el.offsetWidth; d.it.el.style.transition = ''; }
  /* larga a peça de volta na casa dela */
  dragStop() { const d = this.drag; if (!d) return; this.dynStop(); this.drag = null; d.it.el.classList.remove('drag'); d.it.el.style.transform = this.tf(d.it.idx); }
  play(a, b) { if (this.isPre()) this.addPre(a, b); else this.live.onMove(iSq(a), iSq(b)); }
  bind() {
    const el = this.el; let raf = 0, lastEv = null, hold = 0, hx = 0, hy = 0; const unhold = () => { clearTimeout(hold); hold = 0; };
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointerdown', e => {
      unhold(); const i = this.sqAt(e); if (i == null || e.button === 1 || e.button > 2 || this.dw) return;
      const can = store.get('arrows', true);
      if (e.button === 2 || (DRAWING && can)) {
        e.preventDefault(); if (this.drag) { this.dragStop(); this.unselect(); return; }
        if (e.button === 2 && this.queue.length) { this.unselect(); this.clearPre(); return; }
        if (this.sel != null) this.unselect(); if (can) this.drawStart(e, i); return;
      }
      this.clearUser();
      const p = this.fen ? parseBoard(this.fen)[i] : null, mine = !!this.live && !!p && p.c === this.live.color;
      // com o dedo: segurar numa casa que não é de peça sua começa uma seta
      if (e.pointerType !== 'mouse' && can && !mine && !(this.live && this.sel != null && this.targets(this.sel).includes(iSq(i)))) { hx = e.clientX; hy = e.clientY; hold = setTimeout(() => { hold = 0; haptic('move'); this.drawStart(e, i, true); }, 420); }
      if (!this.live) return; const pre = this.isPre();
      if (this.sel != null && !(pre && mine) && this.targets(this.sel).includes(iSq(i))) {
        if (!pre && confirmOn() && this.pend !== i) { this.pend = i; this.paint(Object.assign({}, this.shown, { okp: [iSq(i)] })); haptic('move'); return; }
        const f = this.sel; this.pend = null; this.unselect(); this.play(f, i); return;
      }
      this.pend = null;
      if (mine) {
        this.select(i); boardInView(el);
        const it = this.items.find(x => x.idx === i);
        if (it) { if (it.skx) it.skx(); this.drag = { i, it, moved: false, x: e.clientX, y: e.clientY }; this.dynStart(it); try { el.setPointerCapture(e.pointerId); } catch (err) { /* sem captura */ } }
      } else { this.unselect(); if (pre) this.clearPre(); }
    });
    el.addEventListener('pointermove', e => {
      if (hold && Math.hypot(e.clientX - hx, e.clientY - hy) > 8) unhold();
      if (this.dw) { const t = this.sqAt(e); if (t != null && t !== this.dw.to) { this.dw.to = t; this.drawUser(); } return; }
      if (!this.drag) return; if (e.buttons & 2) { this.dragStop(); this.unselect(); return; }
      lastEv = e;
      if (!this.drag.moved && Math.hypot(e.clientX - this.drag.x, e.clientY - this.drag.y) < 4) return;
      if (!this.drag.moved) { this.drag.moved = true; this.drag.it.el.classList.add('drag'); }
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0; if (!this.drag || !lastEv) return;
        const r = el.getBoundingClientRect();
        const px = (lastEv.clientX - r.left) / r.width * 8 - .5, py = (lastEv.clientY - r.top) / r.height * 8 - .5;
        const tf = this.drag.tf = 'translate(' + (px * 100) + '%,' + (py * 100) + '%)';
        if (this.dyn && this.dyn.it === this.drag.it) this.dyn.x = lastEv.clientX; else this.drag.it.el.style.transform = tf;
      });
    });
    const end = e => {
      unhold(); if (this.dw) { this.drawEnd(e.type === 'pointerup'); return; }
      const d = this.drag; if (!d) return;
      if (!d.moved) { this.drag = null; return; }
      const t = e.type === 'pointerup' ? this.sqAt(e) : null;
      if (t == null || t === d.i || !this.targets(d.i).includes(iSq(t))) { this.dragStop(); return; }
      this.dynStop(); this.drag = null; d.it.el.classList.remove('drag'); this.unselect(); this.put(d.it, t);
      this.dropped = t; this.play(d.i, t); this.dropped = null;
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
}
// no celular a barra de abas fica por cima do fim da página: ao pegar uma peça, o tabuleiro sobe para ficar inteiro à vista
function boardInView(el) {
  const nav = document.getElementById('bnav'); if (!nav || !nav.offsetParent) return;
  const r = el.getBoundingClientRect(), top = nav.getBoundingClientRect().top - 8;
  if (r.bottom > top && r.top > 60) window.scrollBy({ top: Math.min(r.bottom - top, r.top - 60), behavior: 'smooth' });
}
function arrowPts(x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux;
  const w = .16, hw = .44, hl = .44;
  const ex = x2 - ux * .12, ey = y2 - uy * .12, sx = x1 + ux * .28, sy = y1 + uy * .28, bx = ex - ux * hl, by = ey - uy * hl;
  const P = [[sx + px * w / 2, sy + py * w / 2], [bx + px * w / 2, by + py * w / 2], [bx + px * hw / 2, by + py * hw / 2], [ex, ey], [bx - px * hw / 2, by - py * hw / 2], [bx - px * w / 2, by - py * w / 2], [sx - px * w / 2, sy - py * w / 2]];
  return P.map(p => p[0].toFixed(3) + ',' + p[1].toFixed(3)).join(' ');
}

/* ---------- motor no navegador ---------- */
const mkEngine = () => ({
  w: null, ready: null, busy: Promise.resolve(), h: null, elo: 0,
  init() {
    if (!this.ready) this.ready = this.start('engine/sf.js').catch(() => this.start('engine/sf-asm.js'));
    return this.ready;
  },
  start(path) {
    return new Promise((res, rej) => {
      let w; try { w = new Worker(path); } catch (e) { rej(e); return; }
      const t = setTimeout(() => { w.terminate(); rej(new Error('timeout')); }, 25000);
      w.onmessage = e => { const l = String(e.data); if (this.h) this.h(l); if (l === 'uciok') { clearTimeout(t); this.w = w; w.postMessage('setoption name Hash value 32'); res(); } };
      w.onerror = e => { clearTimeout(t); w.terminate(); rej(e); };
      w.postMessage('uci');
    });
  },
  go(fen, ms, opts) {
    const elo = (opts && opts.elo) || 0, multi = (opts && opts.multi) || 1;
    const run = () => new Promise(res => {
      let last = null; const turn = fen.split(' ')[1], lines = [];
      const parse = l => { let cp = null, mate = null; const mm = l.match(/score (cp|mate) (-?\d+)/); if (mm) { if (mm[1] === 'cp') cp = +mm[2]; else mate = +mm[2]; } const s = turn === 'w' ? 1 : -1; return { cp: cp == null ? null : cp * s, mate: mate == null ? null : mate * s, pv: l.split(' pv ')[1].trim().split(' ').slice(0, 8) }; };
      this.h = l => {
        if (l.startsWith('info') && l.includes(' pv ') && l.includes(' score ')) { const mp = l.match(/ multipv (\d+)/), k = mp ? +mp[1] : 1; if (k === 1) last = l; if (multi > 1) lines[k - 1] = parse(l); }
        if (l.startsWith('bestmove')) {
          this.h = null; let cp = null, mate = null, pv = [];
          if (last) { const x = parse(last); cp = x.cp; mate = x.mate; pv = x.pv; }
          const best = l.split(' ')[1];
          res({ cp, mate, best: best === '(none)' ? null : best, pv, lines: multi > 1 ? lines : null });
        }
      };
      if ((this.mpv || 1) !== multi) { this.w.postMessage('setoption name MultiPV value ' + multi); this.mpv = multi; }
      if (this.elo !== elo) { if (elo) { this.w.postMessage('setoption name UCI_LimitStrength value true'); this.w.postMessage('setoption name UCI_Elo value ' + elo); } else this.w.postMessage('setoption name UCI_LimitStrength value false'); this.elo = elo; }
      this.w.postMessage('position fen ' + fen); this.w.postMessage('go movetime ' + ms);
    });
    const p = this.busy.then(run); this.busy = p.catch(() => {}); return p;
  },
  quit() { if (this.w) this.w.terminate(); this.w = null; this.ready = null; this.h = null; }
});
const Engine = mkEngine();
/* análise em paralelo: no computador, até três motores dividem as posições de uma partida e o principal
   fica livre para jogar; no celular segue um só, pela bateria. Cada posição recebe o mesmo tempo de sempre. */
const EPOOL = { L: null, use: 0, t: 0 };
function epoolN() {
  if (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) return 1;
  const c = navigator.hardwareConcurrency || 2, m = navigator.deviceMemory || 8; return m < 4 || c < 4 ? 1 : c < 8 ? 2 : 3;
}
async function epoolGet() {
  const n = epoolN(); if (n < 2) { await Engine.init(); return [Engine]; }
  if (!EPOOL.L) EPOOL.L = Promise.all(Array.from({ length: n }, async () => { const e = mkEngine(); try { await e.init(); return e; } catch (x) { return null; } })).then(L => L.filter(Boolean));
  const L = (await EPOOL.L).filter(e => e.w); if (L.length) return L;
  EPOOL.L = null; await Engine.init(); return [Engine];
}
/* avalia várias posições: job(j) devolve o FEN (ou null para pular); done(j, r) recebe cada resultado */
async function epoolRun(n, ms, job, done) {
  EPOOL.use++; clearTimeout(EPOOL.t);
  try {
    const L = await epoolGet(), volta = []; let next = 0;
    const um = async (e, k) => {
      for (;;) {
        while (k && S.view === 'arena') await sleep(400); // jogando: só um motor trabalha por trás
        const j = volta.length ? volta.pop() : next < n ? next++ : -1; if (j < 0) return;
        const fen = job(j); if (!fen) { done(j, null); continue; }
        const r = await Promise.race([e.go(fen, ms), sleep(ms * 6 + 10000)]);
        if (!r) { volta.push(j); if (e !== Engine) e.quit(); throw new Error('motor parado'); }
        done(j, r);
      }
    };
    const R = await Promise.allSettled(L.map(um)); if (R.every(x => x.status === 'rejected')) throw R[0].reason;
    if (volta.length) { await Engine.init(); await um(Engine, 0); }
  } finally {
    if (!--EPOOL.use) EPOOL.t = setTimeout(async () => { const L = EPOOL.L; if (!L || EPOOL.use) return; EPOOL.L = null; (await L).forEach(e => e.quit()); }, 45000);
  }
}
const ANALYZING = new Map();
async function analyzeGame(g, onProg) {
  if (ANALYZING.has(g.id)) return ANALYZING.get(g.id);
  const job = (async () => {
    const P = prep(g), N = P.fens.length, evs = new Array(N); let feitas = 0;
    await epoolRun(N, 220, i => {
      let c; try { c = new Chess(P.fens[i]); } catch (e) { c = null; }
      if (c && c.isGameOver()) { evs[i] = c.isCheckmate() ? [null, 0, null, '', c.turn()] : [0, null, null, '', null]; return null; }
      return P.fens[i];
    }, (i, r) => { if (r) evs[i] = [r.cp, r.mate, r.best, r.pv.join(' '), null]; if (onProg) onProg(++feitas / N * .8); });
    S.an[g.id] = evs;
    MEM.an = MEM.an || {}; MEM.an[g.id] = evs; kv.set('an', MEM.an); setTimeout(cloudPushLocalAn, 0); gsSchedule();
    attachAnalysis(P); TRAIN = null; gpTouch(g);
    // confere os lances marcados com análise mais longa antes de entregar os rótulos
    try { await deepVerify(g, p => { if (onProg) onProg(.8 + .2 * p); }); } catch (e) { /* fica com a análise rápida */ }
    return P;
  })();
  ANALYZING.set(g.id, job);
  try { return await job; } finally { ANALYZING.delete(g.id); }
}

/* ---------- textos ---------- */
const TC = { rapid: 'Rápida', blitz: 'Blitz', bullet: 'Bullet', daily: 'Diária', classical: 'Clássica' };
const tcLabel = g => (TC[g.tc] || 'Partida') + (g.tc !== 'daily' && +g.ctl ? ' ' + Math.round(+g.ctl / 60) + ' min' : '');
const DFMT = [new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }), new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })], DCACHE = new Map();
const dateLabel = (t, y) => { const k = t + (y ? 'y' : ''); let v = DCACHE.get(k); if (v == null) { v = DFMT[y ? 1 : 0].format(new Date(t * 1000)).replace('.', ''); if (DCACHE.size > 5000) DCACHE.clear(); DCACHE.set(k, v); } return v; };
const HOW = { checkmated: 'por mate', resigned: 'por desistência', timeout: 'por tempo', abandoned: 'por abandono', lose: '', lost: '' };
const DRAWS = { agreed: 'Empate combinado', repetition: 'Empate por repetição', stalemate: 'Afogamento', insufficient: 'Empate: material insuficiente', '50move': 'Empate: regra dos 50 lances', timevsinsufficient: 'Empate: tempo vs. material insuficiente' };
function resultOf(g) {
  if (g.res === 'win') return { k: 'W', short: 'V', label: 'Vitória ' + (HOW[g.oRes] || '') };
  if (DRAWS[g.res]) return { k: 'D', short: 'E', label: DRAWS[g.res] };
  return { k: 'L', short: 'D', label: 'Derrota ' + (HOW[g.res] || '') };
}
const OPN = new Map();
function opName(g) { const raw = String(g.op || g.eco || 'Abertura'); let v = OPN.get(raw); if (v == null) { v = opNameRaw(raw); OPN.set(raw, v); } return v; }
function opNameRaw(raw) {
  let s = raw.replace(/\s*\.\.\..*$/, '').replace(/\s\d+\..*$/, '').trim();
  const T = [['Queens Pawn Game', 'Jogo do Peão da Dama'], ['Kings Pawn Game', 'Jogo do Peão do Rei'], ['Kings Pawn Opening', 'Abertura do Peão do Rei'], ['Queens Gambit Declined', 'Gambito da Dama Recusado'], ['Queens Gambit Accepted', 'Gambito da Dama Aceito'], ['Queens Gambit', 'Gambito da Dama'],
    ['Sicilian Defense', 'Defesa Siciliana'], ['Alapin Sicilian Defense', 'Siciliana Alapin'], ['Caro Kann Defense', 'Caro-Kann'], ['Scotch Game', 'Abertura Escocesa'], ['Scotch Gambit', 'Gambito Escocês'], ['Englund Gambit', 'Gambito Englund'], ['Scandinavian Defense', 'Defesa Escandinava'], ['Philidor Defense', 'Defesa Philidor'], ['French Defense', 'Defesa Francesa'], ['Kings Indian Defense', 'Índia do Rei'], ['Alekhine Defense', 'Defesa Alekhine'], ['Alekhines Defense', 'Defesa Alekhine'], ['Modern Defense', 'Defesa Moderna'], ['Pirc Defense', 'Defesa Pirc'], ['Ruy Lopez Opening', 'Ruy López'], ['Ruy Lopez', 'Ruy López'], ['Giuoco Piano Game', 'Giuoco Piano'], ['Italian Game', 'Italiana'], ['Petrovs Defense', 'Defesa Petrov'], ['Russian Game', 'Defesa Petrov'], ['Kings Fianchetto Opening', 'Fianqueto do Rei'], ['Zukertort Opening', 'Abertura Zukertort'], ['Vienna Game', 'Partida Vienense'], ['Four Knights Game', 'Quatro Cavalos'], ['Two Knights Defense', 'Dois Cavalos'], ['Accelerated Dragon', 'Dragão Acelerado'], ['Smith-Morra Gambit', 'Gambito Smith-Morra'],
    ['Exchange Variation', 'variante da troca'], ['Advance Variation', 'variante do avanço'], ['Classical Variation', 'variante clássica'], ['Main Line', 'linha principal'], ['Variation', 'variante'], ['Old Sicilian', 'Siciliana antiga'], ['Advance', 'Avanço'], ['Exchange', 'Troca'], ['Kings Knight', 'Cavalo do Rei'], ['Opening', 'Abertura'], ['Defense', 'Defesa'], ['Gambit', 'Gambito'], ['Attack', 'Ataque'], ['Declined', 'Recusado'], ['Accepted', 'Aceito']];
  for (const [a, b] of T) s = s.replace(new RegExp('\\b' + a.replace(/[-]/g, '\\-') + '\\b', 'g'), b);
  return s;
}

/* ---------- treino: agregação ---------- */
let TRAIN = null;
let AGC = null, AGK = null, AGA = null, AGN = -1;
/* memorizada: é chamada em quase toda tela; não altere o array devolvido */
function analyzedGames() { const n = Object.keys(S.an).length; if (AGC && AGK === S.games && AGA === S.an && AGN === n) return AGC; AGK = S.games; AGA = S.an; AGN = n; return (AGC = S.games.filter(g => S.an[g.id])); }
function buildTraining() {
  if (TRAIN) return TRAIN;
  const tags = { hang: 0, tactic: 0, mate: 0, allowMate: 0, time: 0 }, phase = { abertura: 0, 'meio-jogo': 0, final: 0 }, puzzles = [];
  let userMoves = 0, errs = 0; const accs = [];
  for (const g of analyzedGames()) {
    const P = prep(g); if (!P.cls) continue;
    if (P.acc && P.acc[g.c] != null) accs.push(P.acc[g.c]);
    for (let i = 0; i < P.moves.length; i++) {
      const m = P.moves[i]; if (m.color !== g.c) continue; userMoves++;
      const c = P.cls[i]; if (!BAD[c.k]) continue; errs++;
      const ph = phAt(P, i); phase[ph]++;
      if (g.clk && g.clk[i] != null && +g.ctl && g.clk[i] < +g.ctl * 0.15) tags.time++;
      const eb = P.evs[i], ea = P.evs[i + 1], me = g.c;
      if (isMateFor(eb, me)) tags.mate++;
      if (isMateFor(ea, other(me)) && !isMateFor(eb, other(me))) tags.allowMate++;
      const tf = factsOk(P) && P.facts.tr[i] != null ? P.facts.tr[i] : trFact(P.fens, P.moves, P.evs, i, me);
      if (tf & 1) tags.hang++; if (tf & 2) tags.tactic++;
      if (c.k !== 'inacc' && eb && eb.best) puzzles.push({ a: gAreas(P, i), key: g.id + ':' + i, gid: g.id, ply: i, k: c.k, loss: c.loss, side: me, best: eb.best, played: m.san, mate: isMateFor(eb, me) ? Math.abs(eb.mate) : 0 });
    }
  }
  puzzles.sort((a, b) => b.loss - a.loss);
  const prios = [
    { k: 'hang', n: tags.hang }, { k: 'middle', n: phase['meio-jogo'] }, { k: 'tactic', n: tags.tactic },
    { k: 'mate', n: tags.mate + tags.allowMate, extra: tags.allowMate + ' vezes você permitiu mate; ' + tags.mate + ' vezes havia mate a seu favor.' },
    { k: 'opening', n: phase.abertura }, { k: 'endgame', n: phase.final }, { k: 'time', n: tags.time }
  ].filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  TRAIN = { tags, phase, puzzles, prios, errs, userMoves, games: analyzedGames().length, acc: avg(accs) };
  return TRAIN;
}
const L = 'https://lichess.org/training/';
const LESSONS = {
  hang: { t: 'Material que fica pendurado', d: 'Logo depois do seu lance, o adversário ganhou material.', how: ['Antes de soltar a peça: o que ela ataca e quem pode atacá-la na casa nova?', 'Conte atacantes e defensores da casa. Se o adversário tem mais atacantes, a peça cai.', 'Rotina antes de cada lance: xeques, capturas e ameaças do adversário; depois as suas.'], links: [['Peça pendurada', L + 'hangingPiece'], ['Peça presa', L + 'trappedPiece']] },
  middle: { t: 'Meio-jogo', d: 'A maior parte dos seus erros acontece entre a abertura e o final.', how: ['A cada lance do adversário, pergunte: o que ele quer fazer agora?', 'Escolha um plano simples: melhorar a pior peça, abrir uma coluna para a torre, atacar uma fraqueza.', 'Evite lances "de espera" sem função; todo lance precisa de um motivo.'], links: [['Puzzles de meio-jogo', L + 'middlegame'], ['Ataque descoberto', L + 'discoveredAttack']] },
  tactic: { t: 'Táticas que passaram', d: 'Havia um lance que ganhava material e ele não foi jogado.', how: ['Procure peças desprotegidas e reis expostos: são os alvos das táticas.', 'Garfo: uma peça atacando duas. Cravada: uma peça presa a outra mais valiosa.', 'Faça 10 a 15 puzzles curtos por dia, sempre do mesmo tema por uma semana.'], links: [['Garfo', L + 'fork'], ['Cravada', L + 'pin'], ['Espeto', L + 'skewer']] },
  mate: { t: 'Padrões de mate', d: 'Mates permitidos e mates que estavam disponíveis.', how: ['Rei rocado sem "respiro" (h3 ou g3) é alvo do mate na primeira fileira.', 'Coluna aberta perto do seu rei é sinal de perigo: cubra antes de capturar material.', 'Antes de cada lance, conte os xeques do adversário.'], links: [['Mate em 1', L + 'mateIn1'], ['Mate em 2', L + 'mateIn2'], ['Mate na 1ª fileira', L + 'backRankMate']] },
  opening: { t: 'Abertura', d: 'Erros nos primeiros 10 lances.', how: ['Desenvolva cavalos e bispos antes de mover a mesma peça duas vezes.', 'Roque cedo; evite saídas de dama antes do lance 6.', 'Para cada abertura do seu repertório, conheça o plano, não só os lances.'], links: [['Puzzles de abertura', L + 'opening'], ['Exercícios guiados', 'https://lichess.org/practice']] },
  endgame: { t: 'Finais', d: 'Erros com poucas peças no tabuleiro.', how: ['No final o rei é peça de ataque: centralize-o.', 'Peão passado deve avançar, com apoio do rei.', 'Em finais de torre, torre atrás do peão passado.'], links: [['Puzzles de final', L + 'endgame'], ['Finais de torre', L + 'rookEndgame'], ['Exercícios guiados', 'https://lichess.org/practice']] },
  time: { t: 'Relógio', d: 'Erros cometidos com menos de 15% do tempo inicial.', how: ['Gaste mais tempo nos momentos críticos (trocas, sacrifícios, rei exposto) e menos em lances óbvios.', 'No blitz, decida com regras simples: xeques, capturas, ameaças.', 'Jogue partidas com incremento (3+2, 10+5) para treinar sem perder no tempo.'], links: [['Puzzle Storm', 'https://lichess.org/storm']] }
};

/* ---------- navegação ---------- */
const VIEWS = ['inicio', 'rota', 'guia', 'ficha', 'todos', 'descobrir', 'colecao', 'treinador', 'perfil', 'loja', 'ajustes', 'jornada', 'mesa', 'relogio', 'painel', 'partidas', 'analise', 'treino', 'arena', 'stats', 'conquistas', 'academia', 'repertorio', 'biblioteca'];
function route() {
  let h = (location.hash || '').replace('#', ''); try { h = decodeURIComponent(h); } catch (e) { /* endereço quebrado */ }
  const [name, ...rest] = h.split('/'), v = VIEWS.includes(name) ? name : 'inicio', arg = v === name ? rest.join('/') : '', same = arg === (S.arg || ''); S.arg = arg;
  closeSheet();
  if (v === S.view && $('#v-' + v).classList.contains('on')) { if (!same) { shellShow(v); window.scrollTo(0, 0); } return; }
  showView(v);
}
/* Troca de aba: a aba aparece no mesmo toque; só reconstrói se os dados mudaram, e depois do primeiro quadro. */
const VKEY = {};
function dataKey() { return acctKey() + ':' + S.games.length + ':' + (S.games[0] ? S.games[0].id : '') + ':' + Object.keys(S.an).length; }
function viewKey(v) {
  const b = dataKey(), today = JSON.stringify(store.get('act', {})[dayKey(new Date())] || {}) + ':' + dailyCount();
  if (v === 'painel') return b + ':' + today;
  if (v === 'partidas') return b + ':' + S.filter + ':' + (S.limit || 60) + ':' + ANALYZING.size;
  if (v === 'analise') return S.vx || S.guess || S.pendingGuess || S.shownGid !== S.gid || S.shownPly !== S.ply ? null : b + ':' + S.gid;
  if (v === 'treino') return S.pendingReview || S.pendingWarm || S.pendingPz ? null : b + ':' + Object.keys(CRIT).length + ':' + today + ':' + JSON.stringify(store.get('arena', {})).length + ':' + store.get('xbest', 0) + ':' + JSON.stringify(store.get('rep', {})).length + ':' + (repReady() ? 1 : 0);
  if (v === 'stats') return b;
  if (v === 'repertorio') return b + ':' + REP.c + ':' + REP.path.join(' ') + ':' + JSON.stringify(store.get('rep', {})).length + ':' + (repReady() ? 1 : 0) + repAbK();
  if (v === 'academia') return S.acPane || ANALYZING.size || CRITING.size ? null : b + ':' + Object.keys(CRIT).length + ':' + ['capi', 'mem', 'tempo', 'libDone', 'aulas', 'accts', 'combine', 'libR'].map(k => JSON.stringify(store.get(k, 0)).length).join('.');
  return null;
}
function renderView(v) {
  if (v === 'painel') renderPainel();
  if (v === 'partidas') renderPartidas();
  if (v === 'analise') renderAnalise();
  if (v === 'treino') renderTreino();
  if (v === 'arena') renderArena();
  if (v === 'stats') renderStats();
  if (v === 'conquistas') renderConquistas();
  if (v === 'academia') renderAcademia();
  if (v === 'repertorio') renderRepertorio();
  if (v === 'biblioteca') renderBiblioteca();
}
function showView(v) {
  const first = !S.view, prev = S.view;
  // transição com direção também nos toques da barra (como no gesto de deslizar)
  if (!S.swipeDir && prev && prev !== v && typeof SWIPE_ORDER !== 'undefined') { const a = SWIPE_ORDER.indexOf(prev), b = SWIPE_ORDER.indexOf(v); if (a >= 0 && b >= 0) S.swipeDir = b > a ? 1 : -1; }
  S.view = v;
  const swap = () => { for (const x of VIEWS) $('#v-' + x).classList.toggle('on', x === v); swipeMark($('#v-' + v)); window.scrollTo(0, 0); shellShow(v); };
  if (v !== 'analise' && S.guess) S.guess = null;
  requestAnimationFrame(movePill);
  const k = viewKey(v);
  // a tela nova só aparece já desenhada: troca e desenho no mesmo passo, sem quadro com conteúdo velho
  if (k && VKEY[v] === k) { S.vtok = null; swap(); if (v === 'painel') renderHero(); return; }
  const run = () => { if (S.view !== v) return; swap(); renderView(v); VKEY[v] = viewKey(v); };
  if (first) run(); else { const tok = S.vtok = {}; requestAnimationFrame(() => setTimeout(() => { if (S.vtok === tok) run(); }, 0)); }
}
const PILLMQ = matchMedia('(max-width: 899px)');
function movePill() {
  if (PILLMQ.matches) return;
  const nav = $('#tabs'), a = $('#tabs a[aria-current="page"]'), pill = $('#tabs .pill');
  if (!a || !nav.offsetParent) return;
  pill.style.width = a.offsetWidth + 'px'; pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
}
function openGame(id, ply) {
  S.vx = null; S.vxSetup = null; S.gid = id; const P = prep(gameById(id)); S.ply = ply != null ? ply : 0; S.rvFor = id; S.rvSum = S.ply === 0; S.flip = null;
  if (location.hash === '#analise') { S.view = ''; route(); } else location.hash = 'analise';
  return P;
}

/* ---------- PAINEL ---------- */
/* Prepara as partidas analisadas em pequenos lotes, sem travar a tela. */
let WARMING = null;
const analyzedReady = () => analyzedGames().every(g => PREP.has(g.id));
function warmPrep() { return gpReadyP(); }
function warmPrepLocal() {
  if (WARMING) return WARMING;
  WARMING = new Promise(res => {
    const todo = analyzedGames().filter(g => !PREP.has(g.id));
    const step = () => { const t = performance.now(); while (todo.length && performance.now() - t < 14) prep(todo.shift()); if (todo.length) setTimeout(step, 0); else { WARMING = null; TRAIN = null; res(); } };
    setTimeout(step, 0);
  });
  return WARMING;
}
const CALC = '<p class="muted">Calculando…</p>';
const CARDM = {};
function memoCard(name, fn) { const k = gpKey(); const m = CARDM[name]; if (m && m[0] === k) return m[1]; const h = fn(); CARDM[name] = [k, h]; return h; }
/* contêineres que só recebem HTML pronto: se o HTML novo é igual ao atual, não refaz o DOM (nem o layout) */
function dedupeHtml(el) {
  if (!el || el.__dd) return; el.__dd = true;
  const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  Object.defineProperty(el, 'innerHTML', { configurable: true, get() { return d.get.call(this); }, set(v) { v = String(v); if (this.__h === v && this.__hn === this.childNodes.length) return; d.set.call(this, v); this.__h = v; this.__hn = this.childNodes.length; } });
}
function renderPainel() {
  renderHero();
  const ready = analyzedReady();
  if (!ready) warmPrep().then(() => { if (S.view === 'painel') renderPainel(); });
  const T = ready ? buildTraining() : null;
  const empty = !S.games.length;
  $('#pnEmpty').hidden = !empty; $('#pnBody').hidden = empty;
  if (empty) {
    $('#pnEmptyMsg').textContent = 'Ainda não há partidas de ' + S.me + ' no ' + PLAT[S.plat] + ' aqui. Sincronize pelo app Claude para computador ou cole o PGN das suas partidas.';
    return;
  }
  const r = AGG.rating, rapid = r.rapid || [], blitz = r.blitz || [];
  const ends = S.games.map(g => g.end);
  $('#pnSub').textContent = AGG.total + ' partidas de ' + S.me + ' no ' + PLAT[S.plat] + ' · ' + dateLabel(Math.min.apply(null, ends), true) + ' a ' + dateLabel(Math.max.apply(null, ends), true) + ' · ' + analyzedGames().length + ' analisadas pelo motor';
  $('#pnWeekly').innerHTML = weeklyHtml();
  $('#pnLast').innerHTML = postCardHtml() + lastGameCard();
  $('#pnBadges').innerHTML = pnBadgesHtml();
  $('#pnRating').innerHTML = ratingMiniHtml(rapid, blitz);
  const rN = rapid.length ? rapid[rapid.length - 1][1] : 0, bN = blitz.length ? blitz[blitz.length - 1][1] : 0;
  if (rN && bN && Math.abs(rN - bN) >= 250) {
    const hi = rN > bN ? 'rápida' : 'blitz', lo = rN > bN ? 'blitz' : 'rápida';
    $('#pnInsight').hidden = false;
    $('#pnInsight').innerHTML = '<span class="label">Observação do treinador</span><p>Seu rating de ' + hi + ' está ' + Math.abs(rN - bN) + ' pontos acima do ' + lo + '. Uma diferença assim costuma vir de reconhecimento de padrões e de decisões com pouco tempo; táticas curtas e repetidas tendem a render mais que teoria de abertura.</p>';
  } else $('#pnInsight').hidden = true;
  $('#prSub').textContent = T ? 'Os 2 temas que mais te custam pontos, nos ' + T.errs + ' erros de ' + T.games + ' partidas analisadas' : 'Calculando a partir das suas partidas analisadas…';
  $('#pnPrio').innerHTML = !T ? CALC : T.prios.slice(0, 2).map(p => {
    const Ls = LESSONS[p.k];
    return '<a class="prio" href="#treino"><span class="row"><b>' + esc(Ls.t) + '</b><span class="mono muted" style="font-size:13px">' + p.n + ' de ' + T.errs + '</span></span><span class="bar"><i style="width:' + Math.round(p.n / Math.max(1, T.errs) * 100) + '%"></i></span><span class="muted" style="font-size:13px;line-height:1.4">' + esc(p.extra || Ls.d) + '</span></a>';
  }).join('') || '<p class="muted">Analise algumas partidas para gerar prioridades.</p>';
}
// rating em um cartão só: valor atual, variação em 30 dias e um minigráfico por ritmo
function ratingMiniHtml(rapid, blitz) {
  const mon = Date.now() / 1000 - 30 * 86400;
  const row = (lab, ser, col) => {
    if (ser.length < 2) return '';
    const now = ser[ser.length - 1][1], base = (ser.filter(x => x[0] < mon).pop() || ser[0])[1], d = now - base;
    const pts = ser.slice(-80), lo = Math.min(...pts.map(x => x[1])), hi = Math.max(...pts.map(x => x[1])), t0 = pts[0][0], t1 = pts[pts.length - 1][0];
    const P = pts.map((x, i) => ((x[0] - t0) / Math.max(1, t1 - t0) * 120).toFixed(1) + ' ' + (32 - (x[1] - lo) / Math.max(1, hi - lo) * 28 - 2).toFixed(1)).join(' L');
    return '<div class="rmini"><div class="stack" style="gap:1px;min-width:0"><span class="label">' + lab + '</span><b class="mono">' + now + '</b><span class="' + (d >= 0 ? 'up' : 'down') + ' mono">' + (d >= 0 ? '+' : '−') + Math.abs(d) + ' <span class="muted">em 30 dias</span></span></div><svg viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true"><path d="M' + P + '" fill="none" stroke="' + col + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></div>';
  };
  const body = row('Rápida', rapid, 'var(--accent)') + row('Blitz', blitz, 'var(--series-2)');
  return '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><h2 class="h-card">Rating</h2><a class="btn small" href="#stats">Evolução completa</a></div>' + (body || '<p class="muted">Jogue algumas partidas de rápida ou blitz para ver o rating aqui.</p>');
}
// blocos de estatística que vivem na aba Números
function renderStatsBlocks() {
  if (!S.games.length) return;
  const ready = analyzedReady(), T = ready ? buildTraining() : null;
  const r = AGG.rating, rapid = r.rapid || [], blitz = r.blitz || [];
  const kp = (lab, ser) => {
    if (!ser.length) return '';
    const now = ser[ser.length - 1][1], d = now - ser[0][1], peak = Math.max.apply(null, ser.map(x => x[1]));
    return '<div class="card kpi"><span class="label">' + lab + '</span><span class="v">' + now + '</span><span class="d"><span class="' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '+' : '−') + Math.abs(d) + '</span> no período · pico ' + peak + '</span></div>';
  };
  const nOf = k => { const x = AGG.byTc[k]; return x ? x.W + x.D + x.L : 0; };
  const mainTc = ['rapid', 'blitz', 'bullet', 'daily', 'classical'].sort((a, b) => nOf(b) - nOf(a))[0];
  const R = AGG.byTc[mainTc] || { W: 0, D: 0, L: 0 }; const nR = R.W + R.D + R.L;
  $('#pnKpis').innerHTML = kp('Rápida', rapid) + kp('Blitz', blitz) +
    '<div class="card kpi"><span class="label">Aproveitamento ' + (TC[mainTc] || '').toLowerCase() + '</span><span class="v">' + pct((R.W + R.D / 2) / Math.max(1, nR) * 100) + '</span><span class="d">' + R.W + ' V · ' + R.D + ' E · ' + R.L + ' D</span></div>' +
    '<div class="card kpi"><span class="label">Precisão média</span><span class="v">' + (T && T.acc != null ? pct(T.acc) : '—') + '</span><span class="d">' + (T ? 'nas ' + T.games + ' partidas analisadas' : 'calculando…') + '</span></div>';
  drawRatingChart(rapid, blitz);
  const LH = AGG.lossHow; const parts = [['resigned', 'Desistência', 'var(--series-2)'], ['checkmated', 'Mate', 'var(--blunder)'], ['timeout', 'Tempo', 'var(--mistake)'], ['abandoned', 'Abandono', 'var(--draw)']];
  $('#pnLossBar').innerHTML = parts.map(([k, , c]) => LH[k] ? '<div style="flex:' + LH[k] + ';background:' + c + '"></div>' : '').join('');
  $('#pnLossLeg').innerHTML = parts.map(([k, n, c]) => '<span><i style="background:' + c + '"></i>' + n + '<b>' + (LH[k] || 0) + '</b></span>').join('');
  $('#pnColor').innerHTML = ['w', 'b'].map(c => {
    const x = AGG.byColor[c], n = x.W + x.D + x.L;
    return '<div class="stack" style="gap:6px"><div style="display:flex;justify-content:space-between"><b>Com as ' + SIDE[c] + '</b><span class="mono">' + (n ? pct((x.W + x.D / 2) / n * 100) : '—') + '</span></div><div class="wdl"><i style="flex:' + x.W + '"></i><i style="flex:' + x.D + '"></i><i style="flex:' + x.L + '"></i></div><span class="muted mono" style="font-size:12px">' + x.W + ' V · ' + x.D + ' E · ' + x.L + ' D</span></div>';
  }).join('');
  $('#pnOps').innerHTML = AGG.openings.slice(0, 8).map(opRow).join('');
  $('#pnSession').innerHTML = sessionCard();
  $('#pnHabits').innerHTML = habitsCard();
  $('#pnShort').innerHTML = ready ? memoCard('short', shortCard) : '<h2 class="h-card">Derrotas curtas</h2>' + CALC;
  $('#pnClock').innerHTML = ready ? memoCard('clock', clockCard) : '<h2 class="h-card">Relógio</h2>' + CALC;
  $('#pnCmp').innerHTML = ready ? compareCard() : '<h2 class="h-card">Você × adversários do seu nível</h2>' + CALC;
  $('#pnWeeks').innerHTML = ready ? memoCard('weeks', weeksCard) : '<h2 class="h-card">Evolução semanal</h2>' + CALC;
  $('#pnRadar').innerHTML = ready ? radarCard() : '<h2 class="h-card">Seu perfil</h2>' + CALC;
}
function opRow(o) {
  const sc = (o.W + o.D / 2) / o.n * 100;
  return '<div class="op"><div style="min-width:0"><div class="nm"><b>' + esc(opName({ op: o.name })) + '</b></div><div class="side">' + (o.color === 'w' ? 'brancas' : 'pretas') + ' · ' + o.W + ' V · ' + o.D + ' E · ' + o.L + ' D</div></div><div class="wdl"><i style="flex:' + o.W + '"></i><i style="flex:' + o.D + '"></i><i style="flex:' + o.L + '"></i></div><span class="pct">' + pct(sc) + '</span></div>';
}
function drawRatingChart(rapid, blitz) {
  const box = $('#pnChart'); const all = rapid.concat(blitz); if (all.length < 2) { box.innerHTML = '<p class="empty">Sem partidas de rápida ou blitz suficientes para o gráfico.</p>'; return; }
  const t0 = Math.min.apply(null, all.map(x => x[0])), t1 = Math.max.apply(null, all.map(x => x[0]));
  let lo = Math.min.apply(null, all.map(x => x[1])), hi = Math.max.apply(null, all.map(x => x[1]));
  lo = Math.floor((lo - 30) / 100) * 100; hi = Math.ceil((hi + 30) / 100) * 100;
  const X = t => (t - t0) / Math.max(1, t1 - t0) * 1000, Y = v => 200 - (v - lo) / (hi - lo) * 200;
  const path = s => s.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
  let grid = '', labels = '';
  const step = (hi - lo) / 4;
  for (let k = 0; k <= 4; k++) { const v = lo + step * k, y = Y(v); grid += '<line x1="0" x2="1000" y1="' + y + '" y2="' + y + '" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"></line>'; labels += '<span class="yl" style="top:calc(' + (y / 200 * 100) + '% * (182/200))">' + Math.round(v) + '</span>'; }
  box.innerHTML = '<svg viewBox="0 0 1000 200" preserveAspectRatio="none" role="img" aria-label="Rating de rápida de ' + (rapid[0] ? rapid[0][1] : '') + ' para ' + (rapid.length ? rapid[rapid.length - 1][1] : '') + '; blitz de ' + (blitz[0] ? blitz[0][1] : '') + ' para ' + (blitz.length ? blitz[blitz.length - 1][1] : '') + '">' + grid +
    '<path d="' + path(rapid) + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>' +
    '<path d="' + path(blitz) + '" fill="none" stroke="var(--series-2)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"></path></svg>' + labels +
    '<span class="xl" style="left:38px">' + dateLabel(t0) + '</span><span class="xl" style="right:0">' + dateLabel(t1) + '</span>';
}

/* ---------- PARTIDAS ---------- */
const FILTERS = [['all', 'Todas'], ['rapid', 'Rápidas'], ['blitz', 'Blitz'], ['W', 'Vitórias'], ['L', 'Derrotas'], ['todo', 'Sem análise']];
function renderPartidas() {
  const imp = S.games.length - (isSeed() ? SEED_GAMES.length : 0);
  $('#gmSub').textContent = acctLabel() + ' · ' + S.games.length + ' partidas' + (imp > 0 && isSeed() ? ' (' + imp + ' sincronizadas)' : '') + ' · ' + analyzedGames().length + ' analisadas pelo motor';
  $('#gmChips').innerHTML = FILTERS.map(([k, t]) => '<button class="chip" type="button" data-f="' + k + '" aria-pressed="' + (S.filter === k) + '">' + t + '</button>').join('');
  const gs = S.games.filter(g => {
    const f = S.filter; if (f === 'all') return true; if (f === 'rapid' || f === 'blitz') return g.tc === f;
    if (f === 'todo') return !S.an[g.id]; return resultOf(g).k === f;
  });
  const shown = gs.slice(0, S.limit || 60);
  $('#gmList').innerHTML = (gs.length ? shown.map(g => {
    const R = resultOf(g); const P = S.an[g.id] ? PREP.get(g.id) || null : null; const busy = ANALYZING.has(g.id);
    const right = P && P.acc ? '<span class="acc">' + pct(P.acc[g.c]) + '</span><span>precisão</span>' :
      S.an[g.id] && !P ? '<span class="acc">…</span><span>precisão</span>' :
      busy ? '<span class="prog" data-prog="' + g.id + '"><i style="width:0"></i></span><span>analisando</span>' :
      '<span class="btn small" data-analyze="' + g.id + '" role="button">Analisar</span>';
    return '<button class="grow" type="button" data-open="' + g.id + '"><span class="res ' + R.k + '" aria-label="' + esc(R.label) + '">' + R.short + '</span><span style="min-width:0;display:flex;flex-direction:column;gap:1px"><span class="t">vs ' + esc(g.opp) + (g.oR ? ' <span class="muted" style="font-weight:400">' + g.oR + '</span>' : '') + '</span><span class="s">' + esc(opName(g)) + '</span><span class="s">' + tcLabel(g) + ' · ' + dateLabel(g.end) + ' · ' + (g.c === 'w' ? 'brancas' : 'pretas') + ' · ' + esc(R.label.trim()) + '</span></span><span class="r">' + right + '</span></button>';
  }).join('') : (S.games.length ? emptyHtml('board', 'Nenhuma partida neste filtro', 'Troque o ritmo, o resultado ou a cor no filtro acima.') : emptyHtml('pawn', 'Nenhuma partida ainda', 'Sincronize a conta de ' + S.me + ' para ver as suas partidas aqui.'))) +
    (gs.length > shown.length ? '<div style="padding:12px 16px;border-top:1px solid var(--line);display:flex;justify-content:center"><button class="btn" type="button" id="gmMore">Mostrar mais (' + (gs.length - shown.length) + ' restantes)</button></div>' : '');
}
async function runAnalysis(id) {
  const g = gameById(id); if (!g) return;
  toast('Analisando com o Stockfish…');
  try {
    await analyzeGame(g, p => { $$('[data-prog="' + id + '"] i').forEach(i => { i.style.width = Math.round(p * 100) + '%'; }); });
    toast('Análise concluída');
  } catch (e) { toast('O motor não carregou neste navegador'); }
  if (S.view === 'partidas') renderPartidas();
  if (S.view === 'analise' && S.gid === id) renderAnalise();
}

/* ---------- ANÁLISE ---------- */
let AB = null;
function currentP() {
  if (S.gid && gameById(S.gid)) return prep(gameById(S.gid));
  if (!S.games.length) return null;
  {
    let pick = null;
    for (const g of S.games) {
      if (!S.an[g.id]) continue; const P = prep(g); if (!P.cls) continue;
      const i = P.cls.findIndex((c, k) => P.moves[k].color === g.c && c.k === 'blunder');
      if (i >= 0) { pick = { g, ply: i + 1 }; break; }
    }
    if (!pick) pick = { g: S.games[0], ply: 0 };
    S.gid = pick.g.id; S.ply = pick.ply;
  }
  return prep(S.games.find(g => g.id === S.gid));
}
function renderAnalise() {
  if (!AB) AB = new Board($('#anBoard'));
  const P = currentP();
  if (!P) {
    AB.setPosition('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', false); AB.setMarks({}); AB.setArrows([]);
    $('#anHead').innerHTML = '<div class="stack" style="gap:3px"><span class="label">' + esc(acctLabel()) + '</span><span class="who">Nenhuma partida para analisar</span></div>';
    $('#coach').innerHTML = '<p>Sincronize sua conta ou cole o PGN de uma partida para começar.</p><button class="btn primary" type="button" data-open-sync>Sincronizar partidas</button>';
    $('#moves').innerHTML = ''; $('#gbox').innerHTML = '';
    return;
  }
  const g = P.g; const R = resultOf(g);
  if (S.rvFor !== g.id) { S.rvFor = g.id; S.rvSum = !S.ply; }
  if (S.flip == null) S.flip = g.c === 'b';
  AB.setFlip(S.flip); $('#evV').classList.toggle('flip', S.flip);
  const me = g.c === 'w' ? [S.me, g.mR] : [g.opp, g.oR], them = g.c === 'w' ? [g.opp, g.oR] : [S.me, g.mR];
  $('#anHead').innerHTML = '<div class="stack" style="gap:3px;min-width:0"><span class="label">' + tcLabel(g) + ' · ' + dateLabel(g.end, true) + ' · ' + esc(opName(g)) + '</span><span class="who">' + esc(me[0]) + (me[1] ? ' <span>' + me[1] + '</span>' : '') + ' <span>vs</span> ' + esc(them[0]) + (them[1] ? ' <span>' + them[1] + '</span>' : '') + '</span></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="tag ' + R.k + '">' + esc(R.label.trim()) + '</span>' + (P.acc ? '<span class="tag plain">Precisão: você ' + pct(P.acc[g.c]) + ' · adversário ' + pct(P.acc[other(g.c)]) + '</span>' : '') + (P.cls ? '<button class="btn small accent" type="button" data-guess="start">Adivinhe o lance</button>' : '') + '<button class="btn small" type="button" data-dos="' + esc(g.opp) + '"' + (g.bot ? ' hidden' : '') + '>Dossiê</button><button class="btn small" type="button" data-card>Cartão</button><button class="btn small" type="button" data-pgn>PGN</button><span class="tag plain" id="critChip" hidden>Momentos críticos…</span></div>' + queueBar(g);
  drawGraph(P); drawTime(P); drawMoves(P); critAuto(P);
  S.ply = Math.max(0, Math.min(S.ply, P.moves.length));
  if (S.guess && S.guess.gid !== g.id) S.guess = null;
  if (S.guess) guessShow(); else if (S.vx) showVariant(false); else showPly(P, S.ply, false);
  if (S.pendingGuess === g.id) { S.pendingGuess = null; startGuess(); }
}
function setPly(n) {
  const P = currentP(); if (!P) return; n = Math.max(0, Math.min(n, P.moves.length));
  if (S.guess) { S.guess = null; S.ply = n; showPly(P, n, false); return; }
  if (S.vx || S.vxSetup) { S.vx = null; S.vxSetup = null; $('#vxBar').hidden = true; S.ply = n; showPly(P, n, false); return; }
  if (n === S.ply) return; const step = Math.abs(n - S.ply) === 1; S.ply = n; showPly(P, n, step);
  // rever uma partida analisada também mantém a ofensiva: conta ao passar por 8 lances
  if (P.cls && S.rvC !== S.gid) { if (!S.rvN || S.rvN.g !== S.gid) S.rvN = { g: S.gid, s: new Set() }; S.rvN.s.add(n); if (S.rvN.s.size >= 8) { S.rvC = S.gid; act('revisao'); } }
}
function showPly(P, n, animate) {
  rvMode(P, n);
  S.shownGid = P.g.id; S.shownPly = n;
  AB.setPosition(P.fens[n], animate);
  const m = n > 0 ? P.moves[n - 1] : null; const marks = {}; const arrows = [];
  if (m) {
    marks.last = [m.from, m.to];
    if (P.cls) marks.badge = { sq: m.to, k: P.cls[n - 1].k };
    const c = P.cls ? P.cls[n - 1] : null;
    if (c && BAD[c.k]) {
      const eb = P.evs[n - 1], ea = P.evs[n];
      if (eb && eb.best) arrows.push({ from: eb.best.slice(0, 2), to: eb.best.slice(2, 4), cls: 'a-best' });
      if (ea && ea.best) arrows.push({ from: ea.best.slice(0, 2), to: ea.best.slice(2, 4), cls: 'a-bad' });
    }
    const A = parseBoard(P.fens[n]); marks.risk = hanging(A, m.color).slice(0, 3).map(h => iSq(h.idx));
  }
  const ch = new Chess(P.fens[n]);
  if (ch.inCheck()) { const B = parseBoard(P.fens[n]); const k = B.findIndex(p => p && p.t === 'k' && p.c === ch.turn()); if (k >= 0) marks.check = iSq(k); }
  AB.setMarks(marks); AB.setArrows(arrows);
  updateEval(P.evs ? P.evs[n] : null, P.g.c);
  const cur = $('#gcur'); if (cur) cur.style.left = (n / Math.max(1, P.moves.length) * 100) + '%';
  const tc0 = $('#tcur'); if (tc0) tc0.style.left = (Math.max(0, n - 1) / Math.max(1, P.moves.length) * 100) + '%';
  $$('#moves .mv').forEach(b => b.setAttribute('aria-current', String(+b.dataset.p === n)));
  // rolar a lista de lances no próximo quadro: evita medir o layout no meio da troca de tela
  const mtok = S.mvTok = {};
  requestAnimationFrame(() => { if (S.mvTok !== mtok || S.view !== 'analise') return; const act = $('#moves .mv[aria-current="true"]'), box = $('#moves'); if (act) { const top = act.offsetTop - box.clientHeight / 2 + act.offsetHeight / 2; box.scrollTop = Math.max(0, top); } else if (n === 0) box.scrollTop = 0; });
  $('#gbox').setAttribute('aria-valuenow', String(n));
  renderCoach(P, n);
  armAnalysis();
}
/* ---------- variantes e jogo contra o motor ---------- */
const ELOS = [[1350, '1350'], [1600, '1600'], [1900, '1900'], [2200, '2200'], [0, 'Máximo']];
const moveNum = i => (Math.floor(i / 2) + 1) + (i % 2 ? '… ' : '. ');
function updateEval(e, myColor) {
  const w = wpWhite(e);
  $('#evV i').style.transform = 'scaleY(' + (w / 100).toFixed(3) + ')';
  const t = $('#evVt'); t.textContent = e ? evTxt(e).replace('−', '-') : '';
  const whiteBottom = !S.flip; const whiteAhead = w >= 50;
  t.style.top = (whiteAhead === whiteBottom) ? 'auto' : '4px'; t.style.bottom = (whiteAhead === whiteBottom) ? '4px' : 'auto';
  t.style.color = whiteAhead ? 'var(--evb)' : 'var(--evw)';
  $('#evH i').style.transform = 'scaleX(' + (w / 100).toFixed(3) + ')';
  $('#evHl').textContent = 'Brancas' + (myColor === 'w' ? ' (você)' : '');
  $('#evHr').textContent = e ? (e.mate != null && e.mate !== 0 ? (e.mate > 0 ? 'Brancas' : 'Pretas') + ' dão mate em ' + Math.abs(e.mate) : (e.mate === 0 || e.mated ? 'Xeque-mate' : 'Avaliação ' + evTxt(e))) : 'Sem análise';
}
function plansHtml(pl, myColor) {
  return '<div class="plans">' + ['w', 'b'].map(s => '<div class="plan"><b><i style="background:' + (s === 'w' ? 'var(--evw)' : 'var(--evb)') + '"></i>Ideias das ' + SIDE[s] + (s === myColor ? ' (você)' : '') + '</b><ul>' + pl[s].map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>').join('') + '</div>';
}
function analysisFen() { if (S.vx) return S.vx.fens[S.vx.fens.length - 1]; const P = currentP(); return P ? P.fens[S.ply] : null; }
function destsOf(fen) {
  const dests = {}; let c; try { c = new Chess(fen); } catch (e) { return dests; }
  for (const m of c.moves({ verbose: true })) { const a = dests[m.from] = dests[m.from] || []; if (!a.includes(m.to)) a.push(m.to); }
  return dests;
}
function armAnalysis() {
  if (!AB) return; if (S.guess) { guessArm(); return; } const fen = analysisFen(); if (!fen) { AB.setLive(null); return; }
  const turn = fen.split(' ')[1];
  const vs = !!S.vx && S.vx.mode === 'play';
  if (S.vxSetup || (vs && (turn !== S.vx.userColor || S.vx.thinking))) {
    const pre = vs && !S.vxSetup && !S.vx.noEngine && preOn() && !new Chess(fen).isGameOver();
    AB.setLive(pre ? { pm: true, pre: true, color: S.vx.userColor, marks: AB.marks } : null); return;
  }
  // os lances legais só são calculados quando a pessoa toca numa peça (avançar lances fica leve)
  AB.setLive({ pm: vs && preOn(), color: turn, dests: () => destsOf(fen), marks: AB.marks, onMove: (f, t) => analysisMove(f, t) });
}
async function evalPos(fen, ms) {
  const c = new Chess(fen);
  if (c.isCheckmate()) return { cp: null, mate: 0, best: null, pv: [], mated: c.turn() };
  if (c.isGameOver()) return { cp: 0, mate: null, best: null, pv: [], mated: null };
  const r = await Engine.go(fen, ms);
  return { cp: r.cp, mate: r.mate, best: r.best, pv: r.pv, mated: null };
}
function vClass(vx, i) {
  const eb = vx.evs[i], ea = vx.evs[i + 1]; if (!eb || !ea) return null;
  const m = vx.moves[i], side = m.color, b = wpWhite(eb), a = wpWhite(ea);
  const wb = side === 'w' ? b : 100 - b, wa = side === 'w' ? a : 100 - a, loss = Math.max(0, wb - wa);
  const uci = m.from + m.to + (m.promotion || '');
  let k = eb.best === uci ? 'best' : loss < 2 ? 'exc' : loss < 10 ? 'good' : loss < 20 ? 'inacc' : loss < 30 ? 'mistake' : 'blunder';
  if (legalCount(vx.fens[i]) === 1) k = 'forced';
  return { k, loss, wb, wa };
}
function newVx(mode) {
  const P = currentP(); const fen = P.fens[S.ply];
  return { base: S.ply, fens: [fen], moves: [], evs: [P.evs ? P.evs[S.ply] : null], mode, elo: 0, userColor: fen.split(' ')[1], thinking: false };
}
async function analysisMove(from, to) {
  const P = currentP(); if (!P) return;
  if (!S.vx) {
    const m0 = P.moves[S.ply];
    if (m0 && m0.from === from && m0.to === to) { setPly(S.ply + 1); return; }
    S.vx = newVx('explore');
  }
  const vx = S.vx; const c = new Chess(vx.fens[vx.fens.length - 1]); let m;
  try { m = c.move({ from, to, promotion: 'q' }); } catch (e) { armAnalysis(); return; }
  vx.moves.push(m); vx.fens.push(c.fen()); vx.evs.push(null);
  showVariant(true);
  if (vx.mode === 'play' && !c.isGameOver()) await engineMove(vx);
  fillEvals(vx);
}
async function engineMove(vx) {
  vx.thinking = true; if (S.vx === vx) { renderVariantCoach(); armAnalysis(); }
  let r = null;
  try { await Engine.init(); r = await Engine.go(vx.fens[vx.fens.length - 1], 600, { elo: vx.elo }); } catch (e) { r = null; }
  vx.thinking = false;
  if (S.vx !== vx) return;
  if (!r || !r.best) { vx.noEngine = true; showVariant(false); return; }
  const c = new Chess(vx.fens[vx.fens.length - 1]); let m;
  try { m = c.move({ from: r.best.slice(0, 2), to: r.best.slice(2, 4), promotion: r.best[4] || undefined }); } catch (e) { showVariant(false); return; }
  vx.moves.push(m); vx.fens.push(c.fen()); vx.evs.push(null);
  showVariant(true);
}
async function fillEvals(vx) {
  if (vx.filling) return; vx.filling = true;
  try {
    await Engine.init();
    for (let i = 0; i < vx.fens.length; i++) {
      if (S.vx !== vx) break;
      if (vx.evs[i]) continue;
      if (vx.thinking) { await sleep(150); i--; continue; }
      vx.evs[i] = await evalPos(vx.fens[i], 450);
      if (S.vx === vx && !AB.drag) showVariant(false);
    }
  } catch (e) { vx.noEngine = true; if (S.vx === vx) renderVariantCoach(); }
  vx.filling = false;
  if (S.vx === vx && !vx.noEngine && vx.evs.some(e => !e)) fillEvals(vx);
}
function showVariant(animate) {
  const vx = S.vx; if (!vx) return; const n = vx.fens.length - 1, fen = vx.fens[n], m = n > 0 ? vx.moves[n - 1] : null;
  AB.setPosition(fen, animate);
  const marks = {}, arrows = [];
  if (m) { marks.last = [m.from, m.to]; const c = vClass(vx, n - 1); if (c) marks.badge = { sq: m.to, k: c.k }; }
  const ch = new Chess(fen);
  if (ch.inCheck()) { const B = parseBoard(fen); const k = B.findIndex(p => p && p.t === 'k' && p.c === ch.turn()); if (k >= 0) marks.check = iSq(k); }
  if (vx.mode === 'explore' && vx.evs[n] && vx.evs[n].best) arrows.push({ from: vx.evs[n].best.slice(0, 2), to: vx.evs[n].best.slice(2, 4), cls: 'a-next' });
  AB.setMarks(marks); AB.setArrows(arrows);
  $$('#moves .mv').forEach(b => b.setAttribute('aria-current', 'false'));
  updateEval(vx.evs[n], currentP().g.c);
  vxBar(); renderVariantCoach(); armAnalysis();
}
function plyLabel(P, base) { return base === 0 ? 'a posição inicial' : 'depois de ' + moveNum(base - 1) + fig(P.moves[base - 1].san); }
function vxBar() {
  const el = $('#vxBar'); if (!S.vx) { el.hidden = true; return; }
  const vx = S.vx, P = currentP(); el.hidden = false;
  el.innerHTML = '<span><b>' + (vx.mode === 'play' ? 'Jogando contra o Stockfish' : 'Variante') + '</b> a partir de ' + esc(plyLabel(P, vx.base)) + '</span>' +
    '<span class="vline">' + vx.moves.map((mm, i) => '<span class="mono">' + esc(moveNum(vx.base + i) + fig(mm.san)) + '</span>').join('') + '</span>' +
    '<button class="btn small" type="button" data-vx="exit">Voltar à partida</button>';
}
function overText(c, vx) {
  if (c.isCheckmate()) {
    const loser = c.turn();
    if (vx.mode === 'play') return loser === vx.userColor ? ['no', 'Xeque-mate. O motor venceu esta.'] : ['ok', 'Xeque-mate! Você venceu.'];
    return ['hint', 'Xeque-mate: as ' + SIDE[other(loser)] + ' vencem.'];
  }
  const why = c.isStalemate() ? ' por afogamento' : c.isThreefoldRepetition() ? ' por repetição' : c.isInsufficientMaterial() ? ' por material insuficiente' : '';
  return ['hint', 'Empate' + why + '.'];
}
function renderVariantCoach() {
  const vx = S.vx, box = $('#coach'); if (!vx || S.vxSetup) return;
  const P = currentP(), n = vx.moves.length, fen = vx.fens[n], c0 = new Chess(fen);
  let h = '<div class="hd"><span class="label">' + (vx.mode === 'play' ? 'Jogando contra o Stockfish · ' + (vx.elo ? 'força ~' + vx.elo : 'força máxima') + ' · você de ' + SIDE[vx.userColor] : 'Explorando variante') + '</span></div>';
  if (c0.isGameOver()) { const o = overText(c0, vx); h += '<div class="fb ' + o[0] + '">' + esc(o[1]) + '</div>'; }
  else if (vx.thinking) h += '<p class="muted">O motor está pensando…</p>';
  else if (vx.mode === 'play') h += '<p class="muted">Sua vez: mova uma peça.</p>';
  let i = n - 1;
  if (vx.mode === 'play') while (i >= 0 && vx.moves[i].color !== vx.userColor) i--;
  if (i >= 0) {
    const m = vx.moves[i], c = vClass(vx, i), F = factsFor(vx.fens[i], m, vx.base + i);
    if (vx.mode === 'play') h += '<span class="label">Seu último lance</span>';
    h += '<div class="hd">' + (c ? '<span class="kb k-' + c.k + '">' + cci(c.k, 20) + ' ' + CLS[c.k].t + '</span>' : '<span class="muted" style="font-size:13px">Calculando…</span>') + '<span class="san">' + esc(moveNum(vx.base + i) + fig(m.san)) + '</span>' + (vx.evs[i] && vx.evs[i + 1] ? '<span class="ev">' + evTxt(vx.evs[i]) + ' → ' + evTxt(vx.evs[i + 1]) + '</span>' : '') + '</div>';
    h += '<div class="blk"><h3>O que o lance faz</h3><p>' + esc(ideaSentences(F, m).join(' ')) + '</p></div>';
    if (c) {
      const t = c.k === 'best' ? 'É exatamente o lance do motor.' : c.k === 'forced' ? 'Único lance legal.' : 'Chance estimada de vitória das ' + SIDE[m.color] + ': ' + pct(c.wb) + ' → ' + pct(c.wa) + '.';
      h += '<div class="blk"><h3' + (BAD[c.k] ? ' class="bad"' : '') + '>Avaliação</h3><p>' + esc(t) + '</p></div>';
      const eb = vx.evs[i];
      if (c.k !== 'best' && c.k !== 'forced' && eb && eb.best) {
        const bl = lineSan(vx.fens[i], eb.pv.length ? eb.pv : [eb.best]);
        if (bl[0]) { const why = ideaShort(factsFor(vx.fens[i], bl[0].m, vx.base + i), bl[0].m); h += '<div class="bestbox"><h3>Melhor era ' + esc(moveNum(vx.base + i) + fig(bl[0].san)) + '</h3><p>' + esc((why ? cap(why) + '. ' : '') + 'Linha: ' + bl.slice(0, 5).map(x => fig(x.san)).join(' ') + '.') + '</p></div>'; }
      }
      const ea = vx.evs[i + 1];
      if (vx.mode === 'explore' && i === n - 1 && ea && ea.best) {
        const rl = lineSan(vx.fens[i + 1], ea.pv.length ? ea.pv : [ea.best]);
        if (rl[0]) { const why = ideaShort(factsFor(vx.fens[i + 1], rl[0].m, vx.base + i + 1), rl[0].m); h += '<div class="blk"><h3>Resposta do motor</h3><p>' + esc(fig(rl[0].san) + (why ? ', que ' + why : '') + '. Linha: ' + rl.slice(0, 5).map(x => fig(x.san)).join(' ') + '.') + '</p></div>'; }
      }
    }
    if (i === 0 && vx.mode === 'explore' && P.moves[vx.base]) {
      const gm = P.moves[vx.base], gc = P.cls ? P.cls[vx.base] : null;
      h += '<p class="muted" style="font-size:13.5px">Na partida foi jogado ' + esc(fig(gm.san)) + (gc ? ' (' + CLS[gc.k].t.toLowerCase() + ')' : '') + '.</p>';
    }
  } else if (vx.mode === 'explore') h += '<p>Mova uma peça para testar um lance.</p>';
  if (vx.noEngine) h += '<div class="warn">O motor não carregou neste navegador; mostrando só os fatos do lance.</div>';
  if (vx.mode === 'explore' && !c0.isGameOver()) h += plansHtml(plansAt(fen, vx.evs[n], vx.base + n), P.g.c);
  h += '<div class="vxacts">' + (n ? '<button class="btn small" type="button" data-vx="undo">Desfazer</button>' : '') +
    (vx.mode === 'explore' ? '<button class="btn small accent" type="button" data-vx="play">Jogar daqui contra o motor</button>' : '<button class="btn small" type="button" data-vx="explore">Parar e analisar</button>') +
    '<button class="btn small" type="button" data-vx="exit">Voltar à partida</button></div>';
  box.innerHTML = '<div class="stack" style="gap:14px">' + h + '</div>';
}
function renderPlaySetup() {
  const su = S.vxSetup; if (!su) return; const P = currentP();
  const base = S.vx ? 'a posição atual da variante' : plyLabel(P, S.ply);
  $('#coach').innerHTML = '<div class="stack fade" style="gap:14px"><div class="hd"><span class="label">Jogar daqui contra o motor</span></div>' +
    '<p>Continue a partida a partir de ' + esc(base) + ' contra o Stockfish.</p>' +
    '<div class="stack" style="gap:6px"><span class="label">Força do motor (aproximada)</span><div class="seg">' + ELOS.map(([v, t]) => '<button type="button" data-vx="elo:' + v + '" aria-pressed="' + (su.elo === v) + '">' + t + '</button>').join('') + '</div></div>' +
    '<div class="stack" style="gap:6px"><span class="label">Você joga de</span><div class="seg"><button type="button" data-vx="color:w" aria-pressed="' + (su.color === 'w') + '">Brancas</button><button type="button" data-vx="color:b" aria-pressed="' + (su.color === 'b') + '">Pretas</button></div></div>' +
    '<div class="vxacts"><button class="btn primary" type="button" data-vx="start">Começar</button><button class="btn" type="button" data-vx="cancel">Cancelar</button></div></div>';
}
function exitVx() { S.vx = null; S.vxSetup = null; $('#vxBar').hidden = true; const P = currentP(); if (P) showPly(P, S.ply, false); }
function refreshBoard() { if (S.vx) showVariant(false); else { const P = currentP(); if (P) showPly(P, S.ply, false); } if (S.vxSetup) { renderPlaySetup(); armAnalysis(); } }
function vxUndo() {
  const vx = S.vx; if (!vx || vx.thinking) return;
  const pop = () => { vx.moves.pop(); vx.fens.pop(); vx.evs.pop(); };
  if (!vx.moves.length) { exitVx(); return; }
  pop();
  if (vx.mode === 'play') while (vx.moves.length && vx.fens[vx.fens.length - 1].split(' ')[1] !== vx.userColor) pop();
  if (!vx.moves.length && vx.mode === 'explore') { exitVx(); return; }
  showVariant(false);
  if (vx.mode === 'play' && vx.fens[vx.fens.length - 1].split(' ')[1] !== vx.userColor) engineMove(vx).then(() => fillEvals(vx));
}
function startLine(fen, ucis, base) {
  const P = currentP(); if (!P) return;
  S.ply = Math.max(0, Math.min(base, P.moves.length)); S.vxSetup = null;
  const vx = newVx('explore');
  for (const x of lineSan(vx.fens[0], ucis)) { vx.moves.push(x.m); vx.fens.push(x.m.after); vx.evs.push(null); }
  S.vx = vx; showVariant(false); fillEvals(vx);
}
async function vxAction(a) {
  if (a === 'exit') { exitVx(); return; }
  if (a === 'undo') { vxUndo(); return; }
  if (a === 'play') { const fen = analysisFen(); S.vxSetup = { elo: store.get('elo', 1600), color: fen.split(' ')[1] }; renderPlaySetup(); armAnalysis(); return; }
  if (a === 'cancel') { S.vxSetup = null; refreshBoard(); return; }
  if (a === 'explore') { if (S.vx) { S.vx.mode = 'explore'; showVariant(false); fillEvals(S.vx); } return; }
  if (a.startsWith('elo:')) { S.vxSetup.elo = +a.slice(4); renderPlaySetup(); return; }
  if (a.startsWith('color:')) { S.vxSetup.color = a.slice(6); renderPlaySetup(); return; }
  if (a === 'start') {
    const su = S.vxSetup; S.vxSetup = null; store.set('elo', su.elo);
    if (!S.vx) S.vx = newVx('play');
    const vx = S.vx; vx.mode = 'play'; vx.elo = su.elo; vx.userColor = su.color;
    S.flip = su.color === 'b'; AB.setFlip(S.flip); $('#evV').classList.toggle('flip', S.flip);
    showVariant(false);
    if (vx.fens[vx.fens.length - 1].split(' ')[1] !== vx.userColor) await engineMove(vx);
    fillEvals(vx);
  }
}

/* ---------- conta Claude: dados em todos os aparelhos ---------- */
const Cloud = { on: false, db: null, base: '', hashes: {}, anSeen: new Set(), unsub: null };
const acctDoc = () => Cloud.base + '/' + acctKey();
async function cloudInit() {
  try {
    if (!window.claude || !window.claude.use) return false;
    const r = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const db = r[0], user = r[1]; if (!db || !user) return false;
    const uid = await user.id(); if (!uid) return false;
    Cloud.db = db; Cloud.base = 'data/users/' + uid; Cloud.on = true; return true;
  } catch (e) { return false; }
}
function strHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + s.length; }
let prefsTimer = 0;
function cloudPrefsPush() {
  progressChanged();
  if (!Cloud.on) return; clearTimeout(prefsTimer);
  prefsTimer = setTimeout(async () => {
    try { await Cloud.db.doc(Cloud.base + '/prefs').set(Object.assign({ me: S.me, plat: S.plat, t: store.get('meT', Date.now()) }, prefsSnapshot())); } catch (e) { /* tenta na próxima mudança */ }
  }, 1200);
}
async function cloudPullAccount() {
  const key = 'games:' + acctKey(); const local = MEM.games[key] = MEM.games[key] || [];
  const ids = new Set(local.map(g => g.id)); let got = 0;
  const qs = await Cloud.db.collection(acctDoc() + '/games').limit(1000).get();
  const hs = Cloud.hashes[key] = {};
  for (const d of qs.docs) {
    const body = d.data() || {}; if (typeof body.g !== 'string') continue;
    hs[d.id] = strHash(body.g);
    let arr; try { arr = JSON.parse(body.g); } catch (e) { continue; }
    for (const g of arr) if (g && g.id && !ids.has(g.id)) { local.push(g); ids.add(g.id); got++; }
  }
  got += await cloudMergeInbox(local, ids);
  if (got) { local.sort((a, b) => b.end - a.end); await kv.set(key, local); }
  return got;
}
const INBOX_DONE = new Set();
async function cloudMergeInbox(local, ids, qs) {
  let got = 0;
  try {
    qs = qs || await Cloud.db.collection(acctDoc() + '/inbox').limit(200).get();
    for (const d of qs.docs) {
      if (INBOX_DONE.has(d.id)) continue;
      const b = d.data() || {}; let arr = [];
      try { arr = JSON.parse(b.g || '[]'); } catch (e) { arr = []; }
      for (const g of arr) if (g && g.id && !ids.has(g.id)) { local.push(g); ids.add(g.id); got++; }
      INBOX_DONE.add(d.id);
    }
  } catch (e) { /* sem caixa de entrada */ }
  return got;
}
async function cloudClearInbox() {
  for (const id of Array.from(INBOX_DONE)) { try { await Cloud.db.doc(acctDoc() + '/inbox/' + id).delete(); INBOX_DONE.delete(id); } catch (e) { /* tenta depois */ } }
}
let pushingG = false, pushAgain = false;
async function cloudPushGames() {
  if (!Cloud.on) return; if (pushingG) { pushAgain = true; return; } pushingG = true;
  const key = 'games:' + acctKey(), doc = acctDoc();
  try {
    const all = (MEM.games[key] || []).slice().sort((a, b) => (a.end - b.end) || (a.id < b.id ? -1 : 1));
    const chunks = []; let cur = [], size = 2;
    for (const g of all) { const s = JSON.stringify(g).length + 1; if (cur.length && size + s > 180000) { chunks.push(cur); cur = []; size = 2; } cur.push(g); size += s; }
    if (cur.length) chunks.push(cur);
    const hs = Cloud.hashes[key] = Cloud.hashes[key] || {}; let wrote = 0;
    for (let i = 0; i < chunks.length; i++) {
      const id = 'c' + String(i).padStart(3, '0'), str = JSON.stringify(chunks[i]), h = strHash(str);
      if (hs[id] === h) continue;
      await Cloud.db.doc(doc + '/games/' + id).set({ g: str, n: chunks[i].length, t: Date.now() }); hs[id] = h; wrote++;
    }
    if (wrote) await Cloud.db.doc(doc).set({ me: S.me, plat: S.plat, games: all.length, chunks: chunks.length, t: Date.now() });
    if (doc === acctDoc()) await cloudClearInbox();
  } catch (e) { /* o próximo envio tenta de novo */ }
  pushingG = false; if (pushAgain) { pushAgain = false; cloudPushGames(); }
}
let pushingAn = false;
async function cloudPushLocalAn() {
  if (!Cloud.on || pushingAn) return; pushingAn = true;
  try {
    const doc = acctDoc();
    for (const g of S.games) {
      const evs = MEM.an && MEM.an[g.id]; if (!evs || SEED_AN[g.id] || Cloud.anSeen.has(g.id)) continue;
      await Cloud.db.doc(doc + '/an/' + g.id).set({ gid: g.id, e: JSON.stringify(evs), t: Date.now() });
      Cloud.anSeen.add(g.id);
    }
  } catch (e) { /* tenta depois */ }
  pushingAn = false;
}
let refT = 0, refG = new Set();
function scheduleRefresh(gids) {
  (gids || []).forEach(g => refG.add(g)); clearTimeout(refT);
  refT = setTimeout(() => {
    const gs = refG; refG = new Set(); if (!$('#sync').hidden) return;
    if (S.view === 'analise') { if (!S.vx && !S.vxSetup && gs.has(S.gid)) showView('analise'); return; }
    showView(S.view);
  }, 700);
}
function cloudWatchAn() {
  if (Cloud.unsubIn) { try { Cloud.unsubIn(); } catch (e) { /* já encerrado */ } Cloud.unsubIn = null; }
  if (Cloud.on) {
    try {
      Cloud.unsubIn = Cloud.db.collection(acctDoc() + '/inbox').limit(200).onSnapshot(async qs => {
        const key = 'games:' + acctKey(); const local = MEM.games[key] = MEM.games[key] || [];
        const ids = new Set(local.map(g => g.id)); if (isSeed()) for (const g of SEED_GAMES) ids.add(g.id);
        const before = local.length; const got = await cloudMergeInbox(local, ids, qs);
        if (got) {
          const fresh = local.slice(before).sort((a, b) => b.end - a.end);
          await saveGames(); refreshAll(); checkTilt();
          toast(got === 1 ? 'Nova partida vs ' + fresh[0].opp + ' chegou' : got + ' novas partidas chegaram');
        } else if (qs.docs.some(d => INBOX_DONE.has(d.id))) cloudClearInbox();
      }, () => { /* sem atualização ao vivo */ });
    } catch (e) { Cloud.unsubIn = null; }
  }
  if (Cloud.unsub) { try { Cloud.unsub(); } catch (e) { /* já encerrado */ } Cloud.unsub = null; }
  if (!Cloud.on) return; Cloud.anSeen = new Set();
  try {
    Cloud.unsub = Cloud.db.collection(acctDoc() + '/an').limit(1000).onSnapshot(qs => {
      MEM.an = MEM.an || {}; const fresh = [];
      for (const d of qs.docs) {
        Cloud.anSeen.add(d.id); if (MEM.an[d.id]) continue;
        const b = d.data() || {}; if (typeof b.e !== 'string') continue;
        try { MEM.an[d.id] = JSON.parse(b.e); fresh.push(d.id); } catch (e) { /* documento inválido */ }
      }
      if (fresh.length) {
        kv.set('an', MEM.an); loadData(); TRAIN = null;
        for (const id of fresh) { const P = PREP.get(id); if (P) attachAnalysis(P); }
        scheduleRefresh(fresh);
      }
      cloudPushLocalAn();
    }, () => { /* sem atualização ao vivo */ });
  } catch (e) { Cloud.unsub = null; }
}
async function cloudStart() {
  if (!(await cloudInit())) { if (!REPORT && isSeed()) { REPORT = SEED_REP; if (S.view === 'treino') renderTreino(); } autoSyncStart(); return; }
  try {
    const snap = await Cloud.db.doc(Cloud.base + '/prefs').get(); const p = snap.exists ? snap.data() : null;
    if (p) {
      mergePrefs(p);
      if (p.me && (p.t || 0) > store.get('meT', 0) && (p.me.toLowerCase() !== S.me.toLowerCase() || (p.plat || 'chesscom') !== S.plat)) {
        S.me = p.me; S.plat = p.plat || 'chesscom'; store.set('me', S.me); store.set('plat', S.plat); store.set('meT', p.t);
        S.gid = null; S.ply = 0; S.vx = null; await hydrate();
      }
    } else if (store.get('meT', 0)) cloudPrefsPush();
    const got = await cloudPullAccount();
    loadData(); TRAIN = null; refreshAll();
    cloudWatchAn(); cloudPushGames();
    cloudLoadReport().then(() => { if (S.view === 'treino') renderTreino(); });
    if (got) toast(got + ' partidas vieram da sua conta');
  } catch (e) { /* segue com os dados deste aparelho */ }
  autoSyncStart();
}

/* ---------- sincronização ao vivo ---------- */
const AUTO_MS = (NATIVE ? 2 : 4) * 60 * 1000; let autoT = 0, autoBusy = false;
const autoSyncOn = () => NATIVE ? store.get('auto', true) : store.get('auto', false) && !isSeed();
function updateLive() { $('#acct').classList.toggle('live', autoSyncOn()); }
function autoSyncStart() {
  clearInterval(autoT); updateLive(); if (!autoSyncOn()) return;
  autoT = setInterval(() => { if (document.visibilityState === 'visible') autoSync(); }, AUTO_MS);
  if (NATIVE && !autoSyncStart.vis) { autoSyncStart.vis = true; document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') autoSync(); }); }
  setTimeout(autoSync, 4000);
}
async function autoSync() {
  if (autoBusy || !autoSyncOn() || !$('#sync').hidden) return; autoBusy = true; $('#top').classList.add('busy');
  try {
    const before = new Set(S.games.map(g => g.id)); let games = [];
    if (S.plat === 'chesscom') {
      const now = new Date(); const ms = [now]; if (now.getUTCDate() <= 2) ms.push(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)));
      for (const d of ms) {
        const u = 'https://api.chess.com/pub/player/' + encodeURIComponent(S.me.toLowerCase()) + '/games/' + d.getUTCFullYear() + '/' + String(d.getUTCMonth() + 1).padStart(2, '0');
        const tx = await browserText(u, t => monthOk(t, u));
        const pg = []; tx.replace(/"pgn":"((?:[^"\\]|\\.)*)"/g, (_, x) => { try { pg.push(JSON.parse('"' + x + '"')); } catch (e) { /* trecho truncado */ } return ''; });
        games = games.concat(await parseNew(pg, S.me, before));
      }
    } else {
      const last = S.games.length ? Math.max.apply(null, S.games.map(g => g.end)) : 0;
      const tx = await browserText('https://lichess.org/api/games/user/' + encodeURIComponent(S.me) + '?max=50&clocks=true&opening=true' + (last ? '&since=' + (last * 1000 + 1000) : ''), t => t.includes('[Event') || t.trim().length < 400);
      games = await parseNew(splitPgns(tx), S.me, before);
    }
    games = games.filter(g => g && !before.has(g.id)).sort((a, b) => b.end - a.end);
    if (games.length) {
      importGames(games); refreshAll(); checkTilt();
      toast(games.length === 1 ? 'Nova partida vs ' + games[0].opp + ': analisando…' : games.length + ' novas partidas: analisando…');
      for (const g of games.slice(0, 10)) { try { await analyzeGame(g); } catch (e) { break; } }
      TRAIN = null; scheduleRefresh(games.map(g => g.id)); if (S.view === 'painel') showView('painel');
      const g = games[0]; if (S.an[g.id]) toast('Relatório pronto: ' + resultOf(g).label.trim() + ' vs ' + g.opp + '. Revisão rápida no Painel.');
    }
  } catch (e) { /* tenta no próximo ciclo */ }
  autoBusy = false; $('#top').classList.remove('busy');
}

/* ---------- relatório da última partida ---------- */
function lastGameCard() {
  const g = S.games[0]; if (!g) return '';
  const R = resultOf(g), P = S.an[g.id] ? prepIf(g) : null;
  let h = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap"><div class="stack" style="gap:2px;min-width:0"><span class="label">Última partida · ' + tcLabel(g) + ' · ' + dateLabel(g.end, true) + '</span><b style="font-size:18px">vs ' + esc(g.opp) + (g.oR ? ' <span class="muted" style="font-weight:400">' + g.oR + '</span>' : '') + '</b><span class="muted" style="font-size:13px">' + esc(opName(g)) + ' · ' + (g.c === 'w' ? 'brancas' : 'pretas') + '</span></div><span class="tag ' + R.k + '">' + esc(R.label.trim()) + '</span></div>';
  if (P && P.cls) {
    const cnt = {}; const mine = [];
    P.cls.forEach((c, i) => { if (P.moves[i].color !== g.c) return; cnt[c.k] = (cnt[c.k] || 0) + 1; if (BAD[c.k] && c.k !== 'inacc') mine.push(i); });
    h += '<div class="lgstats"><div><b class="mono">' + pct(P.acc[g.c]) + '</b><span>precisão</span></div><div><b class="mono ks k-blunder">' + (cnt.blunder || 0) + '</b><span>capivaradas</span></div><div><b class="mono ks k-mistake">' + ((cnt.mistake || 0) + (cnt.miss || 0)) + '</b><span>erros</span></div><div><b class="mono ks k-inacc">' + (cnt.inacc || 0) + '</b><span>imprecisões</span></div></div>';
    mine.sort((a, b) => P.cls[b].loss - P.cls[a].loss);
    if (mine.length) {
      const C = coachFor(P, mine[0]); const lesson = C.punish[0] || C.warn[0] || C.verdict[0];
      h += '<p style="line-height:1.5"><b>Lance decisivo: ' + esc(moveNum(mine[0]) + fig(P.moves[mine[0]].san)) + '.</b> ' + esc(lesson) + (C.best ? ' Melhor era ' + esc(fig(C.best.san)) + '.' : '') + '</p>';
      h += '<div class="moments">' + mine.slice(0, 3).map(i => '<button type="button" data-openply="' + g.id + ':' + (i + 1) + '"><span class="kb k-' + P.cls[i].k + '">' + cci(P.cls[i].k, 20) + '</span><span class="mono">' + esc(moveNum(i) + fig(P.moves[i].san)) + '</span><span class="muted" style="margin-left:auto;font-size:13px">' + CLS[P.cls[i].k].t + '</span></button>').join('') + '</div>';
    } else h += '<p>Nenhum erro grave seu nesta partida.</p>';
    h += '<div class="vxacts"><button class="btn primary small" type="button" data-openply="' + g.id + ':0">Abrir relatório completo</button>' + (store.get('self', {})[g.id] ? '' : '<button class="btn small accent" type="button" data-self-game="' + g.id + '">Você primeiro</button>') + (mine.length ? '<button class="btn small accent" type="button" data-guess-game="' + g.id + '">Adivinhe o lance</button>' : '') + '<button class="btn small" type="button" data-card-game="' + g.id + '">Cartão</button><button class="btn small" type="button" data-dos="' + esc(g.opp) + '">Dossiê de ' + esc(g.opp) + '</button></div>';
  } else h += '<div class="vxacts"><span class="muted" style="font-size:14px">Ainda sem análise do motor.</span><button class="btn primary small" type="button" data-analyze="' + g.id + '">Analisar agora</button><button class="btn small" type="button" data-dos="' + esc(g.opp) + '">Dossiê de ' + esc(g.opp) + '</button></div>';
  return h;
}

function drawGraph(P) {
  const n = P.moves.length, box = $('#gbox');
  box.setAttribute('aria-valuemin', '0'); box.setAttribute('aria-valuemax', String(n));
  if (!P.evs) { box.innerHTML = '<div class="mid"></div><div class="cur" id="gcur" style="left:0"></div>'; return; }
  const ys = P.evs.map(e => { const v = wpWhite(e); return 100 - v; });
  const pts = ys.map((y, i) => (i / Math.max(1, n) * 1000).toFixed(1) + ',' + y.toFixed(1)).join(' ');
  let dots = '';
  P.cls.forEach((c, i) => {
    if (!BAD[c.k] || c.k === 'inacc') return;
    const mine = P.moves[i].color === P.g.c;
    dots += '<span class="gm k-' + c.k + '" style="left:' + ((i + 1) / Math.max(1, n) * 100) + '%;top:' + ys[i + 1] + '%;background:' + CCOR[c.k] + ';' + (mine ? '' : 'opacity:.55') + '"></span>';
  });
  let clk = ''; const b = baseOf(P.g);
  if (b && P.g.clk && P.g.clk.length >= 4) { const cp = []; P.g.clk.forEach((t, i) => { if ((i % 2 === 0) === (P.g.c === 'w')) cp.push(((i + 1) / Math.max(1, n) * 1000).toFixed(1) + ',' + (100 - Math.min(1, t / b) * 100).toFixed(1)); }); clk = '<polyline points="0,0 ' + cp.join(' ') + '" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"></polyline>'; }
  const dzb = P.dz != null ? '<div class="dzband" style="left:' + (P.dz / Math.max(1, n) * 100) + '%"><span>decidida</span></div>' : '';
  box.innerHTML = '<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,100 ' + pts + ' 1000,100" fill="var(--evw)"></polygon>' + clk + '</svg>' + dzb + '<div class="mid"></div>' + dots + '<div class="cur" id="gcur"></div>';
  const gl = $('#gleg'); if (gl) gl.hidden = !clk;
}
function drawMoves(P) {
  let h = '';
  for (let i = 0; i < P.moves.length; i += 2) {
    const cell = j => {
      if (j >= P.moves.length) return '<span></span>';
      const c = P.cls ? P.cls[j] : null; const s = c && (BAD[c.k] || c.k === 'book' || c.k === 'brill' || c.k === 'great') ? '<b class="ks" title="' + CLS[c.k].t + '">' + cci(c.k, 16) + '</b>' : '';
      return '<button class="mv" type="button" data-p="' + (j + 1) + '" aria-current="false">' + esc(fig(P.moves[j].san)) + s + '</button>';
    };
    h += '<div class="mrow"><span class="n">' + (i / 2 + 1) + '.</span>' + cell(i) + cell(i + 1) + '</div>';
  }
  $('#moves').innerHTML = h || '<p class="empty">Sem lances.</p>';
}
function lineButtons(fen, line, base) {
  return '<div class="line">' + line.map((x, k) => '<button type="button" data-line="' + esc(fen) + '" data-base="' + base + '" data-k="' + k + '" data-uci="' + esc(line.slice(0, k + 1).map(y => y.m.from + y.m.to + (y.m.promotion || '')).join(' ')) + '">' + esc(fig(x.san)) + '</button>').join('') + '</div>';
}
function renderCoach(P, n) {
  const box = $('#coach'); const g = P.g;
  if (n === 0) {
    let h;
    if (P.cls) {
      const ms = []; P.cls.forEach((c, i) => { if (P.moves[i].color === g.c && (c.k === 'blunder' || c.k === 'mistake' || c.k === 'miss')) ms.push(i); });
      h = rvSummary(P);
      if (ms.length) h += '<div class="blk"><h3>Momentos para revisar</h3><div class="moments">' + ms.slice(0, 5).map(i => '<button type="button" data-goto="' + (i + 1) + '"><span class="kb">' + cci(P.cls[i].k, 22) + '</span><span class="mono">' + (Math.floor(i / 2) + 1) + (i % 2 ? '…' : '.') + ' ' + esc(fig(P.moves[i].san)) + '</span><span class="muted" style="margin-left:auto;font-size:13px">' + CLS[P.cls[i].k].t + '</span></button>').join('') + '</div></div>';
      if (P.cls.some((c, i) => P.moves[i].color === g.c && (c.loss >= 8 || c.k === 'great'))) h += '<div class="vxacts"><button class="btn small" type="button" data-guess="start">Adivinhe o lance nos momentos decisivos</button></div>';
    } else h = rvVazio(g);
    box.innerHTML = '<div class="fade stack" style="gap:14px">' + h + '</div>';
    return;
  }
  const i = n - 1, m = P.moves[i], c = P.cls ? P.cls[i] : null, C = coachFor(P, i);
  const num = (Math.floor(i / 2) + 1) + (i % 2 ? '… ' : '. ');
  let h = rvHead(P, i, c, num);
  if (c && c.hp != null && c.hp < 15 && (c.k === 'great' || c.k === 'brill')) h += '<div class="callout rare"><span class="label">Lance raro</span><p style="font-size:14px">Só ' + (c.hp < 1 ? 'menos de 1' : Math.round(c.hp)) + '% dos jogadores de ~' + humElo(P.g.mR || P.g.pmR) + ' jogariam isto aqui, segundo o Maia.</p></div>';
  if (P.cls) labelsTick(P);
  if (c) h += '<p class="muted" style="font-size:13.5px">Chance estimada de vitória das ' + SIDE[m.color] + ': <b style="color:var(--ink)">' + pct(c.wb) + ' → ' + pct(c.wa) + '</b></p>';
  const tl = timeLine(P, i); if (tl) h += '<p class="muted" style="font-size:13.5px;margin-top:-8px">' + esc(tl) + '</p>';
  h += '<div class="blk"><h3>O que o lance faz</h3><p>' + esc(C.idea.join(' ')) + '</p></div>';
  if (C.verdict.length || C.punish.length) h += '<div class="blk"><h3' + (c && BAD[c.k] ? ' class="bad"' : '') + '>' + (c && BAD[c.k] ? 'Por que custa caro' : 'Avaliação') + '</h3><p>' + esc(C.verdict.concat(C.punish).join(' ')) + '</p>' + (C.reply ? lineButtons(m.after, C.reply.line.slice(0, 6), i + 1) + proofHtml(C.reply.line, other(m.color), C.reply.proof) : '') + '</div>';
  if (C.crit) h += '<div class="callout crit"><span class="label">Momento crítico</span><p style="font-size:14px">' + esc(C.crit) + '</p></div>';
  if (C.warn.length) h += '<div class="warn">' + esc(C.warn.join(' ')) + '</div>';
  if (C.best) h += '<div class="bestbox"><h3>Melhor era ' + esc(num + fig(C.best.san)) + '</h3><p>' + esc((C.best.why ? cap(C.best.why) + '.' : 'Lance mais preciso segundo o motor.') + (C.best.extra ? ' ' + C.best.extra : '')) + '</p>' + lineButtons(P.fens[i], C.best.line, i) + proofHtml(C.best.line, m.color, C.best.proof) + '</div>';
  h += plansHtml(C.plans, g.c);
  if (MAIA_AN && MAIA_AN.fen !== P.fens[n]) MAIA_AN = null;
  h += '<div id="maiaAn">' + maiaAnHtml() + '</div>';
  h += '<div class="vxacts"><button class="btn small" type="button" data-vx="play">Jogar daqui contra o motor</button><span class="muted" style="font-size:13px">ou mova uma peça para testar outro lance</span></div>';
  h += '<button class="btn accent" type="button" id="askBtn" hidden><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2z"></path></svg>Pergunte ao treinador</button><div class="ask" id="askOut"></div>';
  box.innerHTML = '<div class="fade stack" style="gap:14px">' + h + '</div>';
  wireAsk(P, i, C);
}

/* ---------- pergunte ao treinador (Claude) ---------- */
let SAMPLE = null, SAMPLE_TRIED = false, askCtl = null;
async function getSample() {
  if (SAMPLE_TRIED) return SAMPLE; SAMPLE_TRIED = true;
  try { SAMPLE = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (e) { SAMPLE = null; }
  return SAMPLE;
}
async function wireAsk(P, i, C) {
  const s = await getSample(); const btn = $('#askBtn'); if (!btn || !s) return;
  btn.hidden = false;
  btn.onclick = async () => {
    const out = $('#askOut'); if (askCtl) askCtl.abort(); askCtl = new AbortController();
    const m = P.moves[i], c = P.cls ? P.cls[i] : null, g = P.g;
    const lvl = g.tc === 'blitz' ? 'cerca de ' + (g.mR || 900) + ' no blitz' : 'cerca de ' + (g.mR || 1600) + ' no rápido';
    const data = {
      lance: (Math.floor(i / 2) + 1) + (i % 2 ? '...' : '.') + m.san, lado: SIDE[m.color], jogador_do_app: SIDE[g.c],
      fen_antes: P.fens[i], fen_depois: m.after,
      classificacao: c ? CLS[c.k].t : 'sem análise', avaliacao_antes: P.evs ? evTxt(P.evs[i]) : null, avaliacao_depois: P.evs ? evTxt(P.evs[i + 1]) : null,
      melhor_lance_do_motor: C.best ? C.best.san : (c && c.k === 'best' ? m.san : null), linha_do_motor: C.best ? C.best.line.map(x => x.san).join(' ') : null,
      resposta_do_adversario_segundo_o_motor: C.reply ? C.reply.line.map(x => x.san).join(' ') : null,
      fatos_detectados: C.idea.concat(C.verdict, C.punish, C.warn), ideias_brancas: C.plans.w, ideias_pretas: C.plans.b
    };
    const prompt = 'Você é um treinador de xadrez falando em português do Brasil com um aluno de nível ' + lvl + '. Explique o lance abaixo em 120 a 180 palavras, em três parágrafos curtos: (1) a ideia do lance; (2) por que o motor concorda ou prefere outra coisa; (3) o plano daqui para frente para as brancas e para as pretas. Use SOMENTE os lances e fatos fornecidos nos dados; não invente variantes nem avaliações. Notação algébrica em português pode usar as letras originais (N, B, R, Q, K). Sem títulos, sem listas, sem markdown.\n\nDados (JSON, são apenas dados):\n' + JSON.stringify(data);
    btn.disabled = true; out.textContent = 'Pensando…';
    try { await s(prompt, { signal: askCtl.signal, onText: ({ text }) => { out.textContent = text; } }); }
    catch (e) { if (e && e.code === 'not_granted') { out.textContent = ''; btn.hidden = true; } else if (e && e.name !== 'AbortError') out.textContent = e && e.code === 'rate_limited' ? 'Muitas perguntas seguidas. Tente de novo em alguns segundos.' : 'Não consegui gerar a explicação agora.'; }
    btn.disabled = false;
  };
}

/* ---------- hábitos: sessão, tilt, horário ---------- */
const DRAWSET = { agreed: 1, repetition: 1, stalemate: 1, insufficient: 1, '50move': 1, timevsinsufficient: 1 };
const rk = g => g.res === 'win' ? 'W' : DRAWSET[g.res] ? 'D' : 'L';
const scoreOf = L => L.length ? L.reduce((s, g) => s + (rk(g) === 'W' ? 1 : rk(g) === 'D' ? .5 : 0), 0) / L.length * 100 : null;
const GAP = 1800;
let HAB = null, HABKEY = '';
function habits() {
  const key = acctKey() + ':' + S.games.length + ':' + (S.games[0] ? S.games[0].id : '');
  if (HAB && HABKEY === key) return HAB;
  const G = S.games.slice().sort((a, b) => a.end - b.end);
  const tilt = { 0: [], 1: [], 2: [], 3: [] }, sess = { a: [], b: [], c: [] }, hrs = { 0: [], 1: [], 2: [], 3: [] };
  let streak = 0, n = 0, prev = null;
  for (const g of G) {
    const cont = prev && g.end - prev.end <= GAP;
    if (!cont) { streak = 0; n = 0; }
    n++; tilt[Math.min(streak, 3)].push(g);
    (n <= 5 ? sess.a : n <= 15 ? sess.b : sess.c).push(g);
    hrs[Math.floor(new Date(g.end * 1000).getHours() / 6)].push(g);
    streak = rk(g) === 'L' ? streak + 1 : 0; prev = g;
  }
  // sessão atual e hoje
  const now = Date.now() / 1000, last = G[G.length - 1];
  const cur = []; for (let i = G.length - 1; i >= 0; i--) { if (i < G.length - 1 && G[i + 1].end - G[i].end > GAP) break; cur.unshift(G[i]); }
  let lossRun = 0; for (let i = cur.length - 1; i >= 0 && rk(cur[i]) === 'L'; i--) lossRun++;
  const d0 = new Date(); d0.setHours(0, 0, 0, 0); const todayG = G.filter(g => g.end * 1000 >= d0.getTime());
  const rDelta = tc => { const t = todayG.filter(g => g.tc === tc && g.mR); if (!t.length) return null; const before = G.filter(g => g.tc === tc && g.end * 1000 < d0.getTime() && g.mR); const r0 = before.length ? before[before.length - 1].mR : t[0].mR; return t[t.length - 1].mR - r0; };
  HAB = {
    base: scoreOf(G), tilt, sess, hrs, cur, lossRun, active: last && now - last.end < 3600, today: todayG,
    deltas: { blitz: rDelta('blitz'), rapid: rDelta('rapid'), bullet: rDelta('bullet') }
  };
  HABKEY = key; return HAB;
}
function tiltState() {
  const H = habits(); if (!H.active || H.lossRun < 2) return null;
  const after = scoreOf(H.tilt[2].concat(H.tilt[3]));
  return { run: H.lossRun, after, normal: scoreOf(H.tilt[0]) };
}
function checkTilt() {
  HAB = null; const t = tiltState();
  if (t && store.get('tiltSeen', 0) !== S.games[0].id) { store.set('tiltSeen', S.games[0].id); toast(t.run + ' derrotas seguidas: hora de uma pausa curta'); }
}
const sp = (x, d) => x == null ? '—' : x.toFixed(d == null ? 0 : d).replace('.', ',');
function sessionCard() {
  const H = habits(); const t = tiltState();
  const W = H.today.filter(g => rk(g) === 'W').length, D = H.today.filter(g => rk(g) === 'D').length, Lx = H.today.length - W - D;
  const dl = Object.entries(H.deltas).filter(([, v]) => v != null).map(([k, v]) => '<span class="mono ' + (v >= 0 ? 'up' : 'down') + '">' + TC[k] + ' ' + (v >= 0 ? '+' : '−') + Math.abs(v) + '</span>').join(' · ');
  let h = '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap"><h2 class="h-card">Sessão de hoje</h2><span class="muted" style="font-size:13px">' + H.today.length + ' partidas</span></div>';
  h += H.today.length ? '<div class="lgstats"><div><b class="mono">' + W + '</b><span>vitórias</span></div><div><b class="mono">' + D + '</b><span>empates</span></div><div><b class="mono">' + Lx + '</b><span>derrotas</span></div><div><b class="mono">' + sp(scoreOf(H.today)) + '%</b><span>aproveitamento</span></div></div>' + (dl ? '<p style="font-size:14px">Rating hoje: ' + dl + '</p>' : '') : '<p class="muted">Nenhuma partida hoje ainda.</p>';
  if (H.today.length) h += '<div class="vxacts"><button class="btn small accent" type="button" data-queue="today">Revisar as partidas de hoje em sequência</button></div>';
  if (H.active) {
    const n = H.cur.length, after = scoreOf(H.sess.c), early = scoreOf(H.sess.a);
    h += '<p style="font-size:14px">Sessão atual: <b>' + n + ' partida' + (n > 1 ? 's' : '') + '</b>' + (H.lossRun ? ' · ' + H.lossRun + ' derrota' + (H.lossRun > 1 ? 's' : '') + ' seguida' + (H.lossRun > 1 ? 's' : '') : '') + '.</p>';
    if (n >= 15 && after != null) h += '<div class="warn">Nas suas sessões, a partir da 16ª partida o aproveitamento cai para ' + sp(after) + '% (nas 5 primeiras é ' + sp(early) + '%). Bom momento para parar.</div>';
  }
  if (t) h += '<div class="fb no"><b>Freio de tilt.</b> ' + t.run + ' derrotas seguidas. Depois de 2 derrotas seguidas seu aproveitamento costuma cair para ' + sp(t.after) + '% (normalmente ' + sp(t.normal) + '%). Faça uma pausa de 15 minutos ou 3 exercícios antes da próxima.<div class="vxacts" style="margin-top:8px"><button class="btn small" type="button" data-pz="warm">3 exercícios de aquecimento</button></div></div>';
  return h;
}
function habitsCard() {
  const H = habits();
  const row = (lab, L) => { const s = scoreOf(L); return '<div class="hrow"><span>' + lab + '</span><span class="hbar"><i style="width:' + (s == null ? 0 : s) + '%"></i><em style="left:' + (H.base || 50) + '%"></em></span><b class="mono">' + sp(s) + '%</b><span class="mono muted">' + L.length + '</span></div>'; };
  return '<div class="stack" style="gap:2px"><h2 class="h-card">Hábitos</h2><p class="sub">Aproveitamento por situação. A marca vertical é a sua média geral (' + sp(H.base) + '%). Sessão = partidas com menos de 30 min de intervalo.</p></div>' +
    '<div class="hgrp"><span class="label">Depois de derrotas seguidas</span>' + row('nenhuma', H.tilt[0]) + row('1 derrota', H.tilt[1]) + row('2 derrotas', H.tilt[2]) + row('3 ou mais', H.tilt[3]) + '</div>' +
    '<div class="hgrp"><span class="label">Posição na sessão</span>' + row('1ª a 5ª', H.sess.a) + row('6ª a 15ª', H.sess.b) + row('16ª em diante', H.sess.c) + '</div>' +
    '<div class="hgrp"><span class="label">Horário</span>' + row('madrugada', H.hrs[0]) + row('manhã', H.hrs[1]) + row('tarde', H.hrs[2]) + row('noite', H.hrs[3]) + '</div>';
}

/* ---------- relógio ---------- */
const baseOf = g => { const b = parseInt(g.ctl, 10); return b > 0 && b < 86400 ? b : 0; };
function spentList(g) {
  const b = baseOf(g); if (!b || !g.clk || g.clk.length < 4) return null;
  return g.clk.map((t, i) => Math.max(0, (i >= 2 ? g.clk[i - 2] : b) - t));
}
let CLK = null, CLKKEY = '';
function clockStats() {
  const key = HABKEY + ':' + Object.keys(S.an).length; if (CLK && CLKKEY === key) return CLK;
  const out = { tc: {}, open: [], troubleMv: [], lostN: 0, lostTrouble: 0, errLow: 0, errAll: 0, movesLow: 0, movesAll: 0 };
  for (const g of S.games) {
    const t = out.tc[g.tc] = out.tc[g.tc] || { L: 0, T: 0 }; if (rk(g) === 'L') { t.L++; if (g.res === 'timeout') t.T++; }
    const b = baseOf(g), sp2 = spentList(g); if (!sp2) continue;
    const mine = sp2.map((s, i) => ({ s, i })).filter(x => (x.i % 2 === 0) === (g.c === 'w'));
    if (mine.length >= 20) out.open.push(mine.slice(0, 10).reduce((a, x) => a + x.s, 0) / b * 100);
    if (rk(g) === 'L' && mine.length >= 10) {
      out.lostN++; const k = mine.findIndex(x => g.clk[x.i] < b * .15);
      if (k >= 0) { out.lostTrouble++; out.troubleMv.push(k + 1); }
    }
    if (S.an[g.id]) {
      const P = prep(g); if (!P.cls) continue;
      P.cls.forEach((c, i) => { if (P.moves[i].color !== g.c || g.clk[i] == null) return; const low = g.clk[i] < b * .15; out.movesAll++; if (low) out.movesLow++; if (c.k === 'blunder' || c.k === 'mistake' || c.k === 'miss') { out.errAll++; if (low) out.errLow++; } });
    }
  }
  out.troubleMv.sort((a, b) => a - b);
  CLK = out; CLKKEY = key; return out;
}
function clockCard() {
  const C = clockStats(); const med = C.troubleMv.length ? C.troubleMv[Math.floor(C.troubleMv.length / 2)] : null;
  const rows = ['bullet', 'blitz', 'rapid'].filter(k => C.tc[k] && C.tc[k].L).map(k => '<div class="hrow"><span>' + TC[k] + '</span><span class="hbar"><i style="width:' + (C.tc[k].T / C.tc[k].L * 100) + '%;background:var(--mistake)"></i></span><b class="mono">' + sp(C.tc[k].T / C.tc[k].L * 100) + '%</b><span class="mono muted">' + C.tc[k].T + '/' + C.tc[k].L + '</span></div>').join('');
  let h = '<div class="stack" style="gap:2px"><h2 class="h-card">Relógio</h2><p class="sub">Derrotas por tempo e uso do relógio nas partidas com marcação de tempo</p></div><div class="hgrp"><span class="label">Derrotas que foram por tempo</span>' + rows + '</div>';
  const facts = [];
  if (C.open.length) facts.push('Você gasta em média <b>' + sp(avg(C.open)) + '%</b> do tempo inicial nos seus 10 primeiros lances.');
  if (C.lostN) facts.push('Em <b>' + sp(C.lostTrouble / C.lostN * 100) + '%</b> das derrotas seu relógio ficou abaixo de 15% do tempo inicial' + (med ? ', em geral por volta do seu ' + med + 'º lance' : '') + '.');
  if (C.errAll >= 10 && C.movesAll) facts.push('<b>' + sp(C.errLow / C.errAll * 100) + '%</b> dos seus erros graves foram feitos com menos de 15% do tempo, embora só ' + sp(C.movesLow / C.movesAll * 100) + '% dos seus lances sejam jogados assim.');
  if (facts.length) h += '<ul class="facts">' + facts.map(f => '<li>' + f + '</li>').join('') + '</ul>';
  const byCtl = {}; for (const g of S.games) { const b = baseOf(g); if (!b || g.tc === 'daily') continue; const x = byCtl[b] = byCtl[b] || { b, n: 0, s: 0, L: 0, T: 0 }; x.n++; x.s += rk(g) === 'W' ? 1 : rk(g) === 'D' ? .5 : 0; if (rk(g) === 'L') { x.L++; if (g.res === 'timeout') x.T++; } }
  const ctl = Object.values(byCtl).filter(x => x.n >= 20).sort((a, b) => a.b - b.b);
  if (ctl.length >= 2) {
    const bestC = ctl.slice().sort((a, b) => b.s / b.n - a.s / a.n)[0], worst = ctl.slice().sort((a, b) => a.s / a.n - b.s / b.n)[0];
    h += '<div class="hgrp"><span class="label">Aproveitamento por ritmo</span>' + ctl.map(x => '<div class="hrow"><span>' + (x.b / 60) + ' min</span><span class="hbar"><i style="width:' + (x.s / x.n * 100) + '%"></i><em style="left:50%"></em></span><b class="mono">' + sp(x.s / x.n * 100) + '%</b><span class="mono muted">' + x.n + '</span></div>').join('') + '</div>';
    h += '<p style="font-size:14px">Seu melhor ritmo é o de <b>' + (bestC.b / 60) + ' min</b> (' + sp(bestC.s / bestC.n * 100) + '%); o pior, o de <b>' + (worst.b / 60) + ' min</b> (' + sp(worst.s / worst.n * 100) + '%, ' + worst.T + ' de ' + worst.L + ' derrotas no tempo).</p>';
  }
  h += '<div class="vxacts"><button class="btn small accent" type="button" data-ar="open:clock">Treinar com relógio contra o motor</button></div>';
  const bl = C.tc.blitz; if (bl && bl.L && bl.T / bl.L > .15) h += '<div class="callout" style="padding:12px"><span class="label">Sugestão</span><p style="font-size:14px">Jogue blitz com incremento (3+2 em vez de 3+0) por uma semana: o incremento tira a pressão do fim da partida, e você pode treinar o resto sem perder pontos no relógio.</p></div>';
  return h;
}

/* ---------- derrotas curtas ---------- */
function shortCard() {
  const L = S.games.filter(g => rk(g) === 'L'); const sh = L.filter(g => g.mv.split(' ').length <= 50);
  const grp = {}; for (const g of sh) { const k = opName(g).split(' ').slice(0, 4).join(' ') + '|' + g.c; (grp[k] = grp[k] || []).push(g); }
  const top = Object.entries(grp).sort((a, b) => b[1].length - a[1].length).slice(0, 5);
  let firstErr = []; for (const g of sh) { if (!S.an[g.id]) continue; const P = prep(g); if (!P.cls) continue; const i = P.cls.findIndex((c, k) => P.moves[k].color === g.c && (c.k === 'blunder' || c.k === 'mistake')); if (i >= 0) firstErr.push(Math.floor(i / 2) + 1); }
  firstErr.sort((a, b) => a - b);
  let h = '<div class="stack" style="gap:2px"><h2 class="h-card">Derrotas curtas</h2><p class="sub"><b style="color:var(--ink)">' + sh.length + ' de ' + L.length + '</b> derrotas (' + sp(sh.length / Math.max(1, L.length) * 100) + '%) terminam em 25 lances ou menos</p></div>';
  if (firstErr.length >= 5) h += '<p style="font-size:14px">Nas analisadas, o primeiro erro grave costuma vir por volta do <b>lance ' + firstErr[Math.floor(firstErr.length / 2)] + '</b>: o problema começa na saída da abertura, não no final.</p>';
  h += '<div class="ops">' + top.map(([k, gs]) => { const [nm, c] = k.split('|'); const last = gs.sort((a, b) => b.end - a.end)[0]; return '<div class="op" style="grid-template-columns:minmax(0,1fr) auto"><div style="min-width:0"><div class="nm"><b>' + esc(nm) + '</b></div><div class="side">' + (c === 'w' ? 'brancas' : 'pretas') + ' · ' + gs.length + ' derrotas curtas</div></div><button class="btn small" type="button" data-open="' + last.id + '">Ver a última</button></div>'; }).join('') + '</div>';
  return h;
}

/* ---------- você × adversários do seu nível ---------- */
let CMPH = null, CMPK = '';
function compareCard() { const k = acctKey() + ':' + analyzedGames().length + ':' + Object.keys(CRIT).length; if (CMPH && CMPK === k) return CMPH; CMPK = k; return (CMPH = compareCardRaw()); }
function compareCardRaw() {
  const me = { acc: [], bl: 0, er: 0, ph: { abertura: [0, 0], 'meio-jogo': [0, 0], final: [0, 0] } }, op = { acc: [], bl: 0, er: 0, ph: { abertura: [0, 0], 'meio-jogo': [0, 0], final: [0, 0] } };
  let n = 0;
  for (const g of S.games) {
    if (!S.an[g.id]) continue; const P = prep(g); if (!P.cls) continue; n++;
    me.acc.push(P.acc[g.c]); op.acc.push(P.acc[other(g.c)]);
    P.cls.forEach((c, i) => {
      const side = P.moves[i].color === g.c ? me : op; const ph = phAt(P, i);
      side.ph[ph][1]++; const bad = c.k === 'blunder' || c.k === 'mistake' || c.k === 'miss';
      if (c.k === 'blunder') side.bl++; if (bad) { side.er++; side.ph[ph][0]++; }
    });
  }
  if (n < 5) return '<h2 class="h-card">Você × adversários do seu nível</h2><p class="muted">Analise pelo menos 5 partidas para comparar.</p>';
  const pair = (lab, a, b, fmt, lowerBetter) => { const mx = Math.max(a, b, 0.0001); const better = lowerBetter ? a <= b : a >= b; return '<div class="cmp"><span class="lab">' + lab + '</span><div class="cbars"><span class="cb me" style="width:' + (a / mx * 100) + '%"></span><span class="cb op" style="width:' + (b / mx * 100) + '%"></span></div><span class="mono cv"><b class="' + (better ? 'up' : 'down') + '">' + fmt(a) + '</b> × ' + fmt(b) + '</span></div>'; };
  const per100 = x => x[1] ? x[0] / x[1] * 100 : 0;
  return '<div class="stack" style="gap:2px"><h2 class="h-card">Você × adversários do seu nível</h2><p class="sub">Nas ' + n + ' partidas analisadas · <span class="lg me"></span>você <span class="lg op"></span>adversários</p></div>' +
    pair('Precisão média', avg(me.acc), avg(op.acc), x => sp(x) + '%') +
    pair('Capivaradas por partida', me.bl / n, op.bl / n, x => sp(x, 2), true) +
    pair('Erros graves por partida', me.er / n, op.er / n, x => sp(x, 2), true) +
    pair('Erros a cada 100 lances: abertura', per100(me.ph.abertura), per100(op.ph.abertura), x => sp(x, 1), true) +
    pair('Erros a cada 100 lances: meio-jogo', per100(me.ph['meio-jogo']), per100(op.ph['meio-jogo']), x => sp(x, 1), true) +
    pair('Erros a cada 100 lances: final', per100(me.ph.final), per100(op.ph.final), x => sp(x, 1), true);
}

/* ---------- evolução semanal ---------- */
function weeksCard() {
  const wk = {};
  for (const g of S.games) {
    const d = new Date(g.end * 1000); const day = (d.getDay() + 6) % 7; d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - day);
    const k = d.getTime(); const w = wk[k] = wk[k] || { t: k, g: [], acc: [], bl: 0, an: 0, sp: [] };
    w.g.push(g);
    if (S.an[g.id]) { const P = prep(g); if (P.cls) { w.an++; w.acc.push(P.acc[g.c]); P.cls.forEach((c, i) => { if (P.moves[i].color === g.c && c.k === 'blunder') w.bl++; }); } }
    const s = spentList(g); if (s) s.forEach((x, i) => { if ((i % 2 === 0) === (g.c === 'w')) w.sp.push(x); });
  }
  const W = Object.values(wk).sort((a, b) => b.t - a.t).slice(0, 10);
  const rEnd = (w, tc) => { const L = w.g.filter(g => g.tc === tc && g.mR).sort((a, b) => b.end - a.end); return L.length ? L[0].mR : null; };
  const rows = W.map(w => '<tr><td>' + new Date(w.t).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '') + '</td><td class="mono">' + w.g.length + '</td><td class="mono">' + sp(scoreOf(w.g)) + '%</td><td class="mono">' + (rEnd(w, 'blitz') || '—') + '</td><td class="mono">' + (rEnd(w, 'rapid') || '—') + '</td><td class="mono">' + (w.acc.length ? sp(avg(w.acc)) + '%' : '—') + '</td><td class="mono">' + (w.an ? sp(w.bl / w.an, 2) : '—') + '</td><td class="mono">' + (w.sp.length ? sp(avg(w.sp), 1) + ' s' : '—') + '</td></tr>').join('');
  return '<div class="stack" style="gap:2px"><h2 class="h-card">Evolução semanal</h2><p class="sub">Precisão e capivaradas contam só as partidas analisadas pelo motor</p></div><div class="tbl"><table><thead><tr><th>Semana</th><th>Partidas</th><th>Aprov.</th><th>Blitz</th><th>Rápida</th><th>Precisão</th><th>Capiv./part.</th><th>Tempo/lance</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
}

/* ---------- repertório ---------- */
let RB = null; const REP = { c: 'w', path: [] };
const TREES = {};
function repTree(c) {
  const key = HABKEY + ':' + c; if (TREES[c] && TREES[c][0] === key) return TREES[c][1];
  const root = { n: 0, W: 0, D: 0, L: 0, ch: {} };
  for (const g of S.games) {
    if (g.c !== c) continue; const r = rk(g); let node = root; node.n++; node[r]++;
    const mv = g.mv.split(' ').slice(0, 16);
    for (const m of mv) { node = node.ch[m] = node.ch[m] || { n: 0, W: 0, D: 0, L: 0, ch: {} }; node.n++; node[r]++; }
  }
  TREES[c] = [key, root]; return root;
}
const nodeScore = x => (x.W + x.D / 2) / Math.max(1, x.n) * 100;
function repHoles(root, c) {
  const out = [];
  const walk = (node, path) => {
    if (path.length >= 12) return;
    for (const [m, ch] of Object.entries(node.ch)) {
      const p = path.concat(m);
      if (ch.n >= 10 && p.length >= 2) out.push({ path: p, n: ch.n, s: nodeScore(ch) });
      if (ch.n >= 10) walk(ch, p);
    }
  };
  walk(root, []);
  const base = nodeScore(root);
  return out.filter(x => x.s < base - 8).sort((a, b) => (a.s - b.s) || (b.n - a.n)).filter((x, i, arr) => !arr.slice(0, i).some(y => x.path.join(' ').startsWith(y.path.join(' ')))).slice(0, 5);
}
const pathSan = path => path.map((m, i) => (i % 2 === 0 ? (i / 2 + 1) + '. ' : '') + fig(m)).join(' ');
function renderRep() {
  if (!RB) RB = new Board($('#repBoard'));
  const root = repTree(REP.c); let node = root; const c = new Chess();
  for (const m of REP.path) { node = node.ch[m] || { n: 0, W: 0, D: 0, L: 0, ch: {} }; try { c.move(m); } catch (e) { break; } }
  RB.setFlip(REP.c === 'b'); RB.setPosition(c.fen(), true);
  const h = c.history({ verbose: true }); const lm = h[h.length - 1];
  RB.setMarks(lm ? { last: [lm.from, lm.to] } : {}); RB.setArrows([]);
  // o tabuleiro da árvore também aceita lances: tocar ou arrastar avança na árvore
  const rfen = c.fen();
  if (!c.isGameOver()) RB.setLive({ color: c.turn(), dests: () => destsOf(rfen), marks: RB.marks, onMove: (f, t) => { const ch = new Chess(rfen); let m = null; try { m = ch.move({ from: f, to: t, promotion: 'q' }); } catch (e) { m = null; } if (m) REP.path.push(m.san); renderRep(); } });
  else RB.setLive(null);
  $$('#repSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rep === REP.c)));
  const yourTurn = c.turn() === REP.c;
  $('#repCrumb').innerHTML = '<button class="chip" type="button" data-repgo="0">Início</button>' + REP.path.map((m, i) => '<button class="chip" type="button" data-repgo="' + (i + 1) + '">' + esc((i % 2 === 0 ? (i / 2 + 1) + '. ' : '') + fig(m)) + '</button>').join('');
  const kids = Object.entries(node.ch).sort((a, b) => b[1].n - a[1].n).slice(0, 8);
  const base = nodeScore(root);
  $('#repInfo').innerHTML = thPanel(REP.c, REP.path.join(' '), yourTurn) + '<p class="muted" style="font-size:13.5px">' + (node.n ? node.n + ' partidas nesta posição · seu aproveitamento ' + sp(nodeScore(node)) + '%' : 'Você ainda não chegou a esta posição') + ' · ' + (yourTurn ? 'sua vez: os lances que você costuma jogar' : 'vez do adversário: o que eles costumam jogar') + '</p>' +
    (kids.length ? kids.map(([m, x]) => { const s = nodeScore(x), flag = x.n >= 8 && s < base - 8 ? '<span class="tag L" style="padding:3px 7px">furo</span>' : x.n >= 8 && s > base + 8 ? '<span class="tag W" style="padding:3px 7px">forte</span>' : ''; return '<button class="repmv" type="button" data-repmv="' + esc(m) + '"><span class="kcell"><b class="mono">' + esc(fig(m)) + '</b>' + kidMark(REP.c, REP.path.join(' '), m, c.turn()) + '</span><span class="wdl"><i style="flex:' + x.W + '"></i><i style="flex:' + x.D + '"></i><i style="flex:' + x.L + '"></i></span><span class="mono">' + sp(s) + '%</span><span class="mono muted">' + x.n + '</span>' + flag + '</button>'; }).join('') : '<p class="muted">Sem partidas suas a partir daqui.</p>') +
    '<div class="vxacts"><button class="btn small" type="button" id="repEval">Avaliar posição com o motor</button><span class="muted" id="repEv" style="font-size:13.5px"></span></div>';
  const holes = repHoles(root, REP.c);
  $('#repHoles').innerHTML = holes.length ? holes.map(x => '<button class="repmv" type="button" data-reppath="' + esc(x.path.join(' ')) + '"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(pathSan(x.path)) + '</span><span class="mono">' + sp(x.s) + '%</span><span class="mono muted">' + x.n + '</span></button>').join('') : '<p class="muted">Nenhum furo claro com 10 ou mais partidas.</p>';
}
function renderRepertorio() {
  repSec(store.get('repSec', 'arvore'));
  if (!analyzedReady()) { warmPrep().then(() => { if (S.view === 'repertorio') renderRepertorio(); }); }
  const tok = S.rptok = {};
  // o que fica no topo sai no mesmo quadro; o resto (partes escondidas) vem logo depois
  try { renderRepSum(); renderRep(); } catch (e) { /* segue */ }
  const stages = [() => { const el = $('#opList'); if (el) el.innerHTML = openingsHtml(); }, () => renderTheory()];
  const next = () => { if (S.rptok !== tok) return; const f = stages.shift(); if (!f) return; try { f(); } catch (e) { /* segue */ } if (stages.length) setTimeout(next, 0); };
  next();
}
function renderRepSum() {
  const el = $('#repSum'); if (!el) return;
  const rd = repToday(), fixed = Object.values(store.get('rep', {})).filter(x => x.b >= 2).length;
  let holes = 0; try { holes = repHoles(repTree('w'), 'w').length + repHoles(repTree('b'), 'b').length; } catch (e) { holes = 0; }
  const cell = (big, lab) => '<div class="trs"><b class="mono">' + big + '</b><span>' + lab + '</span></div>';
  el.innerHTML = '<div class="stack" style="gap:3px;min-width:0"><h2 class="h-card">Treino de repertório</h2><p class="sub">Repetição espaçada: o que você erra volta antes.</p></div>' +
    '<div class="rep-sum-r"><div class="trstat">' + cell('<span id="repTile">' + (rd == null ? '…' : rd) + '</span>', 'para hoje') + cell(fixed, 'posições fixadas') + cell(holes, holes === 1 ? 'furo' : 'furos') + '</div>' +
    '<button class="btn primary" type="button" data-ar="open:rep">Treinar o repertório</button></div>' + repAbLista();
}
async function repEval() {
  const c = new Chess(); for (const m of REP.path) { try { c.move(m); } catch (e) { break; } }
  const out = $('#repEv'); out.textContent = 'Calculando…';
  try {
    await Engine.init(); const e = await evalPos(c.fen(), 1500);
    const l = lineSan(c.fen(), e.pv.length ? e.pv : (e.best ? [e.best] : []));
    out.textContent = 'Avaliação ' + evTxt(e) + (l.length ? ' · melhor: ' + l.slice(0, 4).map(x => fig(x.san)).join(' ') : '');
    if (l[0]) RB.setArrows([{ from: l[0].m.from, to: l[0].m.to, cls: 'a-best' }]);
  } catch (e) { out.textContent = 'O motor não carregou neste navegador.'; }
}

/* ---------- sons ---------- */
// Batidas de madeira geradas aqui (nenhum arquivo de áudio): cada batida soma ressonâncias curtas e um
// estalo de ruído. m = [Hz, força, queda em ms]; n = [Hz do filtro, força, queda em ms] do estalo.
const WOOD = {
  pre: { pk: .22, d: .08, h: [{ t: 0, a: 1, m: [[900, 1, 12], [1500, .6, 12]], n: [2400, .6, 8] }] },
  self: { pk: .5, d: .15, h: [{ t: 0, a: 1, m: [[470, .8, 7], [690, .5, 6], [925, 1, 6], [1125, .55, 5]], n: [1500, .55, 3] }] },
  opp: { pk: .34, d: .15, h: [{ t: 0, a: 1, m: [[452, .7, 8], [640, .5, 7], [905, 1, 6.5], [1095, .6, 6]], n: [1700, .6, 3] }] },
  cap: { pk: .52, d: .3, h: [{ t: 0, a: 1, m: [[630, .6, 9], [920, .6, 8], [1240, .9, 8], [1460, 1, 8], [2350, .5, 5]], n: [2600, .9, 5] }, { t: .017, a: .3, m: [[780, .7, 9], [1300, 1, 8], [1900, .5, 6]], n: [3000, .5, 5] }] },
  check: { pk: .42, d: .3, h: [{ t: 0, a: 1, m: [[662, .6, 9], [875, .7, 9], [1040, 1, 9], [1465, .7, 8], [2900, .45, 7], [5200, .4, 6]], n: [4200, .9, 5] }, { t: .012, a: .45, m: [[975, 1, 8], [1400, .6, 7], [3300, .4, 6]], n: [4800, .6, 4] }] },
  castle: { pk: .52, d: .25, h: [{ t: 0, a: .24, m: [[600, 1, 7], [915, .8, 6]], n: [1500, .5, 3] }, { t: .03, a: .09, m: [[700, 1, 8]], n: [1400, .6, 5] }, { t: .09, a: 1, m: [[458, 1, 7], [600, .6, 6], [915, .95, 6], [1180, .5, 5]], n: [1600, .5, 3] }] },
  promo: { pk: .48, d: .25, h: [{ t: 0, a: .18, m: [[740, 1, 7], [1080, .7, 6]], n: [1700, .6, 3] }, { t: .054, a: .7, m: [[511, 1, 8], [940, .7, 7], [1240, .6, 6]], n: [1900, .6, 4] }, { t: .062, a: .9, m: [[511, .9, 8], [740, .7, 7], [1080, 1, 7], [1500, .5, 5]], n: [1900, .6, 4] }] }
};
function woodWave(kind, sr) {
  const K = WOOD[kind] || WOOD.self, N = Math.floor(K.d * sr), out = new Float32Array(N); let seed = 7, pk = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  for (const h of K.h) {
    const s0 = Math.floor(h.t * sr), w = 2 * Math.PI * h.n[0] / sr, al = Math.sin(w) / 1.4, c = Math.cos(w); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = s0; i < N; i++) {
      const ms = (i - s0) * 1000 / sr, up = Math.min(1, ms / .4), x = rnd(), y = (al * (x - x2) + 2 * c * y1 - (1 - al) * y2) / (1 + al); x2 = x1; x1 = x; y2 = y1; y1 = y;
      let v = y * 2.2 * h.n[1] * Math.exp(-ms / h.n[2]);
      for (const [f, a, q] of h.m) v += a * Math.exp(-ms / q) * Math.sin(2 * Math.PI * f * (i - s0) / sr);
      out[i] += v * h.a * up;
    }
  }
  for (let i = 0; i < N; i++) { out[i] *= Math.min(1, (N - i) / (sr * .01)); pk = Math.max(pk, Math.abs(out[i])); }
  for (let i = 0; i < N; i++) out[i] *= K.pk / pk;
  return out;
}
// Qual som o lance pede, só comparando as duas posições. Ordem: xeque, promoção, roque, captura, lance.
// Voltar um lance ou pular na partida toca a batida simples.
function moveSound(fenA, fenB, flip) {
  const A = parseBoard(fenA), B = parseBoard(fenB), na = A.filter(Boolean).length, nb = B.filter(Boolean).length, turn = fenB.split(' ')[1], by = turn === 'w' ? 'b' : 'w';
  const left = [], came = []; for (let i = 0; i < 64; i++) { const a = A[i], b = B[i]; if (a && (!b || a.c !== b.c || a.t !== b.t)) left.push([i, a]); if (b && (!a || a.c !== b.c || a.t !== b.t)) came.push([i, b]); }
  const one = came.length && came.length <= 2 && came.every(x => x[1].c === by) && left.length <= 3 && fenA.split(' ')[1] === by;
  if (!one) return nb < na ? 'cap' : 'self';
  let chk = false; try { const c = new Chess(fenB); chk = c.isCheck ? c.isCheck() : c.inCheck(); } catch (e) { /* posição sem reis */ }
  if (chk) return 'check';
  const mine = left.filter(x => x[1].c === by);
  if (came.length === 2) return 'castle';
  if (mine.length === 1 && mine[0][1].t !== came[0][1].t) return 'promo';
  if (nb < na) return 'cap';
  return (by === 'w') === !flip ? 'self' : 'opp';
}
let AC = null; const SNDB = {};
// Sons escolhidos pela pessoa: ficam só neste aparelho (IndexedDB), fora da sincronização e das atualizações.
const SNDK = [['self', 'Seu lance', /self|seu|^move$|^lance$/], ['opp', 'Lance do adversário', /oppon|advers/], ['cap', 'Captura', /captur/], ['castle', 'Roque', /castl|roque/], ['promo', 'Promoção', /promo/], ['check', 'Xeque', /check|xeque/], ['pre', 'Pré-lance', /premove|pre.?lance/]];
let SNDOWN = {}; const SNDCC = {};
const sndDecode = ab => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100).decodeAudioData(ab.slice(0));
async function sndLoad() {
  const o = await kv.get('snds', {}) || {}; SNDOWN = {};
  for (const [k] of SNDK) if (o[k] && o[k].b) try { SNDOWN[k] = { n: o[k].n, buf: await sndDecode(o[k].b) }; } catch (e) { /* arquivo ilegível: fica o som do app */ }
}
async function sndImport(files, only) {
  const o = Object.assign({}, await kv.get('snds', {})), bad = []; let ok = 0;
  for (const f of files) {
    const nm = norm(f.name.replace(/\.[^.]+$/, '')), k = only || (SNDK.find(x => x[2].test(nm)) || [])[0];
    try { if (!k || f.size > 2e6) throw 0; const b = await f.arrayBuffer(), d = await sndDecode(b); if (d.duration > 5) throw 0; o[k] = { n: f.name, b }; ok++; } catch (e) { bad.push(f.name); }
  }
  if (ok) { await kv.set('snds', o); await sndLoad(); }
  return { ok, bad };
}
async function sndClear(k) { const o = Object.assign({}, await kv.get('snds', {})); if (k) delete o[k]; await kv.set('snds', k ? o : {}); await sndLoad(); }
sndLoad();

/* ---------- pacote pessoal (peças e sons) ---------- */
// Um .json que a pessoa importa neste aparelho. Também fica só no IndexedDB: nada dele vai para a nuvem nem para o app publicado.
var OWNSETS = [];
/*@CHESSCOM@*/
const PCODES = ['wp', 'wn', 'wb', 'wr', 'wq', 'wk', 'bp', 'bn', 'bb', 'br', 'bq', 'bk'];
const unb64 = t => Uint8Array.from(atob(t), x => x.charCodeAt(0));
// artes e sons: arquivos soltos ao lado do app (www/arte); quando vieram numa atualização, estão em __ARTB
const ARTU = {}, ARTM = { webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', mp3: 'audio/mpeg', wav: 'audio/wav' }, artB = n => window.__ARTB && window.__ARTB[n];
const arteUrl = n => ARTU[n] || (ARTU[n] = artB(n) ? URL.createObjectURL(new Blob([unb64(artB(n))], { type: ARTM[n.split('.').pop()] })) : new URL('arte/' + n, document.baseURI).href);
const arteBuf = async n => { if (artB(n)) return unb64(artB(n)).buffer; const r = await fetch('arte/' + n); if (!r.ok) throw new Error('http_' + r.status); return r.arrayBuffer(); };
// Imagens montadas só quando um conjunto é usado ou aparece na lista. Peças mais altas que largas (conjuntos 3D):
// mesma escala para todas, apoiadas na base da casa.
function pieceSet(id, t, p, dm) {
  const u = {}; let D = null;
  const dims = () => { if (!D) { D = {}; for (const c of PCODES) { if (dm) { D[c] = dm[c]; continue; } const v = new DataView(unb64(p[c].slice(0, 44)).buffer); D[c] = [v.getUint32(16), v.getUint32(20)]; } D.H = Math.max(...PCODES.map(c => Math.max(...D[c]))); } return D; };
  return { id, t, urls: u, u: c => u[c] || (u[c] = dm ? arteUrl(p[c]) : URL.createObjectURL(new Blob([unb64(p[c])], { type: 'image/png' }))),
    z: c => { const d = dims(), [w, h] = d[c]; return w === d.H && h === d.H ? '' : ';background-size:' + (w / d.H * 100).toFixed(2) + '% ' + (h / d.H * 100).toFixed(2) + '%;background-position:50% 100%'; } };
}
// tabuleiros do Chess.com: a textura só vira arquivo na memória quando aparece na tela
const CCBOARDS = CC.tab.map(x => ({ id: 'cc-' + x.id, t: x.t, d: x.d, l: x.l, h: x.h, u: () => arteUrl(x.b) }));
const CCSETS = CC.sets.map(s => pieceSet('cc-' + s.id, s.t, s.p, s.dm));
// arquivos do WhitePawn: viram um endereço na memória na primeira vez que aparecem
const WPU = {}, WPT = { webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', mp3: 'audio/mpeg', wav: 'audio/wav' }, wpHas = p => !!(WP.a[p] || WP.u[p]);
const wpBuf = p => WP.u[p] ? arteBuf(WP.u[p]) : Promise.resolve(unb64(WP.a[p]).buffer);
const wpi = p => WPU[p] || (WPU[p] = WP.u[p] ? arteUrl(WP.u[p]) : WP.a[p] ? URL.createObjectURL(new Blob([unb64(WP.a[p])], { type: WPT[p.split('.').pop()] })) : '');
const WPSETS = [['mallow', 'Mallow'], ['classic', 'Classic']].map(([id, t]) => ({ id: 'wp-' + id, t, u: c => wpi('pecas/' + id + '/' + c + '.svg'), z: () => '' }));
const WPBOARDS = WP.tab.map(x => ({ id: 'wp-' + x.id, t: x.t, l: x.l, d: x.e, hl: 'rgba(155,199,0,.41)', u: () => wpi('tabuleiros/' + x.id + '.webp'), s: x.s ? x.id : '' }));
const WPBS = {}; // sons próprios de dois tabuleiros
function wpBoardSnd(id) { const b = WPBOARDS.find(x => x.id === id && x.s); if (!b || WPBS[b.s]) return; const o = WPBS[b.s] = {}; for (const k of ['move', 'capture', 'castle', 'check', 'mate']) wpBuf('sons/' + b.s + '/' + k + '.mp3').then(sndDecode).then(x => { o[k] = x; }, () => { /* fica o som comum */ }); }
const extraSet = id => WPSETS.find(x => x.id === id) || (OWNSETS || []).find(x => x.id === id) || CCSETS.find(x => x.id === id || x.id === String(id).replace(/^my-/, 'cc-')) || null;
async function packLoad() {
  const o = await kv.get('mypk', null), old = OWNSETS; OWNSETS = [];
  // conjuntos que o app já traz não aparecem de novo
  for (const s of (o && o.sets) || []) if (!CCSETS.some(x => x.id === 'cc-' + s.id)) OWNSETS.push(pieceSet('my-' + s.id, s.t, s.p));
  const os = $('#ownSet'); if (os) delete os.dataset.k;
  applyPrefs(); setTimeout(() => old.forEach(s => Object.values(s.urls).forEach(x => URL.revokeObjectURL(x))), 1000);
}
(async () => { for (const k in CC.sons) try { SNDCC[k] = await sndDecode(await arteBuf(CC.sons[k])); } catch (e) { /* fica o som gerado */ } })();
async function packImport(f) {
  let o = null; try { if (f.size > 2e7) throw 0; o = JSON.parse(await f.text()); } catch (e) { return null; }
  if (!o || o.tipo !== 'peao-pacote') return null;
  const sets = (Array.isArray(o.sets) ? o.sets : []).slice(0, 80).filter(s => s && /^[a-z0-9_]{1,30}$/.test(s.id) && typeof s.t === 'string' && s.p && PCODES.every(c => /^iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(s.p[c]) && s.p[c].length < 4e5)).map(s => ({ id: s.id, t: s.t.slice(0, 40), p: Object.fromEntries(PCODES.map(c => [c, s.p[c]])) }));
  const files = []; for (const [k] of SNDK) { const d = o.sons && o.sons[k]; if (d && typeof d.b === 'string') try { files.push([k, new File([unb64(d.b)], String(d.n || k).slice(0, 60))]); } catch (e) { /* som ilegível */ } }
  if (sets.length) { await kv.set('mypk', { sets }); await packLoad(); }
  let snd = 0; for (const [k, x] of files) snd += (await sndImport([x], k)).ok;
  return { sets: sets.length, snd };
}
async function packClear() { await kv.set('mypk', null); await packLoad(); const id = String(store.get('pieces', '')); if (id.startsWith('my-') && !extraSet(id)) store.set('pieces', 'wp-mallow'); applyPrefs(); }
setTimeout(packLoad, 0);
function sound(kind) {
  if (!store.get('snd', true)) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const k = WOOD[kind] ? kind : 'self'; const bs = WPBS[String(store.get('board', '')).replace(/^wp-/, '')]; let buf = SNDOWN[k] ? SNDOWN[k].buf : (bs && bs[{ self: 'move', opp: 'move', cap: 'capture', castle: 'castle', check: 'check', promo: 'move' }[kind] || '']) || SNDCC[k] || SNDB[k]; // o som gerado só entra se o arquivo não abrir
    if (!buf) { const d = woodWave(k, AC.sampleRate); buf = SNDB[k] = AC.createBuffer(1, d.length, AC.sampleRate); buf.getChannelData(0).set(d); }
    const src = AC.createBufferSource(); src.buffer = buf; src.connect(AC.destination); src.start();
  } catch (e) { /* sem áudio */ }
}

/* ---------- exportar PGN ---------- */
const NAG = { blunder: '??', mistake: '?', inacc: '?!', miss: '?' };
function gamePgn(P) {
  const g = P.g, d = new Date(g.end * 1000), W = g.c === 'w' ? S.me : g.opp, B = g.c === 'w' ? g.opp : S.me;
  const res = rk(g) === 'D' ? '1/2-1/2' : (rk(g) === 'W') === (g.c === 'w') ? '1-0' : '0-1';
  let s = '[Event "' + tcLabel(g) + '"]\n[Site "' + PLAT[S.plat] + '"]\n[Date "' + d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + '"]\n[White "' + W + '"]\n[Black "' + B + '"]\n[Result "' + res + '"]\n';
  if (g.eco) s += '[ECO "' + g.eco + '"]\n';
  s += '[Annotator "Peão Passado"]\n\n'; const out = [];
  P.moves.forEach((m, i) => {
    let t = (i % 2 === 0 ? (i / 2 + 1) + '. ' : (i > 0 && out[out.length - 1].includes('}') ? (Math.floor(i / 2) + 1) + '... ' : '')) + m.san;
    const c = P.cls ? P.cls[i] : null;
    if (c && NAG[c.k]) {
      t += NAG[c.k]; const C = coachFor(P, i);
      const note = [CLS[c.k].t + '.', C.best ? 'Melhor era ' + C.best.san + (C.best.why ? ', que ' + C.best.why : '') + '.' : '', C.reply ? 'O adversário pode responder ' + C.reply.san + '.' : ''].filter(Boolean).join(' ');
      t += ' {' + note.replace(/[{}]/g, '') + '}';
    }
    out.push(t);
  });
  return s + out.join(' ') + ' ' + res + '\n';
}
async function exportPgn() {
  const P = currentP(); if (!P) return; const txt = gamePgn(P);
  let copied = false; try { await navigator.clipboard.writeText(txt); copied = true; } catch (e) { copied = false; }
  try { const dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; if (dl) { await dl.save({ filename: 'lance-a-lance-' + P.g.id + '.pgn', data: txt }); toast('PGN salvo' + (copied ? ' e copiado' : '')); return; } } catch (e) { /* recusado */ }
  toast(copied ? 'PGN com comentários copiado' : 'Não consegui copiar o PGN');
}

/* ---------- peças originais "Lance" ---------- */
function pieceSvg(t, white) {
  const f = white ? '#f8f6f0' : '#22302b', s = white ? '#1b2421' : '#0f1513', d = white ? '#1b2421' : '#e9e4d6';
  const base = '<rect x="10.5" y="34" width="24" height="5.5" rx="2.2"/>';
  const P = {
    p: base + '<path d="M17.5 34 L19.5 23.5 H25.5 L27.5 34 Z"/><circle cx="22.5" cy="16.5" r="6"/>',
    r: base + '<path d="M14.5 34 V18 H30.5 V34 Z"/><path d="M12.5 8.5 H16.5 V11.5 H20 V8.5 H25 V11.5 H28.5 V8.5 H32.5 V18 H12.5 Z"/>',
    b: base + '<path d="M15.5 34 C14 26 17 19.5 22.5 12.5 C28 19.5 31 26 29.5 34 Z"/><circle cx="22.5" cy="9" r="2.8"/><path d="M20 19.5 L25.5 25" fill="none" stroke="' + d + '" stroke-width="1.8" stroke-linecap="round"/>',
    n: base + '<path d="M14 34 C13.5 27.5 17 24.5 20.5 21.5 C17.5 22 14.5 21.5 12.5 19.5 L19 11.5 L21 6.5 L23.5 10 C30 11 33 18.5 31.5 34 Z"/><circle cx="21.5" cy="14.5" r="1.4" fill="' + d + '" stroke="none"/>',
    q: base + '<path d="M13.5 34 L11 15.5 L17.5 24 L22.5 11.5 L27.5 24 L34 15.5 L31.5 34 Z"/><circle cx="11" cy="13" r="2.2"/><circle cx="22.5" cy="9" r="2.2"/><circle cx="34" cy="13" r="2.2"/>',
    k: base + '<path d="M14 34 C13 27 15.5 21.5 22.5 20 C29.5 21.5 32 27 31 34 Z"/><path d="M21 5.5 H24 V9.5 H28 V12.5 H24 V19 H21 V12.5 H17 V9.5 H21 Z"/>'
  };
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45"><g fill="' + f + '" stroke="' + s + '" stroke-width="1.5" stroke-linejoin="round">' + P[t] + '</g></svg>');
}
/* tema do Chess.com: textura, cores das coordenadas e o destaque próprio de cada tabuleiro */
function boardCss(id) {
  const x = CCBOARDS.find(y => y.id === id) || WPBOARDS.find(y => y.id === id); let st = $('#ccBoard'); if (!st) { st = document.createElement('style'); st.id = 'ccBoard'; document.head.appendChild(st); }
  if (st.dataset.k !== id) { const R = ':root[data-board="' + id + '"]'; st.dataset.k = id; st.textContent = x ? R + '{--sq-l:' + x.l + ';--sq-d:' + x.d + ';--tex:none;--hl:' + (x.hl || x.h + '80') + ';--sel:' + (x.hl || x.h + '80') + ';--dot:rgba(0,0,0,.18)}' + R + ' .board{background:url("' + x.u() + '") 0 0/100% 100%}' : ''; }
  wpBoardSnd(id); return x || !/^(cc|wp)-/.test(id) ? id : 'green';
}
function applyPrefs() {
  const set = store.get('pieces', 'wp-mallow'), th = store.get('theme', 'dark'), root = document.documentElement;
  const own = extraSet(set); let os = $('#ownSet'); if (!os) { os = document.createElement('style'); os.id = 'ownSet'; document.head.appendChild(os); }
  if (os.dataset.k !== (own ? own.id : '')) { os.dataset.k = own ? own.id : ''; os.textContent = own ? PCODES.map(c => ':root[data-pieces="' + own.id + '"] .pc.' + c + '{background-image:url("' + own.u(c) + '")' + own.z(c) + '}').join('') : ''; }
  // peças colecionáveis em uso: cada uma substitui só a sua, em qualquer conjunto
  try { skDressAll(); setTimeout(fxAll, 0); } catch (e) { /* ainda abrindo */ }
  root.dataset.pieces = own ? own.id : /^(my|cc|wp)-/.test(set) ? 'classic' : set; root.dataset.board = boardCss(store.get('board', 'green')); root.dataset.panim = panim(); root.style.setProperty('--t-move', ANIMS[panim()][1] + 'ms'); root.dataset.coords = store.get('coords', 'on'); root.dataset.glass = 'off'; root.dataset.anim = store.get('glass', 'on');
  if (th === 'oled') { root.setAttribute('data-theme', 'dark'); root.setAttribute('data-oled', ''); }
  else { root.removeAttribute('data-oled'); if (th === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', th); }
  if (!$('#lanceSet')) {
    let css = ''; for (const t of 'pnbrqk') for (const w of [true, false]) css += ':root[data-pieces="lance"] .pc.' + (w ? 'w' : 'b') + t + '{background-image:url("' + pieceSvg(t, w) + '")}';
    css += '.sw .swp[data-pieces="lance"] .pc.wn{background-image:url("' + pieceSvg('n', true) + '")}.sw .swp[data-pieces="lance"] .pc.bq{background-image:url("' + pieceSvg('q', false) + '")}';
    const st = document.createElement('style'); st.id = 'lanceSet'; st.textContent = css; document.head.appendChild(st);
  }
}
function openPrefs() {
  if (S.view === 'ajustes') { const y = scrollY; renderAjustes(); window.scrollTo(0, y); } else location.hash = 'ajustes';
}
function setPref(a) {
  const [k, v] = a.split(':');
  if (k === 'snd') { store.set('snd', v === 'on'); if (v === 'on') sound('move'); }
  else if (k === 'hap') { store.set('hap', v === 'on'); if (v === 'on') haptic('ok'); }
  else if (k === 'confirm') store.set('confirm', v === 'on');
  else if (k === 'swipe') store.set('swipe', v === 'on');
  else store.set(k, v);
  applyPrefs(); openPrefs();
}

/* ---------- TREINO ---------- */
let PB = null, PZ = null, TIMER = null;
const GOAL = 10;
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function dailyCount() { return store.get('daily', {})[dayKey(new Date())] || 0; }
function bumpDaily() { const was = streakOn(), d = store.get('daily', {}), k = dayKey(new Date()); d[k] = (d[k] || 0) + 1; store.set('daily', d); cloudPrefsPush(); if (!was) streakLit(); }
/* ofensiva: o dia conta com 1 exercício, 1 revisão ou qualquer treino. A meta de 10 é só um extra */
function dayOn(k, d, a) { d = d || store.get('daily', {}); a = a || store.get('act', {}); return (d[k] || 0) > 0 || Object.values(a[k] || {}).some(n => n > 0); }
const streakOn = () => dayOn(dayKey(new Date()));
function streakLit() { const n = streakDays(); setTimeout(() => toast(n > 1 ? 'Ofensiva mantida: ' + n + ' dias seguidos' : 'Ofensiva acesa! Volte amanhã para manter'), 500); }
function streakDays() {
  const d = store.get('daily', {}), a = store.get('act', {}); let n = 0; const dt = new Date();
  if (!dayOn(dayKey(dt), d, a)) dt.setDate(dt.getDate() - 1);
  while (dayOn(dayKey(dt), d, a)) { n++; dt.setDate(dt.getDate() - 1); }
  return n;
}
const SRS_DAYS = [1, 3, 7, 21, 60];
function srsRecord(key, ok) {
  const s = store.get('srs', {}); const e = s[key] || { b: 0 };
  const iv = rvAgenda(e, ok, e.b ? SRS_DAYS[e.b - 1] * 864e5 : 0, 10 * 60000);
  e.b = ok ? Math.max(1, SRS_DAYS.filter(x => x <= iv + .5).length) : 0; // nível pelo intervalo que já foi alcançado
  s[key] = e; store.set('srs', s); cloudPrefsPush();
}
function dueList() { const s = store.get('srs', {}), now = Date.now(); return buildTraining().puzzles.concat(theoryQueue(), punishQueue()).filter(p => s[p.key] && s[p.key].d <= now); }
function reviewList(gid) {
  const g = S.games.find(x => x.id === gid); if (!g || !S.an[gid]) return [];
  const P = prep(g); if (!P.cls) return [];
  const out = [];
  P.cls.forEach((c, i) => { if (P.moves[i].color !== g.c || !BAD[c.k]) return; const eb = P.evs[i]; if (!eb || !eb.best) return; out.push({ key: g.id + ':' + i, gid: g.id, ply: i, k: c.k, loss: c.loss, side: g.c, best: eb.best, played: P.moves[i].san, mate: isMateFor(eb, g.c) ? Math.abs(eb.mate) : 0 }); });
  return out.sort((a, b) => b.loss - a.loss).slice(0, 3).sort((a, b) => a.ply - b.ply);
}
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
function setPzMode(mode, arg) {
  stopTimer(); S.pzMode = mode; S.puz = 0;
  const T = buildTraining(), solved = store.get('solved', {});
  if (mode === 'due') S.pzQueue = dueList();
  else if (mode === 'review') { S.pzQueue = reviewList(arg); S.pzGid = arg; }
  else if (mode === 'theory') { S.pzQueue = theoryQueue(); if (arg) { const i = S.pzQueue.findIndex(p => p.key === arg); if (i >= 0) S.puz = i; } }
  else if (mode === 'warm') S.pzQueue = shuffle(T.puzzles.filter(p => p.k === 'blunder')).slice(0, 3);
  else if (mode === 'crit') { const q = critQueue(); S.pzQueue = q.filter(p => !solved[p.key]).concat(q.filter(p => solved[p.key])); }
  else if (mode === 'punish') { const q = punishQueue(); S.pzQueue = q.filter(p => !solved[p.key]).concat(q.filter(p => solved[p.key])); }
  else if (mode === 'timed') { S.pzQueue = rushQueue(T); S.tm = { ok: 0, miss: 0, lives: 3, combo: 0, top: 0, bonus: 0, end: Date.now() + 180000, over: false }; startTimer(); }
  else if (mode === 'area') { const q = T.puzzles.filter(p => p.a.includes(S.pzArea)).map((p, i) => [guiaNivel(p.gid, p.ply, p.best), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); S.pzQueue = q.filter(p => !solved[p.key]).concat(q.filter(p => solved[p.key])); }
  else S.pzQueue = guiaSort(T.puzzles.filter(p => !solved[p.key])).concat(T.puzzles.filter(p => solved[p.key]));
  // vindo do guia, o tabuleiro aparece direto, sem a lista de coleções por cima
  const mn = $('#trMine'); if (mn) mn.hidden = mode === 'area';
  renderPzModes(); loadPuzzle();
}
function startTimer() { stopTimer(); TIMER = setInterval(rushTick, 250); }
function stopTimer() { if (TIMER) clearInterval(TIMER); TIMER = null; }
function finishTimed(why) {
  stopTimer(); if (!S.tm || S.tm.over) return; S.tm.over = true; if (PZ) PZ.done = true; PB.setLive(null);
  rushEnd(why); renderPzCount();
}
function renderPzModes() {
  const due = dueList().length;
  const modes = [['mine', 'Meus erros'], ['punish', 'Puna o erro'], ['due', 'Revisar hoje' + (due ? ' (' + due + ')' : '')], ['timed', 'Corrida']];
  if (Object.keys(CRIT).length) modes.splice(2, 0, ['crit', 'Lance único']);
  if (REPORT && (REPORT.errors.length || REPORT.against.length)) modes.splice(2, 0, ['theory', 'Teoria']);
  if (S.pzMode === 'review') modes.push(['review', 'Revisão da partida']);
  if (S.pzMode === 'area') modes.unshift(['area', GUIA[S.pzArea].t]);
  if (S.pzMode === 'warm') modes.push(['warm', 'Aquecimento']);
  $('#pzModes').innerHTML = modes.map(([k, t]) => '<button class="chip" type="button" data-pz="' + k + '" aria-pressed="' + (S.pzMode === k) + '">' + t + '</button>').join('');
  const bv = store.get('blind', 'off'); const pb = $('#pzBlind'); if (pb) pb.innerHTML = [['off', 'Normal'], ['p', 'Sem peões'], ['all', 'Às cegas']].map(([k, t]) => '<button type="button" data-blind="' + k + '" aria-pressed="' + (bv === k) + '">' + t + '</button>').join('');
}
function renderPzCount() {
  const Q = S.pzQueue || [], el = $('#pzCount'); const solved = store.get('solved', {});
  rushHud();
  if (S.pzMode === 'timed' && S.tm) el.textContent = 'nível ' + rushLevel();
  else if (S.pzMode === 'review' || S.pzMode === 'warm') el.textContent = Math.min(S.puz + 1, Q.length) + ' de ' + Q.length;
  else if (S.pzMode === 'due') el.textContent = Q.length + ' para revisar';
  else el.textContent = Q.filter(p => solved[p.key]).length + ' de ' + Q.length + ' resolvidos';
}
function renderGoal() {
  const n = dailyCount(), st = streakDays(), f = Math.min(1, n / GOAL);
  let due = 0; try { due = dueList().length; } catch (e) { due = 0; }
  const solved = Object.keys(store.get('solved', {})).length;
  const cell = (big, lab, extra) => '<div class="trs"' + (extra || '') + '><b class="mono">' + big + '</b><span>' + lab + '</span></div>';
  $('#trGoal').innerHTML = '<div class="trs trs-ring"><svg width="38" height="38" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" fill="none" stroke="var(--surface-2)" stroke-width="5"></circle><circle cx="22" cy="22" r="18" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (f * 113.1).toFixed(1) + ' 113.1" transform="rotate(-90 22 22)" style="transition:stroke-dasharray .5s var(--ease)"></circle></svg><div><b class="mono">' + Math.min(n, 999) + '<small>/' + GOAL + '</small></b><span>hoje</span></div></div>' +
    cell(st, st === 1 ? 'dia seguido' : 'dias seguidos') + cell(due, 'para revisar', due ? ' data-pz="due" role="button" tabindex="0"' : '') + cell(solved.toLocaleString('pt-BR'), 'resolvidos');
}
function repSec(k) {
  if (!['arvore', 'aberturas', 'furos', 'teoria'].includes(k)) k = 'arvore'; store.set('repSec', k);
  $$('#repNav [data-rsec]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.rsec === k)));
  $$('#v-repertorio [data-rs]').forEach(x => { x.hidden = x.dataset.rs !== k; });
}
/* abas internas do Treino */
function trTab(k, scroll) {
  if (!['hoje', 'ex', 'modos'].includes(k)) k = 'hoje';
  S.trTab = k; store.set('trTab', k);
  $$('#trTabs [data-trt]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.trt === k)));
  $$('#v-treino [data-trp]').forEach(p => { p.hidden = p.dataset.trp !== k; });
  if (scroll) { const t = $('#trTabs'); if (t && t.getBoundingClientRect().top < 60) t.scrollIntoView({ block: 'start' }); }
}
let TRT = null;
function renderTreino() {
  if (!analyzedReady()) { trTab(S.pendingReview || S.pendingWarm || S.pendingPz ? 'ex' : S.trTab || store.get('trTab', 'hoje')); if (!PB) PB = new Board($('#pzBoard')); $('#pzQ').textContent = 'Preparando seus exercícios…'; warmPrep().then(() => { if (S.view === 'treino') renderTreino(); }); return; }
  const T = buildTraining(); if (!PB) PB = new Board($('#pzBoard'));
  renderGoal(); const tt = $('#trToday'); if (tt) tt.innerHTML = todayCard();
  trTab(S.pendingReview || S.pendingWarm || S.pendingPz ? 'ex' : S.trTab || store.get('trTab', 'hoje'));
  if (S.pendingReview) { const g = S.pendingReview; S.pendingReview = null; setPzMode('review', g); }
  else if (S.pendingWarm) { S.pendingWarm = false; setPzMode('warm'); }
  else if (S.pendingPz) { const k = S.pendingPz; S.pendingPz = null; setPzMode(k); }
  else if (!S.pzMode || !S.pzQueue) setPzMode('mine');
  else { renderPzModes(); renderPzCount(); if (!PZ) loadPuzzle(); }
  $('#trHub').innerHTML = hubHtml();
  // o resto da aba vem em pedaços, cada um numa tarefa curta, para a tela nunca ficar parada esperando
  const tok = TRT = {};
  const stages = [() => { $('#trPlan').innerHTML = renderPlan(); }, () => {
  const steps = [];
  steps.push({ t: 'Seus erros viram exercícios', d: T.puzzles.length + ' posições das suas partidas onde existia um lance melhor. Meta: ' + GOAL + ' por dia; os que você errar voltam em 1, 3 e 7 dias.', links: [] });
  for (const p of T.prios.slice(0, 3)) { const Ls = LESSONS[p.k]; steps.push({ t: Ls.t, d: (p.extra || Ls.d) + ' (' + p.n + ' de ' + T.errs + ' erros)', links: Ls.links }); }
  $('#trPrio').innerHTML = steps.map((s, k) => '<div class="step' + (k === 0 ? ' on' : '') + '"><span class="num">' + (k + 1) + '</span><div><b>' + esc(s.t) + '</b><p class="muted" style="font-size:14px;line-height:1.45">' + esc(s.d) + '</p>' + (s.links.length ? '<div class="links">' + s.links.map(([t, u]) => '<a href="' + u + '" target="_blank" rel="noopener">' + esc(t) + ' ↗</a>').join('') + '</div>' : '') + '</div></div>').join('');
  $('#trLessons').innerHTML = Object.keys(LESSONS).map(k => { const Ls = LESSONS[k]; return '<details class="lesson"><summary>' + esc(Ls.t) + '</summary><div class="body"><p class="muted">' + esc(Ls.d) + '</p><ul>' + Ls.how.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><div class="links">' + Ls.links.map(([t, u]) => '<a href="' + u + '" target="_blank" rel="noopener">' + esc(t) + ' ↗</a>').join('') + '</div></div></details>'; }).join('');
  }];
  const next = () => { if (TRT !== tok) return; const f = stages.shift(); if (!f) return; try { f(); } catch (e) { /* segue para a próxima parte */ } if (stages.length) setTimeout(next, 0); };
  setTimeout(next, 0);
}
function loadPuzzle() {
  const fb = $('#pzFb'); fb.className = 'fb'; fb.textContent = '';
  const Q = S.pzQueue || []; renderPzCount();
  if (S.pzMode === 'timed' && S.tm && S.tm.over) return;
  const finite = S.pzMode === 'review' || S.pzMode === 'due' || S.pzMode === 'warm';
  if (!Q.length || (finite && S.puz >= Q.length)) {
    PZ = null; PB.setLive(null); PB.setArrows([]); PB.setMarks({}); $('#pzFrom').textContent = '';
    $('#pzQ').textContent = S.pzMode === 'due' ? (Q.length ? 'Revisão de hoje concluída.' : 'Nada para revisar agora. Os exercícios que você errar voltam aqui no dia certo.') :
      S.pzMode === 'review' ? (Q.length ? 'Revisão concluída. Abra a partida na Análise para ver o resto.' : 'Esta partida não tem erros graves seus para revisar.') :
      S.pzMode === 'warm' ? 'Aquecimento concluído. Boa partida!' : 'Analise algumas partidas para gerar exercícios.';
    if (!Q.length) PB.setPosition('8/8/8/8/8/8/8/8 w - - 0 1', false);
    return;
  }
  S.puz = ((S.puz % Q.length) + Q.length) % Q.length;
  const p = Q[S.puz];
  if (p.fen && p.kind === 'punish') {
    PZ = { p, P: null, fen: p.fen, hints: 0, done: false, first: true };
    $('#pzFrom').textContent = 'Puna o erro · sua partida vs ' + p.opp + ' · ' + dateLabel(p.end);
    $('#pzQ').innerHTML = '<b>Agora você é o adversário: ' + SIDE[p.side] + ' jogam.</b> Na partida você jogou ' + esc(fig(p.played)) + ' (' + CLS[p.k].t.toLowerCase() + '). ' + (p.mate && p.mate <= 4 ? 'Encontre o mate em ' + p.mate + '.' : 'Como punir esse lance?');
    PB.setFlip(p.side === 'b'); PB.setPosition(p.fen, false);
    armPuzzle(p.fen, p.side, { last: p.last }); return;
  }
  if (p.fen) {
    PZ = { p, P: null, fen: p.fen, hints: 0, done: false, first: true };
    $('#pzFrom').textContent = 'Teoria · ' + (cleanName(p.name) || 'sua abertura') + ' · ' + (p.c === 'w' ? 'de brancas' : 'de pretas');
    $('#pzQ').innerHTML = '<b>' + SIDEC[p.side] + ' jogam.</b> Nesta posição você costuma jogar ' + esc(fig(p.played)) + ', que ' + (p.loss >= 18 ? 'cai numa armadilha' : 'perde vantagem') + '. Qual é o lance certo?';
    PB.setFlip(p.side === 'b'); PB.setPosition(p.fen, false);
    armPuzzle(p.fen, p.side, p.last ? { last: p.last } : {}); return;
  }
  const g = S.games.find(x => x.id === p.gid); if (!g) { S.puz++; return loadPuzzle(); }
  const P = prep(g); const fen = P.fens[p.ply]; const prev = p.ply > 0 ? P.moves[p.ply - 1] : null;
  PZ = { p, P, fen, hints: 0, done: false, first: true };
  $('#pzFrom').textContent = (S.pzMode === 'review' ? 'Momento decisivo ' + (S.puz + 1) + ' de ' + Q.length + ' · ' : '') + 'Sua partida vs ' + g.opp + ' · ' + dateLabel(g.end);
  $('#pzQ').innerHTML = '<b>' + SIDEC[p.side] + ' jogam.</b> ' + (S.pzMode === 'timed' ? (p.mate && p.mate <= 4 ? 'Mate em ' + p.mate + '.' : 'Encontre o melhor lance.') :
    S.pzMode === 'review' ? 'Aqui você jogou ' + esc(fig(p.played)) + '. Antes de ver a resposta: o que você jogaria?' :
    p.crit ? 'Momento crítico: só um lance mantém a posição (o segundo melhor perde ' + p.crit + ' pontos de chance). Na partida você jogou ' + esc(fig(p.played)) + (p.found ? ', e acertou.' : '.') :
    'Na partida você jogou ' + esc(fig(p.played)) + ' (' + CLS[p.k].t.toLowerCase() + '). ' + (p.mate && p.mate <= 4 ? 'Encontre o mate em ' + p.mate + '.' : p.mate ? 'Há um mate forçado: encontre o primeiro lance.' : 'Encontre o lance mais forte.'));
  PB.setFlip(p.side === 'b'); PB.setPosition(fen, false);
  armPuzzle(fen, p.side, prev ? { last: [prev.from, prev.to] } : {});
}
function armPuzzle(fen, side, marks) {
  setTimeout(blindApply, 0);
  PB.setMarks(marks); PB.setArrows([]);
  PB.setLive({ color: side, dests: () => destsOf(fen), marks, onMove: (from, to) => tryPuzzleMove(from, to) });
}
function pzEv() { return PZ.p.ev || PZ.P.evs[PZ.p.ply]; }
function bestSan() { const l = lineSan(PZ.fen, [PZ.p.best]); return l[0] ? fig(l[0].san) : PZ.p.best; }
function reviewNote() { const C = coachFor(PZ.P, PZ.p.ply); return 'Na partida: ' + [C.verdict[0], C.punish[0]].filter(Boolean).join(' '); }
async function tryPuzzleMove(from, to) {
  if (!PZ || PZ.done) return;
  if (PZ.line) return lineMove(from, to);
  const cur = PZ; const c = new Chess(PZ.fen); let m;
  try { m = c.move({ from, to, promotion: 'q' }); } catch (e) { return; }
  PB.setLive(null); PB.setPosition(c.fen(), true);
  const uci = m.from + m.to + (m.promotion || ''); const fb = $('#pzFb');
  let good = uci === PZ.p.best ? 'best' : null;
  if (!good) {
    fb.className = 'fb hint'; fb.textContent = 'Conferindo com o motor…';
    let alt = null;
    try {
      await Promise.race([Engine.init(), sleep(8000).then(() => { throw new Error('t'); })]);
      const r = await evalPos(c.fen(), S.pzMode === 'timed' ? 300 : 700); const eb = pzEv(); cur.altPv = r.pv;
      const wb = PZ.p.side === 'w' ? wpWhite(eb) : 100 - wpWhite(eb), wa = PZ.p.side === 'w' ? wpWhite(r) : 100 - wpWhite(r);
      alt = wb - wa;
    } catch (e) { alt = null; }
    if (PZ !== cur) return;
    if (alt != null && alt < 5) good = 'alt';
    cur.alt = alt;
  }
  if (good) {
    PZ.done = true; blindReveal(); PB.setMarks({ last: [m.from, m.to], ok: m.to });
    const solved = store.get('solved', {}); solved[PZ.p.key] = 1; store.set('solved', solved);
    if (PZ.first) srsRecord(PZ.p.key, true); bumpDaily(); if (S.pzMode === 'area') guiaMark(S.pzArea, 'mine'); renderGoal(); haptic('ok');
    if (PZ.p.kind === 'punish') act('punish'); else if (PZ.p.fen) act('theory'); if (store.get('blind', 'off') !== 'off') act('blind');
    fb.className = 'fb ok'; fb.textContent = (good === 'alt' ? fig(m.san) + ' também funciona: o motor avalia quase igual ao melhor lance. ' : 'Isso! ' + fig(m.san) + ' é o lance do motor. ') + explainBest() + guiaHumTxt(PZ.p) + (S.pzMode === 'review' ? ' ' + reviewNote() : '');
    // fora da Corrida: segue a linha do motor até o mate, o ganho de material ou 3 lances seus
    if (S.pzMode !== 'timed') { const eb = pzEv(), rest = good === 'best' ? (eb.pv || []).slice(1) : (cur.altPv || []); if (lineStart(cur, c.fen(), rest, m)) { renderPzCount(); return; } }
    if (S.pzMode === 'timed') { rushHit(); setTimeout(() => { if (!S.tm.over && PZ === cur) { S.puz++; loadPuzzle(); } }, 450); }
    renderPzCount(); return;
  }
  if (PZ.first) srsRecord(PZ.p.key, false); PZ.first = false; haptic('err');
  PB.setMarks({ last: [m.from, m.to], bad: m.to });
  if (S.pzMode === 'timed') { PZ.done = true; blindReveal(); fb.className = 'fb no'; fb.textContent = fig(m.san) + ' não resolve. Melhor era ' + bestSan() + '.'; PB.setArrows([{ from: PZ.p.best.slice(0, 2), to: PZ.p.best.slice(2, 4), cls: 'a-best' }]); rushMiss(); renderPzCount(); setTimeout(() => { if (!S.tm.over && PZ === cur) { S.puz++; loadPuzzle(); } }, 1100); return; }
  fb.className = 'fb no'; fb.textContent = fig(m.san) + ' não resolve. ' + (cur.alt == null ? 'O lance procurado é outro.' : 'Sua chance cairia ' + Math.round(cur.alt) + ' pontos percentuais.') + ' Tente de novo.';
  setTimeout(() => { if (!PZ || PZ.done || PZ !== cur) return; PB.setPosition(PZ.fen, true); const prev = PZ.P && PZ.p.ply > 0 ? PZ.P.moves[PZ.p.ply - 1] : null; armPuzzle(PZ.fen, PZ.p.side, PZ.p.last ? { last: PZ.p.last } : prev ? { last: [prev.from, prev.to] } : {}); }, 900);
}
/* ---------- continuar a linha depois do acerto ---------- */
function lineStart(cur, fen, rest, m) {
  let c; try { c = new Chess(fen); } catch (e) { return false; }
  if (c.isGameOver() || !rest || !rest.length) return false;
  const eb = pzEv(), side = cur.p.side, mate = isMateFor(eb, side) ? Math.abs(eb.mate) : 0, M = material(parseBoard(cur.fen));
  cur.done = false; cur.line = { fen, rest: rest.slice(), n: 1, max: mate ? Math.min(mate, 8) : 3, mate, mat0: M[side] - M[other(side)], side, sans: [m.san], last: [m.from, m.to] };
  const fb = $('#pzFb'); fb.textContent += ' Continue a linha: o adversário responde.';
  setTimeout(() => lineReply(cur), 650);
  return true;
}
function lineMat(L) { const M = material(parseBoard(L.fen)); return M[L.side] - M[other(L.side)] - L.mat0; }
async function lineReply(cur) {
  const L = cur.line; if (PZ !== cur || !L || cur.done) return;
  if (!L.rest.length) { try { const r = await evalPos(L.fen, 600); L.rest = r.best ? [r.best].concat([]) : []; } catch (e) { L.rest = []; } if (PZ !== cur) return; }
  const u = L.rest.shift(); if (!u) return lineEnd(cur, 'fim');
  const c = new Chess(L.fen); let m; try { m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); } catch (e) { return lineEnd(cur, 'fim'); }
  L.fen = c.fen(); L.last = [m.from, m.to]; L.sans.push(m.san);
  PB.setPosition(L.fen, true); haptic('move');
  if (c.isGameOver()) return lineEnd(cur, 'fim');
  // material ganho e assentado depois da resposta: missão cumprida (fora das linhas de mate)
  if (!L.mate && L.n >= 2 && lineMat(L) >= 2) return lineEnd(cur, 'mat');
  if (!L.rest.length) { try { const r = await evalPos(L.fen, 700); L.rest = r.pv && r.pv.length ? r.pv.slice() : r.best ? [r.best] : []; } catch (e) { L.rest = []; } if (PZ !== cur) return; }
  if (!L.rest.length) return lineEnd(cur, 'fim');
  const fb = $('#pzFb'); fb.className = 'fb hint'; fb.textContent = 'O adversário jogou ' + fig(m.san) + '. Sua vez: continue a linha (' + (L.n + 1) + 'º lance' + (L.mate ? ', mate em ' + (L.max - L.n) : '') + ').';
  PB.setLive({ color: L.side, dests: () => destsOf(L.fen), marks: { last: L.last }, onMove: (f, t) => tryPuzzleMove(f, t) }); PB.setMarks({ last: L.last });
}
async function lineMove(from, to) {
  const cur = PZ, L = cur.line, c = new Chess(L.fen); let m;
  try { m = c.move({ from, to, promotion: 'q' }); } catch (e) { return; }
  const uci = m.from + m.to + (m.promotion || ''), fb = $('#pzFb'), before = L.fen;
  PB.setLive(null); PB.setPosition(c.fen(), true);
  let ok = uci === L.rest[0], newPv = null;
  if (!ok) {
    fb.className = 'fb hint'; fb.textContent = 'Conferindo com o motor…';
    try { const eb = await evalPos(before, 500), ea = await evalPos(c.fen(), 600); if (c.isCheckmate() || sideWp(eb, L.side) - sideWp(ea, L.side) < 5) { ok = true; newPv = ea.pv || []; } } catch (e) { ok = false; }
    if (PZ !== cur || cur.done) return;
  }
  if (!ok) {
    haptic('err'); PB.setMarks({ last: [m.from, m.to], bad: m.to });
    fb.className = 'fb no'; fb.textContent = fig(m.san) + ' deixa escapar a vantagem. Tente de novo, ou toque em Ver solução.';
    setTimeout(() => { if (PZ !== cur || cur.done) return; PB.setPosition(before, true); PB.setMarks({ last: L.last }); PB.setLive({ color: L.side, dests: () => destsOf(before), marks: { last: L.last }, onMove: (f, t) => tryPuzzleMove(f, t) }); }, 900);
    return;
  }
  L.fen = c.fen(); L.last = [m.from, m.to]; L.sans.push(m.san); L.n++; haptic('ok');
  L.rest = newPv ? newPv.slice() : L.rest.slice(1);
  PB.setMarks({ last: L.last, ok: m.to });
  if (c.isCheckmate()) return lineEnd(cur, 'mate');
  if (c.isGameOver()) return lineEnd(cur, 'fim');
  if (L.n >= L.max) return lineEnd(cur, L.mate ? 'fim' : lineMat(L) >= 2 ? 'mat' : 'max');
  fb.className = 'fb ok'; fb.textContent = 'Isso: ' + fig(m.san) + '.';
  setTimeout(() => lineReply(cur), 550);
}
function lineEnd(cur, why) {
  if (PZ !== cur) return; const L = cur.line; cur.done = true; PB.setLive(null); blindReveal();
  const g = lineMat(L), fb = $('#pzFb'); fb.className = 'fb ok';
  fb.textContent = (why === 'mate' ? 'Xeque-mate! ' : why === 'mat' || g >= 2 ? 'Linha completa: você ganhou ' + g + ' ponto' + (g > 1 ? 's' : '') + ' de material. ' : 'Linha completa. ') + 'Sequência: ' + L.sans.map(fig).join(' ') + '.';
  renderPzCount();
}
async function lineSolution(cur) {
  const L = cur.line; cur.done = true; PB.setLive(null); blindReveal();
  const fb = $('#pzFb'); fb.className = 'fb hint';
  let rest = L.rest.slice(); if (!rest.length) { try { const r = await evalPos(L.fen, 700); rest = r.pv || []; } catch (e) { rest = []; } }
  const l = lineSan(L.fen, rest.slice(0, 6), 6); fb.textContent = 'A linha segue: ' + l.map(x => fig(x.san)).join(' ') + '.';
  for (const x of l) { await sleep(650); if (PZ !== cur) return; PB.setPosition(x.m.after, true); PB.setMarks({ last: [x.m.from, x.m.to] }); }
}
function explainBest() {
  const eb = pzEv(); const l = lineSan(PZ.fen, eb.pv.length ? eb.pv : [eb.best]); if (!l[0]) return '';
  const F = factsFor(PZ.fen, l[0].m, PZ.p.ply); const why = ideaShort(F, l[0].m);
  return (why ? cap(why) + '. ' : '') + 'Linha: ' + l.slice(0, 5).map(x => fig(x.san)).join(' ') + '.';
}
function puzzleHint() {
  if (!PZ || PZ.done) return;
  if (PZ.line) { const u = PZ.line.rest[0]; if (!u) return; const B = parseBoard(PZ.line.fen), pc = B[sqI(u.slice(0, 2))]; const fb = $('#pzFb'); fb.className = 'fb hint'; fb.textContent = 'Dica: ' + pz(pc.t) + ' em ' + u.slice(0, 2) + '.'; PB.setMarks({ last: PZ.line.last, sel: u.slice(0, 2) }); return; } PZ.hints++; if (S.pzMode === 'timed' && S.tm) { S.tm.combo = 0; renderPzCount(); }
  if (PZ.first) { srsRecord(PZ.p.key, false); PZ.first = false; }
  const b = PZ.p.best; const B = parseBoard(PZ.fen); const p = B[sqI(b.slice(0, 2))]; const fb = $('#pzFb'); fb.className = 'fb hint';
  if (PZ.hints === 1) fb.textContent = 'Dica: use ' + pz(p.t) + '.';
  else { fb.textContent = 'Dica: ' + pz(p.t) + ' em ' + b.slice(0, 2) + '.'; PB.setMarks(Object.assign({}, PB.live ? PB.live.marks : {}, { sel: b.slice(0, 2) })); }
}
async function puzzleSolution() {
  if (!PZ) return;
  if (PZ.line) { if (!PZ.done) lineSolution(PZ); return; }
  if (PZ.first) { srsRecord(PZ.p.key, false); PZ.first = false; }
  PZ.done = true; blindReveal(); PB.setLive(null);
  if (S.pzMode === 'timed' && S.tm && !S.tm.over) { rushMiss(); if (S.tm.over) return; }
  const eb = pzEv(); const l = lineSan(PZ.fen, eb.pv.length ? eb.pv : [eb.best], 6);
  const fb = $('#pzFb'); fb.className = 'fb hint'; fb.textContent = 'Solução: ' + explainBest() + guiaHumTxt(PZ.p) + (S.pzMode === 'review' ? ' ' + reviewNote() : '');
  PB.setPosition(PZ.fen, false); renderPzCount();
  const key = PZ.p.key;
  for (const x of l) { await sleep(650); if (!PZ || PZ.p.key !== key) return; PB.setPosition(x.m.after, true); PB.setMarks({ last: [x.m.from, x.m.to] }); }
}

/* ---------- tempo por lance na análise ---------- */
function drawTime(P) {
  const box = $('#tbox'), wrap = $('#tgraph'); const sp2 = spentList(P.g);
  if (!sp2) { wrap.hidden = true; return; } wrap.hidden = false;
  const n = P.moves.length, mx = Math.max.apply(null, sp2.concat([1]));
  box.innerHTML = sp2.slice(0, n).map((s, i) => { const mine = (i % 2 === 0) === (P.g.c === 'w'); return '<i data-p="' + (i + 1) + '" style="left:' + (i / n * 100) + '%;width:' + (100 / n) + '%;height:' + Math.max(2, s / mx * 100) + '%;' + (mine ? '' : 'opacity:.35;') + '"></i>'; }).join('') + '<div class="cur" id="tcur"></div>';
  const b = baseOf(P.g); $('#tnote').textContent = 'barras fortes = seus lances · maior pausa: ' + Math.round(mx) + ' s' + (b ? ' · tempo inicial ' + Math.round(b / 60) + ' min' : '');
}
function timeLine(P, i) {
  const sp2 = spentList(P.g); if (!sp2 || sp2[i] == null) return '';
  const b = baseOf(P.g), left = P.g.clk[i];
  return 'Tempo: ' + sp(sp2[i], 1) + ' s neste lance · restavam ' + Math.floor(left / 60) + ':' + String(Math.round(left % 60)).padStart(2, '0') + (left < b * .15 ? ' (apuro de tempo)' : '');
}

/* ---------- teoria e armadilhas ---------- */
let REPORT = null; const TH = { tab: 'lines', c: 'all' };
async function cloudLoadReport() {
  REPORT = null; if (!Cloud.on) return;
  try {
    const s = await Cloud.db.doc(acctDoc() + '/rep/report').get(); if (!s.exists) return;
    const r = JSON.parse(s.data().j); r.nodes = { w: {}, b: {} };
    for (const c of ['w', 'b']) { const n = await Cloud.db.doc(acctDoc() + '/rep/nodes_' + c).get(); if (n.exists) r.nodes[c] = JSON.parse(n.data().j); }
    REPORT = r;
  } catch (e) { REPORT = null; }
}
const FENAT = new Map(), FEN0 = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
/* posição ao fim de uma linha (lances em SAN): memorizada e incremental, cada prefixo é calculado uma vez */
function fenAtR(path) {
  if (!path) return { f: FEN0, bad: false };
  let r = FENAT.get(path); if (r) return r;
  const i = path.lastIndexOf(' '), par = fenAtR(i < 0 ? '' : path.slice(0, i));
  if (par.bad) r = par;
  else { try { const c = new Chess(par.f); c.move(path.slice(i + 1)); r = { f: c.fen(), bad: false }; } catch (e) { r = { f: par.f, bad: true }; } }
  if (FENAT.size > 20000) FENAT.clear();
  FENAT.set(path, r); return r;
}
const fenAt = path => fenAtR(path || '').f;
const plyOf = path => path ? path.split(' ').length : 0;
function lineTxt(path, mark) {
  const mv = path ? path.split(' ') : [];
  return mv.map((m, i) => '<span' + (mark != null && i === mark ? ' class="hot"' : '') + '>' + esc((i % 2 === 0 ? (i / 2 + 1) + '. ' : '') + fig(m)) + '</span>').join(' ');
}
function whyMove(fen, san, ply) { try { const m = new Chess(fen).move(san); return ideaShort(factsFor(fen, m, ply), m); } catch (e) { return ''; } }
const withWhy = (fen, san, ply) => { const w = whyMove(fen, san, ply); return fig(san) + (w ? ', que ' + w : ''); };
function cleanName(s) { if (!s) return ''; const i = s.indexOf(' '); const eco = s.slice(0, i), nm = s.slice(i + 1); return opName({ op: nm.replace(/:/g, ',').replace(/'/g, '') }) + ' (' + eco + ')'; }
const sideTag = c => '<span class="tag plain" style="padding:3px 8px">' + (c === 'w' ? 'de brancas' : 'de pretas') + '</span>';
function nodeAt(c, path) { return REPORT && REPORT.nodes[c] ? REPORT.nodes[c][path] : null; }
const ndEv = nd => evOf([nd[0], nd[1], null, '', null]);
function nameAlong(c, path) {
  const mv = path ? path.split(' ') : [];
  for (let i = mv.length; i >= 0; i--) { const nd = nodeAt(c, mv.slice(0, i).join(' ')); if (nd && nd[4] >= 0) return REPORT.names[nd[4]]; }
  return null;
}
function thLine(x) {
  let h = '<div class="thhd"><b>' + esc(cleanName(x.name) || 'Sua linha') + '</b><span class="muted">' + sideTag(x.c) + ' ' + x.n + ' partidas · ' + sp(x.sc) + '%</span></div><p class="mono thl">' + lineTxt(x.path, x.dev ? x.dev.ply : null) + '</p>';
  const parts = [x.bookPly ? 'Você segue a teoria até o ' + Math.ceil(x.bookPly / 2) + 'º lance.' : 'A linha sai da teoria logo no começo.'];
  if (x.dev) {
    const d = x.dev, pre = x.path.split(' ').slice(0, d.ply).join(' '), fen = fenAt(pre);
    parts.push('Você sai da teoria com ' + moveNum(d.ply) + fig(d.san) + (d.loss == null ? '.' : d.loss >= 7 ? ', o que custa cerca de ' + Math.round(d.loss) + ' pontos de chance de vitória.' : ', um desvio que o motor aceita.') +
      ' Teoria: ' + d.book.slice(0, 4).map(fig).join(', ') + (d.best && !d.book.includes(d.best) ? '. Motor: ' + withWhy(fen, d.best, d.ply) : '') + '.');
  }
  if (x.oppDev) {
    const d = x.oppDev, upto = x.path.split(' ').slice(0, d.ply + 1).join(' '), nd = nodeAt(x.c, upto);
    parts.push('Seus adversários costumam sair da teoria com ' + moveNum(d.ply) + fig(d.san) + (nd && nd[2] ? '; a melhor resposta é ' + withWhy(fenAt(upto), nd[2], d.ply + 1) : '') + '.');
  }
  return h + '<p>' + esc(parts.join(' ')) + '</p><div class="vxacts"><button class="btn small" type="button" data-thtree="' + x.c + '|' + esc(x.path) + '">Ver na árvore</button>' + (x.dev ? '<button class="btn small" type="button" data-thtree="' + x.c + '|' + esc(x.path.split(' ').slice(0, x.dev.ply).join(' ')) + '">Ir ao desvio</button>' : '') + '</div>';
}
function thError(x, against) {
  const fen = fenAt(x.path), ply = plyOf(x.path), full = x.path ? x.path + ' ' + x.san : x.san;
  let h = '<div class="thhd"><b>' + esc(cleanName(x.name) || 'Sua abertura') + '</b><span class="muted">' + sideTag(x.c) + ' ' + x.n + (against ? ' vezes · ' + x.L + ' derrotas' : ' de ' + x.nodeN + ' vezes · ' + sp(x.sc) + '%') + '</span></div><p class="mono thl">' + lineTxt(full, ply) + '</p>';
  const opp = x.path ? x.path.split(' ').pop() : null;
  const t = [];
  if (against) t.push((opp ? 'Depois de ' + moveNum(ply - 1) + fig(opp) + ', você' : 'Você') + ' respondeu ' + fig(x.san) + ' ' + x.n + ' vezes. É uma armadilha: ' + fig(x.san) + (x.punish[0] ? ' permite ' + withWhy(new Chess(fen).move(x.san).after, x.punish[0], ply + 1) : ' perde muito') + '.');
  else t.push('Nesta posição você costuma jogar ' + fig(x.san) + ', que custa cerca de ' + Math.round(x.loss) + ' pontos de chance de vitória' + (x.inBook ? ' (o lance está nos livros, mas o motor não gosta dele)' : '') + '.' + (x.punish[0] ? ' O motor responderia ' + fig(x.punish[0]) + '.' : ''));
  if (x.best) t.push('O certo é ' + withWhy(fen, x.best, ply) + '.' + (x.bestLine.length > 1 ? ' Linha: ' + x.bestLine.slice(0, 5).map(fig).join(' ') + '.' : ''));
  if (!against && x.book.length && !x.inBook) t.push('Teoria: ' + x.book.slice(0, 4).map(fig).join(', ') + '.');
  return h + '<p>' + esc(t.join(' ')) + '</p><div class="vxacts"><button class="btn small" type="button" data-thtree="' + x.c + '|' + esc(x.path) + '">Ver na árvore</button><button class="btn small accent" type="button" data-thtrain="th:' + x.c + ':' + esc(x.path) + '">Treinar esta posição</button></div>';
}
function thFavor(x) {
  const ply = plyOf(x.path), full = x.path ? x.path + ' ' + x.san : x.san, after = fenAt(full);
  let h = '<div class="thhd"><b>' + esc(cleanName(x.name) || 'Sua abertura') + '</b><span class="muted">' + sideTag(x.c) + ' ' + x.n + ' vezes · você fez ' + sp(x.sc) + '%</span></div><p class="mono thl">' + lineTxt(full, ply) + '</p>';
  const t = ['Seus adversários jogaram ' + moveNum(ply) + fig(x.san) + ' ' + x.n + ' vezes, e é um erro.'];
  if ((x.replyLoss != null && x.replyLoss < 5) || (x.reply && x.reply === x.punishBest)) t.push('Você costuma punir bem com ' + fig(x.reply) + '.');
  else if (x.punishBest) t.push((x.reply ? 'Você costuma responder ' + fig(x.reply) + ', mas a' : 'A') + ' punição é ' + withWhy(after, x.punishBest, ply + 1) + '.' + (x.punishLine.length > 1 ? ' Linha: ' + x.punishLine.slice(0, 5).map(fig).join(' ') + '.' : ''));
  return h + '<p>' + esc(t.join(' ')) + '</p><div class="vxacts"><button class="btn small" type="button" data-thtree="' + x.c + '|' + esc(full) + '">Ver na árvore</button></div>';
}
function thClassic(x) {
  const favor = x.setter === x.userSide; const mi = x.mi;
  let h = '<div class="thhd"><b>' + esc(x.name) + '</b><span class="muted">' + esc(opName({ op: x.op })) + ' · ' + (x.nSetup ? 'a posição aparece em ' + x.nSetup + ' partida' + (x.nSetup > 1 ? 's' : '') + ' sua' + (x.nSetup > 1 ? 's' : '') : 'não apareceu nas suas partidas') + '</span></div>';
  h += '<p class="mono thl">' + lineTxt(x.line.join(' '), mi) + '</p>';
  const t = [x.idea];
  t.push((x.nSetup ? (favor ? 'Nas suas partidas você está do lado que arma a armadilha. ' : 'Nas suas partidas você está do lado que pode cair. ') : '') + 'O erro é ' + moveNum(mi) + fig(x.line[mi]) + (x.alt ? '; o certo é ' + fig(x.alt) : '') + '.');
  return h + '<p>' + esc(t.join(' ')) + '</p>';
}
let THLC = null;
function renderTheory() {
  const list = $('#thList'); if (!list) return;
  if (!REPORT) { $('#thSub').textContent = 'O relatório de teoria e armadilhas é gerado a partir das suas partidas e fica salvo na sua conta.'; $('#thTabs').innerHTML = ''; $('#thCol').innerHTML = ''; list.innerHTML = '<p class="muted">Ainda não há relatório para ' + esc(S.me) + '.</p>'; return; }
  $('#thSub').textContent = 'Gerado em ' + new Date(REPORT.at).toLocaleDateString('pt-BR') + ' a partir de ' + REPORT.games + ' partidas: linhas com nome do Lichess + avaliação do Stockfish';
  const byC = a => TH.c === 'all' ? a : a.filter(x => x.c === TH.c);
  const tabs = [['lines', 'Suas linhas', byC(REPORT.lines)], ['errors', 'Onde você erra', byC(REPORT.errors)], ['against', 'Armadilhas contra você', byC(REPORT.against)], ['favor', 'Armadilhas a seu favor', byC(REPORT.favor)], ['classic', 'Clássicas', REPORT.classic]];
  $('#thTabs').innerHTML = tabs.map(([k, t, a]) => '<button class="chip" type="button" data-thtab="' + k + '" aria-pressed="' + (TH.tab === k) + '">' + t + ' <span class="mono" style="opacity:.7">' + a.length + '</span></button>').join('');
  $('#thCol').innerHTML = TH.tab === 'classic' ? '' : [['all', 'Todas'], ['w', 'De brancas'], ['b', 'De pretas']].map(([k, t]) => '<button class="chip" type="button" data-thcol="' + k + '" aria-pressed="' + (TH.c === k) + '">' + t + '</button>').join('');
  const cur = tabs.find(t => t[0] === TH.tab)[2];
  let items = cur;
  if (TH.tab === 'classic') items = cur.slice().sort((a, b) => b.nSetup - a.nSetup);
  const fn = { lines: thLine, errors: x => thError(x, false), against: x => thError(x, true), favor: thFavor, classic: thClassic }[TH.tab];
  if (!THLC || THLC.r !== REPORT) THLC = { r: REPORT };
  const lk = TH.tab + '|' + TH.c;
  if (THLC[lk] == null) THLC[lk] = items.length ? items.slice(0, 15).map(x => '<article class="thitem">' + fn(x) + '</article>').join('') : '<p class="muted">Nada aqui por enquanto.</p>';
  list.innerHTML = THLC[lk];
}
let THQ = null, THQR = null;
function lazyProp(o, k, f) { Object.defineProperty(o, k, { configurable: true, enumerable: true, get() { const v = f(); Object.defineProperty(o, k, { value: v, writable: true, enumerable: true, configurable: true }); return v; } }); }
function theoryQueue() {
  if (!REPORT) return []; if (THQ && THQR === REPORT) return THQ; const seen = new Set(), out = []; THQR = REPORT; THQ = out;
  for (const x of REPORT.errors.concat(REPORT.against)) {
    const key = 'th:' + x.c + ':' + x.path; if (seen.has(key)) continue; seen.add(key);
    const e = evOf(x.ev); if (!e || !e.best) continue;
    // a posição e o último lance só são calculados quando o exercício aparece na tela
    const it = { key, best: e.best, played: x.san, k: x.loss >= 18 ? 'blunder' : 'mistake', loss: x.loss, ev: e, name: x.name, path: x.path, c: x.c };
    lazyProp(it, 'fen', () => fenAt(x.path));
    lazyProp(it, 'side', () => it.fen.split(' ')[1]);
    lazyProp(it, 'last', () => { if (!x.path) return null; const i = x.path.lastIndexOf(' '); try { const m = new Chess(fenAt(i < 0 ? '' : x.path.slice(0, i))).move(x.path.slice(i + 1)); return m ? [m.from, m.to] : null; } catch (er) { return null; } });
    out.push(it);
  }
  return out;
}
function thPanel(c, path, yourTurn) {
  const nd = nodeAt(c, path); if (!nd) return '';
  const nm = nameAlong(c, path); const book = nd[3] ? nd[3].split(' ') : [];
  return '<div class="thbox">' + (nm ? '<b>' + esc(cleanName(nm)) + '</b>' : '<b>Fora das linhas com nome</b>') +
    '<span>' + (book.length ? 'Teoria aqui: ' + book.slice(0, 5).map(m => '<button class="chip mini" type="button" data-repmv="' + esc(m) + '">' + esc(fig(m)) + '</button>').join(' ') : 'Nenhum lance de teoria registrado a partir daqui.') + '</span>' +
    '<span>Motor: ' + (nd[2] ? '<b>' + esc(fig(nd[2])) + '</b> · ' : '') + esc(evTxt(ndEv(nd))) + (yourTurn ? '' : ' (vez do adversário)') + '</span></div>';
}
function kidMark(c, path, m, mover) {
  const nd = nodeAt(c, path), kd = nodeAt(c, path ? path + ' ' + m : m); let out = '';
  if (nd && nd[3] && nd[3].split(' ').includes(m)) out += '<span class="kmark book" title="Lance de teoria">teoria</span>';
  if (nd && kd) {
    const a = mover === 'w' ? wpWhite(ndEv(nd)) : 100 - wpWhite(ndEv(nd)), b = mover === 'w' ? wpWhite(ndEv(kd)) : 100 - wpWhite(ndEv(kd)), loss = a - b;
    if (loss >= 18) out += '<span class="kmark bad">capivarada</span>'; else if (loss >= 7) out += '<span class="kmark warn">imprecisão</span>'; else if (nd[2] === m) out += '<span class="kmark good">motor</span>';
  }
  return out;
}

/* ---------- sincronização e importação ---------- */
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
/* id da partida sem montar o tabuleiro: evita reprocessar com o chess.js o que já está salvo */
function pgnId(pgn) {
  const L = (pgn.match(/\[Link "([^"]*)"\]/) || pgn.match(/\[Site "([^"]*)"\]/) || [])[1] || '';
  const m = L.match(/(\d{6,})\/?$/) || L.match(/lichess\.org\/([A-Za-z0-9]{8})/); return m ? m[1] : 'h' + hash(pgn);
}
/* lê só as partidas novas, em pedaços, devolvendo a vez para a tela entre eles */
async function parseNew(pgns, me, known) {
  const out = []; let t = performance.now();
  for (const p of pgns) {
    if (known && known.has(pgnId(p))) continue;
    const g = pgnToGame(p, me); if (g) out.push(g);
    if (performance.now() - t > 24) { await new Promise(r => setTimeout(r, 0)); t = performance.now(); }
  }
  return out;
}
function pgnToGame(pgn, me) {
  const H = {}; pgn.replace(/\[(\w+)\s+"([^"]*)"\]/g, (_, k, v) => { H[k] = v; return ''; });
  if ((H.Variant && H.Variant !== 'Standard') || H.SetUp === '1' || H.FEN) return null;
  const c = new Chess(); try { c.loadPgn(pgn); } catch (e) { return null; }
  const hist = c.history(); if (hist.length < 2) return null;
  const body = pgn.slice(pgn.lastIndexOf(']') + 1); const clk = [];
  body.replace(/\[%clk ([0-9:.]+)\]/g, (_, t) => { const a = t.split(':').map(Number); clk.push(Math.round(a.length === 3 ? a[0] * 3600 + a[1] * 60 + a[2] : a[0] * 60 + a[1])); return ''; });
  const W = H.White || '?', Bk = H.Black || '?', mel = String(me || '').toLowerCase();
  const col = Bk.toLowerCase() === mel ? 'b' : 'w';
  const result = H.Result, term = (H.Termination || '').toLowerCase();
  const myWin = (result === '1-0' && col === 'w') || (result === '0-1' && col === 'b'), draw = result === '1/2-1/2';
  const how = /time|tempo/.test(term) ? 'timeout' : /abandon/.test(term) ? 'abandoned' : /checkmate|xeque/.test(term) || c.isCheckmate() ? 'checkmated' : 'resigned';
  let res, oRes;
  if (draw) res = oRes = /repetition/.test(term) ? 'repetition' : /stalemate/.test(term) ? 'stalemate' : /insufficient/.test(term) ? 'insufficient' : 'agreed';
  else if (myWin) { res = 'win'; oRes = how; } else { res = how; oRes = 'win'; }
  const tcH = H.TimeControl || ''; const base = parseInt(tcH, 10) || 600, inc = parseInt(tcH.split('+')[1] || '0', 10) || 0, est = base + 40 * inc;
  const tc = tcH.includes('/') ? 'daily' : est < 180 ? 'bullet' : est < 480 ? 'blitz' : est < 1500 ? 'rapid' : 'classical';
  const link = H.Link || H.Site || '';
  const idm = link.match(/(\d{6,})\/?$/) || link.match(/lichess\.org\/([A-Za-z0-9]{8})/);
  const id = idm ? idm[1] : 'h' + hash(pgn);
  const d = (H.UTCDate || H.EndDate || H.Date || '').replace(/\./g, '-'), t = H.UTCTime || H.EndTime || '12:00:00';
  const end = Math.round(Date.parse(d + 'T' + t + 'Z') / 1000) || Math.round(Date.now() / 1000);
  const op = H.Opening || (H.ECOUrl ? decodeURIComponent(H.ECOUrl.split('/openings/')[1] || '').replace(/-/g, ' ') : (H.ECO || 'Abertura'));
  return { id, tc, ctl: String(tcH.includes('/') ? 86400 : base), end, c: col, opp: col === 'w' ? Bk : W, oR: +(col === 'w' ? H.BlackElo : H.WhiteElo) || null, mR: +(col === 'w' ? H.WhiteElo : H.BlackElo) || null, res, oRes, eco: H.ECO || '', op, mv: hist.join(' '), clk: clk.length === hist.length ? clk : [] };
}
function splitPgns(text) { return String(text).replace(/\r/g, '').split(/\n\s*\n(?=\[Event )/).map(s => s.trim()).filter(s => s.startsWith('[')); }
function importGames(list, defer) {
  const key = 'games:' + acctKey(); const imp = MEM.games[key] = MEM.games[key] || [];
  const ids = new Set(imp.map(g => g.id)); if (isSeed()) for (const g of SEED_GAMES) ids.add(g.id);
  let added = 0;
  for (const g of list) { if (!g || ids.has(g.id)) continue; imp.push(g); ids.add(g.id); added++; }
  if (!defer) { imp.sort((a, b) => b.end - a.end); kv.set(key, imp); loadData(); TRAIN = null; cloudPushGames(); }
  return added;
}
async function saveGames() {
  const key = 'games:' + acctKey(); const imp = MEM.games[key] || [];
  imp.sort((a, b) => b.end - a.end); await kv.set(key, imp); loadData(); TRAIN = null; cloudPushGames(); if (imp.length) acctNote();
}
function monthComplete(t) {
  const i = t.lastIndexOf('"pgn"'); if (i < 0) return /"games"\s*:\s*\[\s*\]/.test(t);
  return /\}\s*\]\s*\}/.test(t.slice(i));
}
function monthOk(t, u) {
  const m = t.match(/URL:\s*(\S+)/);
  if (m && /api\.chess\.com/.test(m[1])) return m[1].replace(/\/$/, '') === u && t.includes('"games"');
  const ym = u.slice(-7).split('/');
  return /"games"\s*:\s*\[\s*\]/.test(t) || t.includes('Date \\"' + ym[0] + '.' + ym[1] + '.');
}
let QUEUE = Promise.resolve(), ENGINE_FAIL = false;
function analyzeLatest(n) {
  const todo = S.games.filter(g => !S.an[g.id] && !ANALYZING.has(g.id)).slice(0, n); if (!todo.length) return;
  let done = 0; toast('Analisando ' + todo.length + ' partidas com o Stockfish…');
  for (const g of todo) {
    QUEUE = QUEUE.then(() => ENGINE_FAIL ? null : analyzeGame(g, p => { $$('[data-prog="' + g.id + '"] i').forEach(i => { i.style.width = Math.round(p * 100) + '%'; }); }))
      .then(() => { if (ENGINE_FAIL) return; done++; TRAIN = null; if (S.view !== 'analise' && $('#sync').hidden) showView(S.view); if (done === todo.length) toast('Análise concluída: ' + done + ' partidas'); })
      .catch(() => { if (!ENGINE_FAIL) { ENGINE_FAIL = true; toast('O motor não carregou neste navegador'); } });
  }
  if (S.view === 'partidas') renderPartidas();
}
let MCP = null, MCP_TRIED = false, TAB = null;
async function getMcp() { if (MCP_TRIED) return MCP; MCP_TRIED = true; try { MCP = window.claude && window.claude.use ? await window.claude.use('mcp') : null; } catch (e) { MCP = null; } return MCP; }
const textOf = r => (r && r.content || []).filter(x => x.type === 'text').map(x => x.text).join('\n');
async function browserText(url, okFn) {
  if (NATIVE) return NATIVE.fetchText(url);
  const mcp = await getMcp(); if (!mcp) throw { code: 'no_mcp' };
  if (TAB) { try { await mcp.callTool('host:claude_browser', 'navigate', { url, tabId: TAB }, { cache: false }); } catch (e) { TAB = null; } }
  if (!TAB) { const r = await mcp.callTool('host:claude_browser', 'preview_start', { url }, { cache: false }); const mm = textOf(r).match(/tabId\s+([A-Za-z0-9_-]+)/); TAB = mm ? mm[1] : null; }
  for (let k = 0; k < 6; k++) {
    await sleep(900 + k * 600);
    const r = await mcp.callTool('host:claude_browser', 'get_page_text', TAB ? { tabId: TAB, max_chars: 4000000 } : { max_chars: 4000000 }, { cache: false });
    const tx = textOf(r); if (okFn(tx)) return tx;
  }
  throw { code: 'empty' };
}
async function syncAuto() {
  const st = $('#syncStatus'); const user = $('#syncUser').value.trim(); if (!user) { st.textContent = 'Digite seu usuário.'; return; }
  const plat = S.src === 'lichess' ? 'lichess' : 'chesscom';
  $('#syncGo').disabled = true; $('#top').classList.add('busy');
  await switchAccount(user, plat);
  const mkey = 'months:' + acctKey();
  let total = 0, added = 0; const failed = [], trunc = [];
  try {
    if (plat === 'chesscom') {
      st.textContent = 'Abrindo a lista de meses no Chess.com… Se o app pedir permissão para usar o navegador, toque em Permitir.';
      const arch = await browserText('https://api.chess.com/pub/player/' + encodeURIComponent(user.toLowerCase()) + '/games/archives', t => t.includes('"archives"') || /"code"\s*:\s*0|not found/i.test(t));
      if (!arch.includes('"archives"')) throw { code: 'nouser' };
      const all = Array.from(new Set(arch.match(/https:\/\/api\.chess\.com\/pub\/player\/[^"\s]+\/games\/\d{4}\/\d{2}/g) || []));
      if (!all.length) throw { code: 'nogames' };
      const done = await kv.get(mkey, {}); const latest = all[all.length - 1];
      const todo = all.filter(u => done[u] == null || u === latest).reverse();
      for (let k = 0; k < todo.length; k++) {
        const u = todo[k];
        st.textContent = 'Lendo ' + u.slice(-7).replace('/', '-') + ' · mês ' + (k + 1) + ' de ' + todo.length + ' · ' + total + ' partidas lidas até agora…';
        let tx;
        try { tx = await browserText(u, t => monthOk(t, u)); }
        catch (e) { if (e && e.code && e.code !== 'empty' && e.code !== 'tool_error' && e.code !== 'upstream_error') throw e; failed.push(u.slice(-7).replace('/', '-')); continue; }
        const pgns = [];
        tx.replace(/"pgn":"((?:[^"\\]|\\.)*)"/g, (_, x) => { try { pgns.push(JSON.parse('"' + x + '"')); } catch (e) { /* trecho truncado */ } return ''; });
        const games = await parseNew(pgns, user, new Set((MEM.games['games:' + acctKey()] || []).map(g => g.id)));
        total += pgns.length; added += importGames(games, true);
        if (!monthComplete(tx)) trunc.push(u.slice(-7).replace('/', '-') + ' (' + games.length + ' lidas)');
        else if (u !== latest) done[u] = games.length;
        if (k % 4 === 3) { await saveGames(); await kv.set(mkey, done); }
      }
      await kv.set(mkey, done);
    } else {
      const since = await kv.get(mkey, 0);
      st.textContent = 'Lendo partidas no Lichess…';
      const tx = await browserText('https://lichess.org/api/games/user/' + encodeURIComponent(user) + '?max=3000&clocks=true&opening=true' + (since ? '&since=' + (since * 1000 + 1000) : ''), t => t.includes('[Event') || t.trim().length < 400);
      const games = await parseNew(splitPgns(tx), user, null);
      total = games.length; added = importGames(games, true);
      if (games.length) await kv.set(mkey, Math.max.apply(null, games.map(g => g.end)));
    }
    await saveGames();
    if (!S.games.length) throw { code: 'nogames' };
    st.textContent = total + ' partidas lidas, ' + added + ' novas. Total na conta: ' + S.games.length + '.' + (failed.length ? ' Não consegui ler ' + failed.length + ' mês(es) (' + failed.slice(0, 4).join(', ') + '); sincronize de novo para tentar outra vez.' : '') + (trunc.length ? ' Mês com partidas demais para ler de uma vez pelo navegador do app: ' + trunc.join(', ') + '. O restante chega pela sincronização do servidor.' : '') + ' Analisando as 10 mais recentes…';
    store.set('auto', $('#autoChk').checked); autoSyncStart();
    refreshAll(); analyzeLatest(10);
    if (!failed.length && !trunc.length) setTimeout(closeSync, 2200);
  } catch (e) {
    await saveGames(); refreshAll();
    const code = e && e.code ? e.code : 'desconhecido';
    st.textContent = (code === 'no_mcp' ? 'A sincronização automática só funciona com o Peão Passado aberto no app Claude para computador. No celular ou na web, use “Colar PGN”.' :
      code === 'nouser' ? 'Esse usuário não existe no ' + PLAT[S.plat] + '. Confira a grafia.' :
      code === 'nogames' ? 'Não encontrei partidas para ' + user + '.' :
      code === 'not_granted' || code === 'consent_required' || code === 'approval_required' ? 'O acesso ao navegador do app não foi liberado. Toque de novo e escolha Permitir, ou use “Colar PGN”.' :
      code === 'server_not_connected' || code === 'server_unavailable' || code === 'server_not_found' ? 'O navegador do app Claude não está disponível agora. Abra o Peão Passado no app para computador ou use “Colar PGN”.' :
      'A leitura parou no meio.') + (total ? ' ' + total + ' partidas já foram salvas; sincronize de novo para continuar de onde parou.' : '') + ' (código: ' + code + ')';
  }
  $('#syncGo').disabled = false; $('#top').classList.remove('busy');
}
async function syncPgn() {
  const st = $('#syncStatus'); const pgns = splitPgns($('#pgnText').value);
  let user = $('#syncUser').value.trim();
  if (!user) { const cnt = {}; for (const p of pgns) for (const k of ['White', 'Black']) { const m = p.match(new RegExp('\\[' + k + ' "([^"]+)"\\]')); if (m) cnt[m[1]] = (cnt[m[1]] || 0) + 1; } user = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || S.me; }
  const plat = /lichess\.org/.test(pgns.join(' ')) ? 'lichess' : 'chesscom';
  const games = pgns.map(p => pgnToGame(p, user)).filter(Boolean);
  if (!games.length) { st.textContent = 'Não encontrei nenhuma partida válida no PGN.'; return; }
  await switchAccount(user, plat);
  const added = importGames(games); st.textContent = games.length + ' partidas lidas, ' + added + ' novas. Analisando as mais recentes…';
  refreshAll(); analyzeLatest(10); setTimeout(closeSync, 1400);
}
function setSrc(src) {
  S.src = src; $$('.seg button[data-src]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.src === src)));
  $('#syncAuto').hidden = src === 'pgn'; $('#syncPgn').hidden = src !== 'pgn'; $('#syncStatus').textContent = '';
}
function openSync() {
  if (NATIVE) {
    $('#syncAutoNote').textContent = 'O app busca o histórico completo direto no ' + (S.src === 'lichess' ? 'Lichess' : 'Chess.com') + '. A primeira vez pode levar um minuto.';
    const lab = $('label[for="autoChk"] span'); if (lab) lab.textContent = 'Sincronização ao vivo: buscar e analisar partidas novas a cada 2 minutos e sempre que você abrir o app';
    const st = $('#syncWhere'); if (st) st.textContent = 'Cada aparelho sincroniza direto com o ' + (S.plat === 'lichess' ? 'Lichess' : 'Chess.com') + '. Análises e progresso de treino ficam salvos neste aparelho.';
  } $('#autoChk').checked = store.get('auto', true); $('#syncUser').value = S.me; setSrc(S.plat); $('#sync').hidden = false; setTimeout(() => $('#syncUser').focus(), 50); }
function closeSync() { $('#sync').hidden = true; }

/*@MORE@*/
/*@MORE2@*/
/*@MORE3@*/
/*@MORE4@*/
/*@GP@*/
/*@ARTE@*/
/*@SHELL@*/
/*@TRILHA@*/
/*@WP@*/

/* ---------- eventos ---------- */
function wire() {
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', movePill);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
  $('#openSync').onclick = openSync;
  $('#openPrefs').onclick = openPrefs; $('#prefsClose').onclick = () => { $('#prefs').hidden = true; };
  $('#prefs').addEventListener('click', e => { if (e.target.id === 'prefs') $('#prefs').hidden = true; });
  document.addEventListener('pointerdown', () => { if (AC && AC.state === 'suspended') AC.resume(); }, { passive: true });
  $('#syncClose').onclick = closeSync;
  $('#sync').addEventListener('click', e => { if (e.target.id === 'sync') closeSync(); });
  $$('.seg button').forEach(b => b.onclick = () => setSrc(b.dataset.src));
  $('#syncGo').onclick = syncAuto; $('#pgnGo').onclick = syncPgn;
  $('#pgnFile').onchange = e => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $('#pgnText').value = String(r.result || ''); syncPgn(); }; r.readAsText(f); };
  document.addEventListener('click', e => {
    const os = e.target.closest('[data-open-sync]'); if (os) { openSync(); return; }
    const an = e.target.closest('[data-analyze]'); if (an) { e.preventDefault(); e.stopPropagation(); runAnalysis(an.dataset.analyze); return; }
    const op = e.target.closest('[data-open]'); if (op) { openGame(op.dataset.open, 0); return; }
    const f = e.target.closest('[data-f]'); if (f) { S.filter = f.dataset.f; S.limit = 60; renderPartidas(); return; }
    if (e.target.closest('#gmMore')) { S.limit = (S.limit || 60) + 100; renderPartidas(); return; }
    if (e.target.closest('[data-analyze-batch]')) { analyzeLatest(10); return; }
    const mv = e.target.closest('#moves .mv'); if (mv) { setPly(+mv.dataset.p); return; }
    const gt = e.target.closest('[data-goto]'); if (gt) { setPly(+gt.dataset.goto); return; }
    const ln = e.target.closest('[data-line]');
    if (ln) { startLine(ln.dataset.line, ln.dataset.uci.split(' '), +ln.dataset.base); return; }
    const vxb = e.target.closest('[data-vx]'); if (vxb) { vxAction(vxb.dataset.vx); return; }
    const pzb = e.target.closest('[data-pz]'); if (pzb) { const k = pzb.dataset.pz; if (S.view === 'treino') { trTab('ex', true); setPzMode(k); } else { if (k === 'warm') S.pendingWarm = true; else S.pendingPz = k; location.hash = 'treino'; } return; }
    const tht = e.target.closest('[data-thtab]'); if (tht) { TH.tab = tht.dataset.thtab; renderTheory(); return; }
    const thc = e.target.closest('[data-thcol]'); if (thc) { TH.c = thc.dataset.thcol; renderTheory(); return; }
    const thr = e.target.closest('[data-thtree]'); if (thr) { const v = thr.dataset.thtree, i = v.indexOf('|'); REP.c = v.slice(0, i); const pth = v.slice(i + 1); REP.path = pth ? pth.split(' ') : []; repSec('arvore'); if (S.view !== 'repertorio') { location.hash = 'repertorio'; return; } renderRep(); $('#repCard').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const thx = e.target.closest('[data-thtrain]'); if (thx) { setPzMode('theory', thx.dataset.thtrain); $('#puz').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const rvb = e.target.closest('[data-review]'); if (rvb) { S.pendingReview = rvb.dataset.review; if (S.view === 'treino') renderTreino(); else location.hash = 'treino'; return; }
    const prb = e.target.closest('[data-pref]'); if (prb) { setPref(prb.dataset.pref); return; }
    if (e.target.closest('[data-pgn]')) { exportPgn(); return; }
    const rpm = e.target.closest('[data-repmv]'); if (rpm) { REP.path.push(rpm.dataset.repmv); renderRep(); return; }
    const rpg = e.target.closest('[data-repgo]'); if (rpg) { REP.path = REP.path.slice(0, +rpg.dataset.repgo); renderRep(); return; }
    const rpp = e.target.closest('[data-reppath]'); if (rpp) { REP.path = rpp.dataset.reppath.split(' '); repSec('arvore'); if (S.view !== 'repertorio') { location.hash = 'repertorio'; return; } renderRep(); $('#repCard').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const trt = e.target.closest('[data-trt]'); if (trt) { trTab(trt.dataset.trt, true); haptic('move'); return; }
    const rsb = e.target.closest('[data-rsec]'); if (rsb) { repSec(rsb.dataset.rsec); haptic('move'); return; }
    const rps = e.target.closest('[data-rep]'); if (rps) { REP.c = rps.dataset.rep; REP.path = []; renderRep(); return; }
    if (e.target.closest('#repEval')) { repEval(); return; }
    const tb = e.target.closest('#tbox i'); if (tb) { setPly(+tb.dataset.p); return; }
    const opl = e.target.closest('[data-openply]'); if (opl) { const q = opl.dataset.openply.split(':'); openGame(q[0], +q[1]); return; }
    const qq = e.target.closest('[data-quote]'); if (qq) { showQuote(+qq.dataset.quote); quoteTimer(); return; }
    const mb = e.target.closest('[data-maia]'); if (mb) { if (mb.dataset.maia === 'load') maiaLoad(); else maiaAnalyze(); return; }
    const qb = e.target.closest('[data-q]'); if (qb) { queueAction(qb.dataset.q); return; }
    const qs = e.target.closest('[data-queue]'); if (qs) { const ids = qs.dataset.queue === 'today' ? habits().today.slice().sort((a, b) => a.end - b.end).map(g => g.id) : ($$('#gmList [data-open]').map(b => b.dataset.open).slice(0, 25)); startQueue(ids, qs.dataset.queue === 'today' ? 'Partidas de hoje' : 'Fila de revisão'); return; }
    const pin = e.target.closest('[data-pin]'); if (pin) { const L = store.get('pinLines', []), k = pin.dataset.pin, i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else L.push(k); store.set('pinLines', L); STH.stOpen = null; $('#stOpen').innerHTML = '<div class="stack" style="gap:12px">' + openingsDeep() + '</div>'; return; }
    const dt = e.target.closest('[data-dt]'); if (dt && S.dos) { dosTreeAction(dt.dataset.dt, S.dos); return; }
    if (e.target.closest('[data-crit-bulk]')) { critBulk(30); return; }
    const bl = e.target.closest('[data-blind]'); if (bl) { store.set('blind', bl.dataset.blind); renderPzModes(); blindApply(); return; }
    const arb = e.target.closest('[data-ar]'); if (arb) { const a = arb.dataset.ar; if (a.startsWith('open:')) openArena(a.slice(5)); else arAction(a); return; }
    const gs = e.target.closest('[data-guess]'); if (gs) { if (gs.dataset.guess === 'start') startGuess(); else guessAction(gs.dataset.guess); return; }
    const gg = e.target.closest('[data-guess-game]'); if (gg) { S.pendingGuess = gg.dataset.guessGame; openGame(gg.dataset.guessGame, 0); return; }
    if (e.target.closest('[data-guess-last]')) { const g = S.games.find(x => S.an[x.id] && prep(x).cls && guessList(prep(x)).length && !store.get('guess', {})[x.id]) || S.games.find(x => S.an[x.id]); if (g) { S.pendingGuess = g.id; openGame(g.id, 0); } else toast('Analise uma partida primeiro.'); return; }
    const ds = e.target.closest('[data-dos]'); if (ds) { openDossier(ds.dataset.dos); return; }
    const sf = e.target.closest('[data-self-game]'); if (sf) { selfOpen(sf.dataset.selfGame); return; }
    if (e.target.closest('[data-card]')) { openCard(); return; }
    const cg = e.target.closest('[data-card-game]'); if (cg) { S.gid = cg.dataset.cardGame; openCard(); return; }
    const cs = e.target.closest('[data-cardsave]'); if (cs) { saveCard(cs.dataset.cardsave === 'share'); return; }
    const rem = e.target.closest('[data-rem]'); if (rem) { setReminder(+rem.dataset.rem); return; }
    if (e.target.closest('[data-focus]')) { toggleFocus(); return; }
  });
  for (const id of ['dos', 'card']) { $('#' + id).addEventListener('click', e => { if (e.target.id === id || e.target.closest('[data-close]')) $('#' + id).hidden = true; }); }
  $('#bFirst').onclick = () => setPly(0); $('#bPrev').onclick = () => setPly(S.ply - 1);
  $('#bNext').onclick = () => setPly(S.ply + 1); $('#bLast').onclick = () => setPly(1e9);
  $('#bFlip').onclick = () => { S.flip = !S.flip; AB.setFlip(S.flip); $('#evV').classList.toggle('flip', S.flip); refreshBoard(); };
  document.addEventListener('keydown', e => {
    if (S.view !== 'analise' || e.target.closest('input,textarea,select') || !$('#sync').hidden) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); if (S.vx) vxUndo(); else setPly(S.ply - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); if (!S.vx) setPly(S.ply + 1); }
    else if (e.key === 'Escape' && (S.vx || S.vxSetup)) { e.preventDefault(); exitVx(); }
    else if (e.key === 'Home') { e.preventDefault(); setPly(0); }
    else if (e.key === 'End') { e.preventDefault(); setPly(1e9); }
    else if (e.key === 'f' || e.key === 'F') $('#bFlip').click();
  });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('#sync').hidden) closeSync(); if (!$('#prefs').hidden) $('#prefs').hidden = true; if (!$('#dos').hidden) $('#dos').hidden = true; if (!$('#card').hidden) $('#card').hidden = true; if (document.documentElement.classList.contains('focus')) toggleFocus(false); });
  const gb = $('#gbox');
  const seek = e => { const r = gb.getBoundingClientRect(); const P = currentP(); if (!P) return; setPly(Math.round((e.clientX - r.left) / r.width * P.moves.length)); };
  let gDown = false;
  gb.addEventListener('pointerdown', e => { gDown = true; seek(e); });
  gb.addEventListener('pointermove', e => { if (gDown) seek(e); });
  window.addEventListener('pointerup', () => { gDown = false; });
  gb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.stopPropagation(); } });
  $('#pzHint').onclick = puzzleHint; $('#pzSol').onclick = puzzleSolution;
  $('#pzNext').onclick = () => { if (S.pzMode === 'timed' && S.tm && !S.tm.over && PZ && !PZ.done) { PZ.done = true; rushMiss(); if (S.tm.over) return; } S.puz++; loadPuzzle(); };
}

/* ---------- atualizações do app instalado ---------- */
function updBanner(html) {
  let el = $('#updBar'); if (!el) { el = document.createElement('div'); el.id = 'updBar'; el.className = 'updbar'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = html; el.hidden = false;
}
/* botão da barra: verde e pulsando quando há versão pronta; um toque aplica na hora */
const UPD = { kind: null, ver: '', busy: false, quiet: false, last: Date.now() };
function updState(kind, ver) {
  if (kind) { UPD.kind = kind; UPD.ver = ver || ''; }
  const b = $('#updBtn'); if (!b) return;
  b.classList.toggle('on', !!UPD.kind); b.classList.toggle('wait', UPD.busy);
  const t = UPD.kind === 'app' ? 'Nova versão pronta: toque para atualizar' : UPD.kind === 'shell' ? 'Instalador ' + UPD.ver + ' baixado: toque para reiniciar e instalar' : UPD.busy ? 'Procurando atualização…' : 'Procurar atualização';
  b.title = t; b.setAttribute('aria-label', t);
}
function updCheck(quiet) {
  if (!window.__checkUpdate || UPD.busy) return;
  UPD.busy = true; UPD.quiet = quiet; UPD.last = Date.now(); updState();
  window.__checkUpdate().finally(() => { UPD.busy = false; updState(); if (UPD.kind === 'app' && !quiet) location.reload(); });
}
window.addEventListener('lal-update', () => { const was = UPD.kind; updState('app'); if (UPD.quiet && was !== 'app') toast('Nova versão pronta: toque no botão com o ponto verde'); });
window.addEventListener('lal-shell-ready', e => { updState('shell', e.detail && e.detail.version); toast('Instalador novo baixado: toque no botão com o ponto verde para instalar'); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !UPD.kind && Date.now() - UPD.last > 30 * 60 * 1000) updCheck(true); });
setTimeout(() => { if (!window.__checkUpdate) { const b = $('#updBtn'), s = b && b.nextElementSibling; if (b) b.hidden = true; if (s) s.hidden = true; } else updState(); }, 0);
let APK_NEW = '';
window.addEventListener('lal-shell-new', e => {
  if (NATIVE && NATIVE.platform === 'windows' && !NATIVE.portable) return;
  // instalador novo (APK/portátil): não sequestra o botão; o botão cuida só das atualizações do app, que se aplicam sozinhas
  APK_NEW = e.detail.version;
});
window.addEventListener('lal-uptodate', () => { if (!UPD.quiet && !UPD.kind) toast('Você já está na versão mais recente'); });
window.addEventListener('lal-update-fail', () => { if (!UPD.quiet) toast('Não consegui procurar atualizações agora'); });
document.addEventListener('click', e => {
  if (!e.target.closest('#updBtn')) return;
  if (UPD.kind === 'app') location.reload();
  else if (UPD.kind === 'shell' && window.native && window.native.installShellUpdate) window.native.installShellUpdate();
  else { toast('Procurando atualização…'); updCheck(false); }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-upd]'); if (!b) return; const a = b.dataset.upd;
  if (a === 'reload') location.reload();
  else if (a === 'shell' && window.native && window.native.installShellUpdate) window.native.installShellUpdate();
  else if (a === 'check' && window.__checkUpdate) { toast('Procurando atualização…'); updCheck(false); }
  else if (a === 'later') { const el = $('#updBar'); if (el) el.hidden = true; }
});

/* ---------- início ---------- */
applyPrefs();
for (const id of ['pnPlan', 'pnWeekly', 'pnRating', 'pnKpis', 'pnPrio', 'pnLossBar', 'pnLossLeg', 'pnColor', 'pnOps', 'pnSession', 'pnHabits', 'pnShort', 'pnClock', 'pnCmp', 'pnWeeks', 'pnLast', 'pnRadar', 'pnInsight', 'pnToday', 'trHub', 'trPlan', 'trPrio', 'trLessons', 'thList', 'thTabs', 'thCol', 'stRec', 'stPhase', 'stOpen', 'stEnd', 'stClock', 'gmChips']) dedupeHtml(document.getElementById(id));
loadData();
$('#acct').textContent = acctLabel();
wire();
route();
v14Start();
hydrate().then(() => { loadData(); TRAIN = null; showView(S.view || 'inicio'); v14Data(); return cloudStart(); });
try { if (window.__APP_BUILD != null) localStorage.setItem('lal.bootok', String(window.__APP_BUILD)); } catch (e) { /* sem armazenamento */ }
/*@BIB@*/
refreshShell(); // a Biblioteca carrega por último: refaz a tela que depende dela
/*@DEBUG@*/
})();
