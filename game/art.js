// Drawing: the heroes with moving hair and capes, shadows, bosses, props, story characters, icons.

const TAU = Math.PI * 2;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const IMG = {}; const img = n => { if (!IMG[n]) { IMG[n] = new Image(); IMG[n].src = n; } return IMG[n]; };

function star(c, x, y, r, inner = .45, rot = 0, n = 5) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot - Math.PI / 2 + i * Math.PI / n, k = i % 2 ? r * inner : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); }
  c.closePath();
}
function ell(c, x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
const lg = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k)); return g; };

const CAPES = {
  ljubicasta: { name: 'Galaktički', cost: 0, a: '#b04bff', b: '#4a14b8', t: '#f0b8ff' },
  ruzicasta: { name: 'Ružičasta zora', cost: 150, a: '#ff7ac8', b: '#a81f7c', t: '#ffd4ee' },
  plava: { name: 'Ponoćno plavi', cost: 350, a: '#5a98ff', b: '#1a2a9c', t: '#c0e0ff' },
  zlatna: { name: 'Kraljevski zlatni', cost: 700, a: '#ffd76a', b: '#b06a12', t: '#fff4c8' },
  vatra: { name: 'Plašt eklipse', cost: 1200, a: '#ff7a5a', b: '#6a0f4a', t: '#ffe0a0' },
  srebrna: { name: 'Lirin srebrni', cost: -1, a: '#eef2ff', b: '#7a86c4', t: '#ffffff' }
};
const LOOK = {
  nova: { hair: '#6b2a25', hl: '#b5604e', hd: '#3a1016', st: '#c46bff', skin: '#f0a680', sd: '#d07f62', d1: '#2a0f4a', d2: '#0e0420', tr: '#d06bff', ey: '#9a45ff', br: '#2b0d10', crown: 1 },
  lira: { hair: '#aebae6', hl: '#f6f8ff', hd: '#5a66a4', st: '#57b4ff', skin: '#fad2be', sd: '#e2a698', d1: '#3a48a0', d2: '#12143e', tr: '#b8ccff', ey: '#3f8dff', br: '#5a66a4', crown: 0 },
  odraz: { hair: '#4a5ac0', hl: '#b8c8ff', hd: '#1c2468', st: '#e8f0ff', skin: '#c4d4ff', sd: '#8ea4ee', d1: '#1c2468', d2: '#080c34', tr: '#dfe8ff', ey: '#ff4f86', br: '#1c2468', crown: 1 }
};

// ---------- Cloth and hair: small chains that trail behind the hero ----------
const chain = n => Array.from({ length: n }, () => ({ x: 0, y: 0, u: 0, v: 0 }));
const makeRig = () => ({ new: 1, cape: chain(6), a: chain(6), b: chain(6) });
function swing(ch, x, y, len, dt, t, gx, gy, w) {
  ch[0].x = x; ch[0].y = y; const k = Math.min(1, dt * 60);
  for (let i = 1; i < ch.length; i++) {
    const p = ch[i], q = ch[i - 1], vx = (p.x - p.u) * .86, vy = (p.y - p.v) * .86; p.u = p.x; p.v = p.y;
    p.x += vx + (gx + Math.sin(t * 2.6 + i * .8 + w) * .09 * i) * k; p.y += vy + gy * k; const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d > len) { p.x = q.x + dx / d * len; p.y = q.y + dy / d * len; }
  }
}
function moveRig(r, x, y, dt, t) { // x, y: feet
  if (r.new) { r.new = 0; for (const c of [r.cape, r.a, r.b]) c.forEach((p, i) => { p.x = p.u = x; p.y = p.v = y - 26 + i * 5; }); }
  swing(r.cape, x, y - 25, 6.2, dt, t, 0, .42, 0); swing(r.a, x - 10.5, y - 37, 4.8, dt, t, -.07, .34, 1); swing(r.b, x + 10.5, y - 37, 4.8, dt, t, .07, .34, 2);
}
function ribbon(c, ch, w0, w1, fill) {
  const L = [], R = []; ch.forEach((p, i) => { const q = ch[Math.min(ch.length - 1, i + 1)], o = ch[Math.max(0, i - 1)], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * i / (ch.length - 1); L.push([p.x - dy / d * w, p.y + dx / d * w]); R.push([p.x + dy / d * w, p.y - dx / d * w]); });
  c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i < L.length; i++) c.lineTo(...L[i]); const a = L.at(-1), b = R.at(-1), e = ch.at(-1), f = ch.at(-2); c.quadraticCurveTo(e.x + (e.x - f.x) * .6, e.y + (e.y - f.y) * .6, ...b); for (let i = R.length - 1; i >= 0; i--) c.lineTo(...R[i]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } return [L, R];
}
// feet at x, y in the current coordinates; the rig must have been moved to the same place
function drawHero(c, who, r, x, y, t, moving, face, capeKey, wings) {
  const K = LOOK[who], cape = who === 'odraz' ? { a: '#8ea4ff', b: '#1c1f6e', t: '#e8f0ff' } : who === 'lira' && capeKey !== 'srebrna' && capeKey === 'ljubicasta' ? { a: '#5a6ad8', b: '#181c5c', t: '#dfe8ff' } : CAPES[capeKey] || CAPES.ljubicasta;
  const s = Math.sin(t * (moving ? 12 : 2.6)), bob = moving ? Math.abs(s) * 2 : s * .5; c.lineCap = c.lineJoin = 'round';
  ell(c, x, y, 13, 4, 'rgba(6,0,24,.5)');
  // cape
  c.save(); c.translate(0, -bob); const p = r.cape, end = p.at(-1), ink = '#12051f';
  let [L, R] = ribbon(c, p, 6, 15); c.strokeStyle = ink; c.lineWidth = 2.6; c.stroke(); c.fillStyle = lg(c, x, y - 26, end.x, end.y + 1, cape.b, cape.a); c.fill();
  c.strokeStyle = cape.t; c.lineWidth = 1.1; c.beginPath(); c.moveTo(...L.at(-1)); c.quadraticCurveTo(end.x + (end.x - p.at(-2).x) * .6, end.y + (end.y - p.at(-2).y) * .6, ...R.at(-1)); c.stroke();
  c.strokeStyle = 'rgba(20,0,60,.35)'; c.lineWidth = 1.4; for (const k of [.3, .68]) { c.beginPath(); L.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0] + (R[i][0] - q[0]) * k, q[1] + (R[i][1] - q[1]) * k)); c.stroke(); }
  c.fillStyle = cape.t; for (let i = 0; i < 9; i++) { const j = 1 + i % 5, k = hash(i, 3), tw = .4 + .6 * Math.abs(Math.sin(t * 2 + i)); c.globalAlpha = tw; c.fillRect(L[j][0] + (R[j][0] - L[j][0]) * k, L[j][1] + (R[j][1] - L[j][1]) * k, 1.1, 1.1); } c.globalAlpha = 1;
  if (wings) { const f = Math.sin(t * 9) * .16; for (const q of [-1, 1]) { c.save(); c.translate(x + q * 5, y - 24); c.rotate(q * (f - .2)); c.fillStyle = lg(c, 0, 0, q * 25, -12, '#ffb8f0', '#ffffff'); c.globalAlpha = .92; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(q * 8, -18, q * 25, -19, q * 28, -8); c.bezierCurveTo(q * 22, -6, q * 22, -3, q * 23, 1); c.bezierCurveTo(q * 17, 0, q * 14, 5, q * 14, 8); c.bezierCurveTo(q * 7, 7, q * 3, 4, 0, 0); c.fill(); c.strokeStyle = '#ff9ae8'; c.lineWidth = .8; c.beginPath(); c.moveTo(q * 5, -3); c.quadraticCurveTo(q * 13, -10, q * 22, -8); c.moveTo(q * 5, -1); c.quadraticCurveTo(q * 12, -4, q * 18, -1); c.stroke(); c.restore(); } }
  // hair locks
  for (const q of [r.a, r.b]) { ribbon(c, q, 5.4, 1.6); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); ell(c, q[0].x, q[0].y, 6, 6, ink); c.fillStyle = lg(c, q[0].x, q[0].y, q.at(-1).x, q.at(-1).y, K.hair, K.hl); c.fill(); ell(c, q[0].x, q[0].y, 5, 5, K.hair); c.strokeStyle = K.st; c.lineWidth = 1.7; c.beginPath(); q.forEach((o, i) => c[i ? 'lineTo' : 'moveTo'](o.x, o.y)); c.stroke(); }
  c.translate(x, y); c.scale(face, 1);
  // back of the hair
  c.fillStyle = K.hd; c.beginPath(); c.moveTo(0, -48); c.bezierCurveTo(16, -48, 17, -34, 14, -24); c.quadraticCurveTo(0, -18, -14, -24); c.bezierCurveTo(-17, -34, -16, -48, 0, -48); c.fill(); c.strokeStyle = ink; c.lineWidth = 1.2; c.stroke();
  // legs
  const st = moving ? s : 0;
  for (const [q, d] of [[-3.3, st], [3.3, -st]]) {
    const fx = q + d * 4.6, fy = -Math.max(0, d) * 3.2, kx = q + d * 2.6; c.strokeStyle = ink; c.lineWidth = 5; c.beginPath(); c.moveTo(q, -13); c.lineTo(kx, -7.5); c.lineTo(fx, fy - 1.6); c.stroke();
    c.strokeStyle = K.skin; c.lineWidth = 3; c.beginPath(); c.moveTo(q, -13); c.lineTo(kx, -8); c.stroke(); c.strokeStyle = K.d1; c.lineWidth = 3.6; c.beginPath(); c.moveTo(kx, -7); c.lineTo(fx, fy - 1.8); c.stroke(); c.strokeStyle = K.tr; c.lineWidth = 1.2; c.beginPath(); c.moveTo(kx - 1.7, -7.6); c.lineTo(kx + 1.7, -7.6); c.stroke();
  }
  // dress
  c.beginPath(); c.moveTo(-4.6, -26); c.lineTo(4.6, -26); c.lineTo(3.7, -19); c.quadraticCurveTo(8, -15, 10.5 + st * 1.2, -11.5); c.quadraticCurveTo(5, -8.6, 0, -9.8); c.quadraticCurveTo(-5, -8.6, -10.5 + st * 1.2, -11.5); c.quadraticCurveTo(-8, -15, -3.7, -19); c.closePath(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); c.fillStyle = lg(c, 0, -26, 0, -9, K.d2, K.d1); c.fill();
  c.strokeStyle = K.tr; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10.5 + st * 1.2, -11.6); c.quadraticCurveTo(-5, -8.8, 0, -10); c.quadraticCurveTo(5, -8.8, 10.5 + st * 1.2, -11.6); c.stroke(); c.lineWidth = .8; c.beginPath(); c.moveTo(-1.6, -18.6); c.lineTo(-5, -10.4); c.moveTo(1.6, -18.6); c.lineTo(5, -10.4); c.stroke();
  c.fillStyle = '#f4e0ff'; c.fillRect(-4, -19.9, 8, 1.7); star(c, 0, -19, 2.4, .5, 0, 4); c.fillStyle = K.tr; c.fill(); star(c, 0, -22.8, 2); c.fillStyle = K.tr; c.fill();
  // arms
  for (const q of [-1, 1]) { const w = moving ? q * st * 2.4 : 0; c.strokeStyle = ink; c.lineWidth = 4; c.beginPath(); c.moveTo(q * 5, -24.4); c.lineTo(q * 8 + w * .5, -20); c.lineTo(q * 9 + w, -15.4); c.stroke(); c.strokeStyle = K.skin; c.lineWidth = 2.5; c.beginPath(); c.moveTo(q * 5, -24.4); c.lineTo(q * 8 + w * .5, -20); c.stroke(); c.strokeStyle = K.d1; c.lineWidth = 2.7; c.beginPath(); c.moveTo(q * 8 + w * .5, -20); c.lineTo(q * 9 + w, -15.6); c.stroke(); c.strokeStyle = K.tr; c.lineWidth = 1; c.beginPath(); c.moveTo(q * 7 + w * .5, -20.2); c.lineTo(q * 9.4 + w * .5, -19.8); c.stroke(); }
  // head
  c.beginPath(); c.moveTo(-10, -36); c.bezierCurveTo(-10, -29, -4, -24.4, 1, -24.4); c.bezierCurveTo(6, -24.4, 10.5, -29, 10.5, -36); c.bezierCurveTo(10, -46, -10, -46, -10, -36); c.fillStyle = lg(c, 0, -44, 0, -24, K.sd, K.skin, K.skin); c.fill(); c.strokeStyle = ink; c.lineWidth = 1.1; c.stroke();
  const shut = (t * .37 % 1) > .965;
  for (const q of [-3.4, 5.2]) {
    if (shut) { c.strokeStyle = '#1b0733'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(q - 2.6, -33); c.quadraticCurveTo(q, -31, q + 2.6, -33); c.stroke(); continue; }
    ell(c, q, -33.4, 2.7, 3.4, '#fff'); ell(c, q + .3, -33.1, 2.2, 3, K.ey); ell(c, q + .3, -33.6, 1.3, 1.9, '#180630'); ell(c, q + 1.1, -34.8, .9, 1, '#fff'); ell(c, q - .5, -31.6, .5, .5, '#fff');
    c.strokeStyle = '#1b0733'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(q - 3.4, -34.6); c.quadraticCurveTo(q, -38.2, q + 3, -35.4); c.stroke();
  }
  c.strokeStyle = K.br; c.lineWidth = 1; c.beginPath(); c.moveTo(-6, -38.8); c.quadraticCurveTo(-3.4, -40, -1, -39); c.moveTo(3.6, -39); c.quadraticCurveTo(5.6, -40, 7.6, -38.8); c.stroke();
  ell(c, -5.8, -29.8, 1.9, 1.1, 'rgba(255,80,120,.4)'); ell(c, 7.4, -29.8, 1.6, 1.1, 'rgba(255,80,120,.4)'); c.strokeStyle = '#b02c50'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-.4, -28.3); c.quadraticCurveTo(1.4, -27, 3, -28.6); c.stroke();
  // fringe
  c.beginPath(); c.moveTo(-12, -31); c.bezierCurveTo(-14, -47, -5, -49, 1, -48.4); c.bezierCurveTo(10, -49, 14.5, -43, 12.4, -31); c.bezierCurveTo(11.4, -37.5, 7, -41, 3, -42.6); c.bezierCurveTo(-2, -40, -9, -38.5, -12, -31); c.closePath(); c.fillStyle = lg(c, 0, -49, 0, -33, K.hair, K.hl, K.hair); c.fill(); c.strokeStyle = ink; c.lineWidth = 1.1; c.stroke();
  c.strokeStyle = K.st; c.lineWidth = 1.9; c.beginPath(); c.moveTo(1, -45.8); c.quadraticCurveTo(-7, -43.4, -10, -36); c.stroke(); c.strokeStyle = K.hl; c.lineWidth = 1; c.beginPath(); c.moveTo(5, -45.6); c.quadraticCurveTo(10, -43, 11, -37.4); c.stroke();
  if (K.crown) { c.beginPath(); c.moveTo(-7.4, -45.4); c.lineTo(-9, -52.4); c.lineTo(-4.4, -49); c.lineTo(0, -57); c.lineTo(4.4, -49); c.lineTo(9, -52.4); c.lineTo(7.4, -45.4); c.quadraticCurveTo(0, -48, -7.4, -45.4); c.closePath(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); c.fillStyle = lg(c, 0, -57, 0, -45, '#ffffff', who === 'odraz' ? '#8ea4ff' : '#c27dff'); c.fill(); star(c, 0, -50, 2.6, .5, 0, 4); c.fillStyle = who === 'odraz' ? '#ff4f86' : '#8a1fe8'; c.fill(); for (const [a, b] of [[-9, -52.6], [0, -57.4], [9, -52.6]]) ell(c, a, b, 1.1, 1.1, '#fff'); }
  else { c.strokeStyle = '#262b7c'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-10.6, -42); c.quadraticCurveTo(0, -50.6, 11, -42); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#fff'; c.strokeStyle = '#262b7c'; c.lineWidth = .7; for (const [a, b] of [[-7, -45], [8, -44.6]]) { star(c, a, b, 2.4); c.fill(); c.stroke(); } c.beginPath(); c.arc(0, -49.4, 4.4, .35, Math.PI - .35); c.quadraticCurveTo(0, -45.8, 4.2, -47.9); c.fill(); c.stroke(); }
  c.restore();
}

// ---------- Iskra in the arena ----------
function drawIskra(c, t, r = 9) {
  c.save(); c.translate(0, Math.sin(t * 4) * 2); c.drawImage(glow('#ffd873'), -r * 2.6, -r * 2.6, r * 5.2, r * 5.2); c.rotate(Math.sin(t * 2.5) * .14); const q = 1 + Math.sin(t * 8) * .04; c.scale(q, 2 - q);
  c.lineJoin = 'round'; star(c, 0, 0, r, .6); c.lineWidth = r * .72; c.strokeStyle = '#8a3a0c'; c.stroke(); c.lineWidth = r * .46; c.strokeStyle = '#ffc93f'; c.stroke(); c.fillStyle = lg(c, 0, -r, 0, r, '#fff6c8', '#ffc93f'); c.fill();
  const shut = (t * .31 % 1) > .96; for (const s of [-1, 1]) { ell(c, s * r * .3, 0, r * .15, shut ? r * .03 : r * .23, '#3a1466'); if (!shut) ell(c, s * r * .3 + r * .05, -r * .08, r * .06, r * .07, '#fff'); }
  c.strokeStyle = '#3a1466'; c.lineWidth = r * .1; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * .48, -r * .32); c.lineTo(-r * .16, -r * .26); c.moveTo(r * .16, -r * .4); c.lineTo(r * .48, -r * .46); c.moveTo(-r * .14, r * .3); c.quadraticCurveTo(r * .05, r * .42, r * .22, r * .26); c.stroke(); c.restore();
}

// ---------- Shadows ----------
const eyes = (c, x, y, w, h, gap, col, slant = 0) => { for (const s of [-1, 1]) { ell(c, x + s * gap, y, w * 1.25, h * 1.2, 'rgba(8,0,30,.55)', s * slant); ell(c, x + s * gap, y, w, h, col, s * slant); ell(c, x + s * gap, y + h * .1, w * .5, h * .55, '#fff', s * slant); } };
const body = (c, y0, y1, a, b, m) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); if (m) g.addColorStop(.45, m); g.addColorStop(1, b); return g; };
const shine = (c, f) => { c.save(); c.globalAlpha = .55; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); f(); c.stroke(); c.restore(); };
const ART = {
  blob: [30, '#a77dff', c => {
    c.fillStyle = body(c, -16, 11, '#b79bff', '#3a1c9c', '#7a55ea'); c.beginPath(); c.moveTo(-12.5, 8); c.bezierCurveTo(-16, -8, -8, -15, -2, -15); c.bezierCurveTo(-3, -20, 2, -23, 6, -20); c.bezierCurveTo(3, -19, 3, -16, 4, -15); c.bezierCurveTo(12, -13, 15, -4, 12.5, 8);
    c.quadraticCurveTo(9.5, 13, 6.2, 8); c.quadraticCurveTo(3, 13, 0, 8); c.quadraticCurveTo(-3, 13, -6.2, 8); c.quadraticCurveTo(-9.5, 13, -12.5, 8); c.fill(); shine(c, () => { c.moveTo(-9.5, -4); c.quadraticCurveTo(-9, -10, -4, -12); });
    eyes(c, 0, -3, 2.8, 3.8, 4.8, '#ff7ad9', .2); c.strokeStyle = '#1c0a52'; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-2, 3.4); c.quadraticCurveTo(0, 5, 2, 3.4); c.stroke();
  }],
  bat: [30, '#ff7ae0', c => {
    c.fillStyle = body(c, -14, 8, '#f08aff', '#6a1a9c', '#b04ae0'); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, -2); c.quadraticCurveTo(s * 12, -17, s * 22, -8); c.quadraticCurveTo(s * 18, -3, s * 18, 4); c.quadraticCurveTo(s * 14, -1, s * 12, 6); c.quadraticCurveTo(s * 8, 1, s * 4, 5); c.fill(); shine(c, () => { c.moveTo(s * 9, -8); c.quadraticCurveTo(s * 14, -12, s * 19, -8); }); }
    c.fillStyle = body(c, -14, 9, '#e07aff', '#5a148c'); c.beginPath(); c.moveTo(-6.4, -4); c.lineTo(-7, -14); c.lineTo(-2, -8); c.lineTo(2, -8); c.lineTo(7, -14); c.lineTo(6.4, -4); c.quadraticCurveTo(6.4, 8, 0, 9); c.quadraticCurveTo(-6.4, 8, -6.4, -4); c.fill();
    eyes(c, 0, -2, 2, 2.5, 2.9, '#ffe45c', .3); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-2.4, 3); c.lineTo(-1.4, 5.6); c.lineTo(-.4, 3); c.moveTo(.4, 3); c.lineTo(1.4, 5.6); c.lineTo(2.4, 3); c.fill();
  }],
  golem: [40, '#8fb0ff', c => {
    c.fillStyle = body(c, -24, 18, '#a8bcff', '#25308c', '#5c70dc'); c.beginPath(); c.moveTo(-21, 14); c.lineTo(-25, -4); c.lineTo(-16, -18); c.lineTo(-5, -24); c.lineTo(8, -23); c.lineTo(19, -15); c.lineTo(25, 0); c.lineTo(21, 15); c.lineTo(8, 19); c.lineTo(4, 12); c.lineTo(-4, 12); c.lineTo(-8, 19); c.closePath(); c.fill();
    c.fillStyle = 'rgba(16,20,80,.35)'; c.beginPath(); c.moveTo(19, -15); c.lineTo(25, 0); c.lineTo(21, 15); c.lineTo(8, 19); c.lineTo(12, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(16,20,80,.6)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-16, -18); c.lineTo(-9, -10); c.lineTo(-17, 3); c.moveTo(8, -23); c.lineTo(5, -15); c.moveTo(19, -15); c.lineTo(12, -8); c.lineTo(16, 5); c.stroke();
    shine(c, () => { c.moveTo(-21, -5); c.lineTo(-14, -15); c.lineTo(-5, -20); }); c.fillStyle = '#7af0c8'; for (const [x, y, r] of [[-12, 8, 3], [-8, 10, 2], [13, 9, 2.4]]) ell(c, x, y, r, r * .7, '#58d8c0'); ell(c, 0, -5, 12, 5.4, 'rgba(10,12,60,.75)'); eyes(c, 0, -5, 3.6, 2.6, 6, '#6af4ff', -.2);
  }],
  mag: [34, '#ff8ad8', c => {
    c.fillStyle = body(c, -26, 15, '#ff9ae0', '#6a1470', '#c848a8'); c.beginPath(); c.moveTo(5, -27); c.quadraticCurveTo(-12, -18, -12, -3); c.quadraticCurveTo(-15, 8, -12, 15); c.lineTo(-6, 11); c.lineTo(0, 17); c.lineTo(6, 11); c.lineTo(12, 15); c.quadraticCurveTo(15, 6, 12, -3); c.quadraticCurveTo(11, -16, 5, -27); c.fill(); shine(c, () => { c.moveTo(-9, -4); c.quadraticCurveTo(-8, -14, 0, -21); });
    ell(c, 0, -5, 7.8, 7.6, '#1c0630'); eyes(c, 0, -5, 2.1, 3.2, 3.2, '#ffa05c'); c.fillStyle = '#ffe08a'; star(c, 0, 7, 3.4); c.fill(); c.strokeStyle = '#ffd0f0'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(16, 14); c.lineTo(15, -12); c.stroke(); ell(c, 15, -15, 4, 4, '#ff7a4a'); ell(c, 14, -16, 1.6, 1.6, '#fff');
  }],
  trn: [32, '#ff7a9a', c => {
    c.fillStyle = body(c, -18, 18, '#ffa8b8', '#8a1450', '#ff5f8a'); star(c, 0, 0, 19, .56, 0, 8); c.fill(); ell(c, 0, 0, 9.4, 9, '#4a0a3c'); c.save(); c.globalAlpha = .5; ell(c, -4, -5, 4, 2.4, '#ff9ab8', -.6); c.restore(); eyes(c, 0, -1, 2.8, 2, 3.7, '#ffe45c', .5); c.strokeStyle = '#ffe45c'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-3.4, 4.6); c.lineTo(-1.6, 3.2); c.lineTo(0, 4.6); c.lineTo(1.6, 3.2); c.lineTo(3.4, 4.6); c.stroke();
  }],
  zrcalo: [66, '#cfe0ff', c => {
    c.fillStyle = lg(c, -20, 0, 20, 0, '#fff0c0', '#ffcf6a', '#b8742c'); c.beginPath(); c.ellipse(0, -10, 24, 36, 0, 0, TAU); c.fill(); c.fillStyle = lg(c, -14, -36, 14, 20, '#f0fbff', '#8ab0ff', '#4a34b4'); c.beginPath(); c.ellipse(0, -10, 18, 30, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, -12); c.lineTo(2, -32); c.moveTo(-9, -2); c.lineTo(9, -30); c.stroke(); eyes(c, 0, 2, 2.4, 3, 6, '#ff7ad9', .4); c.fillStyle = '#fff0b8'; star(c, 0, -47, 8); c.fill(); c.fillStyle = lg(c, 0, 18, 0, 32, '#ffcf6a', '#8a4a1c'); c.beginPath(); c.moveTo(-17, 32); c.quadraticCurveTo(0, 20, 17, 32); c.lineTo(7, 22); c.lineTo(-7, 22); c.fill();
  }],
  skrinja: [40, '#ffd873', c => {
    c.fillStyle = body(c, -4, 18, '#c26ae8', '#5a1c9c'); c.beginPath(); c.roundRect(-20, -4, 40, 21, 3); c.fill(); c.fillStyle = body(c, -20, -2, '#e79aff', '#8a34c8'); c.beginPath(); c.moveTo(-20, -4); c.bezierCurveTo(-20, -22, 20, -22, 20, -4); c.fill(); c.fillStyle = '#ffd873'; c.fillRect(-21, -6, 42, 4); for (const x of [-15, 11]) c.fillRect(x, -17, 4, 34); c.beginPath(); c.roundRect(-6, -10, 12, 13, 3); c.fill(); c.fillStyle = '#7a1fc4'; star(c, 0, -3.6, 4.4); c.fill(); shine(c, () => { c.moveTo(-9, -15); c.quadraticCurveTo(0, -18, 8, -15); });
  }],
  cuvar: [80, '#b38bff', c => {
    c.fillStyle = body(c, -58, 36, '#b79bff', '#22106a', '#5f42cc'); c.beginPath(); c.moveTo(-32, 34); c.lineTo(-44, -4); c.quadraticCurveTo(-38, -32, -15, -36); c.lineTo(-19, -56); c.lineTo(-7, -43); c.lineTo(0, -62); c.lineTo(7, -43); c.lineTo(19, -56); c.lineTo(15, -36); c.quadraticCurveTo(38, -32, 44, -4); c.lineTo(32, 34); c.lineTo(17, 25); c.lineTo(0, 37); c.lineTo(-17, 25); c.closePath(); c.fill();
    for (const s of [-1, 1]) { c.fillStyle = body(c, -30, 30, '#8f6cf0', '#341a94'); c.beginPath(); c.ellipse(s * 34, -9, 13, 17, s * .3, 0, TAU); c.fill(); shine(c, () => { c.moveTo(s * 28, -19); c.quadraticCurveTo(s * 36, -24, s * 42, -14); }); ell(c, s * 34, -9, 4, 4, '#ffd873'); }
    c.fillStyle = '#12063e'; c.beginPath(); c.moveTo(-19, -28); c.lineTo(19, -28); c.lineTo(15, -2); c.lineTo(0, 10); c.lineTo(-15, -2); c.closePath(); c.fill(); eyes(c, 0, -14, 6, 4.2, 8, '#ff6ad5', .35); c.strokeStyle = '#ff6ad5'; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, -2); c.lineTo(0, 1); c.lineTo(6, -2); c.stroke(); star(c, 0, 21, 9); c.fillStyle = '#ffd873'; c.fill(); shine(c, () => { c.moveTo(-26, 8); c.lineTo(-22, 24); c.moveTo(26, 8); c.lineTo(22, 24); });
  }],
  kraljica: [80, '#ff7ac8', c => {
    c.strokeStyle = '#a04ac8'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = .25 + i * .44; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(Math.cos(a) * 34, Math.sin(a) * 18 + 16, Math.cos(a) * 54, Math.sin(a) * 30 + 6); c.stroke(); }
    c.fillStyle = '#e8b0ff'; for (let i = 0; i < 7; i++) { const a = .25 + i * .44, x = Math.cos(a) * 44, y = Math.sin(a) * 26 + 6; c.beginPath(); c.moveTo(x - 3, y - 2); c.lineTo(x + 1, y - 10); c.lineTo(x + 4, y - 1); c.fill(); }
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 9; i++) { c.save(); c.translate(0, -10); c.rotate(i * TAU / 9 + ring * .35); const g = c.createLinearGradient(0, -48, 0, -12); g.addColorStop(0, ring ? '#ffc0ec' : '#ff8ad0'); g.addColorStop(1, ring ? '#d03a9c' : '#8a1c7c'); c.fillStyle = g; c.beginPath(); c.ellipse(0, ring ? -26 : -34, ring ? 11 : 13, ring ? 16 : 19, 0, 0, TAU); c.fill(); c.restore(); }
    ell(c, 0, -10, 24, 23, '#2e0a48'); c.save(); c.globalAlpha = .4; ell(c, -8, -20, 9, 5, '#d08aff', -.5); c.restore(); eyes(c, 0, -14, 5.2, 6.8, 9, '#b8ff6a', -.3); c.strokeStyle = '#b8ff6a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-9, 1); c.lineTo(-5, 4); c.lineTo(0, 1); c.lineTo(5, 4); c.lineTo(9, 1); c.stroke(); c.fillStyle = '#ffd873'; c.beginPath(); c.moveTo(-14, -32); c.lineTo(-18, -48); c.lineTo(-7, -39); c.lineTo(0, -53); c.lineTo(7, -39); c.lineTo(18, -48); c.lineTo(14, -32); c.fill();
  }],
  leptirica: [84, '#8fc4ff', c => {
    for (const s of [-1, 1]) {
      c.fillStyle = lg(c, s * 6, 0, s * 62, -46, '#3a2ab8', '#6a8aff', '#c4e4ff'); c.beginPath(); c.moveTo(s * 5, -8); c.bezierCurveTo(s * 22, -58, s * 68, -58, s * 65, -25); c.bezierCurveTo(s * 64, -4, s * 34, 3, s * 6, 0); c.fill(); c.fillStyle = lg(c, s * 6, 0, s * 44, 36, '#3a2ab8', '#9a7aff'); c.beginPath(); c.moveTo(s * 5, 0); c.bezierCurveTo(s * 46, 0, s * 52, 28, s * 35, 38); c.bezierCurveTo(s * 20, 42, s * 9, 20, s * 5, 8); c.fill();
      c.strokeStyle = 'rgba(20,16,100,.5)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(s * 6, -6); c.quadraticCurveTo(s * 30, -34, s * 56, -42); c.moveTo(s * 6, -4); c.quadraticCurveTo(s * 34, -14, s * 62, -18); c.stroke(); ell(c, s * 43, -30, 11, 11, '#ffe08a'); ell(c, s * 43, -30, 7, 7, '#ff8a4a'); ell(c, s * 43, -30, 4, 4, '#3a0a6a'); ell(c, s * 40.6, -33, 2, 2, '#fff'); ell(c, s * 30, 20, 6, 6, '#ff9ae0'); ell(c, s * 30, 20, 3, 3, '#5a1a8c');
      c.strokeStyle = '#c4e4ff'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 3, -26); c.quadraticCurveTo(s * 9, -46, s * 20, -48); c.stroke(); ell(c, s * 20, -48, 3, 3, '#ffe08a');
    }
    c.fillStyle = body(c, -14, 30, '#5a3cc8', '#1a0c5c'); c.beginPath(); c.ellipse(0, 6, 9, 26, 0, 0, TAU); c.fill(); c.strokeStyle = '#8a6cf0'; c.lineWidth = 2; for (const y of [2, 10, 18]) { c.beginPath(); c.moveTo(-8, y); c.quadraticCurveTo(0, y + 4, 8, y); c.stroke(); } ell(c, 0, -19, 11, 10, '#3a20a0'); eyes(c, 0, -19, 3.6, 4.4, 5, '#ff6a6a');
  }],
  umbra: [80, '#a8bcff', c => {
    c.fillStyle = body(c, -58, 34, '#7484e0', '#10103c', '#343f9c'); c.beginPath(); c.moveTo(0, -60); c.bezierCurveTo(-26, -52, -23, -26, -19, -16); c.quadraticCurveTo(-38, 4, -37, 31); c.lineTo(-23, 22); c.lineTo(-11, 36); c.lineTo(0, 25); c.lineTo(11, 36); c.lineTo(23, 22); c.lineTo(37, 31); c.quadraticCurveTo(38, 4, 19, -16); c.bezierCurveTo(23, -26, 26, -52, 0, -60); c.fill(); shine(c, () => { c.moveTo(-17, -34); c.quadraticCurveTo(-15, -50, -3, -55); c.moveTo(-30, 14); c.quadraticCurveTo(-28, 0, -18, -10); });
    ell(c, 0, -30, 14, 15.5, '#080420'); ell(c, 0, -27, 10, 10.6, '#8a7088'); c.fillStyle = '#c8d2f4'; c.beginPath(); c.moveTo(-11, -28); c.quadraticCurveTo(-9, -42, 1, -40); c.quadraticCurveTo(10, -41, 11, -28); c.quadraticCurveTo(7, -35, 2, -36); c.quadraticCurveTo(-6, -35, -11, -28); c.fill(); eyes(c, 0, -27, 3, 4, 4.6, '#7af0ff'); c.strokeStyle = '#4a2040'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-2.4, -19.4); c.quadraticCurveTo(0, -21, 2.4, -19.4); c.stroke();
    ell(c, 0, -6, 6.6, 6.6, '#161a52'); c.strokeStyle = '#eef2ff'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -6, 4.6, .7, TAU - .7); c.stroke(); for (const s of [-1, 1]) { c.strokeStyle = '#5a6ad0'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 20, -8); c.quadraticCurveTo(s * 38, -14, s * 43, -28); c.stroke(); ell(c, s * 43, -32, 6, 6, '#dff4ff'); }
  }]
};
const SPR = {};
// Each sprite gets a dark outline and a soft glow once, then is only copied
function sprite(kind, white) {
  const k = kind + (white ? 'w' : ''); if (SPR[k]) return SPR[k]; const [big, col, f] = ART[kind], S = 3, half = big + 14, a = mk(half * 2 * S, half * 2 * S), c = a.getContext('2d'); c.scale(S, S); c.translate(half, half); c.lineJoin = 'round'; f(c);
  const tint = (q, v) => { const t = mk(q.width, q.height), x = t.getContext('2d'); x.drawImage(q, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = v; x.fillRect(0, 0, t.width, t.height); return t; };
  const o = mk(a.width, a.height), x = o.getContext('2d'), ink = tint(a, '#150530'); if (!white) { x.save(); x.shadowColor = col; x.shadowBlur = 10 * S; x.drawImage(ink, 0, 0); x.drawImage(ink, 0, 0); x.restore(); } for (let i = 0; i < 16; i++) x.drawImage(ink, Math.cos(i * TAU / 16) * 1.7 * S, Math.sin(i * TAU / 16) * 1.7 * S); x.drawImage(white ? tint(a, '#ffffff') : a, 0, 0); o.half = half; return SPR[k] = o;
}
function glow(col) { const k = 'g' + col; if (SPR[k]) return SPR[k]; const v = mk(64, 64), c = v.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(.35, col + '80'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return SPR[k] = v; }

// Stars to collect: 0 white, 1 pink, 2 gold, 3 heart. Outline, glow and shine are drawn once.
function gemSprite(i) {
  const id = 'gem' + i; if (SPR[id]) return SPR[id]; const S = 4, h = 30, v = mk(h * 2 * S, h * 2 * S), c = v.getContext('2d'), [r, a, b, g] = [[9.5, '#ffffff', '#a9d4ff', '#9fd0ff'], [11, '#ffe6fa', '#ff5fd0', '#ff6fd8'], [13, '#fffbd8', '#ffb91f', '#ffc83a'], [12, '#ffd0e0', '#ff2f74', '#ff4f8c']][i]; c.scale(S, S); c.translate(h, h); c.lineJoin = 'round';
  c.drawImage(glow(g), -r * 2.4, -r * 2.4, r * 4.8, r * 4.8); c.globalAlpha = .7; c.drawImage(glow(g), -r * 1.6, -r * 1.6, r * 3.2, r * 3.2); c.globalAlpha = 1;
  const shape = q => { if (i < 3) return star(c, 0, 0, q, .54); const s = q / 12; c.beginPath(); c.moveTo(0, 11 * s); c.bezierCurveTo(-19 * s, -3 * s, -10 * s, -16 * s, 0, -6 * s); c.bezierCurveTo(10 * s, -16 * s, 19 * s, -3 * s, 0, 11 * s); c.closePath(); };
  shape(r); c.strokeStyle = '#1a0638'; c.lineWidth = 5.4; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); c.fillStyle = lg(c, 0, -r, 0, r, a, b); c.fill(); c.save(); shape(r); c.clip(); ell(c, -r * .3, -r * .45, r * .42, r * .24, 'rgba(255,255,255,.95)', -.5); c.restore(); v.half = h; return SPR[id] = v;
}

// ---------- Places ----------
const THEMES = {
  akademija: { spark: '#e0b8ff', light: '#b07aff', dust: 'star' }, suma: { spark: '#ffd0f0', light: '#c88aff', dust: 'leaf' }, grad: { spark: '#a8c4ff', light: '#7a94ff', dust: 'rain' },
  palaca: { spark: '#ffffff', light: '#b8b0ff', dust: 'star' }, eklipsa: { spark: '#ffb070', light: '#ff7a9a', dust: 'ember' }
};
const cryst = (c, a, b, list) => { for (const [x, h, w] of list) { c.fillStyle = lg(c, x - w, 0, x + w, 0, b, a); c.beginPath(); c.moveTo(x - w, 0); c.lineTo(x - w * .7, -h * .72); c.lineTo(x, -h); c.lineTo(x + w * .7, -h * .7); c.lineTo(x + w, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(x - w * .7, -h * .72); c.lineTo(x, -h); c.lineTo(x - w * .15, 0); c.lineTo(x - w * .6, 0); c.closePath(); c.fill(); } };
const PROPS = {
  akademija: [c => { c.fillStyle = lg(c, -10, 0, 10, 0, '#cdb2ff', '#8a62dc', '#4a2ca0'); c.fillRect(-9, -46, 18, 46); c.fillRect(-14, -52, 28, 8); c.fillRect(-14, -6, 28, 7); c.strokeStyle = 'rgba(50,20,120,.4)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-4, -44); c.lineTo(-4, -7); c.moveTo(3, -44); c.lineTo(3, -7); c.stroke(); c.fillStyle = '#6a45b8'; c.fillRect(-6, -57, 12, 6); const g = c.createRadialGradient(-4, -69, 1, 0, -65, 11); g.addColorStop(0, '#e6d4ff'); g.addColorStop(.5, '#9a74e4'); g.addColorStop(1, '#4a2ca0'); c.fillStyle = g; c.beginPath(); c.arc(0, -65, 10.5, 0, TAU); c.fill(); },
    c => { c.fillStyle = lg(c, 0, -30, 0, 0, '#b07af0', '#4a208c'); c.beginPath(); c.arc(-9, -9, 11, 0, TAU); c.arc(8, -10, 12, 0, TAU); c.arc(-1, -18, 11, 0, TAU); c.fill(); for (const [x, y, k] of [[-10, -13, '#ffb8f0'], [6, -19, '#fff'], [11, -8, '#ffb8f0'], [-2, -25, '#ffe08a'], [-3, -8, '#fff']]) { for (let i = 0; i < 5; i++) ell(c, x + Math.cos(i * TAU / 5) * 1.9, y + Math.sin(i * TAU / 5) * 1.9, 1.5, 1.5, '#d060c0'); ell(c, x, y, 1.1, 1.1, '#8a2c94'); } }],
  suma: [c => { c.fillStyle = lg(c, -8, 0, 8, 0, '#8a4a94', '#3a1450'); c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(-4, -20, -5, -46); c.lineTo(5, -46); c.quadraticCurveTo(4, -20, 11, 0); c.fill(); for (const [x, y, r] of [[-16, -56, 17], [17, -56, 18], [0, -50, 17], [-9, -73, 18], [11, -74, 17]]) { const g = c.createRadialGradient(x - r * .4, y - r * .5, 1, x, y, r); g.addColorStop(0, '#ffb0ec'); g.addColorStop(.5, '#b04ad0'); g.addColorStop(1, '#5a1c94'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } },
    c => { for (const [x, k, v] of [[-2, 1, '#ff7ad0'], [12, .55, '#7ae4ff']]) { c.save(); c.translate(x, 0); c.scale(k, k); c.fillStyle = lg(c, -4, 0, 4, 0, '#fff', '#c8a0e0'); c.beginPath(); c.moveTo(-4, 0); c.lineTo(-3, -16); c.lineTo(3, -16); c.lineTo(5, 0); c.fill(); c.fillStyle = lg(c, 0, -32, 0, -12, '#ffe8fa', v); c.beginPath(); c.moveTo(-16, -13); c.bezierCurveTo(-15, -34, 15, -34, 16, -13); c.quadraticCurveTo(0, -8, -16, -13); c.fill(); ell(c, -6, -21, 3, 2.2, '#fff'); ell(c, 5, -24, 2.4, 1.8, '#fff'); c.restore(); } }],
  grad: [c => { c.strokeStyle = '#6a7ae0'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -58); c.quadraticCurveTo(0, -70, 13, -68); c.stroke(); c.fillStyle = '#6a7ae0'; c.fillRect(-8, -5, 16, 6); c.fillStyle = lg(c, 0, -68, 0, -52, '#c4d0ff', '#5a68c8'); c.beginPath(); c.moveTo(6, -67); c.lineTo(22, -67); c.lineTo(19, -54); c.lineTo(9, -54); c.fill(); },
    c => { c.fillStyle = lg(c, 0, -30, 0, 0, '#7a8af0', '#2c3690'); c.beginPath(); c.roundRect(-19, -30, 38, 30, 3); c.fill(); c.fillStyle = '#a8b8ff'; c.fillRect(-21, -33, 42, 6); c.fillStyle = '#1c2468'; c.beginPath(); c.roundRect(-13, -21, 26, 14, 2); c.fill(); c.strokeStyle = '#4a5ac0'; c.lineWidth = 1.6; c.beginPath(); for (const y of [-18, -14, -10]) { c.moveTo(-11, y); c.lineTo(11, y); } c.stroke(); }],
  palaca: [c => { c.fillStyle = lg(c, -9, 0, 9, 0, '#fff', '#c4b4ff', '#6a58c8'); c.fillRect(-9, -58, 18, 58); c.fillRect(-14, -66, 28, 9); c.fillRect(-14, -7, 28, 8); c.fillStyle = '#ffd873'; c.fillRect(-10, -55, 20, 3); c.fillRect(-10, -12, 20, 3); }, c => cryst(c, '#7a8cff', '#e8f4ff', [[-10, 22, 7], [11, 18, 6], [0, 38, 9]])],
  eklipsa: [c => cryst(c, '#a01c6a', '#ffb49a', [[-12, 28, 8], [13, 22, 7], [1, 54, 11]]), c => { c.strokeStyle = '#ff9a8a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -20); c.stroke(); ell(c, 0, -31, 11, 11, '#ffd8a0'); ell(c, 0, -31, 8.6, 8.6, '#2a0838'); }]
};
function propSprite(theme, i) {
  const k = 'p' + theme + i; if (SPR[k]) return SPR[k]; const a = mk(240, 330), c = a.getContext('2d'); c.scale(3, 3); c.translate(40, 100); c.lineJoin = 'round'; PROPS[theme][i](c); const t = mk(240, 330), x = t.getContext('2d'); x.drawImage(a, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#12062c'; x.fillRect(0, 0, 240, 330);
  const o = mk(240, 330), y = o.getContext('2d'); y.save(); y.scale(3, 3); ell(y, 40, 100, 20, 6, 'rgba(6,0,24,.45)'); y.restore(); for (let j = 0; j < 12; j++) y.drawImage(t, Math.cos(j * TAU / 12) * 4, Math.sin(j * TAU / 12) * 4); y.drawImage(a, 0, 0); return SPR[k] = o;
}

// ---------- Story characters. Girls come from the original picture; these three are drawn. ----------
const BUST = { nova: { L: 1, blink: [276, 172, 188, 88], talk: [330, 248, 82, 56] }, lira: { blink: [226, 172, 188, 88], talk: [278, 248, 82, 56] }, umbra: { blink: [226, 172, 188, 88], talk: [278, 248, 82, 56] }, odraz: { blink: [226, 172, 188, 88], talk: [278, 248, 82, 56] } };
const MOOD = {
  iskra: { smirk: ['M58 84l26 6M112 82q14 -11 30 -5', 'M84 132q18 12 34 -4', 1], worry: ['M60 90q12 -11 24 -9M116 81q14 0 24 10', 'M88 136q12 -9 24 0', 1], joy: ['M60 82q12 -9 24 -4M116 78q14 -5 24 5', 'M80 126q20 30 40 0q-20 6 -40 0z', 0] },
  komet: { sly: ['M96 138l34 6M170 144l34 -8', 'M132 196q8 9 18 2q10 7 20 -4', .72], sad: ['M98 146l30 -11M172 135l30 11', 'M136 204q14 -11 28 0', 1], joy: ['M96 140q16 -10 32 -2M172 138q16 -8 32 2', 'M130 194q20 28 40 0z', 0] }
};
function drawnBust(who, mood) {
  if (who === 'iskra') {
    const [b, m, open] = MOOD.iskra[mood] || MOOD.iskra.smirk, eye = x => open ? `<g class="eye"><ellipse cx="${x}" cy="108" rx="11" ry="16" fill="#2c0d5c"/><ellipse cx="${x}" cy="114" rx="7" ry="8" fill="#8a45e8"/><circle cx="${x + 4}" cy="101" r="4.6" fill="#fff"/><circle cx="${x - 4}" cy="114" r="2.2" fill="#fff"/></g>` : `<path d="M${x - 12} 110q12 -15 24 0" stroke="#2c0d5c" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 200 200"><defs><radialGradient id="ig" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffd95c"/><stop offset="1" stop-color="#ff9a3c"/></radialGradient><radialGradient id="ih"><stop offset="0" stop-color="#ffe08a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient></defs><circle class="halo" cx="100" cy="104" r="98" fill="url(#ih)"/><g transform="rotate(-5 100 105)"><path d="M100 30l23 47 52 8-38 37 9 52-46-25-46 25 9-52-38-37 52-8z" fill="#7a2f0c" stroke="#7a2f0c" stroke-width="27" stroke-linejoin="round"/><path d="M100 30l23 47 52 8-38 37 9 52-46-25-46 25 9-52-38-37 52-8z" fill="url(#ig)" stroke="url(#ig)" stroke-width="18" stroke-linejoin="round"/><path d="M96 30l-19 42M34 86l28 -4" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>${eye(80)}${eye(122)}<path d="${b}" stroke="#7a2f0c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${m}" stroke="#7a1a2c" stroke-width="5" fill="${mood === 'joy' ? '#a02040' : 'none'}" stroke-linecap="round" stroke-linejoin="round"/><ellipse class="mouth" cx="100" cy="135" rx="9" ry="8" fill="#a02040" stroke="#7a1a2c" stroke-width="4"/><ellipse cx="60" cy="126" rx="10" ry="6" fill="#ff7a5a" opacity=".6"/><ellipse cx="141" cy="126" rx="10" ry="6" fill="#ff7a5a" opacity=".6"/></g></svg>`;
  }
  if (who === 'komet') {
    const [b, m, open] = MOOD.komet[mood] || MOOD.komet.sly, eye = x => open ? `<g class="eye"><ellipse cx="${x}" cy="160" rx="17" ry="${19 * open}" fill="#fff6c0"/><ellipse cx="${x}" cy="160" rx="16" ry="${18 * open}" fill="#ffc93f"/><ellipse cx="${x + 1}" cy="160" rx="7" ry="${17 * open}" fill="#1a0a34"/><circle cx="${x + 6}" cy="152" r="4.4" fill="#fff"/></g>` : `<path d="M${x - 16} 163q16 -19 32 0" stroke="#fff0b8" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 300 330"><defs><linearGradient id="kf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a78c8"/><stop offset=".5" stop-color="#4a3a88"/><stop offset="1" stop-color="#241850"/></linearGradient><linearGradient id="kc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a9c"/><stop offset="1" stop-color="#a81c5c"/></linearGradient><linearGradient id="kb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d89a5c"/><stop offset="1" stop-color="#8a4a24"/></linearGradient></defs><g stroke="#140a2c" stroke-width="5" stroke-linejoin="round"><path class="tail" d="M224 300c60 -8 72 -70 44 -100c-14 -14 -34 0 -22 16c16 22 4 48 -32 56z" fill="url(#kf)"/><path d="M80 330c-12 -70 24 -110 70 -110s86 40 72 110z" fill="url(#kf)"/><path d="M118 330c-6 -44 8 -74 32 -74s40 30 34 74z" fill="#efe6ff"/><path d="M64 118L58 34l58 40zM236 118l6 -84 -58 40z" fill="url(#kf)"/><path d="M75 92l-4 -36 28 22zM225 92l4 -36 -28 22z" fill="#ff9ac0" stroke="none"/><path d="M150 66c-62 0 -98 40 -98 88c0 24 -14 28 -20 34c14 4 22 4 28 2c14 32 50 50 90 50s76 -18 90 -50c6 2 14 2 28 -2c-6 -6 -20 -10 -20 -34c0 -48 -36 -88 -98 -88z" fill="url(#kf)"/><path d="M150 176c-28 0 -46 12 -46 30s20 30 46 30 46 -12 46 -30 -18 -30 -46 -30z" fill="#efe6ff" stroke="none"/></g><path d="M66 150l-20 -4M66 164l-22 4M234 150l20 -4M234 164l22 4" stroke="#b8a8f0" stroke-width="4" stroke-linecap="round"/>${eye(112)}${eye(188)}<path d="${b}" stroke="#140a2c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M140 180h20l-10 11z" fill="#ff7a9c" stroke="#140a2c" stroke-width="3" stroke-linejoin="round"/><path d="${m}" stroke="#140a2c" stroke-width="4.5" fill="${mood === 'joy' ? '#a02040' : 'none'}" stroke-linecap="round" stroke-linejoin="round"/><ellipse class="mouth" cx="150" cy="204" rx="10" ry="9" fill="#a02040" stroke="#140a2c" stroke-width="4"/><path d="M96 196l-46 -6M96 206l-46 6M204 196l46 -6M204 206l46 6" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/><g stroke="#140a2c" stroke-width="5" stroke-linejoin="round"><path d="M84 84c-6 -46 32 -66 70 -64s70 22 62 64c-40 -16 -92 -16 -132 0z" fill="url(#kc)"/><path d="M74 92c46 -26 106 -26 152 0c6 8 0 14 -8 11c-44 -18 -92 -18 -136 0c-8 3 -14 -3 -8 -11z" fill="#6a1040"/><path d="M150 32l7 14 15 2 -11 11 3 15 -14 -7 -14 7 3 -15 -11 -11 15 -2z" fill="#ffd873"/></g><path d="M98 62q8 -24 30 -30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><g stroke="#140a2c" stroke-width="5" stroke-linejoin="round"><path d="M98 250L214 330" stroke="#6a341a" stroke-width="13"/><path d="M98 250L214 330" stroke="#b8743c" stroke-width="7"/><path d="M186 286h86v60h-86z" fill="url(#kb)"/><path d="M186 286l43 32 43 -32z" fill="#e8b078"/></g><path d="M229 306l4 8 9 1 -7 7 2 9 -8 -5 -8 5 2 -9 -7 -7 9 -1z" fill="#ffd873"/></svg>`;
  }
  return `<svg viewBox="0 0 300 330"><defs><radialGradient id="vg" cy=".45"><stop offset="0" stop-color="#8ab4ff" stop-opacity=".75"/><stop offset="1" stop-color="#4a3cd0" stop-opacity="0"/></radialGradient><linearGradient id="vb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ac8ff" stop-opacity=".85"/><stop offset="1" stop-color="#5a4ae0" stop-opacity=".35"/></linearGradient><filter id="vf" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter></defs><ellipse class="halo" cx="150" cy="160" rx="148" ry="162" fill="url(#vg)"/><path d="M78 40l36 28q36 -14 72 0l36 -28q10 40 2 74q20 60 -10 120l-64 60 -64 -60q-30 -60 -10 -120q-8 -34 2 -74z" fill="url(#vb)"/><g fill="none" stroke="#dff0ff" stroke-width="3.4" stroke-linejoin="round"><path id="vl" d="M78 40l36 28q36 -14 72 0l36 -28M78 40l-2 74 38 -46M222 40l2 74 -38 -46M76 114l-10 60 20 60 64 60 64 -60 20 -60 -10 -60M114 68l36 50 36 -50M66 174l54 -12 30 34 30 -34 54 12M86 234l34 -72M214 234l-34 -72M150 196v98M86 234l64 -38 64 38"/><circle cx="114" cy="124" r="30"/><circle cx="186" cy="124" r="30"/></g><path d="M78 40l36 28q36 -14 72 0l36 -28" stroke="#8ab8ff" stroke-width="12" fill="none" filter="url(#vf)" opacity=".8"/><g class="eye"><circle cx="114" cy="124" r="19" fill="#fff8d8"/><circle cx="186" cy="124" r="19" fill="#fff8d8"/><circle cx="114" cy="125" r="11" fill="#2a2a90"/><circle cx="186" cy="125" r="11" fill="#2a2a90"/><circle cx="119" cy="119" r="4.6" fill="#fff"/><circle cx="191" cy="119" r="4.6" fill="#fff"/></g><path d="M138 142h24l-12 22z" fill="#ffd873" stroke="#b0702c" stroke-width="3" stroke-linejoin="round"/><path class="mouth" d="M142 160h16l-8 14z" fill="#e89a3c"/><g fill="#fff">${[[78, 40, 8], [222, 40, 8], [114, 68, 5], [186, 68, 5], [76, 114, 6], [224, 114, 6], [66, 174, 6], [234, 174, 6], [86, 234, 6], [214, 234, 6], [150, 294, 8], [150, 196, 6], [120, 162, 4], [180, 162, 4]].map(([x, y, r], i) => `<circle class="tw" style="animation-delay:${-i * .37}s" cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></svg>`;
}

// ---------- Icons. Five are cut straight from the original picture. ----------
const PIC = { galaxy: [942, 204], flight: [943, 349], shield: [943, 494], teleport: [944, 642], star: [947, 787] };
const GLYPH = {
  moon: '<path d="M68 72A30 30 0 1 1 53 20a24 24 0 1 0 15 52z" fill="#ffe9a8"/><path d="M66 32l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff"/>',
  heart: '<path d="M50 80C18 56 18 27 37 27q9 0 13 10 4-10 13-10c19 0 19 29-13 53z" fill="#ff7ac0"/><path d="M32 40q1-6 7-7" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
  magnet: '<path d="M24 26h17v26a9 9 0 0 0 18 0V26h17v26a26 26 0 0 1-52 0z" fill="#ff8ad8"/><path d="M24 26h17v11H24zM59 26h17v11H59z" fill="#fff"/>',
  power: '<path d="M58 16L26 57h19l-6 29 35-44H54z" fill="#ffd65c"/><path d="M56 22L36 50" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  tempo: '<circle cx="50" cy="52" r="26" fill="#2a3a9c" stroke="#bfe0ff" stroke-width="7"/><path d="M50 36v17l12 8" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M42 16h16" stroke="#bfe0ff" stroke-width="7" stroke-linecap="round"/>',
  boom: '<path d="M50 10l9 24 22-14-14 22 24 8-24 8 14 22-22-14-9 24-9-24-22 14 14-22-24-8 24-8-14-22 22 14z" fill="#ffe08a"/><path d="M50 26l5 15 14-7-7 14 14 4-14 4 7 14-14-7-5 15-5-15-14 7 7-14-14-4 14-4-7-14 14 7z" fill="#fff"/><circle cx="50" cy="51" r="9" fill="#ff6ad5"/>',
  meteor: '<path d="M76 18L48 46" stroke="#ff8ae8" stroke-width="13" stroke-linecap="round" opacity=".6"/><path d="M84 40L62 60M58 14L42 32" stroke="#ff8ae8" stroke-width="6" stroke-linecap="round" opacity=".7"/><path d="M36 42l6 13 14 2-10 10 2 14-12-7-13 7 3-14-10-10 14-2z" fill="#ffe08a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>',
  aurora: '<path d="M18 66q10-40 20-14t20-10 24-14" stroke="#6af0d0" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M18 78q12-32 22-10t20-8 22-8" stroke="#8ab4ff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M22 50q8-26 18-14t18-10 16-8" stroke="#e08aff" stroke-width="6" fill="none" stroke-linecap="round"/>',
  rest: '<path d="M50 22v56M22 50h56" stroke="#9affc8" stroke-width="13" stroke-linecap="round"/>',
  coin: '<path d="M50 14l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#ffd65c" stroke="#fff0b8" stroke-width="4" stroke-linejoin="round"/>'
};
let uid = 0;
function icon(key, size) {
  if (PIC[key]) { const [x, y] = PIC[key], R = 60, k = size / (R * 2); return `<span class="ic" style="width:${size}px;height:${size}px;background:url(nova.jpg) ${-(x - R) * k}px ${-(y - R) * k}px/${1170 * k}px auto"></span>`; }
  const i = ++uid; return `<span class="ic" style="width:${size}px;height:${size}px"><svg viewBox="0 0 100 100"><defs><radialGradient id="q${i}" cy=".35"><stop offset="0" stop-color="#5a1fb8"/><stop offset="1" stop-color="#150436"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#q${i})"/>${GLYPH[key] || GLYPH.coin}</svg></span>`;
}
const UI = {
  sky: '<path d="M4 17L9 6l5 8 6-9"/><circle cx="4" cy="17" r="2"/><circle cx="9" cy="6" r="2"/><circle cx="14" cy="14" r="2"/><circle cx="20" cy="5" r="2"/>', map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>', night: '<path d="M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z"/><path d="M17 3v4M15 5h4"/>',
  cape: '<path d="M8 4h8l5 16-5-2-4 3-4-3-5 2z"/><path d="M8 4q4 4 8 0"/>', book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6"/>', cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4q0 5 3.5 5.5M17 5h3q0 5-3.5 5.5M12 14v4M8 20h8"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>', back: '<path d="M15 5l-7 7 7 7"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', pause: '<path d="M9 6v12M15 6v12"/>', play: '<path d="M8 5l11 7-11 7z"/>',
  install: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>', share: '<path d="M12 15V4m0 0l-4 4m4-4l4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9.2a2.8 2.8 0 0 1 5.2 1.3c0 1.8-2.6 2.1-2.6 3.7"/><circle cx="12" cy="17.3" r=".7" fill="currentColor"/>'
};
const ui = (k, s = 26) => `<svg class="ui" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${UI[k]}</svg>`;
const CROWN = '<svg class="cr" viewBox="0 0 48 36" aria-hidden="true"><path d="M5 31L2 9l12 9L24 3l10 15 12-9-3 22z"/><circle cx="24" cy="23" r="3.4"/></svg>';
