---
name: documentario-literario
description: Guia de produção dos Reels do selo O Escaravelho (Remotion, 9:16, até 2 min 50 s, estilo documentário literário sério). Use SEMPRE antes de criar, roteirizar, montar, sonorizar ou renderizar um vídeo novo ou um template em videos/. Reúne identidade visual, gramática de câmera e montagem, som, checagem de fatos e o checklist antes do render.
---

# Documentário literário: produção dos Reels do selo

**Origem.** Técnicas adaptadas do repositório de vídeos do Mestre, `Joermes/V-deos`
(`referencias/manual_cinema_retencao.md`, `referencias/projeto/padrao_maximo.md`,
`referencias/identidade_visual.md`, `scripts/medir_ritmo.py`), lidos em 29/11/2026.
Lá o tema é humor e ciência em 3D com ritmo de speedrun; aqui só entram as técnicas, recalibradas
para um selo de clássicos traduzidos. **Não copiar a cara visual de lá** (toon, HUD, bonecos, cores vivas).
Não confundir com o plugin "aiTrends 2D" que existe no V-deos: é de terceiros, sem licença, não foi trazido.

Leia também: `docs/PLANO_INSTAGRAM.md` (formatos e regras de conteúdo), `docs/fontes.md` (fatos),
`CLAUDE.md` (regras do selo), e as skills oficiais `remotion-*` para a API.

## 1. Identidade do selo (as 9 respostas)
1. **Paleta:** verde `#08271D` (fundo), verde profundo `#04150F`, verde médio `#0F3A2B`, dourado `#D7A55B` (assinatura), dourado claro `#F1D7A6`, papel `#EFE6D2`. A "noite branca" (cinza-lilás e ouro pálido) só para mundos de outros livros.
2. **Tipografia:** Cormorant Garamond (títulos, versaletes espaçados) e EB Garamond (texto, itálico nos destaques), locais em `public/fontes/`. Números sempre `lining-nums`.
3. **Recurso de apresentação:** a palavra do livro. O texto (nosso e original) é o protagonista, entrando palavra a palavra do desfoque para o foco.
4. **Abertura-assinatura:** rótulo em versaletes ("COMEÇO DO LIVRO · Nº 01") com fio dourado traçado, e o título subindo de uma fenda com brilho de luz. Máx. 2 s antes de haver conteúdo.
5. **Motivo recorrente:** luz de lampião e poeira dourada em suspensão; o número do livro ("nº 01").
6. **Grafismo:** destaques em dourado itálico com brilho; fio de leitura vertical; molduras ovais duplas; nada de caixas chapadas, setas de YouTube ou emojis.
7. **Transição-assinatura:** mancha de tinta, fenda de luz dourada e clarão quente (`src/doc/transicoes.tsx`). Só na troca de cena.
8. **Fecho-assinatura:** "nº XX no link da bio" + vinheta curta do besouro (`VinhetaCurta`, 2,4 s).
9. **Ritmo:** calmo, mas nunca parado (metas na seção 4).

## 2. Roteiro e gancho
### 2a. O começo (regras do Mestre, 01/12/2026: "o vídeo morre no primeiro segundo")
Dados do perfil em 01/12: os primeiros Reels tiveram 124 e 92 visualizações, os seguintes 14, 13, 8, 4, e o documentário de Dickens ficou em 0. O público de teste do Instagram, que não conhece a conta, passa no primeiro segundo. Duração longa só funciona se o começo segurar. Valem para todo documentário:
1. **O quadro 0 já é o melhor quadro.** Nada de tela escura, fade de entrada, vinheta ou título antes do conteúdo. Texto grande e legível no quadro 0, porque ele vira a capa.
2. **Em até 1,5 s, a frase mais forte do episódio**, concreta e estranha: de preferência a revelação ou o paradoxo ("Dostoiévski esperava a vez de ser fuzilado: faltava um minuto. E um dos presos sabia que ninguém ia morrer."). Nunca contexto (data, cidade, nome) no começo: o contexto vem depois.
3. **Voz desde o segundo 0**, sem introdução musical.
4. **Nos primeiros 6 s, uma mudança visual a cada 2 a 3 s.**
5. **Por volta de 1/3 e de 2/3 do vídeo, um gancho novo** (pergunta aberta ou "mas o que ninguém sabia...") para segurar quem já está vendo.
6. **Duas aberturas por episódio**, com a recomendada marcada.

Como fazer no código: `documentarios.json › aberturas` (lista com `id`, `fala`, `recomendada`, `texto` "topo" ou "base" e `planos`, que são trechos de cenas do próprio episódio vistos a partir de um `quadro`, cada um entrando numa `palavra`). Cada gancho é gravado à parte com `python3 scripts/gerar_voz.py <id> --abertura <a>`, e a narração principal fica intacta. A composição `Doc-<id>` usa a recomendada; `Doc-<id>-abertura-<a>` renderiza cada uma. A frase inteira fica na tela desde o quadro 0, com a palavra dita acesa em dourado; a legenda de baixo some durante o gancho. Escolher `texto` pelo lado da imagem que tem céu ou chão vazio. Os volumes (`volume`) igualam a altura do gancho à da narração (medir com `ffmpeg -af ebur128`).
- **Laço aberto**: abra uma pergunta cedo e feche perto do fim (ex.: o ano que corre para trás na linha do tempo; "o que acontece com as crianças na neve?").
- **Duração: sempre abaixo de 3 minutos** (decisão do Mestre, 01/12/2026). O Instagram só recomenda a não seguidores Reels de até 3 min; de 3 a 20 min o vídeo só chega a quem já segue. Planejar no máximo ~2 min 50 s. Mais longo só se cada trecho a mais abrir e pagar um laço próprio; a retenção até o fim vale mais que a duração.
- **Sem spoiler do final** (formato "Em 30 segundos").
- **Fecho que emenda no começo** quando der (a mesma imagem/cena do 1º quadro antes da chamada), para o replay.
- **CTA concreto**: "leia a amostra grátis · nº XX no link da bio". Nunca Kindle Unlimited; nunca "inédito"/"primeira tradução" (ver CLAUDE.md).

## 3. Câmera, composição, montagem
- **Nenhum plano parado; todo movimento com motivo**: push-in (aproximar) para tensão e revelação, pull-out para contexto e fecho, pan lateral para acompanhar a leitura, tilt para descer do céu à água (o reflexo, o "duplo").
- **Parallax em camadas** sempre: céu quase parado, horizonte, fachadas, água, primeiro plano rápido e desfocado (`Petersburgo.tsx` mostra o padrão: cada camada recebe uma fração do movimento).
- **Terços na vertical**: título/rótulo no terço de cima, texto no terço do meio ou logo abaixo; nada importante nos 12% de cima nem nos 20% de baixo (interface do Instagram).
- **Quebras que a régua enxerga**: troca de escala (geral → detalhe), de luz/tom (noite → noite branca → interior quente), de lugar. Máscara lenta entre duas cenas escuras parecidas **não conta** como quebra. Alterne: cenário largo, detalhe (capa, manuscrito, objeto), cartela tipográfica limpa.
- **Corte em match** quando der: o círculo da lua vira o "O" do logo; a fenda de luz vira a linha do tempo.
- **Transição com moderação**: corte seco é o padrão; transição de marca só na troca de cena ou de mundo.
- **Texto legível**: 60–72 px no corpo, no máximo ~16 palavras por tela, tempo de leitura ≈ 7–8 quadros por palavra além da entrada.

## 3b. Padrão aprovado em 29/11 (o Mestre achou a 1ª versão "pausada, simples, voz artificial")
- **Narração numa tomada só**, nunca uma fala por cena com espera entre elas. Modelo `eleven_v4` (o mais novo da conta; o Mestre ouviu resíduo de IA no v2/v3 e na aceleração por software). Voz do perfil: `09A6pRiVqoyvb0aGCjup` (Jacob L.).
- **Áudio da voz intocado**: sem `atempo`, sem `loudnorm`, sem recomprimir. O ritmo vem do texto: reticências para a pausa dramática, vírgulas para o fôlego.
- **Tags com bom gosto** (o Mestre reclamou de tags fora de lugar): 3 a 5 por vídeo, só onde a entrega muda de verdade (um sussurro no momento inquietante, `serious` para voltar ao tom, `warmly` no fecho). Cada tag vale até a próxima. Nada de risadas, suspiros ou efeitos sonoros na voz de um documentário.
- **Corte seco preso à fala**: cada batida do roteiro começa na 1ª palavra da sua fala; cenas de 1,5 a 4,5 s.
- **Legenda sincronizada** palavra a palavra, sempre; o texto de cena é só o grafismo-chave (título, número, carimbo).
- **Alternar claro e escuro** (papel × noite) e escala (cidade × objeto × rosto) a cada corte.
- **Um gesto físico por cena**: dígito que rola, ficha datilografada, carimbo que bate (com tremida), grades que caem, tinta que toma a tela.
- **Motivo do livro vira motion**: em O Duplo tudo se duplica (retrato, ficha, reflexo).

## 4. Régua de ritmo (adaptada)
Rode `python3 scripts/medir_ritmo.py out/<video>.mp4` em todo render. Metas do selo:
quebras ≥ 10/min · plano mediano ≤ 4,5 s · plano máximo ≤ 8 s · movimento ≥ 5 · parado ≤ 15%.
(O speedrun do V-deos pede 22/min e 1,8 s; aqui o tom é mais calmo, mas o "parado" baixo vale igual.)
Os dois primeiros templates (29/11) mediram 2–4 quebras/min e 42–57% parado: **precisam subir** antes de virar série.

## 5. Som (metade da retenção)
- **Ambiência contínua** de fundo (vento, água, passos na pedra, rangido de assoalho) para o mundo não soar de estúdio.
- **Cada ação visível tem som**: página virando na troca de trecho, livro pousando na capa, sopro discreto na fenda de luz, sino grave baixo no "nº XX".
- **Música com arco**, troca de intensidade a cada ato; −9 dB sob narração quando houver voz.
- **Corte J**: o som da cena seguinte entra 0,2–0,5 s antes do corte.
- **Silêncio de 0,3–0,6 s** antes da revelação (título do nosso livro).
- **Assinatura sonora**: o mesmo som curto no fecho com a vinheta.
- Sons disponíveis e licenças: `public/audio/LICENCAS.md`. O que falta: `docs/ASSETS.md`.

## 6. Fatos e imagens
- **Livro sempre como objeto 3D** (`src/doc/Livro3D.tsx`: capa, lombada com título, páginas, sombra), nunca a capa chapada. [Mestre, 29/11]
- **Texto sempre em português.** Nada de mostrar o original em russo/alemão como texto de leitura: quem vê o vídeo compra a tradução e não lê a língua de origem. [Mestre, 29/11]
- **Sem flicker:** nada sorteado por quadro que mude o brilho da tela inteira (cintilação, riscos); máscara nunca vazia no 1º quadro da transição; luz das transições em curva contínua. Conferir com o teste de picos da seção 7. [29/11]
- Todo dado histórico na tela tem fonte em `docs/fontes.md` (URL + trecho). Na dúvida, a frase mais cautelosa.
- Citação do livro só da **nossa tradução** (`livros.json › abertura`) ou do original em domínio público com fonte.
- Retratos só os que o Mestre puser em `public/autores/`. Imagens geradas: nunca pessoas reais (prompts em `docs/ASSETS.md`).

## 7. Fluxo de um vídeo
1. Escolher formato e livro no plano; conferir os fatos e anotar em `docs/fontes.md`.
2. Dados no JSON (`livros.json`, `pontes.json`…), nunca texto solto no componente.
3. Quadros soltos com `npx remotion still … --scale=0.5` e olhar antes do render inteiro.
4. Render: `npx remotion render src/index.ts <Composição> out/<nome>.mp4 --browser-executable <chromium local>`.
5. `python3 scripts/folha_de_quadros.py out/<nome>.mp4`, `python3 scripts/medir_ritmo.py out/<nome>.mp4` e `python3 scripts/detectar_flicker.py out/<nome>.mp4`.
6. Mandar os MP4 e a folha no chat; commit pequeno.

## 2b. Documentários: o assunto é o livro que se vende (o Mestre, 01/12)
- **Não falar de um livro o vídeo inteiro para vender outro no fim.** O livro do fecho é o próprio assunto: como ele nasceu, o que há dentro dele, a vida do autor ligada a ele. (Os episódios 2 e 3, Dickens → Bergkristall e R.U.R. → Krakatit, foram aprovados antes desta regra; não repetir o modelo.)
- Estrutura que funcionou: abertura no meio da ação a partir de um fato concreto; um laço aberto cedo e pago perto do fim; fecho honesto na voz do selo ("aqui no Escaravelho, traduzimos…") e a premissa do livro. Nada de metáfora que finja ligação; tag de voz só onde a cena pede.

## 7b. Acabamento (o Mestre, 30/11 e 01/12: "não me entregue a peça antes de lixar e envernizar")
Depois da régua e do flicker, e ANTES de mandar qualquer prévia:
1. `python3 scripts/saltos.py out/<video>.mp4 out/saltos.jpg <id>`: olhar o antes/depois de todo salto marcado "MEIO DA CENA". Só pode sobrar corte de propósito.
2. `python3 scripts/revisao_quadros.py out/<video>.mp4 out/rev.jpg <id>`: enquadramento de cada cena e o meio de cada transição.
O que já passou e não pode passar de novo:
- **Inserto claro curto** (menos de 1 s) entre cenas escuras, ou logo antes de uma transição: lê como flicada.
- **Recorte de imagem com proporção diferente do quadro** (a capa cortada): recortar na proporção do quadro, com o assunto inteiro. Etiqueta ou carimbo de biblioteca se cobre com a própria textura, não cortando a imagem.
- **Máscara de revelação em texto centralizado** corta letras ao meio: revelar letra a letra (`Escrita` em `documentario/papel.tsx`).
- **Luz ou clarão com interpolação presa no valor inicial** antes do evento (texto "apagado"): todo clarão começa em 0 um quadro antes.
- **Mudança de ângulo, escala ou posição num quadro só sobre a mesma imagem** (a folha torta que endireita): só movimento contínuo; corte de escala só entre imagens diferentes.
- **Curva "mola" em entradas** percorre ~25% no 1º quadro e parece um pulo: usar a curva `saida` (padrão do `prog`).
- Objeto que nasce no meio do quadro (deve entrar de fora), texto sobre texto, papel encostado na faixa de cima, gravura que não cobre o pé do quadro.
Transições (`documentario/transicao.tsx`: tinta, fenda, clarão, página) só nas trocas de mundo; o resto é corte seco.

## 8. Checklist antes de entregar
- [ ] Quadro 0 é o melhor quadro, com a frase legível (sem preto, fade, vinheta ou título antes)?
- [ ] A frase mais forte (revelação ou paradoxo, não contexto) começa no segundo 0 e é dita até 1,5 s?
- [ ] Mudança visual a cada 2–3 s nos primeiros 6 s? Gancho novo perto de 1/3 e de 2/3?
- [ ] Duas aberturas feitas, com a recomendada marcada?
- [ ] Laço aberto e fechado? Fim emenda no começo?
- [ ] Régua de ritmo nas metas da seção 4?
- [ ] Toda cena com parallax/movimento de câmera com motivo?
- [ ] Texto fora das faixas de interface, legível, ≤ 16 palavras por tela?
- [ ] Todo fato com fonte em `docs/fontes.md`? Nada de "inédito"/"primeira"?
- [ ] Som em cada ação, ambiência contínua, silêncio antes da revelação?
- [ ] Fecho com "nº XX no link da bio" e vinheta curta?
- [ ] Duração abaixo de 3 min (de preferência até 2 min 50 s), e cada trecho segurando até o fim?
- [ ] Alguém mandaria este vídeo a um amigo? Se não, o gancho ainda está fraco.
- [ ] Arquivo limpo, sem marca d'água ou material de terceiros?
- [ ] Folha de quadros do MP4 final conferida?
