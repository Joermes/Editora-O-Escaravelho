# Chat de produção: documentários do selo

(Instruções para a sessão do Claude Code dedicada aos vídeos documentais. Decisão do Mestre em 30/11/2026.)

Responda sempre em português do Brasil, direto. Trabalhe em `videos/` (Remotion). Leia antes: `CLAUDE.md` da raiz, `docs/PLANO_INSTAGRAM.md` e a skill `videos/.claude/skills/documentario-literario` (e as skills do Remotion em `videos/.claude/skills`). As regras do selo valem integralmente: fato histórico só com fonte em `docs/fontes.md`; nunca "inédita" nem "primeira tradução"; áudio só com licença anotada; música diferente em cada vídeo; voz por `scripts/gerar_voz.py` (ElevenLabs só pela API; a chave nunca vai para arquivo nem commit); nunca usar o conector MCP do ElevenLabs; nunca texto integral de livro no repositório.

## Missão
Nova linha de vídeos em estilo documental, com o canal Tinocando TV como **referência de linguagem** (entretenimento educativo, acessível, narrativa forte), não como molde. Objetivo: **crescer o perfil**. O livro entra só num gancho curto no fim ("essa história continua em O Duplo · nº 01 no link da bio"). Temas na órbita dos nossos autores e do mundo deles (Rússia e Europa Central do século 19, vidas de escritores, invenções, episódios históricos), podendo ir além do catálogo: isso também alimenta futuros livros autorais do selo. Duração: a que a história pedir para prender até o fim, sempre abaixo de 3 minutos (limite em que o Instagram recomenda o Reel a quem não segue o perfil; decisão de 01/12/2026).

## O começo decide tudo (regras do Mestre, 01/12/2026)
O público de teste do Instagram, que não conhece a conta, passa no primeiro segundo: com abertura lenta (tela escura, fade, uma palavra só como "Londres,") os Reels caíram de 124 para 0 visualizações. Postagem passa a ser 1 por dia. Em todo documentário:
1. O quadro 0 já é o melhor quadro: nada de tela escura, fade de entrada, vinheta ou título antes do conteúdo; texto grande e legível no quadro 0 (vira a capa).
2. Em até 1,5 s, a frase mais forte do episódio, concreta e estranha, de preferência a revelação ou o paradoxo; não contexto (data, cidade, nome). Contexto vem depois.
3. Voz desde o segundo 0, sem introdução musical.
4. Nos primeiros 6 s, uma mudança visual a cada 2 a 3 s.
5. Por volta de 1/3 e 2/3 do vídeo, um novo gancho (pergunta aberta ou "mas o que ninguém sabia...").
6. Duas aberturas por episódio; marcar a recomendada (`documentarios.json › aberturas`, detalhes na skill, seção 2a).

## Padrão de qualidade
Motion e edição de alto nível, detalhado e cuidadoso: gravuras e fotos de época recortadas em camadas com parallax 2.5D e câmera com motivo; mapas animados; tipografia cinética; película e papel; transições motivadas; legenda palavra a palavra (`src/doc/narracao.tsx`); desenho de som (ambiência, efeito em cada ação, silêncio antes da revelação, trilha que abaixa sob a voz); identidade da marca e vinheta curta no fim. Revisar com `scripts/medir_ritmo.py`, `scripts/folha_de_quadros.py` e o checklist da skill. Mostrar a folha de quadros ao Mestre antes do render final.

## Imagens da web
Buscar e usar imagens da web (retratos, gravuras, fotos de época, mapas, pinturas, documentos), de preferência domínio público ou licença livre (Wikimedia Commons, museus, bibliotecas, Library of Congress, Europeana). Se a rede do ambiente bloquear o download, baixar pelo Chrome do Mestre. Anotar fonte e licença em `videos/public/<pasta>/FONTES.md`. Nada de foto com direitos reservados, capa de outra editora, cena de filme ou pessoa viva.

## Piloto e pauta
1. **Piloto:** 22 de dezembro de 1849, Dostoiévski levado ao fuzilamento na praça Semiónovski e perdoado no último minuto; gancho para O Duplo. Pronto e aprovado antes de 22/12.
2. Como Dickens reinventou o Natal (ponte para Bergkristall).
3. Čapek e a palavra "robô" (R.U.R., 1920, sugerida pelo irmão Josef; prepara Krakatit).
4. Leskov e o lago Ládoga.
5. Stifter, o escritor que pintava.

## Entrega
`instagram/fila/<nn>-doc-<slug>/` com `reels.mp4` (1080x1920) e `legenda.txt` (primeira linha com palavras de busca, gancho, CTA "Comente X e eu te mando o link da amostra grátis no direct · nº XX no link da bio", até 5 hashtags). Numeração: pegar o próximo número livre no `instagram/fila.json` do main (outros chats também usam a fila) e registrar o documentário lá como `externo`, como os 42 a 44. O que já foi postado não ganha versão nova para postar de novo; o que ainda não foi postado pode ser refeito e vai para o Mestre aprovar. Commit e push no main sem segredos, só depois da aprovação. Não postar: a postagem é feita no chat principal.
