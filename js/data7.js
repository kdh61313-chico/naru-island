'use strict';
// ───────── 1.7 데이터: 옷 모양, 무늬, 그림, 동호회 ─────────
const TOPS = [['', '긴소매'], ['tee', '반소매'], ['hood', '모자 달린 옷'], ['over', '멜빵바지'], ['dress', '원피스'], ['coat', '외투'], ['hanbok', '한복'], ['vest', '조끼']];
const BOTS = [['', '긴바지'], ['short', '반바지'], ['skirt', '치마'], ['wide', '통바지']];
const ACCS = [['', '없음'], ['glass', '안경'], ['sun', '색안경'], ['scarf', '목도리'], ['pack', '배낭'], ['pin', '꽃핀'], ['cape', '망토']];
const HATS7 = [['cap', '야구 모자'], ['beret', '베레모'], ['cat', '고양이 귀'], ['ribbon', '리본'], ['witch', '고깔모자'], ['crown', '왕관']];
// 그림 물감 16색: 한 칸이 글자 하나(0~f), 비운 칸은 점
const PAL7 = ['#2c1f3d', '#ffffff', '#b8b4c4', '#6d6880', '#e0402f', '#ff8a4a', '#ffcf4d', '#fff0a8', '#58b04c', '#1f7a5c', '#8fe0f0', '#3f86d8', '#3a3f9a', '#9b6fd0', '#ff8fbe', '#8a5335'];
const PAT_RE = /^[.0-9a-f]{120}$/, ART_RE = /^[0-9a-f]{256}$/;
const patOf = f => { let s = ''; for (let b = 0; b < 2; b++) for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) s += f(x, y, b) ?? '.'; return s; };
const pic7 = (rows, c) => (x, y) => c[rows[y]?.[x]] ?? '.';
const PATS = [
  ['줄무늬', patOf((x, y) => (y % 2 ? '1' : '.'))], ['세로줄', patOf(x => (x % 3 === 1 ? '1' : '.'))], ['물방울', patOf((x, y) => (y % 2 === 1 && (x + y) % 4 === 1 ? '1' : '.'))], ['체크', patOf((x, y) => (x % 4 === 1 || y % 3 === 1 ? (x % 4 === 1 && y % 3 === 1 ? '1' : '2') : '.'))],
  ['하트', patOf(pic7(['          ', '  aa aa   ', '  aaaaa   ', '   aaa    ', '    a     '], { a: 'e' }))], ['별', patOf(pic7(['    a     ', '    a     ', '  aaaaa   ', '   aaa    ', '   a a    '], { a: '6' }))], ['물고기', patOf(pic7(['          ', '   aaa  a ', '  abaaaaa ', '   aaa  a '], { a: 'a', b: '0' }))], ['웃는 얼굴', patOf(pic7(['   aaaa   ', '  ababaa  ', '  aaaaaa  ', '  abbbba  ', '   aaaa   '], { a: '6', b: '0' }))],
  ['꽃', patOf((x, y) => { const X = x % 5, Y = y % 4; return X === 2 && Y === 1 ? '6' : (X === 2 && (Y === 0 || Y === 2)) || (Y === 1 && (X === 1 || X === 3)) ? 'e' : '.'; })], ['물결', patOf((x, y) => (y >= 3 + (x % 4 < 2 ? 0 : 1) ? (y > 4 ? 'b' : 'a') : '.'))], ['나비넥타이', patOf(pic7(['   aa aa  ', '   aaaaa  ', '   aa aa  ', '     b    ', '          ', '     b    '], { a: '4', b: '1' }))], ['무지개', patOf((x, y) => '4568bd'[y])],
];
const artOf = (rows, c) => { let s = ''; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) s += c[rows[y >> 1]?.[x >> 1]] ?? c._; return s; };
const ART0 = [
  ['하트', artOf(['', ' aa aa  ', 'aabaaaa ', 'aaaaaaa ', ' aaaaa  ', '  aaa   ', '   a    '], { _: '7', a: '4', b: 'e' })], ['바다', artOf(['cccccc  ', 'cccccc  ', 'cccwwccc', 'ccwwwwcc', 'bbbbbbbb', 'bbabbbab', 'bbbbabbb', 'bbbbbbbb'], { _: '6', c: 'a', w: '1', b: 'b', a: 'a' })], ['새싹', artOf(['', ' gg  gg ', ' gggggg ', '  gggg  ', '   dd   ', '   dd   ', ' ssssss ', ' ssssss '], { _: '7', g: '8', d: '9', s: 'f' })], ['별밤', artOf(['', ' s    y ', '     yy ', '  s  yy ', '      y ', 's   s   ', 'gggggggg', 'gggggggg'], { _: 'c', s: '1', y: '6', g: '9' })],
];
for (const b of [{ id: 'artframe', n: '내 그림 액자', solid: 1, cost: { w: 8, c: 30 } }, { id: 'artflag', n: '내 깃발', solid: 1, cost: { w: 6, c: 40 } }, { id: 'artrug', n: '내 양탄자', cost: { c: 50 } }]) BUILD[b.id] = { tab: '그림', d: '놓은 다음 다가가면 그림을 고르거나 새로 그릴 수 있어요.', ...b };
const ARTB = { artframe: 1, artflag: 1, artrug: 1 };

// ── 동호회 ──
const CLUBS = {
  sea: { n: '찌올림', full: '낚시 모임 찌올림', boss: 'mulgyeol', c: '#2f7fb8', sk: ['fish'], d: '물가라면 어디든 모이는 사람들', icon: 'koi', say: ['오늘은 물색이 좋더라.', '큰 놈은 늘 마지막에 와.', '미끼 좀 나눠 줄까?'] },
  farm: { n: '흙손', full: '밭 가꾸기 모임 흙손', boss: 'bori', c: '#3f8a3c', sk: ['farm', 'ranch'], d: '작물과 동물 이야기라면 밤도 새워요', icon: 'strawberry', say: ['거름은 아끼지 마세요.', '올해 딸기가 참 달아요.', '닭이 알을 세 개나 낳았어요!'] },
  bug: { n: '잠자리채', full: '곤충 관찰회 잠자리채', boss: 'narae', c: '#8a5ac0', sk: ['bug', 'gather'], d: '발소리 줄이기 대회를 열어요', icon: 'whitebf', say: ['쉿, 저기 풀잎 위예요.', '비 오는 날엔 달팽이죠.', '도감 몇 쪽까지 채웠어요?'] },
  cook: { n: '국자', full: '맛 연구회 국자', boss: 'hodu', c: '#c8502e', sk: ['cook'], d: '실패한 요리도 함께 먹어요', icon: 'honey', say: ['소금은 마지막에!', '새 잼 이름 좀 지어 줘.', '어제 그 수프, 또 먹고 싶다.'] },
  trek: { n: '등불', full: '탐험대 등불', boss: 'ikki', c: '#8a6420', sk: ['mine', 'gather', 'fight'], d: '지도 빈 곳을 못 참는 사람들', icon: 'ruby', say: ['지하에서 바람 소리가 났어.', '등불 기름은 넉넉히 챙겨.', '비석 글귀, 다들 읽었나?'] },
  shop: { n: '주판알', full: '상인 조합 주판알', boss: 'mangchi', c: '#9a3f78', sk: ['trade', 'craft'], d: '흥정도 만들기도 즐겁게', icon: 'topaz', say: ['오늘 시세 봤어?', '간판 글씨가 반이야.', '튼튼하게 만들면 다시 찾아와.'] },
};
const CRANK = [['새내기', 0], ['단원', 120], ['으뜸 단원', 320], ['부회장', 650], ['명예 회장', 1100]], CGOAL = 360;
const CGIFT = ['', '모임 무늬 옷', '모임 깃발 그림과 300코인', '모임 모자와 600코인', '황금 잔과 1,500코인'];
const CPAT = { sea: 9, farm: 8, bug: 2, cook: 3, trek: 5, shop: 1 }, CHAT7 = { sea: 'cap', farm: 'ribbon', bug: 'cat', cook: 'beret', trek: 'witch', shop: 'crown' };
BUILD.clubcup = { id: 'clubcup', n: '명예 회장 잔', tab: '그림', solid: 1, cost: { c: 100 }, arc: 1, d: '동호회에서 명예 회장이 되면 만들 수 있어요.' };
const ONEM = ['koi', 'strawberry', 'whitebf', 'honey', 'ruby', 'topaz', 'starfish', 'pumpkin', 'egg', 'emerald', 'sunflower', 'shell'], ONCOL = ['#2f7fb8', '#3f8a3c', '#8a5ac0', '#c8502e', '#8a6420', '#9a3f78', '#127a72', '#4c4a6b'], ONGOAL = 300, ON_MAX = 20;
