// One simulated fight -> what a log reader would have seen. Used by simghost.js and by the checks.
var SIMNAME = { curseOfElements: 'Curse of the Elements', corruption: 'Corruption', baneOfAgony: 'Bane of Agony', baneOfDoom: 'Bane of Doom', siphonLife: 'Siphon Life', wrack: 'Wrack', shadowBolt: 'Shadow Bolt', lifeTap: 'Life Tap', immolate: 'Immolate', searingPain: 'Searing Pain', soulFire: 'Soul Fire', incinerate: 'Incinerate', conflagrate: 'Conflagrate', shadowburn: 'Shadowburn', deathCoil: 'Death Coil', drainSoul: 'Drain Soul', drainLife: 'Drain Life' };
var SIMICON = { corruption: 'spell_shadow_abominationexplosion', baneOfAgony: 'spell_shadow_curseofsargeras', siphonLife: 'spell_shadow_requiem', wrack: 'ability_deathknight_hemorrhagicfever', shadowBolt: 'spell_shadow_shadowbolt', lifeTap: 'spell_shadow_burningspirit', curseOfElements: 'spell_shadow_chilltouch', immolate: 'spell_fire_immolation', searingPain: 'spell_fire_soulburn', soulFire: 'spell_fire_fireball02', conflagrate: 'spell_fire_fireball', shadowburn: 'spell_shadow_scourgebuild', deathCoil: 'spell_shadow_deathcoil', baneOfDoom: 'spell_shadow_auraofdarkness', incinerate: 'spell_fire_burnout' };
function simSides(WL, Desk, j) {
  var gb = Desk.gb(Desk.starter(j.build)), once = WL.simulateOnce, cap = null, out = [];
  WL.simulateOnce = function (b, r, c, x) { if (!cap) cap = [b, r, c, x]; return once(b, r, c, x); };
  try { Desk.run({ b: j.build, gb: gb, c: 0, n: 1, race: 'troll' }); } finally { WL.simulateOnce = once; }
  if (!cap) throw new Error('The sim did not start.');
  for (var i = 0; i < (j.n || 5); i++) { var x = {}; for (var k in cap[3]) x[k] = cap[3][k]; x.seed = 1000 + i * 7919; x.duration = j.dur; x.log = true; out.push(simSide(once(cap[0], cap[1], cap[2], x), j.dur)); }
  return out;
}
function simSide(r, dur) {
  var A = [], ix = {}, dmg = [], casts = [], ch = null, open = {}, dots = {}, r2 = function (v) { return Math.round(v * 100) / 100; };
  function num(k, pet) { var n = pet ? 'Pet' : SIMNAME[k] || k; if (ix[n] == null) { ix[n] = A.length; A.push(pet ? { k: n, i: 'spell_shadow_summonsuccubus', t: 'pet' } : { k: n, i: SIMICON[k] || (self_icons()[k] || '') }); } return ix[n]; }
  r.log.forEach(function (e) {
    if (e.t < 0 || e.t > dur) return; var pet = /^pet:/.test(e.spell || '') || e.pet, k = String(e.spell || '').replace(/^dot:/, '');
    if (e.type === 'cast' && !pet) { if (ch) { ch.e = r2(Math.min(ch.e, e.t)); ch = null; } var c = { t: r2(e.t), c: r2(e.t + (e.castTime || 0)), k: SIMNAME[k] || k, a: num(k) }; c.e = r2(e.t + Math.max(e.castTime || 0, e.gcd || 1.4)); if (e.channel) { c.n = 0; c.tk = []; c.e = r2(e.t + e.channel); ch = c; } casts.push(c); }
    if (e.dmg > 0) { var tick = e.type === 'tick'; dmg.push([r2(e.t), num(k, pet), Math.round(e.dmg), (tick ? 1 : 0) + 2 + (e.crit ? 4 : 0)]); if (tick && ch && ch.a === ix[SIMNAME[k] || k]) { ch.n++; ch.tk.push(r2(e.t)); } if (tick && !e.extra && k !== 'wrack' && !pet) (open[SIMNAME[k] || k] = open[SIMNAME[k] || k] || []).push(e.t); }
  });
  Object.keys(open).forEach(function (k) { var T = open[k], W = [], per = 3; if (T.length < 4) return; var g = T.slice(1).map(function (t, i) { return t - T[i]; }).sort(function (a, b) { return a - b; }); per = Math.max(1, g[g.length >> 1]); T.forEach(function (t) { var z = W[W.length - 1]; if (z && t - z[1] <= per * 1.5) z[1] = r2(t); else W.push([r2(Math.max(0, t - per)), r2(t)]); }); dots[k] = { per: per, w: W }; });
  dmg.sort(function (a, b) { return a[0] - b[0]; });
  return { name: 'Perfect play', cls: 'Warlock', dur: dur, dps: Math.round(dmg.reduce(function (s, d) { return s + d[2]; }, 0) / dur), A: A, dmg: dmg, casts: casts, dots: dots, pos: [], died: [], sim: 1 };
}
function self_icons() { return {}; }
