// Sound: effects, and music that changes with the place and grows with the danger. No sound files needed.
let AC, sfxBus, musBus, wet, noiseBuf;
let tune = null, nextNote = 0, stepN = 0; // tune: {k: place, lv: 0 story, 1 battle, 2 boss}

function wake() {
  if (!save.sound && !save.music) return;
  if (!AC) try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); const comp = AC.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(AC.destination);
    sfxBus = AC.createGain(); sfxBus.connect(comp); musBus = AC.createGain(); musBus.connect(comp);
    const n = AC.sampleRate * 2.2 | 0, ir = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6; }
    wet = AC.createConvolver(); wet.buffer = ir; const wg = AC.createGain(); wg.gain.value = .22; wet.connect(wg); wg.connect(musBus);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; volumes();
  } catch (e) { AC = null; return; }
  if (AC.state === 'suspended') AC.resume().catch(() => { });
}
function volumes() { if (!AC) return; sfxBus.gain.value = save.sound ? .55 : 0; musBus.gain.value = save.music ? .5 : 0; }
const live = () => AC && AC.state === 'running';

function tone(f, len, type = 'sine', vol = .15, to = f, at = 0, out = sfxBus, att = .008) {
  if (!live()) return; const o = AC.createOscillator(), g = AC.createGain(), t = at || AC.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .03); return g;
}
function hiss(len, vol, freq, type = 'highpass', at = 0, out = sfxBus, q = .8) {
  if (!live()) return; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = at || AC.currentTime; s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + len);
}
const lastSfx = {}; let gemPitch = 0;
function sfx(n) {
  if (!save.sound || !live()) return; const now = performance.now(); if (now - (lastSfx[n] || 0) < 55) return; const gap = now - (lastSfx[n] || 0); lastSfx[n] = now; const T = AC.currentTime;
  if (n === 'gem') { gemPitch = gap < 400 ? Math.min(14, gemPitch + 1) : 0; const f = 880 * 2 ** ([0, 2, 4, 7, 9][gemPitch % 5] / 12 + (gemPitch / 5 | 0)); tone(f, .16, 'sine', .07); tone(f * 2, .1, 'sine', .03); return; }
  ({
    shot: () => tone(1000, .1, 'triangle', .03, 1800), hit: () => hiss(.05, .05, 1800, 'bandpass'), crit: () => { tone(1500, .1, 'square', .025, 500); hiss(.07, .08, 2600, 'bandpass'); }, kill: () => { tone(480, .14, 'triangle', .06, 140); hiss(.09, .05, 900, 'bandpass'); },
    hurt: () => { tone(230, .28, 'sawtooth', .12, 60); hiss(.2, .16, 500, 'lowpass'); }, level: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .4, 'triangle', .11, f, T + i * .065)), shield: () => { tone(1100, .4, 'sine', .14, 300); hiss(.25, .1, 3000); },
    tele: () => { tone(280, .3, 'sine', .15, 1900); hiss(.25, .06, 2500, 'bandpass'); }, boom: () => { tone(120, 1.2, 'sawtooth', .22, 26); tone(60, 1.4, 'sine', .4, 24); hiss(.9, .35, 700, 'lowpass'); [784, 1047, 1319, 1568].forEach((f, i) => tone(f, .9, 'sine', .07, f, T + .05 + i * .05)); },
    page: () => [880, 1175, 1568, 2093].forEach((f, i) => tone(f, .7, 'sine', .08, f, T + i * .11)), talk: () => tone(420 + Math.random() * 90, .045, 'triangle', .03, 520), low: () => tone(210 + Math.random() * 40, .05, 'triangle', .045, 190), high: () => tone(900 + Math.random() * 200, .04, 'triangle', .025, 1200),
    warn: () => { tone(170, .5, 'square', .05, 110); tone(174, .5, 'sawtooth', .04, 112); }, tap: () => { tone(620, .06, 'triangle', .08, 900); }, chest: () => { hiss(.3, .12, 1500, 'bandpass'); [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .5, 'triangle', .1, f, T + .12 + i * .08)); },
    fall: () => { tone(2400, 1, 'sine', .1, 180); hiss(1, .08, 3000); }, crash: () => { hiss(.8, .3, 4200); [2100, 2800, 3500, 1700].forEach((f, i) => tone(f, .35, 'triangle', .05, f * .8, T + i * .04)); }, out: () => tone(1800, .5, 'sine', .06, 220), wind: () => hiss(1.6, .07, 600, 'bandpass'), combo: () => [659, 880, 1109].forEach((f, i) => tone(f, .22, 'square', .025, f, T + i * .05))
  }[n] || (() => { }))();
}

// ---------- Music ----------
// Chords are semitones above the root, one per bar. The same little tune returns in every place: it is Nova and Lira's.
const TUNES = {
  akademija: { r: 220, bpm: 92, ch: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], lead: 'sine' }, suma: { r: 196, bpm: 84, ch: [[0, 3, 7], [-5, 0, 3], [-4, 0, 3], [-2, 2, 7]], lead: 'triangle' }, grad: { r: 174.6, bpm: 98, ch: [[0, 3, 10], [-2, 2, 5], [-4, 0, 7], [-5, -1, 2]], lead: 'triangle' },
  palaca: { r: 233, bpm: 94, ch: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], lead: 'sine' }, eklipsa: { r: 164.8, bpm: 104, ch: [[0, 3, 7], [1, 5, 8], [-4, 0, 3], [-5, -1, 2]], lead: 'sawtooth' }, zora: { r: 196, bpm: 80, ch: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [-5, -1, 7]], lead: 'sine' }
};
const MOTIF = [7, , , , 12, , 10, , 7, , , , 3, , 5, , 7, , , , , , 3, , 0, , , , , , , , 7, , , , 12, , 14, , 15, , 14, , 10, , 12, , 10, , , , , , 7, , 7, , , , , , , ,];
const major = k => k === 'palaca' || k === 'zora';
setInterval(() => {
  if (!live() || !tune || !save.music) return; const U = TUNES[tune.k] || TUNES.akademija, L = tune.lv || 0, d = 60 / (U.bpm * (L ? L > 1 ? 1.3 : 1.18 : 1)) / 4; if (nextNote < AC.currentTime) nextNote = AC.currentTime + .06;
  while (nextNote < AC.currentTime + .28) {
    const i = stepN % 64, bar = i >> 4, s = i & 15, C = U.ch[bar], f = n => U.r * 2 ** (n / 12), t = nextNote, turn = (stepN >> 6) % 4;
    if (s === 0) { for (const n of C) for (const q of [-5, 5]) { const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f(n); o.detune.value = q; lp.type = 'lowpass'; lp.frequency.setValueAtTime(420, t); lp.frequency.linearRampToValueAtTime(L ? 1300 : 900, t + d * 8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + d * 4); g.gain.linearRampToValueAtTime(.0001, t + d * 17); o.connect(lp); lp.connect(g); g.connect(musBus); g.connect(wet); o.start(t); o.stop(t + d * 17.2); } }
    if (L ? [0, 3, 6, 8, 11, 14].includes(s) : s % 8 === 0) tone(f(C[0]) / 2, d * (L ? 2.2 : 7), 'triangle', L ? .15 : .12, f(C[0]) / 2, t, musBus);
    if (L || s % 2 === 0) { const n = C[[0, 1, 2, 1, 2, 0, 1, 2][(L ? s : s >> 1) % 8]] + 12 + (s % 8 > 5 ? 12 : 0); const g = tone(f(n), d * 2.4, 'triangle', L ? .028 : .034, f(n), t, musBus); if (g) g.connect(wet); }
    if (turn % 2 === (L ? 1 : 0) || tune.k === 'zora') { let m = MOTIF[i]; if (m !== undefined) { if (major(tune.k)) m = { 3: 4, 10: 9, 15: 16 }[m] ?? m; const n = f(m + 12); const g = tone(n, d * 7, U.lead === 'sawtooth' ? 'triangle' : U.lead, .06, n, t, musBus, .02); if (g) g.connect(wet); tone(n * 2, d * 3, 'sine', .016, n * 2, t, musBus); } }
    if (L) {
      if (s === 0 || s === 8 || (L > 1 && (s === 6 || s === 14))) tone(140, .16, 'sine', .3, 40, t, musBus, .002); if (s === 4 || s === 12) { hiss(.13, .1, 1900, 'bandpass', t, musBus); tone(210, .09, 'triangle', .07, 130, t, musBus); }
      if (s % 2 === 0 || L > 1) hiss(s % 4 === 2 ? .07 : .03, s % 4 === 2 ? .045 : .026, 7500, 'highpass', t, musBus); if (L > 1 && bar === 3 && s > 11) tone(200 - (s - 12) * 26, .12, 'sine', .22, 70, t, musBus, .002);
    }
    stepN++; nextNote += d;
  }
}, 80);
