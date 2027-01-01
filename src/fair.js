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
