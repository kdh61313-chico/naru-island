'use strict';
// ───────── 1.5 데이터: 안개 땅, 무기, 괴물, 공동 농장 ─────────
Object.assign(CATS, { spoil: '전리품' }); Object.assign(SKILLS, { fight: '전투' }); Object.assign(CAT_SKILL, { spoil: 'fight' });
add('spoil', [
  { id: 'mistdew', n: '안개방울', p: 26, look: 'gem', c: '#a8e8e0', c2: '#4c9ca8' }, { id: 'hardthorn', n: '단단한 가시', p: 40, look: 'gem', c: '#e0b078', c2: '#7c4c34' }, { id: 'ghostfire', n: '도깨비불', p: 58, look: 'gem', c: '#88c8ff', c2: '#4858c8' },
  { id: 'stoneheart', n: '돌심장', p: 150, look: 'gem', c: '#ffb050', c2: '#6c6878' }, { id: 'crownshard', n: '안개 왕관 조각', p: 620, look: 'gem', c: '#ffd860', c2: '#8878d8' },
]);
add('forage', [{ id: 'moonbloom', n: '달맞이꽃', s: [0, 1, 2, 3], at: 'fog', p: 64, tag: 'herb', fl: 'aroma', look: 'cluster', c: '#fff0a0', c2: '#88a8d8' }, { id: 'shademush', n: '그늘버섯', s: [0, 1, 2, 3], at: 'fog', p: 58, tag: 'mushroom', fl: 'nutty', look: 'cluster', c: '#a088d8', c2: '#584888' }]);
add('ore', [{ id: 'mistgem', n: '안개수정', p: 190, look: 'gem', c: '#c0b0ff', c2: '#6c58c0' }]);
add('good', [{ id: 'potion', n: '회복약', p: 34, buy: 60, fl: 'fresh', look: 'gem', c: '#ff6878', c2: '#a83048' }]);
RELIC4.fog = ['mirror', 'mask', 'oldcoin', 'potshard'];
REGION.fog = { n: '안개 땅', town: '안개 야영지', w: 'lake', gem: 'mistgem' };
NPCS.push({ id: 'eunsol', map: 'fog', n: '은솔', job: '안개지기', role: 'fogkeep', like: 'spoil', look: { hair: 2, hc: '#50566e', sc: '#f2c29b', shirt: '#6a5aa8', pants: '#3c4058', hat: 'band' }, say: ['괴물들도 안개가 걷히면 작은 빛으로 돌아가요. 너무 미안해하지 않아도 돼요.', '바닥에 붉은 자국이 보이면 얼른 구르세요. 구르는 동안에는 맞지 않아요.', '주운 것은 야영지까지 가져와야 진짜 내 것이 돼요. 욕심은 금물이에요.', '북쪽 끝 돌마당에 안개 임금이 살아요. 하루에 한 번만 나타나죠.', '싸움이 싫으면 바람 상인에게 안개 땅 물건을 사도 돼요. 동굴 수정에서도 가끔 나와요.'] });

// ── 장비. d: 세기, hp: 버티는 힘 ──
const ARMS = {
  sword: ['칼', '가까이서 휘둘러요. 세 번째 공격이 가장 세요.', [{ n: '나무칼', d: 8 }, { n: '무쇠칼', d: 12, cost: { c: 400, i: { ironbar: 3, mistdew: 4 } } }, { n: '은빛칼', d: 18, cost: { c: 1400, i: { silverbar: 3, hardthorn: 6 } } }, { n: '안개칼', d: 26, cost: { c: 4000, i: { mistgem: 3, stoneheart: 3 } } }]],
  sling: ['새총', '멀리서 맞혀요. 가까운 괴물을 저절로 겨눠요.', [{ n: '나무 새총', d: 5 }, { n: '질긴 새총', d: 8, cost: { c: 350, i: { cloth: 1, hardthorn: 3 } } }, { n: '불빛 새총', d: 12, cost: { c: 1300, i: { ghostfire: 6 } } }, { n: '별 새총', d: 17, cost: { c: 3600, i: { mistgem: 3, crownshard: 1 } } }]],
  armor: ['옷', '더 많이 맞아도 버텨요.', [{ n: '평소 옷', hp: 100 }, { n: '누빔 옷', hp: 130, cost: { c: 380, i: { mistdew: 8 } } }, { n: '가시 갑옷', hp: 165, cost: { c: 1300, i: { hardthorn: 8, ironbar: 2 } } }, { n: '돌심장 갑옷', hp: 210, cost: { c: 3800, i: { stoneheart: 5 } } }]],
};
// ── 괴물. see: 알아채는 거리, sp: 빠르기, drop: [물건, 확률] ──
const MOBS = {
  drop: { n: '안개방울이', hp: 20, d: 8, see: 5.5, sp: 1.9, r: .42, xp: 6, tall: 20, drop: [['mistdew', .75]], c: '#8cdcd4' },
  boar: { n: '가시멧돼지', hp: 44, d: 15, see: 7, sp: 2.2, r: .55, xp: 11, tall: 26, drop: [['hardthorn', .7]], c: '#c89060' },
  wisp: { n: '등불도깨비', hp: 28, d: 11, see: 8, sp: 1.8, r: .42, xp: 12, tall: 36, drop: [['ghostfire', .65]], c: '#78b8ff' },
  golem: { n: '이끼돌이', hp: 115, d: 24, see: 5.5, sp: 1.05, r: .75, xp: 24, tall: 44, drop: [['stoneheart', .6], ['mistgem', .15]], c: '#a8a8b8' },
  king: { n: '안개 임금', boss: 1, hp: 620, d: 22, see: 9, sp: 1.5, r: 1.1, xp: 120, tall: 70, drop: [['crownshard', 1], ['mistgem', 1], ['stoneheart', .5]], c: '#a898f0' },
};

// ── 짓기: 안개 땅에서 얻은 것으로 만드는 장식 ──
bld('정원', [
  { id: 'mistlamp', n: '도깨비불 등', solid: 1, light: 2, reg: 'fog', cost: { w: 6, c: 80, i: { ghostfire: 1 } } }, { id: 'mistcluster', n: '안개수정 무더기', solid: 1, light: 2, reg: 'fog', cost: { s: 8, c: 120, i: { mistgem: 1 } } }, { id: 'dummy', n: '연습 허수아비', solid: 1, reg: 'fog', cost: { w: 10, i: { hay: 2 } } },
  { id: 'kingthrone', n: '안개 임금의 의자', solid: 1, use: 'sit', prize: 1, cost: { s: 30, c: 800, i: { crownshard: 1 } }, d: '안개 임금을 이긴 사람만 만들 수 있어요.' },
]);
// ── 공동 농장에서 지을 수 있는 칸 ──
const COOP_TABS = ['집', '벽', '바닥', '지붕', '가구', '정원', '명소', '축제'], COOP_MAX = 4;
const MOBS_BY = { mistdew: '안개방울이', hardthorn: '가시멧돼지', ghostfire: '등불도깨비', stoneheart: '이끼돌이', crownshard: '안개 임금', seascale: '바다뱀', inkpearl: '대왕오징어' };
const coopOk = b => !b || !!b.rows || COOP_TABS.includes(b.tab) && b.id !== 'sapling' && !b.worker && !MACH[b.id];
