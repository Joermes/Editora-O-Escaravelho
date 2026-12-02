#!/usr/bin/env python3
"""Stories contínuos: "post novo no feed" (um por post da fila ainda não postado) e "conversa com o leitor".

Uso (de dentro de videos/): CHROMIUM=<chromium> python3 scripts/gerar_stories_feed.py --inicio 10 --postados 9,18,22,23,26,29,32,40,43
Chamadas curtas em src/stories/feed.json; as conversas em src/stories/Stories.tsx (CONVERSAS).
Saída: ../instagram/stories/<nn>-post-<NN>-<slug>/ e <nn>-conversa-<id>/, cada uma com story.png e legenda.txt.
"""
import json, pathlib, shutil, subprocess, sys, tempfile
from PIL import Image

videos = pathlib.Path(__file__).resolve().parent.parent
raiz = videos.parent
fila = json.loads((raiz / "instagram" / "fila.json").read_text())["fila"]
feed = json.loads((videos / "src" / "stories" / "feed.json").read_text())
destino = raiz / "instagram" / "stories"
tmp_pub = videos / "public" / "_stories"
tmp_pub.mkdir(parents=True, exist_ok=True)
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
inicio = int(arg("--inicio", "10"))
postados = {int(x) for x in arg("--postados", "").split(",") if x}
chromium = arg("--chromium", None) or __import__("os").environ.get("CHROMIUM")

def dur(v):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(v)]).decode())

# 1) imagens dos posts
itens = []
for n, item in enumerate(fila, start=1):
    if str(n) not in feed["posts"] or n in postados:
        continue
    pasta = next(iter(sorted((raiz / "instagram" / "fila").glob(f"{n:02d}-{item['slug']}"))), None)
    if pasta is None:
        print("sem pasta no main, pulando:", n, item["slug"])
        continue
    alvo = tmp_pub / f"feed-{n}.jpg"
    if (pasta / "01.jpg").exists():
        Image.open(pasta / "01.jpg").convert("RGB").save(alvo, quality=90)
        tipo = item["tipo"]
    else:
        video = pasta / "reels.mp4"
        t = feed["quadro"].get(str(n), 0 if "video_b" in item else round(dur(video) * 0.4, 2))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", str(video), "-frames:v", "1", "-q:v", "2", str(alvo)], check=True)
        tipo = "documentario" if item.get("externo") or item["slug"].startswith("doc-") else "reels"
    itens.append((n, item, tipo))

pacote = tempfile.mkdtemp(prefix="stories-feed-")
subprocess.run(["npx", "remotion", "bundle", "src/index.ts", "--out-dir", pacote], cwd=videos, check=True, capture_output=True)

def render(comp, props, arquivo):
    arquivo.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["npx", "remotion", "still", pacote, comp, str(arquivo), "--image-format=png", "--log=error", f"--props={json.dumps(props)}"]
    if chromium:
        cmd += ["--browser-executable", chromium]
    subprocess.run(cmd, cwd=videos, check=True)

k = inicio
for n, item, tipo in itens:
    pasta = destino / f"{k:02d}-post-{n:02d}-{item['slug']}"
    if pasta.exists():
        shutil.rmtree(pasta)
    render(f"Story-post-{n}", {"n": n, "tipo": tipo}, pasta / "story.png")
    (pasta / "legenda.txt").write_text(
        f"Story \"post novo\" do post {n:02d} da fila ({item['slug']}, {tipo}).\n"
        f"Chamada no story: {feed['posts'][str(n)]}\n"
        "Figurinha de LINK (colar na faixa livre do terço de baixo): link: post do feed\n"
        "(depois de postar, copie o link do post: ··· › Copiar link). Publicar no mesmo dia do post.\n", encoding="utf-8")
    k += 1

CONVERSAS = [
    ("russo-ou-alemao", "ENQUETE com duas opções: \"Russo\" e \"Alemão\""),
    ("um-ou-varios", "ENQUETE com duas opções: \"Um por vez\" e \"Vários ao mesmo tempo\""),
    ("mesa-de-cabeceira", "CAIXA DE PERGUNTAS, com o texto: \"Qual clássico está na sua mesa de cabeceira?\""),
    ("curto-ou-calhamaco", "ENQUETE com duas opções: \"Curto\" e \"Calhamaço\""),
]
for cid, figurinha in CONVERSAS:
    pasta = destino / f"{k:02d}-conversa-{cid}"
    if pasta.exists():
        shutil.rmtree(pasta)
    render(f"Story-conversa-{cid}", {"id": cid}, pasta / "story.png")
    (pasta / "legenda.txt").write_text(
        "Story de conversa com o leitor (sem venda, sem link).\n"
        f"Figurinha (colar na faixa livre do terço de baixo): {figurinha}\n"
        "Pode postar em qualquer dia; um por dia rende mais que os quatro juntos.\n", encoding="utf-8")
    k += 1
print("stories até o", k - 1)
