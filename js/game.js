'use strict';
// ───────── 게임 규칙 ─────────
let S = null;                    // 저장되는 모든 것
const M = { main: null, isle: null }; let mainBase = null; // 대륙의 원래 모습
const cur = () => M[S.map], onFarm = () => S.map === 'isle' || S.map === 'coop';
const P = { x: 0, y: 0, dx: 0, dy: 1, sx: 1, back: false, moving: false, walkT: 0, sit: null, act: null, path: null, slow: false };
let bugs = [], npcs = [], floats = [], fishing = null, mode = 'hand', shovel = 'raise', seedSel = null, buildSel = null, buildRot = 0;
const el = {}; // UI가 채우는 고리
const hooks = { toast() {}, hud() {}, open() {}, sfx() {}, fade: f => f() };
const toast = (m, ic) => hooks.toast(m, ic), sfx = n => hooks.sfx(n);

const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xAC00 && c <= 0xD7A3 ? ((c - 0xAC00) % 28 ? a : b) : b); };
const season = () => Math.floor(S.day / SEASON_DAYS) % 4, dayOf = () => S.day % SEASON_DAYS + 1, yearOf = () => Math.floor(S.day / (SEASON_DAYS * 4)) + 1;
const hour = () => S.t / 60, isNight = () => S.t >= 1170 || S.t < 330;
const pick = a => a[Math.floor(Math.random() * a.length)];

// ── 물건 이름표: "strawberry*2"(품질), "dish:번호"
const parse = k => { const [id, q] = k.split('*'); return [id, +q || 0]; };
const isDish = k => k.startsWith('dish:');
function info(k) { const [id, q] = parse(k); if (isDish(id)) { const r = S.recipes[id.slice(5)]; return { id, q, n: r.name, cat: 'dish', p: r.val, fl: null, r }; } if (id.includes(':')) { const [m, src] = id.split(':'), i = ITEMS[src]; return { id, q, n: `${i.n} ${MADE[m].n}`, cat: 'good', p: Math.round(MADE[m].f(i.p)), fl: null, made: m }; } return { ...ITEMS[id], id, q }; }
const nameOf = k => { const i = info(k); return (i.q ? QUAL[i.q] + ' ' : '') + i.n; };
const fame = r => Math.min(5, Math.floor(Math.sqrt((r.sold || 0) / 3)));
function price(k) { const i = info(k), sk = CAT_SKILL[i.cat]; let p = i.p * QMUL[i.q || 0]; if (sk) p *= 1 + .03 * S.skills[sk].lv; if (i.r) p *= 1 + .08 * fame(i.r); if (S.news.cat === i.cat) p *= 1.25; return Math.max(1, Math.round(p)); }
const have = k => S.inv[k] || 0;
const haveAny = id => Object.entries(S.inv).reduce((n, [k, v]) => n + (parse(k)[0] === id ? v : 0), 0);
function give(k, n = 1, quiet) {
  S.inv[k] = have(k) + n; const [id] = parse(k), it = info(k);
  if (BOOKC.includes(it.cat)) { if (!S.book[id]) toast(`도감에 새로 올랐어요: ${it.n}`, k); S.book[id] = (S.book[id] || 0) + n; }
  if (!quiet) { floatAt(`${nameOf(k)} +${n}`, k); hooks.got?.(k); } hooks.hud();
}
function take(k, n = 1) { if (have(k) < n) return false; S.inv[k] -= n; if (S.inv[k] <= 0) delete S.inv[k]; hooks.hud(); return true; }
function takeAny(id, n) { if (n < 1) return false; for (const k of Object.keys(S.inv).filter(k => parse(k)[0] === id).sort()) { const q = Math.min(n, have(k)); take(k, q); n -= q; if (!n) return true; } return false; }
function coin(n) { S.coin += n; if (n > 0) sfx('coin'); hooks.hud(); }
function floatAt(txt, icon, x = P.x, y = P.y) { floats.push({ txt, icon, x, y, t: 0, n: floats.filter(f => f.t < .5).length }); }
const bookCount = () => Object.keys(S.book).length;
const bookAll = () => Object.values(ITEMS).filter(i => BOOKC.includes(i.cat));

function xp(sk, n) { const s = S.skills[sk]; if (s.lv >= 10) return; s.xp += n; while (s.lv < 10 && s.xp >= xpNeed(s.lv)) { s.xp -= xpNeed(s.lv); s.lv++; sfx('level'); toast(`${SKILLS[sk]} 실력이 ${s.lv}단계가 됐어요!`); } }
const lv = sk => S.skills[sk].lv;
const maxEnergy = () => 100 + Object.values(S.skills).reduce((a, s) => a + s.lv, 0) * 2 + (S.cozy || 0) * 5;
function spend(n, sk) { n *= (sk ? 1 - .04 * lv(sk) : 1) * (buff('nutty') ? .55 : 1); if (S.energy < n) { toast('너무 지쳤어요. 뭔가 먹거나 쉬어 가요.'); sfx('no'); return false; } S.energy -= n; hooks.hud(); return true; }
let rollQ = (sk, bonus = 0) => { const r = Math.random(), a = .06 + lv(sk) * .05 + bonus; return r < a * .15 ? 3 : r < a * .5 ? 2 : r < a * 1.3 ? 1 : 0; };
const qk = (id, q) => q ? id + '*' + q : id;
const isSpec = id => S.spec.includes(id);

// ── 새 게임과 불러오기 ──
function newGame({ name, isle, look, origin }) {
  const o = ORIGINS[origin];
  S = { v: 1, name, isle, look, origin, spec: o.spec, coin: o.coin, energy: 100, day: 0, t: DAY_START, inv: { ...o.items, soil: 10 }, recipes: {}, rid: 1, skills: {}, book: {}, npc: {}, stall: Array(6).fill(null), till: 0, cut: {}, picked: [], stele: [], secret: 0, bike: !!o.bike, riding: false, weather: 'sun', news: {}, req: [], goals: {}, stat: { sold: 0, cooked: 0, built: 0, dug: 0 }, seed: Math.floor(Math.random() * 1e6), map: 'isle', music: 1, sound: 1 };
  for (const k in SKILLS) S.skills[k] = { lv: k === o.skill ? 2 : 0, xp: 0 }; for (const n of NPCS) S.npc[n.id] = { h: 0, gift: -1, talk: -1 }; S.stage = 2; upgradeSave(S);
  M.isle = makeIsland(origin, S.seed); setupMain(); rollNews(); dailySpawn(); rollReq(); [P.x, P.y] = M.isle.spawn; save();
}
function setupMain() {
  if (!M.main) { M.main = makeMainland(); addStation(M.main); mainBase = new Map(M.main.obj); }
  const m = M.main; m.obj = new Map(mainBase); for (const k in S.cut) if (m.obj.get(+k)?.t !== 'b') m.obj.delete(+k); if (S.secret) for (const [k, o] of m.obj) if (o.t === 'seal') m.obj.delete(k);
  reachM = null; putMaps(); placeEvents('main'); setupNpcs();
}
function setupNpcs() {
  npcs = NPCS.filter(n => (n.role !== 'wander' || wanderHere(S.day)) && (n.role !== 'host' || today())).map(n => { const q = NPC4[n.id] || (n.role === 'host' ? hostSpot() : null), h = q ? q.slice(1) : festPlace(n) || npcHome(n.id); return { ...n, map: q ? q[0] : 'main', x: h[0], y: h[1], hx: h[0], hy: h[1], tx: h[0], ty: h[1], wait: Math.random() * 4, sx: 1, back: false, walkT: 0, moving: false }; });
}
const npcHome = id => ({ bori: [V.x - 14.5, V.y - 10.5], mangchi: [V.x - .5, V.y - 14.5], danchu: [V.x + 13.5, V.y - 10.5], hodu: [V.x - 15.5, V.y + 4.5], narae: [V.x + 14.5, V.y + 4.5], mulgyeol: [M.main.lakePier.x + 2.5, LAKE.y + .5], ikki: [GIANT.x + 1.5, GIANT.y + 3.5], sagong: [DOCK.x + .5, DOCK.y + .5], soedol: [HARB.x + 4.5, HARB.y - 10.5], goun: [HARB.x - 10.5, HARB.y - 8.5], gureum: [HARB.x - 11.5, HARB.y + 6.5], deungbul: [CAVE.x - 1.5, CAVE.y + 3.5], baram: [V.x + 3.5, V.y + 6.5] })[id];
let saveOk = true;
function save() { if (!S) return; S.x = P.x; S.y = P.y; try { localStorage.setItem(SAVE_KEY, exportSave()); saveOk = true; } catch (e) { saveOk = false; } }
const exportSave = () => JSON.stringify({ S: { ...S, x: P.x, y: P.y, ...coopSave() }, isle: packMap(M.isle) });
function importSave(txt) { const d = JSON.parse(txt); if (!d.S || !d.isle || d.S.v !== 1) throw new Error('bad save'); const isle = unpackMap(d.isle, 'isle'); S = upgradeSave(d.S); M.isle = isle; P.sit = P.path = null; routing = null; setupMain(); placeForage(); if (S.map === 'cave') { S.map = 'main'; S.x = CAVE.x + .5; S.y = CAVE.y + 1.6; } if (S.map === 'visit') { S.map = 'isle'; [S.x, S.y] = isle.spawn; } if (S.x == null) { S.x = DOCK.x + .5; S.y = DOCK.y - 1.5; } P.x = S.x; P.y = S.y; if (isRegion(S.map)) { loadRegion(S.map); if (!canStand(cur(), P.x, P.y, cur().hgt(Math.floor(P.x), Math.floor(P.y)))) [P.x, P.y] = cur().spawn; } return true; }
const readSave = () => { try { return localStorage.getItem(SAVE_KEY); } catch (e) { return null; } };

// ── 하루 ──
function rollNews() {
  const r = Math.random; S.news = { flavor: pick(Object.keys(FLAVORS)), cat: pick(['crop', 'fish', 'bug', 'forage', 'dish', 'ore', 'animal', 'good']), ev: r() < .3 ? 'bugs' : r() < .4 ? 'fish' : r() < .3 ? 'guests' : null };
  S.weather = rollWeather();
}
function rollReq() {
  const s = season(), pool = Object.values(ITEMS).filter(i => (i.cat === 'crop' && i.s === s && !i.tree && !i.rare) || (['fish', 'bug', 'forage'].includes(i.cat) && i.s.includes(s) && (i.r || 1) < 3 && i.p < 150 && !['sea', 'cave', 'ice', 'oasis', 'deep', 'sky', 'ocean', 'giant'].includes(i.w) && !['cave', 'palm', 'snow', 'desert', 'fog', 'islet', 'deep', 'sky', 'ocean'].includes(i.at))), who = NPCS.filter(n => n.role !== 'wander' && !n.map).sort(() => Math.random() - .5);
  S.req = [0, 1, 2].map(k => { const i = pick(pool), n = i.p > 90 ? 1 : 1 + Math.floor(Math.random() * 3); return { who: who[k].id, id: i.id, n, coin: Math.round(i.p * n * 1.7 + 15), done: false }; });
}
let forageAt = [];
function placeForage() { // 대륙의 채집물은 날마다 자리가 바뀐다
  const m = M.main, r = rngOf(S.day * 977 + 13), s = season(); for (const i of forageAt) if (['forage', 'dig'].includes(m.obj.get(i)?.t)) { m.obj.delete(i); if (mainBase.has(i) && !S.cut[i]) m.obj.set(i, mainBase.get(i)); } forageAt = [];
  const by = at => Object.values(ITEMS).filter(i => i.cat === 'forage' && i.s.includes(s) && (i.at === at || (at !== 'beach' && i.at === 'any'))), sets = { [G.GRASS]: by('field'), [G.FOREST]: by('forest'), [G.SAND]: by('beach') };
  for (let n = 0; n < 8600; n++) { const x = 3 + Math.floor(r() * (m.w - 6)), y = 3 + Math.floor(r() * (m.h - 6)), i = m.i(x, y), g = m.g[i], q = r(), o = m.obj.get(i); if (g === G.WATER || g === G.SOIL || m.fl[i] || m.rf[i] || (o && !['wild', 'tuft'].includes(o.t)) || q > (g === G.SAND ? .5 : g === G.FOREST ? .2 : .1)) continue; const id = sets[g][Math.floor(r() * sets[g].length)].id; if (S.picked.includes(i)) continue; m.obj.set(i, { t: 'forage', id }); forageAt.push(i); }
  for (let n = 0, c = 0; n < 9000 && c < (S.weather === 'storm' ? 90 : 45); n++) { const x = 3 + Math.floor(r() * (m.w - 6)), y = 3 + Math.floor(r() * (m.h - 6)), i = m.i(x, y); if (m.g[i] !== G.SAND || m.fl[i] || m.obj.has(i)) continue; c++; if (S.picked.includes(i)) continue; m.obj.set(i, { t: 'dig' }); forageAt.push(i); } // 모래사장의 파볼 자리
}
function dailySpawn() {
  placeForage(); const m = M.isle, s = season();
  for (const [i, o] of m.obj) if (o.t === 'forage' && Math.random() < .4) m.obj.delete(i);
  for (let n = 0; n < 90; n++) { const x = Math.floor(Math.random() * m.w), y = Math.floor(Math.random() * m.h), i = m.i(x, y); if (m.fl[i] || m.rf[i] || m.obj.has(i) || Math.random() > .22) continue; const at = m.g[i] === G.SAND ? 'beach' : m.g[i] === G.GRASS ? 'field' : null; if (at) m.obj.set(i, { t: 'forage', id: pick(Object.values(ITEMS).filter(k => k.cat === 'forage' && k.s.includes(s) && (k.at === at || at === 'field' && k.at === 'any'))).id }); }
}
let report = null;
function newDay(slept) {
  const oldS = season(), m = M.isle; S.day++; S.t = DAY_START; const s = season(); S.picked = []; S.gone = {}; if (petal) endPetals(1); if (S.cont?.on) endContest();
  for (const [i, o] of m.obj) {
    if (o.t === 'crop') { const c = ITEMS[o.id], ripe = o.d >= c.d; if (!ripe && (o.w || isWet(S.weather))) o.d++; o.w = 0; if (s !== oldS && !c.any && c.s !== s && o.d < c.d && !isGlass(m, i)) { m.obj.delete(i); report.wither = (report.wither || 0) + 1; } }
    if (o.t === 'b' && BUILD[o.id].fruit) fruitDay(o); if (o.t === 'b' && o.id === 'hive') hiveDay(m, o, i); if (o.t === 'b' && o.id === 'fishtrap') trapDay(m, o, i);
    if (o.t === 'b' && o.id === 'sapling') { o.d = (o.d || 0) + 1; if (o.d >= 4) m.obj.set(i, { t: 'tree', k: pick(['oak', 'birch', 'blossom', 'pine']), v: Math.floor(Math.random() * 3) }); }
  }
  rollNews(); if (isWet(S.weather)) for (const o of m.obj.values()) if (o.t === 'crop') o.w = 1;
  for (const k in S.cut) if (S.day - S.cut[k] >= 4) { delete S.cut[k]; if (mainBase.has(+k)) M.main.obj.set(+k, mainBase.get(+k)); }
  if (isRegion(S.map)) loadRegion(S.map); placeEvents('main'); setupNpcs(); rollReq(); dailySpawn(); autoDay(); S.energy = slept ? maxEnergy() : Math.min(maxEnergy(), S.energy + 30); bugs = []; save(); hooks.hud();
}
function stallHour() {
  const h = Math.floor(hour()) % 24; if (h < 7 || h > 21) return;
  S.stall.forEach((s, n) => { if (!s) return; const r = info(s.k).r, want = Math.pow(1 / s.mul, 2.6) * .42 * (1 + lv('trade') * .07 + (r ? fame(r) * .12 : 0)) * (S.news.ev === 'guests' ? 1.5 : 1); if (Math.random() > want) return;
    const q = Math.min(s.n, 1 + (Math.random() < .35)), got = Math.round(price(s.k) * s.mul) * q; s.n -= q; S.till += got; S.stat.sold += q; if (r) { const f = fame(r); r.sold = (r.sold || 0) + q; if (fame(r) > f) toast(`"${r.name}"의 이름값이 올랐어요!`, s.k); } xp('trade', 3 * q + got / 40); if (report) { report.sold = (report.sold || 0) + q; report.got = (report.got || 0) + got; } if (s.n <= 0) S.stall[n] = null; });
}
function tick(min) { if (S.map === 'coop') return buffTick(min); const a = Math.floor(S.t / 60); S.t += min; buffTick(min); autoTick(min); contTick(min); if (Math.floor(S.t / 60) !== a) stallHour(); }
function sleep() {
  P.path = null; hooks.fade(() => { report = {}; while (S.t < DAY_END) tick(30); newDay(true); const r = report; report = null; hooks.open('morning', r); });
}

// ── 움직임 ──
function canStand(m, x, y, z) { const X = Math.floor(x), Y = Math.floor(y); return !m.solid(X, Y) && Math.abs(m.hgt(X, Y) - z) <= 1; }
function moveBody(o, dx, dy, r = .22) {
  const m = cur(), z = m.hgt(Math.floor(o.x), Math.floor(o.y)), ok = (x, y) => canStand(m, x - r, y - r, z) && canStand(m, x + r, y - r, z) && canStand(m, x - r, y + r, z) && canStand(m, x + r, y + r, z), stuck = !ok(o.x, o.y);
  let moved = false; if (dx && (ok(o.x + dx, o.y) || stuck && m.in(o.x + dx, o.y) && !m.water(Math.floor(o.x + dx), Math.floor(o.y)))) { o.x += dx; moved = true; } if (dy && (ok(o.x, o.y + dy) || stuck && !m.water(Math.floor(o.x), Math.floor(o.y + dy)))) { o.y += dy; moved = true; } return moved;
}
function face(o, dx, dy) { const sx = dx - dy, sy = dx + dy; if (Math.abs(sx) > .05) o.sx = sx > 0 ? 1 : -1; if (Math.abs(sy) > .05) o.back = sy < 0; }
function findPath(tx, ty, near) {
  const m = cur(), sx = Math.floor(P.x), sy = Math.floor(P.y), W = m.w, start = sy * W + sx, prev = new Map([[start, -1]]), q = [start]; let best = start, bd = Math.hypot(sx - tx, sy - ty);
  for (let n = 0; n < q.length && n < 6000; n++) { const k = q[n], x = k % W, y = k / W | 0, d = Math.hypot(x - tx, y - ty); if (d < bd) { bd = d; best = k; } if (d <= (near ? 1 : 0)) { best = k; break; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = x + a, Y = y + b, j = Y * W + X, z = m.hgt(x, y); if (prev.has(j) || !m.in(X, Y) || m.solid(X, Y) || Math.abs(m.hgt(X, Y) - z) > 1) continue; if (a && b && (m.solid(x + a, y) || m.solid(x, y + b) || Math.abs(m.hgt(x + a, y) - z) > 1 || Math.abs(m.hgt(x, y + b) - z) > 1)) continue; prev.set(j, k); q.push(j); } }
  const out = []; for (let k = best; k !== start && k !== -1; k = prev.get(k)) out.unshift([k % W + .5, (k / W | 0) + .5]); return out;
}
function travel(to) {
  const harb = to === 'harb'; if (harb) to = 'main'; if (P.sit) P.sit = null; routing = null; hooks.fade(() => { coopOut(); S.map = to; const m = cur(); [P.x, P.y] = harb ? [m.pier.x + 1.5, m.pier.y + .5] : to === 'main' ? [DOCK.x + .5, DOCK.y - 1.5] : [m.dock.x + .5, m.dock.y - .5]; P.path = null; bugs = []; fishing = null; mode = 'hand'; save(); hooks.hud(); });
}

// ── 무엇을 할 수 있는지 살펴보기 ──
const sq = (x, y) => (x + .5 - P.x) ** 2 + (y + .5 - P.y) ** 2;
function actionAt(x, y) {
  const m = cur(), o = m.at(x, y), i = m.i(x, y); if (S.map === 'visit' && o) return visitAction(o, x, y);
  if (o) switch (o.t) {
    case 'tree': return o.fix ? null : { label: '베기', x, y, fn: () => hit(o, x, y, 'axe') };
    case 'rock': return { label: '캐기', x, y, fn: () => hit(o, x, y, 'pick') };
    case 'forage': return { label: '줍기', x, y, w: -.4, fn: () => { if (!spend(1, 'gather')) return; swing('hand'); m.del(x, y); markGone(x, y); const n = Math.random() < .1 + lv('gather') * .05 + (buff('sweet') ? .3 : 0) ? 2 : 1; give(qk(o.id, ITEMS[o.id].tag ? rollQ('gather') : 0), n); xp('gather', 6 + ITEMS[o.id].p / 8); sfx('pick'); } };
    case 'bush': return S.picked.includes(i) ? null : { label: '흔들기', x, y, w: .3, fn: () => { swing('hand'); S.picked.push(i); sfx('leaf'); const s = season(), id = Math.random() < .55 ? 'herb' : s < 2 && Math.random() < .6 ? 'wildberry' : null; if (id) { give(id); xp('gather', 4); } else floatAt('아무것도 없네요'); } };
    case 'crop': { const c = ITEMS[o.id]; if (o.d >= c.d) return { label: '수확', x, y, w: -.5, fn: () => harvest(o, x, y) }; return o.w ? (feedable(o) ? { label: '퇴비 주기', x, y, w: 0, fn: () => feed(o) } : null) : { label: '물주기', x, y, w: -.3, fn: () => water(x, y) }; }
    case 'boat': return { label: '배 타기', x, y, w: -.3, fn: () => (S.harb || S.day > 0 ? hooks.open('boat') : travel(S.map === 'main' ? 'isle' : 'main')) };
    case 'ore': case 'cryst': return { label: '캐기', x, y, fn: () => mineOre(o, x, y) };
    case 'dig': return { label: o.x ? '보물 파기' : '파보기', x, y, w: -.3, fn: () => digUp(x, y, o) };
    case 'drop': return { label: '줍기', x, y, w: -.4, fn: () => { swing('hand'); m.del(x, y); give(o.k); if (info(o.k).cat === 'animal') xp('ranch', 8); sfx('pick'); } };
    case 'ladder': return { label: '내려가기', x, y, w: -.3, fn: () => enterCave(S.floor + 1) };
    case 'up': return { label: '밖으로', x, y, w: .1, fn: leaveCave };
    case 'cavegate': case 'block': if (o.t === 'block' && Math.hypot(x - CAVE.x, y - CAVE.y) > 1.1) return null; return { label: '동굴 들어가기', x, y, w: -.3, fn: () => (S.best >= 5 ? hooks.open('floors') : enterCave(1)) };
    case 'stand': return { label: '전시 보기', x, y, w: .2, fn: () => { const k = standItems()[o.n]; hooks.open('talk', { n: k ? ITEMS[k].n : '빈 전시대', say: k ? `${CATS[ITEMS[k].cat]}. ${josa(S.name, '이', '가')} 기증한 전시품이에요.` : '아직 비어 있어요. 고운에게 유물이나 물고기를 기증하면 채워져요.' }); } };
    case 'stall': return { label: '가판대', x, y, w: -.3, fn: () => hooks.open('stall') };
    case 'board': return { label: '의뢰판', x, y, w: -.3, fn: () => hooks.open('board') };
    case 'stele': return { label: '비석 읽기', x, y, w: -.3, fn: () => readStele(o.n) };
    case 'seal': return { label: '살펴보기', x, y, fn: () => { if (S.stele.length < 5) return hooks.open('talk', { n: '우거진 덤불', say: `덤불이 길을 막고 있어요. 오래된 비석의 목소리가 필요한 것 같아요. (${S.stele.length}/5)` }); S.secret = 1; for (const [k, q] of m.obj) if (q.t === 'seal') m.obj.delete(k); sfx('level'); hooks.open('talk', { n: '달샘', say: '다섯 목소리가 겹치자 덤불이 조용히 물러났어요. 숨겨진 샘이 모습을 드러냅니다. "달 조각 등"을 만들 수 있게 됐어요. 밤에 이 샘에서 낚시를 해보세요.' }); save(); } };
    case 'b': { const u = BUILD[o.id].use; if (!u || (S.map === 'main' && u === 'sleep')) return null; if (MACHU.includes(u) || u === 'craft') return autoAction(o, x, y, u); if (routing) return null; if (u === 'fruit') return { label: o.n ? '열매 따기' : '살펴보기', x, y, w: o.n ? -.4 : .3, fn: () => pickFruit(o) };
      return { label: { sleep: '자기', cook: '요리하기', sit: '앉기', dress: '갈아입기', sign: '간판', piano: '연주하기' }[u], x, y, w: u === 'sit' ? .2 : -.2, fn: () => { if (u === 'sleep') hooks.open('sleep'); if (u === 'cook') hooks.open('cook'); if (u === 'sit') { P.sit = [P.x, P.y]; P.x = x + .5; P.y = y + .5; P.path = null; sfx('pick'); } if (u === 'dress') hooks.open('dress'); if (u === 'sign') hooks.open('sign', o); if (u === 'piano') { sfx('piano'); floatAt('♪ ♬ ♪'); } } }; }
  }
  return null;
}
function visitAction(o, x, y) { // 남의 섬에서는 구경만 한다
  const mk = (label, w, fn) => ({ label, x, y, w, fn }); if (o.t === 'boat') return mk('배 타기', -.3, () => travel('isle')); if (o.t !== 'b') return null; const u = BUILD[o.id].use;
  if (u === 'sit') return mk('앉기', .2, () => { P.sit = [P.x, P.y]; P.x = x + .5; P.y = y + .5; P.path = null; sfx('pick'); }); if (u === 'piano') return mk('연주하기', -.2, () => { sfx('piano'); floatAt('♪ ♬ ♪'); }); if (u === 'sign' && o.txt) return mk('읽기', -.2, () => hooks.open('talk', { n: '나무 간판', say: o.txt })); return null;
}
function getTarget() {
  if (fishing) return { label: fishing.phase === 'ring' ? '당기기' : '기다리는 중', fn: () => reel() }; if (P.sit) return { label: '일어나기', fn: stand };
  if (cur().at(Math.floor(P.x), Math.floor(P.y))?.t === 'ladder') return actionAt(Math.floor(P.x), Math.floor(P.y)); // 사다리 위에서는 내려가기가 먼저
  let best = null, bs = 1.75; const fx = P.x + P.dx * .7, fy = P.y + P.dy * .7;
  for (const n of npcs) if (npcHere(n)) { const d = Math.hypot(n.x - fx, n.y - fy) - .35; if (d < Math.min(bs, 1.5)) { bs = d; best = { label: '이야기', npc: n, fn: () => talk(n) }; } }
  const life = lifeTarget(fx, fy, Math.min(bs, 1.4)); if (life) { best = life; bs = life.bs; }
  for (const b of bugs) { const d = Math.hypot(b.x - fx, b.y - fy) - .3; if (d < Math.min(bs, 1.5)) { bs = d; best = { label: '잡기', bug: b, fn: () => net(b) }; } }
  for (const o of Net.others.values()) { const d = Math.hypot(o.x - fx, o.y - fy) + .1; if (d < Math.min(bs, 1.2)) { bs = d; best = { label: o.n, fn: () => { lookAt(o.x, o.y); hooks.open('peer', o); } }; } }
  const X = Math.floor(P.x), Y = Math.floor(P.y), z = cur().hgt(X, Y);
  for (let y = Y - 2; y <= Y + 2; y++) for (let x = X - 2; x <= X + 2; x++) { if (Math.abs(cur().hgt(x, y) - z) > 1 || Math.sqrt(sq(x, y)) > 1.75) continue; const d = Math.hypot(x + .5 - fx, y + .5 - fy); if (d - .5 > bs) continue; const a = actionAt(x, y); if (a && d + (a.w || 0) < bs) { bs = d + (a.w || 0); best = a; } }
  if (!best || bs > .9) for (let y = Y - 2; y <= Y + 2; y++) for (let x = X - 2; x <= X + 2; x++) if (cur().at(x, y)?.t === 'boat' && Math.sqrt(sq(x, y)) < 2.7 && (x + .5 - P.x) * P.dx + (y + .5 - P.y) * P.dy > -.2) return actionAt(x, y); // 배는 부두에서 조금 멀어도 탄다
  if (best && bs < 1.3) return best;
  for (const k of [1, 1.7, 2.4]) { const x = Math.floor(P.x + P.dx * k), y = Math.floor(P.y + P.dy * k); if (cur().water(x, y) && !cur().at(x, y)) return { label: '낚시', x, y, fn: () => cast(x, y) }; } return best;
}
function toolTile() { return [Math.floor(P.x + P.dx * .85), Math.floor(P.y + P.dy * .85)]; }
function doAction() { // 하기 버튼
  if (P.act && P.act.t < P.act.d) return; if (fishing || P.sit || mode === 'hand' || mode === 'build') { const t = getTarget(); if (t) { if (t.x != null) lookAt(t.x + .5, t.y + .5); t.fn(); } return; }
  const [x, y] = toolTile(); useTool(x, y);
}
function lookAt(x, y) { const d = Math.hypot(x - P.x, y - P.y); if (d < .1) return; P.dx = (x - P.x) / d; P.dy = (y - P.y) / d; face(P, P.dx, P.dy); }
function swing(tool, d = .4) { P.act = { tool, t: 0, d }; }
const stand = () => { if (P.sit) { [P.x, P.y] = P.sit; P.sit = null; } };

function useTool(x, y) {
  const m = cur(), o = m.at(x, y), i = m.i(x, y); if (!m.in(x, y)) return;
  if (mode === 'hoe') { if (!onFarm()) return toast('밭은 내 섬에서만 갈 수 있어요.'); if (o?.t === 'crop') { const a = actionAt(x, y); return a ? a.fn() : null; }
    if (m.g[i] === G.SOIL && !o) { m.g[i] = G.GRASS; swing('hoe'); return sfx('dig'); } if (m.g[i] !== G.GRASS || m.fl[i] || (o && !['wild', 'tuft'].includes(o.t))) return toast('풀밭에서만 밭을 갈 수 있어요.'); if (!spend(1.5, 'farm')) return; swing('hoe'); m.del(x, y); m.g[i] = G.SOIL; xp('farm', 1); return sfx('dig'); }
  if (mode === 'seed') { if (o?.t === 'crop') { const a = actionAt(x, y); return a ? a.fn() : null; } if (!seedSel || !have(seedSel)) return hooks.open('seeds'); if (!onFarm() || m.g[i] !== G.SOIL) return toast('괭이로 간 밭에 심을 수 있어요.'); if (o) return; const c = ITEMS[seedSel].crop; if (!growsNow(ITEMS[c], m, i)) return toast(`${josa(ITEMS[c].n, '은', '는')} ${SEASONS[ITEMS[c].s]}에 심어요. 유리 지붕을 덮은 온실이라면 언제든 자라요.`); take(seedSel); m.put(x, y, { t: 'crop', id: c, d: 0, w: isWet(S.weather) && S.map === 'isle' ? 1 : 0 }); swing('seed'); sfx('pick'); xp('farm', 1); return; }
  if (mode === 'shovel') return terraform(x, y);
}
function terraform(x, y) {
  const m = cur(), i = m.i(x, y), o = m.at(x, y); if (!onFarm()) return toast('땅은 내 섬에서만 바꿀 수 있어요.'); if (x < 3 || y < 3 || x > m.w - 4 || y > m.h - 4) return toast('섬은 여기까지만 넓힐 수 있어요.');
  if (o && !['wild', 'tuft', 'reed', 'forage'].includes(o.t)) return toast('먼저 위에 있는 것을 치워 주세요.'); if (m.rf[i]) return toast('지붕 아래는 바꿀 수 없어요.');
  const here = Math.floor(P.x) === x && Math.floor(P.y) === y, w = m.g[i] === G.WATER, need = n => { if (haveAny('soil') < n) { toast(`흙이 ${n}개 필요해요. 땅을 파면 흙이 나와요.`); return true; } takeAny('soil', n); };
  if (shovel === 'raise') { if (w) return toast('물은 "메우기"로 채워요.'); if (m.z[i] >= 3) return toast('여기까지가 가장 높아요.'); if (need(1)) return; m.z[i]++; }
  else if (shovel === 'lower') { if (w || !m.z[i]) return toast('더 낮출 수 없어요. "물길 파기"를 써 보세요.'); m.z[i]--; give('soil', 1, 1); }
  else if (shovel === 'dig') { if (w) return; if (m.z[i]) return toast('언덕은 먼저 낮춰 주세요.'); if (here) return toast('서 있는 곳은 팔 수 없어요.'); m.g[i] = G.WATER; m.fl[i] = 0; m.waterV++; give('soil', 2, 1); }
  else if (shovel === 'fill') { if (!w) return toast('물이 있는 곳을 메워요.'); if (m.fl[i]) return toast('다리를 먼저 치워 주세요.'); if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => m.ground(x + a, y + b) !== G.WATER)) return toast('땅과 이어진 곳부터 메워요.'); if (need(2)) return; m.g[i] = G.SAND; m.z[i] = 0; m.waterV++; }
  else { if (w) return; m.g[i] = shovel === 'sand' ? G.SAND : G.GRASS; }
  if (o) m.del(x, y); S.stat.dug++; swing('shovel', .22); sfx('dig'); hooks.hud();
}
function hit(o, x, y, tool) {
  if (!spend(2 - S.tools[tool] * .3, tool === 'axe' ? 'gather' : 'mine')) return; swing(tool); sfx(tool === 'axe' ? 'chop' : 'mine'); o.hp = (o.hp ?? 3) - TDMG[S.tools[tool]]; o.shake = 1; if (o.hp > 0) return; const m = cur(), n = 3 + Math.floor(Math.random() * 3) + (lv('gather') >= 5 ? 2 : 0); delete o.hp; m.del(x, y); if (S.map === 'main') { S.cut[m.i(x, y)] = S.day; } else markGone(x, y);
  give(tool === 'axe' ? 'wood' : 'stone', n); xp(tool === 'axe' ? 'gather' : 'mine', 5); if (o.k === 'palm' && Math.random() < .6) give('coconut'); else if (tool === 'axe' && Math.random() < .15) give('herb'); if (tool === 'pick' && Math.random() < .12) give('coal');
}
function water(x, y) { const m = cur(), r = Math.max(lv('farm') >= 6 ? 2 : lv('farm') >= 3 ? 1 : 0, S.tools.can >= 3 ? 2 : S.tools.can ? 1 : 0); if (!spend(1, 'farm')) return; swing('can'); sfx('water'); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const o = m.at(x + a, y + b); if (o?.t === 'crop') o.w = 1; } }
function harvest(o, x, y) { const c = ITEMS[o.id], sp = isSpec(c.id); swing('hand'); const n = 1 + (Math.random() < (sp ? .35 : .08) + (buff('sweet') ? .3 : 0)); give(qk(c.id, rollQ('farm', (sp ? .15 : 0) + (o.f ? .5 : 0))), n); delete o.f; xp('farm', 6 + c.p / 9); sfx('pick'); if (c.re) { o.d = c.d - c.re; o.w = o.w || 0; } else cur().del(x, y); }

// ── 낚시 ──
function waterKind(x, y) { const m = cur(); if (S.map === 'cave') return 'cave'; if (isRegion(S.map)) return REGION[S.map].w; if (onFarm() || S.map === 'visit') return m.seaMask()[m.i(x, y)] ? 'sea' : 'lake'; if (Math.hypot(x - SPRING.x, y - SPRING.y) < 5) return 'spring'; if (Math.hypot(x - LAKE.x, y - LAKE.y) < 34) return 'lake'; if (lineDist(x, y, RIVER) < 6 && y < 214) return 'river'; return m.seaMask()[m.i(x, y)] ? 'sea' : 'lake'; }
const inTime = t => !t || (h => (h >= t[0] && h < t[1]))(hour());
function cast(x, y) {
  if (!spend(4, 'fish')) return; const w = waterKind(x, y), sp = w === 'spring', kind = sp ? 'lake' : w, pool = Object.values(ITEMS).filter(f => f.cat === 'fish' && f.w === kind && f.s.includes(season()) && inTime(f.t)), rare = 1 + lv('fish') * .08 + (S.news.ev === 'fish' ? .6 : 0) + lureBoost(w) + (atShoal(x, y) ? 1.3 : 0) + (isWet(S.weather) ? .25 : S.weather === 'fog' ? .8 : 0);
  const ws = pool.map(f => (f.id === 'mooncarp' ? (sp ? 4 : .35) : [0, 10, 5, 2, .7][f.r]) * (f.r > 1 ? rare : 1)); let q = Math.random() * ws.reduce((a, b) => a + b, 0), k = 0; while (k < ws.length - 1 && (q -= ws[k]) > 0) k++;
  P.path = null; fishing = { phase: 'wait', t: 0, wait: 1.2 + Math.random() * 2.2, x, y, fish: pool[k] }; swing('rod', .55); sfx('cast');
}
function startRing() { const r = fishing.fish.r; Object.assign(fishing, { phase: 'ring', a: Math.random() * 6.28, spd: 1.9 + r * .55, size: (buff('fresh') ? .4 : 0) + Math.max(.5, 1.5 - r * .22 + lv('fish') * .05 + S.tools.rod * .14), need: r > 2 ? 4 : r > 1 ? 3 : 2, hits: 0, miss: 0, perf: 0, dir: 1 }); fishing.z = (fishing.a + 2 + Math.random() * 2.4) % 6.283; sfx('bite'); }
function reel() {
  const f = fishing; if (!f) return; if (f.phase === 'wait') { if (f.t > .4) { fishing = null; toast('줄을 거뒀어요.'); } return; } if (f.phase !== 'ring') return; let d = Math.abs(((f.a - f.z + 9.4248) % 6.2832) - 3.1416);
  if (d < f.size / 2 + .08) { f.hits++; if (d < f.size / 5) f.perf++; sfx('hit'); if (f.hits >= f.need) { const q = f.perf >= f.need ? 3 : f.perf ? Math.max(1, rollQ('fish', .1)) : rollQ('fish'); give(qk(f.fish.id, q)); xp('fish', 10 + f.fish.p / 6); sfx('catch'); fishChest(); onCatch(f.fish, q, f.x, f.y); fishing = { phase: 'got', t: 0, fish: f.fish, x: f.x, y: f.y }; return; } f.dir *= -1; f.spd *= 1.07; f.z = (f.a + f.dir * (1.7 + Math.random() * 2.3) + 12.566) % 6.2832; }
  else { f.miss++; sfx('no'); if (f.miss >= 3) { fishing = null; toast('아쉽게 놓쳤어요. 다시 던져 볼까요?'); } }
}

// ── 곤충 ──
function net(b) { if (!spend(1, 'bug')) return; lookAt(b.x, b.y); swing('net'); sfx('net'); if (Math.hypot(b.x - P.x, b.y - P.y) > 1.75 || Math.random() < (b.flee ? .5 - S.tools.net * .12 : .06) * (buff('aroma') ? .3 : 1)) { b.flee = 2.5; floatAt('휙! 놓쳤어요'); return; } bugs.splice(bugs.indexOf(b), 1); give(b.id); xp('bug', 9 + ITEMS[b.id].p / 7); }
function updateBugs(dt) {
  const m = cur(); if (bugs.length < (S.news.ev === 'bugs' ? 9 : 5) && !isWet(wxNow()) && !inCave() && Math.random() < dt * .7) {
    const a = Math.random() * 6.28, d = 7 + Math.random() * 6, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d, X = Math.floor(x), Y = Math.floor(y), g = m.ground(X, Y), pool = Object.values(ITEMS).filter(b => b.cat === 'bug' && b.s.includes(season()) && inTime(b.t) && (isRegion(S.map) ? b.at === S.map : !isRegion(b.at) && (b.at === 'beach') === (g === G.SAND))), W = [0, 10, 5, S.weather === 'fog' ? 4 : 1.6];
    if (pool.length && (g === G.SAND || g === G.GRASS || g === G.FOREST || g === G.SOIL) && !m.roof(X, Y) && !m.floor(X, Y)) { let q = Math.random() * pool.reduce((n, b) => n + W[b.r], 0), k = 0; while (k < pool.length - 1 && (q -= W[pool[k].r]) > 0) k++; bugs.push({ id: pool[k].id, x, y, a: 0, t: Math.random() * 9, tx: x, ty: y, flee: 0 }); } }
  const speed = P.moving ? (S.riding ? 3.4 : P.slow ? .8 : 2.1 - S.tools.net * .35) * (buff('aroma') ? .4 : 1) * (isSp('cat') ? .65 : 1) : .7;
  for (const b of bugs) { b.t += dt; const d = Math.hypot(b.x - P.x, b.y - P.y); if (d < speed && !b.flee && !(P.act?.tool === 'net')) b.flee = 1.6; if (b.flee > 0) { b.flee = Math.max(0, b.flee - dt); b.x += (b.x - P.x) / (d || 1) * dt * 4.2; b.y += (b.y - P.y) / (d || 1) * dt * 4.2; b.tx = b.x; b.ty = b.y; } else { if (Math.hypot(b.tx - b.x, b.ty - b.y) < .1) { if (Math.random() < dt * .8) { b.tx = b.x + (Math.random() - .5) * 3; b.ty = b.y + (Math.random() - .5) * 3; } } else { const l = Math.hypot(b.tx - b.x, b.ty - b.y); b.x += (b.tx - b.x) / l * dt * .9; b.y += (b.ty - b.y) / l * dt * .9; } } }
  bugs = bugs.filter(b => Math.hypot(b.x - P.x, b.y - P.y) < 17 && inTime(ITEMS[b.id].t));
}

// ── 주민 ──
function talk(n) { P.path = null; lookAt(n.x, n.y); face(n, P.x - n.x, P.y - n.y); n.wait = 3; const f = S.npc[n.id]; if (f.talk !== S.day) { f.talk = S.day; f.h += 1; } sfx('talk'); hooks.open('npc', n); }
const hearts = id => Math.min(5, Math.floor(S.npc[id].h / 10));
function giftNpc(n, k) { const f = S.npc[n.id], i = info(k), love = i.cat === n.like || (n.like === 'flower' && FLOWERS.includes(i.id)); if (!take(k)) return ''; const h0 = hearts(n.id); f.gift = S.day; f.h += love ? 6 : i.cat === 'mat' || i.cat === 'seed' ? 1 : 3; sfx('level'); if (hearts(n.id) > h0) { const c = 60 * hearts(n.id); coin(c); return `${love ? '세상에, 제가 제일 좋아하는 거예요!' : '고마워요.'} 우리 꽤 친해졌네요. 이건 작은 답례예요. (코인 +${c})`; } return love ? '세상에, 제가 제일 좋아하는 거예요! 어떻게 알았어요?' : i.cat === 'mat' ? '음... 어딘가엔 쓰겠죠? 고마워요.' : '고마워요. 잘 쓸게요!'; }
function updateNpcs(dt) { for (const n of npcs) { if (!npcHere(n)) continue; n.wait -= dt; const l = Math.hypot(n.tx - n.x, n.ty - n.y); n.moving = false; if (n.wait > 0) continue; if (l < .08) { n.wait = 2 + Math.random() * 6; const X = n.hx + (Math.random() - .5) * 2.6, Y = n.hy + (Math.random() - .5) * 2.2; if (canStand(cur(), X, Y, cur().hgt(Math.floor(n.x), Math.floor(n.y))) && canStand(cur(), (X + n.x) / 2, (Y + n.y) / 2, 0) && n.id !== 'sagong') { n.tx = X; n.ty = Y; } } else { const a = (n.tx - n.x) / l, b = (n.ty - n.y) / l; if (!canStand(cur(), n.x + a * .25, n.y + b * .25, cur().hgt(Math.floor(n.x), Math.floor(n.y)))) { n.tx = n.x; n.ty = n.y; continue; } n.x += a * dt * 1.2; n.y += b * dt * 1.2; n.moving = true; n.walkT += dt * 5; face(n, a, b); } } }
function readStele(k) { const nw = !S.stele.includes(k); if (nw) { S.stele.push(k); coin(50); sfx('level'); } hooks.open('talk', { n: '오래된 비석', say: STELES[k] + (nw ? ` (비석 ${S.stele.length}/5, 코인 +50)` : '') }); }

// ── 요리와 상표 ──
function cookPlan(style, main, adds) {
  const c = COOK[style], m = ITEMS[parse(main)[0]], fl = [m.fl, ...adds.map(a => ITEMS[parse(a)[0]].fl)], like = new Set(fl.filter(f => c.likes.includes(f))).size, dup = fl.length - new Set(fl).size, hot = fl.includes(S.news.flavor);
  const base = m.p * QMUL[parse(main)[1]] * c.mult + Object.entries(c.need || {}).reduce((n, [k, q]) => n + ITEMS[k].p * q * 1.5, 0) + adds.reduce((n, a) => n + ITEMS[parse(a)[0]].p * 1.6, 0), val = Math.round((base + 8) * (1 + like * .16 - dup * .08)); const lead = adds.length ? ITEMS[parse(adds[0])[0]].fl : null;
  return { val, like, dup, hot, name: (lead && lead !== m.fl ? FLAVORS[lead] + ' ' : '') + m.n + (style === 'jam' || style === 'tea' ? '' : ' ') + c.n, food: Math.round(c.food + adds.length * 5), key: [style, m.id, ...adds.map(a => parse(a)[0]).sort()].join('+') };
}
function cook(style, main, adds, name) {
  const need = {}; [main, ...adds].forEach(k => need[k] = (need[k] || 0) + 1); const more = Object.entries(COOK[style].need || {}); if (Object.entries(need).some(([k, n]) => have(k) < n) || more.some(([k, n]) => haveAny(k) - [main, ...adds].filter(a => parse(a)[0] === k).length < n)) return null; if (!spend(3, 'cook')) return null;
  const p = cookPlan(style, main, adds); for (const k in need) take(k, need[k]); for (const [k, n] of more) takeAny(k, n); let r = Object.values(S.recipes).find(r => r.key === p.key), fresh = !r; if (!r) { r = { id: S.rid++, key: p.key, style, main: parse(main)[0], adds: adds.map(a => parse(a)[0]), name: p.name, val: p.val, food: p.food, sold: 0 }; S.recipes[r.id] = r; } r.val = Math.max(r.val, p.val); if (name) r.name = name;
  give('dish:' + r.id, p.hot && Math.random() < .5 ? 2 : 1); S.stat.cooked++; xp('cook', 9 + p.val / 14 + (fresh ? 12 : 0)); sfx('cook'); return { r, fresh };
}
function eat(k) { const i = info(k), e = i.r?.food ? i.r.food : i.food ? i.food : { crop: 10, forage: 7, spice: 3, fish: 5, animal: i.id === 'wool' ? 0 : 12 }[i.cat] || (i.made ? 26 : { mayo: 14, cheese: 28, honey: 18 }[i.id]); if (!e || !take(k)) return; S.energy = Math.min(maxEnergy(), S.energy + e); sfx('eat'); floatAt(`체력 +${e}`, k); if (i.r?.food) setBuff(i.r); else if (i.food) setBuff({ main: i.id }); hooks.hud(); }

// ── 건축 ──
const costTxt = c => [c.w && `나무 ${c.w}`, c.s && `돌 ${c.s}`, c.c && `${c.c}코인`, ...Object.entries(c.i || {}).map(([k, n]) => `${ITEMS[k].n} ${n}`)].filter(Boolean).join(' · ') || '무료';
const canPay = c => haveAny('wood') >= (c.w || 0) && haveAny('stone') >= (c.s || 0) && S.coin >= (c.c || 0) && Object.entries(c.i || {}).every(([k, n]) => haveAny(k) >= n);
const pay = c => { if (!canPay(c)) { toast(`재료가 모자라요. (${costTxt(c)})`); sfx('no'); return false; } if (c.w) takeAny('wood', c.w); if (c.s) takeAny('stone', c.s); for (const k in c.i || {}) takeAny(k, c.i[k]); S.coin -= c.c || 0; hooks.hud(); return true; };
const refund = c => { if (c.w) give('wood', c.w, 1); if (c.s) give('stone', c.s, 1); for (const k in c.i || {}) give(k, c.i[k], 1); S.coin += c.c || 0; hooks.hud(); };
const unlocked = b => (!b.fac || (S.fac?.lv || 0) >= b.fac) && (!b.vil || (S.vil?.lv || 0) >= b.vil) && (!b.need || bookCount() >= b.need) && (!b.secret || S.secret) && (!b.mus || musN() >= b.mus) && (!b.reg || !!S.seen[b.reg]) && (!(b.tok || b.prize || b.arc || b.claw) || !!S.own[b.id]);
const NAT = ['wild', 'tuft', 'reed', 'forage', 'dig'];
function canBuild(x, y) {
  const m = cur(); if (!onFarm() || !m.in(x, y) || !buildSel) return false; if (S.map === 'coop' && !coopBuild(x, y)) return false; const i = m.i(x, y), o = m.at(x, y), w = m.g[i] === G.WATER; if (buildSel === 'erase') return !!(m.rf[i] || o || m.fl[i]);
  if (buildSel.startsWith('plan:')) { const p = PLANS[buildSel.slice(5)], H = p.rows.length, W = p.rows[0].length; for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) { const q = m.at(x + a, y + b); if (m.ground(x + a, y + b) === G.WATER || m.roof(x + a, y + b) || m.floor(x + a, y + b) || (q && !NAT.includes(q.t) && q.t !== 'drop' && q.t !== 'tree' && q.t !== 'rock' && q.t !== 'bush') || (Math.floor(P.x) === x + a && Math.floor(P.y) === y + b)) return false; } return true; }
  const b = BUILD[buildSel]; if (b.worker) return !w && !m.solid(x, y) && tamed().length < MAXW; if (b.floor) return b.floor === 9 ? !(m.fl[i] === 9) && !(o && w) : !w && m.fl[i] !== b.floor; if (b.roof) return m.rf[i] !== b.roof && (!w || !!m.fl[i]); if (w && !m.fl[i]) return false; if (o && !NAT.includes(o.t)) return false; if (b.solid && Math.floor(P.x) === x && Math.floor(P.y) === y) return false; if (m.g[i] === G.SOIL) return b.id === 'fence' || b.tab === '기계'; return true;
}
function buildAt(x, y) {
  if (!canBuild(x, y)) return false; const m = cur(), i = m.i(x, y), o = m.at(x, y);
  if (buildSel === 'erase') { if (m.rf[i]) { refund(BUILD['rf_' + ROOFS[m.rf[i]][0]].cost); m.rf[i] = 0; m.roofV++; } else if (o) { if (o.t === 'b') { if (o.id === 'barn' && room() < 4) return toast('이 집에 사는 동물이 있어서 치울 수 없어요.'), false; refund(BUILD[o.id].cost); emptyOut(o); } else if (o.t === 'drop') give(o.k, 1, 1); else if (o.t === 'tree') give('wood', 2, 1); else if (o.t === 'rock') give('stone', 2, 1); else if (o.t === 'crop' || o.t === 'boat') return false; m.del(x, y); } else { if (m.g[i] === G.WATER && Math.hypot(x + .5 - P.x, y + .5 - P.y) < 1.2) return toast('서 있는 다리는 치울 수 없어요.'), false; if (Math.abs(x - m.dock.x) < 2 && y > m.dock.y - 6 && m.fl[i] === 9) return toast('나루터 다리는 그대로 둬요.'), false; refund(BUILD['fl_' + FLOORS[m.fl[i]][0]].cost); m.fl[i] = 0; } sfx('dig'); return true; }
  if (buildSel.startsWith('plan:')) { const p = PLANS[buildSel.slice(5)]; if (!pay(p.cost)) return false; p.rows.forEach((r, v) => [...r].forEach((_, u) => { const q = m.at(x + u, y + v); if (q?.t === 'drop') { give(q.k, 1, 1); m.del(x + u, y + v); } })); stampPlan(m, p, x, y); S.stat.built += 20; sfx('build'); toast(`${josa(p.n, '을', '를')} 지었어요! 문으로 들어가 보세요.`); buildSel = null; hooks.hud(); save(); return true; }
  const b = BUILD[buildSel]; if (!pay(b.cost)) return false; if (b.worker) { const w = mkWorker(b.worker, x, y); sfx('level'); toast(`${josa(w.name, '이', '가')} 왔어요! 다가가 말을 걸어 보세요.`); S.stat.built++; return true; } if (b.floor) { if (m.fl[i]) refund(BUILD['fl_' + FLOORS[m.fl[i]][0]].cost); m.fl[i] = b.floor; if (o && NAT.includes(o.t)) m.del(x, y); } else if (b.roof) { if (m.rf[i]) refund(BUILD['rf_' + ROOFS[m.rf[i]][0]].cost); m.rf[i] = b.roof; m.roofV++; } else m.put(x, y, { t: 'b', id: b.id, r: buildRot }); S.stat.built++; sfx('build'); return true;
}

// ── 해볼 만한 일 (강요하지 않는 제안) ──
const GOALS = [
  { id: 'fish1', n: '물가에서 물고기 한 마리 낚기', ok: () => bookAll().some(i => i.cat === 'fish' && S.book[i.id]) }, { id: 'crop1', n: '씨앗을 심고 물을 줘서 수확하기', ok: () => bookAll().some(i => i.cat === 'crop' && S.book[i.id]) }, { id: 'main', n: '배를 타고 대륙에 가보기', ok: () => S.map === 'main' }, { id: 'cook1', n: '모닥불에서 첫 요리 만들기', ok: () => S.stat.cooked > 0 }, { id: 'bug1', n: '천천히 다가가 곤충 잡기', ok: () => bookAll().some(i => i.cat === 'bug' && S.book[i.id]) },
  { id: 'stall', n: '마을 가판대에 물건 올려보기', ok: () => S.stat.sold > 0 || S.stall.some(Boolean) }, { id: 'build', n: '섬에 무언가 10개 놓아보기', ok: () => S.stat.built >= 10 }, { id: 'req', n: '마을 의뢰 하나 들어주기', ok: () => S.goals.reqDone }, { id: 'house', n: '섬에 지붕 있는 집 짓기', ok: () => M.isle.rf.some(Boolean) }, { id: 'dig', n: '삽으로 땅 모양 20번 바꾸기', ok: () => S.stat.dug >= 20 },
  { id: 'heart', n: '주민 한 명과 친해지기', ok: () => NPCS.some(n => hearts(n.id) >= 1) }, { id: 'book', n: '도감 15종 채우기', ok: () => bookCount() >= 15 }, { id: 'brand', n: '내 요리의 이름값 올리기', ok: () => Object.values(S.recipes).some(r => fame(r) > 0) }, { id: 'stele', n: '대륙 어딘가의 오래된 비석 찾기', ok: () => S.stele.length > 0 }, { id: 'spring', n: '비석 다섯 개의 비밀 풀기', ok: () => S.secret }, { id: 'harb', n: '동쪽 길을 따라 항구 도시 가보기', ok: () => S.harb }, { id: 'cave', n: '동굴에서 광석 캐기', ok: () => ['copper', 'coal', 'iron'].some(k => S.book[k]) }, { id: 'chest', n: '보관 상자 옆에 기계 붙여 보기', ok: () => autoList().some(({ o, x, y }) => MACH[o.id] && [0, 1, 2, 3].some(d => nb(x, y, d)?.id === 'chest')) }, { id: 'squir', n: '놀러 온 다람쥐에게 과일 주기', ok: () => S.workers.some(w => w.kind === 'gather' && !w.wild) }, { id: 'ani', n: '동물 가족 맞이하기', ok: () => S.animals.length > 0 }, { id: 'robot', n: '로봇 일꾼 만들기', ok: () => S.workers.some(w => w.kind !== 'gather') }, { id: 'mus', n: '박물관에 5점 기증하기', ok: () => musN() >= 5 }, { id: 'belt', n: '벨트 10칸 이어 보기', ok: () => autoList().filter(a => a.o.id === 'belt').length >= 10 }, { id: 'deep', n: '동굴 지하 10층 가보기', ok: () => S.best >= 10 }, { id: 'fruit', n: '과일나무 한 그루 심기', ok: () => [...M.isle.obj.values()].some(o => o.t === 'b' && BUILD[o.id].fruit) }, { id: 'buff', n: '요리를 먹고 힘내기', ok: () => !!S.buff }, { id: 'honey', n: '벌통에서 꿀 얻기', ok: () => haveAny('honey') > 0 }, { id: 'tmap', n: '보물 지도의 X를 찾아 파기', ok: () => (S.stat.treasure || 0) > 0 }, { id: 'green', n: '유리 지붕을 덮은 온실 갖기', ok: () => M.isle.rf.includes(GLASSROOF) }, { id: 'gem', n: '보석으로 브로치 만들기', ok: () => Object.keys(S.inv).some(k => k.startsWith('cut:')) }, { id: 'diam', n: '금강석 찾기', ok: () => !!S.book.diamond }, { id: 'book2', n: '도감 전부 채우기', ok: () => bookCount() >= bookAll().length },
];
function checkGoals() { for (const g of GOALS) if (!S.goals[g.id] && g.ok()) { S.goals[g.id] = 1; coin(60); toast(`해냈어요: ${g.n} (코인 +60)`); } }

function update(dt) {
  tick(dt * 1440 / DAY_SECONDS); if (S.t >= DAY_END) { report = {}; newDay(false); report = null; toast(`새 아침이에요. ${SEASONS[season()]} ${dayOf()}일`); }
  if (P.act) { P.act.t += dt; if (P.act.t > P.act.d) P.act = null; } S.energy = Math.min(maxEnergy(), S.energy + dt * (P.sit ? inSpa() ? 7 : 1.2 : .06)); updateNpcs(dt); updateFest(dt); if (S.map === 'main') { if (!S.harb && Math.hypot(P.x - HARB.x, P.y - HARB.y) < 14) { S.harb = 1; sfx('level'); toast('항구 도시를 발견했어요! 이제 배로 바로 올 수 있어요.'); } } updateBugs(dt);
  if (fishing) { const f = fishing; f.t += dt; if (f.phase === 'wait' && f.t > f.wait) startRing(); if (f.phase === 'ring') { f.a = (f.a + f.dir * f.spd * dt + 12.566) % 6.2832; if (f.t > 40) { fishing = null; toast('물고기가 달아났어요.'); } } if (f.phase === 'got' && f.t > 1) fishing = null; }
  for (const f of floats) f.t += dt; floats = floats.filter(f => f.t < 1.8);
}
