/* ============================================================
   Insígnias dos cursos, dos fundamentos e dos padrões.
   Cursos: marcador de página. Fundamentos: bloco de torre.
   Padrões: um tabuleirinho com a posição do mate.
   CURIDX (montado na publicação) diz que itens cada curso tem.
   ============================================================ */
/* molduras: o contorno se acende em partes, uma por nível, a partir do topo */
const MOLD = {
  marcador: { d: 'M32 3.500H51a4.500 4.500 0 0 1 4.500 4.500V57.200a2.200 2.200 0 0 1-3.500 1.800L33.300 46.900a2.200 2.200 0 0 0-2.600 0L12 59a2.200 2.200 0 0 1-3.500-1.800V8A4.500 4.500 0 0 1 13 3.500z', m: 'M32 8H50a1.500 1.500 0 0 1 1.500 1.500V52L34.300 41.900a4.500 4.500 0 0 0-4.600 0L12.500 52V9.500A1.500 1.500 0 0 1 14 8z', gl: 'M14 8h36a1.500 1.500 0 0 1 1.500 1.500V20C39 16.500 25 16.500 12.500 20V9.500A1.500 1.500 0 0 1 14 8z', x: 19, y: 12.500, s: 26 },
  torre: { d: 'M32 5H37.500a2 2 0 0 1 2 2V11.500H45V7a2 2 0 0 1 2-2H56a3 3 0 0 1 3 3V55a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5V8A3 3 0 0 1 8 5H17a2 2 0 0 1 2 2V11.500H24.500V7a2 2 0 0 1 2-2z', m: 'M31 9.500H35V16H49.500V9.500H54.500V54a1.500 1.500 0 0 1-1.500 1.500H11A1.500 1.500 0 0 1 9.500 54V9.500H14.500V16H29V9.500z', gl: 'M29 9.500H35V16H49.500V9.500H54.500V24C40 20 24 20 9.500 24V9.500H14.500V16H29z', x: 18.500, y: 23, s: 27 },
  quadro: { d: 'M32 3.500H50A10.500 10.500 0 0 1 60.500 14V50A10.500 10.500 0 0 1 50 60.500H14A10.500 10.500 0 0 1 3.500 50V14A10.500 10.500 0 0 1 14 3.500z', m: 'M32 8H50a6 6 0 0 1 6 6V50a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z', gl: 'M14 8h36a6 6 0 0 1 6 6v9C40 18.500 24 18.500 8 23v-9a6 6 0 0 1 6-6z', x: 18, y: 18, s: 28 }
};
/* quatro por quatro casas: [primeira coluna, fileiras 8 a 5]. Maiúscula é branca. Todas são mate de verdade (conferido no teste) */
const MQUADRO = {
  smotheredMate: [4, ['..rk', '.Npp', '....', '....']],
  backRankMate: [4, ['R.k.', '.ppp', '....', '....']],
  anastasiaMate: [4, ['....', 'N.pk', '....', '...R']],
  arabianMate: [4, ['...k', '...R', '.N..', '....']],
  doubleBishopMate: [4, ['...k', '...p', 'B...', 'B...']],
  epauletteMate: [3, ['rkr.', '....', '.Q..', '....']],
  operaMate: [3, ['Rk..', '..p.', '....', '...B']],
  swallowstailMate: [3, ['r.r.', '.k..', '.Q..', '..P.']],
  blindSwineMate: [4, ['.rk.', '..RR', '....', '....']],
  cornerMate: [4, ['...k', '.N.p', '....', '..R.']],
  vukovicMate: [3, ['.k..', '.R..', 'PN..', '....']]
};
const MPC = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
function mateQuadro(k) {
  const [col, R] = MQUADRO[k], c = 11.500, o = 9; let h = '<clipPath id="mq-' + k + '"><rect x="9" y="9" width="46" height="46" rx="5"/></clipPath><g clip-path="url(#mq-' + k + ')">';
  R.forEach((r, y) => [...r].forEach((p, x) => { h += '<rect class="' + ((col + x + y) % 2 ? 'mqe' : 'mqc') + '" x="' + (o + x * c) + '" y="' + (o + y * c) + '" width="' + (c + .1) + '" height="' + (c + .1) + '"/>'; }));
  R.forEach((r, y) => [...r].forEach((p, x) => { if (p === 'k') h += '<rect class="mqx" x="' + (o + x * c) + '" y="' + (o + y * c) + '" width="' + c + '" height="' + c + '"/>'; }));
  R.forEach((r, y) => [...r].forEach((p, x) => { if (p !== '.') h += '<path class="mq' + (p < 'a' ? 'w' : 'b') + '" fill-rule="evenodd" transform="translate(' + (o + x * c + .250) + ' ' + (o + y * c + .100) + ') scale(.458)" d="' + PIECE[MPC[p.toLowerCase()]] + '"/>'; }));
  return h + '</g>';
}
function moldura(b, lvl, big) {
  const M = MOLD[b.fm], n = bMax(b), q = b.mq, g = n > 1 ? 3 : 0, w = 100 / n; let h = '';
  for (let i = 0; i < n; i++) h += '<path class="seg' + (i < lvl ? ' on' : '') + '" pathLength="100" stroke-dasharray="' + (w - g).toFixed(2) + ' ' + (100 - w + g).toFixed(2) + '" stroke-dashoffset="' + (-(i * w + g / 2)).toFixed(2) + '" d="' + M.d + '"/>';
  return h + (q ? mateQuadro(q) : '<path class="disk" d="' + M.m + '"/><path class="gls" d="' + M.gl + '"/><path class="edge" d="' + M.m + '"/>' + glyph(b.ic, M.x, M.y, M.s, big));
}
Object.assign(ICONS, {
  // cursos
  aberto2: { f: '<path d="M12 6.500C9.500 4.700 6.300 4.200 3 4.500v13.800c3.300-.3 6.500.200 9 2 2.500-1.800 5.700-2.300 9-2V4.500c-3.300-.3-6.500.200-9 2z"/>', s: '<path d="M12 6.500C9.500 4.700 6.300 4.200 3 4.500v13.800c3.300-.3 6.500.200 9 2 2.500-1.800 5.700-2.300 9-2V4.500c-3.300-.3-6.500.200-9 2zM12 6.500v13.800M6 9c1.300 0 2.500.2 3.500.600M6 12.500c1.300 0 2.500.2 3.500.600M18 9c-1.300 0-2.500.2-3.500.600M18 12.500c-1.300 0-2.500.2-3.500.600"/>' },
  diploma: { f: '<rect x="3" y="4" width="18" height="12.500" rx="1.800"/><circle cx="16" cy="15.500" r="3"/>', s: '<path d="M12 16.500H4.800A1.800 1.800 0 0 1 3 14.700V5.800A1.800 1.800 0 0 1 4.800 4h14.400A1.800 1.800 0 0 1 21 5.800v8.900M6.500 8h8M6.500 11.500h4.500"/><circle cx="16.500" cy="14.500" r="3.200"/><path d="m14.700 17.200-.7 4.300 2.500-1.400 2.500 1.400-.7-4.300"/>' },
  brancas: { f: mini('king', 2.500, 1.500, .8), s: mini('king', 2.500, 1.500, .8) + '<path d="M3 21.500h18"/>' },
  pretas: { f: mini('king', 2.500, 1.500, .8), s: '<g fill="currentColor">' + mini('king', 2.500, 1.500, .8) + '</g><path d="M3 21.500h18"/>' },
  queijo: { f: '<path d="M3 13.500 14.500 5c3.800.5 6.500 3.900 6.500 8.500v6.500H3z"/>', s: '<path d="M3 13.500 14.500 5c3.800.5 6.500 3.900 6.500 8.500v6.500H3zM3 13.500h18"/><circle cx="8" cy="16.800" r="1.300"/><circle cx="15" cy="17" r="1"/><circle cx="14.500" cy="9.800" r="1.300"/>' },
  mestre: { f: '<path d="M4 4h16a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 20 16h-8.500L7 20.500V16H4a1.500 1.500 0 0 1-1.500-1.500v-9A1.500 1.500 0 0 1 4 4z"/>', s: '<path d="M4 4h16a1.500 1.500 0 0 1 1.500 1.500v9A1.500 1.500 0 0 1 20 16h-8.500L7 20.500V16H4a1.500 1.500 0 0 1-1.500-1.500v-9A1.500 1.500 0 0 1 4 4z"/>' + mini('pawn', 6.400, 4.200, .46) },
  moldura: { f: '<rect x="3.500" y="6" width="17" height="15" rx="1.500"/>', s: '<rect x="3.500" y="6" width="17" height="15" rx="1.500"/><path d="M9 6l3-3.500L15 6"/>' + mini('queen', 6.500, 8, .46) },
  raiz: { f: '<path d="M12 11C7.500 11 5 8.500 4.500 4.500 9 4.500 11.500 7 12 11zM12 9c.300-3.800 2.700-6 7-6-.2 4.300-2.700 6.500-7 6z"/>', s: '<path d="M12 11C7.500 11 5 8.500 4.500 4.500 9 4.500 11.500 7 12 11zM12 9c.300-3.800 2.700-6 7-6-.2 4.300-2.700 6.500-7 6zM12 9v12.500M3 14h18M12 14c-.5 2.500-2.500 4-5.500 4.500M12 14c.5 2.500 2.500 4 5.500 4.500"/>' },
  frente2: { f: mini('pawn', -1.500, 3, .78) + mini('pawn', 6.800, 3, .78), s: mini('pawn', -1.500, 3, .78) + '<g fill="currentColor">' + mini('pawn', 6.800, 3, .78) + '</g><path d="M9.500 3.500 12 1.500l2.500 2"/>' },
  limao: { f: '<path d="M4 15.500C2.500 9.500 7.500 4 14 4.800c1.500.2 2.800-.8 4.500-.3 1.200.4 1.200 1.700.7 2.800-.6 1.300.4 2.300.3 4-.4 6-6.500 9.700-11.500 7.700-1.200-.5-2.200.5-3.400 0-1.400-.7-.300-2.200-.6-3.500z"/>', s: '<path d="M4 15.500C2.500 9.500 7.500 4 14 4.800c1.500.2 2.800-.8 4.500-.3 1.200.4 1.200 1.700.7 2.800-.6 1.300.4 2.300.3 4-.4 6-6.500 9.700-11.500 7.700-1.200-.5-2.200.5-3.400 0-1.400-.7-.300-2.200-.6-3.500z"/><path d="M8 12.500C8.500 10 10.500 8.300 13 8.200M18.500 4.500C18.500 3 19.500 2 21.500 2"/>' },
  lis: { f: '<path d="M12 2c2.500 3 3.500 5.500 2.300 9H9.700C8.500 7.500 9.500 5 12 2zM9.500 14C8 9 3 7.500 2.500 11c-.2 2 1.800 2.800 2.800 1.700M14.500 14c1.500-5 6.500-6.500 7-3 .2 2-1.800 2.800-2.800 1.700"/>', s: '<path d="M12 2c2.500 3 3.500 5.500 2.300 9.500L13.500 14h-3l-.8-2.500C8.500 7.500 9.500 5 12 2zM9 14C8 9 3 7.500 2.500 11c-.2 2 1.800 2.800 2.800 1.700M15 14c1-5 6-6.500 6.500-3 .2 2-1.800 2.800-2.800 1.700M7.500 14.800h9M10.500 16.500c0 2.500-1 4-2.500 5M13.500 16.500c0 2.500 1 4 2.500 5M12 16.500v5"/>' },
  lotus: { f: '<path d="M12 6c2.800 3 3.500 6.500 0 11.500C8.500 12.500 9.200 9 12 6zM4 9.500c4 .3 7 3 8 8-5 .5-8-3-8-8zM20 9.500c-4 .3-7 3-8 8 5 .5 8-3 8-8z"/>', s: '<path d="M12 6c2.800 3 3.500 6.500 0 11.500C8.500 12.500 9.200 9 12 6zM9.300 11.500C7.800 10.300 6 9.600 4 9.500c0 5 3 8.500 8 8 5 .5 8-3 8-8-2 .1-3.800.8-5.300 2M5 21h14M12 2v1.500M7.500 3.500l.8 1.300M16.500 3.500l-.8 1.300"/>' },
  asa: { f: '<path d="M3 19C3 10 9 4 21 4c-.5 3-2 5-4.500 6 1 0 2-.1 2.700-.4-1 2.700-3 4.200-5.700 4.700.8.300 1.500.400 2.200.300C13.500 17.500 9 18 3 19z"/>', s: '<path d="M3 20.500V19C3 10 9 4 21 4c-.5 3-2 5-4.500 6 1 0 2-.1 2.700-.4-1 2.700-3 4.200-5.700 4.700.8.300 1.500.400 2.200.300C13.500 17.500 9 18 3 19M7.500 14.500C10 11 13 8.500 16.500 7"/>' },
  oferta: { f: mini('pawn', 1.800, -.5, .7) + '<path d="M2.500 16.500h4l3 1.500h5a1.500 1.500 0 0 1 0 3H8.500l-6-.5z"/>', s: mini('pawn', 5, -1.500, .72) + '<path d="M2.500 15.500h3.800l3.200 1.700h4a1.400 1.400 0 0 1 0 2.800H9.500M13.500 19.500l5.800-3.200a1.400 1.400 0 0 1 1.500 2.400L14.500 22.500H7l-4.500-1.500"/>' },
  brasao: { f: '<path d="M4 3.500h16v8c0 5-3.500 8-8 10-4.500-2-8-5-8-10z"/>', s: '<path d="M4 3.500h16v8c0 5-3.500 8-8 10-4.500-2-8-5-8-10zM12 3.500v18"/>' + mini('pawn', 3.200, 6, .4) + '<g fill="currentColor">' + mini('pawn', 11.200, 6, .4) + '</g>' },
  // fundamentos
  tijolos: { f: '<path d="M3 15.500h18V21H3zM5.500 10h13v5.500h-13zM8.500 4.500h7V10h-7z"/>', s: '<path d="M3 15.500h18V21H3zM5.500 10h13v5.500h-13zM8.500 4.500h7V10h-7zM12 10v5.500M9 15.500V21M15 15.500V21"/>' },
  guardachuva: { f: '<path d="M2.500 11.500a9.500 8.500 0 0 1 19 0c-1.500-1.300-3.200-1.300-4.700 0-1.500-1.300-3.300-1.300-4.800 0-1.500-1.300-3.300-1.300-4.800 0-1.500-1.300-3.200-1.300-4.700 0z"/>' + mini('pawn', 6.200, 11.200, .48), s: '<path d="M2.500 11.500a9.500 8.500 0 0 1 19 0c-1.500-1.300-3.200-1.300-4.700 0-1.500-1.300-3.300-1.300-4.800 0-1.500-1.300-3.300-1.300-4.800 0-1.500-1.300-3.200-1.300-4.700 0zM12 3V1.500"/>' + mini('pawn', 6.200, 11.200, .48) },
  escada: { f: '<path d="M3 21v-4h4.500v-4H12V9h4.500V5H21v16z"/>', s: '<path d="M3 21v-4h4.500v-4H12V9h4.500V5H21v16z"/>' + mini('pawn', 1.500, 4.200, .42) },
  xeque: { f: mini('king', 4.200, 3.500, .65), s: mini('king', 4.200, 3.500, .65) + '<path d="M3 8.500l3 1.500M21 8.500l-3 1.500M2.500 14.500h2.700M21.500 14.500h-2.700M12 .8v1.700"/>' },
  bussola2: { f: '<circle cx="12" cy="12" r="9"/>', s: '<circle cx="12" cy="12" r="9"/><path d="m15.800 8.200-2.300 5.300-5.300 2.300 2.300-5.300z" fill="currentColor" fill-opacity=".35"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21"/>' },
  reiativo: { f: mini('king', 5.500, -.5, .68), s: mini('king', 5.500, -.5, .68) + '<path d="M1.500 9h4M2.500 12.500h3M4 21.500h16M7 18.500l-3 3M17 18.500l3 3"/>' },
  chavearco: { f: '<path d="M9.500 3h5l1.800 7h-8.600z"/>', s: '<path d="M9.500 3h5l1.800 7h-8.600zM8.800 5.500C5 7 2.500 10.500 2.500 15v6h5v-6a4.500 4.500 0 0 1 9 0v6h5v-6c0-4.500-2.500-8-6.300-9.500M3.300 11.500l4.700 1.700M20.700 11.500 16 13.200"/>' },
  // padrões
  album: { f: '<rect x="3" y="3" width="8" height="8" rx="1.500"/><rect x="13" y="13" width="8" height="8" rx="1.500"/>', s: '<rect x="3" y="3" width="8" height="8" rx="1.500"/><rect x="13" y="3" width="8" height="8" rx="1.500"/><rect x="3" y="13" width="8" height="8" rx="1.500"/><rect x="13" y="13" width="8" height="8" rx="1.500"/>' + mini('king', 2.900, 3, .34) + mini('knight', 13, 3, .34) + mini('rook', 3, 13, .34) + mini('queen', 13, 13, .34) },
  garfo2: { f: mini('knight', 4.500, 8.500, .64), s: mini('knight', 4.500, 8.500, .64) + '<path d="M8.500 8.500 4.500 4M4.500 7.200V4h3.200M15.500 8.500l4-4.500M19.500 7.200V4h-3.200"/>' },
  pino: { f: '<path d="M8 3h8l-1 6 3 3.500H6L9 9z"/>', s: '<path d="M8 3h8l-1 6 3 3.500H6L9 9zM12 12.500V21M4.500 21h15"/>' },
  espeto2: { f: '<circle cx="8.500" cy="15.500" r="3.300"/><circle cx="15" cy="9" r="3.300"/>', s: '<path d="M2.500 21.500l3.600-3.600M10.800 13.200l1.900-1.900M17.300 6.700 21.500 2.500M18 2.500h3.500V6"/><circle cx="8.500" cy="15.500" r="3.300"/><circle cx="15" cy="9" r="3.300"/>' },
  cortina: { f: '<path d="M3 4h6c0 6-1.500 10-6 13zM21 4h-6c0 6 1.500 10 6 13z"/>', s: '<path d="M2.500 4h19M3 4c0 0 0 9 0 13C7.500 14 9 10 9 4M21 4c0 0 0 9 0 13-4.500-3-6-7-6-13"/><path d="M12 9v11.500M9.500 18l2.500 2.500 2.500-2.500"/>' },
  lince: { f: '<path d="M2 12.500C5 8 8.300 6 12 6s7 2 10 6.500C19 17 15.700 19 12 19S5 17 2 12.500z"/>', s: '<path d="M2 12.500C5 8 8.300 6 12 6s7 2 10 6.500C19 17 15.700 19 12 19S5 17 2 12.500zM6 5 4.500 2.500M12 3.500V1M18 5l1.500-2.500"/><circle cx="12" cy="12.500" r="4.700"/>' + mini('pawn', 8.200, 8.500, .32) }
});

/* ---------- o que já foi estudado nos cursos ---------- */
const CFAM = {
  aberta: ['ab-italiana', 'ab-evans', 'ab-espanhola', 'ab-escocesa', 'ab-quatrocavalos', 'ab-viena', 'ab-bispo', 'ab-central', 'ab-ponziani', 'ab-doiscavalos', 'ab-morphy', 'ab-petrov', 'ab-philidor'],
  siciliana: ['ab-alapin', 'ab-smithmorra', 'ab-sicilianaaberta', 'ab-grandprix', 'ab-najdorf', 'ab-dragao', 'ab-scheveningen', 'ab-sveshnikov', 'ab-taimanov'],
  muralha: ['ab-francesa', 'ab-carokann', 'ab-escandinava', 'ab-contrafrancesa', 'ab-contracaro', 'ab-contraescandinava', 'ab-pirc', 'ab-alekhine'],
  dama: ['ab-gambitodama', 'ab-londres', 'ab-jobava', 'ab-catala', 'ab-torre', 'ab-veresov', 'ab-trompowsky', 'ab-stonewall', 'ab-gdr', 'ab-gda', 'ab-eslava', 'ab-semieslava', 'ab-tarrasch', 'ab-contrasistemas'],
  indias: ['ab-indiarei', 'ab-nimzo', 'ab-indiadama', 'ab-grunfeld', 'ab-benoni', 'ab-blumenfeld'],
  flanco: ['ab-inglesa', 'ab-reti', 'ab-bird', 'ab-larsen'],
  gambito: ['ab-evans', 'ab-gambitodorei', 'ab-smithmorra', 'ab-contragambitos', 'ab-budapeste', 'ab-budapestew', 'ab-englund', 'ab-blumenfeld']
};
function cursoStats(X) {
  const p = bprog(), tem = k => !!(p.c[k] || p.r[k]); let it = 0; const ok = new Set();
  Object.assign(X, { cuItens: 0, cuOk: 0, cuW: 0, cuB: 0, cuArm: 0, cuTr: 0, cuMod: 0, cuFix: 0 });
  for (const [id, [side, ch]] of Object.entries(CURIDX)) {
    let n = 0, d = 0; for (const [c, ids] of ch) { let f = 0; for (const i of ids) if (tem(id + '|' + i)) f++; n += ids.length; d += f; if (ids.length && f === ids.length) { if (c === 'armadilhas') X.cuArm++; else if (c === 'treinador') X.cuTr++; else if (c === 'modelo') X.cuMod++; } }
    it += d; if (n && d === n) { ok.add(id); X.cuOk++; if (side === 'w') X.cuW++; else X.cuB++; }
  }
  for (const k in p.c) if (k.startsWith('ab-') && p.c[k].l >= 4) X.cuFix++;
  X.cuItens = it; for (const f in CFAM) X['cf_' + f] = CFAM[f].filter(i => ok.has(i)).length;
  const R = repAbOn(); X.cuLados = new Set(R.map(([, x]) => x.c)).size === 2 ? 1 : 0; X.cuCasa = R.length >= 2 && R.every(([id]) => ok.has(id)) ? 1 : 0; X.cuTudo = X.cuOk >= Object.keys(CURIDX).length ? 1 : 0;
}
function padraoStats(X) {
  const s = store.get('temaSc', {}), ok = k => (s[k] || [0])[0], soma = (...L) => L.reduce((a, k) => a + ok(k), 0), nom = TEMAS.filter(t => t[2] === 'padrao').map(t => t[0]);
  X.tOk = ok; X.paNomes = nom.filter(k => ok(k) >= 1).length; X.paFirme = TEMAS.filter(t => { const v = s[t[0]]; return v && v[1] >= 10 && v[0] / v[1] >= .8; }).length; X.paEnc = nom.every(k => ok(k) >= 5) ? 1 : 0; X.paTodos = TEMAS.every(t => ok(t[0]) >= 1) ? 1 : 0;
  X.fuPeca = soma('hangingPiece', 'trappedPiece'); X.fuMate = soma('mateIn1', 'mateIn2', 'mateIn3'); X.fuPeao = soma('promotion', 'advancedPawn', 'pawnEndgame', 'underPromotion', 'enPassant'); X.fuDef = soma('defensiveMove'); X.fuFin = soma('endgame', 'rookEndgame', 'bishopEndgame', 'knightEndgame', 'queenEndgame', 'queenRookEndgame');
  X.paDesc = soma('discoveredAttack', 'discoveredCheck', 'doubleCheck');
  const al = store.get('aulas', {}), eg = store.get('endg', {}); X.fuAulas = AULAS.filter(a => al[a.id]).length; X.fuNota = Object.values(eg).filter(e => e.n && e.p >= e.n).length;
  const act = store.get('act', {}); X.fuGuia = Object.values(act).reduce((a, d) => a + (d.guia || 0), 0); X.onJ = Object.values(act).reduce((a, d) => a + (d.online || 0), 0);
  X.fuTudo = X.fuAulas >= AULAS.length && X.ends >= ENDS.length ? 1 : 0;
}
const ex = n => n + ' ' + pl(n, 'exercício', 'exercícios'), cs = n => n + ' ' + pl(n, 'curso', 'cursos');
{
  const cu = (id, t, ic, lv, d, k) => ({ id, cat: 'cursos', fm: 'marcador', t, ic, lv, d, v: X => X[k] }), fam = (id, t, ic, f, d) => cu(id, t, ic, f === 'flanco' ? [1, 2, 3, 4] : f === 'indias' ? [1, 2, 3, 4, 6] : [1, 2, 4, 6, 8], n => 'Conclua ' + cs(n) + ' ' + d, 'cf_' + f);
  const fu = (id, t, ic, lv, d, k) => ({ id, cat: 'fund', fm: 'torre', t, ic, lv, d, v: X => X[k] }), pa = (id, t, ic, lv, d, v) => ({ id, cat: 'padroes', fm: 'quadro', t, ic, lv, d, v });
  const mt = (k, t, d) => ({ id: 'mq' + k, cat: 'padroes', fm: 'quadro', mq: k, t, ic: 'album', lv: [1, 5, 15, 30, 50], d: n => d + ' ' + n + ' ' + pl(n, 'vez', 'vezes'), v: X => X.tOk(k) });
  BADGES.push(
    cu('cur-leitor', 'Virador de páginas', 'aberto2', [10, 75, 250, 700, 1500], n => 'Estude ' + n + ' lições dos cursos de abertura', 'cuItens'),
    cu('cur-diploma', 'Diploma na parede', 'diploma', () => [1, 3, 8, 20, Object.keys(CURIDX).length], n => 'Conclua ' + cs(n) + ' de abertura por inteiro', 'cuOk'),
    cu('cur-dasbrancas', 'Primeiro lance', 'brancas', [1, 3, 6, 12, 24], n => 'Conclua ' + cs(n) + ' para as brancas', 'cuW'),
    cu('cur-daspretas', 'Resposta pronta', 'pretas', [1, 3, 6, 12, 24], n => 'Conclua ' + cs(n) + ' para as pretas', 'cuB'),
    cu('cur-ratoeira', 'Queijo na ratoeira', 'queijo', [1, 4, 8, 15, 25], n => 'Termine o capítulo de armadilhas de ' + cs(n), 'cuArm'),
    cu('cur-comtreinador', 'Conversa com o mestre', 'mestre', [1, 5, 12, 25, 45], n => 'Responda a todas as perguntas do treinador em ' + cs(n), 'cuTr'),
    cu('cur-galeria', 'Galeria dos mestres', 'moldura', [1, 5, 15, 30, 60], n => 'Veja todas as partidas-modelo de ' + cs(n), 'cuMod'),
    cu('cur-raizfunda', 'Raiz funda', 'raiz', [10, 50, 150, 400, 900], n => 'Mantenha ' + n + ' linhas de curso bem fixadas na revisão', 'cuFix'),
    fam('esc-aberta', 'Escola clássica', 'frente2', 'aberta', 'de 1. e4 e5'), fam('esc-siciliana', 'Escola siciliana', 'limao', 'siciliana', 'da Siciliana'), fam('esc-muralha', 'Escola semiaberta', 'lis', 'muralha', 'de Francesa, Caro-Kann e vizinhas'), fam('esc-dama', 'Escola do peão da dama', 'p:queen', 'dama', 'de 1. d4 d5 e sistemas'),
    fam('esc-indias', 'Escola indiana', 'lotus', 'indias', 'das defesas indianas'), fam('esc-flanco', 'Escola dos flancos', 'asa', 'flanco', 'de aberturas de flanco'), fam('esc-gambito', 'Escola dos gambitos', 'oferta', 'gambito', 'de gambito'),
    fu('fun-alicerce', 'Alicerce', 'tijolos', () => [1, 3, 6, 9, AULAS.length], n => 'Leia ' + n + ' ' + pl(n, 'aula', 'aulas') + ' da Academia', 'fuAulas'),
    fu('fun-guardachuva', 'Nada de peça solta', 'guardachuva', [10, 40, 100, 200, 400], n => 'Acerte ' + ex(n) + ' de peça pendurada ou encurralada', 'fuPeca'),
    fu('fun-contaxeques', 'Contador de xeques', 'xeque', [20, 60, 150, 300, 600], n => 'Acerte ' + ex(n) + ' de mate em 1, 2 ou 3', 'fuMate'),
    fu('fun-escadinha', 'Oito degraus', 'escada', [10, 40, 100, 200, 400], n => 'Acerte ' + ex(n) + ' de peão avançado, promoção e finais de peões', 'fuPeao'),
    fu('fun-guardiao', 'Guardião', 'escudook', [5, 20, 50, 120, 250], n => 'Ache ' + n + ' ' + pl(n, 'lance de defesa', 'lances de defesa'), 'fuDef'),
    fu('fun-reiandante', 'Rei andante', 'reiativo', [10, 40, 100, 200, 400], n => 'Acerte ' + ex(n) + ' de finais', 'fuFin'),
    fu('fun-notadez', 'Nota dez', 'estrela', () => [1, 3, 7, 12, ENDS.length], n => 'Termine ' + n + ' ' + pl(n, 'lição de final', 'lições de finais') + ' só com lances perfeitos', 'fuNota'),
    fu('fun-norte', 'Norte certo', 'bussola2', [3, 15, 50, 120, 300], n => 'Faça ' + n + ' atividades do Guia de treino', 'fuGuia'),
    pa('pad-album', 'Álbum de mates', 'album', [3, 7, 11, 15, 19], n => 'Acerte ao menos um exercício de ' + n + ' mates com nome', X => X.paNomes),
    mt('smotheredMate', 'Sem ar', 'Dê o mate sufocado'), mt('backRankMate', 'Corredor fechado', 'Dê o mate do corredor'), mt('anastasiaMate', 'Anastásia', 'Dê o mate de Anastásia'), mt('arabianMate', 'Mil e uma noites', 'Dê o mate árabe'), mt('doubleBishopMate', 'Tesoura de bispos', 'Dê o mate dos dois bispos'), mt('epauletteMate', 'Dragonas', 'Dê o mate das dragonas'),
    mt('operaMate', 'Noite na ópera', 'Dê o mate da ópera'), mt('swallowstailMate', 'Cauda de andorinha', 'Dê o mate cauda de andorinha'), mt('blindSwineMate', 'Torres na sétima', 'Dê o mate das torres na sétima'), mt('cornerMate', 'Encurralado', 'Dê o mate do canto'), mt('vukovicMate', 'Vukovic', 'Dê o mate de Vukovic'),
    pa('pad-garfada', 'Garfada', 'garfo2', [5, 25, 75, 150, 300], n => 'Acerte ' + ex(n) + ' de garfo', X => X.tOk('fork')), pa('pad-pregado', 'Pregado no lugar', 'pino', [5, 20, 60, 120, 250], n => 'Acerte ' + ex(n) + ' de cravada', X => X.tOk('pin')), pa('pad-espetinho', 'Espetinho', 'espeto2', [5, 20, 50, 100, 200], n => 'Acerte ' + ex(n) + ' de espeto', X => X.tOk('skewer')), pa('pad-cortina', 'Abre a cortina', 'cortina', [5, 20, 60, 120, 250], n => 'Acerte ' + ex(n) + ' de ataque ou xeque descoberto', X => X.paDesc),
    pa('pad-lince', 'Olho de lince', 'lince', [2, 6, 14, 26, 40], n => 'Tenha 80% de acerto ou mais em ' + n + ' temas (10 exercícios em cada)', X => X.paFirme),
    { id: 'praca', cat: 'partidas', t: 'Mesa da praça', ic: 'globo', lv: [1, 10, 40, 100, 250], d: n => 'Termine ' + n + ' ' + pl(n, 'partida', 'partidas') + ' no Jogar online', v: X => X.onJ },
    { id: 'doislados', cat: 'raras', rare: true, t: 'Dois lados da mesa', ic: 'brasao', d: () => 'Adote um curso de brancas e um de pretas no seu repertório', v: X => X.cuLados },
    { id: 'casaemordem', cat: 'raras', rare: true, t: 'Casa em ordem', ic: 'diploma', d: () => 'Conclua todos os cursos que estão no seu repertório (dois ou mais)', v: X => X.cuCasa },
    { id: 'pedraangular', cat: 'raras', rare: true, t: 'Pedra angular', ic: 'chavearco', d: () => 'Leia todas as aulas e vença todas as lições do curso de finais', v: X => X.fuTudo },
    { id: 'todososmates', cat: 'raras', rare: true, t: 'Enciclopédia dos mates', ic: 'album', d: () => 'Acerte cinco exercícios de cada um dos 19 mates com nome', v: X => X.paEnc },
    { id: 'panorama', cat: 'raras', rare: true, t: 'Panorama completo', ic: 'lince', d: () => 'Acerte ao menos um exercício de cada tema do app', v: X => X.paTodos });
  BCATS.splice(1, 0, { id: 'cursos', n: 'Cursos', d: 'Aberturas estudadas de verdade', shape: 'marcador' }, { id: 'fund', n: 'Fundamentos', d: 'A base que segura todo o resto', shape: 'torre' }, { id: 'padroes', n: 'Padrões', d: 'Cada quadro mostra a posição do mate', shape: 'quadro' });
}
