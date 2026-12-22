/* ============================================================
   Início mesclado: a recepção do Painel antigo (saudação, plano
   do dia, frase, desafios e rating) com a Jornada, nas cores da casca nova.
   ============================================================ */
function casaBar(st) {
  return '<header class="inbar"><a class="cbrand" href="#perfil">' + LOGO(42) + '<span><b>Peão Passado</b><em>' + esc(acctLabel()) + '</em></span></a><span class="spx"></span><button type="button" class="pill csync" data-open-sync aria-label="Sincronizar">' + li('sincro', 18) + '<span>Sincronizar</span></button><button type="button" class="pill" data-streak aria-label="Sequência de ' + plN(st, 'dia', 'dias') + '">' + ic3('fogo', 22) + '<b>' + st + '</b></button></header>';
}
function casaHero(rank) {
  const I = heroInfo(), X = fichaResumo(), fo = X.on.length ? null : focoNow();
  const tr = X.done ? 'Ficha de hoje completa.' : X.on.length ? '' : fo ? 'O treino de hoje segue o seu foco: ' + FOCO[fo.k].t.toLowerCase() + '.' : I.mood;
  return '<section class="hero casah" aria-labelledby="h-inicio"><div class="hero-main"><div class="chtop"><span class="label">' + I.when + '</span><a class="pill gold" href="#conquistas">' + esc(rank) + '</a></div><h1 class="h-page" id="h-inicio">' + esc(I.hi) + ', <span>' + esc(I.me) + '!</span></h1><p class="hero-line">' + I.line + '</p>' + (tr ? '<p class="muted">' + esc(tr) + '</p>' : '') + I.games +
    (X.on.length ? '<div class="flist">' + X.on.slice(0, 4).map(k => fRow(k, Math.min(X.f.n, X.d.c[k] || 0), X.f.n)).join('') + '</div>' : '') +
    '<div class="chgo"><button type="button" class="b3d rose" data-treinar>' + li('play', 20) + '<b>' + (X.done ? 'Mais uma rodada' : X.n ? 'Continuar o treino' : 'Treinar agora') + '</b></button><a class="lnk" href="#ficha">' + (X.on.length ? 'Mudar a ficha' : 'Montar a minha ficha') + '</a></div></div>' +
    '<div class="plan">' + planHtml(true) + '</div><figure class="quote slim" id="inQuote" aria-live="polite">' + quoteHtml() + '</figure></section>';
}
const casaSemana = () => S.games.length ? '<section class="pcard cweek" id="inWeekly">' + weeklyHtml() + '</section>' : '';
function casaRating() {
  if (!S.games.length || !AGG || !AGG.rating) return '';
  return '<section class="pcard crat">' + ratingMiniHtml(AGG.rating.rapid || [], AGG.rating.blitz || []) + '</section>';
}
