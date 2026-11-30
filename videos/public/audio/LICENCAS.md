# Licenças do áudio

## Gerado no ElevenLabs (conta do selo)

| Arquivo | Origem | Licença | Uso |
| --- | --- | --- | --- |
| `musica/noturno.mp3` | ElevenLabs Music (modelo `eleven_music_v2_5`), gerada em 29/11/2026 pelo conector da conta do selo. Prompt: piano solo com cordas graves, noturno lento em tom menor, ~66 bpm, instrumental. Volume nivelado em −18 LUFS. | Termos do ElevenLabs para o plano da conta (Starter em 29/11/2026). **Conferir nos termos do plano se o uso comercial em redes sociais está coberto** antes de impulsionar/anunciar. | trilha dos Reels (Petersburgo, Dostoiévski) |
| `musica/pastoral.mp3` | ElevenLabs Music (`eleven_music_v2_5`), gerada em 29/11/2026 pelo conector da conta do selo. Prompt: peça pastoral de câmara (cordas, clarinete, piano), conto alpino de inverno, ~72 bpm, instrumental. Nivelada em −18 LUFS. | Termos do ElevenLabs para o plano da conta (conferir uso comercial). | trilha dos posts de Stifter |
| `voz/<ponte>.mp3` | ElevenLabs TTS (`eleven_v4`), voz "Jacob L. - Clear eLearning & Explainers" (`09A6pRiVqoyvb0aGCjup`, biblioteca de vozes do ElevenLabs), gerada por `scripts/gerar_voz.py`, sem processamento. | Idem (termos do plano). | narração |

## CC0 (acervo do V-deos)

Os arquivos abaixo são **CC0 1.0** (domínio público, uso comercial livre, sem crédito obrigatório):
https://creativecommons.org/publicdomain/zero/1.0/

Vieram do acervo do repositório **Joermes/V-deos** (`assets/`), em 29/11/2026, onde a licença e a origem
de cada arquivo estão documentadas (`assets/audio/2026-11-12/catalogo.csv`, `assets/musica/CREDITOS.txt`
e os `License.txt` dos pacotes Kenney). Só entrou aqui o que tem licença clara **e** combina com o tom do selo.
Ficaram de fora: as trilhas chiptune e cyberpunk (não combinam) e o `whip.wav` (CC BY 4.0, pede crédito).

| Pasta / arquivo | Origem | Autor | Licença | Uso sugerido |
| --- | --- | --- | --- | --- |
| `sfx/papel/book*.ogg`, `cloth*.ogg` | Kenney, pacote **RPG Audio** (www.kenney.nl) — `sfx/KENNEY_RPG_LICENSE.txt` | Kenney | CC0 | livro abrindo e fechando, página virando, livro pousando, tecido |
| `sfx/madeira/creak*.ogg`, `door*.ogg`, `metalLatch.ogg` | Kenney, **RPG Audio** | Kenney | CC0 | rangido de assoalho e de porta, trinco (interiores de época) |
| `sfx/passos/footstep_{wood,snow,concrete}_*.ogg` | Kenney, **Impact Sounds** — `sfx/KENNEY_IMPACT_LICENSE.txt` | Kenney | CC0 | passos no assoalho, na neve (Bergkristall), na pedra (Petersburgo) |
| `sfx/sino/impactBell_heavy_*.ogg` | Kenney, **Impact Sounds** | Kenney | CC0 | badalada grave para revelação ou fecho (usar baixo) |
| `sfx/sopro/whoosh-01/03/05/08.wav` | cortes de "Wierd Whooshes" — https://opengameart.org/content/wierd-whooshes | bosslevelaudio | CC0 | sopro discreto nas transições com máscara |
| `sfx/sopro/whoosh2.wav` | "Air Whoosh" — https://opengameart.org/content/air-whoosh | pyranostudios | CC0 | sopro de ar longo (5 s), para a fenda de luz |
| `musica/exploration-theme.ogg` | "Exploration Theme" — https://opengameart.org/content/exploration-theme | megaconde | CC0 | trilha ambiente de 2:14. **A avaliar pelo Mestre**: ainda não foi ouvida aqui; usar só se o clima servir |
| `musica/goldberg-aria.mp3`, `musica/goldberg-var25.mp3` | "The Open Goldberg Variations" (J. S. Bach, BWV 988), Ária e Variação 25, primeiros 70 s — https://archive.org/details/The_Open_Goldberg_Variations-11823 | Kimiko Ishizaka (piano) | CC0 | trilha dos filmes em 3D: a Ária para os Começos do Livro, a Variação 25 (lenta, sombria) para O Duplo |

Ao adicionar áudio novo: só com licença clara (CC0 de preferência; CC BY só anotando o crédito exigido),
uma linha nesta tabela com origem, autor e licença, e o arquivo de licença do pacote junto quando houver.
