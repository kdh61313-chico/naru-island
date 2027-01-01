'use strict';
// ───────── 1.8 규칙: 통발, 낚시 도구, 물고기 떼, 허수아비 ─────────
millT = () => (calm ? 0 : T);
bugSprite = (it, f) => { if (it.cat === 'fish') return iconSprite(it.id); const k = `b${it.id}${f}`; if (_spr.has(k)) return _spr.get(k); const g = new Px(36, 36), q = BF[it.id] || BT[it.id] || BUG8[it.id]; if (!q) return iconSprite(it.id); bug8(g, it.id, f); const n = new Px(20, 20); n.x.drawImage(shrink(g.cv, 17).cv, 1, 1); edge(n, .7); return spr(k, 20, 20, 10, 17, h => h.x.drawImage(n.cv, 0, 0)); };

// ── 통발: 물에 맞닿아 있으면 아침마다 하나씩 들어온다 ──
function trapWater(m, i) { const x = i % m.w, y = i / m.w | 0; for (const [a, b] of DIR) { const X = x + a, Y = y + b; if (m.in(X, Y) && m.g[m.i(X, Y)] === G.WATER) return m.seaMask()[m.i(X, Y)] ? 'sea' : 'lake'; } return null; }
function trapDay(m, o, i) { if (o.out) return; const w = trapWater(m, i); if (!w || Math.random() < .12) return; const L = TRAP8[w].filter(id => ITEMS[id] && (ITEMS[id].s.includes(season()) || ITEMS[id].cat === 'forage')); if (!L.length) return; const ws = L.map(id => [6, 6, 3, .8][ITEMS[id].r || 1]); let q = Math.random() * ws.reduce((a, b) => a + b, 0), k = 0; while (k < ws.length - 1 && (q -= ws[k]) > 0) k++; o.out = qk(L[k], 0); o.outN = Math.random() < .3 ? 2 : 1; }

// ── 낚시 도구: 물과 시간에 맞는 것을 하나 쓴다 ──
function lureBoost(w) { for (const [id, ok, v] of LURE8) if (have(id) && ok(w)) { take(id); return v; } return takeAny('bait', haveAny('bait') ? 1 : 0) ? .8 : 0; }

// ── 물고기 떼: 날마다 자리가 바뀐다. 그 둘레에 던지면 빨리, 귀한 것이 문다 ──
let sho8 = { k: '', L: [] };
function shoals() {
  const m = cur(), k = S.map + S.day + '|' + (m.seed || 0); if (sho8.k === k) return sho8.L; const L = [], r = rngOf(S.day * 977 + S.map.length * 131 + 7), N = S.map === 'main' ? 12 : S.map === 'isle' ? 2 : isRegion(S.map) && S.map !== 'fog' && S.map !== 'deep' ? 3 : 0;
  for (let n = 0; n < 9000 && L.length < N; n++) { const x = 3 + Math.floor(r() * (m.w - 6)), y = 3 + Math.floor(r() * (m.h - 6)); if (m.g[m.i(x, y)] !== G.WATER || m.fl[m.i(x, y)] || m.g[m.i(x - 1, y)] !== G.WATER || m.g[m.i(x, y - 1)] !== G.WATER) continue; let near = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (m.in(x + a, y + b) && m.g[m.i(x + a, y + b)] !== G.WATER) near = 1; if (near && !L.some(q => Math.hypot(q[0] - x, q[1] - y) < 9)) L.push([x, y]); }
  sho8 = { k, L }; return L;
}
const atShoal = (x, y) => shoals().some(q => Math.hypot(q[0] - x, q[1] - y) < 2.6);
const shoalRing = f => spr('sh8' + f, 34, 20, 17, 10, g => { for (const [d, x, y] of [[f, 17, 10], [(f + 3) % 6, 9, 7], [(f + 2) % 6, 25, 13]]) { const r = 1 + d * 1.1; for (let a = 0; a < 6.28; a += .24) if (hash(Math.floor(a * 5), d, x) > d * .12) g.p(x + Math.cos(a) * r, y + Math.sin(a) * r * .5, '#eafaff'); } }), shoalFish = f => spr('sf8' + f, 12, 8, 6, 4, g => { g.poly([[0, 1 + f], [4, 4], [0, 7 - f]], '#24546c').e(7, 4, 4, 2, '#24546c').e(7, 3.4, 2.6, 1, '#4c8ca4'); });
function drawShoals(CX, CY) {
  for (const [x, y] of shoals()) { const [a, b] = iso(x + .5, y + .5), sx = Math.round(a - CX), sy = Math.round(b - CY + 3); if (sx < -40 || sy < -30 || sx > VW + 40 || sy > VH + 30) continue; gz = 0; gy = sy;
    for (let k = 0; k < 4; k++) { const t = (calm ? 0 : T * .9) + k * 1.57, X = sx + Math.cos(t) * 13, Y = sy + Math.sin(t) * 5; push(x + y - .2 + k * .001, shoalFish(Math.floor(T * 6 + k) % 2), Math.round(X), Math.round(Y), Math.sin(t) > 0, .6); } push(x + y - .1, shoalRing(calm ? 2 : Math.floor(T * 5 + x) % 6), sx, sy, false, .9); }
}
{ const old = cast; cast = (x, y) => { old(x, y); if (fishing?.phase === 'wait' && atShoal(x, y)) { fishing.wait *= .45; fishing.sh = 1; floatAt('물고기 떼!'); } }; }

// ── 허수아비: 둘레 네 칸 ──
let scare8 = 0;
{ const old = harvest; harvest = (o, x, y) => { const m = cur(); scare8 = 0; for (let b = -4; b <= 4 && !scare8; b++) for (let a = -4; a <= 4; a++) if (m.at(x + a, y + b)?.id === 'scarecrow') { scare8 = .14; break; } try { old(o, x, y); } finally { scare8 = 0; } }; const q = rollQ; rollQ = (k, b = 0) => q(k, b + scare8); }
