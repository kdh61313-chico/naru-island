'use strict';
// ───────── 1.6 데이터: 떠도는 작은 섬, 바닷속, 오락실 ─────────
{
  const Y = [0, 1, 2, 3];
  add('forage', [
    { id: 'mango', n: '망고', s: Y, at: 'islet', p: 56, tag: 'fruit', fl: 'sweet', look: 'cluster', c: '#ffb038', c2: '#e86840' }, { id: 'banana', n: '바나나', s: Y, at: 'islet', p: 44, tag: 'fruit', fl: 'sweet', look: 'cluster', c: '#ffe050', c2: '#c89028' }, { id: 'hibiscus', n: '히비스커스', s: Y, at: 'islet', p: 48, tag: 'herb', fl: 'aroma', look: 'cluster', c: '#ff5c80', c2: '#ffe070' },
    { id: 'seagrape', n: '바다포도', s: Y, at: 'deep', p: 52, tag: 'veg', fl: 'salty', look: 'cluster', c: '#78d090', c2: '#2c8868' }, { id: 'redcoral', n: '붉은 산호', s: Y, at: 'deep', p: 78, look: 'cluster', c: '#ff6858', c2: '#b83048' }, { id: 'sponge', n: '바다 해면', s: Y, at: 'deep', p: 40, look: 'cluster', c: '#f8c860', c2: '#c88838' },
  ]);
  add('fish', [
    { id: 'clownfish', n: '흰동가리', s: Y, w: 'deep', r: 1, p: 58, c: '#ff8838', c2: '#fff4e4' }, { id: 'bluetang', n: '파랑쥐돔', s: Y, w: 'deep', r: 1, p: 66, c: '#3c78e8', c2: '#ffd848' }, { id: 'moonjelly', n: '달해파리', s: Y, w: 'deep', r: 1, p: 74, c: '#c8d8ff', c2: '#9088e0' },
    { id: 'seahorse', n: '해마', s: Y, w: 'deep', r: 2, p: 128, c: '#ffc050', c2: '#d07830' }, { id: 'nautilus', n: '앵무조개', s: Y, w: 'deep', r: 3, p: 260, c: '#fff0dc', c2: '#c86048' }, { id: 'manta', n: '쥐가오리', s: Y, w: 'deep', r: 3, p: 340, c: '#4c5c88', c2: '#e8f0ff' },
  ]);
  add('bug', [
    { id: 'morpho', n: '푸른날개나비', s: Y, at: 'islet', r: 1, p: 62, look: 'bf', c: '#3c98f8', c2: '#183c78' }, { id: 'leafbug', n: '나뭇잎벌레', s: Y, at: 'islet', r: 2, p: 110, look: 'beetle', c: '#80c848', c2: '#48883c' }, { id: 'rainbowbug', n: '무지개풍뎅이', s: Y, at: 'islet', r: 3, p: 240, look: 'beetle', c: '#ff78b8', c2: '#5848c8' },
  ]);
  add('ore', [{ id: 'pearl', n: '진주', p: 220, look: 'gem', c: '#fff4f0', c2: '#d8b8c8' }, { id: 'blackpearl', n: '흑진주', p: 560, look: 'gem', c: '#6c6490', c2: '#282440' }]);
  add('relic', [{ id: 'bottle', n: '유리병 편지', p: 95, look: 'gem', c: '#a8e0d0', c2: '#5c9c88' }, { id: 'compass', n: '녹슨 나침반', p: 170, look: 'gem', c: '#d8a848', c2: '#7c5830' }, { id: 'goblet', n: '선장의 은잔', p: 290, look: 'gem', c: '#d8e0ec', c2: '#8890a8' }, { id: 'spyglass', n: '놋쇠 망원경', p: 240, look: 'gem', c: '#e8b850', c2: '#6c4030' }]);
}
for (const i of Object.values(ITEMS)) if (i.w === 'deep') { i.tag = 'fish'; i.fl = 'salty'; }
RELIC4.islet = ['bottle', 'compass', 'oldcoin', 'spyglass', 'goblet']; RELIC4.deep = ['bottle', 'goblet', 'compass', 'oldcoin', 'spyglass', 'potshard'];

/** 떠도는 섬의 종류. r: 크기, sand: 모래밭 너비, hill: 언덕 */
const ISLES = {
  fruit: { n: '열매섬', d: '망고와 바나나가 주렁주렁 열려요', r: 16, sand: 3, hill: 1, icon: 'mango' }, shell: { n: '조개섬', d: '넓은 모래밭에 묻힌 것이 많아요', r: 15, sand: 9, hill: 0, icon: 'conch' }, crystal: { n: '수정섬', d: '수정 기둥과 보석이 박혀 있어요', r: 14, sand: 2, hill: 1, icon: 'amethyst' },
  flower: { n: '나비섬', d: '꽃밭에 귀한 곤충이 모여요', r: 16, sand: 2, hill: 1, icon: 'morpho' }, wreck: { n: '난파선섬', d: '부서진 배에 보물 상자가 남아 있어요', r: 15, sand: 5, hill: 0, icon: 'compass' }, stone: { n: '노래하는 돌섬', d: '돌들이 가락을 들려주는 수수께끼 섬', r: 14, sand: 2, hill: 1, icon: 'stone' },
};
/** 그날 보이는 섬 세 곳 */
const islesOn = day => { const r = rngOf(day * 337 + 19), K = Object.keys(ISLES); for (let k = K.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [K[k], K[j]] = [K[j], K[k]]; } return K.slice(0, 3).map((k, n) => ({ k, seed: day * 10 + n + 1 })); };
const inDeep = () => S?.map === 'deep', inIslet = () => S?.map === 'islet', goneKey = () => (inDeep() || inIslet() ? S.map[0] + S.sea.at : S.map);
REGION.islet = { w: 'sea', gem: 'pearl', get n() { return ISLES[S?.sea?.k]?.n || '작은 섬'; } }; REGION.deep = { n: '바닷속', w: 'sea', gem: 'pearl' };
/** 공기통. air: 숨 쉴 수 있는 초 */
const TANKS = [{ n: '맨몸 잠수', air: 75 }, { n: '작은 공기통', air: 120, cost: { c: 700, i: { copperbar: 2 } } }, { n: '큰 공기통', air: 190, cost: { c: 2400, i: { silverbar: 2, pearl: 2 } } }];

NPCS.push(
  { id: 'haerang', map: 'main', n: '해랑', job: '바닷길 안내인', role: 'sea', like: 'fish', look: { hair: 1, hc: '#3c6c98', sc: '#d99a70', shirt: '#f3f0e6', pants: '#3878b8', hat: 'band' }, say: ['날마다 다른 섬이 떠올라요. 오늘 본 섬이 내일도 있으리란 법은 없죠.', '작은 섬의 잠수대에서 바닷속으로 들어갈 수 있어요. 숨이 차면 저절로 떠오르니 걱정 말아요.', '큰 조개는 입을 벌렸을 때 손을 넣어야 해요. 성급하면 콱 닫혀요.', '물고기는 천천히 다가가야 도망가지 않아요. 땅에서 곤충 잡을 때랑 같죠.', '노래하는 돌은 들려준 순서대로 만져 주세요. 돌도 자기 노래를 기억해 주면 기뻐해요.'] },
  { id: 'ttorang', map: 'main', n: '또랑', job: '오락실 주인', role: 'arcade', like: 'dish', look: { hair: 2, hc: '#e08fb0', sc: '#ffdcc4', shirt: '#9b6fd0', pants: '#50505f', hat: '' }, say: ['어서 와요! 딱지를 모으면 집에 놓을 오락기도 가져갈 수 있어요.', '별 깨기는 공이 막대 끝에 맞을수록 옆으로 튀어요. 비밀이에요!', '리듬 북은 눈보다 귀로 하는 거예요.', '인형 뽑기요? 집게가 인형 한가운데에 왔을 때 딱 멈춰 보세요.', '최고 기록을 세우면 딱지를 더 드려요.'] },
);

// ── 짓기. arc: 오락실 딱지로 바꾸는 것, claw: 인형 뽑기로 얻는 것 ──
bld('정원', [
  { id: 'hammock', n: '해먹', solid: 1, use: 'sit', reg: 'islet', cost: { w: 14, c: 60, i: { banana: 2 } } }, { id: 'shipwheel', n: '배의 조타륜', solid: 1, reg: 'islet', cost: { w: 16, c: 120, i: { compass: 1 } } }, { id: 'tikitorch', n: '섬 횃불', solid: 1, light: 2, reg: 'islet', cost: { w: 8, i: { hibiscus: 1 } } },
  { id: 'giantclam', n: '큰 조개 장식', solid: 1, light: 1, reg: 'deep', cost: { s: 12, c: 150, i: { pearl: 1 } } }, { id: 'coralreef', n: '산호 무더기', solid: 1, reg: 'deep', cost: { s: 6, i: { redcoral: 2 } } }, { id: 'neonsign', n: '별 네온 간판', solid: 1, light: 2, arc: 30, cost: { c: 200 } },
]);
bld('가구', [
  { id: 'shellchair', n: '조개 의자', solid: 1, use: 'sit', reg: 'islet', cost: { s: 6, c: 80, i: { conch: 2 } } }, { id: 'diverhelm', n: '옛 잠수 투구', solid: 1, reg: 'deep', cost: { c: 260, i: { copperbar: 2 } } }, { id: 'bubblelamp', n: '물방울 등', solid: 1, light: 2, reg: 'deep', cost: { c: 180, i: { quartz: 1, sponge: 2 } } },
  { id: 'arcade1', n: '별 깨기 오락기', solid: 1, light: 1, use: 'arcade', game: 'star', arc: 45, cost: { w: 10, c: 400 } }, { id: 'arcade2', n: '뱃길 오락기', solid: 1, light: 1, use: 'arcade', game: 'boat', arc: 45, cost: { w: 10, c: 400 } }, { id: 'arcade3', n: '리듬 북 오락기', solid: 1, light: 1, use: 'arcade', game: 'drum', arc: 55, cost: { w: 10, c: 400 } }, { id: 'arcade4', n: '짝 맞추기 탁자', solid: 1, light: 1, use: 'arcade', game: 'pair', arc: 35, cost: { w: 12, c: 300 } },
  { id: 'clawbox', n: '인형 뽑기 기계', solid: 1, light: 1, use: 'arcade', game: 'claw', arc: 70, cost: { w: 10, c: 600 } }, { id: 'jukebox', n: '주크박스', solid: 1, light: 1, use: 'jukebox', arc: 40, cost: { w: 12, c: 300 }, d: '누를 때마다 다른 노래가 나와요.' },
  { id: 'plushcat', n: '고양이 인형', solid: 1, claw: 1, cost: { i: { cloth: 1 } } }, { id: 'plushwhale', n: '고래 인형', solid: 1, claw: 1, cost: { i: { cloth: 1 } } }, { id: 'plushduck', n: '오리 인형', solid: 1, claw: 1, cost: { i: { cloth: 1 } } }, { id: 'plushbear', n: '곰 인형', solid: 1, claw: 1, cost: { i: { cloth: 1 } } },
]);
const PLUSH = ['plushcat', 'plushwhale', 'plushduck', 'plushbear'];
