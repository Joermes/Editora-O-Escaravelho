#!/usr/bin/env python3
"""Baixa as capas do catálogo (src/livros.json › capa) para public/capas/<numero>.jpg.

Os templates usam a cópia local, para o render não depender de internet.
Rodar de dentro de videos/: python3 scripts/baixar_capas.py
"""
import json
import pathlib
import subprocess

raiz = pathlib.Path(__file__).resolve().parent.parent
destino = raiz / "public" / "capas"
destino.mkdir(parents=True, exist_ok=True)
for livro in json.loads((raiz / "src" / "livros.json").read_text())["livros"]:
    url = livro.get("capa")
    if not url:
        continue
    alvo = destino / f"{livro['numero']}.jpg"
    if alvo.exists():
        continue
    subprocess.run(["curl", "-sfL", "-o", str(alvo), url], check=True)
    print("baixada", alvo.name)
