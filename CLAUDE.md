# O Escaravelho — site e vídeos do selo

Selo editorial que publica traduções novas, direto da língua de origem, de clássicos em domínio público (prioridade para obras sem tradução em português ou só com traduções antigas/indiretas; nem todas são inéditas: O Duplo tem tradução de Paulo Bezerra pela Editora 34, então nunca escrever "inédita" sem checar; a Editora 34 a anuncia como "primeira tradução direta do russo", então a nossa é "nova tradução direta do russo", nunca "primeira"). Tradutores (pseudônimos): Otávio Serra (russo), Teodoro Schmidt (alemão).

## Estrutura

- `livros.json` — catálogo, fonte única de verdade. Cada livro tem um `numero` fixo (01, 02...) que aparece nos vídeos ("nº 03 no link da bio") e vira âncora no site (`#n03`).
- `build.py` — gera `index.html` a partir de `livros.json` (precisa de Pillow). Rodar `python3 build.py` depois de mudar o catálogo. O visual e o movimento ficam em `site.css` e `site.js`. O site existe para vender: cada livro é uma seção com o livro em 3D, a `chamada` (frase-gancho em `livros.json`, tirada da sinopse) e o botão da amostra grátis. O livro abre (folha de rosto com gravura) e as ilustrações do miolo (`videos/public/ilustracoes/`) viram máscaras em `ilustracoes/web/`, pintadas de dourado no site. Testar por http, não por `file://` (máscara de imagem exige mesma origem).
- `capas/` — capas originais em alta (1707x2560), usadas nos vídeos; `capas/web/` tem as versões leves (WebP, 600 px) que o `build.py` gera para o site. `livros.json › capa` aponta o arquivo local; `capa_amazon` guarda o link original.
- `index.html` — site publicado no GitHub Pages: https://editoraoescaravelho.github.io/
- `marca/` — logo vetorial. `escaravelho_logo_camadas.svg` tem as camadas separadas (chao, folhas, besouro, bola_O, letra_01..11) para animação.
- `videos/` — projeto Remotion (vídeos e posts do Instagram @editoraoescaravelho). As Agent Skills do Remotion estão em `videos/.claude/skills`.

## Vídeos

- Rodar o Claude Code de dentro de `videos/` para carregar as skills do Remotion.
- `videos/src/livros.json` é cópia do catálogo da raiz: recopiar quando a raiz mudar.
- `videos/src/marca/camadas.ts` tem os paths do logo (viewBox 0 0 1254 1254).
- Composições: `VinhetaAnimada` / `VinhetaAnimadaFeed` (vinheta oficial: besouro articulado, rig em `src/marca/rig.ts`, gerado por `scripts/build_rig.py`) e `Vinheta` / `VinhetaFeed` (versão antiga, só referência).
- Templates dos formatos do plano (estilo documentário): `ComecoDoLivro` (lê `abertura` de `livros.json`; texto sempre em português) e `SeGostouLeia` (lê `src/pontes.json`). Peças comuns em `src/doc/` (película, cenário de Petersburgo, tipografia cinética, transições, vinheta curta, retrato, livro 3D, som).
- Fatos históricos nos vídeos: só com fonte anotada em `docs/fontes.md`.
- Fontes e capas ficam locais em `videos/public/` (capas copiadas de `capas/` por `scripts/sincronizar_capas.py`), para o render não precisar de internet. Retratos em `videos/public/autores/` (domínio público, fonte em `FONTES.md` da pasta; o Mestre autorizou baixar do Wikimedia Commons).
- Renderizar: em ambientes sem internet para o Chrome do Remotion, passar `--browser-executable` com um Chromium local.
- Plano de conteúdo, formatos e regras dos posts: `docs/PLANO_INSTAGRAM.md`. Ler antes de criar vídeos.
- Skill do selo: `videos/.claude/skills/documentario-literario` (identidade, câmera, som, régua de ritmo, checklist), adaptada do repositório Joermes/V-deos. Revisão: `scripts/medir_ritmo.py` e `scripts/folha_de_quadros.py`.
- `SeGostouLeia` é dirigido pelo roteiro: `src/pontes.json › roteiro` é uma lista de batidas (fala + tipo de cena: gancho, outro, anos, lugar, ficha, identico, linha, autor, preso, cidade, rosto, livro, chamada). A narração é uma tomada só: `python3 scripts/gerar_voz.py <id>` (ElevenLabs `eleven_v4`, voz do perfil escolhida pelo Mestre: `09A6pRiVqoyvb0aGCjup`, "Jacob L."; a chave nunca vai para arquivo; o MP3 fica como o ElevenLabs entrega, sem acelerar nem recomprimir) grava `public/audio/voz/<id>.mp3` e `src/narracao/<id>.json` com o tempo de cada batida e de cada palavra. Cada corte cai no início da fala da batida; a legenda (`src/doc/narracao.tsx`) acende palavra a palavra. Trocar a voz = mudar `voz.id` e rodar o script de novo. Tags de entrega do v4 (`roteiro › tag`, ex. `whispers`, `serious`, `softly`, `warmly`): poucas e só onde a entrega muda, porque cada tag vale até a próxima; o ritmo vem da pontuação (reticências, vírgulas), já que o v4 não tem controle de velocidade.
- Som: `src/doc/som.tsx` (trilha que abaixa sob a voz, efeitos). Música: só baixada da internet com licença livre (CC0 de preferência), anotada em `LICENCAS.md`; o ElevenLabs é só para voz. **Variar sempre a trilha: cada vídeo com uma música diferente** (`src/reels.json › trilha`; há Bach e Chopin em `public/audio/musica/`). Para trocar só a música de um vídeo já renderizado: render só do áudio (`npx remotion render src/index.ts <id> out/audio/<id>.mp3`) e `ffmpeg -c:v copy` por cima.
- ElevenLabs: só pela API (`scripts/gerar_voz.py`). O conector MCP do ElevenLabs é a conta da empresa, outra conta: não usar neste projeto para nada (voz, música, imagem).
- Imagens geradas: o Mestre gera no ChatGPT dele (assinatura com uso ilimitado de imagem; decidido em 01/12/2026, mais barato que pagar API). Fluxo: eu escrevo os prompts prontos, no mesmo estilo, com proporção e enquadramento definidos e numerados pela cena; ele gera e manda os arquivos no chat; eu monto. Sem API de imagem paga e nunca pelo ElevenLabs. Recorte de ilustração colado sobre fundo de outro estilo fica com cara de colagem: não usar.
- Filmes em 3D (`src/filmes/`, Three.js): `Filme-cristal` é o livro pop-up (`LivroVivo.tsx`), a direção de arte aprovada para os Reels: mesa à luz de vela, o livro se abre e as gravuras da edição (máscara + silhueta em `public/ilustracoes/`) sobem das páginas como recortes de papel. Renderizar com `--gl=swangle`. Melhorias pendentes: `docs/ASSETS.md`.
- Áudio só com licença clara, anotada em `videos/public/audio/LICENCAS.md`. O que ainda falta (músicas, efeitos, texturas, prompts de ilustração): `docs/ASSETS.md`.
- Documentários (instruções da linha em `docs/PROMPT_DOCUMENTARIOS.md`): roteiro em `src/documentarios.json` (batidas com `tipo` de cena e `pausa` opcional, o silêncio antes de uma revelação: o áudio da voz é tocado em trechos, o arquivo fica intacto), composição `Doc-<id>` em `src/documentario/` (`Documentario.tsx`; kit de teatro de papel recortado em `papel.tsx`: planos com parallax, silhuetas, neve, carimbo, escrita à pena; cenas do episódio registradas por `tipo`, como `pelotao.ts`). Imagens de época em `public/historia/` com `FONTES.md`. O Wikimedia barra downloads automáticos destas sessões (429): pedir ao Mestre pelo navegador. Efeitos CC0 do Freesound em `public/audio/sfx/doc/`. A trilha de cada episódio é declarada no JSON (`trilha`: trechos presos a batidas) e as transições por batida (`transicao`: tinta, fenda, clarao, pagina; só nas trocas de mundo). Antes de mandar prévia, o passe de acabamento da skill (seção 7b): `scripts/saltos.py` e `scripts/revisao_quadros.py`.
- Numeração da fila do Instagram: antes de criar post novo, fazer pull do main e pegar sempre o próximo número livre no `instagram/fila.json` do main (vários chats escrevem na fila; itens de outro chat entram como `"externo": true`).
- Stories e capas de destaque (PNG 1080×1920): `videos/src/stories/Stories.tsx`, gerados por `videos/scripts/gerar_stories.py` em `instagram/stories/<nn>-<slug>/` (com `legenda.txt` dizendo o link da figurinha). A faixa y 1240–1660 fica livre para a figurinha de link; nada de texto acima de y 230.
- Cores da marca: verde `#08271D`, dourado `#D7A55B`. Fontes do site: Cormorant Garamond (títulos) e EB Garamond (texto).

## Regras do KDP para os livros do selo

- Direitos: marcar "Esta é uma obra de domínio público" (a tradução é o diferencial).
- Título com "(Traduzido)"; descrição começando com tópicos curtos (até 80 caracteres) sobre o que a edição tem de original.
- Não inscrever no KDP Select. Não colocar os livros numa série do KDP (o KDP não aceita domínio público em série).
