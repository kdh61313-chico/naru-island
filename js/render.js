'use strict';
// ───────── 화면 그리기 ─────────
let cv, cx, ov, ox, lightCv, lx, VW = 400, VH = 240, Z = 3, DPR = 1; const cam = { x: 0, y: 0, snap: true };
let inside = new Set(), insideAt = '', hover = null, parts = [], T = 0, calm = false;
const iso = (x, y) => [(x - y) * 16, (x + y) * 8];
const glow = (r, c) => spr(`gl${r}${c}`, r * 2, r * 2, r, r, g => { const q = g.x.createRadialGradient(r, r, 0, r, r, r); q.addColorStop(0, c); q.addColorStop(.35, c + '99'); q.addColorStop(1, c + '00'); g.x.fillStyle = q; g.x.fillRect(0, 0, r * 2, r * 2); });

function resize() {
  DPR = window.devicePixelRatio || 1; const w = Math.max(200, innerWidth), h = Math.max(200, innerHeight), dw = Math.round(w * DPR), dh = Math.round(h * DPR); Z = Math.max(1, Math.round(Math.min(dw, dh * 1.25) / 290)); VW = Math.ceil(dw / Z); VH = Math.ceil(dh / Z);
  cv.width = VW; cv.height = VH; cv.style.width = VW * Z / DPR + 'px'; cv.style.height = VH * Z / DPR + 'px'; ov.width = dw; ov.height = dh; ov.style.width = w + 'px'; ov.style.height = h + 'px'; lightCv.width = VW; lightCv.height = VH; cx.imageSmoothingEnabled = false; cam.snap = true;
}
const toCss = (wx, wy, up = 0) => { const [a, b] = iso(wx, wy); return [(a - cam.x + VW / 2) * Z, (b - cam.y + VH / 2 - up) * Z]; };
function pickTile(clientX, clientY) {
  const px = clientX * DPR / Z - VW / 2 + cam.x, py = clientY * DPR / Z - VH / 2 + cam.y, m = cur();
  for (let h = 3; h >= 0; h--) { const q = py + h * 8, x = Math.floor((px / 16 + q / 8) / 2), y = Math.floor((q / 8 - px / 16) / 2); if (m.in(x, y) && m.hgt(x, y) === h) return [x, y]; } const q = py; return [Math.floor((px / 16 + q / 8) / 2), Math.floor((q / 8 - px / 16) / 2)];
}
/** 플레이어가 지붕 아래에 있으면 그 건물의 칸을 모은다 */
function findInside() {
  const m = cur(), X = Math.floor(P.x), Y = Math.floor(P.y), key = `${S.map}${X},${Y},${m.roofV}`; if (key === insideAt) return; insideAt = key; inside = new Set(); if (!m.roof(X, Y)) return; const q = [[X, Y]];
  while (q.length) { const [x, y] = q.pop(), i = m.i(x, y); if (!m.roof(x, y) || inside.has(i)) continue; inside.add(i); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
}
const isWall = o => o && o.t === 'b' && BUILD[o.id].wall;
const AMB = [[0, '#5b66b4'], [270, '#5b66b4'], [330, '#b9a0cc'], [365, '#ffe2d2'], [430, '#fff6ea'], [480, '#ffffff'], [960, '#ffffff'], [1050, '#ffdca8'], [1120, '#f0a088'], [1190, '#8a7cc0'], [1270, '#5660b0'], [1800, '#5b66b4']];
function ambient() { if (S.map === 'cave') return ['#6f6078', '#56628c', '#5f5090', '#8a5560'][caveTheme(S.floor)]; const t = S.t >= 1440 ? S.t - 1440 : S.t; let c = '#ffffff'; for (let i = 0; i + 1 < AMB.length; i++) if (t >= AMB[i][0] && t < AMB[i + 1][0]) { c = mix(AMB[i][1], AMB[i + 1][1], (t - AMB[i][0]) / (AMB[i + 1][0] - AMB[i][0])); break; } return S.weather === 'sun' || S.weather === 'wind' ? c : S.weather === 'fog' ? mix(c, '#c8d4e4', .35) : mix(c, '#7f8fb8', S.weather === 'storm' ? .5 : .3); }

function groundSprite(m, x, y, s) {
  const g = m.ground(x, y), f = m.floor(x, y), v = Math.floor(hash(x, y, 3) * 4); if (g >= G.CAVE) return (g === G.CAVE ? caveTile : caveTop)(caveTheme(S.floor), v); if (g === G.WATER && !f) return waterTile(calm ? 0 : Math.floor(T * 2.2) % 8, (x * 3 + y * 5) & 3); if (f) return floorTile(f); const o = g === G.SOIL ? m.at(x, y) : null; return groundTile(g, s, v, o && o.w);
}
function drawGround(m, x, y, sx, sy, s) {
  const p = groundSprite(m, x, y, s); cx.drawImage(p.cv, sx - 16, sy - 8); const g = m.ground(x, y), f = m.floor(x, y); if (g >= G.CAVE) { if (g === G.CAVE && m.ground(x, y + 1) !== G.WATER && m.ground(x + 1, y) !== G.WATER) return; const t = caveTheme(S.floor), h = m.px(x, y), a = h - m.px(x, y + 1), b = h - m.px(x + 1, y); if (a > 0) cx.drawImage(caveSide(a, 0, t).cv, sx - 16, sy); if (b > 0) cx.drawImage(caveSide(b, 1, t).cv, sx, sy); return; }
  if (g === G.WATER && !f) { if (m.ground(x - 1, y) !== G.WATER) cx.drawImage(edgeTile('foam', 0, 0).cv, sx - 16, sy - 8); if (m.ground(x, y - 1) !== G.WATER) cx.drawImage(edgeTile('foam', 1, 0).cv, sx - 16, sy - 8); if (m.ground(x + 1, y) !== G.WATER) cx.drawImage(edgeTile('foam', 2, 0).cv, sx - 16, sy - 8); if (m.ground(x, y + 1) !== G.WATER) cx.drawImage(edgeTile('foam', 3, 0).cv, sx - 16, sy - 8); return; }
  const soft = f === 7 || f === 6 || (!f && (g === G.SAND || g === G.FOREST)); if (soft) { const z = m.hgt(x, y), N = [[x - 1, y], [x, y - 1], [x + 1, y], [x, y + 1]]; for (let e = 0; e < 4; e++) { const [a, b] = N[e], q = m.ground(a, b); if (m.floor(a, b) || m.hgt(a, b) !== z) continue; if (q === G.GRASS) cx.drawImage(edgeTile('g', e, s).cv, sx - 16, sy - 8); else if (q === G.FOREST && g !== G.FOREST) cx.drawImage(edgeTile('f', e, s).cv, sx - 16, sy - 8); } }
  const h = m.px(x, y), sand = g === G.SAND ? 1 : 0, a = h - m.px(x, y + 1), b = h - m.px(x + 1, y);
  if (f && g === G.WATER) { cx.fillStyle = '#5b3a30'; if (a > 0) cx.drawImage(bridgeSide(0).cv, sx - 16, sy); if (b > 0) cx.drawImage(bridgeSide(1).cv, sx, sy); return; }
  if (a > 0) cx.drawImage(cliff(a, 0, s, sand).cv, sx - 16, sy); if (b > 0) cx.drawImage(cliff(b, 1, s, sand).cv, sx, sy);
}
const bridgeSide = r => spr('bs' + r, 17, 16, 0, 0, g => { for (let x = 0; x < 16; x++) { const y0 = r ? Math.floor((15 - x) / 2) : Math.floor(x / 2); g.r(x, y0 + 1, 1, 3, r ? '#6b4430' : '#8f5f3f'); if (x > 11 && !r || x < 3 && r) g.r(x, y0 + 4, 1, 3, '#4f3330'); } });

const items = []; const push = (k, sp, x, y, flip, al) => items.push([k, sp, x, y, flip, al]);
function drawPerson(o, look, frame, key, sx, sy, back, flip) { const p = personSprite(look, back, frame); push(key - .001, shadow(7, 3), sx, sy); push(key, p, sx, sy, flip); return p; }

function render(dt) {
  T += dt; const m = cur(), s = season(); findInside(); const pz = m.px(Math.floor(P.x), Math.floor(P.y)); P.z = P.z == null ? pz : P.z + (pz - P.z) * Math.min(1, dt * 14); const [px, py] = iso(P.x, P.y), ty = py - P.z - 12; if (cam.snap) { cam.x = px; cam.y = ty; cam.snap = false; } const k = 1 - Math.exp(-dt * 7); cam.x += (px - cam.x) * k; cam.y += (ty - cam.y) * k;
  const CX = Math.round(cam.x - VW / 2), CY = Math.round(cam.y - VH / 2); const cavey = S.map === 'cave'; cx.fillStyle = cavey ? CAVEC[caveTheme(S.floor)][3] : '#4bacd0'; cx.fillRect(0, 0, VW, VH);
  const a0 = Math.floor(CX / 16) - 2, a1 = Math.ceil((CX + VW) / 16) + 2, b0 = Math.floor(CY / 8) - 2, b1 = Math.ceil((CY + VH) / 8) + 10; items.length = 0; const lights = [], night = cavey || S.t >= 1110 || S.t < 380, rc = m.roofCorners(), RW = m.w + 1;
  for (let b = b0; b <= b1; b++) for (let a = a0 + ((a0 + b) & 1); a <= a1; a += 2) {
    const x = (a + b) >> 1, y = (b - a) >> 1, h = m.px(x, y), sx = a * 16 - CX, sy = (b + 1) * 8 - h - CY; if (sy < -12 && b < b0 + 2) continue;
    if (sy - 40 < VH) drawGround(m, x, y, sx, sy, s); if (!m.in(x, y)) continue; const i = m.i(x, y);
    if (h > 0 && (h > m.px(x - 1, y) || h > m.px(x, y - 1))) items.push([x + y, null, x, y, sx, sy]);
    const o = m.obj.get(i), ins = inside.has(i), key = x + y + .4;
    if (o) drawObj(m, o, x, y, i, sx, sy, key, s, ins, lights, night);
    if (m.rf[i] && !ins) { const N = rc.get(y * RW + x), E = rc.get(y * RW + x + 1), W = rc.get((y + 1) * RW + x), Q = rc.get((y + 1) * RW + x + 1), e = (m.roof(x, y + 1) ? 0 : 1) | (m.roof(x + 1, y) ? 0 : 2) | (m.roof(x, y - 1) ? 0 : 4) | (m.roof(x - 1, y) ? 0 : 8); push(x + y + .9, roofTile(m.rf[i], N, E, Q, W, e), sx, sy - WALL_H); }
  }
  // 사람과 곤충
  const ekey = (x, y) => Math.floor(x) + Math.floor(y) + .45 + ((x % 1) + (y % 1)) * .05;
  if (S.map === 'main') for (const n of npcs) { const X = Math.floor(n.x), Y = Math.floor(n.y); if (m.roof(X, Y) && !inside.has(m.i(X, Y))) continue; const [a, b] = iso(n.x, n.y), x = a - CX, y = b - m.px(X, Y) - CY; if (x < -30 || x > VW + 30 || y < -10 || y > VH + 50) continue; drawPerson(n, n.look, n.moving ? Math.floor(n.walkT) % 4 : 0, ekey(n.x, n.y), Math.round(x), Math.round(y), n.back, n.sx < 0); }
  for (const b of bugs) { const [a, q] = iso(b.x, b.y), it = ITEMS[b.id], fly = ['bf', 'dfly', 'bee'].includes(it.look) || it.glow, x = Math.round(a - CX), y = Math.round(q - m.px(Math.floor(b.x), Math.floor(b.y)) - CY), up = fly ? 12 + Math.sin(b.t * 4) * 3 : 2; push(ekey(b.x, b.y) - .01, shadow(3, 1), x, y); push(ekey(b.x, b.y), bugSprite(it, Math.floor(b.t * 9) % 2), x, Math.round(y - up)); if (it.glow && Math.sin(b.t * 2.4) > -.3) lights.push([x, y - up - 4, 16, '#d8ff7a']); }
  drawLife(m, CX, CY, ekey, lights);
  const sxP = Math.round(px - CX), syP = Math.round(py - P.z - CY), frame = P.sit ? 4 : P.moving && !S.riding ? Math.floor(P.walkT) % 4 : 0, flip = P.sx < 0, up = S.riding ? 5 : 0, pk = ekey(P.x, P.y) + (P.sit ? .1 : 0); let ps;
  if (S.riding) push(pk + .001, bikeSprite(P.moving ? Math.floor(P.walkT * 2) % 2 : 0), sxP, syP, flip); ps = S.demo || !running ? null : drawPerson(P, S.look, S.riding ? 4 : frame, pk, sxP, syP - up, P.back, flip);
  if (P.act) push(pk + (P.back ? -.0005 : .002), toolSprite(P.act.tool), sxP + (flip ? -9 : 9) , syP - 12 + Math.round((P.act.t / P.act.d - .5) * 10), flip);
  items.sort((a, b) => a[0] - b[0]);
  for (const it of items) { if (!it[1]) { drawGround(m, it[2], it[3], it[4], it[5], s); continue; } blit(it[1], it[2], it[3], it[4], it[5]); }
  // 무언가에 가려도 내 모습은 은은하게 보인다
  if (ps) blit(ps, sxP, syP - up, flip, .3);
  marks(m, CX, CY); if (fishing) drawLine(CX, CY, sxP, syP, flip); weather(dt, s, CX, CY); lighting(lights, night, sxP, syP); overlay(CX, CY);
}
function blit(p, x, y, flip, al) { if (al != null) cx.globalAlpha = al; if (flip) { cx.save(); cx.translate(x, 0); cx.scale(-1, 1); cx.drawImage(p.cv, -p.ax, y - p.ay); cx.restore(); } else cx.drawImage(p.cv, x - p.ax, y - p.ay); if (al != null) cx.globalAlpha = 1; }
const bugSprite = (it, f) => spr(`b${it.id}${f}`, 14, 12, 7, 11, g => { const c = it.c, d = it.c2; if (it.look === 'bf') { if (f) g.e(3.5, 4, 3, 3, c).e(10.5, 4, 3, 3, c).e(4.5, 8, 2, 2, d).e(9.5, 8, 2, 2, d); else g.e(5, 4, 1.5, 3.4, c).e(9, 4, 1.5, 3.4, c).p(5, 8, d).p(8, 8, d); g.r(6, 3, 2, 6, INK); } else if (it.look === 'dfly') g.r(6, 1, 2, 10, c).r(1, f ? 2 : 4, 5, 1, '#e8fbff').r(8, f ? 2 : 4, 5, 1, '#e8fbff').r(2, 6, 4, 1, '#c8ecf5').r(8, 6, 4, 1, '#c8ecf5').r(6, 0, 2, 2, d); else if (it.look === 'bee') g.e(7, 7, 4, 3, c).r(5, 5, 1, 5, d).r(8, 5, 1, 5, d).e(f ? 5 : 8, 2.5, 2.4, 2, '#e8fbff'); else g.e(7, 7, 4, 3.6, c).r(4, 3, 6, 2, d).r(7, 5, 1, 5, d).p(3, 9 + f, d).p(10, 10 - f, d); g.out(); });
const bikeSprite = f => spr('bk' + f, 36, 24, 18, 20, g => { for (const x of [8, 27]) { g.e(x, 15, 6, 6, INK).e(x, 15, 4.4, 4.4, '#cfe8f0').l(x - (f ? 3 : 0), 15 - (f ? 0 : 4), x + (f ? 3 : 0), 15 + (f ? 0 : 3), '#8d91a2'); } g.l(8, 14, 14, 7, '#ef6f5a', 2).l(14, 7, 24, 7, '#ef6f5a', 2).l(14, 8, 17, 15, '#ef6f5a', 2).l(17, 14, 25, 6, '#ef6f5a', 2).l(24, 3, 27, 14, '#c94f42', 2).r(11, 4, 7, 2, INK).r(21, 1, 6, 2, INK); });

function drawObj(m, o, x, y, i, sx, sy, key, s, ins, lights, night) {
  const roofed = m.rf[i] && !ins; const wob = o.shake ? (o.shake = Math.max(0, o.shake - .06), Math.round(Math.sin(T * 60) * 2 * o.shake)) : 0;
  switch (o.t) {
    case 'tree': push(key - .3, shadow(13, 6), sx, sy + 1); push(key, treeSprite(o.k, s, o.v), sx + wob, sy + 2); break;
    case 'rock': push(key - .3, shadow(11, 4), sx, sy + 1); push(key, rockSprite(o.v, s), sx + wob, sy + 2); break;
    case 'wild': case 'tuft': case 'bush': case 'reed': push(o.t === 'bush' ? key : x + y + .05, plantSprite(o.t, s, o.v), sx, sy + (o.t === 'bush' ? 2 : 0)); break;
    case 'forage': push(x + y + .1, shadow(6, 2), sx, sy + 2); push(x + y + .2, iconSprite(o.id), sx, sy + 1); break;
    case 'crop': { const c = ITEMS[o.id], st = o.d >= c.d ? 3 : o.d === 0 ? 0 : o.d < c.d / 2 ? 1 : 2; push(x + y + (st > 1 ? .4 : .1), cropSprite(o.id, st), sx, sy); break; }
    case 'ore': push(key - .3, shadow(11, 4), sx, sy + 1); push(key, oreSprite(o.id, 0), sx + wob, sy + 2); if (ITEMS[o.id].look === 'gem') lights.push([sx, sy - 8, 16, ITEMS[o.id].c]); break; case 'cryst': push(key, crystSprite(o.v), sx, sy + 2); lights.push([sx, sy - 12, 40, ['#8fe8f0', '#c99cf5', '#ffb0d0'][o.v]]); break; case 'ladder': case 'up': push(x + y + .15, ladderSprite(o.t === 'up' ? 1 : 0), sx, sy); lights.push([sx, sy - 6, 34, '#ffe0a0']); break; case 'dig': push(x + y + .1, digSprite(), sx, sy); break; case 'drop': push(x + y + .1, shadow(5, 2), sx, sy + 2); push(x + y + .2, iconSprite(parse(o.k)[0]), sx, sy + 1); break;
    case 'cavegate': push(key, caveGate(), sx, sy + 6); break; case 'stand': { if (roofed) break; push(key, standSprite(), sx, sy); const k = standItems()[o.n]; if (k) push(key + .01, iconSprite(k), sx, sy - 14); break; }
    case 'boat': push(key, boatSprite(), sx, sy + (calm ? 0 : Math.round(Math.sin(T * 1.6)))); break;
    case 'stall': push(key, furnSprite('stall', 1), sx, sy); break; case 'board': push(key, furnSprite('board', 1), sx, sy); break; case 'stele': push(key - .3, shadow(9, 4), sx, sy + 1); push(key, furnSprite('stele', 1), sx, sy); break;
    case 'seal': push(key, plantSprite('bush', 1, x % 3), sx, sy + 3); push(key + .01, plantSprite('bush', 1, y % 3), sx - 2, sy - 6); break;
    case 'giant': push(key - .3, shadow(44, 18), sx, sy); push(key, giantTree(s), sx, sy + 4); break; case 'mill': push(key, windmill(calm ? 1 : Math.floor(T * 6) % 8), sx, sy + 2); break;
    case 'b': { const b = BUILD[o.id];
      if (b.wall) { let md = 'full'; if (ins && (inside.has(m.i(x - 1, y)) && !isWall(m.at(x - 1, y)) || inside.has(m.i(x, y - 1)) && !isWall(m.at(x, y - 1)) || inside.has(m.i(x - 1, y - 1)) && !isWall(m.at(x - 1, y - 1)))) md = 'low'; else if (b.door && Math.hypot(P.x - x - .5, P.y - y - .5) < 1.25) md = 'open';
        if (b.door && md === 'low') break; push(key, wallSprite(o.id, md), sx, sy); if (b.win && night && md === 'full') { lights.push([sx - 8, sy - 10, 13, '#ffd98a']); lights.push([sx + 8, sy - 10, 13, '#ffd98a']); } break; }
      if (roofed) break; if (o.id === 'belt' || o.id === 'sorter') { push(x + y + .05, beltTile(o.r || 0, calm ? 0 : Math.floor(T * 8) % 4, o.id === 'sorter'), sx, sy); if (o.k) { const d = DIR[o.r || 0], q = (o.p || 0) - .5; push(x + y + .35, iconSprite(parse(o.k)[0]), Math.round(sx + (d[0] - d[1]) * q * 16), Math.round(sy + (d[0] + d[1]) * q * 8 + 1)); } break; } if (o.id === 'fence') { const f = (a, c) => { const q = m.at(a, c); return q && q.t === 'b' && (q.id === 'fence' || BUILD[q.id].wall); }; push(key, fenceSprite((f(x - 1, y) ? 1 : 0) | (f(x, y - 1) ? 2 : 0) | (f(x + 1, y) ? 4 : 0) | (f(x, y + 1) ? 8 : 0)), sx, sy); break; }
      const flat = o.id.startsWith('flowers'); if (MACH[o.id]) { const go = o.left > 0; if (go && !calm) { for (let k = 0; k < 2; k++) { const q = (T * .7 + k / 2 + x * .3) % 1; push(key + .02, puff(3 - Math.floor(q * 2)), Math.round(sx + Math.sin(q * 5 + k) * 3), Math.round(sy - 26 - q * 14)); } } if (o.out) push(key + .03, iconSprite(parse(o.out)[0]), sx, sy - 28 + (calm ? 0 : Math.round(Math.sin(T * 4 + x) * 1.5))); } if (o.id === 'palmpot') push(key + .01, plantSprite('bush', 1, 1), sx, sy - 8); if (o.id === 'trough' && o.hay) push(key + .01, iconSprite('hay'), sx, sy - 6); if (o.id === 'arm' && o.k) push(key + .02, iconSprite(parse(o.k)[0]), sx + (DIR[o.r || 0][0] - DIR[o.r || 0][1]) * 12, sy - 10 + (DIR[o.r || 0][0] + DIR[o.r || 0][1]) * 6); push(flat ? x + y + .1 : key, furnSprite(o.id, o.r || 0), sx, sy); if (b.light && (night || ins || o.id === 'campfire')) lights.push([sx, sy - (o.id === 'streetlamp' ? 34 : o.id === 'campfire' ? 8 : 18), b.light === 2 ? 58 : 44, b.light === 2 ? '#fff0a8' : '#ffc070']); if (o.id === 'fountain' && !calm) for (let k = 0; k < 6; k++) { const q = (T * 1.4 + k / 6) % 1, d = (k % 2 ? 1 : -1) * q * 9; push(key + .01, dropSpr, Math.round(sx + d), Math.round(sy - 22 - Math.sin(q * 3.14) * 8 + q * 16)); } }
  }
}
const puff = r => spr('puff' + r, 8, 8, 4, 4, g => g.e(4, 4, r, r, '#ffffffcc'));
function drawLife(m, CX, CY, ekey) { // 동물과 일꾼
  if (S.map !== 'isle') return; const one = (o, sp) => { const X = Math.floor(o.x), Y = Math.floor(o.y); if (m.roof(X, Y) && !inside.has(m.i(X, Y))) return; const [a, b] = iso(o.x, o.y), x = Math.round(a - CX), y = Math.round(b - m.px(X, Y) - CY); if (x < -40 || x > VW + 40 || y < -10 || y > VH + 50) return null; const k = ekey(o.x, o.y); push(k - .002, shadow(8, 3), x, y); push(k, sp, x, y, o.sx < 0); return [x, y, k]; };
  for (const a of S.animals) { const p = one(a, animalSprite(a.kind, a.mv ? Math.floor(T * 5) % 2 : 0, a.back)); if (p && a.ready && !ANIMALS[a.kind].drop) push(p[2] + .01, iconSprite(ANIMALS[a.kind].give), p[0], p[1] - 34); }
  for (const w of S.workers) { const p = one(w, workerSprite(w.kind, w.mv ? Math.floor(T * 7) % 2 : 0, w.back)); if (p && w.k) push(p[2] + .01, iconSprite(parse(w.k)[0]), p[0], p[1] - 24); }
}
const dropSpr = { get cv() { return spr('drop', 2, 2, 1, 1, g => g.r(0, 0, 2, 2, '#d8f6ff')).cv; }, ax: 1, ay: 1 };

// 가리키는 칸, 짓기 미리보기
const diamond = (c, k) => tileSprite('mk' + c + k, (u, w, x, y) => { const d = Math.min(u, w, 1 - u, 1 - w); return d < .09 ? c : k && (x + y) % 2 ? c : null; });
function mark(m, x, y, CX, CY, c, fill, al = 1) { const [a, b] = iso(x, y); cx.globalAlpha = al; cx.drawImage(diamond(c, fill).cv, a - CX - 16, b - m.px(x, y) - CY); cx.globalAlpha = 1; }
function marks(m, CX, CY) {
  if (mode === 'build') { if (!hover || !buildSel) return; const [x, y] = hover, ok = canBuild(x, y), c = ok ? '#ffffff' : '#ff5a5a'; if (buildSel.startsWith('plan:')) { const p = PLANS[buildSel.slice(5)]; p.rows.forEach((r, b) => [...r].forEach((q, a) => mark(m, x + a, y + b, CX, CY, q === 'D' ? '#ffd45e' : c, q !== '.', .75))); return; } mark(m, x, y, CX, CY, c, 0); const b = BUILD[buildSel]; if (!b || !ok) return; const [a, d] = iso(x, y), sp = b.wall ? wallSprite(b.id, 'full') : b.floor ? floorTile(b.floor) : b.roof ? roofTile(b.roof, 0, 0, 0, 0, 15) : b.id === 'belt' || b.id === 'sorter' ? beltTile(buildRot, 0, b.id === 'sorter') : b.worker ? workerSprite(b.worker, 0) : furnSprite(b.id, buildRot); blit(sp, a - CX, d + 8 - m.px(x, y) - CY - (b.roof ? WALL_H : 0), false, .65); return; }
  if (['hoe', 'seed', 'shovel'].includes(mode)) { const [x, y] = hover && Math.hypot(hover[0] + .5 - P.x, hover[1] + .5 - P.y) < 2.3 ? hover : toolTile(); mark(m, x, y, CX, CY, '#ffffff', 0, .9); }
}
function drawLine(CX, CY, sx, sy, flip) { const f = fishing, [a, b] = iso(f.x + .5, f.y + .5), x = Math.round(a - CX), y = Math.round(b - CY + 3 + Math.sin(T * 3) * 1.2 + (f.phase === 'ring' ? 3 : 0)), hx = sx + (flip ? -13 : 13), hy = sy - 24; blit(toolSprite('rod'), sx + (flip ? -8 : 8), sy - 15, flip); cx.fillStyle = '#ffffff'; for (let k = 0; k <= 30; k++) { const t = k / 30; cx.fillRect(Math.round(hx + (x - hx) * t), Math.round(hy + (y - hy) * t + Math.sin(t * 3.14) * 9), 1, 1); } if (f.phase === 'got') blit(iconSprite(f.fish.id), sx, sy - 34 - Math.round(Math.sin(Math.min(1, f.t * 2) * 1.57) * 5)); else { cx.fillStyle = '#ef4f4f'; cx.fillRect(x - 1, y - 3, 3, 2); cx.fillStyle = '#fff'; cx.fillRect(x - 1, y - 1, 3, 2); if (f.phase === 'ring') { cx.fillStyle = '#eafcff'; for (let k = 0; k < 6; k++) cx.fillRect(Math.round(x + Math.cos(k + T * 6) * 7), Math.round(y + Math.sin(k + T * 6) * 3), 2, 1); } } }
function weather(dt, s, CX, CY) {
  if (S.map === 'cave') return; if (S.weather === 'fog') { cx.globalAlpha = .3; cx.fillStyle = '#eef4fa'; cx.fillRect(0, 0, VW, VH); cx.globalAlpha = .16; for (let k = 0; k < 6; k++) { const q = glow(90, '#ffffff'); cx.drawImage(q.cv, ((k * 137 + (calm ? 0 : T * 9) - CX * .5) % (VW + 180) + VW + 180) % (VW + 180) - 180, (k * 71 - CY * .5 % VH + VH * 3) % (VH + 90) - 90); } cx.globalAlpha = 1; } if (calm) return; const storm = S.weather === 'storm', wind = S.weather === 'wind', rain = S.weather === 'rain' || storm, snow = S.weather === 'snow', kind = rain ? 'r' : snow ? 's' : ['p', wind ? 'g' : null, 'l', wind ? 's' : null][s], want = inside.size ? 0 : storm ? 220 : wind ? 44 : rain ? 130 : snow ? 90 : kind ? 14 : 0;
  while (parts.length < want) parts.push({ x: Math.random() * VW, y: Math.random() * VH, v: .6 + Math.random() * .8, k: Math.random() * 6 }); if (parts.length > want) parts.length = want; const mx = CX - (weather.cx ?? CX), my = CY - (weather.cy ?? CY); weather.cx = CX; weather.cy = CY;
  for (const p of parts) { p.k += dt; if (kind === 'r') { p.x -= dt * (storm ? 210 : 90); p.y += dt * 330 * p.v; } else { p.x += (Math.sin(p.k * 1.7) * 14 - (wind ? 95 : 9)) * dt; p.y += dt * (kind === 's' ? 32 : 19) * p.v; } p.x = ((p.x - mx) % VW + VW) % VW; p.y = ((p.y - my) % VH + VH) % VH; const x = p.x | 0, y = p.y | 0; if (kind === 'r') { cx.fillStyle = 'rgba(214,238,255,.6)'; cx.fillRect(x, y, 1, 5); cx.fillRect(x - 1, y + 5, 1, 3); } else { cx.fillStyle = kind === 's' ? '#ffffff' : kind === 'p' ? '#ffc4dc' : kind === 'g' ? '#a8dc78' : p.v > 1 ? '#e8783a' : '#f2b83e'; cx.fillRect(x, y, 2, Math.sin(p.k * 3) > 0 ? 2 : 1); } }
}
function lighting(lights, night, px, py) { const a = ambient(); if (a === '#ffffff') return; const dk = clamp((235 - (rgb(a)[0] + rgb(a)[1]) / 2) / 130, 0, 1); lx.globalCompositeOperation = 'source-over'; lx.fillStyle = inside.size ? mix(a, '#ffe3bd', .45) : a; lx.fillRect(0, 0, VW, VH); lx.globalCompositeOperation = 'lighter'; if (night) { const R = S.map === 'cave' ? 84 : 30, g = glow(R, S.map === 'cave' ? '#d8b890' : '#8a6a48'); lx.globalAlpha = dk; lx.drawImage(g.cv, px - R, py - R - 10); } for (const [x, y, r, c] of lights) { const q = glow(r, c), f = r > 40 && !calm ? Math.sin(T * 5 + x) * .04 + .92 : 1; lx.globalAlpha = f * dk * .8; lx.drawImage(q.cv, Math.round(x - r), Math.round(y - r)); } lx.globalAlpha = 1; cx.globalCompositeOperation = 'multiply'; cx.drawImage(lightCv, 0, 0); cx.globalCompositeOperation = 'source-over'; }

// ── 글자와 낚시 고리는 선명한 해상도로 ──
let target = null;
function label(txt, x, y, o = {}) { const f = 15 * Math.max(1, Math.round(DPR * (o.k || 1))); ox.font = `${f}px Galmuri14, sans-serif`; ox.textAlign = 'center'; ox.textBaseline = 'middle'; const w = ox.measureText(txt).width + f * .9; x = clamp(x, w / 2 + 4, ov.width - w / 2 - 4); if (o.bg) { ox.fillStyle = o.bg; ox.fillRect(Math.round(x - w / 2), Math.round(y - f * .8), Math.round(w), Math.round(f * 1.6)); ox.fillStyle = o.fg || '#33243a'; ox.fillText(txt, Math.round(x), Math.round(y + f * .06)); return; } ox.lineWidth = f / 4; ox.lineJoin = 'round'; ox.strokeStyle = '#33243a'; ox.strokeText(txt, Math.round(x), Math.round(y)); ox.fillStyle = o.fg || '#fffaf0'; ox.fillText(txt, Math.round(x), Math.round(y)); }
function overlay() {
  ox.clearRect(0, 0, ov.width, ov.height); const m = cur(); if (S.map === 'main') for (const n of npcs) if (Math.hypot(n.x - P.x, n.y - P.y) < 3.2 && (!m.roof(Math.floor(n.x), Math.floor(n.y)) || inside.size)) { const [x, y] = toCss(n.x, n.y, m.px(Math.floor(n.x), Math.floor(n.y)) + 38); label(n.n, x, y); }
  if (S.map === 'isle') for (const a of [...S.animals, ...S.workers]) if (Math.hypot(a.x - P.x, a.y - P.y) < 2.4 && !m.roof(Math.floor(a.x), Math.floor(a.y))) { const [x, y] = toCss(a.x, a.y, m.px(Math.floor(a.x), Math.floor(a.y)) + 34); label(a.wild ? '낯선 다람쥐' : a.name, x, y); }
  if (target && target.x != null && !P.path && mode === 'hand') { const [x, y] = toCss(target.x + .5, target.y + .5, m.px(target.x, target.y) + 20), b = Math.round(Math.sin(T * 5) * 2 * DPR); ox.fillStyle = '#33243a'; const r = 5 * Math.max(1, Math.round(DPR)); ox.beginPath(); ox.moveTo(x - r - 3, y - r + b - 3); ox.lineTo(x + r + 3, y - r + b - 3); ox.lineTo(x, y + r + b + 2); ox.fill(); ox.fillStyle = '#ffd45e'; ox.beginPath(); ox.moveTo(x - r, y - r + b); ox.lineTo(x + r, y - r + b); ox.lineTo(x, y + r + b - 2); ox.fill(); }
  for (const b of bugs) if (b.flee > 1 && Math.hypot(b.x - P.x, b.y - P.y) < 6) { const [x, y] = toCss(b.x, b.y, 28); label('!', x, y, { fg: '#ffd45e' }); }
  for (const f of floats) { const [x, y] = toCss(f.x, f.y, 46 + f.n * 11 + f.t * 12); ox.globalAlpha = clamp(3 - f.t * 1.8, 0, 1); label(f.txt, x, y); ox.globalAlpha = 1; }
  if (fishing?.phase === 'ring') { const f = fishing, [X, Y] = toCss(P.x, P.y, (P.z || 0) + 74), R = Math.min(ov.width, ov.height) * .11, y = Math.max(R * 1.5, Y); ox.lineCap = 'butt'; ox.lineWidth = R * .46; ox.strokeStyle = '#33243a'; ox.beginPath(); ox.arc(X, y, R, 0, 7); ox.stroke(); ox.lineWidth = R * .3; ox.strokeStyle = '#fff3dc'; ox.beginPath(); ox.arc(X, y, R, 0, 7); ox.stroke(); ox.strokeStyle = '#1f9e92'; ox.beginPath(); ox.arc(X, y, R, f.z - f.size / 2, f.z + f.size / 2); ox.stroke(); ox.strokeStyle = '#ffd45e'; ox.beginPath(); ox.arc(X, y, R, f.z - f.size / 5, f.z + f.size / 5); ox.stroke(); const A = [Math.cos(f.a), Math.sin(f.a)]; ox.lineCap = 'round'; for (const [w, c] of [[R * .22, '#33243a'], [R * .11, '#ff6b4a']]) { ox.lineWidth = w; ox.strokeStyle = c; ox.beginPath(); ox.moveTo(X + A[0] * R * .7, y + A[1] * R * .7); ox.lineTo(X + A[0] * R * 1.3, y + A[1] * R * 1.3); ox.stroke(); } label(`${f.hits}/${f.need}`, X, y); for (let k = 0; k < 3; k++) { ox.fillStyle = k < 3 - f.miss ? '#ff6b4a' : '#8a7f90'; ox.beginPath(); ox.arc(X + (k - 1) * R * .42, y + R * .5, R * .1, 0, 7); ox.fill(); } }
}

/** 지도 그림: 게임 화면과 같은 방향 */
function mapImage(m) {
  const k = 2, w = (m.w + m.h) * k / 2, c = document.createElement('canvas'); c.width = w; c.height = w / 2; const x = c.getContext('2d'), s = season();
  for (let b = 0; b < m.h; b++) for (let a = 0; a < m.w; a++) { const i = m.i(a, b), g = m.g[i], o = m.obj.get(i); let q = g >= G.CAVE ? CAVEC[caveTheme(S.floor)][g === G.CAVE ? 2 : 3] : m.rf[i] ? ROOFS[m.rf[i]][2] : m.fl[i] ? (m.fl[i] === 9 ? '#b87d4c' : '#dfc095') : g === G.WATER ? '#4bacd0' : g === G.SAND ? '#f2dba2' : g === G.SOIL ? '#a86d48' : (g === G.FOREST ? FOREST : GRASS)[s][0]; if (o && (o.t === 'tree' || o.t === 'giant')) q = dark(q, .22); else if (m.z[i] > 1) q = lite(q, .12 * m.z[i]); x.fillStyle = q; x.fillRect((a - b + m.h) * k / 2, (a + b) * k / 4, k, k / 2 + .5); }
  return c;
}
const mapPos = (m, x, y) => [(x - y + m.h) / (m.w + m.h) * 100, (x + y) / (m.w + m.h) * 100];
