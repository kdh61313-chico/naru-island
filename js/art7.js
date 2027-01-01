'use strict';
// ───────── 1.7 그림: 사람(머리, 옷, 모자), 내가 그린 그림, 메뉴 그림 ─────────
HAIRS.push('곱슬머리', '양갈래', '말총머리', '더벅머리');
const lookKey = k => `h${k.hair}${k.hc}${k.sc}${k.shirt}${k.pants}${k.hat || ''}.${k.top || ''}.${k.bot || ''}.${k.acc || ''}.${k.pat || ''}`;
/** 오른쪽을 보는 모습. 왼쪽은 뒤집어 쓴다. f: 0~3 걷기, 4 앉기, 5 눈 감기, 6 만세 */
function personSprite(k, back, f) {
  return spr(`${lookKey(k)}|${back ? 1 : 0}|${f}`, 26, 34, 13, 31, g => {
    const step = [0, 1, 0, -1][f] || 0, sit = f === 4, y = (f === 1 || f === 3 ? -1 : 0) + (sit ? 4 : 0), H = k.hc, h2 = dark(H, .22), hl = lite(H, .25), S0 = k.shirt, S1 = dark(S0, .18), P0 = k.pants, P1 = dark(P0, .15), top = k.top || '', bot = top === 'over' ? '' : k.bot || '', acc = k.acc || '', hair = k.hair | 0, shoe = '#5b3a3a';
    const gown = top === 'dress' || top === 'hanbok', skirt = gown || bot === 'skirt', sc = top === 'dress' ? S0 : P0, leg = skirt || bot === 'short' ? k.sc : P0, leg2 = dark(leg, .15);
    if (acc === 'pack' && !back) g.r(4, 18 + y, 5, 8, '#8f5a35').r(4, 18 + y, 5, 2, '#b87848'); if (acc === 'cape' && !back) g.poly([[8, 18 + y], [4, 28 + Math.min(y, 1)], [12, 28 + Math.min(y, 1)], [12, 18 + y]], '#a8304c');
    // 다리
    if (sit) { g.r(9, 27, 4, 3, skirt ? sc : P0).r(14, 27, 4, 3, skirt ? sc : P0).r(12, 29, 2, 2, shoe).r(17, 29, 2, 2, shoe); }
    else { const a = Math.max(0, step), b = Math.max(0, -step), w = bot === 'wide' ? 4 : 3; g.r(9 - (w - 3), 26 + y, w, 4 - a - y, leg).r(14, 26 + y, w, 4 - b - y, leg2); if (bot === 'short') g.r(9, 26 + y, 3, 2, P0).r(14, 26 + y, 3, 2, P1); g.r(9, 29 - a, 3 + (back ? 0 : 1), 2, shoe).r(14, 29 - b, 3 + (back ? 0 : 1), 2, shoe); }
    // 얼굴 뒤로 가는 머리
    if (!back) { if (hair === 2) g.r(7, 13 + y, 12, 8, h2); if (hair === 6) g.poly([[7, 7 + y], [2, 10 + y], [2, 18 + y], [5, 20 + y], [7, 14 + y]], h2).poly([[7, 7 + y], [3, 10 + y], [3, 16 + y], [7, 12 + y]], H).r(6, 7 + y, 2, 2, '#e8584c'); }
    if (hair === 3) g.e(13, 3 + y, 3.5, 3, H).p(12, 2 + y, hl); if (hair === 5) for (const [x, d] of [[3, 0], [20, 1]]) g.r(x, 11 + y, 3, 8, d ? h2 : H).r(x + 1, 19 + y, 1, 2, h2).r(x + (d ? 0 : 1), 10 + y, 2, 2, '#ffcf4d');
    // 몸통
    g.r(8, 19 + y, 10, 7, S0).r(15, 19 + y, 3, 7, S1); if (!skirt) g.r(8, 25 + y, 10, 2, P0).r(15, 25 + y, 3, 2, P1);
    if (k.pat && PAT_RE.test(k.pat)) for (let b = 0; b < 6; b++) for (let a = 0; a < 10; a++) { const q = k.pat[(back ? 60 : 0) + b * 10 + a]; if (q !== '.') { const c = PAL7[parseInt(q, 16)]; g.p(8 + a, 19 + b + y, a > 6 ? dark(c, .14) : c); } }
    if (top === 'over') { g.r(9, 22 + y, 8, 4, P0).r(15, 22 + y, 2, 4, P1).r(9, 19 + y, 2, 3, P0).r(15, 19 + y, 2, 3, P1); if (!back) g.p(9, 22 + y, '#ffd45e').p(16, 22 + y, '#ffd45e').r(11, 23 + y, 4, 2, P1); }
    if (skirt && !sit) { const t = gown ? (top === 'hanbok' ? 22 : 24) : 25, h = top === 'hanbok' ? 29 : gown ? 28 : 28, w = top === 'hanbok' ? 3 : 2, c2 = dark(sc, .17); g.poly([[8, t + y], [18, t + y], [18 + w, h + y], [8 - w, h + y]], sc).poly([[15, t + y], [18, t + y], [18 + w, h + y], [15, h + y]], c2).r(8 - w + 1, h - 1 + y, 10 + w * 2 - 2, 1, lite(sc, .22)); for (const x of [10, 13]) g.l(x, t + 1 + y, x - (x < 12 ? 1 : 0), h - 2 + y, c2); }
    if (top === 'hanbok') { g.r(8, 21 + y, 10, 1, lite(S0, .5)); if (!back) g.l(11, 19 + y, 13, 21 + y, '#fff').l(15, 19 + y, 13, 21 + y, '#fff').r(14, 21 + y, 1, 5, '#e0402f').r(13, 21 + y, 3, 1, '#e0402f'); }
    if (top === 'hood') { g.r(7, 18 + y, 12, 2, dark(S0, .1)); if (!back) g.r(10, 23 + y, 6, 2, S1).r(11, 20 + y, 1, 2, '#fff').r(15, 20 + y, 1, 2, '#fff'); else g.e(13, 20 + y, 4.4, 2.6, S1); }
    if (top === 'coat') { g.r(7, 19 + y, 12, 9, S0).r(15, 19 + y, 4, 9, S1); if (!back) g.r(12, 19 + y, 3, 8, '#f6efe0').r(11, 19 + y, 1, 3, lite(S0, .3)).r(15, 19 + y, 1, 3, lite(S0, .3)).p(10, 23 + y, '#ffd45e').p(10, 25 + y, '#ffd45e'); else g.r(13, 23 + y, 1, 5, dark(S0, .3)); }
    if (top === 'vest') { const c = dark(S0, .45); g.r(8, 19 + y, back ? 10 : 3, 6, c); if (!back) g.r(15, 19 + y, 3, 6, dark(c, .15)).p(10, 21 + y, '#ffd45e').p(10, 23 + y, '#ffd45e'); }
    if (!back && (top === '' || top === 'tee' || top === 'dress') && !k.pat) g.r(12, 19 + y, 3, 1, lite(S0, .5));
    // 팔
    const bare = top === 'tee' || top === 'dress' || top === 'over'; const arm = (x, yy, c) => { g.r(x, yy, 2, 4, c).r(x, yy + 4, 2, 2, k.sc); if (bare) g.r(x, yy + 2, 2, 2, k.sc); };
    if (f === 6) g.r(5, 14, 2, 6, S0).r(4, 11, 2, 3, k.sc).r(19, 14, 2, 6, S1).r(20, 11, 2, 3, k.sc); else { arm(top === 'coat' ? 5 : 6, 20 + y + step, S0); arm(top === 'coat' ? 19 : 18, 20 + y - step, S1); }
    if (acc === 'pack') { if (back) g.r(8, 18 + y, 10, 8, '#a86840').r(8, 18 + y, 10, 3, '#c98850').r(11, 22 + y, 4, 3, '#8f5a35').r(12, 20 + y, 2, 2, '#ffd45e'); else g.r(9, 19 + y, 1, 5, '#8f5a35').r(16, 19 + y, 1, 5, '#8f5a35'); }
    if (acc === 'cape') { if (back) g.poly([[8, 18 + y], [18, 18 + y], [21, 28 + Math.min(y, 1)], [5, 28 + Math.min(y, 1)]], '#c83c58').poly([[14, 18 + y], [18, 18 + y], [21, 28 + Math.min(y, 1)], [16, 28 + Math.min(y, 1)]], '#a8304c'); else g.r(8, 18 + y, 10, 2, '#c83c58').r(12, 19 + y, 2, 2, '#ffd45e'); }
    // 머리
    g.e(13, 12 + y, 7.4, 7, k.sc);
    if (back) {
      g.e(13, 11.5 + y, 7.6, 7.2, H).e(11, 8 + y, 4, 2.6, hl); if (hair === 1) g.r(6, 13 + y, 14, 6, H).r(6, 18 + y, 14, 1, h2); if (hair === 2) g.r(6, 12 + y, 14, 12, H).r(6, 22 + y, 14, 2, h2); if (hair === 0 || hair === 7) g.r(9, 17 + y, 8, 1, k.sc);
      if (hair === 4) for (const [a, b] of [[7, 9], [6, 14], [9, 17], [13, 18], [17, 17], [20, 14], [19, 9], [13, 6]]) g.e(a, b + y, 2.8, 2.6, (a + b) % 2 ? H : h2); if (hair === 6) g.r(11, 8 + y, 4, 3, '#e8584c').poly([[10, 11 + y], [16, 11 + y], [15, 23 + y], [13, 25 + y], [11, 23 + y]], h2).r(11, 11 + y, 2, 10, H); if (hair === 5) g.r(13, 6 + y, 1, 11, h2);
    } else {
      for (let yy = 4; yy < 12; yy++) for (let x = 5; x < 21; x++) if (((x + .5 - 13) / 7.6) ** 2 + ((yy + .5 - 11.5) / 7.4) ** 2 < 1 && (yy < 9 || x < 8 && yy < 13 || x > 18 && yy < 11)) g.p(x, yy + y, yy < 7 && x < 13 && x > 8 ? hl : H);
      g.r(8, 8 + y, 4, 2, H).r(15, 8 + y, 3, 1, H); const long = hair === 1 || hair === 2; if (hair && hair !== 7) g.r(5, 9 + y, 3, long ? 9 : 4, H).r(5, 9 + y, 1, long ? 9 : 4, h2); if (long) g.r(19, 10 + y, 2, 7, h2);
      if (hair === 4) for (const [a, b] of [[6, 9], [5, 13], [6, 16], [9, 5], [13, 4], [17, 5], [20, 9], [21, 13]]) g.e(a, b + y, 2.6, 2.4, (a + b) % 2 ? H : h2).p(a - 1, b - 1 + y, hl); if (hair === 7) g.poly([[6, 8 + y], [5, 3 + y], [9, 5 + y], [11, 1 + y], [14, 4 + y], [18, 2 + y], [18, 5 + y], [21, 7 + y], [19, 9 + y]], H).r(9, 8 + y, 2, 3, H).r(13, 8 + y, 2, 2, H).r(17, 8 + y, 2, 2, h2);
      if (f === 5) g.r(12, 14, 2, 1, INK).r(17, 14, 2, 1, INK); else if (f === 6) g.p(11, 13, INK).p(12, 12, INK).p(13, 13, INK).p(16, 13, INK).p(17, 12, INK).p(18, 13, INK).r(14, 16, 3, 2, '#b8404a'); else g.r(12, 12 + y, 2, 3, INK).r(17, 12 + y, 2, 3, INK).p(12, 12 + y, '#ffffff').p(17, 12 + y, '#ffffff');
      g.r(10, 15 + y, 2, 1, mix(k.sc, '#ef5f6a', .5)).p(19, 15 + y, mix(k.sc, '#ef5f6a', .5)); if (f !== 6) g.r(15, 16 + y, 1, 1, dark(k.sc, .45));
      if (acc === 'glass') g.r(11, 11 + y, 4, 1, '#3a4a7a').r(11, 15 + y, 4, 1, '#3a4a7a').r(10, 12 + y, 1, 3, '#3a4a7a').r(15, 12 + y, 1, 3, '#3a4a7a').r(16, 11 + y, 4, 1, '#3a4a7a').r(16, 15 + y, 4, 1, '#3a4a7a').r(20, 12 + y, 1, 3, '#3a4a7a'); if (acc === 'sun') g.r(10, 11 + y, 5, 4, '#1d1430').r(16, 11 + y, 4, 4, '#1d1430').r(15, 12 + y, 1, 1, '#1d1430').r(11, 12 + y, 2, 1, '#8a7ac0').r(17, 12 + y, 2, 1, '#8a7ac0').r(6, 12 + y, 4, 1, '#1d1430');
      if (acc === 'pin') g.e(7.5, 8.5 + y, 2.4, 2.2, '#ff8fbe').p(7, 8 + y, '#fff0a8');
    }
    if (acc === 'scarf') { g.r(7, 18 + y, 12, 3, '#e0402f').r(7, 20 + y, 12, 1, '#b03020'); for (const x of [9, 13, 17]) g.r(x, 18 + y, 1, 2, '#fff0d8'); g.r(back ? 9 : 15, 20 + y, 3, 5, '#e0402f').r(back ? 9 : 15, 24 + y, 3, 1, '#fff0d8'); }
    hat7(g, k.hat, back, y); g.out();
  });
}
function hat7(g, hat, back, y) {
  if (hat === 'straw') g.e(13, 8 + y, 11, 3, '#e8c05a').e(13, 5 + y, 6, 4, '#f2d27a').r(7, 7 + y, 12, 1, '#e0604a');
  if (hat === 'band') g.r(6, 7 + y, 14, 2, '#f2f0e8').r(6, 8 + y, 14, 1, '#c9c4d8');
  if (hat === 'chef') g.r(8, 3 + y, 10, 5, '#ffffff').e(13, 3 + y, 6.5, 3.4, '#ffffff').r(8, 7 + y, 10, 1, '#d3dcec');
  if (hat === 'fur') { g.e(13, 6 + y, 8, 5, '#b85048').e(12, 4.5 + y, 5, 2.4, '#d87060').r(5, 7 + y, 16, 4, '#f4ecdc').r(5, 10 + y, 16, 1, '#d0c0a8').e(13, 1.5 + y, 2.4, 2, '#f4ecdc'); if (!back) g.r(4, 10 + y, 3, 6, '#f4ecdc').r(19, 10 + y, 3, 6, '#dccdb4'); }
  if (hat === 'wrap') { g.e(13, 6 + y, 8.4, 5.4, '#f8f0dc').r(5, 7 + y, 16, 3, '#e4d4b0').l(6, 8 + y, 18, 4 + y, '#d0bc90').l(8, 9 + y, 20, 6 + y, '#d0bc90'); if (back) g.r(9, 10 + y, 8, 9, '#f0e4c8'); else g.e(13, 7 + y, 1.6, 1.6, '#3fa39a').r(4, 10 + y, 2, 9, '#e4d4b0'); }
  if (hat === 'flower') crown4(g, 7, 13, 6.4 + y, ['#ff80a8', '#fff4d8', '#ffd24a', '#78c860']);
  if (hat === 'cap') { g.e(13, 6 + y, 7.8, 5, '#3f86d8').e(11, 4.5 + y, 4, 2, '#78b4f0').r(5, 7 + y, 16, 2, '#2c64ac'); if (!back) g.r(14, 8 + y, 10, 2, '#2c64ac').r(12, 4 + y, 3, 3, '#fff'); else g.r(11, 8 + y, 4, 1, '#3f86d8'); }
  if (hat === 'beret') g.e(11.5, 5.5 + y, 9, 4, '#b83c58').e(10, 4.4 + y, 5, 1.8, '#dc6880').r(11, 1 + y, 2, 2, '#8c2440').r(6, 8 + y, 14, 1, '#8c2440');
  if (hat === 'cat') for (const [a, b, c] of [[6, 9, 5], [20, 17, 21]]) g.poly([[c, 1 + y], [a < 13 ? 11 : 15, 5 + y], [a, 9 + y]], '#4a3a55').poly([[c + (a < 13 ? 1 : -1), 3 + y], [a < 13 ? 9 : 17, 5.5 + y], [a < 13 ? 7 : 19, 7 + y]], '#ff9cb8');
  if (hat === 'ribbon') g.poly([[13, 4 + y], [6, 0 + y], [6, 8 + y]], '#ff6b8a').poly([[13, 4 + y], [20, 0 + y], [20, 8 + y]], '#e84c70').r(11, 2 + y, 4, 4, '#ffa8bc');
  if (hat === 'witch') g.e(13, 8 + y, 12, 2.6, '#4a3470').poly([[7, 8 + y], [19, 8 + y], [17, 0], [13, 0]], '#5c4490').poly([[15, 8 + y], [19, 8 + y], [17, 0], [15, 0]], '#4a3470').r(7, 6 + y, 12, 2, '#ffcf4d');
  if (hat === 'crown') g.poly([[7, 8 + y], [6, 2 + y], [10, 5 + y], [13, 1 + y], [16, 5 + y], [20, 2 + y], [19, 8 + y]], '#ffcf4d').r(7, 7 + y, 12, 1, '#d99a24').r(12, 5 + y, 2, 2, '#e0402f').p(9, 6 + y, '#3f86d8').p(17, 6 + y, '#3f86d8');
}
{ // 몇몇 주민의 새 옷
  const w = { bori: { top: 'over' }, danchu: { top: 'dress', acc: 'pin', pat: PATS[8][1] }, mulgyeol: { top: 'hood' }, ikki: { top: 'coat' }, narae: { acc: 'glass' }, mangchi: { top: 'vest' } }; for (const n of NPCS) if (w[n.id]) Object.assign(n.look, w[n.id]);
}

// ── 내가 그린 그림 ──
const okArt = d => (typeof d === 'string' && ART_RE.test(d) ? d : ART0[0][1]), artPx = (d, x, y) => PAL7[parseInt(d[y * 16 + x], 16)];
const artSprite = d => spr('pic' + okArt(d), 16, 16, 8, 8, g => { const q = okArt(d); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) g.p(x, y, artPx(q, x, y)); });
function artFurn(id, d) {
  d = okArt(d); const im = artSprite(d).cv;
  if (id === 'artrug') return tileSprite('rug' + d, (u, w) => { const e = Math.min(u, w, 1 - u, 1 - w); return e < .05 ? '#f4ecdc' : artPx(d, Math.min(15, (u * 16) | 0), Math.min(15, (w * 16) | 0)); });
  if (id === 'artflag') return spr('aflag' + d, 26, 48, 4, 45, g => { g.r(3, 1, 2, 45, '#8f5a35').r(3, 1, 1, 45, '#c98d55').e(4, 1.5, 2, 1.6, '#ffcf4d').e(4, 45, 4, 2, '#8d91a2'); g.x.drawImage(im, 5, 4); g.x.fillStyle = '#0002'; g.x.fillRect(9, 4, 3, 16); g.x.fillRect(17, 4, 3, 16); g.out(); });
  return spr('aframe' + d, 26, 38, 13, 35, g => { g.l(6, 22, 3, 35, '#8f5a35', 2).l(18, 22, 21, 35, '#6b4228', 2).r(12, 22, 2, 11, '#6b4228').r(2, 2, 22, 22, '#c98d55').r(2, 2, 22, 1, '#e8b880').r(2, 23, 22, 1, '#8f5a35').r(4, 4, 18, 18, '#8f5a35'); g.x.drawImage(im, 5, 5); g.out(); });
}
{ const old = furnSprite; furnSprite = (id, r) => (ARTB[id] ? artFurn(id, ART0[id === 'artflag' ? 1 : id === 'artrug' ? 3 : 2][1]) : id === 'clubcup' ? spr('clubcup', 24, 34, 12, 31, g => { g.r(6, 25, 12, 6, '#6b4228').r(6, 25, 12, 1, '#a87048').r(9, 27, 6, 2, '#ffcf4d').r(11, 18, 2, 7, '#d99a24').r(8, 23, 8, 2, '#ffcf4d').e(3.5, 9, 3, 4, '#d99a24').e(20.5, 9, 3, 4, '#d99a24').poly([[4, 3], [20, 3], [17, 16], [13, 19], [11, 19], [7, 16]], '#ffcf4d').poly([[15, 3], [20, 3], [17, 16], [13, 19]], '#d99a24').r(6, 5, 2, 8, '#fff0a8').e(12, 9, 2.6, 2.6, '#fff6d8'); g.out(); }) : old(id, r)); }
// ── 메뉴 그림 ──
{ const old = uiSprite, D = {
  club: g => g.poly([[2, 2], [16, 2], [16, 10], [9, 17], [2, 10]], '#6a4bb0').poly([[9, 2], [16, 2], [16, 10], [9, 17]], '#54389a').poly([[9, 3], [10.6, 7], [15, 7], [11.6, 9.6], [13, 14], [9, 11.4], [5, 14], [6.4, 9.6], [3, 7], [7.4, 7]], '#ffcf4d'),
  skills: g => g.r(3, 10, 3, 6, '#58b04c').r(7, 6, 3, 10, '#ffcf4d').r(11, 2, 3, 14, '#ff6b4a'),
  flag: g => g.r(3, 2, 2, 15, '#8f5a35').poly([[5, 2], [16, 5], [5, 10]], '#ff6b4a'),
  check: g => g.r(2, 2, 14, 14, '#58b04c').l(4, 9, 8, 13, '#fff', 2).l(8, 12, 14, 5, '#fff', 2),
  todo: g => g.r(2, 2, 14, 14, '#d8b885').r(4, 4, 10, 10, '#fff4dc'),
  sea: g => g.r(1, 6, 16, 10, '#2f7fb8').r(1, 6, 16, 2, '#8fd4ee').r(4, 10, 4, 1, '#8fd4ee').r(10, 13, 4, 1, '#8fd4ee').poly([[5, 6], [9, 0], [9, 6]], '#fff').r(3, 6, 10, 2, '#8f5a35'),
  net: g => g.e(9, 9, 7, 7, '#3f86d8').e(7, 7, 3, 3, '#78c860').e(12, 11, 3, 2.6, '#58b04c').r(2, 9, 14, 1, '#2c64ac'),
  key: g => g.r(2, 5, 14, 9, '#50465c').r(3, 5, 12, 7, '#f4ecdc').r(6, 7, 6, 3, '#8a7c9c'),
  save: g => g.r(2, 2, 14, 14, '#3f86d8').r(5, 2, 8, 5, '#dce8f4').r(10, 3, 2, 3, '#3f86d8').r(4, 9, 10, 7, '#fff'),
  screen: g => g.r(1, 3, 16, 10, '#50465c').r(2, 4, 14, 8, '#8fd4ee').r(2, 9, 14, 3, '#78c860').r(7, 13, 4, 2, '#50465c').r(5, 15, 8, 1, '#50465c'),
  coin: g => g.e(9, 9, 7, 7, '#ffcf4d').e(9, 9, 4.6, 4.6, '#d99a24').e(8.4, 8.4, 4, 4, '#ffe695'),
  heart: g => g.e(5.6, 6.6, 3.8, 3.8, '#e0402f').e(12.4, 6.6, 3.8, 3.8, '#e0402f').poly([[2, 8], [16, 8], [9, 16]], '#e0402f').r(4, 5, 2, 2, '#ffa898'),
  face: g => g.e(9, 9, 7, 7, '#f2c29b').r(6, 8, 2, 3, INK).r(11, 8, 2, 3, INK).r(3, 2, 12, 4, '#8a4b2a'),
  shirt: g => g.poly([[2, 5], [6, 2], [12, 2], [16, 5], [14, 9], [12, 8], [12, 16], [6, 16], [6, 8], [4, 9]], '#ff6b4a').r(8, 2, 3, 1, '#fff'),
  brush: g => g.l(15, 2, 8, 10, '#c98d55', 2).e(6, 13, 3.4, 3, '#3f86d8').p(3, 16, '#3f86d8'),
  hat: g => g.e(9, 12, 8, 3, '#e8c05a').e(9, 8, 5, 5, '#f2d27a').r(4, 9, 10, 2, '#e0604a'),
  closet: g => g.r(3, 1, 12, 15, '#a86840').r(4, 2, 5, 12, '#d9a06a').r(10, 2, 4, 12, '#d9a06a').p(8, 8, '#ffd45e').p(10, 8, '#ffd45e').r(4, 16, 2, 1, '#6b4228').r(12, 16, 2, 1, '#6b4228'),
}; uiSprite = k => (D[k] ? spr('ui' + k, 18, 18, 9, 9, g => { D[k](g); g.out(); }) : old(k)); }
const ui7 = k => `<img alt="" src="${iconUrl(uiSprite(k))}">`;
