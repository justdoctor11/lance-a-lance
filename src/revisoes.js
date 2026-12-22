/* ---------- revisões no momento certo (FSRS, com a biblioteca ts-fsrs) ----------
   Cada exercício guarda f = [estabilidade em dias, dificuldade, estado, revisões, esquecimentos, última vez].
   O FSRS estima quando a chance de lembrar cai até a meta escolhida e marca a volta para esse dia.
   Quem já tinha revisões no esquema antigo não perde nada: o intervalo que valia vira o ponto de partida. */
const RVMETA = [[.85, 'Mais leve', 'Menos revisões por dia; você esquece um pouco mais.'], [.9, 'Equilibrado', 'O recomendado: lembra de 9 em cada 10.'], [.95, 'Mais firme', 'Lembra quase tudo, com bem mais revisões.']];
const rvMeta = () => { const v = +store.get('retencao', .9); return RVMETA.some(x => x[0] === v) ? v : .9; };
const RVF = {};
function rvAgenda(e, ok, ivAnt, volta) {
  const now = Date.now(), dia = 864e5, r = rvMeta(), F = RVF[r] || (RVF[r] = FSRSLIB.fsrs({ request_retention: r, enable_fuzz: true, enable_short_term: false, maximum_interval: 365 }));
  let c = FSRSLIB.createEmptyCard(new Date(now)); const f = e.f;
  if (Array.isArray(f) && f[0] > 0) c = Object.assign(c, { stability: f[0], difficulty: f[1], state: f[2], reps: f[3], lapses: f[4], last_review: new Date(Math.min(f[5], now)) });
  else if (ivAnt > 0) c = Object.assign(c, { stability: Math.max(.5, ivAnt / dia), difficulty: 5, state: 2, reps: 1, lapses: 0, last_review: new Date(Math.min(now, (e.d || now) - ivAnt)) });
  let due = 0; try { const n = F.next(c, new Date(now), ok ? 3 : 1).card; e.f = [+n.stability.toFixed(3), +n.difficulty.toFixed(3), n.state, n.reps, n.lapses, now]; due = +n.due; } catch (x) { due = now + Math.max(dia, ivAnt * 2 || dia); }
  e.t = now; e.d = ok ? Math.max(due, now + dia * .8) : now + volta;
  return (e.d - now) / dia;
}
/* junta dois aparelhos: vale a revisão mais recente; sem data (esquema antigo), a que volta mais tarde */
const rvNova = (a, b) => !a || (a.t && b.t ? b.t > a.t : b.t && !a.t ? true : a.t && !b.t ? false : (b.d || 0) > (a.d || 0));
