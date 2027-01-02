'use strict';
// ───────── 1.5 규칙: 안개 땅과 전투 ─────────
// 야영지를 벗어나 주운 것은 S.fog.bag에 따로 담기고, 야영지로 돌아와야 가방에 들어온다. 쓰러지면 bag만 잃는다.
const FW = 112, FD = { camp: [56, 86], dock: [56, 100], top: [56, 20], pond: [30, 58], ruin: [82, 52] }, SAFE = 9.5;
const inFog = () => S?.map === 'fog' || S?.map === 'keep', inCamp = (x = P.x, y = P.y) => S.map === 'keep' ? Math.hypot(x - cur().spawn[0], y - cur().spawn[1]) < 2.6 : Math.hypot(x - FD.camp[0] - .5, y - FD.camp[1] - .5) < SAFE || y > FD.camp[1] + 7;
const armOf = k => ARMS[k][2][S.arms[k]], maxHp = () => armOf('armor').hp + lv('fight') * 4, fogBag = () => Object.values(S.fog.bag).reduce((a, b) => a + b, 0);
Object.assign(NPC4, { eunsol: ['fog', FD.camp[0] - 3.5, FD.camp[1] - 2.5] });
REGLAB.fog = [[...FD.camp, '안개 야영지', 9], [...FD.pond, '고요한 못', 9], [...FD.ruin, '무너진 성터', 10], [...FD.top, '임금의 돌마당', 10]];

function makeFog() { // 모양은 모두에게 같다. 함께 들어온 사람과 같은 땅을 걷기 위해서다
  const W = FW, m = new GMap('fog', W, W), r = rngOf(9091), roads = [[FD.dock, FD.camp, [54, 72], [58, 60], [54, 46], [57, 32], FD.top], [[54, 72], [42, 64], [38, 60]], [[58, 60], [70, 56], FD.ruin], [[54, 46], [40, 42], [28, 36]], [FD.ruin, [84, 38], [72, 30]]], rd = (x, y) => Math.min(...roads.map(p => lineDist(x, y, p))), fl = n => FLOORS.findIndex(f => f?.[0] === n);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = m.i(x, y), d = Math.hypot((x - 56) * 1.05, y - 56) + (fbm(x / 9, y / 9, 191) - .5) * 15, q = rd(x, y), c = Math.hypot(x - FD.camp[0], y - FD.camp[1]), t = Math.hypot(x - FD.top[0], y - FD.top[1]), p = Math.hypot(x - FD.pond[0], (y - FD.pond[1]) * 1.15) + (fbm(x / 5, y / 5, 193) - .5) * 5, s = Math.hypot(x - FD.ruin[0], y - FD.ruin[1]);
    if (d > 47 && q > 2 && c > 10 && t > 11 || p < 6.5) continue; m.g[i] = d > 45 && c > 10 ? G.SAND : fbm(x / 12, y / 12, 195) > .5 ? G.FOREST : G.GRASS;
    m.z[i] = clamp(Math.floor((fbm(x / 11, y / 11, 197) * 6 - 2.2) * step01(2, 6, q) * step01(11, 15, c) * step01(11, 15, t) * step01(8, 12, p) * step01(9, 13, s) * step01(47, 40, d)), 0, 3);
  }
  for (const p of roads) pathTo(m, p, 1.2, 7);
  const b = (x, y, id, q = 0, e = {}) => { const i = m.i(x, y); if (!m.obj.has(i) && m.g[i] !== G.WATER) m.obj.set(i, { t: 'b', id, r: q, fix: 1, ...e }); }, [cx, cy] = FD.camp, [tx, ty] = FD.top, [rx, ry] = FD.ruin;
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const i = m.i(cx + x, cy + y); if (Math.hypot(x, y) < 4.6) { m.g[i] = G.GRASS; m.fl[i] = fl('slate'); } if (Math.hypot(x, y) < 7) m.z[i] = 0; }
  // 나루터
  let dy = FD.dock[1] - 2; while (m.ground(cx, dy) !== G.WATER) dy++; for (let k = -1; k < 5; k++) for (const a of [0, 1]) { const i = m.i(cx + a, dy + k); m.fl[i] = 9; m.z[i] = 0; } m.obj.set(m.i(cx + 2, dy + 3), { t: 'boat' }); m.dock = { x: cx, y: dy + 3 }; m.spawn = [cx + .5, cy + 3.5]; for (let y = cy; y <= dy; y++) for (let x = cx - 1; x < cx + 3; x++) { const i = m.i(x, y); if (m.g[i] === G.WATER && !m.fl[i]) m.g[i] = G.SAND; m.z[i] = 0; }
  b(cx, cy, 'campfire'); b(cx - 5, cy - 3, 'tent'); b(cx + 5, cy - 3, 'nomadtent'); b(cx - 5, cy + 2, 'crate'); b(cx - 6, cy + 1, 'barrel'); b(cx + 2, cy, 'bench', 2); b(cx - 2, cy + 1, 'bench', 0); for (const [x, y] of [[-4, -6], [4, -6], [6, 2], [-6, 5], [6, 6]]) b(cx + x, cy + y, 'mistlamp'); b(cx + 6, cy - 1, 'dummy'); b(cx + 4, cy + 4, 'dummy'); m.obj.set(m.i(cx + 3, cy - 5), { t: 'fogsign' });
  // 임금의 돌마당과 성터
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const i = m.i(tx + x, ty + y), d = Math.hypot(x, y); if (d < 8.6) { m.g[i] = G.GRASS; m.z[i] = 0; m.obj.delete(i); if (d < 7.6 && hash(x, y, 201) > .12) m.fl[i] = fl('slate'); } } for (let k = 0; k < 10; k++) { const a = k * .628 + .314, x = Math.round(tx + Math.cos(a) * 8), y = Math.round(ty + Math.sin(a) * 8); if (Math.abs(x - 57) > 2 || y < ty) m.obj.set(m.i(x, y), { t: 'ruin', k: hash(k, 3) > .4 ? 'pillar' : 'broken', v: k % 3 }); }
  for (let x = -7; x <= 7; x++) for (let y = -6; y <= 6; y++) if ((Math.abs(x) === 7 || Math.abs(y) === 6) && hash(x, y, 203) > .42 && rd(rx + x, ry + y) > 1.6) { const i = m.i(rx + x, ry + y); if (m.g[i] !== G.WATER) { m.z[i] = 0; m.obj.set(i, { t: 'ruin', k: 'wall', v: hash(x, y, 204) > .5 ? 1 : 0 }); } } b(rx, ry - 4, 'mistcluster'); b(rx + 4, ry + 2, 'jars'); b(rx - 4, ry + 3, 'jars');
  for (let y = 2; y < W - 2; y++) for (let x = 2; x < W - 2; x++) { const i = m.i(x, y), q = r(), v = Math.floor(r() * 3), g = m.g[i]; if (g === G.WATER || m.fl[i] || m.obj.has(i) || rd(x, y) < 2.2 || Math.hypot(x - cx, y - cy) < 8 && q > .03 || Math.hypot(x - tx, y - ty) < 8.6 || y > cy + 6 && Math.abs(x - cx) < 5) continue; if (g === G.SAND) { if (q > .98) m.put(x, y, { t: 'rock', v }); continue; } if (q < (g === G.FOREST ? .12 : .035)) m.put(x, y, { t: 'tree', k: 'mist5', v }); else if (q > .985) m.put(x, y, { t: 'rock', v }); else if (q > .8) m.put(x, y, { t: 'tuft', v }); else if (q > .775) m.put(x, y, { t: 'wild', v }); }
  m.roofV = 1; m.base = new Map(m.obj); m.walk = reachFrom(m, cx, cy + 3); return m;
}
function reachFrom(m, x, y) { const w = new Uint8Array(m.w * m.h), q = [m.i(x, y)]; w[q[0]] = 1; for (let n = 0; n < q.length; n++) for (const d of [1, -1, m.w, -m.w]) { const j = q[n] + d, a = j % m.w, b = j / m.w | 0; if (!m.in(a, b) || w[j] || m.solid(a, b) || Math.abs(m.z[j] - m.z[q[n]]) > 1) continue; w[j] = 1; q.push(j); } return w; }

// ── 날마다 바뀌는 것 ──
let mobs = [], nests = [], shots = [], hurtFx = 0, combo = 0, comboT = 0, atkT = 0, roll = null, rollT = 0, safeT = 0, wasCamp = true, aimAt = null, slash = null, swingId = 0, potT = 0;
{ const old = loadRegion; loadRegion = id => {
  if (id !== 'fog') return old(id); const m = M.fog ??= makeFog(), gone = new Set(S.gone.fog || []), r = rngOf(S.day * 401 + 77); m.obj = new Map(m.base); m.objV++; for (const o of m.obj.values()) { delete o.hp; delete o.shake; }
  const here = i => S.map === 'fog' && Math.hypot(i % FW + .5 - P.x, (i / FW | 0) + .5 - P.y) < 1.4, put = (i, o) => { if (!gone.has(i) && !here(i)) m.obj.set(i, o); }, out = (x, y, d) => Math.hypot(x - FD.camp[0], y - FD.camp[1]) > d && y < FD.camp[1] + 4; nests = []; mobs = []; shots = [];
  for (let n = 0, c = 0, g = 0, h = 0; n < 6000; n++) { const i = Math.floor(r() * m.g.length), x = i % FW, y = i / FW | 0, q = r(), o = m.obj.get(i); if (!m.walk[i] || m.fl[i] || o && !['tuft', 'wild'].includes(o.t) || !out(x, y, 12)) continue; const far = clamp((FD.camp[1] - y) / 60, 0, 1);
    if (c < 46) { c++; put(i, { t: 'forage', id: q < .55 ? 'moonbloom' : 'shademush' }); } else if (g < 14) { if (far < .25) continue; g++; put(i, { t: 'ore', id: q < .5 + far * .3 ? 'mistgem' : q < .85 ? 'silver' : 'amethyst' }); } else if (h < 9) { h++; put(i, { t: 'chest5', q: far }); }
    else if (nests.length < 58) { if (nests.some(a => Math.hypot(a.x - x, a.y - y) < 5) || Math.hypot(x - FD.top[0], y - FD.top[1]) < 11) continue; nests.push({ x: x + .5, y: y + .5, k: far < .28 ? (q < .8 ? 'drop' : 'boar') : far < .6 ? (q < .35 ? 'drop' : q < .7 ? 'boar' : 'wisp') : (q < .15 ? 'drop' : q < .45 ? 'boar' : q < .75 ? 'wisp' : 'golem'), t: 0 }); } else break; }
  if (S.fog.king !== S.day) nests.push({ x: FD.top[0] + .5, y: FD.top[1] + .5, k: 'king', t: 0 }); for (const i of gone) if (['tree', 'rock'].includes(m.obj.get(i)?.t)) m.obj.delete(i); return m; }; }

// ── 들어가고 나오기 ──
function goFog(solo) {
  if (P.sit) stand(); routing = null; hooks.fade(() => { coopOut(); S.map = 'fog'; loadRegion('fog'); S.fog.solo = solo ? 1 : 0; S.fog.bag = {}; S.fog.coin = 0; S.fog.hp = maxHp(); [P.x, P.y] = M.fog.spawn; P.dx = 0; P.dy = -1; P.path = null; bugs = []; fishing = null; S.riding = false; wasCamp = true; roll = null; if (!S.seen.fog) { S.seen.fog = 1; coin(100); toast('안개 땅을 처음 찾았어요! 새 장식을 만들 수 있게 됐어요. (코인 +100)'); hooks.open('foghelp'); } fogMode(); setMode('sword'); save(); hooks.hud(); });
}
/** 아래 도구 줄을 전투용과 생활용으로 바꾼다 */
const MODE0 = MODES_BASE(), MODEF = [['hand', '손'], ['sword', '칼'], ['sling', '새총'], ['potion', '회복약'], ['roll', '구르기']]; function MODES_BASE() { return [['hand', '손'], ['hoe', '괭이'], ['seed', '씨앗'], ['shovel', '삽'], ['build', '짓기']]; }
let modeK = ''; function fogMode() { const k = inFog() ? 'fog' : 'life'; if (k === modeK || !running) return; modeK = k; MODES.splice(0, MODES.length, ...(k === 'fog' ? MODEF : MODE0)); if (!MODES.some(q => q[0] === mode)) mode = 'hand'; buildMenu(); hooks.hud(); }
{ const old = give; give = (k, n = 1, quiet) => { // 야영지 밖에서 얻은 것은 따로 담는다
  if (!inFog() || inCamp() || banking) return old(k, n, quiet); const B = S.fog.bag; B[k] = (B[k] || 0) + n; if (!quiet) floatAt(`${nameOf(k)} +${n}`, k); pouchHud(); }; }
let banking = false;
function bankFog() {
  const B = S.fog.bag, n = fogBag(), c = S.fog.coin; if (!n && !c) return; banking = true; for (const k in B) give(k, B[k], 1); banking = false; S.fog.bag = {}; S.fog.coin = 0; if (c) coin(c); sfx('level'); toast(`${S.map === 'keep' ? '등불 앞에' : '야영지에'} 무사히 왔어요. ${n ? `주운 것 ${n}개` : ''}${n && c ? '와 ' : ''}${c ? `${c}코인` : ''}${c ? '을' : '를'} 챙겼어요!`); S.stat.bank = (S.stat.bank || 0) + n; pouchHud(); save();
}

// ── 맞고 때리기 ──
const rolling = () => !!roll;
function hurt(d, x, y, who) {
  if (!inFog() || S.fog.hp <= 0 || rolling() || safeT > 0 || busy || inCamp()) return false; d = Math.max(1, Math.round(d * (1 - lv('fight') * .02) * (.9 + Math.random() * .2))); S.fog.hp -= d; safeT = .75; hurtFx = 1; quake(4); sfx('ouch'); floatAt(`-${d}`); if (P.sit) stand(); fishing = null; const l = Math.hypot(P.x - x, P.y - y) || 1; for (let k = 0; k < 6; k++) moveBody(P, (P.x - x) / l * .09, (P.y - y) / l * .09); pouchHud(); if (S.fog.hp <= 0) fall(who); return true;
}
function fall(who) {
  const B = S.fog.bag, L = Object.entries(B), c = S.fog.coin; S.fog.hp = 0; P.path = null; roll = null; if (who && L.length) fogLoot(who, B); S.fog.bag = {}; S.fog.coin = 0; S.stat.fall = (S.stat.fall || 0) + 1; hooks.fade(() => { [P.x, P.y] = cur().spawn; S.fog.hp = Math.round(maxHp() * .6); mobs = []; shots = []; wasCamp = true; save(); pouchHud(); hooks.open('fogfall', { L, c, who }); });
}
const aimDir = (r, cone) => { // 마우스로 누르면 그쪽, 아니면 바라보는 쪽의 가까운 상대
  if (aimAt) { const [x, y] = aimAt; aimAt = null; lookAt(x, y); } else { let b = null, bd = r; for (const o of foes()) { const d = Math.hypot(o.x - P.x, o.y - P.y), k = ((o.x - P.x) * P.dx + (o.y - P.y) * P.dy) / (d || 1); if (d - k * .6 < bd && (k > cone || d < 1.1)) { bd = d - k * .6; b = o; } } if (b) lookAt(b.x, b.y); } const l = Math.hypot(P.dx, P.dy) || 1; return [P.dx / l, P.dy / l]; };
const pvpOn = () => inFog() && !S.fog.solo && netOn() && !!Net.room && !inCamp(), foes = () => [...mobs, ...(pvpOn() ? [...Net.others.values()].filter(o => !inCamp(o.x, o.y)) : [])];
function strike(o, d, x, y, push = .5) {
  d = Math.max(1, Math.round(d * (1 + lv('fight') * .05) * (.88 + Math.random() * .24))); if (!o.k) return pvpHit(o, d); o.hp -= d; o.flash = .16; o.see = 1; floatAt(`${d}`, null, o.x, o.y); sfx('thump'); burst(o.x, o.y, zOf(o.x, o.y) + 10, 7, { c: [MOBS[o.k].c, '#ffffff'], v: 34, up: 30, d: .4 });
  const q = MOBS[o.k], l = Math.hypot(o.x - x, o.y - y) || 1; if (!q.boss && o.k !== 'golem' && o.k !== 'bulb') { for (let k = 0; k < 5; k++) mobMove(o, (o.x - x) / l * push * .2, (o.y - y) / l * push * .2); if (o.st === 'wind' && push > .8) { o.st = 'rest'; o.t = .5; } } if (o.hp <= 0) beat(o, q);
}
function beat(o, q) {
  mobs.splice(mobs.indexOf(o), 1); if (o.nest) o.nest.t = 260; S.stat.foe++; xp('fight', q.xp); burst(o.x, o.y, zOf(o.x, o.y) + 12, o.k === 'king' ? 60 : 20, { c: ['#ffffff', q.c, '#e8f8ff'], v: 30, up: 60, g: 10, d: 1.4, k: 'spark' }); sfx(o.k === 'king' ? 'level' : 'poof'); for (const [k, p] of q.drop) if (Math.random() < p) give(k, k === 'mistdew' && Math.random() < .3 ? 2 : 1); if (Math.random() < .06) give('potion');
  if (o.k === 'king') { S.fog.king = S.day; S.own.kingthrone = 1; S.stat.king = (S.stat.king || 0) + 1; S.fog.coin += 600; nests = nests.filter(n => n.k !== 'king'); mobs.forEach(a => { if (a.call) a.hp = 0; }); mobs = mobs.filter(a => a.hp > 0); shots = []; quake(8); P.joy = T + 1.6; toast('안개 임금이 작은 빛이 되어 돌아갔어요! 코인 +600. 야영지까지 무사히 가져가세요.'); } pouchHud();
}
function attack(kind) {
  if (atkT > 0 || rolling() || S.fog.hp <= 0 || P.sit || fishing) return; S.riding = false; P.path = null; then = null; const w = armOf(kind);
  if (kind === 'sword') { const [a, b] = aimDir(3, -1.1); combo = comboT > 0 ? (combo + 1) % 3 : 0; comboT = .9; const big = combo === 2, W = STY13[S.arms.sty] || STY13.sword; atkT = (big ? .46 : .3) * W.slow; swing(W.tool, .2 * W.slow); sfx(big ? 'swish2' : 'swish'); slash = { t: 0, a, b, big }; swingId++; moveBody(P, a * .16, b * .16);
    for (const o of foes()) { const r = o.k ? MOBS[o.k].r : .35, x = o.x - P.x, y = o.y - P.y, d = Math.hypot(x, y); if (d - r < (big ? 1.75 : 1.5) + W.reach && (d < .7 || (x * a + y * b) / d > (big ? -.1 : .25) + W.arc)) strike(o, w.d * W.dmg * (big ? 1.7 : 1), P.x, P.y, (big ? 1.1 : .55) * W.push); } propHit(a, b); }
  else { const [a, b] = aimDir(8.5, .55); atkT = .42; swing('sling', .16); sfx('snap'); shots.push({ x: P.x + a * .4, y: P.y + b * .4, a: a * 11, b: b * 11, l: .85, d: w.d, me: 1, c: ['#c8ccd8', '#e8c078', '#88c8ff', '#ffe070', '#ffb050', '#b8f0a0'][S.arms.sling] }); }
}
/** 칼로 허수아비를 치면 흔들린다 */
function propHit(a, b) { const o = cur().at(Math.floor(P.x + a * .9), Math.floor(P.y + b * .9)); if (o?.id === 'dummy') { o.shake = 1; sfx('thump'); floatAt('좋아요!'); } }
function dodge() { if (rollT > 0 || !inFog() || S.fog.hp <= 0 || P.sit || busy) return; let [a, b] = moveKeys(); if (!a && !b) { a = P.dx; b = P.dy; } const l = Math.hypot(a, b) || 1; roll = { a: a / l, b: b / l, t: .3 }; rollT = .75; P.act = null; P.path = null; then = null; fishing = null; S.riding = false; lookAt(P.x + a, P.y + b); sfx('swish'); burst(P.x, P.y, zOf(P.x, P.y), 6, { c: ['#dce8e4', '#b8ccc4'], v: 20, up: 12, g: 20, d: .5, n: 2 }); }
const moveKeys = () => { let x = 0, y = 0; const k = c => keys.has(c); if (k('KeyA') || k('ArrowLeft')) x--; if (k('KeyD') || k('ArrowRight')) x++; if (k('KeyW') || k('ArrowUp')) y--; if (k('KeyS') || k('ArrowDown')) y++; if (stick?.drag) { x = stick.dx; y = stick.dy; } return [x + y, y - x]; };
function drink() { if (potT > 0) return; if (S.fog.hp >= maxHp()) return toast('지금은 멀쩡해요.'); if (!takeAny('potion', 1)) { if (S.fog.bag.potion) { if (!--S.fog.bag.potion) delete S.fog.bag.potion; } else return toast('회복약이 없어요. 은솔에게 살 수 있어요.'); } potT = 1.2; heal(50); sfx('eat'); }
function heal(n) { const h = S.fog.hp; S.fog.hp = Math.min(maxHp(), h + n); if (S.fog.hp - h >= 1) floatAt(`생명 +${Math.round(S.fog.hp - h)}`, 'potion'); burst(P.x, P.y, zOf(P.x, P.y) + 12, 10, { c: ['#ff8c9c', '#ffd0d8'], v: 14, up: 34, g: 10, d: .9, k: 'spark' }); pouchHud(); hooks.hud(); }
{ const old = eat; eat = k => { if (!inFog()) return old(k); const n = have(k), e = S.energy, i = info(k); if (i.id === 'potion') return drink(); old(k); if (have(k) < n) heal(isDish(k) ? Math.round((i.r.food || 20) * .5) : 6); }; }

// ── 괴물의 생각 ──
function mobMove(o, dx, dy) { const m = cur(), z = m.hgt(Math.floor(o.x), Math.floor(o.y)), fly = o.k === 'wisp', ok = (x, y) => m.in(Math.floor(x), Math.floor(y)) && !inCamp(x, y) && (fly || canStand(m, x, y, z)); let q = false; if (ok(o.x + dx, o.y)) { o.x += dx; q = true; } if (ok(o.x, o.y + dy)) { o.y += dy; q = true; } return q; }
const clearShot = (a, b) => { const m = cur(), n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) * 2); for (let k = 1; k < n; k++) { const o = m.at(Math.floor(a.x + (b.x - a.x) * k / n), Math.floor(a.y + (b.y - a.y) * k / n)); if (o && ['tree', 'rock', 'ruin', 'ore'].includes(o.t)) return false; } return true; };
const fire = (o, a, d, sp = 4.6) => shots.push({ x: o.x + Math.cos(a) * .5, y: o.y + Math.sin(a) * .5, a: Math.cos(a) * sp, b: Math.sin(a) * sp, l: 2.1, d, c: MOBS[o.k].sc || (o.k === 'king' ? '#c8a8ff' : '#78b8ff'), up: 14 });
function mobTick(o, dt) {
  const q = MOBS[o.k], ai = q.ai || o.k, hitD = q.d * (o.dm || 1), x = P.x - o.x, y = P.y - o.y, d = Math.hypot(x, y) || .01, home = Math.hypot(o.x - o.hx, o.y - o.hy); o.t -= dt; o.flash = Math.max(0, (o.flash || 0) - dt); o.mv = false; const go = (a, b, v) => { const l = Math.hypot(a, b) || 1; o.mv = mobMove(o, a / l * v * dt, b / l * v * dt); if (o.mv) { o.walkT += dt * v * 2.4; face(o, a / l, b / l); } return o.mv; }, set = (s, t, e) => Object.assign(o, { st: s, t, wt: t }, e);
  if (o.st === 'idle' || o.st === 'chase') { const near = !inCamp() && S.fog.hp > 0 && home < 15; if (near && (d < q.see || o.see && d < 13)) { if (o.st === 'idle') { o.st = 'chase'; o.bang = .7; o.t = .35; return; } } else { if (o.st === 'chase') { o.see = 0; set('idle', 1); } o.hp = Math.min(o.mx || q.hp, o.hp + dt * (q.boss ? 30 : 4)); if (o.t <= 0) { o.t = 1.5 + Math.random() * 3; const a = home > 4 ? Math.atan2(o.hy - o.y, o.hx - o.x) : Math.random() * 6.28; o.wa = Math.random() < .4 ? null : a; } if (o.wa != null) go(Math.cos(o.wa), Math.sin(o.wa), q.sp * .45); return; } }
  if (o.bang > 0) o.bang -= dt;
  if (o.st === 'chase') {
    if (o.t > 0) return; face(o, x / d, y / d); if (d > 7 && !q.boss && ai !== 'bulb') return void go(x, y, q.sp * 1.1);
    if (q.pat || ai === 'bulb' || ai === 'knight') return foeThink(o, q, ai, x, y, d, set, go); if (ai === 'drop') { if (d < 2.3) return set('wind', .55, { a: x / d, b: y / d, kind: 'leap', len: 2.5 }); go(x, y, q.sp); }
    else if (o.k === 'boar') { if (d < 4.8 && clearShot(o, P)) return set('wind', .75, { a: x / d, b: y / d, kind: 'dash', len: 6 }); go(x, y, q.sp); }
    else if (o.k === 'wisp') { if (d < 2.8) go(-x, -y, q.sp * 1.1); else if (d > 5.6) go(x, y, q.sp); else go(-y, x, q.sp * .5); if ((o.cd = (o.cd ?? 1) - dt) <= 0 && d < 7) { o.cd = 1.5; set('wind', .6, { kind: 'shot' }); } }
    else if (o.k === 'golem') { if (d < 2.3) return set('wind', .95, { a: x / d, b: y / d, kind: 'slam', cx: o.x + x / d * 1.1, cy: o.y + y / d * 1.1, rr: 1.9 }); go(x, y, q.sp); }
    else { const h = o.hp / q.hp; if (h < .55 && !o.called) { o.called = 1; for (const a of [1, -1]) mobs.push(newMob('drop', o.x + a * 2, o.y + 1, { call: 1, see: 1 })); sfx('ouch'); return set('rest', .6); } const r = Math.random(); if (d < 3.2) return set('wind', .85, { kind: 'slam', cx: o.x, cy: o.y, rr: 3.1 }); if (r < .02) return set('wind', .7, { kind: 'ring' }); if (r < .035 && d < 8) return set('wind', .8, { a: x / d, b: y / d, kind: 'dash', len: 7 }); go(x, y, q.sp * (h < .55 ? 1.35 : 1)); }
    return;
  }
  if (o.st === 'wind') { if (o.kind === 'shot') face(o, x / d, y / d); if (o.t > 0) return; o.did = 0; if (o.kind === 'leap') return set('act', .3); if (o.kind === 'dash') { sfx('swish2'); return set('act', o.len / 9.5); }
    if (o.kind === 'shot') { for (const a of q.fan ? [-.32, 0, .32] : [0]) fire(o, Math.atan2(y, x) + a, hitD); sfx('snap'); return set('rest', .7); } if (o.kind === 'ring') { for (let k = 0; k < 12; k++) fire(o, k * .5236 + (o.rot = (o.rot || 0) + .02), hitD * .7, 3.6); sfx('fire'); return set('rest', 1.1); }
    quake(q.boss ? 6 : 4); sfx('boom'); burst(o.cx, o.cy, zOf(o.cx, o.cy), 26, { c: ['#c8ccd8', '#8d91a2', '#b8a8e0'], v: 60, up: 40, w: 30, n: 2 }); if (Math.hypot(P.x - o.cx, P.y - o.cy) < o.rr) hurt(hitD, o.cx, o.cy); return set('rest', 1.3); }
  if (o.st === 'act') { const v = o.kind === 'leap' ? o.len / .3 : 9.5, k = mobMove(o, o.a * v * dt, o.b * v * dt); o.walkT += dt * 14; if (!o.did && Math.hypot(P.x - o.x, P.y - o.y) < q.r + .32 && hurt(hitD, o.x, o.y)) o.did = 1; if (o.t <= 0 || !k) { if (!k && o.kind === 'dash') { quake(2); burst(o.x, o.y, zOf(o.x, o.y) + 6, 8, { c: '#ffe070', v: 30, up: 30, d: .5, k: 'spark' }); set('rest', 1.9); } else set('rest', ai === 'drop' ? .9 : 1.2); } return; }
  if (o.st === 'rest' && o.t <= 0) set('chase', 0);
}
const newMob = (k, x, y, e = {}) => ({ k, x, y, hx: x, hy: y, hp: MOBS[k].hp * (e.mul || 1), mx: MOBS[k].hp * (e.mul || 1), st: 'idle', t: 0, sx: 1, walkT: 0, id: 0, ...e });

function fogTick(dt) {
  atkT -= dt; comboT -= dt; rollT -= dt; safeT -= dt; potT -= dt; hurtFx = Math.max(0, hurtFx - dt * 2.4); if (slash && (slash.t += dt) > .18) slash = null;
  if (roll) { for (let k = 0; k < 3; k++) moveBody(P, roll.a * 10.5 * dt / 3, roll.b * 10.5 * dt / 3); if ((roll.t -= dt) <= 0) roll = null; } if (S.fog.hp <= 0) return;
  const camp = inCamp(); if (camp) { bankFog(); if (S.fog.hp < maxHp()) { S.fog.hp = Math.min(maxHp(), S.fog.hp + dt * 12); pouchHud(); } } if (camp !== wasCamp) { wasCamp = camp; if (!camp && S.map === 'fog') toast(S.fog.solo || !netOn() ? '야영지를 벗어났어요. 이제부터 주운 것은 돌아와야 내 것이 돼요.' : '야영지를 벗어났어요. 다른 사람과 싸울 수 있어요!'); pouchHud(); }
  for (const n of nests) { if (n.t > 0) { n.t -= dt; continue; } const d = Math.hypot(n.x - P.x, n.y - P.y); if (!n.m || !mobs.includes(n.m)) { if (d < 17 && (d > 10 || !n.m)) { n.m = newMob(n.k, n.x, n.y, { nest: n, ...n.e }); mobs.push(n.m); } } } mobs = mobs.filter(o => Math.hypot(o.x - P.x, o.y - P.y) < 26 || (o.nest && (o.nest.m = null), false));
  for (const o of [...mobs]) if (mobs.includes(o)) mobTick(o, dt);
  for (const s of shots) { s.l -= dt; for (let k = 0; k < 2 && s.l > 0; k++) { s.x += s.a * dt / 2; s.y += s.b * dt / 2; const o = cur().at(Math.floor(s.x), Math.floor(s.y)); if (cur().ground(Math.floor(s.x), Math.floor(s.y)) === G.WALL) s.l = 0; else if (o && isSolid(o) && !(o.t === 'b' && !BUILD[o.id].solid) || inCamp(s.x, s.y) && !s.me) { if (o?.id === 'dummy') { o.shake = 1; sfx('thump'); } s.l = 0; } else if (s.me) { const f = foes().find(f => Math.hypot(f.x - s.x, f.y - s.y) < (f.k ? MOBS[f.k].r : .35) + .22); if (f) { strike(f, s.d, s.x - s.a * .1, s.y - s.b * .1, .3); s.l = 0; } } else if (Math.hypot(P.x - s.x, P.y - s.y) < .42 && !rolling()) { hurt(s.d, s.x, s.y); s.l = 0; } } if (s.l <= 0) burst(s.x, s.y, zOf(s.x, s.y) + 8, 4, { c: s.c, v: 20, up: 14, d: .3, k: 'spark' }); } shots = shots.filter(s => s.l > 0);
}
{ const old = update; update = dt => { fogMode(); old(dt); if (inFog()) fogTick(dt); }; const om = move; move = dt => { if (inFog() && (rolling() || S.fog.hp <= 0)) { P.moving = false; return; } om(dt); }; }
/** 안개 땅에서 하기 단추: 칼을 들었어도 가까이에 적이 없으면 줍고 캔다 */
{ const old = doAction; doAction = () => { if (!inFog() || !['sword', 'sling'].includes(mode)) return old(); if (P.sit || fishing) return old(); const near = foes().some(o => Math.hypot(o.x - P.x, o.y - P.y) < (mode === 'sword' ? 2.8 : 9)), t = near ? null : getTarget(); if (t && t.label !== '낚시') { if (P.act && P.act.t < P.act.d) return; if (t.x != null) lookAt(t.x + .5, t.y + .5); return t.fn(); } attack(mode); }; }
/** 눌러서 공격하기. 물건을 누르면 하던 대로 줍고 캔다 */
{ const old = tapAt; tapAt = (px, py) => { if (!inFog() || !['sword', 'sling'].includes(mode)) return old(px, py); const hitMob = foes().some(o => { const [a, b] = toCss(o.x, o.y, zOf(o.x, o.y) + 12); return Math.hypot(a / DPR - px, b / DPR - py) < 44; }), [x, y] = pickTile(px, py), m0 = mode; if (!hitMob && (npcs.some(n => npcHere(n) && Math.hypot(n.x - x - .5, n.y - y - .5) < 1.6) || [[0, 0], [1, 1], [0, 1], [1, 0]].some(([a, b]) => { const o = cur().at(x + a, y + b); return o && actionAt(x + a, y + b); }) || inCamp())) { mode = 'hand'; old(px, py); mode = m0; return; } const wx = (px * DPR / Z - VW / 2 + cam.x) / 16, wy = (py * DPR / Z - VH / 2 + cam.y + zOf(P.x, P.y) + 10) / 8; aimAt = [(wx + wy) / 2, (wy - wx) / 2]; attack(mode); }; }
{ const old = setMode; setMode = m => { if (m === 'potion') { drink(); return hooks.hud(); } if (m === 'roll') return dodge(); if (m === 'sword' || m === 'sling') { if (!inFog()) return; stand(); fishing = null; mode = m; hover = null; S.riding = false; sfx('pick'); hooks.hud(); drawPalette(); return; } old(m); }; }
addEventListener('keydown', e => { if (running && !panelOpen && !busy && inFog() && !e.repeat && !typing(e) && /^Shift|KeyX/.test(e.code)) dodge(); });

// ── 물건과의 상호작용 ──
{ const old = actionAt; actionAt = (x, y) => { const m = cur(), o = m.at(x, y); if (!inFog() || !o) return old(x, y); const mk = (label, w, fn) => ({ label, x, y, w, fn });
  if (o.t === 'chest5') return o.on ? null : mk('상자 열기', -.4, () => { o.on = 1; o.shake = 1; markGone(x, y); swing('hand'); sfx('level'); const c = 40 + Math.floor((60 + 160 * o.q) * Math.random() + 60 * o.q); if (inCamp()) coin(c); else S.fog.coin += c; floatAt(`코인 +${c}`); const r = Math.random(); if (r < .5) give('potion'); if (r > .4) give(pick(o.q > .5 ? ['mistgem', 'stoneheart', 'ghostfire', 'sapphire'] : ['mistdew', 'hardthorn', 'quartz', 'silver']), 1); xp('fight', 6); pouchHud(); });
  if (o.t === 'fogsign') return mk('안내판', -.2, () => hooks.open('foghelp')); if (o.t === 'boat') return mk('배 타기', -.3, () => hooks.open('boat')); if (o.t === 'ruin') return null; return old(x, y); }; }
{ const old = mineOre; mineOre = (o, x, y) => { const cr = o.t === 'cryst'; old(o, x, y); if (cr && S.map === 'cave' && S.floor >= 5 && cur().at(x, y) !== o && Math.random() < .07) { give(pick(['mistdew', 'hardthorn', 'ghostfire', 'mistgem', 'stoneheart'])); toast('수정 속에 안개 땅의 물건이 갇혀 있었어요!'); } }; } // 싸우지 않고도 천천히 얻는 길
{ const old = wanderStock; wanderStock = () => { const L = old(), r = rngOf(S.day * 911 + 5), W = ['moonbloom', 'shademush', 'mistdew', 'hardthorn', 'ghostfire', 'stoneheart', 'mistgem', 'crownshard'].sort(() => r() - .5).slice(0, 3); for (const k of W) L.push([k, Math.round(ITEMS[k].p * 2.4), Math.max(0, (k === 'crownshard' ? 1 : 3) - (S.wan.got[k] || 0))]); return L; }; }
{ const old = travel; travel = to => (to === 'fog' ? hooks.open('fogwarn') : old(to)); }
function forge(k) { const w = ARMS[k][2][S.arms[k] + 1]; if (!w || !pay(w.cost)) return false; S.arms[k]++; if (k === 'armor') S.fog.hp = maxHp(); sfx('level'); toast(`${josa(w.n, '을', '를')} 갖게 됐어요!`); save(); buildMenu(); hooks.hud(); return true; }

// ── 다른 사람과 겨루기. 맞았는지는 맞은 쪽이 확인한다 ──
let pvpT = {}, pvpOff = null;
function pvpHit(o, d) { d = clamp(Math.round(d * .6), 1, 30); if (!pvpOn() || (pvpT[o.id] || 0) > performance.now() - 280) return; pvpT[o.id] = performance.now(); sfx('thump'); burst(o.x, o.y, zOf(o.x, o.y) + 12, 6, { c: ['#ffffff', '#ffd0a0'], v: 30, up: 26, d: .4 }); ref(`hits/${o.id}/${Net.uid}`).set({ d, t: NOW(), r: Net.room }).catch(() => {}); }
function pvpListen(on) {
  if (pvpOff) { pvpOff(); pvpOff = null; } if (!on) return; const H = ref('hits/' + Net.uid), L = ref('spoils/' + Net.uid), got = s => { const v = s.val(), o = Net.others.get(s.key); if (!v || !o || !pvpOn() || v.r !== Net.room || inCamp(o.x, o.y) || Math.abs(Date.now() + Net.skew - v.t) > 4000 || Math.hypot((o.tx ?? o.x) - P.x, (o.ty ?? o.y) - P.y) > 10) return; const n = performance.now(); if ((o.hitT || 0) > n - 250) return; o.hitT = n; if (hurt(numIn(v.d, 1, 30), o.x, o.y, o)) o.foe = 1; };
  const loot = async s => { const v = s.val(); if (!v || typeof v.k !== 'string') return; try { await s.ref.remove(); } catch (e) { return; } if (!inFog()) return; let n = 0; for (const p of v.k.split(',').slice(0, 8)) { const [k, q] = p.split('='), g = okItem({ k }); if (g?.key && n < 40) { const c = Math.floor(numIn(+q, 1, 20)); give(g.key, c, 1); n += c; } } S.stat.duel = (S.stat.duel || 0) + 1; xp('fight', 20); toast(`${okName(v.n)}님을 이겼어요!${n ? ` 떨어뜨린 것 ${n}개를 주웠어요.` : ''}`); pouchHud(); };
  H.on('child_added', got); H.on('child_changed', got); L.on('child_added', loot); pvpOff = () => { H.off(); L.off(); };
}
/** 진 사람이 안에서 주운 것의 절반이 이긴 사람에게 간다 */
function fogLoot(who, B) { const L = Object.entries(B).filter(([k]) => !isDish(k)).slice(0, 8).map(([k, n]) => `${k}=${Math.min(20, Math.max(1, Math.floor(n / 2)))}`); if (netOn()) ref(`spoils/${who.id}/${Net.uid}`).set({ n: okName(S.name), t: NOW(), k: L.join(',') }).catch(() => {}); }
{ const old = zoneNow; zoneNow = () => (inFog() && running && !S.demo && !S.fog.solo ? 'fog' : old()); const op = posTxt; posTxt = () => (inFog() && (rolling() || P.act?.tool === 'sword' || P.act?.tool === 'sling') ? op().replace(/\d$/, rolling() ? '5' : '4') : op()); }

GOALS.splice(-1, 0, { id: 'fog', n: '배를 타고 안개 땅에 가보기', ok: () => S.seen.fog }, { id: 'foe', n: '괴물 열 마리를 빛으로 돌려보내기', ok: () => S.stat.foe >= 10 }, { id: 'arm', n: '무기나 옷을 한 단계 올리기', ok: () => S.arms.sword + S.arms.sling + S.arms.armor > 0 }, { id: 'king', n: '안개 임금 이기기', ok: () => S.stat.king > 0 });
