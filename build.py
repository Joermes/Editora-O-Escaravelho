"""Gera index.html a partir de livros.json. Uso: python3 build.py"""
import json, html
from pathlib import Path

ROOT = Path(__file__).parent
data = json.loads((ROOT / "livros.json").read_text(encoding="utf-8"))
e = html.escape

# Capas: os originais em alta (1707x2560, usados nos vídeos) ficam em capas/;
# o site usa uma versão leve em capas/web/ (600 px de largura, WebP), gerada aqui.
CAPA_WEB_LARGURA = 600


def capa_web(b):
    original = ROOT / b["capa"]
    web = ROOT / "capas" / "web" / (original.stem + ".webp")
    if not web.exists() or web.stat().st_mtime < original.stat().st_mtime:
        try:
            from PIL import Image
        except ImportError:
            print(f"aviso: Pillow não instalado; usando o original de {original.name} no site")
            return b["capa"], None
        web.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(original) as im:
            altura = round(im.height * CAPA_WEB_LARGURA / im.width)
            im.convert("RGB").resize((CAPA_WEB_LARGURA, altura), Image.LANCZOS).save(web, "WEBP", quality=82, method=6)
    from PIL import Image
    with Image.open(web) as im:
        tamanho = im.size
    return web.relative_to(ROOT).as_posix(), tamanho

SCARAB = """<svg class="scarab" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><ellipse cx="32" cy="38" rx="13" ry="17"/><path d="M32 21v34"/><path d="M24 20c0-5 3.5-8 8-8s8 3 8 8"/><path d="M27 12l-4-6M37 12l4-6"/><path d="M19 30l-9-5M19 40l-10 2M21 49l-8 7M45 30l9-5M45 40l10 2M43 49l8 7"/></g></svg>"""


def card(b):
    n = b["numero"]
    sub = f'<span class="sub">{e(b["subtitulo"])}</span>' if b.get("subtitulo") else ""
    serie = f'<p class="serie">{e(b["serie"])}</p>' if b.get("serie") else ""
    url = f'https://www.amazon.com.br/dp/{b["asin"]}'
    src, tam = capa_web(b)
    dims = f' width="{tam[0]}" height="{tam[1]}"' if tam else ""
    return f"""
    <article class="livro" id="n{n}">
      <a class="capa" href="{url}" target="_blank" rel="noopener"><img src="{e(src)}"{dims} alt="Capa de {e(b['titulo'])}" loading="lazy" decoding="async"></a>
      <div class="info">
        <p class="num">Nº {n}</p>
        <h3>{e(b['titulo'])}{sub}</h3>
        <p class="autor">{e(b['autor'])} · tradução do {e(b['idioma_original'])} de {e(b['tradutor'])}</p>
        {serie}
        <p class="sinopse">{e(b['sinopse'])}</p>
        <a class="btn" href="{url}" target="_blank" rel="noopener">Ver na Amazon</a>
      </div>
    </article>"""


def breve(b):
    sub = f' · {e(b["subtitulo"])}' if b.get("subtitulo") else ""
    return f'<li id="n{b["numero"]}"><span class="num">Nº {b["numero"]}</span> <strong>{e(b["titulo"])}</strong>{sub} <em>({e(b.get("serie",""))})</em></li>'


venda = [b for b in data["livros"] if b["status"] == "a_venda"]
embreve = [b for b in data["livros"] if b["status"] == "em_breve"]
insta = data.get("instagram", "").lstrip("@")
insta_link = f'<a href="https://instagram.com/{e(insta)}" target="_blank" rel="noopener">@{e(insta)}</a>' if insta else ""

page = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>O Escaravelho · clássicos traduzidos direto do original</title>
<meta name="description" content="O Escaravelho publica clássicos em domínio público em novas traduções, feitas direto do idioma original.">
<link rel="icon" href="marca/escaravelho_icone_avatar_fechado.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet">
<style>
:root{{--ink:#08271D;--ink2:#0d3326;--paper:#ece4d3;--muted:#b3a88f;--gold:#D7A55B;--line:#1f4a3a}}
*{{box-sizing:border-box}}html{{scroll-behavior:smooth}}
body{{margin:0;background:var(--ink);color:var(--paper);font:400 1.12rem/1.6 "EB Garamond",Georgia,serif}}
a{{color:var(--gold)}}
.wrap{{max-width:880px;margin:0 auto;padding:0 22px}}
header{{text-align:center;padding:64px 0 40px;border-bottom:1px solid var(--line)}}
.logo{{width:min(520px,88vw);height:auto;display:block;margin:0 auto}}
h1{{font:600 clamp(2.4rem,8vw,3.6rem)/1.05 "Cormorant Garamond",serif;margin:14px 0 10px;letter-spacing:.02em}}
.lema{{color:var(--muted);font-style:italic;margin:0 auto;max-width:30ch}}
nav{{margin-top:26px;display:flex;gap:22px;justify-content:center;font-size:.95rem;letter-spacing:.12em;text-transform:uppercase}}
nav a{{text-decoration:none}}
h2{{font:600 1.9rem "Cormorant Garamond",serif;margin:56px 0 8px}}
.intro{{color:var(--muted);margin:0 0 28px}}
.livro{{display:grid;grid-template-columns:150px 1fr;gap:26px;padding:30px 0;border-top:1px solid var(--line);scroll-margin-top:16px}}
.livro:target{{background:var(--ink2);box-shadow:0 0 0 14px var(--ink2);border-radius:2px}}
.capa img{{width:100%;height:auto;display:block;border-radius:2px;box-shadow:0 8px 24px #0008}}
.num{{color:var(--gold);font:600 .95rem "Cormorant Garamond",serif;letter-spacing:.18em;margin:0}}
h3{{font:600 1.75rem/1.15 "Cormorant Garamond",serif;margin:4px 0 6px}}
h3 .sub{{display:block;font-style:italic;font-weight:500;font-size:1.15rem;color:var(--muted)}}
.autor{{margin:0;font-size:1rem;color:var(--muted)}}
.serie{{margin:2px 0 0;font-size:.95rem;font-style:italic;color:var(--muted)}}
.sinopse{{margin:14px 0 18px}}
.btn{{display:inline-block;padding:10px 20px;border:1px solid var(--gold);color:var(--gold);text-decoration:none;font-size:.95rem;letter-spacing:.08em;text-transform:uppercase}}
.btn:hover{{background:var(--gold);color:var(--ink)}}
.breve{{list-style:none;padding:0;margin:0}}
.breve li{{padding:12px 0;border-top:1px solid var(--line)}}
.breve em{{color:var(--muted)}}
.breve .num{{display:inline;margin-right:8px}}
.sobre p{{max-width:62ch}}
footer{{margin-top:64px;padding:30px 0 48px;border-top:1px solid var(--line);text-align:center;color:var(--muted);font-size:.95rem}}
@media(max-width:560px){{.livro{{grid-template-columns:96px 1fr;gap:16px}}h3{{font-size:1.45rem}}.sinopse{{grid-column:1/-1}}}}
</style>
</head>
<body>
<header class="wrap">
  <h1><img class="logo" src="marca/escaravelho_logo_dourado_transparente.svg" alt="O Escaravelho"></h1>
  <p class="lema">Clássicos traduzidos direto da língua em que foram escritos.</p>
  <nav><a href="#catalogo">Catálogo</a><a href="#selo">O selo</a></nav>
</header>
<main class="wrap">
  <section id="catalogo">
    <h2>Catálogo</h2>
    <p class="intro">Viu um livro nos nossos vídeos? Procure pelo número.</p>
    {''.join(card(b) for b in venda)}
  </section>
  <section>
    <h2>Em breve</h2>
    <ul class="breve">{''.join(breve(b) for b in embreve)}</ul>
  </section>
  <section class="sobre" id="selo">
    <h2>O selo</h2>
    <p>O Escaravelho traduz clássicos em domínio público direto da língua em que foram escritos. A prioridade são obras que ainda não chegaram ao português ou que só circulam em traduções antigas ou indiretas.</p>
    <p>Cada língua tem o seu tradutor: Otávio Serra no russo, Teodoro Schmidt no alemão. Todas as edições trazem nota do tradutor.</p>
  </section>
</main>
<footer class="wrap">O Escaravelho {('· ' + insta_link) if insta_link else ''}</footer>
</body>
</html>
"""
(ROOT / "index.html").write_text(page, encoding="utf-8")
print(f"index.html gerado: {len(venda)} à venda, {len(embreve)} em breve")
