/* ============================================================
   Tabuleiros vivos: liga os efeitos originais do WhitePawn
   (vendor/whitepawn/efeitos/motores.js) aos tabuleiros do app.
   As texturas e os sons são baixados só para o tabuleiro em uso,
   conferidos e guardados no aparelho. Sem rede, fica a imagem parada.
   ============================================================ */
const TVIVO = { base: 'https://raw.githubusercontent.com/justdoctor11/lance-a-lance/main/vendor/whitepawn-efeitos/', all: new Set(), themes: {}, urls: {}, fail: {}, flat: ['clockwork', 'balloon_clown'] };
const FXH = {
  audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); return AC; } catch (e) { return null; } },
  muted: () => !store.get('snd', true) || !store.get('boardamb', true)
};
async function fxFile(u) {
  if (TVIVO.urls[u]) return TVIVO.urls[u];
  const [p, n, h] = FXL[u], k = 'fx:' + p + ':' + h.slice(0, 12); let b = await kv.get(k, null);
  if (!b || b.byteLength !== n) { const r = await fetch(TVIVO.base + p); if (!r.ok) throw new Error('http ' + r.status); b = await r.arrayBuffer(); if (await sha256Hex(b) !== h) throw new Error('integridade'); kv.set(k, b); }
  return TVIVO.urls[u] || (TVIVO.urls[u] = URL.createObjectURL(new Blob([b], { type: /mp3$/.test(p) ? 'audio/mpeg' : 'image/webp' })));
}
/* o tema do tabuleiro, com cada endereço trocado pelo arquivo já guardado */
function fxTheme(id) {
  return TVIVO.themes[id] || (TVIVO.themes[id] = (async () => {
    const T = Object.assign({}, WPFX(id).default), need = new Set();
    const walk = o => { if (typeof o === 'string') { if (FXL[o]) need.add(o); } else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
    walk(T.assets); walk(T.ambient); await Promise.all([...need].map(fxFile));
    const own = u => { const m = /^\/img\/boards\/(\w+)\.webp/.exec(u), k = m && 'tabuleiros/' + m[1] + '.webp'; return k && wpHas(k) ? wpi(k) : u; }; // a foto do tabuleiro já vem no app
    const put = o => typeof o === 'string' ? TVIVO.urls[o] || own(o) : Array.isArray(o) ? o.map(put) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, put(v)])) : o;
    T.assets = put(T.assets); if (T.ambient) T.ambient = put(T.ambient); return T;
  })().catch(e => { delete TVIVO.themes[id]; TVIVO.fail[id] = Date.now(); throw e; }));
}
/* as telas fora de uso ficam guardadas com o tamanho que tinham: só a que está à vista mantém o efeito */
const fxSeen = el => el.isConnected && (!el.checkVisibility || el.checkVisibility());
/* qual efeito cabe neste tabuleiro agora ('' = nenhum) */
function fxWant(B) {
  const id = String(store.get('board', '')).replace(/^wp-/, ''), w = fxSeen(B.el) ? B.el.clientWidth : 0;
  return w >= 170 && String(store.get('board', '')).startsWith('wp-') && WP.tab.some(t => t.id === id) && WPFX.has(id) && store.get('boardfx', true) && !calmo() && !(Date.now() - (TVIVO.fail[id] || 0) < 6e4) ? id : '';
}
function fxWatch(B) { TVIVO.all.add(B); if (window.ResizeObserver) { B.fxRO = new ResizeObserver(() => fxSync(B)); B.fxRO.observe(B.el); } }
function fxAll() { for (const B of TVIVO.all) { fxSync(B); if (B.fx && B.fx.api) { fxStrip(B); fxRide(B); } } }
function fxOff(B) {
  const f = B.fx; if (!f) return; B.fx = null; if (f.api) f.api.dispose(); fxStrip(B); B.el.classList.remove('fxon'); B.L.pieces.style.fontSize = '';
}
async function fxSync(B) {
  if (!B.el.isConnected) { fxOff(B); B.gone = 1; return; }
  const id = fxWant(B); if (B.fx && B.fx.id === id) { fxLayout(B); return; } fxOff(B); if (!id) return;
  const f = B.fx = { id, api: null, riders: new Map(), lit: !TVIVO.flat.includes(id) };
  try {
    const T = await fxTheme(id); if (B.fx !== f) return;
    f.api = WPFX(f.lit ? 'liveBoard' : 'engine').createBoardFx(T, { riders: f.riders, board: () => B.L.pieces, frame: () => B.el, pieceSrc: c => fxArt(B, c).u });
    const [back, ...front] = f.api.layers; B.el.prepend(back); B.el.append(...front); fxLayout(B);
    const ok = await f.api.ready; if (B.fx !== f) return; if (!ok) throw new Error('efeito');
    B.el.classList.add('fxon'); fxRide(B);
  } catch (e) { TVIVO.fail[id] = Date.now(); if (B.fx === f) fxOff(B); }
}
function fxLayout(B) { const f = B.fx; if (!f || !f.api) return; const w = B.el.clientWidth; B.L.pieces.style.fontSize = w / 8 + 'px'; f.api.layout(w, !B.flip); }
/* figura embutida vira endereço curto: a luz muda a cada quadro e o navegador relia a figura inteira */
function fxShort(u) {
  if (!u.startsWith('data:')) return u; const k = u.length + u.slice(-160) + u.slice(0, 160); if (TVIVO.urls[k]) return TVIVO.urls[k];
  const i = u.indexOf(','), h = u.slice(5, i), d = u.slice(i + 1); return TVIVO.urls[k] = URL.createObjectURL(new Blob([/;base64/.test(h) ? unb64(d) : decodeURIComponent(d)], { type: h.split(';')[0] }));
}
/* desenho da peça como está em uso: serve de figura e de molde para a luz */
function fxArt(B, code) {
  const sk = skWorn(code); if (sk) return { u: TVIVO.urls['sk' + sk] || (TVIVO.urls['sk' + sk] = URL.createObjectURL(new Blob([unb64(WP.a['skins/svg/' + sk + '.svg'])], { type: 'image/svg+xml' }))), s: '100% 100%', p: '0% 0%' };
  const t = document.createElement('div'); t.className = 'pc ' + code; t.style.visibility = 'hidden'; B.L.pieces.append(t); const c = getComputedStyle(t), m = c.backgroundImage.match(/^url\("?(.*?)"?\)$/), r = { u: fxShort(m ? m[1].replace(/\\"/g, '"') : ''), s: c.backgroundSize, p: c.backgroundPosition }; t.remove(); return r;
}
/* cada peça ganha uma camada própria, que sobe com a casa e recebe a luz do tabuleiro */
function fxRide(B) {
  const f = B.fx; if (!f || !f.api || !B.el.classList.contains('fxon')) return; const art = {};
  for (const it of B.items) {
    let r = it.el.__fx;
    if (!r || r.parentNode !== it.el) {
      const a = art[it.code] || (art[it.code] = fxArt(B, it.code)), old = [...it.el.childNodes], css = 'url("' + a.u.replace(/"/g, '%22') + '")'; r = document.createElement('div'); let box = r;
      if (f.lit) { r.className = 'fxr wp-lit'; r.innerHTML = ['ao', 'piece', 'balance', 'key', 'tint', 'shade', 'face', 'rim'].map(k => '<div class="wp-lit__' + k + '"></div>').join(''); box = r.children[1]; r.style.setProperty('--wp-lit-mask', css); r.style.setProperty('--fx-s', a.s); r.style.setProperty('--fx-p', a.p); } else r.className = 'fxr';
      if (old.length) box.append(...old); else { box.style.backgroundImage = css; box.style.backgroundSize = a.s; box.style.backgroundPosition = a.p; box.style.backgroundRepeat = 'no-repeat'; }
      it.el.append(r); it.el.__fx = r; it.el.classList.add('fxp');
    }
    f.riders.set(r, FILES[it.idx % 8] + ((it.idx >> 3) + 1));
  }
}
function fxStrip(B) {
  if (B.fx) B.fx.riders.clear();
  for (const el of B.L.pieces.querySelectorAll('.fxp')) { const r = el.__fx, k = r && r.querySelector('.skh'); if (r) { if (k) el.append(k); r.remove(); } el.__fx = null; el.classList.remove('fxp'); }
}
/* conta ao efeito o que aconteceu: lance, captura, roque, xeque ou mate */
function fxPlay(B, was, fen, animate) {
  const f = B.fx; if (!f || !f.api) return; const key = x => String(x || '').split(' ')[0]; if (!was || !animate) { f.api.rest(); return; } if (key(was) === key(fen)) return;
  let m = null; try { m = new Chess(was).moves({ verbose: true }).find(x => key(x.after) === key(fen)); } catch (e) { /* posição montada à mão */ }
  if (!m) { f.api.rest(); return; }
  const g = new Chess(m.after), n = m.color === 'w' ? '1' : '8', k = m.flags.includes('k'), q = m.flags.includes('q'), o = { kind: k || q ? 'castle' : m.captured ? 'capture' : 'move', from: m.from, to: m.to, rook: k ? ['h' + n, 'f' + n] : q ? ['a' + n, 'd' + n] : null, king: null, checker: null, line: [], captured: m.captured ? (m.color === 'w' ? 'b' : 'w') + m.captured : null };
  if (g.inCheck()) {
    o.king = g.findPiece({ type: 'k', color: g.turn() })[0]; const A = g.attackers(o.king, m.color); o.checker = A.length && !A.includes(m.to) ? A[0] : m.to; o.kind = g.isCheckmate() ? 'mate' : 'check';
    const x = s => s.charCodeAt(0) - 97, y = s => +s[1] - 1, dx = x(o.king) - x(o.checker), dy = y(o.king) - y(o.checker);
    if (!dx || !dy || Math.abs(dx) === Math.abs(dy)) for (let i = 1; i < Math.max(Math.abs(dx), Math.abs(dy)); i++) o.line.push(FILES[x(o.checker) + i * Math.sign(dx)] + (y(o.checker) + i * Math.sign(dy) + 1));
  }
  f.api.play(o);
}
/* o navegador só libera o som depois do primeiro toque */
document.addEventListener('pointerdown', () => { if (AC && AC.state === 'suspended' && !FXH.muted()) AC.resume().catch(() => { /* sem áudio */ }); });
window.addEventListener('hashchange', () => { setTimeout(fxAll, 60); setTimeout(fxAll, 700); });
