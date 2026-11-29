#!/usr/bin/env python3
"""Folha de contato de um MP4: N quadros espaçados por igual, numa grade (para revisar antes de entregar).

Uso: python3 scripts/folha_de_quadros.py out/<video>.mp4 [n=12] [colunas=6]
Grava out/quadros_<video>.jpg. Precisa de ffmpeg e Pillow.
"""
import pathlib
import subprocess
import sys
import tempfile

from PIL import Image

mp4 = pathlib.Path(sys.argv[1])
n = int(sys.argv[2]) if len(sys.argv) > 2 else 12
colunas = int(sys.argv[3]) if len(sys.argv) > 3 else 6
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp4)]))
quadros = []
with tempfile.TemporaryDirectory() as tmp:
    for i in range(n):
        alvo = pathlib.Path(tmp) / f"{i}.jpg"
        t = dur * (i + 0.5) / n
        subprocess.run(["ffmpeg", "-v", "quiet", "-y", "-ss", f"{t:.2f}", "-i", str(mp4), "-frames:v", "1", "-vf", "scale=360:-1", str(alvo)], check=True)
        quadros.append(Image.open(alvo).copy())
w, h = quadros[0].size
linhas = -(-n // colunas)
folha = Image.new("RGB", (w * colunas, h * linhas))
for i, q in enumerate(quadros):
    folha.paste(q, ((i % colunas) * w, (i // colunas) * h))
saida = mp4.parent / f"quadros_{mp4.stem}.jpg"
folha.save(saida, quality=88)
print(saida)
