'use strict';
// ───────── 빛 엔진 (WebGL2) ─────────
// 도트 그림마다 색 말고도 방향(노멀), 거칠기, 빛 투과, 높이, 발광, 틈새 어두움을 구워 두고, 픽셀 하나하나의 빛을 계산한다.
//  1 바닥 얼룩과 결(Procedural Noise)   2 울퉁불퉁(Normal Mapping)      3 반들거림(Roughness)          4 틈새 어둡게(Ambient Occlusion)
//  5 부드러운 그림자(Soft Shadows)       6 속까지 비치는 빛(SSS)          7 물에 비친 풍경(Planar Reflection)  8 물결 빛무늬(Caustics)
//  9 가장자리 빛(Fresnel Rim)           10 빛줄기 안개(Volumetric Fog)  11 불빛 번짐(Bloom)              12 필름 밝기(ACES)
const Gfx = { on: false, q: 2, n: 0, sn: 0 };
{
  const AW = 4096, AH = 4096, PAD = 2, MG = 72, F = 16, MAX = 9000, NL = 28; // MG: 화면 밖에서 드리우는 그림자 여유
  let gl, cvs, atlas, prog = {}, rt = {}, inst, sinst, buf, sbuf, vao, svao, shelf, W = 0, H = 0, ovTex, slow = 0, lost = false;
  const K = { any: 0, grass: 1, sand: 2, soil: 3, water: 4, foam: 5, cave: 6, stone: 7, wood: 8, dirt: 9, cliff: 10, skin: 11, leaf: 12, rock: 13, wall: 14, roof: 15, metal: 16, snow: 17, cloth: 18 }; Gfx.K = K;

  // ── 그림 이름으로 재질을 정한다: [모양, 종류, 거칠기, 투과, 결 세기, 둥글기] ──
  const M = (mode, kind, rough, trans, det, round = 0) => ({ mode, kind, rough, trans, det, round });
  const kindOf = (k, s) => {
    let m; if ((m = /^g(\d)\|(\d)\|\d\|(\d)/.exec(k))) return +m[1] === 3 ? M('flat', K.sand, .8, 0, .5) : +m[1] === 5 ? M('flat', K.soil, m[3] === '1' ? .35 : .95, 0, 1.4) : M('flat', m[2] === '3' ? K.snow : K.grass, .92, .2, .5);
    if (/^w\d\|/.test(k)) return M('flat', K.water, .06, 0, 0); if (/^efoam/.test(k)) return M('flat', K.foam, .4, 0, .3); if (/^e[gf]\d/.test(k)) return M('flat', k.endsWith('3') ? K.snow : K.grass, .92, .2, .5);
    if (/^c\d+$/.test(k)) return M(k.at(-3) === '1' ? 'cr' : 'cl', K.cliff, .95, 0, 1.6); if (/^cs\d/.test(k)) return M(k.at(-2) === '1' ? 'cr' : 'cl', K.rock, .7, 0, 1.8); if (/^bs\d/.test(k)) return M(k.at(-1) === '1' ? 'cr' : 'cl', K.wood, .7, 0, 1);
    if (/^gs\d/.test(k)) return M('iso', k[2] === '2' ? K.dirt : K.cliff, .95, 0, 1.4); if (/^cv/.test(k)) return M('flat', K.cave, .7, 0, 1.4); if (/^cw/.test(k)) return M('flat', K.rock, .85, 0, 1.8); if (/^belt/.test(k)) return M('flat', K.metal, .4, 0, 1); if ((m = /^f([a-z]+)(?:\||$)/.exec(k)) && FCOL[m[1]]) return M('flat', { cobble: K.stone, brickroad: K.stone, dirt: K.dirt, check: K.stone, carpet: K.cloth, tatami: K.cloth, marble: K.stone, mosaic: K.stone, slate: K.stone, autumn: K.dirt, ice: K.snow, rail: K.dirt, sandstone: K.stone, rug: K.cloth }[m[1]] || K.wood, { cobble: .5, check: .18, carpet: 1, dirt: .95, plank: .32, wood: .42, marble: .14, mosaic: .3, slate: .55, autumn: .95, ice: .3, rail: .7, sandstone: .7, rug: 1 }[m[1]] ?? .7, 0, 1.2);
    if (/^fholeice/.test(k)) return M('flat', K.stone, .85, 0, .2); if (/^fu_hotspring/.test(k)) return M('flat', K.stone, .6, 0, .6); if (/^tpeak/.test(k)) return M('bb', K.rock, .85, 0, 1.6, 14); if (/^dig/.test(k)) return M('flat', K.dirt, .95, 0, 1); if (/^r\d+\|/.test(k)) return M('roof', K.roof, .6, 0, 1.6); if (/^\w+\|(full|low|open)$/.test(k)) return M('iso', K.wall, .75, 0, 1.3);
    if (/^t(oak|birch|blossom|pine|palm|cactus)|^giant/.test(k)) return M('bb', K.leaf, .7, 1, 1.5, /giant/.test(k) ? 22 : 10); if (/^rock|^ore|^cavegate/.test(k)) return M('bb', K.rock, /^ore/.test(k) ? .45 : .72, 0, 2.6, 8); if (/^cryst/.test(k)) return M('bb', K.metal, .1, .9, 1.4, 6);
    if (/^p(tuft|wild|bush|reed|stump)|^cr[a-z]|^flowers|^sapling/.test(k)) return M('bb', K.leaf, .75, .9, 1, /bush/.test(k) ? 7 : 3); if (/^h\d#/.test(k)) return M('bb', K.skin, .72, .35, .8, 6); if (/^(an|wk)/.test(k)) return M('bb', K.cloth, /wkbot/.test(k) ? .3 : .85, .15, .9, 7);
    if (/^(mill|lhouse)/.test(k)) return M('bb', K.wall, .75, 0, 1.2, 10); if (/^(tool|bk)/.test(k)) return M('bb', K.metal, .35, 0, 1, 2); if (/^mi|^i|^dish/.test(k)) return M('bb', K.any, .4, .3, 1, 5); if (/^tent/.test(k)) return M('bb', K.cloth, .9, .5, 1.2, 8); if (s.face) return M('iso', K.wood, .62, 0, 1.2); return M('bb', K.any, .7, .2, .8, 4);
  };
  const HOT = (r, g, b) => r > 215 && b < 130 && g > 80, GLASS = (r, g, b) => b > r + 38 && b > 150 && g > 120;
  function emis(k, r, g, b) { // 0.5 이하: 밤에만, 0.5 초과: 늘
    if (/^campfire/.test(k)) return HOT(r, g, b) ? 1 : 0; if (/^fu_(stove|furnace|fireplace)/.test(k)) return r > 225 && b < 110 && g > 70 ? .95 : 0; if (/^fu_(brazier|fire4)/.test(k)) return HOT(r, g, b) && r > 235 ? 1 : 0; if (/^fu_(redlantern|pumplamp|lighttree|foodstall|icelamp|train|snowglobe)/.test(k)) return r > 235 && g > 210 && b < 200 || /redlantern/.test(k) && r > 215 && b < 90 || /lighttree/.test(k) && r > 240 ? .5 : 0; if (/^fu_orrery/.test(k)) return r > 235 && g > 170 && b < 120 || b > 235 ? .58 : 0; if (/^fu_(streetlamp|lamp|moonlamp|stonelamp)/.test(k)) return r > 235 && g > 200 ? .5 : 0; if (/^(cryst|fu_crystal)/.test(k)) return .58; if (/^mi/.test(k)) return 0;
    if (/\|full$/.test(k)) return GLASS(r, g, b) ? .46 : 0; if (/^lhouse/.test(k)) return r > 240 && g > 215 && b > 150 && b < 200 ? .5 : 0; if (/^mill/.test(k)) return GLASS(r, g, b) && r < 160 ? .4 : 0; if (/^lsign/.test(k)) return r > 200 && g > 150 ? .5 : r > 190 ? .3 : 0; if (/^spark/.test(k)) return 1; if (/^glow6/.test(k)) return Math.max(r, g, b) > 200 ? .7 : 0; if (/^fu_(arcade|clawbox|jukebox|neonsign|bubblelamp|tikitorch)/.test(k)) return Math.max(r, g, b) > 236 && Math.min(r, g, b) < 190 ? .64 : 0; if (/^glowbug/.test(k)) return 1; return 0;
  }
  function bake(s) { // 그림 하나의 보조 자료를 만든다
    const { ay, key } = s, w = s.cv.width, h = s.cv.height, mt = kindOf(key, s), n = w * h, C = s.cv.getContext('2d').getImageData(0, 0, w, h).data, A = new Uint8Array(n * 4), B = new Uint8Array(n * 4), L = new Float32Array(n), Hh = new Float32Array(n), D = new Float32Array(n), on = i => C[i * 4 + 3] > 127, flat = mt.mode === 'flat';
    for (let i = 0; i < n; i++) { L[i] = (C[i * 4] * .3 + C[i * 4 + 1] * .59 + C[i * 4 + 2] * .11) / 255; D[i] = on(i) ? 99 : 0; }
    const at = (a, x, y, d) => (x < 0 || y < 0 || x >= w || y >= h || !on(y * w + x) ? d : a[y * w + x]);
    if (mt.round) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (D[i]) D[i] = Math.min(D[i], (x ? D[i - 1] : 0) + 1, (y ? D[i - w] : 0) + 1); } for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (D[i]) D[i] = Math.min(D[i], (x < w - 1 ? D[i + 1] : 0) + 1, (y < h - 1 ? D[i + w] : 0) + 1); } }
    const rk = mt.kind === K.rock || mt.kind === K.cliff; // 바위는 틈까지 울퉁불퉁하게 잔결을 더한다
    for (let i = 0; i < n; i++) { const x = i % w, y = i / w | 0, q = mt.round ? 1 - Math.min(D[i] / HD / mt.round, 1) : 0; Hh[i] = (mt.round ? Math.sqrt(1 - q * q) * mt.round * .8 : 0) + Math.max(.22, L[i]) * mt.det * 2.4 + (rk ? hash(x >> 1, y >> 1, 71) * 1.1 + hash(x, y, 72) * .5 : 0); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, j = i * 4; if (!on(i)) continue; const r = C[j], g = C[j + 1], b = C[j + 2], e0 = Hh[i];
      const gx = clamp((at(Hh, x + 1, y, mt.round ? 0 : e0) - at(Hh, x - 1, y, mt.round ? 0 : e0)) * (HD * .5 * .82), -2.4, 2.4), gy = clamp((at(Hh, x, y + 1, mt.round ? 0 : e0) - at(Hh, x, y - 1, mt.round ? 0 : e0)) * (HD * .5 * .82), -2.4, 2.4);
      let N, z = 0, face = s.face ? s.face[i] : 0, mode = mt.mode; if (mode === 'iso' && !face) mode = 'bb';
      if (flat) N = [-gx * .55, 1, gy * .55]; else if (mode === 'cl') { N = [-.7 - gx * .6, .15 + gy * .5, .7]; z = -(y - x / 2) / HD; } else if (mode === 'cr') { N = [.7 - gx * .6, .15 + gy * .5, .7]; z = -(y - (16 * HD - 1 - x) / 2) / HD; }
      else if (mode === 'roof') { const [a, e, c, d] = key.split('|')[1].split('').map(Number), hu = ((e - a) + (c - d)) * .5 * 9 / 22, hv = ((d - a) + (c - e)) * .5 * 9 / 22; N = [-(hu - hv) * .7 - gx * .5, 1, -(hu + hv) * .7 + gy * .5]; z = (a + e + c + d) / 4 * 9; }
      else if (mode === 'iso') { N = face === 1 ? [-.7 - gx * .4, .08 + gy * .4, .7] : face === 2 ? [.7 - gx * .4, .08 + gy * .4, .7] : [-gx * .5, 1, .12 + gy * .4]; z = s.zz[i]; }
      else { N = [-gx, gy + .28, .95]; z = Math.max(0, ay - y / HD); if (s.face) z = Math.max(z, 0); }
      const l = Math.hypot(...N) || 1; A[j] = Math.round((N[0] / l * .5 + .5) * 255); A[j + 1] = Math.round((N[1] / l * .5 + .5) * 255);
      // 거친 곳과 반들거리는 곳: 재질 + 밝기 + 잔 얼룩
      let ro = mt.rough + (hash(x >> 1, y >> 1, 9) - .5) * .14; if (mt.kind === K.wall && GLASS(r, g, b)) ro = .06; const sat = Math.max(r, g, b) - Math.min(r, g, b); if (mt.kind !== K.rock && sat < 26 && L[i] > .5 && L[i] < .86 && !flat && mt.kind !== K.skin && mt.kind !== K.wall && mt.kind !== K.leaf) ro = Math.min(ro, .24); if (rk && L[i] > .62) ro -= .25;
      A[j + 2] = clamp(ro, .03, 1) * 255; const bark = mt.kind === K.leaf && r > g * 1.18 && b < r * .72 && !/blossom|2\d$/.test(key); A[j + 3] = clamp(mt.trans * (bark ? 0 : 1) * (mt.round ? 1 - Math.min(D[i] / HD / (mt.round * 1.7), 1) * .55 : 1), 0, 1) * 255;
      // 틈새: 둘레보다 어둡고 낮은 곳
      let sum = 0, c = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { sum += at(Hh, x + u, y + v, e0); c++; } const ao = clamp(1 - Math.max(0, sum / c - e0) * (flat ? .16 : .24) - (mt.mode === 'bb' && !flat ? Math.max(0, .26 - Math.max(0, ay - y / HD) * .05) : 0), .35, 1);
      B[j] = clamp(z + 64, 0, 255); B[j + 1] = emis(key, r, g, b) * 255; B[j + 2] = ao * 255; B[j + 3] = 255;
    }
    s.kind = mt.kind; s.flat = flat; s.cast = !flat && !['cl', 'cr'].includes(mt.mode) && !/^(gs|sh|puff|drop|spark|dot|glowbug|bs)/.test(key); s.block = /\|(full|low|open)$/.test(key) ? (key.endsWith('low') ? 5 : 26) : 0; s.roof = mt.mode === 'roof' ? 26 + (key.split('|')[1].split('').reduce((a, q) => a + +q, 0)) / 4 * 9 : 0; return [A, B];
  }
  function slot(s) { // 큰 그림판에 자리를 잡아 올린다
    if (s.gen === shelf.gen) return true; const w = s.cv.width + PAD, h = s.cv.height + PAD; let r = shelf.rows.find(r => r.h >= h && r.h < h * 1.35 + 4 && r.x + w <= AW); if (!r) { if (shelf.y + h > AH) return false; r = { y: shelf.y, h, x: 0 }; shelf.y += h; shelf.rows.push(r); }
    s.u = r.x; s.v = r.y; r.x += w; s.gen = shelf.gen; const [A, B] = bake(s); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); const up = (t, d) => { gl.bindTexture(gl.TEXTURE_2D, t); d ? gl.texSubImage2D(gl.TEXTURE_2D, 0, s.u, s.v, s.cv.width, s.cv.height, gl.RGBA, gl.UNSIGNED_BYTE, d) : gl.texSubImage2D(gl.TEXTURE_2D, 0, s.u, s.v, gl.RGBA, gl.UNSIGNED_BYTE, s.cv); }; up(atlas[0]); up(atlas[1], A); up(atlas[2], B); return true;
  }

  // ───────── 셰이더 ─────────
  const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define HD ${HD}.0`;
  const VS_Q = `${HEAD}
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
  const VS_S = `${HEAD}
layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec4 a2; layout(location=3) in vec4 a3;
uniform vec2 uRes; uniform float uMode; out vec2 vL; flat out vec4 vA; flat out vec4 vB;
void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1),px=c*a1.xy,l=px-a0.zw; l.y*=a2.y; l.x=l.x*a2.x+a2.z*max(0.,-l.y); vec2 p=a0.xy+l;
 if(uMode>.5){ p.y=2.*a3.y-p.y+8.; } vL=px; vA=vec4(a1.zw,a2.w,sign(a2.x)); vB=vec4(a3.x,a3.z,a1.xy); gl_Position=vec4(p/uRes*2.-1.,0,1); }`;
  const FS_G = `${HEAD}
in vec2 vL; flat in vec4 vA; flat in vec4 vB; uniform sampler2D t0,t1,t2; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
void main(){ ivec2 q=ivec2(vA.xy)+ivec2(clamp(floor(vL*HD),vec2(0),vB.zw*HD-1.)); vec4 c=texelFetch(t0,q,0); if(c.a<.5) discard; vec4 n=texelFetch(t1,q,0),m=texelFetch(t2,q,0); if(vA.w<0.) n.x=1.-n.x;
 o0=vec4(c.rgb,(vB.x+.5)/32.); o1=n; o2=vec4(clamp(m.x+vA.z/255.,0.,1.),m.y,m.z,vB.y); }`;
  const FS_R = `${HEAD}
in vec2 vL; flat in vec4 vA; flat in vec4 vB; uniform sampler2D t0,t2; out vec4 o;
void main(){ ivec2 q=ivec2(vA.xy)+ivec2(clamp(floor(vL*HD),vec2(0),vB.zw*HD-1.)); vec4 c=texelFetch(t0,q,0); if(c.a<.5) discard; o=vec4(c.rgb,.5+.5*texelFetch(t2,q,0).y); }`;
  // 그림자: 해가 비추는 쪽으로 그림을 땅에 눕히고, 드리운 것의 높이를 적는다
  const VS_SH = `${HEAD}
layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec4 a2; layout(location=3) in vec4 a3; uniform vec2 uRes,uSun; out vec2 vL; out float vZ; flat out vec4 vA;
void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1),px=c*a1.xy,l=px-a0.zw; l.y*=a2.y; l.x=l.x*a2.x+a2.z*max(0.,-l.y); float z=a2.w; vec2 g; if(a3.x>.5) g=vec2(a0.x+l.x,a0.y+l.y); else { z+=-l.y; g=vec2(a0.x+l.x,a3.y); }
 if(a3.x<1.5) g+=max(z,0.)*uSun; vL=px; vZ=z; vA=vec4(a1.zw,a1.xy*(a3.x>1.5?-1.:1.)); gl_Position=vec4((g+${MG}.)/uRes*2.-1.,0,1); }`;
  const FS_SH = `${HEAD}
in vec2 vL; in float vZ; flat in vec4 vA; uniform sampler2D t0; out vec4 o;
void main(){ vec2 wh=abs(vA.zw); vec4 c=texelFetch(t0,ivec2(vA.xy)+ivec2(clamp(floor(vL*HD),vec2(0),wh*HD-1.)),0); if(vA.z<0.){ if(c.a<.05) discard; vec2 d=(vL-wh*.5)/(wh*.5); o=vec4(0,clamp(1.15-dot(d,d),0.,1.),0,1); return; } if(c.a<.5) discard; o=vec4(clamp(vZ/255.,0.,1.),0,0,1); }`;
  const LIB = `
uniform vec2 uRes,uCam,uSun; uniform float uT,uNight,uCloud,uWet,uSnow,uCave,uIn,uWind,uSea; uniform vec3 uSunC,uAmb,uSky,uL; uniform int uQ; uniform sampler2D tSh;
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s; }
float shz(vec2 g){ return texture(tSh,(g+${MG}.)/(uRes+${MG * 2}.)).r*255.; }
/* 구름이 해를 가리는 만큼 */ float cloud(vec2 g){ return uCave>.5?1.:mix(1.,smoothstep(.36,.56,fbm((g*vec2(1,2)+uT*vec2(9.,5.))/210.)),uCloud); }
/* 5. 그림자: 멀리 드리울수록 흐려진다 */
float shadow(vec2 g,float z,float bi){ vec2 p=g+max(z,0.)*uSun; float b=0.,n=0.; z+=bi; const vec2 S[12]=vec2[12](vec2(.1,-.2),vec2(-.6,.3),vec2(.7,.1),vec2(-.1,.7),vec2(-.4,-.7),vec2(.5,-.8),vec2(.9,.6),vec2(-1.,-.1),vec2(.3,1.),vec2(-.8,.9),vec2(1.,-.4),vec2(-.9,-.9));
 for(int i=0;i<5;i++){ float d=shz(p+S[i]*2.2)-z-3.; if(d>0.){ b+=d; n+=1.; } } if(n<.5&&shz(p+vec2(4,1))<z+3.&&shz(p-vec2(4,1))<z+3.) return 1.; float r=clamp((n>0.?b/n:10.)*.085+uCloud*.8,.7,4.5),s=0.; int m=uQ>1?12:6; for(int i=0;i<m;i++) s+=step(shz(p+S[i]*r*vec2(1,.75)),z+3.); return s/float(m); }`;
  const FS_L = `${HEAD}
uniform sampler2D g0,g1,g2,tRef; uniform vec4 uLt[${NL}],uLc[${NL}]; uniform int uNl; out vec4 o; ${LIB}
const vec3 V=normalize(vec3(0,.5,.87));
/* 8. 물결 빛무늬 */
float cell(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 o=vec2(x,y),h=vec2(h2(i+o),h2(i+o+57.)); vec2 d=o+.5+.42*sin(uT*.9+6.283*h)-f; float q=dot(d,d); if(q<a){ b=a; a=q; } else if(q<b) b=q; } return sqrt(b)-sqrt(a); }
float caus(vec2 p){ float a=1.-smoothstep(0.,.2,cell(p)),b=1.-smoothstep(0.,.26,cell(p*.71+uT*.06+9.)); return a*.62+b*.42+a*b*1.1; }
float zAt(ivec2 p){ return texelFetch(g2,clamp(p,ivec2(0),ivec2(uRes*HD)-1),0).x*255.-64.; }
int kAt(ivec2 p){ return int(texelFetch(g0,clamp(p,ivec2(0),ivec2(uRes*HD)-1),0).a*32.); }
void main(){ ivec2 ip=ivec2(gl_FragCoord.xy); vec2 s=(vec2(ip)+.5)/HD; vec4 a=texelFetch(g0,ip,0),b=texelFetch(g1,ip,0),c=texelFetch(g2,ip,0); int k=int(a.a*32.); float z=c.x*255.-64.,ro=b.z,tr=b.w,ao=c.z; vec2 g=vec2(s.x,s.y+z),w=g+uCam; vec3 al=pow(a.rgb,vec3(2.2));
 vec3 N=vec3(b.xy*2.-1.,0); N.z=sqrt(max(0.,1.-dot(N.xy,N.xy))); bool gr=k>=1&&k<=9||k==17; vec2 W2=w*vec2(1,2); float gloss=0.;
 /* 1. 바닥 얼룩과 결 */
 if(k==1||k==17){ float st=fbm(W2/46.),fine=vn(W2/2.3),pt=fbm(W2/17.+40.); al*=mix(.74,1.2,smoothstep(.25,.72,st)); al=mix(al,al*(k==1?vec3(1.22,1.05,.62):vec3(.9,.97,1.08)),smoothstep(.52,.7,pt)*.55); al*=.88+.24*fine; N.x+=(vn(W2/3.+9.)-.5)*.5; N.z+=(vn(W2/3.+31.)-.5)*.5; }
 else if(k==2){ float rp=sin(W2.y*.42+fbm(W2/30.)*13.),st=fbm(W2/38.+7.); al*=mix(.7,.98,st)+rp*.035+(vn(W2/1.4)-.5)*.13; N.z+=rp*.16; if(h2(floor(w))>.993) { al*=1.35; ro=.15; } }
 else if(k==3||k==9||k==6){ float st=fbm(W2/21.+3.),gn=vn(W2/1.7); al*=mix(.7,1.22,st)*(.88+.24*gn); N.x+=(vn(W2/2.6)-.5)*.8; N.z+=(vn(W2/2.6+20.)-.5)*.8; if(k==6) ro=mix(.3,.95,smoothstep(.35,.6,st)); }
 else if(k==7){ float st=fbm(W2/26.+11.); al*=mix(.76,1.16,st)*(.93+.14*vn(W2/1.6)); al=mix(al,al*vec3(.72,.9,.58),smoothstep(.58,.72,fbm(W2/14.+60.))*.6); ro=mix(ro,.95,smoothstep(.45,.65,st)); }
 else if(k==8){ al*=.86+.28*vn(vec2(W2.x*.09+W2.y*.045,W2.y*.5-W2.x*.5)); }
 else if(k==10||k==13||k==14||k==15){ float st=fbm(vec2(s.x+uCam.x,s.y+uCam.y)/11.); al*=mix(.82,1.14,st); if(k==13||k==10){ al=mix(al,al*vec3(.72,.95,.6),smoothstep(.56,.72,st)*step(.2,N.y)*.7*(1.-uCave)); } }
 if(uSnow>.0&&!gr&&k!=11) al=mix(al,vec3(.86,.92,1.),smoothstep(.45,.85,N.y)*uSnow*.55);
 /* 젖은 땅은 반들거리고 웅덩이가 생긴다 */
 float pud=0.; if(uWet>0.&&k!=4){ float wt=uWet*(gr?1.:.5)*smoothstep(-.1,.6,N.y); al*=1.-.3*wt; ro=mix(ro,.3,wt*.8); if(gr&&k!=1){ pud=smoothstep(.5,.6,fbm(W2/34.+90.))*uWet; ro=mix(ro,.05,pud); } }
 N=normalize(N);
 /* 4. 틈새와 구석 */
 if(!(k==4||k==5)){ float oc=0.; const ivec2 O[8]=ivec2[8](ivec2(-3,0),ivec2(3,0),ivec2(0,-3),ivec2(-5,-3),ivec2(5,-3),ivec2(0,-7),ivec2(-2,2),ivec2(2,2)); for(int i=0;i<8;i++){ ivec2 q=ip+O[i]*int(HD); float d=zAt(q)-z; float up=float(-O[i].y); d-=k>9&&k!=17?max(up,0.)*1.05:0.; oc+=clamp(d/9.,0.,1.)*step(d,60.); } ao*=1.-oc/8.*(gr?.62:.4); }
 if(gr) ao*=1.-.5*texture(tSh,(g+${MG}.)/(uRes+${MG * 2}.)).g;
 float sh=uCave>.5?0.:shadow(g,z,k==15?11.:k==14?3.:0.),cl=cloud(g+z*uSun); sh*=1.-uIn*.6; float sun=sh*cl;
 vec3 col;
 if(k==4){ /* 물 */
  float shore=0.; for(int i=0;i<8;i++){ float t=float(i)*.785; vec2 d=vec2(cos(t),sin(t)*.55); if(kAt(ip+ivec2(d*7.*HD))!=4) shore+=.55; if(kAt(ip+ivec2(d*16.*HD))!=4) shore+=.45; } shore=clamp(shore/4.2,0.,1.);
  vec2 q=W2/19.; float n1=fbm(q+uT*vec2(.22,.13)),n2=fbm(q*1.7-uT*vec2(.17,.24)+30.); vec2 rn=vec2(n1-.47,n2-.47); vec3 wn=normalize(vec3(rn.x*1.1,1.,rn.y*1.1)); vec3 deep=uCave>.5?vec3(.012,.05,.075):vec3(.006,.17,.30),shal=uCave>.5?vec3(.03,.16,.2):vec3(.05,.56,.55); vec3 bed=mix(deep,shal,shore*.95); bed*=.8+.5*fbm(W2/60.);
  float ca=caus(W2/15.+rn*1.5)*(.42+shore*.9); vec3 li=uAmb+uSunC*(.35+.65*sun)*uL.y; col=bed*li*1.25+vec3(.75,1.,.92)*ca*(uSunC*(.25+.75*sun)*.42+uAmb*.12);
  /* 7. 물에 비친 풍경 */ vec2 ru=(s+rn*vec2(9.,13.)*(.4+uWind))/uRes; vec4 rf=texture(tRef,ru); vec3 sky=uSky*vec3(.7,.95,1.1)*(.62+.45*fbm((W2+uT*vec2(9.,5.))/170.)); vec3 rc=mix(sky,pow(rf.rgb,vec3(2.2))*(uAmb+uSunC*.5)+pow(rf.rgb,vec3(2.2))*max(0.,rf.a*2.-1.)*uNight*3.,step(.4,rf.a)*.86); float fr=.1+.4*pow(1.-max(0.,dot(wn,V)),2.); fr=mix(fr,.72,step(.4,rf.a)*.85); col=mix(col,rc,clamp(fr*(1.-shore*.25),0.,.78));
  vec3 Hh=normalize(uL+V); float sp=pow(max(0.,dot(normalize(vec3(rn.x*2.6,1.,rn.y*2.6)),Hh)),90.); col+=uSunC*sp*1.6*sun; float cr=smoothstep(.6,.66,n1)*smoothstep(.5,.6,n2); col+=(uAmb+uSunC*.4)*cr*.17; if(uWet>0.){ vec2 rp=floor(w/vec2(11.,6.)); float rt=fract(uT*1.3+h2(rp)*7.),rd=length((fract(w/vec2(11.,6.))-.5)*vec2(1.,1.)); col+=(uAmb+.05)*.7*smoothstep(.05,.0,abs(rd-rt*.42))*(1.-rt)*uWet; }
  N=wn; ro=.08;
 } else {
  vec3 H2=normalize(uL+V); float nl=dot(N,uL),wrap=k==12?.55:.32,df=max(0.,(nl+wrap)/(1.+wrap)); vec3 hemi=mix(uAmb*vec3(.72,.66,.6),uAmb*1.12,N.y*.5+.5); col=al*(hemi*ao+uSunC*df*sun*mix(1.,ao,.55));
  /* 6. 잎과 살갗 속으로 비치는 빛 */ if(tr>.01){ float bk=pow(clamp(dot(V,-normalize(vec3(uL.x,-uL.y*.25,uL.z)))*.5+.62,0.,1.),1.5)*clamp(.75-nl*.6,.1,1.2); col+=al*mix(vec3(1),al/(max(max(al.r,al.g),al.b)+.001),.7)*uSunC*tr*bk*(.25+.75*sun)*.62; }
  /* 3. 반들거리는 곳과 거친 곳 */ float g2_=1.-ro,sp=pow(max(0.,dot(N,H2)),mix(6.,150.,g2_*g2_))*g2_*g2_; col+=uSunC*sp*1.5*sun*(k==16?mix(vec3(1),al*2.,.5):vec3(1)); col+=uSky*g2_*g2_*.12*(N.y*.5+.5)*ao; if(pud>.01){ vec2 ru=s/uRes; vec4 rf=texture(tRef,ru); col=mix(col,mix(uSky*.42*(.5+.8*fbm(W2/40.+uT*.1)),pow(rf.rgb,vec3(2.2))*(uAmb+uSunC*.4),step(.4,rf.a)),pud*.5); if(pud>.3){ vec2 rp=floor(w/vec2(13.,7.)); float rt=fract(uT*1.5+h2(rp)*7.),rd=length(fract(w/vec2(13.,7.))-.5); col+=uAmb*.5*smoothstep(.06,.0,abs(rd-rt*.42))*(1.-rt); }; }
  /* 9. 가장자리 빛 테두리 */ if(!gr&&k!=10&&k!=15&&k!=14){ float fz=pow(1.-clamp(N.z,0.,1.),2.2); vec3 rl=normalize(vec3(uL.x,.55,.12)); col+=(uSunC*(.3+.7*sun)+uSky*.35)*fz*max(0.,dot(N,rl))*(k==11?1.05:.72)*(.35+al)*(1.-uIn*.6); }
  if(uSea>.5){ vec2 q=W2/26.; float ca=caus(q+vec2(fbm(q*.6+uT*.1),fbm(q*.6-uT*.08+9.))*.9); col+=al*vec3(.35,.95,1.05)*ca*max(.12,N.y)*.85; }
  if(k==5) col=mix(col,(uAmb+uSunC*uL.y*(.4+.6*sun))*vec3(.8,.95,1.),.35);
 }
 for(int i=0;i<uNl;i++){ vec4 p=uLt[i],q=uLc[i]; vec3 d=vec3(p.x-g.x,p.z-z,(p.y-g.y)*1.7); float R=p.w,ds=length(d); if(ds>R) continue; float at=1.-ds/R; at*=at; vec3 D=d/(ds+.01); float df=clamp(dot(N,D)*.65+.45,0.,1.); vec3 H2=normalize(D+V); float g2_=1.-ro; col+=(k==4?vec3(.06,.1,.12):al)*q.rgb*q.a*at*(df+tr*.35)*mix(1.,ao,.5)*mix(2.1,1.25,uIn); col+=q.rgb*q.a*at*pow(max(0.,dot(N,H2)),mix(8.,120.,g2_*g2_))*g2_*g2_*(k==4?1.5:.8); if(!gr) col+=q.rgb*q.a*at*pow(1.-clamp(N.z,0.,1.),2.)*max(0.,dot(N,normalize(vec3(D.x,D.y,.1))))*.35; }
 float em=c.y>.5?(c.y-.5)*2.:c.y*2.*uNight; if(em>.02){ vec3 ec=k==14?mix(al,vec3(1.,.62,.24),.85):al; col=mix(col,ec*(k==14?1.9:2.6),em*.92); }
 col+=c.w*vec3(1.,.95,.85)*.9; o=vec4(max(col,0.),1); }`;
  // 10. 빛줄기 안개: 화면의 한 점에서 하늘 쪽으로 올라가며 햇빛이 닿는지 하나씩 본다
  const FS_F = `${HEAD}
uniform sampler2D g2; uniform vec4 uLt[${NL}],uLc[${NL}]; uniform int uNl; uniform vec2 uFog; uniform vec3 uFogC; out vec4 o; ${LIB}
void main(){ vec2 uv=gl_FragCoord.xy*2.; vec2 s=uv; float z0=max(texelFetch(g2,ivec2(clamp(s,vec2(0),uRes-1.)*HD),0).x*255.-64.,-4.); int n=uQ>1?14:8; float top=96.,st=(top-min(z0,60.))/float(n),z=z0+st*h2(gl_FragCoord.xy+fract(uT)*61.),T=1.; vec3 acc=vec3(0);
 for(int i=0;i<n;i++){ vec2 g=vec2(s.x,s.y+z),w=g+uCam; float d=uFog.x*exp(-max(z,0.)/uFog.y)*(.35+1.3*vn((w*vec2(1,2)+vec2(uT*11.,uT*4.)-vec2(0,z*1.5))/54.)); vec2 r=g+max(z,0.)*uSun; float sun=0.; if(uCave<.5&&uIn<.5){ sun=step(shz(r),z+3.)*cloud(r); float beam=smoothstep(.5,.7,vn((r+uCam)*vec2(1.,2.)/27.+vec2(uT*.05,0.))); sun*=.08+2.7*beam; } vec3 li=uSunC*sun*1.15+uFogC*.55; if(uNight>.05||uCave>.5) for(int j=0;j<min(uNl,uQ>1?16:6);j++){ vec4 p=uLt[j]; vec3 q=vec3(p.x-g.x,p.z-z,(p.y-g.y)*1.7); float a=max(0.,1.-length(q)/(p.w*1.05)); li+=uLc[j].rgb*uLc[j].a*a*a*2.2; } float a=1.-exp(-d*st); acc+=T*a*li; T*=1.-a; z+=st; }
 o=vec4(acc,T); }`;
  const FS_BR = `${HEAD}
uniform sampler2D t; uniform vec2 px; uniform float th; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy*px; vec3 c=vec3(0); for(int i=0;i<4;i++) c+=min(texture(t,u+(vec2(i&1,i>>1)-.5)*px*1.).rgb,vec3(6.)); c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(th,th*1.9,l),1); }`;
  const FS_DN = `${HEAD}
uniform sampler2D t; uniform vec2 px; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy*px; vec3 c=texture(t,u).rgb*4.; for(int i=0;i<4;i++) c+=texture(t,u+(vec2(i&1,i>>1)*2.-1.)*px*.75).rgb; o=vec4(c/8.,1); }`;
  const FS_UP = `${HEAD}
uniform sampler2D t; uniform vec2 px; uniform float k; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy*px; vec3 c=texture(t,u).rgb*4.; for(int i=0;i<4;i++){ c+=texture(t,u+(vec2(i&1,i>>1)*2.-1.)*px).rgb; } for(int i=0;i<4;i++) c+=texture(t,u+vec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0)*px).rgb*2.; o=vec4(c/16.*k,1); }`;
  const FS_X = `${HEAD}
uniform sampler2D tL,tF,tB,tO; uniform vec2 uRes,uOff,uOut,uOvR; uniform float uZ,uExp,uBloom,uNight,uT,uHurt; uniform vec3 uOvC; out vec4 o;
/* 12. ACES 필름 톤 */ vec3 aces(vec3 x){ mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=A*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(B*x,0.,1.); }
void main(){ vec2 f=vec2(gl_FragCoord.x,uOut.y-gl_FragCoord.y),p=f/uZ+uOff; vec2 tp=p*HD,tf=fract(tp-.5),ts=clamp((tf-.5)*uZ/HD+.5,0.,1.); vec3 c=texture(tL,(floor(tp-.5)+.5+ts)/(uRes*HD)).rgb; vec2 u=p/uRes; vec4 fg=vec4(0); vec2 q=2./uRes; for(int i=0;i<4;i++) fg+=texture(tF,u+(vec2(i&1,i>>1)-.5)*q*1.6); fg*=.25; c=c*fg.a+fg.rgb;
 vec4 ov=texelFetch(tO,ivec2(clamp((p-2.)*HD,vec2(0),uOvR*HD-1.)),0); if(ov.a>0.){ vec3 oc=pow(ov.rgb/max(ov.a,.001),vec3(2.2)); c=mix(c,oc*uOvC,ov.a); }
 /* 11. 불빛 번짐 */ c+=texture(tB,u).rgb*uBloom; vec2 v=f/uOut-.5; c*=1.-dot(v,v)*mix(.42,.72,uNight); c=aces(c*uExp); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.12); c=pow(max(c,0.),vec3(1./2.2)); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; o=vec4(c,1); }`;

  function mk(vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, a.name); } return { p, u }; }
  function tex(w, h, f = gl.RGBA8, lin = false) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); const q = lin ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, q); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, q); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  function fbo(w, h, fs, lin) { const t = fs.map(f => tex(w, h, f, lin)), b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fbo'); return { b, t, w, h }; }
  const freeRt = r => { gl.deleteFramebuffer(r.b); r.t.forEach(t => gl.deleteTexture(t)); };
  function sizeUp() { const w = VW + 4, h = VH + 4; if (w === W && h === H && rt.g) return; for (const k in rt) Array.isArray(rt[k]) ? rt[k].forEach(freeRt) : freeRt(rt[k]); W = w; H = h; const H16 = gl.RGBA16F; const fw = w * HD, fh = h * HD; rt = { g: fbo(fw, fh, [gl.RGBA8, gl.RGBA8, gl.RGBA8]), r: fbo(fw, fh, [gl.RGBA8]), s: fbo(w + MG * 2, h + MG * 2, [gl.RG8]), l: fbo(fw, fh, [H16], true), f: fbo(w >> 1, h >> 1, [H16], true), b: [] }; let a = w, b = h; for (let i = 0; i < 5 && a > 8 && b > 8; i++) { a >>= 1; b >>= 1; rt.b.push(fbo(a, b, [H16], true)); } if (ovTex) gl.deleteTexture(ovTex); ovTex = tex(VW * HD, VH * HD); }
  function mkVao(b) { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, F * 4, i * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null); return v; }
  function boot() {
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); prog = { g: mk(VS_S, FS_G), r: mk(VS_S, FS_R), s: mk(VS_SH, FS_SH), l: mk(VS_Q, FS_L), f: mk(VS_Q, FS_F), br: mk(VS_Q, FS_BR), dn: mk(VS_Q, FS_DN), up: mk(VS_Q, FS_UP), x: mk(VS_Q, FS_X) };
    atlas = [0, 1, 2].map(() => tex(AW, AH)); shelf = { rows: [], y: 0, gen: (shelf?.gen || 0) + 1 }; inst = new Float32Array(MAX * F); sinst = new Float32Array(MAX * F); buf = gl.createBuffer(); sbuf = gl.createBuffer(); for (const b of [buf, sbuf]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW); } vao = mkVao(buf); svao = mkVao(sbuf); rt = {}; W = H = 0;
  }
  /** 켜기. 안 되는 기기에서는 예전 방식으로 그린다 */
  Gfx.init = canvas => { cvs = canvas; try { gl = cvs.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl2'); boot(); Gfx.on = true; cvs.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cvs.addEventListener('webglcontextrestored', () => { lost = false; rt = {}; ovTex = null; boot(); }); } catch (e) { console.warn('gfx', e.message); Gfx.on = false; } Gfx.ok = Gfx.on; };
  Gfx.begin = () => { Gfx.n = Gfx.sn = 0; Gfx.skip = false; };
  let dia; const cast = (s, x, y, base, o, mode, Fy) => { if (Gfx.sn >= MAX) return; const i = Gfx.sn++ * F, a = sinst; a[i] = x + 2; a[i + 1] = y + 2; a[i + 2] = s.ax; a[i + 3] = s.ay; a[i + 4] = s.w; a[i + 5] = s.h; a[i + 6] = s.u; a[i + 7] = s.v; a[i + 8] = o ? o[0] : 1; a[i + 9] = o ? o[1] : 1; a[i + 10] = o ? o[2] : 0; a[i + 11] = base; a[i + 12] = mode; a[i + 13] = Fy + 2; };
  /** 그림 하나를 놓는다. base: 땅 높이 + 띄운 높이, o: { sh 기울기, sx, sy 늘임, fl 번쩍임 } */
  Gfx.put = (s, x, y, flip, base = 0, o) => {
    if (Gfx.n >= MAX) return; if (!slot(s)) { shelf = { rows: [], y: 0, gen: shelf.gen + 1 }; Gfx.skip = true; return; } const i = Gfx.n++ * F, a = inst, fx = (flip ? -1 : 1) * (o?.sx || 1), fy = o?.sy || 1, sh = o?.sh || 0, Fy = y + base;
    a[i] = x + 2; a[i + 1] = y + 2; a[i + 2] = s.ax; a[i + 3] = s.ay; a[i + 4] = s.w; a[i + 5] = s.h; a[i + 6] = s.u; a[i + 7] = s.v; a[i + 8] = fx; a[i + 9] = fy; a[i + 10] = sh; a[i + 11] = base; a[i + 12] = s.kind; a[i + 13] = Fy + 2; a[i + 14] = o?.fl || 0; a[i + 15] = 0;
    if (s.block || s.roof || (s.flat && base > 0)) { dia ??= tileSprite('diafull', () => '#ffffff'); slot(dia); if (s.block) for (let z = 1; z <= s.block; z += 3) cast(dia, x, y + base, base + z, null, 1, Fy); else if (s.roof) for (let z = 26; z <= s.roof + 1; z += 5) cast(dia, x, y + base, z + base - 26, null, 1, Fy); else for (let z = Math.max(1, base - 8); z <= base; z += 3) cast(dia, x, y + base, z, null, 1, Fy); }
    else if (s.cast) cast(s, x, y, base, [fx, fy, sh], 0, Fy);
  };
  /** 발밑의 어둠 */ Gfx.blob = (s, x, y, base) => { if (slot(s)) cast(s, x, y + base, 0, null, 2, y + base); };
  const bind = (P, L) => { gl.useProgram(P.p); L.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(P.u[n], i); }); };
  const quad = r => { gl.bindFramebuffer(gl.FRAMEBUFFER, r ? r.b : null); gl.viewport(0, 0, r ? r.w : cvs.width, r ? r.h : cvs.height); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const lp = new Float32Array(NL * 4), lc = new Float32Array(NL * 4);
  /** 모아 둔 그림으로 한 장면을 완성한다 */
  Gfx.end = E => {
    if (lost || !Gfx.n || Gfx.skip) return; // 그림판이 가득 차 비운 순간에는 앞 장면을 그대로 둔다
    if (cvs.width !== ov.width || cvs.height !== ov.height) { cvs.width = ov.width; cvs.height = ov.height; } sizeUp(); gl.disable(gl.BLEND);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst, 0, Gfx.n * F); gl.bindBuffer(gl.ARRAY_BUFFER, sbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sinst, 0, Gfx.sn * F);
    gl.bindVertexArray(vao); bind(prog.g, [['t0', atlas[0]], ['t1', atlas[1]], ['t2', atlas[2]]]); gl.uniform2f(prog.g.u.uRes, W, H); gl.uniform1f(prog.g.u.uMode, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, rt.g.b); gl.viewport(0, 0, rt.g.w, rt.g.h); gl.clearBufferfv(gl.COLOR, 0, E.bg); gl.clearBufferfv(gl.COLOR, 1, [.5, 1, .06, 0]); gl.clearBufferfv(gl.COLOR, 2, [64 / 255, 0, 1, 0]); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Gfx.n);
    bind(prog.r, [['t0', atlas[0]], ['t2', atlas[2]]]); gl.uniform2f(prog.r.u.uRes, W, H); gl.uniform1f(prog.r.u.uMode, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, rt.r.b); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (E.from < Gfx.n) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (let i = 0; i < 4; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, F * 4, E.from * F * 4 + i * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Gfx.n - E.from); for (let i = 0; i < 4; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, F * 4, i * 16); }
    gl.bindVertexArray(svao); bind(prog.s, [['t0', atlas[0]]]); gl.uniform2f(prog.s.u.uRes, rt.s.w, rt.s.h); gl.uniform2f(prog.s.u.uSun, ...E.sun); gl.bindFramebuffer(gl.FRAMEBUFFER, rt.s.b); gl.viewport(0, 0, rt.s.w, rt.s.h); gl.clear(gl.COLOR_BUFFER_BIT); if (!E.cave) { gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Gfx.sn); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); } gl.bindVertexArray(null);
    const L = E.lights.slice().sort((a, b) => Math.hypot(a[0] - W / 2, a[1] - H / 2) - Math.hypot(b[0] - W / 2, b[1] - H / 2)).slice(0, Gfx.q > 1 ? NL : 12); L.forEach(([x, , r, c, y, z, i], k) => { const q = rgb(c); lp.set([x + 2, y + 2, z, r * 2.1], k * 4); lc.set([(q[0] / 255) ** 2.2, (q[1] / 255) ** 2.2, (q[2] / 255) ** 2.2, i], k * 4); });
    const com = P => { const u = P.u; gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uCam, ...E.cam); gl.uniform2f(u.uSun, ...E.sun); for (const k of ['uT', 'uNight', 'uCloud', 'uWet', 'uSnow', 'uCave', 'uIn', 'uWind', 'uSea']) if (u[k]) gl.uniform1f(u[k], E[k]); for (const k of ['uSunC', 'uAmb', 'uSky', 'uL', 'uFogC']) if (u[k]) gl.uniform3f(u[k], ...E[k]); gl.uniform1i(u.uQ, Gfx.q); gl.uniform1i(u.uNl, L.length); gl.uniform4fv(u.uLt, lp); gl.uniform4fv(u.uLc, lc); };
    bind(prog.l, [['g0', rt.g.t[0]], ['g1', rt.g.t[1]], ['g2', rt.g.t[2]], ['tRef', rt.r.t[0]], ['tSh', rt.s.t[0]]]); com(prog.l); quad(rt.l);
    bind(prog.f, [['g2', rt.g.t[2]], ['tSh', rt.s.t[0]]]); com(prog.f); gl.uniform2f(prog.f.u.uFog, ...E.fog); quad(rt.f);
    const B = rt.b; bind(prog.br, [['t', rt.l.t[0]]]); gl.uniform2f(prog.br.u.px, 1 / B[0].w, 1 / B[0].h); gl.uniform1f(prog.br.u.th, E.th); quad(B[0]); for (let i = 1; i < B.length; i++) { bind(prog.dn, [['t', B[i - 1].t[0]]]); gl.uniform2f(prog.dn.u.px, 1 / B[i].w, 1 / B[i].h); quad(B[i]); } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = B.length - 1; i > 0; i--) { bind(prog.up, [['t', B[i].t[0]]]); gl.uniform2f(prog.up.u.px, 1 / B[i - 1].w, 1 / B[i - 1].h); gl.uniform1f(prog.up.u.k, .85); quad(B[i - 1]); } gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ovTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    bind(prog.x, [['tL', rt.l.t[0]], ['tF', rt.f.t[0]], ['tB', B[0].t[0]], ['tO', ovTex]]); const u = prog.x.u; gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uOff, ...E.off); gl.uniform2f(u.uOut, cvs.width, cvs.height); gl.uniform2f(u.uOvR, VW, VH); gl.uniform1f(u.uZ, Z); gl.uniform1f(u.uExp, E.exp); gl.uniform1f(u.uBloom, E.bloom); gl.uniform1f(u.uNight, E.uNight); gl.uniform3f(u.uOvC, ...E.ovc); quad(null);
  };
  /** 쓰기 전에 미리 올려 둔다 */ Gfx.warm = s => { if (!lost) slot(s); };
  Gfx.stat = () => ({ rows: shelf.rows.length, y: shelf.y, n: Gfx.n, sn: Gfx.sn });
}
