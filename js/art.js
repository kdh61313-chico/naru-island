'use strict';
// ───────── 도트 그림 엔진: 모든 그림을 코드로 한 점씩 찍는다 ─────────
const INK = '#33243a';
const rgb = h => h.length === 4 ? rgb('#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]) : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dark = (c, t = .25) => mix(c, '#2a1f45', t), lite = (c, t = .3) => mix(c, '#fff6d8', t);
const rngOf = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (x, y = 0, z = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647 ^ 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

// 그림은 예전 칸으로 적되, 한 칸을 HD x HD 개의 잔 점으로 나누어 찍는다
const HD = 2;
{ const di = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) { if (im.px && im.real) im = im.real; const k = im._k; if (k > 1) { if (a.length === 2) a.push(im.width / k, im.height / k); else if (a.length === 8) for (let i = 0; i < 4; i++) a[i] *= k; } return di.call(this, im, ...a); }; }
/** 그림 정의를 점이 아니라 모양(공, 통, 잎, 면, 상자)으로 적어 둔다. 3D 모형과 아이콘은 모두 여기서 만든다 */
class Cv { // 필요할 때만 그리는 그림판
  constructor(px) { this.px = px; this._k = RK; this.width = Math.round(px.w * RK); this.height = Math.round(px.h * RK); }
  get real() { if (!this._r) { const c = this._r = document.createElement('canvas'); c.width = this.width; c.height = this.height; c._k = RK; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(RK, RK); paintPx(x, this.px.R); } return this._r; }
  toDataURL() { return this.real.toDataURL(); } getContext(t) { return this.real.getContext(t); }
}
const RK = 4;
class Px {
  constructor(w, h) { this.w = w; this.h = h; this.k = HD; this.R = []; this._cv = new Cv(this); this.mk = null; }
  get cv() { return this._cv; }
  get x() { return this._x ??= new Rx(this); }
  add(o) { const c = o.c; if (typeof c === 'string' && c.length === 9 && c.endsWith('fe')) return this; this.R.push(o); this._cv._r = null; return this; }
  p(x, y, c) { return this.add({ t: 'e', x: (x | 0) + .5, y: (y | 0) + .5, a: .62, b: .62, c, s: 1 }); }
  q(x, y, c) { return (this.nq = (this.nq || 0) + 1) > 24 ? this : this.add({ t: 'e', x: x + .25, y: y + .25, a: .36, b: .36, c, s: 1 }); }
  a() { return 255; }
  r(x, y, w, h, c) { return this.add({ t: 'r', x, y, w, h, c }); }
  e(x, y, a, b, c) { return this.add({ t: 'e', x, y, a, b, c }); }
  l(x0, y0, x1, y1, c, w = 1) { const o = w / 2; return this.add({ t: 't', p: [[x0 + o, y0 + o], [x1 + o, y1 + o]], f: () => w * .5, m: w * .5, c }); }
  poly(p, c) { if (typeof c === 'function') { let r = null; const X = p.reduce((n, q) => n + q[0], 0) / p.length, Y = p.reduce((n, q) => n + q[1], 0) / p.length; for (const k of [1, .6, .3]) { r ??= c(X * k + p[0][0] * (1 - k), Y * k + p[0][1] * (1 - k)); } c = r; } return c ? this.add({ t: 'p', p, c }) : this; }
  out() { return this; }
}
/** g.x로 직접 그리던 곳을 받아 적는다 */
class Rx {
  constructor(g) { this.g = g; this.fillStyle = '#000000'; this.globalAlpha = 1; this.m = [1, 1, 0, 0]; this.st = []; }
  save() { this.st.push([...this.m]); } restore() { this.m = this.st.pop() || this.m; } translate(x, y) { this.m[2] += x * this.m[0]; this.m[3] += y * this.m[1]; } scale(a, b) { this.m[0] *= a; this.m[1] *= b; }
  fillRect(x, y, w, h) { if (typeof this.fillStyle === 'string' && this.globalAlpha > .5 && w * h < 300) this.g.r(x * this.m[0] + this.m[2], y * this.m[1] + this.m[3], w * this.m[0], h * this.m[1], this.fillStyle); }
  drawImage(im, x, y, w, h) { const px = im.px ?? im._px; if (!px || arguments.length > 5) return; w ??= px.w; h ??= px.h; this.g.add({ t: 'n', px, x: x * this.m[0] + this.m[2], y: y * this.m[1] + this.m[3], kx: w / px.w * this.m[0], ky: h / px.h * this.m[1] }); }
  createRadialGradient() { return { addColorStop() {} }; } createLinearGradient() { return { addColorStop() {} }; } getImageData(a, b, w, h) { return { data: new Uint8ClampedArray(w * h * 4) }; } putImageData() {} beginPath() {} moveTo() {} lineTo() {} arc() {} fill() {} stroke() {} closePath() {} clearRect() {} rotate() {} transform() {} setTransform() {}
}
const c7 = c => (c.length === 9 || c[0] !== '#' ? c : c);
const ribbon = (p, f) => { const o = curve(p, 14), n = o.length - 1, L = [], Q = []; for (let i = 0; i <= n; i++) { const a = o[Math.max(0, i - 1)], b = o[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = Math.max(.12, f(i / n)), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push([o[i][0] + nx, o[i][1] + ny]); Q.unshift([o[i][0] - nx, o[i][1] - ny]); } return { o, L: [...L, ...Q] }; };
/** 모양을 매끈한 그림으로 칠한다 */
function paintPx(x, R) {
  const path = p => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); }; x.lineJoin = x.lineCap = 'round';
  for (const o of R) {
    if (o.t === 'n') { x.save(); x.translate(o.x, o.y); x.scale(o.kx, o.ky); paintPx(x, o.px.R); x.restore(); continue; } const c = o.c; if (typeof c !== 'string') continue; const hex = c[0] === '#' && c.length === 7;
    if (o.t === 'B' && hex) { x.save(); x.translate(o.x, o.y); x.rotate(o.r || 0); x.scale(o.a, o.b); const g = x.createRadialGradient(-.35, -.42, .05, 0, 0, 1.05); g.addColorStop(0, lite(c, .42)); g.addColorStop(.45, c); g.addColorStop(1, dark(c, .3)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); }
    else if (o.t === 'B' || o.t === 'e') { x.fillStyle = c; x.beginPath(); x.ellipse(o.x, o.y, Math.max(.1, o.a), Math.max(.1, o.b), o.r || 0, 0, 7); x.fill(); }
    else if (o.t === 'r') { x.fillStyle = c; const r = Math.min(Math.abs(o.w), Math.abs(o.h)) * .3; x.beginPath(); x.roundRect(o.x, o.y, o.w, o.h, r); x.fill(); }
    else if (o.t === 't') { const { o: k, L } = ribbon(o.p, o.f), m = o.m, a = k[0], b = k.at(-1); const shape = () => { path(L); for (const [q, t] of [[a, 0], [b, 1]]) { const w = Math.max(.12, o.f(t)); x.moveTo(q[0] + w, q[1]); x.arc(q[0], q[1], w, 0, 7); } }; x.fillStyle = hex && m > .9 ? dark(c, .16) : c; shape(); x.fill('nonzero'); if (hex && m > .9) { x.save(); x.clip(); x.translate(-m * .28, -m * .28); x.fillStyle = c; path(ribbon(o.p, t => o.f(t) * .84).L); x.fill(); x.fillStyle = lite(c, .3) + '99'; path(ribbon(o.p.map(q => [q[0] - m * .18, q[1] - m * .18]), t => o.f(t) * .3).L); x.fill(); x.restore(); } }
    else if (o.t === 'L') { const { o: k, L } = ribbon(o.p, o.f); path(L); x.fillStyle = c; x.fill(); if (hex && o.m > 1) { const g = x.createLinearGradient(o.p[0][0], o.p[0][1], o.p[2][0], o.p[2][1]); g.addColorStop(0, dark(c, .24)); g.addColorStop(.6, c); g.addColorStop(1, lite(c, .24)); x.fillStyle = g; x.fill(); x.strokeStyle = o.rib || lite(c, .34); x.lineWidth = Math.min(.5, o.m * .16); x.beginPath(); k.forEach((q, i) => i < k.length - 1 && (i ? x.lineTo(...q) : x.moveTo(...q))); x.stroke(); } }
    else if (o.t === 'p') { path(o.p); x.fillStyle = c; x.fill(); x.strokeStyle = c; x.lineWidth = .5; x.stroke(); }
    else if (o.t === 'b') { const P = (u, v, z) => [o.ax + (u - v) * 16, o.ay - 8 + (u + v) * 8 - z], { a, b, e: E, d, z0, z1 } = o; for (const [q, k] of [[[P(a, d, z1), P(E, d, z1), P(E, d, z0), P(a, d, z0)], lite(c, .08)], [[P(E, d, z1), P(E, b, z1), P(E, b, z0), P(E, d, z0)], dark(c, .2)], [[P(a, b, z1), P(E, b, z1), P(E, d, z1), P(a, d, z1)], o.top || lite(c, .28)]]) { path(q); x.fillStyle = k; x.fill(); x.strokeStyle = k; x.lineWidth = .4; x.stroke(); } }
  }
}
const _spr = new Map();
/** 스프라이트 캐시. ax, ay: 타일 중심에 맞출 기준점 */
function spr(key, w, h, ax, ay, fn) {
  let s = _spr.get(key); if (s) return s; s = { ax, ay, w, h, key, fn, get px() { if (!this._p) { this._p = new Px(w, h); fn(this._p); } return this._p; }, get cv() { return this._c ??= typeof W3 !== 'undefined' && W3.ok && W3.shot(this) || this.px.cv; }, set cv(v) { this._c = v; } }; _spr.set(key, s); return s;
}

// ───────── 땅 ─────────
const GRASS = [['#93d168', '#a6de78', '#7cbd58'], ['#6fbf58', '#82cf66', '#5aa84c'], ['#d9b45c', '#e8c674', '#c39a4a'], ['#e6eef8', '#f7fbff', '#cfdcee']];
const FOREST = [['#6fb85e', '#80c86a', '#5aa152'], ['#4c9f55', '#5cae5e', '#3d8a4c'], ['#c58a46', '#d89c54', '#ab733a'], ['#d6e2f0', '#e8f1fb', '#bccde2']];
const G = { WATER: 1, GRASS: 2, SAND: 3, FOREST: 4, SOIL: 5, CAVE: 6, WALL: 7 };
function tileSprite(key, shade) {
  return spr(key, 32, 16, 16, 8, g => {
    const n = 16 * HD, x0 = g.x; for (let y = 0; y < n; y++) { const hw = y < n / 2 ? (y + 1) * 2 : (n - y) * 2; for (let x = n - hw; x < n + hw; x++) { const dx = (x + .5 - n) / n, dy = (y + .5) / (n / 2), c = shade((dy + dx) / 2, (dy - dx) / 2, x, y); if (c) { x0.fillStyle = c; x0.fillRect(x / HD, y / HD, 1 / HD, 1 / HD); } } }
  });
}
function groundTile(t, s, v, wet) {
  return tileSprite(`g${t}|${t === G.GRASS || t === G.FOREST ? s : 0}|${v}|${wet ? 1 : 0}`, (u, w, x, y) => {
    const r = hash(x + v * 57, y, t * 9 + v), r2 = hash((x >> 1) + v * 31, y >> 1, t + 77);
    if (t === G.GRASS || t === G.FOREST) { const p = (t === G.GRASS ? GRASS : FOREST)[s]; if (r2 > .93) return p[1]; if (r > .965) return p[2]; if (v === 3 && r2 < .07 && s < 3) return p[2]; return p[0]; }
    if (t === G.SAND) return r > .95 ? '#d9bd84' : r2 > .93 ? '#fbeabb' : '#f2dba2';
    if (t === G.SOIL) { const b = wet ? '#7a4a38' : '#a86d48', d = wet ? '#623a30' : '#8f5a3c', l = wet ? '#8c5742' : '#bd8258'; if (u < .06 || w < .06 || u > .95 || w > .95) return d; const k = (w * 4) % 1; return k < .28 ? d : k > .72 ? l : r > .94 ? d : b; }
    return '#f0f';
  });
}
function waterTile(f, v) {
  return tileSprite(`w${f}|${v}`, (u, w, x, y) => {
    const a = Math.sin((x + f * 4 + v * 11) * .39) + Math.sin((y * 2 + f * 3) * .5 + v * 2);
    if ((y + v * 3 + (f >> 1)) % 8 === 3 && a > .75) return '#9fe3ee'; if (a < -1.25) return '#3f9cc4'; return '#4bacd0';
  });
}
// 이웃 땅과 만나는 가장자리. e: 0 북서(x-1) 1 북동(y-1) 2 남동(x+1) 3 남서(y+1)
function edgeTile(kind, e, s) {
  return tileSprite(`e${kind}${e}|${s}`, (u, w, x, y) => {
    const d = [u, w, 1 - u, 1 - w][e], along = e % 2 ? u : w, n = hash(Math.floor(along * 12), e, 5);
    if (kind === 'foam') return d < .07 ? '#eafcff' : d < .16 + n * .06 ? '#86d6e4' : null;
    const p = kind === 'f' ? FOREST[s] : GRASS[s]; return d < .07 + n * .13 ? (n > .7 ? p[1] : p[0]) : null;
  });
}
function cliff(px, right, s, sand) { // 높이 차이만큼 보이는 흙 옆면
  return spr(`c${px}${right}${s}${sand}`, 17, px + 10, 0, 0, g => {
    for (let x = 0; x < 16; x++) { const y0 = right ? Math.floor((15 - x) / 2) : Math.floor(x / 2); for (let y = 0; y < px; y++) { const r = hash(x >> 1, (y + x % 3) >> 1, px + right); let c = sand ? (right ? '#cfa96f' : '#e3c287') : right ? '#8c5a45' : '#a9704f'; if (r > .86) c = dark(c, .14); if (r < .1) c = lite(c, .18); if (y < 2 + (hash(x, 3) > .5) && !sand) c = right ? GRASS[s][2] : GRASS[s][0]; g.p(x, y0 + y + 1, c); } }
  });
}
const FCOL = { wood: ['#c78c58', '#a86f43'], plank: ['#efe2cc', '#cbb799'], check: ['#f5f1ea', '#e39a8c'], tatami: ['#cfd48c', '#a9b06a'], carpet: ['#c8405a', '#f2c14e'], cobble: ['#b9bcc6', '#8d91a2'], dirt: ['#cda173', '#b48960'], brickroad: ['#d98a6c', '#a85f50'], bridge: ['#b87d4c', '#7f5236'], marble: ['#f0f0f8', '#c4c8dc'], mosaic: ['#4cb8d0', '#f4e8d0'], slate: ['#8c98ac', '#5c687c'], autumn: ['#cda173', '#d8682c'] };
function floorTile(i) {
  const n = FLOORS[i][0], [a, b] = FCOL[n];
  return tileSprite('f' + n, (u, w, x, y) => {
    const r = hash(x, y, i);
    if (n === 'wood' || n === 'plank' || n === 'bridge') { const k = (w * 4) % 1; if (k < .16) return b; if (((u * 2 + (Math.floor(w * 4) % 2) * .5) % 1) < .04) return b; return r > .95 ? dark(a, .1) : a; }
    if (n === 'check') return (Math.floor(u * 2) + Math.floor(w * 2)) % 2 ? a : b;
    if (n === 'tatami') return u < .05 || w < .05 ? '#5f7f5a' : (x + y) % 3 ? a : b;
    if (n === 'carpet') return Math.min(u, w, 1 - u, 1 - w) < .1 ? b : r > .93 ? dark(a, .15) : a;
    if (n === 'cobble') { const gu = (u * 3 + (Math.floor(w * 3) % 2) * .5) % 1, gw = (w * 3) % 1; return gu < .16 || gw < .16 ? b : hash(Math.floor(u * 3 + (Math.floor(w * 3) % 2) * .5), Math.floor(w * 3), 2) > .6 ? lite(a, .25) : a; }
    if (n === 'marble') { const v = Math.sin(u * 9 + Math.sin(w * 7) * 2); return Math.min(u, w, 1 - u, 1 - w) < .05 ? b : v > .93 ? mix(a, b, .7) : (Math.floor(u * 2) + Math.floor(w * 2)) % 2 ? dark(a, .05) : a; }
    if (n === 'mosaic') { const p = Math.floor(u * 8), q = Math.floor(w * 8), d = Math.max(Math.abs(p - 3.5), Math.abs(q - 3.5)); return (u * 8) % 1 < .16 || (w * 8) % 1 < .16 ? '#d8c8a8' : d > 3 ? '#e0705c' : d > 2 ? b : d > 1 ? a : '#f0c048'; }
    if (n === 'slate') { const gu = u * 2 + (Math.floor(w * 3) % 2) * .5, gw = w * 3; return gu % 1 < .07 || gw % 1 < .13 ? b : hash(Math.floor(gu), Math.floor(gw), 7) > .5 ? lite(a, .16) : a; }
    if (n === 'autumn') { const q = hash(x >> 1, y >> 1, 12); return q > .82 ? b : q > .7 ? '#f0b040' : q > .62 ? '#b84c2c' : a; }
    if (n === 'dirt') return r > .92 ? b : hash(x >> 1, y >> 1, 8) > .9 ? lite(a, .2) : a;
    const gu = (u * 4 + (Math.floor(w * 4) % 2) * .5) % 1, gw = (w * 4) % 1; return gu < .1 || gw < .2 ? b : a;
  });
}

// ───────── 입체 상자. u,v는 타일 안 좌표(0~1), z는 픽셀 높이 ─────────
class Iso {
  constructor(g, ax, ay, rot = 0) { this.g = g; this.ax = ax; this.ay = ay; this.rot = rot; this.q = []; }
  pt(u, v, z) { return [this.ax + (u - v) * 16, this.ay - 8 + (u + v) * 8 - z]; }
  tf(u0, v0, u1, v1) { const f = [(u, v) => [u, v], (u, v) => [1 - v, u], (u, v) => [1 - u, 1 - v], (u, v) => [v, 1 - u]][this.rot], a = f(u0, v0), b = f(u1, v1); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; }
  box(u0, v0, u1, v1, z0, z1, c, top, tex) { this.q.push([...this.tf(u0, v0, u1, v1), z0, z1, c, top, tex]); return this; }
  draw() {
    this.q.sort((a, b) => { if (a[2] <= b[0] + .001 || a[3] <= b[1] + .001 || a[5] <= b[4]) return -1; if (b[2] <= a[0] + .001 || b[3] <= a[1] + .001 || b[5] <= a[4]) return 1; return 0; });
    for (const [a, b, e, d, z0, z1, c, top, tex] of this.q) this.g.add({ t: 'b', a, b, e, d, z0, z1, c, top, tex, ax: this.ax, ay: this.ay }); this.q = [];
    return this;
  }
}
const isoSpr = (key, w, h, ax, ay, rot, fn, post) => spr(key + '|' + rot, w, h, ax, ay, g => { const i = new Iso(g, ax, ay, rot); fn(i, g); i.draw(); post && post(g, i); g.out(); });

const WALL_H = 26;
function wallSprite(id, mode) { // mode: full, low(안이 보이게 낮춤), open(열린 문)
  const b = BUILD[id], [, col, trim] = WALLS[b.wall], h = mode === 'low' ? 5 : WALL_H;
  const pad = b.fb || b.aw ? 6 : 0;
  return spr(`${id}|${mode}`, 34 + pad * 2, 20 + WALL_H + pad, 17 + pad, WALL_H + 10, g => {
    const iso = new Iso(g, 17 + pad, WALL_H + 10), base = {
      ...WALLTEX,
      wood: (s, k, y0, x, y, c) => ((y - Math.floor(y0)) % 5 === 4 ? dark(c, .22) : hash(x, y) > .97 ? dark(c, .1) : c),
      blue: (s, k, y0, x, y, c) => (x % 4 === 0 ? dark(c, .1) : c),
      plaster: (s, k, y0, x, y, c) => (hash(x >> 1, y >> 1) > .95 ? dark(c, .07) : c),
      brick: (s, k, y0, x, y, c) => { const r = Math.floor((y - Math.floor(y0)) / 4), q = (y - Math.floor(y0)) % 4; return q === 3 || (x + r % 2 * 4) % 8 === 0 ? lite(c, .35) : hash(x >> 3, r) > .75 ? dark(c, .1) : c; },
      stone: (s, k, y0, x, y, c) => { const r = Math.floor((y - Math.floor(y0)) / 6), q = (y - Math.floor(y0)) % 6; return q === 5 || (x + r % 2 * 5) % 9 === 0 ? dark(c, .25) : hash(Math.floor((x + r % 2 * 5) / 9), r, 4) > .6 ? lite(c, .15) : c; },
    }[b.wall];
    const tex = (s, k, y0, x, y, c) => {
      const t = y - y0, tr = s ? dark(trim, .18) : trim;
      if (h > 6) {
        if (b.win && t > 7 && t < 18 && k > .2 && k < .8) { if (t < 8.5 || t > 16.5 || k < .28 || k > .72 || Math.abs(k - .5) < .035 || Math.abs(t - 12.5) < .5) return s ? dark('#fff3dc', .18) : '#fff3dc'; return (x + y) % 9 < 2 ? '#d8f4ff' : s ? '#5b8fb4' : '#79b4d6'; }
        if (b.door && t > 5 && k > .16 && k < .84) { if (mode === 'open') return k < .24 || k > .76 || t < 7 ? dark(trim, .3) : null; if (k < .24 || k > .76 || t < 7) return dark(trim, .3); if (k > .64 && k < .71 && t > 15 && t < 17) return '#ffd45e'; return x % 4 === 0 ? dark(trim, .2) : s ? trim : lite(trim, .12); }
        const pl = plinth(b, t, x, y, s); if (pl) return pl; if (t < 2 || t > h - 3 && !WALLTEX[b.wall]) return tr;
        if (b.wall === 'plaster' && (k < .07 || k > .93 || !b.win && !b.door && (Math.abs(t - 11) < 1 || t < 11 && Math.abs(k - t / 11) < .06))) return tr;
      }
      return base(s, k, y0, x, y, c);
    };
    if (mode === 'open') { // 문이 열리면 통로 뒤가 보인다
      iso.box(0, 0, 1, 1, 0, h, col, dark(col, .1), tex).draw();
    } else { iso.box(0, 0, 1, 1, 0, h, col, h > 6 ? dark(col, .1) : lite(trim, .2), tex); if (pad && h > 6) wallExtra(b, iso); iso.draw(); }
    g.out(dark(trim, .55));
  });
}
function roofTile(style, n, e, s, w, edge) { // 네 꼭짓점 높이로 기울기를 만든다
  const RS = 9;
  return spr(`r${style}|${n}${e}${s}${w}|${edge}`, 34, 70, 17, 52, g => {
    const col = ROOFS[style][2], P = { n: [17, 44 - n * RS, n], e: [33, 52 - e * RS, e], s: [17, 60 - s * RS, s], w: [1, 52 - w * RS, w] };
    const tri = (a, b, c) => {
      const D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(D) < .01) return;
      // 어느 쪽으로 기울었는지로 명암을 정한다
      const pts = [a, b, c], du = pts.reduce((m, p) => m + (p === P.e || p === P.s ? p[2] : 0), 0) / pts.filter(p => p === P.e || p === P.s).length - pts.reduce((m, p) => m + (p === P.n || p === P.w ? p[2] : 0), 0) / pts.filter(p => p === P.n || p === P.w).length;
      const dv = pts.reduce((m, p) => m + (p === P.w || p === P.s ? p[2] : 0), 0) / pts.filter(p => p === P.w || p === P.s).length - pts.reduce((m, p) => m + (p === P.n || p === P.e ? p[2] : 0), 0) / pts.filter(p => p === P.n || p === P.e).length;
      const base = du < -.3 && du <= dv ? dark(col, .22) : dv < -.3 ? col : du > .3 || dv > .3 ? lite(col, .1) : lite(col, .18);
      for (let y = 0; y < 70; y += .5) for (let x = 0; x < 34; x += .5) {
        const px = x + .25, py = y + .25, l1 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / D, l2 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / D, l3 = 1 - l1 - l2;
        if (l1 < -.02 || l2 < -.02 || l3 < -.02) continue; const z = (l1 * a[2] + l2 * b[2] + l3 * c[2]) * RS, row = Math.floor(z / 3);
        const fx = ((x + row * 3) % 6 + 6) % 6, f = z / 3 - row, kx = Math.floor((x + row * 3) / 6), sh = hash(kx, row, style), flatR = !((n + e + s + w) % 4) && n === s, c9 = (fx - 3) / 3, rim = .12 + c9 * c9 * .3, gr = hash(x * 2 | 0, y * 2 | 0, 6);
        g.r(x, y, .5, .5, style === GLASSROOF ? ((x + y * 2) % 16 < 1 || (x - y * 2 + 320) % 16 < 1 ? '#d4e8ec' : (x + y) % 17 < 2 ? '#a8dcec' : base) : style === 4 ? (() => { const st = hash(x * 2 | 0, (y + hash(x * 2 | 0, 1) * 6) >> 2, 3); return f < .18 && !flatR ? dark(base, .24) : st > .78 ? dark(base, .16) : st < .18 ? lite(base, .22) : gr > .92 ? lite(base, .32) : base; })() : flatR ? (y % 4 < .5 || fx < .5 ? dark(base, .14) : gr > .9 ? lite(base, .1) : base) : f < rim ? dark(base, .36) : f < rim + .16 ? dark(base, .18) : fx < .5 ? dark(base, .24) : f > .84 && fx > 1 && fx < 5 ? lite(base, .3) : Math.abs(fx - 1.6) < .5 && f > .45 ? lite(base, .2) : sh > .8 ? lite(base, .12) : sh < .18 ? dark(base, .1) : gr > .93 ? lite(base, .1) : gr < .05 ? dark(base, .08) : base);
      }
    };
    if (Math.abs(n - s) >= Math.abs(e - w)) { tri(P.n, P.e, P.s); tri(P.n, P.s, P.w); } else { tri(P.n, P.e, P.w); tri(P.e, P.s, P.w); }
    const top = Math.max(n, e, s, w); if (style !== GLASSROOF) for (const [a, b] of [[P.w, P.n], [P.n, P.e], [P.w, P.e], [P.n, P.s]]) if (top && a[2] === top && b[2] === top && [P.n, P.e, P.s, P.w].filter(p => p[2] === top).length === 2) g.l(a[0], a[1] - 1, b[0], b[1] - 1, lite(col, .5)).l(a[0], a[1], b[0], b[1], lite(col, .3)).l(a[0], a[1] + 1, b[0], b[1] + 1, dark(col, .3));
    const lip = (a, b, c) => { g.poly([[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + 4], [a[0], a[1] + 4]], c); };
    if (edge & 1) lip(P.w, P.s, lite(col, .35)); if (edge & 2) lip(P.s, P.e, dark(col, .38));
    const ink = dark(col, .6); if (edge & 1) g.l(P.w[0], P.w[1] + 4, P.s[0], P.s[1] + 4, ink); if (edge & 2) g.l(P.s[0], P.s[1] + 4, P.e[0] - 1, P.e[1] + 4, ink);
    if (edge & 4) g.l(P.n[0], P.n[1] - 1, P.e[0], P.e[1] - 1, ink); if (edge & 8) g.l(P.w[0], P.w[1] - 1, P.n[0], P.n[1] - 1, ink);
  });
}

// ───────── 가구와 정원 ─────────
const FURN = {
  bed: i => i.box(.08, .2, .95, .8, 0, 5, '#a86d43').box(.12, .24, .95, .76, 5, 8, '#fff6ea').box(.4, .22, .95, .78, 5, 9, '#ef7f7a').box(.02, .18, .1, .82, 0, 14, '#8f5a35').box(.14, .32, .32, .68, 8, 10, '#ffffff'),
  table: i => i.box(.16, .16, .24, .24, 0, 9, '#9a643c').box(.76, .16, .84, .24, 0, 9, '#9a643c').box(.16, .76, .24, .84, 0, 9, '#9a643c').box(.76, .76, .84, .84, 0, 9, '#9a643c').box(.1, .1, .9, .9, 9, 11, '#c98d55'),
  chair: i => i.box(.3, .3, .7, .7, 0, 6, '#b87a48', '#ffcf6b').box(.26, .3, .34, .7, 0, 15, '#a86d43'),
  sofa: i => i.box(.2, .06, .8, .94, 0, 7, '#4fa39a', '#7fcac0').box(.12, .06, .3, .94, 0, 14, '#3f8f88').box(.3, .04, .8, .16, 0, 10, '#3f8f88').box(.3, .84, .8, .96, 0, 10, '#3f8f88'),
  shelf: i => { i.box(.2, .04, .62, .96, 0, 26, '#a86d43', null, (s, k, y0, x, y, c) => { const t = y - y0; if (s === 1 && i.rot === 0 || s === 0 && i.rot === 1) { if (t < 2 || t > 23 || t % 8 < 1.5) return c; const cs = ['#e0604a', '#4a86c8', '#f2c14e', '#5aa564', '#f3e6cf', '#9b6fd0']; return t % 8 < 3 ? '#4a2f2c' : cs[Math.floor(hash(x >> 1, Math.floor(t / 8)) * 6)]; } return c; }); },
  dresser: i => i.box(.2, .06, .7, .94, 0, 25, '#d9a06a', null, (s, k, y0, x, y, c) => (Math.abs(k - .5) < .04 || y - y0 < 2 ? dark(c, .25) : Math.abs(k - .4) < .04 && Math.abs(y - y0 - 13) < 1.5 ? '#ffd45e' : c)),
  counter: i => i.box(.1, .1, .9, .9, 0, 11, '#c98d55', '#f3e0c0', (s, k, y0, x, y, c) => (y - y0 < 2 ? dark(c, .2) : x % 5 === 0 ? dark(c, .12) : c)).box(.25, .3, .5, .7, 11, 14, '#ef7f7a').box(.55, .3, .8, .7, 11, 13, '#7fcac0'),
  stove: i => i.box(.1, .1, .9, .9, 0, 15, '#a9adb8', null, (s, k, y0, x, y, c) => { const t = y - y0; return s === 0 && t > 5 && t < 13 && k > .25 && k < .75 ? (t > 9 ? '#ffb23a' : '#e2452f') : (t % 5 < 1 || (x + Math.floor(t / 5) * 4) % 8 === 0) ? dark(c, .16) : c; }).box(.2, .2, .45, .45, 15, 32, '#8d91a2').box(.55, .5, .82, .8, 15, 20, '#4a4a5c'),
  lamp: (i, g) => i.box(.38, .38, .62, .62, 0, 2, '#6b5a5f').box(.47, .47, .53, .53, 2, 18, '#8f7a70').box(.32, .32, .68, .68, 17, 25, '#ffe08a', '#fff6c8'),
  pot: i => i.box(.32, .32, .68, .68, 0, 8, '#c96f4a'),
  aquarium: i => i.box(.1, .1, .9, .9, 0, 6, '#8f5a35').box(.12, .12, .88, .88, 6, 20, '#7fd0e8', '#b8ecf8', (s, k, y0, x, y, c) => { const t = y - y0; return t > 11 ? '#f2dba2' : (Math.abs(k - .35) < .1 && Math.abs(t - 4) < 1.5) ? '#ff8a3a' : (Math.abs(k - .7) < .08 && Math.abs(t - 8) < 1.5) ? '#ffe23a' : c; }),
  piano: i => i.box(.1, .04, .6, .96, 0, 21, '#5b3a3a').box(.6, .06, .85, .94, 0, 11, '#5b3a3a', '#fffaf0'),
  telescope: (i, g) => i.box(.3, .3, .36, .36, 0, 10, '#8f7a70').box(.64, .3, .7, .36, 0, 10, '#8f7a70').box(.47, .64, .53, .7, 0, 10, '#8f7a70').box(.4, .1, .6, .9, 12, 18, '#f2c14e'),
  fence: i => i.box(.4, .4, .6, .6, 0, 13, '#d9a06a'),
  hedge: (i, g) => i.box(.04, .04, .96, .96, 0, 13, '#4f9f56', '#74c069', (s, k, y0, x, y, c) => (hash(x >> 1, y >> 1, 3) > .72 ? dark(c, .16) : hash(x, y, 9) > .9 ? lite(c, .3) : c)),
  streetlamp: i => i.box(.36, .36, .64, .64, 0, 3, '#50566e').box(.46, .46, .54, .54, 3, 30, '#50566e').box(.34, .34, .66, .66, 30, 38, '#ffe08a', '#50566e').box(.3, .3, .7, .7, 38, 40, '#50566e'),
  bench: i => i.box(.3, .04, .7, .96, 4, 7, '#c98d55').box(.34, .1, .66, .18, 0, 4, '#50566e').box(.34, .82, .66, .9, 0, 4, '#50566e').box(.24, .04, .32, .96, 7, 14, '#c98d55'),
  signpost: i => i.box(.46, .46, .54, .54, 0, 20, '#8f5a35').box(.54, .1, .62, .9, 9, 19, '#e3b77c'),
  crate: i => i.box(.14, .14, .86, .86, 0, 14, '#c98d55', '#dda56a', (s, k, y0, x, y, c) => { const t = y - y0; return t < 2 || t > 12 || k < .1 || k > .9 || Math.abs(k - t / 14) < .07 ? dark(c, .24) : c; }),
  barrel: i => i.box(.2, .2, .8, .8, 0, 16, '#b87a48', '#8f5a35', (s, k, y0, x, y, c) => { const t = y - y0; return Math.abs(t - 3) < 1 || Math.abs(t - 13) < 1 ? '#6c7084' : x % 4 === 0 ? dark(c, .15) : c; }),
  statue: i => i.box(.2, .2, .8, .8, 0, 6, '#a9adb8').box(.34, .34, .66, .66, 6, 20, '#c3c7d2').box(.3, .3, .7, .7, 20, 30, '#d3d7e0'),
  fountain: i => i.box(0, 0, 1, 1, 0, 6, '#b9bdc9', '#62c0dc').box(.36, .36, .64, .64, 6, 18, '#c9cdd8', '#8fdcec').box(.26, .26, .74, .74, 18, 21, '#c9cdd8', '#8fdcec'),
  moonlamp: i => i.box(.3, .3, .7, .7, 0, 5, '#6c7084').box(.46, .46, .54, .54, 5, 12, '#8d91a2'),
  stele: i => i.box(.16, .16, .84, .84, 0, 4, '#8d91a2').box(.36, .2, .64, .8, 4, 28, '#7f8a9c', '#a8c49a', (s, k, y0, x, y, c) => { const t = y - y0; return t < 3 && hash(x, 1) > .3 ? '#7fae6a' : s === 1 && k > .25 && k < .75 && t > 6 && t < 20 && Math.floor(t) % 3 === 0 && hash(x >> 1, t | 0) > .3 ? dark(c, .5) : c; }),
  board: i => i.box(.44, .06, .54, .14, 0, 24, '#8f5a35').box(.44, .86, .54, .94, 0, 24, '#8f5a35').box(.5, .06, .58, .94, 8, 23, '#d9a06a', null, (s, k, y0, x, y, c) => { const t = y - y0; if (s !== 1 || t < 2 || t > 13) return dark(c, .15); return (k > .1 && k < .35 && t < 10) || (k > .45 && k < .65 && t > 3) || (k > .72 && k < .92 && t < 9) ? '#fff8e4' : c; }).box(.36, 0, .68, 1, 24, 27, '#e0604a'),
  stall: i => i.box(.1, .04, .9, .96, 0, 11, '#c98d55', '#e8c394', (s, k, y0, x, y, c) => (x % 5 === 0 ? dark(c, .15) : c)).box(.06, 0, .12, .06, 0, 30, '#8f5a35').box(.88, 0, .94, .06, 0, 30, '#8f5a35').box(.06, .94, .12, 1, 0, 30, '#8f5a35').box(.88, .94, .94, 1, 0, 30, '#8f5a35').box(-.04, -.06, 1.04, 1.06, 30, 35, '#fff8ea', '#ef6f5a', (s, k, y0, x, y, c) => (Math.floor((x + 2) / 4) % 2 ? '#ef6f5a' : c)),
};
const drawFlowers = (g, c, cx, cy) => { for (let k = 0; k < 9; k++) { const x = cx - 10 + Math.floor(hash(k, 1) * 20), y = cy - 4 + Math.floor(hash(k, 2) * 8) - 3; if (Math.abs(x - cx) / 14 + Math.abs(y + 3 - cy) / 7 > 1) continue; g.r(x, y + 1, 1, 4, '#3f8f4a'); g.p(x - 1, y, c).p(x + 1, y, c).p(x, y - 1, c).p(x, y + 1, dark(c, .15)).p(x, y, '#ffe98a'); } };
function furnSprite(id, rot = 0) {
  if (id.startsWith('ft_')) return fruitTree(id.slice(3), 2, 3, ITEMS[id.slice(3)].s);
  if (id.startsWith('flowers')) return spr(id, 32, 20, 16, 12, g => drawFlowers(g, { r: '#f0525f', y: '#ffc93a', b: '#6f8ff0' }[id.at(-1)], 16, 12));
  if (id === 'tent') return spr('tent', 50, 44, 25, 32, g => { // 앞이 열린 천막
    g.poly([[25, 4], [47, 27], [27, 38], [16, 14]], dark('#ef8a4a', .2)); g.poly([[25, 4], [27, 38], [3, 27]], '#ef8a4a'); g.poly([[25, 4], [27, 38], [14, 32]], '#ffb06a'); g.poly([[23, 14], [22, 35], [12, 31]], '#4a2f3c'); g.poly([[23, 14], [19, 34], [16, 33]], '#ffcf9a'); g.l(25, 1, 25, 5, '#8f5a35'); g.r(26, 1, 5, 3, '#fff3dc'); g.out();
  });
  if (id === 'campfire') return spr('campfire', 32, 30, 16, 20, g => { g.e(16, 21, 9, 5, '#6c7084').e(16, 20, 6, 3, '#3a2d33'); g.l(10, 22, 21, 17, '#8f5a35', 2).l(11, 17, 21, 22, '#a86d43', 2); g.e(16, 14, 4, 6, '#f0662a').e(16, 16, 2.5, 4, '#ffd23a'); g.p(14, 6, '#ffb23a').p(18, 8, '#ffb23a'); g.out(); });
  if (id === 'sapling') return spr('sapling', 20, 24, 10, 20, g => { g.r(9, 12, 2, 8, '#8f5a35').e(10, 9, 6, 6, '#5aae56').e(8, 7, 3, 3, '#86cf6c'); g.out(); });
  return isoSpr('fu_' + id, 44, 62, 22, 50, rot, FURN[id] || FURN.crate, (g, i) => {
    if (id === 'pot') { g.e(22, 36, 7, 6, '#4f9f56').e(20, 33, 4, 3, '#74c069').p(24, 34, '#ff8fbe').p(18, 37, '#ff8fbe').p(22, 31, '#ff8fbe'); }
    if (id === 'moonlamp') { g.e(22, 32, 7, 7, '#fff2a8').e(25, 30, 5, 5, '#ffe06a').e(20, 33, 3, 3, '#fffbe0'); }
    if (id === 'statue') { g.r(18, 25, 2, 2, INK).r(25, 25, 2, 2, INK); }
    FPOST[id]?.(g);
  });
}
function fenceSprite(mask) { return spr('fence' + mask, 34, 32, 17, 22, g => { const i = new Iso(g, 17, 22); if (mask & 1) i.box(0, .45, .4, .55, 5, 7, '#e0ab74').box(0, .45, .4, .55, 9, 11, '#e0ab74'); if (mask & 2) i.box(.45, 0, .55, .4, 5, 7, '#e0ab74').box(.45, 0, .55, .4, 9, 11, '#e0ab74'); i.box(.4, .4, .6, .6, 0, 14, '#d9a06a'); if (mask & 4) i.box(.6, .45, 1, .55, 5, 7, '#e0ab74').box(.6, .45, 1, .55, 9, 11, '#e0ab74'); if (mask & 8) i.box(.45, .6, .55, 1, 5, 7, '#e0ab74').box(.45, .6, .55, 1, 9, 11, '#e0ab74'); i.draw(); g.out(); }); }

// ───────── 자연물 ─────────
const LEAF = { oak: ['#7cc65a', '#4fa84e', '#e8883a', null], pine: ['#4f9f6a', '#3d8a5c', '#4a8f62', '#5a9a86'], blossom: ['#ffb3cf', '#6fbf58', '#d8603f', null], birch: ['#a9d86a', '#7cc45a', '#f2c23e', null] };
function treeSprite(kind, s, v) {
  return spr(`t${kind}${s}${v}`, 48, 64, 24, 58, g => {
    const r = rngOf(v * 97 + kind.length * 13 + s), c = LEAF[kind]?.[s], bark = kind === 'birch' ? '#e9e2d6' : '#8a5a3c';
    if (kind === 'palm') { palmTree(g, s, v); return; }
    if (kind === 'pine') {
      g.r(22, 48, 4, 10, '#7a4c36'); for (let k = 0; k < 4; k++) { const y = 46 - k * 10, w = 16 - k * 3.2; g.poly([[24, y - 16], [24 + w, y + 4], [24, y + 8], [24 - w, y + 4]], c); g.poly([[24, y - 16], [24 + w, y + 4], [24, y + 8]], dark(c, .2)); for (let j = 0; j < 6; j++) g.p(24 - r() * w * .7, y - r() * 6, lite(c, .3)); if (s === 3) { g.poly([[24, y - 16], [24 + w * .5, y - 5], [24, y - 3], [24 - w * .6, y - 5]], '#f7fbff'); } }
      g.out(dark(c, .62)); return;
    }
    g.poly([[21, 36], [27, 36], [28, 56], [31, 59], [17, 59], [20, 56]], bark); g.r(25, 36, 2, 21, dark(bark, .22)); if (kind === 'birch') for (let k = 0; k < 6; k++) g.r(21 + (k % 2) * 3, 38 + k * 3, 2, 1, '#6b5a5f');
    if (!c) { g.l(24, 40, 14, 24, bark, 2).l(24, 38, 34, 22, bark, 2).l(24, 40, 24, 16, bark, 2).l(17, 29, 11, 29, bark).l(31, 27, 37, 28, bark).l(24, 24, 29, 15, bark); for (const [x, y] of [[13, 22], [33, 20], [23, 14], [10, 28], [35, 27], [28, 14]]) g.r(x, y, 4, 2, '#f7fbff'); g.out('#4a3340'); return; }
    const bl = [[24, 24, 17, 14], [14, 30, 10, 8], [34, 30, 10, 8], [24, 15, 12, 10], [24, 33, 13, 7]];
    for (const [x, y, a, b] of bl) g.e(x + r() * 2 - 1, y + r() * 2, a, b, dark(c, .24)); for (const [x, y, a, b] of bl) g.e(x - 1, y - 2, a - 2, b - 2, c); g.e(18, 16, 8, 6, lite(c, .22)).e(12, 27, 5, 3, lite(c, .18)).e(31, 26, 5, 3, lite(c, .12));
    for (let k = 0; k < 46; k++) { const x = 8 + r() * 32, y = 8 + r() * 28; if (g.a(x, y)) { const q = r() > .5 ? dark(c, .16) : lite(c, .34); g.p(x, y, q).p(x + 1, y, q); } }
    g.out(dark(c, .62));
  });
}
function giantTree(s) { return spr('giant' + s, 150, 170, 75, 158, g => { const c = LEAF.oak[s] || '#dfeaf6', b = '#7a4f3c', r = rngOf(5); g.poly([[58, 90], [92, 90], [96, 140], [112, 160], [38, 160], [54, 140]], b); g.poly([[80, 90], [92, 90], [96, 140], [112, 160], [84, 160]], dark(b, .24)); g.e(74, 128, 8, 11, '#3a2433').e(73, 130, 6, 9, '#241628'); const bl = [[75, 58, 58, 44], [32, 80, 28, 20], [118, 80, 28, 20], [75, 32, 40, 28], [75, 92, 46, 14]]; for (const [x, y, a, d] of bl) g.e(x, y, a, d, dark(c, .26)); for (const [x, y, a, d] of bl) g.e(x - 2, y - 5, a - 5, d - 5, c); for (const [x, y, a, d] of [[52, 34, 24, 15], [24, 72, 14, 8], [104, 66, 18, 9], [70, 60, 20, 10]]) g.e(x, y, a, d, lite(c, .2)); for (let k = 0; k < 420; k++) { const x = 6 + r() * 138, y = 6 + r() * 96; if (g.a(x, y)) g.r(x | 0, y | 0, 2, 1, r() > .5 ? dark(c, .15) : lite(c, .32)); } g.out(dark(c, .62)); }); }
function windmill(f) { return spr('mill' + f, 100, 130, 50, 118, g => { g.poly([[36, 56], [64, 56], [72, 112], [50, 122], [28, 112]], '#f3e6cf'); g.poly([[50, 56], [64, 56], [72, 112], [50, 122]], dark('#f3e6cf', .18)); g.poly([[50, 34], [68, 58], [50, 64], [32, 58]], '#e0604a'); g.poly([[50, 34], [68, 58], [50, 64]], dark('#e0604a', .22)); g.r(41, 100, 9, 18, '#8f5a35').r(38, 78, 7, 8, '#79b4d6').r(57, 86, 6, 8, '#5b8fb4'); g.out(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + f * Math.PI / 16, cx = 45, cy = 56, X = Math.cos(a), Y = Math.sin(a), P = (d, w) => [cx + X * d - Y * w, cy + Y * d + X * w]; g.poly([P(8, 1), P(40, 1), P(40, 11), P(8, 9)], '#fff8ea'); g.l(cx, cy, cx + X * 42, cy + Y * 42, '#7a4c36', 2); for (let d = 14; d < 40; d += 8) g.l(...P(d, 1), ...P(d, 10), '#c9a27a'); } g.e(45.5, 56.5, 3, 3, '#7a4c36'); }); }
function plantSprite(kind, s, v) {
  return spr(`p${kind}${s}${v}`, 32, 28, 16, 22, g => {
    if (kind === 'tuft') { const c = GRASS[s][2]; for (let k = 0; k < 6; k++) { const x = 9 + k * 2.4 + hash(k, v) * 2; g.l(x, 22, x + (k - 3) * .8, 16 - hash(k, v, 2) * 4, k % 2 ? dark(c, .16) : c); } return; }
    if (kind === 'wild') { const cs = [['#ff9fc4', '#fff', '#ffd23a'], ['#fff', '#f0525f', '#8f7ff0'], ['#ff8a4a', '#ffd23a', '#c8405a'], ['#e8f4ff', '#c9dcf5', '#e8f4ff'], ['#f8d878', '#f0a060', '#fff0c0'], ['#c8b8ff', '#e8f0ff', '#90d0e8']][s]; for (let k = 0; k < 4; k++) { const x = 8 + Math.floor(hash(k, v, 3) * 16), y = 14 + Math.floor(hash(k, v, 4) * 7); g.r(x, y, 1, 3, GRASS[s][2]); const c = cs[(k + v) % 3]; g.p(x - 1, y - 1, c).p(x + 1, y - 1, c).p(x, y - 2, c).p(x, y, c).p(x, y - 1, '#ffe98a'); } return; }
    if (kind === 'bush') { const c = LEAF.oak[s] || '#dfeaf6'; g.e(16, 17, 11, 7, dark(c, .28)).e(15, 15, 9, 6, c).e(12, 13, 4, 3, lite(c, .25)); for (let k = 0; k < 10; k++) g.p(8 + hash(k, v) * 16, 11 + hash(k, v, 1) * 9, dark(c, .2)); g.out(dark(c, .62)); return; }
    if (kind === 'reed') { for (let k = 0; k < 6; k++) { const x = 8 + k * 3, y = 6 + hash(k, v) * 6; g.l(x, 22, x + (k % 2 ? 1 : -1), y, '#6f9f4a'); if (k % 2) g.r(x, y - 2, 2, 5, '#8f5a35'); } return; }
    if (kind === 'stump') { g.r(11, 13, 10, 7, '#8a5a3c').e(16, 13, 6, 3, '#e3b77c').e(16, 13, 3, 1.5, '#c98d55').e(16, 20, 6, 2, '#8a5a3c'); g.out(); }
  });
}
function cropSprite(id, stage) { // stage 0 씨앗 ~ 3 수확
  const c = ITEMS[id];
  return spr(`cr${id}${stage}`, 32, 36, 16, 28, g => {
    const L = '#5cb04a', D = '#3a8040';
    if (stage === 0) { for (const [x, y] of [[12, 27], [16, 25], [20, 28], [16, 30]]) g.p(x, y, '#f3e0b0').p(x, y + 1, '#8f5a3c'); return; }
    if (stage === 1) { for (const x of [11, 16, 21]) { const y = 27 + (x === 16 ? 2 : 0); g.r(x, y - 3, 1, 4, D).p(x - 1, y - 4, L).p(x + 1, y - 4, L).p(x - 2, y - 5, L).p(x + 2, y - 5, L); } g.out('#2c5a38'); return; }
    const m = stage === 3;
    if (c.look === 'stalk') { for (const x of [11, 16, 21]) { const h = m ? 22 : 13; g.r(x, 29 - h, 1, h, D); for (let k = 3; k < h; k += 4) g.l(x, 29 - k, x + (k % 8 < 4 ? 3 : -3), 26 - k, L); if (m) g.e(x + 1, 29 - h * .55, 2, 4, c.c).p(x, 29 - h * .55 | 0, c.c2); } }
    else if (CROPART[c.look]) CROPART[c.look](g, c, m);
    else if (c.look === 'vine') { g.e(16, 27, 11, 5, D).e(15, 26, 9, 3, L); if (m) { g.e(16, 22, 8, 7, c.c2).e(15, 21, 7, 6, c.c); for (let k = -1; k < 2; k++) g.r(15 + k * 4, 17, 1, 9, c.c2); g.r(15, 13, 2, 3, D); } }
    else if (c.look === 'leaf') { const k = m ? 1 : .65; g.e(16, 24, 11 * k, 7 * k, c.c2).e(15, 22, 9 * k, 6 * k, c.c).e(13, 20, 4 * k, 3 * k, lite(c.c, .3)); g.l(16, 27, 14, 19, lite(c.c, .4)); }
    else if (c.look === 'root') { for (const x of [11, 16, 21]) { const y = 27 + (x === 16 ? 2 : 0), h = m ? 9 : 6; g.l(x, y, x - 2, y - h, L).l(x, y, x + 2, y - h, L).l(x, y, x, y - h - 1, D); if (m) g.e(x + .5, y, 2.6, 2, c.c).p(x, y + 1, c.c2); } }
    else { const h = m ? 9 : 6; g.e(16, 25 - h / 3, 10 * (m ? 1 : .7), h, D).e(15, 23 - h / 3, 8 * (m ? 1 : .7), h - 2, L); if (m) for (const [x, y] of [[10, 22], [15, 18], [20, 21], [14, 25], [20, 26]]) g.e(x + .5, y + .5, 2, 2, c.c).p(x, y - 1, lite(c.c, .6)); }
    g.out('#2c4a38');
  });
}

// ───────── 물건 그림 16×16 ─────────
function iconSprite(id) {
  if (id.startsWith('dish:')) { const r = S.recipes[id.slice(5)]; return dishIcon(r); } if (id.includes(':')) return madeIcon(id);
  const it = ITEMS[id];
  return spr('i' + id, 18, 18, 9, 14, g => {
    const c = it.c, d = it.c2;
    if (ICON3[id]) ICON3[id](g, c, d);
    else if (it.look === 'crab' || it.look === 'snail') ICON2[it.look](g, c, d);
    else if (it.cat === 'seed') { const q = ITEMS[it.crop], a = mix(q.c, '#ffffff', .1), b = lum3(q.c) > 205 ? q.c2 : a; g.r(3, 2, 12, 15, '#fff4dc').r(13, 2, 2, 15, '#dcc49c').r(3, 1, 12, 4, b).r(3, 1, 12, 1, lite(b, .4)).r(13, 1, 2, 4, dark(b, .22)).r(4, 3, 1, 1, '#ffffff').r(6, 3, 1, 1, '#ffffff').r(8, 3, 1, 1, '#ffffff').r(10, 3, 1, 1, '#ffffff'); g.x.imageSmoothingEnabled = false; g.x.drawImage(iconSprite(it.crop).cv, 0, 0, 18, 18, 3, 5, 12, 12); }
    else if (it.cat === 'fish') {
      if (it.look === 'squid') g.poly([[9, 1], [14, 8], [4, 8]], c).r(6, 6, 6, 5, c).r(6, 11, 1, 5, d).r(8, 11, 1, 6, d).r(10, 11, 1, 5, d).r(7, 8, 1, 2, INK).r(10, 8, 1, 2, INK);
      else { const h = it.slim ? 2.6 : 4.4; g.poly([[4, 9], [1, 5], [1, 13]], d).e(9.5, 9, 6.5, h, c).e(9.5, 9 + h * .55, 5, h * .45, lite(c, .55)).l(6, 9 - h + .5, 12, 9 - h + .5, d).r(13, 8, 1, 1, INK).p(8, 9, d).p(10, 8, d).p(6, 8, d); }
    }
    else if (it.cat === 'bug') {
      if (it.look === 'bf') g.e(5, 6, 4, 4, c).e(13, 6, 4, 4, c).e(6, 12, 3, 3, c).e(12, 12, 3, 3, c).r(3, 4, 2, 2, d).r(13, 4, 2, 2, d).p(5, 12, d).p(12, 12, d).r(8, 4, 2, 10, '#4a3340');
      else if (it.look === 'dfly') g.e(5, 6, 4, 1.6, '#d8f4ff').e(13, 6, 4, 1.6, '#d8f4ff').e(5, 9, 4, 1.4, '#b8e0f0').e(13, 9, 4, 1.4, '#b8e0f0').r(8, 3, 2, 13, c).r(7, 2, 4, 3, d);
      else if (it.look === 'bee') g.e(6, 5, 3, 3, '#e8f8ff').e(12, 5, 3, 3, '#e8f8ff').e(9, 10, 5, 4, c).r(7, 7, 1, 7, d).r(10, 7, 1, 7, d);
      else if (it.look === 'stag') g.e(9, 11, 5, 5, c).r(6, 5, 6, 3, d).l(6, 5, 4, 1, d).l(11, 5, 13, 1, d).r(9, 8, 1, 8, d).l(3, 9, 1, 8, d).l(15, 9, 16, 8, d);
      else g.e(9, 10, 5, 5, c).r(6, 4, 6, 3, d).r(9, 6, 1, 9, d).p(6, 9, d).p(12, 9, d).p(7, 12, d).p(11, 12, d).l(3, 8, 1, 7, d).l(14, 8, 16, 7, d);
    }
    else if (it.cat === 'spice') { if (id === 'lemon') g.e(9, 9, 6, 5, c).e(7, 7, 2, 1.5, d).p(15, 9, c); else if (id === 'butter') g.poly([[3, 8], [12, 6], [15, 9], [6, 12]], lite(c, .4)).poly([[3, 8], [6, 12], [6, 15], [3, 11]], c).poly([[6, 12], [15, 9], [15, 12], [6, 15]], dark(c, .15)); else g.r(5, 5, 8, 10, c).r(5, 2, 8, 3, d).r(5, 9, 8, 3, d).r(11, 5, 2, 4, dark(c, .1)); }
    else if (ICON2[it.look]) ICON2[it.look](g, c, d);
    else if (id === 'wood') g.r(2, 8, 13, 5, '#a86d43').r(2, 11, 13, 2, '#8a5535').e(14, 10.5, 2, 3, '#e3b77c').r(4, 4, 11, 4, '#c08050').e(14, 6, 2, 2, '#e3b77c');
    else if (id === 'stone') chunk(g, 9, 14, 7, 9, '#9ea4b4', 3);
    else if (id === 'soil') g.e(9, 12, 7, 4, '#8f5a3c').e(9, 9, 5, 4, '#a86d48').p(7, 8, '#c98d62').p(10, 11, '#6b3f30').p(6, 12, '#6b3f30');
    else {
      const L = '#4fa34a';
      ({
        root: () => g.e(9, 10, id === 'turnip' ? 5 : 3.4, id === 'turnip' ? 4 : 6, c).e(8, 9, 1.5, 3, lite(c, .4)).r(8, id === 'turnip' ? 7 : 13, id === 'turnip' ? 5 : 1, 1, d).l(9, 5, 6, 1, L).l(9, 5, 9, 1, L).l(9, 5, 12, 1, L),
        stalk: () => id === 'corn' ? g.e(9, 8, 3.5, 7, c).p(8, 5, d).p(10, 7, d).p(8, 9, d).p(10, 11, d).l(5, 15, 5, 8, L, 2).l(12, 15, 12, 8, L, 2) : g.poly([[2, 8], [9, 5], [16, 7], [14, 11], [6, 12]], d).e(6, 9, 2, 2, c).e(9.5, 8.5, 2, 2, c).e(13, 8.5, 2, 2, c),
        bush: () => id === 'grape' ? g.e(6, 7, 2, 2, c).e(10, 7, 2, 2, c).e(13, 7, 2, 2, c).e(8, 10, 2, 2, c).e(11, 10, 2, 2, d).e(9.5, 13, 2, 2, c).r(9, 2, 1, 3, L).r(10, 3, 3, 1, L) : id === 'strawberry' ? g.poly([[3, 6], [15, 6], [9, 16]], c).e(9, 7, 6, 3, c).p(6, 8, '#ffe08a').p(10, 9, '#ffe08a').p(8, 12, '#ffe08a').p(12, 7, '#ffe08a').r(5, 3, 8, 2, L).r(8, 1, 2, 3, L) : g.e(9, 10, 6, 5, c).e(7, 8, 2, 1.5, lite(c, .5)).r(6, 4, 6, 1, L).r(8, 2, 2, 3, L),
        vine: () => { g.e(9, 10, 7, 6, c); for (const x of [5, 9, 13]) g.r(x, 5, 1, 10, d); g.e(6, 7, 1.5, 1.5, lite(c, .4)).r(8, 2, 2, 3, L); },
        leaf: () => id === 'cabbage' ? g.e(9, 9, 7, 7, d).e(9, 9, 5.5, 5.5, c).l(9, 14, 9, 5, lite(c, .5)).l(9, 10, 6, 7, lite(c, .5)).l(9, 10, 12, 7, lite(c, .5)) : g.e(5, 7, 3, 5, c).e(13, 7, 3, 5, c).e(9, 5, 3, 5, c).l(9, 16, 9, 5, d).l(9, 14, 5, 8, d).l(9, 14, 13, 8, d),
        cluster: () => g.e(6, 9, 3, 3, c).e(12, 9, 3, 3, c).e(9, 12, 3, 3, c).p(5, 8, lite(c, .5)).p(11, 8, lite(c, .5)).p(8, 11, lite(c, .5)).e(9, 4, 4, 2, L),
        flower: () => { g.r(8, 9, 1, 7, L).l(9, 13, 12, 11, L); if (id === 'lavender') for (let k = 0; k < 5; k++) g.r(7 + k % 2, 2 + k * 2, 3, 2, k % 2 ? c : d); else { for (let k = 0; k < 6; k++) g.e(9 + Math.cos(k * 1.05) * 3.6, 6 + Math.sin(k * 1.05) * 3.4, 2, 2, k % 2 ? c : lite(c, .18)); g.e(9, 6, 1.8, 1.8, '#ffd23a'); } },
        mush: () => g.r(7, 8, 5, 7, '#fff3e0').r(10, 8, 2, 7, '#e0c9b0').e(9.5, 6, 7, 5, c).r(2, 8, 15, 2, d).p(6, 4, lite(c, .5)).p(10, 3, lite(c, .5)),
        nut: () => g.e(9, 9, 6, 6, c).poly([[9, 2], [13, 6], [5, 6]], c).e(9, 13, 5, 2.4, '#e3b77c').e(7, 8, 1.5, 2, lite(c, .35)),
        shell: () => { g.e(9, 9, 7, 6, c); g.r(6, 13, 6, 3, d); for (const x of [4, 7, 10, 13]) g.l(x, 5, 9, 14, d); },
        conch: () => g.poly([[9, 1], [15, 9], [9, 16], [3, 9]], c).l(6, 6, 12, 5, d).l(4, 9, 14, 8, d).e(10, 12, 2, 3, '#ffe0d0'),
      })[it.look]();
    }
    g.out();
  });
}
function dishIcon(r) {
  const c = ITEMS[r.main].c, k = r.style;
  return spr(`dish${k}${r.main}${r.adds}`, 18, 18, 9, 14, g => {
    const a = r.adds.map(x => ITEMS[x].c);
    if (k === 'jam') { g.r(4, 5, 10, 11, c).r(12, 5, 2, 11, dark(c, .2)).r(5, 6, 1, 8, lite(c, .5)).r(4, 2, 10, 3, a[0] || '#f3e6cf').r(6, 9, 6, 4, '#fff8ea').r(7, 10, 4, 1, dark(c, .2)); }
    else if (k === 'tea') { g.r(3, 7, 10, 7, '#fff8ea').e(8, 7, 5, 2, c).r(13, 8, 3, 4, '#fff8ea').r(13, 9, 1, 2, '#00000000').e(8, 15, 6, 1.5, '#d9cbb8').p(7, 3, '#ffffff').p(8, 2, '#ffffff').p(9, 4, '#ffffff'); }
    else if (k === 'pie') { g.e(9, 11, 8, 4, '#c98d55').e(9, 9, 7, 4, '#eec07a').e(9, 9, 5, 2.6, c).l(5, 8, 12, 11, '#eec07a').l(12, 7, 6, 11, '#eec07a'); }
    else if (DISH3[k]) DISH3[k](g, c, a);
    else { g.e(9, 11, 8, 4.5, '#ffffff').e(9, 12, 6, 3.6, '#d3dcec').e(9, 9.5, 6.5, 3.2, k === 'soup' ? c : dark(c, .1)); if (k === 'soup') g.e(7, 9, 2, 1, lite(c, .4)); else g.e(7, 8, 2.6, 2, c).e(11, 8, 2.6, 2, lite(c, .2)).e(9, 10, 2.4, 1.6, c); if (k === 'salad') g.e(5, 9, 1.8, 1.5, '#7cc65a').e(13, 9, 1.8, 1.5, '#7cc65a'); if (k === 'grill') g.l(5, 7, 8, 10, '#6b3f30').l(9, 7, 12, 10, '#6b3f30'); }
    if (k !== 'jam') a.forEach((q, i) => g.r(8 + i * 3, 7 + i, 2, 1, q)); g.out();
  });
}
function toolSprite(t) { return spr('tool' + t, 18, 18, 9, 9, g => { const H = '#b87a48', M = '#c9cdd8';
  if (t === 'hand') g.e(9, 11, 5, 4, '#ffd9b8').r(5, 4, 2, 7, '#ffd9b8').r(8, 2, 2, 8, '#ffd9b8').r(11, 3, 2, 7, '#ffd9b8').r(2, 9, 3, 2, '#ffd9b8').r(6, 14, 7, 2, '#ef7f7a');
  if (t === 'hoe') g.l(4, 14, 12, 4, H, 2).r(9, 2, 6, 3, M).r(9, 4, 2, 3, M);
  if (t === 'shovel') g.l(5, 12, 13, 3, H, 2).poly([[2, 11], [6, 9], [9, 13], [3, 17]], M);
  if (t === 'axe') g.l(4, 15, 11, 4, H, 2).poly([[9, 2], [15, 3], [15, 9], [10, 7]], M);
  if (t === 'pick') g.l(4, 15, 10, 5, H, 2).l(5, 3, 14, 5, M, 2).l(14, 5, 15, 9, M, 2);
  if (t === 'net') g.l(3, 16, 8, 9, H, 2).e(11, 6, 5, 5, '#e8f6ff').e(11, 6, 3, 3, '#b8dcf0');
  if (t === 'rod') g.l(3, 16, 14, 2, H, 1).l(4, 16, 15, 2, '#8f5a35').l(15, 3, 15, 11, '#ffffff').r(14, 11, 2, 2, '#ef4f4f');
  if (t === 'can') g.r(5, 7, 8, 8, '#5fa8d0').r(11, 7, 2, 8, '#3f7fa8').l(4, 10, 1, 6, '#5fa8d0', 2).l(7, 5, 12, 4, '#3f7fa8').l(13, 5, 14, 10, '#3f7fa8');
  if (t === 'seed') g.r(4, 4, 10, 11, '#f3e0c0').r(4, 4, 10, 3, '#5aa564').r(8, 9, 2, 4, '#5aa564').r(6, 8, 2, 2, '#7cc65a').r(10, 8, 2, 2, '#7cc65a');
  if (t === 'build') g.l(4, 15, 10, 8, H, 2).r(6, 3, 9, 5, '#8d91a2').r(6, 3, 3, 5, '#c9cdd8');
  if (t === 'bike') g.e(5, 12, 4, 4, INK).e(5, 12, 2.4, 2.4, '#e8f6ff').e(13.5, 12, 4, 4, INK).e(13.5, 12, 2.4, 2.4, '#e8f6ff').l(5, 12, 8, 6, '#ef6f5a').l(8, 6, 13, 12, '#ef6f5a').l(8, 7, 13, 6, '#ef6f5a').l(13, 12, 12, 4, '#ef6f5a').r(6, 4, 4, 1, INK).r(11, 3, 3, 1, INK);
  if (t === 'coin') g.e(9, 9, 6, 6, '#ffd45e').e(9, 9, 4, 4, '#f2b33a').r(8, 6, 2, 6, '#ffe9a0');
  g.out(); }); }

// ───────── 사람 ─────────
const HAIRS = ['짧은 머리', '단발', '긴 머리', '똥머리'];
function boatSprite() { return isoSpr('boat', 60, 50, 30, 34, 0, i => i.box(-.3, .1, 1.3, .9, 0, 7, '#b87a48', '#8a5535', (s, k, y0, x, y, c) => (y - y0 < 2 ? lite(c, .4) : (y - y0 | 0) % 3 === 0 ? dark(c, .15) : c)).box(.1, .1, .25, .9, 7, 8, '#d9a06a').box(.75, .1, .9, .9, 7, 8, '#d9a06a')); }
const shadow = (rx, ry) => spr(`sh${rx}|${ry}`, rx * 2 + 2, ry * 2 + 2, rx + 1, ry + 1, g => g.e(rx + 1, ry + 1, rx, ry, 'rgba(40,25,70,.26)'));
const _url = new Map();
function iconUrl(s) { let u = _url.get(s); if (!u) { u = s.cv.toDataURL(); _url.set(s, u); } return u; }

// ───────── 불 켜진 간판 ─────────
const lampSign = (c, r) => spr(`lsign${c}${r}`, 14, 16, 7, 15, g => { g.r(6, 0, 2, 3, '#4a3340').r(2, 3, 10, 10, '#4a3340').r(3, 4, 8, 8, '#ffe9a8').r(4, 13, 6, 1, '#4a3340'); const k = ['#e0604a', '#2f7fb8', '#3f8f4a', '#b0588f'][c]; if (r === 0) g.r(5, 6, 4, 4, k); else if (r === 1) g.e(7, 8, 2.6, 2.6, k); else g.poly([[7, 5], [10, 10], [4, 10]], k); g.out(); });
