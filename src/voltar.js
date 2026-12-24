/* ============================================================
   Voltar: uma pilha de páginas só para o app. A seta do sistema
   (Android), a seta do topo e os botões de sair usam a mesma.
   Ordem: fecha o que está por cima, sai da subpágina, volta para a
   página anterior e, no Início, pede um segundo toque para sair.
   ============================================================ */
let PILHA = [], VOLTA = false, SAIR_T = 0;
const pgDe = h => h.split('/')[0];
const hashAgora = () => { let h = location.hash.replace('#', ''); try { h = decodeURIComponent(h); } catch (e) { /* endereço quebrado */ } return VIEWS.includes(pgDe(h)) ? h : 'inicio'; };
/* em que subpágina a pessoa entrou: voltar a partir dela sai da tela */
const subPg = v => v === 'biblioteca' ? (S.bib ? S.bib.pg + ':' + (S.bib.cid || '') : 'home:') : v === 'academia' ? JSON.stringify(S.acPane || 0) : '';
/* chamada a cada troca de endereço; devolve a altura em que a página estava */
function pilhaMarca(h) {
  const T = PILHA[PILHA.length - 1], v = pgDe(h), volta = VOLTA; VOLTA = false;
  if (volta && T && T.h === h) return T.y || 0;
  if (T) { T.y = window.scrollY; if (T.h === h) return T.y; }
  const i = PILHA.findIndex(x => x.h === h);
  if (i >= 0) { PILHA.length = i + 1; return PILHA[i].y || 0; }
  const e = { h, y: 0, s: subPg(v) };
  if (!T) { // abriu direto numa página: a trilha até ela é a hierarquia do app
    const c = []; let p = h === v ? PARENT[v] : v; while (p && c.length < 6) { c.unshift({ h: p, y: 0, s: subPg(p) }); p = PARENT[p]; }
    if (h !== 'inicio' && (!c.length || c[0].h !== 'inicio')) c.unshift({ h: 'inicio', y: 0, s: '' });
    PILHA = c.concat(e); return 0;
  }
  if (ROOTS[h]) { PILHA = [PILHA[0], e]; return 0; }
  if (pgDe(T.h) === v && T.h !== v) PILHA[PILHA.length - 1] = e; // de uma subpágina para a vizinha: não empilha
  else { PILHA.push(e); if (PILHA.length > 40) PILHA.splice(1, 1); }
  return 0;
}
/* página anterior; devolve false quando já está no Início */
function goBack() {
  if (PILHA.length < 2) { if (S.view === 'inicio') return false; location.hash = PARENT[S.view] || 'inicio'; return true; }
  PILHA.pop(); VOLTA = true; const h = PILHA[PILHA.length - 1].h;
  if (hashAgora() === h) route(); else location.hash = h;
  return true;
}
/* fecha uma camada de cada vez; devolve true quando havia algo para fechar */
function voltaDentro() {
  if ($('#bfx')) { badgeClose(false); return true; }
  if (PK) { packClose(); return true; }
  if ($('.wp-kshop__sheet')) { kSheetClose(); return true; }
  if (SHOPDR) { shopClose(); return true; }
  const m = $('#menu'); if (!m.hidden && !m.classList.contains('out')) { closeSheet(); return true; }
  const md = $$('.modal').filter(x => !x.hidden).pop();
  if (md) { const n = md.querySelector('[data-dlg="no"]'); if (n) n.click(); else if (md.id === 'sync') closeSync(); else md.hidden = true; return true; }
  const pr = $('.view.on .promo'); if (pr) { pr.click(); return true; }
  if (document.documentElement.classList.contains('focus')) { toggleFocus(false); return true; }
  if (DRAWING) { drawMode(false); return true; }
  const v = S.view, T = PILHA[PILHA.length - 1], raso = T && T.s === subPg(v);
  if (v === 'analise') {
    if (S.guess) { S.guess = null; renderAnalise(); return true; }
    if (S.vx || S.vxSetup) { exitVx(); return true; }
  }
  if (v === 'partidas' && S.dbq) { S.dbq = false; DBQ = ''; renderAcervo(); return true; }
  if (v === 'biblioteca' && S.bib && !raso) {
    if (S.bib.pg === 'play') { bpExit(); return true; }
    const b = $$('#bibMain [data-bib="home"],#bibMain [data-bib="add"]').find(x => x.textContent.trim()[0] === '←'); if (b) { b.click(); return true; }
  }
  if (v === 'academia' && S.acPane && !raso) { S.acPane = null; renderAcademia(); window.scrollTo(0, 0); return true; }
  return false;
}
function voltar() {
  if (voltaDentro()) return true;
  if (S.view === 'relogio') clkPause();
  const jogo = S.view === 'arena' && onJogando();
  if (goBack()) { SAIR_T = 0; if (jogo) toast('A partida continua. Volte a ela pelo Jogar online'); return true; }
  return false;
}
/* a casca do Android chama isto quando a pessoa toca na seta; false = pode ir para a tela inicial do celular */
window.__voltar = () => {
  if (voltar()) return true;
  if (Date.now() - SAIR_T < 2200) { SAIR_T = 0; return false; }
  SAIR_T = Date.now(); toast('Toque de novo para sair'); return true;
};
/* o aplicativo do celular precisa ser reinstalado para ganhar partes nativas novas */
let apkNovo = () => APK_NEW && NATIVE && (NATIVE.platform === 'android' || NATIVE.portable) ? APK_NEW : '';
const apkUrl = v => 'https://github.com/justdoctor11/lance-a-lance/releases/download/v' + v + '/' + (NATIVE.platform === 'android' ? 'Peao-Passado-' + v + '.apk' : 'Peao-Passado-Portatil-' + v + '.exe');
const apkCard = hide => { const v = apkNovo(); return !v || (hide && store.get('apkH', '') === v) ? '' : '<div class="updcard">' + LOGO(34) + '<span><b>Aplicativo ' + esc(v) + '</b><span>' + (NATIVE.platform === 'android' ? 'Instale por cima para a seta de voltar do celular funcionar. Nada se perde' : 'Baixe o portátil novo') + '</span></span><button type="button" class="wbtn" data-apk="baixar">Baixar</button>' + (hide ? '<button type="button" class="xbtn" data-apk="x" aria-label="Agora não">' + li('x', 20) + '</button>' : '') + '</div>'; };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-apk]'); if (!b) return;
  if (b.dataset.apk === 'x') { store.set('apkH', APK_NEW); refreshShell(); } else onFora(apkUrl(APK_NEW));
});
