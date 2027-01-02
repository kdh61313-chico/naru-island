'use strict';
// ───────── 1.9 자동 온라인: 서버 없이 게임끼리 잇는다 ─────────
// 먼저 온 한 사람의 게임이 "모임 자리"를 맡고, 나머지는 그 자리로 이어진다. 자리를 맡은 사람이 나가면 남은 사람 중 하나가 이어받는다.
// 모임 자리는 지금 접속한 사람의 자료만 잠깐 들고 있다. 위쪽 코드는 서버를 쓸 때와 같은 모양(ref)으로 쓴다.
const P2P = { role: '', hub: 0, peer: null, conn: null, conns: new Map(), subs: new Map(), wait: new Map(), n: 0, gen: 0, MAX: 16, HUBS: 6, ID: 'nrisl19-' };
const P2P_KEY = 'naru.pid', p2pOn = () => !srvOn() && !!window.RTCPeerConnection, SEG = /^[\w.-]{1,64}$/, BADSEG = new Set(['__proto__', 'constructor', 'prototype']);
const hex32 = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
/** 비밀 글자에서 내 이름표를 만든다. 이름표만 알아서는 나인 척할 수 없다 */
const pidOf = s => { let a = 0x811c9dc5, b = 0x1b873593, c = 0x9e3779b9, d = 0x85ebca6b; for (let r = 0; r < 4; r++) for (let i = 0; i < s.length; i++) { const q = s.charCodeAt(i) + r; a = Math.imul(a ^ q, 0x01000193) ^ (d >>> 13); b = Math.imul(b ^ a ^ q, 0x5bd1e995) ^ (a >>> 15); c = Math.imul(c ^ b, 0x27d4eb2f) ^ (b >>> 11); d = Math.imul(d ^ c, 0x165667b1) ^ (c >>> 16); } return 'p' + [a, b, c, d].map(n => (n >>> 0).toString(36).padStart(7, '0')).join('').slice(0, 24); };
function mySecret() { let s = ''; try { s = localStorage.getItem(P2P_KEY) || ''; } catch (e) { /* 저장 불가 */ } if (!/^[0-9a-f]{32}$/.test(s)) { s = hex32(); try { localStorage.setItem(P2P_KEY, s); } catch (e) { /* 이번만 */ } } return s; }

// ── 모임 자리가 맡는 작은 자료판 ──
const Hub = {
  tree: Object.create(null), subs: [], // subs: {u, id, p:[…], kind, send}
  get(p) { let t = this.tree; for (const k of p) { if (t === null || typeof t !== 'object' || !(k in t)) return null; t = t[k]; } return t === undefined ? null : t; },
  put(p, v) { let t = this.tree; const way = [t]; for (const k of p.slice(0, -1)) { if (!t[k] || typeof t[k] !== 'object') { if (v === null) return; t[k] = Object.create(null); } t = t[k]; way.push(t); } const k = p.at(-1); if (v === null) { delete t[k]; for (let i = way.length - 1; i > 0; i--) if (!Object.keys(way[i]).length) delete way[i - 1][p[i - 1]]; else break; } else t[k] = v; },
  /** 누가 무엇을 쓸 수 있는지: 자기 것만 */
  mayWrite(u, p, v) {
    const [a, b, c, d] = p, n = p.length, size = v === null ? 0 : JSON.stringify(v).length, blk = o => !!this.get(['blocks', o, u]);
    if (a === 'rooms') { if (c !== u || n < 3 || n > 4 || n === 4 && !['p', 'c', 'look'].includes(d)) return false; if (/^isle-/.test(b) && blk(b.slice(5)) && v !== null) return false; if (n === 3 && v !== null && !this.get(p)) { const r = this.get(['rooms', b]); if (r && Object.keys(r).length >= 24) return false; } return n === 4 && !this.get(['rooms', b, u]) ? false : size < 900; }
    if (a === 'players') return b === u && n <= 3 && size < 900; if (a === 'isles') return b === u && n === 2 && (v === null || typeof v === 'string' && size < 400000); if (a === 'blocks') return b === u && n <= 3 && size < 20000;
    if (a === 'guest') return n === 3 && (c === u && !blk(b) || b === u && v === null) && size < 400; if (['hits', 'spoils', 'mail', 'play'].includes(a)) { if (n !== 3) return false; if (v === null) return b === u; return c === u && !blk(b) && this.has(b) && size < 2500 && !(a === 'mail' && this.get(p)); } return false;
  },
  mayRead(u, p) { const [a, b] = p; if (a === 'rooms') return p.length >= 2; if (a === 'players') return true; if (a === 'isles') return p.length === 2 && !this.get(['blocks', b, u]); if (a === 'guest') return p.length >= 2; return ['blocks', 'hits', 'spoils', 'mail', 'play'].includes(a) && b === u; },
  has: u => u === Net.uid || P2P.conns.has(u),
  write(u, p, v) {
    if (!this.mayWrite(u, p, v)) return false; v = stamp19(v); const hit = this.subs.filter(s => s.p.every((k, i) => k === p[i] || i >= p.length)), was = hit.map(s => (s.p.length >= p.length && s.kind === 'child' ? this.get(s.p) : null)).map(o => (o && typeof o === 'object' ? { ...o } : {})); this.put(p, v);
    hit.forEach((s, i) => { const L = s.p.length; if (s.kind === 'value') return s.send({ e: 'v', s: s.id, v: this.get(s.p) }); if (p.length > L) { const k = p[L], full = this.get([...s.p, k]), rest = p.slice(L + 1); s.send(full === null ? { e: 'x', s: s.id, k } : rest.length ? { e: 'd', s: s.id, k, r: rest, v } : { e: 'c', s: s.id, k, v: full }); } else { const now = this.get(s.p) || {}; for (const k in was[i]) if (!(k in now)) s.send({ e: 'x', s: s.id, k }); for (const k in now) s.send({ e: 'c', s: s.id, k, v: now[k] }); } }); return true;
  },
  sub(u, id, p, kind, send) { if (!this.mayRead(u, p) || this.subs.filter(s => s.u === u).length > 20) return false; this.subs.push({ u, id, p, kind, send }); const v = this.get(p); if (kind === 'value') send({ e: 'v', s: id, v }); else if (v && typeof v === 'object') for (const k in v) send({ e: 'c', s: id, k, v: v[k] }); return true; },
  unsub(u, id) { this.subs = this.subs.filter(s => s.u !== u || s.id !== id && id != null); },
  query(u, p, q) { if (!this.mayRead(u, p)) return undefined; let v = this.get(p); if (q && v && typeof v === 'object') { let E = Object.entries(v); if (q.o) { E = E.filter(([, x]) => x && typeof x === 'object'); if (q.a != null) E = E.filter(([, x]) => x[q.o] >= q.a); E.sort((a, b) => (a[1][q.o] || 0) - (b[1][q.o] || 0)); } if (q.l) E = E.slice(-q.l); v = Object.fromEntries(E); } return v; },
  gone(u) { this.unsub(u); for (const r in this.tree.rooms || {}) if (this.get(['rooms', r, u]) !== null) this.write(u, ['rooms', r, u], null); for (const a of ['players', 'isles', 'blocks']) if (this.get([a, u]) !== null) this.write(u, [a, u], null); for (const a of ['hits', 'spoils', 'mail', 'play', 'guest']) this.put([a, u], null); },
  /** 온 부탁 하나를 처리한다 */
  ask(u, m, send) {
    const bad = () => (m.i ? send({ i: m.i, x: 1 }) : 0); if (!m || typeof m !== 'object') return; if (m.q === 'un') return this.unsub(u, m.i); if (m.q === 'up') { const E = Object.entries(m.v || {}).slice(0, 8).map(([k, v]) => [segs(k), v]); if (!E.length || E.some(([p, v]) => !p || !okTree(v) || !this.mayWrite(u, p, v))) return bad(); for (const [p, v] of E) this.write(u, p, v); return send({ i: m.i, v: 1 }); }
    const p = Array.isArray(m.p) && m.p.length && m.p.length < 7 && m.p.every(k => typeof k === 'string' && SEG.test(k) && !BADSEG.has(k)) ? m.p : null; if (!p) return bad();
    if (m.q === 'set') return okTree(m.v) && this.write(u, p, m.v ?? null) ? send({ i: m.i, v: 1 }) : bad(); if (m.q === 'get') { const v = this.query(u, p, m.o && typeof m.o === 'object' ? { o: typeof m.o.o === 'string' && SEG.test(m.o.o) ? m.o.o : '', a: m.o.a, l: clamp(+m.o.l || 0, 0, 60) } : null); return v === undefined ? bad() : send({ i: m.i, v }); } if (m.q === 'sub') { if (!this.sub(u, m.i, p, m.k === 'value' ? 'value' : 'child', send)) bad(); }
  },
};
const segs = s => { const p = String(s).split('/').filter(Boolean); return p.length && p.length < 7 && p.every(k => SEG.test(k) && !BADSEG.has(k)) ? p : null; };
const okTree = (v, d = 0) => v === null || v === undefined || typeof v === 'number' && isFinite(v) || typeof v === 'boolean' || typeof v === 'string' && v.length < 400000 || typeof v === 'object' && !Array.isArray(v) && d < 4 && Object.keys(v).length < 300 && Object.keys(v).every(k => (SEG.test(k) || k === '.sv') && !BADSEG.has(k) && okTree(v[k], d + 1));
const stamp19 = v => (v && typeof v === 'object' ? (v['.sv'] ? Date.now() : Object.fromEntries(Object.entries(v).filter(([, x]) => x != null).map(([k, x]) => [k, stamp19(x)]))) : v ?? null);

// ── 내 쪽: 서버를 쓸 때와 같은 모양의 ref ──
const snap = (key, v, p) => ({ key, val: () => v, exists: () => v !== null && v !== undefined, numChildren: () => (v && typeof v === 'object' ? Object.keys(v).length : 0), hasChild: k => !!v && typeof v === 'object' && k in v, ref: { remove: () => pAsk('set', p, { v: null }) } });
const toHub = m => { if (P2P.role === 'hub') Hub.ask(Net.uid, JSON.parse(JSON.stringify(m)), r => queueMicrotask(() => fromHub(r))); else if (P2P.conn?.open) P2P.conn.send(JSON.stringify(m)); else return false; return true; };
const pAsk = (q, p, o = {}) => new Promise((ok, no) => { const i = ++P2P.n; P2P.wait.set(i, [ok, no]); setTimeout(() => { if (P2P.wait.delete(i)) no(new Error('timeout')); }, 9000); if (!toHub({ q, p, i, ...o })) { P2P.wait.delete(i); no(new Error('offline')); } });
function fromHub(m) {
  if (m.i) { const w = P2P.wait.get(m.i); if (!w) return; P2P.wait.delete(m.i); return m.x ? w[1](Object.assign(new Error('denied'), { code: 'PERMISSION_DENIED' })) : w[0](m.v); }
  const s = P2P.subs.get(m.s); if (!s) return; const fire = (ev, k, v) => { for (const [e, f] of s.fn) if (e === ev) f(snap(k, v, [...s.p, k])); };
  if (m.e === 'v') return fire('value', s.p.at(-1), m.v); if (typeof m.k !== 'string' || BADSEG.has(m.k)) return; if (m.e === 'x') { const v = s.has.get(m.k); if (s.has.delete(m.k)) fire('child_removed', m.k, v); return; }
  const old = s.has.get(m.k); let v = m.v; if (m.e === 'd') { if (!old || typeof old !== 'object') return; v = { ...old }; let t = v; const r = m.r; for (const k of r.slice(0, -1)) t = t[k] = { ...(t[k] || {}) }; if (m.v === null) delete t[r.at(-1)]; else t[r.at(-1)] = m.v; } s.has.set(m.k, v); fire(old === undefined ? 'child_added' : 'child_changed', m.k, v);
}
function pRef(path, q) {
  const p = Array.isArray(path) ? path : String(path || '').split('/').filter(Boolean), name = p.join('/');
  return { key: p.at(-1), on(ev, f) { const kind = ev === 'value' ? 'value' : 'child', id = [...P2P.subs].find(([, s]) => s.name === name && s.kind === kind)?.[0]; if (id) { const s = P2P.subs.get(id); s.fn.push([ev, f]); if (ev === 'child_added') for (const [k, v] of s.has) f(snap(k, v, [...p, k])); return; } const n = ++P2P.n; P2P.subs.set(n, { p, name, kind, has: new Map(), fn: [[ev, f]] }); queueMicrotask(() => { if (P2P.subs.has(n)) toHub({ q: 'sub', p, i: n, k: kind }); }); },
    off() { for (const [i, s] of P2P.subs) if (s.name === name) { P2P.subs.delete(i); toHub({ q: 'un', i }); } }, once: () => pAsk('get', p, q ? { o: q } : {}).then(v => snap(p.at(-1), v, p)), set: v => pAsk('set', p, { v }), remove: () => pAsk('set', p, { v: null }), update: v => pAsk('up', [], { v: Object.fromEntries(Object.entries(v).map(([k, x]) => [[...p, k].join('/'), x])) }),
    onDisconnect: () => ({ remove: async () => {}, cancel: async () => {} }), push: () => pRef([...p, 'k' + Date.now().toString(36) + P2P.n++]), orderByChild: o => pRef(p, { ...q, o }), startAt: a => pRef(p, { ...q, a }), limitToLast: l => pRef(p, { ...q, l }), transaction: async () => { throw new Error('none'); } };
}

// ── 잇기 ──
const newPeer = id => { const o = { debug: 0, ...(window.NARU_PEER || {}) }; return id ? new Peer(id, o) : new Peer(o); };
const pWait = (x, ok, bad, ms) => within(new Promise((y, n) => { x.on(ok, () => y()); x.on(bad, e => n(e)); }), ms);
/** k번 모임 자리에 손님으로 들어간다 */
async function pJoin(k, gen) {
  const peer = newPeer(); try { await pWait(peer, 'open', 'error', 9000); const c = peer.connect(P2P.ID + k, { reliable: true, serialization: 'raw' });
    await within(new Promise((ok, no) => { peer.on('error', no); c.on('error', no); c.on('close', () => no(new Error('closed'))); c.on('open', () => c.send(JSON.stringify({ hi: 1, s: P2P.secret, v: 19 }))); c.on('data', d => { let m; try { m = JSON.parse(d); } catch (e) { return; } if (m.ok) ok(); else if (m.no) no(Object.assign(new Error(m.no), { no: m.no })); }); }), 11000);
    if (gen !== P2P.gen) throw new Error('old'); P2P.role = 'guest'; P2P.peer = peer; P2P.conn = c; P2P.hub = k; P2P.seen = performance.now(); c.on('data', d => { P2P.seen = performance.now(); let m; try { m = JSON.parse(d); } catch (e) { return; } if (m && typeof m === 'object' && !m.p) fromHub(m); }); c.on('close', () => { if (P2P.conn === c) pLost(); }); return true;
  } catch (e) { peer.destroy(); throw e; }
}
/** k번 자리를 맡는다 */
async function pHost(k, gen) {
  const peer = newPeer(P2P.ID + k); try { await pWait(peer, 'open', 'error', 9000); if (gen !== P2P.gen) throw new Error('old'); } catch (e) { peer.destroy(); throw e; }
  P2P.role = 'hub'; P2P.peer = peer; P2P.hub = k; P2P.alone = 0; Hub.tree = Object.create(null); Hub.subs = []; P2P.conns.clear(); peer.on('connection', c => pGuest(c)); peer.on('disconnected', () => { if (P2P.peer === peer) P2P.lostT = 2; }); peer.on('error', () => {});
}
function pGuest(c) {
  let u = null, q = 0, t0 = 0; const send = m => { if (c.open && !((c.dataChannel?.bufferedAmount || 0) > 3e6)) c.send(JSON.stringify(m)); }, no = w => { send({ no: w }); setTimeout(() => c.close(), 400); }; setTimeout(() => { if (!u) c.close(); }, 8000);
  c.on('data', d => { if (typeof d !== 'string' || d.length > 420000) return c.close(); const n = performance.now(); if (n - t0 > 1000) { t0 = n; q = 0; } if (++q > 60) return; let m; try { m = JSON.parse(d); } catch (e) { return; } if (!m || typeof m !== 'object') return;
    if (!u) { if (!m.hi || typeof m.s !== 'string' || !/^[0-9a-f]{32}$/.test(m.s)) return c.close(); const id = pidOf(m.s), old = P2P.conns.get(id); if (id === Net.uid) return no('dup'); if (old) { if (n - old.seen < 7000) return no('dup'); old.c.close(); pDrop(id, old.c); } if (P2P.conns.size >= P2P.MAX) return no('full'); u = id; P2P.conns.set(u, { c, seen: n, send }); return send({ ok: 1 }); }
    const w = P2P.conns.get(u); if (!w || w.c !== c) return; w.seen = n; if (m.pi) return; Hub.ask(u, m, send); });
  c.on('close', () => pDrop(u, c)); c.on('error', () => pDrop(u, c));
}
function pDrop(u, c) { if (!u || P2P.conns.get(u)?.c !== c) return; P2P.conns.delete(u); Hub.gone(u); }
/** 들어갈 자리를 찾는다: 있으면 손님, 비었으면 내가 맡는다 */
async function pFind(gen) {
  let dup = 0; for (let turn = 0; turn < 3; turn++) for (let k = 1; k <= P2P.HUBS; k++) { if (gen !== P2P.gen) throw new Error('old'); try { await pJoin(k, gen); return; } catch (e) { if (e.message === 'old') throw e; if (e.no === 'dup') { if (++dup > 3) throw e; await new Promise(r => setTimeout(r, 2600)); k--; continue; } if (e.type !== 'peer-unavailable') { if (['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible'].includes(e.type)) throw e; continue; } } try { await pHost(k, gen); return; } catch (e) { if (e.message === 'old') throw e; if (e.type === 'unavailable-id') { await new Promise(r => setTimeout(r, 500 + Math.random() * 900)); k--; if (++dup > 8) { dup = 0; k++; } continue; } throw e; } } throw new Error('none');
}
function pClose() { P2P.gen++; const { peer } = P2P; P2P.peer = P2P.conn = null; P2P.role = ''; for (const [, w] of P2P.wait) w[1](new Error('offline')); P2P.wait.clear(); for (const [, w] of P2P.conns) w.c.close(); P2P.conns.clear(); if (peer) try { peer.destroy(); } catch (e) { /* 이미 닫힘 */ } }
/** 내 자료를 새 자리에 다시 올린다 */
async function pTell() { const b = {}; for (const k of Object.keys(Net.blocks)) if (SEG.test(k)) b[k] = true; await ref('players/' + Net.uid).set(profile()); if (Object.keys(b).length) await ref('blocks/' + Net.uid).set(b).catch(() => {}); if (S.open) await netUpload(true); }
async function pLost() { // 자리를 맡은 사람이 나갔다: 잠깐 뒤 다시 모인다
  if (Net.state !== 'on' || P2P.back) return; P2P.back = true; const z = Net.zone; pClose(); const gen = P2P.gen; netLeave(true); Net.zone = null; for (const [, s] of P2P.subs) s.has.clear(); hooks.net?.();
  try { for (let n = 0; n < 6; n++) { await new Promise(r => setTimeout(r, 300 + Math.random() * 2200 + n * 3000)); if (Net.state !== 'on' || gen !== P2P.gen) return; try { await pFind(gen); break; } catch (e) { if (n === 5 || e.message === 'old') throw e; } } for (const [i, s] of P2P.subs) toHub({ q: 'sub', p: s.p, i, k: s.kind }); await pTell(); if (Net.state === 'on') netZone(true); } catch (e) { if (Net.state === 'on' && gen === P2P.gen) { netStop(); Net.err = '이어짐이 끊겼어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'; hooks.net?.(); } } finally { P2P.back = false; }
}
setInterval(() => { // 살아 있는지 서로 확인하고, 혼자 남은 자리는 앞자리로 합친다
  if (!P2P.role) return; const n = performance.now(); if (P2P.role === 'guest') { if (P2P.conn?.open) P2P.conn.send('{"pi":1}'); if (n - P2P.seen > 16000) pLost(); return; }
  for (const [u, w] of P2P.conns) { w.send({ p: 1 }); if (n - w.seen > 16000) { w.c.close(); pDrop(u, w.c); } } if (P2P.peer?.disconnected && !P2P.peer.destroyed) { if (!P2P.conns.size) return void pLost(); try { P2P.peer.reconnect(); } catch (e) { /* 다음에 */ } }
  P2P.alone = P2P.conns.size ? 0 : P2P.alone + 1; if (P2P.hub > 1 && P2P.alone >= 10) { P2P.alone = 0; pLost(); }
}, 4500);
addEventListener('pagehide', e => { if (!e.persisted) pClose(); });

// ── 이웃 기능에 이어 붙이기 ──
{ const old = netStart; netStart = async () => {
  if (srvOn()) return old(); if (Net.state !== 'off' || !netReady()) return; if (!S.p2pok) return openP2p(); Net.state = 'wait'; Net.err = ''; hooks.net?.(); P2P.secret = mySecret(); const gen = ++P2P.gen;
  try { if (!window.Peer) await loadJs('lib/peerjs.min.js'); Net.db = { ref: pRef, goOnline() {}, goOffline() {} }; Net.uid = pidOf(P2P.secret); Net.skew = 0; Net.blocks = Object.fromEntries(Object.keys(S.blockN || {}).filter(k => SEG.test(k)).map(k => [k, true])); P2P.subs.clear(); await pFind(gen); if (gen !== P2P.gen) return; await pTell(); Net.state = 'on'; Net.mail = { ...(S.pmail || {}) };
    ref('mail/' + Net.uid).on('child_added', s => { const v = s.val(); if (!v || Net.blocks[s.key]) return; (S.pmail ??= {})[s.key + '.' + Date.now().toString(36)] = { n: okName(v.n), m: clean(v.m, 200), t: Date.now(), ...(v.g && okItem(v.g) ? { g: v.g } : {}) }; while (Object.keys(S.pmail).length > 40) delete S.pmail[Object.keys(S.pmail)[0]]; Net.mail = { ...S.pmail }; s.ref.remove().catch(() => {}); save(); toast(`${okName(v.n)}에게서 편지가 왔어요.`); sfx('talk'); hooks.net?.(); });
    netZone(true); hooks.net?.(); toast(P2P.role === 'hub' ? '온라인이 켜졌어요. 이웃이 오면 알려 드릴게요.' : '이웃들과 이어졌어요.');
  } catch (e) { if (e.message === 'old') return; console.warn('p2p', e.type || e.message); Net.state = 'off'; pClose(); Net.err = e.no === 'dup' ? '다른 창에서 이미 이어져 있어요. 그 창을 닫고 다시 눌러 주세요.' : '이웃들과 잇지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'; if (!P2P.tries || P2P.tries < 4) { P2P.tries = (P2P.tries || 0) + 1; setTimeout(() => { if (running && S?.online && Net.state === 'off') netStart(); }, 15000 * P2P.tries); } hooks.net?.(); }
}; }
{ const old = netStop; netStop = () => { const on = !!P2P.role || p2pOn(); if (on && Net.db) { netLeave(); pClose(); P2P.subs.clear(); Net.db = null; } old(); }; }
/** 편지 이름표는 "보낸 이.때" 모양이다 */
const mailFrom = k => (srvOn() ? k : k.split('.')[0]);
{ const old = mailDone; mailDone = async id => { if (srvOn()) return old(id); const v = S.pmail?.[id]; if (!v) return false; delete S.pmail[id]; Net.mail = { ...S.pmail }; if (v.g) takeIn(v.g, Math.round(numIn(v.g.n, 1, 99))); save(); hooks.net?.(); return true; }; }
{ const old = netReport; netReport = async (...a) => (srvOn() ? old(...a) : true); }
{ const old = peerIn; peerIn = s => { const had = Net.others.size; old(s); if (!srvOn() && Net.others.size > had && Net.others.get(s.key)) { const o = Net.others.get(s.key); if (S.map === 'main' || S.map === 'isle') { const t = (P2P.hey ??= new Map()).get(s.key) || 0; if (performance.now() - t > 120000) { P2P.hey.set(s.key, performance.now()); toast(`${josa(o.n, '이', '가')} 근처에 왔어요.`); sfx('pick'); } } } }; }

// ── 처음 한 번 묻기 ──
function openP2p() { panel('이웃과 만나기', `<div class="empty7">${ui7('net')}<h3>지금 접속한 사람들과 자동으로 이어져요</h3></div><ul class="ask9"><li>대륙과 안개 땅에서 만나 이야기하고, 편지와 선물을 주고받고, 문을 연 섬에 놀러 가요.</li><li>보이는 것은 이름, 모습, 섬 이름, 있는 자리예요.</li><li>게임끼리 직접 잇기 때문에 <b>이어진 사람이 내 인터넷 주소(IP)를 알 수도 있어요.</b> 꺼림칙하면 혼자 즐겨도 모든 놀거리를 할 수 있어요.</li><li>이름, 얼굴, 전화번호, 학교처럼 나를 알 수 있는 이야기는 하지 않아요.</li></ul><div class="acts"><button type="button" class="go" id="py">켜기</button><button type="button" class="plain" id="pn">혼자 하기</button></div><p class="sub9">나중에 이웃 창에서 언제든 바꿀 수 있어요.</p>`, { small: 1, bind: () => { $('py').onclick = () => { S.p2pok = 1; S.online = 1; save(); closePanel(); netStart(); }; $('pn').onclick = () => { S.p2pok = 0; S.online = 0; S.p2pno = 1; save(); closePanel(); hooks.net?.(); }; } }); }
OPEN5.p2p = openP2p;
/** 처음에는 첫 아침이 지나 조금 익숙해졌을 때 묻는다 */
{ const old = update; let t = 0; update = dt => { old(dt); if (!running || S.demo || srvOn() || !p2pOn() || S.p2pok || S.p2pno || panelOpen || fishing || busy || S.map === 'fog') return; if ((t += dt) > (S.day > 1 ? 4 : 45)) { t = 0; openP2p(); } }; }
{ const old = netZone; netZone = async f => { if (!srvOn() && !P2P.role) return; return old(f); }; }
