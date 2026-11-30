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
- **Cadência:** 1 Reels por dia + 3 carrosséis por semana (2 de convencer, 1 "leia este se você") + 1 bastidor da tradução a cada 2 semanas. Constância vale mais que volume. Horas de intervalo entre posts.
- **Legenda:** primeira linha com autor, título e gênero (busca e Google); 5 hashtags no máximo.
- **Rótulo de IA** ligado nos Reels narrados. Não marcar "perfil gerado por IA".
- **Comentários "Comente X":** o Meta Business Suite não oferece a automação para a nossa conta; o Mestre responde à mão com o link direto da Amazon.

## Próximos passos
1. Templates dos 5 formatos + versão curta da vinheta para fechamento.
2. Calendário de 30 dias distribuindo livros e formatos (planilha ou `docs/calendario.md`).
3. Renderizar a primeira semana em `videos/out/` com legendas em `docs/legendas/`.
4. Primeiro capítulo de cada livro no site (precisa dos arquivos finais dos livros).
5. Versões curtas (15 a 30 s) dos Reels acima de 30 s: 05 Noites Brancas (40 s), 09 Leskov (32 s), 22 Turmalin (42 s), 23 Bergkristall (43 s), 26 Dickens (31 s), 28 Granit (35 s). Pasta `instagram/fila/<post>/reels_curto.mp4`.
6. Para os próximos Reels: entregar duas aberturas (`reels.mp4` e `reels_b.mp4`) e legenda alternativa com "mande para quem..." em `legenda_b.txt`.
7. Carrosséis "leia este se você" para cada livro do catálogo (01 a 06), com livros de comparação.
