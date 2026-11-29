import bergkristallNatal from "./bergkristall-natal.json";
import dostoievski24 from "./dostoievski-24.json";
import leskovLadoga from "./leskov-ladoga.json";
import noitesBrancasODuplo from "./noites-brancas-o-duplo.json";
import type { Narracao } from "../doc/narracao";

// Índices de narração gerados por scripts/gerar_voz.py (pontes e Reels curtos).
export const NARRACOES: Record<string, Narracao> = {
  "noites-brancas-o-duplo": noitesBrancasODuplo,
  "leskov-ladoga": leskovLadoga,
  "bergkristall-natal": bergkristallNatal,
  "dostoievski-24": dostoievski24,
};
