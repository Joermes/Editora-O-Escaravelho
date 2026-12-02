#!/usr/bin/env python3
"""Acha, na forma de onda da narração, o ponto mais silencioso perto de cada `pausa` do roteiro
e grava em src/narracao/<id>.json › cortes ({id da batida: segundos}). O vídeo corta a voz ali
(e não no meio do intervalo informado pelo ElevenLabs, que às vezes cai em cima da fala).
Uso (de dentro de videos/): python3 scripts/cortes_pausa.py <id-do-documentário>"""
import json, pathlib, subprocess, sys
import numpy as np

raiz = pathlib.Path(__file__).resolve().parent.parent
ident = sys.argv[1]
doc = next(d for d in json.loads((raiz / "src/documentarios.json").read_text())["documentarios"] if d["id"] == ident)
arq = raiz / "src/narracao" / f"{ident}.json"
nar = json.loads(arq.read_text())
sr = 16000
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(raiz / "public" / nar["arquivo"]), "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"], capture_output=True, check=True).stdout
a = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
jan = int(0.03 * sr)  # 30 ms em volta do ponto de corte
def db(t0, t1):
    # só pontos em fronteira de quadro (1/30 s): o vídeo corta o áudio em quadros inteiros
    melhor = (1e9, t0)
    q0, q1 = int(np.ceil(t0 * 30)), int(np.floor(t1 * 30))
    for q in range(q0, q1 + 1):
        t = q / 30
        i = int(t * sr)
        s = a[max(0, i - jan // 2): i + jan // 2]
        v = 20 * np.log10(float(np.sqrt(np.mean(s ** 2)) + 1e-9))
        if v < melhor[0]:
            melhor = (v, t)
    return melhor
cortes = {}
for i, b in enumerate(doc["roteiro"]):
    if i and b.get("pausa"):
        fa, ib = nar["batidas"][i - 1]["fim"], nar["batidas"][i]["inicio"]
        nivel, t = db(fa - 0.15, ib + 0.15)
        cortes[b["id"]] = round(t, 3)
        aviso = "" if nivel < -38 else "  ATENÇÃO: sem silêncio claro; a fala emenda aqui"
        print(f"{b['id']:10s} intervalo {fa:.3f}–{ib:.3f}  corte {t:.3f}  ({nivel:.1f} dB){aviso}")
nar["cortes"] = cortes
arq.write_text(json.dumps(nar, ensure_ascii=False, indent=1) + "\n")
