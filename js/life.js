'use strict';
// ───────── 움직임: 흔들림, 튀어나옴, 먼지와 물방울, 쓰러지는 나무, 반딧불 ─────────
const born = new WeakMap(), touchAt = new WeakMap(); let fx = [], felled = [], indoor = 0, gust = 0;
const FXMAX = 420, flyers = [];
/** 통통 튀며 제자리를 찾는 곡선 */
const springy = t => (t >= 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 9.5));
const dotSprite = (c, n) => spr(`dot${c}${n}`, n, n, n >> 1, n - 1, g => g.r(0, 0, n, n, c)), sparkSprite = (c, n) => spr(`spark${c}${n}`, n, n, n >> 1, n - 1, g => g.r(0, 0, n, n, c)), flakeSprite = (c, f) => spr(`dot${c}f${f}`, 3, 3, 1, 2, g => (f ? g.r(0, 1, 3, 1, c) : g.r(1, 0, 1, 2, c).p(0, 1, c)));
/** 알갱이를 뿌린다. x, y는 칸 좌표, z는 화면 높이 */
function burst(x, y, z, n, o) { if (calm) n = Math.min(n, 3); const [a, b] = iso(x, y); for (let k = 0; k < n && fx.length < FXMAX; k++) { const A = Math.random() * 6.283, v = (o.v ?? 26) * (.4 + Math.random() * .8); fx.push({ m: S.map, x: a + (Math.random() - .5) * (o.w ?? 6), y: b + (Math.random() - .5) * (o.w ?? 6) * .5, z: z + Math.random() * (o.h ?? 4), vx: Math.cos(A) * v, vy: Math.sin(A) * v * .5, vz: (o.up ?? 40) * (.5 + Math.random() * .8), g: o.g ?? 150, l: 0, d: (o.d ?? .7) * (.7 + Math.random() * .6), c: Array.isArray(o.c) ? pick(o.c) : o.c, n: o.n ?? (Math.random() < .4 ? 2 : 1), k: o.k || 'dot', dr: o.dr || 0 }); } }
const zOf = (x, y) => cur().px(Math.floor(x), Math.floor(y));
const front = (d = .75) => [P.x + (P.dx || 0) * d, P.y + (P.dy || 0) * d];
{ // 소리가 나는 순간에 맞춰 알갱이도 튄다
  const old = hooks.sfx; hooks.sfx = n => { old(n); if (!S || !running) return; const [x, y] = front(), z = zOf(x, y), s = viewSeason();
    if (n === 'chop') { burst(x, y, z + 10, 9, { c: ['#e3b77c', '#c98d55', '#f3dcae'], v: 38 }); burst(x, y, z + 40, 7, { c: [LEAF.oak[s] || '#f7fbff', '#7cbd58'], v: 16, up: 6, g: 26, d: 1.6, w: 26, k: 'flake' }); }
    if (n === 'mine') { burst(x, y, z + 8, 8, { c: ['#c3c7d2', '#8d91a2', '#6c7084'], v: 40 }); burst(x, y, z + 9, 5, { c: ['#ffe08a', '#ffb23a'], v: 60, up: 55, d: .35, k: 'spark', n: 1 }); }
    if (n === 'dig') burst(x, y, z + 1, 10, { c: ['#8f5a3c', '#a86d48', '#6b3f30'], v: 24 }); if (n === 'water') burst(x, y, z + 14, 18, { c: ['#cfeeff', '#8fd4f0'], v: 14, up: 8, w: 18, d: .5 }); if (n === 'leaf') burst(x, y, z + 10, 12, { c: [LEAF.oak[s] || '#f7fbff', '#5aa84c'], v: 22, up: 24, g: 40, d: 1.2, k: 'flake' });
    if (n === 'build') burst(x, y, z, 14, { c: ['#fff3dc', '#e8d8b8'], v: 34, up: 10, g: 10, d: .6, w: 20, n: 2 }); if (n === 'level' || n === 'catch') P.joy = T + 1; if (n === 'level') burst(P.x, P.y, zOf(P.x, P.y) + 20, 26, { c: ['#ffd45e', '#ff8fbe', '#8fe8f0', '#fff6d8'], v: 46, up: 80, d: 1.3, k: 'spark' }); if (n === 'catch' && fishing) burst(fishing.x + .5, fishing.y + .5, -3, 20, { c: ['#eafcff', '#9fe3ee'], v: 30, up: 75 });
    if (n === 'cast') setTimeout(() => fishing && burst(fishing.x + .5, fishing.y + .5, -3, 9, { c: '#eafcff', v: 18, up: 45 }), 300); if (n === 'bite' && fishing) burst(fishing.x + .5, fishing.y + .5, -3, 12, { c: '#eafcff', v: 22, up: 55 }); if (n === 'net') burst(x, y, z + 12, 5, { c: '#ffffff', v: 30, up: 10, g: 20, d: .35, n: 1 }); if (n === 'cook') burst(x, y, z + 18, 12, { c: '#fff8ee', v: 8, up: 26, g: -8, d: 1.2, n: 2 }); if (n === 'eat') burst(P.x, P.y, zOf(P.x, P.y) + 18, 5, { c: '#ffd9a0', v: 14, up: 18 }); };
  const put = GMap.prototype.put, del = GMap.prototype.del; GMap.prototype.put = function (x, y, o) { if (running && !busy && o && typeof o === 'object') born.set(o, T); return put.call(this, x, y, o); };
  GMap.prototype.del = function (x, y) { const o = this.at(x, y); if (running && !busy && o && this === cur() && Math.hypot(x - P.x, y - P.y) < 5) { if (o.t === 'tree') { const d = x + .5 - P.x - (y + .5 - P.y) < 0 ? -1 : 1; felled.push({ sp: treeSprite(o.k, viewSeason(), o.v), x, y, t: 0, d, z: this.px(x, y), m: S.map }); } else if (o.t === 'crop') burst(x + .5, y + .5, this.px(x, y) + 4, 8, { c: ['#5cb04a', '#7cc65a', '#ffe08a'], v: 22, up: 36, k: 'flake', g: 60, d: .9 }); else if (['rock', 'ore', 'cryst', 'cactus'].includes(o.t)) burst(x + .5, y + .5, this.px(x, y) + 5, 18, { c: o.t === 'cryst' ? ['#8fe8f0', '#c99cf5', '#ffffff'] : ['#c3c7d2', '#8d91a2', '#a4a8b6'], v: 46, up: 60, n: 2, k: o.t === 'cryst' ? 'spark' : 'dot' }); else if (o.t === 'forage' || o.t === 'drop') burst(x + .5, y + .5, this.px(x, y) + 3, 6, { c: ['#fff6d8', '#ffd45e'], v: 18, up: 30, d: .5, k: 'spark', n: 1 }); } return del.call(this, x, y); };
}
/** 바람에 기우는 정도 */
const breeze = (x, y, k) => (calm ? 0 : (Math.sin(T * 1.25 + x * .55 + y * .3) * .6 + Math.sin(T * 2.7 + x * .9) * .25 + gust) * k * (wxNow() === 'storm' ? 3.4 : wxNow() === 'wind' ? 2.5 : 1));
/** 놓이는 순간 통통 튀게 */
function popIn(o, base) { const t0 = born.get(o); if (t0 == null || calm) return base; const t = (T - t0) / .42; if (t >= 1) { born.delete(o); return base; } const k = springy(Math.max(0, t)), q = base || {}; return { ...q, sx: (q.sx || 1) * (1.6 - k * .6), sy: (q.sy || 1) * Math.max(.06, k) }; }
/** 스치면 눕는 풀 */
function brush(x, y, sh) { const d = Math.hypot(P.x - x - .5, P.y - y - .5); return d < 1 && running ? sh + ((x + .5 - P.x) - (y + .5 - P.y) >= 0 ? 1 : -1) * (1 - d) * .55 : sh; }
function moveOf(o, moving, walkT, ride) { if (calm || ride) return null; if (!moving) { const q = Math.sin(T * 2.3 + (o.x || 0) * 3); return { sy: 1 + q * .014, sx: 1 - q * .01 }; } const q = Math.abs(Math.sin(walkT * 1.5708)); return { sy: .965 + q * .06, sx: 1.03 - q * .05, sh: (o.sx < 0 ? -1 : 1) * .05, up: q * 1.6 }; }

let flyT = 0, stepT = 0, wasStep = 0;
function lifeTick(dt, CX, CY) {
  
  if (!running && !S.demo) return; const s = viewSeason(), nightish = S.t > 1130 || S.t < 320, m = cur(); indoor += ((inside.size ? 1 : 0) - indoor) * Math.min(1, dt * 6); gust = Math.sin(T * .37) * Math.sin(T * .23) * .7;
  if (P.moving && !calm) { const n = Math.floor(P.walkT * .5); if (n !== wasStep) { wasStep = n; const X = Math.floor(P.x), Y = Math.floor(P.y), g = m.ground(X, Y), f = m.floor(X, Y), z = m.px(X, Y); if (!inside.size) burst(P.x - (P.dx || 0) * .2, P.y - (P.dy || 0) * .2, z, S.riding ? 4 : 2, isWet(wxNow()) ? { c: '#cfeeff', v: 14, up: 26, d: .35, n: 1 } : { c: f ? '#e8dcc8' : g === G.SAND ? '#fbeabb' : g === G.SOIL ? '#bd8258' : s === 3 ? '#ffffff' : '#c9dca0', v: 9, up: 11, g: 26, d: .5, n: 2 }); } }
  // 낮에는 햇빛 속 꽃가루, 밤에는 반딧불
  if (S.map !== 'cave' && !calm && !isWet(wxNow()) && s !== 3) { const want = nightish ? (s < 2 ? 22 : 8) : 12; while (flyers.length < want) flyers.push({ x: CX + Math.random() * VW, y: CY + Math.random() * VH, k: Math.random() * 9, z: 6 + Math.random() * 26 }); if (flyers.length > want) flyers.length = want; } else flyers.length = 0;
  for (const p of flyers) { p.k += dt; p.x += Math.cos(p.k * .7) * 9 * dt; p.y += Math.sin(p.k * .9) * 5 * dt; if (p.x < CX - 20) p.x += VW + 40; if (p.x > CX + VW + 20) p.x -= VW + 40; if (p.y < CY - 20) p.y += VH + 40; if (p.y > CY + VH + 40) p.y -= VH + 60; }
  for (const p of fx) { p.l += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt; if (p.k === 'flake') { p.x += Math.sin(p.l * 7 + p.d * 9) * 12 * dt; if (p.vz < -16) p.vz = -16; } if (p.z < p.z0) p.z = p.z0; } fx = fx.filter(p => p.l < p.d && p.m === S.map); for (const f of felled) f.t += dt; for (const f of felled) if (!f.hit && f.t > .62) { f.hit = 1; quake(3); burst(f.x + .5 + f.d * 1.1, f.y + .5 - f.d * 1.1, f.z, 26, { c: ['#5aa84c', '#7cbd58', '#e3b77c'], v: 40, up: 40, w: 40, k: 'flake', g: 50, d: 1.2 }); } felled = felled.filter(f => f.t < 1.05 && f.m === S.map);
  shakeV = Math.max(0, shakeV - dt * 12);
}
let shakeV = 0; const quake = v => { if (!calm) shakeV = Math.max(shakeV, v); };
function drawFx(CX, CY, lights) {
  const ground = []; for (const p of fx) { const x = fr(p.x - CX), y = fr(p.y - p.z - CY); if (x < -8 || y < -8 || x > VW + 8 || y > VH + 8) continue; gz = 0; gy = p.y - CY; const key = p.y / 8 + .3; if (p.k === 'spark') push(key, sparkSprite(p.c, p.n), x, y); else if (p.k === 'flake') push(key, flakeSprite(p.c, Math.floor(p.l * 7) & 1), x, y); else push(key, dotSprite(p.c, p.l > p.d * .7 ? 1 : p.n), x, y); }
  for (const f of felled) { const [a, b] = iso(f.x, f.y), t = clamp(f.t / .62, 0, 1), q = t * t; gz = f.z; gy = b + 8 - f.z - CY; push(f.x + f.y + .42, f.sp, fr(a - CX), Math.round(gy + 2), false, null, { tilt: f.d * (q * 1.42 - (f.t > .62 && f.t < .8 ? Math.sin((f.t - .62) / .18 * 3.14) * .1 : 0)), k: f.t > .85 ? Math.max(.02, 1 - (f.t - .85) * 5) : 1 }); }
  if (!Gfx.on) return; const glowN = S.t > 1130 || S.t < 320; let n = 0; for (const p of flyers) { const on = !glowN || Math.sin(p.k * 1.9) > -.2; if (!on) continue; const x = fr(p.x - CX), y = fr(p.y - p.z - CY); gz = 0; gy = p.y - CY; if (glowN) { push(p.y / 8 + 1, glowSprite(), x, y); if (n++ < 8) lamp(lights, x, y, 10, '#c8ff70', .42); } else push(p.y / 8 + 1, dotSprite('#fff8dc', 1), x, y); }
}
const glowSprite = () => spr('glowbug', 2, 2, 1, 1, g => g.r(0, 0, 2, 2, '#d8ff7a'));

// ── 화면 보기 설정 (이 기기에만 저장) ──
const VIEW = { gfx: matchMedia('(pointer:coarse)').matches ? 1 : 2, zoom: 0, auto: 1 }; try { Object.assign(VIEW, JSON.parse(localStorage.getItem('naru.view') || '{}')); } catch (e) { /* 저장이 막힌 브라우저 */ }
const saveView = () => { try { localStorage.setItem('naru.view', JSON.stringify(VIEW)); } catch (e) { /* 무시 */ } };
function setGfx(q) { VIEW.gfx = q; Gfx.on = !!(Gfx.ok && q); Gfx.q = q || 1; document.body.classList.toggle('lit', Gfx.on); saveView(); }

/** 화면이 계속 버벅이면 빛 효과를 한 단계씩 낮춘다. 직접 고른 뒤에는 건드리지 않는다 */
let slowN = 0, slowS = 0;
function watchSpeed(ms) { if (!VIEW.auto || !Gfx.on || !running || document.hidden || ms > 400) return; slowS += ms; if (++slowN < 150) return; const a = slowS / slowN; slowN = slowS = 0; if (a > (VIEW.gfx === 2 ? 30 : 48)) { setGfx(VIEW.gfx - 1); toast('화면이 부드럽게 움직이도록 빛 효과를 낮췄어요. 설정에서 바꿀 수 있어요.'); } }

// ───────── 하루의 빛 ─────────
// [시각, 해 색, 하늘빛, 비치는 하늘, 밤 정도]
const SKY = [
  [0, [.13, .19, .42], [.085, .115, .26], [.05, .08, .2], 1], [290, [.13, .19, .42], [.085, .115, .26], [.05, .08, .2], 1], [345, [.85, .45, .42], [.24, .22, .36], [.6, .4, .45], .5], [395, [1.75, 1.02, .58], [.24, .26, .38], [.85, .7, .62], .08], [480, [1.9, 1.5, 1.02], [.29, .34, .44], [.55, .75, .95], 0],
  [720, [1.95, 1.7, 1.3], [.3, .36, .46], [.5, .74, 1.], 0], [960, [1.95, 1.55, 1.06], [.29, .34, .44], [.55, .74, .95], 0], [1065, [2.15, 1.12, .55], [.27, .25, .44], [1., .6, .5], .05], [1130, [1.35, .55, .42], [.23, .18, .4], [.85, .42, .42], .4], [1200, [.3, .24, .46], [.13, .14, .31], [.2, .16, .34], .88], [1260, [.13, .19, .42], [.085, .115, .26], [.05, .08, .2], 1], [1441, [.13, .19, .42], [.085, .115, .26], [.05, .08, .2], 1]];
const CAVEL = [[.43, .39, .47], [.3, .41, .56], [.42, .33, .6], [.53, .32, .31]];
function skyNow() {
  const t = S.t >= 1440 ? S.t - 1440 : S.t; let i = 0; while (i < SKY.length - 2 && t >= SKY[i + 1][0]) i++; const a = SKY[i], b = SKY[i + 1], k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), L = (p, q) => p.map((v, j) => v + (q[j] - v) * k), w = wxNow(), over = { rain: .75, storm: .9, fog: .6, snow: .5 }[w] || 0, gray = c => { const l = c[0] * .3 + c[1] * .59 + c[2] * .11; return c.map((v, j) => (v + (l * [.92, 1, 1.12][j] - v) * over)); };
  let sun = gray(L(a[1], b[1])).map(v => v * (1 - over * .72)), amb = gray(L(a[2], b[2])).map(v => v * (1 + over * .1)), sky = gray(L(a[3], b[3])); const n = a[4] + (b[4] - a[4]) * k, d = clamp((t - 330) / 840, 0, 1), day = n < .7;
  const sx = day ? 1.25 - d * 2.35 : -.55, sy = day ? .52 - Math.sin(d * 3.14) * .16 : .4, l = Math.hypot(sx * .85, 1.05, .42), uL = [-sx * .85 / l, 1.05 / l, .42 / l]; if (indoor > .01) amb = amb.map((v, j) => v + ([.36, .29, .22][j] - v * .2) * indoor * (.5 + .5 * (1 - n)));
  if (S.map === 'cave') { const c = CAVEL[themeNow()]; return { sun: [0, .4], uSunC: [0, 0, 0], uAmb: c, uSky: c.map(v => v * .8), uL: [-.3, .85, .42], uNight: 1, uCave: 1, uCloud: 0, uWet: .25, uSnow: 0, uFogC: c.map(v => v * .55), fog: [.0026, 30], exp: 1.25 }; }
  const morn = clamp(1 - Math.abs(t - 400) / 110, 0, 1), eve = clamp(1 - Math.abs(t - 1085) / 90, 0, 1);
  if (isRegion(S.map)) { const q = { snow: [.74, .8, .92], fog: [.62, .74, .84], islet: [1, 1, 1] }[S.map] || [.92, .8, .66]; sun = sun.map((v, j) => v * q[j]); amb = amb.map((v, j) => v * ({ snow: [.86, .92, 1.04], fog: [.8, .98, 1.06], islet: [1, 1, 1] }[S.map] || [.98, .86, .78])[j]); }
  return { sun: [sx, sy], uSunC: sun, uAmb: amb, uSky: sky, uL, uNight: Math.max(n, over * .25), uCave: 0, uCloud: over ? .25 : .5, uWet: isWet(w) ? 1 : 0, uSnow: viewSeason() === 3 ? 1 : 0,  uFogC: amb.map((v, j) => v * [.9, .97, 1.05][j] + sky[j] * .1), fog: S.map === 'fog' ? [.0026, 60] : w === 'fog' ? [.011, 60] : [.0009 + morn * .0046 + eve * .0028 + over * .0016 + n * .0009, 34], exp: .9 + n * .42, ...(S.map === 'title' && { fog: [.0007 + morn * .0008 + eve * .0014, 34], uSunC: sun.map((v, j) => v * [1.12, 1.03, .9][j]) }) };
}
