#!/usr/bin/env python3
"""Gera uma ilustração de cenário (estilo gravura) com o Gemini e recorta em camadas.

uso: python3 scripts/gerar_arte.py <nome> <proporção> "<descrição em inglês>" [--janelas]

Saída em public/cenario/: <nome>.webp (recorte com corpo de papel e traço) e,
com --janelas, <nome>_luz.webp (máscara das janelas acesas, pintadas de vermelho no original).
A chave vem do proxy do ambiente; nunca vai para arquivo. O original fica em arte_bruta/ (fora do git).
"""
import base64, json, sys, urllib.request, pathlib
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageChops

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ESTILO = ("Fine 19th-century steel engraving / etching illustration, black ink cross-hatching on pure white paper, "
          "in the manner of Victorian book illustration. The subject is a single isolated cut-out on a completely "
          "pure white (#FFFFFF) empty background: no sky, no ground plane, no frame, no border, no text, no signature. "
          "The whole subject fits inside the image with a white margin on every side. ")
JANELAS = "Every lit window is filled with flat solid pure red (#FF0000), with no other red anywhere. "

def gerar(nome, proporcao, descricao, janelas):
    corpo = {"contents": [{"parts": [{"text": ESTILO + (JANELAS if janelas else "") + descricao}]}],
             "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": proporcao, "imageSize": "2K"}}}
    req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image:generateContent",
                                 data=json.dumps(corpo).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": "proxy"})
    r = json.load(urllib.request.urlopen(req, timeout=300))
    for p in r["candidates"][0]["content"]["parts"]:
        if "inlineData" in p:
            bruta = RAIZ / "arte_bruta"; bruta.mkdir(exist_ok=True)
            (bruta / f"{nome}.png").write_bytes(base64.b64decode(p["inlineData"]["data"]))
            return bruta / f"{nome}.png"
    raise SystemExit(json.dumps(r)[:600])

def recortar(arq, nome, janelas):
    im = Image.open(arq).convert("RGB")
    r, g, b = im.split()
    luz = None
    if janelas:
        # vermelho puro = janela acesa
        verm = ImageChops.subtract(r, ImageChops.lighter(g, b)).point(lambda v: 255 if v > 90 else 0)
        luz = verm.filter(ImageFilter.MaxFilter(3))
        # no desenho-base a janela vira papel claro
        im.paste((250, 244, 228), mask=luz.filter(ImageFilter.MaxFilter(5)))
    cinza = ImageOps.grayscale(im)
    tinta = cinza.point(lambda v: 255 if v < 215 else 0)
    if luz:
        tinta = ImageChops.lighter(tinta, luz)
    t = ImageOps.expand(tinta, 30, 0).filter(ImageFilter.MaxFilter(25))
    f = t.copy(); ImageDraw.floodfill(f, (0, 0), 128)
    f = f.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(25))
    sil = ImageOps.crop(f, 30).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    caixa = sil.point(lambda v: 255 if v > 20 else 0).getbbox()
    # papel creme multiplicado pelo desenho
    papel = Image.new("RGB", im.size, (243, 236, 221))
    arte = ImageChops.multiply(papel, Image.merge("RGB", [cinza] * 3))
    arte.putalpha(sil)
    destino = RAIZ / "public" / "cenario"; destino.mkdir(parents=True, exist_ok=True)
    arte.crop(caixa).save(destino / f"{nome}.webp", quality=88, method=6)
    if luz:
        m = Image.new("RGBA", im.size, (255, 255, 255, 0)); m.putalpha(luz.filter(ImageFilter.GaussianBlur(0.8)))
        m.crop(caixa).save(destino / f"{nome}_luz.webp", quality=88, method=6)
    print(nome, arte.crop(caixa).size)

if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    jan = "--janelas" in sys.argv
    arq = RAIZ / "arte_bruta" / f"{a[0]}.png"
    if "--so-recorte" not in sys.argv:
        arq = gerar(a[0], a[1], a[2], jan)
    recortar(arq, a[0], jan)
