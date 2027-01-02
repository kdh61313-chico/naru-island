'use strict';
// ───────── 2.16 주민: 하루 일과, 사연, 부탁, 생일, 편지, 단짝과 함께 살기 ─────────
// S.folk = { ep: 들은 사연 수, ask: 기다리는 부탁, mate: 함께 사는 주민, day: 함께 산 날, post: 아직 안 읽은 편지 }
{ const old = upgradeSave; upgradeSave = s => { const r = old(s); r.folk ??= { ep: {}, ask: {}, mate: null, day: 0, post: [] }; return r; }; }

// 사연: h 필요한 하트, t 제목, L 이야기, ask 부탁(물건 또는 종류, 개수), c 고르는 말 [내 말, 대답, 더해지는 친함], r 답례
const A = (id, n, d) => ({ id, n, d }), K = (cat, n, d) => ({ cat, n, d });
const STORY = {
  bori: [
    { h: 1, t: '이름 없는 씨앗', L: ['할머니가 남긴 봉투가 하나 있어요. 겉에 아무것도 안 적혀 있죠.', '무슨 씨앗인지 몰라서 십 년째 못 심고 있어요. 시들면 영영 모를까 봐요.'], c: [['심어 봐야 알 수 있어요', '그렇죠? 봉투 안에서는 아무것도 자라지 않으니까요.', 3], ['간직해도 괜찮아요', '고마워요. 조금만 더 고민해 볼게요.', 2]] },
    { h: 3, t: '밭 한 칸', L: ['마음먹었어요. 심어 볼래요!', '그런데 가게 뒤뜰 흙이 너무 단단해요. 부드러운 흙이 있으면 좋겠어요.'], ask: A('soil', 10, '흙 10개'), r: { c: 300 } },
    { h: 5, t: '할머니의 꽃', L: ['싹이 텄어요! 그런데 잡초가 아니라… 딸기였어요.', '할머니가 봉투 안쪽에 적어 두셨더라고요. “심은 날이 좋은 날.”', '십 년을 기다린 게 아니라 오늘을 기다린 거였나 봐요. 첫 딸기는 당신 거예요.'], r: { i: ['strawberry*3', 5] } }],
  mangchi: [
    { h: 1, t: '삐뚤어진 의자', L: ['이 의자? 내가 처음 만든 거야. 다리 길이가 다 달라.', '버리려고 했는데 단골들이 꼭 여기 앉더라고.'], c: [['앉아 볼래요', '어때, 흔들리지? 그게 맛이야.', 3], ['고쳐 드릴까요?', '아니야. 고치면 내 첫 의자가 아니게 되잖아.', 2]] },
    { h: 3, t: '큰 주문', L: ['항구에서 배를 고쳐 달래. 나무가 산더미처럼 필요해.', '좀 도와줄래? 값은 섭섭지 않게 쳐줄게.'], ask: A('wood', 40, '나무 40개'), r: { c: 700 } },
    { h: 5, t: '배의 이름', L: ['배가 드디어 떴어. 주인이 나더러 이름을 지으래.', '그래서 네 섬 이름을 붙였지. 네가 나른 나무로 떠 있으니까.', '그 배가 바다 어디쯤 있든, 네 이름이 같이 가는 거야.'], r: { c: 900 } }],
  danchu: [
    { h: 1, t: '짝 잃은 단추', L: ['이 병에는 짝을 잃은 단추만 모아요. 벌써 삼백 개쯤 돼요.', '언젠가 전부 한 벌에 달아 보고 싶어요.'], c: [['세상에 하나뿐인 옷이겠네요', '맞아요! 똑같은 게 하나도 없는 옷!', 3], ['입기엔 좀 무겁겠어요', '그건… 생각 못 했네요. 하하.', 2]] },
    { h: 3, t: '옷감이 모자라', L: ['드디어 단추 옷을 만들기로 했어요!', '바탕이 될 옷감이 필요해요. 섬에서 난 걸로요.'], ask: A('cloth', 2, '옷감 2개'), r: { c: 900 } },
    { h: 5, t: '삼백한 번째', L: ['옷이 완성됐는데 단추 하나가 모자랐어요. 맨 위, 목 아래 자리요.', '그래서 제 옷에서 하나 떼어 달았어요. 이제 제 옷도 짝을 잃었네요.', '이상하죠? 그런데 하나도 안 아까웠어요. 당신 덕분에 끝낼 수 있었으니까요.'], r: { c: 1000 } }],
  hodu: [
    { h: 1, t: '빈 접시', L: ['문 닫을 때마다 접시 하나를 꺼내 둬. 누가 늦게 올지 모르잖아.', '대개는 그대로 다시 넣지만.'], c: [['오늘은 제가 먹을게요', '허허, 앉아. 국이 아직 따뜻해.', 3], ['누굴 기다리세요?', '글쎄. 배고픈 사람이면 누구든.', 2]] },
    { h: 3, t: '그 맛', L: ['옛 친구가 끓이던 생선국 맛이 기억이 안 나.', '이것저것 끓여 보려는데, 싱싱한 물고기 좀 구해 줄래?'], ask: K('fish', 5, '물고기 5마리'), r: { c: 600 } },
    { h: 5, t: '두 번째 접시', L: ['그 맛을 찾았어. 그런데 재료가 아니었더라고.', '그때는 둘이 먹었거든. 혼자 먹으니 안 나던 거야.', '오늘부터 접시를 두 개 꺼내 두려고. 하나는 네 거다.'], r: { i: ['bungeo', 5], c: 600 } }],
  narae: [
    { h: 1, t: '도망간 나비', L: ['어릴 때 잡은 첫 나비를 놓쳤어요. 이름도 못 물어봤는데.', '그 뒤로 이름을 아는 곤충이 이백 종이 됐어요.'], c: [['그 나비가 박사를 만들었네요', '그러네요! 은인이었어요.', 3], ['다시 만날 거예요', '그럼요. 저는 기다리는 걸 잘해요.', 2]] },
    { h: 3, t: '관찰 수첩', L: ['책을 쓰고 있어요. 이 땅의 곤충 이야기요.', '그림을 그리려면 가까이 봐야 해요. 다 보면 꼭 놓아줄게요.'], ask: K('bug', 5, '곤충 5마리'), r: { c: 700 } },
    { h: 5, t: '마지막 쪽', L: ['책이 나왔어요! 마지막 쪽은 비워 뒀어요.', '아직 이름을 모르는 그 나비 자리예요. 그리고 그 옆에 당신 이름을 적었죠.', '“이 책의 절반을 걸어 준 사람.” 어때요, 마음에 들어요?'], r: { c: 1100 } }],
  mulgyeol: [
    { h: 1, t: '놓아준 물고기', L: ['이 호수에 내가 세 번 잡고 세 번 놓아준 녀석이 있지.', '입가에 흉터가 있어. 서로 얼굴을 알아.'], c: [['이름이 있나요?', '그냥 “어이” 하고 불러. 온다니까.', 3], ['왜 놓아줬어요?', '잡으면 끝이잖아. 놓으면 또 만나고.', 2]] },
    { h: 3, t: '낡은 낚싯대', L: ['아버지 낚싯대 손잡이가 부러졌어.', '단단한 철로 이어 붙이면 더 쓸 수 있을 텐데.'], ask: A('ironbar', 2, '철괴 2개'), r: { c: 800 } },
    { h: 5, t: '네 번째', L: ['어제 그 녀석을 네 번째로 만났어. 고친 낚싯대로.', '그런데 이번엔 녀석이 바늘을 툭 치고 그냥 가더라. 인사만 하고.', '아버지가 늘 그랬거든. 낚시는 기다리는 게 아니라 안부를 묻는 거라고.'], r: { c: 1100 } }],
  ikki: [
    { h: 1, t: '나무의 나이', L: ['저 거목은 나보다 삼백 살쯤 많아.', '힘든 날엔 등을 대고 앉지. 내 걱정이 작아지거든.'], c: [['저도 앉아 볼래요', '그래. 조용히 숨 쉬면 들려. 물 올라가는 소리.', 3], ['무슨 걱정이 있어요?', '숲지기는 늘 걱정이지. 비가 와도, 안 와도.', 2]] },
    { h: 3, t: '숲의 빈자리', L: ['지난 폭풍에 나무가 많이 쓰러졌어.', '숲에서 난 것들을 모아 주면 씨앗을 골라 다시 심을게.'], ask: K('forage', 8, '채집물 8개'), r: { c: 600 } },
    { h: 5, t: '삼백 년 뒤', L: ['네 덕분에 어린나무 서른 그루를 심었어.', '우리는 저게 다 자란 걸 못 봐. 그래도 누군가 등을 대고 앉겠지.', '그때 그 사람 걱정도 작아질 거야. 그 생각을 하면 내 걱정이 작아져.'], r: { c: 1000 } }],
  sagong: [
    { h: 1, t: '노 젓는 노래', L: ['이 나루를 건넌 사람을 다 기억한다네. 자네는 처음에 짐을 꼭 안고 있었지.', '지금은 손을 흔들더군.'], c: [['이제 여기가 집이니까요', '허허, 듣기 좋은 말일세.', 3], ['그때는 좀 무서웠어요', '다들 그래. 배는 원래 흔들리는 법이야.', 2]] },
    { h: 3, t: '물이 새는 배', L: ['배 밑에 작은 틈이 생겼어. 당장은 괜찮지만.', '나무와 돌이 조금 있으면 겨울 전에 고칠 수 있겠네.'], ask: A('wood', 25, '나무 25개'), r: { c: 500 } },
    { h: 5, t: '마지막 손님', L: ['젊을 때, 건네 달라던 손님을 바람 때문에 돌려보낸 적이 있네.', '그 뒤로는 한 번도 노를 쉬지 않았지. 그런데 어제 그 손님이 왔어. 백발이 되어서.', '그날 돌아간 덕에 평생의 짝을 만났다더군. 이제 나도 비 오는 날엔 좀 쉬려네.'], r: { c: 900 } }],
  soedol: [
    { h: 1, t: '식지 않는 화로', L: ['이 불은 스승님 때부터 안 꺼졌어. 사십 년이 넘었지.', '그래서 여행을 한 번도 못 가 봤어.'], c: [['제가 봐 드릴까요?', '…말만으로도 든든하네.', 3], ['불이 가족 같겠어요', '그래. 밥도 제일 많이 먹어.', 2]] },
    { h: 3, t: '겨울 석탄', L: ['올겨울은 춥대. 불이 배고플 거야.', '석탄을 넉넉히 쟁여 두고 싶은데.'], ask: A('coal', 20, '석탄 20개'), r: { c: 900 } },
    { h: 5, t: '불을 끄다', L: ['어젯밤 내 손으로 불을 껐어.', '그리고 오늘 아침 새로 붙였지. 똑같이 뜨겁더라.', '지켜야 할 건 불이 아니라 붙일 줄 아는 손이었나 봐. 이제 바다 구경 좀 가려고.'], r: { i: ['goldbar', 2], c: 600 } }],
  goun: [
    { h: 1, t: '이름표', L: ['유물보다 이름표를 쓰는 게 더 어려워요.', '누가 썼는지 모르는 물건에 “모름”이라고 적을 때가 제일 미안하고요.'], c: [['“기다리는 중”은 어때요?', '…그거 정말 좋네요. 바꿔 쓸게요.', 3], ['모르는 것도 정직한 거예요', '그렇게 말해 주니 마음이 놓여요.', 2]] },
    { h: 3, t: '빈 진열장', L: ['다음 달에 아이들이 견학을 와요. 그런데 진열장이 하나 비었어요.', '유물을 몇 점 빌려주실래요? 이름도 꼭 적을게요.'], ask: K('relic', 3, '유물 3점'), r: { c: 1000 } },
    { h: 5, t: '미래의 유물', L: ['견학 온 아이가 물었어요. “지금 우리 물건도 유물이 돼요?”', '그래서 상자 하나를 묻기로 했어요. 백 년 뒤에 열릴 상자요.', '당신이 처음 가져온 물건의 이름표를 넣었어요. “기다리는 중”이라고 적힌 걸로요.'], r: { c: 1200 } }],
  gureum: [
    { h: 1, t: '겁쟁이 송아지', L: ['우리 막내 송아지는 물웅덩이를 무서워해요. 자기 얼굴이 비쳐서요.', '그래서 비 온 다음 날엔 제가 안고 건너요.'], c: [['다정하네요', '무겁기도 해요. 점점 더요!', 3], ['언젠가 혼자 건너겠죠', '그날엔 좀 서운할 것 같아요.', 2]] },
    { h: 3, t: '겨울 채비', L: ['송아지 방에 깔 것이 필요해요. 푹신한 걸로요.', '양털이 조금 있으면 좋겠어요.'], ask: A('wool', 3, '양털 3개'), r: { c: 800 } },
    { h: 5, t: '첫 물웅덩이', L: ['오늘 막내가 혼자 웅덩이를 건넜어요!', '건너편에서 저를 돌아보더니, 다시 돌아와서 제 옷을 물고 끌더라고요.', '이번엔 저를 데려다준 거예요. 저 좀 울었어요. 비밀이에요.'], r: { i: ['milk*2', 4], c: 500 } }],
  deungbul: [
    { h: 1, t: '어두운 곳의 규칙', L: ['동굴에서는 무서우면 무섭다고 말하는 게 규칙이야.', '말하면 이상하게 절반이 돼.'], c: [['저 사실 무서워요', '좋아. 이제 절반 남았네. 나도 무서워.', 3], ['저는 안 무서워요', '흐음, 그럼 내 몫까지 부탁해.', 2]] },
    { h: 3, t: '쉼터의 등', L: ['깊은 쉼터의 등이 자꾸 꺼져.', '석영을 갈아 끼우면 오래갈 텐데.'], ask: A('quartz', 6, '석영 6개'), r: { c: 700 } },
    { h: 5, t: '가장 깊은 곳', L: ['스무 층 아래에서 오래된 글씨를 찾았어. “먼저 간다. 등은 켜 둘게.”', '내가 켠 줄 알았던 첫 등이, 사실 누가 켜 둔 거였어.', '그래서 나도 그 밑에 적었지. “잘 봤어요. 이어서 켤게요.” 네 이름도 같이.'], r: { c: 1200 } }],
  hansol: [
    { h: 1, t: '눈 쌓인 편지함', L: ['산장 편지함은 겨울이면 눈에 묻혀요. 그래도 아침마다 파내요.', '올지도 모르니까요.'], c: [['제가 편지할게요', '정말요? 주소는 “산, 제일 높은 불빛”이면 돼요.', 3], ['누가 보내나요?', '다녀간 손님들요. 가끔, 아주 가끔.', 2]] },
    { h: 3, t: '따뜻한 한 그릇', L: ['눈보라에 갇힌 손님이 많아요. 음식이 금방 떨어졌어요.', '요리 세 접시만 부탁해도 될까요?'], ask: K('dish', 3, '요리 3접시'), r: { c: 1000 } },
    { h: 5, t: '불빛의 답장', L: ['그날 손님들이 봄이 되자 편지를 보냈어요. 한꺼번에 열일곱 통!', '다들 똑같은 말을 썼더라고요. “그 불빛을 보고 걸었어요.”', '창가의 등을 하나 더 켜기로 했어요. 하나는 당신 몫이에요.'], r: { i: ['cocoa', 5], c: 700 } }],
  seola: [
    { h: 1, t: '녹는 조각', L: ['제 조각은 봄이면 전부 사라져요.', '사람들은 아깝다고 하는데, 저는 그래서 매년 새로 만들 수 있어요.'], c: [['사라져서 더 기억나요', '맞아요. 눈으로 간직하는 조각이에요.', 3], ['하나쯤 남기고 싶지 않아요?', '…가끔은요.', 2]] },
    { h: 3, t: '녹지 않는 얼음', L: ['하나만, 딱 하나만 남겨 보려고요.', '만년빙옥이 있으면 녹지 않는 조각을 만들 수 있어요.'], ask: A('icegem', 2, '만년빙옥 2개'), r: { c: 1200 } },
    { h: 5, t: '남긴 것', L: ['무얼 새길지 한참 고민했어요. 산? 나방? 눈꽃?', '결국 사람 둘을 새겼어요. 나란히 앉아 녹는 조각을 보는 두 사람이요.', '남기고 싶은 건 조각이 아니라 같이 본 시간이었나 봐요.'], r: { c: 1300 } }],
  safi: [
    { h: 1, t: '값을 못 매긴 물건', L: ['장터에 안 파는 물건이 하나 있어요. 이 깨진 물병이요.', '다들 물어봐요. 그럼 왜 내놨냐고.'], c: [['왜 내놨어요?', '이야기를 팔려고요. 지금처럼요!', 3], ['제가 살게요', '안 돼요. 그럼 내일 할 말이 없잖아요.', 2]] },
    { h: 3, t: '사막의 잔치', L: ['이웃 오아시스에서 큰 잔치를 연대요.', '단맛 나는 게 귀한 곳이라 꿀을 가져가면 다들 놀랄 거예요.'], ask: A('honey', 3, '꿀 3병'), r: { c: 900 } },
    { h: 5, t: '물병의 값', L: ['그 물병, 사막에서 저를 살린 물이 들어 있던 거예요. 모르는 사람이 줬죠.', '잔치에서 그 사람을 찾았어요. 값을 치르겠다고 했더니 웃더라고요.', '“다음 사람 줘요.” 그래서 당신한테 주려고요. 물병 말고, 이 마음을요.'], r: { i: ['minttea', 6], c: 800 } }],
  dorae: [
    { h: 1, t: '틀린 지도', L: ['제가 그린 첫 유적 지도는 위아래가 뒤집혔어요.', '그걸 들고 사흘을 헤맸죠. 덕분에 이 유적을 찾았고요.'], c: [['틀려서 찾았네요', '그래서 지금도 지도를 가끔 거꾸로 봐요.', 3], ['사흘이나요?', '물을 많이 챙기길 잘했죠.', 2]] },
    { h: 3, t: '해의 조각', L: ['벽화의 빈 구멍에 꼭 맞는 돌이 있어요. 햇살석 같아요.', '하나만 구해 주시면 벽화를 맞춰 볼 수 있어요.'], ask: A('sunstone', 1, '햇살석 1개'), r: { c: 1200 } },
    { h: 5, t: '벽화의 사람', L: ['돌을 끼우니 숨은 그림이 나타났어요. 왕도 신도 아니었어요.', '길을 잃은 사람과, 등불을 들고 마중 나온 사람. 그게 다예요.', '천 년 전 사람들도 그게 제일 중요했던 거예요. 저는 이 그림이 참 좋아요.'], r: { c: 1400 } }],
  eunsol: [
    { h: 1, t: '안개 속의 목소리', L: ['안개가 짙은 날엔 제 발소리도 낯설어요.', '그래서 혼잣말을 해요. 대답하는 사람이 있으니 이상하네요.'], c: [['이제 제가 대답할게요', '…그럼 혼잣말이 아니네요.', 3], ['무섭지 않아요?', '무서운 건 안개가 아니라 조용한 거예요.', 2]] },
    { h: 3, t: '작은 빛', L: ['괴물이 안개로 돌아갈 때 남기는 것을 모으고 있어요.', '모으면 길을 밝힐 수 있을지도 몰라요.'], ask: K('spoil', 6, '안개 땅 재료 6개'), r: { c: 1000 } },
    { h: 5, t: '걷힌 날', L: ['어제 새벽에 안개가 잠깐 걷혔어요. 처음 봤어요, 이곳의 하늘.', '괴물들도 가만히 올려다보더라고요. 싸우지도 않고.', '다들 하늘을 잊어서 화가 났던 걸지도 몰라요. 다음엔 같이 봐요.'], r: { c: 1500 } }],
  haerang: [
    { h: 1, t: '떠도는 섬', L: ['섬이 왜 떠도는지 알아요? 저는 외로워서라고 생각해요.', '서로 만나려고 떠다니는 거죠.'], c: [['만난 적이 있을까요?', '그럼요. 한 섬에 다른 섬의 꽃이 피어 있거든요.', 3], ['바람 때문 아닐까요?', '재미없는 정답이네요!', 2]] },
    { h: 3, t: '바다의 목걸이', L: ['떠도는 섬마다 표시를 달아 주고 싶어요. 다시 만나면 알아보게요.', '진주가 몇 개 필요해요.'], ask: A('pearl', 2, '진주 2개'), r: { c: 1100 } },
    { h: 5, t: '돌아온 섬', L: ['표시한 섬이 돌아왔어요! 그런데 진주가 두 개 달려 있었어요.', '누군가 다른 바다에서 똑같은 생각을 한 거예요.', '저 바다 끝에도 저 같은 사람이 있나 봐요. 이제 안 외로워요, 섬도 저도.'], r: { c: 1300 } }],
  ttorang: [
    { h: 1, t: '최고 기록', L: ['별 깨기 최고 기록은 사실 제 게 아니에요. 첫 손님 거예요.', '깨려고 매일 밤 연습하는데 안 돼요!'], c: [['같이 연습해요', '좋아요! 지는 사람이 청소하기!', 3], ['일부러 안 깨는 거 아니에요?', '…들켰네요.', 2]] },
    { h: 3, t: '고장 난 오락기', L: ['첫 오락기가 멈췄어요. 속에 든 구리선이 다 삭았대요.', '구리괴만 있으면 제가 고칠 수 있어요!'], ask: A('copperbar', 3, '구리괴 3개'), r: { c: 800 } },
    { h: 5, t: '이름 세 글자', L: ['오락기를 고치니까 지워진 줄 알았던 기록이 돌아왔어요.', '첫 손님은 우리 언니예요. 멀리 이사 가면서 기록만 남겼죠.', '어젯밤 드디어 깼어요. 그리고 언니한테 전화했어요. “언니, 다시 와서 가져가!”'], r: { c: 1200 } }],
};
for (const k in STORY) for (const e of STORY[k]) if (e.ask?.id && !ITEMS[e.ask.id] || e.r?.i && !ITEMS[parse(e.r.i[0])[0]]) console.error('사연에 없는 물건', k, e.t);


// ── 생일 ──
const YEAR = SEASON_DAYS * 4, birthOf = id => (Object.keys(STORY).indexOf(id) * 3 + 2) % YEAR, isBirth = (id, day = S.day) => STORY[id] && day % YEAR === birthOf(id), birthTxt = id => `${SEASONS[Math.floor(birthOf(id) / SEASON_DAYS)]} ${birthOf(id) % SEASON_DAYS + 1}일`;
{ const old = giftNpc; giftNpc = (n, k) => { const f = S.npc[n.id], h = f.h, b = isBirth(n.id), t = old(n, k); if (b && t) { f.h += (f.h - h) * 2; return `제 생일을 기억해 줬어요? ${t}`; } return t; }; }
{ const old = openCal; openCal = s => { old(s); const first = S.day - (dayOf() - 1) + ((calS - season() + 4) % 4) * SEASON_DAYS; $('shade').querySelectorAll('.cal .d').forEach((d, k) => { const id = Object.keys(STORY).find(q => isBirth(q, first + k)), n = id && NPCS.find(n => n.id === id); if (n) { d.classList.add('bd11'); d.insertAdjacentHTML('beforeend', `<span class="bday11"><img alt="" src="${bustUrl(n)}">${n.n} 생일</span>`); } }); }; }

// ── 사연 창 ──
const epOf = id => S.folk.ep[id] || 0, epNow = id => { const e = STORY[id]?.[epOf(id)]; return e && hearts(id) >= e.h ? e : null; };
const askHave = a => (a.id ? haveAny(a.id) : Object.entries(S.inv).reduce((n, [k, v]) => n + (!S.lock[k] && info(k).cat === a.cat ? v : 0), 0));
/** 부탁받은 물건을 싼 것부터 건넨다 */
function askTake(a) { if (askHave(a) < a.n) return false; if (a.id) return takeAny(a.id, a.n); let n = a.n; for (const k of Object.keys(S.inv).filter(k => !S.lock[k] && info(k).cat === a.cat).sort((x, y) => info(x).p - info(y).p)) { const q = Math.min(n, have(k)); take(k, q); n -= q; if (!n) break; } return true; }
function talkPage(n, title, line, acts) { panel(n.n, `<div class="who"><img alt="" src="${bustUrl(n)}"><div><b class="ep11">${esc(title)}</b><br><span class="hearts">${'♥'.repeat(hearts(n.id))}${'♡'.repeat(5 - hearts(n.id))}</span></div></div><p class="say" aria-label="${esc(line)}">${typed(line)}</p><div class="acts">${acts.map(([l], i) => `<button type="button" data-i="${i}" class="${i || acts.length > 1 ? '' : 'go'}">${esc(l)}</button>`).join('')}</div>`, { cls: 'talk', bind: b => on(b, '[data-i]', d => acts[d.i][1]()) }); }
function epEnd(n, e) {
  S.folk.ep[n.id] = epOf(n.id) + 1; delete S.folk.ask[n.id]; const r = e.r || { c: 60 }; if (r.c) coin(r.c); if (r.i) give(r.i[0], r.i[1]); S.npc[n.id].h += 2; sfx('level'); save();
  toast(`${n.n}의 사연 “${e.t}” (${epOf(n.id)}/${STORY[n.id].length})`); if (epOf(n.id) === STORY[n.id].length) setTimeout(() => toast(`${n.n}의 이야기를 모두 들었어요. 소중한 친구가 됐어요.`), 1600);
}
function epPlay(n, e, i = 0) {
  sfx('talk'); if (i < e.L.length - 1) return talkPage(n, e.t, e.L[i], [['계속 듣기', () => epPlay(n, e, i + 1)]]);
  if (e.ask) { S.folk.ask[n.id] = 1; save(); return talkPage(n, e.t, e.L[i], [[`도와줄게요 (${e.ask.d})`, () => (askHave(e.ask) >= e.ask.n ? epGive(n, e) : (toast(`${n.n}의 부탁: ${e.ask.d}`), closePanel()))], ['생각해 볼게요', closePanel]]); }
  if (e.c) return talkPage(n, e.t, e.L[i], e.c.map(([me, re, h]) => [me, () => { S.npc[n.id].h += h; sfx('talk'); epEnd(n, e); talkPage(n, e.t, re, [['고마워요', closePanel]]); }]));
  epEnd(n, e); talkPage(n, e.t, e.L[i], [['고마워요', closePanel]]);
}
function epGive(n, e) { if (!askTake(e.ask)) return toast(`아직 모자라요. 필요한 것: ${e.ask.d}.`); S.npc[n.id].h += 5; epEnd(n, e); talkPage(n, e.t, '정말 고마워요! 덕분에 해낼 수 있겠어요. 다음 이야기는 꼭 들려줄게요.', [['힘내요', closePanel]]); }

// ── 단짝과 함께 살기: 사연을 모두 듣고 반지를 건네면 내 섬으로 온다 ──
const NOMATE = ['sagong'], mateOk = id => STORY[id] && !NOMATE.includes(id) && epOf(id) >= STORY[id].length && hearts(id) >= 5, mateHome = () => hour() < 9 || hour() >= 17.5;
const MATESAY = ['오늘도 같이 있어서 좋아요.', '아침에 밭에 물을 조금 줬어요. 잘했죠?', '바다 소리를 들으면서 자니까 꿈도 안 꿔요.', '저녁엔 뭘 먹을까요? 아무거나 말고요!', '창가에 꽃을 두면 어떨까요? 당신이 좋아하는 색으로요.', '일하고 돌아올 곳이 있다는 게 이런 거군요.'];
function mateAsk(n) {
  if (S.folk.mate && S.folk.mate !== n.id) return talkPage(n, '단짝', '당신 섬에는 이미 소중한 사람이 있잖아요. 저는 지금처럼도 좋아요.', [['그래요', closePanel]]);
  if (!M.isle.obj || ![...M.isle.obj.values()].some(o => o.t === 'b' && /bed|futon/.test(o.id))) return talkPage(n, '단짝', '같이 살려면 잘 곳은 있어야죠! 섬에 침대를 하나 놓고 다시 물어봐 줘요.', [['그럴게요', closePanel]]);
  talkPage(n, '함께 살자고 하기', '이 반지… 저한테 주는 거예요? 정말로요?', [['함께 살아요', () => { if (!takeAny('ring', 1)) return; S.folk.mate = n.id; S.folk.day = S.day; S.npc[n.id].h += 10; sfx('level'); setupNpcs(); save(); hooks.hud(); for (let i = 0; i < 4; i++) setTimeout(() => burst(P.x, P.y, zOf(P.x, P.y) + 24, 10, { c: ['#ff8fb0', '#ffd0dc', '#fff'], v: 26, up: 40, g: 26, d: 1.6, k: 'flake' }), i * 260); talkPage(n, '단짝', '좋아요. 오늘 저녁부터 당신 섬이 제 집이에요. 낮에는 일하고, 해가 지면 돌아갈게요.', [['저녁에 만나요', closePanel]]); }], ['아직이요', closePanel]]);
}
/** 아침마다 단짝이 하나씩 거든다 */
function mateDay(r) {
  const id = S.folk.mate, n = NPCS.find(n => n.id === id); if (!n) return; let q = 0; if (S.day % 3) { for (const o of M.isle.obj.values()) if (o.t === 'crop' && !o.w && q < 12) { o.w = 1; q++; } } if (q) r.push([null, `${josa(n.n, '이', '가')} 아침 일찍 밭 ${q}칸에 물을 줬어요.`]); else { give('bungeo', 1, true); r.push(['bungeo', `${josa(n.n, '이', '가')} 식탁에 갓 구운 붕어빵을 두고 나갔어요.`]); }
}
{ const old = openNpc; openNpc = n => {
  const mate = S.folk.mate === n.id, e = epNow(n.id); if (!talkLine && mate && S.map === 'isle') talkLine = pick(MATESAY); else if (!talkLine && isBirth(n.id)) talkLine = '사실 오늘이 제 생일이에요! 아무 날도 아닌 척하려고 했는데.'; else if (!talkLine && S.map === 'main' && n.slot === 'noon' && Math.random() < .6) talkLine = pick(NOONSAY); else if (!talkLine && S.map === 'main' && n.slot === 'dusk' && Math.random() < .6) talkLine = pick(DUSKSAY);
  old(n); const box = $('shade').querySelector('.acts'); if (!box) return; const add = (l, fn, c = 'go') => { const b = document.createElement('button'); b.type = 'button'; b.className = c; b.textContent = l; b.onclick = () => { talkLine = ''; fn(); }; box.prepend(b); };
  if (mateOk(n.id) && !mate && haveAny('ring')) add('반지 건네기', () => mateAsk(n)); if (mate) add('따로 살기', () => talkPage(n, '단짝', '…그게 당신에게 좋다면요. 우리가 친구인 건 그대로예요.', [['함께 살래요', closePanel], ['따로 살아요', () => { S.folk.mate = null; setupNpcs(); save(); closePanel(); toast(`${josa(n.n, '이', '가')} 원래 집으로 돌아갔어요.`); }]]), 'plain');
  if (e) { if (S.folk.ask[n.id] && e.ask) add(`부탁한 것 주기 (${Math.min(askHave(e.ask), e.ask.n)}/${e.ask.n})`, () => epGive(n, e)); else add(`이야기 듣기: ${e.t}`, () => epPlay(n, e)); }
}; }

// ── 하루 일과: 낮에는 일터, 점심과 저녁에는 광장 ──
const NOONSAY = ['점심은 밖에서 먹어야 제맛이죠.', '잠깐 쉬는 중이에요. 같이 앉을래요?', '오늘 광장에 사람이 많네요.', '밥 먹었어요? 아직이면 호두네로 가요.'], DUSKSAY = ['하루가 또 갔네요. 수고했어요.', '이 시간 하늘이 제일 예뻐요.', '들어가기 전에 조금만 더 있으려고요.', '오늘은 무슨 재미있는 일이 있었어요?'];
const CIRCLE = { bori: 0, mangchi: 0, danchu: 0, hodu: 0, narae: 0, ikki: 0, soedol: 1, goun: 1, gureum: 1, haerang: 1, ttorang: 1, deungbul: 1 }, spotC = new Map();
function slotOf(n) { if (!(n.id in CIRCLE) || today()?.kind === 'fest' || isWet(S.weather)) return 'work'; const h = hour(), r = hash(n.id.length * 7 + n.id.charCodeAt(1), S.day, 401), far = n.id === 'ikki' || n.id === 'deungbul'; if (far) return h >= 17.5 && h < 21 && r < .6 ? 'dusk' : 'work'; if (h >= 12 && h < 13.7 && r < .68) return 'noon'; if (h >= 18 && h < 21 && r > .22) return 'dusk'; return 'work'; }
function slotSpot(n, slot) {
  const m = M.main, c = CIRCLE[n.id] ? [HARB.x + .5, HARB.y + .5] : [V.x + .5, V.y + .5], ids = Object.keys(CIRCLE).filter(k => CIRCLE[k] === CIRCLE[n.id]), k = ids.indexOf(n.id), key = slot + n.id + S.day; if (spotC.has(key)) return spotC.get(key); if (spotC.size > 99) spotC.clear(); let out = null;
  for (let q = 0; q < 60 && !out; q++) { const a = (k >> 1) / (ids.length / 2) * 6.283 + (k & 1) * .42 + S.day * .7 + (slot === 'dusk' ? 1.1 : 0) + q * .19, d = 3.2 + q * .09, x = c[0] + Math.cos(a) * d, y = c[1] + Math.sin(a) * d; if (canStand(m, x, y, 0) && !m.at(Math.floor(x), Math.floor(y)) && !m.roof(Math.floor(x), Math.floor(y))) out = [x, y]; } spotC.set(key, out || npcHomeOf(n)); return spotC.get(key);
}
const npcHomeOf = n => (today() && !NPC4[n.id] && festPlace(n)) || NPC4[n.id]?.slice(1) || npcHome(n.id);
/** 주민이 걸어갈 길. 너무 멀면 빈 길을 준다 */
function npcPath(m, sx, sy, tx, ty) {
  sx = Math.floor(sx); sy = Math.floor(sy); tx = Math.floor(tx); ty = Math.floor(ty); const W = m.w, st = sy * W + sx, end = ty * W + tx, prev = new Map([[st, -1]]), q = [st]; for (let n = 0; n < q.length && n < 9000; n++) { const k = q[n]; if (k === end) break; const x = k % W, y = k / W | 0, z = m.hgt(x, y); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, j = Y * W + X; if (prev.has(j) || !m.in(X, Y) || m.solid(X, Y) || Math.abs(m.hgt(X, Y) - z) > 1) continue; prev.set(j, k); q.push(j); } }
  if (!prev.has(end)) return []; const out = []; for (let k = end; k !== st; k = prev.get(k)) out.unshift([k % W + .5, (k / W | 0) + .5]); return out;
}
function toSlot(n, walk) {
  if (!npcHomeOf(n)) return; const slot = slotOf(n); if (n.slot === slot) return; n.slot = slot; const h = slot === 'work' ? npcHomeOf(n) : slotSpot(n, slot); n.hx = h[0]; n.hy = h[1]; n.way = walk ? npcPath(M.main, n.x, n.y, h[0], h[1]) : []; if (!n.way.length) { n.x = h[0]; n.y = h[1]; } n.tx = h[0]; n.ty = h[1]; n.wait = 0;
}
function placeMate(n) { const m = M.isle; for (const [i, o] of m.obj) if (o.t === 'b' && /bed|futon/.test(o.id)) { const x = i % m.w, y = i / m.w | 0; for (const [a, b] of [[1, 1], [-1, 1], [2, 0], [0, 2], [-1, 0], [1, 2], [0, -1], [3, 1]]) if (m.in(x + a, y + b) && canStand(m, x + a + .5, y + b + .5, m.hgt(x, y)) && !m.at(x + a, y + b)) return [x + a + .5, y + b + .5]; } return m.spawn; }
{ const old = setupNpcs; setupNpcs = () => { old(); for (const n of npcs) { if (n.id === S.folk.mate) { n.map0 = n.map; if (mateHome()) { const p = placeMate(n); Object.assign(n, { map: 'isle', x: p[0], y: p[1], hx: p[0], hy: p[1], tx: p[0], ty: p[1] }); continue; } } if (n.map === 'main') toSlot(n, false); } }; }
let folkT = 0, chatT = 6, chat = null;
const PAIRSAY = [['오늘 바람이 좋네요.', '그러게요. 빨래하기 딱이에요.'], ['어제 그 소식 들었어요?', '들었죠! 벌써 세 번째요.'], ['점심 뭐 먹을까요?', '어제랑 같은 거요.'], ['요즘 새 얼굴이 보이던데요.', '섬에서 온 사람이죠? 성실하더라고요.'], ['허리는 좀 어때요?', '날씨보다 정확하죠.'], ['축제 준비는 잘돼요?', '묻지 말아 주세요….'], ['저 구름, 물고기 같지 않아요?', '제 눈엔 빵인데요.'], ['이번 계절은 짧네요.', '늘 그래요. 좋으면 짧죠.']];
{ const old = updateNpcs; updateNpcs = dt => {
  if ((folkT -= dt) < 0) { folkT = 1; for (const n of npcs) { if (n.map === 'main' && (n.id !== S.folk.mate || !mateHome())) toSlot(n, S.map === 'main'); } const k = npcs.find(n => n.id === S.folk.mate); if (k && (k.map === 'isle') !== mateHome()) setupNpcs(); }
  for (const n of npcs) if (npcHere(n) && n.way?.length) { if (n.wait > 0 && Math.hypot(n.x - P.x, n.y - P.y) < 2) { n.wait -= dt; n.moving = false; continue; } const [tx, ty] = n.way[0], l = Math.hypot(tx - n.x, ty - n.y), d = dt * 1.7; n.moving = true; n.walkT += dt * 6; if (l <= d) { n.x = tx; n.y = ty; n.way.shift(); if (!n.way.length) { n.moving = false; n.x = clamp(n.hx, tx - .3, tx + .3); n.y = clamp(n.hy, ty - .3, ty + .3); n.tx = n.x; n.ty = n.y; n.wait = 2; } } else { const a = (tx - n.x) / l, b = (ty - n.y) / l; n.x += a * d; n.y += b * d; face(n, a, b); } }
  const still = npcs.filter(n => !n.way?.length), all = npcs; npcs = still; old(dt); npcs = all;
  if (chat && (chat.t += dt) > 5.2) chat = null; if (!chat && (chatT -= dt) < 0) { chatT = 5 + Math.random() * 7; const L = npcs.filter(n => npcHere(n) && !n.way?.length && n.slot && n.slot !== 'work' && Math.hypot(n.x - P.x, n.y - P.y) < 9); for (const a of L) { const b = L.find(b => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < 2.8); if (b) { face(a, b.x - a.x, b.y - a.y); face(b, a.x - b.x, a.y - b.y); a.wait = b.wait = 5.4; chat = { a, b, L: pick(PAIRSAY), t: 0 }; break; } } }
}; }
/** 머리 위 말풍선과, 사연이 있는 주민의 표시 */
{ const old = overlay; overlay = () => { old(); if (!running || S.map === 'title') return; const m = cur(), up = o => toCss(o.x, o.y, m.px(Math.floor(o.x), Math.floor(o.y)) + 45), seen = n => npcHere(n) && Math.hypot(n.x - P.x, n.y - P.y) < 11 && (!m.roof(Math.floor(n.x), Math.floor(n.y)) || inside.has(m.i(Math.floor(n.x), Math.floor(n.y)))); if (chat) { const n = chat.t < 2.6 ? chat.a : chat.b; if (seen(n)) { const [x, y] = up(n); bubble(chat.L[chat.t < 2.6 ? 0 : 1], x, y); } }
  for (const n of npcs) if (seen(n) && !(chat && (chat.a === n || chat.b === n))) { const e = epNow(n.id), b = isBirth(n.id); if (!e && !b) continue; const near = Math.hypot(n.x - P.x, n.y - P.y) < 3.2, [x, y] = up(n), q = e?.ask && S.folk.ask[n.id] ? (askHave(e.ask) >= e.ask.n ? '!' : null) : e ? '…' : '생일'; if (q) label(q, x, y - (near ? 22 : 0) * DPR + Math.round(Math.sin(T * 4) * 2) * DPR, { bg: '#ffd45e' }); } }; }

// ── 편지와 아침 소식 ──
const POSTSAY = ['문득 생각나서 보내요. 잘 지내죠?', '길을 걷다가 당신이 좋아할 것 같아서요.', '지난번 일은 고마웠어요. 작은 마음이에요.', '이건 혼자 쓰기엔 너무 많아서요!'], LIKEGIFT = { crop: 'strawberry', mat: 'wood', flower: 'honey', dish: 'bungeo', bug: 'honey', fish: 'koi', forage: 'mushroom', ore: 'quartz', relic: 'oldcoin', animal: 'egg', good: 'honey', spoil: 'mistgem' };
let folkNews = [];
{ const old = newDay; newDay = s => { old(s); folkNews = []; if (S.map === 'coop') return; for (const id in STORY) if (isBirth(id)) { const n = NPCS.find(n => n.id === id); folkNews.push([null, `오늘은 ${n.n}의 생일이에요. 선물하면 세 배로 기뻐해요.`]); } mateDay(folkNews); const L = Object.keys(STORY).filter(id => hearts(id) >= 3 && id !== S.folk.mate); if (L.length && Math.random() < .3) { const n = NPCS.find(n => n.id === pick(L)), g = LIKEGIFT[n.like], q = ITEMS[g] ? g : 'honey'; give(q, 2, true); folkNews.push([q, `${n.n}의 편지: “${pick(POSTSAY)}” (${ITEMS[q].n} 2개)`]); } }; }
{ const old = openMorning; openMorning = r => { old(r); const ul = $('shade').querySelector('.news7 ul'); if (ul) for (const [k, t] of folkNews) ul.insertAdjacentHTML('beforeend', `<li>${k ? icon(k) : ui7('nb')}<span>${esc(t)}</span></li>`); }; }

// ── 주민 수첩 ──
function openFolk() {
  const L = NPCS.filter(n => STORY[n.id]), done = L.reduce((a, n) => a + epOf(n.id), 0), all = L.length * 3;
  panel('주민 수첩', `<p>친해지면 사연을 들려줘요. 하트는 이야기하고 선물하면 차요.</p>${gauge7(done, all, '들은 사연')}<div class="folk11">${L.map(n => { const e = STORY[n.id][epOf(n.id)], ok = epNow(n.id), q = e?.ask && S.folk.ask[n.id]; return `<div class="f11${ok ? ' on' : ''}"><img alt="" src="${bustUrl(n)}"><div><b>${n.n}</b>${S.folk.mate === n.id ? '<i class="mate11">단짝</i>' : ''}<small>${esc(n.job)} · ${birthTxt(n.id)} 생일</small><span class="hearts" aria-label="친한 정도 ${hearts(n.id)}">${'♥'.repeat(hearts(n.id))}${'♡'.repeat(5 - hearts(n.id))}</span><em>${!e ? '이야기를 모두 들었어요' : q ? `부탁: ${e.ask.d} (${Math.min(askHave(e.ask), e.ask.n)}/${e.ask.n})` : ok ? '들려줄 이야기가 있어요' : `하트 ${e.h}개면 다음 이야기`}</em></div></div>`; }).join('')}</div><p class="hint7">사연을 모두 들은 주민에게 공예로 만든 반지를 건네면 단짝이 되어 내 섬에서 함께 살아요.</p>`, { cls: 'wide' });
}
{ const old = hooks.open; hooks.open = (k, a) => (k === 'folk' ? openFolk() : k === 'npc' ? openNpc(a) : old(k, a)); }
{ const old = openMe; openMe = () => { old(); const b = document.createElement('button'); b.type = 'button'; b.className = 'plain'; b.textContent = '주민 수첩'; b.onclick = () => hooks.open('folk'); $('a7')?.after(b); }; }
{ const old = hooks.open; hooks.open = (k, a) => (k === 'me' ? openMe() : k === 'morning' ? openMorning(a) : old(k, a)); }
