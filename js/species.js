'use strict';
// ───────── 1.9 종족: 모습이 달라지고 작은 재주가 하나씩 있다 ─────────
const SPEC9 = {
  '': ['사람', '무엇이든 빨리 배워요. 실력이 10% 빨리 늘어요.'], cat: ['고양이', '발소리가 작아요. 곤충이 덜 달아나요.'], rabbit: ['토끼', '다리가 튼튼해요. 걸음이 8% 빨라요.'], fox: ['여우', '흥정을 잘해요. 물건 값을 5% 더 받아요.'], bear: ['곰', '힘이 세요. 일할 때 15% 덜 지쳐요.'], deer: ['사슴', '숲을 잘 알아요. 주운 것이 가끔 하나 더 나와요.'],
  otter: ['수달', '물과 친해요. 낚시 맞히는 자리가 조금 넓어요.'], elf: ['엘프', '식물의 말을 들어요. 작물 품질이 조금 올라가요.'], dokk: ['도깨비', '땅속이 보여요. 캔 것이 가끔 하나 더 나와요.'], dragon: ['용', '비늘이 단단해요. 안개 땅에서 15% 덜 다쳐요.'],
};
const spOf = () => (S && S.look && SPEC9[S.look.sp] ? S.look.sp || '' : ''), isSp = k => spOf() === k;
{ const old = okLook; okLook = l => { const o = old(l); return l && typeof l.sp === 'string' && l.sp && Object.prototype.hasOwnProperty.call(SPEC9, l.sp) ? { ...o, sp: l.sp } : o; }; }
{ const old = xp; xp = (sk, n) => old(sk, isSp('') ? n * 1.1 : n); }
{ const old = price; price = k => (isSp('fox') ? Math.max(1, Math.round(old(k) * 1.05)) : old(k)); }
{ const old = spend; spend = (n, sk) => old(isSp('bear') ? n * .85 : n, sk); }
{ const old = rollQ; rollQ = (sk, b = 0) => old(sk, b + (sk === 'farm' && isSp('elf') ? .1 : 0)); }
{ const old = hurt; hurt = (d, x, y, who) => old(isSp('dragon') ? d * .85 : d, x, y, who); }
{ const old = startRing; startRing = () => { old(); if (isSp('otter') && fishing) fishing.size *= 1.18; }; }
/** 사슴과 도깨비: 주운 것, 캔 것이 가끔 하나 더 */
let more9 = ''; { const old = give; give = (k, n = 1, q) => old(k, more9 && !isDish(k) && info(k).cat === more9 && Math.random() < .15 ? n + 1 : n, q); }
{ const old = mineOre; mineOre = (o, x, y) => { more9 = isSp('dokk') ? 'ore' : ''; try { return old(o, x, y); } finally { more9 = ''; } }; }
{ const old = actionAt; actionAt = (x, y) => { const a = old(x, y); if (!a || !isSp('deer') || cur().at(x, y)?.t !== 'forage') return a; const f = a.fn; return { ...a, fn: () => { more9 = 'forage'; try { return f(); } finally { more9 = ''; } } }; }; }
// 주민에게도 종족이 있다
for (const [id, sp] of Object.entries({ bori: 'rabbit', danchu: 'cat', hodu: 'bear', narae: 'elf', mulgyeol: 'otter', ikki: 'deer', soedol: 'dokk', gureum: 'fox', baram: 'fox', deungbul: 'dragon' })) { const n = NPCS.find(q => q.id === id); if (n) n.look.sp = sp; }

// ── 고르기: 처음 꾸밀 때와 옷장에서 ──
const lkSp = l => `<h3>종족</h3>${lk(l, 'sp', Object.entries(SPEC9).map(([k, v]) => [k, v[0]]))}<p class="perk9"><b>${SPEC9[l.sp || ''][0]}</b> ${SPEC9[l.sp || ''][1]}</p>`;
{ const old = lkHair; lkHair = l => (l === S?.look && running ? old(l) : lkSp(l) + old(l)); }
WT.splice(1, 0, ['sp9', '종족']);
{ const old = openDress; openDress = t => { if (typeof t === 'string') wTab = t; if (wTab !== 'sp9') return old(); wTab = 'face'; wBack = 0; old(); wTab = 'sp9'; const b = document.querySelector('.wear .roll7'), did = S.spDay === S.day; if (!b) return; document.querySelectorAll('.wear [data-t]').forEach(e => e.setAttribute('aria-pressed', e.dataset.t === 'sp9')); b.innerHTML = lkSp(S.look) + `<p>${did ? '오늘은 이미 바꿨어요. 내일 다시 바꿀 수 있어요.' : '하루에 한 번 바꿀 수 있어요.'}</p>`; on(b, '[data-l]', d => { if (d.v === (S.look.sp || '')) return; if (S.spDay === S.day) { toast('종족은 하루에 한 번만 바꿀 수 있어요.'); return sfx('no'); } S.look.sp = d.v; S.spDay = S.day; P.joy = T + 1; sfx('level'); save(); openDress(); }); }; }
OPEN5.dress = t => openDress(t);
{ const old = uiSprite; uiSprite = k => (k !== 'sp9' ? old(k) : spr('uisp9', 18, 18, 9, 9, g => { g.e(9, 11, 5, 4.4, '#e09048').poly([[4, 9], [4, 2], [8, 7]], '#e09048').poly([[14, 9], [14, 2], [10, 7]], '#e09048').poly([[5, 7.5], [5, 4], [7, 6.8]], '#ffd0b0').poly([[13, 7.5], [13, 4], [11, 6.8]], '#ffd0b0').e(9, 13, 3, 2.2, '#fff0dc').r(6, 10, 1.5, 2, INK).r(10.5, 10, 1.5, 2, INK).r(8.5, 12, 1, 1, INK); g.out(); })); }
