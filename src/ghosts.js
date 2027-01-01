// The saved ghosts: real logs (read every night) and perfect play (simulated every night), for every damage spec. No Warcraft Logs points needed.
const KEY = ['50', '75', '95', 'top'], one = s => String(s || '').replace(/\s/g, ''), J = {}, json = u => J[u] || (J[u] = fetch(u + (u.startsWith('data/') ? new URL(import.meta.url).search : '')).then(r => { if (!r.ok) throw new Error('Saved logs could not be loaded.'); return r.json(); }).catch(e => { delete J[u]; throw e; }));
export const sp = x => x.cls + '/' + one(x.spec);
// Warcraft Logs only knows the tree with the most points. A build that plays differently gets its own comparison: a Shockadin is not a Ret paladin
const BUILD = { 'Paladin/Retribution': ['Shockadin', 'Holy Shock'] };
export const buildOf = x => { if (x.build !== undefined) return x.build; const B = BUILD[sp(x)]; return x.build = B && x.you && x.you.casts.filter(c => c.k === B[1]).length >= 2 ? B[0] : null; };
export const specOf = x => buildOf(x) || x.spec;
export const ofBuild = (L, x) => { const B = BUILD[sp(x)]; return B ? L.filter(l => ((l.s[B[1]] || [0, 0])[1] >= 2) === !!buildOf(x)) : L; };
const made = x => ((I && I.m[x.enc]) || {})[x.cls + '/' + buildOf(x)] || 0, SPAN = [[30, 64], [65, 87], [88, 98]];
let I = null; export const ready = async () => I || (I = await Promise.all(['ghosts', 'perfect', 'builds'].map(k => json(`data/${k}/index.json`).catch(() => null))).then(([a, b, m]) => { const o = { m: m || {}, b: (a && a.b) || {}, s: (b && b.specs) || {} }; if (!a || !b) setTimeout(() => { I = null; }, 3e4); return o; }));
// can this ghost be raced on this boss?
export const has = (x, i) => !I ? false : buildOf(x) ? i < 4 && made(x) > 0 : i === 4 ? !!I.s[sp(x).replace('/', '-')] : (((I.b[x.enc] || {})[sp(x)] || {})[KEY[i]] || []).length > 0;
// what each percentile did on this boss, for "x more to the next colour"
export const borders = x => { const o = {}; if (buildOf(x)) return o; const c = ((I || {}).b || {})[x.enc]; for (const k of ['50', '75', '95']) { const L = ((c || {})[sp(x)] || {})[k]; if (L && L.length > 1) o[k] = Math.round(L.reduce((s, q) => s + q[3], 0) / L.length); } return o; };
export const unpack = (s, cls, name = '') => { const rows = (L, n) => { const o = []; for (let i = 0; i < (L || []).length; i += n) o.push(L.slice(i, i + n)); return o; }; return { name, cls, dur: s.dur, dps: s.dps, A: s.A, dmg: rows(s.d, 4), casts: s.c.map(([t, c, e, a, tk]) => ({ t, c, e, a, k: s.A[a].k, ...(tk ? { tk, n: tk.length } : {}) })), dots: s.o, pos: rows(s.p, 3), died: s.x || [], pull: s.pull || null }; };
export async function real(x, i, skip) { const T = ['An average log', 'A purple log', 'An orange log', 'A top log'][i], B = BUILD[sp(x)]; if (buildOf(x)) { const A = ((await json(`data/builds/${x.enc}.json`))[x.cls + '/' + buildOf(x)] || []).filter(s => !skip(s.id) && !skip([s.id[0], s.id[1], null])); return (i === 3 ? [...A].sort((a, b) => b.q - a.q || b.dps - a.dps).slice(0, 5) : A.filter(s => s.q >= SPAN[i][0] && s.q <= SPAN[i][1])).map(s => unpack(s, x.cls, T)); }
  const L = await json(`data/ghosts/${x.enc}/${sp(x).replace('/', '-')}-${KEY[i]}.json`); return L.filter(s => !skip(s.id)).map(s => unpack(s, x.cls, T)).filter(f => !B || f.casts.filter(c => c.k === B[1]).length < 2); }
// a spec can be played in more ways (two-handed or dual wield, with or without a melee weave): take the build that presses the same buttons as you
const mix = p => { const M = {}, add = (k, v) => { M[k] = (M[k] || 0) + v / p.dur; }; for (const c of p.casts) if (c.t >= 0) add(p.A[c.a].k, 1); for (const d of p.dmg) if (p.A[d[1]].t === 'auto') add('swing', .5); return M; };
export const alike = (a, b) => { const A = mix(a), B = mix(b); let ab = 0, aa = 0, bb = 0; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const x = Math.sqrt(A[k] || 0), y = Math.sqrt(B[k] || 0); ab += x * y; aa += x * x; bb += y * y; } return ab / Math.sqrt(aa * bb || 1); };
export async function perfect(x, you) { const s = Math.max(40, Math.min(420, Math.round(x.dur / 20) * 20)), L = await json(`data/perfect/${sp(x).replace('/', '-')}/${s}.json`), B = L.map(b => b.l.map(q => unpack(q, x.cls, 'Perfect play'))); const best = B.sort((a, b) => alike(you, b[0]) - alike(you, a[0]))[0];
  // a hunter who goes without a pet chose Lone Wolf: that is a build, not a mistake
  const pet = p => p.A.findIndex(a => a.k === 'Pet'), i = pet(you); if (x.cls === 'Hunter' && !(i >= 0 && you.dmg.some(d => d[1] === i))) for (const q of best) { const n = pet(q); q.dmg = q.dmg.filter(d => d[1] !== n); }
  return best; }
