'use strict';
// ───────── 1.9 사람: 관절이 있는 몸, 여덟 박자 걸음, 도구를 쥔 동작, 열 가지 종족 ─────────
const deepC = c => mix(c, '#2a1240', .62) + 'fe'; // 윤곽선 색. 매끈한 그림에서는 그리지 않는다
/** 어두운 테를 두른 통 */
const limb = (g, p, r, c, tex) => TB(g, p, r, c, tex);
const ball = (g, x, y, a, b, c, tex) => B(g, x, y, a, b, c, tex);
/** 머리 다발 하나. 끝으로 갈수록 가늘다 */
const lock = (g, p, w, c, line = 1) => { const f = t => w * (1 - t * .82) + .15; if (line) TB(g, p, t => f(t) + .4, deepC(c), () => deepC(c)); return TB(g, p, f, c, (t, q, x, y) => (Math.abs(t - .3) < .09 && q < .5 && q > -.7 ? lite(c, .32) : hash(x * 2, 7) > .82 ? dark(c, .12) : 0)); };

const TOOL12 = { // 손잡이가 (0,0)에서 (0,-L)로 뻗는다. put(u, v): 도구 좌표를 그림 좌표로
  hoe: [19, (L, h) => h([[-6.5, -L + 2.2], [-6, -L - .8], [1.4, -L - 1.4], [1.4, -L + .6], [-3.6, -L + .6]], 1)], axe: [17, (L, h) => h([[-1, -L + 4.8], [-6.4, -L + 6.2], [-7.4, -L + 2], [-6, -L - 1.8], [-1, -L]], 1)],
  pick: [17, (L, h) => { h([[-8.6, -L + 4], [-4.6, -L - .4], [0, -L - 1.6], [4.6, -L - .4], [8.2, -L + 4], [4, -L + 1.6], [0, -L + 1.2], [-4, -L + 1.6]], 1); }], shovel: [17, (L, h) => h([[-2.8, -L + 1], [-2.8, -L - 5], [0, -L - 8], [2.8, -L - 5], [2.8, -L + 1]], 1)],
  build: [13, (L, h) => h([[-4.6, -L + 2.6], [-4.6, -L - 1.8], [3.4, -L - 1.8], [3.4, -L + 2.6]], 1)], rod: [30, () => 0], net: [17, 'net'], sword: [0, 'sword'],
};
function drawTool12(g, id, x, y, a, col) {
  const d = TOOL12[id]; if (!d) return; const s = Math.sin(a), c = Math.cos(a), at = (u, v) => [x + u * c - v * s, y + u * s + v * c], L = d[0];
  if (id === 'sword') { const m = col || '#d4dcec'; g.poly([at(-1.7, -2), at(-1.9, -16), at(0, -20), at(1.9, -16), at(1.7, -2)], deepC(m)).poly([at(-1.1, -2), at(-1.2, -15.6), at(0, -18.8), at(0, -2)], lite(m, .5)).poly([at(0, -2), at(0, -18.8), at(1.2, -15.6), at(1.1, -2)], m); limb(g, [at(-3.4, -2), at(3.4, -2)], .8, '#e0b04c'); limb(g, [at(0, -1), at(0, 2.6)], .8, '#8a5638'); return; }
  const thin = id === 'rod'; limb(g, [at(0, thin ? 4 : 5), at(thin ? 1.6 : 0, -L * .5), at(thin ? -.4 : 0, -L)], thin ? t => .9 - t * .6 : .75, thin ? '#c48a4c' : '#a86c40');
  if (id === 'net') { const [u, v] = at(0, -L - 4.2); g.e(u, v, 5.2, 5.2, '#5a6c8c').e(u, v, 4.3, 4.3, '#eef8ff'); for (let i = -4; i <= 4; i += 1.5) for (let j = -4; j <= 4; j += .5) if (i * i + j * j < 17) g.q(u + i, v + j, '#b0cce0').q(u + j, v + i, '#b0cce0'); return; }
  const head = (p, k) => { const q = p.map(([u, v]) => at(u, v)), mx = q.reduce((n, p) => n + p[0], 0) / q.length, my = q.reduce((n, p) => n + p[1], 0) / q.length; g.poly(q.map(([u, v]) => [u + Math.sign(u - mx) * .5, v + Math.sign(v - my) * .5]), '#2c2848').poly(q, (X, Y) => ((X - mx) + (Y - my) * 1.3 < -1 ? '#f2f6ff' : (X - mx) + (Y - my) * 1.3 > 2.4 ? '#8088a8' : '#c0c8dc')); }; typeof d[1] === 'function' && d[1](L, head);
}

// ── 종족: 귀, 뿔, 꼬리 ──
const SP12 = {
  cat: { ears(g, x, y, k, b) { for (const [s, t] of [[-1, 0], [1, 1]]) { const c = k.hc; g.poly([[x + s * 6.6, y - 1.6], [x + s * 6.2, y - 9.4], [x + s * 1.4, y - 5]], deepC(c)).poly([[x + s * 6, y - 2], [x + s * 5.8, y - 8.3], [x + s * 2, y - 4.8]], t ? c : lite(c, .14)); if (!b) g.poly([[x + s * 5.2, y - 3.4], [x + s * 5.3, y - 6.9], [x + s * 3.1, y - 4.9]], '#ffb0bc'); } }, tail: [1.15, .9, (w, s) => [[0, 0], [-4 * s, 1.5], [-7.6 * s, -2], [(-7 + w) * s, -8]]], face: 'whisk' },
  rabbit: { ears(g, x, y, k, b, w) { for (const [s, t] of [[-1, 0], [1, 1]]) { const c = k.hc, tip = [x + s * (4.4 + (t ? w * .6 : 0)) + (t ? 1.6 : -w * .4), y - 15.5 + (t ? 1.4 : 0)]; limb(g, [[x + s * 2.6, y - 4], [x + s * 3.4, y - 10], tip], q => 1.5 + Math.sin(q * 3) * .6, c); if (!b) TB(g, [[x + s * 2.7, y - 5.6], [x + s * 3.5, y - 10], [tip[0], tip[1] + 1]], .75, '#ffb8c4'); } }, tail: 'puff' },
  fox: { ears(g, x, y, k, b) { for (const s of [-1, 1]) { const c = k.hc; g.poly([[x + s * 7.2, y - 1], [x + s * 7.2, y - 11], [x + s * 1, y - 4.8]], deepC(c)).poly([[x + s * 6.6, y - 1.6], [x + s * 6.7, y - 9.8], [x + s * 1.8, y - 4.8]], c).poly([[x + s * 6.9, y - 7.6], [x + s * 6.9, y - 10.2], [x + s * 5, y - 7.9]], '#40283c'); if (!b) g.poly([[x + s * 5.8, y - 3], [x + s * 5.9, y - 7.2], [x + s * 3, y - 4.6]], '#fff0dc'); } }, tail: 'bushy' },
  bear: { ears(g, x, y, k, b) { for (const s of [-1, 1]) { ball(g, x + s * 5, y - 5, 2.5, 2.4, k.hc); if (!b) B(g, x + s * 5, y - 4.8, 1.3, 1.3, mix(k.hc, '#ffd8b8', .5)); } }, tail: 'nub' },
  deer: { ears(g, x, y, k, b) { for (const s of [-1, 1]) { const H = '#a87848'; limb(g, [[x + s * 2.6, y - 5], [x + s * 4.6, y - 9], [x + s * 3.8, y - 13.4]], .6, H); limb(g, [[x + s * 4.2, y - 8.6], [x + s * 6.8, y - 10], [x + s * 7.4, y - 12.4]], .5, H); L8(g, x + s * 5.4, y - 1.6, x + s * 11, y - 4.2, 2, deepC(k.hc)); L8(g, x + s * 5.6, y - 1.8, x + s * 10.4, y - 3.9, 1.5, k.hc); if (!b) L8(g, x + s * 6.6, y - 2.1, x + s * 9.6, y - 3.5, .8, '#ffd8c8'); } }, tail: 'nub', face: 'spots' },
  otter: { ears(g, x, y, k, b) { for (const s of [-1, 1]) ball(g, x + s * 6, y - 3.2, 1.5, 1.5, k.hc); }, tail: [1.9, .5, (w, s) => [[0, 0], [-4 * s, 3.4], [-8.6 * s, 4 + w * .4], [-12 * s, 2.4 + w]]], face: 'whisk' },
  elf: { side: 1 },
  dokk: { ears(g, x, y, k, b) { const H = '#f4d88c'; for (const s of [-1, 1]) { limb(g, [[x + s * 3, y - 4.8], [x + s * 4.2, y - 8], [x + s * 3.4, y - 11.4]], t => 1.6 * (1 - t * .8), H, t => ((t * 5 | 0) % 2 ? dark(H, .16) : 0)); } }, side: 1, face: 'fang' },
  dragon: { ears(g, x, y, k, b) { const H = '#f0e4d0'; for (const s of [-1, 1]) { limb(g, [[x + s * 3.4, y - 4], [x + s * 6.6, y - 6.4], [x + s * 8, y - 10.6]], t => 1.5 * (1 - t * .75), H); L8(g, x + s * 5.6, y + .6, x + s * 10, y - 2.4, 1.7, '#58b8a0', { v: 3 }); } }, tail: [1.9, .25, (w, s) => [[0, 0], [-4.4 * s, 3.6], [-9 * s, 2], [(-10.4 + w * .6) * s, -3]], '#48a890'], face: 'scale' },
};
function tail12(g, sp, x, y, k, w, s) {
  const t = sp.tail, c = k.hc; if (!t) return; if (t === 'puff') return void ball(g, x - 2.6 * s, y + .4, 2.5, 2.3, '#fff4ec'); if (t === 'nub') return void ball(g, x - 2.4 * s, y - .6, 1.6, 1.4, c);
  if (t === 'bushy') { const p = [[x, y], [x - 5 * s, y + 3], [x - 10 * s, y - 1], [x - (9 - w) * s, y - 10]]; limb(g, p, q => 1 + Math.sin(Math.min(1, q * 1.08) * 2.9) * 3.1, c, (q, u, X, Y) => (q > .78 ? '#fff4e4' : hash(X * 2, Y) > .8 ? dark(c, .1) : 0)); return; }
  const [r0, r1, f, tc] = t; limb(g, f(w, s).map(([a, b]) => [x + a, y + b]), q => r0 + (r1 - r0) * q, tc || c, sp === SP12.cat ? q => (q > .8 ? '#fff4ec' : 0) : 0);
}

// ── 몸 ──
const BX12 = { w: 44, h: 52, ax: 22, ay: 46 }, BIG12 = { w: 84, h: 74, ax: 40, ay: 60 };
/** o: ph 걸음 자리, amp 보폭, bob, lean, hands [[x,y],[x,y]], eye, mouth, sway, wag, sit, tool, ang, hy 머리 높이 */
function body12(g, k, back, o, X, Y) {
  const sp = SP12[k.sp] || null, top = k.top || '', bot = top === 'over' ? '' : k.bot || '', acc = k.acc || '', hair = k.hair | 0, H = k.hc, S0 = k.shirt, P0 = k.pants, gown = top === 'dress' || top === 'hanbok', skirt = gown || bot === 'skirt', skC = top === 'dress' ? S0 : P0, shoe = top === 'hanbok' ? '#f0e8dc' : ['#7a4a3c', '#4c4468', '#a85040'][(k.hc.charCodeAt(1) + P0.charCodeAt(2)) % 3], sw = o.sway || 0, lean = o.lean || 0, bob = o.bob || 0, sit = o.sit, dir = back ? -1 : 1;
  const hipY = Y - 11.2 + bob + (sit ? 4.4 : 0), shY = hipY - 7.6 + (o.br || 0), cx = X, sx = X + lean, hx = X + lean * 1.5 + (back ? .1 : .7), hy = shY - 7 + (o.nod || 0);
  // 꼬리(앞모습에서는 몸 뒤)
  if (sp && !back) tail12(g, sp, cx - 1.6, hipY + .6, k, o.wag || 0, 1);
  if (acc === 'cape') { const c = '#c83c58'; const f = back ? 0 : 1; if (f) g.poly([[sx - 4.6, shY], [sx + 2, shY], [cx + 1 - sw, Y - 3.4 + bob], [cx - 8.4 - sw * 1.4, Y - 4 + bob]], deepC(c)).poly([[sx - 4, shY + .4], [sx + 2, shY], [cx + 1 - sw, Y - 4 + bob], [cx - 7.6 - sw * 1.4, Y - 4.6 + bob]], dark(c, .2)); }
  if (acc === 'pack' && !back) { ball(g, sx - 4.4, shY + 3.6, 3, 4, '#a86840'); B(g, sx - 4.6, shY + 1.4, 2.6, 1.5, '#c98850'); }
  // 머리 뒤쪽 머리카락
  const long = hair === 2, tipY = shY + 7.4;
  if (!back) { if (long) for (const [a, w] of [[-5, 2.2], [-2.4, 2.6], [1, 2.6], [4, 2.2]]) lock(g, [[hx + a, hy], [hx + a * 1.08, hy + 7], [hx + a - sw * 1.2, tipY + (a ? 0 : 1)]], w, dark(H, .12)); if (hair === 6) { const q = [[hx - 4.6, hy - 3.4], [hx - 10, hy - 2], [hx - 9.6 - sw * 1.4, hy + 7]]; limb(g, q, t => 1.2 + Math.sin(t * 2.6) * 1.9, H, (t, u, x) => (hash(x * 2, 3) > .76 ? dark(H, .14) : 0)); } if (hair === 1) for (const a of [-4.6, -1.4, 2, 4.4]) lock(g, [[hx + a, hy], [hx + a * 1.1, hy + 4], [hx + a * .96 - sw * .6, hy + 8]], 2.4, dark(H, .14)); }
  if (hair === 3) { ball(g, hx - (back ? 0 : 1.2), hy - 7.4, 3.3, 3, H, (u, v) => (Math.abs(u + v * .6) < .14 ? dark(H, .2) : 0)); }
  // 다리
  const legC = skirt || bot === 'short' ? k.sc : P0, wide = bot === 'wide', legR = t => (wide ? 1.9 + t * .9 : 1.95 - t * .35);
  const leg = (s, ph, far) => { const h = [cx + s * 2, hipY + .4]; if (sit) { const kx = h[0] + 4.4 * 1, ky = hipY + 1.8 + s * .3, f = [kx + .6, Y - .8 + (s > 0 ? .5 : 0)]; if (back) { limb(g, [h, [h[0] + 2.4, hipY + .8]], 1.9, far ? dark(legC, .1) : legC); return; } limb(g, [h, [kx, ky], f], legR, far ? dark(legC, .12) : legC); if (bot === 'short') TB(g, [h, [kx - .6, ky]], 2.15, P0); ball(g, f[0] + .9, f[1] + .3, 2.1, 1.25, shoe); return; }
    const st = Math.sin(ph) * (o.amp || 0), up = Math.max(0, Math.cos(ph)) * (o.amp || 0) * (o.run ? .85 : .55), f = [h[0] + st, Y - 1.7 - up + st * .28 * dir], kn = [(h[0] + f[0]) / 2 + .5 + up * .55, (h[1] + f[1]) / 2 - up * .35], c = far ? dark(legC, .13) : legC;
    limb(g, [h, kn, [f[0], f[1] - .4]], legR, c); if (bot === 'short' || (skirt && 0)) TB(g, [h, [(h[0] + kn[0]) / 2, (h[1] + kn[1]) / 2 + .3]], 2.35, far ? dark(P0, .13) : P0); const tip = back ? -.4 : .9, lift = up * .5; ball(g, f[0] + tip, f[1] + .6, 2.15, 1.35, far ? dark(shoe, .12) : shoe); if (!back) TB(g, [[f[0] - .6 + tip, f[1] + 1.5], [f[0] + tip + 1.9, f[1] + 1.4 - lift * .2]], .38, '#f0e4d4'); };
  const ph = o.ph || 0; leg(1, ph + Math.PI, true); leg(-1, ph, false);
  // 팔 자리
  const aS = o.amp ? Math.sin(ph) * (o.run ? 3.4 : 2.3) * Math.min(1, o.amp / 3) : 0, HN = o.hands || [[sx - 4.9 - aS * .9, shY + 7.3 - Math.abs(aS) * .55 + (o.run ? -1.4 : 0)], [sx + 4.9 + aS * .9, shY + 7.1 - Math.abs(aS) * .55 + (o.run ? -1.4 : 0)]], short = top === 'tee' || top === 'dress' || top === 'over', slv = top === 'hanbok' ? 2.1 : top === 'coat' ? 1.85 : top === 'hood' ? 1.75 : 1.5;
  const arm = (s, [x, y], far) => { const a = [sx + s * 3.9, shY + 1], d = Math.hypot(x - a[0], y - a[1]), b = Math.max(0, 7.6 - d) * .55, el = [(a[0] + x) / 2 + s * (.5 + b * .7), (a[1] + y) / 2 + b * .5], c = far ? dark(S0, .15) : S0, sk = far ? dark(k.sc, .07) : k.sc; limb(g, [a, el, [x, y]], short ? 1.15 : slv, short ? sk : c); if (short) TB(g, [a, [(a[0] * 1.2 + el[0]) / 2.2, (a[1] * 1.2 + el[1]) / 2.2]], 1.85, top === 'over' ? lite(c, .1) : c); else if (top !== 'hanbok') TB(g, [[x + (el[0] - x) * .3, y + (el[1] - y) * .3], [x + (el[0] - x) * .12, y + (el[1] - y) * .12]], slv * .95, lite(c, .14)); ball(g, x, y, 1.35, 1.35, sk); };
  const tool = () => { if (o.can) { const [x, y] = HN[0], a = o.ang, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, y + u * s + v * c]; limb(g, [at(4, 2), at(8.5, -1), at(10, -2.6)], .8, '#7ca0b8'); const [q, r] = at(1.4, 3.6); ball(g, q, r, 3.7, 3.3, '#8cb4cc', (u, v) => (Math.abs(v - .1) < .12 ? '#5c86a4' : 0)); ball(g, ...at(10.4, -2.8), 1.4, 1.4, '#a4c8dc'); limb(g, [at(-1.6, 1), at(.6, -2.2), at(3.8, .6)], .5, '#5c86a4'); } else if (o.tool) { const [x, y] = HN[0], [u, v] = HN[1], m = o.two ? [(x + u) / 2, (y + v) / 2] : HN[o.hand || 0]; drawTool12(g, o.tool, m[0], m[1], o.ang, o.tc); } };
  if (o.tool && back || o.can && back) tool(); arm(back ? -1 : 1, HN[back ? 0 : 1], true);
  // 몸통
  const tr = top === 'hood' ? 4.7 : 4.2; limb(g, [[sx, shY + 2.4], [(sx + cx) / 2, (shY + hipY) / 2 + .4], [cx, hipY - (skirt ? .6 : 1.2)]], t => tr - Math.sin(t * 3.1) * .25, S0, (t, q, x, y) => (q > .1 && hash((y - x * .5) * 1.4 | 0, 5) > .8 && t > .5 ? dark(S0, .1) : 0));
  const clipT = (x, y) => (x - cx) ** 2 < 4.6 * 4.6; const at = (u, v) => [sx + (cx - sx) * (v / 9) + u, shY + v];
  if (!skirt && top !== 'coat') { TB(g, [[cx - 2.5, hipY], [cx + 2.5, hipY]], 2.1, P0); TB(g, [[cx - 1.9, hipY + 1.7], [cx + 1.9, hipY + 1.7]], 2, P0); g.r(cx - 4, hipY - 2, 8.4, 1, top === 'over' ? P0 : dark(P0, .3)); if (!back && top !== 'over') g.r(cx + .4, hipY - 2, 1.5, 1, '#f0c858'); }
  if (k.pat && PAT_RE.test(k.pat)) for (let b = 0; b < 6; b++) for (let a = 0; a < 10; a++) { const q = k.pat[(back ? 60 : 0) + b * 10 + a]; if (q !== '.') { const [x, y] = at((a - 5) * .82 + .1, b * 1.1 + .6), c = PAL7[parseInt(q, 16)]; if (g.a(x + .3, y + .3)) g.r(x, y, .85, 1.1, a > 6 ? dark(c, .18) : a < 2 ? lite(c, .06) : c); } }
  if (top === 'over') { const c = P0; g.poly([at(-2.8, 3), at(3, 3), at(3.9, 8), at(-3.9, 8)], c).poly([at(1.6, 3), at(3, 3), at(3.9, 8), at(2, 8)], dark(c, .15)); for (const s of [-2.3, 2.1]) TB(g, [at(s * 1.25, -.4), at(s, 3.4)], .6, lite(c, .1)); if (!back) { g.r(at(-2.6, 3)[0], shY + 3, 1, 1, '#ffd45e').r(at(2, 3)[0], shY + 3, 1, 1, '#ffd45e').r(at(-1.2, 4.4)[0], shY + 4.6, 2.8, 2, dark(c, .22)).r(at(-1.2, 4.4)[0], shY + 4.6, 2.8, .5, lite(c, .2)); } }
  if (skirt) { const h = top === 'hanbok' ? Y - 2.6 + bob : Y - 5 + bob + (sit ? 1 : 0), w = top === 'hanbok' ? 7.4 : 6.4, t = top === 'hanbok' ? shY + 4 : gown ? hipY - 2.6 : hipY - 1.8, st = -sw * .7, wv = o.amp ? Math.sin(ph) * .8 : 0; g.poly([[cx - 4.2, t - .4], [cx + 4.4, t - .4], [cx + w + .6 + st + wv, h + .2], [cx + st, h + 1.5], [cx - w - .6 + st + wv, h + .2]], deepC(skC)); g.poly([[cx - 3.8, t], [cx + 4, t], [cx + w + st + wv, h - .2], [cx + st, h + .9], [cx - w + st + wv, h - .2]], (x, y) => { const v = (y - t) / (h - t), u = (x - cx - (st + wv) * v) / (3.9 + (w - 3.9) * v), f = Math.sin(u * 7.5 + 1) * .5 + .5, r = ramp(skC); return v > .86 && v < .93 ? lite(skC, .35) : u > .62 ? r[1] : f > .78 && u < .5 ? r[4] : f < .2 || u > .3 ? r[2] : r[3]; }); }
  if (top === 'hanbok') { g.poly([at(-4.2, 3.6), at(4.4, 3.6), at(4.4, 4.8), at(-4.2, 4.8)], dark(S0, .18)); if (!back) { TB(g, [at(-2.4, -.4), at(.6, 3.4)], .55, '#ffffff'); TB(g, [at(3, -.4), at(.6, 3.4)], .55, '#ffffff'); TB(g, [at(.6, 3.2), at(.2, 7), at(1, 10.4)], .6, '#e0402f'); TB(g, [at(.8, 3.2), at(2.2, 6), at(2.4, 8.6)], .55, '#c03028'); } }
  if (top === 'coat') { const c = S0, h = hipY + 3.6, st = -sw * .5; g.poly([[cx - 4.6, hipY - 4], [cx + 4.8, hipY - 4], [cx + 5.8 + st, h], [cx - 5.6 + st, h]], deepC(c)).poly([[cx - 4.1, hipY - 4], [cx + 4.3, hipY - 4], [cx + 5.2 + st, h - .5], [cx - 5 + st, h - .5]], (x) => (x > cx + 2.8 ? dark(c, .22) : x < cx - 3 ? lite(c, .1) : c)); if (!back) { g.poly([at(-.8, -.2), at(2.4, -.2), [cx + 2, h - .5], [cx - .6, h - .5]], '#f2e8d8').r(cx - .1, hipY - 2, 1.5, 1, '#8a5638'); TB(g, [at(-1.4, -.2), at(-1.2, 4)], .7, lite(c, .26)); TB(g, [at(3, -.2), at(2.8, 4)], .7, lite(c, .1)); for (const v of [5.4, 7.4]) g.r(at(-2, 0)[0], shY + v, 1, 1, '#ffd45e'); } else g.r(cx, hipY - 1, .5, 4, dark(c, .35)); }
  if (top === 'vest') { const c = dark(S0, .42); if (back) TB(g, [at(0, 2), at(0, 6.4)], 3.9, c); else { g.poly([at(-4, .4), at(-1.4, 0), at(-.6, 4), at(-1, 8), at(-4, 8)], c).poly([at(3, 0), at(4.4, .6), at(4.2, 8), at(2, 8), at(1.9, 4)], dark(c, .15)); for (const v of [3, 5]) g.r(at(-1.7, 0)[0], shY + v, .6, .8, '#ffd45e'); } }
  if (top === 'hood') { if (back) ball(g, sx, shY + 1.4, 4, 2.9, dark(S0, .06)); else { limb(g, [at(-3.8, -.2), at(.4, 1.4), at(4.2, -.2)], 1.2, dark(S0, .07)); TB(g, [at(-.8, 1.6), at(-1, 4.4)], .32, '#ffffff'); TB(g, [at(2, 1.6), at(2.1, 4)], .32, '#ffffff'); g.poly([at(-2.2, 6.2), at(2.8, 6.2), at(3.6, 8.4), at(-3, 8.4)], dark(S0, .13)); } }
  if (!back && !k.pat && (top === '' || top === 'tee' || top === 'dress')) TB(g, [at(-1.5, -.1), at(.5, 1), at(2.5, -.1)], .5, lite(S0, .48));
  if (acc === 'pack') { if (back) { ball(g, sx, shY + 4, 4.1, 4.7, '#a86840'); TB(g, [[sx - 3, shY + 1.4], [sx + 3, shY + 1.4]], 1.5, '#c98850'); ball(g, sx, shY + 6, 2.3, 1.7, '#8f5a35'); g.r(sx - .5, shY + 2.4, 1, 1.5, '#ffd45e'); } else for (const s of [-3, 3]) TB(g, [at(s, -.2), at(s * 1.1, 6)], .6, '#8f5a35'); }
  if (acc === 'cape') { const c = '#c83c58'; if (back) { g.poly([[sx - 4.8, shY - .2], [sx + 4.8, shY - .2], [cx + 7 - sw, Y - 3 + bob], [cx - sw, Y - 2 + bob], [cx - 7.4 - sw, Y - 3 + bob]], deepC(c)).poly([[sx - 4.3, shY], [sx + 4.3, shY], [cx + 6.4 - sw, Y - 3.6 + bob], [cx - sw, Y - 2.6 + bob], [cx - 6.8 - sw, Y - 3.6 + bob]], x => { const f = Math.sin((x - cx) * 1.15); return f > .6 ? lite(c, .16) : f < -.5 ? dark(c, .2) : c; }); } else { limb(g, [at(-4, .2), at(.4, 1.6), at(4, .2)], .9, c); B(g, ...at(.4, 1.8), 1, 1, '#ffd45e'); } }
  if (sp && back) tail12(g, sp, cx, hipY + .2, k, o.wag || 0, 1);
  if ((o.tool || o.can) && !back && o.two) tool(); arm(back ? 1 : -1, HN[back ? 1 : 0], false); if (o.two && !back && o.tool) ball(g, HN[1][0], HN[1][1], 1.3, 1.3, k.sc); if ((o.tool || o.can) && !back && !o.two) { tool(); ball(g, HN[o.hand || 0][0], HN[o.hand || 0][1], 1.35, 1.35, k.sc); }
  // 목과 얼굴
  TB(g, [[sx + .2, shY + .4], [hx, hy + 4]], 1.7, dark(k.sc, .12)); head12(g, k, back, o, hx, hy, sp, sw, H, hair, long);
  if (acc === 'scarf') { const c = '#e0402f'; limb(g, [[hx - 4.2, hy + 5.4], [hx, hy + 6.9], [hx + 4, hy + 5.4]], 1.35, c, t => ((t * 9 | 0) % 3 === 0 ? '#fff0d8' : 0)); limb(g, [[hx + (back ? -2 : 2.6), hy + 6.4], [hx + (back ? -3 : 3.4) - sw * .8, hy + 11.6]], t => 1 + t * .4, c, t => (t > .8 ? '#fff0d8' : 0)); }
}
function head12(g, k, back, o, x, y, sp, sw, H, hair, long) {
  const sk = k.sc, curly = hair === 4, messy = hair === 7;
  if (hair === 5) for (const s of [-1, 1]) { const p = [[x + s * 5.8, y + 2], [x + s * 8.4, y + 5], [x + s * 7 - sw * 1.3, y + 11.6]]; limb(g, p, t => 1 + Math.sin(t * 2.7) * 1.5, H, t => ((t * 8 | 0) % 2 ? dark(H, .12) : 0)); B(g, x + s * 6.1, y + 2.4, 1.3, 1.2, '#ffcf4d'); }
  ball(g, x, y, 6.15, 5.9, sk); if (!back) B(g, x + .7, y + 2.1, 4.9, 4.1, sk);
  if (sp?.side) for (const s of back ? [-1, 1] : [-1, 1]) { const far = s > 0 && !back; L8(g, x + s * 5.2, y + 1.6, x + s * (far ? 9 : 11), y - 2.2, 2.1, deepC(sk)); L8(g, x + s * 5.2, y + 1.6, x + s * (far ? 8.5 : 10.3), y - 1.9, 1.6, sk, { rib: mix(sk, '#e07070', .4) }); } else if (!sp && !back && !long && hair !== 1) ball(g, x - 5.3, y + 1.4, 1.1, 1.5, dark(sk, .05));
  const sh = (u, v, X) => (Math.abs(v + .5 - u * .12) < .1 && hash(X * 2 | 0, 3) > .3 ? lite(H, .36) : hash(X * 2 | 0, 11) > .74 ? dark(H, .12) : 0);
  if (back) {
    ball(g, x, y - .5, 6.9, 6.7, H, sh); if (long) for (const [a, w] of [[-5, 2.1], [5, 2.1], [-2.6, 2.6], [2.8, 2.6], [0, 2.8]]) lock(g, [[x + a * .9, y - 1], [x + a * 1.15, y + 7], [x + a - sw * 1.3, y + 15]], w, H, 1); if (hair === 1) for (const a of [-5.2, 5.2, -2.8, 2.8, 0]) lock(g, [[x + a * .9, y], [x + a * 1.1, y + 5], [x + a * .95 - sw * .7, y + 9]], 2.3, H);
    if (hair === 0 || hair === 3 || messy) for (const a of [-3.4, 3.2, -1.2, 1.2]) lock(g, [[x + a, y + 3], [x + a * .9, y + 6], [x + a * .7, y + 7.8]], 1.5, H, 0); if (hair === 3) ball(g, x, y - 6.6, 3.4, 3.1, H, (u, v) => (Math.abs(u + v * .6) < .14 ? dark(H, .2) : 0)); if (hair === 6) { B(g, x, y - 2.6, 1.8, 1.4, '#e8584c'); limb(g, [[x, y - 2], [x - sw * .4, y + 5], [x - sw * 1.8, y + 13]], t => 1.2 + Math.sin(t * 2.6) * 2, H, (t, u, X) => (hash(X * 2 | 0, 3) > .7 ? dark(H, .14) : 0)); } if (hair === 5) TB(g, [[x, y - 6], [x, y + 5]], .3, dark(H, .3));
    if (curly) for (const [a, b] of [[-6, -2], [6, -2], [-5.4, 2.6], [5.4, 2.6], [-3, -6], [3, -6], [-2.4, 5.4], [2.6, 5.4], [0, -2], [0, 2.4]]) ball(g, x + a, y + b, 2.9, 2.7, H, (u, v) => (Math.abs(u * u + v * v - .4) < .13 ? dark(H, .14) : 0)); if (messy) for (const [a, b, c, d] of [[-5, -3, -9, -5], [5, -3, 9, -6], [-2, -6, -4, -10.5], [2, -6, 3.6, -10.8], [-5, 2, -8.6, 3.4], [5, 2, 8.4, 3]]) lock(g, [[x + a, y + b], [x + c, y + d]], 2, H);
  } else {
    // 눈, 입, 볼
    const e = o.eye || '', ex = [x - 1.5, x + 3.5], ey = y + .4, iris = { cat: '#3c9c54', fox: '#b86c20', dragon: '#2c8c9c', dokk: '#a83c50', elf: '#3c8c6c' }[k.sp] || (lum3(H) > 150 ? '#4878a8' : '#5c3830');
    ex.forEach((X, i) => { const w = i ? 1.5 : 2; if (e === 'shut') { g.r(X - w / 2, ey + .6, w, .5, '#3a2238').r(X - w / 2 - .5, ey + .1, .5, .5, '#3a2238'); return; } if (e === 'joy') { g.r(X - 1, ey + .5, .5, 1, '#3a2238').r(X - .5, ey, 1, .5, '#3a2238').r(X + .5, ey + .5, .5, 1, '#3a2238'); return; }
      g.r(X - w / 2, ey - 1.5, w, 3.5, '#fffdf8').r(X - w / 2 + .5, ey - 1.5, w - .5, 3.5, iris).r(X - w / 2 + .5, ey - 1, w - .5, 1.5, '#2c1a34').r(X - w / 2 + .5, ey + 1.5, w - 1, .5, lite(iris, .45)).r(X - w / 2 - .5, ey - 2, w + (i ? .5 : 1), .5, '#2c1a34').r(X - w / 2 - .5, ey - 1.5, .5, .5, '#2c1a34').r(X - w / 2 + .5, ey - 1, .5, 1, '#ffffff'); if (e === 'hard') g.l(X - 1.2, ey - 3.4 + (i ? .6 : 0), X + .8, ey - 3.4 + (i ? 0 : .6), dark(H, .3), .5); });
    const bl = mix(sk, '#f0606c', .42); g.e(x - 3.4, y + 2.6, 1.3, .7, bl).e(x + 4.7, y + 2.5, .9, .6, bl).r(x + 1.4, y + 1.6, .5, .5, dark(sk, .22)); const m = o.mouth || ''; if (m === 'open') g.e(x + 1.2, y + 3.7, 1.3, 1, '#8c2c40').r(x + .4, y + 4, 1.5, .5, '#ff8c90'); else if (m === 'o') g.e(x + 1.2, y + 3.7, .7, .7, '#8c2c40'); else g.r(x + .5, y + 3.5, 1.5, .5, '#a04848').r(x, y + 3, .5, .5, '#b86860').r(x + 2, y + 3, .5, .5, '#b86860');
    const F = sp?.face; if (F === 'whisk') { for (const [a, s] of [[-4.2, -1], [5, 1]]) for (const d of [0, 1.2]) g.l(x + a, y + 2.4 + d, x + a + s * 2.6, y + 2 + d * 1.5, '#fffaf0', .5); g.r(x + 1, y + 1.6, 1, .5, '#e07080'); } if (F === 'fang') g.r(x, y + 4, .5, 1, '#fff').r(x + 2, y + 4, .5, 1, '#fff'); if (F === 'spots') for (const [a, b] of [[-3.8, 1.2], [-2.8, 3.4], [4.8, 1], [4.4, 3.4]]) g.r(x + a, y + b, .5, .5, '#fff6e0'); if (F === 'scale') for (const [a, b] of [[-4.4, 1.4], [-3.6, 2], [-4.2, 2.8], [4.9, 1.6], [4.6, 2.6]]) g.r(x + a, y + b, 1, .5, '#58b8a0');
    // 앞머리
    B(g, x, y - .6, 6.9, 6.7, H, (u, v, X, Y) => { const lim = hair === 3 || hair === 6 ? -.46 - u * .1 : -.3; return v < lim || (u < -.72 && v < .32) || (u > .88 && v < .12) ? sh(u, v, X) : null; }); g.l(x - 6.6, y - 2, x - 6.9, y + 1, deepC(H), .5); TB(g, [[x - 6, y - 4], [x - 2, y - 7.1], [x + 3, y - 6.9], [x + 6.2, y - 4]], .5, H);
    const top = [x + 1.6, y - 6.4], F0 = { 0: [[-5.6, -.4], [-3.4, -1.9], [-.8, -2.2], [2.4, -2.6], [5.4, -1.8]], 1: [[-4.8, -1.2], [-2.4, -1.5], [0, -1.6], [2.4, -1.6], [4.8, -1.3]], 2: [[-5.2, .2], [-3, -1.9], [3.6, -2], [5.6, -.4]], 5: [[-4.6, -1.4], [-1.6, -2], [2, -2.1], [5, -1.5]], 7: [[-5.6, 0], [-3.4, -1], [-1, -2.2], [1.6, -.9], [4, -2], [5.8, -.6]] }[hair]; if (F0) for (const [i, [a, b]] of F0.entries()) lock(g, [[top[0] + a * .25, top[1] + .4], [x + a * .86, y - 4.6], [x + a - sw * .15, y + b]], 1.9, H, i % 2); if (hair === 3 || hair === 6) { lock(g, [[x + 2, y - 6], [x - 3, y - 5.4], [x - 5.6, y - .2]], 1.8, H, 0); lock(g, [[x + 1, y - 6], [x + 4.6, y - 5], [x + 6, y - .8]], 1.5, H, 0); }
    if (long || hair === 1) { const e1 = long ? shLen(y) : y + 6.6; lock(g, [[x - 5.4, y - 3], [x - 6.8, y + 2], [x - 5.9 - sw * .7, e1]], 1.9, H); lock(g, [[x + 5.4, y - 3], [x + 6.9, y + 2], [x + 6 - sw * .5, e1 - 1]], 1.4, H); }
    if (curly) for (const [a, b] of [[-6.4, 2.6], [-6.8, -1.2], [6.6, .4], [-5, -4.6], [5.6, -3.4], [-1.8, -6.4], [2.2, -6.2], [-3, -3.4], [.6, -3.8], [3.8, -3.4]]) ball(g, x + a, y + b, 2.3, 2.1, H, (u, v) => (Math.abs(u * u + v * v - .4) < .13 ? dark(H, .14) : 0));
    if (messy) for (const [a, b, c, d] of [[-4, -4, -8.6, -6.6], [-1, -5.6, -3, -10.4], [2, -5.6, 2.6, -10.8], [5, -4, 8.8, -7]]) lock(g, [[x + a, y + b], [x + c, y + d]], 2, H);
    if (k.acc === 'glass') { for (const X of ex) { g.r(X - 2, ey - 2.5, 3.5, .5, '#34406c').r(X - 2, ey + 2, 3.5, .5, '#34406c').r(X - 2.5, ey - 2, .5, 4, '#34406c').r(X + 1.5, ey - 2, .5, 4, '#34406c'); } g.r(x - 6, ey - .5, 2, .5, '#34406c'); } if (k.acc === 'sun') { for (const X of ex) { g.e(X - .2, ey - .1, 2.3, 2.1, '#1d1430').r(X - 1.4, ey - 1.2, 1.5, .5, '#9a88d8').r(X - 1.4, ey - .7, .5, .5, '#9a88d8'); } g.r(x - 6, ey - 1, 3, .5, '#1d1430').r(x + .4, ey - 1, 1.5, .5, '#1d1430'); }
    if (k.acc === 'pin') { HEAD.daisy ? HEAD.daisy(g, x - 5, y - 3.6, 2.4, '#ff8fbe', '#ffe070') : B(g, x - 5, y - 3.6, 2, 2, '#ff8fbe'); }
  }
  const hatted = k.hat && !['band', 'flower', 'ribbon', 'cat', 'crown'].includes(k.hat); if (sp?.ears && !(hatted && ['bear', 'otter'].includes(k.sp))) { const up = () => sp.ears(g, x, y - .4 - (hatted ? 2 : 0), k, back, o.wag || 0); if (hatted) { hat12(g, k.hat, back, x, y, sw); up(); } else { up(); hat12(g, k.hat, back, x, y, sw); } } else hat12(g, k.hat, back, x, y, sw);
}
const shLen = y => y + 12.6;
function hat12(g, h, back, x, y, sw) {
  if (!h) return; const el = (a, b, rx, ry, c, t) => ball(g, x + a, y + b, rx, ry, c, t);
  if (h === 'straw') { const w = (u, v, X, Y) => ((X * 2 + Y * 2 | 0) % 3 === 0 ? '#cc9c40' : 0); el(0, -3.4, 11, 3.5, '#ecc860', w); g.e(x + .6, y - 2.4, 8, 1.9, '#a87830'); B(g, x, y - 4.2, 10.4, 2.6, '#ecc860', w); el(0, -6.8, 5.9, 4.3, '#f4d880', w); TB(g, [[x - 5.6, y - 5.2], [x, y - 3.9], [x + 5.6, y - 5.2]], 1, '#e0604a'); }
  else if (h === 'band') { TB(g, [[x - 6.6, y - 3], [x, y - 4.4], [x + 6.6, y - 3]], 1.1, '#f6f2ea'); if (!back) { TB(g, [[x - 6.4, y - 2.8], [x - 9 - sw, y - 1]], .9, '#f6f2ea'); TB(g, [[x - 6.4, y - 2.8], [x - 8.2 - sw, y + 1.4]], .8, '#dcd6e4'); } }
  else if (h === 'chef') { limb(g, [[x - 5, y - 5.4], [x + 5, y - 5.4]], 1.8, '#ffffff'); for (const [a, b, r] of [[-3.8, -9.4, 3.4], [3.8, -9.4, 3.4], [0, -11, 3.9]]) el(a, b, r, r * .9, '#ffffff'); TB(g, [[x - 4.6, y - 6.4], [x + 4.6, y - 6.4]], 1.6, '#f0eef8'); }
  else if (h === 'fur') { el(0, -5, 7.3, 5, '#b85048', (u, v, X) => (hash(X | 0, 1) > .8 ? dark('#b85048', .1) : 0)); el(0, -10.4, 2.1, 1.9, '#fff6ea'); limb(g, [[x - 6.4, y - 2.6], [x, y - 4], [x + 6.4, y - 2.6]], 1.8, '#fff2e0', (t, q, X, Y) => (hash(X * 2 | 0, Y * 2 | 0) > .7 ? '#e0ccb0' : 0)); if (!back) for (const s of [-1, 1]) limb(g, [[x + s * 6.6, y - 2], [x + s * 6.9, y + 3.6]], 1.5, '#f8ead4'); }
  else if (h === 'wrap') { el(0, -3.8, 7.5, 5.4, '#f8f0dc', (u, v) => (Math.abs((u * 2 + v * 3 + 9) % 1.4) < .18 ? '#d4c094' : 0)); if (back) limb(g, [[x, y], [x - sw, y + 9]], t => 4 - t, '#f0e4c8'); else { limb(g, [[x - 6.4, y - 1.4], [x - 7 - sw * .6, y + 8]], 1.4, '#e8d8b4'); B(g, x + 1, y - 4, 1.4, 1.4, '#3fa39a'); } }
  else if (h === 'flower') for (const [i, a] of [-6.2, -4, -1.6, .9, 3.4, 5.8].entries()) { L8(g, x + a, y - 3.6, x + a + (i % 2 ? 2 : -2), y - 5.8, 1.2, '#68b050'); const q = y - 4.2 - Math.sqrt(Math.max(0, 40 - a * a)) * .2; for (let n = 0; n < 5; n++) B(g, x + a + Math.cos(n * 1.257) * 1.15, q + Math.sin(n * 1.257) * 1, .95, .9, ['#ff80a8', '#fff4e0', '#ffc848'][i % 3]); g.r(x + a - .5, q - .5, 1, 1, '#e89020'); }
  else if (h === 'cap') { el(0, -4.2, 7.2, 5.2, '#3f86d8', (u, v) => (Math.abs(u - .15) < .05 ? '#2c64ac' : 0)); B(g, x, y - 9.2, .9, .7, '#2c64ac'); if (!back) { limb(g, [[x - 2, y - 2.4], [x + 5, y - 1.4], [x + 11, y - 1.8]], 1.3, '#2c64ac'); B(g, x + 1.8, y - 5.6, 1.9, 1.9, '#ffffff'); } else TB(g, [[x - 3, y], [x, y - .8], [x + 3, y]], .9, '#2c64ac'); }
  else if (h === 'beret') { el(-1.4, -6.6, 8.2, 3.6, '#b83c58'); TB(g, [[x - 1.6, y - 10], [x - 1, y - 11.6]], .6, '#8c2440'); TB(g, [[x - 6.4, y - 4], [x, y - 4.8], [x + 6.2, y - 4]], .8, '#8c2440'); }
  else if (h === 'cat') SP12.cat.ears(g, x, y - .4, { hc: '#4a3a55' }, back);
  else if (h === 'ribbon') { for (const s of [-1, 1]) { g.poly([[x, y - 7.4], [x + s * 7.4, y - 12], [x + s * 6.6, y - 4.6]], deepC('#ff6b8a')).poly([[x + s * .6, y - 7.4], [x + s * 6.7, y - 11], [x + s * 6, y - 5.3]], s < 0 ? '#ff8ca4' : '#f05c7c'); } el(0, -7.5, 1.8, 1.7, '#ffb4c4'); }
  else if (h === 'witch') { el(0, -3.6, 11, 2.8, '#4a3470'); limb(g, [[x, y - 5.4], [x + .6, y - 11], [x - 2.4 - sw * .5, y - 15.4]], t => 5.6 * (1 - t * .92), '#5c4490'); TB(g, [[x - 5, y - 5.6], [x, y - 4.4], [x + 5, y - 5.6]], 1, '#ffcf4d'); }
  else if (h === 'crown') { const C = '#ffcf4d'; g.poly([[x - 6, y - 3.6], [x - 7, y - 10.4], [x - 3.4, y - 7.4], [x, y - 11.8], [x + 3.4, y - 7.4], [x + 7, y - 10.4], [x + 6, y - 3.6]], deepC(C)).poly([[x - 5.4, y - 4.2], [x - 6.2, y - 9], [x - 3.4, y - 6.6], [x, y - 10.7], [x + 3.4, y - 6.6], [x + 6.2, y - 9], [x + 5.4, y - 4.2]], X => (X > x + 2.6 ? '#d99a24' : X < x - 2.6 ? '#fff0a0' : C)); B(g, x, y - 6.4, 1.3, 1.3, '#e0402f'); for (const s of [-1, 1]) B(g, x + s * 3.9, y - 5.8, .9, .9, '#3f86d8'); }
}

// ── 동작 ──
const ease12 = (a, b, t) => a + (b - a) * (t * t * (3 - 2 * t));
/** f: 'w0'~'w7' 걷기, 'r0'~'r7' 달리기, 'i0'~'i3' 숨쉬기, 'ib' 눈 감기, 's' 앉기, 'j0'~'j3' 만세, '도구:0'~'도구:5' */
function pose12(f, back) {
  const t = f[0], n = +f.slice(1) || 0, D = back ? -1 : 1; if (f.includes(':')) return act12(f, back);
  if (t === 'w' || t === 'r') { const p = n / 8 * 6.2832, run = t === 'r'; return { ph: p, run, amp: run ? 4.6 : 3.1, bob: (run ? -1.5 : -.8) * Math.abs(Math.cos(p)) + (run ? .9 : .5), lean: run ? 1.3 : .5, sway: (run ? 1.9 : .8) + Math.sin(p * 2 + 1) * (run ? .7 : .4), wag: Math.sin(p) * 2.4, nod: Math.abs(Math.sin(p)) * .4 }; }
  if (t === 'i') { const b = f === 'ib', q = b ? 0 : n; return { br: [0, -.5, -.5, 0][q], nod: [0, 0, .5, .5][q] * .6, eye: b ? 'shut' : '', wag: [0, 1, 0, -1][q] * 1.6, sway: [0, .2, .4, .2][q] }; }
  if (t === 's') return { sit: 1, eye: f === 'sb' ? 'shut' : '', wag: 1 }; if (t === 'j') { const u = [0, 1, 2, 1][n & 3]; return { joy: 1, eye: 'joy', mouth: 'open', amp: 1.6, ph: n * 1.57, sway: u * .4, wag: u * 2 - 2, arms: u }; } return {};
}
function act12(f, back) {
  const [tool, q] = f.split(':'), n = +q;
  if (['hoe', 'axe', 'pick', 'shovel', 'build'].includes(tool)) { // 들어 올렸다가 내려치고 되돌아온다
    const A = [-.5, -1.25, -1.5, .9, 1.75, 1.45][n], U = [-4, -9, -10, -3, 2.4, 1.4][n], X = [1.5, -1, -2, 5, 6.4, 5.6][n]; return { amp: n > 2 ? 3 : 1.6, ph: n > 2 ? 1.5 : 1.4, lean: [0, -1, -1.3, 1.4, 2.6, 2][n], bob: [0, -.4, -.6, .4, 1.5, 1][n], eye: n > 0 && n < 5 ? 'hard' : '', mouth: n > 1 && n < 5 ? 'o' : '', sway: [0, -.8, -1, 1.8, .6, .2][n], wag: n - 2, tool, two: 1, ang: A * (back ? .8 : 1), H2: [X, U] };
  }
  if (tool === 'can') return { can: 1, ang: [.05, .3, .55, .6, .55, .2][n], lean: [0, .6, 1, 1.2, 1, .4][n], bob: .3, ph: 1.4, amp: 1, H1: [5.4, [4, 2.4, 1.6, 1.4, 1.8, 3][n]], wag: 1 };
  if (tool === 'seed' || tool === 'hand') { const k = [.2, .7, 1, 1, .6, .2][n]; return { lean: k * 2.2, bob: k * 2.6, amp: 2.2 * k, ph: 1.4, nod: k, H1: [3.4 + k * 3, 3 + k * 5], eye: '', sway: -k * .6, wag: k * 2 }; }
  if (tool === 'net' || tool === 'sword') { const a = [-2.1, -1.5, .1, 1.3, 1.7, 1.2][n]; return { tool, ang: a, lean: [-1, -.6, 1.2, 2.2, 2, 1][n], bob: n > 1 ? .9 : 0, amp: n > 1 ? 3.4 : 1.5, ph: 1.5, H1: [[-5, -1.5], [-3, -3], [5, 0], [8, 3], [7.4, 4.4], [5, 4]][n], sway: [0, -.8, 1.8, 1.4, .5, .2][n], eye: 'hard', mouth: n > 1 && n < 5 ? 'o' : '', wag: n - 2 }; }
  if (tool === 'sling') return { lean: -.4, eye: 'hard', H1: [7.6, .5], H3: [[-2, .5], [-3.4, .6], [3, 1], [2, 3], [1, 5], [2, 6]][n], amp: 2, ph: 1.5, sl: 1 };
  if (tool === 'cast') return { tool: 'rod', ang: [-.4, -1.1, -1.4, .7, 1.15, 1][n], lean: [0, -.8, -1.2, 1.4, 1.6, .8][n], H1: [[3, 3], [0, -2], [-2, -3], [6, 0], [7.4, 3], [6, 4]][n], amp: 2, ph: 1.5, two: 0, sway: [0, -.8, -1, 1.5, .6, .2][n], wag: n - 2 };
  if (tool === 'fish') return { tool: 'rod', ang: .95 + [0, .03, 0, -.03][n & 3], lean: .4, br: [0, -.5, -.5, 0][n & 3], H1: [5.8, 4], H3: [3.6, 5.6], amp: 1.6, ph: 1.5, wag: [0, 1.4, 0, -1.4][n & 3] };
  if (tool === 'reel') return { tool: 'rod', ang: [.3, .15, .3, .45][n & 3], lean: -1.6, bob: 1, H1: [5, [1, .4, 1, 1.6][n & 3]], H3: [2.6, 4], eye: 'hard', mouth: 'o', amp: 3.2, ph: 1.5, sway: -.6, wag: [0, 2, 0, -2][n & 3] };
  if (tool === 'ride') { const p = n / 4 * 6.2832; return { ride: 1, ph: p, amp: 1.6, lean: 2.4, H1: [6.4, 4.4], H3: [7.6, 4], sway: 2, bob: -1.5, wag: Math.sin(p) }; }
  if (tool === 'wave') return { H1: [[-8, -4], [-9.4, -5.6], [-8, -6], [-6.6, -5.6]][n & 3], eye: n === 2 ? 'joy' : '', mouth: 'open', wag: [0, 2, 0, -2][n & 3] };
  return {};
}
const lookKey12 = k => `h${k.hair}${k.hc}${k.sc}${k.shirt}${k.pants}${k.hat || ''}.${k.top || ''}.${k.bot || ''}.${k.acc || ''}.${k.pat || ''}.${k.sp || ''}`;
const OLDF = ['i0', 'w2', 'i0', 'w6', 's', 'ib', 'j1'];
personSprite = (k, back, f) => {
  if (typeof f === 'number') f = OLDF[f] || 'i0'; const a = f.includes(':') && !/^(hand|seed|ride|wave):/.test(f), Q = a ? BIG12 : BX12;
  return spr(`${lookKey12(k)}|${back ? 1 : 0}|${f}`, Q.w, Q.h, Q.ax, Q.ay, g => {
    const o = pose12(f, back), X = Q.ax, Y = Q.ay, sh = [X + (o.lean || 0), Y - 18.8 + (o.bob || 0) + (o.sit ? 4.4 : 0)], rel = p => [sh[0] + p[0], sh[1] + p[1]];
    if (o.H2) { const [u, v] = o.H2, c = Math.cos(o.ang), s = Math.sin(o.ang); o.hands = [rel([u - 1.6 * -s, v + 4 + 1.6 * c]), rel([u + 1.6 * -s, v + 4 - 1.6 * c])]; if (back) o.hands.reverse(); } else if (o.joy) o.hands = [rel([-6.6, -5 - o.arms]), rel([6.6, -5 - o.arms])]; else if (o.H1) { const h = rel(o.H1), r = o.H3 ? rel(o.H3) : rel([4.9, 7]); o.hands = f.startsWith('wave') ? [h, r] : back ? [o.H3 ? r : rel([-4.9, 7]), h] : [h, r]; o.hand = back ? 1 : 0; if (back && o.can) o.hands = [h, r]; }
    if (o.sl) { const h = o.hands[back ? 1 : 0], r = o.hands[back ? 0 : 1]; g.l(h[0], h[1] - 3, r[0], r[1], '#50384c', .5).l(h[0], h[1] - 3, h[0], h[1] + 2, '#8a5638', 1.5); }
    body12(g, k, back, o, X, Y); edge(g, .74);
  });
};

// ── 창에 쓰는 사람 그림: 몸에 딱 맞게 오려 낸다 ──
const _man = new Map();
const manUrl = (look, back, f) => { const k = lookKey12(look) + back + f; let u = _man.get(k); if (!u) { const q = pic2(look, back ? 2 : 0, typeof f === 'string' ? f : f === 4 ? 's' : 'i0', 18, 36, 5); u = q.toDataURL(); if (_man.size > 200) _man.clear(); _man.set(k, u); } return u; };
/** 쉬는 틈에 자주 쓸 몸짓을 하나씩 미리 그려 둔다 */
let warmQ = [], warmK = '';
function warm12() { const k = S && S.look && !S.demo ? lookKey12(S.look) : ''; if (!k) return; if (k !== warmK) { warmK = k; warmQ = []; for (const b of [false, true]) for (const p of ['r', 'i', 'w']) for (let n = 0; n < (p === 'i' ? 4 : 8); n++) warmQ.push([b, p + n]); for (const t of ['hand', 'hoe', 'axe', 'pick', 'can', 'seed']) for (const b of [false, true]) for (let n = 1; n < 6; n++) warmQ.push([b, t + ':' + n]); } const q = warmQ.shift(); if (q) { const s = personSprite(S.look, q[0], q[1]); if (Gfx.on) Gfx.warm(s); } }
