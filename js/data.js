'use strict';
// ───────── 게임 데이터: 작물, 물고기, 곤충, 채집물, 요리, 건축, 주민 ─────────
const SEASONS = ['봄', '여름', '가을', '겨울'];
const SEASON_DAYS = 14, DAY_SECONDS = 1200, DAY_START = 360, DAY_END = 1800;
const QUAL = ['', '좋은', '훌륭한', '최고의'], QMUL = [1, 1.25, 1.5, 2];
const FLAVORS = { sweet: '달콤', hot: '매콤', nutty: '고소', fresh: '상큼', salty: '짭짤', aroma: '향긋' };
const CATS = { crop: '작물', fish: '물고기', bug: '곤충', forage: '채집물', dish: '요리', spice: '양념', mat: '재료', seed: '씨앗' };

const ITEMS = {};
const add = (cat, list) => list.forEach(o => { ITEMS[o.id] = { cat, ...o }; });

// s: 자라는 계절, d: 다 자라는 날수, re: 다시 열리는 날수, seed: 씨앗값, p: 판매가
add('crop', [
  { id: 'turnip', n: '순무', s: 0, d: 2, seed: 15, p: 34, tag: 'veg', fl: 'fresh', look: 'root', c: '#f4e6f2', c2: '#c86bb0' },
  { id: 'peas', n: '완두콩', s: 0, d: 3, seed: 25, p: 54, tag: 'veg', fl: 'nutty', look: 'stalk', c: '#7ed04b', c2: '#4b9a34' },
  { id: 'strawberry', n: '딸기', s: 0, d: 4, re: 2, seed: 60, p: 40, tag: 'fruit', fl: 'sweet', look: 'bush', c: '#ee3f4d', c2: '#a81f3c' },
  { id: 'tomato', n: '토마토', s: 1, d: 4, re: 2, seed: 55, p: 36, tag: 'fruit', fl: 'fresh', look: 'bush', c: '#f0512e', c2: '#b42c22' },
  { id: 'corn', n: '옥수수', s: 1, d: 4, seed: 45, p: 98, tag: 'veg', fl: 'nutty', look: 'stalk', c: '#ffd447', c2: '#d8962a' },
  { id: 'melon', n: '수박', s: 1, d: 6, seed: 80, p: 195, tag: 'fruit', fl: 'sweet', look: 'vine', c: '#4fae46', c2: '#23683a' },
  { id: 'sweetpotato', n: '고구마', s: 2, d: 3, seed: 30, p: 64, tag: 'veg', fl: 'sweet', look: 'root', c: '#b8486a', c2: '#7f2b50' },
  { id: 'grape', n: '포도', s: 2, d: 5, re: 2, seed: 90, p: 54, tag: 'fruit', fl: 'sweet', look: 'bush', c: '#7b4bc4', c2: '#4c2a86' },
  { id: 'pumpkin', n: '호박', s: 2, d: 6, seed: 85, p: 205, tag: 'veg', fl: 'nutty', look: 'vine', c: '#f58a2a', c2: '#b9541c' },
  { id: 'spinach', n: '시금치', s: 3, d: 2, seed: 18, p: 38, tag: 'veg', fl: 'fresh', look: 'leaf', c: '#3f9b4b', c2: '#1f6338' },
  { id: 'frostcarrot', n: '서리당근', s: 3, d: 3, seed: 35, p: 72, tag: 'veg', fl: 'sweet', look: 'root', c: '#8fd3f2', c2: '#4b8fc4' },
  { id: 'cabbage', n: '겨울양배추', s: 3, d: 5, seed: 50, p: 118, tag: 'veg', fl: 'fresh', look: 'leaf', c: '#bfe3a0', c2: '#6fa85e' },
]);
for (const c of Object.values(ITEMS)) ITEMS['seed_' + c.id] = { id: 'seed_' + c.id, n: c.n + ' 씨앗', cat: 'seed', crop: c.id, p: Math.floor(c.seed / 2), buy: c.seed };

// w: 사는 물, s: 계절, t: [시작시, 끝시], r: 희귀도(1 흔함~4 매우 희귀)
add('fish', [
  { id: 'crucian', n: '붕어', w: 'lake', s: [0, 1, 2, 3], r: 1, p: 28, c: '#c9a45a', c2: '#7d5e33' },
  { id: 'carp', n: '잉어', w: 'lake', s: [0, 1, 2], r: 2, p: 62, c: '#e8874a', c2: '#a34a2c' },
  { id: 'bass', n: '얼룩배스', w: 'lake', s: [1, 2], r: 2, p: 70, c: '#8fae5c', c2: '#4c6d3c' },
  { id: 'smelt', n: '빙어', w: 'lake', s: [3], r: 1, p: 44, c: '#c6e2ee', c2: '#7fa7c0', slim: 1 },
  { id: 'catfish', n: '메기', w: 'lake', s: [0, 1, 2], t: [19, 30], r: 3, p: 135, c: '#6e6a78', c2: '#3f3c4c', slim: 1 },
  { id: 'mooncarp', n: '달빛잉어', w: 'lake', s: [0, 1, 2, 3], t: [21, 28], r: 4, p: 420, c: '#fff2a8', c2: '#c9a2f0' },
  { id: 'minnow', n: '피라미', w: 'river', s: [0, 1, 2, 3], r: 1, p: 24, c: '#9fc4c9', c2: '#5f8f9c', slim: 1 },
  { id: 'trout', n: '무지개송어', w: 'river', s: [0, 2], r: 2, p: 78, c: '#e59aa4', c2: '#7f9c8a' },
  { id: 'sweetfish', n: '은어', w: 'river', s: [1], r: 2, p: 72, c: '#d9e08a', c2: '#8c9d58', slim: 1 },
  { id: 'salmon', n: '연어', w: 'river', s: [2], r: 3, p: 140, c: '#f07d66', c2: '#8f4f56' },
  { id: 'cherrysalmon', n: '산천어', w: 'river', s: [3, 0], r: 3, p: 128, c: '#a9b9d8', c2: '#5d6b9c' },
  { id: 'mackerel', n: '전갱이', w: 'sea', s: [0, 1, 2, 3], r: 1, p: 32, c: '#8fb7d6', c2: '#3f6f9c' },
  { id: 'bream', n: '참돔', w: 'sea', s: [0, 1], r: 3, p: 150, c: '#f2788a', c2: '#b03f62' },
  { id: 'spanish', n: '고등어', w: 'sea', s: [2, 3], r: 2, p: 66, c: '#5fa0a8', c2: '#2a566c', slim: 1 },
  { id: 'cod', n: '대구', w: 'sea', s: [3], r: 2, p: 88, c: '#c2ad84', c2: '#7f6b4e' },
  { id: 'squid', n: '오징어', w: 'sea', s: [0, 1, 2], t: [19, 30], r: 2, p: 84, c: '#f5d3d8', c2: '#c98399', look: 'squid' },
]);
for (const i of Object.values(ITEMS)) if (i.cat === 'fish') { i.tag = 'fish'; i.fl = 'salty'; }

add('bug', [
  { id: 'whitebf', n: '배추흰나비', s: [0], t: [6, 18], r: 1, p: 26, look: 'bf', c: '#ffffff', c2: '#c9d2dc' },
  { id: 'tigerbf', n: '호랑나비', s: [0, 1], t: [8, 18], r: 2, p: 70, look: 'bf', c: '#ffcf3f', c2: '#3a2d33' },
  { id: 'ladybug', n: '무당벌레', s: [0, 2], t: [8, 17], r: 1, p: 34, look: 'beetle', c: '#e8402f', c2: '#33232b' },
  { id: 'bee', n: '꿀벌', s: [0, 1], t: [8, 17], r: 1, p: 30, look: 'bee', c: '#ffcb3a', c2: '#4a3326' },
  { id: 'dragonfly', n: '왕잠자리', s: [1], t: [8, 19], r: 2, p: 76, look: 'dfly', c: '#4fb58c', c2: '#2a6f86' },
  { id: 'cicada', n: '참매미', s: [1], t: [8, 18], r: 1, p: 40, look: 'beetle', c: '#7f9c55', c2: '#39452f' },
  { id: 'stag', n: '사슴벌레', s: [1], t: [19, 30], r: 3, p: 190, look: 'stag', c: '#6b3f2f', c2: '#38201f' },
  { id: 'firefly', n: '반딧불이', s: [1], t: [19, 28], r: 2, p: 92, look: 'beetle', c: '#d8ff5a', c2: '#3c3a3a', glow: 1 },
  { id: 'reddfly', n: '고추잠자리', s: [2], t: [8, 18], r: 1, p: 44, look: 'dfly', c: '#e2452f', c2: '#8f2430' },
  { id: 'cricket', n: '귀뚜라미', s: [2], t: [18, 30], r: 2, p: 74, look: 'beetle', c: '#8a5a3a', c2: '#4b2d25' },
  { id: 'moth', n: '밤나방', s: [0, 2, 3], t: [18, 30], r: 1, p: 48, look: 'bf', c: '#b9a28c', c2: '#766052' },
  { id: 'snowbf', n: '눈꽃나비', s: [3], t: [8, 18], r: 3, p: 210, look: 'bf', c: '#a8e6ff', c2: '#6f8ff0' },
]);

add('forage', [
  { id: 'shepherd', n: '냉이', s: [0], at: 'field', p: 20, tag: 'veg', fl: 'aroma', look: 'leaf', c: '#3f8f4a', c2: '#ffffff' },
  { id: 'wildberry', n: '산딸기', s: [0, 1], at: 'forest', p: 30, tag: 'fruit', fl: 'fresh', look: 'cluster', c: '#e2385a', c2: '#8f1f45' },
  { id: 'lavender', n: '라벤더', s: [1], at: 'field', p: 30, tag: 'herb', fl: 'aroma', look: 'flower', c: '#a585e8', c2: '#6c52b4' },
  { id: 'blueberry', n: '블루베리', s: [1], at: 'forest', p: 34, tag: 'fruit', fl: 'sweet', look: 'cluster', c: '#5876d8', c2: '#33439a' },
  { id: 'pinemush', n: '송이버섯', s: [2], at: 'forest', p: 68, tag: 'mushroom', fl: 'aroma', look: 'mush', c: '#d9a066', c2: '#8f5a3c' },
  { id: 'chestnut', n: '밤', s: [2], at: 'forest', p: 32, tag: 'nut', fl: 'nutty', look: 'nut', c: '#9c5230', c2: '#5c2c22' },
  { id: 'cosmos', n: '코스모스', s: [2], at: 'field', p: 26, tag: 'herb', fl: 'aroma', look: 'flower', c: '#ff8fbe', c2: '#d8538f' },
  { id: 'camellia', n: '동백꽃', s: [3], at: 'field', p: 36, tag: 'herb', fl: 'aroma', look: 'flower', c: '#e8324a', c2: '#9f1c38' },
  { id: 'snowmush', n: '눈버섯', s: [3], at: 'forest', p: 58, tag: 'mushroom', fl: 'nutty', look: 'mush', c: '#e6f2ff', c2: '#9db6dc' },
  { id: 'herb', n: '들허브', s: [0, 1, 2, 3], at: 'any', p: 16, tag: 'herb', fl: 'aroma', look: 'leaf', c: '#4faf74', c2: '#2a7352' },
  { id: 'shell', n: '조개껍데기', s: [0, 1, 2, 3], at: 'beach', p: 18, look: 'shell', c: '#ffc9b5', c2: '#d98a80' },
  { id: 'conch', n: '소라', s: [0, 1, 2, 3], at: 'beach', p: 42, tag: 'fish', fl: 'salty', look: 'conch', c: '#f0b070', c2: '#a8623f' },
]);

add('spice', [
  { id: 'sugar', n: '설탕', p: 5, buy: 12, fl: 'sweet', c: '#ffffff', c2: '#ff9fb8' },
  { id: 'chili', n: '고춧가루', p: 5, buy: 14, fl: 'hot', c: '#e23a26', c2: '#ffd9a0' },
  { id: 'butter', n: '버터', p: 8, buy: 20, fl: 'nutty', c: '#ffe27a', c2: '#ffffff' },
  { id: 'lemon', n: '레몬', p: 7, buy: 16, fl: 'fresh', c: '#ffe23a', c2: '#fff6b0' },
  { id: 'salt', n: '바닷소금', p: 4, buy: 10, fl: 'salty', c: '#eef6ff', c2: '#5f8fd0' },
]);
add('mat', [
  { id: 'wood', n: '나무', p: 4, buy: 12 }, { id: 'stone', n: '돌', p: 4, buy: 12 }, { id: 'soil', n: '흙', p: 1, buy: 4 },
]);

const COOK = {
  salad: { n: '샐러드', mult: 1.35, tags: ['veg', 'fruit', 'mushroom'], likes: ['fresh', 'nutty', 'aroma'], food: 22 },
  soup: { n: '수프', mult: 1.45, tags: ['veg', 'fish', 'mushroom', 'nut'], likes: ['salty', 'aroma', 'nutty'], food: 34 },
  grill: { n: '구이', mult: 1.5, tags: ['fish', 'veg', 'mushroom', 'nut'], likes: ['salty', 'hot', 'fresh'], food: 32 },
  jam: { n: '잼', mult: 1.7, tags: ['fruit'], likes: ['sweet', 'fresh', 'hot'], food: 14 },
  pie: { n: '파이', mult: 1.6, tags: ['fruit', 'veg', 'nut'], likes: ['sweet', 'nutty', 'aroma'], food: 38 },
  stir: { n: '볶음', mult: 1.45, tags: ['veg', 'fish', 'mushroom'], likes: ['hot', 'salty', 'nutty'], food: 34 },
  tea: { n: '차', mult: 1.6, tags: ['herb', 'fruit'], likes: ['aroma', 'sweet', 'fresh'], food: 16 },
};

const SKILLS = { farm: '농사', fish: '낚시', gather: '채집', bug: '곤충', cook: '요리', trade: '장사' };
const CAT_SKILL = { crop: 'farm', fish: 'fish', forage: 'gather', bug: 'bug', dish: 'cook' };
const xpNeed = lv => Math.round(40 * Math.pow(lv + 1, 1.55));

const ORIGINS = {
  farmer: { n: '농부', d: '기름진 섬에서 시작해요. 씨앗을 넉넉히 받고 농사가 조금 능숙해요.', skill: 'farm', coin: 300, items: { seed_turnip: 12, seed_strawberry: 3 }, spec: ['strawberry', 'corn', 'pumpkin', 'cabbage'] },
  angler: { n: '낚시꾼', d: '긴 부두와 연못이 있는 섬이에요. 낚시가 조금 능숙해요.', skill: 'fish', coin: 350, items: { salt: 6, lemon: 3, seed_turnip: 4 }, spec: ['peas', 'tomato', 'grape', 'spinach'] },
  artisan: { n: '장인', d: '나무가 울창한 섬이에요. 재료와 양념을 받고 요리가 조금 능숙해요.', skill: 'cook', coin: 300, items: { wood: 40, stone: 20, sugar: 6, butter: 4, seed_strawberry: 3 }, spec: ['strawberry', 'tomato', 'grape', 'frostcarrot'] },
  explorer: { n: '탐험가', d: '언덕과 오래된 유적이 있는 섬이에요. 채집이 조금 능숙해요.', skill: 'gather', coin: 350, items: { herb: 6, wildberry: 6, seed_peas: 4 }, spec: ['peas', 'melon', 'sweetpotato', 'frostcarrot'] },
  drifter: { n: '떠돌이', d: '거의 빈 섬이에요. 대신 여비가 넉넉하고 자전거가 있어요.', skill: 'trade', coin: 700, items: { herb: 3 }, bike: 1, spec: ['turnip', 'melon', 'sweetpotato', 'cabbage'] },
};

// ───────── 건축과 꾸미기. cost: w 나무, s 돌, c 코인 ─────────
const BUILD = {};
const bld = (tab, list) => list.forEach(o => { BUILD[o.id] = { tab, ...o }; });
const WALLS = { wood: ['나무벽', '#c98d55', '#8f5a35'], plaster: ['회벽', '#f3e6cf', '#9a6a45'], brick: ['벽돌벽', '#cf6b52', '#8c3f3a'], stone: ['돌벽', '#a9adb8', '#6c7084'], blue: ['하늘벽', '#8fc4dc', '#f2f6f4'] };
for (const [k, [n]] of Object.entries(WALLS)) {
  const cost = k === 'stone' || k === 'brick' ? { s: 3 } : { w: 3 };
  bld('벽', [{ id: 'wall_' + k, n, solid: 1, wall: k, cost }, { id: 'win_' + k, n: n + ' 창문', solid: 1, wall: k, win: 1, cost: { ...cost, c: 10 } }, { id: 'door_' + k, n: n + ' 문', wall: k, door: 1, cost: { ...cost, c: 15 } }]);
}
const FLOORS = [null, ['wood', '마루', { w: 1 }], ['plank', '흰 마루', { w: 1, c: 2 }], ['check', '체크 타일', { s: 1, c: 3 }], ['tatami', '돗자리', { c: 4 }], ['carpet', '붉은 융단', { c: 8 }], ['cobble', '돌길', { s: 1 }], ['dirt', '흙길', {}], ['brickroad', '벽돌길', { s: 1, c: 1 }], ['bridge', '나무다리', { w: 2 }]];
FLOORS.forEach((f, i) => f && bld('바닥', [{ id: 'fl_' + f[0], n: f[1], floor: i, cost: f[2] }]));
const ROOFS = [null, ['red', '붉은 지붕', '#e0604a'], ['blue', '푸른 지붕', '#4a86c8'], ['green', '초록 지붕', '#5aa564'], ['straw', '초가지붕', '#ddb35c'], ['dark', '기와지붕', '#59607c']];
ROOFS.forEach((r, i) => r && bld('지붕', [{ id: 'rf_' + r[0], n: r[1], roof: i, cost: { w: 2 } }]));
bld('가구', [
  { id: 'tent', n: '텐트', solid: 1, use: 'sleep', cost: { c: 100 } },
  { id: 'bed', n: '침대', solid: 1, use: 'sleep', cost: { w: 10, c: 40 } },
  { id: 'campfire', n: '모닥불', solid: 1, use: 'cook', light: 1, cost: { w: 6, s: 4 } },
  { id: 'stove', n: '화덕', solid: 1, use: 'cook', light: 1, cost: { s: 20, c: 80 } },
  { id: 'table', n: '탁자', solid: 1, cost: { w: 8 } },
  { id: 'chair', n: '의자', use: 'sit', cost: { w: 4 } },
  { id: 'sofa', n: '소파', use: 'sit', cost: { w: 6, c: 60 } },
  { id: 'shelf', n: '책장', solid: 1, cost: { w: 12, c: 20 } },
  { id: 'dresser', n: '옷장', solid: 1, use: 'dress', cost: { w: 14, c: 40 } },
  { id: 'lamp', n: '스탠드', solid: 1, light: 1, cost: { w: 2, c: 40 } },
  { id: 'pot', n: '화분', solid: 1, cost: { s: 2, c: 10 } },
  { id: 'counter', n: '진열대', solid: 1, cost: { w: 10, c: 20 } },
  { id: 'aquarium', n: '어항', solid: 1, cost: { s: 6, c: 150 }, need: 12 },
  { id: 'piano', n: '피아노', solid: 1, use: 'piano', cost: { w: 30, c: 400 }, need: 20 },
  { id: 'telescope', n: '망원경', solid: 1, cost: { w: 8, c: 350 }, need: 30 },
]);
bld('정원', [
  { id: 'fence', n: '울타리', solid: 1, cost: { w: 1 } },
  { id: 'hedge', n: '생울타리', solid: 1, cost: { c: 6 } },
  { id: 'streetlamp', n: '가로등', solid: 1, light: 1, cost: { s: 4, c: 50 } },
  { id: 'bench', n: '벤치', use: 'sit', cost: { w: 6 } },
  { id: 'flowers_r', n: '빨간 꽃밭', cost: { c: 8 } },
  { id: 'flowers_y', n: '노란 꽃밭', cost: { c: 8 } },
  { id: 'flowers_b', n: '파란 꽃밭', cost: { c: 8 } },
  { id: 'sapling', n: '묘목', solid: 1, cost: { c: 20 } },
  { id: 'signpost', n: '나무 간판', solid: 1, use: 'sign', cost: { w: 4 } },
  { id: 'crate', n: '나무상자', solid: 1, cost: { w: 3 } },
  { id: 'barrel', n: '나무통', solid: 1, cost: { w: 4 } },
  { id: 'statue', n: '석상', solid: 1, cost: { s: 30, c: 100 }, need: 10 },
  { id: 'fountain', n: '분수', solid: 1, cost: { s: 60, c: 300 }, need: 24 },
  { id: 'moonlamp', n: '달 조각 등', solid: 1, light: 2, cost: { s: 10, c: 200 }, secret: 1 },
]);
// 완성된 집: # 벽, W 창문, D 문, . 바닥 / 가구 문자는 key 참고
const PLANS = {
  cabin: { n: '작은 오두막', wall: 'wood', roof: 1, floor: 1, cost: { w: 60, s: 10, c: 300 }, rows: ['#####', '#b.s#', '#...W', '#..l#', '##D##'] },
  cottage: { n: '포근한 집', wall: 'plaster', roof: 2, floor: 2, cost: { w: 120, s: 40, c: 1200 }, rows: ['#######', '#b.kh.#', '#.....W', '#.t...#', '#.c..sW', '#l....#', '#W#D#W#'] },
  shop: { n: '아담한 가게', wall: 'brick', roof: 3, floor: 3, cost: { w: 80, s: 120, c: 2200 }, rows: ['########', '#ss..kb#', '#......#', '#nnnn..W', '#......D', '#l....pW', '##W##W##'] },
};
const PLAN_KEY = { b: 'bed', s: 'shelf', l: 'lamp', k: 'stove', h: 'dresser', t: 'table', c: 'chair', n: 'counter', p: 'pot' };

// ───────── 마을 사람들 ─────────
const NPCS = [
  { id: 'bori', n: '보리', job: '씨앗 가게', role: 'seedshop', like: 'crop', look: { hair: 1, hc: '#8a4b2a', sc: '#f2c29b', shirt: '#5aa564', pants: '#6b4a3a', hat: 'straw' },
    say: ['어서 와요! 계절마다 들어오는 씨앗이 달라요.', '작물은 물만 거르지 않으면 알아서 잘 커요. 하루쯤 잊어도 죽진 않고요.', '계절이 바뀌면 덜 자란 작물은 시들어요. 달력을 한 번씩 봐요.', '섬마다 잘 자라는 특산물이 있대요. 가방에서 별 표시를 찾아봐요.'] },
  { id: 'mangchi', n: '망치', job: '목공소', role: 'matshop', like: 'mat', look: { hair: 0, hc: '#3a2d33', sc: '#d99a70', shirt: '#d8743a', pants: '#3f4a6b', hat: 'band' },
    say: ['집은 한 번에 지어도 되고, 벽 하나씩 쌓아도 돼. 네 섬이잖아.', '지은 걸 치우면 재료는 전부 돌아와. 마음껏 부수고 다시 지어.', '삽으로 언덕도 만들고 물길도 낼 수 있어. 흙을 모아두라고.', '바다를 메우면 섬이 넓어져. 나도 처음엔 안 믿었지.'] },
  { id: 'danchu', n: '단추', job: '옷가게', role: 'dress', like: 'flower', look: { hair: 2, hc: '#e08fb0', sc: '#ffdcc4', shirt: '#b06fd0', pants: '#4a3a66' },
    say: ['오늘 기분은 무슨 색이에요?', '머리 모양만 바꿔도 다른 사람이 된 것 같다니까요.', '꽃을 보면 새 옷 생각이 나요.', '멋은 남이 아니라 나를 위해 부리는 거예요.'] },
  { id: 'hodu', n: '호두', job: '마을 식당', role: 'cook', like: 'dish', look: { hair: 0, hc: '#b8a48c', sc: '#f0c4a0', shirt: '#ffffff', pants: '#50505f', hat: 'chef' },
    say: ['부엌은 누구든 써도 좋아. 치우기만 하면!', '요리마다 어울리는 맛이 있어. 잼엔 단맛, 수프엔 짠맛처럼.', '같은 맛만 넣으면 심심해. 서로 다른 맛을 섞어봐.', '이름을 붙인 요리는 팔수록 유명해져. 단골이 생기는 거지.'] },
  { id: 'narae', n: '나래', job: '곤충 박사', role: 'bugs', like: 'bug', look: { hair: 1, hc: '#2f3f6f', sc: '#e8b48c', shirt: '#ffe08a', pants: '#5f7f4a', hat: 'band' },
    say: ['쉿, 천천히 걸어요. 뛰면 곤충이 도망가요.', '여름밤 숲에 가봤어요? 불빛이 떠다녀요.', '도감이 채워지면 새 가구도 만들 수 있게 돼요.', '겨울에도 나비가 있어요. 정말로요!'] },
  { id: 'mulgyeol', n: '물결', job: '호숫가 낚시꾼', role: 'fishshop', like: 'fish', look: { hair: 3, hc: '#4a7f8f', sc: '#c98d66', shirt: '#3f7fb0', pants: '#d8c49a' },
    say: ['바늘이 색칠된 곳에 왔을 때 당겨. 서두르지 말고.', '호수, 강, 바다, 물이 다르면 물고기도 달라.', '밤에만 나오는 녀석들이 있지. 메기 같은.', '섬에 연못을 파면 거기서도 민물고기가 낚여.'] },
  { id: 'ikki', n: '이끼', job: '숲지기', role: 'forest', like: 'forage', look: { hair: 2, hc: '#5f7f4a', sc: '#b87f5c', shirt: '#4a5f3f', pants: '#3a3a33' },
    say: ['나무는 베어도 며칠이면 다시 자란단다.', '오래된 비석을 보았니? 다섯 개가 있다고들 하지.', '숲 한가운데의 큰 나무는 이 땅보다 나이가 많아.', '조용히 걷다 보면 숲이 먼저 말을 걸어온단다.'] },
  { id: 'sagong', n: '사공', job: '나룻배', role: 'ferry', like: 'fish', look: { hair: 0, hc: '#8f8f9c', sc: '#d9a27c', shirt: '#5f6f8f', pants: '#3a3f55', hat: 'straw' },
    say: ['섬으로 갈 텐가? 뱃삯은 됐네.', '바람이 좋은 날이군.', '언젠가 더 먼 곳까지 노를 저어볼까 하네.', '자네 섬, 멀리서 보니 제법 근사하더군.'] },
];
const STELES = ['“첫째 돌은 말한다. 달이 물에 내려앉은 밤이 있었다.”', '“둘째 돌은 말한다. 사람들은 물가에 등을 걸고 길을 밝혔다.”', '“셋째 돌은 말한다. 등불이 꺼지자 숲이 길을 감추었다.”', '“넷째 돌은 말한다. 큰 나무의 북쪽, 가장 어두운 곳을 보라.”', '“다섯째 돌은 말한다. 다섯 목소리를 모두 들은 이에게 샘이 열린다.”'];
