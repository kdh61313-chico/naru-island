'use strict';
// ───────── 1.4 축제와 낚시 대회 ─────────
const today = () => eventOn(S.day), festNow = () => { const e = today(); return e?.kind === 'fest' && S.t >= FEST_OPEN && S.t < FEST_CLOSE ? e : null; }, contNow = () => { const e = today(); return e?.kind === 'contest' && S.t >= FEST_OPEN && S.t < 1080 ? e : null; };
/** 이레 안에 있는 다음 행사 */
const nextEvent = () => { for (let k = 0; k < SEASON_DAYS; k++) { const e = eventOn(S.day + k); if (e && (k || S.t < (e.kind === 'fest' ? FEST_CLOSE : 1080))) return { ...e, k }; } return null; };
/** 축제지기가 서 있는 곳 */
function hostSpot() { const e = today(); if (!e) return null; if (e.kind === 'fest') return ['main', V.x + 1.5, V.y + 3.5]; if (e.map === 'snow') return ['snow', SN.lake[0] + 15.5, SN.lake[1] + 5.5]; const p = e.w[0] === 'sea' ? M.main.pier : M.main.lakePier; return ['main', p.x - 3.5, p.y + 1.5]; }
const FESTGO = ['bori', 'mangchi', 'danchu', 'hodu', 'narae', 'ikki', 'soedol', 'goun', 'mulgyeol'];
/** 축제날에는 마을 사람들이 광장에 모인다 */
function festPlace(n) { const e = today(), k = FESTGO.indexOf(n.id); if (e?.kind !== 'fest' || k < 0) return null; for (let q = 0; q < 14; q++) { const a = k / FESTGO.length * 6.283 + .5 + q * .11, x = V.x + .5 + Math.cos(a) * (3.4 + q * .12), y = V.y + .5 + Math.sin(a) * (3.4 + q * .12); if (canStand(M.main, x, y, 0) && !M.main.at(Math.floor(x), Math.floor(y))) return [x, y]; } return null; }

let evAt = [];
/** 행사날의 장식을 놓는다. 광장의 빈칸에만 놓고 다음 날 치운다 */
function placeEvents(map) {
  const e = today(); if (map === 'main') { for (const i of evAt) { const o = M.main.obj.get(i); if (o?.ev) M.main.obj.delete(i); } evAt = []; } if (!e || !M[map]) return; const m = M[map], put = (x, y, id, o = {}) => { x = Math.floor(x); y = Math.floor(y); const i = m.i(x, y); if (m.obj.has(i) && !['tuft', 'wild'].includes(m.obj.get(i).t) || m.g[i] === G.WATER && !m.fl[i] || m.rf[i] || S.map === map && Math.hypot(x + .5 - P.x, y + .5 - P.y) < 1) return; m.obj.set(i, id === 'judge' ? { t: 'judge', ev: 1 } : { t: 'b', id, r: 0, fix: 1, ev: 1, ...o }); if (map === 'main') evAt.push(i); };
  if (e.kind === 'contest') { if (e.map !== map) return; const [, x, y] = hostSpot(); for (const [a, b, id] of [[-2, -3, 'windsock'], [-2, 2, 'windsock'], [-3, -2, 'foodstall'], [-3, 1, 'balloons']]) put(x + a, y + b, id); }
  else if (map === 'main') { const L = [[-3, -1, 'foodstall'], [3, -1, 'foodstall'], [-2, 5, 'balloons'], [4, 3, 'balloons'], [-4, 3, 'redlantern'], [0, 5, 'redlantern'], [-2, -4, 'redlantern'], [2, -3, 'redlantern'], [-5, 0, 'drum'], [-1, 9, 'redlantern'], [3, 9, 'redlantern'], ...[[[0, 7, 'flowergate'], [-3, 2, 'cart'], [4, 1, 'planter'], [-1, 4, 'planter'], [3, -3, 'planter']], [[-3, 2, 'firebox'], [4, 1, 'firebox'], [-1, 4, 'windsock'], [3, -3, 'windsock']], [[-3, 2, 'pumplamp'], [4, 1, 'pumplamp'], [-1, 4, 'pumplamp'], [3, -3, 'fruitstand'], [2, 5, 'judge']], [[-3, 2, 'lighttree'], [4, 1, 'snowman'], [-1, 4, 'icelamp'], [3, -3, 'lighttree']]][e.s]]; for (const [x, y, id] of L) put(V.x + x, V.y + y, id); }
  m.objV++;
}

// ── 물고기 크기 ──
const fishCm = (f, q = 0) => Math.round((12 + Math.sqrt(f.p) * 4.2) * (.78 + Math.random() * .46) * (1 + q * .07));
/** 낚을 때마다 불린다. 크기를 재고, 대회 중이면 점수에 넣는다 */
function onCatch(f, q, x, y) {
  const cm = fishCm(f, q), old = S.size[f.id] || 0; if (cm > old) S.size[f.id] = cm; floatAt(`${cm}cm${old && cm > old ? ' 새 기록!' : ''}`); const c = S.cont, e = today(); if (!c?.on || !e || S.map !== e.map || !e.w.includes(waterKind(x, y))) return cm; c.got = [...c.got, [cm, f.id]].sort((a, b) => b[0] - a[0]).slice(0, 3); c.n++; sfx('coin'); return cm;
}
const contSum = c => c.got.reduce((n, g) => n + g[0], 0);
/** 겨루는 이들의 점수. 날마다 정해져 있고 시간이 갈수록 는다 */
function rivals(p) { const r = rngOf(S.day * 91 + 7), hard = Math.min(24, Math.floor(S.day / 28) * 5); return RIVALS.map((n, k) => { let s = 0; for (let j = 0; j < 3; j++) { const at = (j + .35 + r() * .6) / 3, cm = 26 + k * 5 + r() * 30 + hard; if (p >= at) s += Math.round(cm); } return [n, s]; }); }
const contRank = (c, p) => 1 + rivals(p).filter(q => q[1] >= contSum(c)).length, contProg = c => clamp(1 - c.left / CONTEST_MIN, 0, 1);
function startContest() { if (!contNow() || S.cont?.day === S.day) return; S.cont = { day: S.day, on: 1, left: CONTEST_MIN, got: [], n: 0 }; sfx('level'); toast('대회 시작! 가장 큰 물고기 세 마리의 길이를 더해 겨뤄요.'); hooks.hud(); }
const PRIZE = [[1500, 30], [800, 18], [400, 10], [120, 5], [60, 3]];
function endContest() {
  const c = S.cont; if (!c?.on) return; c.on = 0; const rk = c.got.length ? contRank(c, 1) : 5, [co, tk] = PRIZE[rk - 1]; c.rank = rk; if (c.got.length) { S.tok += tk; S.stat.cont = Math.max(S.stat.cont || 0, rk <= 3 ? 1 : 0); coin(co); if (rk === 1) { S.stat.wins = (S.stat.wins || 0) + 1; S.own.goldcup = 1; } xp('fish', 30); } save(); if (report) return; if (rk <= 3 && c.got.length) sfx('level'); hooks.open('result', c);
}
function contTick(min) { const c = S.cont; if (!c?.on) return; c.left -= min; if (c.left <= 0 || c.day !== S.day) endContest(); }

// ── 축제 놀이 ──
const festDay = () => (S.fest?.day === S.day ? S.fest : (S.fest = { day: S.day, best: 0, n: 0 }));
/** 점수를 딱지로 바꾼다. 하루 가장 좋은 점수만 셈한다 */
function festScore(tok) { const f = festDay(), add = Math.max(0, tok - f.best); f.best = Math.max(f.best, tok); f.n++; S.tok += add; S.stat.fest = (S.stat.fest || 0) + 1; if (add) sfx('level'); save(); return add; }
let petal = null;
function startPetals() { petal = { left: 40, n: 0, at: [] }; for (let k = 0; k < 14; k++) dropPetal(); sfx('bite'); toast('꽃잎 위를 달려 지나가면 저절로 주워져요!'); }
function dropPetal() { const m = M.main; for (let k = 0; k < 60; k++) { const a = Math.random() * 6.283, d = 1.6 + Math.random() * 6.6, x = Math.floor(V.x + .5 + Math.cos(a) * d), y = Math.floor(V.y + .5 + Math.sin(a) * d), i = m.i(x, y); if (m.obj.has(i) || m.solid(x, y) || m.hgt(x, y) || Math.hypot(x + .5 - P.x, y + .5 - P.y) < 1.5) continue; m.obj.set(i, { t: 'petal', v: Math.floor(Math.random() * 3) }); petal.at.push(i); return; } }
function endPetals(quiet) { const p = petal, m = M.main; petal = null; for (const i of p.at) if (m.obj.get(i)?.t === 'petal') m.obj.delete(i); if (quiet) return; const tok = Math.min(20, Math.floor(p.n / 2)), add = festScore(tok); hooks.open('festend', { n: `꽃잎 ${p.n}장`, tok, add }); }
function judgeItem(k) { // 값과 품질, 정성을 본다
  if (!take(k)) return null; const i = info(k), r = rngOf(S.day * 57 + 3), sc = Math.round(Math.min(70, Math.sqrt(price(k)) * 3.1) + (i.q || 0) * 6 + (i.r ? 10 : i.cat === 'crop' ? 6 : 0)), L = ['보리', '망치', '호두', '이끼'].map((n, q) => [n, Math.round(24 + q * 9 + r() * 22)]), rk = 1 + L.filter(q => q[1] >= sc).length, tok = [20, 14, 10, 7, 4][rk - 1]; return { sc, L, rk, tok, add: festScore(tok), k: i.n };
}

// ── 불꽃 ──
const FWC = [['#ff6a7c', '#ffd0d8'], ['#ffd048', '#fff4c0'], ['#68d8ff', '#e0f8ff'], ['#a0f080', '#f0ffe0'], ['#d088ff', '#f4e0ff'], ['#ff9c48', '#fff0b0']]; let rockets = [], fwT = 0;
function firework(x, y) { rockets.push({ x, y, z: 6, t: 0, d: .8 + Math.random() * .35, h: 42 + Math.random() * 34, m: S.map, c: pick(FWC) }); sfx('whistle'); }
function boom(r) { const [a, b] = iso(r.x, r.y), n = calm ? 10 : 58, sp = 46 + Math.random() * 22, two = Math.random() < .4; for (let k = 0; k < n && fx.length < FXMAX; k++) { const A = k / n * 6.283, v = sp * (two && k % 2 ? .5 : .85 + Math.random() * .2); fx.push({ m: r.m, x: a, y: b, z: r.z, z0: 0, vx: Math.cos(A) * v, vy: 0, vz: Math.sin(A) * v + 9, g: 26, l: 0, d: 1.2 + Math.random() * .5, c: r.c[k % 3 ? 0 : 1], n: k % 2 ? 2 : 1, k: 'spark' }); } sfx('boom'); }
function updateFest(dt) {
  for (const r of rockets) { r.t += dt; r.z = 6 + r.h * Math.sin(Math.min(1, r.t / r.d) * 1.571); if (!calm && fx.length < FXMAX) { const [a, b] = iso(r.x, r.y); fx.push({ m: r.m, x: a, y: b, z: r.z, z0: 0, vx: 0, vy: 0, vz: -12, g: 0, l: 0, d: .28, c: '#ffe0a0', n: 1, k: 'spark' }); } if (r.t >= r.d) { boom(r); r.done = 1; } } rockets = rockets.filter(r => !r.done && r.m === S.map);
  const e = festNow(); if (e && (e.s === 1 || e.s === 3) && S.t >= 1200 && S.map === 'main' && Math.hypot(P.x - V.x, P.y - V.y) < 40 && (fwT -= dt) < 0) { fwT = .5 + Math.random() * 1.1; firework(P.x - 1 + (Math.random() - .5) * 15, P.y - 1 + (Math.random() - .5) * 15); }
  if (petal) { if (S.map !== 'main' || Math.hypot(P.x - V.x, P.y - V.y) > 18) { endPetals(1); toast('광장을 떠나서 놀이가 끝났어요.'); } else { petal.left -= dt; const m = M.main, X = Math.floor(P.x), Y = Math.floor(P.y); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (m.at(X + a, Y + b)?.t === 'petal' && Math.hypot(X + a + .5 - P.x, Y + b + .5 - P.y) < .85) { m.obj.delete(m.i(X + a, Y + b)); petal.n++; sfx('pick'); burst(X + a + .5, Y + b + .5, 4, 6, { c: ['#ffc0d8', '#ffe8f0'], v: 20, up: 30, k: 'flake', g: 50, d: .8 }); dropPetal(); } if (petal.left <= 0) endPetals(); } }
}
