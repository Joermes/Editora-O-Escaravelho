#!/usr/bin/env python3
"""Monta a fila de posts: instagram/fila/<NN>-<slug>/ com os arquivos prontos e legenda.txt, e docs/legendas/fila.md.

Uso (de dentro de videos/): CHROMIUM=<chromium> python3 scripts/publicar_fila.py [--rerender] [--so 28,35,41]
Lê ../instagram/fila.json. Itens com "post" usam out/carrosseis/<post>/ (renderiza com fatiar_carrossel.py se faltar);
itens com "video" copiam o MP4. Numeração (NN) segue a ordem da fila.
"""
import json
import os
import pathlib
import shutil
import subprocess
import sys

videos = pathlib.Path(__file__).resolve().parent.parent
raiz = videos.parent
fila = json.loads((raiz / "instagram" / "fila.json").read_text())["fila"]
destino = raiz / "instagram" / "fila"
destino.mkdir(parents=True, exist_ok=True)
linhas = [
    "# Fila de posts do Instagram",
    "",
    "Ordem sugerida de publicação (de cima para baixo). Cada post está em `instagram/fila/<NN>-<slug>/`:",
    "imagens `01.jpg, 02.jpg…` (1080×1350, na ordem do carrossel) ou `reels.mp4` (1080×1920), e `legenda.txt`.",
    "Gerado por `videos/scripts/publicar_fila.py` a partir de `instagram/fila.json`.",
    "",
    "| Nº | Post | Formato | Arquivos | Observação |",
    "| --- | --- | --- | --- | --- |",
]
# --so 28,35,41: refaz só esses posts; os outros (já postados ou sem mudança) ficam como estão na pasta
so = None
if "--so" in sys.argv:
    so = {int(x) for x in sys.argv[sys.argv.index("--so") + 1].split(",")}
for n, item in enumerate(fila, start=1):
    pasta = destino / f"{n:02d}-{item['slug']}"
    # "externo": a pasta é feita e mantida por outro chat (os documentários); aqui só entra no índice
    # "cancelado": vetado, fica só no histórico (a pasta não é refeita)
    if item.get("externo") or item.get("cancelado") or (so is not None and n not in so):
        if (pasta / "reels.mp4").exists():
            dur = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pasta / "reels.mp4")]).decode().strip()
            qtd = f"MP4, {float(dur):.0f} s"
        else:
            k = len(list(pasta.glob("[0-9][0-9].jpg")))
            qtd = f"{k} imagens" if k > 1 else "1 imagem"
        linhas.append(f"| {n:02d} | `{pasta.name}` | {item['tipo']} | {qtd} | {item.get('nota', '')} |")
        continue
    if pasta.exists():
        shutil.rmtree(pasta)
    pasta.mkdir(parents=True)
    if "post" in item:
        origem = videos / "out" / "carrosseis" / item["post"]
        if "--rerender" in sys.argv or not origem.exists():
            subprocess.run([sys.executable, "scripts/fatiar_carrossel.py", "--post", item["post"]], cwd=videos, check=True, env=os.environ)
        arquivos = sorted(origem.glob("[0-9][0-9].jpg"))
        for a in arquivos:
            shutil.copy2(a, pasta / a.name)
        qtd = f"{len(arquivos)} imagens" if len(arquivos) > 1 else "1 imagem"
    else:
        # vídeo recomprimido uma vez (H.264, CRF 19, faststart); áudio copiado sem recomprimir
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(videos / item["video"]), "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", str(pasta / "reels.mp4")], check=True)
        dur = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pasta / "reels.mp4")]).decode().strip()
        qtd = f"MP4, {float(dur):.0f} s"
    # segunda abertura (teste A/B) e legenda alternativa, quando o item tiver
    if "video_b" in item:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(videos / item["video_b"]), "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", str(pasta / "reels_b.mp4")], check=True)
    if "legenda_b" in item:
        (pasta / "legenda_b.txt").write_text(item["legenda_b"].strip() + "\n", encoding="utf-8")
    (pasta / "legenda.txt").write_text(item["legenda"].strip() + "\n", encoding="utf-8")
    linhas.append(f"| {n:02d} | `{pasta.name}` | {item['tipo']} | {qtd} | {item.get('nota', '')} |")
linhas += ["", "## Legendas", ""]
for n, item in enumerate(fila, start=1):
    linhas += [f"### {n:02d} · {item['slug']}", "", item["legenda"].strip(), ""]
    if "legenda_b" in item:
        linhas += ["Legenda alternativa (abertura B):", "", item["legenda_b"].strip(), ""]
(raiz / "docs" / "legendas" / "fila.md").write_text("\n".join(linhas) + "\n", encoding="utf-8")
print(len(fila), "posts em", destino)
