'use strict';
// ───────── 1.3 규칙: 요리 효과, 퇴비, 과일나무, 온실, 보물 지도, 떠돌이 상인, 벌통 ─────────

// ── 요리 효과 ──
const buff = fl => S?.buff?.fl === fl;
/** 곁들인 첫 재료의 맛이 이끈다. 없으면 주재료의 맛 */
const dishFl = r => ITEMS[r.adds?.[0]]?.fl || ITEMS[r.main]?.fl;
function setBuff(r) { const fl = dishFl(r); if (!BUFF[fl]) return; S.buff = { fl, left: BUFF_MIN }; toast(`${BUFF[fl][0]}: ${BUFF[fl][1]}.`); }
function buffTick(min) { const b = S.buff; if (!b) return; const a = Math.ceil(b.left / 30); b.left -= min; if (b.left <= 0) { S.buff = null; if (!report) toast('요리의 기운이 가셨어요.'); hooks.hud(); } else if (Math.ceil(b.left / 30) !== a) hooks.hud(); }

// ── 온실과 퇴비 ──
const isGlass = (m, i) => m.rf[i] === GLASSROOF, growsNow = (c, m, i) => S.map === 'coop' || c.any || c.s === season() || isGlass(m, i);
const feedable = o => o.t === 'crop' && !o.f && o.d < ITEMS[o.id].d && haveAny('compost') > 0;
function feed(o) { if (!takeAny('compost', 1)) return; o.f = 1; swing('seed'); sfx('leaf'); xp('farm', 2); floatAt('퇴비를 줬어요', 'compost'); }

// ── 과일나무와 벌통 ──
function fruitDay(o) { const c = ITEMS[BUILD[o.id].fruit]; o.d = (o.d || 0) + 1; if (o.d >= TREE_DAYS && c.s === season()) o.n = Math.min(3, (o.n || 0) + 1); }
const fruitStage = o => ((o.d || 0) >= TREE_DAYS ? 2 : (o.d || 0) >= 2 ? 1 : 0);
function pickFruit(o) { const id = BUILD[o.id].fruit, c = ITEMS[id]; if (!o.n) return toast((o.d || 0) < TREE_DAYS ? `아직 자라는 중이에요. ${TREE_DAYS - (o.d || 0)}일 더 기다려 주세요.` : `${josa(c.n, '은', '는')} ${SEASONS[c.s]}에 열려요.`); if (!spend(1, 'farm')) return; swing('hand'); sfx('leaf'); o.shake = 1; const n = o.n + (buff('sweet') && Math.random() < .5 ? 1 : 0); o.n = 0; for (let k = 0; k < n; k++) give(qk(id, rollQ('farm', .08)), 1, k < n - 1); xp('farm', 5 * n); }
const isBloom = o => o && (o.t === 'wild' || o.t === 'crop' && ITEMS[o.id].look === 'flower' || o.t === 'b' && (o.id.startsWith('flowers') || o.id === 'planter' || o.id === 'cart'));
function hiveDay(m, o, i) { if (season() === 3 || o.out) return; o.hd = (o.hd || 0) + 1; if (o.hd < 2) return; o.hd = 0; const x = i % m.w, y = i / m.w | 0; let f = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (isBloom(m.at(x + a, y + b))) f++; o.out = 'honey'; o.outN = f >= 3 ? 2 : 1; }

// ── 보물 지도 ──
const putMaps = () => { for (const i of S.maps) M.main.obj.set(i, { t: 'dig', x: 1 }); };
function openTmap() { // 대륙 어딘가에 X 표시가 생긴다
  if (S.maps.length >= 3) return toast('아직 찾지 못한 보물이 세 개 있어요.'); if (!take('tmap')) return; const m = M.main; for (let k = 0; k < 9000; k++) { const x = 8 + Math.floor(Math.random() * (m.w - 16)), y = 60 + Math.floor(Math.random() * (m.h - 90)), i = m.i(x, y), o = m.obj.get(i), g = m.g[i]; if (g === G.WATER || m.fl[i] || m.rf[i] || (o && !['wild', 'tuft'].includes(o.t)) || ROADS.every(p => lineDist(x, y, p) > 30) || !routeMain(x, y)) continue; S.maps.push(i); putMaps(); sfx('level'); toast('지도에 붉은 X가 생겼어요. 대륙에서 지도를 펴 보세요!', 'tmap'); return; } give('tmap', 1, 1);
}
let reachM = null, reach = null;
/** 나루터에서 걸어갈 수 있는 곳인지. 나무는 베면 되니 지나갈 수 있다고 본다 */
function routeMain(x, y) { const m = M.main; if (reachM !== m) { reachM = m; reach = new Uint8Array(m.w * m.h); const s = m.i(Math.floor(DOCK.x), Math.floor(DOCK.y) - 2), q = [s]; reach[s] = 1; for (let n = 0; n < q.length; n++) for (const d of [1, -1, m.w, -m.w]) { const j = q[n] + d, a = j % m.w, b = j / m.w | 0; if (!m.in(a, b) || reach[j] || Math.abs(m.z[j] - m.z[q[n]]) > 1) continue; const o = mainBase.get(j); if (m.solid(a, b) && !(o && !o.fix && ['tree', 'rock', 'bush'].includes(o.t) && !m.water(a, b))) continue; reach[j] = 1; q.push(j); } } return reach[m.i(x, y)]; }
function treasure(i) { S.maps = S.maps.filter(k => k !== i); S.stat.treasure = (S.stat.treasure || 0) + 1; const c = 250 + Math.floor(Math.random() * 450); coin(c); const L = ['sapphire', 'ruby', 'emerald', 'opal', 'jade', 'goldbar', 'mirror', 'amber', 'mask'], g = pick(L); give(g); if (Math.random() < .35) give(pick(['seed_starfruit', 'seed_ginseng'])); if (Math.random() < .08) give('diamond'); sfx('level'); toast(`보물 상자를 찾았어요! 코인 +${c}`); }
const fishChest = () => { if (Math.random() > (buff('fresh') ? .13 : .08)) return; const r = Math.random(); if (r < .3) give('tmap'); else if (r < .55) give('bait', 5); else if (r < .8) { const c = 60 + Math.floor(Math.random() * 160); coin(c); floatAt(`코인 +${c}`); } else give(pick(['quartz', 'amethyst', 'oldcoin', 'silver', 'coral'])); toast('작은 보물 상자가 함께 올라왔어요!'); };

// ── 떠돌이 상인 ──
/** 날마다 정해지는 물건. [이름, 값, 개수] */
function wanderStock() {
  const r = rngOf(S.day * 7331 + 17), L = [], off = Object.values(ITEMS).filter(i => i.cat === 'seed' && !ITEMS[i.crop].rare && ITEMS[i.crop].s !== season()); L.push(['tmap', 380, 1], [r() < .5 ? 'seed_starfruit' : 'seed_ginseng', r() < .5 ? 620 : 540, 2]); { const q = Object.entries(WANDER8).sort(() => r() - .5); for (const [k, p] of q.slice(0, 2)) L.push(['seed_' + k, p, 2]); } for (let k = 0; k < 4 && off.length; k++) { const i = off.splice(Math.floor(r() * off.length), 1)[0]; L.push([i.id, Math.round(i.buy * 1.4), 10]); }
  const odd = ['honey', 'truffle', 'coral', 'quartz', 'jade', 'sapphire', 'perfume', 'rooftile', 'clayman', 'silverbar', 'oil', 'flour'].sort(() => r() - .5).slice(0, 3); for (const k of odd) L.push([k, Math.round(ITEMS[k].p * 1.8), 1 + Math.floor(r() * 3)]); L.push(['compost', 24, 20], ['bait', 16, 20]); if (S.wan?.day !== S.day) S.wan = { day: S.day, got: {} }; return L.map(([k, p, n]) => [k, p, n - (S.wan.got[k] || 0)]);
}
