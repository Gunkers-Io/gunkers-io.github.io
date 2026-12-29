// You against a group of logs, not one. Pure functions, no page code.
import { duel } from './duel.js';
import { CHANNEL } from './read.js';
export const CONSUMABLE = /elixir|flask|juju|well fed|winterfall|firewater|shadow power|supreme power|fire power|frost power|greater strength|greater agility|greater arcane|mageblood|^owl|zanza|r\.o\.i\.d\.s|ground scorpok|cerebral cortex|gizzard gum|lung juice|potion|restore mana|dark rune|demonic rune|healthstone|sapper|dynamite|grenade|bomb|scroll|gift of arthas|rumsey|nightfin|dragonbreath chili|mana ruby|mana citrine|thistle tea|mighty rage|distilled wisdom|chromatic resistance|greater armor|greater intellect|kreeg's|sunfruit|gordok/i;
// the log names a buff, not the bottle: Flask of Supreme Power shows up as "Supreme Power". Checked on 521 pulls of three raids
const BOTTLE = { 'Supreme Power': 'Flask of Supreme Power', 'Distilled Wisdom': 'Flask of Distilled Wisdom', 'Chromatic Resistance': 'Flask of Chromatic Resistance', 'Well Fed': 'Food' };
export const bottle = k => BOTTLE[k] || k, kindOf = k => k === 'Well Fed' ? 'food' : /^flask/i.test(bottle(k)) ? 'flask' : /rumsey|kreeg|gordok|sunfruit|gift of arthas/i.test(k) ? 'extra' : 'elixir';
const mean = L => L.length ? L.reduce((s, v) => s + v, 0) / L.length : 0, need = n => Math.max(1, Math.ceil(n * .6));
// a spell that hits hard and burns a little is judged by its casts, not by its burn
const dot = x => x.up != null && x.nd >= x.hd;
// one number per habit: ticks for a channel, uptime for a DoT, else how often. Counts are per 3 minutes
export const measure = (x, T, t) => !x ? 0 : t === 'pet' ? (x.d ? 100 : 0) : x.ch ? x.tk / T * 180 : dot(x) ? x.up : (t === 'auto' ? x.h : x.c || x.h + x.n) / T * 180;
export const unit = (x, t) => t === 'pet' ? 'had' : x && x.ch ? 'ticks' : x && dot(x) ? 'up' : t === 'auto' ? 'swings' : x && !x.c ? 'hits' : 'casts';
export function group(you, foes, room, boss) {
  const D = foes.map(f => duel(you, f, room, boss)).sort((a, b) => Math.abs(a.foe.dur - you.dur) - Math.abs(b.foe.dur - you.dur)), n = D.length, own = mean(D.map(d => d.dps.you)) || 1, keys = [...new Set(D.flatMap(d => d.rows.map(r => r.k)))];
  const R = keys.map(k => { const L = D.map(d => d.rows.find(r => r.k === k)), any = L.find(r => r && r.o) || L.find(Boolean), t = any.t, y = (L.find(r => r && r.y) || {}).y, gap = mean(L.map(r => r ? r.gap : 0)), more = L.filter(r => r && r.gap > Math.max(2, own * .006)).length, used = L.filter(r => r && r.o && (r.o.c || r.o.d)).length, do_ = (D.flatMap(d => d.issues).find(i => i.k === k) || {}).do, u = unit(any.o || y, t);
    return { k, i: any.i, t, u, pct: 100 * gap / own, more, used, n, sure: more >= need(n), do: do_, you: measure(y, D[0].T, t), they: mean(L.filter(r => r && r.o).map((r, i) => measure(r.o, D[L.indexOf(r)].T, t))) * (t === 'pet' ? used / n : 1), tick: any.o && any.o.ch ? [y && y.ch ? y.tk / y.ch : 0, mean(L.filter(r => r && r.o && r.o.ch).map(r => r.o.tk / r.o.ch))] : null }; }).sort((a, b) => b.pct - a.pct);
  const N = 90, line = (p, k, T) => { const o = new Float64Array(N + 1), z = p.A.findIndex(a => a.k === k); let s = 0; if (z < 0) return o; for (const d of p.dmg) if (d[1] === z && d[0] <= T) { o[Math.min(N, Math.ceil(d[0] / T * N))] += d[2]; s += d[2]; } for (let i = 1; i <= N; i++) o[i] += o[i - 1]; if (s) for (let i = 0; i <= N; i++) o[i] /= s; return o; };
  // how far behind, in % of your own damage, per spell, over the fight
  const S = {}; for (const r of R) { const o = new Float64Array(N + 1); for (const d of D) { const x = d.rows.find(q => q.k === r.k); if (!x) continue; const a = line(you, r.k, d.T), b = line(d.foe, r.k, d.T); for (let i = 0; i <= N; i++) o[i] += 100 * (b[i] * x.eq - a[i] * x.you) / own / n; } S[r.k] = [...o]; }
  return { D, n, own, rows: R, series: S, N, play: mean(D.map(d => d.gap)), raw: mean(D.map(d => d.dps.raw)) - you.dps, pct: 100 * mean(D.map(d => d.gap)) / own, idle: { you: D[0].idle.you, they: mean(D.map(d => d.idle.foe)) } };
}
// what they had at the pull. usual: at least three in five had it
export function pulls(me, L) { const n = L.length, C = {}; for (const p of L) for (const a of p) (C[a[0]] = C[a[0]] || { k: a[0], i: a[1], c: 0 }).c++; const mine = new Map(me.map(a => [a[0], a[1]])); return { n, miss: Object.values(C).filter(x => x.c >= need(n) && !mine.has(x.k)).sort((a, b) => b.c - a.c), have: [...mine].map(([k, i]) => ({ k, i, c: (C[k] || { c: 0 }).c })).sort((a, b) => b.c - a.c) }; }
// the gap to what they really did: play, preparation, and what we can not split
export function split(G, miss) { const raw = Math.max(G.raw, G.play, 1), play = Math.max(0, G.play), prep = Math.min(Math.max(0, raw - play), .03 * miss * G.own), s = [play, prep, raw - play - prep].map(v => Math.round(100 * v / raw)); s[2] = 100 - s[0] - s[1]; return s; }
