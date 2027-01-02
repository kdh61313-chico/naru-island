'use strict';
// ───────── 2.17 첫 일주일 길잡이와 할 일 목록 ─────────
// S.guide = { off, d: { 할 일 id: 1 }, arrow }
const npcSeat = id => () => { const n = npcs.find(n => n.id === id); return n ? [n.map, n.x, n.y] : null; }, objSeat = (map, t) => () => { const m = M[map]; for (const [i, o] of m.obj) if (o.t === t) return [map, i % m.w + .5, Math.floor(i / m.w) + 1.5]; return null; };
const bookCat = c => bookAll().some(i => i.cat === c && S.book[i.id]), placed13 = f => { for (const o of M.isle.obj.values()) if (o.t === 'b' && f(o)) return true; return false; };
const GUIDE = [
  ['새 섬의 첫날', [
    { id: 'plant', n: '씨앗 세 개 심기', h: '괭이(2)로 땅을 갈고, 씨앗(3)으로 심은 뒤, 손(1)으로 물을 줘요.', ok: () => { let n = 0; for (const o of M.isle.obj.values()) if (o.t === 'crop') n++; return n >= 3 || bookCat('crop'); }, r: { c: 50 } },
    { id: 'wood', n: '나무 10개 모으기', h: '손을 든 채 나무 앞에서 E 키를 누르면 베어요.', ok: () => haveAny('wood') >= 10 || S.stat.built > 3, r: { i: ['seed_turnip', 5] } },
    { id: 'fish', n: '물고기 한 마리 낚기', h: '물가에서 E 키로 낚싯대를 던져요. 고리의 표시가 칸에 들어올 때 눌러요.', ok: () => bookCat('fish'), r: { c: 60 } }]],
  ['대륙 나들이', [
    { id: 'main', n: '배를 타고 대륙에 가기', h: '섬의 부두에서 배를 타요.', ok: () => S.map === 'main' || S.best > 0 || Object.values(S.npc).some(n => n.talk >= 0), at: () => [S.map === 'isle' ? 'main' : 'main', M.main.spawn[0], M.main.spawn[1]], r: { c: 50 } },
    { id: 'seed', n: '보리의 씨앗 가게 들르기', h: '노란 화살표를 따라가 말을 걸어요.', ok: () => S.npc.bori?.talk >= 0, at: npcSeat('bori'), r: { i: ['seed_turnip', 6] } },
    { id: 'hello', n: '주민 세 명에게 인사하기', h: '날마다 인사하면 조금씩 친해져요.', ok: () => Object.values(S.npc).filter(n => n.talk >= 0).length >= 3, r: { c: 80 } }]],
  ['손수 만들기', [
    { id: 'cook', n: '첫 요리 만들기', h: '모닥불이나 부엌에서 재료를 골라요.', ok: () => S.stat.cooked > 0, r: { c: 80 } },
    { id: 'build', n: '섬에 물건 다섯 개 놓기', h: 'B 키를 누르고 고른 다음 놓을 곳을 눌러요.', ok: () => S.stat.built >= 5, r: { i: ['wood', 20] } },
    { id: 'crop', n: '키운 작물 거두기', h: '다 자라면 가끔 반짝여요. 그 앞에서 E 키를 눌러요.', ok: () => bookCat('crop'), r: { c: 60 } }]],
  ['장사 첫걸음', [
    { id: 'sell', n: '가게에 물건 팔기', h: '가게 주인에게 말을 걸고 “물건 팔기”를 골라요.', ok: () => S.stat.sold > 0, at: npcSeat('bori'), r: { c: 80 } },
    { id: 'req', n: '마을 의뢰 들어주기', h: '광장의 의뢰판에서 부탁을 골라요.', ok: () => S.goals.reqDone, at: objSeat('main', 'board'), r: { c: 120 } },
    { id: 'bug', n: '곤충 한 마리 잡기', h: '뛰지 말고 살금살금 다가가요.', ok: () => bookCat('bug'), r: { c: 60 } }]],
  ['땅속으로', [
    { id: 'cave', n: '동굴 들어가기', h: '마을 바깥의 동굴로 가요. 화살표를 따라가세요.', ok: () => S.best > 0, at: () => ['main', CAVE.x + .5, CAVE.y + 2], r: { i: ['coal', 6] } },
    { id: 'ore', n: '광석 세 개 캐기', h: '반짝이는 바위를 E 키로 캐요.', ok: () => ['copper', 'iron', 'coal', 'silver'].reduce((a, k) => a + haveAny(k), 0) >= 3, r: { c: 120 } }]],
  ['내 집 짓기', [
    { id: 'house', n: '지붕 있는 집 짓기', h: 'B 키의 “집”에서 고르면 벽과 지붕까지 한 번에 지어져요.', ok: () => M.isle.rf.some(Boolean), r: { c: 200 } },
    { id: 'bed', n: '집 안에 침대 놓기', h: '침대와 문패가 있는 빈집에는 이웃이 이사 와요.', ok: () => placed13(o => /bed/.test(o.id)), r: { c: 100 } }]],
  ['일을 맡기기', [
    { id: 'mach', n: '기계 하나 놓기', h: '“기계”에서 골라요. 재료를 넣으면 알아서 만들어요.', ok: () => placed13(o => MACH[o.id]), r: { i: ['ironbar', 2] } },
    { id: 'power', n: '발전 물레나 풍차로 전기 만들기', h: '“공장”에서 골라요. 전기가 닿으면 기계가 빨라져요.', ok: () => placed13(o => ['wheel13', 'wind13', 'solar13'].includes(o.id)), r: { c: 250 } }]],
];
const gOn = () => S?.guide && !S.guide.off && !S.demo, gDay = () => { let d = 0; while (d < GUIDE.length && GUIDE[d][1].every(q => S.guide.d[q.id])) d++; return d; }, gNow = () => (gOn() ? GUIDE[gDay()]?.[1].find(q => !S.guide.d[q.id]) : null);
{ const old = upgradeSave; upgradeSave = s => { const r = old(s); r.guide ??= r.day > 6 || Object.keys(r.goals).length > 6 ? { off: 1, d: {}, arrow: 1 } : { d: {}, arrow: 1 }; return r; }; }
{ const old = newGame; newGame = o => { old(o); if (!haveAny('seed_turnip')) give('seed_turnip', 5, 1); save(); }; }
let gT = 0;
function guideTick(dt) {
  if (!gOn() || (gT -= dt) > 0) return; gT = .6; const d = gDay(), D = GUIDE[d]; if (!D) return; for (const q of D[1]) if (!S.guide.d[q.id] && q.ok()) { S.guide.d[q.id] = 1; if (q.r.c) coin(q.r.c); if (q.r.i) give(...q.r.i, 1); sfx('level'); P.joy = T + .9; toast(`길잡이: ${q.n}, 해냈어요! ${q.r.c ? `코인 +${q.r.c}` : `${ITEMS[q.r.i[0]].n} ${q.r.i[1]}개`}`); hooks.hud(); if (gDay() > d) gParty(d); break; }
}
function gParty(d) { if (d + 1 < GUIDE.length) return setTimeout(() => toast(`다음 장이 열렸어요: ${GUIDE[d + 1][0]}`), 1500); S.guide.off = 1; coin(500); setTimeout(() => { if (!panelOpen) panel('길잡이를 마쳤어요', `<p>이제 섬 살이는 걱정 없겠어요! 코인 500을 드려요.</p><p>앞으로는 하고 싶은 것을 마음대로 하세요. 무엇을 할지 떠오르지 않으면 왼쪽 위의 <b>할 일</b>을 눌러 보세요.</p><div class="acts"><button type="button" class="go" id="ok">좋아요</button></div>`, { small: 1, bind: () => { $('ok').onclick = closePanel; } }); }, 1500); }
{ const old = update; update = dt => { old(dt); if (S && running) guideTick(dt); }; }
{ const old = hooks.hud; hooks.hud = () => { old(); if (!S || $('hud').hidden) return; const q = gNow(), e = $('goal'); if (!q) return; e.hidden = false; if (e.dataset.g !== 'g_' + q.id) { e.dataset.g = 'g_' + q.id; e.innerHTML = `<small>길잡이 ${gDay() + 1}장</small><span>${esc(q.n)}</span>`; e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); } }; }
{ const old = overlay; overlay = (...a) => { old(...a); if (!running || panelOpen || mode === 'build' || !gOn() || !S.guide.arrow) return; const q = gNow(), at = q?.at?.(); if (!at) return; let [m, x, y] = at, t = q.id === 'main' ? '부두' : ''; if (m !== S.map) { if (S.map === 'isle') { x = M.isle.spawn[0]; y = M.isle.spawn[1]; const b = objSeat('isle', 'boat')(); if (b) [, x, y] = b; t = '배'; } else return; } if (Math.hypot(x - P.x, y - P.y) > 4) edgeArrow(x, y, t || q.n.split(' ')[0], '#ffe070'); }; }

// ── 할 일 목록 ──
function todoList() {
  const L = [], add = (ic, n, d, go) => L.push({ ic, n, d, go }), m = M.isle; let ripe = 0, dry = 0, out = 0; for (const o of m.obj.values()) { if (o.t === 'crop') { if (o.d >= ITEMS[o.id].d) ripe++; else if (!o.w) dry++; } else if (o.t === 'b' && o.out) out++; } const petted = S.animals.filter(a => a.ready).length;
  if (ripe) add('turnip', `다 자란 작물 ${ripe}칸`, '거둘 수 있어요.'); if (dry) add('seed_turnip', `목마른 작물 ${dry}칸`, '물을 주면 내일 더 자라요.'); if (out) add('ironbar', `다 만든 기계 ${out}대`, '안에 든 것을 꺼내세요.'); if (petted) add('milk', `돌봐 줄 동물 ${petted}마리`, '얻을 것이 준비됐어요.');
  for (const r of S.req) if (!r.done) { const n = NPCS.find(n => n.id === r.who), h = haveAny(r.id); add(r.id, `${n?.n || '주민'}의 의뢰`, `${ITEMS[r.id].n} ${Math.min(h, r.n)}/${r.n}${h >= r.n ? ', 광장 의뢰판에 가져가세요.' : ''}`, 'board'); }
  for (const q of S.fac?.ord || []) add(q.k, '공장 주문', `${ITEMS[q.k].n} ${q.got}/${q.n}`, 'ord'); for (const id in S.folk?.ask || {}) { const e = STORY[id]?.[epOf(id)], n = NPCS.find(n => n.id === id); if (e?.ask && n) add(e.ask.id || 'letter', `${n.n}의 부탁`, `${e.ask.d} ${Math.min(askHave(e.ask), e.ask.n)}/${e.ask.n}`); }
  const b = Object.keys(STORY).find(id => isBirth(id) && S.npc[id]); if (b) add('honey', `오늘은 ${NPCS.find(n => n.id === b)?.n}의 생일`, '선물하면 아주 기뻐해요.'); const ev = eventOn(S.day); if (ev) add('honey', `오늘: ${ev.n || '마을 행사'}`, '마을 광장에 가 보세요.'); return L;
}
function openTodo() {
  const L = todoList(), d = gOn() ? gDay() : -1, D = GUIDE[d], pic = k => (ITEMS[k] ? icon(k) : ''), G = GOALS.filter(g => !S.goals[g.id]).slice(0, 5);
  panel('할 일', `${D ? `<div class="guide13"><b>길잡이 ${d + 1}장. ${D[0]}</b>${gauge7(D[1].filter(q => S.guide.d[q.id]).length, D[1].length, '')}${D[1].map(q => { const k = S.guide.d[q.id]; return `<div class="${k ? 'ok' : ''}"><i>${k ? '✓' : ''}</i><div>${q.n}<small>${k ? '해냈어요' : fine ? q.h : q.h.replace(/\((\d)\)/g, '').replace(/E 키/g, '하기 단추').replace(/B 키/g, '짓기 단추')}</small></div><span>${q.r.c ? `코인 ${q.r.c}` : `${ITEMS[q.r.i[0]].n} ${q.r.i[1]}`}</span></div>`; }).join('')}<div class="acts"><button type="button" class="plain" id="ga13">화살표 ${S.guide.arrow ? '끄기' : '켜기'}</button><button type="button" class="plain" id="gx13">길잡이 그만 보기</button></div></div>` : ''}<h3>오늘 챙길 것</h3>${L.length ? `<div class="list">${L.map((t, i) => `<div class="item">${pic(t.ic)}<div>${esc(t.n)}<small>${esc(t.d)}</small></div>${t.go === 'ord' ? `<button type="button" class="plain" data-o="${t.go}">보기</button>` : ''}</div>`).join('')}</div>` : empty('급한 일이 없어요. 낚시라도 갈까요?')}<h3>언젠가 해볼 만한 일</h3><p>${G.map(g => '· ' + esc(g.n)).join('<br>') || '모두 해냈어요!'}</p>${!gOn() && gDay() < GUIDE.length ? '<div class="acts"><button type="button" class="plain" id="gb13">길잡이 다시 보기</button></div>' : ''}`, { bind: b => { on(b, '[data-o]', d => hooks.open(d.o)); if ($('ga13')) $('ga13').onclick = () => { S.guide.arrow = S.guide.arrow ? 0 : 1; openTodo(); }; if ($('gx13')) $('gx13').onclick = () => { S.guide.off = 1; $('goal').dataset.g = ''; hooks.hud(); openTodo(); }; if ($('gb13')) $('gb13').onclick = () => { delete S.guide.off; hooks.hud(); openTodo(); }; } });
}
OPEN2.todo = openTodo;
{ const old = buildMenu; buildMenu = () => { old(); $('goal').onclick = () => { sfx('pick'); openTodo(); }; $('goal').title = '할 일 보기'; }; }
