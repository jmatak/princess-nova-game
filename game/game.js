// The battle: rules, powers, shadows, bosses and how the arena is drawn. Screens and story are in ui.js.
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), lerp = (a, b, k) => a + (b - a) * k;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- Saved progress (this device only) ----------
const KEY = 'princess-nova-1';
const fresh = () => ({ w: { star: 1 }, lv: 1, xp: 0, bonus: { hp: 0, dmg: 0, spd: 0, cd: 0, mag: 0 } });
let save = { points: [], v: [], pages: [], ends: [], best: 0, stars: 0, capes: ['ljubicasta'], cape: 'ljubicasta', diff: 1, sound: true, music: true, hints: true, at: 0, hero: 'nova', crowns: [0, 0, 0, 0, 0], sky: Array(20).fill(0), ach: [], tot: { kills: 0, boss: 0, chest: 0, combo: 0 }, day: '', dayBest: 0 };
const load = o => { if (o && typeof o === 'object') save = { ...save, ...o, tot: { ...save.tot, ...(o.tot || {}) } }; };
try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) { }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } };
const known = () => save.points.length > 4; // Lira's name stays a secret until chapter four is over
const NEED = 9, bond = () => save.v.reduce((a, b) => a + (b || 0), 0) + save.pages.length;
const sky = (c, i) => save.sky[c * 5 + i];

// ---------- Powers ----------
const P = {
  star: { n: 'Zvjezdana čarolija', max: 5, d: l => l ? `Zvijezda u svakom udaru: ${1 + Math.floor((l + 1) / 2)}. I jače pogađaju` : 'Zvijezda koja sama traži sjene' },
  galaxy: { n: 'Galaktička energija', max: 5, d: l => l ? `Oko nje kruži još više galaksija: ${l + 2}` : 'Dvije male galaksije kruže i tjeraju sjene' },
  moon: { n: 'Mjesečev bumerang', max: 5, d: l => l ? 'Jači srp koji probija sve sjene' : 'Srp mjeseca leti kroz sjene i vraća se' },
  meteor: { n: 'Kiša meteora', max: 5, d: l => l ? `Više meteora odjednom: ${l + 2}` : 'Meteori padaju s neba ravno na sjene' },
  aurora: { n: 'Aurora', max: 5, d: l => l ? 'Širi i jači krug polarne svjetlosti' : 'Krug svjetlosti koji usporava i peče sjene' },
  flight: { n: 'Letenje', max: 5, d: l => l ? 'Još brže kretanje i jači trag od zvjezdane prašine' : 'Brže kretanje i svjetlucav trag koji peče sjene' },
  shield: { n: 'Neuništivi štit', max: 5, d: l => l ? 'Štit se brže vraća i jače odbija' : 'Upije udarac i odbaci sjene. Vraća se sam' },
  teleport: { n: 'Teleportacija', max: 5, d: l => l ? 'Češći skokovi i jači prasak' : 'Skok kroz sjene na gumb. Ostavlja prasak' },
  boom: { n: 'Nova Explosion', max: 5, d: () => 'Puni se brže i pogađa jače' },
  heart: { n: 'Kraljevsko srce', max: 5, d: () => '+20 života i polagano liječenje' },
  power: { n: 'Kozmička snaga', max: 5, d: () => 'Sve moći pogađaju 12 % jače' },
  tempo: { n: 'Brza čarolija', max: 5, d: () => 'Sve moći rade 8 % češće' },
  magnet: { n: 'Zvjezdani magnet', max: 3, d: () => 'Zvijezde ti dolaze iz veće daljine' }
};
const COMBO = {
  sazvijezde: { n: 'Zviježđe', ic: 'star', from: ['star', 'magnet'], d: 'Svaka se zvijezda pri udaru rasprsne na tri' },
  mlijecna: { n: 'Mliječna staza', ic: 'galaxy', from: ['galaxy', 'power'], d: 'Drugi, veći prsten galaksija' },
  punimj: { n: 'Puni mjesec', ic: 'moon', from: ['moon', 'flight'], d: 'Ogromni srpovi koji pogađaju dvostruko jače' },
  supernova: { n: 'Supernova', ic: 'meteor', from: ['meteor', 'boom'], d: 'Svaki meteor eksplodira dvostruko šire' },
  polarna: { n: 'Polarna noć', ic: 'aurora', from: ['aurora', 'tempo'], d: 'Aurora prekrije pola ekrana i zaustavlja metke' },
  oklop: { n: 'Krunski oklop', ic: 'shield', from: ['shield', 'heart'], d: 'Kad štit pukne, puca i mala Nova Explosion' }
};
const FROM = { shield: 2, teleport: 3, galaxy: 1, meteor: 1, aurora: 2 }; // first chapter in which a power can appear

// kind: life, speed, radius, damage, stars
const FOES = { blob: [14, 50, 12, 8, 1], bat: [9, 92, 11, 6, 1], golem: [75, 34, 22, 16, 4], mag: [26, 42, 13, 7, 2], trn: [30, 48, 15, 14, 2], zrcalo: [230, 0, 24, 8, 8] };
const FOEMUL = [1.25, 3, 6.5, 12, 21];
const BOSS = {
  cuvar: { n: 'Čuvar sjena', hp: 1600, r: 36, spd: 34, a: ['ring', 'dash', 'summon'], kind: 'blob' },
  kraljica: { n: 'Kraljica trnja', hp: 4200, r: 38, spd: 26, a: ['rain', 'aim', 'summon', 'ring'], kind: 'bat' },
  leptirica: { n: 'Gutačica svjetla', hp: 10000, r: 38, spd: 48, a: ['spiral', 'dash', 'rain', 'dash'], kind: 'bat' },
  odraz: { n: 'Savršeni odraz', hp: 15500, r: 19, spd: 66, a: ['aim', 'blink', 'ring', 'dash', 'blink', 'spiral'], kind: 'mag', art: 'odraz-smile' },
  umbra: { n: 'Umbra', hp: 30000, r: 28, spd: 46, a: ['blink', 'ring', 'rain', 'spiral', 'aim', 'summon'], kind: 'trn', art: 'umbra-mad' }
};
const TIERS = [[20, 'Lijepo!', 4], [50, 'Sjajno!', 8], [90, 'Zvjezdano!', 14], [140, 'Galaktički!', 22], [200, 'Nezaustavljiva!', 35], [300, 'Legenda!', 60]];

const cv = $('stage'), X = cv.getContext('2d', { alpha: false }); let W, H, Z, DPR, vig, dark;
function size() {
  DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; Z = clamp(Math.min(W, H) / 380, .75, 1.8);
  vig = mk(128, 128); const c = vig.getContext('2d'), g = c.createRadialGradient(64, 64, 36, 64, 64, 92); g.addColorStop(0, 'rgba(10,2,34,0)'); g.addColorStop(1, 'rgba(10,2,34,.78)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); dark = mk(Math.ceil(W / 3), Math.ceil(H / 3));
}
let G = null, state = 'menu', fails = 0;

// o: {ch, build} for the story, {endless:true, mod} for the endless night
function begin(o) {
  const endless = !!o.endless, ch = endless ? o.th ?? Math.floor(rnd(5)) : o.ch, C = CHAPTERS[ch], b = endless ? fresh() : JSON.parse(JSON.stringify(o.build)), hero = endless ? save.hero : 'nova';
  if (hero === 'lira') b.w = { moon: 1 }; if (sky(0, 4)) b.w[hero === 'lira' ? 'moon' : 'star'] = Math.max(2, b.w[hero === 'lira' ? 'moon' : 'star'] || 0); if (sky(1, 4)) b.w.flight = Math.max(1, b.w.flight || 0);
  G = { o, ch: endless ? 1 : ch, endless, mod: o.mod ?? -1, hero, t: 0, build: b, x: 0, y: 0, face: 1, mv: 0, moved: 0, boomHinted: 0, aim: 0, inv: 1, foes: [], shots: [], bad: [], gems: [], fx: [], txt: [], trail: [], pages: [], areas: [], chests: [], meteors: [], theme: C.theme, spawn: 1, charge: 30, cd: { star: .3, moon: .6, trail: 0, tele: 0, meteor: 1.5, aurora: 0 }, sh: 0, shCd: 0, orb: 0, orbs: [], kills: 0, earned: 0, combo: 0, comboT: 0, best: 0, tier: 0, shake: 0, flash: 0, boss: null, phase: 'goal', goal: { ...C.goal, done: 0 }, roll: 1 + sky(3, 1), found: 0, bossN: 0, elite: 24, revive: sky(2, 4), assist: endless ? 0 : fails * .1, ts: 1, cine: 0, rig: makeRig(), cam: { x: 0, y: 0, z: 1.25 }, said: 0, barkT: 0, chain: 0 };
  G.stats = stats(); G.hp = G.stats.hp;
  if (!endless) {
    if (C.goal.type === 'lanterns') G.lamps = [0, 1, 2, 3].map(i => { const a = i * TAU / 4 + rnd(-.4, .4), d = 370 + i * 60; return { x: Math.cos(a) * d, y: Math.sin(a) * d, p: 0 }; });
    if (C.goal.type === 'mirrors') for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + rnd(.3, .9), d = 300 + i * 40; foe('zrcalo', Math.cos(a) * d, Math.sin(a) * d); }
    if (C.goal.type === 'follow') G.light = { x: 0, y: 0, r: 150, a: rnd(TAU) };
  } else { G.goal = { type: 'endless', text: '' }; if (save.ends.includes('zvijezde')) G.ally = { who: hero === 'nova' ? 'lira' : 'nova', x: 40, y: 20, rig: makeRig(), cd: 1, face: 1, mv: 0 }; }
  state = 'play'; tune = { k: G.theme, lv: 1 }; if (typeof battleStart === 'function') battleStart(C);
}
const w = k => G.build.w[k] || 0;
function stats() {
  const b = G.build, l = k => b.w[k] || 0, m = G.mod, sk = (c, ...v) => v.reduce((a, x, i) => a + (sky(c, i) ? x : 0), 0);
  return { hp: (100 + b.bonus.hp + l('heart') * 20 + sk(2, 8, 8, 10)) * (m === 0 ? .5 : 1), regen: l('heart') * .45 + (sky(2, 3) ? .5 : 0), dmg: (1 + l('power') * .12 + b.bonus.dmg + sk(0, .04, .04, .05, .05)) * (1 + G.assist) * (m === 0 ? 2 : 1), spd: 130 * (1 + l('flight') * .07 + b.bonus.spd + sk(1, .03, 0, .03, .04)) * (m === 4 ? 1.33 : 1), cd: (1 - l('tempo') * .08) * (1 - b.bonus.cd) * (m === 4 ? .75 : 1), mag: 74 * (1 + l('magnet') * .45 + b.bonus.mag + (sky(1, 1) ? .25 : 0)), gold: (1 + sk(3, .1, 0, 0, .15)) * (m === 1 ? 2 : 1), crit: .07 };
}
function foe(k, x, y, sc = 1) {
  const f = FOES[k], m = (G.endless ? 1 + G.t / 44 + (G.t / 110) ** 2 + (G.t / 215) ** 5 : FOEMUL[G.ch] * (1 + G.t / 240)) * (sc > 1 ? sc ** 3.4 : 1);
  const e = { k, x, y, sc, hp: f[0] * m, max: f[0] * m, spd: f[1] * rnd(.9, 1.12) * (sc > 1 ? .8 : 1) * (G.mod === 4 ? 1.33 : 1), r: f[2] * sc, dmg: f[3] * (sc > 1 ? 1.4 : 1), xp: f[4] * (sc > 1 ? 4 : 1), t: rnd(9), hit: 0, orb: 0, px: 0, py: 0, wait: rnd(1.5, 3), slow: 0, f: 1 }; G.foes.push(e); return e;
}
function ringPos() { const a = rnd(TAU), R = Math.hypot(W, H) / Z / 2 + 30; return [G.x + Math.cos(a) * R, G.y + Math.sin(a) * R]; }
function spawnWave(dt) {
  if (G.phase === 'won') return; const lvl = G.endless ? G.t / 36 : G.ch + G.t / 60; let rate = G.phase === 'boss' ? .55 + G.ch * .12 : 1.55 + lvl * .56 - (G.t < 6 ? .6 : 0); if (G.goal.type === 'lanterns' && G.lit) rate *= 1.3; rate *= [1, 1.6, 1.9, .4, 1][G.mod] || 1;
  if (G.phase === 'goal' && G.t > G.elite) { G.elite = G.t + (G.endless ? 42 : 34); const e = foe(lvl > 2 ? ['golem', 'mag', 'trn'][Math.floor(rnd(3))] : lvl > 1 ? 'mag' : 'blob', ...ringPos(), 1.75); e.elite = 1; bark('elite'); }
  G.spawn -= dt * rate; if (G.spawn > 0 || G.foes.length > 140) return; G.spawn += rnd(.6, 1.4);
  const pool = ['blob', 'blob', 'blob']; if (lvl > .35) pool.push('bat', 'bat'); if (lvl > 1.1) pool.push('mag'); if (lvl > 1.7) pool.push('golem', 'bat'); if (lvl > 2.5) pool.push('trn', 'trn'); if (lvl > 4) pool.push('golem', 'mag', 'trn');
  const k = G.mod === 2 ? 'bat' : pool[Math.floor(rnd(pool.length))], n = k === 'bat' ? 3 : k === 'blob' ? 2 : 1, [x, y] = ringPos(); for (let i = 0; i < n; i++) foe(k, x + rnd(-26, 26), y + rnd(-26, 26), G.mod === 3 ? 1.5 : 1);
}
function hurt(e, d, kx = 0, ky = 0) {
  if (e.hp <= 0 || G.cine > 0) return; const crit = Math.random() < G.stats.crit; d *= G.stats.dmg * rnd(.9, 1.1) * (crit ? 2 : 1); e.hp -= d; e.hit = .09; if (!e.boss && e.spd && !e.elite) { e.px += kx; e.py += ky; }
  if (G.txt.length < 34 || crit) G.txt.push({ x: e.x + rnd(-8, 8), y: e.y - e.r, s: Math.round(d), t: crit ? .75 : .5, crit }); sfx(crit ? 'crit' : 'hit');
  if (e.boss) { G.charge = Math.min(100, G.charge + d / e.max * 170); if (G.shout < 3 && e.hp < e.max * (.75 - G.shout * .25)) { const s = (SHOUTS[e.k] || [])[G.shout++]; if (s) say(e.k, s, 3.4); } }
  if (e.hp <= 0) die(e);
}
function addStars(n) { const v = n * G.stats.gold; G.earned += v; save.stars = Math.round((save.stars + v) * 10) / 10; }
function die(e) {
  G.kills++; save.tot.kills++; G.combo++; G.comboT = 1.9; G.best = Math.max(G.best, G.combo); save.tot.combo = Math.max(save.tot.combo, G.combo);
  if (G.tier < TIERS.length && G.combo >= TIERS[G.tier][0]) { const q = TIERS[G.tier++]; addStars(q[2]); G.charge = Math.min(100, G.charge + 12); toast(q[1], `Niz od ${q[0]} sjena, +${q[2]} zvijezda`, 1.5); sfx('combo'); }
  G.charge = Math.min(100, G.charge + (e.boss ? 0 : 1 + .25 * w('boom'))); sfx('kill'); const col = ART[e.k]?.[1] || '#c08aff'; puff(e.x, e.y, col, e.boss ? 50 : e.elite ? 24 : 7, e.boss ? 230 : 95); G.fx.push({ k: 'pop', x: e.x, y: e.y, r: e.r * 1.6, t: .22, T: .22, c: col });
  if (e.boss) {
    save.tot.boss++; G.boss = null; G.bad = []; G.areas = []; G.shake = 1; G.flash = .7; G.ts = calm ? 1 : .18; sfx('boom'); G.fx.push({ k: 'wave', x: e.x, y: e.y, r: 20, R: 460, t: 1, T: 1, c: '#ffe0ff' }, { k: 'wave', x: e.x, y: e.y, r: 10, R: 300, t: .8, T: .8, c: '#ffe08a' }); for (let i = 0; i < 30; i++) gem(e.x + rnd(-80, 80), e.y + rnd(-80, 80), 2 + G.ch); $('bossb').classList.remove('on');
    if (G.endless) { G.phase = 'goal'; G.next = G.t + 75; tune.lv = 1; toast('Pobjeda!', 'Noć se nastavlja', 2); G.hp = Math.min(G.stats.hp, G.hp + 40); G.chests.push({ x: e.x, y: e.y, big: 1 }); }
    else { G.phase = 'won'; G.wonT = 3; tune.lv = 0; for (const f of G.foes) if (f !== e && f.hp > 0) { f.hp = 0; puff(f.x, f.y, '#c08aff', 5, 80); gem(f.x, f.y, f.xp); } for (const g of G.gems) g.go = 1; toast('Pobjeda!', '', 2.4); } return;
  }
  if (e.k === 'zrcalo') { G.goal.done++; sfx('crash'); puff(e.x, e.y, '#dfeaff', 34, 200); toast('Zrcalo je razbijeno', `${G.goal.done} od ${G.goal.n}`, 1.5); bark('mirror', G.goal.done - 1); }
  if (e.elite) { G.chests.push({ x: e.x, y: e.y }); toast('Škrinja!', 'Pokupi je', 1.6); }
  gem(e.x, e.y, e.xp); if (Math.random() < .012) G.gems.push({ x: e.x + 8, y: e.y, heal: 1, t: 0 });
}
function gem(x, y, v) { if (G.gems.length > 160) { G.gems[0].v = (G.gems[0].v || 0) + v; return; } G.gems.push({ x, y, v, t: rnd(6) }); }
// a star (or heart) melts into her: glow, a ring that closes in, sparks, and one running total above her head
function absorb(m) {
  G.glow = Math.min(1, (G.glow || 0) + .4); G.glowC = m.heal ? '#ff7aac' : '#ffe08a'; if (!(G.t < G.ringT)) { G.ringT = G.t + .09; G.fx.push({ k: 'suck', t: .24, T: .24, c: G.glowC }); for (let i = 0; i < 3; i++) { const a = rnd(TAU); G.fx.push({ k: 'p', x: G.x, y: G.y - 8, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 - 40, t: .4, T: .4, c: '#fff3c4', z: 4, a: a, st: true }); } }
  if (m.heal) return; if (G.sum && G.sum.t > .1) G.sum.v += m.v; else G.txt.push(G.sum = { v: m.v, sum: 1, x: G.x, y: G.y }); G.sum.t = .85; G.sum.pop = 1; G.sum.s = '+' + Math.round(G.sum.v * G.stats.gold) + ' ★';
}
function puff(x, y, c, n, s) { if (G.fx.length > 240) return; for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.3, 1) * s, T = rnd(.35, .75); G.fx.push({ k: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: T, T, c, z: rnd(2, 5), a: rnd(3), st: Math.random() < .4 }); } }
function blast(x, y, r, d, c = '#ffc4ff', push = 160) { G.fx.push({ k: 'wave', x, y, r: 6, R: r, t: .4, T: .4, c }); for (const e of [...G.foes]) { const q = dist(e, { x, y }); if (q < r + e.r) hurt(e, d, (e.x - x) / (q || 1) * push, (e.y - y) / (q || 1) * push); } }
const shieldCd = () => (13 - w('shield') * 1.5) * G.stats.cd;
function ouch(d) {
  if (G.inv > 0 || G.phase === 'won' || state !== 'play' || G.cine > 0) return; G.inv = .6;
  if (G.sh > 0) { G.sh--; if (G.shCd <= 0) G.shCd = shieldCd(); sfx('shield'); puff(G.x, G.y - 10, '#bfe4ff', 16, 150); blast(G.x, G.y, 95 + w('shield') * 8, 12 + w('shield') * 9, '#a8d4ff', 340); if (G.build.w.oklop) { blast(G.x, G.y, 210, 90, '#fff0b8', 420); G.bad = G.bad.filter(b => dist(b, G) > 210); } G.inv = .9; return; }
  G.hp -= d * [.6, 1, 1.4][save.diff] * (1 + G.ch * .25 + (G.endless ? G.t / 150 : 0)); G.shake = .4; G.red = .5; sfx('hurt'); puff(G.x, G.y, '#ff6aa8', 12, 130); if (G.hp < G.stats.hp * .3 && G.hp > 0) bark('low'); if (G.hp <= 0) faint();
}
function faint() {
  if (G.revive) { G.revive = 0; G.hp = G.stats.hp / 2; G.inv = 2.5; G.bad = []; sfx('level'); blast(G.x, G.y, 260, 60, '#ffe08a', 500); toast('Zvijezda te podigla!', 'Srce na nebu čuva te jednom po borbi', 2.4); return; }
  lose();
}
function boom() {
  if (state !== 'play' || G.charge < 100 || G.cine > 0) return; const l = w('boom'), d = (90 + l * 45) * (1 + (G.endless ? G.t / 90 : G.ch * .6)); sfx('boom'); G.shake = .9; G.bad = []; G.flash = .55; if (!calm) G.ts = .35;
  G.fx.push({ k: 'nova', x: G.x, y: G.y, t: .9, T: .9 }, { k: 'wave', x: G.x, y: G.y, r: 20, R: 640, t: .85, T: .85, c: '#ffe08a' }, { k: 'wave', x: G.x, y: G.y, r: 10, R: 480, t: .95, T: .95, c: '#ff8ae8' }); puff(G.x, G.y, '#ffe08a', 34, 460); puff(G.x, G.y, '#ff9af0', 26, 360);
  const R = Math.max(W, H) / Z * .62; for (const e of [...G.foes]) if (dist(e, G) < R || e.boss) hurt(e, d, (e.x - G.x) * .8, (e.y - G.y) * .8); G.charge = 0; G.inv = Math.max(G.inv, .9); toast('Nova Explosion!', '', 1.1); if (Math.random() < .4) bark('boom');
}
function teleport() {
  const l = w('teleport'); if (state !== 'play' || !l || G.cd.tele > 0 || G.cine > 0) return; G.cd.tele = G.teleMax = (6.4 - l * .7) * G.stats.cd; const d = (28 + l * 20) * (1 + G.ch * .3), a = G.aim, x = G.x, y = G.y; sfx('tele'); blast(x, y, 78 + l * 6, d); G.x += Math.cos(a) * 150; G.y += Math.sin(a) * 150; hold(); for (let i = 0; i < 6; i++) G.fx.push({ k: 'ghost', x: lerp(x, G.x, i / 6), y: lerp(y, G.y, i / 6), t: .25 + i * .05, T: .55 }); blast(G.x, G.y, 78 + l * 6, d); G.rig.new = 1; G.inv = Math.max(G.inv, .6);
}
function hold() { if (G.ring) { const d = dist(G, G.ring); if (d > G.ring.r - 12) { const k = (G.ring.r - 12) / d; G.x = G.ring.x + (G.x - G.ring.x) * k; G.y = G.ring.y + (G.y - G.ring.y) * k; } } }

// ---------- Bosses ----------
function startBoss(k) {
  const B = BOSS[k], m = G.endless ? .5 + G.t / 90 + (G.t / 170) ** 2 : 1, n = G.endless ? 1400 * m * (1 + G.bossN * .4) : B.hp; G.phase = 'boss'; G.shout = 0; G.ring = { x: G.x, y: G.y, r: 330 };
  for (const f of G.foes) if (dist(f, G) > 200 && !f.elite) f.hp = -1; G.foes = G.foes.filter(f => f.hp > 0).slice(0, 18);
  const e = { k, boss: B, x: G.x, y: G.y - 230, sc: 1, hp: n, max: n, spd: B.spd, r: B.r, dmg: 16, xp: 0, t: 0, hit: 0, orb: 0, px: 0, py: 0, cd: 1.6, i: 0, slow: 0 }; G.foes.push(e); G.boss = e; G.light = null; G.bad = []; G.cine = calm ? .8 : 2.3; tune.lv = 2; sfx('warn'); G.shake = .5; bossIn(k, B);
  while (!G.endless && G.found < 2 && G.ch < 4) dropPage(); for (const p of G.pages) { const a = rnd(TAU), r = rnd(170, 260); p.x = G.x + Math.cos(a) * r; p.y = G.y + Math.sin(a) * r; }
}
function dropPage() { const id = G.ch * 2 + G.found++; if (save.pages.includes(id)) return; const a = rnd(TAU), r = rnd(230, 330); G.pages.push({ id, x: G.x + Math.cos(a) * r, y: G.y + Math.sin(a) * r }); if (G.phase === 'goal') toast('Krhotina sjećanja', 'Slijedi plavu strelicu', 2.2); }
const bad = (x, y, a, s, r = 6) => G.bad.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r, t: 6 });
function bossAI(b, dt) {
  const a = Math.atan2(G.y - b.y, G.x - b.x), rage = 1 - b.hp / b.max, q = 1 + G.ch * .12 + rage * .35, A = b.act; b.f = G.x < b.x ? -1 : 1;
  if (!A) { if (dist(b, G) > 60) { b.x += Math.cos(a) * b.spd * dt; b.y += Math.sin(a) * b.spd * dt; } if ((b.cd -= dt) <= 0) b.act = { k: b.boss.a[b.i++ % b.boss.a.length], t: 0, n: 0, a }; return; }
  A.t += dt; const end = c => { b.act = null; b.cd = c / q; };
  if (A.k === 'ring') { if (A.t > .6) { const n = 10 + G.ch * 2; for (let i = 0; i < n; i++) bad(b.x, b.y, i * TAU / n + A.n * .2, 78 * q); G.fx.push({ k: 'wave', x: b.x, y: b.y, r: 10, R: 90, t: .3, T: .3, c: '#ff7a9a' }); if (++A.n > (rage > .5 ? 1 : 0)) end(1.7); else A.t = 0; } }
  else if (A.k === 'aim') { if (A.t > .45) { A.t = 0; const n = 3 + (G.ch > 2) * 2; for (let i = 0; i < n; i++) bad(b.x, b.y, a + (i - (n - 1) / 2) * .22, 118 * q); if (++A.n > 2) end(1.8); } }
  else if (A.k === 'spiral') { if (A.t > .13) { A.t = 0; bad(b.x, b.y, A.a + A.n * .42, 84 * q); bad(b.x, b.y, A.a + A.n * .42 + Math.PI, 84 * q); if (++A.n > 24) end(1.7); } }
  else if (A.k === 'summon') { if (A.t > .5) { for (let i = 0; i < 5; i++) { const x = b.x + Math.cos(i * TAU / 5) * 60, y = b.y + Math.sin(i * TAU / 5) * 60; foe(b.boss.kind, x, y); puff(x, y, '#ff8ae8', 6, 80); } end(2); } }
  else if (A.k === 'rain') { if (A.t > .28) { A.t = 0; const s = A.n % 2 ? 90 : 14; G.areas.push({ x: G.x + rnd(-s, s), y: G.y + rnd(-s, s), r: 44, t: 1.05, T: 1.05 }); if (++A.n > 5 + G.ch) end(2); } }
  else if (A.k === 'blink') { if (!A.n) { A.n = 1; puff(b.x, b.y, '#a8b8ff', 18, 140); const z = rnd(TAU); b.x = G.x + Math.cos(z) * 150; b.y = G.y + Math.sin(z) * 150; puff(b.x, b.y, '#a8b8ff', 18, 140); sfx('tele'); if (b.rig) b.rig.new = 1; } if (A.t > .5) { const n = Math.atan2(G.y - b.y, G.x - b.x); for (let i = -1; i < 2; i++) bad(b.x, b.y, n + i * .3, 105 * q); end(1.1); } }
  else if (A.k === 'dash') { if (A.t < .75) A.a = A.t < .5 ? a : A.a; else if (A.t < 1.2) { b.x += Math.cos(A.a) * 430 * dt; b.y += Math.sin(A.a) * 430 * dt; } else if (++A.n > (rage > .5 ? 1 : 0)) end(1.4); else A.t = 0; }
  if (G.ring) { const d = dist(b, G.ring); if (d > G.ring.r) { b.x = G.ring.x + (b.x - G.ring.x) * G.ring.r / d; b.y = G.ring.y + (b.y - G.ring.y) * G.ring.r / d; } }
}
function bark(k, i) { const L = BARKS[k]; if (!L || (i === undefined && G.t < G.barkT)) return; G.barkT = G.t + 14; say('iskra', L[i ?? Math.floor(rnd(L.length))], 3); }

// ---------- One moment of the battle ----------
const input = { x: 0, y: 0, id: null, keys: {} };
function step(dt) {
  const C = G.cam; G.shake = Math.max(0, G.shake - dt * 1.6); G.flash = Math.max(0, G.flash - dt * 1.4); G.red = Math.max(0, (G.red || 0) - dt); G.ts = Math.min(1, G.ts + dt * .9);
  if (G.cine > 0) { G.cine -= dt; const b = G.boss; C.x = lerp(C.x, b.x, dt * 4); C.y = lerp(C.y, b.y, dt * 4); C.z = lerp(C.z, 1.4, dt * 3); b.t += dt; moveRig(G.rig, G.x, G.y + 14, dt, G.t); if (G.cine <= 0) G.inv = 1; for (const f of G.fx) f.t -= dt; G.fx = G.fx.filter(f => f.t > 0); for (const f of G.txt) f.t -= dt; G.txt = G.txt.filter(f => f.t > 0); return; }
  G.t += dt; const S = G.stats; G.inv -= dt;
  let kx = input.x, ky = input.y; const K = input.keys; if (K.l || K.r || K.u || K.d) { kx = (K.r ? 1 : 0) - (K.l ? 1 : 0); ky = (K.d ? 1 : 0) - (K.u ? 1 : 0); const n = Math.hypot(kx, ky) || 1; kx /= n; ky /= n; }
  G.mv = Math.hypot(kx, ky); if (G.mv > .08) { G.x += kx * S.spd * dt; G.y += ky * S.spd * dt; G.aim = Math.atan2(ky, kx); if (Math.abs(kx) > .15) G.face = kx < 0 ? -1 : 1; if (G.mv > .15) G.moved = 1; } hold(); moveRig(G.rig, G.x, G.y + 14, dt, G.t);
  if (save.hints && !G.boomHinted && G.charge >= 100 && G.t > 4) { G.boomHinted = 1; say('iskra', 'Veliki gumb dolje desno svijetli! Dodirni ga za Nova Explosion!', 4.2); }
  C.x = lerp(C.x, G.x + kx * 16, Math.min(1, dt * 7)); C.y = lerp(C.y, G.y + ky * 16, Math.min(1, dt * 7)); C.z = lerp(C.z, G.boss ? .92 : 1, Math.min(1, dt * 2));
  G.hp = Math.min(S.hp, G.hp + S.regen * dt); if (G.combo && (G.comboT -= dt) <= 0) { G.combo = 0; G.tier = 0; }
  if (G.boss) { const b = G.boss; b.t += dt; b.hit -= dt; b.orb -= dt; bossAI(b, dt); if (dist(b, G) < b.r + 9) ouch(b.dmg); } else if (G.ring) G.ring = null;
  if (!G.endless) { const q = BANTER[G.ch][G.said]; if (q && G.t > q.t && G.phase === 'goal') { G.said++; G.barkT = Math.max(G.barkT, G.t + 5); say(q.w, q.s, 3.8); } }
  // the chapter's task
  const g = G.goal; if (!G.endless && G.phase === 'goal') {
    if (g.type === 'survive') g.done += dt;
    if (g.type === 'follow') { const L = G.light, inside = dist(L, G) < L.r; L.a += Math.sin(G.t * .45) * .5 * dt + rnd(-.3, .3) * dt; const v = inside ? 40 : 8; L.x += Math.cos(L.a) * v * dt; L.y += Math.sin(L.a) * v * dt; if (inside) g.done += dt; else { G.hp -= 7 * dt; if (!G.warned || G.t - G.warned > 6) { G.warned = G.t; toast('Vrati se Iskri!', 'Mrak ti oduzima snagu', 1.6); } if (G.hp <= 0) { faint(); if (state !== 'play') return; } } }
    if (g.type === 'lanterns') { G.lit = 0; for (const l of G.lamps) if (l.p < 1 && dist(l, G) < 62) { G.lit = 1; l.p += dt / 6; if (l.p >= 1) { l.p = 1; g.done++; sfx('page'); blast(l.x, l.y, 170, 40, '#ffe08a', 300); puff(l.x, l.y - 38, '#ffe08a', 24, 170); toast('Svjetiljka gori', `${g.done} od ${g.n}`, 1.5); bark('lamp', g.done - 1); } } }
    if (G.ch < 4 && (G.t > 12 && G.found < 1 || G.t > 32 && G.found < 2)) dropPage(); if (g.time ? g.done >= g.time : g.done >= g.n) startBoss(CHAPTERS[G.ch].boss);
  }
  if (G.endless && G.phase === 'goal' && G.t > (G.next ||= 70)) startBoss(Object.keys(BOSS)[G.bossN++ % 5]);
  if (G.phase === 'won' && (G.wonT -= dt) <= 0) return win();
  if (G.cine > 0) return; spawnWave(dt);
  // powers
  for (const k in G.cd) G.cd[k] -= dt; const near = nearest(), dir = near && Math.atan2(near.y - G.y, near.x - G.x);
  if (w('star') && G.cd.star <= 0 && near) { const l = w('star'), n = 1 + Math.floor(l / 2); G.cd.star = .82 * S.cd; for (let i = 0; i < n; i++) G.shots.push({ k: 's', x: G.x, y: G.y - 8, a: dir + (i - (n - 1) / 2) * .3, v: 330, d: 10 + l * 4.5, t: 1.6, r: 8 }); sfx('shot'); }
  if (w('moon') && G.cd.moon <= 0 && near) { const l = w('moon'), F = G.build.w.punimj, n = 1 + (l > 2) + (l > 4); G.cd.moon = (G.hero === 'lira' ? 1.5 : 2.1) * S.cd; for (let i = 0; i < n; i++) G.shots.push({ k: 'm', x: G.x, y: G.y, a: dir + i * TAU / n, v: 340, d: (16 + l * 8) * (F ? 2 : 1), t: 1.5, r: (15 + l) * (F ? 1.8 : 1), seen: new Map() }); }
  if (w('meteor') && G.cd.meteor <= 0) { const l = w('meteor'), L = G.foes.filter(e => e.hp > 0 && dist(e, G) < 300); G.cd.meteor = 2.7 * S.cd; if (L.length) for (let i = 0; i < l + 1; i++) { const e = L[Math.floor(rnd(L.length))]; G.meteors.push({ x: e.x + rnd(-14, 14), y: e.y + rnd(-14, 14), t: .5 + i * .12, d: 20 + l * 11 }); } else G.cd.meteor = .4; }
  const AR = w('aurora') ? (62 + w('aurora') * 11) * (G.build.w.polarna ? 1.9 : 1) : 0; G.ar = AR; if (AR && G.cd.aurora <= 0) { G.cd.aurora = .45 * S.cd; for (const e of [...G.foes]) if (dist(e, G) < AR + e.r) { e.slow = .6; hurt(e, 3 + w('aurora') * 3); } } if (AR && G.build.w.polarna) G.bad = G.bad.filter(b => dist(b, G) > AR * .8);
  if (w('flight') && G.mv > .2 && G.cd.trail <= 0) { G.cd.trail = .15; G.trail.push({ x: G.x + rnd(-5, 5), y: G.y + 10, t: 1.5 + w('flight') * .2, d: 3 + w('flight') * 3 }); }
  if (w('shield')) { const m = w('shield') > 3 ? 2 : 1; if (G.sh < m && (G.shCd -= dt) <= 0) { G.sh++; G.shCd = shieldCd(); } }
  G.orb += dt * 2.5 / S.cd; G.orbs = []; if (w('galaxy')) { const l = w('galaxy'); for (let i = 0; i < l + 1; i++) { const a = G.orb + i * TAU / (l + 1), R = 56 + l * 5; G.orbs.push([G.x + Math.cos(a) * R, G.y + Math.sin(a) * R, 13]); } if (G.build.w.mlijecna) for (let i = 0; i < 6; i++) { const a = -G.orb * .7 + i * TAU / 6; G.orbs.push([G.x + Math.cos(a) * 135, G.y + Math.sin(a) * 135, 16]); } }
  for (const m of G.meteors) if ((m.t -= dt) <= 0) { const R = G.build.w.supernova ? 92 : 50; blast(m.x, m.y, R, m.d, '#ffd873', 200); puff(m.x, m.y, '#ffb84a', 8, 150); } G.meteors = G.meteors.filter(m => m.t > 0);
  if (G.ally) { const A = G.ally, tx = G.x - G.face * 46, ty = G.y + 16, d = Math.hypot(tx - A.x, ty - A.y); A.mv = d > 14; if (d > 400) { A.x = tx; A.y = ty; A.rig.new = 1; } if (A.mv) { const v = Math.min(d * 3.2, S.spd * 1.25) * dt; A.x += (tx - A.x) / d * v; A.y += (ty - A.y) / d * v; if (Math.abs(tx - A.x) > 6) A.face = tx < A.x ? -1 : 1; } moveRig(A.rig, A.x, A.y + 14, dt, G.t); if ((A.cd -= dt) <= 0) { const e = nearest(A, 280); if (e) { A.cd = 1.3; G.shots.push({ k: 's', al: 1, x: A.x, y: A.y - 8, a: Math.atan2(e.y - A.y, e.x - A.x), v: 320, d: 9 + G.t / 9, t: 1.6, r: 8 }); } } }
  // shadows, sorted into a grid so they do not pile up
  const grid = new Map(), far = Math.hypot(W, H) / Z / 2 + 160;
  for (const e of G.foes) { const c = (Math.floor(e.x / 40) + 5000) * 10000 + Math.floor(e.y / 40) + 5000; let a = grid.get(c); if (!a) grid.set(c, a = []); a.push(e); e.c = c; }
  for (const e of [...G.foes]) {
    if (e.hp <= 0) continue;
    if (G.orbs.length && e.orb <= 0) for (const o of G.orbs) if (Math.hypot(e.x - o[0], e.y - o[1]) < e.r + o[2]) { e.orb = .38; const d = dist(e, G) || 1; hurt(e, 7 + w('galaxy') * 4.5, (e.x - G.x) / d * 90, (e.y - G.y) / d * 90); break; }
    if (e.boss || e.hp <= 0) continue; e.t += dt; e.hit -= dt; e.orb -= dt; e.slow -= dt; const dx = G.x - e.x, dy = G.y - e.y, d = Math.hypot(dx, dy) || 1, sp = e.spd * (e.slow > 0 ? .62 : 1); let vx = dx / d * sp, vy = dy / d * sp;
    if (e.k === 'bat') { const s = Math.sin(e.t * 5) * 45; vx += -dy / d * s; vy += dx / d * s; }
    if (e.k === 'mag') { if (d < 170) { vx *= -.4; vy *= -.4; } if ((e.wait -= dt) < 0 && d < 300) { e.wait = rnd(2.6, 3.8); const n = e.elite ? 5 : 1; for (let i = 0; i < n; i++) bad(e.x, e.y, Math.atan2(dy, dx) + (i - (n - 1) / 2) * .3, 105, 5); } }
    if (e.k === 'trn') { e.wait -= dt; if (e.wait < -.6) { vx = Math.cos(e.a) * 270; vy = Math.sin(e.a) * 270; if (e.wait < -1.1) e.wait = rnd(2, 3.4); } else if (e.wait < 0) { vx = vy = 0; e.a = Math.atan2(dy, dx); } }
    if (e.k === 'zrcalo') { if ((e.wait -= dt) < 0 && d < 420) { e.wait = 3.4; foe(Math.random() < .5 ? 'bat' : 'blob', e.x, e.y + 12); puff(e.x, e.y, '#cfe0ff', 6, 70); } if (d < e.r + 9) ouch(e.dmg); continue; }
    if (d > far) { [e.x, e.y] = ringPos(); continue; }
    for (const c of [e.c, e.c + 1, e.c - 1, e.c + 10000, e.c - 10000]) { const a = grid.get(c); if (a) for (let i = 0; i < Math.min(a.length, 5); i++) { const o = a[i]; if (o === e) continue; const ox = e.x - o.x, oy = e.y - o.y, q = Math.hypot(ox, oy), m = (e.r + o.r) * .88; if (q < m && q > .01) { vx += ox / q * (m - q) * 6; vy += oy / q * (m - q) * 6; } } }
    e.x += (vx + e.px) * dt; e.y += (vy + e.py) * dt; const f = Math.exp(-dt * 6); e.px *= f; e.py *= f; e.f = dx < 0 ? -1 : 1; if (d < e.r + 8) ouch(e.dmg);
  }
  // her shots
  for (const s of G.shots) {
    s.t -= dt;
    if (s.k === 's') { const tg = s.free > 0 ? null : nearest(s, 260, s.no); s.free = (s.free || 0) - dt; if (tg) { let da = Math.atan2(tg.y - s.y, tg.x - s.x) - s.a; da = Math.atan2(Math.sin(da), Math.cos(da)); s.a += clamp(da, -9 * dt, 9 * dt); } if (Math.random() < .35) G.fx.push({ k: 'p', x: s.x, y: s.y, vx: 0, vy: 0, t: .3, T: .3, c: s.al ? '#9fd0ff' : '#ffb8ff', z: 2.6 }); }
    else if (s.t < .85) { s.back = 1; s.a = Math.atan2(G.y - s.y, G.x - s.x); if (dist(s, G) < 18) s.t = 0; else s.t = Math.max(s.t, .1); }
    s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt;
    for (const e of G.foes) if (e.hp > 0 && Math.hypot(e.x - s.x, e.y - s.y) < e.r + s.r) {
      if (s.k === 's') { if (s.no === e) continue; hurt(e, s.d, Math.cos(s.a) * 60, Math.sin(s.a) * 60); s.t = 0; puff(s.x, s.y, '#ffe9b0', 3, 80); if (G.build.w.sazvijezde && !s.kid && !s.al) for (let i = 0; i < 3; i++) (G.kids ||= []).push({ k: 's', x: s.x, y: s.y, a: s.a + (i - 1) * 1.1, v: 300, d: s.d * .55, t: .7, r: 6, kid: 1, no: e, free: .12 }); break; }
      const side = s.back ? 2 : 1; if ((s.seen.get(e) || 0) >= side) continue; s.seen.set(e, side); hurt(e, s.d, Math.cos(s.a) * 40, Math.sin(s.a) * 40);
    }
  }
  if (G.kids) { G.shots.push(...G.kids); G.kids = null; } G.shots = G.shots.filter(s => s.t > 0 && Math.hypot(s.x - G.x, s.y - G.y) < 900);
  for (const p of G.trail) { p.t -= dt; p.c = (p.c || 0) - dt; if (p.c <= 0) for (const e of G.foes) if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < e.r + 9) { hurt(e, p.d); p.c = .5; break; } } G.trail = G.trail.filter(p => p.t > 0); G.foes = G.foes.filter(e => e.hp > 0);
  // danger
  for (const b of G.bad) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; if (Math.hypot(b.x - G.x, b.y - G.y) < b.r + 7) { b.t = 0; ouch(10); } } G.bad = G.bad.filter(b => b.t > 0);
  for (const a of G.areas) if ((a.t -= dt) <= 0) { G.fx.push({ k: 'wave', x: a.x, y: a.y, r: 8, R: a.r, t: .25, T: .25, c: '#ff7a9a' }); puff(a.x, a.y, '#ff7a9a', 8, 110); if (dist(a, G) < a.r + 4) ouch(18); } G.areas = G.areas.filter(a => a.t > 0);
  // things to pick up
  for (const m of G.gems) { m.t += dt; m.age = (m.age || 0) + dt; const d = dist(m, G); if (d < S.mag) m.go = m.go || 1; if (m.go) { const v = 300 + (m.go += dt) * 190; m.x += (G.x - m.x) / (d || 1) * v * dt; m.y += (G.y - 8 - m.y) / (d || 1) * v * dt; if (Math.random() < .3 && G.fx.length < 200) G.fx.push({ k: 'p', x: m.x, y: m.y, vx: 0, vy: 0, t: .35, T: .35, c: m.heal ? '#ff9ac0' : '#ffe9a8', z: 3 }); if (d < 15) { m.got = 1; sfx('gem'); absorb(m); if (m.heal) { G.hp = Math.min(S.hp, G.hp + 25); G.txt.push({ x: G.x, y: G.y - 34, s: '+25', t: .9, c: '#9affc8' }); } else { G.build.xp += m.v * (1 + G.ch * .3); addStars(m.v); } } } } G.gems = G.gems.filter(m => !m.got);
  for (const p of G.pages) if (dist(p, G) < 26) { p.got = 1; save.pages.push(p.id); store(); sfx('page'); puff(p.x, p.y, '#9fe8ff', 26, 170); (G.read ||= []).push(p.id); toast('Pronašla si sjećanje', 'Pročitat ćeš ga na kraju poglavlja', 2); } G.pages = G.pages.filter(p => !p.got);
  for (const f of G.fx) { f.t -= dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .95; f.vy *= .95; } } G.fx = G.fx.filter(f => f.t > 0); G.glow = Math.max(0, (G.glow || 0) - dt * 2.4); for (const f of G.txt) { f.t -= dt; if (f.sum) { f.pop = Math.max(0, f.pop - dt * 6); f.x = G.x; f.y = G.y - 58 - (.85 - f.t) * 16; } else f.y -= (f.crit ? 44 : 30) * dt; } G.txt = G.txt.filter(f => f.t > 0);
  if (state !== 'play') return; const c = G.chests.find(c => dist(c, G) < 34); if (c) { G.chests = G.chests.filter(q => q !== c); save.tot.chest++; openChest(c.big); return; }
  if (G.build.xp >= need() && G.phase !== 'won') { G.build.xp -= need(); G.build.lv++; levelUp(); }
}
const need = () => 6 + G.build.lv * 4.2 + G.build.lv ** 1.75 * .55;
function nearest(o = G, R = 330, no) { let b = null, m = R; for (const e of G.foes) { if (e.hp <= 0 || e === no) continue; const d = Math.hypot(e.x - o.x, e.y - o.y) - e.r; if (d < m) { m = d; b = e; } } return b; }
function learn(k) { G.build.w[k] = (G.build.w[k] || 0) + 1; const o = G.stats.hp; G.stats = stats(); G.hp += Math.max(0, G.stats.hp - o) + (k === 'heart' ? 20 : 0); }
const openPowers = () => Object.keys(P).filter(k => w(k) < P[k].max && (G.endless || w(k) || G.ch >= (FROM[k] || 0)));
const readyCombos = () => Object.keys(COMBO).filter(k => !G.build.w[k] && w(COMBO[k].from[0]) >= 5 && w(COMBO[k].from[1]) >= 1);

// ---------- Drawing ----------
const dust = Array.from({ length: 40 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: .4 + Math.random() * .9, i }));
function draw(now) {
  const c = X, T = THEMES[G.theme], sh = calm ? 0 : G.shake * 7, ZZ = Z * G.cam.z, cx = G.cam.x + rnd(-sh, sh), cy = G.cam.y + rnd(-sh, sh), vw = W / ZZ / 2, vh = H / ZZ / 2, S = DPR * ZZ;
  c.setTransform(S, 0, 0, S, W * DPR / 2 - cx * S, H * DPR / 2 - cy * S); const seen = (x, y, m = 50) => Math.abs(x - cx) < vw + m && Math.abs(y - cy) < vh + m, N = 330, g = img('gr-' + G.theme + '.jpg');
  if (g.complete && g.naturalWidth) for (let x = Math.floor((cx - vw) / N) * N; x < cx + vw; x += N) for (let y = Math.floor((cy - vh) / N) * N; y < cy + vh; y += N) c.drawImage(g, x, y, N + .7, N + .7); else { c.fillStyle = '#24104e'; c.fillRect(cx - vw, cy - vh, vw * 2, vh * 2); }
  c.globalAlpha = .3; c.drawImage(glow(T.light), G.x - 190, G.y - 160, 380, 330); c.globalAlpha = 1;
  if (G.ring) { c.strokeStyle = 'rgba(255,120,210,.25)'; c.lineWidth = 12; c.beginPath(); c.arc(G.ring.x, G.ring.y, G.ring.r, 0, TAU); c.stroke(); c.strokeStyle = '#ffb8ec'; c.lineWidth = 2.6; c.setLineDash([16, 10]); c.lineDashOffset = -now * 26; c.stroke(); c.setLineDash([]); }
  if (G.ar) { c.save(); c.translate(G.x, G.y + 4); c.scale(1, .82); const R = G.ar; c.globalAlpha = .34; c.drawImage(glow('#6af0d0'), -R * 1.25, -R * 1.25, R * 2.5, R * 2.5); for (let i = 0; i < 3; i++) { c.globalAlpha = .75 - i * .18; c.strokeStyle = ['#7af5d8', '#8ab8ff', '#e79aff'][i]; c.lineWidth = 5 - i; c.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, q = R * (1 - i * .07) + Math.sin(a * 5 + now * 2.4 + i * 2) * 5; c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); } c.restore(); }
  for (const p of G.trail) { c.globalAlpha = Math.min(1, p.t) * .8; c.drawImage(glow('#ff8ae8'), p.x - 14, p.y - 10, 28, 20); } c.globalAlpha = 1;
  for (const a of G.areas) { const k = 1 - a.t / a.T; c.fillStyle = 'rgba(255,50,100,.2)'; c.strokeStyle = '#ff6a90'; c.lineWidth = 2.4; c.beginPath(); c.arc(a.x, a.y, a.r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,70,110,.35)'; c.beginPath(); c.arc(a.x, a.y, a.r * k, 0, TAU); c.fill(); }
  for (const m of G.meteors) { const k = Math.min(1, m.t / .5); c.strokeStyle = 'rgba(255,224,138,.7)'; c.lineWidth = 1.6; c.beginPath(); c.arc(m.x, m.y, 14 + k * 22, 0, TAU); c.stroke(); }
  if (G.lamps) for (const l of G.lamps) { if (!seen(l.x, l.y, 90)) continue; c.fillStyle = 'rgba(255,224,138,.07)'; c.strokeStyle = 'rgba(255,224,138,.45)'; c.lineWidth = 2.4; c.setLineDash([7, 7]); c.beginPath(); c.arc(l.x, l.y, 62, 0, TAU); c.fill(); c.stroke(); c.setLineDash([]); if (l.p > 0) { c.strokeStyle = '#ffe08a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(l.x, l.y, 62, -Math.PI / 2, -Math.PI / 2 + TAU * l.p); c.stroke(); } }
  for (const m of G.gems) if (seen(m.x, m.y, 30)) {
    const i = m.heal ? 3 : m.v > 3 ? 2 : m.v > 1 ? 1 : 0, y = m.y - 3 + (m.go ? 0 : Math.sin(m.t * 3.4) * 2.5), age = Math.min(1, (m.age || 0) * 4), near = m.go ? clamp(dist(m, G) / 46, .5, 1) * 1.1 : 1, k = near * (age < 1 ? age * (2.4 - 1.4 * age) : 1 + Math.sin(m.t * 5) * .07), s = gemSprite(i);
    if (!m.go) ell(c, m.x, m.y + 12, 8 * age, 2.8 * age, 'rgba(6,0,24,.45)');
    if (m.go) { const a = Math.atan2(G.y - 8 - m.y, G.x - m.x), l = Math.min(52, 12 + m.go * 70), g = ['#cfe6ff', '#ff8ae0', '#ffd65c', '#ff7aa8'][i]; c.save(); c.translate(m.x, y); c.rotate(a); c.fillStyle = lg(c, 0, 0, -l, 0, g, 'rgba(255,240,200,0)'); c.beginPath(); c.moveTo(2, -8 * near); c.lineTo(-l, 0); c.lineTo(2, 8 * near); c.fill(); c.restore(); }
    c.save(); c.translate(m.x, y); c.rotate(Math.sin(m.t * 2) * .22); c.scale(k, k); c.drawImage(s, -s.half, -s.half, s.half * 2, s.half * 2); c.restore();
  }
  for (const h of G.chests) { const y = h.y + Math.sin(now * 3) * 2; c.save(); c.translate(h.x, y - 6); c.rotate(now * .4); c.globalAlpha = .5; c.fillStyle = '#ffe8a0'; for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(-3, 0); c.lineTo(-9, -52); c.lineTo(9, -52); c.lineTo(3, 0); c.fill(); } c.restore(); const s = sprite('skrinja'), k = h.big ? 1.25 : .95; c.drawImage(glow('#ffe08a'), h.x - 50, y - 56, 100, 100); c.drawImage(s, h.x - s.half * k, y - s.half * k - 4, s.half * 2 * k, s.half * 2 * k); }
  for (const p of G.pages) { const y = p.y + Math.sin(now * 3) * 4; c.drawImage(glow('#7fe4ff'), p.x - 42, y - 42, 84, 84); c.save(); c.translate(p.x, y); c.rotate(Math.sin(now * 1.5) * .3); c.beginPath(); c.moveTo(-9, 5); c.lineTo(-3, -18); c.lineTo(10, -7); c.lineTo(6, 15); c.closePath(); c.fillStyle = lg(c, -8, -16, 8, 14, '#ffffff', '#9fe4ff', '#5a9cff'); c.fill(); c.strokeStyle = '#17386e'; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-3, -18); c.lineTo(1, -1); c.lineTo(6, 15); c.moveTo(-9, 5); c.lineTo(1, -1); c.lineTo(10, -7); c.stroke(); c.restore(); }
  // everything that stands, back to front
  const L = [], q = 150; for (let i = Math.floor((cx - vw - 60) / q); i <= (cx + vw + 60) / q; i++) for (let j = Math.floor((cy - vh - 60) / q); j <= (cy + vh + 120) / q; j++) { const h = hash(i, j); if (h < .4 && (i || j)) L.push([(j + hash(j, i + 3)) * q, 0, (i + hash(i + 9, j)) * q, h < .2 ? 0 : 1]); }
  for (const e of G.foes) if (seen(e.x, e.y, 90)) L.push([e.y + e.r * .7, 1, e]); L.push([G.y + 14, 2]); if (G.lamps) for (const l of G.lamps) L.push([l.y, 3, l]); if (G.light) L.push([G.light.y, 4]); if (G.ally) L.push([G.ally.y + 14, 5]); L.sort((a, b) => a[0] - b[0]);
  for (const o of L) {
    if (o[1] === 0) { if (Math.abs(o[2] - G.x) < 36 && G.y < o[0] && G.y > o[0] - 92) c.globalAlpha = .4; c.drawImage(propSprite(G.theme, o[3]), o[2] - 44, o[0] - 110, 88, 121); c.globalAlpha = 1; }
    else if (o[1] === 1) foeDraw(c, o[2], now);
    else if (o[1] === 2) { if (G.glow > 0) { const R = 40 + G.glow * 26; c.globalAlpha = G.glow * .8; c.drawImage(glow(G.glowC), G.x - R, G.y - 12 - R, R * 2, R * 2); c.globalAlpha = 1; } if (G.inv <= 0 || G.cine > 0 || Math.sin(now * 40) > -.3) drawHero(c, G.hero, G.rig, G.x, G.y + 14, now, G.mv > .1, G.face, save.cape, w('flight')); if (G.glow > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = G.glow * .45; c.drawImage(glow(G.glowC), G.x - 26, G.y - 38, 52, 58); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } if (G.sh > 0) { c.globalAlpha = .4; c.drawImage(glow('#8fc8ff'), G.x - 46, G.y - 56, 92, 92); c.globalAlpha = 1; for (let i = 0; i < G.sh; i++) { c.strokeStyle = i ? '#fff' : '#a8dcff'; c.lineWidth = 2; c.beginPath(); c.ellipse(G.x, G.y - 11, 26 + i * 4, 33 + i * 4, 0, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.ellipse(G.x, G.y - 11, 22, 29, 0, Math.PI * 1.1, Math.PI * 1.4); c.stroke(); } } }
    else if (o[1] === 3) { const l = o[2]; if (l.p >= 1) c.drawImage(glow('#ffe08a'), l.x - 110, l.y - 140, 220, 220); c.fillStyle = '#150530'; c.fillRect(l.x - 5.5, l.y - 34, 11, 34); c.beginPath(); c.roundRect(l.x - 13, l.y - 58, 26, 28, 6); c.fill(); c.beginPath(); c.moveTo(l.x - 17, l.y - 54); c.lineTo(l.x, l.y - 72); c.lineTo(l.x + 17, l.y - 54); c.fill(); c.fillStyle = '#b07ae0'; c.fillRect(l.x - 3, l.y - 32, 6, 30); c.fillRect(l.x - 9, l.y - 5, 18, 4); c.fillStyle = l.p >= 1 ? '#ffe9a0' : '#4a2a7a'; c.beginPath(); c.roundRect(l.x - 10, l.y - 55, 20, 22, 4); c.fill(); c.strokeStyle = '#e0a8ff'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#e0a8ff'; c.beginPath(); c.moveTo(l.x - 13, l.y - 55); c.lineTo(l.x, l.y - 68); c.lineTo(l.x + 13, l.y - 55); c.fill(); if (l.p > 0) { c.fillStyle = '#fff'; star(c, l.x, l.y - 44, 3 + l.p * 5); c.fill(); } }
    else if (o[1] === 5) { const A = G.ally; drawHero(c, A.who, A.rig, A.x, A.y + 14, now + 3, A.mv, A.face, A.who === 'lira' ? 'srebrna' : 'ljubicasta', 0); }
    else { c.save(); c.translate(G.light.x, G.light.y - 26); drawIskra(c, now, 11); c.restore(); }
  }
  if (!G.light) { c.save(); c.translate(G.x - G.face * 29 + Math.sin(now * 1.4) * 5, G.y - 38 + Math.cos(now * 1.9) * 4); drawIskra(c, now, 7); c.restore(); }
  for (const o of G.orbs) { c.drawImage(glow('#ff8ae8'), o[0] - o[2] * 2, o[1] - o[2] * 2, o[2] * 4, o[2] * 4); c.save(); c.translate(o[0], o[1]); c.rotate(now * 4); c.lineCap = 'round'; for (const [s, k] of [[0, '#ffd8ff'], [Math.PI, '#c48aff']]) { c.strokeStyle = k; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, o[2] * .36, s, s + 2.1); c.stroke(); c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, o[2] * .74, s + .8, s + 2.9); c.stroke(); } ell(c, 0, 0, 3.4, 3.4, '#fff'); c.restore(); }
  for (const s of G.shots) { if (s.k === 's') { const k = s.al ? '#8fc8ff' : '#ff9af4'; c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.globalAlpha = .6; c.fillStyle = k; c.beginPath(); c.moveTo(4, -4); c.lineTo(-24, 0); c.lineTo(4, 4); c.fill(); c.restore(); c.globalAlpha = 1; c.drawImage(glow(k), s.x - 18, s.y - 18, 36, 36); star(c, s.x, s.y, s.r * 1.15, .48, now * 9); c.fillStyle = '#fff6d8'; c.fill(); c.strokeStyle = k; c.lineWidth = 1.2; c.stroke(); } else { c.save(); c.translate(s.x, s.y); c.drawImage(glow('#ffe08a'), -s.r * 1.8, -s.r * 1.8, s.r * 3.6, s.r * 3.6); c.rotate(now * 16); c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(0, 0, s.r, .6, TAU - .6); c.quadraticCurveTo(-s.r * .5, 0, Math.cos(.6) * s.r, Math.sin(.6) * s.r); c.fill(); c.strokeStyle = '#ffb84a'; c.lineWidth = 1.4; c.stroke(); c.restore(); } }
  for (const m of G.meteors) if (m.t < .5) { const k = m.t / .5, x = m.x + k * 120, y = m.y - k * 300; c.save(); c.translate(x, y); c.rotate(Math.atan2(300, -120)); c.fillStyle = lg(c, 0, 0, -90, 0, '#ffb84a', 'rgba(255,90,200,0)'); c.beginPath(); c.moveTo(6, -9); c.lineTo(-90, 0); c.lineTo(6, 9); c.fill(); c.restore(); c.drawImage(glow('#ffd873'), x - 26, y - 26, 52, 52); star(c, x, y, 12, .5, now * 8); c.fillStyle = '#fff6d0'; c.fill(); }
  for (const b of G.bad) { c.drawImage(glow('#ff3a6a'), b.x - b.r * 2.6, b.y - b.r * 2.6, b.r * 5.2, b.r * 5.2); ell(c, b.x, b.y, b.r * 1.15, b.r * 1.15, '#ff3f70'); ell(c, b.x, b.y, b.r * .62, b.r * .62, '#fff'); }
  for (const f of G.fx) {
    const k = f.t / f.T; c.globalAlpha = clamp(k * 1.4, 0, 1);
    if (f.k === 'p') { c.fillStyle = f.c; if (f.st) { star(c, f.x, f.y, f.z * (.5 + k * .7), .45, f.a + k * 3); c.fill(); } else ell(c, f.x, f.y, f.z * k * .7, f.z * k * .7, f.c); }
    else if (f.k === 'pop') { c.globalAlpha = k * .8; c.strokeStyle = '#fff'; c.lineWidth = 3 * k; c.beginPath(); c.arc(f.x, f.y, f.r * (1.15 - k * .7), 0, TAU); c.stroke(); }
    else if (f.k === 'suck') { c.globalAlpha = 1 - k * .7; c.strokeStyle = f.c; c.lineWidth = 1 + (1 - k) * 2.4; c.beginPath(); c.arc(G.x, G.y - 10, 7 + k * 30, 0, TAU); c.stroke(); }
    else if (f.k === 'ghost') { c.globalAlpha = k * .5; c.drawImage(glow('#d48aff'), f.x - 22, f.y - 40, 44, 66); }
    else if (f.k === 'nova') { c.save(); c.translate(f.x, f.y - 10); c.rotate((1 - k) * .7); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.fillStyle = i % 2 ? 'rgba(255,224,138,.75)' : 'rgba(255,138,232,.7)'; const R = (1 - k * k) * 620; c.beginPath(); c.moveTo(0, -14 * k); c.lineTo(R, 0); c.lineTo(0, 14 * k); c.fill(); } c.restore(); }
    else { c.strokeStyle = f.c; c.lineWidth = 2 + k * 14; c.beginPath(); c.arc(f.x, f.y, f.r + (f.R - f.r) * (1 - k * k), 0, TAU); c.stroke(); }
  } c.globalAlpha = 1;
  c.textAlign = 'center'; c.lineJoin = 'round'; for (const f of G.txt) { c.globalAlpha = clamp(f.t * 3, 0, 1); c.font = `900 ${f.sum ? 16 + f.pop * 5 : f.crit ? 19 : 12}px Nunito, sans-serif`; c.strokeStyle = '#1a0638'; c.lineWidth = 3.4; c.strokeText(f.s, f.x, f.y); c.fillStyle = f.c || (f.sum ? '#ffe89a' : f.crit ? '#ffd65c' : '#fff'); c.fillText(f.s, f.x, f.y); } c.globalAlpha = 1;
  // air, darkness and edges, on the screen itself
  c.setTransform(DPR, 0, 0, DPR, 0, 0); const sx = x => (x - cx) * ZZ + W / 2, sy = y => (y - cy) * ZZ + H / 2, wrap = (v, m) => ((v % m) + m) % m;
  for (const d of dust) { const x = wrap(d.x * W * 1.2 - cx * d.z * .5 + (T.dust === 'leaf' ? now * 26 * d.z + Math.sin(now + d.i) * 20 : T.dust === 'ember' ? Math.sin(now * .8 + d.i) * 26 : now * 5 * d.z), W + 40) - 20, y = wrap(d.y * H * 1.2 - cy * d.z * .5 + (T.dust === 'rain' ? now * 560 * d.z : T.dust === 'ember' ? -now * 34 * d.z : T.dust === 'leaf' ? now * 30 * d.z : now * 7), H + 40) - 20;
    if (T.dust === 'rain') { c.globalAlpha = .3 * d.z; c.strokeStyle = T.spark; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 17 * d.z); c.stroke(); } else if (T.dust === 'leaf') { c.globalAlpha = .75; ell(c, x, y, 4 * d.z, 1.8 * d.z, d.i % 2 ? '#ff9ad8' : '#c88aff', now * 1.4 + d.i); } else { c.globalAlpha = .25 + .55 * Math.abs(Math.sin(now * 1.3 + d.i)); c.fillStyle = T.spark; star(c, x, y, 2.6 * d.z, .35, 0, 4); c.fill(); } } c.globalAlpha = 1;
  if (G.light) { const d = dark.getContext('2d'), k = 1 / 3; d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, dark.width, dark.height); d.fillStyle = 'rgba(4,3,28,.84)'; d.fillRect(0, 0, dark.width, dark.height); d.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of [[G.light.x, G.light.y, G.light.r * (1.2 + Math.sin(now * 5) * .012)], [G.x, G.y, 56]]) { const a = sx(x) * k, b = sy(y) * k, R = r * ZZ * k, gr = d.createRadialGradient(a, b, R * .55, a, b, R); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'transparent'); d.fillStyle = gr; d.fillRect(a - R, b - R, R * 2, R * 2); } c.drawImage(dark, 0, 0, W, H); c.globalAlpha = .22; const R = G.light.r * ZZ * 1.3; c.drawImage(glow('#ffd873'), sx(G.light.x) - R, sy(G.light.y) - R, R * 2, R * 2); c.globalAlpha = 1; }
  c.drawImage(vig, 0, 0, W, H); if (G.flash > 0) { c.globalAlpha = calm ? G.flash * .3 : G.flash; c.fillStyle = '#ffe8ff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  const low = G.hp < G.stats.hp * .3 ? .3 + Math.sin(now * 6) * .15 : 0, rd = Math.max(low, G.red || 0); if (rd > 0) { const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.hypot(W, H) * .55); v.addColorStop(0, 'rgba(255,30,90,0)'); v.addColorStop(1, `rgba(255,30,90,${rd})`); c.fillStyle = v; c.fillRect(0, 0, W, H); }
  if (G.cine > 0) return;
  const arrow = (o, col, label) => {
    const x = sx(o.x), y = sy(o.y); if (x > 20 && x < W - 20 && y > 110 && y < H - 20) return;
    const a = Math.atan2(y - H / 2, x - W / 2), k = Math.min((W / 2 - 34) / Math.abs(Math.cos(a) || .001), (H / 2 - 140) / Math.abs(Math.sin(a) || .001)), b = 1 + Math.sin(now * 6) * .1;
    const ax = W / 2 + Math.cos(a) * k, ay = H / 2 + Math.sin(a) * k;
    c.save(); c.translate(ax, ay); c.drawImage(glow(col), -30, -30, 60, 60); c.rotate(a); c.scale(b, b); c.fillStyle = col; c.strokeStyle = '#14052f'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(17, 0); c.lineTo(-11, -13); c.lineTo(-4, 0); c.lineTo(-11, 13); c.closePath(); c.stroke(); c.fill(); c.restore();
    if (label && save.hints) {
      c.save(); c.font = '900 12px Nunito, sans-serif'; const tw = c.measureText(label).width + 14;
      const lx = clamp(ax - Math.cos(a) * (tw / 2 + 22), tw / 2 + 8, W - tw / 2 - 8), ly = clamp(ay - Math.sin(a) * 32, 108, H - 24);
      c.fillStyle = 'rgba(18,4,46,.9)'; c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.roundRect(lx - tw / 2, ly - 11, tw, 22, 10); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, lx, ly + .5); c.restore();
    }
  }, close = L => L.sort((a, b) => dist(a, G) - dist(b, G))[0];
  for (const p of G.pages) arrow(p, '#7fe4ff', 'Sjećanje'); for (const p of G.chests) arrow(p, '#ffd873', 'Škrinja'); if (G.phase === 'goal') { const o = G.lamps ? close(G.lamps.filter(l => l.p < 1)) : G.light || close(G.foes.filter(e => e.k === 'zrcalo')); if (o) arrow(o, '#ffe08a', G.lamps ? 'Svjetiljka' : G.light ? 'Iskra' : 'Zrcalo'); } if (G.boss) arrow(G.boss, '#ff7a9a', 'Šef');
  if (input.id !== null && state === 'play') { c.globalAlpha = .5; c.strokeStyle = '#e8c8ff'; c.lineWidth = 3; c.beginPath(); c.arc(input.ox, input.oy, 46, 0, TAU); c.stroke(); c.globalAlpha = .85; c.drawImage(glow('#ff9af0'), input.ox + input.x * 46 - 34, input.oy + input.y * 46 - 34, 68, 68); ell(c, input.ox + input.x * 46, input.oy + input.y * 46, 17, 17, '#fff'); c.globalAlpha = 1; }
}
function foeDraw(c, e, now) {
  const danger = (len, h) => { c.save(); c.translate(e.x, e.y); c.rotate(e.act ? e.act.a : e.a || 0); c.fillStyle = lg(c, 0, 0, len, 0, 'rgba(255,60,110,.5)', 'rgba(255,60,110,.08)'); c.fillRect(0, -h / 2, len, h); c.restore(); };
  if (e.boss && e.act && e.act.k === 'dash' && e.act.t < .75) danger(215, e.r * 1.6); if (e.k === 'trn' && e.wait < 0 && e.wait > -.6) danger(125, 14 * e.sc);
  ell(c, e.x, e.y + e.r * .85, e.r * .95, e.r * .3, 'rgba(6,0,24,.5)');
  if (e.k === 'odraz') { if (!e.rig) e.rig = makeRig(); const x = e.x / 1.35, y = (e.y + 19) / 1.35; c.save(); c.scale(1.35, 1.35); moveRig(e.rig, x, y, .016, now); c.globalAlpha = .7; c.drawImage(glow('#8fb0ff'), x - 46, y - 74, 92, 100); c.globalAlpha = e.hit > 0 ? .5 : 1; drawHero(c, 'odraz', e.rig, x, y, now, 1, e.f || 1, '', 0); c.restore(); return; }
  const mirror = e.k === 'zrcalo', q = mirror ? 0 : Math.sin(e.t * (e.boss ? 3 : 7)) * .07, hop = mirror || e.k === 'bat' ? 0 : Math.abs(Math.sin(e.t * (e.boss ? 3 : 7) / 2)) * (e.boss ? 5 : 3), s = sprite(e.k, e.hit > .04), k = (e.boss ? 1.12 : 1) * e.sc; c.save(); c.translate(e.x, e.y - hop - (e.k === 'bat' ? 6 + Math.sin(e.t * 9) * 3 : 0));
  if (e.elite) { c.globalAlpha = .6 + Math.sin(now * 5) * .2; c.drawImage(glow('#ffd65c'), -e.r * 2.2, -e.r * 2.2, e.r * 4.4, e.r * 4.4); c.globalAlpha = 1; } c.scale((e.f || 1) * (1 + q) * k * (e.k === 'bat' ? .82 + Math.abs(Math.sin(e.t * 11)) * .22 : 1), (1 - q) * k); if (e.k === 'trn') c.rotate(e.t * 2); c.drawImage(s, -s.half, -s.half, s.half * 2, s.half * 2);
  if (e.elite) { if (e.k === 'trn') c.rotate(-e.t * 2); const y = -FOES[e.k][2] - 10; c.beginPath(); c.moveTo(-9, y + 7); c.lineTo(-11, y - 4); c.lineTo(-4, y + 1); c.lineTo(0, y - 8); c.lineTo(4, y + 1); c.lineTo(11, y - 4); c.lineTo(9, y + 7); c.closePath(); c.fillStyle = '#ffd65c'; c.fill(); c.strokeStyle = '#5a2a04'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke(); } c.restore();
  if (e.slow > 0 && !e.boss) { c.globalAlpha = .4; c.drawImage(glow('#8affe0'), e.x - e.r * 1.4, e.y - e.r * 1.4, e.r * 2.8, e.r * 2.8); c.globalAlpha = 1; }
  if (mirror || e.elite) { const v = 48, y = e.y + e.r + 8; c.fillStyle = '#14052f'; c.beginPath(); c.roundRect(e.x - v / 2 - 1.5, y - 1.5, v + 3, 8, 4); c.fill(); c.fillStyle = e.elite ? '#ffd65c' : '#ff8ae8'; c.beginPath(); c.roundRect(e.x - v / 2, y, Math.max(3, v * e.hp / e.max), 5, 2.5); c.fill(); }
}
