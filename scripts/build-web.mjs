// Monta www/ (o app completo, offline) e update/app.json (o pacote de atualização automática).
//
// O app instalado tem duas camadas:
//  - a "casca" (Electron no Windows, Capacitor no Android) + motor, fontes e partidas iniciais;
//  - o app em si (CSS, HTML e JS), que o carregador abaixo pode trocar por uma versão mais nova
//    baixada de update/app.json, sem reinstalar.
import fs from 'fs'; import { createHash } from 'crypto'; import path from 'path'; import { fileURLToPath } from 'url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const pkg = JSON.parse(rd('package.json'));
const BUILD = parseInt(process.env.BUILD_NUMBER || process.env.GITHUB_RUN_NUMBER || '0', 10);
const SHELL = pkg.version;            // versão da casca (instalador / APK)
const MIN_SHELL = pkg.minShell || SHELL; // casca mínima que este pacote exige
const UPDATE_URL = 'https://raw.githubusercontent.com/justdoctor11/lance-a-lance/updates/';

const out = path.join(R, 'www');
fs.rmSync(out, { recursive: true, force: true });
for (const d of ['lib', 'engine', 'fonts', 'arte']) fs.mkdirSync(path.join(out, d), { recursive: true });
for (const f of ['sf.js', 'sf.wasm', 'sf-asm.js']) fs.copyFileSync(path.join(R, 'vendor/engine', f), path.join(out, 'engine', f));
fs.copyFileSync(path.join(R, 'vendor/lib/chess.js'), path.join(out, 'lib/chess.js'));
for (const f of ['Geist-Variable.woff2', 'GeistMono-Variable.woff2']) fs.copyFileSync(path.join(R, 'vendor/fonts', f), path.join(out, 'fonts', f));

const fonts = `@font-face{font-family:"Geist";src:url("fonts/Geist-Variable.woff2") format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Geist Mono";src:url("fonts/GeistMono-Variable.woff2") format("woff2");font-weight:100 900;font-display:swap}`;
const base = `*{-webkit-tap-highlight-color:transparent}html{color-scheme:light dark}body{margin:0;font:15px/1.5 system-ui,sans-serif;overscroll-behavior-y:none}
[hidden]{display:none!important}img{max-width:100%}
:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}`;

// Inter e Fredoka vão dentro do pacote: assim chegam também a quem já tem a casca antiga instalada.
const b64 = f => fs.readFileSync(path.join(R, 'vendor/fonts', f)).toString('base64');
const FACES = `@font-face{font-family:"Inter";src:url(data:font/woff2;base64,${b64('Inter-latin.woff2')}) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Fredoka";src:url(data:font/woff2;base64,${b64('Fredoka-latin-600.woff2')}) format("woff2");font-weight:600;font-display:swap}`;

// Artes e sons ficam em arquivos soltos (www/arte), carregados só quando aparecem: o programa em si fica leve e abre rápido.
// O nome é a impressão digital do conteúdo, então a mesma arte nunca é baixada de novo numa atualização.
const ARTE = {};
const arte = f => { const b = fs.readFileSync(f), n = createHash('sha1').update(b).digest('hex').slice(0, 14) + path.extname(f).toLowerCase(); ARTE[n] = b; return n; };
// Peças e sons do Chess.com (com autorização, ver vendor/chesscom/LEIA-ME.txt)
const CCL = JSON.parse(rd('vendor/chesscom/lista.json')), cca = f => arte(path.join(R, 'vendor/chesscom', f));
const PCS = ['wp', 'wn', 'wb', 'wr', 'wq', 'wk', 'bp', 'bn', 'bb', 'br', 'bq', 'bk'];
const pngDim = n => [ARTE[n].readUInt32BE(16), ARTE[n].readUInt32BE(20)];
const CCJS = 'const CC = ' + JSON.stringify({ sets: CCL.sets.map(([id, t]) => { const p = Object.fromEntries(PCS.map(c => [c, cca('pecas/' + id + '/' + c + '.png')])); return { id, t, p, dm: Object.fromEntries(PCS.map(c => [c, pngDim(p[c])])) }; }), tab: CCL.tabuleiros.map(([id, t, d, l, h, x]) => ({ id, t, d, l, h, x, b: cca('tabuleiros/' + id + '.' + x) })), sons: Object.fromEntries(Object.entries(CCL.sons).map(([k, f]) => [k, cca('sons/' + f)])) }) + ';';

// Arte, peças, tabuleiros, sons e coleções do WhitePawn (com autorização, ver vendor/whitepawn/LEIA-ME.txt)
// a = desenhos pequenos usados como texto (vão dentro do programa); u = o resto, em arquivos soltos
const WPD = path.join(R, 'vendor/whitepawn'), wpa = {}, wpu = {}, WPIN = /^(skins\/svg|carteira|pecas)\/.*\.svg$/;
const wpWalk = d => { for (const f of fs.readdirSync(path.join(WPD, d), { withFileTypes: true })) { const p = d ? d + '/' + f.name : f.name; if (f.isDirectory()) wpWalk(p); else if (/\.(webp|svg|png|mp3|wav)$/.test(p)) { if (WPIN.test(p)) wpa[p] = fs.readFileSync(path.join(WPD, p)).toString('base64'); else wpu[p] = arte(path.join(WPD, p)); } } };
wpWalk('');
const WPJS = 'const WP = ' + JSON.stringify(Object.assign(JSON.parse(rd('vendor/whitepawn/lista.json')), { cols: JSON.parse(rd('vendor/whitepawn/colecoes.json')), mov: JSON.parse(rd('vendor/whitepawn/skins/movimentos.json')), a: wpa, u: wpu })) + ';';

// Dados lidos só quando a tela pede: também são arquivos soltos
const ARQ = { aber: arte(path.join(R, 'data/aberturas.json')) };

// ícone do app (desenhado por scripts/icone.py), usado também no menu e no topo
// índice curto dos cursos, para as insígnias saberem o que foi concluído sem abrir o arquivo grande
const CURIDX = Object.fromEntries(JSON.parse(rd('data/aberturas.json')).cursos.map(c => [c.id, [c.side, c.ch.filter(h => !h.opt).map(h => [h.id, h.it.map(i => i.id)])]]));
const ICONE = 'data:image/webp;base64,' + fs.readFileSync(path.join(R, 'src/icone.webp')).toString('base64');

// O app propriamente dito: é isto que as atualizações substituem.
const payload = {
  build: BUILD, minShell: MIN_SHELL, latestShell: SHELL, at: new Date().toISOString(),
  css: rd('src/style.css') + '\n' + FACES + '\n' + rd('src/shell.css') + '\n' + rd('src/wp.css') + '\n' + rd('vendor/whitepawn/efeitos/boardFx.css') + '\n' + rd('src/ficha.css') + '\n' + rd('src/casa.css') + '\n' + rd('src/guia.css') + '\n' + rd('src/rota.css') + '\n' + rd('src/cursos.css') + '\n' + rd('src/mov.css') + '\n' + rd('src/online.css') + '\n' + rd('src/contas.css') + '\n/* Peças cburnett (Colin M.L. Burnett, GPLv2+) */\n' + rd('vendor/pieces-cburnett.css') + '\n/* Peças Merida (GPLv2+), Chessnut (Apache 2.0), Fantasy e Spatial (MIT), Staunty, Maestro, Cardinal e California (CC BY-NC-SA 4.0), Moderno (original) */\n' + rd('vendor/pieces-extra.css') + '\nhtml.native-android .acct{max-width:40vw}',
  body: rd('src/body.html').replace('@ICONE@', ICONE),
  js: rd('src/app.js').replace('/*@CHESSCOM@*/', () => CCJS + '\n' + WPJS + '\nconst ARQ = ' + JSON.stringify(ARQ) + ';\nconst FING = ' + JSON.stringify(JSON.parse(rd('data/finais.json'))) + ';').replace('/*@WP@*/', () => rd('src/wp.js') + '\n' + rd('src/vivas.js') + '\nconst FXL = ' + JSON.stringify(JSON.parse(rd('vendor/whitepawn/efeitos/lista.json'))) + ';\n' + rd('src/efeitos.js') + '\n' + rd('vendor/whitepawn/efeitos/motores.js') + '\nconst TEMAS_RAW = ' + JSON.stringify(rd('src/temas.txt').replace(/\r/g, '')) + ', LIVRO_RAW = ' + JSON.stringify(rd('src/livro.txt').replace(/\r/g, '')) + ', CCI = ' + JSON.stringify(JSON.parse(rd('vendor/chesscom/simbolos.json'))) + ';\n' + rd('src/ficha.js') + '\n' + rd('vendor/lib/fsrs.js') + '\n' + rd('src/revisoes.js') + '\n' + rd('src/cursos.js') + '\n' + rd('src/taticas.js') + '\n' + rd('src/guia.js') + '\n' + rd('src/planos.js') + '\n' + rd('src/rota.js') + '\n' + rd('src/adota.js') + '\n' + rd('src/casa.js') + '\n' + rd('src/colecoes.js') + '\n' + rd('src/revisao.js') + '\n' + rd('src/online.js') + '\n' + rd('src/voltar.js') + '\n' + rd('src/contas.js') + '\nconst CURIDX = ' + JSON.stringify(CURIDX) + ';\n' + rd('src/insignias.js')).replace('/*@CHESS@*/', () => 'var CHESS_SRC = ' + JSON.stringify(rd('vendor/lib/chess.js')) + ';\n// se lib/chess.js não carregou (aconteceu no Windows), monta o Chess a partir da cópia embutida\nif (typeof Chess === "undefined") { try { new Function(CHESS_SRC)(); } catch (e) { /* sem xadrez */ } }').replace('/*@MORE@*/', () => rd('src/more.js')).replace('/*@MORE2@*/', () => rd('src/more2.js')).replace('/*@MORE3@*/', () => rd('src/more3.js')).replace('/*@MORE4@*/', () => rd('src/more4.js')).replace('/*@BADGES@*/', () => rd('src/badges.js')).replace('/*@ACAD@*/', () => rd('src/academia.js')).replace('/*@PLUS@*/', () => rd('src/plus.js')).replace('/*@PUZ@*/', () => 'const PUZ_RAW = ' + JSON.stringify(rd('src/puzzles.txt')) + ';').replace('/*@GP@*/', () => rd('src/gp.js')).replace('/*@ARTE@*/', () => rd('src/arte.js')).replace('/*@SHELL@*/', () => rd('src/shell.js')).replace('/*@TRILHA@*/', () => rd('src/trilha.js')).replace('/*@BIB@*/', () => rd('src/biblioteca.js').replace('/*@LIVROS@*/', () => 'const BIB_BOOKS_RAW = ' + JSON.stringify(rd('data/livros.json').trim()) + ';')).replace('/*@DEBUG@*/', () => process.env.LAL_DEBUG ? rd('scripts/debug-hook.js') : '').replace('@ICONE@', ICONE)
};
const safeJson = o => JSON.stringify(o).replace(/</g, '\\u003c');

const NOMES = Object.keys(ARTE).sort();
for (const n of NOMES) fs.writeFileSync(path.join(out, 'arte', n), ARTE[n]);
fs.writeFileSync(path.join(out, 'app.js'), payload.js);
fs.writeFileSync(path.join(out, 'app.css'), payload.css);
// partidas iniciais: arquivo à parte, lido ao mesmo tempo que o programa
const seed = f => JSON.stringify(rd('data/' + f).trim());
fs.writeFileSync(path.join(out, 'seed.js'), 'window.__SEED = { games: ' + seed('seed-games.json') + ', an: ' + seed('seed-an.json') + ', rep: ' + seed('seed-rep.json') + ' };');

// Carregador: abre o app embutido ou uma atualização já baixada, e procura atualizações.
const boot = `(function () {
  var SHELL = ${JSON.stringify(SHELL)}, UPD = ${JSON.stringify(UPDATE_URL)};
  var B = JSON.parse(document.getElementById('bundled').textContent), HAS = {}; B.arte.forEach(function (n) { HAS[n] = 1; });
  window.__SHELL = SHELL; window.__RELEASES = 'https://github.com/justdoctor11/lance-a-lance/releases/latest';
  function ver(a) { return String(a || '0').split('.').map(function (x) { return parseInt(x, 10) || 0; }); }
  function gte(a, b) { a = ver(a); b = ver(b); for (var i = 0; i < 3; i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0); } return true; }
  var DB = null;
  function db() { return DB || (DB = new Promise(function (res) { try { var r = indexedDB.open('lal-boot', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { res(null); }; } catch (e) { res(null); } })); }
  function get(k) { return db().then(function (d) { return d ? new Promise(function (res) { try { var q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; } catch (e) { res(null); } }) : null; }); }
  function put(k, v) { return db().then(function (d) { return d ? new Promise(function (res) { try { var t = d.transaction('kv', 'readwrite'), s = t.objectStore('kv'); if (v == null) s.delete(k); else s.put(v, k); t.oncomplete = function () { res(true); }; t.onerror = t.onabort = function () { res(false); }; } catch (e) { res(false); } }) : false; }); }
  function keys() { return db().then(function (d) { return d ? new Promise(function (res) { try { var q = d.transaction('kv').objectStore('kv').getAllKeys(); q.onsuccess = function () { res(q.result || []); }; q.onerror = function () { res([]); }; } catch (e) { res([]); } }) : []; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function pronto() { var s = document.getElementById('abre'); if (s) s.remove(); }
  function body(p) { document.body.insertAdjacentHTML('afterbegin', p.body); }
  function el(t, o) { var e = document.createElement(t); for (var k in o) e[k] = o[k]; return e; }
  function start(p) {
    window.__APP_BUILD = p.build; ls('lal.boot', String(p.build));
    // os três são baixados juntos e rodam nesta ordem
    var js = p.js ? ['lib/chess.js', 'seed.js'] : ['lib/chess.js', 'seed.js', 'app.js'], put1 = function (u, f) { document.body.appendChild(el('script', { async: false, src: u, onload: f, onerror: f })); };
    if (p.js) { // atualização baixada
      document.head.appendChild(el('style', { id: 'appcss', textContent: p.css })); body(p);
      put1(js[0]); put1(js[1], function () { document.body.appendChild(el('script', { textContent: p.js + '\\n//# sourceURL=peao-passado-' + p.build + '.js' })); pronto(); }); return;
    }
    // app embutido: o programa já vai sendo lido enquanto o estilo carrega
    js.forEach(function (u) { document.head.appendChild(el('link', { rel: 'preload', as: 'script', href: u })); });
    var go = function () { body(p); put1(js[0]); put1(js[1]); put1(js[2], pronto); };
    document.head.appendChild(el('link', { id: 'appcss', rel: 'stylesheet', href: 'app.css', onload: go, onerror: go }));
  }
  async function fetchText(u) {
    if (window.native && window.native.fetchText) return window.native.fetchText(u);
    var r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error('http_' + r.status); return r.text();
  }
  // artes que uma atualização traz e que não vieram no instalador
  async function artes(p) {
    var falta = p.arte.filter(function (n) { return !HAS[n]; }), tem = {}; if (!falta.length) return;
    (await keys()).forEach(function (k) { tem[k] = 1; }); falta = falta.filter(function (n) { return !tem['arte:' + n]; });
    var um = async function () { for (var n; (n = falta.shift());) { var t = (await fetchText(UPD + 'arte/' + n + '.txt')).trim(); if (!t || !(await put('arte:' + n, t))) throw new Error('arte'); } };
    await Promise.all([um(), um(), um(), um()]);
  }
  var busy = null;
  function check(manual) { return busy || (busy = check1(manual).then(function () { busy = null; })); }
  async function check1(manual) {
    try {
      // primeiro um arquivo minúsculo; o programa só é baixado quando há mesmo algo novo
      var v = JSON.parse(await fetchText(UPD + 'versao.json?t=' + Date.now()));
      if (v.latestShell && !gte(SHELL, v.latestShell)) window.dispatchEvent(new CustomEvent('lal-shell-new', { detail: { version: v.latestShell } }));
      if (!(v.build > window.__APP_BUILD)) { if (manual) window.dispatchEvent(new CustomEvent('lal-uptodate')); return; }
      if (!gte(SHELL, v.minShell)) return;
      if (ls('lal.leve') !== String(v.build)) {
        var p = JSON.parse(await fetchText(UPD + 'leve.json?t=' + Date.now()));
        if (!(p.build > window.__APP_BUILD) || !gte(SHELL, p.minShell)) return;
        await artes(p); if (!(await put('leve', p))) return; ls('lal.leve', String(p.build)); v = p;
      }
      window.dispatchEvent(new CustomEvent('lal-update', { detail: { build: v.build } }));
    } catch (e) { if (manual) window.dispatchEvent(new CustomEvent('lal-update-fail')); }
  }
  window.__checkUpdate = function () { return check(true); };
  // limpa o que versões anteriores deixaram guardado (o pacote antigo tinha 30 MB)
  async function limpa(p) { for (var k of await keys()) if (k === 'app' || (k === 'leve' && !p.js) || (String(k).indexOf('arte:') === 0 && (!p.js || p.arte.indexOf(k.slice(5)) < 0))) await put(k, null); if (!p.js) ls('lal.leve', ''); }
  async function escolhe() {
    var n = parseInt(ls('lal.leve'), 10) || 0; if (n <= B.build) return B;
    // se a última tentativa com esta versão não chegou a abrir, volta para a embutida
    if (ls('lal.boot') === String(n) && ls('lal.bootok') !== String(n)) return B;
    var u = await get('leve'); if (!u || u.build <= B.build || !gte(SHELL, u.minShell)) return B;
    var X = window.__ARTB = {}, L = u.arte.filter(function (a) { return !HAS[a]; }), T = await Promise.all(L.map(function (a) { return get('arte:' + a); }));
    for (var i = 0; i < L.length; i++) { if (!T[i]) return B; X[L[i]] = T[i]; }
    return u;
  }
  escolhe().catch(function () { return B; }).then(function (p) {
    start(p);
    setTimeout(function () { limpa(p).catch(function () {}).then(function () { check(false); }); }, 6000);
    setInterval(function () { if (document.visibilityState === 'visible') check(false); }, 3 * 60 * 60 * 1000);
  });
})();`;

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#191a1f" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#f4f4f6" media="(prefers-color-scheme: light)">
<link rel="icon" type="image/webp" href="${ICONE}">
<title>Peão Passado</title>
<style>
${fonts}
${base}
</style>
<style>#abre{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#f4f4f6}#abre img{width:96px;height:96px;animation:abre 1.1s ease-in-out infinite alternate}@keyframes abre{to{transform:translateY(-6px)}}@media (prefers-color-scheme:dark){html,#abre{background:#191a1f}}@media (prefers-reduced-motion:reduce){#abre img{animation:none}}</style>
</head>
<body>
<div id="abre" role="status" aria-label="Abrindo"><img src="${ICONE}" alt=""></div>
<script id="seed-owner" type="text/plain">justdoctor11</script>
<script id="bundled" type="application/json">${safeJson({ build: BUILD, minShell: MIN_SHELL, latestShell: SHELL, body: payload.body, arte: NOMES })}</script>
<script>
${boot}
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.mkdirSync(path.join(R, 'update'), { recursive: true });
fs.rmSync(path.join(R, 'update', 'arte'), { recursive: true, force: true }); fs.mkdirSync(path.join(R, 'update', 'arte'));
const B64 = Object.fromEntries(NOMES.map(n => [n, ARTE[n].toString('base64')]));
// app.json: pacote completo, para quem ainda tem a casca até a 1.4.5 (as artes vão dentro)
const cheio = JSON.stringify(Object.assign({}, payload, { js: 'window.__ARTB = ' + JSON.stringify(B64) + ';\n' + payload.js }));
fs.writeFileSync(path.join(R, 'update', 'app.json'), cheio);
// leve.json + versao.json + arte/: para a casca 1.4.6 em diante
const leve = JSON.stringify(Object.assign({}, payload, { arte: NOMES }));
fs.writeFileSync(path.join(R, 'update', 'leve.json'), leve);
fs.writeFileSync(path.join(R, 'update', 'versao.json'), JSON.stringify({ build: BUILD, minShell: MIN_SHELL, latestShell: SHELL }));
for (const n of NOMES) fs.writeFileSync(path.join(R, 'update', 'arte', n + '.txt'), B64[n]);
const kb = n => (n / 1024).toFixed(0) + ' KB';
console.log('index.html', kb(html.length), '· app.js', kb(payload.js.length), '·', NOMES.length, 'artes · atualização', kb(leve.length), '(completa', kb(cheio.length) + ') · build', BUILD, '· casca', SHELL);
