// Takes the logs that say nothing about play out of everything a raider is compared with. cheese.json comes from warlock-desk/bench/cheese.mjs
// node tools/clean.mjs <benchmarks folder> <site data folder>, before brief.mjs
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'; import { join } from 'node:path';
export const AXE = 9425;
export const bookOf = src => { try { return JSON.parse(readFileSync(join(src, 'cheese.json'), 'utf8')).f || {}; } catch { return {}; } };
// the whole kill (a bugged boss), or only this player (who: name code or player hash)
export const bad = (B, code, fight, who) => { const x = B[code + '-' + fight]; return !!x && x !== -1 && (!!x.k || (who != null && [...(x.pi || []), ...(x.axe || [])].some(p => p.includes(who)))); };
if (process.argv[1].endsWith('clean.mjs')) { const [, , src, D] = process.argv, B = bookOf(src), rd = f => JSON.parse(readFileSync(f, 'utf8')), put = (f, x) => writeFileSync(f, JSON.stringify(x)), ok = id => !bad(B, id[0], id[1], id[2] || null); let n = 0; const sift = (L, f) => { const K = L.filter(f); n += L.length - K.length; return K; }, G = join(D, 'ghosts'), M = join(D, 'builds');
  for (const e of readdirSync(G).filter(e => /^\d+$/.test(e))) for (const f of readdirSync(join(G, e))) { const p = join(G, e, f), L = rd(p), K = sift(L, s => ok(s.id)); if (K.length < L.length) put(p, K); }
  const I = rd(join(G, 'index.json')); for (const S of Object.values(I.b || {})) for (const c of Object.values(S)) for (const g in c) c[g] = (c[g] || []).filter(ok); put(join(G, 'index.json'), I);
  if (existsSync(join(M, 'index.json'))) { const J = rd(join(M, 'index.json')); for (const f of readdirSync(M).filter(f => /^\d+\.json$/.test(f))) { const O = rd(join(M, f)); for (const k in O) { O[k] = sift(O[k], s => ok(s.id)); const e = f.replace('.json', ''); if (J[e] && J[e][k] != null) J[e][k] = O[k].length; } put(join(M, f), O); } put(join(M, 'index.json'), J); } console.log(n, 'logs taken out'); }
