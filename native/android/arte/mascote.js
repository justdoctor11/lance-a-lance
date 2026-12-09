// Desenho do mascote do widget (um peão) em 4 humores e da chama da sequência, em SVG.
// Gera mascote_*.svg e chama*.svg na pasta atual: `node mascote.js`. Os PNG em res/drawable-nodpi
// saem desses SVG renderizados em 800x720 (mascote) e 192x192 (chama), com fundo transparente.

const fs = require('fs');
const OL = '#2A1660', W = 7;
const defs = `<defs>
<linearGradient id="bd" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#FFF0C4"/><stop offset=".55" stop-color="#F7C65E"/><stop offset="1" stop-color="#E39B32"/></linearGradient>
<radialGradient id="hd" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#FFF6DA"/><stop offset=".55" stop-color="#F8CB67"/><stop offset="1" stop-color="#E29A30"/></radialGradient>
<linearGradient id="cr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#F0A21A"/></linearGradient>
</defs>`;
const star = (x, y, s, c) => `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${c}"/>`;
const arm = (pts, fist) => { const [a, c, e] = pts; const d = `M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${e[0]} ${e[1]}`; return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="32" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F6C35A" stroke-width="18" stroke-linecap="round"/>` + (fist ? `<circle cx="${fist[0]}" cy="${fist[1]}" r="17" fill="#F9D27A" stroke="${OL}" stroke-width="${W}"/>` : ''); };
function pawn(face, extra, behind) {
  return `<ellipse cx="200" cy="340" rx="112" ry="12" fill="#12002f" opacity=".35"/>` + (behind || '') +
  `<path d="M116 294 C120 246 150 214 166 182 L234 182 C250 214 280 246 284 294 Z" fill="url(#bd)" stroke="${OL}" stroke-width="${W}" stroke-linejoin="round"/>
  <rect x="92" y="284" width="216" height="46" rx="22" fill="url(#bd)" stroke="${OL}" stroke-width="${W}"/>
  <path d="M110 298 Q200 316 290 298" fill="none" stroke="#FFF3CF" stroke-width="5" stroke-linecap="round" opacity=".7"/>
  <ellipse cx="200" cy="182" rx="60" ry="16" fill="#F7C866" stroke="${OL}" stroke-width="${W}"/>
  <circle cx="200" cy="116" r="64" fill="url(#hd)" stroke="${OL}" stroke-width="${W}"/>
  <ellipse cx="178" cy="78" rx="16" ry="9" fill="#FFFBEA" opacity=".8" transform="rotate(-25 178 78)"/>
  <ellipse cx="158" cy="142" rx="12" ry="7" fill="#FF8FA3" opacity=".55"/><ellipse cx="242" cy="142" rx="12" ry="7" fill="#FF8FA3" opacity=".55"/>` + face + (extra || '');
}
const eyesOpen = (dy = 0, look = 0) => [176, 224].map(x => `<ellipse cx="${x}" cy="${114 + dy}" rx="14" ry="17" fill="#fff" stroke="${OL}" stroke-width="4"/><ellipse cx="${x + 2 + look}" cy="${117 + dy}" rx="8" ry="10" fill="${OL}"/><circle cx="${x + 5 + look}" cy="${112 + dy}" r="3.2" fill="#fff"/>`).join('');
const M = {};
// em progresso: fazendo muque
M.forte = pawn(
  eyesOpen(2) + `<path d="M160 92 L190 100" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M240 92 L210 100" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>
  <path d="M184 146 Q202 160 222 144" fill="none" stroke="${OL}" stroke-width="5.5" stroke-linecap="round"/>`,
  arm([[148, 226], [96, 228], [92, 168]], [92, 160]) + `<circle cx="112" cy="210" r="21" fill="#F7C65E" stroke="${OL}" stroke-width="5"/>` +
  arm([[252, 226], [304, 228], [308, 168]], [308, 160]) + `<circle cx="288" cy="210" r="21" fill="#F7C65E" stroke="${OL}" stroke-width="5"/>`);
// sequência em risco: "Volta logo!"
M.saudade = pawn(
  [176, 224].map(x => `<ellipse cx="${x}" cy="118" rx="15" ry="18" fill="#fff" stroke="${OL}" stroke-width="4"/><ellipse cx="${x}" cy="122" rx="10" ry="12" fill="${OL}"/><circle cx="${x + 4}" cy="116" r="4" fill="#fff"/><circle cx="${x - 4}" cy="127" r="2" fill="#fff"/>`).join('') +
  `<path d="M160 100 Q174 96 188 86" fill="none" stroke="${OL}" stroke-width="5.5" stroke-linecap="round"/><path d="M240 100 Q226 96 212 86" fill="none" stroke="${OL}" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M186 156 Q200 146 214 156" fill="none" stroke="${OL}" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M232 138 Q236 150 232 156 Q226 150 232 138Z" fill="#8FD3FF" stroke="${OL}" stroke-width="3"/>`,
  arm([[150, 230], [112, 250], [80, 236]], [78, 234]) + arm([[250, 230], [288, 250], [320, 236]], [322, 234]));
// meta cumprida: coroado (o peão promoveu!)
M.festa = pawn(
  `<path d="M163 118 Q176 102 189 118" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M211 118 Q224 102 237 118" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>
  <path d="M178 140 Q200 172 222 140 Z" fill="#B5304A" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M188 152 Q200 162 212 152" fill="#FF8FA3"/>`,
  `<path d="M150 62 L160 22 L182 46 L200 12 L218 46 L240 22 L250 62 Z" fill="url(#cr)" stroke="${OL}" stroke-width="${W}" stroke-linejoin="round"/>
  <circle cx="200" cy="40" r="7" fill="#E5484D" stroke="${OL}" stroke-width="3"/><circle cx="168" cy="50" r="5" fill="#45C3F5" stroke="${OL}" stroke-width="3"/><circle cx="232" cy="50" r="5" fill="#45C3F5" stroke="${OL}" stroke-width="3"/>` +
  arm([[150, 222], [112, 196], [96, 146]], [96, 140]) + arm([[250, 222], [288, 196], [304, 146]], [304, 140]) +
  [[60, 90, '#FF7AB6'], [338, 96, '#7CE0A3'], [48, 200, '#FFD84D'], [352, 210, '#8FB8FF'], [120, 40, '#7CE0A3'], [286, 34, '#FF7AB6']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="12" height="7" rx="2" fill="${c}" transform="rotate(${i * 37 - 40} ${x} ${y})"/>`).join(''),
  `<ellipse cx="200" cy="116" rx="0" ry="0"/>`);
// sem sequência: dormindo
M.sono = pawn(
  `<path d="M162 118 Q176 128 190 118" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M210 118 Q224 128 238 118" fill="none" stroke="${OL}" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="200" cy="150" rx="8" ry="9" fill="#B5304A" stroke="${OL}" stroke-width="4"/>`,
  `<text x="262" y="70" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="34" fill="#E9E2FF" stroke="${OL}" stroke-width="3" paint-order="stroke">Z</text><text x="292" y="40" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="24" fill="#E9E2FF" stroke="${OL}" stroke-width="3" paint-order="stroke">z</text><text x="314" y="18" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="17" fill="#E9E2FF" stroke="${OL}" stroke-width="2.5" paint-order="stroke">z</text>`);
const sparkles = star(58, 70, 13, '#ffffff') + star(344, 150, 10, '#D9CCFF') + star(40, 260, 9, '#D9CCFF') + star(362, 286, 12, '#ffffff') + star(320, 40, 7, '#ffffff');
for (const k in M) fs.writeFileSync(`mascote_${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 360" width="800" height="720">${defs}${k === 'sono' ? '' : sparkles}${M[k]}</svg>`);
const flame = (a, b, c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="192" height="192"><defs><linearGradient id="f" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<path d="M34 3c2 9-3 14-8 19-5 5-10 11-10 20 0 11 8 19 18 19s16-8 16-18c0-7-3-12-6-15 0 4-2 7-5 8 2-11-1-24-5-33z" fill="url(#f)"/>
<path d="M33 30c1 5-2 8-4 10-2 3-4 5-4 9 0 5 4 8 8 8s8-3 8-8c0-3-1-5-3-7 0 2-1 3-2 4 0-6-1-12-3-16z" fill="${c}"/></svg>`;
fs.writeFileSync('chama.svg', flame('#FF9D2E', '#F0412B', '#FFE07A'));
fs.writeFileSync('chama_apagada.svg', flame('#B9B2D6', '#837AA8', '#E4DFF5'));
console.log('ok');
