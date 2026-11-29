import noitesBrancasODuplo from "./noites-brancas-o-duplo.json";

// Índices de narração gerados por scripts/gerar_voz.py (um por ponte).
export type Fala = { arquivo: string; duracao: number; texto: string; marca: string };
export const NARRACOES: Record<string, Record<string, Fala>> = {
  "noites-brancas-o-duplo": noitesBrancasODuplo,
};
