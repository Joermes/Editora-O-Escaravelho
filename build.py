"""Gera index.html a partir de livros.json. Uso: python3 build.py"""
import json, html
from pathlib import Path

ROOT = Path(__file__).parent
data = json.loads((ROOT / "livros.json").read_text(encoding="utf-8"))
e = html.escape

# Capas: os originais em alta (1707x2560, usados nos vídeos) ficam em capas/;
# o site usa uma versão leve em capas/web/ (600 px de largura, WebP), gerada aqui.
CAPA_WEB_LARGURA = 600


def caminho_capa(b):
    return b.get("capa") or b.get("capa_local")


PREFIXO_ILUSTRACAO = {"Granit": "Granit_G", "Kalkstein": "Kalkstein_K", "Turmalin": "Turmalin_T", "Bergkristall": "Bergkristall_B", "Katzensilber": "Katzensilber_S", "Bergmilch": "Bergmilch_M"}
ILUSTRACOES = ROOT / "videos" / "public" / "ilustracoes" / "bunte-steine"


def gravuras(b, n=5):
    """Ilustrações do miolo (traço escuro em fundo branco) viram máscaras: WebP só com alfa,
    para o site pintar o traço de dourado sobre o verde ou de sépia sobre a página."""
    prefixo = PREFIXO_ILUSTRACAO.get(b["titulo"])
    if not prefixo:
        return []
    from PIL import Image, ImageOps
    saida = []
    for original in sorted(ILUSTRACOES.glob(prefixo + "*.jpg"))[:n]:
        web = ROOT / "ilustracoes" / "web" / (original.stem + ".webp")
        if not web.exists() or web.stat().st_mtime < original.stat().st_mtime:
            web.parent.mkdir(parents=True, exist_ok=True)
            with Image.open(original) as im:
                cinza = ImageOps.autocontrast(im.convert("L"), cutoff=1)
                cinza.thumbnail((720, 720), Image.LANCZOS)
                alfa = ImageOps.invert(cinza).point(lambda v: 0 if v < 18 else min(255, int(v * 1.25)))
                rgba = Image.new("RGBA", cinza.size, (255, 255, 255, 0))
                rgba.putalpha(alfa)
                rgba.save(web, "WEBP", quality=80, method=6)
        with Image.open(web) as im:
            saida.append((web.relative_to(ROOT).as_posix(), im.size))
    return saida


def capa_web(b):
    original = ROOT / caminho_capa(b)
    web = ROOT / "capas" / "web" / (original.stem + ".webp")
    if not web.exists() or web.stat().st_mtime < original.stat().st_mtime:
        try:
            from PIL import Image
        except ImportError:
            print(f"aviso: Pillow não instalado; usando o original de {original.name} no site")
            return caminho_capa(b), None
        web.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(original) as im:
            altura = round(im.height * CAPA_WEB_LARGURA / im.width)
            im.convert("RGB").resize((CAPA_WEB_LARGURA, altura), Image.LANCZOS).save(web, "WEBP", quality=82, method=6)
    from PIL import Image
    with Image.open(web) as im:
        tamanho = im.size
    return web.relative_to(ROOT).as_posix(), tamanho

SITE = "https://joermes.github.io/Editora-O-Escaravelho/"
SETA = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>'


def acento(b):
    """Cor dominante (saturada) da capa, para a luz de fundo da seção do livro."""
    import colorsys
    from PIL import Image
    with Image.open(ROOT / caminho_capa(b)) as im:
        px = list(im.convert("RGB").resize((40, 60)).get_flattened_data()) if hasattr(im, "get_flattened_data") else list(im.convert("RGB").resize((40, 60)).getdata())
    bons = [p for p in px if (lambda h, s_, v: s_ > 0.25 and 0.2 < v < 0.9)(*colorsys.rgb_to_hsv(*[c / 255 for c in p]))]
    if len(bons) < 60:
        return "#D7A55B"
    return "#%02x%02x%02x" % tuple(sum(c[i] for c in bons) // len(bons) for i in range(3))


def livro3d(b, lazy=True, abre=True):
    """Modelo 3D do livro em CSS: capa que abre na dobradiça, guarda, folha de rosto (com gravura quando
    houver), miolo com as folhas, lombada com título e número, contracapa. Espessura pelas páginas."""
    src, tam = capa_web(b)
    esp = max(0.035, b.get("paginas", 120) * 0.0572 / 152.4)  # fração da largura da capa
    ilus = gravuras(b, 1) if abre else []
    figura = f'<i class="gravura" style="--m:url({e(ilus[0][0])});aspect-ratio:{ilus[0][1][0]}/{ilus[0][1][1]}"></i>' if ilus else '<i class="fio"></i>'
    rosto = f"""<div class="rosto"><small>{e(b['autor'])}</small><b>{e(b['titulo'])}</b>{figura}<small>tradução de {e(b['tradutor'])}</small></div>""" if abre else ""
    return f"""<div class="b3" style="--t:calc(var(--w)*{esp:.4f})">
        <div class="verso"></div>
        <div class="miolo"><div class="folhas"></div><div class="topo"></div><div class="pe"></div>{rosto}</div>
        <div class="lombada"><span>{e(b['titulo'])}</span><em>{b['numero']}</em></div>
        <div class="tampa"><div class="capa"><img src="{e(src)}" width="{tam[0]}" height="{tam[1]}" alt="Capa de {e(b['titulo'])}, {e(b['autor'])}"{' loading="lazy"' if lazy else ' fetchpriority="high"'} decoding="async"></div><div class="guarda"></div></div>
      </div>"""


def card(b):
    n = b["numero"]
    sub = f'<span class="sub">{e(b["subtitulo"])}</span>' if b.get("subtitulo") else ""
    url = f'https://www.amazon.com.br/dp/{b["asin"]}'
    ficha = [f'Traduzido do {b["idioma_original"]}']
    if b.get("ano_original"):
        ficha.append(f'Original de {b["ano_original"]}')
    if b.get("paginas"):
        ficha.append(f'{b["paginas"]} páginas')
    if b.get("serie"):
        ficha.append(b["serie"])
    ficha_html = "".join(f"<li>{e(x)}</li>" for x in ficha)
    chamada = f'<p class="chamada rev" style="--i:3">{e(b["chamada"])}</p>' if b.get("chamada") else ""
    gs = gravuras(b)
    fundo = f'<i class="gravura fundo" aria-hidden="true" style="--m:url({e(gs[-1][0])});aspect-ratio:{gs[-1][1][0]}/{gs[-1][1][1]}"></i>' if gs else ""
    tira = ""
    if len(gs) > 1:
        itens = "".join(f'<i class="gravura rev" style="--i:{k};--m:url({e(g)});aspect-ratio:{w}/{h}"></i>' for k, (g, (w, h)) in enumerate(gs[:4]))
        tira = f'<div class="wrap tira obs" aria-hidden="true"><p class="rotulo rev">Gravuras da edição</p><div class="fila">{itens}</div></div>'
    return f"""
  <section class="livro obs" id="n{n}" style="--acento:{acento(b)}">
    {fundo}
    <div class="wrap grade">
      <div class="palco">
        <div class="numerao" aria-hidden="true">{n}</div>
        <a class="cena rev" href="{url}" target="_blank" rel="noopener" aria-label="Ver {e(b['titulo'])} na Amazon">
          {livro3d(b)}
          <div class="sombra"></div>
        </a>
      </div>
      <div class="texto">
        <p class="veio">Você veio pelo nº {n}</p>
        <p class="rotulo rev" style="--i:0">Nº {n}</p>
        <h2 class="rev" style="--i:1">{e(b['titulo'])}{sub}</h2>
        <p class="autor rev" style="--i:2">{e(b['autor'])} · tradução de {e(b['tradutor'])}</p>
        {chamada}
        <p class="sinopse rev" style="--i:4">{e(b['sinopse'])}</p>
        <ul class="ficha rev" style="--i:5">{ficha_html}</ul>
        <div class="acoes rev" style="--i:6">
          <a class="btn cheio" href="{url}" target="_blank" rel="noopener">Ler a amostra grátis {SETA}</a>
        </div>
        <p class="nota rev" style="--i:7">Abre na Amazon: a amostra e o e-book ficam na mesma página.</p>
      </div>
    </div>
    {tira}
  </section>"""


def breve(b):
    sub = f'<i>{e(b["subtitulo"])}</i>' if b.get("subtitulo") else ""
    if caminho_capa(b):
        livro = livro3d(b, abre=False)
    else:
        livro = f'<div class="b3 semcapa" style="--t:calc(var(--w)*0.08)"><div class="verso"></div><div class="miolo"><div class="folhas"></div><div class="topo"></div><div class="pe"></div></div><div class="lombada"><span>{e(b["titulo"])}</span><em>{b["numero"]}</em></div><div class="tampa"><div class="capa"><small>{e(b["autor"])}</small><b>{e(b["titulo"])}</b><small>em preparação</small></div></div></div>'
    return f'<div class="fantasma rev" id="n{b["numero"]}" style="--i:{int(b["numero"]) % 4}"><div class="mini">{livro}</div><span class="n" aria-hidden="true">{b["numero"]}</span><b>{e(b["titulo"])}</b>{sub}<small>{e(b["autor"])} · {e(b.get("serie",""))}</small></div>'


def logo_animado():
    """Logo em camadas, embutido, para as peças entrarem uma a uma (tipos móveis)."""
    import re
    svg = (ROOT / "marca" / "escaravelho_logo_camadas.svg").read_text(encoding="utf-8")
    svg = re.sub(r"<title>.*?</title>", "", svg, flags=re.S)
    svg = svg.replace('viewBox="0 0 1254 1254"', 'viewBox="80 440 1094 420" class="logo" role="img" aria-label="O Escaravelho"', 1)
    i = [0]

    def marca(m):
        i[0] += 1
        return f'<path style="--i:{i[0]}"'

    return re.sub(r"<path", marca, svg)


def palavras(texto, destaque=()):
    out = []
    for i, p in enumerate(texto.split()):
        nucleo = p.strip(".,")
        tag = "em" if nucleo in destaque else "span"
        out.append(f'<{tag} class="pal" style="--i:{i}">{e(p)}</{tag}>')
    return " ".join(out)


venda = [b for b in data["livros"] if b["status"] == "a_venda"]
embreve = [b for b in data["livros"] if b["status"] == "em_breve"]
insta = data.get("instagram", "").lstrip("@")
insta_link = f'<a href="https://instagram.com/{e(insta)}" target="_blank" rel="noopener">@{e(insta)}</a>' if insta else ""
vitrine = [venda[0], venda[1], venda[-1]] if len(venda) >= 3 else venda
leque = "".join(f'<div class="pos"><div class="flutua" style="--k:{k}">{livro3d(b, lazy=False)}</div></div>' for k, b in enumerate(vitrine))
chips = "".join(f'<a href="#n{b["numero"]}" aria-label="Livro nº {b["numero"]}: {e(b["titulo"])}">{b["numero"]}</a>' for b in venda)
og = SITE + capa_web(venda[0])[0]
idiomas = sorted({b["idioma_original"] for b in venda}, reverse=True)
_trad = {}
for b in data["livros"]:
    _trad.setdefault(b["tradutor"], b["idioma_original"])
tradutores = "".join(f"<div><b>{e(t)}</b><span>traduz do {e(i)}</span></div>" for t, i in _trad.items())

page = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>O Escaravelho · clássicos traduzidos direto do original</title>
<meta name="description" content="Clássicos em novas traduções, feitas direto do {' e do '.join(idiomas)}. Leia a amostra grátis de cada livro.">
<meta property="og:title" content="O Escaravelho · clássicos traduzidos direto do original">
<meta property="og:description" content="Dostoiévski, Leskov e Stifter em novas traduções diretas. Leia a amostra grátis.">
<meta property="og:image" content="{og}">
<meta property="og:url" content="{SITE}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#08271D">
<link rel="icon" href="marca/escaravelho_icone_avatar_fechado.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="site.css">
</head>
<body>
<div class="progresso" aria-hidden="true"></div>
<nav class="numeros" aria-label="Ir para o livro pelo número"><span>Viu no vídeo? Nº</span>{chips}</nav>

<header class="abre">
  <div class="feixe"></div><div class="feixe"></div><div class="feixe"></div>
  <canvas aria-hidden="true"></canvas>
  <div class="wrap grade">
    <div>
      {logo_animado()}
      <h1>{palavras("Clássicos traduzidos direto da língua em que foram escritos.", destaque=("direto",))}</h1>
      <p class="sub">Dostoiévski, Leskov e Stifter em traduções novas, do russo e do alemão. Comece pela amostra grátis.</p>
      <div class="acoes"><a class="btn cheio" href="#catalogo">Escolher um livro {SETA}</a><a class="btn fio" href="#selo">O selo</a></div>
    </div>
    <div class="leque" aria-hidden="true">{leque}</div>
  </div>
  <a class="desce" href="#catalogo">Catálogo</a>
</header>

<div class="promessa"><ul class="wrap obs">
  <li class="rev" style="--i:0"><b>Direto do original</b>Do russo e do alemão, sem passar por outra língua.</li>
  <li class="rev" style="--i:1"><b>Com nota do tradutor</b>Em todas as edições.</li>
  <li class="rev" style="--i:2"><b>Amostra grátis</b>Leia o começo antes de comprar.</li>
</ul></div>

<main id="catalogo">
  {''.join(card(b) for b in venda)}
</main>

<section class="breve">
  <div class="wrap obs">
    <h2 class="rev">Em breve</h2>
    <p class="intro rev" style="--i:1">Os próximos títulos do selo.</p>
    <div class="estante">{''.join(breve(b) for b in embreve)}</div>
  </div>
</section>

<section class="selo" id="selo">
  <div class="wrap grade obs">
    <div>
      <p class="rotulo rev">O selo</p>
      <p class="grande rev" style="--i:1">Cada língua tem o seu tradutor.</p>
      <div class="tradutores rev" style="--i:2">
        {tradutores}
      </div>
    </div>
    <div>
      <p class="rev" style="--i:2">O Escaravelho traduz clássicos em domínio público direto da língua em que foram escritos. A prioridade são obras que ainda não chegaram ao português ou que só circulam em traduções antigas ou indiretas.</p>
      <p class="rev" style="--i:3">Todas as edições trazem nota do tradutor.</p>
      <div class="acoes rev" style="--i:4"><a class="btn fio" href="#catalogo">Ver o catálogo {SETA}</a></div>
    </div>
  </div>
</section>

<footer><div class="wrap"><img src="marca/escaravelho_logo_dourado_transparente.svg" alt="O Escaravelho" loading="lazy">O Escaravelho {('· ' + insta_link) if insta_link else ''}</div></footer>
<script src="site.js" defer></script>
</body>
</html>
"""
(ROOT / "index.html").write_text(page, encoding="utf-8")
print(f"index.html gerado: {len(venda)} à venda, {len(embreve)} em breve")
