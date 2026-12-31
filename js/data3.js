'use strict';
// ───────── 1.3 데이터: 씨앗, 과일나무, 광물, 요리, 기계, 가구, 떠돌이 상인 ─────────

// ── 작물. any: 어느 계절에나 자란다 ──
const CROP3 = [
  { id: 'carrot', n: '당근', s: 0, d: 2, seed: 20, p: 42, tag: 'veg', fl: 'sweet', look: 'root', c: '#ff9440', c2: '#c85a22' },
  { id: 'potato', n: '감자', s: 0, d: 3, seed: 28, p: 62, tag: 'veg', fl: 'nutty', look: 'root', c: '#e0b878', c2: '#a87c48' },
  { id: 'onion', n: '양파', s: 0, d: 3, seed: 22, p: 52, tag: 'veg', fl: 'hot', look: 'root', c: '#e8a860', c2: '#a8603a' },
  { id: 'garlic', n: '마늘', s: 0, d: 4, seed: 40, p: 94, tag: 'veg', fl: 'hot', look: 'root', c: '#fff6ec', c2: '#c8a8c0' },
  { id: 'tulip', n: '튤립', s: 0, d: 3, seed: 30, p: 66, tag: 'herb', fl: 'aroma', look: 'flower', c: '#ff6f8f', c2: '#c83a68' },
  { id: 'wheat', n: '밀', s: 1, d: 2, seed: 12, p: 28, tag: 'grain', fl: 'nutty', look: 'grain', c: '#f0c050', c2: '#b8842c' },
  { id: 'cucumber', n: '오이', s: 1, d: 3, re: 2, seed: 48, p: 30, tag: 'veg', fl: 'fresh', look: 'bush', c: '#b0e468', c2: '#2c7434' },
  { id: 'pepper', n: '고추', s: 1, d: 3, re: 2, seed: 52, p: 33, tag: 'veg', fl: 'hot', look: 'bush', c: '#e83828', c2: '#9c1c24' },
  { id: 'eggplant', n: '가지', s: 1, d: 4, re: 2, seed: 58, p: 40, tag: 'veg', fl: 'fresh', look: 'bush', c: '#7a4ab0', c2: '#46266f' },
  { id: 'sunflower', n: '해바라기', s: 1, d: 5, seed: 50, p: 118, tag: 'herb', fl: 'nutty', look: 'flower', c: '#ffc828', c2: '#8a4c24' },
  { id: 'pineapple', n: '파인애플', s: 1, d: 6, re: 3, seed: 150, p: 120, tag: 'fruit', fl: 'fresh', look: 'spike', c: '#f4b838', c2: '#b06a24' },
  { id: 'radish', n: '무', s: 2, d: 3, seed: 26, p: 60, tag: 'veg', fl: 'hot', look: 'root', c: '#f8fcf0', c2: '#8cc860' },
  { id: 'beet', n: '사탕무', s: 2, d: 3, seed: 28, p: 58, tag: 'veg', fl: 'sweet', look: 'root', c: '#c83868', c2: '#7c1c48' },
  { id: 'rice', n: '벼', s: 2, d: 4, seed: 24, p: 60, tag: 'grain', fl: 'nutty', look: 'grain', c: '#e8d060', c2: '#a8903c' },
  { id: 'napa', n: '배추', s: 2, d: 4, seed: 42, p: 96, tag: 'veg', fl: 'fresh', look: 'leaf', c: '#d8ec9c', c2: '#7cb050' },
  { id: 'mum', n: '국화', s: 2, d: 4, seed: 36, p: 84, tag: 'herb', fl: 'aroma', look: 'flower', c: '#ffb03c', c2: '#d8682c' },
  { id: 'scallion', n: '대파', s: 3, d: 2, seed: 16, p: 36, tag: 'veg', fl: 'hot', look: 'tall', c: '#58b058', c2: '#f4f8e8' },
  { id: 'snowdrop', n: '설강화', s: 3, d: 3, seed: 32, p: 70, tag: 'herb', fl: 'aroma', look: 'flower', c: '#f4faff', c2: '#a8c8e8' },
  { id: 'frostberry', n: '서리딸기', s: 3, d: 4, re: 2, seed: 78, p: 50, tag: 'fruit', fl: 'fresh', look: 'bush', c: '#78b8f8', c2: '#3c70c0' },
  { id: 'ginseng', n: '산삼', s: 0, any: 1, d: 9, seed: 480, p: 1050, tag: 'herb', fl: 'aroma', look: 'root', c: '#e8cc94', c2: '#a07c4c', rare: 1 },
  { id: 'starfruit', n: '별열매', s: 0, any: 1, d: 7, re: 4, seed: 620, p: 420, tag: 'fruit', fl: 'sweet', look: 'bush', c: '#ffe45c', c2: '#e09c28', rare: 1 },
];
add('crop', CROP3);
for (const c of CROP3) ITEMS['seed_' + c.id] = { id: 'seed_' + c.id, n: c.n + ' 씨앗', cat: 'seed', crop: c.id, p: Math.floor(c.seed / 2), buy: c.seed };
const sName = c => c.any ? '사계절' : SEASONS[c.s];

// ── 과일나무: 짓기의 과수에서 심는다. 6일 자라고, 제철에는 날마다 하나씩 열린다 ──
const TREE_DAYS = 6, TREES3 = [
  { id: 'peach', n: '복숭아', s: 0, d: TREE_DAYS, tree: 1, p: 78, tag: 'fruit', fl: 'sweet', look: 'bush', c: '#ffb090', c2: '#e86880', cost: 900 },
  { id: 'apple', n: '사과', s: 2, d: TREE_DAYS, tree: 1, p: 72, tag: 'fruit', fl: 'fresh', look: 'bush', c: '#e8403c', c2: '#a01c30', cost: 800 },
  { id: 'persimmon', n: '감', s: 2, d: TREE_DAYS, tree: 1, p: 80, tag: 'fruit', fl: 'sweet', look: 'bush', c: '#ff8c34', c2: '#c8541c', cost: 950 },
  { id: 'plum', n: '자두', s: 1, d: TREE_DAYS, tree: 1, p: 70, tag: 'fruit', fl: 'fresh', look: 'bush', c: '#a04890', c2: '#5c2460', cost: 800 },
  { id: 'tangerine', n: '감귤', s: 3, d: TREE_DAYS, tree: 1, p: 88, tag: 'fruit', fl: 'fresh', look: 'bush', c: '#ffa428', c2: '#d86c14', cost: 1100 },
];
add('crop', TREES3);
bld('과수', TREES3.map(t => ({ id: 'ft_' + t.id, n: t.n + '나무', solid: 1, use: 'fruit', fruit: t.id, cost: { c: t.cost }, d: `${TREE_DAYS}일 동안 자라고, ${SEASONS[t.s]}마다 날마다 하나씩 열려요. 세 개까지 달려 있어요.` })));

// ── 채집, 곤충, 물고기 ──
add('forage', [
  { id: 'fern', n: '고사리', s: [0], at: 'forest', p: 26, tag: 'veg', fl: 'nutty', look: 'leaf', c: '#6fa04c', c2: '#3c6a34' },
  { id: 'mulberry', n: '오디', s: [0, 1], at: 'forest', p: 32, tag: 'fruit', fl: 'sweet', look: 'cluster', c: '#6a3878', c2: '#3a1c4c' },
  { id: 'ginkgo', n: '은행', s: [2], at: 'field', p: 34, tag: 'nut', fl: 'nutty', look: 'nut', c: '#f8d868', c2: '#c89838' },
  { id: 'truffle', n: '송로버섯', s: [2, 3], at: 'forest', p: 95, tag: 'mushroom', fl: 'aroma', look: 'nut', c: '#5c4034', c2: '#30201c' },
  { id: 'seaweed', n: '미역', s: [0, 3], at: 'beach', p: 22, tag: 'veg', fl: 'salty', look: 'leaf', c: '#3f8060', c2: '#20503c' },
  { id: 'starfish', n: '불가사리', s: [1, 2], at: 'beach', p: 36, look: 'cluster', c: '#ff8a5c', c2: '#c84c34' },
  { id: 'coral', n: '산호', s: [0, 1, 2, 3], at: 'beach', p: 62, look: 'cluster', c: '#ff7890', c2: '#b83c5c' },
]);
const f3 = [
  { id: 'loach', n: '미꾸라지', w: 'lake', s: [1, 2], r: 1, p: 34, c: '#a88848', c2: '#5c4828', slim: 1 }, { id: 'koi', n: '비단잉어', w: 'lake', s: [0, 2], t: [5, 11], r: 3, p: 188, c: '#fff4ec', c2: '#f0582c' },
  { id: 'mandarin', n: '쏘가리', w: 'river', s: [0, 1, 2], r: 2, p: 98, c: '#d8b050', c2: '#6c5028' }, { id: 'eel', n: '뱀장어', w: 'river', s: [1, 2], t: [19, 30], r: 3, p: 166, c: '#5c6470', c2: '#e8dcb0', slim: 1 },
  { id: 'anchovy', n: '멸치', w: 'sea', s: [0, 1, 2, 3], r: 1, p: 22, c: '#b8d0e0', c2: '#5880a8', slim: 1 }, { id: 'flounder', n: '넙치', w: 'sea', s: [0, 3], r: 2, p: 90, c: '#b89868', c2: '#786040' },
  { id: 'crab', n: '꽃게', w: 'sea', s: [0, 2], r: 2, p: 108, c: '#e8704c', c2: '#a83c30', look: 'crab' }, { id: 'lobster', n: '바닷가재', w: 'sea', s: [3], r: 3, p: 220, c: '#d83c34', c2: '#8c1c28', look: 'crab' }, { id: 'sunfish', n: '개복치', w: 'sea', s: [1], r: 4, p: 460, c: '#c0ccdc', c2: '#74849c' },
  { id: 'lampfish', n: '초롱아귀', w: 'cave', s: [0, 1, 2, 3], r: 3, p: 275, c: '#5c4870', c2: '#ffe06c' }, { id: 'stonefish', n: '바위메기', w: 'cave', s: [0, 1, 2, 3], r: 2, p: 116, c: '#8c8890', c2: '#504c5c' }];
f3.forEach(f => { f.tag = 'fish'; f.fl = 'salty'; }); add('fish', f3);
add('bug', [
  { id: 'swallowbf', n: '제비나비', s: [0, 1], t: [8, 18], r: 2, p: 86, look: 'bf', c: '#3c5cb8', c2: '#1c2450' }, { id: 'snail', n: '달팽이', s: [0, 1], r: 1, p: 28, look: 'snail', c: '#d89858', c2: '#8c5830' }, { id: 'hopper', n: '메뚜기', s: [1, 2], t: [8, 19], r: 1, p: 34, look: 'beetle', c: '#8cc048', c2: '#4c7828' },
  { id: 'mantis', n: '사마귀', s: [2], t: [8, 18], r: 2, p: 90, look: 'stag', c: '#78b84c', c2: '#3c6c30' }, { id: 'longhorn', n: '하늘소', s: [1], t: [16, 30], r: 3, p: 180, look: 'stag', c: '#4c4c5c', c2: '#e8e4d8' }, { id: 'moonmoth', n: '달나방', s: [0, 1], t: [20, 30], r: 3, p: 240, look: 'bf', c: '#b8f0c8', c2: '#58a898' }, { id: 'snowbug', n: '눈벌레', s: [3], r: 1, p: 42, look: 'bee', c: '#f4f8ff', c2: '#7888a8' },
]);

// ── 광물과 유물 ──
add('ore', [
  { id: 'silver', n: '은 광석', p: 28, look: 'lump', c: '#7c8498', c2: '#eaf2ff' }, { id: 'silverbar', n: '은괴', p: 118, look: 'bar', c: '#e4ecf8', c2: '#98a4bc', made: 1 },
  { id: 'quartz', n: '수정', p: 42, look: 'gem', c: '#e8ecff', c2: '#a8a4d8' }, { id: 'obsidian', n: '흑요석', p: 74, look: 'gem', c: '#3c3454', c2: '#181428' }, { id: 'jade', n: '비취', p: 150, look: 'gem', c: '#7cd89c', c2: '#2c8c60' },
  { id: 'sapphire', n: '사파이어', p: 190, look: 'gem', c: '#4c8cf0', c2: '#1c3ca0' }, { id: 'opal', n: '오팔', p: 280, look: 'gem', c: '#f0ecff', c2: '#c0a8e0' }, { id: 'diamond', n: '금강석', p: 640, look: 'gem', c: '#e0f8ff', c2: '#88b8e8' },
]);
add('relic', [
  { id: 'rooftile', n: '연꽃무늬 기와', p: 80, look: 'tile3', c: '#9098a0', c2: '#50586c' }, { id: 'footprint', n: '발자국 화석', p: 115, look: 'foot3', c: '#c8b088', c2: '#785c40' }, { id: 'clayman', n: '웃는 토우', p: 135, look: 'clay3', c: '#d0906c', c2: '#8c5038' }, { id: 'mirror', n: '청동 거울', p: 195, look: 'mirror3', c: '#88b89c', c2: '#48705c' }, { id: 'amber', n: '벌레 든 호박', p: 240, look: 'amber3', c: '#ffb038', c2: '#b8601c' },
]);

// ── 가공품과 공예품 ──
add('good', [
  { id: 'honey', n: '꿀', p: 105, fl: 'sweet', look: 'honey3', c: '#ffb428', c2: '#c8741c' }, { id: 'flour', n: '밀가루', p: 40, tag: 'grain', fl: 'nutty', look: 'sack3', c: '#fff8ec', c2: '#c8a878' }, { id: 'oil', n: '해바라기 기름', p: 215, fl: 'nutty', look: 'oil3', c: '#ffd848', c2: '#c89424' },
  { id: 'basket', n: '짚 바구니', p: 70, look: 'basket3', c: '#e0b050', c2: '#9c6c2c' }, { id: 'candle', n: '밀랍 초', p: 165, look: 'candle3', c: '#fff0c0', c2: '#ff9838' }, { id: 'perfume', n: '꽃향수', p: 520, look: 'perfume3', c: '#ffa8c8', c2: '#c0588c' }, { id: 'hairpin', n: '비취 비녀', p: 440, look: 'pin3', c: '#e4ecf8', c2: '#58c08c' }, { id: 'bracelet', n: '사파이어 팔찌', p: 490, look: 'brace3', c: '#e4ecf8', c2: '#4c8cf0' }, { id: 'cuckoo', n: '뻐꾸기시계', p: 720, look: 'cuckoo3', c: '#a86c40', c2: '#f4e4c0' }, { id: 'crown', n: '금강석 왕관', p: 1650, look: 'crown3', c: '#ffd23a', c2: '#e0f8ff' },
]);
add('mat', [{ id: 'compost', n: '퇴비', p: 6, buy: 20, look: 'comp3', c: '#7c5038', c2: '#4c3024' }, { id: 'bait', n: '미끼', p: 3, buy: 14, look: 'bait3', c: '#f08c78', c2: '#5880a8' }, { id: 'tmap', n: '보물 지도', p: 90, look: 'map3', c: '#f0d8a0', c2: '#c8404c' }]);
Object.assign(MADE, { dry: { n: '말림', f: p => p * 3.7 + 24 }, cut: { n: '브로치', f: p => p * 1.9 + 45 } });
/** 이 재료로 만들 수 있는 가공품인지 */
const madeOk = (m, i) => m === 'cut' ? i.look === 'gem' && !i.made : m === 'dry' ? ['fruit', 'mushroom', 'herb'].includes(i.tag) : ['fruit', 'veg', 'mushroom'].includes(i.tag);
CRAFTS.push({ id: 'bait', need: { herb: 2 }, n: 6, raw: 1 }, { id: 'basket', need: { hay: 3, wood: 2 } }, { id: 'candle', need: { honey: 1 } }, { id: 'perfume', need: { oil: 1 }, any: 'flower', anyN: 3 }, { id: 'hairpin', need: { silverbar: 1, jade: 1 } }, { id: 'bracelet', need: { silverbar: 1, sapphire: 1 } }, { id: 'cuckoo', need: { wood: 12, ironbar: 2, gear: 1 } }, { id: 'crown', need: { goldbar: 2, ruby: 1, diamond: 1 } });
FLOWERS.push('tulip', 'sunflower', 'mum', 'snowdrop');

// ── 기계 ──
const natural = k => { const i = info(k); return !k.includes(':') && ['crop', 'forage'].includes(i.cat) ? i : null; };
Object.assign(MACH, {
  dryer: { time: 540, rec: k => { const i = natural(k); return i && madeOk('dry', i) && !i.rare ? { need: 3, out: 'dry:' + i.id } : null; } },
  mill: { time: 60, rec: k => ({ wheat: { need: 1, out: 'flour' }, rice: { need: 1, out: 'flour', n: 2 }, corn: { need: 1, out: 'flour', n: 3 }, beet: { need: 1, out: 'sugar', n: 6 } })[parse(k)[0]] },
  press: { time: 240, rec: k => (parse(k)[0] === 'sunflower' ? { need: 1, out: 'oil' } : null) },
  composter: { time: 180, rec: k => (natural(k) && !natural(k).rare ? { need: 2, out: 'compost', n: 2 } : null) },
  gemcut: { time: 300, rec: k => { const i = info(k); return i.cat === 'ore' && madeOk('cut', i) ? { need: 1, out: 'cut:' + i.id } : null; } },
  cask: { time: 1440, up: 1, rec: k => { const [id, q] = parse(k); return q < 3 && (['cheese', 'honey'].includes(id) || /^(juice|jar):/.test(id)) ? { need: 1, out: id } : null; } },
  hive: { time: 0, self: 1, rec: () => null },
});
{ const f = MACH.furnace.rec; MACH.furnace.rec = k => (parse(k)[0] === 'silver' ? { need: 3, out: 'silverbar' } : f(k)); }
bld('기계', [
  { id: 'hive', n: '벌통', solid: 1, use: 'mach', cost: { w: 24, s: 2, i: { ironbar: 1 } }, d: '겨울이 아니면 이틀마다 꿀이 모여요. 둘레에 꽃이 있으면 두 배예요.' },
  { id: 'composter', n: '퇴비통', solid: 1, use: 'mach', cost: { w: 16 }, d: '남는 작물과 채집물 2개로 퇴비를 만들어요. 밭에 뿌리면 더 좋은 작물이 나와요.' },
  { id: 'dryer', n: '건조대', solid: 1, use: 'mach', cost: { w: 18, s: 2 }, d: '과일, 버섯, 꽃과 허브 3개를 말려요.' },
  { id: 'mill', n: '맷돌', solid: 1, use: 'mach', cost: { s: 26 }, d: '밀, 벼, 옥수수는 가루로, 사탕무는 설탕으로 빻아요.' },
  { id: 'press', n: '기름틀', solid: 1, use: 'mach', cost: { w: 14, s: 10, i: { ironbar: 1 } }, d: '해바라기로 기름을 짜요.' },
  { id: 'gemcut', n: '세공대', solid: 1, use: 'mach', cost: { w: 10, s: 10, i: { silverbar: 1 } }, d: '보석을 깎아 브로치를 만들어요.' },
  { id: 'cask', n: '숙성 통', solid: 1, use: 'mach', cost: { w: 30, i: { copperbar: 2 } }, d: '주스, 절임, 치즈, 꿀을 하루 재워 품질을 한 단계 올려요.' },
]);

// ── 요리. need: 함께 들어가는 재료 ──
Object.assign(COOK, {
  bread: { n: '빵', mult: 1.75, tags: ['grain'], likes: ['sweet', 'nutty', 'aroma'], food: 30 },
  kimchi: { n: '김치', mult: 1.6, tags: ['veg'], likes: ['hot', 'salty', 'fresh'], food: 20 },
  skewer: { n: '꼬치', mult: 1.55, tags: ['fish', 'mushroom', 'veg', 'fruit'], likes: ['hot', 'sweet', 'nutty'], food: 26 },
  noodle: { n: '국수', mult: 1.7, tags: ['veg', 'fish', 'mushroom'], likes: ['salty', 'hot', 'aroma'], food: 44, need: { flour: 1 } },
  bowl: { n: '덮밥', mult: 1.75, tags: ['fish', 'veg', 'mushroom'], likes: ['salty', 'nutty', 'hot'], food: 48, need: { rice: 1 } },
  cake: { n: '케이크', mult: 2.2, tags: ['fruit', 'nut'], likes: ['sweet', 'fresh', 'aroma'], food: 42, need: { flour: 1, egg: 1 } },
});
/** 요리를 먹으면 맛에 따라 잠시 힘이 난다 */
const BUFF = { sweet: ['달콤한 손길', '채집과 수확에서 하나 더 나올 때가 많아요'], hot: ['매콤한 발걸음', '걸음이 빨라져요'], nutty: ['고소한 든든함', '일할 때 체력이 덜 들어요'], fresh: ['상큼한 집중', '낚시 고리가 넓어져요'], salty: ['짭짤한 힘', '광석이 하나 더 나와요'], aroma: ['향긋한 기척', '곤충이 도망가지 않아요'] }, BUFF_MIN = 360;

// ── 벽, 지붕, 바닥. 저장에 번호로 남으므로 늘 뒤에만 붙인다 ──
const oldWalls = Object.keys(WALLS), wCost = k => k === 'stone' || k === 'brick' || k === 'glass' ? { s: 3 } : { w: 3 };
Object.assign(WALLS, { log: ['통나무벽', '#b87848', '#6c4028'], hanok: ['한옥벽', '#f8f0dc', '#5c3a2c'], glass: ['유리벽', '#a4dcec', '#f4f8f4'] });
for (const [k, [n]] of Object.entries(WALLS)) { const cost = wCost(k), L = oldWalls.includes(k) ? [] : [{ id: 'wall_' + k, n, solid: 1, wall: k, cost }, ...(k === 'glass' ? [] : [{ id: 'win_' + k, n: n + ' 창문', solid: 1, wall: k, win: 1, cost: { ...cost, c: 10 } }]), { id: 'door_' + k, n: n + ' 문', wall: k, door: 1, cost: { ...cost, c: 15 } }]; if (k !== 'glass') L.push({ id: 'flw_' + k, n: n + ' 꽃창문', solid: 1, wall: k, win: 1, fb: 1, cost: { ...cost, c: 24 } }, { id: 'aww_' + k, n: n + ' 차양창', solid: 1, wall: k, win: 1, aw: 1, cost: { ...cost, c: 30 } }); bld('벽', L); }
const GLASSROOF = ROOFS.length; ROOFS.push(['glass', '유리 지붕', '#78b8d0'], ['pink', '분홍 지붕', '#e88ca4'], ['violet', '보라 지붕', '#8c70c0']);
for (let i = GLASSROOF; i < ROOFS.length; i++) bld('지붕', [{ id: 'rf_' + ROOFS[i][0], n: ROOFS[i][1], roof: i, cost: i === GLASSROOF ? { s: 2, c: 12 } : { w: 2, c: 2 }, ...(i === GLASSROOF ? { d: '유리 지붕 아래 밭에서는 어느 계절 작물이든 자라요.' } : {}) }]);
for (const f of [['marble', '대리석', { s: 2, c: 6 }], ['mosaic', '모자이크', { s: 1, c: 6 }], ['slate', '판석길', { s: 2 }], ['autumn', '낙엽길', { c: 2 }]]) { FLOORS.push(f); bld('바닥', [{ id: 'fl_' + f[0], n: f[1], floor: FLOORS.length - 1, cost: f[2] }]); }
Object.assign(PLAN_KEY, { P: 'planter', f: 'fireplace', C: 'clock', r: 'cupboard', m: 'cushion' });
Object.assign(PLANS, {
  green: { n: '온실', wall: 'glass', roof: GLASSROOF, floor: 6, cost: { w: 20, s: 90, c: 1800 }, rows: ['########', '#~~~~~~#', '#~~~~~~#', '#......D', '#~~~~~~#', '#~~~~~~#', '########'] },
  hanok: { n: '작은 한옥', wall: 'hanok', roof: 5, floor: 1, cost: { w: 160, s: 60, c: 2600 }, rows: ['#########', '#b.r.h..#', '#.......W', '#..mtm..#', '#.......W', '#l.....P#', '##W#D#W##'] },
  manor: { n: '언덕 위 저택', wall: 'plaster', roof: 8, floor: 2, cost: { w: 220, s: 160, c: 5200 }, rows: ['###########', '#bh.sfs.kr#', '#.........W', '#...mtm...#', '#.........W', '#l..c.c..C#', '#P.......P#', '#F#A#D#A#F#'] },
});

// ── 가구와 정원 ──
bld('가구', [
  { id: 'fireplace', n: '벽난로', solid: 1, light: 1, use: 'cook', cost: { s: 30, c: 120 } }, { id: 'clock', n: '괘종시계', solid: 1, cost: { w: 16, c: 120 } }, { id: 'cupboard', n: '찬장', solid: 1, cost: { w: 14, c: 40 } }, { id: 'cushion', n: '방석', use: 'sit', cost: { c: 20 } }, { id: 'books', n: '책 더미', solid: 1, cost: { c: 15 } }, { id: 'teatable', n: '찻상', solid: 1, cost: { w: 8, c: 30 } }, { id: 'globe', n: '지구본', solid: 1, cost: { w: 4, c: 90 } }, { id: 'bathtub', n: '욕조', solid: 1, cost: { s: 14, c: 160 } }, { id: 'easel', n: '이젤', solid: 1, cost: { w: 6, c: 40 } }, { id: 'jewelbox', n: '보석 진열장', solid: 1, light: 1, cost: { w: 6, c: 200, i: { amethyst: 1, topaz: 1 } } },
]);
bld('정원', [
  { id: 'planter', n: '꽃 상자', solid: 1, cost: { w: 3, c: 12 } }, { id: 'well', n: '우물', solid: 1, cost: { s: 24, c: 60 } }, { id: 'stonelamp', n: '석등', solid: 1, light: 1, cost: { s: 12, c: 40 } }, { id: 'swing', n: '그네', use: 'sit', cost: { w: 16, c: 40 } }, { id: 'picnic', n: '소풍 돗자리', use: 'sit', cost: { c: 45 } }, { id: 'pinwheel', n: '바람개비', solid: 1, cost: { w: 2, c: 15 } }, { id: 'postbox', n: '우체통', solid: 1, cost: { w: 4, c: 30 } }, { id: 'cart', n: '꽃수레', solid: 1, cost: { w: 18, c: 80 } }, { id: 'fruitstand', n: '과일 매대', solid: 1, cost: { w: 16, c: 90 } }, { id: 'fishstand', n: '생선 매대', solid: 1, cost: { w: 16, c: 90 } }, { id: 'clothstand', n: '옷감 매대', solid: 1, cost: { w: 16, c: 90 } }, { id: 'anchor', n: '닻', solid: 1, cost: { s: 6, i: { ironbar: 1 } } }, { id: 'snowman', n: '눈사람', solid: 1, cost: { c: 25 } }, { id: 'arch', n: '꽃 아치', cost: { w: 10, c: 60 } }, { id: 'woodpile', n: '장작더미', solid: 1, cost: { w: 12 } }, { id: 'flagpole', n: '깃대', solid: 1, cost: { w: 6, c: 20 } },
]);

// ── 떠돌이 상인: 이레에 이틀, 마을 광장에 온다 ──
NPCS.push({ id: 'baram', n: '바람', job: '떠돌이 상인', role: 'wander', like: 'relic', look: { hair: 2, hc: '#d8d4e4', sc: '#c98d66', shirt: '#8c4c9c', pants: '#3a3050', hat: 'straw' }, say: ['멀리서 온 물건이오. 오늘 지나면 언제 또 올지 몰라요.', '이레에 이틀은 이 마을에 들르지. 셋째 날과 여섯째 날.', '별열매 씨앗은 계절을 타지 않는다네. 귀한 거라오.', '보물 지도는 진짜냐고? 파 보면 알지 않겠소?'] });
const wanderHere = d => [2, 5].includes(d % 7);
