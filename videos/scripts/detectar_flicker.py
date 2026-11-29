#!/usr/bin/env python3
"""Procura flicker num MP4: quadros cujo brilho médio salta e volta (pico isolado de 1 quadro).

Uso: python3 scripts/detectar_flicker.py out/<video>.mp4 [limiar=1.5]
Mostra os quadros suspeitos (número, tempo, brilho antes/no quadro/depois). Zero picos = ok.
Um corte de cena verdadeiro não aparece aqui, porque o brilho não volta no quadro seguinte.
"""
import subprocess
import sys

import numpy as np

mp4 = sys.argv[1]
limiar = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5
num, den = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", mp4]).decode().strip().strip(",").split("/")
fps = float(num) / float(den)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-vf", "scale=90:160,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
lum = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90).astype(np.float32).mean(axis=(1, 2))
picos = [
    i for i in range(1, len(lum) - 1)
    if (lum[i] - lum[i - 1]) * (lum[i] - lum[i + 1]) > 0
    and min(abs(lum[i] - lum[i - 1]), abs(lum[i] - lum[i + 1])) > limiar
    # o vizinho de depois volta perto do de antes: pico isolado, não o topo de uma curva de luz
    and abs(lum[i + 1] - lum[i - 1]) < 0.5 * min(abs(lum[i] - lum[i - 1]), abs(lum[i] - lum[i + 1]))
]
print(f"{mp4}: {len(lum)} quadros, {len(picos)} picos de flicker (limiar {limiar})")
for i in picos[:30]:
    print(f"  quadro {i} ({i / fps:.2f} s): {lum[i - 1]:.1f} → {lum[i]:.1f} → {lum[i + 1]:.1f}")
sys.exit(1 if picos else 0)
