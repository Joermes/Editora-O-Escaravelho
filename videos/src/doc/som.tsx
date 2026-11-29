import React from "react";
import { Audio } from "@remotion/media";
import { Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { clamp } from "./tema";

// Camada de som dos templates: trilha que abaixa sob a narração (duck),
// falas em quadros absolutos e efeitos pontuais. Tudo fica no nível da
// composição (fora das cenas), para a trilha conhecer os trechos de voz.

export type Trecho = { inicio: number; fim: number };

/** Trilha de fundo: entra em fade, abaixa sob cada fala e sai em fade no fim. */
export const Trilha: React.FC<{
  arquivo: string;
  falas?: Trecho[];
  volume?: number;
  /** Volume enquanto há voz (fração do volume normal). */
  sobVoz?: number;
  /** Quadros de fade no fim. */
  saida?: number;
}> = ({ arquivo, falas = [], volume = 0.55, sobVoz = 0.38, saida = 45 }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <Audio
      src={staticFile(arquivo)}
      loop
      volume={(f) => {
        const entra = interpolate(f, [0, 20], [0, 1], clamp);
        const sai = interpolate(f, [durationInFrames - saida, durationInFrames - 2], [1, 0], clamp);
        // rampa de 8 quadros antes e 12 depois de cada fala
        let duck = 1;
        for (const t of falas) {
          const d = f < t.inicio ? interpolate(f, [t.inicio - 8, t.inicio], [1, sobVoz], clamp) : interpolate(f, [t.fim, t.fim + 12], [sobVoz, 1], clamp);
          duck = Math.min(duck, d);
        }
        return volume * entra * sai * duck;
      }}
    />
  );
};

/** Uma fala (ou efeito) a partir de um quadro absoluto. */
export const Som: React.FC<{ arquivo: string; em: number; volume?: number }> = ({ arquivo, em, volume = 1 }) => (
  <Sequence from={Math.max(0, Math.round(em))} layout="none">
    <Audio src={staticFile(arquivo)} volume={volume} />
  </Sequence>
);

export const SFX = {
  sopro: "audio/sfx/sopro/whoosh-03.wav",
  soproLongo: "audio/sfx/sopro/whoosh-08.wav",
  livro: "audio/sfx/papel/bookPlace1.ogg",
  pagina: "audio/sfx/papel/bookFlip2.ogg",
  trinco: "audio/sfx/madeira/metalLatch.ogg",
  sino: "audio/sfx/sino/impactBell_heavy_000.ogg",
} as const;
