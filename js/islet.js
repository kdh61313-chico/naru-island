'use strict';
// ───────── 1.6 규칙: 떠도는 작은 섬과 바닷속 ─────────
// 섬은 날마다 세 곳이 정해지고(islesOn), 모양은 씨앗 수(seed)로 만든다. 한 번 주운 것은 섬마다 따로 기억한다.
const IW = 50, DW = 58, inSea = () => inIslet() || inDeep(), airMax = () => TANKS[S.sea.tank].air;
Object.assign(NPC4, { haerang: ['main', HARB.x + 11.5, HARB.y + .5], ttorang: ['main', HARB.x + 12.5, HARB.y - 13.5] });
REGLAB.islet = []; REGLAB.deep = [[DW / 2, DW / 2, '바닷속', 99]];
Object.assign(SFX, { bubble: () => { tone(420, .1, 'sine', .14, 0, 820); tone(620, .1, 'sine', .1, .08, 1100); }, splash: () => { hiss(.35, 900, .4); hiss(.25, 2600, .2, .06); }, clam: () => { hiss(.05, 600, .5); tone(160, .09, 'triangle', .3, 0, 90); }, sing0: () => tone(330, .6, 'sine', .26), sing1: () => tone(392, .6, 'sine', .26), sing2: () => tone(494, .6, 'sine', .26), sing3: () => tone(659, .6, 'sine', .26) });

function makeIslet(k, seed) {
  const W = IW, m = new GMap('islet', W, W), q = ISLES[k], r = rngOf(seed * 7919 + 3), c = W / 2, e = r() * 90; m.kind = k; m.seed = seed;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = m.i(x, y), d = Math.hypot(x - c, (y - c) * 1.06) + (fbm(x / 7 + e, y / 7, 61) - .5) * 11; if (d > q.r) continue; m.g[i] = d > q.r - q.sand ? G.SAND : fbm(x / 6 + e, y / 6, 63) > .56 ? G.FOREST : G.GRASS; if (q.hill && d < q.r - q.sand - 3) m.z[i] = clamp(Math.floor((fbm(x / 8 + e, y / 8, 65) - .42) * 7), 0, 2); }
  for (let y = 0; y < 5; y++) for (let x = -3; x < 5; x++) { const i = m.i(c + x, c - 2 + y); m.z[i] = 0; if (m.g[i] === G.WATER) m.g[i] = G.SAND; }
  // 나루터까지 내려가는 모랫길
  let dy = c; while (m.ground(c, dy) !== G.WATER || m.ground(c, dy + 1) !== G.WATER) dy++; for (let y = c; y < dy; y++) for (let x = c - 1; x < c + 3; x++) { const i = m.i(x, y); if (m.g[i] === G.WATER) m.g[i] = G.SAND; m.z[i] = 0; } for (let n = -1; n < 5; n++) for (const a of [0, 1]) { const i = m.i(c + a, dy + n); m.fl[i] = 9; m.z[i] = 0; } m.obj.set(m.i(c + 2, dy + 3), { t: 'boat' }); m.dock = { x: c, y: dy + 3 }; m.spawn = [c + 1, dy - 1.5];
  // 잠수대: 나루터 옆 물가
  { let best = null; for (let y = 3; y < W - 3; y++) for (let x = 3; x < W - 3; x++) { const i = m.i(x, y); if (m.g[i] !== G.SAND || m.fl[i] || Math.abs(x - c) < 4 || ![[1, 0], [0, 1]].some(([a, b]) => m.ground(x + a, y + b) === G.WATER)) continue; const d = Math.hypot(x - c - 7, y - dy + 3); if (!best || d < best[0]) best = [d, x, y]; } m.dive = best.slice(1); }
  const put = (x, y, o) => { x = Math.round(x); y = Math.round(y); const i = m.i(x, y); if (m.in(x, y) && m.g[i] !== G.WATER && !m.obj.has(i) && !m.fl[i] && !(Math.abs(x - c - .5) < 2.5 && y > c)) { m.obj.set(i, o); return i; } }; m.obj.set(m.i(...m.dive), { t: 'dive' });
  if (k === 'wreck') { for (let y = -2; y <= 1; y++) for (let x = -2; x <= 1; x++) { const i = m.i(c - 6 + x, c - 2 + y); m.g[i] = G.SAND; m.z[i] = 0; m.obj.set(i, x === 1 && y === 1 ? { t: 'wreck' } : { t: 'block' }); } for (const [x, y] of [[-3, -5], [-10, -2], [-3, 3]]) { const i = m.i(c + x, c + y); m.z[i] = 0; if (m.g[i] === G.WATER) m.g[i] = G.SAND; m.obj.set(i, { t: 'chest5', q: .7 }); } }
  if (k === 'stone') { for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) if (Math.hypot(x, y) < 4.6) { const i = m.i(c + x, c - 4 + y); m.g[i] = G.GRASS; m.z[i] = 0; m.obj.delete(i); if (Math.hypot(x, y) < 3.6 && hash(x, y, 67) > .2) m.fl[i] = FLOORS.findIndex(f => f?.[0] === 'slate'); } m.obj.set(m.i(c, c - 4), { t: 'altar' }); [[-3, 0], [0, -3], [3, 0], [0, 3]].forEach(([x, y], n) => m.obj.set(m.i(c + x, c - 4 + y), { t: 'sing', k: n })); }
  const dens = k === 'fruit' ? .07 : .035; for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) { const g = m.ground(x, y), a = r(), v = Math.floor(r() * 3); if (g === G.WATER || Math.hypot(x - m.dive[0], y - m.dive[1]) < 2.2) continue; if (g === G.SAND) { if (a < .035) put(x, y, { t: 'tree', k: 'palm', v: v % 2 }); else if (a > .985) put(x, y, { t: 'rock', v }); } else if (a < dens) put(x, y, { t: 'tree', k: 'palm', v: v % 2 }); else if (a > .985) put(x, y, { t: 'rock', v }); else if (a > (k === 'flower' ? .6 : .9)) put(x, y, { t: 'wild', v }); else if (a > (k === 'flower' ? .4 : .7)) put(x, y, { t: 'tuft', v }); else if (k === 'crystal' && a > .67) put(x, y, { t: 'cryst', v }); }
  m.roofV = 1; m.base = new Map(m.obj); m.walk = reachFrom(m, c, dy - 1); return m;
}
function makeDeep(k, seed) {
  const W = DW, m = new GMap('deep', W, W), r = rngOf(seed * 6007 + 11), c = W / 2, e = r() * 90; m.seed = seed;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = m.i(x, y), d = Math.hypot(x - c, y - c) + (fbm(x / 7 + e, y / 7, 71) - .5) * 15, a = fbm(x / 5.5 + e, y / 5.5, 73), near = Math.hypot(x - c, y - c - 14) < 5; m.g[i] = !near && (d > 25 || a > .655) ? G.WALL : fbm(x / 7, y / 7 + e, 75) > .52 ? G.GRASS : G.SAND; }
  const at = m.i(c, c + 14); m.obj.set(at, { t: 'rope' }); m.dock = { x: c, y: c + 14 }; m.spawn = [c + .5, c + 15.5]; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (m.ground(x, y) === G.WALL) m.z[m.i(x, y)] = 0; m.walk = reachFrom(m, c, c + 15);
  const near = (x, y, d) => Math.hypot(x - c, y - c - 14) < d, spot = []; for (let n = 0, v = 0; n < 9000 && v < 9; n++) { const x = Math.floor(r() * W), y = Math.floor(r() * W), i = m.i(x, y); if (!m.walk[i] || m.obj.has(i) || near(x, y, 5) || spot.some(p => Math.hypot(p[0] - x, p[1] - y) < 9)) continue; spot.push([x, y]); m.obj.set(i, { t: 'vent' }); v++; }
  for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) { const i = m.i(x, y), a = r(), v = Math.floor(r() * 4); if (!m.walk[i] || m.obj.has(i) || near(x, y, 2.4)) continue; if (m.g[i] === G.GRASS) { if (a < .2) m.obj.set(i, { t: 'kelp', v: v % 3 }); else if (a > .975) m.obj.set(i, { t: 'reef', v }); } else if (a < .05) m.obj.set(i, { t: 'reef', v }); else if (a > .985) m.obj.set(i, { t: 'kelp', v: v % 3 }); }
  m.roofV = 1; m.base = new Map(m.obj); m.walk = reachFrom(m, c, c + 15); return m;
}
{ const old = loadRegion; loadRegion = id => {
  if (id !== 'islet' && id !== 'deep') return old(id); const q = S.sea; q.at ||= islesOn(S.day)[0].seed; let m = M[id]; if (!m || m.seed !== q.at) m = M[id] = (id === 'islet' ? makeIslet : makeDeep)(q.k, q.at); if (id === 'islet') REGLAB.islet = [[IW / 2, IW / 2, ISLES[q.k].n, 99], [...m.dive, '잠수대', 0]];
  const W = m.w, gone = new Set(S.gone[id[0] + q.at] || []), r = rngOf(q.at * 401 + (id === 'deep' ? 9 : 5)); m.obj = new Map(m.base); m.objV++; for (const o of m.obj.values()) { delete o.hp; delete o.shake; delete o.on; delete o.lit; }
  const L = []; const want = (o, n) => { for (let k = 0; k < n; k++) L.push(typeof o === 'function' ? o(r()) : { ...o }); }, F = (...a) => q => ({ t: 'forage', id: a[Math.floor(q * a.length)] }), O = (...a) => q => ({ t: 'ore', id: a[Math.floor(q * a.length)] });
  if (id === 'deep') { want(F('seagrape', 'redcoral', 'sponge'), 20); want({ t: 'clam' }, 7); want({ t: 'chest5', q: .8 }, 2); want({ t: 'dig' }, 5); want(O('quartz', 'silver', 'sapphire'), 5); }
  else { want({ t: 'chest5', q: .4 }, q.k === 'wreck' ? 0 : 1); want(F('hibiscus'), q.k === 'flower' ? 9 : 3); want(F('mango', 'banana'), q.k === 'fruit' ? 18 : 4); if (q.k === 'crystal') want(O('quartz', 'amethyst', 'quartz', 'sapphire', 'opal'), 13); want({ t: 'dig' }, q.k === 'shell' ? 9 : q.k === 'wreck' ? 6 : 2); want(F('shell', 'conch', 'starfish'), q.k === 'shell' ? 14 : 4); }
  for (let n = 0, j = 0; j < L.length && n < 9000; n++) { const i = Math.floor(r() * m.g.length), x = i % W, y = i / W | 0, o = L[j], b = m.obj.get(i), g = m.g[i]; if (!m.walk[i] || m.fl[i] || b && !['tuft', 'wild', 'kelp'].includes(b.t) || Math.hypot(x - m.spawn[0], y - m.spawn[1]) < 4) continue; if (id === 'islet' && ((['dig'].includes(o.t) || ['shell', 'conch', 'starfish'].includes(o.id)) !== (g === G.SAND))) { if (n % 40) continue; } j++; if (!gone.has(i) && !(S.map === id && Math.hypot(x + .5 - P.x, y + .5 - P.y) < 1.2)) m.obj.set(i, o); }
  for (const i of gone) if (['tree', 'rock', 'chest5', 'cryst'].includes(m.obj.get(i)?.t)) m.obj.delete(i); if (id === 'islet' && S.sea.sang === q.at) for (const o of m.obj.values()) if (o.t === 'altar') o.on = 1; return m; }; }

// ── 오가기 ──
function moveTo(id, f, at) { stand(); routing = null; hooks.fade(() => { coopOut(); f && f(); S.map = id; loadRegion(id); [P.x, P.y] = at ? at() : M[id].spawn; P.dx = 0; P.dy = at ? 1 : -1; P.path = null; bugs = []; fishing = null; S.riding = false; mode = 'hand'; cam.snap = true; save(); hooks.hud(); }); }
function goIslet(c) { sfx('splash'); moveTo('islet', () => { S.sea.k = c.k; S.sea.at = c.seed; Sing = null; if (!S.sea.seen[c.k]) { S.sea.seen[c.k] = 1; coin(80); toast(`${ISLES[c.k].n}에 처음 왔어요! (코인 +80)`); if (!S.seen.islet) { S.seen.islet = 1; hooks.open('isleth'); } } S.sea.n++; }); }
function goDeep() { if (S.energy < 4) return toast('지쳐서 잠수할 수 없어요. 뭐라도 먹고 올까요?'); sfx('splash'); moveTo('deep', () => { S.sea.air = airMax(); if (!S.seen.deep) { S.seen.deep = 1; coin(100); hooks.open('deeph'); } }); }
function surface(out) { if (busy) return; sfx('splash'); moveTo('islet', () => out && toast('숨이 차서 물 위로 떠올랐어요. 잃은 것은 없어요.'), () => { const m = M.islet, [x, y] = m.dive; for (const [a, b] of [[-1, 0], [0, -1], [-1, -1], [1, 0], [0, 1], [1, -1], [-1, 1]]) if (m.walk[m.i(x + a, y + b)] && canStand(m, x + a + .5, y + b + .5, m.hgt(x, y))) return [x + a + .5, y + b + .5]; return m.spawn; }); }
{ const old = travel; travel = to => (to === 'islet' ? hooks.open('chart') : old(to)); const rb = rideBike; rideBike = () => { if (inDeep()) return toast('바닷속에서는 자전거를 탈 수 없어요.'); rb(); }; }

// ── 숨 ──
let airWarn = 0, bubT = 0;
{ const old = update; update = dt => { old(dt); if (Sing && inIslet()) singTick(dt); if (!inDeep() || busy) return; const m = cur(), q = S.sea; let v = false; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (m.at(Math.floor(P.x) + x, Math.floor(P.y) + y)?.t === 'vent') v = true;
  const a0 = q.air; q.air = clamp(q.air + dt * (v ? 34 : -1), 0, airMax()); if (v && a0 < airMax() - 4 && Math.random() < dt * 4) sfx('bubble'); if (q.air < 18 && a0 >= 18) { sfx('no'); toast('숨이 얼마 안 남았어요. 물방울이 솟는 곳이나 밧줄로 가세요!'); }
  if ((bubT -= dt) < 0) { bubT = 1.1 + Math.random(); burst(P.x, P.y, zOf(P.x, P.y) + 22, 3, BUB); } if (q.air <= 0) surface(true); }; }
const BUB = { c: '#d8f8ff', v: 5, up: 26, g: -14, d: 1.7, w: 6, n: 1 };
{ const old = move; move = dt => old(inDeep() ? dt * .82 : dt); }

// ── 바닷속 물고기: 곤충처럼 다가가 뜰채로 잡는다 ──
{ const old = updateBugs; updateBugs = dt => {
  const px = new Map(bugs.map(b => [b, [b.x, b.y]])); old(dt); if (inDeep() && bugs.length < 11 && Math.random() < dt * 2.4) { const m = cur(), a = Math.random() * 6.28, d = 6 + Math.random() * 8, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d, L = Object.values(ITEMS).filter(f => f.w === 'deep'), W = [0, 10, 4, 1.3]; if (m.in(Math.floor(x), Math.floor(y)) && m.ground(Math.floor(x), Math.floor(y)) !== G.WALL) { let q = Math.random() * L.reduce((n, f) => n + W[f.r], 0), k = 0; while (k < L.length - 1 && (q -= W[L[k].r]) > 0) k++; const n = L[k].r === 1 ? 1 + Math.floor(Math.random() * 3) : 1; for (let j = 0; j < n; j++) { const X = x + (Math.random() - .5) * 1.6, Y = y + (Math.random() - .5) * 1.6; if (m.ground(Math.floor(X), Math.floor(Y)) !== G.WALL) bugs.push({ id: L[k].id, x: X, y: Y, a: 0, t: Math.random() * 9, tx: X, ty: Y, flee: 0 }); } } }
  if (inDeep()) for (const b of bugs) { const p = px.get(b); if (!p) continue; if (cur().ground(Math.floor(b.x), Math.floor(b.y)) === G.WALL) { [b.x, b.y] = p; b.tx = b.x; b.ty = b.y; b.flee = Math.min(b.flee, .3); } const d = b.x - b.y - p[0] + p[1]; if (Math.abs(d) > .002) b.sx = d; } }; }
{ const old = bugSprite; bugSprite = (it, f) => (it.cat === 'fish' ? iconSprite(it.id) : old(it, f)); }

// ── 큰 조개: 벌어졌을 때만 손을 넣는다 ──
const clamOpen = (x, y) => { const t = (T * .55 + hash(x, y, 81) * 6) % 3; return t < 1.5 ? 0 : t < 1.75 || t > 2.75 ? 1 : 2; };
function takePearl(o, x, y) { swing('hand'); if (clamOpen(x, y) < 2) { o.shake = 1; sfx('clam'); floatAt('콱! 닫혀 있어요'); return S.sea.air = Math.max(1, S.sea.air - 5); } if (!spend(2, 'gather')) return; markGone(x, y); cur().del(x, y); sfx('level'); give(Math.random() < .14 ? 'blackpearl' : 'pearl'); xp('gather', 24); burst(x + .5, y + .5, 8, 12, BUB); }
function openChest6(o, x, y) { o.on = 1; o.shake = 1; markGone(x, y); swing('hand'); sfx('level'); const c = 90 + Math.floor(Math.random() * 160 * (1 + o.q)); coin(c); floatAt(`코인 +${c}`); give(Math.random() < .55 ? pick(RELIC4[S.map]) : pick(['pearl', 'opal', 'sapphire', 'amethyst'])); }

// ── 노래하는 돌 ──
let Sing = null; // { seq, n: 눌러야 할 차례, play: 들려주는 자리, t, round }
function singStart() { if (S.sea.sang === S.sea.at) return toast('돌들이 이미 만족스럽게 쉬고 있어요.'); if (Sing?.play >= 0) return; if (!Sing) Sing = { seq: [0, 0, 0].map(() => Math.floor(Math.random() * 4)), round: 0 }; Sing.play = 0; Sing.n = 0; Sing.t = .5; toast('잘 듣고 같은 순서로 만져 주세요.'); }
const singLit = k => { for (const o of cur().obj.values()) if (o.t === 'sing' && o.k === k) o.lit = T + .45; sfx('sing' + k); };
function singTick(dt) { if (!(Sing.play >= 0) || (Sing.t -= dt) > 0) return; if (Sing.play >= Sing.seq.length) { Sing.play = -1; return floatAt('이제 내 차례!'); } singLit(Sing.seq[Sing.play++]); Sing.t = .68; }
function singTouch(k) {
  singLit(k); if (!Sing || Sing.play >= 0) return; if (k !== Sing.seq[Sing.n]) { sfx('no'); Sing.seq = Sing.seq.map(() => Math.floor(Math.random() * 4)); Sing.play = 0; Sing.n = 0; Sing.t = 1.4; return toast('순서가 달라요. 새 가락을 들려줄게요.'); }
  if (++Sing.n < Sing.seq.length) return; if (++Sing.round < 3) { Sing.seq.push(Math.floor(Math.random() * 4)); Sing.play = 0; Sing.n = 0; Sing.t = 1.2; sfx('coin'); return floatAt(`${Sing.round}/3`); }
  Sing = null; S.sea.sang = S.sea.at; S.stat.sing = (S.stat.sing || 0) + 1; for (const o of cur().obj.values()) if (o.t === 'altar') o.on = 1; sfx('level'); coin(400); give('pearl', 1); quake(3); save(); hooks.open('talk', { n: '노래하는 돌', say: '네 개의 돌이 한목소리로 울리더니 제단에서 빛이 새어 나왔어요. 돌들이 고맙다는 듯 진주 하나를 내어 줍니다. (코인 +400)' });
}

// ── 만지기 ──
{ const old = actionAt; actionAt = (x, y) => { const o = cur().at(x, y); if (!inSea() || !o) return old(x, y); const mk = (label, w, fn) => ({ label, x, y, w, fn });
  switch (o.t) { case 'chest5': return o.on ? null : mk('상자 열기', -.4, () => openChest6(o, x, y)); case 'boat': return mk('배 타기', -.3, () => hooks.open('boat')); case 'dive': return mk('잠수하기', -.3, goDeep); case 'rope': return mk('올라가기', -.2, () => surface()); case 'clam': return mk('진주 꺼내기', -.3, () => takePearl(o, x, y)); case 'sing': return mk('만지기', -.3, () => singTouch(o.k)); case 'altar': return mk('노래 듣기', -.2, singStart); case 'kelp': case 'reef': case 'vent': case 'block': case 'wreck': return null; } return old(x, y); }; }
GOALS.splice(-1, 0, { id: 'islet', n: '배를 타고 떠도는 작은 섬에 가보기', ok: () => S.seen.islet }, { id: 'pearl', n: '바닷속 큰 조개에서 진주 꺼내기', ok: () => S.book.pearl }, { id: 'sing', n: '노래하는 돌의 가락 따라 하기', ok: () => S.stat.sing }, { id: 'isle6', n: '작은 섬 여섯 종류 모두 가보기', ok: () => Object.keys(S.sea?.seen || {}).length >= 6 });
/** 저장한 자리에 오락실이 새로 들어섰으면 나루터로 옮긴다 */
{ const old = importSave; importSave = t => { const r = old(t); unstick(); return r; }; }
function unstick() { if (S?.map === 'main' && !P.sit && !canStand(cur(), P.x, P.y, cur().hgt(Math.floor(P.x), Math.floor(P.y)))) { P.x = cur().pier.x + 1.5; P.y = cur().pier.y + .5; } }
if (typeof S !== 'undefined' && S) unstick();

// ── 그리기 ──
document.getElementById('energy').insertAdjacentHTML('beforebegin', '<div id="air" role="meter" aria-label="숨" hidden><i></i><b></b></div>');
{ const f = hudFast; hudFast = () => { f(); const e = $('air'), on6 = inDeep() && running; if (e.hidden === on6) e.hidden = !on6; if (!on6) return; e.firstChild.style.width = S.sea.air / airMax() * 100 + '%'; const t = `숨 ${Math.ceil(S.sea.air)}초`; if (e.lastChild.textContent !== t) e.lastChild.textContent = t; e.classList.toggle('low', S.sea.air < 18); }; }
{ const old = drawObj; drawObj = (m, o, x, y, i, sx, sy, key, s, ins, lights, night) => {
  const w = o.shake && !calm ? Math.round(Math.sin(T * 50) * 2 * o.shake) : 0; if (o.shake && ['clam'].includes(o.t)) o.shake = Math.max(0, o.shake - .05);
  switch (o.t) {
    case 'block': if (inIslet()) return; break; case 'wreck': push(key + .2, shadow(60, 18), sx - 22, sy - 14); push(key + .3, wreckSprite(), sx - 24, sy + 4); return;
    case 'kelp': push(key, kelpSprite(o.v), sx, sy, false, null, { sh: calm ? 0 : Math.sin(T * 1.1 + x * .7 + y * .4) * .16 }); return; case 'reef': push(key - .3, shadow(14, 5), sx, sy); push(key, reefSprite(o.v), sx, sy); if ((x * 7 + y * 3) % 5 === 0) lamp(lights, sx, sy - 14, 24, ['#ff9080', '#c090ff', '#ffc878', '#78f0d8'][o.v], .5); return;
    case 'vent': push(x + y + .02, ventSprite(), sx, sy); lamp(lights, sx, sy - 8, 38, '#78e8ff', .9); if (!calm) for (let k = 0; k < 6; k++) { const q = (T * .5 + k / 6 + x * .3) % 1; push(key + .3 + k * .01, bubbleS(k % 3), Math.round(sx + Math.sin(q * 9 + k * 2) * 5), Math.round(sy - 4 - q * 60)); } return;
    case 'clam': { const c = clamOpen(x, y); push(key - .3, shadow(15, 6), sx, sy); push(key, clamSprite(c), sx + w, sy); if (c === 2) lamp(lights, sx, sy - 8, 30, '#ffe8f4', .9); return; }
    case 'rope': push(key - .3, shadow(8, 3), sx, sy); push(key, ropeSprite(), sx, sy, false, null, { sh: calm ? 0 : Math.sin(T * .8) * .03 }); lamp(lights, sx, sy - 60, 70, '#b8f0ff', .8); return;
    case 'dive': push(key, diveSprite(), sx, sy + 4); return; case 'sing': { const on6 = o.lit > T; push(key - .3, shadow(13, 5), sx, sy); push(key, singSprite(o.k, on6), sx, sy - (on6 && !calm ? 2 : 0)); lamp(lights, sx, sy - 18, on6 ? 70 : 20, ['#ff9080', '#ffe070', '#80f0a0', '#90b8ff'][o.k], on6 ? 1.4 : .4); return; }
    case 'altar': push(key - .3, shadow(16, 6), sx, sy); push(key, altarSprite(o.on), sx, sy); lamp(lights, sx, sy - 22, o.on ? 60 : 24, o.on ? '#ffe880' : '#a8d8ff', .9); return;
    case 'b': if (o.id === 'neonsign' || o.id === 'jukebox' || o.id === 'bubblelamp' || o.id === 'clawbox' || /^arcade[123]/.test(o.id)) { if (!ins && m.roof(x, y)) break; lamp(lights, sx, sy - 26, m.roof(x, y) ? 38 : night ? 52 : 18, { neonsign: '#ff70c0', jukebox: '#ffc060', bubblelamp: '#70e0ff', clawbox: '#ffa0c8', arcade1: '#a090ff', arcade2: '#60c8ff', arcade3: '#ff80a0' }[o.id], m.roof(x, y) ? .45 : .8); } if (o.id === 'tikitorch') lamp(lights, sx, sy - 40, night ? 74 : 16, '#ffb050', 1);
  } old(m, o, x, y, i, sx, sy, key, s, ins, lights, night); }; }
{ const old = overlay; overlay = (CX, CY) => { if (inDeep() && S.sea.air < 18) { const q = (1 - S.sea.air / 18) * .55, g = ox.createRadialGradient(ov.width / 2, ov.height / 2, ov.height * .3, ov.width / 2, ov.height / 2, ov.width * .62); g.addColorStop(0, 'rgba(6,20,50,0)'); g.addColorStop(1, `rgba(6,20,50,${q})`); ox.fillStyle = g; ox.fillRect(0, 0, ov.width, ov.height); } old(CX, CY); }; }
/** 바닷속의 빛: 푸르게 가라앉은 물빛에 위에서 햇살이 든다 */
{ const old = skyNow; skyNow = () => { const r = old(); if (S.map !== 'deep') return r; const n = r.uNight; return { ...r, uSunC: [.5 - n * .38, .86 - n * .6, .98 - n * .6], uAmb: [.2, .44 - n * .1, .64 - n * .1], uSky: [.16, .5, .72], uNight: Math.max(.55, n), uCloud: 0, uWet: 0, uSnow: 0, uFogC: [.03, .18, .3], fog: [.0034, 40], exp: 1.08 }; }; }

// ── 창 ──
Object.assign(OPEN5, {
  chart() { const L = islesOn(S.day); panel('오늘의 바닷길', `<p>떠도는 섬은 날마다 바뀌어요. 섬에 머무는 동안에는 사라지지 않아요.</p><div class="list">${L.map((c, n) => { const q = ISLES[c.k], here = inIslet() && S.sea.at === c.seed; return `<div class="item"><img alt="" src="${iconUrl(iconSprite(q.icon))}"><div>${q.n}${S.sea.seen[c.k] ? '' : ' <em class="new6">처음</em>'}<small>${q.d}</small></div><button type="button" class="go" data-n="${n}" ${here ? 'disabled' : ''}>${here ? '여기예요' : '가기'}</button></div>`; }).join('')}</div>`, { small: 1, bind: b => on(b, '[data-n]', d => { closePanel(); goIslet(L[d.n]); }) }); },
  isleth() { panel('떠도는 작은 섬', `<p>· 섬마다 얻을 수 있는 것이 달라요. 어딘가에 보물 상자도 있어요.</p><p>· 깃발이 꽂힌 <b>잠수대</b>에서 바닷속으로 들어갈 수 있어요.</p><p>· 돌아갈 때는 나루터의 배를 타세요.</p><div class="acts"><button type="button" class="go" id="ok">둘러보기</button></div>`, { small: 1, bind: () => { $('ok').onclick = closePanel; } }); },
  deeph() { panel('바닷속', `<p>· 아래의 <b>숨</b>이 다 되면 저절로 떠올라요. 잃는 것은 없어요.</p><p>· <b>물방울이 솟는 곳</b>에 서면 숨이 다시 차요.</p><p>· 물고기에게는 천천히 다가가 잡아요.${fine ? ' (Shift를 누르며 걷기)' : ''}</p><p>· 큰 조개는 <b>활짝 벌어졌을 때</b> 손을 넣으면 진주를 줘요.</p><p>· 올라갈 때는 빨간 부표가 달린 밧줄을 잡으세요.</p><div class="acts"><button type="button" class="go" id="ok">헤엄치기</button></div>`, { small: 1, bind: () => { $('ok').onclick = closePanel; } }); },
  tank() { const n = S.sea.tank, x = TANKS[n + 1]; panel('잠수 장비', `<p>지금: <b>${TANKS[n].n}</b> (숨 ${TANKS[n].air}초)</p>${x ? `<div class="list"><div class="item"><div>${x.n}<small>숨 ${x.air}초<br>${costTxt(x.cost)}</small></div><button type="button" class="go" id="up" ${canPay(x.cost) ? '' : 'disabled'}>바꾸기</button></div></div>` : '<p>가장 좋은 장비예요!</p>'}`, { small: 1, bind: () => { if ($('up')) $('up').onclick = () => { if (!pay(x.cost)) return; S.sea.tank++; sfx('level'); toast(`${josa(x.n, '을', '를')} 갖게 됐어요!`); save(); OPEN5.tank(); }; } }); },
});
{ const old = npcActs4; npcActs4 = (n, a) => { old(n, a); if (n.role === 'sea') { a('오늘의 바닷길', () => OPEN5.chart()); a('잠수 장비', () => OPEN5.tank()); a('바다 물건 팔기', () => openShop('sell', n)); } if (n.role === 'arcade') { a('딱지 바꾸기', () => OPEN5.arcprize()); a('놀이 설명', () => OPEN5.arcinfo()); } }; CAN_SELL.sea = ['fish', 'forage', 'ore', 'relic', 'bug']; }
