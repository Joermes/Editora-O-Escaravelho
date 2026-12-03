# Plano do Instagram @editoraoescaravelho

## Objetivo
Postar todo dia vídeos curtos (Reels 9:16, 20 a 45 s) que levem leitores ao site (número do livro na bio) e à amostra grátis da Amazon. Estética: documentário sério, com muito motion design e efeitos visuais, nada de "imagem deslizando". Cores e logo da marca; fechar com a vinheta `VinhetaAnimada` (versão curta de ~2 s para o fim dos vídeos).

## O que está em alta (pesquisa de 29/11/2026)
- Dostoiévski virou fenômeno do BookTok com Noites Brancas, impulsionado por leitores da geração Z que se identificam com o sonhador solitário. No Brasil a onda ajudou as vendas da Editora 34. Noites Brancas está funcionando como porta de entrada para obras maiores do autor.
- Gancho natural: O Duplo (1846) foi escrito dois anos antes de Noites Brancas, pelo mesmo Dostoiévski jovem, e trata de solidão, ansiedade social e de ser substituído por si mesmo. Usar "se você amou Noites Brancas..." como ponte.
- Estéticas que viralizaram em torno de Noites Brancas: vídeos atmosféricos com música e citações na tela.
- Instagram 2026: o algoritmo pesa salvamentos e tempo de exibição; legenda escrita para busca (palavras-chave) substitui blocos de hashtags; formatos em série funcionam melhor que posts soltos; estilo "documentário" está entre os formatos em alta.

## Formatos (série fixa, cada um um template Remotion lendo `src/livros.json`)
1. **Começo do livro** — a primeira frase/primeiro parágrafo da nossa tradução em tipografia animada sobre cenário de época. Fecha com "leia o primeiro capítulo grátis: nº 0X no link".
2. **Em 30 segundos** — resumo sem spoiler do final, com 3 a 5 cenas.
3. **Documentário curto** — quem foi o autor / o contexto da obra (ex.: Dostoiévski aos 24 anos, preso e condenado à morte três anos depois; Stifter e a "lei suave"). Fatos sempre checados e com fonte.
4. **Original × tradução** — uma frase no russo/alemão e a nossa escolha de tradução, explicando o porquê (diferencial do selo).
5. **Se você gostou de X, leia Y** — pontes com livros em alta (Noites Brancas → O Duplo).

## Imagens
- Cenas, texturas, mapas, objetos de época: renderizados no próprio Remotion (SVG/código) ou ilustrações do Mestre (GPT/Midjourney, como nos miolos).
- Retratos dos autores: o Mestre baixa manualmente retratos em domínio público (Wikimedia Commons) e coloca em `videos/public/autores/<autor>.jpg`, com a fonte anotada em `videos/public/autores/FONTES.md`. Os templates usam o que estiver lá, com motion (Ken Burns, recorte, duotom verde/dourado, grão). Não baixar fotos automaticamente.

## Regras de conteúdo
- Texto na tela sempre em português: não mostrar o original em russo/alemão para leitura (o público compra a tradução). [Mestre, 29/11]
- Livro aparece como objeto 3D (capa, lombada, páginas), nunca a capa chapada. [Mestre, 29/11]
- Nunca dizer "inédito"/"primeira tradução" sem checar. O Duplo tem tradução de Paulo Bezerra (Editora 34); o nosso diferencial é "nova tradução direta do russo, ilustrada".
- Os livros não estão no Kindle Unlimited (domínio público não é elegível). Chamada certa: "leia a amostra grátis" ou "primeiro capítulo no site".
- Legenda: primeira linha com gancho + palavras-chave (Dostoiévski, literatura russa, clássicos, livro curto...), CTA para o número no link, 3 a 5 hashtags no máximo.

## Produção e postagem: achados de 30/11/2026
Estudo completo (com fontes): https://claude.ai/artifact/Ry2iDL3AtcFSFc3GNJAA1C
- **Reels de descoberta: 15 a 30 s.** Os nossos têm 23 a 43 s; os acima de 30 s ganham uma versão curta. Fecho com "nº XX no link da bio".
- **Retenção manda:** gancho nos 3 primeiros segundos e fim que emenda no começo (replay conta).
- **O teste de cada post: alguém mandaria isto a um amigo?** O envio por DM é o sinal que mais pesa para quem não segue. Variar o fim da legenda: em parte dos posts, em vez de "Comente X", pedir "mande para quem leu Noites Brancas".
- **Duas aberturas por Reels** quando der: mesmo vídeo, primeiros 3 s diferentes (frase, imagem ou ordem das cenas), para teste A/B (Reels de teste, se o recurso aparecer; senão, postar em dias diferentes).
- **Arquivo limpo:** nunca marca d'água de outro app, cena de filme, capa de outra editora ou vídeo baixado (regra de originalidade, 30/04/2026).
- **Carrossel: até 20 slides**, e slides não vistos voltam para a pessoa depois; caprichar até o último. O formato mais salvo é o "leia este se você" com livros de comparação ("se gostou de Noites Brancas", "se leu Kafka").
- **Cadência (revista em 01/12/2026): 1 post por dia**, alternando Reels, carrossel e imagem. Constância vale mais que volume.
- **Legenda:** primeira linha com autor, título e gênero (busca e Google); 5 hashtags no máximo.
- **Rótulo de IA** ligado nos Reels narrados. Não marcar "perfil gerado por IA".
- **Comentários "Comente X":** o Meta Business Suite não oferece a automação para a nossa conta; o Mestre responde à mão com o link direto da Amazon.

## Gancho: regras de 01/12/2026 (valem para todo Reels)

**Diagnóstico.** Perfil com 4 seguidores e conta em ordem no Status da conta. Os dois primeiros Reels tiveram 124 (Dostoiévski aos 24) e 92 (O Médico e o Monstro) visualizações; os seguintes caíram para 14, 13, 8 e 4, e o documentário de Dickens ficou em 0 por uma manhã inteira. Duas causas: postamos demais (a partir de agora, **1 post por dia**) e os vídeos abrem devagar: fundo escuro, fade, uma palavra só ("Londres,", "Em 1872"). O público de teste do Instagram não nos conhece e passa no primeiro segundo.

1. **O quadro 1 já é o melhor quadro.** Nada de tela escura, fade de entrada ou título do selo antes do conteúdo. Texto grande e legível no quadro 0, que também vira a capa no feed.
2. **Em até 1,5 s o espectador sabe o conflito ou a promessa**, numa frase concreta e estranha ("Ele chegou ao trabalho e encontrou outro homem igual a ele, sentado na mesa dele."). Contexto (data, cidade, autor) vem depois.
3. **Voz ou som desde o segundo 0**, sem introdução musical.
4. **A duração serve ao vídeo, não o contrário.** O Mestre, depois de ver os Reels refeitos (01/12): "não é nem sobre duração, é sobre gancho; a gente precisa de duração para construir um vídeo e fazer com que quem veja queira comprar o livro". Um Reels de livro costuma caber em 15 a 30 s, mas pode passar disso quando o tempo a mais constrói vontade de ler (teto geral: 3 minutos). Termina de um jeito que convide a rever (loop) ou com a pergunta da legenda. A vinheta do besouro sai do fim desses Reels: o logo entra pequeno no quadro da chamada.
5. **Movimento ou mudança visual a cada 2 a 3 s nos primeiros 6 s.**
6. **Duas aberturas por Reels** (`reels.mp4` e `reels_b.mp4`), marcando qual é a recomendada.
7. **Manter o formato aprovado, variando um pouco de vídeo para vídeo** (o livro em cena já aberto com a frase na página é a base; mudar o enquadramento, o que sobe da página, o tipo de fecho, a trilha).

Revisão: `videos/scripts/folha_gancho.py` monta a folha com o quadro 0 e o quadro de 1,5 s de cada Reels. Os Reels 28, 35 e 41 foram refeitos por estas regras; os já postados (09, 18, 22, 23, 26, 29, 32, 40, 43) ficam como estão. Os documentários seguem as mesmas regras no chat de documentários.

## Conversa com o leitor (tipo de post, 02/12/2026)

Tipo a mais no calendário, sem substituir os outros: posts de interação, que não vendem nada, para fidelizar e movimentar o perfil.

**De onde vem.** Quatro posts que o Mestre salvou e que bombaram: @thayseadriana, carrossel "5 coisas que você só entende depois de ler Dostoiévski" com retrato do autor (5,9 mil curtidas, 245 comentários, 698 compartilhamentos; termina com "qual livro dele mais mexeu com você?"); @eu.poetizo, meme de um gato lendo, "quando você só queria ler um clássico russo, mas parece que precisa de um curso de fonética antes", com a legenda listando nomes completos (1,7 mil curtidas, 198 compartilhamentos); @pocketdiarybookclub, carrossel de pôsteres de autores clássicos (5,3 mil curtidas, 267 compartilhamentos); @livroscomcamilla, guia "por onde começar Dostoiévski" em quatro níveis, preso ao aniversário do autor.

**O que eles têm em comum.**
1. O assunto é o leitor, não o livro: identificação, dor comum, orientação.
2. Dá vontade de salvar (lista, guia) ou de mandar para um amigo (meme, humor).
3. Pergunta fácil no fim, que dá vontade de responder.
4. O autor é o herói.

**Regras.**
- Nenhum link, nenhuma chamada de amostra, nenhum "Comente PALAVRA", nenhum número de livro na bio.
- Nenhum livro nosso em destaque (sem capa); no máximo citado de passagem, se fizer sentido no conteúdo.
- Legenda termina com uma pergunta fácil.
- Fatos só com fonte em `docs/fontes.md`.
- Visual de sempre (verde e dourado, papel, Cormorant e EB Garamond, gravuras da edição). Nada de imagem de terceiros nem meme baixado; quando precisar de ilustração, prompt para o Mestre gerar no ChatGPT.
- Vale prender a datas (aniversário do autor, Natal, data de publicação).
- **Referência é o formato, não o texto** (Mestre, 02/12): nunca repetir título, gancho, pergunta final ou estrutura de frase dos posts de referência. Escrever a nossa piada, partindo dos nossos livros e autores.

**Primeiro lote (posts 45 a 48):** pequena gramática dos nomes russos (meme dos nomes), 5 sintomas de quem já leu Dostoiévski, por onde começar Stifter (guia em quatro níveis), qual clássico você abandonou e quer tentar de novo.

**Vale também para os posts de venda.** A pessoa salva o que é útil para ela: carrosséis com cara de lista ou guia (ex.: "o que O Duplo faz com quem lê") podem deixar o livro e a chamada só para o último slide.

## Lista e segredo (formato de Reels, 03/12/2026)

> **VETADO pelo Mestre em 03/12/2026** ("vídeos ruins sem voz"): o formato "lista e segredo" sem narração não é mais produzido. Os posts 51 a 54 estão cancelados na fila (histórico mantido, MP4 retirados). Os vídeos do selo têm narração com a voz do perfil (`videos/scripts/gerar_voz.py`). Formato novo só entra como proposta escrita, aprovada pelo Mestre antes de produzir.

Formato a mais, que soma aos outros (não substitui os documentários, os trechos nem os começos): Reels curtos de texto na tela e música, sem narração, montados por `videos/src/listas/` a partir de `src/listas/listas.json` (composições `Lista-<id>` e `Lista-<id>-b`).

**Estudo dos posts de sucesso do nicho (03/12).**
- @abibliotecadedante (20 mil seguidores): "Os casais mais icônicos da literatura" teve 52,8 mil views, 104 comentários e 293 compartilhamentos, em contagem do 20º ao 1º, com legenda que provoca a discordância sobre o primeiro lugar; "Neste quadro existe uma frase escondida" (O Grito) teve 25,9 mil. Os dois estão em séries fixas do Instagram ("Top20 - listas literárias", "Obras de arte analisadas"). A maioria dos posts do perfil fica entre 500 e 3 mil.
- @thayseadriana (35,7 mil): "O Brasil não cabe no quintal de ninguém!" (52 mil, 520 reposts), uma frase de livro ligada a um assunto do momento; a lista "livros para a estante de todo brasileiro" teve 20,1 mil. Música popular conhecida, sem narração.
- @eu.poetizo (62 mil): uma frase de verdade emocional sobre "o último instante" teve 33 mil; colagens animadas de Noites Brancas e Clarice, 17 e 13 mil. Os fracos (1 mil) são só imagem com hashtag.

**A fórmula.**
1. Quadro 0 com UMA frase grande que promete: uma lista, um segredo ou uma verdade emocional.
2. Contagem regressiva ou revelação guardada para o fim (a pessoa fica para ver o primeiro lugar ou o segredo).
3. 10 a 30 s, texto na tela, música marcante desde o segundo 0, sem narração.
4. Uma referência que todo mundo conhece como porta de entrada (Dostoiévski, Anna Kariênina, um conto de Natal).
5. Legenda com pergunta de debate e uma isca para discordar (o primeiro lugar, quem ficou de fora).
6. Identificação e orgulho geram compartilhamento ("isso sou eu", "todo mundo devia ler").
7. Volume: muitos tiros, poucos estouros. É formato barato de produzir, então dá para postar mais.
8. Séries fixas: cada mecânica vira série com nome (ex.: "Listas do Escaravelho", "O segredo do livro"), que o Instagram agrupa.

**Regras nossas.**
- Visual da casa: papel e ficha de biblioteca nas listas; fundo verde com as gravuras da edição nos segredos. Nada de forma geométrica no lugar de arte.
- Trilha CC0 diferente em cada vídeo (`public/audio/LICENCAS.md`). Música do acervo do Instagram só entra pelo app, na hora de postar; aqui vai trilha própria com licença.
- O nosso livro entra só se fizer parte natural da lista, nunca como anúncio: sem capa, sem "Comente PALAVRA", sem número na bio no vídeo.
- Contagem sem spoiler pesado; as posições são opinião do selo e a legenda assume isso.
- Segredos só com fato com fonte em `docs/fontes.md`. Se a fonte não sustenta o gancho, o gancho muda (ex.: "a crítica odiou" virou "o próprio autor disse que não deu certo", porque a recepção de O Duplo foi dividida).
- Referência é o formato, não o texto: nada de repetir título, gancho ou pergunta dos posts estudados.
- Fecho com a pergunta na tela, que manda de volta para o começo. Duas aberturas (A e B), como nos outros Reels.

**Revisão de 03/12 (recado do Mestre sobre o 51 já postado: "baita potencial desperdiçado, formato horroroso").** O que estava errado e virou regra:
1. Toda cena tem algo para ver em tela cheia: retrato do autor (`public/autores/hd/`), gravura da edição (`public/ilustracoes/bunte-steine/`), a assinatura da capa. Nada de ficha pequena sobre papel vazio; nada de tela só com fundo.
2. Ranking com 5 itens (no máximo 6), 4 a 5 s cada, ritmo que cresce até o 1º; pausa antes do 1º, com a trilha baixando e voltando inteira com ele; o 1º fica mais tempo e entra diferente.
3. O valor do item é UMA frase de por que aquele final dói (ou por que o livro vale), sem contar o que acontece. "Sem spoiler" não pode virar "sem conteúdo".
4. Curadoria honesta: livro nosso só se ele estiver mesmo entre os melhores daquela lista; o que é discutível do jeito errado sai.
5. Texto grande, legível no celular; nada de listinha acumulada nem cabeçalho miúdo fixo.
6. Quadro 0 com imagem forte e o título grande (no ranking, faixas com o olhar de cada autor).
7. Antes de entregar: assistir inteiro como espectador, folha a cada 1 s (`folha-1s.jpg` na pasta da fila) e dizer com honestidade se pararia o dedo.

**Primeiro lote (posts 51 a 54):** os 10 finais mais tristes da literatura russa (contagem), 6 clássicos que cabem numa tarde (lista), a caverna de gelo de Bergkristall (segredo), o livro que o próprio Dostoiévski disse que não deu certo (segredo).

## Formatos novos: só com aprovação (Mestre, 03/12/2026)
Nenhum formato novo começa por conta própria. Ideia de formato vem como proposta escrita (o que é, referência, exemplo de roteiro, custo) para o Mestre aprovar antes de produzir qualquer peça. Os formatos em uso seguem: documentários, começos e trechos narrados, carrosséis, conversa com o leitor (45 a 48) e Stories.

## Próximos passos
1. Templates dos 5 formatos + versão curta da vinheta para fechamento.
2. Calendário de 30 dias distribuindo livros e formatos (planilha ou `docs/calendario.md`).
3. Renderizar a primeira semana em `videos/out/` com legendas em `docs/legendas/`.
4. Primeiro capítulo de cada livro no site (precisa dos arquivos finais dos livros).
5. Versões curtas (15 a 30 s) dos Reels acima de 30 s: 05 Noites Brancas (40 s), 09 Leskov (32 s), 22 Turmalin (42 s), 23 Bergkristall (43 s), 26 Dickens (31 s), 28 Granit (35 s). Pasta `instagram/fila/<post>/reels_curto.mp4`.
6. Para os próximos Reels: entregar duas aberturas (`reels.mp4` e `reels_b.mp4`) e legenda alternativa com "mande para quem..." em `legenda_b.txt`.
7. Carrosséis "leia este se você" para cada livro do catálogo (01 a 06), com livros de comparação.
