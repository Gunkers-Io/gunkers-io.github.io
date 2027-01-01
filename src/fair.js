// A parse without the tricks. An Infernal is one summon an hour, outdoors only: it says nothing about how somebody plays.
// The Infernal's damage comes off for everybody: off this kill, and off the logs it is ranked against (as much as logs of that level had on average).
export const TRICK = /^(Infernal|Doomguard|Inferno)$/;
// Pendulum of Doom gives a hunter's pet its double attack speed, and one half of the axe no longer drops. What it adds can't be cut out of a log, so it is only named
export const AXE = 9425;
const mean = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0, AT = [47, 76, 93, 99.5];
const part = p => { let a = 0, t = 0; if (p.sum) for (const k in p.sum) { t += p.sum[k][0]; if (TRICK.test(k)) a += p.sum[k][0]; } else for (const q of p.dmg) { t += q[2]; if (TRICK.test(p.A[q[1]].k)) a += q[2]; } return t ? a / t : 0; };
export function fair(x) { if (x.cls !== 'Warlock' || x.pct == null) return null; const G = x._g || [], mine = part(x.you), S = AT.map((q, i) => [q, G[i] && G[i].length ? mean(G[i].map(part)) : null]).filter(s => s[1] != null), share = q => { if (!S.length || q <= S[0][0]) return S.length ? S[0][1] : 0; for (let i = 1; i < S.length; i++) if (q <= S[i][0]) { const [a, b] = [S[i - 1], S[i]]; return a[1] + (b[1] - a[1]) * (q - a[0]) / (b[0] - a[0]); } return S[S.length - 1][1]; };
  const L = (x._l || []).map(l => l.d ? l : { q: l.q, d: (l.pet || 0) + Object.values(l.s || {}).reduce((a, v) => a + v[0], 0) }).filter(l => l.q != null && l.d > 0), Q = L.map(l => l.q), V = L.map(l => l.d); AT.forEach((q, i) => { if (G[i] && G[i].length) { Q.push(q); V.push(mean(G[i].map(g => g.dps))); } }); const part_ = Math.round(100 * mine); if (Q.length < 12) return mine > .005 ? { enc: x.enc, uid: x.uid, s: x.s, used: true, part: part_, raw: x.pct, q: null } : null; Q.sort((a, b) => a - b); V.sort((a, b) => a - b);
  // damage to parse, with and without the trick
  const curve = f => { let hi = 0; return Q.map((q, i) => [q, hi = Math.max(hi, f(q, V[i]))]); }, find = (C, d) => { if (d <= C[0][1]) return C[0][0] * d / C[0][1]; for (let i = 1; i < C.length; i++) if (d <= C[i][1]) { const [a, b] = [C[i - 1], C[i]]; return a[0] + (b[0] - a[0]) * (d - a[1]) / Math.max(1, b[1] - a[1]); } return 100; }, d = x.you.dps || x.wcl; if (!d) return null;
  const q = find(curve((q, v) => v * (1 - share(q))), d * (1 - mine)) - find(curve((q, v) => v), d); return { enc: x.enc, uid: x.uid, s: x.s, used: mine > .005, part: part_, raw: x.pct, q: Math.max(0, Math.min(100, Math.round(x.pct + q))) }; }
// one raider: what changed, and on which bosses
export function fairOf(R) { const L = (R || []).map(r => r.x).filter(x => x.kill).map(fair).filter(Boolean); if (!L.length) return null; const U = L.filter(f => f.used); return { L, used: U }; }
// ---- a parse counted again with every Infernal taken out, the raider's own and everybody else's, and everybody ranked again
// c: clean share of the logs per parse band, for bugged kills and the rest (tools/rank.mjs)
const TO = [25, 50, 75, 90, 95, 100], under = (c, q) => { let s = 0, a = 0; for (let i = 0; i < 6; i++) { s += c[i] * Math.max(0, Math.min(q, TO[i]) - a); a = TO[i]; } return s; };
const shareOf = l => { const all = (l.pet || 0) + Object.values(l.s || {}).reduce((a, r) => a + r[0], 0), t = Object.entries(l.s || {}).reduce((a, [k, r]) => a + (TRICK.test(k) ? r[0] : 0), 0); return [all, all ? t / all : 0]; };
// where a number stands in a weighted list: [dps, weight] > 0 to 100, straight between two logs
const stand = (L, d) => { const S = [...L].sort((a, b) => a[0] - b[0]), sum = S.reduce((a, x) => a + x[1], 0); let c = 0; const P = S.map(x => { const at = c + x[1] / 2; c += x[1]; return [x[0], 100 * at / sum]; }); if (d <= P[0][0]) return P[0][1] * d / P[0][0]; for (let i = 1; i < P.length; i++) if (d <= P[i][0]) { const [a, b] = [P[i - 1], P[i]]; return a[1] + (b[1] - a[1]) * (d - a[0]) / Math.max(1, b[0] - a[0]); } return 100; };
export function rerank(x, c) { const q = x.pct; if (q == null) return null; let v = q;
  if (x.cls === 'Warlock') { const d = x.you.dps || x.wcl, L = (x._l || []).filter(l => l.q != null && l.q < 99).map(l => { const [all, p] = shareOf(l), y = l.d || all; return { q: l.q, d: y, k: y * (1 - p) }; }).filter(l => l.d > 0).sort((a, b) => a.q - b.q), T = ((x._g && x._g[3]) || []).filter(g => g.dps), mine = part(x.you);
    if (d && T.length && L.length >= 3) { // every log stands for the parses around it, the five best ones for the last percent
      const W = [...L.map((l, i) => [l.d, l.k, (i < L.length - 1 ? (l.q + L[i + 1].q) / 2 : 99) - (i ? (L[i - 1].q + l.q) / 2 : 0)]), ...T.map(g => [g.dps, g.dps * (1 - part(g)), 1 / T.length])];
      if (mine > .005 || W.some(w => w[1] < w[0] * .995)) v = q + stand(W.map(w => [w[1], w[2]]), d * (1 - mine)) - stand(W.map(w => [w[0], w[2]]), d); } else if (mine > .005) return null; }
  if (c) v = 100 * under(c, Math.max(0, v)) / under(c, 100); return Math.max(0, Math.min(q >= 100 ? 100 : 99, Math.round(v))); }
