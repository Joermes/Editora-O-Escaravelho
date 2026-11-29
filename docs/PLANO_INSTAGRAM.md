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

## Próximos passos
1. Templates dos 5 formatos + versão curta da vinheta para fechamento.
2. Calendário de 30 dias distribuindo livros e formatos (planilha ou `docs/calendario.md`).
3. Renderizar a primeira semana em `videos/out/` com legendas em `docs/legendas/`.
4. Primeiro capítulo de cada livro no site (precisa dos arquivos finais dos livros).
