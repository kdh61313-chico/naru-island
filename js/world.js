'use strict';
// ───────── 지도: 땅, 높이, 바닥재, 지붕, 물건을 칸마다 담는다 ─────────
const smooth = t => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), step01 = (a, b, v) => smooth(clamp((v - a) / (b - a), 0, 1));
function noise(x, y, s = 0) { const a = Math.floor(x), b = Math.floor(y), u = smooth(x - a), v = smooth(y - b), h = (i, j) => hash(a + i, b + j, s); return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v; }
const fbm = (x, y, s) => noise(x, y, s) * .6 + noise(x * 2.1, y * 2.1, s + 9) * .28 + noise(x * 4.3, y * 4.3, s + 21) * .12;
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
const lineDist = (x, y, pts) => { let m = 1e9; for (let i = 0; i + 1 < pts.length; i++) m = Math.min(m, segDist(x, y, ...pts[i], ...pts[i + 1])); return m; };

class GMap {
  constructor(id, w, h) { this.id = id; this.objV = 0; this.w = w; this.h = h; const n = w * h; this.g = new Uint8Array(n).fill(G.WATER); this.z = new Uint8Array(n); this.fl = new Uint8Array(n); this.rf = new Uint8Array(n); this.obj = new Map(); this.roofV = 0; this.waterV = 0; }
  i(x, y) { return y * this.w + x; }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  ground(x, y) { return this.in(x, y) ? this.g[this.i(x, y)] : ['cave', 'snow', 'desert', 'deep', 'keep'].includes(this.id) ? G.WALL : G.WATER; }
  hgt(x, y) { return this.in(x, y) ? this.z[this.i(x, y)] : 0; }
  floor(x, y) { return this.in(x, y) ? this.fl[this.i(x, y)] : 0; }
  roof(x, y) { return this.in(x, y) ? this.rf[this.i(x, y)] : 0; }
  at(x, y) { return this.in(x, y) ? this.obj.get(this.i(x, y)) : undefined; }
  put(x, y, o) { this.objV++; this.obj.set(this.i(x, y), o); return o; }
  del(x, y) { this.objV++; this.obj.delete(this.i(x, y)); }
  water(x, y) { return this.ground(x, y) === G.WATER && !this.floor(x, y); }
  solid(x, y) { if (!this.in(x, y) || this.water(x, y) || this.g[this.i(x, y)] === G.WALL) return true; const o = this.at(x, y); return !!o && isSolid(o); }
  px(x, y) { const q = this.ground(x, y); return q === G.WALL ? 20 : q === G.WATER ? (this.floor(x, y) ? 0 : -4) : this.hgt(x, y) * 8; } // 화면 높이
  /** 바다와 이어진 물인지 (섬의 연못 구분용) */
  seaMask() {
    if (this._sea && this._seaV === this.waterV) return this._sea;
    const m = new Uint8Array(this.w * this.h), q = [];
    for (let x = 0; x < this.w; x++) q.push([x, 0], [x, this.h - 1]); for (let y = 0; y < this.h; y++) q.push([0, y], [this.w - 1, y]);
    while (q.length) { const [x, y] = q.pop(); if (!this.in(x, y)) continue; const i = this.i(x, y); if (m[i] || this.g[i] !== G.WATER) continue; m[i] = 1; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    this._seaV = this.waterV; return this._sea = m;
  }
  /** 지붕 모서리 높이: 가장자리에서 안쪽으로 갈수록 높아진다 */
  roofCorners() {
    if (this._rc && this._rcV === this.roofV) return this._rc;
    const m = new Map(), W = this.w + 1, open = [];
    for (let i = 0; i < this.rf.length; i++) if (this.rf[i]) { const x = i % this.w, y = i / this.w | 0; for (const [a, b] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]) m.set(b * W + a, 9); }
    for (const k of m.keys()) { const x = k % W, y = k / W | 0; if (!(this.roof(x, y) && this.roof(x - 1, y) && this.roof(x, y - 1) && this.roof(x - 1, y - 1))) { m.set(k, 0); open.push(k); } }
    for (let n = 0; n < open.length; n++) { const k = open[n], v = m.get(k); if (v >= 3) continue; for (const d of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) if (m.has(k + d) && m.get(k + d) > v + 1) { m.set(k + d, v + 1); open.push(k + d); } }
    for (const [k, v] of m) if (v > 3) m.set(k, 3);
    this._rcV = this.roofV; return this._rc = m;
  }
}
function isSolid(o) { if (o.t === 'b') return !!BUILD[o.id].solid; return !['forage', 'crop', 'wild', 'tuft', 'reed', 'drop', 'dig', 'ladder', 'up', 'petal', 'kelp', 'vent', 'puff12', 'trap13', 'kdown13', 'kup13', 'duo13', 'crate18', 'xspot18', 'log18'].includes(o.t); }

/** 설계도를 땅에 세운다 */
function stampPlan(m, plan, x0, y0, rf) {
  const H = plan.rows.length, W = plan.rows[0].length, z = m.hgt(x0 + (W >> 1), y0 + H - 1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x0 + x, Y = y0 + y, i = m.i(X, Y), c = plan.rows[y][x]; if (c === ' ') continue; m.z[i] = z; if (m.g[i] !== G.SAND) m.g[i] = G.GRASS; m.fl[i] = plan.floor; m.rf[i] = rf || plan.roof; m.obj.delete(i);
    if ('#WDFA'.includes(c)) m.obj.set(i, { t: 'b', id: { '#': 'wall_', W: 'win_', D: 'door_', F: 'flw_', A: 'aww_' }[c] + plan.wall }); else if (c === '~') { m.g[i] = G.SOIL; m.fl[i] = 0; } else if (c !== '.') m.obj.set(i, { t: 'b', id: PLAN_KEY[c], r: 0 });
  }
  m.roofV++; m.objV++;
}

const MAINW = 320, HARB = { x: 282, y: 204 }, CAVE = { x: 236, y: 166 };
const V = { x: 92, y: 122 }; // 마을 중심
const LAKE = { x: 162, y: 116 }, SPRING = { x: 104, y: 22 }, GIANT = { x: 104, y: 46 }, MILL = { x: 38, y: 122 };
const RIVER = [[152, 136], [142, 156], [148, 178], [138, 200], [142, 223]];
let DOCK = { x: 92, y: 190 }, STELE_POS = [];
const ROADS = [];

/** 대륙: 언제나 같은 모습으로 만들어진다 (나중에 모두가 함께 걷는 세계) */
function makeMainland() {
  const W = MAINW, m = new GMap('main', W, W), r = rngOf(20260101);
  ROADS.length = 0;
  ROADS.push([[V.x, V.y], [V.x + 2, 150], [V.x - 3, 172], [V.x, 214]], [[V.x, V.y], [118, 126], [134, 118], [LAKE.x - 24, LAKE.y]], [[V.x, V.y], [98, 96], [92, 74], [GIANT.x, GIANT.y + 6]], [[V.x, V.y], [66, 128], [MILL.x + 4, MILL.y + 4]], [[V.x + 1, 156], [120, 164], [143, 164], [170, 160], [186, 148]], [[186, 148], [212, 172], [CAVE.x, CAVE.y + 5]], [[212, 172], [250, 196], [HARB.x, HARB.y]], [[250, 196], [242, 232], [234, 262]]);
  const road = (x, y) => Math.min(...ROADS.map(p => lineDist(x, y, p)));
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = m.i(x, y), dx = (x - 112) / 104, dy = (y - 112) / 104, e1 = Math.pow(Math.abs(dx) ** 2.6 + Math.abs(dy) ** 2.6, 1 / 2.6) + (fbm(x / 22, y / 22, 3) - .5) * .32, e2 = Math.pow(Math.abs((x - 232) / 78) ** 2.4 + Math.abs((y - 214) / 70) ** 2.4, 1 / 2.4) + (fbm(x / 20, y / 20, 6) - .5) * .3, edge = Math.min(e1, e2), east = e2 < e1, cave = Math.hypot(x - CAVE.x, y - CAVE.y);
    const lake = Math.hypot(x - LAKE.x, (y - LAKE.y) * 1.15) + (fbm(x / 9, y / 9, 5) - .5) * 13, riv = lineDist(x, y, RIVER) + (noise(x / 5, y / 5, 8) - .5) * 1.6;
    const spring = Math.hypot(x - SPRING.x, y - SPRING.y), pond = Math.min(Math.hypot(x - 58, y - 88), Math.hypot(x - 60, y - 166), Math.hypot(x - 128, y - 62)) + (noise(x / 3, y / 3, 4) - .5) * 3;
    if (edge > .93 || lake < 22 || riv < 2.4 || spring < 2.6 || pond < 4.2) { m.g[i] = G.WATER; continue; }
    const vd = Math.hypot(x - V.x, y - V.y), rd = road(x, y), forest = step01(98, 78, y + (fbm(x / 14, y / 14, 11) - .5) * 26);
    m.g[i] = edge > (east && y > 226 ? .86 - Math.min(.3, (y - 226) / 60) : .86) || lake < 23.6 && fbm(x / 6, y / 6, 2) > .5 ? G.SAND : forest > .5 ? G.FOREST : G.GRASS;
    const flat = step01(3, 9, rd) * step01(19, 27, vd) * step01(24, 31, lake) * step01(4, 9, riv) * step01(.86, .72, edge) * step01(6, 10, pond) * step01(5, 9, spring) * step01(5, 9, Math.hypot(x - GIANT.x, y - GIANT.y)) * step01(5, 9, Math.hypot(x - MILL.x, y - MILL.y)) * step01(9, 16, Math.hypot(x - HARB.x, y - HARB.y) - 10) * (y > 232 ? 0 : 1);
    m.z[i] = clamp(Math.floor((fbm(x / 17, y / 17, 31) * 6.6 - 1.9 + (cave < 26 ? (1 - cave / 26) * 3.4 : 0)) * flat * step01(4, 8, Math.hypot(x - CAVE.x, y - CAVE.y - 3))), 0, 3);
    if (rd < 1.3 && vd > 9 && Math.hypot(x - HARB.x, y - HARB.y) > 5) m.fl[i] = 7;
  }
  // 물 위를 지나는 길은 다리로
  for (const p of ROADS) for (let i = 0; i + 1 < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2); for (let k = 0; k <= n; k++) { const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n); if (y > 186 && p === ROADS[0]) continue; for (const [a, b] of [[0, 0], [0, 1]]) if (m.ground(x + a, y + b) === G.WATER && m.in(x + a, y + b)) m.fl[m.i(x + a, y + b)] = 9; } }
  // 나루터: 남쪽 길 끝의 바다
  let dy = 180; while (dy < W - 8 && m.ground(V.x, dy) !== G.WATER) dy++;
  for (let k = -1; k < 5; k++) for (const a of [0, 1]) if (m.ground(V.x + a, dy + k) === G.WATER) m.fl[m.i(V.x + a, dy + k)] = 9;
  for (let k = 1; k < 5; k++) for (const a of [0, 1]) { const i = m.i(V.x + a, dy + k); if (m.g[i] !== G.WATER) m.fl[i] = 9; }
  DOCK = { x: V.x, y: dy + 3 }; m.put(V.x + 2, dy + 3, { t: 'boat' });
  // 호수 부두
  let lx = LAKE.x - 26; while (m.ground(lx, LAKE.y) !== G.WATER) lx++;
  for (let k = -2; k < 6; k++) for (const a of [0, 1]) m.fl[m.i(lx + k, LAKE.y + a)] = 9; m.lakePier = { x: lx, y: LAKE.y };
  // 마을
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (Math.hypot(x, y) < 6.4) m.fl[m.i(V.x + x, V.y + y)] = 8;
  let ctr = V; const B = (rows, wall, roof, floor, x, y) => { stampPlan(m, { rows, wall, roof, floor }, x, y); const H = rows.length, w = rows[0].length; for (let j = 0; j < H; j++) for (let i = 0; i < w; i++) if (rows[j][i] === 'D') { // 문에서 광장까지 길
    let px = x + i, py = y + j; if (j === H - 1) py++; else px++; for (let n = 0; n < 40 && Math.hypot(px - ctr.x, py - ctr.y) > (ctr === V ? 5.5 : 4.5); n++) { const q = m.i(px, py); if (!m.rf[q]) { m.fl[q] = 7; m.z[q] = 0; } if (j === H - 1 ? py < ctr.y && Math.abs(py - ctr.y) > 1 : !(px < ctr.x && Math.abs(px - ctr.x) > 1)) py += Math.sign(ctr.y - py) || 0, py === ctr.y && (px += Math.sign(ctr.x - px)); else px += Math.sign(ctr.x - px); } } };
  B(['########', '#fs..ss#', '#......W', '#nnnn..#', '#......W', '#p....l#', '#F#D##F#'], 'plaster', 1, 1, V.x - 17, V.y - 13);
  B(['########', '#s..ss.#', '#......W', '#.nnn..#', '#......W', '#l....p#', '#A#D##A#'], 'wood', 3, 1, V.x - 4, V.y - 17);
  B(['#######', '#hh.hh#', '#.....F', '#p....#', '#..n..F', '#l....#', '#A#D#A#'], 'blue', 2, 2, V.x + 9, V.y - 14);
  B(['########', '#k.k.rr#', '#......#', 'W.tc.t.D', '#......#', 'W.tc..l#', '###W#W##'], 'brick', 5, 3, V.x - 19, V.y + 2);
  B(['#######', '#f.ss.#', '#.....W', '#l..t.#', '#.....W', '#p....#', '#F#D#F#'], 'stone', 4, 1, V.x + 11, V.y + 1);
  const b = (x, y, id, r = 0) => m.put(V.x + x, V.y + y, { t: 'b', id, r, fix: 1 });
  b(0, 0, 'fountain'); m.put(V.x + 4, V.y - 4, { t: 'stall' }); m.put(V.x - 4, V.y - 4, { t: 'board' });
  [[-5, 4], [5, 4], [-6, -2], [6, -1], [2, 8], [-2, 8], [3, 30], [-1, 44]].forEach(([x, y]) => b(x, y, 'streetlamp')); b(-3, 4, 'bench', 3); b(3, 4, 'bench', 3); b(0, -5, 'bench', 1);
  [[-6, 2], [-6, 1], [6, 2], [6, 1]].forEach(([x, y], i) => b(x, y, ['flowers_r', 'flowers_y', 'flowers_b', 'flowers_r'][i])); [[-8, -5], [8, -5], [7, 7], [-7, 7]].forEach(([x, y]) => { m.put(V.x + x, V.y + y, { t: 'tree', k: 'blossom', v: 1, fix: 1 }); m.fl[m.i(V.x + x, V.y + y)] = 0; });
  // 특별한 곳
  m.put(GIANT.x, GIANT.y, { t: 'giant' }); for (const [a, c] of [[1, 0], [-1, 0], [0, -1], [-1, -1], [1, -1], [0, 1]]) m.put(GIANT.x + a, GIANT.y + c, { t: 'block' });
  m.put(MILL.x, MILL.y, { t: 'mill' }); for (const [a, c] of [[-1, 0], [0, -1], [-1, -1]]) m.put(MILL.x + a, MILL.y + c, { t: 'block' });
  STELE_POS = [[60, 96], [196, 168], [128, 70], [70, 40], [40, 160]].map(([x, y], n) => { for (let k = 0; k < 400; k++) { const X = Math.round(x + (r() - .5) * k * .1), Y = Math.round(y + (r() - .5) * k * .1); if (!m.water(X, Y) && !m.floor(X, Y) && !m.at(X, Y)) { m.put(X, Y, { t: 'stele', n }); return [X, Y]; } } return [x, y]; });
  // 샘을 감싸는 숲: 비석 다섯 개를 읽으면 남쪽 덤불이 열린다
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = Math.hypot(x, y); if (d > 6 && d < 8.4 && !m.water(SPRING.x + x, SPRING.y + y)) m.put(SPRING.x + x, SPRING.y + y, Math.abs(x) < 2 && y > 0 ? { t: 'seal' } : { t: 'tree', k: 'pine', v: (x + y * 3 + 30) % 3, fix: 1 }); }
  eastSide(m, r, B, c => { ctr = c; });
  // 나무, 바위, 풀
  for (let y = 2; y < W - 2; y++) for (let x = 2; x < W - 2; x++) {
    const i = m.i(x, y); if (m.g[i] === G.WATER || m.fl[i] || m.rf[i] || m.obj.has(i)) continue;
    const vd = Math.min(Math.hypot(x - V.x, y - V.y), Math.hypot(x - HARB.x, y - HARB.y)), sd = Math.hypot(x - SPRING.x, y - SPRING.y), q = r(), n = fbm(x / 8, y / 8, 41), v = Math.floor(r() * 3); if (sd < 8.5) { if (sd > 3 && q < .25) m.put(x, y, { t: 'wild', v }); continue; }
    if (vd < 24 && (m.rf[m.i(x, Math.min(W - 1, y + 1))] || m.rf[i - 1] || m.rf[i + 1])) continue;
    if (m.g[i] === G.SAND) { if (q < .012) m.put(x, y, { t: 'rock', v: v % 3 }); else if (q > .978 && y > 200 && x > 160) m.put(x, y, { t: 'tree', k: 'palm', v }); continue; }
    if (Math.hypot(x - MILL.x, y - MILL.y) < 8 || Math.hypot(x - GIANT.x - 1, y - GIANT.y - 2) < 6 || Math.hypot(x - CAVE.x, y - CAVE.y - 3) < 6) { if (q < .2) m.put(x, y, { t: 'wild', v }); continue; }
    const f = m.g[i] === G.FOREST, dense = f ? (n > .47 ? .24 : .07) : n > .6 ? .13 : .012; let nearRoad = 0; for (let a = -1; a < 2 && !nearRoad; a++) for (let c = -1; c < 2; c++) if (m.floor(x + a, y + c)) { nearRoad = 1; break; }
    if (q < dense * (vd < 20 ? .25 : 1) && !nearRoad) m.put(x, y, { t: 'tree', k: f ? (n > .56 ? 'pine' : r() < .3 ? 'birch' : 'oak') : y > 212 && x > 160 && r() < .6 ? 'palm' : ['oak', 'birch', 'blossom'][Math.floor(r() * 3)], v });
    else if (q > .988 && !nearRoad) m.put(x, y, { t: 'rock', v }); else if (q > .965 && vd > 10) m.put(x, y, { t: 'bush', v }); else if (q > .90) m.put(x, y, { t: 'wild', v }); else if (q > .80) m.put(x, y, { t: 'tuft', v });
    if ((m.water(x + 1, y) || m.water(x, y + 1)) && r() < .3 && !m.at(x, y)) m.put(x, y, { t: 'reed', v });
  }
  decorate(m); m.spawn = [DOCK.x + .5, DOCK.y - 2.5]; return m;
}

/** 동쪽: 항구, 동굴 입구, 해변 */
function eastSide(m, r, B, center) {
  const H = HARB, b = (x, y, id, q = 0) => m.put(H.x + x, H.y + y, { t: 'b', id, r: q, fix: 1 }); center(H);
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (Math.hypot(x, y) < 5.4) { const i = m.i(H.x + x, H.y + y); m.fl[i] = 6; m.z[i] = 0; if (m.g[i] === G.WATER) m.g[i] = G.GRASS; }
  B(['#########', '#.......#', '#.......W', '#.......#', '#.......W', '#.......#', '#.......#', '#W##D##W#'], 'stone', 2, 3, H.x - 15, H.y - 15);
  B(['#######', '#s.k.k#', '#.....W', '#.nn..#', '#.....W', '#l....#', '#A#D#A#'], 'brick', 5, 1, H.x + 1, H.y - 15);
  B(['#######', '#fs.b.#', '#.....#', 'W.nn..D', '#.....#', '#l...p#', '##W#W##'], 'wood', 4, 1, H.x - 16, H.y + 2);
  let k = 0; for (const [x, y] of [[1, 1], [3, 1], [5, 1], [7, 1], [1, 3], [3, 3], [5, 3], [7, 3], [1, 5], [2, 6], [6, 6], [7, 5]]) m.put(H.x - 15 + x, H.y - 15 + y, { t: 'stand', n: k++ });
  b(0, 0, 'statue'); [[-4, 4], [4, 4], [-4, -4], [4, -4]].forEach(([x, y]) => b(x, y, 'streetlamp')); b(-3, 0, 'bench', 0); b(0, 3, 'bench', 3); b(4, 1, 'barrel'); b(4, 2, 'crate'); b(5, 2, 'barrel');
  // 항구 부두
  let px = H.x + 5; while (px < m.w - 10 && m.ground(px, H.y) !== G.WATER) { m.fl[m.i(px, H.y)] = 6; m.fl[m.i(px, H.y + 1)] = 6; m.z[m.i(px, H.y)] = m.z[m.i(px, H.y + 1)] = 0; m.del(px, H.y); m.del(px, H.y + 1); px++; } for (let n = -2; n < 9; n++) for (const a of [0, 1]) { const i = m.i(px + n, H.y + a); m.fl[i] = 9; m.z[i] = 0; m.obj.delete(i); } for (let n = -4; n < 6; n++) for (const a of [5, 6]) { const i = m.i(px + a, H.y + n); if (m.g[i] === G.WATER) m.fl[i] = 9; }
  m.put(px + 3, H.y + 2, { t: 'boat' }); m.put(px + 8, H.y - 3, { t: 'boat' }); m.pier = { x: px, y: H.y };
  // 동굴 입구
  m.put(CAVE.x, CAVE.y, { t: 'cavegate' }); for (const [x, y] of [[-1, 0], [1, 0], [2, 0], [-2, 0], [-1, -1], [0, -1], [1, -1], [2, -1], [-2, -1]]) m.put(CAVE.x + x, CAVE.y + y, { t: 'block' }); for (let y = -1; y < 6; y++) for (let x = -3; x < 4; x++) { const i = m.i(CAVE.x + x, CAVE.y + y); m.z[i] = 0; if (y > 0) m.obj.delete(i); } for (const [x, y] of [[-2, 2], [5, 1]]) m.put(CAVE.x + x, CAVE.y + y, { t: 'b', id: 'streetlamp', fix: 1 });
  for (let n = 0; n < 26; n++) { const x = Math.round(200 + r() * 74), y = Math.round(236 + r() * 40); if (m.ground(x, y) === G.SAND && !m.floor(x, y) && !m.at(x, y)) m.put(x, y, { t: 'b', id: r() < .6 ? 'parasol' : 'bench', r: Math.floor(r() * 4), fix: 1 }); }
}

/** 동굴: 날마다, 층마다 다르게 만들어진다 */
/** 마을과 항구 꾸미기. 숲을 만든 뒤에 놓아서 나무 자리는 예전 그대로다 */
function decorate(m) {
  const SOFT = ['tree', 'rock', 'bush', 'wild', 'tuft', 'reed'], put = (x, y, id, r = 0, e = {}) => { const i = m.i(x, y), o = m.obj.get(i); if (m.g[i] === G.WATER || m.rf[i] || [6, 7, 9].includes(m.fl[i]) && !e.on || o && (o.fix || !SOFT.includes(o.t))) return false; delete e.on; m.obj.set(i, { t: 'b', id, r, fix: 1, ...e }); return true; }, v = (x, y, id, r, e) => put(V.x + x, V.y + y, id, r, e), h = (x, y, id, r, e) => put(HARB.x + x, HARB.y + y, id, r, e);
  const fl = n => FLOORS.findIndex(f => f?.[0] === n); for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x, y); if (d < 6.4 && d > 5.3) m.fl[m.i(V.x + x, V.y + y)] = fl('slate'); if (d < 2.3) m.fl[m.i(V.x + x, V.y + y)] = fl('mosaic'); const j = m.i(HARB.x + x, HARB.y + y); if (d < 2.3) m.fl[j] = fl('marble'); }
  // 문 옆 화분과 창 아래 꽃, 간판
  m.signs = new Map(); const front = (X, Y, w, H, id) => { for (let k = 0; k < w; k++) { const i = m.i(X + k, Y + H - 1), o = m.obj.get(i); if (!o || o.t !== 'b') continue; if (BUILD[o.id].door) { m.signs.set(i, id); for (const d of [-1, 1]) put(X + k + d, Y + H, 'planter'); } else if (BUILD[o.id].win) put(X + k, Y + H, ['flowers_r', 'flowers_y', 'flowers_b'][k % 3]); } };
  front(V.x - 17, V.y - 13, 8, 7, 'bori'); front(V.x - 4, V.y - 17, 8, 7, 'mangchi'); front(V.x + 9, V.y - 14, 7, 7, 'danchu'); front(V.x + 11, V.y + 1, 7, 7, 'narae'); front(HARB.x - 15, HARB.y - 15, 9, 8, 'goun'); front(HARB.x + 1, HARB.y - 15, 7, 7, 'soedol');
  // 항구의 오락실
  { const X = HARB.x + 9, Y = HARB.y - 17; for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) { const i = m.i(X + x, Y + y); m.z[i] = 0; m.obj.delete(i); } stampPlan(m, { rows: ['########', '#......#', '#......W', '#......#', '#......W', '#......#', '#WW#DWW#'], wall: 'brick', roof: 2, floor: 3 }, X, Y); for (const [x, y, id] of [[1, 1, 'arcade1'], [2, 1, 'arcade2'], [4, 1, 'arcade3'], [5, 1, 'arcade4'], [6, 2, 'clawbox'], [1, 4, 'jukebox'], [6, 5, 'plushbear']]) m.obj.set(m.i(X + x, Y + y), { t: 'b', id, r: 0, fix: 1 }); pathTo(m, [[X + 4, Y + 7], [X + 4, HARB.y - 4], [HARB.x + 5, HARB.y - 2]], 1.1, fl('slate')); front(X, Y, 8, 7, 'arcade'); put(X + 2, Y + 8, 'neonsign'); }
  // 장터 골목
  v(2, -5, 'fruitstand'); v(-5, 1, 'fishstand', 2); v(5, 0, 'clothstand', 2); v(-3, -5, 'postbox'); v(4, 5, 'cart', 1); v(8, 4, 'well'); v(-8, 1, 'woodpile'); v(4, -13, 'woodpile'); v(4, -12, 'barrel'); v(5, -13, 'crate'); v(-9, -4, 'cart'); v(9, -5, 'pinwheel'); v(-8, 9, 'picnic'); v(9, 10, 'swing'); v(-10, -5, 'well');
  for (const [x, y] of [[-10, 0], [10, 0], [7, 9], [-9, 9], [8, -7]]) v(x, y, 'hedge'); for (const [x, y] of [[-5, -1], [1, 6]]) v(x, y, 'flagpole', 0, { bunt: 128 }); for (const [x, y] of [[-1, -5], [5, 2]]) v(x, y, 'flagpole');
  for (let y = -20; y <= 14; y++) for (let x = -21; x <= 20; x++) if (Math.hypot(x, y) > 7 && hash(x, y, 77) < .075) v(x, y, hash(x, y, 78) < .12 ? 'planter' : ['flowers_r', 'flowers_y', 'flowers_b'][Math.floor(hash(x, y, 79) * 3)]);
  // 항구
  h(-4, 1, 'fishstand', 2, { on: 1 }); h(-3, -4, 'fruitstand', 0, { on: 1 }); h(6, -2, 'anchor'); h(6, 3, 'crate'); h(7, 3, 'barrel'); h(7, 4, 'crate'); h(6, 4, 'woodpile'); h(-6, -2, 'cart'); h(8, -2, 'crate'); for (const [x, y] of [[-5, -1], [1, 5]]) h(x, y, 'flagpole', 0, { on: 1, bunt: 128 }); for (const [x, y] of [[-1, -5], [5, 1]]) h(x, y, 'flagpole', 0, { on: 1 });
  for (let y = -18; y <= 12; y++) for (let x = -19; x <= 12; x++) if (Math.hypot(x, y) > 6 && hash(x, y, 87) < .05) h(x, y, ['flowers_b', 'flowers_y', 'planter'][Math.floor(hash(x, y, 88) * 2.3)]);
  for (let k = 3; k < 20; k++) { const x = m.pier.x - 2, y = m.pier.y - k, i = m.i(x, y); if (k > 5 && m.g[i] !== G.WATER && !m.rf[i] && !m.fl[i]) { m.obj.set(i, { t: 'light', fix: 1 }); break; } }
}
function makeCave(floor, day) {
  const W = 44, m = new GMap('cave', W, W), r = rngOf(day * 131 + floor * 7919 + 5); m.floorNo = floor; let a = new Uint8Array(W * W); const at = (x, y) => (x < 2 || y < 2 || x > W - 3 || y > W - 3 ? 1 : a[y * W + x]);
  for (let i = 0; i < a.length; i++) a[i] = r() < .43 ? 1 : 0; for (let k = 0; k < 5; k++) { const b = new Uint8Array(W * W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) n += at(x + i, y + j); b[y * W + x] = n > 4 ? 1 : 0; } a = b; }
  // 가장 큰 방만 남긴다
  const seen = new Uint8Array(W * W); let best = []; for (let i = 0; i < a.length; i++) if (!a[i] && !seen[i] && at(i % W, i / W | 0) === 0) { const q = [i]; seen[i] = 1; for (let n = 0; n < q.length; n++) for (const d of [1, -1, W, -W]) { const j = q[n] + d; if (!seen[j] && at(j % W, j / W | 0) === 0) { seen[j] = 1; q.push(j); } } if (q.length > best.length) best = q; }
  if (best.length < 260) return makeCave(floor, day + 1000); m.g.fill(G.WALL); for (const i of best) m.g[i] = G.CAVE;
  const open = i => [1, W, W + 1, 2, 2 * W, W + 2, 2 * W + 1].every(d => m.g[i + d] === G.CAVE), seen1 = best.filter(open), s = (seen1.length ? seen1 : best)[Math.floor(r() * (seen1.length || best.length))], dist = new Map([[s, 0]]), q = [s]; for (let n = 0; n < q.length; n++) for (const d of [1, -1, W, -W]) { const j = q[n] + d; if (m.g[j] === G.CAVE && !dist.has(j)) { dist.set(j, dist.get(q[n]) + 1); q.push(j); } }
  const tail = q.slice(Math.floor(q.length * .75)), good = tail.filter(open), far = (good.length ? good : tail)[Math.floor(r() * (good.length || tail.length))]; m.obj.set(s, { t: 'up' }); if (floor < 20) m.obj.set(far, { t: 'ladder' }); m.spawn = [s % W + .5, (s / W | 0) + .5];
  if (r() < .45) { const c = q[Math.floor(q.length * .5)], cx = c % W, cy = c / W | 0; for (let y = -3; y < 4; y++) for (let x = -3; x < 4; x++) { const i = m.i(cx + x, cy + y); if (Math.hypot(x, y) < 1.4 + r() * 1.2 && m.g[i] === G.CAVE && !m.obj.has(i) && dist.get(i) > 3) m.g[i] = G.WATER; } }
  const ores = [['copper', 10 - floor * .3], ['coal', 6], ['iron', floor < 4 ? 0 : 7], ['gold', floor < 9 ? 0 : floor * .45], ['amethyst', floor < 3 ? 0 : 1.2], ['topaz', floor < 6 ? 0 : 1.1], ['emerald', floor < 9 ? 0 : 1], ['ruby', floor < 12 ? 0 : 1], ['starstone', floor < 15 ? 0 : .6], ['silver', floor < 5 ? 0 : 5], ['quartz', 2], ['obsidian', floor < 8 ? 0 : 1.4], ['jade', floor < 7 ? 0 : .9], ['sapphire', floor < 11 ? 0 : 1], ['opal', floor < 13 ? 0 : .8], ['diamond', floor < 16 ? 0 : .55]], tot = ores.reduce((n, o) => n + o[1], 0);
  for (const i of q) { if (m.obj.has(i) || m.g[i] !== G.CAVE || dist.get(i) < 2 || !open(i)) continue; const p = r(); if (p < .11) { let k = r() * tot, n = 0; while (n < ores.length - 1 && (k -= ores[n][1]) > 0) n++; m.obj.set(i, { t: 'ore', id: ores[n][0] }); } else if (p < .185) m.obj.set(i, { t: 'rock', v: Math.floor(r() * 3) }); else if (p < .207) m.obj.set(i, { t: 'forage', id: 'glowmush' }); else if (p < .22) m.obj.set(i, { t: 'dig' }); else if (p < .235) m.obj.set(i, { t: 'cryst', v: Math.floor(r() * 3) }); }
  // 사다리로 가는 길은 늘 열려 있게
  let c = far; while (c !== s) { const o = m.obj.get(c); if (o && ['rock', 'ore', 'cryst'].includes(o.t)) m.obj.delete(c); if (m.g[c] === G.WATER) m.g[c] = G.CAVE; c = [1, -1, W, -W].map(d => c + d).find(j => dist.get(j) === dist.get(c) - 1); } return m;
}

/** 나만의 섬: 출발 배경마다 생김새가 다르다 */
function makeIsland(origin, seed) {
  const W = 72, m = new GMap('isle', W, W), r = rngOf(seed), c = W / 2, R = origin === 'drifter' ? 14 : 16.5;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - c, y - c) + (fbm(x / 7, y / 7, seed) - .5) * 9, i = m.i(x, y); if (d > R + 1.6) continue; m.g[i] = d > R - .6 ? G.SAND : G.GRASS;
    if (origin === 'explorer' || origin === 'artisan') m.z[i] = clamp(Math.floor((fbm(x / 8, y / 8, seed + 5) * 6 - (origin === 'explorer' ? 1.7 : 2.4)) * step01(R - 2, R - 7, d) * step01(4, 8, Math.hypot(x - c, y - c - 4))), 0, 3);
    if (origin === 'angler' && Math.hypot((x - c + 7) / 1.3, y - c + 5) + noise(x / 2, y / 2, seed) < 4) m.g[i] = G.WATER;
  }
  let dy = c; while (m.ground(c, dy) !== G.WATER) dy++; const len = origin === 'angler' ? 8 : 4;
  for (let k = -1; k < len; k++) for (const a of [0, 1]) { const i = m.i(c + a, dy + k); m.fl[i] = 9; m.z[i] = 0; } m.put(c + 2, dy + 2, { t: 'boat' }); m.dock = { x: c, y: dy + 2 };
  const b = (x, y, id, rr = 0) => m.put(c + x, c + y, { t: 'b', id, r: rr });
  for (let y = -3; y < 9; y++) for (let x = -4; x < 6; x++) { const i = m.i(c + x, c + y); if (m.g[i] === G.WATER && y < 5) { m.g[i] = G.GRASS; } if (y < 6) m.z[i] = 0; }
  b(-2, 1, 'tent'); b(1, 2, 'campfire'); b(3, 1, 'crate');
  if (origin === 'farmer') { for (let y = 5; y < 8; y++) for (let x = -5; x < -1; x++) if (m.ground(c + x, c + y) === G.GRASS) { m.g[m.i(c + x, c + y)] = G.SOIL; m.obj.delete(m.i(c + x, c + y)); } for (let x = -6; x < 0; x++) if (m.ground(c + x, c + 4) !== G.WATER && x !== -2) b(x, 4, 'fence'); }
  if (origin === 'angler') { b(4, 2, 'barrel'); b(4, 3, 'bench'); }
  if (origin === 'artisan') { b(3, 2, 'table'); b(4, 1, 'crate'); }
  if (origin === 'explorer') for (const [x, y, id] of [[-8, -6, 'wall_stone'], [-7, -6, 'wall_stone'], [-5, -6, 'win_stone'], [-8, -5, 'wall_stone'], [-8, -3, 'wall_stone'], [-4, -4, 'statue']]) if (m.ground(c + x, c + y) !== G.WATER) { m.fl[m.i(c + x, c + y)] = 6; b(x, y, id); }
  const td = { farmer: .05, angler: .06, artisan: .2, explorer: .1, drifter: .03 }[origin];
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = m.i(x, y), q = r(), v = Math.floor(r() * 3); if (m.g[i] !== G.GRASS || m.obj.has(i) || m.fl[i]) continue; const near = Math.abs(x - c) < 5 && y - c > -2 && y - c < 7;
    if (!near && q < td) m.put(x, y, { t: 'tree', k: ['oak', 'birch', 'blossom', 'pine'][Math.floor(r() * 4)], v }); else if (!near && q > .975) m.put(x, y, { t: 'rock', v }); else if (q > .92) m.put(x, y, { t: 'wild', v }); else if (q > .82) m.put(x, y, { t: 'tuft', v });
  }
  m.spawn = [c + .5, c + 3.5]; return m;
}

// ───────── 저장: 섬과 사람은 따로 담는다 (나중에 서버로 옮기기 쉽게) ─────────
const rle = a => { let s = '', p = a[0], n = 0; for (const v of a) { if (v === p) n++; else { s += p + (n > 1 ? 'x' + n : '') + ','; p = v; n = 1; } } return s + p + (n > 1 ? 'x' + n : ''); };
const unrle = (s, a) => { let i = 0; for (const t of s.split(',')) { const [v, n = 1] = t.split('x').map(Number); a.fill(v, i, i += n); } };
const SAVE_KEY = 'naru.save.v1';
const packMap = m => ({ w: m.w, h: m.h, g: rle(m.g), z: rle(m.z), fl: rle(m.fl), rf: rle(m.rf), obj: [...m.obj], dock: m.dock, spawn: m.spawn });
function unpackMap(d, id) { const m = new GMap(id, d.w, d.h); unrle(d.g, m.g); unrle(d.z, m.z); unrle(d.fl, m.fl); unrle(d.rf, m.rf); m.obj = new Map(d.obj); m.dock = d.dock; m.spawn = d.spawn; m.roofV = 1; return m; }
