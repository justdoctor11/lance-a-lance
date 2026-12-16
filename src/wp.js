/* ============================================================
   Visual do WhitePawn (com autorização, ver vendor/whitepawn/LEIA-ME.txt)
   Coleções, loja do Otto, cartas, pacotes, retratos e o treinador
   dos exercícios. `WP`, `wpi` e `wpHas` nascem em app.js.
   ============================================================ */
const wpImg = (p, cls, extra) => '<img src="' + wpi(p) + '" alt="" draggable="false"' + (cls ? ' class="' + cls + '"' : '') + (extra || '') + '>';
const calmo = () => store.get('glass', 'on') === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* uma vez só: quem já usava o app passa para o tabuleiro e as peças do WhitePawn.
   O que estava antes fica guardado e tudo continua disponível em Ajustes */
if (!store.get('wpLook', 0)) { store.set('wpLook', { board: store.get('board', ''), pieces: store.get('pieces', '') }); store.set('board', 'green'); store.set('pieces', 'wp-mallow'); }
/* ---------- ícones da navegação ---------- */
(() => {
  const I = { descobrir: 'bussola', inicio: 'jogar', partidas: 'base', repertorio: 'alvo', treino: 'capelo', treinador: 'chat' };
  for (const a of $$('#rail a[data-v], #bnav a[data-v]')) if (I[a.dataset.v]) a.innerHTML = li(I[a.dataset.v], 20);
  const sp = $('#rail .rsp'); if (sp) sp.insertAdjacentHTML('afterend', '<a href="#loja" data-v="loja" class="rcrown" aria-label="Loja do Otto" data-tip="Loja do Otto">' + li('coroa', 20) + '</a>');
})();

/* ---------- coleções ---------- */
const WPTH = { garfoswp: 'g', cravadaswp: 'c', espetos: 'c', descobertoswp: 'd', mate2: 'm', mate3: 'm', abafado: 'm', matesnome: 'm', degraca: 's', sacrificio: 'x', desvio: 'x', defendapior: 'f', finaispeao: 'ep', torres: 'e', zugzwang: 'e', lancesquietos: 'q', assalto: 'k', semfuga: 'm', siciliana: 'a', francesa: 'a', italiana: 'a', aberturasa: 'a', subpromocao: 'p' };
const wpCols = () => WP.cols.map(c => {
  const th = WPTH[c.id] || '', ch = c.ch.map(x => {
    const items = x.i.map(i => ({ id: i[0], t: i[1], fen: i[2], mv: i[3].split(' '), r: i[4] || 0, u: i[5] || '', first: !!i[6], d: i[7] || '', th })), R = items.map(i => i.r).filter(Boolean);
    return { t: x.t, items, sub: x.d || (R.length ? 'rating ' + Math.min(...R) + ' a ' + Math.max(...R) : '') };
  });
  return { id: c.id, t: c.t, cat: c.cat, d: c.d, th, kind: 'pz', by: 'mono424', wp: 1, cv: ['sol', 1, 'king'], ch, n: ch.reduce((s, x) => s + x.items.length, 0) };
});

/* ---------- cartão do treinador nos exercícios ---------- */
const CCLAY = { turn: 'knight', good: 'knight', wrong: 'shield', hint: 'magnifier', reveal: 'book', solved: 'trophy', done: 'medal', idle: 'chess_clock' };
const coachCard = (tone, t, d) => '<div class="cch" data-tone="' + tone + '">' + wpImg('argila/' + CCLAY[tone] + '.webp', 'cch-i') + '<div class="cch-t"><b>' + t + '</b>' + (d ? '<p>' + d + '</p>' : '') + '</div></div>';
/* tom e texto conforme o momento do exercício */
function coachPz(A, extra) {
  const s = SIDE[A.side];
  if (A.done) return A.saw ? coachCard('reveal', 'Solução', 'Veja como a linha termina e tente o próximo.' + (extra || '')) : A.fail ? coachCard('solved', 'Resolvido', 'Saiu, mas não de primeira.' + (extra || '')) : coachCard('solved', 'Resolvido', 'Limpo: sem dica e sem erro.' + (extra || ''));
  if (A.msg === 'no') return coachCard('wrong', 'Não é esse lance', (A.bad ? '<b>' + esc(A.bad) + '</b> não resolve. ' : '') + 'Tente de novo.');
  if (A.hint) return coachCard('hint', 'Dica', 'Olhe a peça marcada. É ela que joga.');
  if (A.msg === 'ok') return coachCard('good', 'Bom lance', 'Continue. Ainda falta terminar.');
  return coachCard('turn', 'Sua vez', 'Ache o melhor lance das ' + s + '.');
}

/* ---------- retratos que se mexem ---------- */
const WPR = { left: -.06, width: 1.12, bottom: -.08 }, FXC = { orb: '#b77bff', drop: '#6cc4ff', puff: '#f3ebde', wisp: '#ffffff', sparkle: '#fff3b0', z: '#ffffff', heart: '#ff5d7a' }, CONF = ['#ffd34d', '#ff6b6b', '#6bd2ff', '#8ef08a', '#c79bff'], frac = e => e - Math.floor(e);
function porPose(m, t) {
  const B = m.b, tot = B.reduce((s, x) => s + x[1], 0), ms = (t * 1e3 % tot + tot) % tot; let at = 0, k = 0;
  while (k < B.length - 1 && ms >= at + B[k][1]) { at += B[k][1]; k++; }
  const a = B[k], l = B[(k - 1 + B.length) % B.length], c = ms - at, u = Math.min(1, c / 140, (a[1] - c) / 140), w = (p, x = c) => Math.sin(Math.PI * 2 * x / p); let sx = 1, sy = 1, dx = 0, rot = 0;
  if (a[2] === 'breathe') { const v = w(3200, t * 1e3); sy = 1 + .012 * v; sx = 1 - .006 * v; }
  else if (a[2] === 'bounce') { const v = w(380); sy = 1 + .03 * v * u; sx = 1 - .018 * v * u; }
  else if (a[2] === 'shake') { dx = .011 * w(110) * u; rot = .7 * w(110, c + 30) * u; }
  else if (a[2] === 'sob') { const v = w(620); sy = 1 + .02 * v * u; sx = 1 - .012 * v * u; }
  else if (a[2] === 'sway') rot = 2.2 * w(2800, t * 1e3);
  else if (a[2] === 'rock') rot = 2.6 * w(3400, t * 1e3);
  else if (a[2] === 'nod') { const v = w(2600, t * 1e3); rot = 1.4 * v; sy = 1 - .004 * (1 + v); }
  if (a[0] !== l[0] && c < 170) { const v = 1 + .05 * (1 - c / 170) ** 2; sx *= v; sy *= v; }
  return { f: a[0], c, sx, sy, dx, rot, fx: a[3] || [] };
}
function porFx(k, at, c, T) {
  const o = []; at = at || [];
  if (k === 'steam') at.forEach(([x, y], l) => { for (let u = 0; u < 3; u++) { const d = frac((c + u * 200 + l * 90) / 600); o.push({ k: 'puff', x: x + (x < .5 ? -1 : 1) * .07 * d, y: y - .035 * d, r: .02 + .04 * d, a: .9 * (1 - d), q: 0 }); } });
  else if (k === 'tears' || k === 'joy') at.forEach(([x, y], l) => { for (let u = 0; u < 3; u++) { const h = frac((c + u * 230 + l * 115) / 700); o.push({ k: 'drop', x: x + (x < .5 ? -1 : 1) * .11 * h, y: y + (k === 'joy' ? -.06 * h + .16 * h * h : .2 * h * h), r: .017, a: h < .85 ? 1 : (1 - h) / .15, q: 0 }); } });
  else if (k === 'wisp') at.forEach(([x, y], l) => { for (let i = 0; i < 3; i++) { const u = frac((T + i * 800 + l * 400) / 2400); o.push({ k: 'wisp', x: x + .025 * Math.sin(u * 5 + i), y: y - .16 * u, r: .022 + .02 * u, a: .5 * Math.sin(Math.PI * u), q: 0 }); } });
  else if (k === 'sparkle') at.forEach(([x, y], l) => { const v = Math.min(1, Math.max(0, (c - l * 220) / 700)); if (v > 0 && v < 1) o.push({ k: 'sparkle', x, y, r: .05 * Math.sin(Math.PI * v), a: 1, q: 90 * v }); });
  else if (k === 'zzz') at.forEach(([x, y]) => { for (let l = 0; l < 3; l++) { const v = frac((T + l * 700) / 2100); o.push({ k: 'z', x: x + .07 * v, y: y - .14 * v, r: .035 + .03 * v, a: Math.sin(Math.PI * v), q: -12 }); } });
  else if (k === 'hearts') at.forEach(([x, y]) => { for (let l = 0; l < 3; l++) { const v = frac((c + l * 330) / 1e3); o.push({ k: 'heart', x: x + .04 * Math.sin(v * 6 + l * 2), y: y - .16 * v, r: .03 + .012 * v, a: Math.sin(Math.PI * v), q: 0 }); } });
  else if (k === 'orb') { const v = .5 + .5 * Math.sin(Math.PI * 2 * T / 1800); at.forEach(([x, y]) => o.push({ k: 'orb', x, y, r: .09 + .02 * v, a: .35 + .35 * v, q: 0 })); }
  else if (k === 'confetti') for (let i = 0; i < 10; i++) { const a = frac((c + i * 140) / 1400); o.push({ k: 'confetti', x: .12 + .76 * frac(i * .618), y: -.05 + .6 * a, r: .018, a: a < .8 ? 1 : (1 - a) / .2, q: 360 * a * (i % 2 ? 1 : -1), c: CONF[i % 5] }); }
  return o;
}
function porDraw(e, L, S0) {
  for (const n of L) {
    if (n.a <= .01 || n.r <= 0) continue; const r = n.r * S0; e.save(); e.globalAlpha = Math.max(0, Math.min(1, n.a)); e.translate(n.x * S0, n.y * S0); e.rotate(n.q * Math.PI / 180); e.fillStyle = n.c || FXC[n.k]; e.beginPath();
    if (n.k === 'puff' || n.k === 'wisp') { if (n.k === 'wisp') e.filter = 'blur(' + Math.max(.5, r * .35) + 'px)'; e.arc(0, 0, r, 0, 7); e.fill(); }
    else if (n.k === 'orb') { const g = e.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, FXC.orb); g.addColorStop(1, 'rgba(183,123,255,0)'); e.fillStyle = g; e.arc(0, 0, r, 0, 7); e.fill(); }
    else if (n.k === 'drop') { e.moveTo(0, -r * 1.5); e.quadraticCurveTo(r * 1.1, 0, 0, r); e.quadraticCurveTo(-r * 1.1, 0, 0, -r * 1.5); e.fill(); }
    else if (n.k === 'sparkle') { for (let a = 0; a < 8; a++) { const l = a % 2 ? r * .28 : r, c = a * Math.PI / 4; e.lineTo(Math.cos(c) * l, Math.sin(c) * l); } e.closePath(); e.fill(); }
    else if (n.k === 'z') { e.font = '800 ' + Math.round(r * 2) + 'px Inter, system-ui, sans-serif'; e.textAlign = 'center'; e.textBaseline = 'middle'; e.fillText('z', 0, 0); }
    else if (n.k === 'heart') { e.moveTo(0, r * .9); e.bezierCurveTo(-r * 1.4, -r * .1, -r * .6, -r * 1.1, 0, -r * .4); e.bezierCurveTo(r * .6, -r * 1.1, r * 1.4, -r * .1, 0, r * .9); e.fill(); }
    else if (n.k === 'confetti') e.fillRect(-r * .6, -r, r * 1.2, r * 2);
    e.restore();
  }
}
/* pequeno: imagem parada. A partir de 56 px: três quadros, movimento e efeitos */
function wpPortrait(slug, s) {
  const m = WP.por.find(x => x.id === slug); if (!m) return '';
  const box = typeof s === 'number' ? 'width:' + s + 'px;height:' + s + 'px;' : 'width:100%;height:100%;';
  if (typeof s === 'number' && s < 56) return '<span class="av wpl" style="' + box + '">' + wpImg('retratos/' + slug + '-still.webp') + '</span>';
  return '<span class="av wpl live" data-wpl="' + slug + '" style="' + box + 'background:radial-gradient(circle at 49% 43%,' + m.c[0] + ' 0%,' + m.c[1] + ' 58%,' + m.c[2] + ' 100%)" aria-hidden="true"><span class="wpl-m">' + ['rest', 'a1', 'a2'].map((f, i) => wpImg('retratos/' + slug + '-' + f + '.webp', '', i ? ' style="opacity:0"' : '')).join('') + '</span><canvas></canvas></span>';
}
let WPL = [], WPLR = 0;
function wplTick() {
  WPLR = 0; if (document.hidden) return; const now = performance.now() / 1e3;
  for (const el of WPL) {
    if (!el.isConnected) continue; const m = el.__m || (el.__m = WP.por.find(x => x.id === el.dataset.wpl)), at = now + (el.__o || (el.__o = Math.random() * 30)), p = porPose(m, at), b = el.firstChild, c = el.lastChild;
    if (el.__f !== p.f) { el.__f = p.f; [...b.children].forEach((x, i) => { x.style.opacity = i === p.f ? 1 : 0; }); }
    b.style.transform = 'translate3d(' + (p.dx / WPR.width * 100).toFixed(3) + '%,0,0) rotate(' + p.rot.toFixed(3) + 'deg) scale(' + p.sx.toFixed(4) + ',' + p.sy.toFixed(4) + ')';
    const w = Math.round((el.__w || (el.__w = el.clientWidth)) * Math.min(2, devicePixelRatio || 1)); if (!w) { el.__w = 0; continue; } if (c.width !== w) c.width = c.height = w;
    const g = c.getContext('2d'); g.clearRect(0, 0, w, w); for (const k of p.fx) porDraw(g, porFx(k, m.fx[k], p.c, at * 1e3), w);
  }
  if (WPL.some(x => x.isConnected)) WPLR = requestAnimationFrame(wplTick);
}
/* chamada depois de desenhar telas: anima os retratos e pinta as cartas novas */
function wpLive() { paintCards(); if (calmo()) return; WPL = $$('[data-wpl]'); if (WPL.length && !WPLR) WPLR = requestAnimationFrame(wplTick); }
setInterval(() => { if (!document.hidden) wpLive(); }, 900);

/* ---------- cartas das peças ---------- */
const WPRAR = [['Street', '#4b69ff', 7992], ['Fresh', '#8847ff', 1598], ['Hype', '#e0567f', 320], ['Heat', '#eb4b4b', 64], ['Grail', '#e4ae39', 26]];
const PNM = { p: 'Peão', n: 'Cavalo', b: 'Bispo', r: 'Torre', q: 'Dama', k: 'Rei' }, wppieceName = c => PNM[c[1]] + ' ' + (c[0] === 'w' ? (c[1] === 'q' || c[1] === 'r' ? 'branca' : 'branco') : c[1] === 'q' || c[1] === 'r' ? 'preta' : 'preto');
const CARDIM = {};
const cardPic = r => CARDIM[r] || (CARDIM[r] = (async () => { const i = new Image(); i.src = wpi('cartas/' + r.toLowerCase() + '.webp'); await i.decode(); return i; })());
async function drawCard(cv, sk, words) {
  const x = WP.skins.find(s => s.id === sk); if (!x) return; const col = (WPRAR.find(r => r[0] === x.r) || WPRAR[0])[1], [R, G, B] = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)), pic = await cardPic(x.r), t = cv.width, r = cv.height, e = cv.getContext('2d');
  e.clearRect(0, 0, t, r); e.drawImage(pic, 0, 0, t, r);
  const a = .0344 * t, l = .0322 * r, c = .9301 * t, u = .7335 * r, d = l + u * .5, h = l + u, f = a + c / 2, P = (p, q) => [f + p * c * .62 / (1 + q), d + (h - d) * 1.1 / (1 + q)];
  e.save(); e.beginPath(); e.roundRect(a, l, c, u, .044 * t); e.clip(); const m = .42;
  for (let i = -14; i <= 14; i++) for (let j = 0; j <= 26; j++) {
    const T = (i + j % 2 * .5) * m, _ = j * m / 2 - .1; if (_ < -.3) continue;
    const v = 1 / (1 + Math.max(_, 0) * .9), z = v * v * Math.max(0, 1 - Math.abs(T) * .34); if (z < .02) continue;
    e.beginPath(); e.moveTo(...P(T, _ + m / 2)); e.lineTo(...P(T + m / 2, _)); e.lineTo(...P(T, _ - m / 2)); e.lineTo(...P(T - m / 2, _)); e.closePath(); e.fillStyle = (i + j) % 2 === 0 ? 'rgba(255,255,255,' + .028 * z + ')' : 'rgba(0,0,0,' + .13 * z + ')'; e.fill(); e.strokeStyle = 'rgba(' + R + ',' + G + ',' + B + ',' + .2 * z + ')'; e.lineWidth = Math.max(.5, t * .0011); e.stroke();
  }
  e.translate(f, .585 * r); e.scale(c * .19, u * .018); const g = e.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g; e.fillRect(-1, -1, 2, 2); e.restore();
  if (!words) return; try { await document.fonts.ready; } catch (_) { /* segue com a fonte do sistema */ }
  const mix = v => Math.round(v * .62 + 255 * .38), soft = 'rgb(' + mix(R) + ',' + mix(G) + ',' + mix(B) + ')', say = (s, X, Y, sp, k) => { const o = [...s.toUpperCase()], w = o.map(q => e.measureText(q).width); let L = X - (w.reduce((p, q) => p + q, 0) + sp * (o.length - 1)) * k; o.forEach((q, i) => { e.fillText(q, L, Y); L += w[i] + sp; }); }, ft = s => '500 ' + s + 'px Inter, system-ui, sans-serif';
  e.textBaseline = 'middle'; const y = .0245 * t, my = .0562 * r, set = WP.skins.filter(s => !s.h === !x.h); e.font = ft(y); e.fillStyle = 'rgba(241,238,246,.62)'; say(wppieceName(x.c), .0724 * t, my, y * .2, 0); e.fillStyle = soft; say(String(set.indexOf(x) + 1).padStart(2, '0') + '/' + set.length, .9265 * t, my, y * .14, 1);
  const C = .49945 * t, $y = .88055 * r; let D = .046 * t; e.font = ft(D); const tw = [...x.t.toUpperCase()].reduce((s, q) => s + e.measureText(q).width + D * .2, 0); if (tw > .84 * t) { D *= .84 * t / tw; e.font = ft(D); } e.fillStyle = '#f1eef6'; say(x.t, C, $y - .022 * t, D * .2, .5); e.font = ft(.029 * t); e.fillStyle = soft; say(x.r, C, $y + .0305 * t, .029 * t * .26, .5);
}
const cardHtml = (sk, words) => { const x = WP.skins.find(s => s.id === sk), im = wpImg('skins/' + sk + '.webp'); return '<div class="wp-card" data-cardwrap style="--rarity:' + (WPRAR.find(r => r[0] === x.r) || WPRAR[0])[1] + ';aspect-ratio:.69066" role="img" aria-label="' + esc(x.t) + ', ' + x.r + '"><div class="wp-card__tilt"><canvas class="wp-card__art" data-card="' + sk + '" data-words="' + (words ? 1 : '') + '" width="' + (words ? 756 : 264) + '" height="' + (words ? 1095 : 382) + '"></canvas><div class="wp-card__mirror" style="left:27%;width:46%;top:55.323%"><div class="wp-card__flip">' + im + '</div></div><div class="wp-card__figure" style="left:27%;width:46%;top:29.907%"><div class="wp-card__travel">' + im + '</div></div><div class="wp-card__pane" style="left:3.44%;top:3.22%;right:3.55%;bottom:23.43%"></div></div></div>'; };
function paintCards() { for (const c of $$('canvas[data-card]:not([data-ok])')) { c.dataset.ok = 1; drawCard(c, c.dataset.card, !!c.dataset.words).catch(() => { delete c.dataset.ok; }); } }
/* a carta inclina com o mouse */
document.addEventListener('pointermove', e => { const w = e.pointerType !== 'touch' && e.target.closest && e.target.closest('[data-cardwrap]'); if (!w || calmo()) return; const b = w.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; w.style.setProperty('--ry', x * 16 + 'deg'); w.style.setProperty('--rx', -y * 12 + 'deg'); w.style.setProperty('--shift-x', x.toFixed(3)); w.style.setProperty('--shift-y', y.toFixed(3)); w.dataset.lit = ''; if (!w.__l) { w.__l = 1; w.addEventListener('pointerleave', () => { for (const k of ['--ry', '--rx', '--shift-x', '--shift-y']) w.style.removeProperty(k); delete w.dataset.lit; }); } });

/* ---------- sons da loja e dos pacotes ---------- */
const WPSB = {}; let WPSN = [];
async function wpSound(p, vol) {
  if (!store.get('snd', true) || !wpHas(p)) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const b = WPSB[p] || (WPSB[p] = await AC.decodeAudioData(unb64(WP.a[p]).buffer)), s = AC.createBufferSource(), g = AC.createGain(); g.gain.value = vol || .8; s.buffer = b; s.connect(g); g.connect(AC.destination); s.start(); WPSN.push(s); s.onended = () => { WPSN = WPSN.filter(x => x !== s); }; } catch (e) { /* sem áudio */ }
}
const wpHush = () => { for (const s of WPSN) try { s.stop(); } catch (e) { /* já parou */ } WPSN = []; };

/* ---------- itens da loja ---------- */
const WPP = { s: { Street: 150, Fresh: 350, Hype: 750, Heat: 1600, Grail: 3500 }, r: { Street: 400, Fresh: 700, Hype: 1100, Heat: 1600, Grail: 2500 } };
for (const s of WP.skins) SHOP.push({ id: 's-' + s.id, k: 's', t: s.t, d: s.d, r: s.r, p0: WPP.s[s.r], sk: s.id, c: s.c, road: s.h || '' });
for (const b of WP.tab) SHOP.push({ id: 'b-wp-' + b.id, k: 'b', b: 'wp-' + b.id, t: b.t, d: b.d, r: b.r, p0: b.p, c: [b.l, b.e], wp: b.id });
for (const p of WP.por) SHOP.push({ id: 'r-wp-' + p.id, k: 'r', w: p.id, t: p.t, d: p.d, r: p.r, p0: p.p || WPP.r[p.r] });
const isWp = x => x.k === 's' || !!x.wp || !!x.w;
const KGOLD = x => x.r === 'Grail' ? ' is-gold' : '';
/* prêmios da jornada: uma peça por capítulo vencido */
const ROADH = ['woody', 'spark', 'echo', 'frost', 'nyx', 'sage'];
function roadGrant(say) {
  const n = jrGet().n || 0, inv = store.get('inv', []), got = []; ROADH.forEach((h, i) => { if (n >= (i + 1) * 24) got.push(h); });
  const add = SHOP.filter(x => x.road && got.includes(x.road) && !inv.includes(x.id)); if (!add.length) return; for (const x of add) inv.push(x.id); store.set('inv', inv); cloudPrefsPush(); if (say) setTimeout(() => itemReveal(add[0], 'Prêmio da jornada'), 1500);
}
setTimeout(() => roadGrant(false), 0);

/* arte de um item, em qualquer tamanho */
function wpArt(x, s) {
  if (x.k === 's') return wpImg('skins/' + x.sk + '.webp', 'wpsk', ' width="' + s + '" height="' + s + '"');
  if (x.wp) return wpImg('placas/' + x.wp + '.webp', '', ' height="' + s + '" style="width:auto"');
  return wpPortrait(x.w, s);
}

/* ============================================================
   Loja do Otto
   ============================================================ */
const OTTO = {
  hello: ['Chegou coisa nova. Encosta no balcão!', 'Oi de novo! Guardei o melhor para você.', 'Bem na hora. Acabei de arrumar a prateleira.'],
  pouch: ['Esse saquinho é seu. Um por dia, é só tocar.'], deal: ['Viu a oferta? {n}, só até a meia-noite.'],
  sell: ['Quer vender? Eu pago 40% do preço.'], pack: ['Rasga com vontade. Eu fico olhando.'], box: ['Cuidado com a tampa. O bom está lá dentro.'],
  bought: ['Bela escolha. Cuida bem!', 'Vendido! Combina com você.', 'Ah, essa eu ia sentir falta.'], sold: ['Negócio fechado. Moedas no seu bolso.', 'Vai achar outro dono rapidinho.'],
  gift: ['Para o seu cofrinho!', 'Volta amanhã que tem mais.'], tap: ['Ei, isso faz cócegas.', 'Moeda aqui só se ganha jogando.', 'Eu também já fui peão.', 'Não encosta no vidro, por favor.', 'Já fez o exercício do dia?', 'Sem pressa. A loja não fecha.', 'O Sage passou aqui ontem. Não comprou nada.']
};
const pickOf = L => L[Math.floor(Math.random() * L.length)];
let KS = { tab: 'buy', line: '', pose: 'wave', hop: 0, t: 0, t2: 0, bal: null, fresh: true }, SHT = 0, SHOPDR = null;
const shopEl = () => SHOPDR ? SHOPDR.querySelector('.kshost') : $('#ljMain');
const shopWeek = () => dayKey(weekStart());
const shopFresh = () => store.get('shopSeen', '') !== shopWeek();
function shopStock() {
  const inv = store.get('inv', []), wk = k => { const r = seeded('otto' + k + shopWeek()); return SHOP.filter(x => isWp(x) && !x.road && x.k === k).map(x => [x, r()]).sort((a, b) => a[1] - b[1]).map(x => x[0]); }, S1 = wk('s'), B = wk('b'), R = wk('r');
  const rare = S1.find(x => x.r === 'Grail' || x.r === 'Heat'), dr = seeded('ottodia' + dayKey(new Date())), pool = S1.concat(B, R).filter(x => x !== rare && x.p0 <= 3500), deal = pool[Math.floor(dr() * pool.length)], f = L => L.filter(x => x !== deal && x !== rare);
  return { deal, rare, skins: f(S1).slice(0, 4), boards: f(B).slice(0, 2), por: f(R).slice(0, 3), id: SHOP.filter(x => (x.k === 'f' || x.k === 'h') && x.p0 && !inv.includes(x.id)).concat(SHOP.filter(x => (x.k === 'f' || x.k === 'h') && x.p0 && inv.includes(x.id))) };
}
const price = (x, D) => D && D.id === x.id ? Math.round(x.p0 / 2 / 5) * 5 : x.p0;
const sellFor = x => Math.max(5, Math.round(x.p0 * .4 / 5) * 5);
const pouchOk = () => store.get('pouch', '') !== dayKey(new Date());
const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':'); };
const toMid = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d - Date.now(); };
const toWeek = () => { const e = weekStart(); e.setDate(e.getDate() + 7); const h = Math.max(1, Math.round((e - Date.now()) / 36e5)); return h >= 24 ? Math.floor(h / 24) + 'd ' + h % 24 + 'h' : h + 'h'; };
const kcoin = s => wpImg('loja/moeda.svg', 'kcoin', ' width="' + (s || 18) + '" height="' + (s || 18) + '"');
const rcOf = x => 'style="--r:' + (RC[x.r] || '#f6b947') + '"';

/* no computador a loja abre como gaveta por cima da tela; no celular é uma tela cheia */
function shopOpen() {
  if (SHOPDR) return; const d = document.createElement('div'); d.className = 'ksov'; d.innerHTML = '<div class="kssc" data-kclose></div><div class="wp-kshop-drawer kshost" data-state="open" role="dialog" aria-modal="true" aria-label="Loja do Otto"></div>'; document.body.appendChild(d); SHOPDR = d; KS.fresh = true; renderLoja();
}
function shopClose() { if (!SHOPDR) { goBack(); return; } const d = SHOPDR; SHOPDR = null; clearInterval(SHT); d.classList.add('out'); d.querySelector('.kshost').dataset.state = 'closed'; setTimeout(() => d.remove(), calmo() ? 0 : 220); refreshShell(); }
addEventListener('hashchange', () => { if (SHOPDR) { const d = SHOPDR; SHOPDR = null; clearInterval(SHT); d.remove(); } });
function ottoSay(pose, line) { KS.pose = pose; KS.line = line; KS.hop ^= 1; const el = shopEl(); if (!el) return; const b = el.querySelector('.wp-kshop__bubble'); if (!b) return; $$('.wp-kshop__otto-img', el).forEach(i => i.classList.toggle('is-on', i.dataset.p === pose)); el.querySelector('.wp-kshop__otto-hop').dataset.hop = KS.hop; const n = b.cloneNode(false); n.innerHTML = '<b>Otto</b>' + esc(line); b.replaceWith(n); }
function kdeco(x, big) { return x.wp ? '<span class="wp-kshop__plate" style="width:' + (big || 112) + 'px">' + wpImg('placas/' + x.wp + '.webp') + '</span>' : x.k === 'r' && x.w ? '<div class="wp-kshop__frame wp-kshop__frame--big">' + wpPortrait(x.w, big ? big : 116) + '</div>' : x.k === 's' ? '<div style="width:' + (big || 112) + 'px">' + cardHtml(x.sk, (big || 0) > 130) + '</div>' : itemArt(x, big || 96); }
function renderLoja() {
  const el = shopEl(), K = shopStock(), inv = store.get('inv', []), D = K.deal, own = x => inv.includes(x.id), bal = coins(), pouch = pouchOk(); if (!el) return; store.set('shopSeen', shopWeek());
  const sc = el.querySelector('.wp-kshop__scroll'), y = sc ? sc.scrollTop : 0;
  if (KS.fresh) { KS.fresh = false; KS.tab = 'buy'; KS.pose = 'wave'; KS.line = pickOf(OTTO.hello); clearTimeout(KS.t); KS.t = setTimeout(() => { if (shopEl() && shopEl().isConnected && KS.tab === 'buy') ottoSay(pouchOk() ? 'gift' : 'deal', pouchOk() ? OTTO.pouch[0] : OTTO.deal[0].replace('{n}', D.t)); }, 6000); }
  const st = x => own(x) ? (isEq(x) ? 'Em uso' : 'É seu') : kcoin(16) + price(x, D).toLocaleString('pt-BR');
  const tag = (x, c, a) => '<span class="wp-kshop__tag' + (c ? ' is-compact' : '') + (own(x) ? ' is-owned' : '') + '" style="--r:' + RC[x.r] + ';--a:' + a + 'deg;animation-delay:' + (a * .3) + 's"><i class="wp-kshop__tag-dot"></i><span class="wp-kshop__tag-name">' + esc(x.t) + '</span><span class="wp-kshop__tag-price">' + st(x) + '</span></span>';
  const shelf = (L, art, c) => '<div class="wp-kshop__shelf" style="--n:' + L.length + '"><div class="wp-kshop__shelf-items">' + L.map(x => '<button type="button" class="wp-kshop__slot" data-item="' + x.id + '" aria-label="' + esc(x.t) + '">' + art(x) + '</button>').join('') + '</div>' + wpImg('loja/shelf.webp', 'wp-kshop__plank') + '<div class="wp-kshop__shelf-tags">' + L.map((x, i) => '<button type="button" class="wp-kshop__hang" data-item="' + x.id + '" tabindex="-1">' + tag(x, c, [-4, 3, -2.5, 4][i % 4]) + '</button>').join('') + '</div></div>';
  let h = '<div class="wp-kshop"><div class="wp-kshop__scroll"><div class="wp-kshop__stall">' + wpImg('loja/stall_backdrop.webp', 'wp-kshop__backdrop') + '<button type="button" class="wp-kshop__otto" data-otto aria-label="Otto"><span class="wp-kshop__otto-hop" data-hop="' + KS.hop + '"><span class="wp-kshop__otto-breath">' + ['wave', 'gift', 'deal', 'appraise', 'happy', 'shrug'].map(p => wpImg('loja/otto_' + p + '.webp', 'wp-kshop__otto-img' + (KS.pose === p ? ' is-on' : ''), ' data-p="' + p + '"')).join('') + '</span></span></button>' + wpImg('loja/stall_counter.webp', 'wp-kshop__counter') + '<div class="wp-kshop__stall-fade"></div><div class="wp-kshop__bubble" role="status"><b>Otto</b>' + esc(KS.line) + '</div>' +
    (pouch ? '<button type="button" class="wp-kshop__pouch" data-pouch aria-label="Pegar 25 moedas"><span class="wp-kshop__pouch-chip">' + kcoin(14) + '+25</span>' + wpImg('loja/pouch.webp') + '</button>' : '<span class="wp-kshop__nextpouch">Amanhã tem mais</span>') + '<div class="wp-kshop__top"><button type="button" class="wp-kshop__close" data-kclose aria-label="Fechar">' + li('x', 18) + '</button><button type="button" class="wp-kshop__bal" data-coinhow aria-label="Como ganhar moedas">' + kcoin(26) + '<span id="kbal">' + (KS.bal != null ? KS.bal : bal).toLocaleString('pt-BR') + '</span></button></div></div>' +
    '<div class="wp-kshop__hero"><h2>Loja do Otto</h2><p>Estoque novo em <b>' + toWeek() + '</b></p></div><div class="wp-kshop__seg" role="tablist">' + [['buy', 'Comprar'], ['sell', 'Vender']].map(([k, t]) => '<button type="button" role="tab" data-sht="' + k + '" aria-selected="' + (KS.tab === k) + '"' + (KS.tab === k ? ' class="on"' : '') + '>' + t + '</button>').join('') + '</div>';
  if (KS.tab === 'sell') { const L = inv.map(id => SHOP.find(x => x.id === id)).filter(x => x && x.p0 && !x.road); h += L.length ? '<div class="wp-kshop__list">' + L.map(x => '<button type="button" class="wp-kshop__row" data-sell="' + x.id + '" ' + rcOf(x) + '><span class="wp-kshop__row-thumb">' + itemArt(x, 42) + '</span><span class="krow-t"><b>' + esc(x.t) + '</b><span><i style="color:' + RC[x.r] + '">' + x.r + '</i> · ' + ITEMK[x.k] + '</span></span><span class="wp-kshop__pay">' + kcoin(16) + sellFor(x) + '</span></button>').join('') + '</div><p class="wp-kshop__foot">O Otto paga 40% do preço de tabela.</p>' : '<div class="wp-kshop__empty">Nada para vender ainda.<br>O que você comprar ou tirar de pacotes aparece aqui.</div>'; }
  else h += '<div class="wp-kshop__deal" ' + rcOf(D) + '><button type="button" class="wp-kshop__deal-row" data-item="' + D.id + '"><span class="wp-kshop__deal-art"><span class="wp-kshop__sale">−50%</span><span class="wp-kshop__float" style="display:block">' + kdeco(D) + '</span></span><span class="kdeal-t"><span class="wp-kshop__kicker">Oferta do dia</span><span class="wp-kshop__name" style="display:block">' + esc(D.t) + '</span><span class="wp-kshop__kind"><b style="color:' + RC[D.r] + '">' + D.r + '</b> ' + ITEMK[D.k] + '</span><span class="kdeal-p"><s class="wp-kshop__was">' + D.p0.toLocaleString('pt-BR') + '</s><span class="wp-kshop__now">' + kcoin(22) + price(D, D).toLocaleString('pt-BR') + '</span></span><span class="wp-kshop__clock">' + li('relogio', 14) + '<span id="dealT">' + hms(toMid()) + '</span></span></span></button>' + (own(D) ? '<div class="wp-kshop__owned-bar">Já é seu</div>' : '<button type="button" class="wp-kshop__primary" style="margin-top:14px" data-item="' + D.id + '">Comprar por ' + kcoin(20) + price(D, D).toLocaleString('pt-BR') + '</button>') + '</div>' +
    (K.rare ? '<button type="button" class="wp-kshop__feat" data-item="' + K.rare.id + '"><span class="wp-kshop__rays"></span><div><span class="wp-kshop__kicker wp-kshop__kicker--gold">Achado raro</span><span class="wp-kshop__name" style="display:block">' + esc(K.rare.t) + '</span><span class="wp-kshop__kind"><b style="color:' + RC[K.rare.r] + '">' + K.rare.r + '</b> ' + wppieceName(K.rare.c).toLowerCase() + '</span><span class="wp-kshop__pk-price">' + st(K.rare) + '</span></div><span class="wp-kshop__feat-art">' + cardHtml(K.rare.sk) + '</span></button>' : '') +
    '<div class="wp-kshop__sec"><h3>Pacotes</h3><span>' + (store.get('packs', 0) ? plN(store.get('packs', 0), 'seu para abrir', 'seus para abrir') : '') + '</span></div><div class="wp-kshop__packs"><button type="button" class="wp-kshop__pk wp-kshop__pk--skin" style="--pk:#8847ff" data-kpack="s"><span class="wp-kshop__pk-art">' + wpImg('pacotes/fechado.webp', 'wp-kshop__pk-pack') + '</span><span class="wp-kshop__pk-name">Pacote da Meia-noite</span><span class="wp-kshop__pk-line">Uma peça surpresa</span><span class="wp-kshop__pk-price">' + (store.get('packs', 0) ? 'Abrir o seu' : kcoin(18) + '300') + '</span></button><button type="button" class="wp-kshop__pk wp-kshop__pk--box" data-kpack="b"><span class="wp-kshop__pk-art">' + wpImg('pacotes/caixa.webp', 'wp-kshop__pk-box') + '</span><span class="wp-kshop__pk-name">Caixa de Tabuleiro</span><span class="wp-kshop__pk-line">Um tabuleiro surpresa</span><span class="wp-kshop__pk-price">' + kcoin(18) + '600</span></button></div>' +
    '<div class="wp-kshop__sec"><h3>Peças na prateleira</h3><span>' + toWeek() + '</span></div>' + [K.skins.slice(0, 2), K.skins.slice(2, 4)].filter(L => L.length).map(L => shelf(L, x => '<span class="wp-kshop__stand">' + wpImg('skins/' + x.sk + '.webp', 'kfig') + '</span>')).join('') +
    '<div class="wp-kshop__sec"><h3>Tabuleiros da semana</h3><span>' + toWeek() + '</span></div><div class="wp-kshop__easels is-many">' + K.boards.map(x => '<button type="button" class="wp-kshop__easel-cell has-plate" style="--pw:min(188px,calc(50vw - 30px));--r:' + RC[x.r] + '" data-item="' + x.id + '"><span class="wp-kshop__plate is-fill">' + wpImg('placas/' + x.wp + '.webp') + '</span><span class="wp-kshop__easel-name">' + esc(x.t) + '</span><span class="wp-kshop__kind"><b style="color:' + RC[x.r] + '">' + x.r + '</b></span><span class="wp-kshop__chip' + (own(x) ? ' is-owned' : '') + '">' + st(x) + '</span></button>').join('') + '</div>' +
    '<div class="wp-kshop__sec"><h3>Retratos vivos</h3><span>' + toWeek() + '</span></div><p class="wp-kshop__sub">Para o seu avatar no app.</p>' + shelf(K.por, x => '<span class="wp-kshop__frame">' + wpPortrait(x.w, 84) + '</span>', 1) +
    '<div class="wp-kshop__sec"><h3>Para a carteirinha</h3><span></span></div><div class="wp-kshop__list">' + K.id.map(x => '<button type="button" class="wp-kshop__row" data-item="' + x.id + '" ' + rcOf(x) + '><span class="wp-kshop__row-thumb">' + itemArt(x, 42) + '</span><span class="krow-t"><b>' + esc(x.t) + '</b><span>' + ITEMK[x.k] + '</span></span><span class="wp-kshop__pay">' + st(x) + '</span></button>').join('') + '</div>';
  el.innerHTML = h + '<p class="wp-kshop__foot">As moedas só se ganham treinando. Não há compra com dinheiro.</p></div></div>';
  if (y) el.querySelector('.wp-kshop__scroll').scrollTop = y; wpLive();
  clearInterval(SHT); SHT = setInterval(() => { const t = $('#dealT'); if (!shopEl() || !shopEl().isConnected || (!SHOPDR && S.view !== 'loja')) { clearInterval(SHT); return; } if (t) t.textContent = hms(toMid()); }, 1000);
}
/* conta o saldo subindo ou descendo */
function kbalTo(from) {
  const to = coins(), t0 = performance.now(), el = () => $('#kbal'); if (calmo() || !el()) { KS.bal = null; if (el()) el().textContent = to.toLocaleString('pt-BR'); return; }
  const go = () => { const k = Math.min(1, (performance.now() - t0) / 700), v = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); KS.bal = k < 1 ? v : null; if (el()) el().textContent = v.toLocaleString('pt-BR'); if (k < 1) requestAnimationFrame(go); }; go();
}
function coinFly(from) {
  const box = shopEl() && shopEl().querySelector('.wp-kshop'), to = box && box.querySelector('.wp-kshop__bal'); if (!box || !from || !to || calmo()) return;
  const b = box.getBoundingClientRect(), a = from.getBoundingClientRect(), z = to.getBoundingClientRect(), x0 = a.left - b.left + a.width / 2 - 11, y0 = a.top - b.top + a.height / 2 - 11, x1 = z.left - b.left + 10, y1 = z.top - b.top + 8;
  for (let i = 0; i < 6; i++) { const c = document.createElement('img'); c.src = wpi('loja/moeda.svg'); c.className = 'wp-kshop__flycoin'; box.appendChild(c); const sx = (Math.random() - .5) * 70; c.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.6)', opacity: 0 }, { transform: 'translate(' + (x0 + sx) + 'px,' + (y0 - 50 - Math.random() * 30) + 'px) scale(1.1)', opacity: 1, offset: .35 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.8)', opacity: 1 }], { duration: 760, delay: i * 70, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'both' }).onfinish = () => c.remove(); }
}
/* folha de um item: ver, comprar, usar */
function kSheet(html, r, cls) { const b = shopEl() && shopEl().querySelector('.wp-kshop'); if (!b) return null; kSheetClose(); const d = document.createElement('div'); d.className = 'wp-kshop__sheet'; d.innerHTML = '<div class="wp-kshop__sheet-body ' + (cls || '') + '" style="--r:' + r + '"><span class="wp-kshop__grab"></span>' + html + '</div>'; b.appendChild(d); wpLive(); return d; }
function kSheetClose() { const d = $('.wp-kshop__sheet'); if (d) d.remove(); }
function itemSheet(x, just) {
  const own = store.get('inv', []).includes(x.id), p = price(x, shopStock().deal), have = coins(), eq = isEq(x), rain = just && !calmo() ? '<div class="wp-kshop__rain">' + Array.from({ length: 14 }, (_, i) => '<img src="' + wpi('loja/moeda.svg') + '" alt="" style="left:' + (4 + i * 6.8) + '%;animation-delay:' + (i * 137 % 600) + 'ms">').join('') + '</div>' : '';
  kSheet('<div class="wp-kshop__stage' + (just ? ' has-otto' : '') + '"><div class="wp-kshop__stage-item">' + kdeco(x, x.k === 's' ? 160 : x.wp ? 200 : 124) + '</div>' + (just ? wpImg('loja/otto_happy.webp', 'wp-kshop__stage-otto') : '') + rain + '</div><div class="kgap"><span class="wp-kshop__kicker">' + (x.road ? 'Prêmio da jornada' : x.r) + '</span><div class="wp-kshop__sheet-name">' + esc(x.t) + '</div><span class="wp-kshop__kind">' + (x.k === 's' ? wppieceName(x.c) : cap(ITEMK[x.k])) + '</span>' + (x.d ? '<p class="kdesc">' + esc(x.d) + '</p>' : '') + '</div>' +
    (own ? '<button type="button" class="wp-kshop__equip" data-kequip="' + x.id + '" role="switch" aria-checked="' + eq + '"><span style="flex:1;text-align:left">' + (eq ? 'Em uso' : 'Usar agora') + '</span><span class="wp-kshop__switch' + (eq ? ' is-on' : '') + '"><span></span></span></button>' : have >= p ? '<button type="button" class="wp-kshop__primary" data-buyok="' + x.id + '">Comprar por ' + kcoin(20) + p.toLocaleString('pt-BR') + '</button>' : '<button type="button" class="wp-kshop__primary" data-go="jornada">Faltam ' + kcoin(20) + (p - have).toLocaleString('pt-BR') + '. Ganhar na jornada</button>') + '<button type="button" class="wp-kshop__secondary" data-ksheetx>' + (own ? 'Pronto' : 'Agora não') + '</button>', RC[x.r] || '#f6b947', 'kitem');
}
function isEq(x) { return x.k === 'b' ? store.get('board', 'green') === x.b : x.k === 's' ? (EQ().sk || {})[x.c] === x.sk : EQ()[x.k] === x.id; }
function equip(id) {
  const x = SHOP.find(y => y.id === id); if (!x) return;
  if (x.k === 'b') store.set('board', isEq(x) ? 'green' : x.b); else { const e = EQ(); if (x.k === 's') { const on = isEq(x); e.sk = Object.assign({}, e.sk); if (on) delete e.sk[x.c]; else e.sk[x.c] = x.sk; } else if (e[x.k] === id) delete e[x.k]; else e[x.k] = id; store.set('eq', e); }
  applyPrefs(); cloudPrefsPush(); haptic('ok'); paintMe(); const y = scrollY; refreshShell(); scrollTo(0, y);
}
/* quando um item sai do inventário, deixa de estar em uso */
function unequip(x) { if (!isEq(x)) return; if (x.k === 'b') store.set('board', 'green'); else { const e = EQ(); if (x.k === 's') delete e.sk[x.c]; else delete e[x.k]; store.set('eq', e); } applyPrefs(); paintMe(); }

/* ============================================================
   Pacote e caixa: rasgar, puxar a carta, girar e revelar
   ============================================================ */
let PK = null;
/* sorteia pela raridade, sem repetir o que a pessoa já tem */
function packRoll(k) {
  const inv = store.get('inv', []), L = SHOP.filter(x => x.k === k && isWp(x) && !x.road && !inv.includes(x.id)); if (!L.length) return null;
  const R = WPRAR.filter(r => L.some(x => x.r === r[0])); let t = Math.random() * R.reduce((s, r) => s + r[2], 0), r = R[0]; for (const q of R) { t -= q[2]; if (t <= 0) { r = q; break; } } return pickOf(L.filter(x => x.r === r[0]));
}
const PKCOST = { s: 300, b: 600 };
function openPack(k) {
  k = k || 's'; const free = k === 's' && store.get('packs', 0) > 0;
  if (!free && coins() < PKCOST[k]) { if (shopEl() && shopEl().querySelector('.wp-kshop')) ottoSay('shrug', 'Faltam ' + (PKCOST[k] - coins()) + ' moedas. Volta depois de um treino!'); else sheet('<div class="qend">' + ic3('pacote', 96) + '<b>Nenhum pacote</b><span class="muted">Resolva o exercício do dia três dias seguidos, vença uma torre da jornada ou compre na Loja do Otto por 300 moedas.</span></div><button type="button" class="bigbtn rose" data-daily>Exercício do dia</button>'); return; }
  packRoom(k);
}
function packRoom(k) {
  packClose(); closeSheet(); const d = document.createElement('div'); d.className = 'pkroom'; d.dataset.stage = 'ready'; d.tabIndex = -1; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', k === 's' ? 'Abrir o pacote' : 'Abrir a caixa'); PK = { k, d, x: null, st: 'ready', T: [] }; document.body.appendChild(d); packReady(); d.focus({ preventScroll: true });
}
const pkWait = (f, ms) => { const p = PK; PK.T.push(setTimeout(() => { if (PK === p) f(); }, ms)); };
function packClose() { if (!PK) return; PK.T.forEach(clearTimeout); PK.d.remove(); PK = null; wpHush(); }
function packReady() {
  const P = PK, n = store.get('packs', 0), touch = matchMedia('(pointer:coarse)').matches; P.st = 'ready'; P.x = null; P.d.dataset.stage = 'ready'; P.d.style.setProperty('--glow', P.k === 's' ? '#8847ff' : '#9fb7c9');
  P.d.innerHTML = '<div class="wp-room"></div><button type="button" class="pkx" data-pkx aria-label="Fechar">' + li('x', 18) + '</button><div class="pkmid"><button type="button" class="pkpack" data-pkopen aria-label="' + (P.k === 's' ? 'Rasgar o pacote' : 'Abrir a caixa') + '">' + (P.k === 's' ? wpImg('pacotes/fechado.webp', 'pk-a') : wpImg('pacotes/caixa.webp', 'pk-box')) + '</button><p class="pkhint">' + (touch ? 'Toque' : 'Clique') + (P.k === 's' ? ' no pacote para abrir' : ' na caixa para abrir') + (P.k === 's' && n ? '' : ' · ' + PKCOST[P.k] + ' moedas') + '</p></div>';
}
function packTear() {
  const P = PK; if (!P || P.st !== 'ready') return; const x = packRoll(P.k), free = P.k === 's' && store.get('packs', 0) > 0;
  if (!x) { packClose(); toast(P.k === 's' ? 'Você já tem todas as peças' : 'Você já tem todos os tabuleiros'); return; }
  if (free) store.set('packs', store.get('packs', 0) - 1); else if (!coinSpend(PKCOST[P.k])) { packClose(); toast('Moedas insuficientes'); return; }
  const inv = store.get('inv', []); inv.push(x.id); store.set('inv', inv); cloudPrefsPush(); P.x = x; P.st = 'tearing'; P.d.dataset.stage = 'tearing'; const col = RC[x.r];
  if (calmo()) { wpSound('sons/pacote/rip.mp3'); packShow(); return; }
  const mid = P.d.querySelector('.pkmid'), W = Math.min(300, innerWidth * .62, innerHeight * .58 * .69), flip = P.k === 's' ? '<div class="pkc-b">' + wpImg('cartas/verso.webp') + '</div><div class="pkc-f">' + cardHtml(x.sk, 1) + '</div>' : '<div class="pkc-b plate">' + wpImg('pacotes/misterio.webp') + '</div><div class="pkc-f plate">' + wpImg('placas/' + x.wp + '.webp') + '</div>';
  mid.innerHTML = '<div class="pkstage"><div class="pkcard" style="width:' + W + 'px"><div class="pkc">' + flip + '</div></div>' + (P.k === 's' ? '<div class="pkbody">' + wpImg('pacotes/aberto.webp') + '</div><div class="pktop">' + wpImg('pacotes/fechado.webp') + '</div>' : '<div class="pkbody box">' + wpImg('pacotes/caixa.webp', 'pk-box') + '</div>') + '<i class="pkflash"></i></div><button type="button" class="pkskip" data-pkskip>Pular</button>'; paintCards();
  const q = s => mid.querySelector(s), body = q('.pkbody'), top = q('.pktop'), card = q('.pkcard'), c3 = q('.pkc'), E = 'cubic-bezier(.22,1,.36,1)';
  wpSound('sons/pacote/grab.mp3', .7); body.animate([{ transform: 'none' }, { transform: 'scale(1.04) rotate(-2deg)' }, { transform: 'scale(1.05) rotate(2deg)' }, { transform: 'scale(1.03)' }], { duration: 420, easing: 'ease-in-out' });
  if (top) { body.style.opacity = 0; top.animate([{ transform: 'none' }, { transform: 'scale(1.04) rotate(-2deg)' }, { transform: 'scale(1.05) rotate(2deg)' }, { transform: 'scale(1.03)' }], { duration: 420, easing: 'ease-in-out' }); }
  pkWait(() => {
    wpSound('sons/pacote/rip.mp3'); haptic('cap'); q('.pkflash').animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: .9, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 620, easing: 'ease-out', fill: 'both' });
    if (top) { body.style.opacity = 1; top.classList.add('cut'); top.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(34%,-16%) rotate(24deg)', opacity: 1, offset: .5 }, { transform: 'translate(70%,40%) rotate(70deg)', opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.3,.6,.5,1)', fill: 'both' }); }
  }, 420);
  card.animate([{ transform: 'translate(-50%,-50%) scale(.62)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(.62)', opacity: 1, offset: .01 }, { transform: 'translate(-50%,-112%) scale(.66)', opacity: 1 }], { duration: 780, delay: 700, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'both' });
  pkWait(() => wpSound('sons/pacote/slide.mp3', .8), 700);
  pkWait(() => { body.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(60%) scale(.9)', opacity: 0 }], { duration: 480, easing: 'ease-in', fill: 'both' }); card.style.zIndex = 4; P.d.style.setProperty('--glow', col); wpSound('sons/pacote/spin.mp3', .8);
    card.animate([{ transform: 'translate(-50%,-112%) scale(.66)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 1250, easing: E, fill: 'both' }); c3.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(1080deg)' }], { duration: 1500, easing: 'cubic-bezier(.25,.6,.25,1)', fill: 'both' }); }, 1480);
  pkWait(() => { wpSound('sons/pacote/reveal-' + x.r.toLowerCase() + '.mp3', .9); P.said = 1; haptic('ok'); P.d.classList.add('lit'); }, 2700);
  pkWait(packShow, 3050);
}
function packShow() {
  const P = PK; if (!P || !P.x) return; P.T.forEach(clearTimeout); P.T = []; const x = P.x, wide = innerWidth >= 860, n = store.get('packs', 0), can = P.k === 's' ? n > 0 || coins() >= 300 : coins() >= 600, W = Math.round(P.k === 's' ? Math.min(300, innerWidth * .62, innerHeight * (wide ? .58 : .46) * .69) : Math.min(320, innerWidth * .7, innerHeight * (wide ? .56 : .42)));
  if (!P.said) { wpHush(); wpSound('sons/pacote/reveal-' + x.r.toLowerCase() + '.mp3', .9); } P.said = 0; P.st = 'revealed'; P.d.dataset.stage = 'revealed'; P.d.classList.add('lit'); P.d.style.setProperty('--glow', RC[x.r]);
  P.d.querySelector('.pkmid').innerHTML = '<div class="wp-reveal"' + (wide ? ' data-wide' : '') + ' style="--gap:' + (wide ? 56 : 26) + 'px;--rarity:' + RC[x.r] + '"><div class="wp-reveal__slot" style="width:' + W + 'px"><div class="wp-reveal__card">' + (P.k === 's' ? cardHtml(x.sk, 1) : '<span class="pkplate">' + wpImg('placas/' + x.wp + '.webp') + '</span>') + '</div></div><div class="wp-reveal__story" style="width:' + (wide ? '320px' : 'min(360px,calc(100vw - 48px))') + '">' + (P.k === 'b' ? '<h2 class="pkt">' + esc(x.t) + ' <i style="color:' + RC[x.r] + '">' + x.r + '</i></h2>' : '') + '<p class="pkd">' + esc(x.d) + '</p><div class="wp-reveal__actions">' + (can ? '<button type="button" class="pkbtn" data-pknext>' + (P.k === 's' && n ? 'Abrir outro' : 'Abrir outro por ' + PKCOST[P.k]) + '</button>' : '<button type="button" class="pkbtn" data-pkx>Pronto</button>') + '<button type="button" class="pkbtn alt" data-pkuse="' + x.id + '">' + (isEq(x) ? 'Em uso' : 'Usar agora') + '</button></div></div></div>';
  paintCards(); const rv = P.d.querySelector('.wp-reveal'), sl = rv.querySelector('.wp-reveal__slot').getBoundingClientRect(), m = P.d.getBoundingClientRect(); rv.style.setProperty('--dx', Math.round(m.left + m.width / 2 - sl.left - sl.width / 2) + 'px'); rv.style.setProperty('--dy', Math.round(m.top + m.height / 2 - sl.top - sl.height / 2) + 'px');
  pkWait(() => { rv.dataset.settled = ''; wpSound('sons/pacote/shift.mp3', .6); }, calmo() ? 0 : 620); refreshShell(); if (SHOPDR || S.view === 'loja') renderLoja();
}
/* mostra um item ganho fora da loja */
function itemReveal(x, why) { sheet('<div class="qend open"><div style="width:190px">' + (x.k === 's' ? cardHtml(x.sk, 1) : itemArt(x, 150)) + '</div><b>' + esc(x.t) + '</b><span class="muted">' + esc(why) + ' · ' + esc(x.d || '') + '</span></div><button type="button" class="bigbtn rose" data-equip="' + x.id + '" data-closem>Usar agora</button>'); wpLive(); }
document.addEventListener('keydown', e => {
  if (PK) { if (e.key === 'Escape') { e.stopImmediatePropagation(); packClose(); } else if ((e.key === ' ' || e.key === 'Enter') && e.target === PK.d) { e.preventDefault(); if (PK.st === 'ready') packTear(); else if (PK.st === 'tearing') packShow(); } return; }
  if (SHOPDR && e.key === 'Escape') { e.stopImmediatePropagation(); if ($('.wp-kshop__sheet')) kSheetClose(); else shopClose(); }
}, true);

/* toques desta parte; devolve true quando tratou */
function wpPlay(t, q, e) {
  let m;
  if ((m = q('a[href="#loja"]')) && matchMedia('(min-width: 900px)').matches) { e.preventDefault(); shopOpen(); return true; }
  if (q('[data-pkx]')) { packClose(); return true; } if (q('[data-pkopen]')) { packTear(); return true; } if (q('[data-pkskip]')) { packShow(); return true; }
  if (q('[data-pknext]')) { wpSound('sons/pacote/next.mp3', .7); PK.d.classList.remove('lit'); packReady(); return true; }
  if ((m = q('[data-pkuse]'))) { if (!isEq(SHOP.find(x => x.id === m.dataset.pkuse))) equip(m.dataset.pkuse); m.textContent = 'Em uso'; return true; }
  if (PK && q('.pkroom')) return true;
  if (q('[data-kclose]')) { shopClose(); return true; }
  if (q('[data-otto]')) { ottoSay(pickOf(['wave', 'happy', 'shrug']), pickOf(OTTO.tap)); return true; }
  if ((m = q('[data-pouch]'))) { if (!pouchOk()) return true; const b = coins(); store.set('pouch', dayKey(new Date())); coinAdd(25); wpSound('sons/pacote/next.mp3', .6); haptic('ok'); coinFly(m); KS.pose = 'gift'; KS.line = pickOf(OTTO.gift); KS.bal = b; setTimeout(() => { renderLoja(); kbalTo(b); }, calmo() ? 0 : 620); return true; }
  if ((m = q('[data-sht]'))) { KS.tab = m.dataset.sht; if (KS.tab === 'sell') { KS.pose = 'appraise'; KS.line = OTTO.sell[0]; } else { KS.pose = 'wave'; KS.line = pickOf(OTTO.hello); } renderLoja(); return true; }
  if ((m = q('[data-item]'))) { itemSheet(SHOP.find(x => x.id === m.dataset.item)); return true; }
  if (q('[data-ksheetx]') || t.classList.contains('wp-kshop__sheet')) { kSheetClose(); return true; }
  if ((m = q('[data-kpack]'))) { ottoSay('happy', OTTO[m.dataset.kpack === 's' ? 'pack' : 'box'][0]); const k = m.dataset.kpack, free = k === 's' && store.get('packs', 0) > 0, c = PKCOST[k]; kSheet('<div class="wp-kshop__stage"><div class="wp-kshop__stage-item">' + (k === 's' ? wpImg('pacotes/fechado.webp', 'wp-kshop__stage-pack') : wpImg('pacotes/caixa.webp', 'wp-kshop__stage-box')) + '</div></div><div class="kgap"><div class="wp-kshop__sheet-name">' + (k === 's' ? 'Pacote da Meia-noite' : 'Caixa de Tabuleiro') + '</div><span class="wp-kshop__kind">' + (k === 's' ? 'Uma das 19 peças da coleção Meia-noite, que você ainda não tem.' : 'Um dos 20 tabuleiros, que você ainda não tem.') + '</span><div class="wp-kshop__odds">' + WPRAR.map(r => '<span style="--r:' + r[1] + '"><i></i>' + r[0] + ' ' + (r[2] / 100).toLocaleString('pt-BR') + '%</span>').join('') + '</div></div>' + (free || coins() >= c ? '<button type="button" class="wp-kshop__primary" data-kgo="' + k + '">' + (free ? 'Abrir o seu pacote' : 'Abrir por ' + kcoin(20) + c) + '</button>' : '<button type="button" class="wp-kshop__primary" data-go="jornada">Faltam ' + kcoin(20) + (c - coins()) + '. Ganhar na jornada</button>') + '<button type="button" class="wp-kshop__secondary" data-ksheetx>Agora não</button>', k === 's' ? '#8847ff' : '#9fb7c9', 'kitem'); return true; }
  if ((m = q('[data-kgo]'))) { kSheetClose(); openPack(m.dataset.kgo); return true; }
  if ((m = q('[data-buyok]'))) { const x = SHOP.find(y => y.id === m.dataset.buyok), inv = store.get('inv', []), b = coins(); if (inv.includes(x.id)) return true; if (!coinSpend(price(x, shopStock().deal))) { toast('Moedas insuficientes'); return true; } inv.push(x.id); store.set('inv', inv); cloudPrefsPush(); wpSound('sons/pacote/reveal-' + (WP.skins.length && RC[x.r] && wpHas('sons/pacote/reveal-' + x.r.toLowerCase() + '.mp3') ? x.r.toLowerCase() : 'street') + '.mp3', .7); haptic('ok'); KS.pose = 'happy'; KS.line = pickOf(OTTO.bought); KS.bal = b; renderLoja(); kbalTo(b); itemSheet(x, true); refreshShell(); return true; }
  if ((m = q('[data-kequip]'))) { const x = SHOP.find(y => y.id === m.dataset.kequip); equip(x.id); const s = shopEl().querySelector('.wp-kshop__sheet'); renderLoja(); if (s) itemSheet(x); return true; }
  if ((m = q('[data-sell]'))) { const x = SHOP.find(y => y.id === m.dataset.sell); ottoSay('appraise', 'Hum… pago ' + sellFor(x) + ' por ' + x.t + '.'); kSheet('<div class="wp-kshop__stage"><div class="wp-kshop__stage-item">' + kdeco(x, x.k === 's' ? 160 : x.wp ? 200 : 124) + '</div></div><div class="kgap"><div class="wp-kshop__sheet-name">Vender ' + esc(x.t) + '?</div><span class="wp-kshop__kind">Ele sai do seu inventário.</span></div><button type="button" class="wp-kshop__primary" data-sellok="' + x.id + '">Vender por ' + kcoin(20) + sellFor(x) + '</button><button type="button" class="wp-kshop__secondary" data-ksheetx>Ficar com ele</button>', RC[x.r] || '#f6b947', 'kitem'); return true; }
  if ((m = q('[data-sellok]'))) { const x = SHOP.find(y => y.id === m.dataset.sellok), inv = store.get('inv', []), i = inv.indexOf(x.id), b = coins(); if (i < 0) { kSheetClose(); return true; } unequip(x); inv.splice(i, 1); store.set('inv', inv); coinAdd(sellFor(x)); coinFly(m); KS.pose = 'happy'; KS.line = pickOf(OTTO.sold); KS.bal = b; setTimeout(() => { kSheetClose(); renderLoja(); kbalTo(b); }, calmo() ? 0 : 620); refreshShell(); return true; }
  if ((m = q('[data-equip]'))) { if (m.hasAttribute('data-closem')) closeSheet(); equip(m.dataset.equip); return true; }
  if (q('[data-pack]')) { openPack('s'); return true; }
  if (q('[data-coinhow]')) { sheet('<h2>Como ganhar moedas</h2>' + [['bandeira', 'Vencer uma fileira da jornada', '10 moedas'], ['torre', 'Vencer a torre no fim de uma terra', '30 moedas'], ['pacote', 'Vencer a última torre de um capítulo', '100 moedas, um pacote e a peça de quem mora nela'], ['pergaminho', 'Exercício do dia', '10 moedas; três dias seguidos rendem um pacote'], ['loja', 'Saquinho do Otto', '25 moedas por dia, na loja']].map(x => '<div class="mopt st"><span class="mopt-i">' + ic3(x[0], 38) + '</span><span class="mopt-t"><b>' + x[1] + '</b><span>' + x[2] + '</span></span></div>').join('')); return true; }
  return false;
}
