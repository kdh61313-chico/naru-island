'use strict';
// ───────── 2단계 데이터: 광물, 유물, 목장, 가공, 공예, 기계, 일꾼, 항구 사람들 ─────────
Object.assign(CATS, { ore: '광물', relic: '유물', animal: '축산물', good: '가공품' });
Object.assign(SKILLS, { mine: '채광', ranch: '목장', craft: '공예' });
Object.assign(CAT_SKILL, { ore: 'mine', relic: 'mine', animal: 'ranch', good: 'craft' });

add('ore', [
  { id: 'coal', n: '석탄', p: 8, look: 'lump', c: '#4a4658', c2: '#2c2838' }, { id: 'copper', n: '구리 광석', p: 12, look: 'lump', c: '#8d91a2', c2: '#e8874a' }, { id: 'iron', n: '철 광석', p: 20, look: 'lump', c: '#8d91a2', c2: '#dfe8f2' }, { id: 'gold', n: '금 광석', p: 38, look: 'lump', c: '#8d91a2', c2: '#ffd23a' },
  { id: 'copperbar', n: '구리괴', p: 52, look: 'bar', c: '#e8874a', c2: '#a34a2c', made: 1 }, { id: 'ironbar', n: '철괴', p: 84, look: 'bar', c: '#c9d3e0', c2: '#7f8ba0', made: 1 }, { id: 'goldbar', n: '금괴', p: 160, look: 'bar', c: '#ffd23a', c2: '#d8962a', made: 1 },
  { id: 'amethyst', n: '자수정', p: 90, look: 'gem', c: '#b47ff0', c2: '#6c42b8' }, { id: 'topaz', n: '토파즈', p: 110, look: 'gem', c: '#ffc24a', c2: '#c8781f' }, { id: 'emerald', n: '에메랄드', p: 170, look: 'gem', c: '#4fd08a', c2: '#1f8a5c' }, { id: 'ruby', n: '루비', p: 210, look: 'gem', c: '#f0486a', c2: '#a01f48' }, { id: 'starstone', n: '별수정', p: 420, look: 'gem', c: '#b8f4ff', c2: '#5fa8f0' },
]);
add('relic', [
  { id: 'ammonite', n: '암모나이트', p: 85, look: 'spiral', c: '#d9b98a', c2: '#8f6a48' }, { id: 'bone', n: '옛 짐승의 뼈', p: 70, look: 'bone', c: '#f5eeda', c2: '#c9bb98' }, { id: 'claw', n: '공룡 발톱', p: 140, look: 'claw', c: '#e0cfa8', c2: '#8f7a58' }, { id: 'potshard', n: '빗살 토기', p: 75, look: 'jarold', c: '#c98a5a', c2: '#8a5538' }, { id: 'oldcoin', n: '네모 구멍 동전', p: 60, look: 'coinold', c: '#b8a05a', c2: '#6f6238' }, { id: 'bell', n: '청동 방울', p: 150, look: 'bell', c: '#7fae8a', c2: '#46705a' }, { id: 'mask', n: '나무 가면', p: 180, look: 'mask', c: '#c8604a', c2: '#fff0d0' }, { id: 'gear', n: '고대 톱니', p: 230, look: 'gear', c: '#d8b04a', c2: '#8a6428' },
]);
add('animal', [
  { id: 'egg', n: '달걀', p: 34, fl: 'nutty', look: 'egg', c: '#fff3e0', c2: '#e8cfae' }, { id: 'duckegg', n: '오리알', p: 58, fl: 'nutty', look: 'egg', c: '#cfe8e0', c2: '#98c0b8' }, { id: 'milk', n: '우유', p: 72, fl: 'nutty', look: 'bottle', c: '#ffffff', c2: '#6fa8dc' }, { id: 'wool', n: '양털', p: 120, look: 'fluff', c: '#fffaf0', c2: '#d8d0e0' },
]);
add('good', [
  { id: 'mayo', n: '마요네즈', p: 92, look: 'pot', c: '#fff2b8', c2: '#e0604a' }, { id: 'cheese', n: '치즈', p: 180, look: 'cheese', c: '#ffd45e', c2: '#e0a02f' }, { id: 'cloth', n: '옷감', p: 300, look: 'cloth', c: '#f3a8b8', c2: '#c8607f' },
  { id: 'doll', n: '목각 인형', p: 62, look: 'doll', c: '#d9a06a', c2: '#8f5a35' }, { id: 'windbell', n: '조개 풍경', p: 130, look: 'chime', c: '#ffc9b5', c2: '#6fa8dc' }, { id: 'bouquet', n: '꽃다발', p: 135, look: 'bouquet', c: '#ff8fbe', c2: '#fff0d0' }, { id: 'ring', n: '자수정 반지', p: 260, look: 'ring', c: '#e8874a', c2: '#b47ff0' }, { id: 'necklace', n: '에메랄드 목걸이', p: 470, look: 'necklace', c: '#ffd23a', c2: '#4fd08a' }, { id: 'lantern', n: '꽃등', p: 210, look: 'lantern', c: '#ff9f5a', c2: '#e0604a' }, { id: 'scarf', n: '포근한 목도리', p: 480, look: 'scarf', c: '#e0604a', c2: '#fff0d0' }, { id: 'musicbox', n: '별빛 오르골', p: 1150, look: 'mbox', c: '#6f7fd8', c2: '#ffe08a' },
]);
add('forage', [{ id: 'glowmush', n: '야광버섯', s: [0, 1, 2, 3], at: 'cave', p: 46, tag: 'mushroom', fl: 'aroma', look: 'mush', c: '#6fe0d0', c2: '#2f8f98' }, { id: 'coconut', n: '야자열매', s: [0, 1, 2], at: 'palm', p: 38, tag: 'fruit', fl: 'nutty', look: 'nut', c: '#8a5a3c', c2: '#4b2d25' }]);
add('mat', [{ id: 'hay', n: '건초', p: 4, buy: 10, look: 'hay' }]);
const f2 = [
  { id: 'puffer', n: '복어', w: 'sea', s: [1, 2], r: 2, p: 92, c: '#e8c86a', c2: '#8f7a3c' }, { id: 'marlin', n: '청새치', w: 'sea', s: [1], t: [6, 19], r: 4, p: 380, c: '#4a7fd0', c2: '#243f86', slim: 1 }, { id: 'octopus', n: '문어', w: 'sea', s: [2, 3], r: 3, p: 160, c: '#e0665a', c2: '#a33a44', look: 'squid' },
  { id: 'blindfish', n: '장님동굴어', w: 'cave', s: [0, 1, 2, 3], r: 1, p: 58, c: '#f0dfe4', c2: '#c8a8b8', slim: 1 }, { id: 'crystalfish', n: '수정비늘치', w: 'cave', s: [0, 1, 2, 3], r: 3, p: 240, c: '#a8e8ff', c2: '#7f7ff0' }];
f2.forEach(f => { f.tag = 'fish'; f.fl = 'salty'; }); add('fish', f2);
add('bug', [{ id: 'hermit', n: '소라게', s: [0, 1, 2], r: 1, p: 52, look: 'beetle', c: '#f0a070', c2: '#b8583f', at: 'beach' }, { id: 'jewelbug', n: '비단벌레', s: [1, 2], t: [8, 18], r: 3, p: 230, look: 'beetle', c: '#4fe0a0', c2: '#7f3fb0' }]);

// 기계가 만드는 "딸기 절임" 같은 물건은 재료에 따라 이름과 값이 정해진다
const MADE = { jar: { n: '절임', f: p => p * 2.1 + 18 }, juice: { n: '주스', f: p => p * 4.6 + 40 } };

// ───────── 기계와 자동화 ─────────
const MACH = {
  jar: { time: 480, rec: k => { const i = info(k); return ['crop', 'forage'].includes(i.cat) && ['fruit', 'veg', 'mushroom'].includes(i.tag) ? { need: 1, out: 'jar:' + i.id } : null; } },
  keg: { time: 720, rec: k => { const i = info(k); return ['crop', 'forage'].includes(i.cat) && i.tag === 'fruit' ? { need: 2, out: 'juice:' + i.id } : null; } },
  mayo: { time: 150, rec: k => ({ egg: { need: 1, out: 'mayo' }, duckegg: { need: 1, out: 'mayo', n: 2 } })[parse(k)[0]] },
  cheese: { time: 240, rec: k => (parse(k)[0] === 'milk' ? { need: 1, out: 'cheese' } : null) },
  loom: { time: 300, rec: k => (parse(k)[0] === 'wool' ? { need: 1, out: 'cloth' } : null) },
  furnace: { time: 80, coal: 1, rec: k => ({ copper: { need: 3, out: 'copperbar' }, iron: { need: 3, out: 'ironbar' }, gold: { need: 3, out: 'goldbar' } })[parse(k)[0]] },
};
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
bld('기계', [
  { id: 'chest', n: '보관 상자', solid: 1, use: 'chest', cost: { w: 12 }, d: '물건을 넣어 두면 옆에 붙인 기계가 재료를 스스로 가져가요.' },
  { id: 'workbench', n: '작업대', solid: 1, use: 'craft', cost: { w: 16, s: 6 }, d: '공예품을 만들어요.' },
  { id: 'furnace', n: '용광로', solid: 1, use: 'mach', light: 1, cost: { s: 24 }, d: '광석 3개와 석탄 1개를 녹여요.' },
  { id: 'jar', n: '절임통', solid: 1, use: 'mach', cost: { w: 14, s: 4 }, d: '채소, 과일, 버섯을 절여 두 배 넘게 비싸져요.' },
  { id: 'keg', n: '주스 통', solid: 1, use: 'mach', cost: { w: 20, i: { copperbar: 1 } }, d: '과일 2개로 비싼 주스를 만들어요.' },
  { id: 'mayo', n: '마요네즈 틀', solid: 1, use: 'mach', cost: { w: 10, s: 6, i: { copperbar: 1 } }, d: '달걀과 오리알을 넣어요.' },
  { id: 'cheese', n: '치즈 통', solid: 1, use: 'mach', cost: { w: 16, i: { copperbar: 2 } }, d: '우유를 넣어요.' },
  { id: 'loom', n: '베틀', solid: 1, use: 'mach', cost: { w: 24, i: { ironbar: 1 } }, d: '양털로 옷감을 짜요.' },
  { id: 'belt', n: '벨트', use: 'belt', turn: 1, cost: { w: 1, s: 1 }, d: '끌어서 놓으면 끄는 방향으로 흘러가요.' },
  { id: 'arm', n: '집게 팔', solid: 1, use: 'arm', turn: 1, cost: { i: { copperbar: 1 } }, d: '뒤쪽에서 꺼내 앞쪽(노란 표시)에 넣어요.' },
  { id: 'sorter', n: '분류기', use: 'sorter', turn: 1, cost: { i: { ironbar: 1 } }, d: '고른 물건만 앞으로, 나머지는 옆으로 보내요.' },
  { id: 'sprinkler', n: '스프링클러', solid: 1, cost: { i: { copperbar: 2 } }, d: '아침마다 둘레 한 칸에 물을 줘요.', spr: 1 },
  { id: 'sprinkler2', n: '큰 스프링클러', solid: 1, cost: { i: { ironbar: 2, copperbar: 1 } }, d: '아침마다 둘레 두 칸에 물을 줘요.', spr: 2 },
  { id: 'shipbox', n: '출하 상자', solid: 1, use: 'chest', cost: { w: 20, c: 100 }, d: '넣어 둔 물건을 아침마다 정가의 90%에 팔아요.' },
]);
bld('목장', [
  { id: 'barn', n: '동물 집', solid: 1, cost: { w: 40, s: 15, c: 200 }, d: '하나마다 동물 네 마리가 살 수 있어요. 동물은 항구 목장 가게에서 데려와요.' },
  { id: 'trough', n: '여물통', solid: 1, use: 'trough', cost: { w: 10 }, d: '건초를 채워 두면 더 좋은 것을 줘요.' },
]);
bld('일꾼', [
  { id: 'w_water', n: '물방울 로봇', worker: 'water', cost: { c: 200, i: { copperbar: 3 } }, d: '마른 작물을 찾아다니며 물을 줘요.' },
  { id: 'w_carry', n: '나르미 로봇', worker: 'carry', cost: { c: 300, i: { ironbar: 2, copperbar: 1 } }, d: '정해 준 두 곳 사이로 물건을 날라요.' },
]);
bld('정원', [{ id: 'parasol', n: '파라솔', solid: 1, cost: { c: 40 } }, { id: 'palmpot', n: '작은 야자', solid: 1, cost: { c: 30 } }, { id: 'dinobone', n: '공룡 뼈대', solid: 1, cost: { s: 20, c: 300 }, mus: 8 }, { id: 'crystal', n: '수정 장식', solid: 1, light: 1, cost: { c: 150, i: { amethyst: 1 } } }]);
const WORK = { water: { n: '물방울 로봇', names: ['퐁당', '방울', '이슬', '몽글'] }, carry: { n: '나르미 로봇', names: ['뚝딱', '데굴', '삐빅', '바퀴'] }, gather: { n: '다람쥐', names: ['도톨', '콩이', '밤톨', '솔솔'] } };

const CRAFTS = [
  { id: 'doll', need: { wood: 8 } }, { id: 'windbell', need: { shell: 3, wood: 2 } }, { id: 'bouquet', need: { herb: 2 }, any: 'flower', anyN: 3 }, { id: 'lantern', need: { coal: 2, cloth: 0, wood: 6, glowmush: 2 } }, { id: 'ring', need: { copperbar: 1, amethyst: 1 } }, { id: 'necklace', need: { goldbar: 1, emerald: 1 } }, { id: 'scarf', need: { cloth: 1, lavender: 1 } }, { id: 'musicbox', need: { goldbar: 1, gear: 1, starstone: 1 } },
];
CRAFTS.forEach(c => { for (const k in c.need) if (!c.need[k]) delete c.need[k]; }); const FLOWERS = ['lavender', 'cosmos', 'camellia', 'shepherd'];
const TOOLS = { axe: ['도끼', '나무를 더 빨리 베요'], pick: ['곡괭이', '돌과 광석을 더 빨리 캐요'], can: ['물뿌리개', '더 넓게 물을 줘요'], rod: ['낚싯대', '낚시 고리가 넓어져요'], net: ['잠자리채', '곤충이 덜 눈치채요'] }, TLV = ['보통', '구리', '철', '금'];
const TCOST = [null, { c: 300, i: { copperbar: 3 } }, { c: 900, i: { ironbar: 4 } }, { c: 2500, i: { goldbar: 4 } }];

const ANIMALS = {
  chicken: { n: '닭', cost: 250, give: 'egg', every: 1, drop: 1, names: ['꼬꼬', '병아', '삐약', '노랑'] }, duck: { n: '오리', cost: 420, give: 'duckegg', every: 2, drop: 1, names: ['꽥꽥', '뒤뚱', '물방', '둥실'] },
  cow: { n: '젖소', cost: 1100, give: 'milk', every: 1, act: '젖 짜기', names: ['음메', '얼룩', '구름', '우유'] }, sheep: { n: '양', cost: 1400, give: 'wool', every: 3, act: '털 깎기', names: ['몽실', '보들', '솜이', '뭉게'] },
};
const WEATHER = { sun: ['', '맑은 날이에요.', '맑음'], rain: ['비 ', '비가 와요. 밭에 물을 주지 않아도 돼요.', '비'], snow: ['눈 ', '눈이 내려요.', '눈'], wind: ['바람 ', '바람이 많이 불어요. 나무 밑에 이것저것 떨어져 있을 거예요.', '바람'], fog: ['안개 ', '안개가 자욱해요. 이런 날엔 귀한 곤충과 물고기가 나온대요.', '안개'], storm: ['폭풍 ', '비바람이 거세요. 해변에 무언가 떠밀려 왔을지도 몰라요.', '폭풍'] };
const isWet = w => w === 'rain' || w === 'storm';

NPCS.push(
  { id: 'soedol', n: '쇠돌', job: '항구 대장간', role: 'smith', like: 'ore', look: { hair: 0, hc: '#5b3a2a', sc: '#c98d66', shirt: '#6c4a3f', pants: '#3a3a4a', hat: 'band' }, say: ['광석은 용광로에 석탄이랑 같이 넣어. 세 개면 하나가 나와.', '좋은 도구는 힘을 아껴 줘. 급할 건 없지만.', '구리는 동굴 위쪽, 금은 아래쪽에서 나와.', '기계는 상자 옆에 붙여 봐. 알아서 가져다 쓴다니까.'] },
  { id: 'goun', n: '고운', job: '항구 박물관', role: 'museum', like: 'relic', look: { hair: 3, hc: '#4a3a5f', sc: '#f2c29b', shirt: '#3f6f8f', pants: '#2f3f55' }, say: ['박물관은 아직 텅 비었어요. 함께 채워 주시겠어요?', '모래사장에 꼬물거리는 자국이 있으면 파 보세요.', '물고기와 곤충도 한 마리씩 기증받아요. 정성껏 돌볼게요.', '유물은 이야기예요. 누군가 쓰고, 잃어버리고, 우리가 찾은.'] },
  { id: 'gureum', n: '구름', job: '항구 목장 가게', role: 'ranch', like: 'animal', look: { hair: 1, hc: '#d99a3f', sc: '#ffdcc4', shirt: '#f3f0e6', pants: '#6f8f5a', hat: 'straw' }, say: ['동물은 매일 쓰다듬어 주면 금방 친해져요.', '풀밭에 풀어 두면 알아서 풀을 뜯어요. 겨울엔 건초를 챙겨 주세요.', '많이 친해지면 더 좋은 달걀과 우유를 줘요.', '이름을 불러 주세요. 다 알아듣는답니다.'] },
  { id: 'deungbul', n: '등불', job: '동굴 안내인', role: 'cave', like: 'ore', look: { hair: 0, hc: '#e8d9a8', sc: '#d99a70', shirt: '#d8a03a', pants: '#50566e', hat: 'band' }, say: ['동굴은 날마다 모습이 바뀌어. 어제 길은 잊는 게 좋아.', '다섯 층마다 쉼터를 만들어 뒀어. 다음엔 거기서 시작하면 돼.', '사다리는 대개 들어온 곳에서 먼 쪽에 있어.', '아래로 갈수록 반짝이는 게 많지.'] },
);
