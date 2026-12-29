# icone do Encanto celestial: o pergaminho dourado (itens2, 1) clareado, com asas da carga abencoada (itens3, 1) e uma estrela no lugar da espada
import cv2, numpy as np, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); le = lambda f: cv2.imread('site/ui/' + f + '.webp', cv2.IMREAD_UNCHANGED)
a = le('itens2'); c = a.shape[1] // 9; p = a[0:c, c:2 * c].copy(); b = le('itens3'); q = b.shape[1] // 4; w = b[0:q, q:2 * q].copy(); N = 224
p = cv2.resize(p, (N, N), interpolation=cv2.INTER_CUBIC); w = cv2.resize(w, (N, N), interpolation=cv2.INTER_CUBIC)
def sobre(d, s):
    al = s[..., 3:] / 255.; o = np.zeros_like(d, 'f4'); A = al + d[..., 3:] / 255. * (1 - al); o[..., :3] = (s[..., :3] * al + d[..., :3] * (d[..., 3:] / 255.) * (1 - al)) / np.maximum(A, 1e-4); o[..., 3:] = A * 255; return o.clip(0, 255).astype('u1')
def poe(im, esc, dx, dy):
    M = np.float32([[esc, 0, N / 2 * (1 - esc) + dx], [0, esc, N / 2 * (1 - esc) + dy]]); return cv2.warpAffine(im, M, (N, N), flags=cv2.INTER_AREA if esc < 1 else cv2.INTER_CUBIC)
# asas: so as laterais da carga, afastadas para sairem de tras do papel
e, d = w.copy(), w.copy(); m = int(N * .33); e[:, m:, 3] = 0; d[:, :N - m, 3] = 0
def pinta(im, H=None, sat=1., val=1.):
    h = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV).astype('f4'); 
    if H is not None: h[..., 0] = H
    h[..., 1] *= sat; h[..., 2] = np.clip(h[..., 2] * val, 0, 255); o = im.copy(); o[..., :3] = cv2.cvtColor(h.clip(0, 255).astype('u1'), cv2.COLOR_HSV2BGR); return o
e, d = [pinta(x, 100, .35, 1.12) for x in (e, d)]
f = np.zeros((N, N, 4), 'u1'); f = sobre(f, poe(e, 1.3, 40, -8)); f = sobre(f, poe(d, 1.3, -40, -8))
# papel claro azulado, rolos dourados
H = cv2.cvtColor(p[..., :3], cv2.COLOR_BGR2HSV); g = p.copy(); yy, xx = np.mgrid[0:N, 0:N]; dentro = (abs(xx - N * .5) < N * .27) & (abs(yy - N * .5) < N * .27); papel = cv2.GaussianBlur((dentro & (H[..., 2] > 95)).astype('f4'), (0, 0), 2)[..., None]
liso = np.zeros((N, N, 3), 'f4'); liso[:] = (255, 246, 226); liso *= (1 - .10 * np.abs(xx / N - .5) * 2)[..., None]; g[..., :3] = (g[..., :3] * (1 - papel) + liso * papel).clip(0, 255).astype('u1')
f = sobre(f, poe(g, .86, 0, 6))
def estrela(r1, r2, n, cx, cy, g0=0): return np.array([[cx + (r1 if k % 2 == 0 else r2) * np.sin(g0 + k * np.pi / n), cy - (r1 if k % 2 == 0 else r2) * np.cos(g0 + k * np.pi / n)] for k in range(2 * n)])
S = 4; L = np.zeros((N * S, N * S, 4), 'u1'); cx, cy = N * .5 * S, (N * .5 + 6) * S; PT = lambda v: v.astype(np.int32)
for r, cor in ((46, (90, 40, 20, 255)), (41, (255, 214, 120, 255))): cv2.fillPoly(L, [PT(estrela(r * S, r * .36 * S, 4, cx, cy))], cor, cv2.LINE_AA)
for r, cor in ((31, (90, 40, 20, 255)), (26, (90, 208, 255, 255))): cv2.fillPoly(L, [PT(estrela(r * S, r * .4 * S, 4, cx, cy, np.pi / 4))], cor, cv2.LINE_AA)
cv2.fillPoly(L, [PT(estrela(38 * S, 11 * S, 4, cx, cy))], (255, 236, 170, 255), cv2.LINE_AA); cv2.circle(L, (int(cx), int(cy)), 9 * S, (255, 255, 255, 255), -1, cv2.LINE_AA)
f = sobre(f, cv2.resize(L, (N, N), interpolation=cv2.INTER_AREA)); cv2.imwrite('site/ui/itens4.webp', cv2.resize(f, (160, 160), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 92])
v = np.full((N, N, 3), (90, 110, 90), 'f4'); al = f[..., 3:] / 255.; cv2.imwrite('/tmp/ceu.png', (f[..., :3] * al + v * (1 - al)).astype('u1'))
