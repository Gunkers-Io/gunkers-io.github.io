// What somebody brought: food, flask, elixirs and jujus at the pull, a potion or rune in the fight, oil or a stone on the weapon.
// It is shown next to the play score and never changes it: the play score counts hits at their usual size, so elixirs are already out of it
import { CONSUMABLE, bottle, kindOf } from './group.js';
// pressed in the fight. The log names the effect: a mana potion shows up as Restore Mana
export const POTION = /potion|^restore (mana|energy)$|^mighty rage$|^great rage$|^(dark|demonic) rune$/i, NOOIL = /^(Rogue|Shaman)$/;
// what goes on the weapon of this class
export const edge = (c, s) => c === 'Warrior' || (c === 'Druid' && /Feral|Guardian/.test(s || '')) ? 'Weapon stone' : c === 'Hunter' ? 'Weapon oil or stone' : 'Weapon oil';
const ORDER = { flask: 0, elixir: 1, food: 2, extra: 3 };
export const atPull = L => [...new Set((L || []).filter(k => CONSUMABLE.test(k) && !/XP Boost|potion|healthstone|sapper|dynamite|grenade|bomb|dragonbreath|scroll|^restore|rune$|mana ruby|citrine|thistle|mighty rage/i.test(k)))].sort((a, b) => ORDER[kindOf(a)] - ORDER[kindOf(b)] || a.localeCompare(b));
// u: what strong logs of this spec bring (tools/cons.mjs): food, flask, pot, oil in % of logs, el: how many elixirs, top: [[name, share]]
// Something counts as usual when at least half of them have it. oil undefined: not read. n of of: how much of the usual was there, more is not better
export const usual = u => ({ food: 1, flask: u.flask >= 50 ? 1 : 0, el: u.el, pot: u.pot >= 50 ? 1 : 0, oil: u.oil >= 50 ? 1 : 0 });
export function brought(pull, pots, oil, u) { const L = atPull(pull), is = t => L.filter(k => kindOf(k) === t), g = { food: is('food').length ? 1 : 0, flask: is('flask').length ? 1 : 0, el: is('elixir').length, pot: pots.length ? 1 : 0, oil: oil === undefined ? null : oil ? 1 : 0 }, had = L.map(bottle); if (!u) return { g, had, pots, n: null, of: null, miss: [] };
  const w = usual(u), K = ['food', 'flask', 'el', 'pot', ...(oil === undefined ? [] : ['oil'])], of = K.reduce((s, k) => s + w[k], 0), n = K.reduce((s, k) => s + Math.min(w[k], g[k]), 0), name = t => u.top.filter(([k]) => kindOf(k) === t && !L.includes(k)).map(q => bottle(q[0])), miss = []; if (!g.food) miss.push('Food'); if (w.flask && !g.flask) miss.push(name('flask')[0] || 'Flask'); const gap = Math.max(0, w.el - g.el), nm = name('elixir').slice(0, gap); miss.push(...nm); if (nm.length < gap) miss.push('One more elixir'); if (w.pot && !g.pot) miss.push('Potion in the fight'); if (w.oil && g.oil === 0) miss.push('Weapon oil or stone'); return { g, had, pots, n, of, miss }; }
