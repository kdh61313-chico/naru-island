'use strict';
// ───────── 2.0 도트 그림: 위에서 내려다보는 세상. 한 칸은 16점이다 ─────────
const TP = new Map(), INK2 = '#3a2136';
const c32 = {}, toC = c => c32[c] ??= (() => { const v = parseInt(c.slice(1, 7), 16); return [v >> 16, v >> 8 & 255, v & 255, c.length > 7 ? parseInt(c.slice(7), 16) : 255]; })();
/** 점을 하나씩 찍는 그림판 */
class Dot {
  constructor(w, h) { this.w = w; this.h = h; this.a = new Array(w * h).fill(null); }
  p(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = c; return this; }
  at(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.a[y * this.w + x] : null; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  /** 글자 그림: 한 글자가 한 점 */
  s(x, y, rows, pal) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) this.p(x + i, y + j, c); } }); return this; }
  e(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) this.p(x, y, typeof c === 'function' ? c(x, y) : c); return this; }
  l(x0, y0, x1, y1, c, t = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c); return this; }
  /** 둘레에 짙은 선. c가 없으면 옆 색을 어둡게 쓴다 */
  out(c, k = .62) { const s = this.a.slice(), w = this.w; for (let y = 0; y < this.h; y++) for (let x = 0; x < w; x++) { if (s[y * w + x]) continue; let q = null; for (const [i, j] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= w || Y >= this.h) continue; q = s[Y * w + X] || q; } if (q && q.length < 8) this.a[y * w + x] = c || mix(q, INK2, k); } return this; }
  cv() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const g = c.getContext('2d'), im = g.createImageData(this.w, this.h); this.a.forEach((q, i) => { if (q) im.data.set(toC(q), i * 4); }); g.putImageData(im, 0, 0); return c; }
}
const dot2 = (key, w, h, ax, ay, fn) => { let s = TP.get(key); if (!s) { const g = new Dot(w, h); fn(g); s = { d2: 1, key, cv: g.cv(), ax, ay, w, h }; TP.set(key, s); } return s; };
const ramp2 = (c, n = 5) => [mix(c, '#2c1c4c', .52), mix(c, '#3a2458', .27), c, mix(c, '#fff2b8', .26), mix(c, '#fffbe0', .55)].slice(0, n);
const rnd = s => { let k = s * 7919 + 13; return () => hash(k++, s, 91); };

// ── 계절의 색: 깊은 그늘, 그늘, 바탕, 밝음, 가장 밝음 ──
const GR2 = [['#2a6a44', '#4c9444', '#78b448', '#96c854', '#bcdc6c'], ['#1e6044', '#3a8444', '#5ca048', '#7cb850', '#a8d060'], ['#8c4c2c', '#b87430', '#d89c3c', '#e8b84c', '#f8d870'], ['#8ca4cc', '#b0c4e4', '#d8e6f6', '#ecf4fc', '#ffffff'], ['#a8743c', '#c89850', '#e4bc70', '#f0d088', '#fce4a8'], ['#3c5c5c', '#54786c', '#6c947c', '#88ac8c', '#a8c4a0'], ['#1c6c6c', '#2c8c7c', '#48a890', '#6cc4a0', '#9cdcb4']];
const FO2 = [['#225c40', '#37803e', '#529e44', '#70b44c', '#94cc5c'], ['#185440', '#27723f', '#3c8c44', '#58a44c', '#80c058'], ['#74402c', '#9c5c2c', '#bc7c34', '#d49840', '#e8b854'], ['#7c94c0', '#a0b4d8', '#c8d8ec', '#e0ecf8', '#f8fcff'], ['#94643c', '#b48448', '#d0a460', '#e0b874', '#f0d090'], ['#304c54', '#446460', '#587c6c', '#70947c', '#8cac90'], ['#145c64', '#207874', '#389484', '#58b094', '#84ccac']];
const SA2 = ['#b88850', '#dcb878', '#f0d498', '#f8e4b0', '#fff2cc'], SO2 = ['#6c3c30', '#8c5438', '#a86c44', '#c08454', '#d49c68'], SW2 = ['#4c2c30', '#643c34', '#7c4c3c', '#90604a', '#a47258'];
const WA2 = [['#2c6cb0', '#3c8ccc', '#4ca4dc', '#74c4ec', '#b8ecfc'], ['#2464b0', '#308ccc', '#3ca8dc', '#68c8ec', '#b4f0fc'], ['#34649c', '#4484b4', '#549cc4', '#7cbcd8', '#bce4f0'], ['#3c64a4', '#5084bc', '#68a0d0', '#94c0e4', '#d0e8f8'], ['#1c7c98', '#2c9cb0', '#40b4c0', '#70d0d0', '#b8f0e4'], ['#3c5c74', '#4c7488', '#5c889c', '#80a8b4', '#b0ccd0'], ['#14486c', '#1c6088', '#2878a0', '#4c98b8', '#88c8d8']];
const CA2 = [['#3c2c3c', '#5c4448', '#7c5c54', '#987464', '#b48c74'], ['#2c3450', '#44506c', '#5c6c88', '#7888a0', '#98a8b8'], ['#342850', '#4c3c70', '#68548c', '#8470a8', '#a48cc0'], ['#402030', '#683440', '#884c4c', '#a8645c', '#c48070']];
// 이웃과 맞닿는 가장자리의 들쭉날쭉함 (16점마다 이어진다)
const JAG = [0, 1, 1, 2, 2, 1, 0, 0, 1, 2, 3, 2, 1, 1, 0, 0], SOFT = [0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0];
/** 여덟 이웃에서 스며드는 정도. nb: 북 북동 동 남동 남 남서 서 북서 */
function seep(nb, x, y, W, jag) {
  const q = [], u = x + .5, v = y + .5, a = W; if (nb & 1) q.push(v - jag[x]); if (nb & 4) q.push(16 - u - jag[y]); if (nb & 16) q.push(16 - v - jag[x]); if (nb & 64) q.push(u - jag[y]);
  if (nb & 2 && !(nb & 5)) q.push(Math.hypot(16 - u, v)); if (nb & 8 && !(nb & 20)) q.push(Math.hypot(16 - u, 16 - v)); if (nb & 32 && !(nb & 80)) q.push(Math.hypot(u, 16 - v)); if (nb & 128 && !(nb & 65)) q.push(Math.hypot(u, v));
  let f = 0; for (const d of q) f += Math.exp(-(d - a) / 1.9); return f ? -Math.log(f) * 1.9 : 99; // 0보다 작으면 안쪽
}
/** 풀잎 몇 포기가 있는 바탕 */
function grassPx(C, v) {
  const a = new Array(256).fill(C[2]), R = rnd(v + 40), put = (x, y, c) => { if (x >= 0 && y >= 0 && x < 16 && y < 16) a[y * 16 + x] = c; };
  if (v < 4) return a; const n = v < 9 ? 1 : 2; for (let k = 0; k < n; k++) { const x = 2 + Math.floor(R() * 11), y = 3 + Math.floor(R() * 10), t = R(); if (t < .45) { put(x, y, C[3]); put(x + 1, y + 1, C[3]); put(x + 3, y, C[3]); put(x + 2, y + 1, C[1]); put(x + 1, y + 2, C[1]); put(x, y + 1, C[1]); } else if (t < .8) { put(x, y, C[1]); put(x + 1, y + 1, C[1]); put(x + 2, y, C[1]); } else { put(x, y, C[3]); put(x + 1, y, C[3]); put(x + 2, y + 1, C[3]); } } return a;
}
function sandPx(C, v) { const a = new Array(256).fill(C[2]), R = rnd(v + 90); for (let k = 0; k < (v < 6 ? 1 : 3); k++) { const x = Math.floor(R() * 13), y = Math.floor(R() * 15); a[y * 16 + x] = C[1]; if (R() < .6) a[y * 16 + x + 1] = C[1]; if (R() < .5 && y) a[(y - 1) * 16 + x + 1] = C[3]; } if (v === 11) for (let x = 2; x < 13; x++) a[(8 + Math.round(Math.sin(x * .6))) * 16 + x] = C[3]; return a; }
function soilPx(C) { const a = new Array(256); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const r = y % 5, j = hash(x >> 1, y, 3); a[y * 16 + x] = r === 0 ? C[3] : r === 3 ? C[1] : r === 4 ? (j > .5 ? C[1] : C[2]) : j > .86 ? C[3] : j < .1 ? C[1] : C[2]; } return a; }
// 바닥: 손으로 놓은 돌과 널
const FL2 = {
  wood: ['plank', '#b87844'], plank: ['plank', '#e4cfae'], bridge: ['deck', '#b07444'], deck: ['plank', '#a8683c'], autumn: ['plank', '#c88450'], tatami: ['mat', '#c4c87c'], carpet: ['rug', '#c0404c', '#f0c050'], rug: ['rug', '#b85068', '#f4dcb0'], bluerug: ['rug', '#4470b4', '#f4e4b0'], greenrug: ['rug', '#4c9058', '#f4e4b0'], star: ['rug', '#44407c', '#f8d858'],
  check: ['check', '#f4ecdc', '#e0907c'], mosaic: ['check', '#5cb4c4', '#f0e4c8'], blackw: ['check', '#f0ecec', '#504c64'], marble: ['slab', '#e8e8f0'], slate: ['slab', '#7c8ca0'], sandstone: ['slab', '#dcb47c'], terra: ['slab', '#c87850'], cobble: ['stone', '#a8a8b4'], pebble: ['stone', '#c4b8a4'], lawnstep: ['step', '#c0bcb4'], flowerp: ['step', '#d4b898'], brickroad: ['brick', '#c8745c'], herring: ['brick', '#b8805c'], dirt: ['dirt', '#c49868'], ice: ['ice', '#b4dcf0'], rail: ['rail', '#a89880'],
};
function floorPx(i, v, C) {
  const [k, c, d] = FL2[FLOORS[i][0]] || ['slab', '#c8c0b0'], q = ramp2(c), a = new Array(256), s = (x, y, z) => hash(x, y, z + i);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { let o = q[2]; const j = y * 16 + x;
    if (k === 'plank' || k === 'deck') { const r = y >> 2, e = y & 3, off = (r * 7 + v * 5) % 16; o = e === 3 ? q[1] : e === 0 ? q[3] : q[2]; if (x === off) o = q[1]; if (e === 1 && s(x >> 2, r, v) > .72) o = mix(c, q[1], .4); if (k === 'deck' && (x === 1 || x === 14) && e === 1) o = q[0]; }
    else if (k === 'mat') o = x === 0 || x === 15 ? '#4c6c4c' : y === 0 ? q[1] : (x + y) % 2 ? q[2] : mix(c, '#fff8c0', .15);
    else if (k === 'rug') { const m = Math.abs(x - 7.5) + Math.abs(y - 7.5); o = m > 6.4 && m < 7.6 ? d : m < 2 ? d : (x + y) % 4 === 0 ? q[1] : q[2]; }
    else if (k === 'check') { const t = (x >> 3) ^ (y >> 3), b = ramp2(t ? c : d); o = (x & 7) === 7 || (y & 7) === 7 ? b[1] : (x & 7) === 0 || (y & 7) === 0 ? b[3] : b[2]; }
    else if (k === 'slab') { const ox = y > 7 ? 8 : 0, X = (x + ox) % 16; o = X === 15 || y % 8 === 7 ? q[1] : X === 0 || y % 8 === 0 ? q[3] : s(x >> 1, y >> 1, v) > .9 ? mix(c, q[1], .5) : q[2]; }
    else if (k === 'brick') { const r = y >> 2, X = (x + (r & 1 ? 4 : 0)) % 8, e = y & 3; o = X === 7 || e === 3 ? q[1] : e === 0 ? q[3] : s((x + (r & 1 ? 4 : 0)) >> 3, r, v) > .6 ? mix(c, '#fff0c0', .14) : q[2]; }
    else if (k === 'ice') o = (x + y * 2) % 23 === 0 || (x + y * 2) % 23 === 1 ? '#ecfaff' : s(x >> 2, y >> 2, 4) > .7 ? '#c8e8f6' : q[2]; else if (k === 'rail') o = (x & 7) < 3 ? '#7c5440' : q[2];
    else if (k === 'dirt') o = s(x >> 1, y, v) > .93 ? q[1] : s(x, y >> 1, v + 3) > .95 ? q[3] : q[2]; else o = null; a[j] = o; }
  if (k === 'rail') for (let x = 0; x < 16; x++) { a[4 * 16 + x] = '#d4d8e4'; a[5 * 16 + x] = '#6c7088'; a[11 * 16 + x] = '#d4d8e4'; a[12 * 16 + x] = '#6c7088'; }
  if (k === 'stone' || k === 'step') { const B = k === 'step' ? null : q[1]; for (let j = 0; j < 256; j++) a[j] = B; const L = k === 'step' ? [[2, 2, 5, 5], [9, 1, 5, 5], [1, 9, 6, 5], [9, 8, 5, 6]] : [[[0, 0, 7, 5], [8, 0, 7, 4], [0, 6, 4, 4], [5, 6, 6, 4], [12, 5, 3, 5], [0, 11, 6, 4], [7, 11, 4, 4], [12, 11, 3, 4]], [[0, 0, 4, 4], [5, 0, 5, 5], [11, 0, 4, 5], [0, 5, 4, 5], [5, 6, 6, 4], [12, 6, 3, 4], [0, 11, 7, 4], [8, 11, 7, 4]]][v & 1]; L.forEach(([X, Y, w, h], n) => { const t = s(n, v, 5), b = mix(c, t > .5 ? '#fff4d0' : '#5c4c78', t > .5 ? .12 : .12), R = ramp2(b); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if ((x === 0 || x === w - 1) && (y === 0 || y === h - 1)) continue; a[(Y + y) * 16 + X + x] = y === h - 1 ? R[1] : y === 0 || x === 0 && y < h - 2 ? R[3] : R[2]; } }); if (k === 'step' && FLOORS[i][0] === 'flowerp') a[7 * 16 + 7] = a[6 * 16 + 1] = '#f890b0'; }
  return a;
}
/** 땅 한 칸. k: 물 w, 모래 s, 풀 g, 숲 f, 밭 o, 젖은 밭 O, 바닥 f숫자 / up: 위에 덮이는 것들 [종류, 이웃] */
function land2(k, se, v, up, fr2 = 0) {
  return dot2(`L${k}|${se}|${v}|${up.map(u => u.join()).join(';')}|${fr2}`, 16, 16, 0, 0, g => {
    const tex = (q, w) => q === 'g' ? grassPx(GR2[se], w) : q === 'f' ? grassPx(FO2[se], w) : q === 's' ? sandPx(se === 3 ? ['#a8a4b8', '#ccccd8', '#e4e4ec', '#f0f2f8', '#ffffff'] : SA2, w) : q === 'o' ? soilPx(SO2) : q === 'O' ? soilPx(SW2) : q === 'c' ? caveF2(se, w) : floorPx(+q.slice(1), w, GR2[se]); let a = k === 'w' ? null : tex(k, v), W = WA2[se];
    if (k[0] === 'F' && a.some(c => !c)) { const b = grassPx(GR2[se], 0); a = a.map((c, i) => c || b[i]); }
    if (k === 'w') { a = new Array(256).fill(W[1]); const bank = up.find(u => u[0] === 'b')?.[1] || 0; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = seep(bank, x, y, 3, SOFT), e = seep(bank, x, y, 9, JAG); let c = e < 0 ? W[2] : e < 1.5 && (x + y) & 1 ? W[2] : W[1]; if (d < 4 + fr2 % 2 && d > 2.6 + fr2 % 2) c = W[4]; else if (d < 2.6 + fr2 % 2) c = W[3]; a[y * 16 + x] = c; }
      const R = rnd(v + 7); for (let n = 0; n < (v % 4 === 0 ? 2 : v % 3 === 0 ? 1 : 0); n++) { const X = 2 + Math.floor(R() * 8), Y = 2 + Math.floor(R() * 11), L = 2 + (fr2 + n * 2 + v) % 4; if ((fr2 + v + n) % 4 === 3) continue; for (let x = 0; x < L; x++) a[Y * 16 + X + x] = W[3]; if (L > 3) { a[Y * 16 + X + 1] = W[4]; if (Y < 15) a[(Y + 1) * 16 + X + L] = W[2]; } }
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const N = bank & 1 && y - SOFT[x], d = seep(bank, x, y, 1, SOFT); if (bank & 1 && N < 5) a[y * 16 + x] = N < 1 ? SA2[1] : N < 4 ? (hash(x >> 1, y) > .6 ? '#a87850' : '#98683f') : '#5c4440'; else if (d < 0) a[y * 16 + x] = SA2[0]; } }
    for (const [q, nb] of up) { if (q === 'b') continue; const T2 = tex(q, 0), C = q === 'g' ? GR2[se] : q === 'f' ? FO2[se] : q === 's' ? SA2 : null, o = a.slice(); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = seep(nb, x, y, q === 's' ? 1.5 : 2, q === 's' ? SOFT : JAG), i = y * 16 + x; if (d < -1) a[i] = T2[i]; else if (d < 0) a[i] = q === 's' ? C[3] : nb & 1 && y < 7 ? C[1] : C[3]; else if (d < 1 && q !== 's') a[i] = nb & 1 && y < 8 ? C[0] : C[1]; else if (d < 2.2 && q !== 's' && nb & 1 && y < 9) a[i] = mix(o[i], INK2, .22); } }
    g.a = a;
  });
}
const caveF2 = (t, v) => { const C = CA2[t] || CA2[0], a = new Array(256).fill(C[2]), R = rnd(v + 200); for (let k = 0; k < (v < 6 ? 1 : 3); k++) { const x = 1 + Math.floor(R() * 11), y = 1 + Math.floor(R() * 12), w = 2 + Math.floor(R() * 3); for (let i = 0; i < w; i++) { a[y * 16 + x + i] = C[3]; a[(y + 1) * 16 + x + i] = C[1]; } } return a; };
const CLIFF = 12;
/** 언덕의 앞면. n: 층 수, L R: 양 끝 */
const cliff2 = (n, se, v, sand, L, R) => dot2(`K${n}|${se}|${v}|${sand ? 1 : 0}${L ? 1 : 0}${R ? 1 : 0}`, 16, n * CLIFF + 4, 0, 0, g => {
  const C = sand ? ['#8c6040', '#b48454', '#d0a068', '#e4bc80', '#f4d8a0'] : ['#5c3840', '#845044', '#a86c4c', '#c48858', '#dca870'], G = sand ? SA2 : GR2[se], H = n * CLIFF;
  for (let y = 0; y < H; y++) for (let x = 0; x < 16; x++) { const r = Math.floor((y + 1) / 6), X = x + (r % 2 ? 4 : 0) + v * 8, s = Math.floor(X / 8), e = X % 8, f = (y + 1) % 6, j = hash(s, r, 5) > .5; g.p(x, y, e === 7 || f === 5 ? C[0] : f === 0 ? C[3] : e === 0 ? C[3] : f === 4 || e === 6 ? C[1] : j ? mix(C[2], C[3], .4) : C[2]); }
  for (let x = 0; x < 16; x++) { const d = 2 + JAG[x]; for (let y = 0; y < d; y++) g.p(x, y, y === d - 1 ? G[1] : G[2]); g.p(x, d, mix(C[1], INK2, .4)); g.p(x, H - 1, C[0]); g.p(x, H, '#2c1c3444'); g.p(x, H + 1, '#2c1c3430'); } if (L) for (let y = 0; y < H; y++) g.p(0, y, C[0]); if (R) for (let y = 0; y < H; y++) g.p(15, y, C[0]).p(14, y, C[1]);
});
const lip2 = (se, nb, sand) => dot2(`J${se}|${nb}|${sand ? 1 : 0}`, 16, 16, 0, 0, g => { const G = sand ? SA2 : GR2[se]; for (let i = 0; i < 16; i++) { const j = SOFT[i]; if (nb & 1) { g.p(i, 0, G[0]).p(i, 1, G[4]).p(i, 2, G[4]); if (j) g.p(i, 3, G[3]); } if (nb & 8) { g.p(0, i, '#5c3840').p(1, i, '#a86c4c').p(2, i, '#845044').p(3 + j, i, G[4]); if (j) g.p(3, i, G[3]); } if (nb & 2) { g.p(15, i, '#5c3840').p(14, i, '#845044').p(13, i, '#a86c4c').p(12 - j, i, G[1]); if (j) g.p(12, i, G[1]); } } });
const caveWall2 = (t, v, L, R) => dot2(`CW${t}|${v}|${L ? 1 : 0}${R ? 1 : 0}`, 16, 36, 0, 20, g => { const C = CA2[t] || CA2[0]; for (let y = 12; y < 36; y++) for (let x = 0; x < 16; x++) { const q = hash((x + v * 16) >> 2, (y + ((x + v * 16) >> 2) % 2 * 3) >> 3, 8), f = (y + ((x + v * 16) >> 2) % 2 * 3) % 8; g.p(x, y, f === 7 ? C[0] : f === 0 ? C[3] : x % 4 === 3 ? C[1] : q > .5 ? C[2] : mix(C[2], C[1], .5)); } for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) g.p(x, y, mix(C[0], '#140c20', .5)); for (let x = 0; x < 16; x++) g.p(x, 11, C[4]).p(x, 12, C[3]).p(x, 35, C[0]); });

// ── 나무: 잎 뭉치를 아래에서 위로 겹친다 ──
function canopy2(g, cx, cy, rx, ry, C, seed, rad = 4.6) {
  const R = rnd(seed), B = []; for (let k = 0; k < 400 && B.length < rx * ry / 5.2; k++) { const a = R() * 6.283, d = Math.sqrt(R()), x = cx + Math.cos(a) * rx * d * .88, y = cy + Math.sin(a) * ry * d * .88; if (B.every(b => Math.hypot(b[0] - x, (b[1] - y) * 1.3) > 2.9)) B.push([x, y, rad * (.85 + R() * .4)]); }
  if (rx > 12) for (let k = 0; k < 11; k++) { const a = k * .571 + seed, x = cx + Math.cos(a) * rx * .82, y = cy + Math.sin(a) * ry * .8; B.push([x, y, rad * (1.05 + hash(k, seed) * .55)]); } g.e(cx, cy, rx - 1, ry - 1, C[1]); B.sort((a, b) => b[1] - a[1]); for (const [x, y, r] of B) { const l = (-(x - cx) / rx * .45 - (y - cy) / ry * .9), t = l > .34 ? 3 : l > -.34 ? 2 : 1; g.e(x, y + 1, r, r * .8, C[Math.max(0, t - 1)]); g.e(x, y, r - .4, r * .74, C[t]); g.e(x - r * .28, y - r * .26, r * .5, r * .32, C[Math.min(4, t + 1)]); }
}
const BARK = ['#4c2c34', '#6c4038', '#8c5840', '#a87450', '#c49468'];
function trunk2(g, x, y0, y1, w, C = BARK) { for (let y = y0; y <= y1; y++) { const f = y > y1 - 3 ? y - y1 + 3 : 0; for (let i = -f; i < w + f; i++) g.p(x + i, y, i <= 0 ? C[3] : i >= w - 2 ? C[1] : (y + i * 3) % 7 === 0 ? C[1] : C[2]); } for (let i = 0; i < w; i++) g.p(x + i, y0, C[0]).p(x + i, y0 + 1, C[0]).p(x + i, y0 + 2, C[1]); }
const TREE2 = { oak: [GR2[0], GR2[1], ['#8c3c2c', '#b8582c', '#dc7c34', '#f09c44', '#fcc464'], null], birch: [['#3c8440', '#64a844', '#8cc450', '#b0d864', '#d4ec88'], ['#2c7c44', '#4c9c48', '#70b850', '#98cc60', '#c4e480'], ['#a4702c', '#cc9830', '#ecbc3c', '#f8d45c', '#fff08c'], null], blossom: [['#a84c80', '#d8709c', '#f49cb8', '#fcc0d0', '#ffe4ec'], ['#2c7448', '#449848', '#68b450', '#8ccc60', '#b8e080'], ['#8c2c34', '#b84038', '#dc6044', '#f08858', '#fcb480'], null], mist: [0, 1, 2, 3].map(() => ['#4c5c80', '#6c80a0', '#8ca4bc', '#acc4d0', '#d0e4e4']) };
const tree2 = (kind, s, v) => dot2(`tree${kind}${s}${v}`, 56, 72, 28, 62, g => {
  const x = 28;
  if (kind === 'pine') { const C = s === 3 ? ['#2c5058', '#3c6c64', '#50846c', '#dcecf8', '#ffffff'] : ['#184c44', '#246848', '#36844c', '#50a054', '#7cbc60']; trunk2(g, x - 3, 52, 63, 6); for (let t = 4; t >= 0; t--) { const y1 = 20 + t * 9 - v, W = 7 + t * 3.4; for (let y = 0; y < 15; y++) { const w = W * (y + 2) / 16; for (let i = -Math.round(w); i <= w; i++) { const e = y > 12 - (JAG[(i + 32 + t * 5) & 15]), q = i / w; if (y > 14 - JAG[(i + 32 + t * 3) & 15]) continue; g.p(x + i, y1 + y - 10, e ? C[0] : s === 3 && y < 7 + JAG[(i + 40) & 15] ? (q > .3 ? '#c4d8ec' : C[3]) : q < -.25 ? C[3] : q > .35 ? C[1] : (i + y * 2) % 5 === 0 ? C[1] : C[2]); } } } return g.out(INK2); }
  if (kind === 'palm') { const C = s === 3 ? ['#3c6c58', '#5c8c68', '#7ca878', '#a0c090', '#d0e4c0'] : ['#1c6840', '#2c8c44', '#48a84c', '#74c458', '#a8dc70']; for (let y = 20; y < 64; y++) { const q = Math.round(Math.sin((y - 20) / 44 * 1.8) * 5) - 4; for (let i = 0; i < 5; i++) g.p(x + q + i, y, y % 4 === 0 ? '#6c4838' : i < 2 ? '#d0a070' : i > 3 ? '#8c6044' : '#b48458'); } for (const [a, l] of [[-2.9, 19], [-2.35, 17], [-1.57, 15], [-.8, 17], [-.25, 19], [.5, 16], [2.65, 16], [1.5, 10]]) for (let t = 0; t <= 1; t += .02) { const X = x - 2 + Math.cos(a) * l * t, Y = 19 + Math.sin(a) * l * t * .7 + t * t * 9; const w = Math.sin(Math.min(1, t * 1.15) * 3.14) * 3 + .6; for (let k = -w; k <= w; k++) g.p(X, Y + k, k < -w * .3 ? C[3] : k > w * .5 ? C[0] : (t * 50 | 0) % 4 === 0 ? C[1] : C[2]); } g.e(x - 4, 22, 2.3, 2.3, '#8c5440').e(x + 1, 23, 2.3, 2.3, '#a46848'); return g.out(INK2); }
  const B = kind === 'birch', T3 = B ? ['#6c6074', '#a8a0ac', '#e4dcd8', '#f8f4ec', '#ffffff'] : BARK; trunk2(g, x - 3, 40, 63, B ? 5 : 7, T3); if (B) for (const [a, b] of [[0, 46], [2, 50], [0, 55], [1, 59]]) g.r(x - 3 + a, b, 2, 1, '#4c4054');
  const C = TREE2[kind]?.[s]; if (!C) { for (const [a, b, c, d] of [[x, 44, x - 11, 26], [x + 2, 42, x + 12, 24], [x, 40, x, 18], [x - 6, 34, x - 14, 33], [x + 6, 34, x + 15, 32], [x, 30, x + 6, 16], [x - 1, 28, x - 7, 15]]) { g.l(a, b, c, d, T3[2], 2); g.l(a, b - 1, c, d - 1, '#f4faff', 1); } for (let y = 40; y < 44; y++) g.p(x - 3, y, T3[2]).p(x, y, T3[2]); return g.out(INK2); }
  { const W = [17, 19, 15][v], q = v * 9 + s * 31 + kind.length; if (B) { canopy2(g, x, 33, 15, 11, C, q); canopy2(g, x + 1, 19, 11, 11, C, q + 5); } else { canopy2(g, x - 9 + v * 3, 31, 12, 9, C, q + 3); canopy2(g, x + 10 - v, 30, 12, 10, C, q + 7); canopy2(g, x, 22 - v, W, 14, C, q); } } if (kind === 'blossom' && s === 0) for (let k = 0; k < 7; k++) g.p(12 + hash(k, v) * 32, 14 + hash(v, k) * 26, '#ffffff'); g.out(INK2);
});
const stump2 = null;
const rock2 = (v, s) => dot2(`rock${v}${s === 3 ? 1 : 0}`, 20, 20, 10, 16, g => { const C = [['#4c4868', '#706c8c', '#9898b0', '#bcc0cc', '#e0e4e8'], ['#5c4854', '#846c70', '#a89488', '#c8b8a4', '#e4dcc8'], ['#44546c', '#647c8c', '#88a0a8', '#b0c4c4', '#dce8e0']][v], b = (x, y, rx, ry) => { g.e(x, y, rx, ry, C[1]); g.e(x - .6, y - .8, rx - .9, ry - 1, C[2]); g.e(x - 1.2, y - 1.8, rx - 2.2, ry - 2.6, C[3]); g.r(x - 3, y - ry + 2, 2, 1, C[4]); g.l(x + 1, y - 1, x + 3, y + 2, C[1]); }; if (v === 2) { b(6, 14, 4.5, 4); b(12, 11, 6.5, 6.5); } else if (v === 1) { b(10, 12, 7.5, 5.5); b(16, 15, 3, 2.6); } else { b(10, 11, 7.5, 7); g.r(4, 16, 3, 1, C[0]); } if (s === 3) g.e(9, 6, 5, 2, '#ffffff'); g.out(INK2); });
const plant2 = (k, s, v) => dot2(`plant${k}${s}${v}`, 24, 26, 12, 20, g => {
  const C = GR2[s], X = 12, Y = 24;
  if (k === 'bush') { canopy2(g, X, 15, 10, 8, s === 3 ? GR2[3] : FO2[s], v + 60, 3.6); if (s < 3) for (let i = 0; i < 4; i++) { const x = 5 + hash(i, v, 4) * 13, y = 9 + hash(v, i, 5) * 11, c = ['#f86c70', '#fcd45c', '#f8f4ff'][v % 3]; g.r(x, y, 2, 2, c).p(x, y, '#fffbe4'); } return g.out(INK2); }
  if (k === 'reed') { for (const [x, h] of [[7, 14], [10, 19], [13, 16], [16, 12]]) { for (let y = 0; y < h; y++) g.p(x + (y > h * .7 ? 1 : 0), Y - 3 - y, y % 3 ? C[1] : C[2]); g.r(x, Y - h - 4, 2, 4, '#8c5438').p(x, Y - h - 4, '#b47850'); } return; }
  const bl = (x, h, d, c) => { for (let y = 0; y < h; y++) g.p(x + Math.round(d * y / h), Y - 4 - y, y > h * .55 ? c[3] : y > 1 ? c[2] : c[1]); };
  if (k === 'tuft') { for (const [x, h, d] of [[[7, 5, -2], [9, 7, -1], [11, 8, 0], [13, 7, 2], [15, 5, 2]], [[8, 5, -2], [10, 7, 0], [13, 6, 2]], [[6, 4, -1], [9, 6, 0], [11, 5, 1], [15, 6, 1], [17, 4, 2]]][v]) { bl(x + 1, h - 1, d, [0, 0, C[1], C[1]].map(c => c || C[0])); bl(x, h, d, [C[0], C[1], C[1], C[3]]); } return; }
  if (s === 3) { g.r(9, 19, 3, 1, C[1]).r(13, 21, 2, 1, C[1]); return; } const c = [['#ffffff', '#fcd45c'], ['#f88ca8', '#fff0a8'], ['#9c8cf0', '#fff0a8']][v], f = (x, y) => { g.p(x, y + 2, C[1]).p(x, y + 3, C[0]).p(x + 1, y + 3, C[1]); g.p(x - 1, y, c[0]).p(x + 1, y, c[0]).p(x, y - 1, c[0]).p(x, y + 1, c[0]).p(x, y, c[1]); }; f(8, 14); f(15, 17); if (v) f(13, 11); });
