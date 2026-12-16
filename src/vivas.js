/* ============================================================
   Peças de coleção vivas e placa dos tabuleiros, como no WhitePawn:
   desenho vetorial por partes, cada peça com o seu jeito de andar,
   e o tabuleiro preso numa placa que gira.
   ============================================================ */
const SKSVG = {}, SKX = { n: 0 };
const skDef = id => WP.skins.find(s => s.id === id);
const skWorn = code => { const id = ((store.get('eq', {}) || {}).sk || {})[code]; return id && wpHas('skins/svg/' + id + '.svg') ? id : ''; };
/* o desenho entra na página com nomes internos próprios, para duas peças iguais não disputarem o mesmo degradê */
function skHtml(id) {
  const t = SKSVG[id] || (SKSVG[id] = new TextDecoder().decode(unb64(WP.a['skins/svg/' + id + '.svg'])).replace(/<\?xml[^>]*>|<title>[\s\S]*?<\/title>/g, '').replace('<svg ', '<svg aria-hidden="true" ')), k = '-k' + (++SKX.n);
  return '<div class="skh"><div class="sktr"><div class="wp-skin">' + t.replace(/\bid="([^"]+)"/g, 'id="$1' + k + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1' + k + ')').replace(/href="#([^"]+)"/g, 'href="#$1' + k + '"') + '</div></div></div>';
}
/* veste ou despe a peça de um tabuleiro conforme o que está em uso */
function skDress(el, code) {
  const id = skWorn(code); if ((el.dataset.sk || '') === id) return;
  if (id) { el.dataset.sk = id; el.innerHTML = skHtml(id); } else { delete el.dataset.sk; el.innerHTML = ''; }
}
const skDressAll = () => $$('.board .pieces>.pc').forEach(el => skDress(el, el.classList[1]));
/* toca o movimento da peça; devolve como parar, ou null se não há o que tocar */
function skPlay(box, id, dx, dy, size, done) {
  const L = (WP.mov || {})[id], tr = box.querySelector('.sktr'), bd = box.querySelector('.wp-skin'); if (!L || !tr || !tr.animate || calmo()) return null;
  tr.style.setProperty('--cell-size', size + 'px'); tr.style.setProperty('--move-x', dx + 'px'); tr.style.setProperty('--move-y', dy + 'px');
  const A = []; for (const t of L) { const h = t.target === 'travel' ? tr : t.target === 'body' ? bd : bd.querySelectorAll(t.selector)[t.index]; if (h) A.push(h.animate(t.keyframes, t.options)); }
  let on = true; const stop = () => { if (!on) return; on = false; for (const a of A) a.cancel(); if (done) done(); };
  Promise.all(A.map(a => a.finished)).then(stop, () => { /* parado antes do fim */ });
  if ((skDef(id) || {}).s) wpSound('sons/pecas/' + id + '.wav', .7);
  return stop;
}
/* a peça da carta se apresenta quando a carta abre, e de novo a cada toque */
function skShowOne(c) { if (c.__x) c.__x(); c.__x = skPlay(c, c.dataset.skshow, 0, 0, c.clientWidth || 130, () => { c.__x = null; }); }
function skShow() { for (const c of $$('[data-skshow]:not([data-ok])')) { c.dataset.ok = 1; setTimeout(() => { if (c.isConnected) skShowOne(c); }, 260); } }
document.addEventListener('click', e => { const w = e.target.closest && e.target.closest('[data-cardwrap]'), c = w && w.querySelector('[data-skshow]'); if (c) skShowOne(c); });

/* ---------- a placa "Vanilla Collection" ---------- */
const PL3 = { x: 1.5, y: 1.9, s: 7, f: .26, b: .5 };
/* o: front (de frente), flat (parada, sem inclinar), top (o que vai em cima no lugar da foto do tabuleiro) */
function placa3d(id, w, o) {
  o = o || {}; const T = WP.tab.find(b => b.id === id); if (!T) return ''; const g = T.r === 'Grail', P = PL3, u = n => 'calc(var(--s)*' + n + ')', Z = P.f + P.b;
  const D = (x, y, ww, h, z, t) => 'left:' + u(x) + ';top:' + u(y) + ';width:' + u(ww) + ';height:' + u(h) + ';transform:translateZ(' + u(z) + ')' + (t ? ' ' + t : ''), [rx, ry, rz] = o.flat ? [0, 0, 0] : o.front ? [12, 0, 0] : [16, 32, 6];
  const side = (c, st, inn) => '<div class="wp-plate3d__side is-' + c + '" style="' + st + '">' + (inn || '') + '</div>';
  return '<div class="wp-plate3d' + (g ? ' is-grail' : '') + (o.flat ? ' is-flat' : '') + '" data-placa="' + [rx, ry, rz] + '" role="img" aria-label="Tabuleiro ' + esc(T.t) + ', ' + T.r + '" style="--s:calc(' + w + '/10);width:' + u(10) + ';height:' + u(10.8) + '"><div class="wp-plate3d__obj" style="transform:rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) rotateZ(' + rz + 'deg)">' +
    '<div class="wp-plate3d__back" style="' + D(-.19, .14, 10.06, 10.86, -.02, 'translateX(' + u(10.06) + ') rotateY(180deg)') + '">' + wpImg('placas/marca.webp', 'wp-plate3d__mark') + '<span class="wp-plate3d__info">' + wpImg('placas/flor.webp') + '<span>VANILLA COLLECTION</span><span>N.º ' + T.n + '</span></span></div>' +
    [.005, .04, .075, .11, .145].map((z, i) => '<div class="wp-plate3d__slice is-under" style="' + D(-.19, .14, 10.06, 10.86, z) + ';--l:' + (2 + i * .6) + '%"></div>').join('') +
    [.17, .195, .22, .245].map((z, i) => '<div class="wp-plate3d__slice" style="' + D(0, 0, 10, 10.8, z) + ';background:color-mix(in srgb,' + T.pl + ' ' + (70 + i * 10) + '%,#000)"></div>').join('') +
    '<div class="wp-plate3d__face" style="' + D(0, 0, 10, 10.8, P.f) + ';background-image:url(' + wpi('placas/face/' + id + '.webp') + ')"><div class="wp-plate3d__glare"></div></div>' +
    '<div class="wp-plate3d__shadow" style="' + D(P.x + .2, P.y + .28, P.s, P.s, P.f + .01) + '"></div><div class="wp-plate3d__halo" style="' + D(P.x - .75, P.y + 5.45, .9, 1.5, P.f + .02) + '"></div>' +
    side('t', D(P.x, P.y, P.s, P.b, P.f, 'rotateX(90deg)')) + side('b', D(P.x, P.y + P.s, P.s, P.b, Z, 'rotateX(-90deg)')) + side('r', D(P.x + P.s, P.y, P.b, P.s, Z, 'rotateY(90deg)')) +
    side('l', D(P.x, P.y, P.b, P.s, P.f, 'rotateY(-90deg)'), '<span class="wp-plate3d__rarity" style="top:' + u(5.55) + ';height:' + u(1.3) + '">' + T.r + '</span>') +
    '<div class="wp-plate3d__top" style="' + D(P.x, P.y, P.s, P.s, Z) + '">' + (o.top || wpImg('tabuleiros/' + id + '.webp')) + '</div></div></div>';
}
/* inclina com o mouse e gira arrastando; ao soltar, volta para a face mais próxima */
(() => {
  let d = null; const FREE = '.wp-plate3d:not(.is-flat)', home = (a, b) => b + Math.round((a - b) / 180) * 180, cfg = p => p.dataset.placa.split(',').map(Number), at = p => p.__r || (p.__r = cfg(p).slice(0, 2)), near = e => e.target.closest && e.target.closest(FREE);
  const put = (p, x, y) => { const c = cfg(p); p.__r = [x, y]; p.firstElementChild.style.transform = 'rotateX(' + x.toFixed(1) + 'deg) rotateY(' + y.toFixed(1) + 'deg) rotateZ(' + c[2] + 'deg)'; p.style.setProperty('--gx', (50 + (y - c[1]) % 360 * .6).toFixed(1) + '%'); };
  const rest = p => { const c = cfg(p), r = at(p); put(p, c[0], home(r[1], c[1])); };
  document.addEventListener('pointerdown', e => { const p = e.button === 0 && near(e); if (p) d = { p, x: e.clientX, y: e.clientY, r: at(p), far: 0 }; });
  document.addEventListener('pointermove', e => {
    if (d) { const dx = e.clientX - d.x, dy = e.clientY - d.y; d.far = Math.max(d.far, Math.abs(dx)); if (d.far > 6) { d.p.classList.add('is-moving'); put(d.p, Math.max(-50, Math.min(60, d.r[0] - dy * .35)), d.r[1] + dx * .6); } return; }
    if (e.pointerType !== 'mouse' || calmo()) return; const p = near(e); if (!p) return;
    const b = p.getBoundingClientRect(), c = cfg(p); put(p, c[0] - ((e.clientY - b.top) / b.height - .5) * 12, home(at(p)[1], c[1]) + ((e.clientX - b.left) / b.width - .5) * 16);
    if (!p.__l) { p.__l = 1; p.addEventListener('pointerleave', () => { if (!d) rest(p); }); }
  });
  const up = () => {
    if (!d) return; const x = d; d = null; x.p.classList.remove('is-moving'); rest(x.p);
    if (x.far > 6) { const no = e => { e.stopPropagation(); e.preventDefault(); }; addEventListener('click', no, { capture: true, once: true }); setTimeout(() => removeEventListener('click', no, true), 60); } // quem girou a placa não quis abrir o item
  };
  document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
})();
