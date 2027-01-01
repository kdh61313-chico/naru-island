'use strict';
// ───────── art3d/world.py에서 빚은 모델을 나무, 풀, 바위, 짐승, 괴물, 도구에 입힌다 ─────────
Object.assign(MODELS, MODELS2, MODELS3);
const m9 = (re, f) => M3.unshift([re, f]), SNOW9 = '#f6faff', BARK9 = { oak: '#9a6c48', blossom: '#8c5f52', birch: '#f0eae0', fruit: '#9a6c48' };
m9(/^t(oak|birch|blossom)(\d)(\d)/, (b, [, k, s, v]) => {
  const c = LEAF13[k][s], K = [1, .93, 1.07][v % 3]; b.in(0, 0, 0, 0, v * 2.1 + .3, 0, K);
  if (s == 3) b.model(k === 'birch' ? 'barebirch' : 'bareoak', { bark: BARK9[k], snow: SNOW9 }); else b.model(k === 'oak' ? 'oak' + v % 2 : k, { leaf: c, bark: BARK9[k], mark: '#6a5c68' }, 1, 0); b.out();
});
m9(/^tpine(\d)(\d)\|/, (b, [, s, v]) => { b.in(0, 0, 0, 0, v * 1.7); b.model(s == 3 ? 'pinesnow0' : 'pine' + v % 2, { leaf: LEAF13.pine[s], bark: '#84583e', snow: SNOW9 }); b.out(); });
m9(/^tpine4(\d)/, (b, [, v]) => { b.in(0, 0, 0, 0, v * 1.7); b.model('pinesnow0', { leaf: '#4c8a7c', bark: '#84583e', snow: SNOW9 }); b.out(); });
m9(/^tpalm(\d)(\d)/, (b, [, s, v]) => { b.in(0, 0, 0, 0, v * 2.3 + .8); b.model('palm', { bark: '#b8885e', leaf: '#62b85c', mid: '#8ccf70', nut: '#8c5c3c' }); b.out(); });
m9(/^toak_f([a-z]+?)(\d)(\d+)(\d)$/, (b, [, id, g, n, s]) => {
  if (g == 0) return 0; const [L0, fl] = TR8[id] || ['#5cac50', '#fff'], ever = ['tangerine', 'yuzu', 'avocado'].includes(id), c = s == 2 && !+n && !ever ? mix(L0, '#f0a038', .6) : L0, K = g == 1 ? .62 : .95; b.in(0, 0, 0, 0, .4, 0, K);
  if (s == 3 && !ever) { b.model('barefruit', { bark: BARK9.fruit, snow: SNOW9 }); b.out(); return; } b.model('fruit', { leaf: c, bark: BARK9.fruit });
  const it = ITEMS[id], P = [[0, 1.66, 0, .58], [.44, 1.38, .1, .43], [-.42, 1.42, .12, .45], [.06, 1.32, .42, .43], [-.06, 1.38, -.4, .45]], r = rngOf(7), put = (k, f) => { for (let i = 0; i < k; i++) { const [x, y, z, R] = P[i % 5], a = r() * 6.28, e = r() * 1.1 - .25, C = Math.cos(e); const q = [x + Math.cos(a) * C * R, y + Math.sin(e) * R, z + Math.sin(a) * C * R]; if (P.some(p => p[3] !== R && Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < p[3] * .96)) { continue; } f(...q, i); } };
  if (+n && it) { const w = id === 'cherry' ? .055 : .085; put(26, (x, y, z) => b.ball(x, y - .03, z, w, w * .96, w, it.c, 0, 11).ball(x, y + w * .85, z, .012, .03, .012, '#6c4c34', 0, 5)); } else if (s == 0 && fl) put(34, (x, y, z, i) => b.ball(x, y, z, .055, .05, .055, i % 3 ? fl : lite(fl, .4), 0, 8)); b.out();
});
m9(/^giant(\d)/, (b, [, s]) => { const c = s == 3 ? '#a8ccd8' : LEAF13.oak[s], C = { leaf: c, bark: '#94674c' }; b.in(0, 0, 0, 0, .5, 0, 2.55); b.model('oak0', C); b.out(); for (const [x, y, z, r, k] of [[1.5, 1.5, .6, 1, 1.35], [-1.5, 1.7, .4, 2, 1.3], [.1, 1.4, 1.7, 3, 1.25], [-.3, 1.6, -1.6, 4, 1.35]]) { b.in(x, y, z, 0, r, 0, k); b.model('oak1', { ...C, leaf: mix(c, lite(c, .2), r / 5) }); b.out(); } b.ball(.3, 1.15, .3, .17, .26, .17, '#5c3a2c', 0, 14); for (let i = 0; i < 8; i++) { const a = i * .8; b.ball(Math.cos(a) * 1.9, 3.4 - (i % 3) * .2, Math.sin(a) * 1.9, .07, .09, .07, '#ffe490', 1, 8); } });
m9(/^pbush(\d)(\d)/, (b, [, s, v]) => { const c = s == 3 ? '#a8c4b8' : ['#74c25a', '#54a850', '#e09048'][s] || '#8cb070'; b.in(0, 0, 0, 0, v * 1.9); b.model('bush' + v % 2, { leaf: c }); if (s < 2) for (let i = 0; i < 9; i++) { const a = i * 2.4, e = .25 + hash(i, v) * .8; b.ball(Math.cos(a) * Math.cos(e) * .38, .24 + Math.sin(e) * .36, Math.sin(a) * Math.cos(e) * .36, .042, .042, .042, ['#ff9cb8', '#fff4f0', '#e8505c'][v % 3], 0, 9); } else if (s == 3) for (const [x, y, z] of [[0, .56, 0], [.28, .4, .1], [-.26, .42, .08], [.04, .38, .28]]) b.ball(x, y, z, .16, .06, .16, SNOW9, 0, 14); b.out(); });
m9(/^fu_?hedge/, b => b.model('hedge', { leaf: '#62b558' }));
m9(/^ptuft(\d)(\d)/, (b, [, s, v]) => { b.in(0, 0, 0, 0, v * 1.3, 0, 1.05); b.model('tuft' + v % 3, { leaf: PC[s] || (s == 4 ? '#c8b070' : '#7ca894') }, 1, -1); b.out(); });
m9(/^pwild(\d)(\d)/, (b, [, s, v]) => { if (s > 2) { b.model('tuft' + v % 3, { leaf: PC[s] || PC[1] }, .9, -1); return; } const F = [['#ff9cc0', '#ffffff', '#ffd858'], ['#ff8060', '#b898f0', '#fff4d0'], ['#f0a040', '#e0705c', '#f8dc80']][s]; b.model('wild' + v % 3, { leaf: PC[s], p0: F[v % 3], p1: F[(+v + 1) % 3], p2: F[(+v + 2) % 3], gold: '#ffc83c' }, 1, -1); });
m9(/^t?rock(\d)(\d)/, (b, [, v, sn]) => { const c = ['#b4bac8', '#c8bcaa', '#a8b8ba'][v % 3]; b.model((sn == 1 ? 'rocksnow' : 'rock') + v % 3, { rock: c, moss: '#8cc468', snow: SNOW9 }); if (sn != 1) for (let i = 0; i < 2; i++) { b.in(Math.cos(i * 2.6 + +v) * .4, 0, Math.sin(i * 2.6 + +v) * .36, 0, i, 0, .55); b.model('tuft' + i, { leaf: '#82c05c' }); b.out(); } });
// 짐승과 일꾼
const A9 = { body: '#fff8ea', wing: '#f3dfbf', comb: '#ee5548', beak: '#f7a83c', eye: '#3a2430', glint: '#ffffff', dark: '#5c4650', pink: '#ffbcb8', horn: '#ecd4a4', gold: '#ffcf52', belly: '#fff2dc' };
const an9 = (o, k, c) => { const C = { ...A9, ...c }, H = BEAST[k].head; Object.assign(BEAST[k], { body: b => b.model(o, C), leg: b => b.model(o + 'leg', C), head: [H[0], H[1], H[2], b => b.model(o + 'head', C)] }); };
an9('chicken', 'chicken', {}); an9('duck', 'duck', { body: '#fffdf6', wing: '#ece6da' }); an9('cow', 'cow', { body: '#fffaf2', spot: '#6a5262' }); an9('sheep', 'sheep', { body: '#fffaf0', face: '#75606f' }); an9('squirrel', 'gather', { body: '#dc8f58', tail: '#c97a44', pink: '#ffc4b0', dark: '#6c3c40' });
const bot9 = w => b => { const C = { shell: w ? '#74c4e6' : '#ffc058', screen: '#3d3656', steel: '#a4acc2', rivet: '#f4f6fa', glass: '#c4ecfa', wood: '#d9a46c', light: '#ff7464' }; b.model('bot', { ...C, glow: '#b0f6ff' }); b.model(w ? 'bottank' : 'botbox', C); }; BEAST.bot.leg = b => b.model('botleg', { steel: '#8890a8' });
Beast = class extends Beast { constructor(k) { super(k); const m = this.body.children[0]; if (k === 'water' || k === 'carry') m.geometry = pg('bot9' + k, bot9(k === 'water')); } };
// 괴물
const E9 = { eye: '#33202e', glint: '#ffffff', dark: '#4a3450' };
Object.assign(MOB3, { drop: b => b.model('drop', { ...E9, body: '#8ce2d4', shine: '#f2fffb', blush: '#ffaebc', dark: '#3f7880' }, 1, .1), boar: b => b.model('boar', { ...E9, body: '#cf9a6e', moss: '#86a860', pink: '#f3b09a', tusk: '#fff8e8', hoof: '#94664a', leaf: '#8cd060' }), wisp: b => b.model('wisp', { ...E9, body: '#84c0ff', face: '#f2faff', dark: '#4860a0' }, 1, .7), golem: b => b.model('golem', { rock: '#b4b8c6', moss: '#8cc468', glow: '#ffe28a', pink: '#ffb0c6', gold: '#ffc83c' }), king: b => b.model('king', { ...E9, body: '#ab98f2', foam: '#d9ceff', face: '#efe9ff', blush: '#ffb0d0', gold: '#ffd45e', gem: '#ff7c98', cape: '#7c62c8' }, 1, .08) });
// 도구
const TC9 = { wood: '#c8925e', steel: '#b4c0d2', wrap: '#8a5638', red: '#ec6a58', gold: '#ffcf6a', gem: '#6cc8f0', can: '#68b8d4', canb: '#3f88a8', mesh: '#f4fbff', paper: '#f6e0ae', leaf: '#6cb858' };
for (const k of ['hoe', 'shovel', 'axe', 'pick', 'sickle', 'sword', 'can', 'build', 'rod', 'net', 'seed', 'sling']) TOOL3[k] = b => b.model(k, TC9);
/** 도구 그림도 같은 모델로 */
m9(/^tool(hoe|shovel|axe|pick|sickle|sword|can|build|net|sling)(\d?)$/, (b, [, k, L]) => { const s = { hoe: 1.55, shovel: 1.45, axe: 1.75, pick: 1.75, sickle: 2, sword: 1.6, can: 2.5, build: 2.2, net: 1.3, sling: 3.4 }[k], c = { hoe: .33, shovel: .42, axe: .28, pick: .28, sickle: .3, sword: .4, can: .1, build: .2, net: .48, sling: .1 }[k]; const side = { axe: 1, pick: 1, hoe: 1, sickle: 1, sword: 1, can: 1, build: 1 }[k]; b.in(0, 0, 0, 0, YA).in(0, 0, 0, 0, 0, k === 'can' ? 0 : k === 'sling' ? Math.PI : -2.35, s).in(0, c, 0, 0, side ? Math.PI / 2 : 0); b.model(k, L && SWC[L] ? { ...TC9, steel: SWC[L][0], ...(k === 'sling' ? { wood: SWC[L][0] } : {}) } : TC9); b.out().out().out(); });
// 가구와 마당 장식
const FA9 = { jangdok: 'jars', redlantern: 'lantern' }, FB9 = { r: ['#f2586a', '#ff92a0'], y: ['#ffc440', '#ffe488'], b: ['#5c8cea', '#a4c4ff'], p: ['#ff8cb8', '#ffc4d8'], w: ['#ffffff', '#ffe9ee'], v: ['#9a70e0', '#ccaef8'] };
m9(/^(?:fu_)?([a-z]+\d?)(?:\|(\d))?$/, (b, [, n, r]) => { const k = 'h_' + (FA9[n] || n); if (!MODELS[k]) return 0; b.in(0, 0, 0, 0, r == 1 ? 0 : Math.PI / 2); b.model(k); b.out(); });
m9(/^flowers_([a-z])$/, (b, [, c]) => { const [A, B] = FB9[c] || FB9.p; b.model('h_flowers', { a: A, b: B }); });
