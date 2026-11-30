# Assets que faltam para os vídeos

Situação em 29/11/2026. O que já existe: cenário de Petersburgo desenhado em código (`videos/src/doc/Petersburgo.tsx`),
capas em alta (`capas/`), fontes locais, efeitos sonoros CC0 de papel, madeira, passos, sopros e sino
(`videos/public/audio/`, licenças em `LICENCAS.md`). Os vídeos têm narração (ElevenLabs, só voz), efeitos e uma trilha diferente cada um (Bach e Chopin em domínio público, ver `LICENCAS.md`).

Regras para tudo que entrar:
- **Áudio:** só com licença clara (CC0 de preferência; CC BY só com o crédito anotado), registrado em
  `videos/public/audio/LICENCAS.md`. Fontes boas: Freesound (filtro CC0), OpenGameArt (CC0), Kenney, Pixabay Music
  (licença própria, anotar). Também é possível gerar música e efeitos com o conector ElevenLabs já ligado à sessão,
  mas isso gasta créditos da conta: só com o seu OK.
- **Imagens geradas:** nunca pessoas reais nem rostos reconhecíveis; no máximo uma silhueta distante e anônima.
  Retratos de autores só os que o Mestre puser em `videos/public/autores/`.
- Salvar em `videos/public/cenas/<livro>/<nome>.png` (ou `texturas/`) e anotar a origem (ferramenta, data, prompt) num
  `FONTES.md` na mesma pasta.

## 1. Música (por clima)

| Clima | Para quê | Características | Duração |
| --- | --- | --- | --- |
| Noturno petersburguense | O Duplo, Dostoiévski, Começo do livro | piano solo ou cordas graves, menor, lento (60–70 bpm), esparso, sem bateria | 45–60 s, com loop limpo |
| Inquietação / duplo | O Duplo, cena "outra solidão" | pulsação baixa de cordas em ostinato, dissonância leve, crescendo | 30–45 s |
| Noite branca | pontes com Noites Brancas | piano claro, maior com melancolia, celesta ou harpa discreta | 30–45 s |
| Estrada e estepe | O Peregrino Encantado | violino ou balalaica/domra solo, modal, andamento de caminhada | 30–45 s |
| Montanha e neve | Bergkristall, Stifter | cordas suaves, sopro de madeira (clarinete/oboé), amplo, calmo | 45–60 s |
| "Lei suave" (Stifter) | Granit, Kalkstein, documentário | violão ou piano em maior, calmo, pastoral | 30–45 s |
| Tensão de revelação | antes do título do nosso livro | drone grave + riser curto (2 s) que corta em silêncio | 5–8 s |

Candidata já no repositório: `videos/public/audio/musica/exploration-theme.ogg` (CC0, ambiente, **ainda não avaliada**).

## 2. Efeitos sonoros que faltam

| Efeito | Uso |
| --- | --- |
| Pena raspando papel (escrita) | entrada de texto, assinatura, "Original × tradução" |
| Relógio de pêndulo (tique-taque lento) | O Duplo (repartição), linha do tempo |
| Água de canal batendo na pedra | Petersburgo, ambiência contínua |
| Vento de inverno / neve | Bergkristall, Granit |
| Chuva forte em riacho | Kalkstein |
| Cidade do séc. XIX ao longe (cascos, carruagem, sinos) | Petersburgo e Viena, ambiência |
| Sino de igreja distante | aldeias de Stifter, fecho |
| Lareira crepitando | interiores |
| Fósforo / vela acendendo | aberturas, revelação |
| Nota de piano isolada com reverb | Turmalin, transições |
| Barco de madeira rangendo, remo na água | O Peregrino Encantado (lago Ládoga) |
| Riser grave de 2 s + impacto abafado | revelação do título |

## 3. Texturas (PNG, podem ser fotos/escaneados livres ou geradas)

| Textura | Uso | Especificação |
| --- | --- | --- |
| Papel antigo com fibras | fundo de cartelas e "Original × tradução" | 2160×3840, tons creme, sem manchas fortes |
| Manchas de tinta (6 a 10 formas) | máscaras de transição | preto sobre transparente, bordas irregulares |
| Vazamentos de luz quentes | sobreposição em `screen` | 2160×3840, laranja/dourado sobre preto |
| Poeira e arranhões de película | sobreposição em `screen` | branco sobre preto, sequência curta ou estático |
| Gravura de céu nublado | camada de fundo | ver prompt C1 |

## 4. Ilustrações de cena (prompts para o GPT gerar em PNG)

**Bloco de estilo — cole no início de todo prompt:**

> Minimalist fine-line engraving illustration, like a 19th-century etching: thin gold ink lines (#D7A55B) with delicate cross-hatching on a solid deep forest green background (#08271D). Generous negative space, calm and serious mood, no text, no letters, no logos, no people, no faces. Vertical 9:16 composition, 1080×1920, PNG.

**Para parallax**, peça cada camada separada, assim:

> Same style. Only the [FOREGROUND / MIDDLE / BACKGROUND] layer, isolated on a fully transparent background (PNG with alpha), nothing else in the image.

### O Duplo (nº 01)
- **D1 · Repartição vazia:** "A 19th-century Russian government office at dawn, seen from a low angle: a long wooden desk with an inkwell, a quill, neat stacks of official papers with wax seals, a tall window with frost, an empty chair. Seen as if someone just left."
- **D2 · Dois casacos:** "A coat rack in a narrow hallway holding two identical overcoats and two identical top hats, side by side, perfectly symmetrical, a single gas lamp on the wall."
- **D3 · Espelho:** "An oval mirror in a modest rented room reflecting the room itself, but the reflection shows a second identical chair that is not in the room. Candle light."
- **D4 · Escadaria de Petersburgo:** "A spiral stone staircase of a Saint Petersburg apartment building seen from above, receding into darkness, one window with pale light."
- **D5 · Canal com neve molhada:** "A Saint Petersburg canal at night in wet snow, granite embankment, iron railings, a gas lamp with halo reflected twice in the black water."

### O Peregrino Encantado (nº 02)
- **P1 · Lago Ládoga:** "A small wooden steamboat on a vast calm northern lake, low horizon, an island monastery far away, wide sky with long clouds."
- **P2 · Cavalos na estepe:** "A herd of wild horses running across an endless steppe, dust, tall grass bending in the wind, seen from far."
- **P3 · Mosteiro:** "A Russian Orthodox monastery with onion domes on an island, birch trees, still water reflection."

### Granit (nº 03)
- **G1 · Pedra diante da casa:** "A large granite stone in front of a rural Bohemian house, a wooden cart wheel and a small pot of cart grease beside it, morning light."
- **G2 · Floresta de pinheiros:** "A dense Bohemian pine forest with a narrow path, columns of light between trunks, a distant smoke column from a pitch-burner hut."

### Kalkstein (nº 04)
- **K1 · Paisagem calcária:** "A barren limestone landscape with low grey hills, scattered stones, a lonely parsonage, heavy rain clouds."
- **K2 · Riacho cheio:** "A swollen brook after heavy rain with a narrow wooden footbridge, water rushing, reeds bending."
- **K3 · Linho branco:** "Fine white linen shirts folded in an old wooden chest, delicate lace edges, soft window light."

### Turmalin (nº 05)
- **T1 · Quarto dos retratos:** "A Viennese room whose walls are covered with many empty ornate picture frames, a piano with the lid open, an easel, dim light."
- **T2 · Pátio vienense:** "A Viennese apartment courtyard at dusk, galleries on each floor, one lit window."

### Bergkristall (nº 06)
- **B1 · Aldeia alpina:** "A tiny alpine village in a valley with a church tower, deep snow, steep mountains around, Christmas Eve dusk."
- **B2 · Colo entre montanhas:** "A snowy mountain pass between two peaks, a red marker pole half buried in snow, falling snow."
- **B3 · Gruta de gelo:** "Inside a blue-green glacier ice cave, translucent ice walls with cracks, a faint glow at the entrance." (aqui o fundo pode ser verde com o gelo em dourado e verde-claro)
- **B4 · Cristal:** "A single rock crystal cluster on dark stone, sharp facets catching light, macro view."

### Cenários e objetos de uso geral
- **C1 · Céu nublado gravado:** "A wide sky with long layered clouds and a pale moon, engraving style, horizon at the bottom 10%."
- **C2 · Mesa do tradutor:** "A translator's desk seen from above: an open old book in Cyrillic script (illegible, decorative), a notebook, a fountain pen, a dictionary, a cup of tea." (para "Original × tradução"; o texto real entra por código)
- **C3 · Estante:** "A tall bookshelf with old leather-bound books, a library ladder, warm side light."
- **C4 · Lamparina:** "A single oil lamp on a wooden table, glass chimney, glowing flame, dark room around."
- **C5 · Pena e tinteiro (objeto isolado):** "A quill pen resting on an inkwell, isolated object, centered." (pedir também a versão em fundo transparente)
- **C6 · Mapa da Rússia e da Europa Central do séc. XIX (gravura):** "An antique-style engraved map outline of Northern and Central Europe, only coastlines, rivers and a few dots for cities, no labels." (os nomes entram por código, para não haver erro)

## 5. Retratos dos autores
Só os que o Mestre colocar em `videos/public/autores/` (`dostoievski.jpg`, `leskov.jpg`, `stifter.jpg`), em domínio público,
com a fonte anotada em `videos/public/autores/FONTES.md`. Os templates já têm o espaço reservado (moldura oval com duotom).

## Livro pop-up em 3D (`Filme-cristal`): melhorias para a próxima versão

O Mestre aprovou a direção ("85%"). Falta:

- Virada da página com curvatura e mais luz (hoje a folha passa escura e rígida).
- Neve em flocos redondos e macios (hoje são quadradinhos, visíveis de perto).
- Mesa mais rica: pilha de livros antigos, tinteiro, relógio de bolso.
- Já no código, ainda sem render: os recortes crescem da página (sem borrão preto ao deitar) e o fecho tem mais luz e título mais cedo.
