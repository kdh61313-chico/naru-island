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
