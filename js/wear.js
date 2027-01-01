'use strict';
// ───────── 1.7 옷장, 무늬 그리기, 그림판 ─────────
HATS.push(...HATS7);
const face7 = (l, back, f = 0) => manUrl(l, !!back, f);
const swN = { hc: '머리 색', sc: '피부색', shirt: '윗옷 색', pants: '아래옷 색' };
const sw7 = (k, L, v) => `<div class="opts dots">${L.map((c, i) => `<button type="button" data-l="${k}" data-v="${c}" aria-label="${swN[k]} ${i + 1}" aria-pressed="${v === c}" style="--c9:${c};background-color:${c}"></button>`).join('')}</div>`;
/** 고르는 것마다 그 모습을 한 내 얼굴을 보여 준다 */
const lk = (l, k, L, body) => `<div class="looks${body ? ' body7' : ''}">${L.map(([v, n]) => `<button type="button" data-l="${k}" data-v="${v}" aria-pressed="${String(l[k] ?? '') === String(v)}"><i><img alt="" src="${face7({ ...l, [k]: k === 'hair' ? +v : v })}"></i><span>${n}</span></button>`).join('')}</div>`;
let lkHair = l => `<h3>머리 모양</h3>${lk(l, 'hair', HAIRS.map((n, i) => [i, n]))}<h3>머리 색</h3>${sw7('hc', HAIRC, l.hc)}<h3>피부</h3>${sw7('sc', SKIN, l.sc)}`;
const lkWear = l => `<h3>윗옷</h3>${lk(l, 'top', TOPS, 1)}<h3>윗옷 색</h3>${sw7('shirt', SHIRT, l.shirt)}<h3>아래옷</h3>${['over', 'dress', 'hanbok'].includes(l.top) ? '<p>지금 입은 윗옷은 아래옷까지 한 벌이에요.</p>' : lk(l, 'bot', BOTS, 1)}<h3>아래옷 색</h3>${sw7('pants', PANTS, l.pants)}`;
const lkHat = l => `<h3>모자</h3>${lk(l, 'hat', HATS)}<h3>소품</h3>${lk(l, 'acc', ACCS, 1)}`;
const lookForm = l => lkHair(l) + lkWear(l) + lkHat(l);
const lookBind = (b, l, again) => on(b, '[data-l]', d => { l[d.l] = d.l === 'hair' ? +d.v : d.v; sfx('pick'); again(); });

// ── 점찍기 판: 옷 무늬와 그림이 함께 쓴다 ──
let penC = '4', penT = 'pen';
/** q: {w, h, get():string, set(s), bg(x,y):빈 칸 색, clear:빈 칸 글자(없으면 비울 수 없음)} */
function pixPad(box, q) {
  box.innerHTML = `<div class="pad7"><canvas aria-label="그림판" width="${q.w * 24}" height="${q.h * 24}"></canvas><div class="pal7">${[...PAL7.keys()].map(i => { const k = i.toString(16); return `<button type="button" data-c="${k}" aria-label="물감 ${i + 1}" style="background-color:${PAL7[i]}"></button>`; }).join('')}</div><div class="opts">${[['pen', '그리기'], ['fill', '채우기'], ...(q.clear ? [['rub', '지우기']] : [])].map(([k, n]) => `<button type="button" class="plain" data-tool="${k}">${n}</button>`).join('')}<button type="button" class="plain" data-do="flip">좌우 뒤집기</button><button type="button" class="plain" data-do="undo">되돌리기</button></div></div>`;
  const c = box.querySelector('canvas'), g = c.getContext('2d'), log = []; let down = false, last = -1;
  const show = () => { const s = q.get(); for (let i = 0; i < q.w * q.h; i++) { const x = i % q.w, y = i / q.w | 0; g.fillStyle = s[i] === '.' ? q.bg(x, y) : PAL7[parseInt(s[i], 16)]; g.fillRect(x * 24, y * 24, 24, 24); } g.fillStyle = '#2c1f3d22'; for (let x = 1; x < q.w; x++) g.fillRect(x * 24 - .5, 0, 1, c.height); for (let y = 1; y < q.h; y++) g.fillRect(0, y * 24 - .5, c.width, 1); box.querySelectorAll('[data-c]').forEach(e => e.setAttribute('aria-pressed', e.dataset.c === penC && penT !== 'rub')); box.querySelectorAll('[data-tool]').forEach(e => e.setAttribute('aria-pressed', e.dataset.tool === penT)); };
  const put = s => { q.set(s); show(); }, keep = () => { log.push(q.get()); if (log.length > 40) log.shift(); };
  const paint = e => { const r = c.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * q.w), y = Math.floor((e.clientY - r.top) / r.height * q.h); if (x < 0 || y < 0 || x >= q.w || y >= q.h) { last = -1; return; } const s = [...q.get()], i = y * q.w + x, ink = penT === 'rub' && q.clear ? q.clear : penC;
    if (penT === 'fill') { const from = s[i]; if (from !== ink) { const Q = [i]; while (Q.length) { const k = Q.pop(); if (s[k] !== from) continue; s[k] = ink; const a = k % q.w; if (a) Q.push(k - 1); if (a < q.w - 1) Q.push(k + 1); if (k >= q.w) Q.push(k - q.w); if (k + q.w < s.length) Q.push(k + q.w); } } down = false; }
    else { const a = last < 0 ? x : last % q.w, b = last < 0 ? y : last / q.w | 0, n = Math.max(Math.abs(x - a), Math.abs(y - b), 1); for (let k = 0; k <= n; k++) s[Math.round(b + (y - b) * k / n) * q.w + Math.round(a + (x - a) * k / n)] = ink; last = i; } put(s.join('')); };
  c.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); try { c.setPointerCapture(e.pointerId); } catch (x) { /* 가짜 손가락 */ } keep(); down = true; last = -1; paint(e); }; c.onpointermove = e => { if (down) paint(e); }; c.onpointerup = c.onpointercancel = () => { if (down || penT === 'fill') sfx('pick'); down = false; q.done?.(); };
  on(box, '[data-c]', d => { penC = d.c; if (penT === 'rub') penT = 'pen'; show(); }); on(box, '[data-tool]', d => { penT = d.tool; show(); }); on(box, '[data-do]', d => { if (d.do === 'undo') { if (log.length) put(log.pop()); } else { keep(); const s = q.get(); put(Array.from({ length: q.h }, (_, y) => [...s.slice(y * q.w, (y + 1) * q.w)].reverse().join('')).join('')); } q.done?.(); }); if (!q.clear && penT === 'rub') penT = 'pen'; show(); return show;
}

// ── 옷장 ──
let wTab = 'face', wBack = 0, wWalk = 0; const WT = [['face', '얼굴과 머리'], ['shirt', '옷'], ['brush', '무늬'], ['hat', '모자와 소품'], ['closet', '내 옷장']], NOPAT = '.'.repeat(120);
function openDress(t) {
  if (typeof t === 'string') wTab = t; const l = S.look, F = { face: lkHair, shirt: lkWear, hat: lkHat }[wTab];
  const body = F ? F(l) : wTab === 'brush' ? `<div class="opts seg"><button type="button" class="plain" data-side="0" aria-pressed="${!wBack}">앞면</button><button type="button" class="plain" data-side="1" aria-pressed="${!!wBack}">뒷면</button><button type="button" class="plain" id="nopat">무늬 지우기</button><button type="button" id="keep">무늬 보관</button></div><div id="pad"></div><h3>무늬 골라 입기</h3><div class="looks body7">${[...PATS, ...S.pats].map(([n, p], i) => `<button type="button" data-p="${i}" aria-pressed="${l.pat === p}"><i><img alt="" src="${face7({ ...l, pat: p })}"></i><span>${esc(n)}</span></button>`).join('')}</div>`
    : `<p>마음에 드는 차림을 걸어 두고 한 번에 갈아입어요.</p><div class="looks body7">${S.fits.map((f, i) => `<div class="fit"><button type="button" data-fit="${i}"><i><img alt="" src="${face7(f)}"></i><span>입기</span></button><button type="button" class="plain" data-del="${i}" aria-label="옷걸이 ${i + 1} 비우기">치우기</button></div>`).join('')}${S.fits.length < 8 ? `<button type="button" id="hang"><i>${ui7('closet')}</i><span>지금 차림 걸기</span></button>` : ''}</div>${S.pats.length ? `<h3>보관한 무늬</h3><div class="opts">${S.pats.map(([n], i) => `<button type="button" class="plain" data-rm="${i}">${esc(n)} 버리기</button>`).join('')}</div>` : ''}`;
  panel('옷장', `<div class="wear"><div class="stage7"><div class="view"><img id="me7" alt="내 모습" src="${face7(l, wBack)}"></div><button type="button" class="plain" id="turn">돌아보기</button><button type="button" class="plain" id="rand">아무거나 입기</button></div><div class="col7"><div class="tabs ic">${WT.map(([k, n]) => `<button type="button" data-t="${k}" aria-pressed="${k === wTab}">${ui7(k)}<span>${n}</span></button>`).join('')}</div><div class="roll7">${body}</div></div></div>`, { cls: 'wide wear7', bind: b => {
    const seen = () => { $('me7').src = face7(S.look, wBack); }; on(b, '[data-t]', d => { wTab = d.t; const r = b.querySelector('.roll7'); r.scrollTop = 0; wBack = 0; openDress(); }); lookBind(b, l, openDress); $('turn').onclick = () => { wBack ^= 1; wTab === 'brush' ? openDress() : seen(); };
    $('rand').onclick = () => { Object.assign(l, { shirt: pick(SHIRT), pants: pick(PANTS), top: pick(TOPS)[0], bot: pick(BOTS)[0], hat: pick(HATS)[0], acc: pick(ACCS)[0], pat: Math.random() < .5 ? '' : pick(PATS)[1] }); sfx('pick'); openDress(); };
    if (wTab === 'brush') { const at = () => (PAT_RE.test(l.pat || '') ? l.pat : NOPAT); pixPad($('pad'), { w: 10, h: 6, clear: '.', bg: (x, y) => ((x + y) % 2 ? l.shirt : mix(l.shirt, '#ffffff', .07)), get: () => at().slice(wBack * 60, wBack * 60 + 60), set: s => { const p = at(); l.pat = wBack ? p.slice(0, 60) + s : s + p.slice(60); if (l.pat === NOPAT) l.pat = ''; seen(); } });
      on(b, '[data-side]', d => { wBack = +d.side; openDress(); }); $('nopat').onclick = () => { l.pat = ''; openDress(); }; on(b, '[data-p]', d => { l.pat = [...PATS, ...S.pats][d.p][1]; sfx('pick'); openDress(); }); $('keep').onclick = () => { if (!l.pat) return toast('먼저 무늬를 그려 주세요.'); if ([...PATS, ...S.pats].some(p => p[1] === l.pat)) return toast('이미 보관된 무늬예요.'); if (S.pats.length >= 12) return toast('무늬는 12개까지 보관할 수 있어요.'); S.pats.push([`내 무늬 ${S.pats.length + 1}`, l.pat]); S.stat.drew = (S.stat.drew || 0) + 1; toast('무늬를 보관했어요.'); openDress(); }; }
    on(b, '[data-fit]', d => { S.look = { ...S.fits[d.fit], sp: S.look.sp || '' }; sfx('level'); openDress(); }); on(b, '[data-del]', d => { S.fits.splice(d.del, 1); openDress(); }); on(b, '[data-rm]', d => { S.pats.splice(d.rm, 1); openDress(); }); if ($('hang')) $('hang').onclick = () => { S.fits.push({ ...l }); toast('옷걸이에 걸어 두었어요.'); openDress(); };
  } });
}

// ── 그림판: 액자, 깃발, 양탄자에 건다 ──
let artO = null, artD = null, artI = -1;
const artAll = () => [...ART0, ...S.arts];
function openArt(o) {
  artO = o || null; const L = artAll(), cur0 = okArt(artO?.art); panel('내 그림', `<p>${artO ? '걸고 싶은 그림을 고르세요. 새로 그릴 수도 있어요.' : '그린 그림은 짓기의 "그림" 칸에 있는 액자, 깃발, 양탄자에 걸 수 있어요.'}</p><div class="grid">${L.map(([n, d], i) => `<button type="button" class="cell art7" data-a="${i}" aria-pressed="${!!artO && d === cur0}"><img alt="" src="${iconUrl(artSprite(d))}">${esc(n)}</button>`).join('')}</div><div class="acts"><button type="button" class="go" id="neu" ${S.arts.length >= 24 ? 'disabled' : ''}>새 그림 그리기</button></div>`, { bind: b => { on(b, '[data-a]', (d, e) => { if (artO) { artO.art = L[d.a][1]; sfx('build'); closePanel(); } else if (+d.a >= ART0.length) { artI = d.a - ART0.length; artD = L[d.a][1]; openPaint(); } else { artI = -1; artD = L[d.a][1]; openPaint(); } }); $('neu').onclick = () => { artI = -1; artD = '1'.repeat(256); openPaint(); }; } });
}
function openPaint() {
  const mine = artI >= 0; panel('그림 그리기', `<div class="paint7"><div id="pad"></div><div><label for="an">그림 이름</label><input type="text" id="an" maxlength="10" value="${esc(mine ? S.arts[artI][0] : '')}" placeholder="내 그림 ${S.arts.length + 1}"><h3>걸었을 때</h3><div class="prev7"><img alt="" id="p0"><img alt="" id="p1"><img alt="" id="p2"></div><div class="acts"><button type="button" class="go" id="ok">다 그렸어요</button>${mine ? '<button type="button" class="plain" id="rm">버리기</button>' : ''}<button type="button" class="plain" id="back">그만두기</button></div></div></div>`, { bind: () => {
    const prev = () => { $('p0').src = iconUrl(artFurn('artframe', artD)); $('p1').src = iconUrl(artFurn('artflag', artD)); $('p2').src = iconUrl(artFurn('artrug', artD)); }; pixPad($('pad'), { w: 16, h: 16, bg: () => '#fff', get: () => artD, set: s => { artD = s; }, done: prev }); prev();
    $('ok').onclick = () => { const n = $('an').value.trim().slice(0, 10) || (mine ? S.arts[artI][0] : `내 그림 ${S.arts.length + 1}`); if (mine) S.arts[artI] = [n, artD]; else { S.arts.push([n, artD]); S.stat.drew = (S.stat.drew || 0) + 1; } sfx('level'); if (artO) { artO.art = artD; closePanel(); toast(`"${n}" 그림을 걸었어요.`); } else openArt(); }; if ($('rm')) $('rm').onclick = () => { S.arts.splice(artI, 1); openArt(artO); }; $('back').onclick = () => openArt(artO); } });
}
{ const old = actionAt; actionAt = (x, y) => { const o = S.map === 'isle' && !routing ? cur().at(x, y) : null; return o?.t === 'b' && ARTB[o.id] ? { label: '그림 고르기', x, y, w: o.id === 'artrug' ? .3 : -.3, fn: () => openArt(o) } : old(x, y); }; }
GOALS.push({ id: 'draw', n: '옷 무늬나 그림 직접 그려 보기', ok: () => S.stat.drew > 0 });
Object.assign(OPEN5, { dress: t => openDress(t), art: () => openArt() });
{ const old = drawObj; drawObj = (m, o, x, y, i, sx, sy, key, s, ins, lights, night) => {
  if (o.t !== 'b' || !ARTB[o.id]) return old(m, o, x, y, i, sx, sy, key, s, ins, lights, night); if (m.roof(x, y) && !inside.has(m.i(x, y))) return;
  const q = artFurn(o.id, o.art); if (o.id === 'artrug') return push(x + y + .06, q, sx, sy); push(key - .3, shadow(o.id === 'artflag' ? 5 : 9, 3), sx, sy + 1); push(key, q, sx, sy, false, null, o.id === 'artflag' && !calm ? { sh: Math.sin(T * 2.4 + x) * .03 } : null);
}; }

