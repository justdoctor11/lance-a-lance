/* ============================================================
   Que tática foi essa? Lê a linha do motor e dá nome ao golpe.
   Regras próprias, conferidas contra os temas dos exercícios do app
   (scripts/confere-temas.mjs mostra o acerto de cada uma).
   ============================================================ */
const tcVal = t => t === 'k' ? 99 : V[t];
const tcSee = (B, i, c) => { /* a peça de cor c em i cai de graça ou com lucro? */
  const p = B[i], a = attackers(B, i, other(c)); if (!p || !a.length) return false;
  const d = attackers(B, i, c), low = Math.min(...a.map(j => tcVal(B[j].t)));
  return d.length ? low < tcVal(p.t) : true;
};
const tcRay = (a, b) => { /* casas entre a e b na mesma linha, ou null */
  const df = (b % 8) - (a % 8), dr = (b >> 3) - (a >> 3); if (a === b || (df && dr && Math.abs(df) !== Math.abs(dr))) return null;
  const s = Math.sign(df) + 8 * Math.sign(dr), o = []; for (let x = a + s; x !== b; x += s) o.push(x); return o;
};
const tcSlides = (t, a, b) => { const o = (a % 8 === b % 8) || (a >> 3 === b >> 3); return t === 'q' || (t === 'r' ? o : t === 'b' ? !o : false); };
const tcKing = (B, c) => B.findIndex(p => p && p.t === 'k' && p.c === c);
/* peças da cor c cravadas no próprio rei: Map(casa → casa de quem crava) */
function tcPins(B, c) {
  const k = tcKing(B, c), out = new Map(); if (k < 0) return out;
  for (let i = 0; i < 64; i++) {
    const p = B[i]; if (!p || p.c === c || !'brq'.includes(p.t)) continue;
    const ray = tcRay(i, k); if (!ray || !tcSlides(p.t, i, k)) continue;
    const mid = ray.filter(x => B[x]); if (mid.length === 1 && B[mid[0]].c === c) out.set(mid[0], i);
  }
  return out;
}
function tcTrapped(fen, B, i) { /* sem casa boa para fugir (quem joga é o dono da peça) */
  const p = B[i]; if (!p || p.t === 'k' || p.t === 'p' || !tcSee(B, i, p.c)) return false;
  let c; try { c = new Chess(fen); } catch (e) { return false; } if (c.turn() !== p.c || c.inCheck()) return false;
  const L = c.moves({ square: iSq(i), verbose: true });
  for (const m of L) { if (m.captured && V[m.captured] >= V[p.t]) return false; if (!tcSee(parseBoard(m.after), sqI(m.to), p.c)) return false; }
  return true;
}
/* fen: quem joga dá o golpe; ucis: a linha; prev: o lance anterior (opcional). Devolve os temas, do mais marcante ao menos */
function temasLinha(fen, ucis, prev) {
  const L = (typeof ucis[0] === 'string' ? lineSan(fen, ucis, 9).map(x => x.m) : ucis.slice()), T = new Set(); if (!L.length) return [];
  if (L.length % 2 === 0) L.pop();
  const me = L[0].color, op = other(me), B = [parseBoard(fen)], N = L.length; for (const m of L) B.push(parseBoard(m.after));
  const bal = b => { const x = material(b); return x[me] - x[op]; }, b0 = bal(B[0]), last = L[N - 1], fim = B[N], mate = last.san.includes('#');
  const cap = (k, i) => { for (let j = k; j < N; j += 2) if (L[j].captured && sqI(L[j].to) === i) return j; return -1; };
  if (mate) {
    T.add('mateIn' + Math.min((N + 1) / 2, 5));
    const k = tcKing(fim, op), kr = k >> 3, home = op === 'w' ? 0 : 7, ck = attackers(fim, k, me), viz = KG.filter(([a, b]) => on(k % 8 + a, kr + b)).map(([a, b]) => (kr + b) * 8 + k % 8 + a);
    if (kr === home && ck.some(j => j >> 3 === home && 'rq'.includes(fim[j].t)) && viz.filter(j => j >> 3 !== home).every(j => fim[j] && fim[j].c === op)) T.add('backRankMate');
    if (ck.length === 1 && fim[ck[0]].t === 'n' && viz.every(j => fim[j] && fim[j].c === op)) T.add('smotheredMate');
  }
  for (let k = 0; k < N; k += 2) {
    const m = L[k], A = B[k + 1], P = B[k], to = sqI(m.to), fr = sqI(m.from), mv = A[to].t, kg = tcKing(A, op), check = /[+#]/.test(m.san), ck = check ? attackers(A, kg, me) : [];
    if (m.promotion) T.add('promotion');
    if (ck.length > 1) T.add('doubleCheck');
    if (check && ck.length && !ck.includes(to) && !/^O/.test(m.san)) { T.add('discoveredCheck'); T.add('discoveredAttack'); }
    if (k < N - 1) {
      /* garfo: a peça que jogou ataca dois alvos que valem a pena e não cai */
      if (mv !== 'k' && !tcSee(A, to, me)) {
        const g = []; for (let i = 0; i < 64; i++) { const p = A[i]; if (!p || p.c !== op || p.t === 'p' || !attackers(A, i, me).includes(to)) continue; if (tcVal(p.t) > V[mv] || (!attackers(A, i, op).length && !attackers(A, to, op).includes(i))) g.push(i); }
        if (g.length > 1) T.add('fork');
      }
      /* peça sem saída, capturada depois */
      for (let j = k + 2; j < N; j += 2) { const c = L[j], i = sqI(c.to); if (!c.captured || c.captured === 'p') continue; const o = L[k + 1]; const w = sqI(o.to) === i ? sqI(o.from) : i; if (A[w] && A[w].c === op && tcTrapped(m.after, A, w)) T.add('trappedPiece'); break; }
      /* cravada: a peça presa não consegue fugir nem defender */
      for (const [i, by] of tcPins(A, op)) {
        const p = A[i], ray = tcRay(by, tcKing(A, op)), foge = attackers(A, i, me).some(j => j !== by) || tcSee(A, i, op);
        if (foge && cap(k + 2, i) > 0 && p.t !== 'p') T.add('pin');
        for (let j = 0; j < 64; j++) if (A[j] && A[j].c === me && j !== by && !ray.includes(j) && attackers(A, j, me === 'w' ? 'b' : 'w').includes(i) && (j === to || tcVal(A[j].t) > tcVal(p.t) || !attackers(A, j, me).length)) { T.add('pin'); break; }
      }
    } else if (mate) for (const [i, by] of tcPins(A, op)) { const ray = tcRay(by, kg); if (ck.length === 1 && (attackers(A, ck[0], op).includes(i) && ck[0] !== by && !ray.includes(ck[0]))) T.add('pin'); }
    if (k >= 2) {
      const a = L[k - 1], x = L[k - 2], af = sqI(a.from), at = sqI(a.to), pk = B[k - 1];
      if (m.captured && 'brq'.includes(m.piece)) {
        const ray = tcRay(fr, to);
        /* espeto: a peça da frente sai da linha e a de trás cai */
        if (ray && ray.includes(af) && !ray.includes(at) && tcVal(a.piece) > tcVal(m.captured) && attackers(pk, af, me).includes(fr) && a.to !== m.to && m.captured !== 'p') T.add('skewer');
        /* ataque descoberto: um lance meu abriu esta linha */
        if (ray && ray.includes(sqI(x.from)) && !ray.includes(sqI(x.to)) && x.to !== m.from && x.to !== m.to && a.to !== m.to) T.add('discoveredAttack');
      }
      /* desvio: o defensor foi puxado para longe da casa */
      if ((m.captured || m.promotion) && a.to !== m.to && x.to !== m.to) {
        const puxado = (a.captured && a.to === x.to) || (/[+]/.test(x.san) && a.piece === 'k');
        if (puxado && attackers(pk, to, op).includes(af) && !attackers(P, to, op).includes(at) && V[x.captured || 'p'] <= V[x.promotion || x.piece] ) T.add('deflection');
      }
      /* eliminar o defensor: capturei quem protegia a peça que cai agora */
      if (m.captured && m.captured !== 'k' && x.captured && x.to !== m.to && !(k > 2 && L[k - 3].to === x.to)) {
        const d0 = attackers(B[k - 2], to, op); if (B[k - 2][to] && B[k - 2][to].c === op && B[k - 2][to].t !== 'p' && d0.includes(sqI(x.to)) && !attackers(P, to, op).length && a.to !== m.to) T.add('capturingDefender');
      }
      /* atração: a peça foi trazida para uma casa onde é batida */
      if (a.to === x.to && a.captured && 'kqr'.includes(a.piece) && attackers(A, at, me).includes(to) && (a.piece === 'k' || (L[k + 2] && L[k + 2].to === a.to))) T.add('attraction');
    }
  }
  const f = L[0], t0 = sqI(f.to);
  if (f.captured && f.captured !== 'p' && !(prev && prev.captured && prev.to === f.to)) {
    const d = attackers(B[0], t0, op).length; if (!d && (N < 3 || bal(B[Math.min(3, N)]) - b0 >= V[f.captured])) T.add('hangingPiece');
  }
  for (let k = 2; k < N; k += 2) if (bal(B[k + 1]) - b0 <= -2) { if (!L.some((m, j) => j % 2 === 0 && m.promotion)) T.add('sacrifice'); break; }
  return TC_ORD.filter(x => T.has(x));
}
const TC_ORD = ['mateIn1', 'mateIn2', 'mateIn3', 'mateIn4', 'mateIn5', 'smotheredMate', 'backRankMate', 'doubleCheck', 'discoveredCheck', 'fork', 'skewer', 'discoveredAttack', 'trappedPiece', 'capturingDefender', 'deflection', 'attraction', 'pin', 'hangingPiece', 'promotion', 'sacrifice'];
