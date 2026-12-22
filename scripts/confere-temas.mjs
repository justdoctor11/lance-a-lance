/* Confere src/taticas.js contra os temas dos exercícios do app. Uso: node scripts/confere-temas.mjs [parte/total] */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import vm from 'vm';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8').replace(/\r/g, '');
const app = rd('src/app.js'), corta = (a, b) => app.slice(app.indexOf(a), app.indexOf(b));
const ctx = vm.createContext({ console }); ctx.window = ctx; vm.runInContext(rd('vendor/lib/chess.js'), ctx);
const temas = rd('src/ficha.js'), ti = temas.indexOf('const TEMAS = ['), tj = temas.indexOf('];', ti) + 2;
vm.runInContext('const FILES = "abcdefgh";' + corta('const sqI = ', 'function factsFor(') + rd('src/taticas.js') + temas.slice(ti, tj) + ';this.api={temasLinha,TEMAS,TC_ORD,Chess};', ctx);
const { temasLinha, TEMAS, TC_ORD, Chess } = ctx.api, tdec = s => { const c = s.charCodeAt(0); return c >= 97 ? c - 97 : c >= 65 ? c - 39 : c + 4; };
const [p, n] = (process.argv[2] || '0/1').split('/').map(Number), S = {}; for (const t of TC_ORD) S[t] = [0, 0, 0]; let tot = 0, ruim = 0; const ex = {};
rd('src/temas.txt').split('\n').filter(Boolean).forEach((l, i) => {
  if (i % n !== p) return; const [id, fen, mv, , tg] = l.split(';'), u = mv.split(' '), c = new Chess(fen.split(' ').length < 6 ? fen + ' 0 1' : fen); let m; try { m = c.move({ from: u[0].slice(0, 2), to: u[0].slice(2, 4), promotion: u[0][4] }); } catch (e) { ruim++; return; }
  const ok = new Set([...tg].map(x => (TEMAS[tdec(x)] || [])[0])), g = temasLinha(c.fen(), u.slice(1), m); tot++;
  for (const t of TC_ORD) { const a = g.includes(t), b = ok.has(t); if (a && b) S[t][0]++; else if (a) { S[t][1]++; (ex[t] = ex[t] || []).length < 3 && ex[t].push('+' + id); } else if (b) { S[t][2]++; } }
});
console.log(JSON.stringify({ tot, ruim, S, ex }));
