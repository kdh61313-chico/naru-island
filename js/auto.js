'use strict';
// ───────── 2단계 규칙: 자동화, 일꾼, 목장, 동굴, 공예, 박물관 ─────────
const TOOL0 = () => ({ axe: 0, pick: 0, can: 0, rod: 0, net: 0 }), BOOKC = ['fish', 'bug', 'crop', 'forage', 'ore', 'relic', 'animal', 'spoil'], STEP = .5;
Object.assign(ITEMS.coal, { buy: 22 }); Object.assign(ITEMS.copper, { buy: 34 });

/** 1단계 저장도 그대로 이어지도록 빠진 칸을 채운다 */
function upgradeSave(s) {
  for (const k in SKILLS) s.skills[k] ??= { lv: 0, xp: 0 }; for (const n of NPCS) s.npc[n.id] ??= { h: 0, gift: -1, talk: -1 };
  if (!s.stage) { s.cut = {}; s.picked = []; if (s.map === 'main') { s.x = null; } s.stage = 2; } // 대륙 크기가 달라져 칸 번호를 새로 센다
  s.tools ??= TOOL0(); s.animals ??= []; s.workers ??= []; s.museum ??= {}; s.mined ??= {}; s.best ??= 0; s.floor ??= 1; s.harb ??= 0; s.stat.made ??= 0; s.buff ??= null; s.lock ??= {}; s.maps ??= []; s.gone ??= {}; s.seen ??= {}; s.own ??= {}; s.size ??= {}; s.tok ??= 0; s.ruin ??= 0; s.cont ??= null; s.fest ??= null; s.arms ??= { sword: 0, sling: 0, armor: 0 }; s.fog ??= { bag: {}, coin: 0, hp: 100, king: -1, solo: 1 }; s.stat.foe ??= 0; s.coop ??= null; s.sea ??= { at: 0, k: 'fruit', tank: 0, air: 0, seen: {}, n: 0 }; s.arc ??= { tk: 0, hi: {}, n: 0 }; s.club ??= null; s.pats ??= []; s.arts ??= []; s.fits ??= []; s.oc ??= null; return s;
}

// ── 상자, 기계, 벨트 사이로 물건 옮기기 ──
const cnt = inv => Object.values(inv || {}).reduce((a, b) => a + b, 0), MACHU = ['chest', 'mach', 'belt', 'sorter', 'arm', 'trough'];
const addInv = (o, k, n = 1) => { o.inv ??= {}; o.inv[k] = (o.inv[k] || 0) + n; }, subInv = (o, k, n = 1) => { o.inv[k] -= n; if (o.inv[k] <= 0) delete o.inv[k]; };
function machAcc(o, k, test) {
  const m = MACH[o.id], id = parse(k)[0]; if (m.coal && id === 'coal') { if ((o.coal || 0) >= 5) return false; if (!test) o.coal = (o.coal || 0) + 1; return true; }
  const r = m.rec(k); if (!r || (o.k && (parse(o.k)[0] !== id || o.n >= r.need * 2))) return false; if (!test) { if (!o.k) { o.k = k; o.n = 0; } o.n++; } return true;
}
/** 물건 하나를 받는다. test면 받을 수 있는지만 본다. d는 들어오는 방향 */
function accept(o, k, test, d) {
  if (!o || o.t !== 'b') return false; if (MACH[o.id]) return machAcc(o, k, test);
  if (o.id === 'chest' || o.id === 'shipbox') { if (cnt(o.inv) >= 999) return false; if (!test) addInv(o, k); return true; }
  if (o.id === 'trough') { if (k !== 'hay' || (o.hay || 0) >= 20) return false; if (!test) o.hay = (o.hay || 0) + 1; return true; }
  if (o.id === 'belt' || o.id === 'sorter') { if (o.k || (d != null && ((o.r || 0) + 2) % 4 === d)) return false; if (!test) { o.k = k; o.p = 0; } return true; } return false;
}
let autoM = null, autoV = -1, autoL = [];
function autoList() { const m = M.isle; if (autoM !== m || autoV !== m.objV) { autoM = m; autoV = m.objV; autoL = []; for (const [i, o] of m.obj) if (o.t === 'b' && (MACH[o.id] || ['belt', 'sorter', 'arm'].includes(o.id))) autoL.push({ o, x: i % m.w, y: i / m.w | 0 }); } return autoL; }
const nb = (x, y, d) => M.isle.at(x + DIR[d][0], y + DIR[d][1]);

function stepMach(o, x, y, dt) {
  const m = MACH[o.id];
  if (o.left > 0) { o.left -= dt; if (o.left <= 0) { o.left = 0; o.out = o.mk; o.outN = o.mkN; S.stat.made += o.mkN; xp('craft', 3 + info(o.mk).p * o.mkN / 60); delete o.mk; delete o.mkN; } }
  if (o.out) { // 나가는 벨트가 있으면 벨트로, 없으면 옆 상자로
    let armed = false, done = false; for (let d = 0; d < 4 && !done; d++) { const q = nb(x, y, d); if (q?.t !== 'b') continue; if (q.id === 'arm' && (q.r || 0) === d) armed = true; if ((q.id === 'belt' || q.id === 'sorter') && (q.r || 0) === d) { armed = true; if (accept(q, o.out, 0, d)) done = true; } }
    if (!armed) for (let d = 0; d < 4 && !done; d++) { const q = nb(x, y, d); if (q?.t === 'b' && (q.id === 'chest' || q.id === 'shipbox') && accept(q, o.out)) done = true; } if (done && --o.outN <= 0) { delete o.out; delete o.outN; }
  }
  const r0 = o.k && m.rec(o.k); if (!r0 || o.n < r0.need || (m.coal && !o.coal)) for (let d = 0; d < 4; d++) { const q = nb(x, y, d); if (q?.t !== 'b' || q.id !== 'chest' || !q.inv) continue; if (m.coal && !o.coal && q.inv.coal) { subInv(q, 'coal'); o.coal = 1; } for (const k in q.inv) { const r = parse(k)[0] !== 'coal' && m.rec(k); if (!r || (!o.k && Object.entries(q.inv).reduce((n, [j, v]) => n + (parse(j)[0] === parse(k)[0] ? v : 0), 0) < r.need) || (o.k && o.n >= r.need)) continue; if (machAcc(o, k)) { subInv(q, k); break; } } }
  if (!o.left && !o.out && o.k) { const r = m.rec(o.k); if (o.n >= r.need && (!m.coal || o.coal)) { if (m.coal) o.coal--; o.n -= r.need; o.mk = m.up ? qk(r.out, parse(o.k)[1] + 1) : MADE[r.out.split(':')[0]] || o.id === 'mayo' || o.id === 'cheese' ? qk(r.out, parse(o.k)[1]) : r.out; o.mkN = r.n || 1; o.left = m.time; o.src = o.k; o.srcN = r.need; if (!o.n) { delete o.k; delete o.n; } } }
}
function stepBelt(o, x, y, dt) {
  if (!o.k) return; o.p = Math.min(1, o.p + dt / STEP); if (o.p < 1) return; const r = o.r || 0, ds = o.id === 'sorter' && o.f && parse(o.k)[0] !== o.f ? (o.alt = !o.alt) ? [(r + 1) % 4, (r + 3) % 4] : [(r + 3) % 4, (r + 1) % 4] : [r];
  for (const d of ds) if (accept(nb(x, y, d), o.k, 0, d)) { delete o.k; return; }
}
function stepArm(o, x, y, dt) {
  o.w = (o.w || 0) - dt; if (o.w > 0) return; const r = o.r || 0, to = nb(x, y, r); if (o.k) { if (accept(to, o.k, 0, r)) { delete o.k; o.w = .5; } return; }
  const X = x - DIR[r][0], Y = y - DIR[r][1], s = M.isle.at(X, Y), ok = k => k && (!o.f || parse(k)[0] === o.f) && accept(to, k, 1, r); o.w = .5; if (!s) return;
  if (s.t === 'drop' && ok(s.k)) { o.k = s.k; M.isle.del(X, Y); } else if (s.t === 'crop' && s.d >= ITEMS[s.id].d && ok(s.id)) { o.k = reap(s, X, Y); } else if (s.t === 'b') { if (s.inv && s.id === 'chest') { const k = Object.keys(s.inv).find(ok); if (k) { subInv(s, k); o.k = k; } } else if (s.out && ok(s.out)) { o.k = s.out; if (--s.outN <= 0) { delete s.out; delete s.outN; } } else if ((s.id === 'belt' || s.id === 'sorter') && s.k && s.p > .4 && ok(s.k)) { o.k = s.k; delete s.k; } }
}
function reap(o, x, y) { const c = ITEMS[o.id], k = qk(c.id, o.f ? rollQ('farm', .5) : Math.random() < .15 ? 1 : 0); delete o.f; S.book[c.id] = (S.book[c.id] || 0) + 1; if (c.re) o.d = c.d - c.re; else M.isle.del(x, y); return k; }

function autoTick(min) { if (!M.isle || !S.workers) return; const fast = min > 5; while (min > 1e-6) { const d = Math.min(min, STEP); min -= d; for (const { o, x, y } of autoList()) if (MACH[o.id]) stepMach(o, x, y, d); else if (o.id === 'arm') stepArm(o, x, y, d); else stepBelt(o, x, y, d); for (const w of S.workers) stepWorker(w, d); if (!fast) for (const a of S.animals) stepAnimal(a, d); } }

// ── 걷기 ──
function routeOn(m, x, y, tx, ty) { // 목적지 바로 옆까지
  const W = m.w, s = Math.floor(y) * W + Math.floor(x), prev = new Map([[s, -1]]), q = [s]; for (let n = 0; n < q.length; n++) { const k = q[n], a = k % W, b = k / W | 0; if (Math.abs(a - tx) + Math.abs(b - ty) <= 1) { const out = []; for (let j = k; j !== s; j = prev.get(j)) out.unshift([j % W + .5, (j / W | 0) + .5]); return out; } for (const [i, j] of DIR) { const X = a + i, Y = b + j, z = Y * W + X; if (prev.has(z) || !m.in(X, Y) || m.solid(X, Y) || Math.abs(m.hgt(X, Y) - m.hgt(a, b)) > 1) continue; prev.set(z, k); q.push(z); } } return null;
}
function walk(o, dist) { o.mv = false; while (dist > 0 && o.path?.length) { const [tx, ty] = o.path[0], d = Math.hypot(tx - o.x, ty - o.y); if (M.isle.solid(Math.floor(tx), Math.floor(ty))) { o.path = null; return false; } if (d > .01) face(o, tx - o.x, ty - o.y); o.mv = true; if (d <= dist) { o.x = tx; o.y = ty; dist -= d; o.path.shift(); } else { o.x += (tx - o.x) / d * dist; o.y += (ty - o.y) / d * dist; dist = 0; } } return !o.path?.length; }
const wander = (o, hx, hy, r) => { const x = Math.floor(hx + (Math.random() - .5) * r * 2), y = Math.floor(hy + (Math.random() - .5) * r * 2), m = M.isle; if (!m.in(x, y) || m.solid(x, y) || m.at(x, y)?.t === 'crop') return; const p = routeOn(m, o.x, o.y, x, y); if (p && p.length < r * 3) o.path = p; };

// ── 일꾼 ──
const wHeart = w => Math.min(5, Math.floor((w.h || 0) / 8)), chests = () => { const m = M.isle, L = []; for (const [i, o] of m.obj) if (o.t === 'b' && o.id === 'chest') L.push([i % m.w, i / m.w | 0, o]); return L; };
const nearest = (w, L) => L.reduce((b, c) => { const d = Math.hypot(c[0] + .5 - w.x, c[1] + .5 - w.y); return !b || d < b[1] ? [c, d] : b; }, null)?.[0];
const boxAt = p => { if (!p) return null; const o = M.isle.at(...p); return o?.t === 'b' && (MACH[o.id] || ['chest', 'shipbox', 'trough'].includes(o.id)) ? o : null; };
function stepWorker(w, dt) {
  if (w.rest > 0) { w.rest -= dt; w.mv = false; return; } if (w.path?.length) { if (!walk(w, dt * 1.7 * (1 + wHeart(w) * .1)) || w.path?.length) return; if (!w.goal) { w.rest = 1 + Math.random() * 4; return; } }
  if (w.goal) { const g = w.goal; w.goal = null; if (Math.abs(Math.floor(w.x) - g.x) + Math.abs(Math.floor(w.y) - g.y) <= 1) { face(w, g.x + .5 - w.x, g.y + .5 - w.y); workDone(w, g); w.rest = .35; } return; }
  const g = !w.wild && workFind(w); if (g) { const p = routeOn(M.isle, w.x, w.y, g.x, g.y); if (p) { w.path = p; w.goal = g; if (!p.length) w.rest = .1; return; } w.skip = [...(w.skip || []), g.y * M.isle.w + g.x].slice(-30); w.rest = .5; return; } w.skip = null; if (Math.random() < .3) wander(w, w.x, w.y, 3); w.rest = 2 + Math.random() * 3;
}
function workFind(w) {
  const m = M.isle, mine = i => S.workers.some(q => q !== w && q.goal && q.goal.y * m.w + q.goal.x === i) || w.skip?.includes(i), L = []; if (w.kind === 'carry') { const a = boxAt(w.from), b = boxAt(w.to); if (!a || !b) return null; if (w.k) return accept(b, w.k, 1) ? { x: w.to[0], y: w.to[1], d: 'put' } : null; return carryPick(a, b) ? { x: w.from[0], y: w.from[1], d: 'take' } : null; }
  if (w.kind === 'water') { for (const [i, o] of m.obj) if (o.t === 'crop' && !o.w && o.d < ITEMS[o.id].d && !mine(i)) L.push([i % m.w, i / m.w | 0]); const c = nearest(w, L); return c && { x: c[0], y: c[1], d: 'water' }; }
  const boxes = chests(), full = cnt(w.bag), home = () => { const c = nearest(w, boxes.filter(b => !w.skip?.includes(b[1] * m.w + b[0]))); return c && { x: c[0], y: c[1], d: 'store' }; }; if (!boxes.length || S.t > 1380) return null; if (full >= 12) return home();
  for (const [i, o] of m.obj) if ((o.t === 'drop' || o.t === 'forage' || (o.t === 'crop' && o.d >= ITEMS[o.id].d)) && !mine(i)) L.push([i % m.w, i / m.w | 0]); const c = nearest(w, L); return c ? { x: c[0], y: c[1], d: 'pick' } : full ? home() : null;
}
const carryPick = (a, b) => a.out ? accept(b, a.out, 1) && a.out : a.inv ? Object.keys(a.inv).find(k => accept(b, k, 1)) : null;
function workDone(w, g) {
  const m = M.isle, o = m.at(g.x, g.y); if (!o) return; if (g.d === 'water' && o.t === 'crop') o.w = 1;
  else if (g.d === 'take') { const b = boxAt(w.to), k = b && carryPick(o, b); if (!k) return; let n = 0; if (o.out) { n = o.outN; delete o.out; delete o.outN; } else { n = Math.min(MACH[b.id] ? 2 : 10, o.inv[k]); subInv(o, k, n); } w.k = k; w.n = n; } else if (g.d === 'put') { while (w.n > 0 && accept(o, w.k)) w.n--; if (!w.n) { delete w.k; delete w.n; } }
  else if (g.d === 'store' && o.id === 'chest') { for (const k in w.bag) addInv(o, k, w.bag[k]); w.bag = {}; delete w.k; }
  else if (g.d === 'pick') { let k = null; if (o.t === 'drop') { k = o.k; m.del(g.x, g.y); } else if (o.t === 'forage') { k = o.id; m.del(g.x, g.y); } else if (o.t === 'crop' && o.d >= ITEMS[o.id].d) k = reap(o, g.x, g.y); if (k) { const id = parse(k)[0]; w.bag ??= {}; w.bag[k] = (w.bag[k] || 0) + 1; w.k = k; S.book[id] = S.book[id] || 1; } }
}
const mkWorker = (kind, x, y, e = {}) => { const names = WORK[kind].names.filter(n => !S.workers.some(w => w.name === n)); const w = { kind, name: pick(names.length ? names : WORK[kind].names), x: x + .5, y: y + .5, sx: 1, back: false, h: 0, seen: -1, ...e }; S.workers.push(w); return w; };
const MAXW = 10, tamed = () => S.workers.filter(w => !w.wild);
function squirrelVisit() { // 나무가 있는 섬에는 다람쥐가 놀러 온다
  S.workers = S.workers.filter(w => !w.wild); const m = M.isle, n = S.workers.filter(w => w.kind === 'gather').length, trees = [...m.obj].filter(([, o]) => o.t === 'tree'); if (trees.length < 3 || n >= 3 || tamed().length >= MAXW || (n && Math.random() > .4)) return;
  const [sx, sy] = m.spawn.map(Math.floor); for (let k = 0; k < 60; k++) { const x = sx + Math.floor((Math.random() - .5) * 14), y = sy + Math.floor((Math.random() - .5) * 14); if (m.solid(x, y) || m.at(x, y) || m.roof(x, y) || !routeOn(m, x + .5, y + .5, sx, sy)) continue; mkWorker('gather', x, y, { wild: 1 }); return; }
}
const isSnack = i => ['fruit', 'nut'].includes(i.tag);
let routing = null; // 나르미 로봇에게 길을 알려주는 중

// ── 목장 ──
const barns = () => [...M.isle.obj].filter(([, o]) => o.t === 'b' && o.id === 'barn').map(([i]) => [i % M.isle.w, i / M.isle.w | 0]), aHeart = a => Math.min(5, Math.floor(a.h / 10)), room = () => barns().length * 4 - S.animals.length;
function freeBy(x, y, r = 3) { const m = M.isle, L = []; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (m.in(x + a, y + b) && !m.solid(x + a, y + b) && !m.at(x + a, y + b) && !m.floor(x + a, y + b) && m.ground(x + a, y + b) !== G.SOIL && Math.abs(m.hgt(x + a, y + b) - m.hgt(x, y)) < 2) L.push([x + a, y + b, a * a + b * b]); L.sort((p, q) => p[2] - q[2]); return L.length ? L[Math.floor(Math.random() * Math.min(8, L.length))] : null; }
function buyAnimal(kind) { const A = ANIMALS[kind]; if (S.coin < A.cost || room() < 1) return null; const b = pick(barns()), p = freeBy(...b); if (!p) { toast('동물 집 둘레에 빈 풀밭이 없어요.'); return null; } S.coin -= A.cost; const names = A.names.filter(n => !S.animals.some(a => a.name === n)), a = { kind, name: pick(names.length ? names : A.names), x: p[0] + .5, y: p[1] + .5, sx: 1, back: false, h: 0, prog: 0, pet: -1 }; S.animals.push(a); sfx('level'); hooks.hud(); return a; }
function stepAnimal(a, dt) { if (a.path?.length) { walk(a, dt * .9); if (!a.path?.length) a.rest = 3 + Math.random() * 8; return; } a.mv = false; a.rest = (a.rest || 0) - dt; if (a.rest > 0) return; a.rest = 4; const L = barns(), b = nearest(a, L); if (b) wander(a, b[0], b[1], isNight() ? 1.6 : 4.5); }
function ranchDay() {
  const m = M.isle, grass = season() !== 3; let eggs = 0, hungry = 0; const tr = [...m.obj.values()].filter(o => o.t === 'b' && o.id === 'trough');
  for (const a of S.animals) { const A = ANIMALS[a.kind], t = tr.find(o => o.hay > 0), hay = !!t; if (hay) t.hay--; if (!hay && !grass) { hungry++; continue; } a.path = null; a.prog++; if (a.prog < A.every || a.ready) continue; a.prog = 0; const q = rollQ('ranch', aHeart(a) * .06 + (hay ? .12 : 0)); if (A.drop) { const b = nearest(a, barns()), p = b && freeBy(b[0], b[1]); if (p) { m.put(p[0], p[1], { t: 'drop', k: qk(A.give, q) }); eggs++; } } else { a.ready = 1; a.q = q; } }
  if (report) { report.eggs = eggs; report.hungry = hungry; }
}
function touchAnimal(a) { const A = ANIMALS[a.kind]; lookAt(a.x, a.y); a.path = null; a.rest = 5; if (a.ready) { swing('hand'); a.ready = 0; a.h += 1; give(qk(A.give, a.q || 0)); xp('ranch', 10 + ITEMS[A.give].p / 8); sfx('pick'); return; } if (a.pet !== S.day) { a.pet = S.day; a.h += 3; xp('ranch', 5); sfx('talk'); floatAt(`${a.name} ♥`, null, a.x, a.y); return; } hooks.open('animal', a); }

// ── 아침마다 ──
function autoDay() {
  const m = M.isle; for (const [i, o] of m.obj) { const r = o.t === 'b' && BUILD[o.id].spr; if (!r) continue; const x = i % m.w, y = i / m.w | 0; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const c = m.at(x + a, y + b); if (c?.t === 'crop') c.w = 1; } }
  let got = 0; for (const o of m.obj.values()) if (o.t === 'b' && o.id === 'shipbox' && o.inv) { for (const k in o.inv) { got += Math.round(price(k) * .9) * o.inv[k]; S.stat.sold += o.inv[k]; } o.inv = {}; } if (got) { S.coin += got; xp('trade', got / 60); if (report) report.ship = got; }
  ranchDay(); squirrelVisit(); S.mined = {};
  if (S.weather === 'wind') { const t = [...m.obj].filter(([, o]) => o.t === 'tree'); for (let k = 0; k < Math.min(8, t.length); k++) { const i = pick(t)[0], p = freeBy(i % m.w, i / m.w | 0, 1); if (p) m.put(p[0], p[1], { t: 'drop', k: Math.random() < .7 ? 'wood' : season() === 2 ? 'chestnut' : 'herb' }); } }
  if (S.weather === 'storm') for (let k = 0, n = 0; k < 400 && n < 6; k++) { const x = Math.floor(Math.random() * m.w), y = Math.floor(Math.random() * m.h); if (m.ground(x, y) !== G.SAND || m.at(x, y) || m.floor(x, y)) continue; n++; m.put(x, y, Math.random() < .4 ? { t: 'dig' } : { t: 'drop', k: Math.random() < .5 ? 'wood' : 'conch' }); }
}
function rollWeather() { const r = Math.random(), T = [[.22, .3, .42, .42], [.24, .24, .34, .42], [.14, .32, .46, .46], [.34, .42, .5, .5]][season()]; return S.day === 0 ? 'sun' : r < T[0] ? (season() === 3 ? 'snow' : 'rain') : r < T[1] ? 'wind' : r < T[2] ? 'fog' : r < T[3] ? 'storm' : 'sun'; }

// ── 땅 파보기와 유물 ──
const RELIC = { cave: ['ammonite', 'bone', 'claw', 'mask', 'gear', 'footprint', 'amber', 'mirror'], beach: ['oldcoin', 'potshard', 'bell', 'ammonite', 'bone', 'rooftile', 'clayman'] };
function digUp(x, y, o) {
  if (!spend(2, 'gather')) return; const m = cur(), cave = S.map === 'cave'; swing('shovel'); sfx('dig'); m.del(x, y); if (o?.x) { treasure(m.i(x, y)); return save(); } markGone(x, y); const r = Math.random(); if (r > .96) give('tmap'); else if (r < .55) { const L = RELIC4[S.map] || RELIC[cave ? 'cave' : 'beach'], w = L.map(k => 1 / ITEMS[k].p), id = L[weigh(w)]; give(id); xp('mine', 12); } else if (r < .8) give(cave || S.map === 'snow' ? 'coal' : S.map === 'desert' ? 'stone' : 'shell', 1 + Math.floor(Math.random() * 3)); else { const c = 20 + Math.floor(Math.random() * 60); coin(c); floatAt(`묻힌 동전 +${c}`); }
}
const weigh = w => { let q = Math.random() * w.reduce((a, b) => a + b, 0), k = 0; while (k < w.length - 1 && (q -= w[k]) > 0) k++; return k; };
function markGone(x, y) { const i = cur().i(x, y); if (S.map === 'main') S.picked.push(i); if (isRegion(S.map)) (S.gone[goneKey()] ??= []).push(i); if (S.map === 'cave') (S.mined[S.floor] ??= []).push(i); }

// ── 동굴 ──
const TOPF = 20, stops = () => [1, 5, 10, 15, 20].filter(f => f === 1 || f <= S.best);
function loadCave(f) { S.floor = f; S.best = Math.max(S.best, f); M.cave = makeCave(f, S.day); for (const i of S.mined[f] || []) M.cave.obj.delete(i); }
function enterCave(f) { hooks.fade(() => { loadCave(f); S.map = 'cave'; S.riding = false; mode = 'hand'; [P.x, P.y] = M.cave.spawn; P.path = null; bugs = []; fishing = null; hooks.hud(); toast(`동굴 지하 ${f}층`); }); }
function leaveCave() { hooks.fade(() => { S.map = 'main'; P.x = CAVE.x + .5; P.y = CAVE.y + 1.6; P.dx = 0; P.dy = 1; P.path = null; fishing = null; save(); hooks.hud(); }); }
function mineOre(o, x, y) {
  if (!spend(2 - S.tools.pick * .3, 'mine')) return; const cr = o.t === 'cryst', it = cr ? null : ITEMS[o.id], gem = it?.look === 'gem'; swing('pick'); sfx('mine'); o.hp = (o.hp ?? (cr ? 3 : { copper: 3, coal: 3, iron: 4, silver: 4, gold: 5, quartz: 3, obsidian: 5, jade: 5, sapphire: 5, opal: 6, diamond: 8 }[o.id] || 4)) - TDMG[S.tools.pick]; o.shake = 1; if (o.hp > 0) return; cur().del(x, y); markGone(x, y);
  if (cr) { if (Math.random() < .45) give(Math.random() < .6 ? 'quartz' : 'amethyst'); give('stone', 2); xp('mine', 6); return; } give(o.id, (buff('salty') ? 1 : 0) + (gem ? 1 : 1 + Math.floor(Math.random() * 2.2) + (lv('mine') >= 5 ? 1 : 0))); xp('mine', 6 + it.p / 7);
}
const TDMG = [1, 1.5, 2.5, 5];
function upgradeTool(t) { const L = S.tools[t] + 1, c = TCOST[L]; if (!c || !pay(c)) return false; S.tools[t] = L; sfx('level'); toast(`${TLV[L]} ${josa(TOOLS[t][0], '이', '가')} 됐어요!`); return true; }

// ── 공예와 박물관 ──
const craftNeed = c => [...Object.entries(c.need), ...(c.any ? [['꽃', c.anyN]] : [])], flowerN = () => FLOWERS.reduce((n, f) => n + haveAny(f), 0);
const canCraft = c => Object.entries(c.need).every(([k, n]) => haveAny(k) >= n) && (!c.any || flowerN() >= c.anyN);
function craft(c) { if (!canCraft(c) || !spend(3, 'craft')) return false; for (const k in c.need) takeAny(k, c.need[k]); let n = c.any ? c.anyN : 0; for (const f of FLOWERS) { const q = Math.min(n, haveAny(f)); if (q) takeAny(f, q); n -= q; } const k = c.raw ? c.id : qk(c.id, rollQ('craft')); give(k, c.n || 1); S.stat.made++; xp('craft', 10 + ITEMS[c.id].p / 9); sfx('build'); return k; }
const MUSC = ['relic', 'ore', 'fish', 'bug'], musAll = () => Object.values(ITEMS).filter(i => MUSC.includes(i.cat) && !i.made), musN = () => Object.keys(S.museum || {}).length;
const MUSGIFT = [[3, '구리괴 3개', () => give('copperbar', 3)], [8, '"공룡 뼈대" 만드는 법', () => 0], [15, '금괴 2개', () => give('goldbar', 2)], [25, '별수정', () => give('starstone')], [40, '3,000코인', () => coin(3000)]];
function donate(k) { const id = parse(k)[0]; if (S.museum[id] || !take(k)) return ''; S.museum[id] = 1; coin(Math.round(20 + ITEMS[id].p * .6)); const g = MUSGIFT.find(g => g[0] === musN()); if (g) { g[2](); sfx('level'); return `벌써 ${g[0]}점이나 모였어요! 감사의 선물이에요: ${g[1]}`; } return pick(['귀한 걸 맡겨 주셨네요. 잘 보이는 곳에 둘게요.', '와, 이건 처음 봐요! 정성껏 돌볼게요.', '박물관이 또 조금 풍성해졌어요.']); }
let standC = [], standV = -1; function standItems() { const n = musN(); if (standV !== n) { standV = n; standC = Object.keys(S.museum || {}).sort((a, b) => MUSC.indexOf(ITEMS[a].cat) - MUSC.indexOf(ITEMS[b].cat) || ITEMS[b].p - ITEMS[a].p).slice(0, 12); } return standC; }

// ── 눈앞의 기계와 상자 ──
function autoAction(o, x, y, u) {
  const mk = (label, fn, w = -.2) => ({ label, x, y, w, fn });
  if (routing) { if (!boxAt([x, y])) return null; return routing.step === 1 ? mk('여기서 가져오기', () => { routing.w.from = [x, y]; routing.step = 2; sfx('pick'); toast('이제 내려놓을 곳으로 가서 눌러 주세요.'); }, -.6) : mk('여기에 놓기', () => { if (routing.w.from[0] === x && routing.w.from[1] === y) return toast('가져오는 곳과 다른 곳을 골라 주세요.'); const w = routing.w; w.to = [x, y]; w.path = w.goal = null; w.rest = 0; routing = null; sfx('level'); toast(`${josa(w.name, '이', '가')} 일을 시작해요!`); }, -.6); }
  if (u === 'chest') return mk(o.id === 'shipbox' ? '출하 상자' : '상자 열기', () => hooks.open('chest', o)); if (u === 'craft') return mk('공예하기', () => hooks.open('craft'));
  if (u === 'mach') return o.out ? mk('꺼내기', () => { give(o.out, o.outN); delete o.out; delete o.outN; swing('hand'); sfx('pick'); }, -.4) : mk(BUILD[o.id].n, () => hooks.open('mach', o));
  if (u === 'trough') return mk('건초 채우기', () => { const n = Math.min(20 - (o.hay || 0), haveAny('hay')); if (!n) return toast(o.hay >= 20 ? '여물통이 가득 찼어요.' : `건초가 없어요. 항구 목장 가게에서 팔아요. (지금 ${o.hay || 0}개)`); takeAny('hay', n); o.hay = (o.hay || 0) + n; sfx('leaf'); floatAt(`건초 ${o.hay}/20`); });
  if (u === 'belt') return o.k ? mk('집기', () => { if (!o.k) return; give(o.k); delete o.k; sfx('pick'); }, .4) : null; return mk('고르기', () => hooks.open('filter', o), .1);
}
/** 치울 때 안에 든 것을 모두 돌려준다 */
function emptyOut(o) { for (const k in o.inv || {}) give(k, o.inv[k], 1); if (o.k) give(o.k, MACH[o.id] ? o.n : 1, 1); if (o.out) give(o.out, o.outN, 1); if (o.mk) give(o.src, o.srcN, 1); if (o.coal) give('coal', o.coal, 1); if (o.hay) give('hay', o.hay, 1); }
function lifeTarget(fx, fy, bs) { // 동물과 일꾼
  let best = null; if (S.map !== 'isle') return null; for (const a of S.animals) { const d = Math.hypot(a.x - fx, a.y - fy) - .3; if (d < bs) { bs = d; best = { label: a.ready ? ANIMALS[a.kind].act : a.pet !== S.day ? '쓰다듬기' : a.name, bs, life: a, fn: () => touchAnimal(a) }; } }
  if (!routing) for (const w of S.workers) { const d = Math.hypot(w.x - fx, w.y - fy) - .1; if (d < bs) { bs = d; best = { label: w.wild ? '간식 주기' : w.name, bs, life: w, fn: () => { lookAt(w.x, w.y); w.path = null; w.goal = null; w.rest = 4; hooks.open('worker', w); } }; } } return best;
}
