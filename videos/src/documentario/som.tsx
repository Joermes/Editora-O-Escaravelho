import React from "react";
import { Som as SomBase } from "../doc/som";

// Efeitos dos documentários: a voz do ElevenLabs sai em torno de −26 LUFS e não é
// processada, então tudo o mais desce para ficar abaixo dela.
export const GANHO_EFEITOS = 0.3;

/** Dentro das cópias congeladas das transições, os efeitos da cena não tocam (senão soariam duas vezes). */
export const SemSom = React.createContext(false);

export const Som: React.FC<{ arquivo: string; em: number; volume?: number }> = ({ volume = 1, ...p }) => {
  const mudo = React.useContext(SemSom);
  return mudo ? null : <SomBase {...p} volume={volume * GANHO_EFEITOS} />;
};
