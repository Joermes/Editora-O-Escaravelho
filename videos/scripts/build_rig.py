"""Recorta a máscara do logo em partes articuladas (rig do besouro e do raminho)
e re-vetoriza cada parte com potrace. Gera src/marca/rig.ts.

Uso: python3 scripts/build_rig.py /caminho/bin.png [debug.png]
Coordenadas internas em pixels da máscara (2508); saída no viewBox 1254 (S=0.5).
"""
import sys, json, os
import cv2, numpy as np, potrace

SRC = sys.argv[1] if len(sys.argv) > 1 else 'scripts/mascara_logo_2508.png'
DBG = sys.argv[2] if len(sys.argv) > 2 else None
S = 0.5
t = ((255 - cv2.imread(SRC, 0)) > 0)
H, W = t.shape
yy, xx = np.mgrid[0:H, 0:W]

def ell(cx, cy, rx, ry): return ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1
def disc(p, r): return (xx - p[0]) ** 2 + (yy - p[1]) ** 2 <= r * r
def lado(p, n):
    """semiplano: pontos q com (q-p).n > 0"""
    return (xx - p[0]) * n[0] + (yy - p[1]) * n[1] > 0

LT = 1466
above = t.copy(); above[LT:, :] = False
ring = ell(1933.5, 1251.5, 219.5, 219.5) & ~ell(1934.5, 1252.5, 169.5, 195.5)
rest = above & ~ring
n, lab, st, cen = cv2.connectedComponentsWithStats(rest.astype(np.uint8), 8)
ids = [i for i in range(1, n) if st[i][4] >= 15]
bes = [i for i in ids if cen[i][0] >= 640]
fol = [i for i in ids if cen[i][0] < 640]
C = lambda *ks: np.isin(lab, [bes[k] for k in ks])

# ---------- besouro ----------
J = dict(  # articulações (px da máscara)
    quadrilA=(1185, 1225), joelhoA=(968, 1290), tornozeloA=(832, 1432),
    quadrilB=(1085, 1280), joelhoB=(1058, 1312), tornozeloB=(1004, 1434),
    quadrilM=(1335, 1180), joelhoM=(1284, 1343), tornozeloM=(1209, 1440),
    cotovelo=(1535, 1108), maoLonge=(1630, 1085), pescoco=(1575, 985),
    dobradica=(1335, 905), corpo=(1250, 1250),
)
P = {}
P['corpo'] = C(0, 6, 7, 8, 12)
P['elitros'] = C(1, 3, 4)
P['cabeca'] = C(2)
P['maoLonge'] = C(5)
P['braco'] = C(9)
P['femurA'] = C(11)
P['tibiaA'] = C(13)
P['peA'] = C(16)
c14 = C(14); dB = disc(J['tornozeloB'], 13)
peB_reg = lado(J['tornozeloB'], (-1.0, 0.35))
P['tibiaB'] = c14 & (~peB_reg | dB)
P['peB'] = c14 & (peB_reg | dB)
P['tibiaM'] = C(10)
c15 = C(15); dM = disc(J['tornozeloM'], 11)
peM_reg = yy > J['tornozeloM'][1]
P['tarsoM'] = c15 & (~peM_reg | dM)
P['peM'] = c15 & (peM_reg | dM)

# ---------- raminho ----------
F = np.isin(lab, fol)
JF = dict(folhaTopo=(506, 1270), folhaEsq=(493, 1356), folhaDir=(553, 1356), folhaBaixa=(471, 1421))
reg = dict(
    folhaTopo=(yy < 1270) & (xx > 460) & (xx < 580),
    folhaEsq=(xx < 493) & (yy > 1255) & (yy < 1372),
    folhaDir=((xx > 541) & (yy < 1356) & (yy > 1240)) | ((xx > 557) & (yy < 1375) & (yy > 1240)),
    folhaBaixa=(xx < 471) & (yy > 1376),
)
haste = F.copy()
for k, r in reg.items():
    d = disc(JF[k], 9)
    P[k] = F & (r | d)
    haste &= ~r | d
P['haste'] = haste

def to_d(mask):
    bm = potrace.Bitmap(~mask)
    path = bm.trace(turdsize=4, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.0, opticurve=True, opttolerance=0.2)
    out = []
    f = lambda p: f"{p.x*S:.2f},{p.y*S:.2f}"
    for c in path:
        out.append("M" + f(c.start_point))
        for seg in c:
            if seg.is_corner: out.append("L" + f(seg.c) + " L" + f(seg.end_point))
            else: out.append("C" + f(seg.c1) + " " + f(seg.c2) + " " + f(seg.end_point))
        out.append("Z")
    return " ".join(out)

# conferência: a união das partes tem de ser exatamente besouro + folhas
uni = np.zeros_like(t)
for m in P.values(): uni |= m
alvo = np.isin(lab, ids)
print('pixels fora da união:', int((alvo & ~uni).sum()), '| sobrando:', int((uni & ~alvo).sum()), file=sys.stderr)

here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '..', 'src', 'marca', 'rig.ts')
with open(out, 'w') as fh:
    fh.write('// Gerado por scripts/build_rig.py a partir da máscara do logo. Não editar à mão.\n')
    fh.write('// Partes articuladas do besouro e do raminho, no viewBox 0 0 1254 1254.\n\n')
    fh.write('export type Ponto = {x: number; y: number};\n\n')
    fh.write('export const JUNTAS = {\n')
    for k, (x, y) in {**J, **JF}.items(): fh.write(f'  {k}: {{x: {x*S}, y: {y*S}}},\n')
    fh.write('} as const satisfies Record<string, Ponto>;\n\n')
    fh.write('export const PARTES = {\n')
    for k, m in P.items(): fh.write(f'  {k}: {json.dumps(to_d(m))},\n')
    fh.write('} as const;\n')

if DBG:
    rng = np.random.RandomState(5)
    img = np.full((H, W, 3), 255, np.uint8)
    for k, m in P.items():
        col = rng.randint(40, 210, 3)
        img[m] = (img[m] * 0.35 + col * 0.65).astype(np.uint8)  # sobreposições ficam mais escuras
    for k, (x, y) in {**J, **JF}.items():
        cv2.circle(img, (int(x), int(y)), 5, (0, 0, 255), -1)
    cv2.imwrite(DBG, img[1040:1490, 300:1840])
