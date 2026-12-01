#!/usr/bin/env python3
"""Renderiza os stories e as capas de destaque (PNG 1080×1920) em ../instagram/stories/<nn>-<slug>/.

Uso (de dentro de videos/): CHROMIUM=<chromium> python3 scripts/gerar_stories.py
Cada pasta ganha o PNG e um legenda.txt dizendo qual link vai na figurinha.
Composições em src/stories/Stories.tsx. A faixa y 1240–1660 fica livre para a figurinha.
"""
import json, os, pathlib, subprocess, tempfile

videos = pathlib.Path(__file__).resolve().parent.parent
raiz = videos.parent
destino = raiz / "instagram" / "stories"
livros = {l["numero"]: l for l in json.loads((raiz / "livros.json").read_text())["livros"]}
SITE = "https://editoraoescaravelho.github.io/"
chromium = os.environ.get("CHROMIUM")

pacote = tempfile.mkdtemp(prefix="stories-")
subprocess.run(["npx", "remotion", "bundle", "src/index.ts", "--out-dir", pacote], cwd=videos, check=True, capture_output=True)

def render(comp, arquivo):
    arquivo.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["npx", "remotion", "still", pacote, comp, str(arquivo), "--image-format=png", "--log=error"]
    if chromium:
        cmd += ["--browser-executable", chromium]
    subprocess.run(cmd, cwd=videos, check=True)

n = 0
for num in ["01", "02", "03", "04", "05", "06"]:
    l = livros[num]
    n += 1
    slug = pathlib.Path(l["capa"]).stem.split("-", 1)[1]
    pasta = destino / f"{n:02d}-{slug}"
    render(f"Story-livro-{num}", pasta / "story.png")
    (pasta / "legenda.txt").write_text(
        f"Story do livro nº {num}: {l['titulo']}, de {l['autor']}.\n"
        f"Figurinha de LINK (colar na faixa livre do terço de baixo): https://www.amazon.com.br/dp/{l['asin']}\n"
        f"Texto sugerido para a figurinha: AMOSTRA GRÁTIS\n"
        f"Frase no story (livros.json › chamada): {l['chamada']}\n")

n += 1
pasta = destino / f"{n:02d}-catalogo"
render("Story-catalogo", pasta / "story.png")
(pasta / "legenda.txt").write_text(
    "Story do catálogo pelo número (livros 01 a 06).\n"
    f"Figurinha de LINK (colar na faixa livre do terço de baixo): {SITE}\n"
    "Texto sugerido para a figurinha: VER O CATÁLOGO\n")

n += 1
pasta = destino / f"{n:02d}-documentario-dickens"
render("Story-doc-dickens", pasta / "story.png")
(pasta / "legenda.txt").write_text(
    "Story chamando para o documentário de Dickens (Um Conto de Natal, 1843) que já está no perfil.\n"
    "Figurinha de LINK (colar na faixa livre do terço de baixo): o link do próprio Reels do documentário\n"
    "(no Reels: Compartilhar › Copiar link). Se preferir, em vez da figurinha de link, compartilhe o Reels no story.\n"
    "Texto sugerido para a figurinha: ASSISTIR AGORA\n")

n += 1
pasta = destino / f"{n:02d}-destaques"
linhas = ["Capas de destaque (1080×1920; o símbolo cabe no círculo central de 600 px). Não levam figurinha de link.", ""]
for num in ["01", "02", "03", "04", "05", "06"]:
    l = livros[num]
    slug = pathlib.Path(l["capa"]).stem
    render(f"Destaque-{num}", pasta / f"{slug}.png")
    linhas.append(f"{slug}.png  →  destaque \"{l['titulo']}\" (link do livro: https://www.amazon.com.br/dp/{l['asin']})")
render("Destaque-catalogo", pasta / "catalogo.png")
linhas.append(f"catalogo.png  →  destaque \"Catálogo\" (link: {SITE})")
(pasta / "legenda.txt").write_text("\n".join(linhas) + "\n")
print("stories em", destino)
