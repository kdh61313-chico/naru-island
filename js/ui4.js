'use strict';
// ───────── 1.4 창: 달력, 기차, 축제와 낚시 대회 ─────────
HATS.push(['fur', '털모자'], ['wrap', '두건'], ['flower', '화관']); MENU.splice(3, 0, ['cal', '달력', 'K']);
Object.assign(SFX, { train: () => { hiss(.9, 700, .25); for (let k = 0; k < 6; k++) hiss(.09, 420, .35, .5 + k * .17); tone(622, .5, 'triangle', .16, .05); tone(784, .5, 'triangle', .12, .05); }, drum: () => { tone(120, .4, 'sine', .5, 0, 52); hiss(.07, 300, .4); }, whistle: () => tone(520, .7, 'sine', .05, 0, 1500), boom: () => { tone(90, .5, 'sine', .3, 0, 40); hiss(.7, 1100, .16); hiss(.5, 3800, .08, .18); }, fire: () => { hiss(.35, 700, .4); tone(330, .3, 'triangle', .14, .05, 495); } });
Object.assign(CAN_SELL, { lodge: ['dish', 'fish', 'forage', 'good'], iceart: ['ore', 'relic'], ruin: ['relic', 'ore'] });
const lockTxt = b => (b.fac && S.fac.lv < b.fac ? `공장 ${b.fac + 1}단계` : b.vil && S.vil.lv < b.vil ? `마을 ${b.vil}단계` : b.keep ? `유적 ${b.keep}층` : b.need ? `도감 ${b.need}종` : b.mus ? `전시 ${b.mus}점` : b.reg ? `${b.reg === 'islet' ? '작은 섬' : REGION[b.reg].n} 여행` : b.arc ? `오락 딱지 ${b.arc}장` : b.claw ? '인형 뽑기' : b.tok ? `딱지 ${b.tok}장` : b.id === 'orrery' ? '유적의 비밀' : '대회 우승');
const whenTxt = k => (k === 0 ? '오늘' : k === 1 ? '내일' : `${k}일 뒤`), evHours = e => (e.kind === 'fest' ? '오전 10시부터 밤 11시까지, 마을 광장' : `오전 10시부터 저녁 6시까지, ${e.at}`), evIcon = e => (e.kind === 'fest' ? `<img alt="" src="${iconUrl(iconSprite(e.food))}">` : `<img alt="" src="${iconUrl(toolSprite('rod'))}">`);

// ── 달력 ──
let calS = null;
function openCal(s) {
  calS = typeof s === 'number' ? s : season(); const now = season(), first = S.day - (dayOf() - 1), cells = Array.from({ length: SEASON_DAYS }, (_, k) => { const day = first + ((calS - now + 4) % 4) * SEASON_DAYS + k, e = eventOn(day), here = day === S.day; return `<div class="d${here ? ' now' : ''}${day < S.day ? ' past' : ''}${e ? ' ev' : ''}"><b>${k + 1}</b>${e ? evIcon(e) + `<span>${e.kind === 'fest' ? e.n : '낚시 대회'}</span>` : wanderHere(day) ? `<img alt="" src="${iconUrl(iconSprite('tmap'))}"><span>떠돌이 상인</span>` : ''}</div>`; }).join('');
  const L = [CONTEST_DAY, FEST_DAY].map(d => eventOn(calS * SEASON_DAYS + d - 1)), nx = nextEvent();
  panel('달력', `<div class="tabs">${SEASONS.map((n, i) => `<button type="button" data-t="${i}" aria-pressed="${i === calS}">${n}</button>`).join('')}</div><div class="ban9" style="background-image:url(${seasonUrl(calS)})"></div>${nx ? `<p>${whenTxt(nx.k)} <b>${nx.n}</b>. ${evHours(nx)}</p>` : ''}<div class="cal">${cells}</div><div class="list" style="margin-top:12px">${L.map(e => `<div class="item">${evIcon(e)}<div>${e.n}<small>${evHours(e)}<br>${e.kind === 'fest' ? `${e.game}: ${e.d}` : '게임 속 세 시간 동안 낚은 물고기 중 가장 큰 세 마리의 길이를 겨뤄요.'}</small></div></div>`).join('')}</div><p style="margin-top:10px">가진 축제 딱지 ${S.tok}장. 축제지기 나팔에게 가져가면 장식으로 바꿔 줘요.</p>`, { bind: b => on(b, '[data-t]', d => openCal(+d.t)) });
}

// ── 기차 ──
function openTrain() {
  const L = [['main', '시작 마을', '광장, 호수, 숲과 항구가 있는 대륙', 'main'], ['snow', '설산', '얼음낚시, 온천, 눈마루 산장', 'snow'], ['desert', '사막', '오아시스 장터와 해의 유적', 'desert']].filter(l => l[0] !== S.map);
  panel('어느 역으로 갈까요?', `<div class="list">${L.map(([k, n, d, s]) => `<div class="item go10"><i style="background-image:url(${goUrl(k)})"></i><div>${n}<small>${d}</small></div><button type="button" class="go" data-k="${k}">타기</button></div>`).join('')}</div><p style="margin-top:10px">기차는 언제 타도 무료예요.</p>`, { small: 1, bind: b => on(b, '[data-k]', d => { closePanel(); rideTrain(d.k); }) });
}

// ── 축제 ──
function openFest() {
  const e = today(); if (e?.kind !== 'fest') return panel('축제', '<p>오늘은 축제가 없어요. 달력에서 다음 축제를 확인해 보세요.</p>', { small: 1 }); const f = festDay(), on1 = festNow();
  panel(e.n, `<div class="item">${evIcon(e)}<div>${e.game}<small>${e.d}</small></div></div><p style="margin-top:10px">잘할수록 축제 딱지를 많이 받아요. 여러 번 해도 되고, 오늘 가장 좋은 기록으로 셈해요.${f.n ? ` 지금까지 최고 기록은 딱지 ${f.best}장이에요.` : ''}</p>${on1 ? '' : `<p>${S.t < FEST_OPEN ? '놀이는 오전 10시에 시작해요.' : '오늘 놀이는 끝났어요.'}</p>`}<div class="acts"><button type="button" class="go" id="play" ${on1 && !(e.s === 2 && f.n) ? '' : 'disabled'}>${e.s === 2 && f.n ? '오늘은 이미 냈어요' : '놀이 시작'}</button><button type="button" class="plain" id="tk">딱지 바꾸기</button></div>`, { small: 1, bind: () => { $('tk').onclick = openTok; $('play').onclick = () => [() => { closePanel(); startPetals(); }, playMelon, openJudge, playSnow][e.s](); } });
}
function openTok() { const L = Object.values(BUILD).filter(b => b.tok); panel('딱지 바꾸기', `<p>가진 딱지 <b>${S.tok}장</b>. 한 번 바꾼 장식은 짓기의 "축제" 칸에서 몇 개든 만들 수 있어요.</p><div class="grid">${L.map(b => `<button type="button" class="cell" data-b="${b.id}" ${S.own[b.id] || S.tok < b.tok ? 'disabled' : ''}><img alt="" src="${iconUrl(furnSprite(b.id))}">${b.n}<small>${S.own[b.id] ? '바꿨어요' : `딱지 ${b.tok}장`}</small></button>`).join('')}</div>`, { bind: b => on(b, '[data-b]', d => { const q = BUILD[d.b]; if (S.own[d.b] || S.tok < q.tok) return; S.tok -= q.tok; S.own[d.b] = 1; sfx('level'); toast(`이제 ${josa(q.n, '을', '를')} 만들 수 있어요!`); save(); openTok(); }) }); }
function openFestEnd(r) { panel('놀이 끝!', `<p class="big">${esc(r.n)}</p><p style="text-align:center">${r.add ? `축제 딱지 ${r.add}장을 받았어요!` : r.tok ? '오늘 최고 기록보다는 조금 모자랐어요.' : '이번엔 아쉬웠어요. 한 번 더 해볼까요?'}</p><div class="acts"><button type="button" class="go" id="again">다시 하기</button><button type="button" class="plain" id="ok">그만하기</button></div>`, { small: 1, bind: () => { if (r.add) P.joy = T + 1.4; $('again').onclick = openFest; $('ok').onclick = closePanel; } }); }

/** 창 안에서 도는 놀이. 창이 닫히면 저절로 멈춘다 */
function runGame(title, step) { let t0 = performance.now(); const f = now => { if (panelOpen !== title || !running) return; const dt = Math.min(.05, (now - t0) / 1000); t0 = now; if (step(dt) !== false) requestAnimationFrame(f); }; requestAnimationFrame(f); }
const melonSvg = k => `<svg viewBox="0 0 48 34" shape-rendering="crispEdges" aria-hidden="true">${k ? '<path fill="#2c6c3c" d="M2 16h18v14H8v-4H4v-4H2zM28 16h18v6h-2v4h-4v4H28z"/><path fill="#f8f0d0" d="M4 16h16v3H4zM28 16h16v3H28z"/><path fill="#e8485c" d="M4 12h14v5H6v-2H4zM30 12h14v3h-2v2H30z"/><path fill="#33243a" d="M8 13h2v2H8zM13 13h2v2h-2zM33 13h2v2h-2zM38 13h2v2h-2z"/>' : '<path fill="#33243a" d="M14 4h20v2h6v4h4v16h-4v4h-6v2H14v-2H8v-4H4V10h4V6h6z"/><path fill="#48a858" d="M14 6h20v2h6v4h2v12h-2v4h-6v2H14v-2H8v-4H6V12h2V8h6z"/><path fill="#246038" d="M12 8h4v5h-2v10h2v5h-4v-5h-2V13h2zM23 6h3v7h2v9h-2v8h-3v-8h-2v-9h2zM33 8h4v5h2v10h-2v5h-4v-5h2V13h-2z"/><path fill="#a0e090" d="M17 8h5v2h-5zM28 8h3v2h-3z"/>'}</svg>`;
function playMelon() {
  let n = 0, sum = 0, x = 0, v = .85, wait = 0; const t = '수박 깨기';
  panel(t, `<p id="mt" style="text-align:center">1번째 수박. 가운데에서 내리쳐요!</p><div class="melon" id="mm">${melonSvg(0)}</div><div class="bar4"><i></i><b id="mk"></b></div><div class="acts"><button type="button" class="go" id="hitb">내리치기</button></div>`, { small: 1, bind: () => { $('hitb').focus(); $('hitb').onclick = () => { if (wait > 0) return; const d = Math.abs(x - .5) * 2, s = d < .08 ? 10 : d < .2 ? 7 : d < .4 ? 4 : 1; sum += s; n++; wait = .95; sfx(s > 5 ? 'boom' : 'chop'); $('mm').innerHTML = melonSvg(1); $('mm').className = 'melon hit'; $('mt').textContent = s === 10 ? '정확해요! 쩍!' : s === 7 ? '좋아요!' : s === 4 ? '비껴 맞았어요.' : '아슬아슬했어요.'; }; } });
  let ph = 0; runGame(t, dt => { if (wait > 0) { wait -= dt; if (wait <= 0) { if (n >= 3) { hooks.open('festend', { n: `${sum}점`, tok: Math.round(sum * .67), add: festScore(Math.round(sum * .67)) }); return false; } v += .45; $('mm').innerHTML = melonSvg(0); $('mm').className = 'melon'; $('mt').textContent = `${n + 1}번째 수박. 점점 빨라져요!`; } return; } ph += dt * v; x = .5 - Math.cos(ph * 3.1416) * .5; $('mk').style.left = x * 100 + '%'; });
}
function playSnow() {
  const t = '눈사람 맞히기', up = Array(9).fill(0), who = Array(9).fill(0); let left = 25, n = 0, next = .5;
  panel(t, `<p id="mt" style="text-align:center">25초 · 0점</p><div class="snowy">${up.map((_, i) => `<button type="button" data-i="${i}" aria-label="${i + 1}번 자리"><img alt="" src="data:,"></button>`).join('')}</div><p style="margin-top:8px;text-align:center">눈사람은 1점, 황금 눈사람은 3점이에요. ${fine ? '숫자판 1~9로도 던질 수 있어요.' : ''}</p>`, { small: 1, bind: b => { on(b, '[data-i]', d => hit4(+d.i)); } });
  const im = [iconUrl(furnSprite('snowman')), iconUrl(goldMan())], btn = i => $('shade').querySelector(`[data-i="${i}"]`); function hit4(i) { if (up[i] <= 0) return; n += who[i] ? 3 : 1; up[i] = 0; btn(i).className = 'pow'; sfx(who[i] ? 'coin' : 'hit'); }
  const key = e => { const k = /^(?:Numpad|Digit)([1-9])$/.exec(e.code); if (k && panelOpen === t) hit4(e.code[0] === 'N' ? [6, 7, 8, 3, 4, 5, 0, 1, 2][k[1] - 1] : k[1] - 1); }; addEventListener('keydown', key);
  runGame(t, dt => { left -= dt; next -= dt; if (next <= 0) { next = .3 + left * .018 + Math.random() * .2; const f = [...up.keys()].filter(i => up[i] <= 0); if (f.length) { const i = pick(f); who[i] = Math.random() < .16 ? 1 : 0; up[i] = who[i] ? .75 : 1.15; const b = btn(i); b.firstChild.src = im[who[i]]; b.className = 'up'; } } up.forEach((v, i) => { if (v > 0 && (up[i] -= dt) <= 0) btn(i).className = ''; }); $('mt').textContent = `${Math.max(0, Math.ceil(left))}초 · ${n}점`; if (left <= 0) { removeEventListener('keydown', key); const tok = Math.min(20, Math.round(n * .7)); hooks.open('festend', { n: `${n}점`, tok, add: festScore(tok) }); return false; } });
}
const goldMan = () => spr('goldman', 44, 62, 22, 50, g => { g.x.drawImage(furnSprite('snowman').cv, 0, 0); g.x.globalCompositeOperation = 'source-atop'; g.x.globalAlpha = .55; g.x.fillStyle = '#ffc020'; g.x.fillRect(0, 0, 44, 62); });
function openJudge() { const f = festDay(); if (!festNow() || f.n) return openFest(); const ks = sorted(i => !['seed', 'mat'].includes(i.cat)).sort((a, b) => price(b) - price(a)); panel('무엇을 자랑할까요?', ks.length ? `<p>하나만 낼 수 있고, 낸 물건은 다 같이 나눠 먹거나 전시해요. 값지고 품질이 좋을수록, 정성 들인 요리일수록 점수가 높아요.</p><div class="grid">${ks.map(k => cell(k)).join('')}</div>` : empty('자랑할 만한 물건이 가방에 없어요.'), { bind: b => on(b, '[data-k]', d => { const r = judgeItem(d.k); if (r) showRank('수확물 자랑', [...r.L, [S.name, r.sc, 1]], '점', `${r.k}: ${r.rk}등! 축제 딱지 ${r.add}장을 받았어요.`, r.rk); }) }); }
function showRank(title, L, unit, say, rk) { L = L.map(l => [...l]).sort((a, b) => b[1] - a[1]); panel(title, `<div class="rank">${L.map(([n, s, me], i) => `<div class="${me ? 'me' : ''}" style="--i:${L.length - i}"><b>${i + 1}</b><span>${esc(n)}</span><em>${s}${unit}</em></div>`).join('')}</div><p style="margin-top:12px;text-align:center">${esc(say)}</p><div class="acts"><button type="button" class="go" id="ok">좋아요</button></div>`, { small: 1, bind: () => { if (rk <= 3) P.joy = T + 1.6; $('ok').onclick = closePanel; } }); }

// ── 낚시 대회 ──
function openContest() {
  const e = today(), c = S.cont?.day === S.day ? S.cont : null; if (e?.kind !== 'contest') return; const go = contNow() && !c;
  panel(e.n, `<p>${e.at}에서 게임 속 세 시간(약 2분 30초) 동안 낚아요. 가장 큰 물고기 <b>세 마리의 길이</b>를 더해 겨룹니다. 귀하고 품질이 좋은 물고기일수록 커요.</p><p>1등 1,500코인과 황금 낚시컵, 그리고 등수마다 축제 딱지를 드려요.</p>${c ? `<p>${c.on ? `지금 ${contSum(c)}cm, 남은 시간 ${Math.ceil(c.left)}분이에요.` : '오늘 대회는 마쳤어요.'}</p>` : go ? '' : `<p>${S.t < FEST_OPEN ? '접수는 오전 10시부터예요.' : '오늘 접수는 끝났어요.'}</p>`}<div class="acts"><button type="button" class="go" id="go" ${go ? '' : 'disabled'}>참가하기</button><button type="button" class="plain" id="tk">딱지 바꾸기</button></div>`, { small: 1, bind: () => { $('go').onclick = () => { closePanel(); startContest(); }; $('tk').onclick = openTok; } });
}
const openResult = c => { const [co, tk] = PRIZE[c.rank - 1]; showRank('대회 결과', [...rivals(1), [S.name, contSum(c), 1]], 'cm', c.got.length ? `${c.rank}등! 코인 ${co.toLocaleString()}과 축제 딱지 ${tk}장을 받았어요.${c.rank === 1 ? ' 황금 낚시컵도 놓을 수 있게 됐어요!' : ''}` : '이번엔 한 마리도 낚지 못했어요. 다음 계절에 다시 만나요!', c.got.length ? c.rank : 5); };

// ── 새 주민의 일 ──
function npcActs4(n, a) {
  const R = n.role, shop = (b, s) => { if (b) a(b, () => openShop('buy', n)); if (s) a(s, () => openShop('sell', n)); }; if (R === 'lodge') shop('산장 물건 사기', '물건 팔기'), a('부엌 쓰기', () => openCook()); if (R === 'iceart') shop(null, '광물 팔기'); if (R === 'bazaar') shop('장터 구경하기', '물건 팔기'); if (R === 'ruin') shop(null, '유물 팔기');
  if (R === 'host') { const e = today(); if (e?.kind === 'fest') a('축제 놀이', openFest); if (e?.kind === 'contest') a('낚시 대회', openContest); shop('먹거리 사기'); a('딱지 바꾸기', openTok); }
}
{ const old = shopStock; shopStock = n => { const mk = (t, L) => L.map(k => ({ t, k, p: ITEMS[k].buy, left: Infinity })), se = Object.values(ITEMS).filter(i => i.cat === 'spice').map(i => i.id); if (n.role === 'lodge') return [...mk('따뜻한 것', ['cocoa']), ...mk('산에서 쓰는 것', ['bait', 'coal']), ...mk('산 씨앗', ['seed_icelettuce'])]; if (n.role === 'bazaar') return [...mk('사막 씨앗', ['seed_dragonfruit']), ...mk('마실 것', ['minttea']), ...mk('향신료와 부엌 재료', se), ...mk('낚시', ['bait'])]; if (n.role === 'host') return [...mk('축제 먹거리', today()?.food ? [today().food] : [FESTS[season()].food]), ...mk('낚시', ['bait'])]; return old(n); }; }
{ const base = hooks.open, O = { cal: openCal, train: openTrain, fest: openFest, festend: openFestEnd, result: openResult, contest: openContest }; hooks.open = (k, a) => (O[k] ? O[k](a) : base(k, a)); }

// ── 화면 위의 행사 알림 ──
let evK = '';
function eventHud() {
  const e = today(), c = S.cont, b = $('event'); let h = ''; if (c?.on && c.day === S.day) h = `<b>${Math.floor(c.left / 60)}:${String(Math.floor(c.left % 60)).padStart(2, '0')}</b><span>${[0, 1, 2].map(i => (c.got[i] ? `${c.got[i][0]}cm` : '-')).join(' · ')}</span><em>${contSum(c)}cm, ${contRank(c, contProg(c))}등</em>`; else if (petal) h = `<b>${Math.ceil(petal.left)}초</b><em>꽃잎 ${petal.n}장</em>`;
  else if (e && S.map !== 'visit') { const end = e.kind === 'fest' ? FEST_CLOSE : 1080; if (S.t < end && !(e.kind === 'contest' && c?.day === S.day)) h = `<b>오늘</b><span>${e.n}</span><em>${S.t < FEST_OPEN ? '오전 10시부터' : e.kind === 'fest' ? '마을 광장' : e.at}</em>`; } if (h === evK) return; evK = h; b.innerHTML = h; b.hidden = !h;
}
/** 아침 창에 붙는 행사 소식 */
const eventNews = () => { const e = nextEvent(); return e && e.k < 3 ? `<p>${whenTxt(e.k)} <b>${e.n}</b>${josa(e.n, '이', '가').slice(e.n.length)} 열려요. ${evHours(e)}</p>` : ''; };
