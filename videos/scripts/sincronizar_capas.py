#!/usr/bin/env python3
"""Copia as capas em alta (capas/ na raiz, 1707x2560) para videos/public/capas/.

Os templates usam a cópia local (livros.json › capa = "capas/<arquivo>.jpg"),
para o render não depender de internet. Rodar de qualquer lugar:
    python3 videos/scripts/sincronizar_capas.py
Se faltar alguma capa na raiz, baixa da Amazon pelo campo capa_amazon.
"""
import json
import pathlib
import shutil
import subprocess

videos = pathlib.Path(__file__).resolve().parent.parent
raiz = videos.parent
destino = videos / "public" / "capas"
destino.mkdir(parents=True, exist_ok=True)
for livro in json.loads((raiz / "livros.json").read_text())["livros"]:
    capa = livro.get("capa")
    if not capa:
        continue
    original = raiz / capa
    if not original.exists() and livro.get("capa_amazon"):
        original.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["curl", "-sfL", "-o", str(original), livro["capa_amazon"]], check=True)
        print("baixada", original.name)
    alvo = destino / original.name
    if not alvo.exists() or alvo.stat().st_mtime < original.stat().st_mtime:
        shutil.copy2(original, alvo)
        print("copiada", alvo.name)
