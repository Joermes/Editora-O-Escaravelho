#!/usr/bin/env python3
"""Folha de revisão do gancho: o quadro 0 e o quadro de 1,5 s de cada Reels, lado a lado.

Uso (de dentro de videos/): python3 scripts/folha_gancho.py <saida.jpg> <rótulo>=<video.mp4> [...]
Regras do gancho em docs/PLANO_INSTAGRAM.md: o quadro 0 já é o melhor quadro (claro, texto grande)
e em 1,5 s o espectador sabe o conflito ou a promessa.
"""
import subprocess, sys, tempfile, pathlib
from PIL import Image, ImageDraw, ImageFont

saida, pares = sys.argv[1], [a.split("=", 1) for a in sys.argv[2:]]
L, A, M, TOPO = 405, 720, 18, 64
fonte = None
for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]:
    if pathlib.Path(f).exists():
        fonte = ImageFont.truetype(f, 24)
        break
COLUNAS = 2  # Reels por linha (cada um ocupa dois quadros)
linhas = (len(pares) + COLUNAS - 1) // COLUNAS
folha = Image.new("RGB", (COLUNAS * (2 * L + 3 * M), linhas * (TOPO + A + M)), (24, 24, 24))
d = ImageDraw.Draw(folha)
with tempfile.TemporaryDirectory() as tmp:
    for i, (rotulo, video) in enumerate(pares):
        x0 = (i % COLUNAS) * (2 * L + 3 * M) + M
        y0 = (i // COLUNAS) * (TOPO + A + M)
        d.text((x0, y0 + 8), rotulo, fill=(240, 230, 200), font=fonte)
        for k, (t, nome) in enumerate([(0, "quadro 0"), (1.5, "1,5 s")]):
            q = f"{tmp}/{i}-{k}.png"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", video, "-frames:v", "1", q], check=True)
            folha.paste(Image.open(q).convert("RGB").resize((L, A)), (x0 + k * (L + M), y0 + TOPO))
            d.text((x0 + k * (L + M) + 6, y0 + 36), nome, fill=(215, 165, 91), font=fonte)
folha.save(saida, quality=90)
print(saida, folha.size)
