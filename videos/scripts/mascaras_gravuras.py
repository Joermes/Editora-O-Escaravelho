#!/usr/bin/env python3
"""Converte as gravuras do miolo (traço escuro sobre branco) em máscaras WebP só com alfa.

Assim o traço pode ser pintado de qualquer cor (dourado sobre o verde, sépia sobre o papel).
Uso (de dentro de videos/): python3 scripts/mascaras_gravuras.py
Lê public/ilustracoes/bunte-steine/*.jpg, grava public/ilustracoes/mascaras/<nome>.webp (só o que mudou).
"""
import pathlib

from PIL import Image, ImageOps

raiz = pathlib.Path(__file__).resolve().parent.parent
origem = raiz / "public" / "ilustracoes" / "bunte-steine"
destino = raiz / "public" / "ilustracoes" / "mascaras"
destino.mkdir(parents=True, exist_ok=True)
for jpg in sorted(origem.glob("*.jpg")):
    alvo = destino / (jpg.stem + ".webp")
    if alvo.exists() and alvo.stat().st_mtime >= jpg.stat().st_mtime:
        continue
    with Image.open(jpg) as im:
        cinza = ImageOps.autocontrast(im.convert("L"), cutoff=1)
        cinza.thumbnail((1400, 1400), Image.LANCZOS)
        alfa = ImageOps.invert(cinza).point(lambda v: 0 if v < 18 else min(255, int(v * 1.25)))
        rgba = Image.new("RGBA", cinza.size, (255, 255, 255, 0))
        rgba.putalpha(alfa)
        rgba.save(alvo, "WEBP", quality=88, method=6)
    print("máscara", alvo.name)
