'use strict';
// ───────── 2.0 연결: 게임이 그리라는 것을 입체 세상에 놓는다 ─────────
const K3 = {}, kit = k => K3[k] ??= { key: k, px: { R: [], w: 2, h: 2 }, ax: 0, ay: 0, w: 2, h: 2 };
cx = new Proxy({}, { get: (t, k) => t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) }); // 예전 평면 그림판은 쓰지 않는다
Object.assign(Gfx, {
  init() { const c = $('gl'); this.ok = W3.init(c); this.on = true; }, warm() {}, blob() {},
  begin() { W3.dt = Math.min(.1, Math.max(0, T - (W3.lt ?? T))); W3.lt = T; W3.begin(); this.n = 0; },
  put(sp, x, y, flip, h, al, o) { if (!sp || sp.key === 'nil') return; const k = sp.key, b = y + h + W3.CY, a = x + W3.CX, X = (a / 16 + b / 8) / 2, Z3 = (b / 8 - a / 16) / 2; let H = h; const m = cur(), g = m.px(Math.floor(X), Math.floor(Z3)); if (H < g && H > g - 7) H = g; if (/^r\d+\|/.test(k)) H += 3.3; if (sp.rig) return W3.actor(sp, X, Z3, H * UZ, flip, o); if (al == null && hides(k, X, Z3)) { if (k[0] === 't') al = .5; else W3.hole = 1; } W3.add(sp, X, Z3, H * UZ, flip, o, al); },
  end(E) { const m = cur(); for (const l of E.lights) { const a = l[0] + W3.CX, b = l[4] + W3.CY; W3.lampAt((a / 16 + b / 8) / 2, (b / 8 - a / 16) / 2, l[5] * UZ + .1, Math.max(1.2, l[2] * UX * 1.9), l[3], l[6] * (1.1 + E.uNight * 2.6)); } W3.q = VIEW.gfx; W3.size(ov.width, ov.height); W3.stage(m, E); W3.draw(E); W3.sweep(); },
});
/** 나를 가리는 나무와 집은 비쳐 보이게 */
function hides(k, x, z) { if (!running || S.map === 'title') return false; const big = /^giant|^mill|^lhouse/.test(k), c = k[0]; if (!big && !(/^t(oak|birch|blossom|pine|palm|mist)/.test(k) || /^r\d+\|/.test(k) || /^(wall|win|door|flw|aww)_.*full/.test(k))) return false; const dx = x - P.x, dz = z - P.y, d = (dx + dz) * SQ, l = Math.abs(dx - dz) * SQ; return d > .35 && d < (big ? 7 : c === 'r' ? 4 : c === 't' ? 3.9 : 2.1) && l < (big ? 2 : 1.15); }
Object.assign(W3, {
  CX: 0, CY: 0, acts: [],
  /** 살아 있는 것: 지난번 가까이 있던 같은 모습의 뼈대를 이어 쓴다 */
  actor(sp, x, z, y, flip, o) {
    let r = null, bd = 2.2; for (const q of this.acts) if (q.k === sp.rk && q.fr !== this.frame) { const d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; r = q; } } if (!r) { r = { k: sp.rk, o: sp.make(), x, z, y }; this.acts.push(r); this.dyn.add(r.o.g); }
    const dx = x - r.x, dz = z - r.z, mv = Math.hypot(dx, dz), dt = this.dt, g = r.o.g, go = mv > .0015 && mv < 1.2, me = sp.rig === 'man' && running && Math.hypot(x - P.x, z - P.y) < .05 && sp.look === S.look, face = (flip ? 0 : 1) + (sp.back ? 2 : 0); let w = r.yaw; if (me && (P.dx || P.dy)) w = Math.atan2(P.dx, P.dy); else if (go) w = Math.atan2(dx, dz); else if (w == null || face !== r.face) w = Math.PI / 4 + (sp.back ? Math.PI + (flip ? .5 : -.5) : flip ? -.5 : .5); if (sp.yaw != null) w = sp.yaw; r.face = face; r.yaw = w; r.cur ??= w; if (sp.rig === 'man' && !go && sp.f[0] === 'i' && !sp.back) { const c = ((w - Math.PI / 4 + Math.PI * 3) % (Math.PI * 2)) - Math.PI; if (Math.abs(c) < 1.9) w = Math.PI / 4 + clamp(c, -.62, .62); } let d = (w - r.cur) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; r.cur += d * (dt ? Math.min(1, dt * 13) : 0);
    r.y = Math.abs(y - r.y) > 1.5 ? y : r.y + (y - r.y) * Math.min(1, dt * 15); r.x = x; r.z = z; r.fr = this.frame; g.visible = true; g.position.set(x, r.y, z); g.rotation.y = r.cur; r.o.pose(sp.f, dt, mv < 1.2 ? mv : 0, me && P.act && P.act.t < P.act.d ? P.act.t / P.act.d : undefined, o); if (me) this.me = r.o;
  },
  sweep() { this.acts = this.acts.filter(r => { if (r.fr === this.frame) return true; r.o.g.visible = false; if (this.frame - r.fr < 240) return true; this.dyn.remove(r.o.g); return false; }); if (this.line?.fr !== this.frame && this.line) this.line.visible = false; },
  /** 계절과 지역의 색, 보이는 땅 조각 */
  stage(m, E) {
    const s = viewSeason(), cave = S.map === 'cave', k = (cave ? 'c' + themeNow() : S.map === 'sky' ? 'sky' : 's' + s) + (S.map === 'title'); if (k !== this.sk3) { this.sk3 = k; const q = PAL3[cave ? 0 : S.map === 'sky' ? 7 : s] || PAL3[0], C = cave ? CAVEC[themeNow()] : ['#a89cb0', '#948aa0']; [q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[8], q[9], lite(C[0], .12), lite(C[1], .05), q[7]].forEach((c, i) => U3.uG.value[i].set(...linC(c))); q.slice(10, 13).forEach((c, i) => U3.uSea.value[i].set(...linC(S.map === 'title' ? lite(c, [.05, .14, .22][i]) : c))); if (cave) ['#5c94b4', '#3c6c94', '#2c4c74'].forEach((c, i) => U3.uSea.value[i].set(...linC(c))); this.bg = linC(cave ? '#1c1828' : q[12]); FLOORS.forEach((f, i) => { if (!f) return; const c = FCOL[f[0]]; U3.uF0.value[i].set(...linC(lite(c[0], .08))); U3.uF1.value[i].set(...linC(c[1])); U3.uFk.value[i] = FK3[f[0]] ?? 0; }); U3.uDp.value = s === 6 ? 1 : 0; U3.uSnowy.value = s === 3 && !cave ? 1 : 0; }
    const pts = [[0, 0], [1, 0], [0, 1], [1, 1]].flatMap(([u, v]) => [this.ray(u, v)(0), this.ray(u, v)(1.3)]), x0 = Math.min(...pts.map(p => p[0])) - 2, x1 = Math.max(...pts.map(p => p[0])) + 2, z0 = Math.min(...pts.map(p => p[1])) - 2, z1 = Math.max(...pts.map(p => p[1])) + 2, c = pts.map(p => [(p[0] + p[1]) * SQ, (p[0] - p[1]) * SQ]), a0 = Math.min(...c.map(p => p[0])) - 1, a1 = Math.max(...c.map(p => p[0])) + 3, b0 = Math.min(...c.map(p => p[1])) - 1, b1 = Math.max(...c.map(p => p[1])) + 1; W3.field(m, Math.floor(x0), Math.floor(z0), Math.ceil(x1), Math.ceil(z1)); let n = 0; const A = this.to.array; for (let z = Math.floor(z0 / 8) * 8; z < z1; z += 8) for (let x = Math.floor(x0 / 8) * 8; x < x1; x += 8) { const p = (x + z + 8) * SQ, q = (x - z) * SQ; if (p + 5.7 < a0 || p - 5.7 > a1 || q + 5.7 < b0 || q - 5.7 > b1 || n > 255) continue; A[n * 2] = x; A[n * 2 + 1] = z; n++; } this.tg.instanceCount = n; this.to.needsUpdate = true;
  },
});
//            풀1       풀2       모래1     모래2     숲1       숲2       흙벽1     흙벽2     밭1       밭2       얕은물    물        깊은물
const PAL3 = [['#7cc455', '#8dd05c', '#f0d496', '#f8e2ae', '#55a452', '#64b258', '#b87848', '#965a3c', '#9c6242', '#b47a50', '#7cd8e4', '#44a8dc', '#3488c8'],
  ['#68b84a', '#7ac652', '#f2d892', '#fae4a8', '#459848', '#54a64e', '#b87848', '#965a3c', '#9c6242', '#b47a50', '#74dce4', '#38a8e0', '#2c88cc'],
  ['#d4b45c', '#e6ca74', '#f4dcae', '#fcecca', '#cc9450', '#dca860', '#c08458', '#9c6444', '#a06a48', '#b8805c', '#90dcd4', '#60c0d4', '#54a4c8'],
  ['#e6eef8', '#f8fbff', '#ece6dc', '#f8f4ec', '#d8e4f0', '#ecf4fc', '#b49484', '#94746c', '#9c7c6c', '#b4948064'.slice(0, 7), '#b4e4f0', '#84c8e0', '#64a8d0'],
  ['#ecd098', '#f6e2b4', '#f0d8a0', '#faeac4', '#e0bc80', '#ecce94', '#d49c64', '#b47c50', '#b88458', '#cc9c6c', '#84e4d4', '#3cb8c4', '#2c8cac'],
  ['#5f9c84', '#74b094', '#c4b898', '#d8ccac', '#3f7a70', '#52907e', '#7c6c78', '#5c5060', '#7c6858', '#a08868', '#98c8c8', '#6ca0b0', '#4c7c94'],
  ['#4fa088', '#64b898', '#d4bc8c', '#e6d2a4', '#3c8c7c', '#50a48c', '#a8a0a8', '#8c8490', '#a09080', '#c4ac80', '#68c8dc', '#3c98c4', '#2c6ca0'],
  ['#8cdcb0', '#a4e8bc', '#f4f8ff', '#ffffff', '#6cc8a4', '#84d8b0', '#b87848', '#965a3c', '#a894c0', '#c4b0d8', '#d8f0ff', '#94ccf8', '#6cb0f0']];

// ── 화면 좌표 ──
toCss = (x, y, up = 0) => { const p = W3.project(x, y, up * UZ); return [p[0] * ov.width, p[1] * ov.height]; };
pickTile = (X, Y) => { const f = W3.ray(X / innerWidth, Y / innerHeight), m = cur(); for (let h = 3; h >= 0; h--) { const p = f(h * 8 * UZ), x = Math.floor(p[0]), y = Math.floor(p[1]); if (m.in(x, y) && m.hgt(x, y) === h) return [x, y]; } const p = f(0); return [Math.floor(p[0]), Math.floor(p[1])]; };
drawGround = (m, x, y, sx, sy, s, occ) => { if (occ) return; const f = m.floor(x, y); if (f && m.ground(x, y) === G.WATER) W3.add(kit('deck3' + f), x + .5, y + .5, m.px(x, y) * UZ); };
blit = () => {};
const kitRoof = (s, n, e, q, w, ed, rg) => kit(`r${s}|${n}${e}${q}${w}|${ed}|${rg}`);
const ROOFY = (WALL_H + 3.3) * UZ;
/** 뻗어 나가는 위험 자리 */
function zone3(x, y, a, b, len, w, q, h) { const g = kit('zone3b'), f = Math.atan2(-b, a); W3.add(g, x, y, h, false, { r: f, sx: len, sz: w * 2 }, .28); W3.add(g, x, y, h + .01, false, { r: f, sx: Math.max(.01, len * q), sz: w * 2 }, .45); }
const at3 = (k, x, y, h, al, o, f) => W3.add(typeof k === 'string' ? kit(k) : k, x, y, h, f, o, al);

// ── 사람과 짐승 ──
class Act3 { constructor(rig, rk, f, back, make, look) { this.rig = rig; this.rk = rk; this.f = f; this.back = back; this.make = make; this.look = look; this.key = rk; this.ax = 24; this.ay = 50; this.w = this.h = 0; } get cv() { return PIC3[this.rk] ??= (() => { const o = this.make(); o.pose(this.rig === 'man' ? 'i0' : 'i0', 1, 0); o.g.rotation.y = Math.PI / 4 - .35; return W3.snap(o.g, {}); })(); } }
const PIC3 = {}, lookK = new WeakMap(), lookN = l => { const s = JSON.stringify(l), c = lookK.get(l); if (c && c[0] === s) return c[1]; const v = 'man' + s; lookK.set(l, [s, v]); return v; };
personSprite = (k, back, f = 'i0') => { if (typeof f === 'number') f = OLDF[f] || 'i0'; return new Act3('man', lookN(k), f, back, () => new Man({ ...k }), k); };
animalSprite = (k, f = 'i0', back) => new Act3('beast', 'an' + k, typeof f === 'number' ? 'i0' : f, back, () => new Beast(k));
workerSprite = (k, f = 'i0', back) => new Act3('beast', 'wk' + k, typeof f === 'number' ? 'i0' : f, back, () => new Beast(k));
class Mob { constructor(k) { this.k = k; this.g = new THREE.Group(); const m = this.m = new THREE.Mesh(pg('mob' + k, MOB3[k]), W3.mat); m.castShadow = m.receiveShadow = true; this.g.add(m); this.ph = Math.random() * 9; } pose(f, dt, mv, q, o) { this.ph += mv * 5 + dt * 1.5; const s = Math.sin(this.ph), sq = 1 + s * .035; this.m.scale.set((o?.sx || 1) / sq, (o?.sy || 1) * sq, (o?.sx || 1) / sq); this.m.position.y = mv > .002 && this.k !== 'golem' && this.k !== 'king' ? Math.abs(s) * .09 : 0; this.m.rotation.z = this.k === 'golem' || this.k === 'boar' ? s * .05 : 0; this.m.rotation.x = f === 'w' ? -.16 : 0; } }
mobSprite = (k, f, w) => new Act3('mob', 'mob' + k, w ? 'w' : 'i', 0, () => new Mob(k));
drawPerson = (o, look, key, sx, sy, back, flip) => { const f = frameOf(o, o === P); push(key, personSprite(look, f[0] === 'j' ? false : back, f), sx, sy, flip); return null; };

// ── 가리키는 칸, 짓기 미리보기, 낚싯줄 ──
mark = (m, x, y, CX, CY, c, fill, al = 1) => at3('mk3' + c.slice(0, 7) + '|' + (fill ? 1 : 0), x + .5, y + .5, m.px(x, y) * UZ + .025, al < .5 ? .5 : null);
m3(/^bob3/, b => b.ball(0, .05, 0, .075, .08, .075, (x, y) => (y > 0 ? '#f05848' : '#ffffff'), 0, 12).cyl(0, .16, 0, .012, .012, .08, '#fff', 0, 5)); m3(/^rip3/, b => { const p = []; for (let i = 0; i <= 24; i++) p.push([Math.cos(i * .2618) * .3, .01, Math.sin(i * .2618) * .3]); b.tube(p, .012, '#f4ffff', .4, 30, 4); });
m3(/^rain3/, b => b.box(0, 0, 0, .012, .42, .012, '#d4ecff', 0, .5)); m3(/^snow3/, b => b.ball(0, 0, 0, .035, .035, .035, '#ffffff', .15, 6)); m3(/^leaf3(#\w+)/, (b, [, c]) => b.ball(0, 0, 0, .06, .014, .04, c, -1, 6));
m3(/^zone3(\w)/, (b, [, k]) => { const c = '#ff5c4c'; if (k === 'o') b.cyl(0, .02, 0, 1, 1, .02, c, .5, 40); else b.box(.5, .02, 0, 1, .02, 1, c, 0, .5); });
drawLine = () => {
  const f = fishing; if (P.act?.tool === 'rod' && P.act.t < P.act.d * .5) return; const tl = W3.me?.tools?.rod, v = V3(), ring = f.phase === 'ring', bx = f.x + .5, bz = f.y + .5, by = -.24 + (ring ? -.06 : 0) + (calm ? 0 : Math.sin(T * 3) * .025); if (f.phase === 'got') { at3(iconSprite(f.fish.id), P.x, P.y, (P.z || 0) * UZ + 1.75 + Math.sin(Math.min(1, f.t * 2) * 1.57) * .12, null, { k: 1.5 }); return; }
  if (tl) { tl.updateWorldMatrix(true, false); v.set(0, -1.55, .06).applyMatrix4(tl.matrixWorld); } else v.set(P.x, 1.6, P.y); let L = W3.line; if (!L) { L = W3.line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#ffffff' })); L.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(75), 3)); L.frustumCulled = false; W3.s.add(L); } const a = L.geometry.attributes.position; for (let i = 0; i < 25; i++) { const t = i / 24; a.setXYZ(i, v.x + (bx - v.x) * t, v.y + (by + .15 - v.y) * t - Math.sin(t * 3.14) * (ring ? .04 : .35), v.z + (bz - v.z) * t); } a.needsUpdate = true; L.visible = true; L.fr = W3.frame; at3('bob3', bx, bz, by); const q = (T * (ring ? 1.6 : .5)) % 1; if (!calm) at3('rip3', bx, bz, -.22, null, { k: .4 + q * (ring ? 2.4 : 1.5) });
};
// ── 날씨: 카메라 둘레의 공간을 채운다 ──
weather = (dt, s) => {
  U3.uDry.value = S.map === 'desert' ? 1 : 0; U3.uSkyM.value = S.map === 'sky' ? 1 : 0;
  U3.uRain.value = 0; if (S.map === 'cave' || S.map === 'deep' || calm) return; const w = wxNow(), storm = w === 'storm', wind = w === 'wind', rain = w === 'rain' || storm, snow = w === 'snow', _r = U3.uRain.value = rain && !inside.size ? (storm ? 1.6 : 1) : 0, kind = rain ? 'r' : snow ? 's' : [wind ? 'p' : 'p', wind ? 'g' : null, 'l', wind ? 's' : null, wind ? 'd' : null][s], want = inside.size ? 0 : rain ? 0 : snow ? 240 : wind ? 70 : kind ? 20 : 0, R = W3.vw * .8 + 4, H = 9, t = W3.T, wrap = (v, c) => ((v - c + R / 2) % R + R) % R + c - R / 2;
  while (parts.length < want) parts.push({ x: Math.random() * R, y: Math.random() * H, z: Math.random() * R, v: .6 + Math.random() * .8, k: Math.random() * 6 }); parts.length = want;
  for (const p of parts) { p.k += dt; if (kind === 'r') { p.y -= dt * 13 * p.v; p.x -= dt * (storm ? 5 : 1.5); p.z += dt * (storm ? 5 : 1.5); } else { p.y -= dt * (snow ? 1.3 : .75) * p.v; const q = Math.sin(p.k * 1.7) * .6 - (wind ? 4 : .5); p.x += q * dt; p.z -= q * dt; } p.x = wrap(p.x, t.x); p.z = wrap(p.z, t.z); p.y = (p.y % H + H) % H; at3(kind === 'r' ? 'rain3' : kind === 's' ? 'snow3' : 'leaf3' + { p: '#ffc4dc', g: '#a8dc78', d: '#f8dca0', l: p.v > 1 ? '#e8783a' : '#f2b83e' }[kind], p.x, p.z, p.y, null, kind === 'r' ? { sh: storm ? .35 : .12 } : { r: p.k, sh: Math.sin(p.k * 3) * .5, k: .8 + p.v * .4 }); }
};
setGfx = q => { VIEW.gfx = q; Gfx.on = true; Gfx.q = q; document.body.classList.add('lit'); saveView(); };
{ const old = watchSpeed; watchSpeed = ms => { if (VIEW.gfx > 0) old(ms); }; }
