/* ============================================================
   Jogar online: partidas reais pelo Lichess, com a conta da pessoa.
   Usa a API pública de tabuleiro (Board API). A chave de acesso fica
   só neste aparelho. Durante a partida o motor do app fica parado:
   ajuda de computador é proibida nas partidas online.
   ============================================================ */
let ONB = 'https://lichess.org';
const ON = { st: 'off', ev: null, seek: null, sent: null, ch: [], jogos: new Map(), A: null, tk: 0, wait: 0, err: '', achou: 0 };
const ONTC = [['Bullet', 'raio', [[1, 0], [2, 1]]], ['Blitz', 'raio', [[3, 0], [3, 2], [5, 0], [5, 3]]], ['Rápida', 'relogio', [[5, 5], [10, 0], [10, 5], [15, 10]]], ['Clássica', 'coroa', [[30, 0]]]];
const onTok = () => store.get('liTok', ''), onMe = () => store.get('liMe', null) || {}, onTc = () => String(store.get('onTc', '10+0')).split('+').map(Number);
const onVel = (m, i) => { const s = m * 60 + 40 * i; return s < 180 ? ['bullet', 'Bullet'] : s < 480 ? ['blitz', 'Blitz'] : s < 1500 ? ['rapid', 'Rápida'] : ['classical', 'Clássica']; };
const VELN = { ultraBullet: 'Ultrabullet', bullet: 'Bullet', blitz: 'Blitz', rapid: 'Rápida', classical: 'Clássica', correspondence: 'Correspondência' };
const onSorteia = () => { const [m, i] = onTc(); return m * 60 + 40 * i >= 480; }; // o Lichess só sorteia adversário para aplicativos em ritmo rápido ou mais lento
const onJogando = () => !!(ON.A && ON.A.status === 'play' && ON.A.speed !== 'correspondence');
const onOnde = () => store.get('onOnde', 'lichess');

/* ---------- conversa com o Lichess ---------- */
// no Android o Capacitor troca o fetch por um que só entrega a resposta no fim; aqui é preciso ler aos poucos
const onFetch = (u, o) => (window.CapacitorWebFetch || window.fetch).call(window, u, o);
const onErro = e => e && e.msg ? e.msg : e && e.code === 429 ? 'O Lichess pediu uma pausa. Tente de novo em um minuto.' : e && e.code === 401 ? 'O Lichess não aceitou mais a chave. Conecte de novo.' : 'Sem conexão com o Lichess agora.';
async function onReq(method, path, form, o) {
  if (Date.now() < ON.wait) throw { code: 429 };
  const h = { Accept: 'application/json' }, tok = o && o.tok != null ? o.tok : onTok(); if (tok) h.Authorization = 'Bearer ' + tok; if (form != null && !(o && o.txt)) h['Content-Type'] = 'application/x-www-form-urlencoded';
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); let r, x;
  try { r = await onFetch(ONB + path, { method, headers: h, body: form == null ? undefined : o && o.txt ? form : new URLSearchParams(form).toString(), signal: c.signal, cache: 'no-store' }); x = await r.text(); } catch (e) { throw { code: 0 }; } finally { clearTimeout(t); }
  let j = {}; try { j = x ? JSON.parse(x) : {}; } catch (e) { j = {}; }
  if (r.status === 429) { ON.wait = Date.now() + 60000; throw { code: 429 }; }
  if (r.status === 401 && tok === onTok()) { onSolta(); throw { code: 401 }; }
  if (!r.ok) throw { code: r.status, msg: onTraduz(j.error) };
  return j;
}
function onTraduz(m) {
  if (m && typeof m === 'object') m = Object.values(m).flat().join('. '); m = String(m || ''); if (!m) return '';
  return /missing scope/i.test(m) ? 'A chave não tem permissão para jogar. Crie outra pelo botão do app.' : /no such user|not found/i.test(m) ? 'Não achei esse jogador no Lichess.' : /not accept|doesn.t accept|only accept/i.test(m) ? 'Esse jogador não aceita desafios agora.' : /can(no|')t challenge/i.test(m) ? 'Não dá para desafiar esse jogador.' : /illegal|invalid move|not your turn/i.test(m) ? 'Esse lance não vale mais.' : /too many/i.test(m) ? 'Muitos pedidos seguidos. Espere um pouco.' : 'O Lichess respondeu: ' + m;
}
/* lê uma resposta que continua chegando, uma linha por vez. Se calar por 20 segundos, a conexão caiu */
async function onLer(path, o, cb) {
  const c = o.ctl || new AbortController(), h = { Accept: 'application/x-ndjson', Authorization: 'Bearer ' + onTok() }; if (o.form) h['Content-Type'] = 'application/x-www-form-urlencoded';
  let t = 0; const vivo = () => { clearTimeout(t); t = setTimeout(() => { c.calou = true; c.abort(); }, 20000); }; vivo();
  try {
    const r = await onFetch(ONB + path, { method: o.form ? 'POST' : 'GET', headers: h, body: o.form ? new URLSearchParams(o.form).toString() : undefined, signal: c.signal, cache: 'no-store' });
    if (r.status === 429) { ON.wait = Date.now() + 60000; throw { code: 429 }; } if (r.status === 401) { onSolta(); throw { code: 401 }; }
    if (!r.ok) { let m = ''; try { m = (await r.json()).error; } catch (e) { m = ''; } throw { code: r.status, msg: onTraduz(m) }; }
    if (o.ok) o.ok(); const rd = r.body.getReader(), dec = new TextDecoder(); let b = '';
    for (;;) { const { value, done: fim } = await rd.read(); if (fim) break; vivo(); b += dec.decode(value, { stream: true }); let i; while ((i = b.indexOf('\n')) >= 0) { const l = b.slice(0, i).trim(); b = b.slice(i + 1); if (l) { let x = null; try { x = JSON.parse(l); } catch (e) { x = null; } if (x) cb(x); } } }
    if (b.trim()) { let x = null; try { x = JSON.parse(b); } catch (e) { x = null; } if (x) cb(x); }
  } finally { clearTimeout(t); }
}

/* ---------- avisos do Lichess: partida começou, desafio chegou ---------- */
const onQuer = () => !!onTok() && (!document.hidden || !!ON.seek || !!ON.sent || onJogando());
async function onEventos() {
  if (ON.ev || !onQuer()) return; let esp = 1000;
  while (onQuer()) {
    const c = ON.ev = new AbortController(), t0 = Date.now();
    try { await onLer('/api/stream/event', { ctl: c, ok: () => { ON.st = 'on'; onPinta(); } }, onEvento); } catch (e) { if (e && e.code === 429) esp = 60000; }
    ON.st = 'off'; if (!onQuer()) break;
    // o Lichess mantém só uma conexão por chave: se outro aparelho tomou a vez, não fica disputando
    esp = Date.now() - t0 > 60000 ? 1000 : Math.min(60000, esp * 2); onPinta(); await sleep(ON.seek || onJogando() ? Math.min(esp, 4000) : esp);
  }
  ON.ev = null; onPinta();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (ON.ev && !onQuer()) ON.ev.abort(); } else onEventos(); });
addEventListener('online', () => onEventos());
function onEvento(x) {
  if (x.type === 'gameStart') {
    const g = x.game; if (!g || (g.variant && !/standard|fromPosition/.test(g.variant.key || 'standard')) || (g.compat && !g.compat.board)) return;
    ON.jogos.set(g.gameId, g); const meu = ON.seek || (ON.sent && g.speed !== 'correspondence') || ON.aceito;
    if (meu && !(ON.A && ON.A.gid === g.gameId)) { onParaBusca(true); ON.sent = null; ON.aceito = 0; ON.achou = Date.now(); onPinta(); haptic('ok'); wpSound('sons/relogio/clock_start.mp3', .7); setTimeout(() => { ON.achou = 0; onAbre(g); }, 700); } else onPinta();
  } else if (x.type === 'gameFinish') { const g = x.game; ON.jogos.delete(g.gameId); if (ON.A && ON.A.gid === g.gameId) { if (g.ratingDiff != null) ON.A.dif = g.ratingDiff; onDifSheet(); } onPinta(); }
  else if (x.type === 'challenge') {
    const c = x.challenge, eu = (onMe().id || '').toLowerCase(); if (!c || (c.challenger && c.challenger.id === eu)) return;
    ON.ch = ON.ch.filter(y => y.id !== c.id).concat(c); haptic('ok'); wpSound('sons/resultado/coin.mp3', .5); if (S.view !== 'inicio' && !onJogando()) toast((c.challenger ? c.challenger.name : 'Alguém') + ' te desafiou. Veja no Início'); onPinta();
  } else if (x.type === 'challengeCanceled') { ON.ch = ON.ch.filter(y => y.id !== x.challenge.id); onPinta(); }
  else if (x.type === 'challengeDeclined') { if (ON.sent && ON.sent.id === x.challenge.id) onRecusou(x.challenge); }
}
const ONREC = { generic: 'não quer jogar agora', later: 'pediu para tentar mais tarde', toofast: 'acha esse ritmo rápido demais', tooslow: 'acha esse ritmo lento demais', timecontrol: 'não joga nesse ritmo', rated: 'só joga valendo rating', casual: 'só joga amistoso', standard: 'só joga outra variante', variant: 'não joga essa variante', nobot: 'não joga com robôs', onlybot: 'só joga com robôs' };
function onRecusou(c) { const n = ON.sent.nome; ON.sent = null; onPinta(); toast(n + ' ' + (ONREC[String(c && c.declineReasonKey || 'generic').toLowerCase()] || ONREC.generic)); }

/* ---------- procurar adversário ---------- */
async function onBusca() {
  if (onOnde() === 'chesscom') { onFora('https://www.chess.com/play/online'); return; }
  if (!onTok()) { onLigar(); return; } if (ON.seek) return;
  if (onJogando()) { onVolta(); return; } if (!onSorteia()) { onCustom('amigo'); return; }
  const [m, i] = onTc(), v = onVel(m, i)[0], C = onCfg(), r = (onMe().r || {})[v], f = { time: m, increment: i, rated: C.rated ? 'true' : 'false', variant: 'standard' };
  if (C.faixa && r) f.ratingRange = Math.max(400, r - C.faixa) + '-' + Math.min(2900, r + C.faixa);
  const K = ON.seek = { t: Date.now(), ctl: null, f }; ON.err = ''; onPinta(); haptic('move'); onEventos();
  for (let k = 0; k < 40 && ON.st !== 'on' && ON.seek === K; k++) await sleep(150); // primeiro ouvir, depois chamar: senão a partida começa sem aviso
  let falha = 0;
  while (ON.seek === K) {
    K.ctl = new AbortController(); const t0 = Date.now();
    try { await onLer('/api/board/seek', { ctl: K.ctl, form: f }, () => {}); falha = 0; } catch (e) { if (ON.seek !== K) break; if (e && e.code && e.code !== 0) { ON.err = onErro(e); onParaBusca(true); break; } if (++falha > 5) { ON.err = onErro({}); onParaBusca(true); break; } }
    if (ON.seek === K) await sleep(Date.now() - t0 < 3000 ? 2500 : 600); // o pedido expirou: renova sem a pessoa precisar tocar de novo
  }
}
function onParaBusca(q) { const K = ON.seek; if (!K) return; ON.seek = null; if (K.ctl) K.ctl.abort(); onPinta(); if (!q) haptic('move'); }
const onCfg = () => Object.assign({ q: 'todos', rated: true, faixa: 0, cor: 'random', nivel: 3, amigo: '' }, store.get('onCfg', {}));
const onCfgSet = o => store.set('onCfg', Object.assign(onCfg(), o));
async function onDesafia(nome, o) {
  const [m, i] = o && o.tc || onTc(), C = Object.assign(onCfg(), o); nome = String(nome || '').trim().replace(/^@/, '').replace(/^.*lichess\.org\/@?\/?/, ''); if (!/^[\w-]{2,30}$/.test(nome)) { toast('Escreva o nome do jogador no Lichess'); return; }
  closeSheet(); ON.sent = { id: '', nome, t: Date.now(), ctl: new AbortController() }; const K = ON.sent; onPinta(); onEventos(); if (S.view !== 'inicio') location.hash = 'inicio';
  let fim = '';
  try {
    await onLer('/api/challenge/' + encodeURIComponent(nome), { ctl: K.ctl, form: { 'clock.limit': m * 60, 'clock.increment': i, rated: C.rated ? 'true' : 'false', color: C.cor, variant: 'standard', keepAliveStream: 'true' } }, x => { const c = x.challenge || (x.id ? x : null); if (c) { K.id = c.id; onPinta(); } if (x.done) fim = x.done; });
  } catch (e) { if (ON.sent === K) { ON.sent = null; if (!K.saiu) { ON.err = onErro(e); toast(ON.err); } onPinta(); } return; }
  if (ON.sent !== K) return; if (fim === 'declined') onRecusou(null); else if (fim !== 'accepted') { ON.sent = null; onPinta(); toast(nome + ' não respondeu'); } else setTimeout(() => { if (ON.sent === K) { ON.sent = null; onPinta(); } }, 6000);
}
function onTiraDesafio() { const K = ON.sent; if (!K) return; K.saiu = 1; ON.sent = null; K.ctl.abort(); if (K.id) onReq('POST', '/api/challenge/' + K.id + '/cancel').catch(() => {}); onPinta(); }
async function onRobo() {
  const [m, i] = onTc(), C = onCfg(); closeSheet(); ON.aceito = Date.now(); onEventos();
  try { const g = await onReq('POST', '/api/challenge/ai', { level: C.nivel, 'clock.limit': m * 60, 'clock.increment': i, color: C.cor, variant: 'standard' }); setTimeout(() => { if (g.id && ON.aceito && !(ON.A && ON.A.gid === g.id)) { ON.aceito = 0; onAbre({ gameId: g.id, color: '' }); } }, 2500); }
  catch (e) { ON.aceito = 0; toast(onErro(e)); }
}
async function onResponde(id, ok) {
  const c = ON.ch.find(x => x.id === id); ON.ch = ON.ch.filter(x => x.id !== id); onPinta(); if (ok) { if (onJogando()) { toast('Termine a sua partida primeiro'); return; } onParaBusca(true); ON.aceito = Date.now(); }
  try { await onReq('POST', '/api/challenge/' + id + (ok ? '/accept' : '/decline')); } catch (e) { ON.aceito = 0; if (ok) toast(e.code === 404 ? 'O desafio de ' + (c && c.challenger ? c.challenger.name : 'alguém') + ' já não vale mais' : onErro(e)); }
}

/* ---------- conectar a conta ---------- */
const ONURL = 'https://lichess.org/account/oauth/token/create?scopes[]=board:play&scopes[]=challenge:read&scopes[]=challenge:write&description=Pe%C3%A3o+Passado';
function onFora(u) { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
function onLigar() {
  sheet('<div class="on-lg">' + ic3('lichess', 72) + '<h2>Conectar o Lichess</h2><p class="muted">Você joga com a sua conta, contra gente de verdade. A chave fica só neste aparelho.</p></div><ol class="on-ps"><li><span>Entre no Lichess e crie a chave. As permissões já vêm marcadas: é só confirmar no fim da página.</span><button type="button" class="wbtn" data-on="criar">Criar a chave ' + li('fora', 16) + '</button></li><li><span>Copie a chave que aparece (começa com <b>lip_</b>) e cole aqui.</span><div class="field"><input type="password" id="onTok" placeholder="lip_…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Chave do Lichess"></div></li></ol><p class="on-er" id="onEr" role="alert"></p><button type="button" class="b3d rose" data-on="ligar"><b>Conectar</b></button><p class="muted on-nt">Esta chave serve para jogar e responder desafios. Ela não dá acesso à sua senha nem ao seu e-mail, e você pode apagá-la quando quiser.</p>', 'ons');
}
async function onLiga() {
  const el = $('#onTok'), er = $('#onEr'), v = (el && el.value || '').trim(); if (!v) { er.textContent = 'Cole a chave primeiro.'; el.focus(); return; }
  const b = $('#menuIn [data-on="ligar"]'); b.disabled = true; er.textContent = '';
  try {
    const t = (await onReq('POST', '/api/token/test', v, { tok: '', txt: 1 }))[v]; if (!t) throw { msg: 'O Lichess não reconheceu essa chave. Confira se copiou inteira.' };
    if (!/board:play/.test(t.scopes || '')) throw { msg: 'Falta a permissão de jogar. Crie a chave pelo botão acima, sem mudar as opções.' };
    await onConta(v); store.set('liTok', v); closeSheet(); toast('Conectado como ' + onMe().u); haptic('ok'); ON.err = ''; onPinta(); onEventos();
  } catch (e) { if ($('#onEr')) { er.textContent = onErro(e); b.disabled = false; } }
}
async function onConta(tok) { const a = await onReq('GET', '/api/account', null, tok ? { tok } : null), r = {}, p = {}; for (const k of ['bullet', 'blitz', 'rapid', 'classical']) if (a.perfs && a.perfs[k]) { r[k] = a.perfs[k].rating; if (a.perfs[k].prov) p[k] = 1; } store.set('liMe', { id: a.id, u: a.username, r, p, t: Date.now() }); return a; }
function onSolta() { onParaBusca(true); store.set('liTok', ''); store.set('liMe', null); if (ON.ev) ON.ev.abort(); ON.ch = []; ON.jogos.clear(); onPinta(); }
async function onSair() { closeSheet(); const t = onTok(); onSolta(); toast('Lichess desconectado neste aparelho'); try { await onReq('DELETE', '/api/token', null, { tok: t }); } catch (e) { /* a chave continua na página do Lichess, onde pode ser apagada */ } }

/* ---------- folhas: ritmo, onde procurar, partida personalizada ---------- */
function onTempo() {
  const at = onTc().join('+');
  sheet('<h2>Ritmo</h2>' + ONTC.map(([t, ic, L]) => '<div class="on-tg"><span class="on-tt">' + ic3(ic, 24) + t + '</span><div class="on-tr">' + L.map(([m, i]) => '<button type="button" class="on-tb" data-on="tc:' + m + '+' + i + '" aria-pressed="' + (at === m + '+' + i) + '">' + m + '+' + i + '</button>').join('') + '</div></div>').join('') + '<p class="on-ft">O Lichess só sorteia adversário para aplicativos a partir de 5+5. Nos ritmos mais curtos dá para desafiar um amigo.</p>', 'ons');
}
function onOndeSheet() {
  const lig = !!onTok(), o = onOnde(), row = (k, ic, t, d, b) => '<div class="on-w" data-on="onde:' + k + '" role="button" tabindex="0" aria-pressed="' + (o === k) + '">' + ic3(ic, 34) + '<span><b>' + t + '</b><em>' + d + '</em></span>' + b + '</div>';
  sheet('<h2>Onde procurar</h2><div class="on-wl">' + row('lichess', 'lichess', 'Lichess', lig ? '@' + esc(onMe().u || '') : 'Ainda não conectado', lig ? '<button type="button" class="wbtn sec" data-on="sair">Desconectar</button>' : '<button type="button" class="wbtn" data-on="abreligar">Conectar</button>') + row('chesscom', 'chesscom', 'Chess.com', 'Abre a página de jogo do site', o === 'chesscom' ? li('check', 20, 2) : '') + '</div><p class="on-ft">' + (o === 'chesscom' ? 'O Chess.com não permite jogar por outros aplicativos. A partida acontece no site e volta para cá na sincronização.' : lig ? 'As suas partidas aparecem aqui, no tabuleiro do app.' : 'Conecte o Lichess para jogar aqui dentro.') + '</p>', 'ons');
}
function onMenu() { sheet('<div class="on-wl">' + [['custom:todos', 'sliders', 'Partida personalizada'], ['custom:amigo', 'maos', 'Desafiar um amigo'], ['custom:robo', 'cerebro', 'Jogar com o robô do Lichess']].map(([a, i, t]) => '<button type="button" class="on-w" data-on="' + a + '">' + li(i, 24) + '<span><b>' + t + '</b></span></button>').join('') + '</div>', 'ons'); }
function onCustom(q) {
  if (!onTok()) { onLigar(); return; } if (q) onCfgSet({ q }); const C = onCfg(), [m, i] = onTc(), seg = (k, L) => '<div class="seg" role="group">' + L.map(([v, t]) => '<button type="button" data-on="cfg:' + k + ':' + v + '" aria-pressed="' + (String(C[k]) === String(v)) + '">' + t + '</button>').join('') + '</div>', r = (onMe().r || {})[onVel(m, i)[0]];
  let h = '<h2>Partida personalizada</h2>' + seg('q', [['todos', 'Qualquer um'], ['amigo', 'Um amigo'], ['robo', 'Robô']]) + '<button type="button" class="on-w solo" data-on="tempo">' + ic3(onIc(m, i), 26) + '<span><b>' + m + '+' + i + ' ' + onVel(m, i)[1] + '</b></span>' + li('seta', 20) + '</button>';
  if (C.q === 'amigo') h += '<h3>Nome no Lichess</h3><div class="field"><input id="onAm" value="' + esc(C.amigo) + '" placeholder="nome do jogador" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Nome do jogador no Lichess"></div>';
  if (C.q === 'robo') h += '<h3>Nível do robô</h3>' + seg('nivel', [1, 2, 3, 4, 5, 6, 7, 8].map(x => [x, x])); else h += '<h3>Vale rating?</h3>' + seg('rated', [[true, 'Vale rating'], [false, 'Amistosa']]);
  if (C.q === 'todos') h += '<h3>Rating do adversário</h3>' + seg('faixa', [[0, 'Qualquer'], [100, '± 100'], [200, '± 200'], [400, '± 400']]) + (r ? '' : '<p class="muted on-nt">Sem partidas suas nesse ritmo no Lichess, a faixa não é usada.</p>'); else h += '<h3>Você joga de</h3>' + seg('cor', [['random', 'Sorteio'], ['white', 'Brancas'], ['black', 'Pretas']]);
  const trava = C.q === 'todos' && !onSorteia(); h += (trava ? '<p class="on-ft">O Lichess só sorteia adversário a partir de 5+5. Escolha outro ritmo ou desafie um amigo.</p>' : '') + '<button type="button" class="b3d rose" data-on="custgo"' + (trava ? ' disabled' : '') + '><b>' + (C.q === 'todos' ? 'Procurar adversário' : C.q === 'amigo' ? 'Enviar desafio' : 'Jogar') + '</b></button>';
  const y = $('#menuIn').scrollTop; sheet(h, 'ons'); $('#menuIn').scrollTop = y;
}
const onIc = (m, i) => { const v = onVel(m, i)[0]; return v === 'rapid' ? 'relogio' : v === 'classical' ? 'coroa' : 'raio'; };

/* ---------- cartão do Início ---------- */
function onCard() {
  const [m, i] = onTc(), v = onVel(m, i), li0 = onOnde() === 'lichess', lig = !!onTok(), J = ON.A && ON.A.status === 'play' ? [{ gameId: ON.A.gid, opponent: { username: ON.A.opp } }] : [...ON.jogos.values()];
  let h = ON.ch.map(c => { const q = c.challenger || {}, t = c.timeControl || {}; return '<div class="on-ch"><div class="on-chh">' + avatar(q.name || '?', 44, 1) + '<span><b>' + (q.title ? '<i class="gtit">' + esc(q.title) + '</i> ' : '') + esc(q.name || 'Anônimo') + (q.rating ? ' <em>' + q.rating + (q.provisional ? '?' : '') + '</em>' : '') + '</b><span>' + esc(t.show || 'Sem relógio') + ' · ' + (VELN[c.speed] || '') + ' · ' + (c.rated ? 'Vale rating' : 'Amistosa') + '</span></span></div><div class="on-cha"><button type="button" class="bigbtn" data-on="nao:' + esc(c.id) + '">Recusar</button><button type="button" class="bigbtn rose" data-on="sim:' + esc(c.id) + '">Jogar</button></div></div>'; }).join('');
  if (ON.achou) return h + '<section class="pcard onc achou"><div class="on-bs"><span class="on-rd">' + ic3('lichess', 54) + '</span><b>Adversário encontrado</b><span>Montando o tabuleiro…</span></div></section>';
  if (ON.seek || ON.sent) { const K = ON.seek || ON.sent; return h + '<section class="pcard onc busca"><div class="on-bs"><span class="on-rd"><i></i><i></i><i></i>' + ic3(ON.seek ? 'lichess' : 'maos', 54) + '</span><small>' + (ON.seek ? 'Procurando adversário' : 'Desafio enviado') + '</small><b>' + (ON.seek ? m + '+' + i + ' ' + v[1] : 'Esperando ' + esc(ON.sent.nome)) + '</b><span class="mono" id="onT">' + onSeg(K.t) + '</span></div><button type="button" class="b3d cinza" data-on="' + (ON.seek ? 'para' : 'tira') + '"><b>Cancelar</b></button><p class="pc-n">' + (ON.seek ? 'Você pode treinar enquanto espera. Eu aviso quando achar.' : 'O desafio vale enquanto esta tela estiver aberta.') + '</p></section>'; }
  if (J.length) h += J.slice(0, 3).map(g => '<button type="button" class="rowpill on-go" data-on="volta:' + esc(g.gameId) + '">' + ic3('lichess', 44) + '<span><b>Partida em andamento</b><span>vs ' + esc(g.opponent && g.opponent.username || 'adversário') + (g.isMyTurn ? ' · sua vez' : '') + '</span></span>' + li('seta', 22) + '</button>').join('');
  const meu = lig && (onMe().r || {})[v[0]], nt = ON.err ? ON.err : !li0 ? 'A partida acontece no site do Chess.com' : !lig ? 'Conecte o Lichess para procurar lá' : !onSorteia() ? 'Em ' + m + '+' + i + ' o Lichess só aceita desafio direto' : '@' + esc(onMe().u) + (meu ? ' · ' + meu + (onMe().p[v[0]] ? '?' : '') : '');
  return h + '<section class="pcard onc"><div class="pc-h"><b>Jogar online</b><button type="button" class="ibtn" data-on="menu" aria-label="Mais opções">' + li('pontosv', 24) + '</button></div><button type="button" class="b3d rose" data-on="busca">' + ic3(li0 ? 'lichess' : 'chesscom', 24) + '<b>' + (!li0 ? 'Abrir o Chess.com' : lig && !onSorteia() ? 'Desafiar um amigo' : 'Procurar adversário') + '</b></button><div class="pc-s"><button type="button" data-on="tempo">' + ic3(onIc(m, i), 20) + m + '+' + i + ' ' + v[1] + li('baixo', 16) + '</button><button type="button" data-on="where">' + ic3(li0 ? 'lichess' : 'chesscom', 20) + (li0 ? 'Lichess' : 'Chess.com') + li('baixo', 16) + '</button></div><p class="pc-n' + (ON.err ? ' er' : '') + '">' + nt + '</p></section>';
}
const onSeg = t => { const s = Math.floor((Date.now() - t) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function onPinta() { const el = $('#onCard'); if (el && S.view === 'inicio') { const h = onCard(); if (el.__h !== h.replace(/id="onT">[^<]*/, '')) { el.innerHTML = h; el.__h = h.replace(/id="onT">[^<]*/, ''); } } onRelogio(); }
function onRelogio() { const quer = !!(ON.seek || ON.sent || (ON.A && ON.A.status === 'play')); if (quer && !ON.tk) ON.tk = setInterval(onTique, 100); else if (!quer && ON.tk) { clearInterval(ON.tk); ON.tk = 0; } }
function onTique() { const t = $('#onT'), K = ON.seek || ON.sent; if (t && K) { const x = onSeg(K.t); if (t.textContent !== x) t.textContent = x; } if (ON.A && ON.A.status === 'play' && S.arena === ON.A && S.view === 'arena') onClk(ON.A); }

/* ---------- a partida ---------- */
function onVolta(id) { const A = ON.A; if (A && (!id || A.gid === id)) { S.arena = A; arGo(() => onDraw(A)); return; } const g = ON.jogos.get(id); if (g) onAbre(g); }
function onAbre(g) {
  if (ON.A && ON.A.ctl && ON.A.gid !== g.gameId) { ON.A.fora = 1; ON.A.ctl.abort(); }
  const o = g.opponent || {}, A = ON.A = { kind: 'online', gid: g.gameId, user: g.color === 'black' ? 'b' : 'w', opp: o.username || 'Adversário', speed: g.speed || '', fens: [START], moves: [], status: 'play', t: null, at: 0, q: {}, ver: null, conf: '', caiu: false, carrega: true };
  arGo(() => { S.arena = A; AR.setLive(null); AR.clearUser(); AR.setFlip(A.user === 'b'); AR.setPosition(START, false); onDraw(A); }); onSegue(A); onRelogio(); onPinta();
}
async function onSegue(A) {
  let esp = 800; while (ON.A === A && A.status === 'play' && !A.fora) {
    A.ctl = new AbortController();
    try { await onLer('/api/board/game/stream/' + A.gid, { ctl: A.ctl, ok: () => { esp = 800; if (A.caiu) { A.caiu = false; onBarra(A); } } }, x => { if (ON.A === A) onJogo(A, x); }); } catch (e) { if (e && (e.code === 401 || (e.code === 404 && (A.n404 = (A.n404 || 0) + 1) > 4))) { A.status = 'nula'; A.msg = 'Não consegui abrir esta partida'; ON.jogos.delete(A.gid); onDraw(A); onRelogio(); onPinta(); return; } }
    if (ON.A !== A || A.status !== 'play' || A.fora) return; A.caiu = true; onBarra(A); await sleep(esp); esp = Math.min(8000, esp * 1.7);
  }
}
const onQuem = p => p.aiLevel ? { n: 'Robô do Lichess', r: 'nível ' + p.aiLevel, ai: 1 } : { n: p.name || 'Anônimo', t: p.title || '', r: p.rating ? p.rating + (p.provisional ? '?' : '') : '', id: p.id || '' };
function onJogo(A, x) {
  if (x.type === 'gameFull') {
    const eu = (onMe().id || '').toLowerCase(); A.w = onQuem(x.white || {}); A.b = onQuem(x.black || {}); if (A.b.id && A.b.id === eu) A.user = 'b'; else if (A.w.id && A.w.id === eu) A.user = 'w';
    const op = A[other(A.user)]; A.opp = op.n; A.rated = x.rated; A.speed = x.speed || A.speed; A.ck = x.clock || null; A.carrega = false; if (x.initialFen && x.initialFen !== 'startpos' && A.fens[0] !== x.initialFen) { A.fens = [x.initialFen]; A.moves = []; }
    AR.setFlip((A.user === 'b') !== !!A.vira); onEstado(A, x.state, true);
  } else if (x.type === 'gameState') onEstado(A, x);
  else if (x.type === 'opponentGone') { A.gone = x.gone ? { at: performance.now(), s: x.claimWinInSeconds || 0 } : null; onBarra(A); }
}
const uciDe = m => m.from + m.to + (m.promotion || '');
function onEstado(A, s, cheio) {
  const U = s.moves ? s.moves.split(' ') : [], L = A.moves.map(uciDe); let k = 0; while (k < U.length && k < L.length && U[k] === L[k]) k++;
  const meuNoAr = A.pend && L.length === U.length + 1 && k === U.length; let novo = 0;
  if (!meuNoAr) {
    if (k < L.length) { A.moves.length = k; A.fens.length = k + 1; A.volta = 1; }
    for (; k < U.length; k++) { const c = new Chess(A.fens[A.fens.length - 1]); let m; try { m = c.move({ from: U[k].slice(0, 2), to: U[k].slice(2, 4), promotion: U[k][4] || undefined }); } catch (e) { break; } arPush(A, m, c.fen()); novo++; }
    A.pend = '';
  }
  A.q = { wd: s.wdraw, bd: s.bdraw, wt: s.wtakeback, bt: s.btakeback }; if (novo) { A.gone = null; if (A.conf && A.conf !== 'desiste') A.conf = ''; }
  if (s.wtime != null) { A.t = { w: +s.wtime, b: +s.btime }; A.at = performance.now(); if (meuNoAr) A.t[A.user] = Math.max(0, A.t[A.user]); }
  A.exp = s.expiration ? { at: performance.now(), s: (s.expiration.millisToMove - s.expiration.idleMillis) / 1000 } : null;
  const fim = s.status && !/^(created|started)$/.test(s.status);
  if (fim) A.fim = { st: s.status, w: s.winner || '' };
  if (novo || A.volta || cheio) { if (A.volta) { AR.clearPre(); A.volta = 0; } A.ver = null; onDraw(A, !cheio && novo === 1); } else { onBarra(A); onClk(A, true); if (!A.pend) onArma(A); }
  if (fim) onFim(A);
}
const onVez = A => curFen(A).split(' ')[1];
function onAgora(A, side) { if (!A.t) return null; const anda = A.status === 'play' && A.moves.length >= 2 && onVez(A) === side; return Math.max(0, A.t[side] - (anda ? performance.now() - A.at : 0)); }
/* desenha tudo; o relógio depois anda sozinho, mexendo só no número */
function onDraw(A, anima) {
  if (S.arena !== A || S.view === 'arena' && !$('#v-arena').classList.contains('on')) return; const n = A.ver == null ? A.moves.length : A.ver, fen = A.fens[n], m = A.moves[n - 1];
  AR.setPosition(fen, !!anima); const marks = {}; if (m) marks.last = [m.from, m.to]; const ch = new Chess(fen); if (ch.inCheck()) { const k = parseBoard(fen).findIndex(p => p && p.t === 'k' && p.c === ch.turn()); if (k >= 0) marks.check = iSq(k); }
  AR.setMarks(marks); AR.setArrows([]); $('#arHead').innerHTML = ''; onLinhas(A); onPainel(A); onArma(A);
}
function onArma(A) {
  if (S.arena !== A) return; if (A.status !== 'play' || A.ver != null || A.carrega) { AR.setLive(null); return; }
  const c = new Chess(curFen(A)); if (c.isGameOver()) { AR.setLive(null); return; }
  if (c.turn() !== A.user || A.pend) { AR.setLive(preOn() ? { pm: true, pre: true, color: A.user, marks: AR.marks } : null); return; }
  const dests = {}; for (const mv of c.moves({ verbose: true })) { const a = dests[mv.from] = dests[mv.from] || []; if (!a.includes(mv.to)) a.push(mv.to); }
  AR.setLive({ pm: preOn(), color: A.user, dests, marks: AR.marks, onMove: (f, t) => onLance(A, f, t) });
}
async function onLance(A, from, to) {
  if (S.arena !== A || A.status !== 'play' || A.pend) return; const c = new Chess(curFen(A)), auto = AR.auto; let pr = 'q';
  const p = c.get(from); if (p && p.type === 'p' && (to[1] === '8' || to[1] === '1') && !auto) { AR.setLive(null); pr = await promoEscolhe(AR, to, A.user); if (S.arena !== A || A.status !== 'play') return; if (!pr) { AR.setPosition(curFen(A), false); onArma(A); return; } }
  let m; try { m = c.move({ from, to, promotion: pr }); } catch (e) { onArma(A); return; }
  if (A.t) { const g = onAgora(A, A.user); A.t[A.user] = g + (A.moves.length >= 2 && A.ck ? A.ck.increment : 0); A.t[other(A.user)] = onAgora(A, other(A.user)); A.at = performance.now(); }
  arPush(A, m, c.fen()); A.pend = uciDe(m); A.exp = null; A.conf = ''; haptic(m.captured ? 'cap' : 'move'); onDraw(A, true);
  for (let k = 0; ; k++) {
    try { await onReq('POST', '/api/board/game/' + A.gid + '/move/' + uciDe(m)); if (A.pend === uciDe(m)) { A.pend = ''; onArma(A); } return; }
    catch (e) {
      if (ON.A !== A || A.status !== 'play' || A.moves[A.moves.length - 1] !== m && A.pend !== uciDe(m)) return; // o Lichess já confirmou pelo outro canal
      if (!e.code && k < 6) { A.caiu = true; onBarra(A); await sleep(400 + 500 * k); continue; }
      const i = A.moves.indexOf(m); if (i >= 0) { A.moves.length = i; A.fens.length = i + 1; } A.pend = ''; toast(e.msg || onErro(e)); onDraw(A, true); if (A.ctl) A.ctl.abort(); return;
    }
  }
}
/* escolher a peça da promoção, em cima da própria coluna */
function promoEscolhe(B, to, cor) {
  return new Promise(res => {
    const f = to.charCodeAt(0) - 97, x = B.flip ? 7 - f : f, cima = (to[1] === '8') !== !!B.flip, d = document.createElement('div'); d.className = 'promo'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Promover a');
    d.innerHTML = '<div style="left:' + x * 12.5 + '%;' + (cima ? 'top:0' : 'bottom:0;flex-direction:column-reverse') + '">' + ['q', 'n', 'r', 'b'].map(k => '<button type="button" data-p="' + k + '" aria-label="' + PN[k] + '"><i class="pc ' + cor + k + '"></i></button>').join('') + '</div>';
    const fim = v => { d.remove(); res(v); }; d.addEventListener('pointerdown', e => e.stopPropagation()); d.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-p]'); fim(b ? b.dataset.p : ''); }); B.el.appendChild(d);
  });
}

/* linhas dos jogadores */
function onLinhas(A) {
  const B = parseBoard(curFen(A)), M = material(B), lado = s => {
    const p = A[s] || { n: s === A.user ? onMe().u || 'Você' : A.opp, r: '' }, df = Math.round((M[s] - M[other(s)]) / 100), d = A.status !== 'play' && s === A.user && A.dif != null ? '<i class="gdf ' + (A.dif >= 0 ? 'up' : 'dn') + '">' + (A.dif > 0 ? '+' : A.dif < 0 ? '−' : '±') + Math.abs(A.dif) + '</i>' : '';
    return '<div class="gpr" data-l="' + s + '"><span class="gpr-a">' + (p.ai ? ic3('bot', 38) : s === A.user ? meAv(38) : avatar(p.n, 38, 1)) + '</span><span class="gpr-n"><b>' + (p.t ? '<i class="gtit">' + esc(p.t) + '</i> ' : '') + esc(p.n) + '</b><em>' + esc(p.r) + d + (df > 0 ? '<u>+' + df + '</u>' : '') + '</em></span><span class="gpr-c mono" id="onC' + s + '"></span></div>';
  };
  const cima = AR.flip ? 'w' : 'b'; $('#arClkTop').innerHTML = lado(cima); $('#arClkBot').innerHTML = lado(other(cima)); onClk(A, true);
}
function onClk(A, ja) {
  for (const s of ['w', 'b']) {
    const el = $('#onC' + s); if (!el) continue; const ms = onAgora(A, s), x = ms == null ? (A.carrega ? '–:––' : '∞') : fmtClock(ms), on = A.status === 'play' && onVez(A) === s && !A.carrega, low = ms != null && A.ck && ms < Math.max(10000, Math.min(60000, A.ck.initial * .1));
    if (el.textContent !== x) el.textContent = x; if (ja || el.__o !== on || el.__w !== low) { el.__o = on; el.__w = low; el.className = 'gpr-c mono' + (on ? ' on' : '') + (low ? ' low' : ''); }
    if (low && on && s === A.user && !A.avisou && A.moves.length > 2) { A.avisou = 1; wpSound('sons/relogio/clock_low_time.mp3', .8); haptic('err'); }
  }
  const g = $('#onG'); if (g) { const v = onFalta(A); if (v != null && g.textContent !== v) { g.textContent = v; if (v === '0') onBarra(A); } }
}
const onFalta = A => { const o = A.gone || A.exp; return o ? String(Math.max(0, Math.ceil(o.s - (performance.now() - o.at) / 1000))) : null; };

/* painel: aviso do momento, lances e ações */
function onAviso(A) {
  const eu = A.user, ele = other(eu), bt = (a, t, c) => '<button type="button" class="bigbtn' + (c ? ' ' + c : '') + '" data-on="' + a + '">' + t + '</button>', cx = (t, b, c) => '<div class="on-av' + (c ? ' ' + c : '') + '"><p>' + t + '</p>' + (b ? '<div>' + b + '</div>' : '') + '</div>';
  if (A.status !== 'play') return '';
  if (A.caiu) return cx('Reconectando. O seu relógio continua andando.', '', 'er');
  if (A.conf === 'desiste') return cx(A.moves.length < 2 ? 'Cancelar esta partida? Ela não conta.' : 'Desistir desta partida?', bt('naoconf', 'Continuar') + bt('desiste!', A.moves.length < 2 ? 'Cancelar a partida' : 'Sim, desistir', 'rose'));
  if (A.q[ele + 'd']) return cx('Empate proposto', bt('empate:no', 'Recusar') + bt('empate:yes', 'Aceitar', 'rose'));
  if (A.q[ele + 't']) return cx(esc(A.opp) + ' pediu para voltar o lance', bt('lance:no', 'Recusar') + bt('lance:yes', 'Aceitar', 'rose'));
  if (A.gone) { const f = +onFalta(A); return f > 0 ? cx(esc(A.opp) + ' saiu da partida. Você pode pedir a vitória em <b id="onG">' + f + '</b> s') : cx(esc(A.opp) + ' saiu da partida', bt('claim-draw', 'Declarar empate') + bt('claim-victory', 'Pedir a vitória', 'rose')); }
  if (A.exp && onVez(A) === eu) return cx('Faça o primeiro lance em <b id="onG">' + onFalta(A) + '</b> s');
  if (A.q[eu + 'd']) return cx('Você propôs empate. Esperando a resposta.'); if (A.q[eu + 't']) return cx('Você pediu para voltar o lance. Esperando a resposta.');
  return '';
}
function onPainel(A) {
  const n = A.ver == null ? A.moves.length : A.ver, viv = A.status === 'play', b = (a, i, t, off) => '<button type="button" class="on-ac" data-on="' + a + '"' + (off ? ' disabled' : '') + '>' + li(i, 24) + '<span>' + t + '</span></button>';
  $('#arPanel').innerHTML = '<div class="on-pn"><div id="onAv">' + onAviso(A) + '</div><div class="on-mv"><button type="button" class="ibtn" data-on="ver:-1" aria-label="Lance anterior"' + (n ? '' : ' disabled') + '>' + li('volta', 20) + '</button><div class="on-ml" id="onMl" data-noswipe>' + (A.moves.length ? A.moves.map((m, i) => (i % 2 ? '' : '<i>' + (i / 2 + 1) + '.</i>') + '<button type="button" data-on="ir:' + (i + 1) + '"' + (i + 1 === n ? ' aria-current="true"' : '') + '>' + esc(fig(m.san)) + '</button>').join('') : '<span class="muted">' + (A.carrega ? 'Abrindo a partida…' : (A.rated ? 'Vale rating' : 'Amistosa') + (A.ck ? ' · ' + A.ck.initial / 60000 + '+' + A.ck.increment / 1000 + ' ' + (VELN[A.speed] || '') : '')) + '</span>') + '</div><button type="button" class="ibtn" data-on="ver:1" aria-label="Próximo lance"' + (A.ver == null ? ' disabled' : '') + '>' + li('seta', 20) + '</button></div><div class="on-as">' +
    (viv ? b('desiste', A.moves.length < 2 ? 'x' : 'bandeira', A.moves.length < 2 ? 'Cancelar' : 'Desistir') + b('empate', 'maos', 'Empate', A.moves.length < 2) + b('lance', 'desfaz', 'Voltar lance', !A.moves.some(m => m.color === A.user)) + b('vira', 'virar', 'Virar') : b('revanche', 'reinicia', 'Revanche', A.w && A[other(A.user)].ai) + b('nova', 'busca', 'Nova partida') + b('revisa', 'grafico', 'Analisar', A.moves.length < 4) + b('vira', 'virar', 'Virar')) + '</div>' + (viv ? '<p class="on-lp">' + li('escudo', 15) + 'Motor desligado durante a partida online</p>' : '<p class="on-rs">' + esc(A.msg || '') + '</p>') + '</div>';
  const at = $('#onMl [aria-current]'); if (at) $('#onMl').scrollLeft = at.offsetLeft - $('#onMl').clientWidth / 2;
}
function onBarra(A) { if (S.arena !== A || S.view !== 'arena') return; const el = $('#onAv'); if (el) { const h = onAviso(A); if (el.__h !== h) { el.innerHTML = h; el.__h = h; } } }

/* ---------- fim ---------- */
function onMotivo(A) {
  const f = A.fim, v = f.w ? (f.w === 'white') === (A.user === 'w') : null, o = A.opp;
  return { mate: v ? 'Xeque-mate' : 'Você levou xeque-mate', resign: v ? o + ' desistiu' : 'Você desistiu', outoftime: v ? 'O tempo de ' + o + ' acabou' : v === false ? 'O seu tempo acabou' : 'O tempo acabou, mas ninguém tinha como dar mate', timeout: v ? o + ' saiu da partida' : v === false ? 'Você saiu da partida' : 'Empate declarado depois que o adversário saiu', stalemate: 'Afogamento', draw: 'Empate combinado ou por repetição', aborted: 'Cancelada antes de começar', noStart: 'Ninguém fez o primeiro lance', cheat: 'Encerrada pelo Lichess', insufficientMaterialClaim: 'Sem material para dar mate' }[f.st] || 'Partida encerrada';
}
function onFim(A) {
  if (A.status !== 'play') return; const f = A.fim, v = f.w ? (f.w === 'white') === (A.user === 'w') : null, nula = /aborted|noStart/.test(f.st) && !f.w;
  A.status = nula ? 'nula' : v ? 'won' : v === false ? 'lost' : 'drawn'; A.msg = onMotivo(A); A.conf = ''; ON.jogos.delete(A.gid); if (A.ctl) A.ctl.abort(); AR.clearPre(); onDraw(A); onRelogio(); onPinta(); if (nula) { toast(A.msg); return; }
  haptic(v ? 'ok' : v === false ? 'err' : 'move'); wpSound(f.st === 'outoftime' && !v ? 'sons/relogio/clock_flag.mp3' : v === false ? 'sons/resultado/result-loss.mp3' : 'sons/resultado/result-win.mp3', .8); act('online'); onGuarda(A); if (v) coinAdd(5, 'vitória online'); badgeSoon();
  onConta().catch(() => {}); setTimeout(() => { if (S.arena === A && S.view === 'arena') onResultado(A); }, 750);
}
function onGuarda(A) {
  if (A.gravada || A.moves.length < 4 || A.fens[0].split(' ')[0] !== START.split(' ')[0]) return; const w = A.status === 'won', d = A.status === 'drawn', f = { mate: 'checkmated', outoftime: 'timeout', timeout: 'abandoned', resign: 'resigned', stalemate: 'stalemate' }[A.fim.st] || (d ? 'agreed' : 'resigned'), ele = A[other(A.user)], eu = A[A.user], n = s => parseInt(s, 10) || null;
  const g = { id: 'li' + A.gid, bot: 1, on: 1, tc: A.speed === 'rapid' ? 'rapid' : A.speed === 'blitz' ? 'blitz' : A.speed === 'bullet' ? 'bullet' : 'classical', ctl: String(A.ck ? A.ck.initial / 1000 : 0), end: Math.round(Date.now() / 1000), c: A.user, opp: ele.n, oR: ele.ai ? null : n(ele.r), mR: n(eu.r), res: d ? f : w ? 'win' : f, oRes: d ? f : w ? f : 'win', eco: '', op: '', mv: A.moves.map(m => m.san).join(' '), clk: [] };
  g.op = livroDe({ fens: A.fens }).nome.replace(/^\S+ /, '').replace(/'/g, '') || 'Partida online'; BOTG = BOTG.filter(x => x.id !== g.id); BOTG.unshift(g); BOTG = BOTG.slice(0, 60); kv.set('botg', BOTG); A.gravada = g.id;
}
const onDif = A => A.dif == null ? '' : '<span class="on-df ' + (A.dif >= 0 ? 'up' : 'dn') + '">' + (A.dif > 0 ? '+' : A.dif < 0 ? '−' : '±') + Math.abs(A.dif) + ' de rating</span>';
function onDifSheet() { const e = $('#onDf'); if (e && ON.A) e.innerHTML = onDif(ON.A); if (ON.A && S.arena === ON.A && ON.A.status !== 'play') onLinhas(ON.A); }
function onResultado(A) {
  const w = A.status === 'won', d = A.status === 'drawn', ele = A[other(A.user)] || {};
  sheet((d ? '<div class="on-rei">' + ic3('maos', 110) + '</div>' : reiArt(w ? 'win' : 'loss')) + '<div class="on-rt"><b>' + (w ? 'Você venceu' : d ? 'Empate' : 'Você perdeu') + '</b><span class="muted">' + esc(A.msg) + '</span><span id="onDf">' + onDif(A) + '</span></div><div class="on-rb">' + (ele.ai ? '' : '<button type="button" class="b3d rose" data-on="revanche"><b>Revanche</b></button>') + '<div>' + (A.moves.length >= 4 ? '<button type="button" class="bigbtn" data-on="revisa">Analisar</button>' : '') + '<button type="button" class="bigbtn" data-on="nova">Nova partida</button></div></div>', 'onr');
  reiPara();
}
async function onAcao(A, p, f) { try { await onReq('POST', '/api/board/game/' + A.gid + '/' + p); if (f) f(); } catch (e) { toast(e.msg || onErro(e)); } }

const reiArt = k => { const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.anim === 'off'; return '<div class="on-rei"><img data-rei="' + (calmo ? '' : k) + '" src="' + wpi('resultado/king-' + k + (calmo ? '-still' : '') + '.webp') + '" width="300" height="197" alt="" draggable="false"></div>'; };
/* a animação toca uma vez e fica no último quadro */
function reiPara() { const im = $('#menuIn [data-rei]'), k = im && im.dataset.rei; if (!k) return; const vai = () => setTimeout(() => { if (im.isConnected) im.src = wpi('resultado/king-' + k + '-still.webp'); }, k === 'win' ? 3540 : 1640); if (im.complete) vai(); else im.onload = () => { im.onload = null; vai(); }; }
/* os quatro atalhos do Início */
const casaAtalhos = () => '<div class="sq4">' + [['bot', 'Robô', 'data-playset="sf"'], ['maos', 'Amigo', 'data-amigo'], ['quebra', 'Exercícios', 'href="#treino"'], ['lupa', 'Análise', 'href="#partidas"']].map(([i, t, a]) => { const g = a[0] === 'h' ? 'a' : 'button'; return '<' + g + (g === 'a' ? '' : ' type="button"') + ' class="sq" ' + a + '><span>' + ic3(i, 38) + '</span>' + t + '</' + g + '>'; }).join('') + '</div>';
function amigoSheet() { sheet('<h2>Jogar com um amigo</h2><div class="on-wl"><a class="on-w" href="#mesa/amigo" data-nop>' + ic3('troca', 34) + '<span><b>Neste aparelho</b><em>Um de cada lado do tabuleiro</em></span>' + li('seta', 20) + '</a><button type="button" class="on-w" data-on="custom:amigo">' + ic3('lichess', 34) + '<span><b>Pela internet</b><em>Desafio pelo Lichess</em></span>' + li('seta', 20) + '</button></div>', 'ons'); }
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-amigo]')) amigoSheet(); });

/* a tela de jogo dentro da sala comum */
ARX.online = { needPrep: false, noLobby: true, nav: () => 'inicio', back: () => ['#inicio', 'Voltar ao início'], lobby() {}, redraw() { const A = S.arena; if (A) { AR.setFlip((A.user === 'b') !== !!A.vira); onDraw(A); } }, panel() { if (S.arena) onPainel(S.arena); }, action() {}, tap() {} };

document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.on-w[role="button"]')) { e.preventDefault(); e.target.click(); } if (e.key === 'Enter' && e.target.id === 'onTok') onLiga(); if (e.key === 'Enter' && e.target.id === 'onAm') { onCfgSet({ amigo: e.target.value }); onDesafia(e.target.value); } });
document.addEventListener('input', e => { if (e.target.id === 'onAm') onCfgSet({ amigo: e.target.value.trim() }); });
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-on]'); if (!b || b.disabled) return; const [a, ...r] = b.dataset.on.split(':'), v = r.join(':'), A = S.arena && S.arena.kind === 'online' ? S.arena : ON.A;
  if (a === 'busca') { ON.err = ''; onBusca(); } else if (a === 'para') onParaBusca(); else if (a === 'tira') onTiraDesafio(); else if (a === 'menu') onMenu(); else if (a === 'tempo') { ON.volta = !!b.closest('.ons') && 'custom'; onTempo(); } else if (a === 'where') onOndeSheet();
  else if (a === 'tc') { store.set('onTc', v); ON.err = ''; if (ON.volta === 'custom') { ON.volta = 0; onCustom(); } else closeSheet(); onPinta(); } else if (a === 'onde') { store.set('onOnde', v); ON.err = ''; onOndeSheet(); onPinta(); } else if (a === 'abreligar') onLigar(); else if (a === 'criar') onFora(ONURL); else if (a === 'ligar') onLiga(); else if (a === 'sair') onSair();
  else if (a === 'custom') onCustom(v); else if (a === 'cfg') { const [k, x] = [r[0], r[1]]; onCfgSet({ [k]: k === 'rated' ? x === 'true' : k === 'faixa' || k === 'nivel' ? +x : x }); onCustom(); } else if (a === 'custgo') { const C = onCfg(); if (C.q === 'amigo') onDesafia(C.amigo); else if (C.q === 'robo') onRobo(); else { closeSheet(); if (S.view !== 'inicio') location.hash = 'inicio'; onBusca(); } }
  else if (a === 'sim' || a === 'nao') onResponde(v, a === 'sim'); else if (a === 'volta') onVolta(v);
  else if (!A) return; else if (a === 'desiste') { A.conf = 'desiste'; onBarra(A); } else if (a === 'naoconf') { A.conf = ''; onBarra(A); } else if (a === 'desiste!') { A.conf = ''; onAcao(A, A.moves.length < 2 ? 'abort' : 'resign'); onBarra(A); } else if (a === 'empate') onAcao(A, 'draw/' + (v || 'yes'), () => { if (!v) toast('Empate proposto'); }); else if (a === 'lance') onAcao(A, 'takeback/' + (v || 'yes')); else if (a === 'claim-victory' || a === 'claim-draw') onAcao(A, a);
  else if (a === 'vira') { A.vira = !A.vira; AR.setFlip((A.user === 'b') !== A.vira); onDraw(A); } else if (a === 'ir' || a === 'ver') { const N = A.moves.length, n = a === 'ir' ? +v : Math.max(0, (A.ver == null ? N : A.ver) + +v); AR.clearPre(); A.ver = n >= N ? null : n; onDraw(A, a === 'ver'); }
  else if (a === 'revanche') { const o = A[other(A.user)]; if (o && !o.ai && A.ck) onDesafia(o.n, { tc: [A.ck.initial / 60000, A.ck.increment / 1000], rated: A.rated, cor: A.user === 'w' ? 'black' : 'white' }); } else if (a === 'nova') { closeSheet(); location.hash = 'inicio'; setTimeout(onBusca, 250); } else if (a === 'revisa') { if (A.gravada) botReview(A.gravada); }
});
setTimeout(() => { onEventos(); if (onTok() && Date.now() - (onMe().t || 0) > 36e5) onConta().then(onPinta).catch(() => {}); }, 2500);
