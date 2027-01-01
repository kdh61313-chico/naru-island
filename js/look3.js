'use strict';
// ───────── 다듬은 모습: 부드러운 풀포기, 타오르는 불, 도구가 지나간 자국 ─────────
M3.unshift([/^ptuft(\d)(\d)/, (b, [, s, v]) => {
  const c = ['#8cd85a', '#74c650', '#e8c468', '#dce8f4', '#d8c078', '#a8ccb8'][s] || '#8cb8a4', r = rngOf(v * 7 + 2);
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + r() * .5, d = i ? .09 : 0, H = (i ? .2 : .32) + r() * .08, o = i ? .17 : .02; b.leaf([Math.cos(a) * d * .4, -.02, Math.sin(a) * d * .4], [Math.cos(a) * (d + o), H, Math.sin(a) * (d + o)], .062, i % 3 === 0 ? lite(c, .22) : i % 2 ? c : dark(c, .1), 0, .1); }
}]);
M3.unshift([/^(campfire|cfire(\d))/, (b, [, , f]) => {
  const k = +(f || 0), S = Math.sin; for (let i = 0; i < 9; i++) { const a = i * .698; b.ball(Math.cos(a) * .38, .07, Math.sin(a) * .38, .12, .1, .11, ['#a8acbc', '#8c90a4', '#bcc0cc'][i % 3], 0, 7); }
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4; b.tube([[Math.cos(a) * .3, .06, Math.sin(a) * .3], [Math.cos(a) * .03, .3, Math.sin(a) * .03]], .055, i % 2 ? '#8a5434' : '#a4683e', 0, 3, 7); }
  const tongue = (x, z, h, w, c, e, p) => b.tube([[x, .1, z], [x + S(p + k * 1.57) * .03, .1 + h * .45, z], [x + S(p + 1 + k * 1.57) * .1, .1 + h, z - S(p + 1 + k * 1.57) * .1]], t => w * Math.max(.05, S(Math.min(1, t * .78 + .24) * 3.14)), c, e, 9, 9), q = [1, 1.14, .94, 1.08][k];
  tongue(0, 0, .74 * q, .2, '#ff7430', .9, 0); tongue(.13, -.1, .46 / q, .11, '#ff8c38', .9, 2); tongue(-.13, .08, .42 * q, .11, '#ff6428', .9, 4); tongue(.06, .1, .44 * q, .12, '#ffc844', 1.1, 1); tongue(.05, .14, .24, .07, '#fff2b0', 1.2, 1);
}]);
/** 휘두른 자국: 세로는 내려찍기, 가로는 베기 */
M3.unshift([/^arc3(\w)(\d)/, (b, [, d, n]) => { const p = [], a0 = d === 'h' ? 1.25 : 1.9, a1 = a0 - [1.1, 2.1, 1.2][n], st = n == 2 ? a0 - 1 : a0; for (let i = 0; i <= 12; i++) { const a = st + (a1 - st) * i / 12; p.push(d === 'h' ? [Math.sin(a) * 1.02, .62, Math.cos(a) * 1.02] : [-.12, .55 + Math.sin(a) * .95, Math.cos(a) * .95]); } b.tube(p, t => .055 * Math.sin(Math.min(1, t + .05) * 3) + .006, '#ffffff', .6, 16, 6); }]);
{ const add = W3.add; W3.add = function (sp, ...a) { if (!calm && sp.key?.startsWith('campfire')) sp = kit('cfire' + Math.floor(T * 7 + a[0]) % 4); if (!calm && /^cr[a-z].*3$/.test(sp.key || '')) { const q = (T * .45 + hash(Math.floor(a[0]), Math.floor(a[1]), 5)) % 1; if (q < .16) add.call(this, kit('twk3'), a[0] + .3, a[1] + .3, a[2] + .35 + hash(Math.floor(a[1]), Math.floor(a[0])) * .4, false, { k: Math.sin(q / .16 * 3.14) }); } return add.call(this, sp, ...a); };
  const actor = W3.actor; W3.actor = function (sp, x, z, y, flip, o) { actor.call(this, sp, x, z, y, flip, o); if (calm || sp.rig !== 'man' || !running || !P.act || sp.look !== S.look || Math.hypot(x - P.x, z - P.y) > .05) return; const q = P.act.t / P.act.d, t = toolName(P.act.tool), h = ['sword', 'net', 'sickle'].includes(t); if (q < .4 || q > .6 || !(h || ['hoe', 'axe', 'pick', 'shovel', 'build'].includes(t))) return; this.add(kit('arc3' + (h ? 'h' : 'v') + Math.min(2, Math.floor((q - .4) / .07))), x, z, y, false, { r: this.me?.g.rotation.y || 0 }, .5); }; }
{ const old = hooks.sfx; hooks.sfx = n => { old(n); if (running && !calm && (n === 'chop' || n === 'mine')) quake(1.2); }; }
/** 들꽃: 카메라를 바라보는 작은 꽃송이 */
M3.unshift([/^pwild([012])(\d)/, (b, [, s, v]) => {
  const F = [['#ff8fb8', '#ffffff', '#b8a0f8'], ['#ff7a5c', '#7cc0ff', '#fff4d0'], ['#f0a040', '#e0705c', '#c89cf0']][s], G = ['#5cb84c', '#48a048', '#b0a048'][s], n = V3(.61, .5, .61), u = V3(SQ, 0, -SQ), w = n.clone().cross(u).normalize();
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + +v; b.leaf([Math.cos(a) * .03, 0, Math.sin(a) * .03], [Math.cos(a) * .22, .1, Math.sin(a) * .22], .055, i % 2 ? G : lite(G, .15), 0, .2); }
  for (const [i, [q, h]] of [[-.17, .24], [.04, .38], [.19, .2]].entries()) { const c = F[(i + +v) % 3], x = u.x * q, z = u.z * q, R = .062; b.tube([[x * .4, 0, z * .4], [x, h, z]], .017, dark(G, .1), 0, 3, 5); for (let k = 0; k < 5; k++) { const a = k * 1.257 + .31, p = u.clone().multiplyScalar(Math.cos(a) * R).addScaledVector(w, Math.sin(a) * R); b.ball(x + p.x, h + p.y, z + p.z, .046, .046, .046, k % 2 ? c : lite(c, .18), 0, 7); } b.ball(x + n.x * .05, h + n.y * .05, z + n.z * .05, .034, .034, .034, '#ffd040', 0, 7); }
}]);
/** 다 익은 작물의 반짝임 */
M3.unshift([/^twk3/, b => { b.ball(0, 0, 0, .03, .15, .03, '#fff8d0', 1.4, 6).ball(0, 0, 0, .035, .035, .035, '#ffffff', 1.5, 6).tube([[-.11, 0, .11], [0, 0, 0], [.11, 0, -.11]], t => .03 * Math.sin(t * 3.14) + .002, '#fff8d0', 1.4, 6, 6); }]);
/** 지붕: 반듯한 기와 줄, 접힌 모서리, 도톰한 처마 */
M3.unshift([/^r(\d+)\|/, (b, m, sp) => {
  const R = ROOFS[+m[1]]; if (R[0] === 'glass') return 0; const [, H, E, rg = 15] = sp.key.split('|'), q = [...H].map(Number), [n, e, s, w] = q, ed = +E, RS = .62, c = lite(R[2], .06), straw = R[0] === 'straw', OV = .26;
  const odd = [0, 1, 2, 3].find(i => { const o = q.filter((_, j) => j !== i); return o[0] === o[1] && o[1] === o[2] && q[i] !== o[0]; }), fold = (u, v) => { if (odd == null) return (n * (1 - u) + e * u) * (1 - v) + (w * (1 - u) + s * u) * v; const a = odd === 1 || odd === 2 ? u : 1 - u, d = odd > 1 ? v : 1 - v, B = q[(odd + 2) % 4]; return B + (q[odd] - B) * Math.min(a, d); }, hx = (u, v) => fold(u, v) * RS;
  const u0 = ed & 8 ? -OV : 0, u1 = ed & 2 ? 1 + OV : 1, v0 = ed & 4 ? -OV : 0, v1 = ed & 1 ? 1 + OV : 1, us = [u0, ...(u0 < 0 ? [0] : []), .25, .5, .75, ...(u1 > 1 ? [1] : []), u1], vs = [v0, ...(v0 < 0 ? [0] : []), .25, .5, .75, ...(v1 > 1 ? [1] : []), v1], P = [], N = [], I = []; let k = 0;
  const tri = (...L) => { const V = L.map(([u, v]) => V3(u - .5, hx(u, v) + .1, v - .5)), nn = V[1].clone().sub(V[0]).cross(V[2].clone().sub(V[0])).normalize(); for (const p of V) { P.push(p.x, p.y, p.z); N.push(nn.x, nn.y, nn.z); I.push(k++); } };
  const dia = odd == null || odd % 2 === 0; for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < us.length - 1; i++) { const A = [us[i], vs[j]], B = [us[i + 1], vs[j]], C = [us[i + 1], vs[j + 1]], D = [us[i], vs[j + 1]]; if (dia) { tri(A, C, B); tri(A, D, C); } else { tri(A, D, B); tri(B, D, C); } }
  b.put({ p: P, n: N, i: I, c: k }, (v, X, Y, Z) => v.set(X, Y, Z), (v, X, Y, Z) => v.set(X, Y, Z), c, straw ? -3 : -2);
  const at = (u, v, y = 0) => [u - .5, hx(u, v) + y, v - .5], bar = (a, d, y, r, col) => b.tube([at(...a, y), at((a[0] + d[0]) / 2, (a[1] + d[1]) / 2, y), at(...d, y)], r, col, 0, 3, 6), L = [[1, [u0, v1], [u1, v1]], [2, [u1, v0], [u1, v1]], [4, [u0, v0], [u1, v0]], [8, [u0, v0], [u0, v1]]];
  for (const [f, a, d] of L) if (ed & f) { bar(a, d, .06, straw ? .1 : .07, straw ? dark(c, .12) : lite(c, .12)); bar(a, d, -.05, .05, '#7c4e34'); }
  const cp = lite(c, .16), C = [[n, 0, 0], [e, 1, 0], [s, 1, 1], [w, 0, 1]], M = Math.max(...q); if (odd != null && q[odd] === M) { const o = C[odd], p = C[(odd + 2) % 4], ext = (x, lo, hi) => (x ? hi : lo), corner = ed && hx(p[1], p[2]) < .01; bar(corner ? [ext(p[1], u0, u1), ext(p[2], v0, v1)] : [p[1], p[2]], [o[1], o[2]], .12, .075, cp); }
  if (M) for (const i of [0, 3]) { if (!(rg & (i ? 2 : 1))) continue; const a = C[i], d = C[(i + 1) % 4], o = C[(i + 2) % 4]; if (a[0] === M && d[0] === M && o[0] < M) bar([a[1], a[2]], [d[1], d[2]], .13, .085, cp); }
}]);
/** 동굴 바위: 이끼 대신 그 층의 돌빛 */
M3.unshift([/^rockc(\d)(\d)/, (b, [, v, th]) => { const c = mix(CAVEC[th][2], '#c8ccd8', .35); b.model('rock' + v % 3, { rock: c, moss: lite(c, .22) }); for (let i = 0; i < 4; i++) { const a = i * 1.7 + +v; b.ball(Math.cos(a) * .46, .03, Math.sin(a) * .44, .07 + (i % 2) * .03, .06, .07, dark(c, .1 + (i % 2) * .08), 0, 6); } }]);
/** 광석: 넓적한 바위 곁에 작은 돌, 보이는 쪽에 굵은 광맥 */
M3.unshift([/^ore([a-z]+)\d/, (b, [, id]) => {
  const it = ITEMS[id], gem = it.look === 'gem', c = { coal: '#2c2a38', copper: '#e87834', iron: '#7ca4c8', silver: '#f0f6fc', gold: '#ffc428' }[id] || it.c, base = id === 'coal' ? '#a8a2ac' : '#9a96a8', hi = id === 'coal' ? '#6a6880' : lite(c, .4);
  b.in(0, 0, 0, 0, 0, 0).model('rock' + (it.p || id.length) % 3, { rock: base, moss: lite(base, .16) }).out(); b.ball(.42, .06, -.3, .15, .13, .15, dark(base, .12), 0, 5).ball(-.34, .05, .4, .13, .11, .13, dark(base, .06), 0, 5).ball(-.2, .03, .5, .07, .06, .07, lite(base, .08), 0, 5);
  const S = [[.12, .42, .3, .13], [.36, .3, .1, .1], [-.02, .22, .44, .09], [.3, .16, .34, .1], [-.16, .48, .12, .1], [.14, .56, -.04, .1]];
  S.forEach(([x, y, z, r], i) => { b.in(x, y, z, .5, .785 + (i - 2) * .22, (i % 3 - 1) * .35); if (gem) b.cyl(0, r * .5, 0, r * .55, r * .7, r * 1.7, c, .5, 6).cone(0, r * 1.75, 0, r * .55, r * .9, hi, .55, 6); else b.box(0, 0, 0, r * 1.5, r * 1.25, r * 1.4, c, .03, id === 'coal' ? 0 : .12).box(-r * .3, r * .4, r * .55, r * .55, r * .4, r * .4, hi, .015, id === 'coal' ? 0 : .3); b.out(); });
}]);
