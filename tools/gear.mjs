// What strong logs of every spec wear and enchant: data/brief/gear.json. Needs no Warcraft Logs, it reads the nightly kills
// node tools/gear.mjs <benchmarks folder> <site data folder>, after clean.mjs. Names come from the sim's item list and, when it is there, <benchmarks>/gear-names.json (tools/gear-names.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { bookOf, bad } from './clean.mjs';
export const STRONG = 75, TOP = 6, LEAST = 8, zone = e => +e >= 3483 && +e <= 3491 ? 'barrow' : +e >= 3337 && +e <= 3349 ? 'hyjal' : null, SKIP = new Set([3, 18]), pair = s => s === 11 ? 10 : s === 13 ? 12 : s;
const Q = { poor: 0, common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5 }, pc = (a, n) => n ? Math.round(100 * a / n) : 0, med = L => L.length ? L.slice().sort((a, b) => a - b)[L.length >> 1] : null;
// id > [name, icon, quality] and enchant id > name, from files only
export function namesFrom(db, extra) {
  const i = {}, e = {}; let part = '', icons = []; for (const l of String(db || '').split('\n')) { const h = l.match(/^WL\.(\w+) = (.*)$/); if (h) { part = h[1]; if (part === 'ITEM_ICONS') icons = JSON.parse(h[2].replace(/;\s*$/, '')).names; continue; } const m = (part === 'ITEMS' || part === 'ENCHANTS') && l.match(/^\s*(\d+): (\{.*\}),?\s*$/); if (!m) continue; const o = JSON.parse(m[2]); if (part === 'ITEMS') i[m[1]] = [o.name, icons[o.icon] || '', Q[o.quality] ?? 1]; else e[m[1]] = o.name; }
  return { i: { ...i, ...(extra && extra.i) }, e: { ...e, ...(extra && extra.e) } };
}
const fresh = () => ({ n: 0, il: [], off: 0, s: {} }), slot = () => ({ n: 0, any: 0, il: [], i: {}, e: {}, e2: {}, n2: 0 });
// one raider of one strong kill into the sums of their spec. Two rings count as one place, so do two trinkets
export function count(t, p) {
  const two = !p.gear.some(g => g[0] === 16), seen = new Set(); t.n++; if (p.il) t.il.push(p.il); if (!two) t.off++;
  for (const [s0, id, il, en] of p.gear) { if (SKIP.has(s0) || !id) continue; const s = pair(s0), o = t.s[s] ||= slot(), k = s + '.' + id; if (il) o.il.push(il); if (!seen.has(s)) { o.n++; seen.add(s); } if (!seen.has(k)) { seen.add(k); const x = o.i[id] ||= [[], []]; x[0].push(p.pct); x[1].push(il); } if (en) { o.any++; o.e[en] = (o.e[en] || 0) + 1; } if (s === 15 && two) { o.n2++; if (en) o.e2[en] = (o.e2[en] || 0) + 1; } }
}
// shares are % of the logs that wear something in that slot
export function squeeze(t) {
  const E = (m, n) => Object.entries(m).map(([id, c]) => [+id, pc(c, n)]).filter(q => q[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 8), s = {};
  for (const [k, o] of Object.entries(t.s)) { const L = Object.entries(o.i).map(([id, x]) => [+id, pc(x[0].length, o.n), Math.round(med(x[0])), med(x[1]), x[0].length]).sort((a, b) => b[4] - a[4]), rest = L.slice(TOP).filter(q => q[4] > 1 && q[1] >= 1); s[k] = { n: o.n, il: med(o.il), i: L.slice(0, TOP).map(q => q.slice(0, 4)), any: k === '10' || k === '12' ? 0 : pc(o.any, o.n), e: k === '10' || k === '12' ? [] : E(o.e, o.n) }; if (rest.length) s[k].r = Object.fromEntries(rest.map(q => [q[0], q[1]])); if (k === '15' && o.n2 >= 5 && o.n2 < o.n * .95) s[k].two = { n: o.n2, e: E(o.e2, o.n2) }; }
  return { n: t.n, il: Math.round(med(t.il) * 10) / 10, off: pc(t.off, t.n), s };
}
export function build(src, names) {
  const B = bookOf(src), T = {}, both = {}, K = {};
  for (const e of readdirSync(join(src, 'kills'))) { const z = zone(e); if (!z) continue; for (const f of readdirSync(join(src, 'kills', e))) { const d = JSON.parse(readFileSync(join(src, 'kills', e, f), 'utf8')); for (const p of d.players) { if (!p.spec || !p.gear || !p.gear.length || !(p.pct >= STRONG) || bad(B, d.code, d.fight, p.p)) continue; const k = `${p.cls}-${p.spec}`.replace(/\s/g, ''); count((T[z] ||= {})[k] ||= fresh(), p); count(both[k] ||= fresh(), p); for (const g of p.gear) if (g[0] === 16 || g[0] === 17) { const q = K[g[1]] ||= [0, 0]; q[0]++; if (g[3]) q[1]++; } } } }
  // a spec with few strong logs in one raid borrows the other raid's. all: 1 says so
  const o = { v: 1, z: {} }; for (const z of ['hyjal', 'barrow']) { o.z[z] = {}; for (const k in both) { const own = (T[z] || {})[k], t = own && own.n >= LEAST ? own : both[k]; if (t.n >= LEAST) o.z[z][k] = { ...squeeze(t), ...(t === own ? {} : { all: 1 }) }; } }
  // shields and weapons take an enchant, a book in the off hand or a relic may not: how often this exact item has one, over all specs
  o.k = Object.fromEntries(Object.entries(K).filter(([, q]) => q[0] >= 4).map(([id, q]) => [id, pc(q[1], q[0])]));
  const I = new Set(), N = new Set(); for (const S of Object.values(o.z)) for (const t of Object.values(S)) for (const q of Object.values(t.s)) { q.i.forEach(x => I.add(x[0])); [...q.e, ...((q.two && q.two.e) || [])].forEach(x => N.add(x[0])); }
  const has = (L, m) => Object.fromEntries([...L].filter(id => m[id]).map(id => [id, m[id]])); o.names = { i: has(I, names.i), e: has(N, names.e) }; o.no = { i: [...I].filter(id => !names.i[id]), e: [...N].filter(id => !names.e[id]) }; return o;
}
if (process.argv[1] && process.argv[1].endsWith('gear.mjs')) { const [, , src, D] = process.argv, rd = f => { try { return readFileSync(f, 'utf8'); } catch { return ''; } }, o = build(src, namesFrom(rd(fileURLToPath(new URL('../sim/data/item-db.js', import.meta.url))), JSON.parse(rd(join(src, 'gear-names.json')) || 'null'))), no = o.no; delete o.no; mkdirSync(join(D, 'brief'), { recursive: true }); const s = JSON.stringify(o); writeFileSync(join(D, 'brief', 'gear.json'), s); console.log(Object.values(o.z).map(x => Object.keys(x).length).join('+'), 'specs with their usual gear,', Math.round(s.length / 1000), 'kB. Without a name:', no.i.length, 'items and', no.e.length, 'enchants'); }
