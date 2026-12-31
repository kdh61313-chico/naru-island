'use strict';
// ───────── 1.5 규칙: 공동 농장 (최대 네 명) ─────────
// 칸마다 "땅,높이,바닥,지붕|물건" 글 한 줄로 서버에 두고, 달라진 칸만 주고받는다.
// 작물은 하루가 바뀌어도 고쳐 쓰지 않도록 "물 준 날(wd)"로 적고 볼 때 자란 정도를 계산한다.
const Co = { n: '공동 농장', fid: null, on: false, m: {}, own: null, code: '', till: {}, min: 360, clkT: 0, shadow: null, norm: null, objs: new Map(), hold: new Set(), z: {}, scanT: 0, lost: 0, stash: null, day: -1, offs: [], busy: false };
const inCoop = () => S?.map === 'coop', coopSeason = () => 0, CW = 72, coDay = () => Math.floor((Co.min - 360) / 1440), coRef = (p = '') => ref(`farms/${Co.fid}${p}`);
const coopSave = () => (inCoop() ? { map: 'isle', t: Co.stash ?? S.t, x: M.isle.spawn[0], y: M.isle.spawn[1] } : {});
function coopOut() { if (!inCoop()) return; coopFlush(); Co.on = false; if (Co.stash != null) S.t = Co.stash; Co.stash = null; for (const f of Co.offs) f(); Co.offs = []; ref(`farms/${Co.fid}/z/${Net.uid}`).remove().catch(() => {}); }

// ── 칸을 글로, 글을 칸으로 ──
const FIXED = o => o && (o.t === 'boat' || o.t === 'coopbox');
function coObj(o) { if (!o || FIXED(o)) return null; const q = okObj(o); if (!q) return null; if (q.t === 'crop') { const c = ITEMS[q.id]; q.d = Math.min(q.d, c.d); if (o.f) q.f = 1; } if (q.t === 'b' && !coopOk(BUILD[q.id])) return null; return q; }
/** 지금 칸을 오늘을 기준으로 적는다 */
function coEnc(m, i) { const o = coObj(m.obj.get(i)); let t = ''; if (o) { if (o.t === 'crop') { const { t: _, v: __, d, w, ...r } = o; t = JSON.stringify({ t: 'crop', ...r, g: d, wd: w ? coDay() : -1 }); } else t = JSON.stringify(o); } return `${m.g[i]},${m.z[i]},${m.fl[i]},${m.rf[i]}|${t}`; }
function coDec(s) {
  if (typeof s !== 'string' || s.length > 240) return null; const k = s.indexOf('|'), a = s.slice(0, k).split(',').map(Number); if (k < 0 || a.length !== 4 || a.some((v, j) => !Number.isInteger(v) || v < 0 || v > [5, 3, FLOORS.length - 1, ROOFS.length - 1][j]) || a[0] < 1) return null; let o = null; if (k < s.length - 1) { let r; try { r = JSON.parse(s.slice(k + 1)); } catch (e) { return null; } if (r?.t === 'crop') { const wd = numIn(r.wd, -1, 1e6), D = coDay(), c = own(ITEMS, r.id) && ITEMS[r.id]; if (!c || c.cat !== 'crop') return null; r.d = Math.min(c.d, numIn(r.g, 0, 20) + (wd >= 0 && D > wd ? 1 : 0)); r.w = wd === D ? 1 : 0; } o = coObj(r); } return { a, o };
}
function coPut(m, i, s) { // 받은 칸을 땅에 놓는다
  const q = coDec(s); if (!q) return false; const old = m.obj.get(i), w0 = m.g[i] === G.WATER, r0 = m.rf[i]; [m.g[i], m.z[i], m.fl[i], m.rf[i]] = q.a; if (w0 !== (m.g[i] === G.WATER)) m.waterV++; if (r0 !== m.rf[i]) m.roofV++; if (FIXED(old)) return true;
  if (q.o) { if (old && old.t === q.o.t && old.id === q.o.id) { Object.assign(old, q.o); if (!q.o.f) delete old.f; } else m.obj.set(i, q.o); } else m.obj.delete(i); m.objV++; return true;
}
function coNorm() { const m = M.coop; for (let i = 0; i < m.g.length; i++) Co.norm[i] = coEnc(m, i); }
/** 하루가 바뀌면 작물만 다시 계산한다 */
function coDawn() { const m = M.coop; Co.day = coDay(); for (const [i, o] of m.obj) if (o.t === 'crop' && Co.shadow.has(i) && !Co.hold.has(i)) { coPut(m, i, Co.shadow.get(i)); Co.norm[i] = coEnc(m, i); } }

// ── 만들기, 들어가기, 나가기 ──
const coCode = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(8)); return [...r].map(v => A[v % 32]).join(''); };
const coErr = (e, t) => { console.warn('coop', e.code || e.message); toast(t || '서버에 전해지지 않았어요. 잠시 뒤 다시 해 주세요.'); sfx('no'); return false; };
async function coopMake(name) {
  if (S.coop || !netOn() || Co.busy) return false; Co.busy = true; const n = clean(name, 10) || '함께 농장', m = makeIsland('farmer', Math.floor(Math.random() * 1e6)), d = packMap(m); d.obj = d.obj.map(([i, o]) => [i, okObj(o)]).filter(e => e[1] && (e[1].t !== 'b' || coopOk(BUILD[e[1].id]))); const f = ref('farms').push().key, code = coCode();
  let bx = null; for (let r = 2; r < 9 && !bx; r++) for (let a = -r; a <= r && !bx; a++) for (let b = -r; b <= r; b++) { const x = Math.floor(m.spawn[0]) + a, y = Math.floor(m.spawn[1]) + b; if (Math.hypot(a, b) > 1.9 && m.ground(x, y) === G.GRASS && !m.at(x, y) && !m.fl[m.i(x, y)]) { bx = m.i(x, y); break; } } d.box = bx;
  try { await within(ref().update({ [`farms/${f}`]: { n, own: Net.uid, code, m: { 0: { u: Net.uid, n: okName(S.name), k: code } }, base: JSON.stringify(d), clk: { m: 360, t: NOW() } }, [`codes/${code}`]: f }), 12000); S.coop = { f, n }; save(); return true; } catch (e) { return coErr(e); } finally { Co.busy = false; }
}
async function coopJoin(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 8) { toast('초대 글자는 여덟 자예요.'); return false; } if (S.coop || Co.busy) return false; Co.busy = true;
  try { const f = (await within(ref('codes/' + code).once('value'), 9000)).val(); if (typeof f !== 'string') { toast('그런 초대 글자가 없어요. 다시 확인해 주세요.'); sfx('no'); return false; }
    for (const i of [0, 1, 2, 3]) { try { await within(ref(`farms/${f}/m/${i}`).set({ u: Net.uid, n: okName(S.name), k: code }), 9000); const n = clean((await ref(`farms/${f}/n`).once('value')).val(), 10); S.coop = { f, n: n || '공동 농장' }; save(); return true; } catch (e) { if (!/permission/i.test((e.code || '') + e.message)) throw e; } }
    // 다시 들어온 식구일 수도 있다
    try { const v = (await ref(`farms/${f}/n`).once('value')).val(); if (v) { S.coop = { f, n: clean(v, 10) }; save(); return true; } } catch (e) { /* 식구가 아님 */ }
    toast('자리가 없거나 들어갈 수 없는 농장이에요. 한 농장은 네 명까지예요.'); sfx('no'); return false; } catch (e) { return coErr(e); } finally { Co.busy = false; }
}
function coopGone(msg) { S.coop = null; Co.m = {}; if (inCoop()) coopHome(msg); else { toast(msg); save(); } hooks.net?.(); }
function coopHome(msg) { if (!inCoop() || Co.going) return; Co.going = true; closePanel(); hooks.fade(() => { coopOut(); Co.going = false; S.map = 'isle'; [P.x, P.y] = M.isle.spawn; P.path = null; P.sit = null; fishing = null; bugs = []; mode = 'hand'; save(); hooks.hud(); if (msg) toast(msg); }); }
async function coopGo() {
  if (!S.coop || !netOn() || Co.busy || inCoop()) return false; Co.busy = true; Co.fid = S.coop.f;
  try {
    const [b, c, n] = await within(Promise.all(['base', 'clk', 'n'].map(k => coRef('/' + k).once('value'))), 15000); if (!b.exists()) throw new Error('permission none'); const d = JSON.parse(b.val()), txt = JSON.stringify({ d }), m = openVisit(txt); m.id = 'coop'; m.animals = m.workers = [];
    m.spawn = [numIn(d.spawn?.[0], 3, CW - 4, 36), numIn(d.spawn?.[1], 3, CW - 4, 36)]; if (Number.isInteger(d.box) && d.box > 0 && d.box < CW * CW) m.obj.set(d.box, { t: 'coopbox' }); Co.n = clean(n.val(), 10) || '공동 농장'; S.coop.n = Co.n; Co.min = numIn(c.val()?.m, 360, 1e8, 360); M.coop = m; Co.shadow = new Map(); Co.norm = new Array(CW * CW); Co.hold = new Set(); Co.day = coDay(); coNorm();
    const cells = (await within(coRef('/cells').once('value'), 15000)).val() || {}; for (const k in cells) if (coCell(k, cells[k])) { /* 놓음 */ }
    Co.busy = false; closePanel(); if (P.sit) stand(); hooks.fade(() => { Co.stash = S.t; S.map = 'coop'; Co.on = true; Co.lost = 0; Co.leadT = 0; S.riding = false; mode = 'hand'; routing = null; [P.x, P.y] = m.spawn; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) if (!m.solid(Math.floor(m.spawn[0]) + a, Math.floor(m.spawn[1]) + b)) { P.x = Math.floor(m.spawn[0]) + a + .5; P.y = Math.floor(m.spawn[1]) + b + .5; break; } P.path = null; bugs = []; fishing = null; S.stat.coop = 1; coListen(); netZone(); hooks.hud(); toast(`${Co.n}에 왔어요. 거둔 것은 함께 쓰는 상자로 들어가요.`); }); return true;
  } catch (e) { Co.busy = false; if (/permission/i.test((e.code || '') + e.message)) { coopGone('이 농장의 식구가 아니게 되었어요.'); return false; } return coErr(e, '농장에 닿지 못했어요. 잠시 뒤 다시 해 주세요.'); }
}
function coListen() {
  const add = (p, ev, f) => { const r = coRef(p), g = s => { if (Co.on) f(s); }; r.on(ev, g, () => coopGone('이 농장의 식구가 아니게 되었어요.')); Co.offs.push(() => r.off(ev, g)); }, cell = s => coCell(+s.key, s.val());
  add('/cells', 'child_added', cell); add('/cells', 'child_changed', cell); add('/m', 'value', s => { Co.m = s.val() || {}; hooks.net?.(); }); add('/own', 'value', s => { Co.own = s.val(); }); add('/code', 'value', s => { Co.code = String(s.val() || '').slice(0, 8); }); add('/till', 'value', s => { Co.till = s.val() || {}; coPay(); if (panelOpen === '함께 쓰는 상자' && !Co.selling) hooks.open('coopbox'); }); add('/z', 'value', s => { Co.z = s.val() || {}; coSleepCheck(); });
  add('/clk', 'value', s => { const v = s.val(), m = numIn(v?.m, 360, 1e8, 360); if (m > Co.min + 200) { Co.min = m; coMorning(); } else if (Math.abs(m - Co.min) > 3 && !coLead()) Co.min = m; });
}
/** 서버에서 온 칸. 아직 못 보낸 내 변경이 있어도 서버의 것이 이긴다 */
function coCell(i, s) { i = +i; if (!Number.isInteger(i) || i < 0 || i >= CW * CW || Co.shadow.get(i) === s) return false; const m = M.coop; if (Co.hold.has(i)) { Co.shadow.set(i, s); return false; } if (!coPut(m, i, s)) return false; Co.shadow.set(i, s); Co.norm[i] = coEnc(m, i); const x = Math.floor(P.x), y = Math.floor(P.y); if (inCoop() && i === m.i(x, y) && (m.solid(x, y) || m.ground(x, y) === G.WATER && !m.fl[i])) [P.x, P.y] = m.spawn; return true; }
/** 내가 바꾼 칸을 찾아 보낸다 */
function coopFlush() {
  if (!Co.on || !M.coop) return; const m = M.coop, up = {}, L = []; for (let i = 0; i < m.g.length && L.length < 150; i++) { if (Co.hold.has(i)) continue; const e = coEnc(m, i); if (e !== Co.norm[i]) { up[i] = e; L.push([i, e, Co.norm[i], Co.shadow.get(i)]); Co.norm[i] = e; Co.shadow.set(i, e); } } if (!L.length) return;
  coRef('/cells').update(up).catch(e => { for (const [i, now, n, s] of L) if (Co.shadow.get(i) === now) { coPut(m, i, n); Co.norm[i] = coEnc(m, i); if (s) Co.shadow.set(i, s); else Co.shadow.delete(i); } coErr(e, '바꾼 것이 전해지지 않아 되돌렸어요.'); });
}

// ── 농장의 시계: 가장 앞선 한 사람이 맞추고 나머지가 따른다 ──
const coLead = () => ![...Net.others.keys()].some(k => k < Net.uid);
function coopTick(dt) {
  if (!inCoop()) { if (Co.on) Co.on = false; return; } Co.min += dt * 1.2; S.t = 360 + (Co.min - 360) % 1440; if (coDay() !== Co.day) coDawn();
  if ((Co.scanT -= dt) <= 0) { Co.scanT = .4; coopFlush(); } if ((Co.leadT = (Co.leadT || 0) - dt) <= 0) { Co.leadT = 10; if (netOn() && Net.room && coLead()) coRef('/clk').set({ m: Math.round(Co.min * 10) / 10, t: NOW() }).catch(() => {}); }
  if (!netOn() || !Net.room) { if ((Co.lost += dt) > 12) coopHome('연결이 끊겨서 내 섬으로 돌아왔어요.'); } else Co.lost = 0;
}
function coMorning() { Co.day = -1; coDawn(); S.energy = maxEnergy(); if (panelOpen === '잠자리') closePanel(); sfx('level'); toast('함께 자고 일어났어요. 새 아침이에요!'); if (Co.z[Net.uid]) coRef('/z/' + Net.uid).remove().catch(() => {}); hooks.hud(); }
function coopSleep(on) { coRef('/z/' + Net.uid).set(on ? coDay() : null).catch(e => coErr(e)); }
function coSleepCheck() { if (!Co.on || !coLead()) return; const D = coDay(), all = [Net.uid, ...Net.others.keys()]; if (all.every(u => Co.z[u] === D)) coRef('/clk').set({ m: 360 + (D + 1) * 1440, t: NOW() }).catch(() => {}); if (panelOpen === '잠자리') hooks.open('sleep'); }

// ── 거두기: 두 사람이 한꺼번에 거둬도 한 번만 들어간다 ──
const boxKey = k => /^[a-z_]+(:[a-z]+)?(\*[1-3])?$/.test(k), coBox = () => Object.entries(Co.till.box || {}).filter(([k, n]) => okItem({ k })?.key && n > 0);
const boxPrice = k => { const [id, q] = parse(k), i = info(id); return Math.round((i.p || price(id)) * QMUL[q]); };
function boxAdd(k, n) { return coRef('/till/box/' + k).set(firebase.database.ServerValue.increment(n)); }
{ const old = harvest; harvest = (o, x, y) => {
  if (!inCoop()) return old(o, x, y); const m = M.coop, i = m.i(x, y); if (Co.hold.has(i)) return; coopFlush(); const was = Co.shadow.get(i); if (!was) return; Co.hold.add(i); const got = [], g0 = give; give = (k, n = 1) => got.push([k, n]); try { old(o, x, y); } finally { give = g0; } const next = coEnc(m, i);
  coRef('/cells/' + i).transaction(c => (c === was ? next : undefined)).then(async r => { Co.hold.delete(i); if (!r.committed) throw new Error('raced'); Co.shadow.set(i, next); Co.norm[i] = coEnc(m, i); for (const [k, n] of got) { floatAt(`${nameOf(k)} +${n}`, k); await boxAdd(k, n); } }).catch(e => { Co.hold.delete(i); const s = Co.shadow.get(i); if (s) { coPut(m, i, s); Co.norm[i] = coEnc(m, i); } if (e.message === 'raced') toast('방금 다른 식구가 거뒀어요.'); else coErr(e); }); }; }
async function coopGive(k, n) { if (isDish(k) || !boxKey(k) || !take(k, n)) return false; try { await boxAdd(k, n); save(); return true; } catch (e) { give(k, n, 1); return coErr(e); } }
/** 상자를 한꺼번에 팔아 식구 수만큼 똑같이 나눈다 */
async function coopSell() {
  if (Co.selling) return false; Co.selling = true; try { let sum = 0, each = 0; const U = [...new Set(Object.values(Co.m).map(v => v?.u).filter(u => typeof u === 'string'))]; const r = await coRef('/till').transaction(t => { if (!t) return t; sum = 0; for (const [k, n] of Object.entries(t.box || {})) if (okItem({ k })?.key) sum += boxPrice(k) * numIn(n, 0, 9999); each = Math.floor(sum / U.length); if (!each) return; const pay = { ...(t.pay || {}) }; for (const u of U) pay[u] = Math.min(9e5, numIn(pay[u], 0, 9e5) + each); return { pay }; });
    if (!r.committed || !each) { toast('팔 것이 없어요.'); return false; } sfx('coin'); toast(`${sum.toLocaleString()}코인에 팔았어요. ${U.length > 1 ? `${U.length}명이 ${each.toLocaleString()}코인씩 나눠 가져요.` : ''}`); return true; } catch (e) { return coErr(e); } finally { Co.selling = false; }
}
/** 내 몫 받기 */
async function coPay() { const n = Co.till.pay?.[Net.uid]; if (!n || Co.paying) return; Co.paying = true; let c = 0; try { const r = await coRef('/till/pay/' + Net.uid).transaction(v => { c = v || 0; return null; }); if (r.committed && c > 0) { c = Math.floor(numIn(c, 0, 9e5)); coin(c); xp('trade', c / 45); toast(`공동 농장에서 내 몫 ${c.toLocaleString()}코인을 받았어요.`); save(); } } catch (e) { /* 다음에 다시 */ } finally { Co.paying = false; } }

// ── 식구 관리 ──
async function coopLeave() {
  if (!S.coop) return true; const f = S.coop.f, U = ref('farms/' + f); try { if (inCoop()) coopFlush(); const [ms, ow, cd] = await within(Promise.all(['m', 'own', 'code'].map(k => U.child(k).once('value'))), 9000), m = ms.val() || {}, me = Object.keys(m).find(i => m[i]?.u === Net.uid), ot = Object.values(m).filter(v => v && v.u !== Net.uid); if (me != null) { const pay = await U.child('till/pay/' + Net.uid).once('value'); if (pay.val()) { Co.fid = f; Co.till = { pay: { [Net.uid]: pay.val() } }; await coPay(); }
      if (!ot.length) await ref().update({ [`farms/${f}`]: null, [`codes/${cd.val()}`]: null }); else { if (ow.val() === Net.uid) await U.child('own').set(ot[0].u); await U.child('m/' + me).remove(); } }
    coopGone('공동 농장에서 나왔어요.'); return true; } catch (e) { return /permission/i.test((e.code || '') + e.message) ? (coopGone('공동 농장에서 나왔어요.'), true) : coErr(e); }
}
async function coopKick(i) { try { const c = coCode(); await ref().update({ [`farms/${S.coop.f}/m/${i}`]: null, [`farms/${S.coop.f}/code`]: c, [`codes/${Co.code}`]: null, [`codes/${c}`]: S.coop.f }); toast('내보냈어요. 초대 글자도 새로 바꿨어요.'); return true; } catch (e) { return coErr(e); } }

// ── 게임에 끼우기 ──
{ const z = zoneNow; zoneNow = () => (inCoop() && running ? (Co.on ? 'farm-' + Co.fid : null) : z()); const u = update; update = dt => { if (inCoop()) coopTick(dt); u(dt); }; const w = netWipe; netWipe = async () => { if (S.coop && !(await coopLeave())) return false; try { await ref('hits/' + Net.uid).remove(); await ref('spoils/' + Net.uid).remove(); } catch (e) { /* 없어도 된다 */ } return w(); };
  const a = actionAt; actionAt = (x, y) => { const o = inCoop() && cur().at(x, y); if (o?.t === 'coopbox') return { label: '함께 쓰는 상자', x, y, w: -.3, fn: () => hooks.open('coopbox') }; if (o?.t === 'boat') return { label: '배 타기', x, y, w: -.3, fn: () => hooks.open('boat') }; return a(x, y); }; }
/** 상자 자리와 부두에는 짓지 못하고, 못 쓰는 것도 막는다 */
function coopBuild(x, y) { const o = M.coop.at(x, y); if (FIXED(o) || !Co.on) return false; if (buildSel === 'erase') return true; return buildSel.startsWith('plan:') ? true : coopOk(BUILD[buildSel]); }
GOALS.splice(-1, 0, ...(netReady() ? [{ id: 'coop', n: '친구와 공동 농장 가꾸기', ok: () => S.stat.coop }] : []));
