#!/usr/bin/env python3
"""Renderiza um carrossel (painel único) e corta em slides 1080×1350 prontos para o Instagram.

Uso (de dentro de videos/): python3 scripts/fatiar_carrossel.py <id> [<id> ...] | --todos
                           python3 scripts/fatiar_carrossel.py --post <id> [<id> ...]   (carrosséis autorais, src/carrossel/posts)
Precisa de um Chromium local: defina CHROMIUM=/caminho/do/chrome (ou deixe o Remotion achar o dele).
Grava out/carrosseis/<id>/01.jpg, 02.jpg… e out/carrosseis/<id>/painel.jpg (visão geral).
"""
import json
import os
import pathlib
import subprocess
import sys

from PIL import Image

raiz = pathlib.Path(__file__).resolve().parent.parent
dados = json.loads((raiz / "src" / "carrosseis.json").read_text())["carrosseis"]
POST = "--post" in sys.argv
args = [a for a in sys.argv[1:] if not a.startswith("--")]
ids = [c["id"] for c in dados] if "--todos" in sys.argv else args
for ident in ids:
    pasta = raiz / "out" / "carrosseis" / ident
    pasta.mkdir(parents=True, exist_ok=True)
    painel = pasta / "painel.png"
    cmd = ["npx", "remotion", "still", "src/index.ts", f"Post-{ident}" if POST else f"Carrossel-{ident}", str(painel), "--log=error"]
    if os.environ.get("CHROMIUM"):
        cmd += ["--browser-executable", os.environ["CHROMIUM"]]
    subprocess.run(cmd, cwd=raiz, check=True)
    im = Image.open(painel).convert("RGB")
    n = im.width // 1080
    for k in range(n):
        im.crop((k * 1080, 0, (k + 1) * 1080, 1350)).save(pasta / f"{k + 1:02d}.jpg", quality=94, subsampling=0)
    im.resize((im.width // 3, im.height // 3), Image.LANCZOS).save(pasta / "painel.jpg", quality=88)
    painel.unlink()
    print(ident, n, "slides")
