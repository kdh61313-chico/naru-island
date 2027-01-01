'use strict';
// ───────── 3단계: 이웃과 만나기 (Firebase 실시간 데이터베이스) ─────────
const Net = { state: 'off', uid: null, db: null, others: new Map(), room: null, zone: null, mail: {}, blocks: {}, log: [], join: 0, sent: '', sendT: 0, sayT: 0, upT: 0, upLast: '', skew: 0 };
const netOn = () => Net.state === 'on', srvOn = () => !!(ONLINE.apiKey && ONLINE.databaseURL), netReady = () => srvOn() || !!window.RTCPeerConnection, NOW = () => (srvOn() ? firebase.database.ServerValue.TIMESTAMP : { '.sv': 'timestamp' }), ref = p => Net.db.ref(p);
const EMOTE = ['안녕!', '♥', 'ㅎㅎ', '♪', '고마워요', '?!'], ROOM_MAX = 20;

// ── 받은 자료는 믿지 않고 하나하나 확인한다 ──
const BADW = ['씨발', '시발', '씨바', 'ㅅㅂ', 'ㅆㅂ', '병신', 'ㅂㅅ', '개새끼', '새끼', '지랄', 'ㅈㄹ', '좆', '존나', '꺼져', '미친년', '미친놈', '느금', '니애미', '창녀', '섹스', '자지', '보지', '걸레년', '한남충', '김치녀', '자살해', 'fuck', 'shit', 'bitch', 'cunt', 'nigger', 'faggot', 'porn'];
const BADR = new RegExp(BADW.map(w => [...w].join('[\\s.,~!@1-9_*-]*')).join('|'), 'gi');
/** 욕설, 전화번호, 메일, 바깥 주소를 가린다 */
const clean = (t, n = 60) => String(t ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(BADR, '♡♡').replace(/\d{2,4}[-\s.]?\d{3,4}[-\s.]?\d{4}/g, '♡♡').replace(/\S+@\S+\.\S+/g, '♡♡').replace(/(https?:\/\/|www\.)\S*/gi, '♡♡').trim().slice(0, n);
const numIn = (v, a, b, d = a) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d), own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
let okLook = l => { l = l && typeof l === 'object' ? l : {}; const c = (L, v) => (L.includes(v) ? v : L[0]); return { hair: Math.floor(numIn(l.hair, 0, HAIRS.length - 1)), hc: c(HAIRC, l.hc), sc: c(SKIN, l.sc), shirt: c(SHIRT, l.shirt), pants: c(PANTS, l.pants), hat: HATS.some(h => h[0] === l.hat) ? l.hat : '', ...Object.fromEntries([['top', TOPS], ['bot', BOTS], ['acc', ACCS]].filter(([k, L]) => l[k] && L.some(h => h[0] === l[k])).map(([k]) => [k, l[k]])), ...(typeof l.pat === 'string' && PAT_RE.test(l.pat) ? { pat: l.pat } : {}) }; };
const okName = n => clean(n, 10) || '이웃';
/** 다른 사람의 물건: {k, r?} → 내 가방 이름표. 이상하면 null */
function okItem(g) {
  if (!g || typeof g.k !== 'string') return null; const m = /^([a-z_]+(?::[a-z]+)?)(?:\*([1-3]))?$/.exec(g.k); if (!m) return null; const id = m[1], [a, b] = id.split(':');
  if (id === 'dish') { const r = g.r; if (!r || !own(COOK, r.style) || !own(ITEMS, r.main)) return null; const adds = String(r.adds || '').split(',').filter(Boolean); if (adds.length > 2 || !adds.every(x => own(ITEMS, x))) return null; return { dish: { style: r.style, main: r.main, adds, name: clean(r.name, 16) || '이웃의 요리', val: Math.round(numIn(r.val, 1, 5000)), food: Math.round(numIn(r.food, 0, 100)) } }; }
  if (b ? own(MADE, a) && own(ITEMS, b) && madeOk(a, ITEMS[b]) : own(ITEMS, id)) return { key: g.k }; return null;
}
const itemView = g => { const o = okItem(g); if (!o) return null; if (o.key) return { n: nameOf(o.key), img: icon(o.key), p: price(o.key), key: o.key }; return { n: o.dish.name, img: `<img alt="" src="${iconUrl(dishIcon(o.dish))}">`, p: o.dish.val, dish: o.dish }; };
function wrapItem(k) { if (!isDish(k)) return { k }; const r = info(k).r; return { k: 'dish', r: { name: clean(r.name, 16) || '요리', style: r.style, main: r.main, adds: r.adds.join(','), val: clamp(Math.round(r.val), 1, 5000), food: clamp(Math.round(r.food), 0, 100) } }; }
function takeIn(g, n) { // 받은 물건을 가방에
  const o = okItem(g); if (!o) return false; if (o.key) { give(o.key, n); return true; } const d = o.dish, key = ['x', d.style, d.main, ...d.adds, d.name, d.val].join('+'); let r = Object.values(S.recipes).find(r => r.key === key); if (!r) { r = { id: S.rid++, key, ...d, sold: 0, by: 1 }; S.recipes[r.id] = r; } give('dish:' + r.id, n); return true;
}

// ── 섬 내보내기와 들여오기 ──
const VOBJ = { tree: o => ['oak', 'birch', 'blossom', 'pine', 'palm'].includes(o.k) && { k: o.k }, rock: () => ({}), wild: () => ({}), tuft: () => ({}), bush: () => ({}), reed: () => ({}), boat: () => ({}), dig: () => ({}), forage: o => own(ITEMS, o.id) && ITEMS[o.id].cat === 'forage' && { id: o.id }, crop: o => own(ITEMS, o.id) && ITEMS[o.id].cat === 'crop' && { id: o.id, d: Math.floor(numIn(o.d, 0, 20)), w: o.w ? 1 : 0 }, b: o => own(BUILD, o.id) && !BUILD[o.id].floor && !BUILD[o.id].roof && !BUILD[o.id].worker && { id: o.id, r: Math.floor(numIn(o.r, 0, 3)), ...(o.txt ? { txt: clean(o.txt, 20) } : {}), ...(ARTB[o.id] && ART_RE.test(o.art) ? { art: o.art } : {}), ...(o.hay ? { hay: 1 } : {}), ...(BUILD[o.id].fruit ? { d: Math.floor(numIn(o.d, 0, 99)), n: Math.floor(numIn(o.n, 0, 3)) } : {}) } };
const okObj = o => { if (!o || !own(VOBJ, o.t)) return null; const q = VOBJ[o.t](o); return q ? { t: o.t, v: Math.floor(numIn(o.v, 0, 2)), ...q } : null; };
function packVisit() { const d = packMap(M.isle); d.obj = d.obj.map(([i, o]) => [i, okObj(o)]).filter(e => e[1]); const life = a => [a.kind, clean(a.name, 8), +a.x.toFixed(1), +a.y.toFixed(1)]; return JSON.stringify({ d, a: S.animals.map(life), w: tamed().map(life) }); }
function openVisit(txt) {
  const v = JSON.parse(txt), d = v.d, W = 72; if (d.w !== W || d.h !== W) throw new Error('size'); const m = new GMap('visit', W, W); for (const [k, max] of [['g', 5], ['z', 3], ['fl', FLOORS.length - 1], ['rf', ROOFS.length - 1]]) { if (typeof d[k] !== 'string') throw new Error('map'); unrle(d[k], m[k]); if (m[k].some(n => n > max)) throw new Error('map'); } if (m.g.some(n => n < 1)) throw new Error('map');
  for (const [i, o] of (Array.isArray(d.obj) ? d.obj : []).slice(0, W * W)) { const q = okObj(o); if (q && Number.isInteger(i) && i >= 0 && i < W * W) m.obj.set(i, q); } const at = p => ({ x: Math.floor(numIn(p?.x, 3, W - 6, 36)), y: Math.floor(numIn(p?.y, 3, W - 6, 36)) }); m.dock = at(d.dock); m.roofV = 1;
  const life = (L, T) => (Array.isArray(L) ? L : []).slice(0, 40).filter(a => Array.isArray(a) && own(T, a[0])).map(a => ({ kind: a[0], name: clean(a[1], 8), x: numIn(a[2], 1, W - 2), y: numIn(a[3], 1, W - 2), sx: 1 })); m.animals = life(v.a, ANIMALS); m.workers = life(v.w, WORK); return m;
}

// ── 연결 ──
const loadJs = f => new Promise((ok, no) => { const s = document.createElement('script'); s.src = f; s.onload = ok; s.onerror = () => no(new Error('load')); document.head.append(s); });
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
const profile = () => ({ n: okName(S.name), isle: clean(S.isle, 10) || '섬', look: okLook(S.look), t: NOW(), ...(S.open ? { o: NOW() } : {}) });
async function netStart() {
  if (Net.state !== 'off' || !netReady()) return; Net.state = 'wait'; hooks.net?.();
  try {
    if (!window.firebase) { await loadJs('lib/firebase-app-compat.js'); await Promise.all([loadJs('lib/firebase-auth-compat.js'), loadJs('lib/firebase-database-compat.js')]); }
    if (!firebase.apps.length) { firebase.initializeApp(ONLINE); if (window.NARU_EMU) { firebase.auth().useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); firebase.database().useEmulator('127.0.0.1', 9000); } }
    Net.db = firebase.database(); Net.db.goOnline(); const u = firebase.auth().currentUser || await within(new Promise(ok => { const off = firebase.auth().onAuthStateChanged(u => { off(); ok(u); }); }), 9000) || (await within(firebase.auth().signInAnonymously(), 12000)).user;
    Net.uid = u.uid; await within(ref('players/' + Net.uid).set(profile()), 12000); const bl = await within(ref('blocks/' + Net.uid).once('value'), 9000); Net.blocks = bl.val() || {}; if (Net.state !== 'wait') return; Net.state = 'on';
    ref('.info/serverTimeOffset').on('value', s => { Net.skew = s.val() || 0; }); let first = true; ref('.info/connected').on('value', s => { if (s.val() === true && !first) { const z = Net.zone; Net.zone = null; netLeave(true); if (z) netZone(true); } if (s.val() === true) first = false; });
    ref('mail/' + Net.uid).on('value', s => { const n0 = Object.keys(Net.mail).length; Net.mail = s.val() || {}; for (const k in Net.mail) if (Net.blocks[k]) delete Net.mail[k]; const n = Object.keys(Net.mail).length; if (n > n0) { toast(`읽지 않은 편지가 ${n}통 있어요.`); sfx('talk'); } hooks.net?.(); });
    ref('sales/' + Net.uid).on('child_added', s => netSold(s)); netZone(true); if (S.open) netUpload(true); hooks.net?.(); toast('이웃들과 이어졌어요.');
  } catch (e) { console.warn('online', e.code || e.message); netStop(); Net.err = e.code === 'PERMISSION_DENIED' || /permission/i.test(e.message) ? '서버가 접속을 받아 주지 않았어요. 서버 규칙을 확인해 주세요.' : /configuration-not-found|admin-restricted|operation-not-allowed/.test(e.code || '') ? '서버에서 익명 로그인이 꺼져 있어요.' : '서버에 닿지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'; hooks.net?.(); }
}
function netStop() { if (Net.db) { netLeave(); for (const p of ['mail/' + Net.uid, 'sales/' + Net.uid, '.info/connected', '.info/serverTimeOffset']) try { ref(p).off(); } catch (e) { /* 아직 듣기 전 */ } setTimeout(() => { if (Net.state === 'off') Net.db.goOffline(); }, 600); } Net.state = 'off'; Net.err = ''; Net.zone = null; Net.others.clear(); Net.mail = {}; hooks.net?.(); }

// ── 같은 곳에 있는 사람들 ──
function zoneNow() { if (!running || S.demo) return null; if (S.map === 'visit') return 'isle-' + S.visit.uid; if (S.map === 'isle') return S.open ? 'isle-' + Net.uid : null; if (S.map !== 'main') return null; const e = Net.zone === 'main-e' ? P.x > 184 : P.x > 192; return e ? 'main-e' : 'main-w'; }
let posTxt = () => `${clamp(P.x, 0, 999).toFixed(1)},${clamp(P.y, 0, 999).toFixed(1)},${P.sit ? 1 : S.riding ? 2 : fishing ? 3 : 0}`;
function netLeave(keep) { const r = Net.room; Net.join++; Net.room = null; Net.others.clear(); if (!r || !Net.db) return; ref('rooms/' + r).off(); if (!keep) { const me = ref(`rooms/${r}/${Net.uid}`); me.onDisconnect().cancel(); me.remove().catch(() => {}); } }
async function netZone(force) {
  const z = zoneNow(); if (z === Net.zone && !force) return; netLeave(); Net.zone = z; if (!z) return hooks.net?.(); const my = ++Net.join; let room = z;
  try {
    if (z.startsWith('main') || z === 'fog') for (let k = 1; k < 10; k++) { room = `${z}-${k}`; const s = await ref('rooms/' + room).once('value'); if (my !== Net.join) return; if (s.numChildren() < ROOM_MAX || s.hasChild(Net.uid)) break; }
    const me = ref(`rooms/${room}/${Net.uid}`); await me.onDisconnect().remove(); if (my !== Net.join) return; Net.sent = posTxt(); await me.set({ n: okName(S.name), isle: clean(S.isle, 10) || '섬', look: okLook(S.look), p: Net.sent }); if (my !== Net.join) { me.remove().catch(() => {}); return; }
    Net.room = room; const R = ref('rooms/' + room); R.on('child_added', s => peerIn(s)); R.on('child_changed', s => peerIn(s)); R.on('child_removed', s => { Net.others.delete(s.key); hooks.net?.(); });
  } catch (e) { if (my === Net.join) { Net.retry = 5; console.warn('room', e.code || e.message); } }
}
function peerIn(s) {
  const id = s.key, v = s.val(); if (id === Net.uid || Net.blocks[id] || !v || typeof v.p !== 'string') return; const [x, y, f] = v.p.split(',').map(Number); if (![x, y, f].every(isFinite)) return; let o = Net.others.get(id);
  if (!o) { o = { id, n: okName(v.n), isle: clean(v.isle, 10), look: okLook(v.look), x, y, sx: 1, back: false, walkT: 0, ct: 0 }; Net.others.set(id, o); hooks.net?.(); } else o.look = okLook(v.look); o.tx = x; o.ty = y; o.f = f; if (Math.hypot(x - o.x, y - o.y) > 9) { o.x = x; o.y = y; }
  if (v.c && v.c.t !== o.ct) { o.ct = v.c.t; if (Date.now() + Net.skew - v.c.t < 9000) { o.say = clean(v.c.m); o.sayT = 6; Net.log.push({ id, n: o.n, m: o.say }); Net.log = Net.log.slice(-40); sfx('pick'); hooks.net?.(); } }
}
function netSay(t) { t = clean(t); if (!t || !netOn()) return false; if (!Net.room) { toast('여기에는 들을 사람이 없어요. 대륙이나 열린 섬에서 말해 보세요.'); return false; } if (performance.now() - Net.sayT < 1100) { toast('조금만 천천히 말해 주세요.'); return false; } Net.sayT = performance.now(); P.say = t; P.sayT = 6; Net.log.push({ n: S.name, m: t, me: 1 }); Net.log = Net.log.slice(-40); S.said = 1; ref(`rooms/${Net.room}/${Net.uid}/c`).set({ m: t, t: NOW() }).catch(() => toast('말이 전해지지 않았어요.')); hooks.net?.(); return true; }
function netTick(dt) {
  if (P.sayT > 0) P.sayT -= dt; for (const o of Net.others.values()) { if (o.sayT > 0) o.sayT -= dt; const d = Math.hypot(o.tx - o.x, o.ty - o.y); o.moving = d > .06; if (o.moving) { const k = Math.min(1, Math.max(4.4, d * 3.2) * dt / d), a = o.tx - o.x, b = o.ty - o.y; face(o, a / d, b / d); o.x += a * k; o.y += b * k; o.walkT += dt * 9; } }
  if (!netOn() || !running) return; if (Net.retry > 0 && (Net.retry -= dt) <= 0) return void netZone(true); Net.sendT -= dt; if (Net.sendT > 0) return; Net.sendT = .35; netZone(); if (Net.room) { const p = posTxt(); if (p !== Net.sent) { Net.sent = p; ref(`rooms/${Net.room}/${Net.uid}/p`).set(p).catch(() => {}); } } if ((Net.upT -= .35) < 0) { Net.upT = 60; if (S.open) netUpload(); }
}

// ── 섬 방문 ──
async function netUpload(force) { const t = packVisit(); if (!force && t === Net.upLast) return true; try { await ref('isles/' + Net.uid).set(t); Net.upLast = t; return true; } catch (e) { return false; } }
async function netOpen(on) { try { if (on && !(await netUpload(true))) throw new Error('upload'); await ref(`players/${Net.uid}`).update({ o: on ? NOW() : null, t: NOW() }); S.open = on ? 1 : 0; if (!on) await ref('isles/' + Net.uid).remove(); netZone(true); save(); return true; } catch (e) { toast('바꾸지 못했어요. 잠시 뒤 다시 해 주세요.'); return false; } }
async function netVisit(id) {
  if (Net.busy) return; Net.busy = true; try { const [p, d] = await within(Promise.all([ref('players/' + id).once('value'), ref('isles/' + id).once('value')]), 12000); if (!p.exists() || !d.exists()) throw new Error('none'); const m = openVisit(d.val()), n = okName(p.val().n), isle = clean(p.val().isle, 10) || '섬';
    closePanel(); if (P.sit) stand(); hooks.fade(() => { M.visit = m; S.visit = { uid: id, n, isle }; S.map = 'visit'; S.riding = false; mode = 'hand'; routing = null; [P.x, P.y] = [m.dock.x + .5, m.dock.y - .5]; if (m.solid(Math.floor(P.x), Math.floor(P.y))) { const k = [...m.g.keys()].find(i => m.g[i] === G.GRASS && !m.solid(i % 72, i / 72 | 0)); if (k != null) { P.x = k % 72 + .5; P.y = (k / 72 | 0) + .5; } } P.path = null; bugs = []; fishing = null; S.went = 1; netZone(); hooks.hud(); toast(`${n}의 ${isle}에 놀러 왔어요.`); }); } catch (e) { toast('지금은 이 섬에 갈 수 없어요. 문을 닫았을 수도 있어요.'); } finally { Net.busy = false; }
}
const sorry = () => { toast('전해지지 않았어요. 잠시 뒤 다시 해 주세요.'); sfx('no'); return false; };
async function netGuest(id, m, l) { try { const r = ref(`guest/${id}/${Net.uid}`), old = (await r.once('value')).val() || {}; await r.set({ n: okName(S.name), t: NOW(), l: l ?? !!old.l, m: m != null ? clean(m) : old.m || '' }); return true; } catch (e) { return sorry(); } }

// ── 이웃 장터: 판매는 규칙이 지키는 한 번의 묶음 쓰기로 이루어진다 ──
async function stallPut(k, n, p) { let i; try { const v = (await within(ref(`stalls/${Net.uid}/items`).once('value'), 9000)).val() || {}; i = [0, 1, 2, 3, 4, 5].find(j => !v[j]); } catch (e) { return sorry(); } if (i == null) { toast('자리가 가득 찼어요. 하나를 먼저 빼 주세요.'); return false; } if (!take(k, n)) return false; try { await ref(`stalls/${Net.uid}`).update({ n: okName(S.name), t: NOW(), ['items/' + i]: { ...wrapItem(k), n, p } }); (S.lots ??= {})[i] = k; save(); return true; } catch (e) { give(k, n, 1); return sorry(); } }
async function stallBack(i) { let got = null; try { const r = await ref(`stalls/${Net.uid}/items/${i}`).transaction(c => { got = c; return null; }); if (r.committed && got && got.n > 0) { const k = S.lots?.[i]; if (k && (isDish(k) ? got.k === 'dish' && S.recipes[k.slice(5)] : k === got.k)) give(k, got.n, 1); else takeIn(got, got.n); } if (S.lots) delete S.lots[i]; save(); return true; } catch (e) { return sorry(); } }
async function stallBuy(id, i, it, n) {
  const cost = it.p * n; if (S.coin < cost || Net.busy || !okItem(it)) return false; Net.busy = true; S.coin -= cost; const key = ref('sales/' + id).push().key;
  try { await ref().update({ [`stalls/${id}/items/${i}/n`]: it.n - n, [`stalls/${id}/items/${i}/s`]: key, [`sales/${id}/${key}`]: { u: Net.uid, b: okName(S.name), i: String(i), n, c: cost, k: it.k } }); takeIn(it, n); sfx('coin'); S.bought = 1; save(); return true; } catch (e) { S.coin += cost; toast('방금 다른 사람이 사 갔거나 물건이 바뀌었어요.'); sfx('no'); return false; } finally { Net.busy = false; hooks.hud(); }
}
async function netSold(s) { const v = s.val(); if (!v || Net.done?.has(s.key)) return; (Net.done ??= new Set()).add(s.key); try { await s.ref.remove(); } catch (e) { Net.done.delete(s.key); return; } const c = Math.round(numIn(v.c, 0, 1e7)), k = S.lots?.[v.i], r = k && isDish(k) && S.recipes[k.slice(5)]; coin(c); S.stat.sold += numIn(v.n, 0, 99); xp('trade', 4 + c / 40); if (r) r.sold = (r.sold || 0) + numIn(v.n, 0, 99); toast(`${okName(v.b)}님이 내 물건 ${v.n}개를 사 갔어요. (코인 +${c.toLocaleString()})`); save(); }

// ── 편지, 친구, 차단, 신고 ──
async function mailSend(id, m, k, n) { m = clean(m, 200); if (!m && !k) return false; if (k && !take(k, n)) return false; try { await ref(`mail/${id}/${Net.uid}`).set({ n: okName(S.name), m, t: NOW(), ...(k ? { g: { ...wrapItem(k), n } } : {}) }); save(); return true; } catch (e) { if (k) give(k, n, 1); toast('보내지 못했어요. 앞서 보낸 편지를 아직 읽지 않았을 수 있어요.'); sfx('no'); return false; } }
async function mailDone(id) { const v = Net.mail[id]; if (!v) return false; try { await ref(`mail/${Net.uid}/${id}`).remove(); if (v.g) takeIn(v.g, Math.round(numIn(v.g.n, 1, 99))); save(); return true; } catch (e) { return sorry(); } }
async function netBlock(id, on, n) { try { await ref(`blocks/${Net.uid}/${id}`).set(on ? true : null); if (on) { Net.blocks[id] = true; Net.others.delete(id); Net.log = Net.log.filter(l => l.id !== id); delete Net.mail[id]; if (S.friends) delete S.friends[id]; (S.blockN ??= {})[id] = n; ref(`guest/${Net.uid}/${id}`).remove().catch(() => {}); } else delete Net.blocks[id]; save(); hooks.net?.(); return true; } catch (e) { return sorry(); } }
async function netReport(id, n, why, m) { try { await ref(`reports/${id}/${Net.uid}`).set({ why, n: okName(n), m: String(m || '').slice(0, 200), t: NOW() }); return true; } catch (e) { return sorry(); } }
async function netWipe() { try { const v = (await ref(`stalls/${Net.uid}/items`).once('value')).val() || {}; for (const i of [0, 1, 2, 3, 4, 5]) if (v[i]) await stallBack(i); netLeave(); await ref().update({ [`stalls/${Net.uid}`]: null }); await ref(`isles/${Net.uid}`).remove(); await ref(`players/${Net.uid}`).remove(); S.open = 0; S.online = 0; save(); netStop(); return true; } catch (e) { return sorry(); } }
let goalsIn = false; function netGoals() { if (goalsIn || !netReady()) return; goalsIn = true; GOALS.splice(6, 0, { id: 'hi', n: '대륙에서 이웃에게 말 걸기', ok: () => S.said }, { id: 'visit', n: '이웃 섬에 놀러 가기', ok: () => S.went }); }
netGoals();
