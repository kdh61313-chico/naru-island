"""나루섬 모델링 도구. 부드러운 덩어리를 합쳐 빚고(거리장), Blender로 면을 줄이고 그늘을 구워 js/models.js로 내보낸다.
실행: python people.py (bpy, numpy, scikit-image 필요)"""
import os
for _k in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS'): os.environ.setdefault(_k, '1')
import sys, re, time, pickle, subprocess, tempfile
import bpy, numpy as np, base64, json, math
from skimage.measure import marching_cubes
from mathutils.bvhtree import BVHTree
from mathutils import Vector
A = lambda v: np.asarray(v, dtype=np.float32)
L = lambda v: np.sqrt((v * v).sum(-1))

# ── 모양 ──
def ell(c, r, rot=None):
    c, r = A(c), A(r if hasattr(r, '__len__') else (r,) * 3); M = rotm(rot) if rot else None
    def f(p):
        q = p - c
        if M is not None: q = q @ M
        k = L(q / r); g = L(q / (r * r)); return k * (k - 1) / np.maximum(g, 1e-6)
    f.bb = (c - max(r), c + max(r)) if rot else (c - r, c + r); return f
def rotm(d):
    x, y, z = [math.radians(v) for v in d]; cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return (np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])).astype(np.float32)
def box(c, h, r=.03, rot=None):
    c, h = A(c), A(h); M = rotm(rot) if rot else None; r = min(r, *h)
    def f(p):
        q = p - c
        if M is not None: q = q @ M
        q = np.abs(q) - (h - r); return L(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
    e = L(h) if rot else h; f.bb = (c - e, c + e); return f
def spline(P, n):
    P = A(P); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for t in np.linspace(0, len(P) - 1, n):
        i = min(int(t), len(P) - 2); u = t - i; a, b, c, d = Q[i:i + 4]
        o.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return A(o)
def strand(P, w, th=None, up=None, n=14):
    """굽은 가닥. w(t): 너비, th(t): 두께, up(점): 두께 쪽 방향"""
    P = spline(P, n); W = A([w(t) if callable(w) else w for t in np.linspace(0, 1, n)]); H = W if th is None else A([th(t) if callable(th) else th for t in np.linspace(0, 1, n)])
    U = None
    if th is not None:
        T = np.gradient(P, axis=0); T /= L(T)[:, None] + 1e-9; U = A([up(p) if callable(up) else up for p in P]); U = U - (U * T).sum(-1)[:, None] * T; U /= L(U)[:, None] + 1e-9
    def f(p):
        o = np.full(p.shape[:-1], 9., np.float32)
        for i in range(n - 1):
            a, d = P[i], P[i + 1] - P[i]; t = np.clip(((p - a) @ d) / max(1e-9, d @ d), 0, 1); v = p - a - t[..., None] * d; r = W[i] + (W[i + 1] - W[i]) * t
            if U is None: k = L(v) - r
            else:
                u = U[i] + (U[i + 1] - U[i]) * t[..., None]; h = H[i] + (H[i + 1] - H[i]) * t; e = (v * u).sum(-1); s = L(v - e[..., None] * u); q = np.sqrt((s / r) ** 2 + (e / h) ** 2); g = np.sqrt((s / r ** 2) ** 2 + (e / h ** 2) ** 2); k = q * (q - 1) / np.maximum(g, 1e-6)
            o = np.minimum(o, k)
        return o
    m = max(W.max(), H.max()); f.bb = (P.min(0) - m, P.max(0) + m); return f
def cone(a, b, ra, rb, n=8): return strand([a, [(x + y) / 2 for x, y in zip(a, b)], b], lambda t: ra + (rb - ra) * t, n=n)
def lathe(prof, y0, y1, sq=1, round_=.012, c=(0, 0)):
    """prof(y, 각도) → 반지름"""
    def f(p):
        x, z = p[..., 0] - c[0], (p[..., 2] - c[1]) / sq; r = np.hypot(x, z); q = (r - prof(p[..., 1], np.arctan2(z, x))) * .8; y = np.abs(p[..., 1] - (y0 + y1) / 2) - (y1 - y0) / 2
        a, b = q + round_, y + round_; return np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - round_
    m = max(float(np.max(prof(np.full(64, y, np.float32), np.linspace(-3.14, 3.14, 64)))) for y in np.linspace(y0, y1, 9)); f.bb = (A([c[0] - m, y0, c[1] - m * sq]), A([c[0] + m, y1, c[1] + m * sq])); return f
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / max(k, 1e-6); return np.minimum(a, b) - h * h * k * .25
def add(k, *F):
    F = [f for f in F if f]
    def f(p):
        o = F[0](p)
        for g in F[1:]: o = smin(o, g(p), k)
        return o
    f.bb = (np.min([g.bb[0] for g in F], 0), np.max([g.bb[1] for g in F], 0)); return f
def cut(a, b, k=.02):
    f = lambda p: -smin(-a(p), b(p), k); f.bb = a.bb; return f
def both(a, b, k=.02):
    f = lambda p: -smin(-a(p), -b(p), k); f.bb = a.bb; return f
def grow(a, d):
    f = lambda p: a(p) - d; f.bb = (a.bb[0] - d, a.bb[1] + d); return f
def half(n, d):
    """n·p < d 쪽"""
    n = A(n) / np.linalg.norm(n); f = lambda p: p @ A(n) - d; f.bb = (A([-9] * 3), A([9] * 3)); return f
def dent(a, g):
    f = lambda p: a(p) + g(p); f.bb = a.bb; return f
def mir(f):
    """왼쪽도 똑같이"""
    g = lambda p: np.minimum(f(p), f(p * A([-1, 1, 1]))); x = max(abs(f.bb[0][0]), abs(f.bb[1][0])); g.bb = (A([-x, *f.bb[0][1:]]), A([x, *f.bb[1][1:]])); return g

# ── 면으로 바꾸기 ──
def grid(f, P):
    o = np.empty(P.shape[0], np.float32)
    for i in range(0, len(P), 400000): o[i:i + 400000] = f(P[i:i + 400000])
    return o
def normals(f, V, e=.004):
    n = np.stack([grid(f, V + d) - grid(f, V - d) for d in A(np.eye(3)) * e], -1); return n / (L(n)[:, None] + 1e-9)
def mesh(f, h=.014, tris=900):
    lo, hi = f.bb[0] - h * 2.5, f.bb[1] + h * 2.5; N = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(N[i]) * h for i in range(3)]
    K = 4; cx = [x[::K] if (len(x) - 1) % K == 0 else np.append(x[::K], x[-1]) for x in ax]; G = np.stack(np.meshgrid(*cx, indexing='ij'), -1).astype(np.float32); w = grid(f, G.reshape(-1, 3)).reshape(G.shape[:3]) # 성기게 훑고
    near = np.abs(w) < h * K * 2.1; B = np.zeros([len(x) - 1 for x in cx], bool); sg = w < 0
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1): c = (slice(i, i - 1 or None), slice(j, j - 1 or None), slice(k, k - 1 or None)); B |= near[c]
    v = np.repeat(np.repeat(np.repeat(w, K, 0), K, 1), K, 2)[:N[0], :N[1], :N[2]].copy(); M = np.repeat(np.repeat(np.repeat(B, K, 0), K, 1), K, 2); M = np.pad(M, [(0, max(0, n - m)) for n, m in zip(N, M.shape)], mode='edge')[:N[0], :N[1], :N[2]]; I = np.argwhere(M) # 겉면 근처만 촘촘히
    v[M] = grid(f, np.stack([ax[d][I[:, d]] for d in range(3)], -1).astype(np.float32))
    V, F, _, _ = marching_cubes(v, 0., spacing=(h,) * 3); V = V + lo; F = F[:, ::-1]
    m = bpy.data.meshes.new('m'); m.from_pydata(V.tolist(), [], F.tolist()); o = bpy.data.objects.new('o', m); bpy.context.collection.objects.link(o)
    if len(F) > tris:
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / len(F)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = e.to_mesh(); q.calc_loop_triangles(); V = A([x.co for x in q.vertices]); F = np.array([t.vertices for t in q.loop_triangles], int); e.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
    for _ in range(2): # 깎인 점을 다시 원래 겉면에 붙인다
        n = normals(f, V); V = V - n * np.clip(grid(f, V), -h, h)[:, None]
    n = normals(f, V); a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; s = (np.cross(b - a, c - a) * (n[F[:, 0]] + n[F[:, 1]] + n[F[:, 2]])).sum(-1); F[s < 0] = F[s < 0][:, ::-1]
    return V, n, F
OUT = {}; _r = np.random.default_rng(3); _d = _r.normal(size=(40, 3)); DIRS = _d / np.linalg.norm(_d, axis=1)[:, None]
WORK = int(os.environ.get('PART', -1)); ONLY = re.compile(os.environ.get('ONLY', '.'))
TMP = ''; T0 = [0.]
def mine(name): # 먼저 집는 쪽이 빚는다
    if not ONLY.search(name): return False
    try: os.close(os.open(os.path.join(TMP, name + '.lock'), os.O_CREAT | os.O_EXCL)); T0[0] = time.time(); return True
    except FileExistsError: return False
def keep(name): pickle.dump(OUT[name], open(os.path.join(TMP, name + '.pkl'), 'wb')); print('%s 점 %d 면 %d %.0f초' % (name, len(OUT[name]['p']), len(OUT[name]['i']), time.time() - T0[0]), flush=True)
def part(name, *S, ao=.34, tint=None):
    """S: (색 이름, 모양, 삼각형 수, 촘촘함)"""
    if not mine(name): return
    P, N, C, I, n = [], [], [], [], 0; names = []
    for s in S:
        c, f, t, h = (*s, *(900, .014)[len(s) - 2:])[:4] if len(s) < 4 else s; V, M, F = mesh(f, h, t); names.append(c) if c not in names else 0
        P.append(V); N.append(M); C += [names.index(c)] * len(V); I.append(F + n); n += len(V)
    P, N, I = np.vstack(P), np.vstack(N), np.vstack(I); T = BVHTree.FromPolygons(P.tolist(), I.tolist()); sh = np.ones(n)
    for i in range(n):
        m = N[i]; o = Vector(P[i] + m * .012); hit = w = 0.
        for d in DIRS:
            k = d @ m
            if k < 0: d, k = -d, -k
            w += k; r = T.ray_cast(o, Vector(d), ao)
            if r[0] is not None: hit += k * (1 - r[3] / ao)
        sh[i] = 1 - .62 * hit / w
    if tint: sh = sh * tint(P, N, np.array(C), names)
    OUT[name] = dict(c=names, p=P, n=N, k=np.array(C), a=sh, i=I); keep(name)
def decal(name, f, U, Vr, nu, nv, z0=.8, sign=1, off=.004):
    """겉면에 붙는 그림 자리. 앞(또는 뒤)에서 본 모습으로 그림을 입힌다"""
    if not mine(name): return
    u, v = np.meshgrid(np.linspace(*U, nu), np.linspace(*Vr, nv)); P = np.stack([u.ravel(), v.ravel(), np.full(u.size, z0 * sign)], -1).astype(np.float32)
    for _ in range(90): P[:, 2] -= sign * np.clip(grid(f, P), 0, .05) * .7
    n = normals(f, P); P = P + n * off; i = np.arange(nu * nv).reshape(nv, nu); a, b, c, d = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(); F = np.vstack([np.stack([a, b, d], -1), np.stack([a, d, c], -1)])
    if sign < 0: F = F[:, ::-1]
    uv = np.stack([(u.ravel() - U[0]) / (U[1] - U[0]), (v.ravel() - Vr[0]) / (Vr[1] - Vr[0])], -1)
    if sign < 0: uv[:, 0] = 1 - uv[:, 0]
    OUT[name] = dict(c=['x'], p=P, n=n, k=np.zeros(len(P), int), a=np.ones(len(P)), i=F, uv=uv); keep(name)
def run(file, build, path, var):
    """네 묶음으로 나눠 함께 빚는다. 뒤에 이름(정규식)을 주면 그것만 다시 빚는다"""
    global TMP
    TMP = tmp = os.path.join(tempfile.gettempdir(), 'naru_' + var); os.makedirs(tmp, exist_ok=True)
    if WORK >= 0: return build()
    for k in os.listdir(tmp): os.remove(os.path.join(tmp, k)) if k.endswith('.lock') else 0
    env = dict(os.environ, ONLY=sys.argv[1] if len(sys.argv) > 1 else '.'); ps = [subprocess.Popen([sys.executable, file], env=dict(env, PART=str(i))) for i in range(4)]; bad = [p.wait() for p in ps]; assert not any(bad), bad
    for k in sorted(k for k in os.listdir(tmp) if k.endswith('.pkl')): OUT[k[:-4]] = pickle.load(open(os.path.join(tmp, k), 'rb'))
    save(path, var)
def save(path, var):
    o = {}
    for k, m in OUT.items():
        P = m['p']; lo, hi = P.min(0), P.max(0); s = np.maximum(hi - lo, 1e-6); n = len(P); assert n < 65536
        b = b''.join([np.round((P - lo) / s * 65535).astype('<u2').tobytes(), m['i'].astype('<u2').tobytes(), np.round(m['n'] * 127).astype('i1').tobytes(), m['k'].astype('u1').tobytes(), np.round(np.clip(m['a'] / 1.5, 0, 1) * 255).astype('u1').tobytes(), np.round(m['uv'] * 255).astype('u1').tobytes() if 'uv' in m else b''])
        o[k] = [n, len(m['i']) * 3, [round(float(x), 4) for x in [*lo, *s]], m['c'], base64.b64encode(b).decode()]
    t = "'use strict';\n// art3d/의 도구로 빚은 모델. 손으로 고치지 않는다\nconst %s = %s;\n" % (var, json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('],"', '],\n"')); open(path, 'w').write(t); print(path, len(t) // 1024, 'KB')
