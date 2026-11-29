import noitesBrancasODuplo from "./noites-brancas-o-duplo.json";
import type { Narracao } from "../doc/narracao";

// Índices de narração gerados por scripts/gerar_voz.py (um por ponte).
export const NARRACOES: Record<string, Narracao> = {
  "noites-brancas-o-duplo": noitesBrancasODuplo,
};
