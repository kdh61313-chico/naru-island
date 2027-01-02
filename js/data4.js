'use strict';
// ───────── 1.4 데이터: 설산과 사막, 축제와 낚시 대회 ─────────

// ── 새 지역의 물고기, 곤충, 채집물, 광물, 유물 ──
const ALLS = [0, 1, 2, 3], F4 = [
  { id: 'smelt', n: '빙어', w: 'ice', s: ALLS, r: 1, p: 38, c: '#d8ecf8', c2: '#88b0d0', slim: 1 }, { id: 'masu', n: '산천어', w: 'ice', s: ALLS, r: 1, p: 56, c: '#b8c8a8', c2: '#e88868' }, { id: 'lenok', n: '열목어', w: 'ice', s: ALLS, r: 2, p: 112, c: '#c09868', c2: '#6c3c40' }, { id: 'snowtrout', n: '눈꽃송어', w: 'ice', s: ALLS, t: [6, 12], r: 3, p: 236, c: '#f4f8ff', c2: '#78b8f0' }, { id: 'auroraray', n: '오로라가오리', w: 'ice', s: ALLS, t: [19, 30], r: 4, p: 640, c: '#78e8c8', c2: '#a070e8' },
  { id: 'gudgeon', n: '모래무지', w: 'oasis', s: ALLS, r: 1, p: 40, c: '#e0c890', c2: '#a08050', slim: 1 }, { id: 'cichlid', n: '줄무늬 시클리드', w: 'oasis', s: ALLS, r: 1, p: 62, c: '#ffc848', c2: '#3c5c98' }, { id: 'glasscat', n: '유리메기', w: 'oasis', s: ALLS, r: 2, p: 120, c: '#d0f0ec', c2: '#78a8a8', slim: 1 }, { id: 'mirage', n: '신기루잉어', w: 'oasis', s: ALLS, t: [11, 16], r: 3, p: 248, c: '#ffd0e0', c2: '#e88c48' }, { id: 'sunray', n: '해무늬황어', w: 'oasis', s: ALLS, t: [5, 9], r: 4, p: 610, c: '#ffb830', c2: '#d84830' }];
F4.forEach(f => { f.tag = 'fish'; f.fl = 'salty'; }); add('fish', F4);
add('bug', [
  { id: 'snowbf', n: '눈꽃나비', s: ALLS, at: 'snow', t: [7, 18], r: 1, p: 64, look: 'bf', c: '#f0f8ff', c2: '#88c0f0' }, { id: 'icecricket', n: '얼음귀뚜라미', s: ALLS, at: 'snow', t: [17, 30], r: 2, p: 118, look: 'beetle', c: '#98d8f0', c2: '#3c7098' }, { id: 'aurorafly', n: '오로라나방', s: ALLS, at: 'snow', t: [20, 30], r: 3, p: 320, look: 'bf', c: '#80f0c0', c2: '#a878f0', glow: 1 },
  { id: 'dungbeetle', n: '쇠똥구리', s: ALLS, at: 'desert', r: 1, p: 58, look: 'beetle', c: '#4c4860', c2: '#201c30' }, { id: 'scorpion', n: '꼬마전갈', s: ALLS, at: 'desert', t: [17, 30], r: 2, p: 126, look: 'stag', c: '#d8984c', c2: '#7c4820' }, { id: 'goldscarab', n: '황금풍뎅이', s: ALLS, at: 'desert', t: [6, 17], r: 3, p: 340, look: 'beetle', c: '#ffc828', c2: '#a86c10' },
]);
add('forage', [
  { id: 'iceflower', n: '얼음꽃', s: ALLS, at: 'snow', p: 46, tag: 'herb', fl: 'aroma', look: 'cluster', c: '#b8e8ff', c2: '#5898d8' }, { id: 'pinecone', n: '솔방울', s: ALLS, at: 'snow', p: 24, tag: 'nut', fl: 'nutty', look: 'nut', c: '#a87850', c2: '#6c4430' }, { id: 'snowmush', n: '눈송이버섯', s: ALLS, at: 'snow', p: 52, tag: 'mushroom', fl: 'fresh', look: 'cluster', c: '#f4faff', c2: '#a8c0e0' },
  { id: 'date', n: '대추야자', s: ALLS, at: 'desert', p: 44, tag: 'fruit', fl: 'sweet', look: 'cluster', c: '#b86830', c2: '#6c3018' }, { id: 'cactusfruit', n: '선인장 열매', s: ALLS, at: 'desert', p: 50, tag: 'fruit', fl: 'fresh', look: 'bush', c: '#f05888', c2: '#a82858' }, { id: 'aloe', n: '알로에', s: ALLS, at: 'desert', p: 36, tag: 'herb', fl: 'fresh', look: 'leaf', c: '#78c078', c2: '#3c7850' },
]);
add('ore', [{ id: 'icegem', n: '만년빙옥', p: 170, look: 'gem', c: '#a8f0ff', c2: '#3c90d0' }, { id: 'turquoise', n: '터키석', p: 160, look: 'gem', c: '#48d8c8', c2: '#1c8088' }, { id: 'sunstone', n: '태양석', p: 260, look: 'gem', c: '#ff9838', c2: '#c83c20' }]);
add('relic', [
  { id: 'tusk', n: '매머드 상아', p: 210, look: 'tusk4', c: '#f8ecd0', c2: '#b89870' }, { id: 'frozenflower', n: '얼음 속 꽃', p: 165, look: 'frozen4', c: '#c8f0ff', c2: '#f078a8' }, { id: 'stonesled', n: '돌썰매 조각', p: 95, look: 'sled4', c: '#98a8b8', c2: '#586878' },
  { id: 'startablet', n: '별자리 석판', p: 220, look: 'tablet4', c: '#c8a878', c2: '#58407c' }, { id: 'oillamp', n: '오래된 등잔', p: 150, look: 'lamp4', c: '#e0a838', c2: '#8c5820' }, { id: 'camelfig', n: '청동 낙타', p: 185, look: 'camel4', c: '#78a890', c2: '#40685c' }, { id: 'sundial', n: '작은 해시계', p: 125, look: 'dial4', c: '#e0cca0', c2: '#987848' },
]);
const CROP4 = [{ id: 'dragonfruit', n: '용과', s: 0, any: 1, d: 6, re: 3, seed: 260, p: 150, tag: 'fruit', fl: 'fresh', look: 'bush', c: '#f04888', c2: '#58b858', rare: 1 }, { id: 'icelettuce', n: '얼음상추', s: 3, d: 3, seed: 44, p: 92, tag: 'veg', fl: 'fresh', look: 'leaf', c: '#b8f0e8', c2: '#58a8b0', rare: 1 }];
add('crop', CROP4); for (const c of CROP4) ITEMS['seed_' + c.id] = { id: 'seed_' + c.id, n: c.n + ' 씨앗', cat: 'seed', crop: c.id, p: Math.floor(c.seed / 2), buy: c.seed };
// 축제 먹거리와 산장 음식. food: 먹으면 차는 체력
add('good', [
  { id: 'flowercake', n: '화전', p: 60, buy: 90, fl: 'aroma', food: 40, look: 'fcake4', c: '#fff4e0', c2: '#ff80a8' }, { id: 'bingsu', n: '팥빙수', p: 60, buy: 90, fl: 'fresh', food: 40, look: 'bingsu4', c: '#f8fcff', c2: '#903848' }, { id: 'yakgwa', n: '약과', p: 60, buy: 90, fl: 'nutty', food: 40, look: 'yak4', c: '#d08838', c2: '#8c4c1c' }, { id: 'bungeo', n: '붕어빵', p: 60, buy: 90, fl: 'sweet', food: 40, look: 'bung4', c: '#e8a850', c2: '#a8642c' },
  { id: 'cocoa', n: '산장 코코아', p: 40, buy: 60, fl: 'sweet', food: 34, look: 'cocoa4', c: '#e85848', c2: '#6c3c28' }, { id: 'minttea', n: '사막 박하차', p: 40, buy: 60, fl: 'hot', food: 34, look: 'mint4', c: '#78c878', c2: '#d8a840' },
]);
const RELIC4 = { snow: ['tusk', 'frozenflower', 'stonesled', 'ammonite', 'bone'], desert: ['startablet', 'oillamp', 'camelfig', 'sundial', 'potshard', 'mask'] };

// ── 지역 ──
const REGION = { snow: { n: '설산', town: '눈마루 산장', w: 'ice', gem: 'icegem' }, desert: { n: '사막', town: '오아시스 장터', w: 'oasis', gem: 'turquoise' } }, isRegion = m => m === 'snow' || m === 'desert' || m === 'fog' || m === 'islet' || m === 'deep' || m === 'sky' || m === 'ocean';
NPCS.push(
  { id: 'hansol', map: 'snow', n: '한솔', job: '산장지기', role: 'lodge', like: 'dish', look: { hair: 0, hc: '#6c4430', sc: '#d99a70', shirt: '#c84848', pants: '#4a5a6c', hat: 'fur' }, say: ['추웠죠? 온천에 몸을 담그면 금세 풀려요.', '얼음 호수의 구멍에 줄을 내려 보세요. 빙어가 줄줄이 올라와요.', '산꼭대기에 깃발이 있어요. 거기서 보는 하늘은 정말 넓답니다.', '밤이면 오로라 빛을 닮은 나방이 날아요.'] },
  { id: 'seola', map: 'snow', n: '설아', job: '얼음 조각가', role: 'iceart', like: 'ore', look: { hair: 2, hc: '#b8b4c4', sc: '#ffdcc4', shirt: '#4a86c8', pants: '#50506f', hat: 'fur' }, say: ['얼음은 잠깐이라서 더 예뻐요.', '만년빙옥은 이 산에서만 나요. 푸른 바위를 찾아보세요.', '조각한 등은 섬에 놓아도 녹지 않아요. 비밀이에요.'] },
  { id: 'safi', map: 'desert', n: '사피', job: '오아시스 상인', role: 'bazaar', like: 'good', look: { hair: 1, hc: '#3a2d33', sc: '#b87f5c', shirt: '#3fa39a', pants: '#d8c49a', hat: 'wrap' }, say: ['뭐든 사고 뭐든 팔아요. 그게 장터죠.', '용과는 어느 계절에나 자라요. 씨앗은 여기서만 구할 수 있답니다.', '한낮엔 신기루가 보여요. 물고기도 그때 나온다더군요.'] },
  { id: 'dorae', map: 'desert', n: '도래', job: '유적 학자', role: 'ruin', like: 'relic', look: { hair: 3, hc: '#8a4b2a', sc: '#d99a70', shirt: '#f3f0e6', pants: '#6b4a3a', hat: 'straw' }, say: ['유적의 화로 네 개에 순서가 있는 것 같아요. 석판에 적혀 있어요.', '모래 위에 볼록한 자리를 파 보세요. 옛사람들의 물건이 나와요.', '이 유적은 해를 섬기던 사람들이 지었대요. 해가 걷는 길을 따라서요.'] },
  { id: 'napal', map: 'main', n: '나팔', job: '축제지기', role: 'host', like: 'dish', look: { hair: 1, hc: '#d99a3f', sc: '#f2c29b', shirt: '#f2b83e', pants: '#7f3f5a', hat: 'flower' }, say: ['축제는 다 같이 놀아야 제맛이죠!', '딱지를 모아 오면 귀한 장식으로 바꿔 드려요.', '계절마다 이렛날은 낚시 대회, 열이튿날은 축제랍니다.'] },
);
FLOORS.push(['ice', '얼음', {}], ['rail', '철길', {}], ['sandstone', '사암 바닥', { s: 1, c: 4 }], ['rug', '무늬 양탄자', { c: 14 }]);
const FICE = FLOORS.length - 4, FRAIL = FICE + 1, FSAND = FICE + 2, FRUG = FICE + 3;
bld('바닥', [{ id: 'fl_sandstone', n: '사암 바닥', floor: FSAND, cost: FLOORS[FSAND][2], reg: 'desert' }, { id: 'fl_rug', n: '무늬 양탄자', floor: FRUG, cost: FLOORS[FRUG][2], reg: 'desert' }]);

// ── 지역에 가 보면 만들 수 있는 것. reg: 가 본 지역 ──
bld('정원', [
  { id: 'hotspring', n: '작은 온천', use: 'sit', reg: 'snow', cost: { s: 40, c: 900, i: { icegem: 1 } }, d: '들어가 앉으면 체력이 아주 빠르게 차요.' }, { id: 'igloo', n: '이글루', solid: 1, reg: 'snow', cost: { s: 30, c: 220 } }, { id: 'icelamp', n: '얼음 등', solid: 1, light: 2, reg: 'snow', cost: { s: 6, c: 90 } }, { id: 'icebear', n: '얼음 곰 조각', solid: 1, reg: 'snow', cost: { s: 12, c: 260 } }, { id: 'sled', n: '눈썰매', use: 'sit', reg: 'snow', cost: { w: 14, c: 60 } },
  { id: 'cactuspot', n: '선인장 화분', solid: 1, reg: 'desert', cost: { s: 4, c: 40 } }, { id: 'nomadtent', n: '줄무늬 천막', solid: 1, reg: 'desert', cost: { w: 20, c: 240 } }, { id: 'brazier', n: '돌 화로', solid: 1, light: 1, reg: 'desert', cost: { s: 16, c: 70 } }, { id: 'camelstatue', n: '낙타 석상', solid: 1, reg: 'desert', cost: { s: 26, c: 280 } }, { id: 'jars', n: '항아리 무더기', solid: 1, reg: 'desert', cost: { s: 8, c: 30 } },
]);
// ── 축제 딱지로 바꾸는 장식. tok: 필요한 딱지 (한 번 바꾸면 몇 개든 만들 수 있다) ──
bld('축제', [
  { id: 'redlantern', n: '붉은 등롱', solid: 1, light: 1, tok: 8, cost: { w: 4, c: 30 } }, { id: 'balloons', n: '풍선 다발', solid: 1, tok: 8, cost: { c: 40 } }, { id: 'flowergate', n: '꽃 대문', tok: 14, cost: { w: 14, c: 80 } }, { id: 'foodstall', n: '먹거리 수레', solid: 1, light: 1, tok: 16, cost: { w: 20, c: 120 } }, { id: 'drum', n: '큰북', solid: 1, use: 'drum', tok: 18, cost: { w: 18, c: 120 }, d: '두드리면 둥 소리가 울려요.' },
  { id: 'firebox', n: '불꽃 상자', solid: 1, use: 'firework', tok: 26, cost: { w: 8, c: 160 }, d: '누를 때마다 하늘에 불꽃이 피어요.' }, { id: 'pumplamp', n: '호박 등', solid: 1, light: 1, tok: 10, cost: { c: 50, i: { pumpkin: 1 } } }, { id: 'lighttree', n: '불빛 나무', solid: 1, light: 2, tok: 30, cost: { w: 24, c: 300 } }, { id: 'snowglobe', n: '큰 스노볼', solid: 1, light: 1, tok: 22, cost: { s: 10, c: 240 } }, { id: 'windsock', n: '잉어 깃발', solid: 1, tok: 12, cost: { w: 6, c: 50 } },
  { id: 'goldcup', n: '황금 낚시컵', solid: 1, prize: 1, cost: { c: 0 }, d: '낚시 대회에서 우승한 사람만 놓을 수 있어요.' }, { id: 'orrery', n: '별빛 천구의', solid: 1, light: 2, prize: 1, cost: { s: 10, c: 400 }, d: '사막 유적의 수수께끼를 푼 사람만 만들 수 있어요.' },
]);

// ── 축제 달력. 이렛날은 낚시 대회, 열이튿날은 축제 ──
const CONTEST_DAY = 7, FEST_DAY = 12, FEST_OPEN = 600, FEST_CLOSE = 1380, CONTEST_MIN = 180;
const FESTS = [
  { id: 'spring', n: '꽃잎 축제', food: 'flowercake', game: '꽃잎 줍기', d: '광장에 흩날리는 꽃잎을 40초 동안 모아요.' },
  { id: 'summer', n: '불꽃 축제', food: 'bingsu', game: '수박 깨기', d: '막대가 가운데에 왔을 때 내리쳐요. 밤 8시부터 불꽃이 올라요.' },
  { id: 'autumn', n: '수확 축제', food: 'yakgwa', game: '수확물 자랑', d: '가장 자신 있는 물건 하나를 심사대에 올려요.' },
  { id: 'winter', n: '눈빛 축제', food: 'bungeo', game: '눈사람 맞히기', d: '고개를 내미는 눈사람에게 눈뭉치를 던져요.' },
];
const CONTESTS = [{ n: '봄 호수 낚시 대회', at: '큰 호수', w: ['lake'], map: 'main' }, { n: '여름 바다 낚시 대회', at: '항구 부두', w: ['sea'], map: 'main' }, { n: '가을 호수 낚시 대회', at: '큰 호수', w: ['lake'], map: 'main' }, { n: '겨울 얼음낚시 대회', at: '설산 얼음 호수', w: ['ice'], map: 'snow' }];
/** 그날의 행사. day는 0부터 센 날 */
const eventOn = day => { const d = day % SEASON_DAYS + 1, s = Math.floor(day / SEASON_DAYS) % 4; return d === CONTEST_DAY ? { kind: 'contest', s, ...CONTESTS[s] } : d === FEST_DAY ? { kind: 'fest', s, ...FESTS[s] } : null; };
const RIVALS = ['물결', '여울', '달래', '한들'];
