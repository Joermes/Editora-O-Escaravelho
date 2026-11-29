# O Escaravelho — site e vídeos do selo

Selo editorial que publica traduções novas, direto da língua de origem, de clássicos em domínio público (prioridade para obras sem tradução em português ou só com traduções antigas/indiretas; nem todas são inéditas: O Duplo tem tradução de Paulo Bezerra pela Editora 34, então nunca escrever "inédita" sem checar). Tradutores (pseudônimos): Otávio Serra (russo), Teodoro Schmidt (alemão).

## Estrutura

- `livros.json` — catálogo, fonte única de verdade. Cada livro tem um `numero` fixo (01, 02...) que aparece nos vídeos ("nº 03 no link da bio") e vira âncora no site (`#n03`).
- `build.py` — gera `index.html` a partir de `livros.json`. Rodar `python3 build.py` depois de mudar o catálogo.
- `index.html` — site publicado no GitHub Pages: https://joermes.github.io/Editora-O-Escaravelho/
- `marca/` — logo vetorial. `escaravelho_logo_camadas.svg` tem as camadas separadas (chao, folhas, besouro, bola_O, letra_01..11) para animação.
- `videos/` — projeto Remotion (vídeos e posts do Instagram @editoraoescaravelho). As Agent Skills do Remotion estão em `videos/.claude/skills`.

## Vídeos

- Rodar o Claude Code de dentro de `videos/` para carregar as skills do Remotion.
- `videos/src/livros.json` é cópia do catálogo da raiz: recopiar quando a raiz mudar.
- `videos/src/marca/camadas.ts` tem os paths do logo (viewBox 0 0 1254 1254).
- Composições: `VinhetaAnimada` / `VinhetaAnimadaFeed` (vinheta oficial: besouro articulado, rig em `src/marca/rig.ts`, gerado por `scripts/build_rig.py`) e `Vinheta` / `VinhetaFeed` (versão antiga, só referência).
- Renderizar: em ambientes sem internet para o Chrome do Remotion, passar `--browser-executable` com um Chromium local.
- Plano de conteúdo, formatos e regras dos posts: `docs/PLANO_INSTAGRAM.md`. Ler antes de criar vídeos.
- Cores da marca: verde `#08271D`, dourado `#D7A55B`. Fontes do site: Cormorant Garamond (títulos) e EB Garamond (texto).

## Regras do KDP para os livros do selo

- Direitos: marcar "Esta é uma obra de domínio público" (a tradução é o diferencial).
- Título com "(Traduzido)"; descrição começando com tópicos curtos (até 80 caracteres) sobre o que a edição tem de original.
- Não inscrever no KDP Select. Não colocar os livros numa série do KDP (o KDP não aceita domínio público em série).
