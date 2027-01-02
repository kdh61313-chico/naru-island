'use strict';
// ───────── 첫 화면: 새벽 바다를 건너 작은 섬에 닿는 짧은 장면 ─────────
const MAKING = '어떤 사람으로 시작할까요?', VERSION = '2.16.0';
let zoomAdd = 0; // 첫 화면에서만 쓰는 확대
const Title = { t: 0, look: null, key: '', turn: 0, joy: -9, mx: 0, my: 0, sx: 0, sy: 0, fish: null, fishT: 5, hens: [] };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { Title.mx = e.clientX / innerWidth - .5; Title.my = e.clientY / innerHeight - .5; } }, { passive: true });

// ── 이 장면에만 나오는 그림 ──
const lightHouse = () => spr('lhouse', 52, 112, 26, 104, g => {
  g.e(26, 101, 20, 8, '#8d91a2').e(26, 99, 18, 7, '#b4b8c6');
  const w = y => 9 + (y - 34) * .085; for (let y = 34; y < 101; y++) { const r = w(y), band = Math.floor((y - 34) / 13.4) % 2; for (let x = Math.round(26 - r); x < Math.round(26 + r); x++) { const k = (x + .5 - 26) / r, c = band ? '#e2553f' : '#fbf0dc'; g.p(x, y + Math.round(Math.sqrt(1 - k * k) * 3 - 1), k > .55 ? dark(c, .3) : k > .1 ? dark(c, .1) : k < -.75 ? dark(c, .08) : c); } }
  g.r(23, 88, 7, 13, '#6b4430').r(24, 89, 5, 12, '#8f5f3f').r(24, 63, 4, 6, '#5a4a68').r(25, 64, 2, 4, '#ffe9a8').r(24, 45, 4, 6, '#5a4a68').r(25, 46, 2, 4, '#ffe9a8');
  g.e(26, 35, 14, 4.4, '#4a3d5c').e(26, 33.4, 13, 3.6, '#75688a'); for (let x = 14; x <= 38; x += 4) g.r(x, 28, 1, 6, '#4a3d5c'); g.r(14, 28, 25, 1, '#75688a');
  g.r(19, 19, 14, 15, '#4a3d5c').r(20, 20, 12, 13, '#fff2b0').r(23, 20, 1, 13, '#d8b45a').r(28, 20, 1, 13, '#d8b45a').poly([[26, 6], [37, 20], [15, 20]], (x, y) => (x > 27 ? '#b83f30' : '#e2553f')).r(25, 2, 2, 6, '#75688a'); g.out(); });
const ferry = () => isoSpr('ferry', 84, 108, 42, 84, 1, i => {
  const hull = (s, k, y0, x, y, c) => (y - y0 < 2 ? '#fff2d6' : (y - y0 | 0) === 5 ? dark(c, .2) : c);
  i.box(-.75, .08, 1.35, .92, 0, 8, '#d0563f', '#a9714a', hull).box(1.35, .2, 1.6, .8, 2, 9, '#d0563f', '#a9714a', hull).box(-.7, .14, -.45, .86, 8, 10, '#e0ae74').box(1, .14, 1.25, .86, 8, 10, '#e0ae74').box(.62, .44, .72, .54, 8, 52, '#8f5f3f'); }, g => {
  g.poly([[43, 12], [70, 42], [43, 50]], (x, y) => ((y - 12) % 13 < 3 ? '#ff9a78' : x > 58 ? '#f1dfbd' : '#fff6e2')).poly([[40, 18], [22, 46], [40, 48]], (x, y) => ((y - 18) % 13 < 3 ? '#e2806a' : '#e9d6b4')).poly([[43, 5], [54, 8], [43, 12]], '#ffcf4d'); });
const gull = f => spr('gull' + f, 18, 12, 9, 10, g => { g.r(7, 5, 5, 3, '#ffffff').r(12, 5, 2, 1, '#f2a03a').r(5, 6, 2, 1, '#cfd6e6'); if (f === 0) g.l(8, 5, 4, 1, '#fff', 2).l(9, 5, 12, 1, '#e4e9f4', 2); else if (f === 1) g.l(7, 5, 2, 4, '#fff', 2).l(10, 5, 15, 4, '#e4e9f4', 2); else g.l(7, 6, 3, 9, '#fff', 2).l(10, 6, 14, 9, '#e4e9f4', 2); g.out(); });

// ── 섬 만들기 ──
function makeTitleMap() {
  const m = new GMap('title', 84, 84), blob = (cx, cy, r, s) => { for (let y = 0; y < 84; y++) for (let x = 0; x < 84; x++) { const d = Math.hypot(x + .5 - cx, y + .5 - cy) + (noise(x / 2.6, y / 2.6, s) - .5) * 2.6, i = m.i(x, y); if (d < r) m.g[i] = d > r - 1.5 ? G.SAND : G.GRASS; } };
  blob(34, 33.5, 8.4, 5); blob(24, 15, 3, 8); blob(53, 26, 3.4, 11); blob(58, 47, 2.6, 17); blob(36, 12, 2.4, 23);
  for (let y = 24; y < 42; y++) for (let x = 24; x < 43; x++) { const i = m.i(x, y); if (m.g[i] !== G.GRASS) continue; const d = Math.hypot(x - 30.5, y - 28.5); if (d < 4.1) m.z[i] = 1; if (d < 2.4) m.z[i] = 3; }
  for (let y = 27; y < 33; y++) for (let x = 34; x < 40; x++) if (m.in(x, y)) { const i = m.i(x, y); m.g[i] = G.GRASS; m.z[i] = 0; }
  stampPlan(m, PLANS.cabin, 34, 27, 2);
  const b = (x, y, id, r = 0) => m.put(x, y, { t: 'b', id, r }), path = (x, y) => { const i = m.i(x, y); if (m.g[i] !== G.WATER) m.fl[i] = 6; };
  for (let y = 32; y < 41; y++) path(36, y); path(35, 34); path(34, 34); m.put(30, 28, { t: 'light' });
  for (let y = 40; y < 45; y++) for (const x of [36, 37]) { const i = m.i(x, y); m.fl[i] = 9; m.z[i] = 0; } for (let y = 38; y < 45; y++) for (const x of [36, 37]) if (m.water(x, y)) m.fl[m.i(x, y)] = 9;
  b(38, 39, 'streetlamp'); b(35, 40, 'streetlamp'); b(33, 35, 'campfire'); b(39, 33, 'flowers_r'); b(39, 32, 'flowers_y'); b(33, 32, 'barrel'); b(38, 36, 'signpost'); b(33, 31, 'crate');
  for (const [x, y, k, v] of [[31, 33, 'blossom', 0], [28, 32, 'blossom', 1], [40, 30, 'oak', 1], [40, 35, 'blossom', 2], [32, 25, 'pine', 0], [35, 25, 'pine', 1], [28, 36, 'palm', 0], [38, 25, 'birch', 0], [24, 14, 'pine', 1], [25, 16, 'pine', 0], [53, 25, 'palm', 1], [52, 27, 'palm', 0], [58, 47, 'palm', 1], [36, 12, 'pine', 2], [27, 29, 'pine', 2]]) if (m.ground(x, y) !== G.WATER) m.put(x, y, { t: 'tree', k, v });
  for (const [x, y] of [[29, 34], [30, 34], [29, 35], [30, 35], [31, 35]]) if (!m.at(x, y)) { m.g[m.i(x, y)] = G.SOIL; m.put(x, y, { t: 'crop', id: (x + y) % 2 ? 'strawberry' : 'turnip', d: 99, w: 1 }); }
  const r = (x, y) => hash(x, y, 77); for (let y = 0; y < 84; y++) for (let x = 0; x < 84; x++) { if (m.at(x, y) || m.floor(x, y) || m.roof(x, y)) continue; const g = m.ground(x, y), q = r(x, y); if (g === G.GRASS && q < .3) m.put(x, y, { t: q < .14 ? 'wild' : 'tuft', v: Math.floor(q * 90) % 3 }); else if (g === G.SAND && q < .06 && Math.hypot(x - 37, y - 40) > 4) m.put(x, y, { t: 'rock', v: x % 3 }); }
  return m;
}
const WALK = [[36.6, 41.6], [36.5, 37.5], [36.5, 35.6], [34.6, 35.6]];
/** 배에서 내려 모닥불까지: 지금 어디에 어떤 모습으로 있는지 */
function heroAt() {
  const t = Title.t, k = clamp(t / 5.4, 0, 1), by = 43.1 + 21 * Math.pow(1 - k, 2.2), boat = [34.6, by]; if (t < 5.5) return { boat, x: boat[0] + .5, y: by + .2, up: 9, f: 0, sx: 1, back: true };
  if (t < 6.1) { const q = (t - 5.5) / .6; return { boat, x: 35.1 + 1.5 * q, y: 43.3 - 1.7 * q, up: 9 * (1 - q) + Math.sin(q * 3.14) * 13, f: 'r1', sx: 1, back: false }; }
  let d = (t - 6.1) * 2.5; for (let i = 0; i + 1 < WALK.length; i++) { const [a, b] = WALK[i], [c, e] = WALK[i + 1], l = Math.hypot(c - a, e - b); if (d < l) return { boat, x: a + (c - a) * d / l, y: b + (e - b) * d / l, up: 0, f: 'w' + Math.floor(t * 11) % 8, sx: (c - a) - (e - b) > 0 ? 1 : -1, back: (c - a) + (e - b) < 0, go: 1 }; d -= l; }
  return { boat, x: WALK[3][0], y: WALK[3][1], up: 0, f: d > 3 ? 4 : 0, sx: -1, back: false, home: 1 };
}
const baseZ = () => Math.round(Math.min(innerWidth, innerHeight * 1.3) * (window.devicePixelRatio || 1) / 310);
/** 첫 화면은 섬 전체가, 꾸밀 때는 사람이 크게 보이게 */
function titleZoom() { const w = innerWidth * (window.devicePixelRatio || 1), b = baseZ(); return maker() ? (innerWidth < 760 ? 1 : 2) : Math.max(1, Math.round(innerWidth < 760 ? w / 330 : w / 600)) - b; }
const maker = () => panelOpen === MAKING;
function titleTick(dt) {
  Title.t += dt; if (calm) Title.t = Math.max(Title.t, 30); const T0 = Title.t;
  // 새벽에서 아침으로 빠르게 밝아진 뒤, 하루가 천천히 흐른다
  S.t = maker() ? 1000 : calm ? 385 : T0 < 7 ? 296 + 130 * (1 - Math.pow(1 - T0 / 7, 2)) : 426 + ((T0 - 7) * 5) % 1440; if (S.t >= 1440) S.t -= 1440;
  const want = titleZoom(); if (want !== zoomAdd) { Title.z = (Title.z || 0) + dt; if (Title.z > .06 || calm) { Title.z = 0; zoomAdd += Math.sign(want - zoomAdd); const x = cam.x, y = cam.y; resize(); cam.snap = false; cam.x = x; cam.y = y; } }
  const L = maker() ? nw?.look : Title.look, key = JSON.stringify(L) + (nw?.origin || ''); if (maker() && Title.key && key !== Title.key) { Title.joy = T0; burst(36.6, 41.2, 14, 16, { c: ['#ffd45e', '#ff8fbe', '#8fe8f0', '#fff6d8'], v: 34, up: 60, d: .9, k: 'spark' }); } Title.key = maker() ? key : '';
  if (!maker()) Title.pose = 0; else Title.pose = (Title.pose || 0) + dt;
  if (!calm && (Title.fishT -= dt) < 0) { Title.fishT = 4 + Math.random() * 5; Title.fish = { x: 27 + Math.random() * 5, y: 43 + Math.random() * 6, t: 0 }; burst(Title.fish.x, Title.fish.y, -3, 10, { c: ['#eafcff', '#9fe3ee'], v: 18, up: 50 }); }
  if (Title.fish && (Title.fish.t += dt) > .9) { burst(Title.fish.x + .9, Title.fish.y - .9, -3, 14, { c: ['#eafcff', '#9fe3ee'], v: 24, up: 60 }); Title.fish = null; }
  const h = heroAt(); if (T0 < 5.4 && !calm && Math.random() < dt * 14) burst(h.boat[0] + .5, h.boat[1] + 1.5, -4, 2, { c: ['#eafcff', '#bfeef5'], v: 12, up: 12, g: 40, d: .8, w: 10 });
  for (const n of Title.hens) { if ((n.w -= dt) < 0) { n.w = 1.5 + Math.random() * 3; n.go = !n.go; n.tx = 32 + Math.random() * 3; n.ty = 36.4 + Math.random() * 1.6; } if (n.go) { const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy); if (d < .1) n.go = false; else { n.x += dx / d * dt * .7; n.y += dy / d * dt * .7; n.sx = dx - dy > 0 ? 1 : -1; } } }
}
/** 카메라: 배를 따라오다 섬을 보여 주고, 사람을 꾸밀 때는 다가간다 */
function titleCam(dt, snap) {
  const h = heroAt(), wide = innerWidth >= 760 && VW > VH * 1.1, mk = maker(), k = smooth(clamp((Title.t - 1.2) / 4.6, 0, 1)); let [x, y] = iso(34, 34), fx = wide ? .69 : .52, fy = wide ? .57 : .56; const [bx, by] = iso(h.boat[0], h.boat[1]);
  x = bx + (x - bx) * k; y = by - 30 + (y - by + 30) * k; if (mk) { [x, y] = iso(36.6, 41.2); y -= 14; fx = wide ? .2 : .5; fy = wide ? .56 : .2; }
  const e = 1 - Math.exp(-dt * 3); Title.sx += (Title.mx * 9 - Title.sx) * e; Title.sy += (Title.my * 6 - Title.sy) * e; if (calm) Title.sx = Title.sy = 0;
  const X = x - (fx - .5) * VW + (mk ? 0 : Title.sx), Y = y - (fy - .5) * VH + (mk ? 0 : Title.sy), q = snap || Title.t < .1 ? 1 : 1 - Math.exp(-dt * (mk ? 9 : 6)); cam.x += (X - cam.x) * q; cam.y += (Y - cam.y) * q;
}
function titleDraw(m, CX, CY, ekey, lights) {
  const at = (x, y, z = 0) => { const [a, b] = iso(x, y), s = fr(b - z - CY); gz = z; gy = s; return [fr(a - CX), s]; }, h = heroAt(), mk = maker(), bob = calm ? 0 : Math.round(Math.sin(T * 1.7) * 1.3), night = skyNow().uNight;
  let [x, y] = at(h.boat[0] + .5, h.boat[1] + .5, -4); y += bob; push(ekey(h.boat[0] + .5, h.boat[1] + .5) + .3, ferry(), x, y + 8); if (night > .1) { lamp(lights, x + 1, y - 18, 40, '#ffc070'); }
  const look = mk ? nw.look : Title.look; if (look) { let o = h, f = o.f, back = o.back, sx = o.sx, up = o.up; if (mk) { o = { x: 36.6, y: 41.2 }; up = 0; const p = Title.pose % 9; f = p > 6.2 ? 'w' + Math.floor(T * 11) % 8 : 0; back = p > 7.2 && p < 8; sx = p > 6.8 && p < 7.9 ? -1 : 1; const j = T0joy(); if (j < .9) { f = 'j' + Math.floor(T * 9) % 4; back = false; sx = 1; up = Math.abs(Math.sin(j / .45 * 3.1416)) * 9; } }
    [x, y] = at(o.x, o.y, o.up > 5 && !mk && Title.t < 6 ? -4 : zOf(Math.floor(o.x), Math.floor(o.y))); up = Math.round(up + (Title.t < 5.5 && !mk ? -bob : 0)); if (f === 0) f = blink(1) && !back ? 'ib' : calm ? 'i0' : 'i' + Math.floor(T * 1.9) % 4; else if (f === 4) f = blink(1) ? 'sb' : 's'; const key = ekey(o.x, o.y) + (o.up > 5 && !mk ? .55 : 0), q = moveOf(o, false, 0, f === 4); if (Title.t > 5.5 || mk) push(key - .001, shadow(7, 3), x, y); push(key, personSprite(look, back, f), x, y - up + 1, sx < 0);
    if (mk) { const G0 = { farmer: ['hoe', 'strawberry', 'corn'], angler: ['rod', 'mackerel', 'lemon'], artisan: ['build', 'wood', 'sugar'], explorer: ['pick', 'herb', 'wildberry'], drifter: ['bike', 'melon', 'herb'] }[nw.origin]; [[37.4, 40.6], [37.5, 42.1], [36.35, 42.6]].forEach(([a, b], i) => { const [u, v] = at(a, b, 0), n = calm ? 0 : Math.round(Math.abs(Math.sin(T * 2.2 + i)) * 2.4 + Math.max(0, 1 - T0joy() * 2) * 12); push(ekey(a, b) - .001, shadow(5, 2), u, v); push(ekey(a, b), i ? iconSprite(G0[i]) : toolSprite(G0[0]), u, v - n - (i ? 0 : 8)); }); lamp(lights, x + 6, y - 26, 60, '#ffd9a8', .15); } }
  for (const n of Title.hens) { [x, y] = at(n.x, n.y, zOf(n.x, n.y)); const q = moveOf(n, n.go, T * 5); push(ekey(n.x, n.y) - .002, shadow(7, 3), x, y); push(ekey(n.x, n.y), animalSprite('chicken', beastN(n, 10), false), x, y - Math.round(q?.up || 0), n.sx < 0, null, q); }
  { const [u, v] = at(30.5, 28.8, 24); if (night > .15) { const a = T * .8; lamp(lights, u, v - 72, 64, '#ffe9a0', 1.1 * night); if (!calm) for (const [d, r] of [[70, 34], [125, 48]]) lamp(lights, u + Math.cos(a) * d, v - 10 + Math.sin(a) * d * .5, r, '#ffe9b0', .75 * night); } }
  { const [u, v] = at(36.4, 29.5, 0); if (!calm) for (let k = 0; k < 4; k++) { const q = (T * .22 + k / 4) % 1; push(75, puff(q < .5 ? 3 : 2), Math.round(u + Math.sin(q * 5 + k) * 4 + q * 12), Math.round(v - 46 - q * 34)); } }
  if (Title.fish) { const f = Title.fish, k = f.t / .9; [x, y] = at(f.x + k * .9, f.y - k * .9, 0); push(ekey(f.x, f.y) + 2, iconSprite('mackerel'), x, y - Math.round(Math.sin(k * 3.14) * 26), false, null, { sh: .6 - k * 1.2 }); }
  if (!calm) for (let k = 0; k < 4; k++) { const a = T * (.2 + k * .03) + k * 1.7, gx = 33 + Math.cos(a) * (9 + k * 2), gy2 = 36 + Math.sin(a) * (7 + k), [u, v] = at(gx, gy2, 0), fl = Math.sin(T * .6 + k * 2) > .2 ? 1 : [0, 1, 2, 1][Math.floor(T * 7 + k) % 4]; push(90 + k, gull(fl), u, v - 74 - k * 9 - Math.round(Math.sin(T + k) * 3), -Math.sin(a) - Math.cos(a) < 0); }
}
/** 밤에 바다를 훑는 등대 빛 */
function titleBeam() {
  const n = skyNow().uNight; if (n < .25 || maker()) return; const a = T * .8, [x, y] = toCss(30.5, 28.8, 24 + 74), len = VW * Z * .75; ox.save(); ox.globalCompositeOperation = 'lighter';
  for (const k of [0, 3.1416]) { const c = Math.cos(a + k), s = Math.sin(a + k) * .5, far = Math.hypot(c, s), px = -s / far, py = c / far, w = len * (.07 + .05 * Math.abs(s)), g = ox.createLinearGradient(x, y, x + c * len, y + s * len); g.addColorStop(0, `rgba(255,236,170,${.34 * n})`); g.addColorStop(.35, `rgba(255,232,160,${.13 * n})`); g.addColorStop(1, 'rgba(255,232,160,0)'); ox.fillStyle = g; ox.beginPath(); ox.moveTo(x - px * 3 * Z, y - py * 3 * Z); ox.lineTo(x + c * len - px * w, y + s * len - py * w); ox.lineTo(x + c * len + px * w, y + s * len + py * w); ox.lineTo(x + px * 3 * Z, y + py * 3 * Z); ox.fill(); }
  ox.restore();
}
const T0joy = () => Title.t - Title.joy;

// ── 섬처럼 생긴 글자 ──
/** 풀 덮인 흙 글자. 겹겹이 칠한 둥근 글자에 꽃을 얹는다 */
function logoLetter(n, s) {
  const c = '나루섬'[n], [g0, g1] = [['#b5ec86', '#6cc45c'], ['#8fdc78', '#45a558'], ['#ffdc84', '#f0a04c'], ['#ffffff', '#d4e6f8']][s], T = (a, dy = 0) => `<text x="100" y="${158 + dy}" text-anchor="middle" font-family="Jua" font-size="172" stroke-linejoin="round" ${a}>${c}</text>`, fl = (x, y, r, a, k = '#ffd45e') => `<g transform="translate(${x} ${y})">${[0, 1, 2, 3, 4].map(i => `<circle cx="${(Math.cos(i * 1.257 - 1.57) * r).toFixed(1)}" cy="${(Math.sin(i * 1.257 - 1.57) * r).toFixed(1)}" r="${r * .72}" fill="${a}"/>`).join('')}<circle r="${r * .6}" fill="${k}"/></g>`;
  return `<svg viewBox="0 0 200 206" aria-hidden="true"><defs><linearGradient id="lg${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#ffe6bd"/></linearGradient><linearGradient id="lh${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g0}"/><stop offset="1" stop-color="${g1}"/></linearGradient></defs>${T('fill="#96573c" stroke="#96573c" stroke-width="18"', 13)}${T('fill="#c98659" stroke="#c98659" stroke-width="18"', 6)}${T(`fill="url(#lh${n})" stroke="url(#lh${n})" stroke-width="18"`)}${T(`fill="url(#lg${n})" stroke="url(#lg${n})" stroke-width="2"`)}${s === 3 ? '' : [fl(42, 50, 9, '#ff9cc0'), fl(150, 34, 8, '#ffffff') + fl(40, 176, 7, '#ffb08c'), fl(160, 52, 9, '#ffe27a', '#ff9a5c')][n]}</svg>`;
}

/** 제목 글자를 점으로 찍는다: 짙은 테두리, 흙, 풀, 밝은 글자 순서 */
async function logo3(b, n, s) {
  try { await document.fonts.load('60px Jua', '나루섬'); } catch (e) { /* 글꼴이 없으면 있는 것으로 그린다 */ }
  const W = 66, H = 68, c = '나루섬'[n], [g0, g1, g2] = [['#b8f07c', '#68c850', '#3c9844'], ['#98e878', '#48b058', '#2c8048'], ['#ffdc78', '#f09c40', '#c86830'], ['#ffffff', '#d0e4f8', '#98b8dc']][s], out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d');
  const lay = (w, dy, f) => { const a = document.createElement('canvas'); a.width = W; a.height = H; const g = a.getContext('2d', { willReadFrequently: true }); g.font = '56px Jua'; g.textAlign = 'center'; g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#000'; if (w) { g.lineWidth = w; g.strokeText(c, W / 2, 50 + dy); } g.fillText(c, W / 2, 50 + dy); const d = g.getImageData(0, 0, W, H), q = d.data, at = (x, y) => y >= 0 && y < H && q[(y * W + x) * 4 + 3] > 127; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) { o.fillStyle = f(x, y, at); o.fillRect(x, y, 1, 1); } };
  for (const dy of [0, 3, 6, 8]) lay(13, dy, () => '#3c2434'); for (let k = 7; k > 0; k--) lay(9, k, (x, y) => (k > 5 ? '#7c4430' : hash(x >> 1, y >> 1, 3) > .8 ? '#e0a068' : '#b87048'));
  lay(9, 0, (x, y, at) => (!at(x, y - 1) ? lite(g0, .4) : !at(x, y + 1) || !at(x, y + 2) && hash(x >> 1, 7) > .4 ? g2 : hash(x >> 1, y >> 1, 9) > .86 ? g0 : y < 26 ? g0 : g1)); lay(1, 1, () => mix(g2, '#5c3428', .4)); lay(1, 0, (x, y, at) => (!at(x, y - 1) ? '#ffffff' : !at(x, y + 1) ? '#f4c890' : y > 36 ? '#ffeccc' : '#fffaf0'));
  if (s !== 3) for (const [x, y, p] of [[[12, 13, '#ff8cb8']], [[51, 9, '#ffffff'], [14, 56, '#ffb08c']], [[55, 15, '#ffe27a']]][n]) { o.fillStyle = '#3c2434'; o.fillRect(x - 3, y - 2, 7, 5); o.fillRect(x - 2, y - 3, 5, 7); o.fillStyle = p; o.fillRect(x - 2, y - 1, 5, 3); o.fillRect(x - 1, y - 2, 3, 5); o.fillStyle = p === '#ffe27a' ? '#f08840' : '#ffc83c'; o.fillRect(x, y, 1, 1); o.fillRect(x - 1, y, 3, 1); o.fillRect(x, y - 1, 1, 3); }
  out.className = 'pix9'; out.setAttribute('aria-hidden', 'true'); const v = b.firstElementChild; if (v && b.isConnected) { v.replaceWith(out); b.style.setProperty('--m', `url(${out.toDataURL()})`); }
}

// ── 화면 ──
function titleKeys(e) { // 위아래 키로 고른다
  if (running || panelOpen || !/^(Arrow(Up|Down)|KeyW|KeyS)$/.test(e.code)) return; const L = [...document.querySelectorAll('#title .btns button')], i = L.indexOf(document.activeElement), d = /Up|KeyW/.test(e.code) ? -1 : 1; if (L.length) { e.preventDefault(); L[(i + d + L.length) % L.length].focus(); sfx('pick'); }
}
addEventListener('keydown', titleKeys);
function showTitle(quick) {
  running = false; netStop(); $('hud').hidden = true; $('title').hidden = false; const has = readSave(); let sv = null; try { sv = has && JSON.parse(has).S; } catch (e) { /* 못 읽는 저장은 이어하기를 눌렀을 때 알린다 */ }
  M.title ??= makeTitleMap(); const look0 = { hair: 1, hc: HAIRC[1], sc: SKIN[1], shirt: SHIRT[0], pants: PANTS[0] };
  S = { v: 1, day: sv?.day || 0, t: 300, map: 'title', cut: {}, picked: [], stele: [], weather: 'sun', news: {}, look: sv?.look || look0, energy: 100, skills: {}, demo: 1, riding: false, npc: {}, inv: {}, book: {}, tools: TOOL0(), museum: {}, animals: [], workers: [], mined: {}, best: 0, floor: 1, harb: 0, music: sv ? sv.music : 1, sound: sv ? sv.sound : 1 };
  Object.assign(Title, { t: quick ? 40 : 0, look: S.look, key: '', joy: -9, fish: null, hens: [{ x: 33, y: 37, w: 1, sx: 1 }, { x: 34.4, y: 37.4, w: 2, sx: -1 }] }); P.x = P.y = 2; P.path = P.sit = P.act = null; P.z = null; P.moving = false; bugs = []; floats = []; fishing = null; target = null; zoomAdd = titleZoom(); resize();
  const s = season(), cnt = sv ? `${yearOf()}년째 ${SEASONS[s]} ${dayOf()}일` : '';
  $('title').innerHTML = `<div class="logo"><h1 aria-label="나루섬">${[0, 1, 2].map(i => `<span aria-hidden="true" style="--i:${i}"><b></b></span>`).join('')}</h1><p>내 섬에서, 하고 싶은 대로</p></div>
  <div class="btns">${has ? `<button type="button" class="go card" id="cont">${sv?.look ? `<img alt="" src="${manUrl(sv.look, false, 0)}">` : ''}<span><b>이어서 하기</b>${sv ? `<small>${esc(sv.isle || '')}의 ${esc(sv.name || '')}</small><small>${cnt} · ${Math.round(sv.coin || 0).toLocaleString()}코인</small>` : ''}</span></button>` : ''}<button type="button" id="new" class="${has ? 'plain' : 'go'}">${has ? '새로 시작하기' : '시작하기'}</button>${document.fullscreenEnabled && fine ? '<button type="button" id="full" class="plain">전체 화면</button>' : ''}</div><footer>${fine ? '<span><kbd>↑</kbd><kbd>↓</kbd> 고르기 <kbd>Enter</kbd> 정하기</span>' : ''}<span>${VERSION}</span></footer>`;
  document.querySelectorAll('#title h1 b').forEach((b, i) => { b.innerHTML = logoLetter(i, s); logo3(b, i, s); });
  $('title').classList.toggle('quick', !!quick); $('title').onpointerdown = () => { audioStart(); if (Title.t < 6 && !calm) $('title').classList.add('quick'); };
  if ($('cont')) $('cont').onclick = () => { audioStart(); hooks.fade(() => { try { importSave(has); enter(); } catch (e) { toast('저장을 읽지 못했어요. 새로 시작해 주세요.'); } }); };
  $('new').onclick = () => { audioStart(); if (has) return panel('새로 시작할까요?', '<p>지금 저장된 섬은 새 섬으로 바뀌어요. 남겨두고 싶다면 이어서 한 뒤 설정에서 저장 글을 먼저 복사해 두세요.</p><div class="acts"><button type="button" class="go" id="y">새로 시작</button><button type="button" class="plain" id="n">돌아가기</button></div>', { small: 1, bind: () => { $('y').onclick = openNew; $('n').onclick = closeTitlePanel; } }); openNew(); };
  if ($('full')) $('full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };
  if (fine) ($('cont') || $('new')).focus({ preventScroll: true });
}


function closeTitlePanel() { closePanel(); }
