'use strict';
// ───────── 1.4 지역: 기차를 타고 가는 설산과 사막 ─────────
const REGW = 128, SN = { sta: [54, 108], town: [64, 90], lake: [36, 58], spa: [92, 66], top: [66, 14] }, DS = { sta: [54, 110], town: [64, 92], oasis: [64, 68], ruin: [66, 27] };
const viewSeason = () => (S.map === 'sky' ? 0 : S.map === 'snow' ? 3 : S.map === 'desert' ? 4 : S.map === 'fog' ? 5 : S.map === 'deep' ? 6 : S.map === 'islet' ? (season() === 3 ? 1 : season()) : S.map === 'coop' ? coopSeason() : season()), themeNow = () => (S.map === 'keep' ? 7 + Math.min(2, Math.floor((S.keep.f - 1) / 5)) : S.map === 'snow' ? 4 : S.map === 'desert' ? 5 : S.map === 'deep' ? 6 : caveTheme(S.floor));
/** 지역마다 하늘이 다르다. 설산에는 비 대신 눈이, 사막에는 폭풍 대신 모래바람이 온다 */
const wxNow = () => { const w = S.weather; return S.map === 'sky' ? 'sun' : S.map === 'snow' ? (w === 'rain' || w === 'storm' ? 'snow' : w) : S.map === 'desert' ? (w === 'storm' || w === 'wind' ? 'wind' : 'sun') : S.map === 'fog' ? 'fog' : S.map === 'coop' || S.map === 'deep' || S.map === 'islet' && w === 'snow' ? 'sun' : w; };
const inCave = () => S.map === 'cave' || S.map === 'keep';
const npcHere = n => (n.map || 'main') === S.map;

/** 승강장과 철길. (x, y)는 철길의 왼쪽 끝이고, 승강장은 그 앞에 놓인다 */
function stationAt(m, x, y, kind, ground) {
  for (let b = -3; b < 11; b++) for (let a = -3; a < 21; a++) { const i = m.i(x + a, y + b); if (m.g[i] === G.WATER || m.g[i] === G.WALL) m.g[i] = ground; if (m.g[i] !== G.SAND) m.g[i] = ground; m.z[i] = 0; if (kind !== 'main' || a > -2 && b > -2 && b < 6) m.fl[i] = 0; m.obj.delete(i); }
  for (let a = 0; a < 18; a++) { m.fl[m.i(x + a, y)] = FRAIL; if (a > 1 && a < 16) for (let b = 1; b < 4; b++) m.fl[m.i(x + a, y + b)] = 2; }
  [2, 3, 2, 3, 2, 1, 0].forEach((k, n) => m.put(x + 4 + n, y, { t: 'train', k })); const b = (a, c, id, r = 0) => m.put(x + a, y + c, { t: 'b', id, r, fix: 1 });
  m.put(x + 12, y + 1, { t: 'station', k: kind }); b(2, 1, 'streetlamp'); b(15, 1, 'streetlamp'); b(4, 1, 'bench', 1); b(14, 1, 'bench', 1); b(2, 3, 'crate'); b(3, 1, 'barrel'); b(15, 3, 'planter'); m.station = { x: x + 8, y: y + 2 }; m.objV++;
}
/** 벽 위에 봉우리를 세운다 */
const crags = (m, r) => { for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) if (r() < .1 && [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]].every(([a, b]) => m.ground(x + a, y + b) === G.WALL) && ![[1, 0], [2, 0], [3, 1], [0, 1], [0, 2], [1, 3], [2, 2], [3, 3]].some(([a, b]) => m.ground(x - a, y - b) !== G.WALL)) m.put(x, y, { t: 'peak', v: Math.floor(r() * 3) }); };
/** 역에서 걸어갈 수 있는 칸 */
function reachOf(m) { const R = new Uint8Array(m.w * m.h), s = m.i(m.station.x, m.station.y), q = [s]; R[s] = 1; for (let n = 0; n < q.length; n++) for (const d of [1, -1, m.w, -m.w]) { const j = q[n] + d, a = j % m.w, b = j / m.w | 0; if (!m.in(a, b) || R[j] || Math.abs(m.z[j] - m.z[q[n]]) > 1 || m.solid(a, b)) continue; R[j] = 1; q.push(j); } return R; }
const pathTo = (m, pts, w, fl) => { for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const i = m.i(x, y); if (m.g[i] !== G.WATER && m.g[i] !== G.WALL && !m.fl[i] && !m.rf[i] && lineDist(x, y, pts) < w) { m.fl[i] = fl; m.obj.delete(i); } } };

function makeSnow() {
  const W = REGW, m = new GMap('snow', W, W), r = rngOf(4242), roads = [[[SN.sta[0] + 9, SN.sta[1] + 3], [64, 101], SN.town], [SN.town, [56, 76], [SN.lake[0] + 12, SN.lake[1] + 4]], [SN.town, [78, 78], [SN.spa[0] - 4, SN.spa[1] + 2]], [[78, 78], [76, 52], [68, 34], [SN.top[0], SN.top[1] + 3]]], rd = (x, y) => Math.min(...roads.map(p => lineDist(x, y, p)));
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = m.i(x, y), e = Math.pow(Math.abs((x - 64) / 58) ** 2.6 + Math.abs((y - 62) / 58) ** 2.6, 1 / 2.6) + (fbm(x / 11, y / 11, 71) - .5) * .42, d = rd(x, y), ridge = fbm(x / 9, y / 9, 77) > .66 && d > 6 && Math.hypot(x - SN.lake[0], y - SN.lake[1]) > 19 && Math.hypot(x - SN.town[0], y - SN.town[1]) > 20 && Math.hypot(x - SN.spa[0], y - SN.spa[1]) > 9;
    if (e > .97 && d > 3 || ridge) { m.g[i] = G.WALL; continue; }
    const lake = Math.hypot(x - SN.lake[0], (y - SN.lake[1]) * 1.1) + (fbm(x / 6, y / 6, 73) - .5) * 7; if (lake < 13) { m.g[i] = G.WATER; if (Math.hypot(x - SN.lake[0] + 6, y - SN.lake[1] - 1) > 3.4) m.fl[i] = FICE; continue; }
    m.g[i] = fbm(x / 13, y / 13, 75) > .52 && Math.hypot(x - SN.town[0], y - SN.town[1]) > 17 ? G.FOREST : G.GRASS; const flat = step01(3, 9, d) * step01(15, 22, Math.hypot(x - SN.town[0], y - SN.town[1])) * step01(15, 21, lake) * step01(5, 10, Math.hypot(x - SN.spa[0], y - SN.spa[1]));
    m.z[i] = clamp(Math.floor(clamp((58 - y) / 13, 0, 3.4) * (lake < 20 ? step01(14, 20, lake) : 1) + (fbm(x / 12, y / 12, 74) * 5 - 2) * flat), 0, 3);
  }
  stationAt(m, ...SN.sta, 'snow', G.GRASS); m.fl.forEach((f, i) => { if (f === FICE && m.g[i] !== G.WATER) m.fl[i] = 0; });
  // 산장 마을
  const [X, Y] = SN.town, fl = n => FLOORS.findIndex(f => f?.[0] === n), B = (rows, wall, roof, floor, x, y) => stampPlan(m, { rows, wall, roof, floor }, x, y), b = (x, y, id, q = 0, e = {}) => { const i = m.i(x, y); if (!m.obj.has(i) && m.g[i] !== G.WATER && m.g[i] !== G.WALL) m.obj.set(i, { t: 'b', id, r: q, fix: 1, ...e }); };
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (Math.hypot(x, y) < 5.4) { const i = m.i(X + x, Y + y); m.fl[i] = fl('slate'); m.z[i] = 0; }
  B(['#########', '#k.k.f.b#', '#.......W', '#.tc.ct.#', '#.......W', '#l..m..p#', '##W#D#W##'], 'log', 1, 1, X - 13, Y - 13); B(['#######', '#s.h.s#', '#.....W', '#.n.n.#', '#.....W', '#l...p#', '#W#D#W#'], 'log', 3, 2, X + 4, Y - 13);
  for (const p of [[[X - 9, Y - 6], [X - 4, Y - 4]], [[X + 7, Y - 6], [X + 4, Y - 4]]]) pathTo(m, p, .8, 7); for (const p of roads) pathTo(m, p, 1.2, 7);
  b(X, Y, 'campfire'); [[-2, 0, 0], [2, 0, 2], [0, 2, 3]].forEach(([x, y, q]) => b(X + x, Y + y, 'bench', q)); [[-4, 4], [4, 4], [-5, -2], [5, -2]].forEach(([x, y]) => b(X + x, Y + y, 'streetlamp')); b(X - 7, Y + 2, 'snowman'); b(X + 7, Y + 3, 'igloo'); b(X + 9, Y + 1, 'icebear'); b(X + 8, Y - 3, 'icelamp'); b(X - 8, Y - 3, 'woodpile'); b(X - 8, Y - 2, 'woodpile'); b(X - 6, Y + 5, 'sled'); b(X + 10, Y + 4, 'igloo'); b(X - 10, Y + 4, 'snowman'); b(X - 1, Y - 5, 'flagpole', 0, { bunt: 128 });
  // 얼음 구멍과 온천, 꼭대기 깃발
  let n = 0; for (let k = 0; k < 400 && n < 9; k++) { const x = Math.round(SN.lake[0] + (r() - .5) * 22), y = Math.round(SN.lake[1] + (r() - .5) * 20), i = m.i(x, y); if (m.fl[i] !== FICE || [-2, -1, 0, 1, 2].some(q => m.at(x + q, y) || m.at(x, y + q) || m.at(x + q, y + q)) || m.water(x + 1, y) || m.water(x, y + 1) || m.water(x - 1, y) || m.water(x, y - 1)) continue; m.put(x, y, { t: 'hole' }); n++; }
  const [hx, hy] = SN.spa; for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) { const i = m.i(hx + x, hy + y); m.g[i] = G.GRASS; m.z[i] = 0; m.obj.delete(i); if (Math.hypot(x, y) < 3.6) m.fl[i] = 6; } for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) b(hx + x, hy + y, 'hotspring'); b(hx + 3, hy - 2, 'stonelamp'); b(hx - 3, hy - 2, 'stonelamp'); b(hx - 3, hy + 2, 'bench', 0);
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const i = m.i(SN.top[0] + x, SN.top[1] + y); if (Math.hypot(x, y) < 3.4) { m.g[i] = G.GRASS; m.z[i] = 3; m.obj.delete(i); } } m.put(...SN.top, { t: 'summit' });
  for (let y = 2; y < W - 2; y++) for (let x = 2; x < W - 2; x++) { const i = m.i(x, y), q = r(), v = Math.floor(r() * 3), f = m.g[i] === G.FOREST; if (m.g[i] !== G.GRASS && !f || m.fl[i] || m.rf[i] || m.obj.has(i) || rd(x, y) < 2.4 || Math.hypot(x - SN.top[0], y - SN.top[1]) < 4.5 || Math.hypot(x - SN.town[0], y - SN.town[1]) < 15 && q > .03 && q < .9 || m.rf[m.i(x, y + 1)] || m.rf[m.i(x + 1, y)]) continue; if (q < (f ? .2 : .035)) m.put(x, y, { t: 'tree', k: 'pine4', v }); else if (q > .982) m.put(x, y, { t: 'rock', v }); else if (q > .94) m.put(x, y, { t: 'tuft', v }); }
  crags(m, r); m.spawn = [m.station.x + .5, m.station.y + .5]; m.dock = m.station; m.roofV = 1; return m;
}

function makeDesert() {
  const W = REGW, m = new GMap('desert', W, W), r = rngOf(7373), roads = [[[DS.sta[0] + 9, DS.sta[1] + 3], [64, 102], DS.town, [64, 82]], [[74, 80], [84, 60], [76, 44], [DS.ruin[0], DS.ruin[1] + 13]]], rd = (x, y) => Math.min(...roads.map(p => lineDist(x, y, p))), [ox, oy] = DS.oasis, [rx, ry] = DS.ruin, [X, Y] = DS.town;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = m.i(x, y), e = Math.pow(Math.abs((x - 64) / 60) ** 2.8 + Math.abs((y - 64) / 60) ** 2.8, 1 / 2.8) + (fbm(x / 13, y / 13, 81) - .5) * .4, d = rd(x, y), od = Math.hypot(x - ox, (y - oy) * 1.15) + (fbm(x / 6, y / 6, 83) - .5) * 6, ru = Math.max(Math.abs(x - rx) - 15, Math.abs(y - ry) - 13), mesa = fbm(x / 8, y / 8, 87) > .7 && d > 6 && od > 22 && ru > 3 && Math.hypot(x - X, y - Y) > 18;
    if (e > .97 && d > 3 && ru > 2 || mesa) { m.g[i] = G.WALL; continue; } if (od < 9) { m.g[i] = G.WATER; continue; }
    m.g[i] = od < 15 && fbm(x / 4, y / 4, 84) > .34 ? G.GRASS : G.SAND; m.z[i] = clamp(Math.floor((fbm(x / 15, y / 11, 85) * 6.4 - 2) * step01(3, 9, d) * step01(16, 24, od) * step01(0, 6, ru) * step01(14, 21, Math.hypot(x - X, y - Y))), 0, 3);
  }
  stationAt(m, ...DS.sta, 'desert', G.SAND); const b = (x, y, id, q = 0, e = {}) => { const i = m.i(x, y); if (!m.obj.has(i) && m.g[i] !== G.WATER && m.g[i] !== G.WALL) m.obj.set(i, { t: 'b', id, r: q, fix: 1, ...e }); };
  // 오아시스 장터
  for (let y = -6; y <= 6; y++) for (let x = -8; x <= 8; x++) if (Math.hypot(x / 1.35, y) < 5.4) { const i = m.i(X + x, Y + y); m.fl[i] = FSAND; m.z[i] = 0; } for (const [x, y] of [[-5, 0], [5, 0]]) for (let b2 = -1; b2 < 2; b2++) for (let a = -1; a < 2; a++) m.fl[m.i(X + x + a, Y + y + b2)] = FRUG;
  [[-10, -4], [-10, 1], [-7, -7], [8, -7], [11, -3], [11, 2], [-9, 6], [9, 6]].forEach(([x, y]) => b(X + x, Y + y, 'nomadtent')); [[-6, -4, 'fruitstand'], [6, -4, 'clothstand'], [-7, 3, 'fishstand'], [-4, -5, 'jars'], [4, -5, 'jars'], [8, 3, 'jars'], [-9, -2, 'jars'], [-3, 4, 'brazier'], [3, 4, 'brazier'], [-3, -4, 'brazier'], [3, -4, 'brazier'], [9, 0, 'camelstatue'], [-8, -5, 'cactuspot'], [9, -5, 'cactuspot'], [0, 0, 'fountain'], [-5, 0, 'cushion'], [5, 0, 'cushion']].forEach(([x, y, id]) => b(X + x, Y + y, id)); b(X - 4, Y - 1, 'flagpole', 0, { bunt: 128 });
  for (const p of roads) pathTo(m, p, 1.1, FSAND);
  // 해를 섬기던 유적
  const R = (x, y, k, v = 0) => m.put(rx + x, ry + y, { t: 'ruin', k, v }); for (let y = -12; y <= 12; y++) for (let x = -14; x <= 14; x++) { const i = m.i(rx + x, ry + y); if (m.g[i] === G.WATER || m.g[i] === G.WALL) m.g[i] = G.SAND; m.z[i] = 0; m.obj.delete(i); if (Math.abs(x) < 12 && y > -11 && y < 11 && (hash(x, y, 91) > .16 || Math.abs(x) < 2)) m.fl[i] = FSAND; }
  for (let x = -4; x <= 4; x++) for (let y = -10; y <= -4; y++) if (Math.abs(x) === 4 || y === -10 || y === -4) { if (y === -4 && Math.abs(x) < 1) R(x, y, 'gate'); else R(x, y, 'wall', hash(x, y, 92) > .5 ? 1 : 0); m.fl[m.i(rx + x, ry + y)] = FSAND; } b(rx, ry - 8, 'orrery');
  for (const [x, y] of [[-10, -9], [-10, -3], [-10, 3], [-10, 9], [10, -9], [10, -3], [10, 3], [10, 9], [-5, 9], [5, 9]]) R(x, y, hash(x, y, 93) > .4 ? 'pillar' : 'broken', Math.abs(x + y) % 3); [[6, 3], [0, 8], [-6, 3], [0, -1]].forEach(([x, y], n) => m.put(rx + x, ry + y, { t: 'fire4', n })); m.put(rx + 2, ry + 9, { t: 'tablet' }); [[-7, 7], [7, -7], [-8, -6]].forEach(([x, y]) => b(rx + x, ry + y, 'jars')); b(rx - 3, ry + 11, 'camelstatue'); b(rx + 3, ry + 11, 'camelstatue');
  for (let y = 2; y < W - 2; y++) for (let x = 2; x < W - 2; x++) { const i = m.i(x, y), q = r(), v = Math.floor(r() * 3); if (m.fl[i] || m.obj.has(i) || m.g[i] === G.WATER || m.g[i] === G.WALL || rd(x, y) < 2.2 || Math.max(Math.abs(x - rx) - 13, Math.abs(y - ry) - 11) < 0 || Math.hypot(x - X, y - Y) < 13 && q > .02) continue; if (m.g[i] === G.GRASS) { if (q < .11) m.put(x, y, { t: 'tree', k: 'palm', v }); else if (q > .62) m.put(x, y, { t: 'tuft', v }); } else if (q < .016) m.put(x, y, { t: 'cactus', v }); else if (q > .991) m.put(x, y, { t: 'rock', v: 1 }); }
  crags(m, r); m.spawn = [m.station.x + .5, m.station.y + .5]; m.dock = m.station; m.roofV = 1; return m;
}

// ── 불러오기와 날마다 바뀌는 것 ──
function loadRegion(id) {
  if (!['snow', 'desert'].includes(id)) return M[id];
  if (!M[id]) { const m = M[id] = id === 'snow' ? makeSnow() : makeDesert(); m.base = new Map(m.obj); m.walk = reachOf(m); m.objs0 = m.obj; }
  const m = M[id], gone = new Set(S.gone[id] || []); m.obj = new Map(m.base); m.objV++; for (const [k, o] of m.obj) { if (o.hp || o.shake) { delete o.hp; delete o.shake; } if (o.t === 'fire4') o.on = S.ruin ? 1 : 0; } if (S.ruin) for (const [k, o] of m.obj) if (o.t === 'ruin' && o.k === 'gate') m.obj.delete(k);
  const r = rngOf(S.day * 613 + (id === 'snow' ? 5 : 9)), snow = id === 'snow', F = Object.values(ITEMS).filter(i => i.cat === 'forage' && i.at === id).map(i => i.id), free = i => m.walk[i] && !m.fl[i] && !m.rf[i] && (!m.obj.has(i) || ['tuft', 'wild'].includes(m.obj.get(i).t)), put = (i, o) => { if (!gone.has(i) && !(S.map === id && Math.hypot(i % m.w + .5 - P.x, (i / m.w | 0) + .5 - P.y) < 1.4)) m.obj.set(i, o); };
  for (let n = 0; n < 2400; n++) { const i = Math.floor(r() * m.g.length), q = r(), p = r(), x = i % m.w, y = i / m.w | 0; if (!free(i)) continue; if (n < 700) { if (q < .3) put(i, { t: 'forage', id: F[Math.floor(p * F.length)] }); else if (q < (snow ? .34 : .44)) put(i, { t: 'dig' }); continue; }
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => m.ground(x + a, y + b) === G.WALL) || q > .5) continue; const O = snow ? [['icegem', 1.6], ['silver', 4], ['quartz', 3], ['sapphire', .7], ['iron', 3], ['diamond', .12]] : [['turquoise', 1.8], ['sunstone', .9], ['gold', 2.4], ['copper', 4], ['topaz', 1], ['ruby', .5]]; put(i, { t: 'ore', id: O[weighR(O.map(o => o[1]), p)][0] }); }
  // 무덤방 안에는 날마다 유물이 묻힌다
  if (id === 'desert' && S.ruin) for (const [x, y] of [[-2, -6], [2, -6], [-2, -8], [2, -9]]) { const i = m.i(DS.ruin[0] + x, DS.ruin[1] + y); if (r() < .6) put(i, { t: 'dig' }); }
  for (const i of gone) if (m.obj.has(i) && !m.obj.get(i).fix && ['tree', 'rock'].includes(m.obj.get(i).t)) m.obj.delete(i); if (S.map === id) for (const [i, o] of m.obj) if (['tree', 'rock', 'cactus'].includes(o.t) && Math.hypot(i % m.w + .5 - P.x, (i / m.w | 0) + .5 - P.y) < 1.1) m.obj.delete(i); placeEvents(id); return m;
}
const weighR = (w, p) => { let q = p * w.reduce((a, b) => a + b, 0), k = 0; while (k < w.length - 1 && (q -= w[k]) > 0) k++; return k; };
/** 기차를 탄다 */
function rideTrain(to) {
  if (P.sit) P.sit = null; routing = null; sfx('train'); hooks.fade(() => { if (isRegion(to)) loadRegion(to); S.map = to; const m = cur(); [P.x, P.y] = [m.station.x + .5, m.station.y + .5]; P.dx = 0; P.dy = 1; P.path = null; bugs = []; fishing = null; mode = 'hand'; S.riding = false; if (isRegion(to) && !S.seen[to]) { S.seen[to] = 1; coin(100); toast(`${josa(REGION[to].n, '을', '를')} 처음 찾았어요! 새 장식을 만들 수 있게 됐어요. (코인 +100)`); } save(); hooks.hud(); });
}
const NPC4 = { hansol: ['snow', SN.town[0] - 9.5, SN.town[1] - 10.5], seola: ['snow', SN.town[0] + 6.5, SN.town[1] - 8.5], safi: ['desert', DS.town[0] - 4.5, DS.town[1] - 2.5], dorae: ['desert', DS.ruin[0] + 3.5, DS.ruin[1] + 9.5] };

// ── 새 물건들과의 상호작용 ──
const FIREN = ['동쪽', '남쪽', '서쪽', '북쪽'];
let fireSeq = [];
function lightFire(o) { // 해가 걷는 길: 동, 남, 서, 북
  if (S.ruin || o.on) return; o.on = 1; sfx('fire'); fireSeq.push(o.n); if (fireSeq.length < 4) return; const ok = fireSeq.join('') === '0123', m = cur(); fireSeq = [];
  if (!ok) { setTimeout(() => { for (const q of m.obj.values()) if (q.t === 'fire4') q.on = S.ruin ? 1 : 0; sfx('no'); }, 700); return toast('불이 한꺼번에 꺼졌어요. 순서가 있는 것 같아요.'); }
  S.ruin = 1; S.own.orrery = 1; for (const [k, q] of m.obj) if (q.t === 'ruin' && q.k === 'gate') m.del(k % m.w, k / m.w | 0); quake(6); sfx('level'); coin(500); give('sunstone'); save(); hooks.open('talk', { n: '열린 문', say: '네 불꽃이 한 줄로 이어지자 돌문이 모래를 털며 내려앉았어요. 안에서 별빛이 새어 나옵니다. "별빛 천구의"를 만들 수 있게 됐고, 무덤방에는 날마다 유물이 묻힐 거예요. (코인 +500)' });
}
{
  const old = actionAt; actionAt = (x, y) => {
    const m = cur(), o = m.at(x, y), i = m.i(x, y), mk = (label, w, fn) => ({ label, x, y, w, fn }); if (!o) return old(x, y);
    if (o.t === 'train' || o.t === 'station') return mk('기차 타기', o.t === 'train' ? .1 : -.3, () => hooks.open('train')); if (o.t === 'hole') return mk('얼음낚시', -.2, () => cast(x, y));
    if (o.t === 'summit') return mk('깃발 보기', -.3, () => { if (!S.stat.summit) { S.stat.summit = 1; coin(200); sfx('level'); } hooks.open('talk', { n: '설산 꼭대기', say: '발아래로 구름이 흘러가요. 저 멀리 작은 점 하나가 내 섬일까요? 깃발에 이름을 적어 두었어요.' }); });
    if (o.t === 'cactus') return (S.gone[S.map] || []).includes(i) ? null : mk('열매 따기', .2, () => { if (!spend(1, 'gather')) return; swing('hand'); sfx('leaf'); o.shake = 1; markGone(x, y); if (Math.random() < .7) { give(qk('cactusfruit', rollQ('gather'))); xp('gather', 9); } else floatAt('앗, 따가워요!'); });
    if (o.t === 'fire4') return o.on ? null : mk(`${FIREN[o.n]} 화로 켜기`, -.3, () => lightFire(o)); if (o.t === 'tablet') return mk('석판 읽기', -.3, () => hooks.open('talk', { n: '사암 석판', say: '“해는 동쪽에서 눈을 뜨고, 남쪽에서 가장 높이 웃으며, 서쪽에 눕는다. 북쪽의 별이 그 잠을 지킨다. 해가 걷는 길을 따라 불을 밝혀라.”' }));
    if (o.t === 'judge') return mk('심사대', -.3, () => hooks.open('fest')); if (o.t === 'b' && S.map !== 'visit') { const u = BUILD[o.id].use; if (u === 'drum') return mk('북 치기', -.2, () => { o.shake = 1; sfx('drum'); floatAt('둥!'); }); if (u === 'firework') return mk('불꽃 쏘기', -.2, () => { o.shake = 1; firework(x + .5, y + .5); }); if (isRegion(S.map) && u && !['sit', 'cook'].includes(u)) return null; } return old(x, y);
  };
}
/** 온천에 앉으면 체력이 빠르게 찬다 */
const inSpa = () => P.sit && cur().at(Math.floor(P.x), Math.floor(P.y))?.id === 'hotspring';
GOALS.splice(-1, 0, { id: 'train', n: '마을 북동쪽 역에서 기차 타보기', ok: () => S.seen.snow || S.seen.desert }, { id: 'icefish', n: '설산 얼음 호수에서 낚시하기', ok: () => F4.some(f => f.w === 'ice' && S.book[f.id]) }, { id: 'summit', n: '설산 꼭대기의 깃발 찾기', ok: () => S.stat.summit }, { id: 'ruin', n: '사막 유적의 돌문 열기', ok: () => S.ruin }, { id: 'fest', n: '마을 축제에서 놀아 보기', ok: () => (S.stat.fest || 0) > 0 }, { id: 'cont', n: '낚시 대회에서 상 받기', ok: () => (S.stat.cont || 0) > 0 });
// ── 지도 이름표: [x, y, 이름, 이름이 떠오르는 거리] ──
const REGLAB = { snow: [[SN.sta[0] + 8, SN.sta[1] + 2, '설산역', 7], [...SN.town, '눈마루 산장', 13], [...SN.lake, '얼음 호수', 14], [...SN.spa, '노천 온천', 6], [...SN.top, '꼭대기', 5]], desert: [[DS.sta[0] + 8, DS.sta[1] + 2, '사막역', 7], [...DS.town, '오아시스 장터', 11], [...DS.oasis, '오아시스', 12], [...DS.ruin, '해의 유적', 14]] };
/** 마을 북동쪽에 기차역을 놓고 길을 잇는다 */
function addStation(m) { const X = 105, Y = 96; for (let b = -2; b < 7; b++) for (let a = -2; a < 20; a++) { const i = m.i(X + a, Y + b); if (m.z[i] > 1) m.z[i] = 1; } stationAt(m, X, Y, 'main', G.GRASS); const L = [[X + 8, Y + 4], [X + 4, Y + 6], [97, 101]]; for (let y = 90; y < 112; y++) for (let x = 92; x < 126; x++) if (lineDist(x, y, L) < 1.6) m.z[m.i(x, y)] = 0; pathTo(m, L, 1.1, 7); }
