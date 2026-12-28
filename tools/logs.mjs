// The collected kills, sorted per boss and spec for the parse table of review.html. No names are in the source and none are written.
// node tools/logs.mjs <benchmarks folder> <out folder>
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { join } from 'node:path';
import { CONSUMABLE } from '../src/group.js';
const [, , src, out] = process.argv, BUFF = /^(Greater )?Blessing of|Arcane (Brilliance|Intellect)|Gift of the Wild|Mark of the Wild|Fortitude|Battle Shout|Trueshot|Leader of the Pack|Moonkin/; let n = 0;
for (const boss of readdirSync(join(src, 'kills'))) { const S = {}; for (const f of readdirSync(join(src, 'kills', boss))) { let d; try { d = JSON.parse(readFileSync(join(src, 'kills', boss, f), 'utf8')); } catch { continue; } for (const p of d.players) { if (p.role !== 'dps' || p.pct == null || !p.spec) continue; const pets = Object.values(p.pets || {}).reduce((a, b) => a + b, 0);
      (S[p.cls + '-' + p.spec.replace(/\s/g, '')] ||= []).push({ q: Math.floor(p.pct), d: Math.round(p.dps), t: d.dur, il: p.il, n: p.n, x: p.died, s: Object.fromEntries(Object.entries(p.s).filter(([, v]) => v[0] > 2 || v[1]).map(([k, v]) => [k, [v[0], v[1], v[2], v[4]]])), up: p.up, ...(pets ? { pet: Math.round(pets) } : {}), own: p.own.filter(k => CONSUMABLE.test(k) && !/XP Boost/.test(k)), raid: p.raid.filter(k => BUFF.test(k)) }); } }
  mkdirSync(join(out, boss), { recursive: true }); for (const k in S) { writeFileSync(join(out, boss, k + '.json'), JSON.stringify(S[k])); n += S[k].length; } }
// spell and elixir icons by name, from the saved ghosts
const I = {}; for (const boss of readdirSync(join(src, 'ghosts'))) { if (!/^\d+$/.test(boss)) continue; for (const f of readdirSync(join(src, 'ghosts', boss))) { let L; try { L = JSON.parse(readFileSync(join(src, 'ghosts', boss, f), 'utf8')); } catch { continue; } for (const g of L) for (const [k, i] of g.pull || []) if (i) I[k] = i.replace('.jpg', ''); } } writeFileSync(join(out, 'icons.json'), JSON.stringify(I));
console.log(n, 'players', Object.keys(I).length, 'icons');
