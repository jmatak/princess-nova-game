// Screens, story scenes, menus, controls and the main loop.
const QUICK = () => window.FAST; // tests skip waiting
const show = id => { for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', s.id === id); if (id) $(id).scrollTop = 0; };
let wiping = 0; function go(f) { // change of screen behind a short curtain
  if (QUICK() || calm) return f(); if (wiping) return; wiping = 1; const q = $('wipe'); q.className = 'shut'; setTimeout(() => { try { f(); } finally { q.className = 'open'; wiping = 0; setTimeout(() => { if (!wiping) q.className = ''; }, 360); } }, 270);
}
const crowns = m => [1, 2, 4].map(b => CROWN.replace('class="cr"', `class="cr${m & b ? ' got' : ''}"`)).join('');
const coins = () => Math.floor(save.stars), mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, dayIdx = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % DAILY.length; };
const girl = q => `${q}.webp`;

// ---------- Battle display ----------
function battleStart(C) {
  show(); $('hud').classList.add('on'); $('bossb').classList.remove('on'); $('combo').classList.remove('on'); $('say').classList.remove('on'); $('pf').className = G.hero === 'lira' ? 'lira' : ''; hud.k = '';
  const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 || 'ontouchstart' in window || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '');
  const mh = $('moveHint'); if (mh) { mh.querySelector('b').textContent = touch ? 'Povuci prstom bilo gdje' : 'Koristi strelice ili WASD'; mh.classList.toggle('on', !!save.hints); }
  const sub = G.endless ? (G.mod >= 0 ? 'Izdrži 3 minute' : 'Koliko dugo možeš sjajiti?') : { survive: 'Bježi od sjena i skupljaj zvjezdice', lanterns: 'Slijedi žutu strelicu i stani u krug', follow: 'Ostani u Iskrinom zlatnom krugu', mirrors: 'Slijedi žutu strelicu i priđi zrcalima' }[C.goal.type] || C.goal.text;
  if (G.endless) toast(G.mod >= 0 ? DAILY[G.mod].n : 'Beskrajna noć', sub, 2.8); else toast(C.title, sub, 3.2); hud(true);
}
let toastT, sayT; function toast(a, b, s = 2) { const t = $('toast'); t.textContent = a; if (b) { const m = document.createElement('small'); m.textContent = b; t.append(m); } t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), s * 1000); }
function say(who, s, sec = 3.5) { const q = $('say'), a = q.firstElementChild; a.dataset.w = who; a.innerHTML = BUST[who] ? '' : drawnBust(who, who === 'iskra' ? 'smirk' : 'sly'); q.lastElementChild.textContent = s; q.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => q.classList.remove('on'), sec * 1000); }
function bossIn(k, B) {
  const q = $('bossin'), a = q.querySelector('.art'); a.className = 'art' + (B.art ? ' has' : ''); a.innerHTML = B.art ? `<img src="${girl(B.art)}" alt="">` : ''; q.querySelector('h2').textContent = B.n; q.querySelector('p').textContent = BOSSTEXT[k]; $('hud').style.opacity = 0; q.classList.add('on');
  setTimeout(() => { q.classList.remove('on'); $('hud').style.opacity = ''; $('bossb').classList.add('on'); $('bossb').firstElementChild.textContent = B.n; }, QUICK() ? 0 : calm ? 800 : 2250);
}
let hudT = 0; function hud(force) {
  const n = performance.now(); if (!force && n - hudT < 70) return; hudT = n; const g = G.goal, sc = v => `scaleX(${clamp(v, 0, 1)})`, S = G.stats;
  const h = $('hpb'); h.children[0].style.transform = h.children[1].style.transform = sc(G.hp / S.hp); h.children[2].textContent = Math.max(0, Math.ceil(G.hp)) + ' / ' + Math.round(S.hp); $('xpb').firstChild.style.transform = sc(G.build.xp / need()); $('plv').textContent = G.build.lv; const e = Math.floor(G.earned); if ($('earn').textContent !== String(e)) { $('earn').textContent = e; if (!calm && e) { $('earn').animate([{ transform: 'scale(1.35)', filter: 'brightness(1.6)' }, { transform: 'none', filter: 'none' }], 220); $('xpb').animate([{ filter: 'brightness(1.9)', transform: 'scaleY(1.9)' }, { filter: 'none', transform: 'none' }], 240); } }
  $('goal').textContent = G.phase !== 'goal' ? '' : G.endless ? G.mod >= 0 ? `Izazov dana  ·  ${mmss(G.t)}${G.t < 180 ? ' / 3:00' : ''}` : `${mmss(G.t)}  ·  rekord ${mmss(save.best)}` : g.time ? `${g.text}  ·  ${mmss(Math.max(0, g.time - g.done + .99))}` : `${g.text}  ·  ${g.done}/${g.n}`;
  if (G.boss) for (const i of $('bossb').querySelectorAll('i')) i.style.transform = sc(G.boss.hp / G.boss.max);
  const c = $('combo'); c.classList.toggle('on', G.combo > 4); if (G.combo > 4) { if (c.firstChild.textContent !== String(G.combo)) { c.firstChild.textContent = G.combo; c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); } c.lastElementChild.style.transform = sc(G.comboT / 1.9); }
  const k = Object.entries(G.build.w).join(); if (hud.k !== k) { hud.k = k; $('pows').innerHTML = Object.keys(G.build.w).filter(q => P[q] || COMBO[q]).slice(0, 14).map((q, i, A) => icon(COMBO[q]?.ic || q, Math.min(23, Math.floor(($('hpw').clientWidth || 200) / A.length) - 3)).replace('class="ic"', COMBO[q] ? 'class="ic gold"' : 'class="ic"')).join(''); }
  $('bBoom').style.setProperty('--p', G.charge); const bReady = G.charge >= 100; $('bBoom').classList.toggle('ready', bReady); if ($('bBoom').lastElementChild?.classList.contains('powtag')) $('bBoom').lastElementChild.textContent = bReady ? 'Dodirni!' : 'Nova';
  const l = w('teleport'); $('bTele').style.display = l ? '' : 'none'; if (l) { const p = G.cd.tele > 0 ? 100 - G.cd.tele / G.teleMax * 100 : 100, tReady = p >= 100; $('bTele').style.setProperty('--p', p); $('bTele').classList.toggle('ready', tReady); if ($('bTele').lastElementChild?.classList.contains('powtag')) $('bTele').lastElementChild.textContent = tReady ? 'Skok!' : 'Skok'; }
  if ($('moveHint')) $('moveHint').classList.toggle('on', !!(save.hints && state === 'play' && !G.moved && G.t < 10 && !G.cine));
}
const still = () => { input.id = null; input.x = input.y = 0; };

// ---------- Choosing powers ----------
function levelUp() { state = 'level'; still(); sfx('level'); offer(); show('level'); }
const pips = (l, m, up) => '★'.repeat(l + up) + '☆'.repeat(Math.max(0, m - l - up));
function offer() {
  const N = sky(3, 4) ? 4 : 3, pick = readyCombos().slice(0, 1).map(k => [k, 'combo']), bag = openPowers().map(k => [k, Math.random() * (PIC[k] ? 1.3 : 1) * (w(k) ? 1.25 : 1)]).sort((a, b) => b[1] - a[1]).map(a => a[0]); const luck = sky(3, 2) ? 1.7 : 1;
  while (pick.length < N && bag.length) { const k = bag.shift(), r = Math.random(); pick.push([k, r < .05 * luck && w(k) + 2 <= P[k].max ? 'epic' : r < .24 * luck ? 'rare' : '']); } if (!pick.length) pick.push(['rest', '']);
  $('cards').innerHTML = pick.map(([k, r]) => k === 'rest' ? `<button class="up" data-k="rest">${icon('rest', 70)}<b>Predah</b><span>Vrati 50 života</span></button>` : r === 'combo' ? `<button class="up combo" data-k="${k}">${icon(COMBO[k].ic, 70)}<b>${COMBO[k].n}</b><span>${COMBO[k].d}</span><i>Kombinacija</i></button>` : `<button class="up ${r}" data-k="${k}" data-r="${r}">${icon(k, 70)}<b>${P[k].n}<span class="pips">${pips(w(k), P[k].max, r === 'epic' ? 2 : 1)}</span></b><span>${P[k].d(w(k))}${r === 'rare' ? '. Uz to +4 % snage' : r === 'epic' ? '. Dvije razine odjednom!' : ''}</span>${r ? `<i>${r === 'rare' ? 'Rijetko' : 'Legendarno'}</i>` : ''}</button>`).join('');
  $('bRoll').style.display = G.roll > 0 ? '' : 'none'; $('bRoll').textContent = `Promiješaj karte (${G.roll})`; levelUp.at = performance.now();
}
$('cards').onclick = e => {
  const b = e.target.closest('button'); if (!b || performance.now() - levelUp.at < 350) return; const { k, r } = b.dataset; if (k === 'rest') G.hp = Math.min(G.stats.hp, G.hp + 50); else { if (r === 'rare') G.build.bonus.dmg += .04; if (r === 'epic') learn(k); learn(k); if (COMBO[k]) toast(COMBO[k].n, 'Nova kombinacija moći!', 2); }
  sfx('tap'); G.inv = Math.max(G.inv, .6); show(); state = 'play'; hud(true);
};
$('bRoll').onclick = () => { G.roll--; sfx('tap'); offer(); };

// ---------- Treasure ----------
const chestCv = mk(440, 440); $('bChest').append(chestCv);
function openChest(big) {
  state = 'chest'; still(); const s = sprite('skrinja'), c = chestCv.getContext('2d'); c.clearRect(0, 0, 440, 440); c.drawImage(s, 0, 0, 440, 440); $('bChest').classList.remove('open'); $('loot').innerHTML = ''; $('bLoot').textContent = 'Dodirni za otvaranje'; show('chest'); sfx('page'); if (Math.random() < .5) bark('chest');
  const r = Math.random(); openChest.n = big ? 3 : r < .07 ? 5 : r < .3 ? 3 : 1; openChest.open = 0; openChest.at = performance.now();
}
$('bChest').onclick = $('bLoot').onclick = () => {
  if (performance.now() - openChest.at < 300) return; if (openChest.open) { show(); state = 'play'; G.inv = Math.max(G.inv, .8); hud(true); return; } openChest.open = 1; openChest.at = performance.now(); $('bChest').classList.add('open'); sfx('chest'); const got = [];
  for (let i = 0; i < openChest.n; i++) { const cb = readyCombos()[0]; if (cb) { learn(cb); got.push([cb]); continue; } const have = openPowers(), own = have.filter(k => w(k)), L = own.length && Math.random() < .8 ? own : have; if (L.length) { const k = L[Math.floor(rnd(L.length))]; learn(k); got.push([k]); } }
  const st = 10 + 5 * openChest.n + G.ch * 4; addStars(st); $('loot').innerHTML = got.map(([k], i) => `<div class="up ${COMBO[k] ? 'combo' : got.length > 1 ? 'rare' : ''}" style="animation-delay:${.25 + i * .16}s;grid-template-columns:54px 1fr">${icon(COMBO[k]?.ic || k, 54)}<b>${(COMBO[k] || P[k]).n}</b><span>${COMBO[k] ? COMBO[k].d : pips(w(k), P[k].max, 0)}</span></div>`).join('') + `<span class="coins" style="justify-content:center">+${st}</span>`; $('bLoot').textContent = 'Super!';
};

// ---------- Pause, defeat, victory ----------
function pause() { if (state !== 'play' || G.cine > 0) return; state = 'pause'; still(); $('build').innerHTML = Object.keys(G.build.w).map(k => `<div>${icon(COMBO[k]?.ic || k, 50)}<span>${(COMBO[k] || P[k]).n}</span>${P[k] ? `<span class="pips">${'★'.repeat(w(k))}</span>` : ''}</div>`).join(''); labels(); show('pause'); }
$('bPause').innerHTML = ui('pause', 24); $('bPause').onclick = pause; $('bRes').onclick = () => { show(); state = 'play'; }; $('bPauseHelp').onclick = () => helpPage(() => { show('pause'); state = 'pause'; }); $('bQuit').onclick = $('bHome').onclick = () => go(home);
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); store(); if (AC) AC.suspend().catch(() => { }); } else wake(); });
function lose() {
  state = 'over'; G.hp = 0; still(); G.cine = 0; const o = $('over'), h = o.querySelector('h2'), p = o.querySelector('p');
  if (G.endless) { const daily = G.mod >= 0, rec = !daily && G.t > save.best; if (rec) save.best = G.t; let x = ''; if (daily) { save.dayBest = Math.max(save.dayBest, G.t); if (G.t >= 180 && save.day !== today()) { save.day = today(); save.stars += 150; x = ' Izazov dana je završen: +150 zvijezda!'; } } h.textContent = x ? 'Izazov završen!' : rec ? 'Novi rekord!' : 'Noć te sustigla'; p.textContent = `Sjajila si ${mmss(G.t)}, rastjerala ${G.kills} sjena i skupila ${Math.floor(G.earned)} zvijezda.${x}`; }
  else { fails = Math.min(5, fails + 1); h.textContent = 'I zvijezde trepnu'; p.textContent = `Iskra: „Hajde, ustaj. Dajem ti malo svoje svjetlosti.“ (+${fails * 10} % snage)`; }
  if ($('bEasy')) $('bEasy').hidden = G.endless || save.diff === 0;
  store(); setTimeout(() => { if (state === 'over') show('over'); }, QUICK() ? 0 : 700); cheer();
}
$('bRetry').onclick = () => go(() => begin(G.o));
if ($('bEasy')) $('bEasy').onclick = () => { save.diff = 0; store(); go(() => begin(G.o)); };
function win() {
  const i = G.ch, C = CHAPTERS[i], b = G.build, read = (G.read || []).map(p => ['page', p]), old = save.crowns[i] || 0, half = G.hp >= G.stats.hp / 2, ok = G.best >= C.combo, now = 1 | (half ? 2 : 0) | (ok ? 4 : 0), fresh_ = [1, 2, 4].filter(q => now & q && !(old & q)).length; state = 'result'; fails = 0; save.crowns[i] = old | now; save.stars += fresh_ * 40;
  if (i < 4) { save.points[i + 1] = b; save.points.length = i + 2; save.at = i + 1; } store(); sfx('level'); tune = { k: C.theme, lv: 0 };
  $('info').className = 'scr sheet fin'; $('info').style.backgroundImage = `url(bg-${C.theme}.jpg)`; $('info').innerHTML = `<div class="res"><div class="duo"><img src="${girl('nova-joy')}" alt=""></div><h2 class="big">Pobjeda!</h2><div class="crs">${crowns(now)}</div><ul>${[['Poglavlje je završeno', 1], ['Barem pola života na kraju', half], [`Niz od ${C.combo} sjena (tvoj najbolji: ${G.best})`, ok]].map(([t, q]) => `<li>${CROWN.replace('class="cr"', `class="cr${q ? ' got' : ''}" style="width:30px;height:23px;animation:none"`)}<span>${t}</span></li>`).join('')}</ul><div class="nums"><div><b>${G.kills}</b>sjena</div><div><b>${mmss(G.t)}</b>vrijeme</div><div><b>${Math.floor(G.earned) + fresh_ * 40}</b>zvijezda</div></div><button id="bOn" class="btn main">Nastavi priču</button></div>`; $('hud').classList.remove('on'); show('info'); cheer();
  $('bOn').onclick = () => go(() => play(C.theme, C.title, C.place, [...C.outro, ...read], () => i < 4 ? chapter(i + 1) : ending(scene.pick === 'borba' ? 'pozornica' : bond() >= NEED ? 'zvijezde' : 'vrata')));
}

// ---------- Story scenes ----------
const scene = { on: false };
function play(theme, title, place, lines, done, card) {
  Object.assign(scene, { on: true, theme, q: [...lines], done, L: null, R: null, who: null, asking: 0, full: null }); G = null; state = 'story'; $('hud').classList.remove('on'); $('scene').className = 'scr'; $('shade').style.opacity = 0; FXP.length = 0; show('scene'); tune = { k: theme, lv: 0 };
  $('sTop').firstElementChild.textContent = title; $('sTop').lastElementChild.textContent = place; for (const s of ['.L', '.R']) document.querySelector('.slot' + s).innerHTML = ''; backdrop(theme, 1); $('box').style.display = 'none'; $('card').style.display = 'none'; $('opts').innerHTML = '';
  if (card && !QUICK()) { const t = $('tcard'); t.children[0].textContent = card; t.children[1].textContent = title; t.children[2].textContent = place; t.classList.add('on'); scene.hold = 1; scene.tm = setTimeout(endCard, 2600); } else next();
}
function endCard() { if (!scene.hold) return; scene.hold = 0; clearTimeout(scene.tm); $('tcard').classList.remove('on'); next(); }
function backdrop(k, now) { const [a, b] = $('bgs').children, on = b.classList.contains('on') ? b : a, off = on === a ? b : a; off.style.backgroundImage = `url(bg-${k}.jpg)`; if (now) { on.style.backgroundImage = off.style.backgroundImage; on.classList.add('on'); return; } off.classList.add('on'); on.classList.remove('on'); }
const pct = (v, m) => v / m * 100 + '%';
function actor(who, mood) {
  const L = who === 'nova', el = document.querySelector(L ? '.slot.L' : '.slot.R'), side = L ? 'L' : 'R', B = BUST[who];
  if (scene[side] !== who) {
    scene[side] = who; if (B) { const f = q => { const [x, y, a, b] = B[q]; return `style="left:${pct(x, 690)};top:${pct(y, 660)};width:${pct(a, 690)};height:${pct(b, 660)}"`; }; el.innerHTML = `<div class="bust ${who}"><img src="" alt=""><img class="bl" src="${girl(who + '-blink')}" ${f('blink')} alt=""><img class="tk" src="${girl(who + '-talk')}" ${f('talk')} alt=""></div>`; } else el.innerHTML = `<div class="bust drawn ${who}"></div>`; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  }
  const b = el.firstElementChild; mood ||= { nova: 'smile', lira: 'sad', umbra: 'mad', odraz: 'smile', iskra: 'smirk', komet: 'sly', vega: 'calm' }[who]; if (b.dataset.m !== mood) { b.dataset.m = mood; b.classList.toggle('joy', mood === 'joy'); if (B) b.firstElementChild.src = girl(`${who}-${mood}`); else b.innerHTML = drawnBust(who, mood); if (mood === 'joy' || mood === 'shock') { el.classList.remove('pop-joy', 'pop-shock'); void el.offsetWidth; el.classList.add('pop-' + mood); } }
  const both = scene.L && scene.R; for (const q of ['L', 'R']) { const s = document.querySelector('.slot.' + q); s.classList.toggle('act', q === side); s.classList.toggle('solo', !both); }
}
const speak = on => { for (const q of document.querySelectorAll('.slot')) q.classList.toggle('talking', on && q.classList.contains('act')); $('talk').classList.toggle('busy', on); };
function next() {
  clearTimeout(scene.tm); clearInterval(scene.iv); scene.full = null; speak(false); const l = scene.q.shift(), B = $('box'), C = $('card'); if (!l) { const d = scene.done; scene.done = null; if (d) go(() => { scene.on = false; d(); }); return; }
  if (l.fx || l.bg) { if (l.bg) { scene.theme = l.bg; backdrop(l.bg); tune = { k: l.bg, lv: 0 }; } $('scene').classList.toggle('memory', l.fx === 'memory' || ($('scene').classList.contains('memory') && !l.bg)); const ms = playFx(l.fx); if (QUICK()) return next(); B.style.display = 'none'; C.style.display = 'none'; scene.tm = setTimeout(next, calm ? 300 : ms); return; }
  $('opts').innerHTML = ''; C.style.display = 'none'; scene.asking = 0; $('bSkip').style.display = l.q || !scene.q.length ? 'none' : '';
  if (l.q) { scene.asking = 1; actor('nova', l.q[0].end ? 'sad' : 'sure'); B.style.display = ''; B.className = 'nova'; B.firstElementChild.textContent = 'Nova'; B.children[1].textContent = l.q[0].end ? 'Što ćeš učiniti?' : 'Što ćeš reći?'; $('opts').innerHTML = l.q.map((o, i) => `<button data-i="${i}">${o.t}</button>`).join(''); scene.at = performance.now(); $('opts').querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); if (performance.now() - scene.at < 350) return; sfx('tap'); const o = l.q[+b.dataset.i]; if (o.end) scene.pick = o.end; else { scene.choose(o); scene.q.unshift(['nova', o.t, o.v ? 'sad' : 'sure'], o.r, ['bonus', o.n]); } next(); }); return; }
  const [who, text, mood] = l;
  if (who === 'page' || who === 'power' || who === 'bonus') { sfx(who === 'power' ? 'level' : 'page'); B.style.display = 'none'; C.style.display = 'block'; C.className = { page: 'pg', power: 'pw', bonus: 'bn' }[who]; C.style.animation = 'none'; void C.offsetWidth; C.style.animation = ''; C.innerHTML = who === 'page' ? `<h2>Iz tajnog dnevnika</h2><p>${DIARY[text]}</p>` : who === 'power' ? `${icon(text, 120)}<h2>${P[text].n}</h2><p>${text === 'boom' ? 'Jača nego ikad: brže se puni i jače pogađa.' : 'Moć se budi! ' + P[text].d(0) + '.'}</p>` : `<h2>${text}</h2>`; if (who === 'power') { spray(W / 2, H * .4, 40, '#ffe08a'); $('white').className = ''; void $('white').offsetWidth; $('white').className = 'go'; } return; }
  B.style.display = ''; B.className = who || 'nar'; B.firstElementChild.textContent = who ? NAMES[who] : ''; if (who) actor(who, mood); else for (const s of document.querySelectorAll('.slot')) s.classList.remove('act'); scene.voice = { iskra: 'high', komet: 'low', umbra: 'low' }[who] || 'talk'; type(text, who);
}
function type(s, who) { const p = $('box').children[1]; if (calm || QUICK()) { p.textContent = s; return; } let i = 0; scene.full = s; p.textContent = ''; if (who) speak(true); else $('talk').classList.add('busy'); scene.iv = setInterval(() => { i += 2; p.textContent = s.slice(0, i); if (who && i % 6 === 0) sfx(scene.voice); if (i >= s.length) { clearInterval(scene.iv); scene.full = null; speak(false); } }, 30); }
function advance() { if (!scene.on || scene.asking || wiping) return; if (scene.hold) return endCard(); if (scene.full) { clearInterval(scene.iv); $('box').children[1].textContent = scene.full; scene.full = null; speak(false); return; } next(); }
$('scene').onclick = advance;
$('bSkip').onclick = e => { e.stopPropagation(); if (scene.asking) return; const i = scene.q.findIndex(x => x.q || x[0] === 'page' || x[0] === 'power'); for (const l of i < 0 ? [] : scene.q.slice(0, i)) if (l.bg) { scene.theme = l.bg; backdrop(l.bg); $('scene').classList.toggle('memory', l.fx === 'memory'); } scene.q = i < 0 ? [] : scene.q.slice(i); if (scene.hold) return endCard(); next(); };

// Animated moments, drawn over the scene
const FXP = []; const spray = (x, y, n, c) => { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(60, 420); FXP.push({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 160, t: 0, T: rnd(.7, 1.7), r: rnd(3, 9), c }); } };
function playFx(n) {
  const S = $('scene'), sh = $('shade'), white = () => { const q = $('white'); q.className = ''; void q.offsetWidth; q.className = 'go'; }, quake = () => { S.classList.remove('quake'); void S.offsetWidth; S.classList.add('quake'); };
  if (n === 'twinkle') { for (let i = 0; i < 34; i++) FXP.push({ k: 'tw', x: rnd(W), y: rnd(H * .55), t: -rnd(1.1), T: rnd(.8, 1.6), r: rnd(6, 20), c: '#fff' }); sfx('page'); return 1500; }
  if (n === 'starsout') { for (let i = 0; i < 26; i++) { const x = rnd(W), y = rnd(20, H * .5), d = .15 + i * .085; FXP.push({ k: 'tw', x, y, t: 0, T: d, r: rnd(11, 22), c: '#fff', keep: 1 }, { k: 'streak', x, y, vx: rnd(-40, 40), vy: 520, t: -d, T: .8, c: '#e8c8ff' }); if (i % 4 === 0) setTimeout(() => sfx('out'), d * 1000); } setTimeout(() => sh.style.opacity = .62, 700); return 2900; }
  if (n === 'fall') { sfx('fall'); FXP.push({ k: 'comet', x: W * 1.05, y: -30, x1: W * .6, y1: H * .56, t: 0, T: .95, c: '#ffd873' }); setTimeout(() => { quake(); white(); sfx('boom'); spray(W * .6, H * .56, 46, '#ffd873'); sh.style.opacity = .28; }, 950); return 1500; }
  if (n === 'shards' || n === 'shatter') { if (n === 'shatter') { white(); quake(); sfx('crash'); } else sfx('page'); for (let i = 0; i < 44; i++) { const a = rnd(TAU), v = n === 'shatter' ? rnd(120, 620) : rnd(10, 60); FXP.push({ k: 'shard', x: n === 'shatter' ? W / 2 : rnd(W), y: n === 'shatter' ? H * .38 : rnd(-60, H * .4), vx: Math.cos(a) * v, vy: Math.sin(a) * v + 50, g: n === 'shatter' ? 420 : 26, t: 0, T: rnd(1.2, 2.6), r: rnd(6, 24), a: rnd(TAU), w: rnd(-5, 5) }); } return 1400; }
  if (n === 'leaves') { sfx('wind'); for (let i = 0; i < 40; i++) FXP.push({ k: 'leaf', x: rnd(-W * .8, 0), y: rnd(H * .8), vx: rnd(220, 460), vy: rnd(-20, 60), t: 0, T: 3.4, r: rnd(6, 12), a: rnd(TAU), w: rnd(-4, 4), c: ['#ff9ad8', '#c88aff', '#ffd27a'][i % 3] }); return 1500; }
  if (n === 'lightsout') { [.55, 0, .55, .2, .6].forEach((v, i) => setTimeout(() => { sh.style.transition = 'none'; sh.style.opacity = v; if (i % 2 === 0) sfx('out'); }, i * 170)); setTimeout(() => sh.style.transition = '', 1000); return 1400; }
  if (n === 'lightson') { sh.style.opacity = .5; for (let i = 0; i < 40; i++) FXP.push({ k: 'win', x: rnd(W), y: rnd(H * .28, H * .72), t: -i * .04, T: 5, r: rnd(3, 7), c: '#ffe2a0' }); setTimeout(() => { sh.style.opacity = 0; sfx('level'); }, 700); return 2000; }
  if (n === 'letters') { sfx('wind'); for (let i = 0; i < 24; i++) FXP.push({ k: 'letter', x: rnd(W), y: rnd(-H * .6, -20), vx: rnd(-20, 20), vy: rnd(150, 260), t: 0, T: 6, r: rnd(13, 21), a: rnd(-.6, .6), w: rnd(-1.4, 1.4) }); return 1600; }
  if (n === 'starsback') { white(); sfx('boom'); sh.style.opacity = 0; for (let i = 0; i < 46; i++) FXP.push({ k: 'comet', x: W / 2 + rnd(-60, 60), y: H * .72, x1: rnd(W), y1: rnd(10, H * .5), t: -rnd(1.5), T: rnd(.6, 1.1), c: ['#ffe08a', '#ffb8f0', '#cfe0ff'][i % 3], after: 1 }); setTimeout(() => sfx('page'), 900); return 3000; }
  if (n === 'memory' || n === 'flash') { white(); sfx(n === 'memory' ? 'page' : 'crit'); sh.style.opacity = 0; return n === 'memory' ? 1100 : 700; }
  return 0;
}
const amb = Array.from({ length: 34 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: rnd(.4, 1.2), i }));
function drawFx(cv, now, dt, theme) {
  const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  const T = THEMES[theme] || { spark: '#ffe8c8' }, bok = $('scene').classList.contains('memory'); for (const q of amb) { const x = ((q.x * w + now * 9 * q.z + Math.sin(now * .5 + q.i) * 14) % w + w) % w, y = ((q.y * h - now * 14 * q.z) % h + h) % h, a = Math.abs(Math.sin(now * q.z + q.i)); if (bok) { c.globalAlpha = .1 + a * .2; ell(c, x, y, 26 * q.z, 26 * q.z, '#fff0c8'); } else { c.globalAlpha = .15 + a * .7; c.fillStyle = T.spark; star(c, x, y, 5 * q.z * (.6 + a * .5), .28, 0, 4); c.fill(); } }
  if (cv.id === 'fx') for (const p of FXP) {
    p.t += dt; if (p.t < 0) continue; const k = p.t / p.T; if (k > 1) { p.dead = 1; if (p.after) FXP.push({ k: 'tw', x: p.x1, y: p.y1, t: 0, T: rnd(2, 5), r: rnd(8, 18), c: '#fff' }); continue; } p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; p.vy = (p.vy || 0) + (p.g || 0) * dt; p.a = (p.a || 0) + (p.w || 0) * dt; c.globalAlpha = 1;
    if (p.k === 'tw') { const s = p.keep ? 1 : Math.sin(k * Math.PI); c.globalAlpha = s; c.drawImage(glow('#ffffff'), p.x - p.r * 1.6, p.y - p.r * 1.6, p.r * 3.2, p.r * 3.2); c.fillStyle = p.c; star(c, p.x, p.y, p.r * s, .16, 0, 4); c.fill(); }
    else if (p.k === 'star') { c.globalAlpha = 1 - k; c.fillStyle = p.c; star(c, p.x, p.y, p.r, .45, p.t * 4); c.fill(); }
    else if (p.k === 'streak') { c.globalAlpha = 1 - k; c.strokeStyle = p.c; c.lineWidth = 2.4 * (1 - k); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .1, p.y - p.vy * .13); c.stroke(); }
    else if (p.k === 'comet') { const e = k * k * .6 + k * .4, x = lerp(p.x, p.x1, e), y = lerp(p.y, p.y1, e), a = Math.atan2(p.y - p.y1, p.x - p.x1); c.save(); c.translate(x, y); c.rotate(a); const L = p.after ? 90 : 240; c.fillStyle = lg(c, 0, 0, L, 0, p.c, p.c + '00'); c.beginPath(); c.moveTo(-6, p.after ? -4 : -13); c.lineTo(L, 0); c.lineTo(-6, p.after ? 4 : 13); c.fill(); c.restore(); const R = p.after ? 18 : 60; c.drawImage(glow(p.c), x - R, y - R, R * 2, R * 2); star(c, x, y, p.after ? 7 : 22, .5, p.t * 9); c.fillStyle = '#fff8dc'; c.fill(); }
    else if (p.k === 'shard') { c.save(); c.globalAlpha = Math.min(1, (1 - k) * 2); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.abs(Math.cos(p.a * 1.3)) * .8 + .2); c.beginPath(); c.moveTo(-p.r * .6, p.r * .5); c.lineTo(0, -p.r); c.lineTo(p.r * .7, p.r * .35); c.closePath(); c.fillStyle = lg(c, -p.r, -p.r, p.r, p.r, '#ffffff', '#9fd8ff', '#8a6cf0'); c.fill(); c.restore(); }
    else if (p.k === 'leaf') { c.globalAlpha = Math.min(1, (1 - k) * 3); ell(c, p.x, p.y + Math.sin(p.t * 4 + p.r) * 16, p.r, p.r * .42, p.c, p.a); }
    else if (p.k === 'win') { const s = Math.min(1, p.t * 6) * Math.min(1, (1 - k) * 3); c.globalAlpha = s; c.drawImage(glow('#ffd070'), p.x - p.r * 3, p.y - p.r * 3, p.r * 6, p.r * 6); }
    else if (p.k === 'letter') { c.save(); c.globalAlpha = Math.min(1, (1 - k) * 4); c.translate(p.x + Math.sin(p.t * 2 + p.r) * 20, p.y); c.rotate(p.a); const a = p.r, b = p.r * .68; c.fillStyle = '#fff6ea'; c.strokeStyle = '#7a4a9c'; c.lineWidth = 1.6; c.beginPath(); c.roundRect(-a, -b, a * 2, b * 2, 2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-a, -b); c.lineTo(0, b * .3); c.lineTo(a, -b); c.stroke(); c.fillStyle = '#5a7af0'; c.beginPath(); c.arc(0, b * .2, a * .24, 0, TAU); c.fill(); c.restore(); }
  }
  c.globalAlpha = 1; for (let i = FXP.length - 1; i >= 0; i--) if (FXP[i].dead) FXP.splice(i, 1);
}

// ---------- Chapters and endings ----------
function chapter(i) {
  const C = CHAPTERS[i]; fails = 0; save.at = i; store(); wake(); const b = JSON.parse(JSON.stringify(save.points[i])); if (C.awaken) b.w[C.awaken] = Math.min(5, (b.w[C.awaken] || 0) + (C.awaken === 'boom' ? 2 : 1)); scene.choose = o => { save.v[i] = o.v; for (const k in o.b) b.bonus[k] += o.b[k]; store(); };
  play(C.theme, C.title, C.place, [...C.intro, ...(C.awaken ? [['power', C.awaken]] : [])], () => begin({ ch: i, build: b }), `${i + 1}. poglavlje`);
}
function ending(k) {
  const E = ENDINGS[k]; if (!save.ends.includes(k)) { save.ends.push(k); save.stars += 100; } const cape = k === 'zvijezde' && !save.capes.includes('srebrna'); if (cape) save.capes.push('srebrna'); store();
  play(E.bg, E.title, 'Kraj', E.lines, () => {
    state = 'menu'; tune = { k: 'zora', lv: 0 }; $('info').className = 'scr sheet fin'; $('info').style.backgroundImage = 'url(bg-zora.jpg)'; const A = { zvijezde: ['nova-joy', 'lira-joy'], vrata: ['nova-sure'], pozornica: ['nova-sad'] }[k];
    $('info').innerHTML = `<div class="res"><div class="duo">${A.map(a => `<img src="${girl(a)}" alt="">`).join('')}</div><p style="color:var(--gold);font-weight:800">${E.hint}</p><h2 class="big">${E.title}</h2><p style="font:400 25px/1.25 var(--script)">${k === 'zvijezde' ? 'Rođene smo da sjajimo, ne da se skrivamo!' : 'Rođena sam da sjajim, ne da se skrivam!'}</p><p>Otkriveni krajevi: ${save.ends.length} od 3</p>${k === 'zvijezde' ? '<p style="padding:14px 18px;border-radius:20px;background:#220a5ce6">U Beskrajnoj noći sada možeš igrati i kao Lira, a prijateljica se bori uz tebe!</p>' : '<button id="bAgain" class="btn main">Ponovi posljednje poglavlje</button>'}<p style="font-size:15px;color:var(--lilac)">Lik i originalna slika: autorica Princess Nove</p><button id="bBack" class="btn">Izbornik</button></div>`; show('info'); cheer(); $('bBack').onclick = () => go(home); if ($('bAgain')) $('bAgain').onclick = () => go(() => chapter(4));
  });
}

// ---------- Menus ----------
function home() { state = 'menu'; G = null; scene.on = false; $('hud').classList.remove('on'); tune = { k: 'akademija', lv: 0 }; menu(); show('title'); cheer(); }
const lit = () => save.sky.reduce((a, b) => a + b, 0), nextSky = c => [0, 1, 2, 3, 4].find(i => !sky(c, i));
const iskraMini = (id = 'im') => drawnBust('iskra', 'joy').replace(/id="i([gh])"/g, `id="${id}$1"`).replace(/url\(#i([gh])\)/g, `url(#${id}$1)`);
function menu() {
  const n = save.points.length, can = [0, 1, 2, 3].some(c => nextSky(c) !== undefined && coins() >= SKYCOST[nextSky(c)]); $('bPlay').children[0].textContent = n ? 'Nastavi priču' : 'Započni priču'; $('bPlay').children[1].textContent = n ? `${Math.min(save.at, 4) + 1}. ${CHAPTERS[Math.min(save.at, 4)].title}` : ''; document.querySelector('#title .coins').textContent = coins();
  const T = (id, ic, t, off, dot) => { $(id).innerHTML = ui(off ? 'lock' : ic, 28) + `<span>${t}</span>` + (dot ? '<em>!</em>' : ''); $(id).disabled = !!off; }; T('bChap', 'map', 'Poglavlja', !n); T('bSky', 'sky', 'Karta neba', 0, can); T('bNight', 'night', 'Beskrajna noć', n < 2); T('bCape', 'cape', 'Plaštevi'); T('bDiary', 'book', (known() ? 'Lirin' : 'Tajni') + ' dnevnik', !n); T('bAch', 'cup', 'Postignuća'); labels();
  const tb = $('tipBar'); if (tb) {
    tb.hidden = !save.hints;
    if (save.hints) {
      const msg = !n ? '<b>Iskra:</b> Dodirni veliki ružičasti gumb za početak priče!'
        : can ? '<b>Iskra:</b> Imaš dovoljno zvijezda! Otvori <b>Kartu neba</b> da Nova ojača.'
        : n < 5 ? `<b>Iskra:</b> Spremna za ${Math.min(save.at, 4) + 1}. poglavlje? Ili odaberi novi plašt!`
        : '<b>Iskra:</b> Probaj <b>Beskrajnu noć</b> ili sakupi sve stranice dnevnika!';
      tb.innerHTML = `<span class="ico">${iskraMini('tb')}</span><span>${msg}</span><em>Upute</em>`;
    }
  }
}
function labels() { document.body.classList.toggle('nohints', !save.hints); for (const b of document.querySelectorAll('.tMus')) b.textContent = 'Glazba: ' + (save.music ? 'da' : 'ne'); for (const b of document.querySelectorAll('.tSfx')) b.textContent = 'Zvukovi: ' + (save.sound ? 'da' : 'ne'); for (const b of document.querySelectorAll('.tHint')) b.textContent = 'Savjeti u igri: ' + (save.hints ? 'da' : 'ne'); }
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b?.matches('.tMus')) save.music = !save.music; else if (b?.matches('.tSfx')) save.sound = !save.sound; else if (b?.matches('.tHint')) { save.hints = !save.hints; if (state === 'menu' && $('title').classList.contains('on')) menu(); } else { if (b && b.closest('#title,#info,.veil')) sfx('tap'); return; } store(); wake(); volumes(); labels(); });
function page(title, html, back = home) { state = 'menu'; $('info').className = 'scr sheet'; $('info').style.backgroundImage = ''; $('info').innerHTML = `<header><button id="bBack" class="round" aria-label="Natrag">${ui('back', 24)}</button><h2>${title}</h2><span class="coins">${coins()}</span></header><main>${html}</main>`; $('bBack').onclick = () => go(back); show('info'); }
$('bHelp').innerHTML = ui('help', 24); $('bSet').innerHTML = ui('gear', 24); $('bPlay').onclick = () => { if (!save.points.length) { save.points = [fresh()]; save.at = 0; save.v = []; store(); } go(() => chapter(Math.min(save.at, 4))); };
function helpPage(back = home) {
  page('Kako se igra?', `<div class="guide">
    <div class="guide-row"><div class="g-ic">${iskraMini('gd')}</div><div><b>1. Kretanje i čarolija</b><p>Povuci prstom bilo gdje po ekranu (na računalu strelice ili WASD). Nova sama cilja i baca čaroliju na sjene!</p></div></div>
    <div class="guide-row"><div class="g-ic">${icon('star', 42)}</div><div><b>2. Zvjezdice, moći i srca</b><p>Skupljaj sjajne zvjezdice koje ispadaju iz sjena. Kad se gornja žuta traka napuni, odaberi novu moć. Crvena srca vraćaju život!</p></div></div>
    <div class="guide-row"><div class="g-ic">${icon('boom', 42)}</div><div><b>3. Veliki gumb: Nova Explosion</b><p>Kad veliki krug dolje desno zasvijetli i napiše <b>Dodirni!</b>, pritisni ga za ogromnu zvjezdanu eksploziju!</p></div></div>
    <div class="guide-row"><div class="g-ic">${ui('map', 30)}</div><div><b>4. Što znače strelice na rubu?</b><p>Kad je cilj izvan ekrana, prati obojenu strelicu:</p><div class="legend"><span class="leg" style="color:#ffe08a"><u></u>Cilj poglavlja</span><span class="leg" style="color:#ffd873"><u></u>Škrinja s blagom</span><span class="leg" style="color:#7fe4ff"><u></u>Tajni dnevnik</span><span class="leg" style="color:#ff7a9a"><u></u>Veliki šef</span></div></div></div>
    <div class="guide-row"><div class="g-ic">${ui('book', 30)}</div><div><b>5. Priča i Karta neba</b><p>U priči dodirni ekran za sljedeću rečenicu. Između poglavlja otvori <b>Kartu neba</b> i potroši zvijezde da Nova zauvijek postane jača!</p></div></div>
  </div>
  <div class="panel"><b>Težina (preporuka za mlađe: Lagana)</b><div class="seg">${['Lagana', 'Normalna', 'Teška'].map((t, i) => `<button data-d="${i}" class="${save.diff === i ? 'sel' : ''}">${t}</button>`).join('')}</div><button class="btn small tHint"></button></div>`, back);
  labels();
  $('info').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { save.diff = +b.dataset.d; store(); helpPage(back); });
}
$('bHelp').onclick = $('tipBar').onclick = () => go(() => helpPage());

$('bChap').onclick = () => go(() => { page('Poglavlja', CHAPTERS.map((c, i) => { const on = i < save.points.length; return `<button class="chap" data-c="${i}" style="background-image:url(bg-${c.theme}.jpg)" ${on ? '' : 'disabled'}>${on ? `<span class="crs">${crowns(save.crowns[i] || 0)}</span>` : ui('lock', 26)}<b>${i + 1}. ${on ? c.title : 'Još zaključano'}</b>${on ? `<small>Niz za treću krunu: ${c.combo} sjena</small>` : ''}</button>`; }).join('')); $('info').querySelectorAll('[data-c]').forEach(b => b.onclick = () => go(() => chapter(+b.dataset.c))); });

function skyPage(sel) {
  if (sel === undefined) sel = [0, 1, 2, 3].find(c => nextSky(c) !== undefined) ?? 0; const n = nextSky(sel), C = SKY[sel], cost = SKYCOST[n];
  page('Karta neba', `<p>Vraćeno zvijezda na nebo: <b>${lit()} od 20</b>. Svaka te zauvijek čini jačom.</p><div class="skyg">${SKY.map((S, c) => { const k = nextSky(c); return `<button class="con ${c === sel ? 'sel' : ''}" data-s="${c}"><svg viewBox="0 0 100 96">${S.p.slice(1).map((p, i) => `<path d="M${S.p[i]}L${p}" stroke="${sky(c, i + 1) ? S.c : '#5a4aa0'}" stroke-width="${sky(c, i + 1) ? 2 : 1}" ${sky(c, i + 1) ? '' : 'stroke-dasharray="3 3"'}/>`).join('')}${S.p.map(([x, y], i) => { const on = sky(c, i), r = i === 4 ? 9 : 6.5; return `${on ? `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="${S.c}" opacity=".25"/>` : ''}<path class="${i === k ? 'nx' : ''}" transform="translate(${x} ${y}) scale(${r / 10})" d="M0-10L2.9-3.9 9.5-3.1 4.7 1.5 5.9 8.1 0 4.9-5.9 8.1-4.7 1.5-9.5-3.1-2.9-3.9z" fill="${on ? '#fff' : i === k ? S.c : '#2a1c78'}" stroke="${on ? S.c : '#8a7ae0'}" stroke-width="2"/>`; }).join('')}</svg><b>${S.n}</b><small>${S.d}</small></button>`; }).join('')}</div><div class="panel sticky">${n === undefined ? `<b>${C.n} sjaji punim sjajem!</b>` : `<b>${C.n}, zvijezda ${n + 1} od 5</b><p>${C.s[n]}</p><button id="bLight" class="btn main" ${coins() >= cost ? '' : 'disabled'}>Upali za ${cost} ★</button>${coins() >= cost ? '' : '<p style="font-size:15px;color:var(--lilac)">Zvijezde skupljaš u borbi.</p>'}`}</div>`);
  $('info').querySelectorAll('[data-s]').forEach(b => b.onclick = () => skyPage(+b.dataset.s)); if ($('bLight')) $('bLight').onclick = () => { save.stars -= cost; save.sky[sel * 5 + n] = 1; store(); sfx('page'); skyPage(sel); cheer(); };
}
$('bSky').onclick = () => go(() => skyPage());

function nightPage() {
  const li = save.ends.includes('zvijezde'), D = DAILY[dayIdx()], done = save.day === today(); page('Beskrajna noć', `<div class="heroes"><button class="hero ${save.hero === 'nova' ? 'sel' : ''}" data-h="nova"><img src="${girl('nova-sure')}" alt=""><span>Nova<small>Zvjezdana čarolija</small></span></button><button class="hero li ${save.hero === 'lira' ? 'sel' : ''}" data-h="lira" ${li ? '' : 'disabled'}><img src="${girl('lira-smile')}" alt=""><span>${li ? 'Lira' : '???'}<small>${li ? 'Mjesečev bumerang' : 'Otkrij pravi kraj'}</small></span></button></div><div class="panel"><b>Beskrajna noć</b><p>Sjaji što dulje možeš. Šefovi dolaze jedan za drugim.</p><p class="coins" style="color:#fff">Rekord: ${mmss(save.best)}</p><button id="bGoN" class="btn main">Kreni u noć</button></div><div class="panel"><b>Izazov dana: ${D.n}</b><p>${D.d}</p><p style="color:var(--gold)">${done ? 'Danas završeno! Sutra stiže novi izazov.' : 'Izdrži 3 minute i osvoji 150 zvijezda.'}</p><button id="bGoD" class="btn">Igraj izazov</button></div>`);
  $('info').querySelectorAll('[data-h]').forEach(b => b.onclick = () => { save.hero = b.dataset.h; store(); nightPage(); }); $('bGoN').onclick = () => { wake(); go(() => begin({ endless: true })); }; $('bGoD').onclick = () => { wake(); go(() => begin({ endless: true, mod: dayIdx() })); };
}
$('bNight').onclick = () => go(nightPage);

let capeRig = makeRig(); function capePage() {
  page('Plaštevi', `<canvas id="capeCv" width="480" height="500"></canvas><div class="capes">${Object.keys(CAPES).map(k => { const c = CAPES[k], own = save.capes.includes(k), sel = save.cape === k, s = k === 'srebrna' && !known(); return `<button class="cape ${sel ? 'sel' : ''}" data-k="${k}" ${own || (c.cost > 0 && coins() >= c.cost) ? '' : 'disabled'}><i style="background:linear-gradient(135deg,${c.a},${c.b})"></i><span>${s ? 'Srebrna tajna' : c.name}</span><small>${sel ? 'nosiš' : own ? 'odaberi' : c.cost < 0 ? 'pravi kraj' : c.cost + ' ★'}</small></button>`; }).join('')}</div>`);
  $('info').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (!save.capes.includes(k)) { save.stars -= CAPES[k].cost; save.capes.push(k); sfx('level'); } save.cape = k; store(); capePage(); });
}
$('bCape').onclick = () => go(() => { capeRig = makeRig(); capePage(); });

$('bDiary').onclick = () => go(() => { const b = bond(); page(`${known() ? 'Lirin' : 'Tajni'} dnevnik`, `<div class="panel"><b>${known() ? 'Veza s Lirom' : 'Veza s nepoznatom prijateljicom'}</b><div class="meter" role="img" aria-label="Veza ${b} od 13"><i style="width:${b / 13 * 100}%"></i><u style="left:${NEED / 13 * 100}%"></u></div><p>${b >= NEED ? 'Dovoljno znaš. Kad dođe trenutak, pruži joj ruku.' : 'Iskreni odgovori i krhotine sjećanja jačaju vezu. Zlatna crta skriva pravi kraj.'}</p></div>${DIARY.map((d, i) => save.pages.includes(i) ? `<p class="pg">${d}</p>` : `<p class="pg no">Krhotina iz poglavlja „${CHAPTERS[i >> 1].title}“</p>`).join('')}<h2>Krajevi</h2>${Object.keys(ENDINGS).map(k => `<p class="pg ${save.ends.includes(k) ? '' : 'no'}">${save.ends.includes(k) ? ENDINGS[k].title : 'Još neotkriven kraj'}</p>`).join('')}`); });
$('bAch').onclick = () => go(() => page('Postignuća', ACHV.map(([id, n, d, m, f]) => { const v = Math.max(0, Math.min(m, f(save) || 0)), ok = save.ach.includes(id); return `<div class="ach ${ok ? 'done' : ''}">${CROWN.replace('class="cr"', `class="cr${ok ? ' got' : ''}"`)}<b>${n}</b><span>${ok ? 'Osvojeno' : '+50 ★'}</span><small>${d}</small>${ok ? '' : `<div class="meter"><i style="width:${v / m * 100}%"></i></div>`}</div>`; }).join('')));
function cheer() { const L = ACHV.filter(([id, , , m, f]) => !save.ach.includes(id) && (f(save) || 0) >= m); if (!L.length) return; for (const a of L) { save.ach.push(a[0]); save.stars += 50; } store(); if (state === 'menu') menu(); const t = document.createElement('div'); t.className = 'achv'; t.style.cssText = 'position:fixed;z-index:8;pointer-events:none;left:50%;top:14px;transform:translateX(-50%);width:min(360px,92vw);padding:12px 16px;border-radius:18px;background:linear-gradient(#ffe89a,#ffb84a);color:#4a1a04;font-weight:900;text-align:center;box-shadow:0 10px 30px #0009;animation:inn .4s'; t.textContent = `Postignuće: ${L.map(a => a[1]).join(', ')}  (+${L.length * 50} ★)`; document.body.append(t); setTimeout(() => t.remove(), 3400); }
$('bSet').onclick = () => go(setPage); function setPage() {
  const inst = installMode() ? `<div class="panel"><b>Aplikacija na uređaju</b><p>Dodaj Princess Novu na početni zaslon za igru preko cijelog zaslona i bez interneta.</p><button id="bInstallSet" class="btn install">${ui('install', 20)}<span>Instaliraj aplikaciju</span></button></div>` : '';
  page('Postavke', `<div class="panel"><b>Težina</b><div class="seg">${['Lagana', 'Normalna', 'Teška'].map((t, i) => `<button data-d="${i}" class="${save.diff === i ? 'sel' : ''}">${t}</button>`).join('')}</div></div><div class="panel"><b>Zvuk i savjeti</b><div class="two"><button class="btn tMus"></button><button class="btn tSfx"></button></div><button class="btn small tHint"></button><button id="bSetHelp" class="btn small">Kako se igra?</button></div>${inst}<div class="panel"><b>Nova priča ispočetka</b><p>Krune, zvijezde, plaštevi i krajevi ostaju. Dnevnik i odgovori kreću od nule.</p><button id="bNew" class="btn">Kreni ispočetka</button></div><div class="panel"><b>Upravljanje</b><p>Mobitel: povuci prstom bilo gdje.<br>Računalo: strelice ili WASD, razmaknica za Nova Explosion, Shift za teleportaciju.</p></div>`); labels();
  $('info').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { save.diff = +b.dataset.d; store(); setPage(); }); let sure = 0; $('bNew').onclick = () => { if (!sure++) { $('bNew').textContent = 'Sigurno? Dodirni još jednom'; return; } save.points = [fresh()]; save.v = []; save.pages = []; save.at = 0; store(); go(() => chapter(0)); }; if ($('bInstallSet')) $('bInstallSet').onclick = doInstall; if ($('bSetHelp')) $('bSetHelp').onclick = () => go(() => helpPage(setPage));
}

// ---------- PWA install & offline service worker ----------
const canWebApp = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
let installEvt = null, appInstalled = false;
const isStandalone = () => Boolean(window.matchMedia?.('(display-mode: standalone)').matches || window.matchMedia?.('(display-mode: fullscreen)').matches || navigator.standalone);
function manualInstallPlatform() {
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/i.test(ua) || (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  if (/Macintosh/i.test(ua) && /Safari\//i.test(ua) && !/Chrome\/|CriOS|Edg|OPR|Firefox|FxiOS|Chromium|Brave/i.test(ua)) {
    const m = /Version\/(\d+)/i.exec(ua); if (m && +m[1] >= 17) return 'mac';
  }
  return null;
}
const installMode = () => !canWebApp || appInstalled || isStandalone() ? null : installEvt ? 'prompt' : manualInstallPlatform();
function syncInstall() {
  const m = installMode(), b = $('bInstall');
  if (b) { b.hidden = !m; if (m && !b.firstChild) b.innerHTML = ui('install', 20) + '<span>Instaliraj aplikaciju</span>'; }
  const s = $('bInstallSet'); if (s) s.closest('.panel').hidden = !m;
}
function closeInstallModal() { const m = $('install'); if (m) { m.hidden = true; m.innerHTML = ''; } }
function showInstallModal(platform) {
  const steps = platform === 'ios'
    ? [`Dodirni gumb <b>Dijeli</b> <span class="ic-s" aria-hidden="true">${ui('share', 18)}</span> u traci preglednika.`, 'Odaberi <b>„Dodaj na početni zaslon“</b> i potvrdi.']
    : platform === 'mac'
      ? ['U Safariju odaberi <b>Datoteka → Dodaj u Dock…</b> (ili klikni <b>Dijeli</b>).', 'Potvrdi <b>Dodaj</b> za pokretanje igre izravno s Docka.']
      : ['Dodirni izbornik preglednika <b>(⋮)</b> u gornjem kutu.', 'Odaberi <b>„Instaliraj aplikaciju“</b> ili <b>„Dodaj na početni zaslon“</b>.'];
  const m = $('install');
  m.innerHTML = `<div class="panel"><h2 id="instTitle">Instaliraj Princess Novu</h2><ol class="steps">${steps.map((s, i) => `<li><i>${i + 1}</i><span>${s}</span></li>`).join('')}</ol><p class="note">Otvara se preko cijelog zaslona kao prava aplikacija i radi i bez interneta.</p><button id="bInstClose" class="btn main">Zatvori</button></div>`;
  m.hidden = false; m.onclick = e => { if (e.target === m) closeInstallModal(); }; $('bInstClose').onclick = closeInstallModal; $('bInstClose').focus();
}
async function doInstall() {
  const evt = installEvt;
  if (evt) {
    installEvt = null; syncInstall();
    try {
      await evt.prompt(); const c = await evt.userChoice;
      if (c?.outcome === 'accepted') { appInstalled = true; navigator.storage?.persist?.().catch(() => { }); }
    } catch (_) { }
    syncInstall(); return;
  }
  const p = manualInstallPlatform(); if (p) showInstallModal(p);
}
if ($('bInstall')) $('bInstall').onclick = doInstall;
addEventListener('beforeinstallprompt', e => { if (typeof e.prompt !== 'function') return; e.preventDefault(); installEvt = e; syncInstall(); });
addEventListener('appinstalled', () => { appInstalled = true; installEvt = null; navigator.storage?.persist?.().catch(() => { }); closeInstallModal(); syncInstall(); });
window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change', syncInstall);
syncInstall();

// ---------- Controls ----------
cv.addEventListener('pointerdown', e => { wake(); if (state !== 'play' || input.id !== null) return; input.id = e.pointerId; input.ox = e.clientX; input.oy = e.clientY; input.x = input.y = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) { } });
cv.addEventListener('pointermove', e => { if (e.pointerId !== input.id) return; let x = e.clientX - input.ox, y = e.clientY - input.oy; const d = Math.hypot(x, y); if (d > 46) { input.ox += x * (1 - 46 / d); input.oy += y * (1 - 46 / d); x *= 46 / d; y *= 46 / d; } const k = Math.min(1, d / 26) / (Math.min(d, 46) || 1); input.x = x * k; input.y = y * k; });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (e.pointerId === input.id) still(); });
$('bBoom').addEventListener('pointerdown', e => { e.preventDefault(); boom(); }); $('bTele').addEventListener('pointerdown', e => { e.preventDefault(); teleport(); });
const MAP = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
addEventListener('keydown', e => { wake(); if (e.key === 'Escape' && $('install') && !$('install').hidden) { e.preventDefault(); closeInstallModal(); return; } const k = MAP[e.key], ok = e.key === 'Enter' || e.key === ' '; if (k) { input.keys[k] = 1; if (state === 'play') e.preventDefault(); } if (state === 'story' && ok && !scene.asking && !e.repeat) { e.preventDefault(); advance(); } else if (state === 'story' && scene.asking && '12'.includes(e.key)) $('opts').children[+e.key - 1]?.click(); else if (state === 'play') { if (e.key === ' ') { e.preventDefault(); boom(); } if (e.key === 'Shift') teleport(); if (e.key === 'Escape' || e.key === 'p') pause(); } else if (state === 'pause' && e.key === 'Escape') $('bRes').click(); else if (state === 'level' && '1234'.includes(e.key)) $('cards').children[+e.key - 1]?.click(); else if (state === 'chest' && ok && !e.repeat) { e.preventDefault(); $('bLoot').click(); } });
addEventListener('keyup', e => { const k = MAP[e.key]; if (k) input.keys[k] = 0; }); addEventListener('blur', () => { input.keys = {}; }); addEventListener('pointerdown', wake, true); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', size);
$('bBoom').innerHTML = icon('boom', 76) + '<small class="powtag">Nova</small>'; $('bTele').innerHTML = icon('teleport', 54) + '<small class="powtag">Skok</small>';

// ---------- Main loop ----------
let prev = 0; function frame(ms) {
  requestAnimationFrame(frame); const now = ms / 1000, dt = Math.min(.034, Math.max(0, now - prev)); prev = now; if (state === 'play') { step(dt * G.ts); if (G) hud(); } if (G && ['play', 'level', 'chest', 'pause', 'over'].includes(state)) draw(now);
  if (scene.on && state === 'story') drawFx($('fx'), now, dt, scene.theme); else if (state === 'menu' && $('title').classList.contains('on')) drawFx($('tfx'), now, dt, 'akademija');
  const q = $('capeCv'); if (q && state === 'menu') { const x = q.getContext('2d'), s = 6.7, hx = 480 / 2 / s + Math.sin(now * .9) * 6, run = Math.abs(Math.cos(now * .9)) > .35; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 480, 500); x.drawImage(glow('#b07aff'), 0, 40, 480, 460); x.setTransform(s, 0, 0, s, 0, 0); moveRig(capeRig, hx, 64.5, dt, now); drawHero(x, 'nova', capeRig, hx, 64.5, now, run, Math.cos(now * .9) < 0 ? -1 : 1, save.cape, 0); }
}
size(); const boot = d => { load(d); save.points.length = Math.min(5, save.points.length); while (save.crowns.length < 5) save.crowns.push(0); if (save.points.length > 1) save.points.slice(1).forEach((_, i) => save.crowns[i] ||= 1); menu(); };
window.claude?.hot?.snapshot?.(() => save); if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data); requestAnimationFrame(frame);
// fetch the art quietly so that scenes appear at once, and register PWA service worker
addEventListener('load', () => {
  if (canWebApp && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => { });
  for (const n of ['bg-akademija.jpg', 'gr-akademija.jpg', ...['smile', 'sad', 'shock', 'sure', 'joy', 'mad', 'blink', 'talk'].map(m => `nova-${m}.webp`), 'umbra-mad.webp', 'umbra-sad.webp', 'umbra-blink.webp', 'umbra-talk.webp', ...['suma', 'grad', 'palaca', 'eklipsa'].flatMap(t => [`bg-${t}.jpg`, `gr-${t}.jpg`]), 'odraz-smile.webp', 'odraz-blink.webp', 'odraz-talk.webp', 'lira-smile.webp', 'lira-joy.webp', 'lira-sad.webp', 'lira-blink.webp', 'lira-talk.webp', 'bg-zora.jpg']) img(n);
});
