import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { COR, FPS, TITULO, clamp } from "./tema";

// Narração numa tomada só: os tempos de cada batida e de cada palavra vêm de
// src/narracao/<id>.json (scripts/gerar_voz.py). Aqui ficam os utilitários de
// tempo e a legenda sincronizada palavra a palavra.

export type Palavra = { t: string; inicio: number; fim: number };
export type Batida = { id: string; inicio: number; fim: number; palavras: number[] };
export type Narracao = { arquivo: string; duracao: number; batidas: Batida[]; palavras: Palavra[] };

const limpa = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");

/** Quadro em que uma palavra é dita (primeira ocorrência a partir de `de`, em segundos). */
export const quadroDaPalavra = (n: Narracao, palavra: string, de = 0): number => {
  const alvo = limpa(palavra);
  const p = n.palavras.find((w) => w.inicio >= de && limpa(w.t).startsWith(alvo));
  return Math.round((p ? p.inicio : de) * FPS);
};

/** Agrupa as palavras em legendas curtas (até `max` palavras, quebrando na pontuação). */
export const blocosDeLegenda = (n: Narracao, max = 3): { palavras: Palavra[]; inicio: number; fim: number }[] => {
  const blocos: Palavra[][] = [];
  let atual: Palavra[] = [];
  const cortes = new Set(n.batidas.map((b) => b.palavras[0]));
  n.palavras.forEach((w, i) => {
    if (atual.length && cortes.has(i)) {
      blocos.push(atual);
      atual = [];
    }
    atual.push(w);
    if (atual.length >= max || /[.,:;!?…]$/.test(w.t)) {
      blocos.push(atual);
      atual = [];
    }
  });
  if (atual.length) {
    blocos.push(atual);
  }
  return blocos.map((b, i) => ({
    palavras: b,
    inicio: b[0].inicio,
    // fica na tela até a próxima legenda entrar (ou 0,35 s depois da última palavra);
    // se a próxima entra logo depois (menos de 0,9 s), emenda: a legenda não some por 2 ou 3 quadros
    fim: (() => {
      const prox = blocos[i + 1]?.[0].inicio;
      const ultima = b[b.length - 1].fim;
      if (prox !== undefined && prox - ultima < 0.9) return prox - 0.04;
      return Math.min(prox ?? ultima + 0.5, ultima + 0.35);
    })(),
  }));
};

/** Legenda sincronizada: bloco curto, a palavra dita acende em dourado. */
export const Legenda: React.FC<{ narracao: Narracao; y?: number; ate?: number; ocultar?: [number, number][]; tarja?: boolean }> = ({ narracao, y = 1400, ate, ocultar = [], tarja = false }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const blocos = React.useMemo(() => blocosDeLegenda(narracao), [narracao]);
  const bloco = blocos.find((b) => t >= b.inicio - 0.04 && t < b.fim);
  if (!bloco || (ate !== undefined && frame > ate) || ocultar.some(([a, b]) => frame >= a && frame < b)) {
    return null;
  }
  const entra = interpolate(t, [bloco.inicio - 0.04, bloco.inicio + 0.1], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: y,
          textAlign: "center",
          fontFamily: TITULO,
          fontWeight: 600,
          fontSize: 66,
          lineHeight: 1.12,
          color: COR.papel,
          opacity: entra,
          transform: `translateY(${(1 - entra) * 14}px) scale(${0.97 + 0.03 * entra})`,
          textShadow: "0 3px 22px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.9), 0 0 2px #000",
        }}
      >
        <span style={tarja ? { display: "inline-block", background: "rgba(4,21,15,0.78)", borderRadius: 18, padding: "6px 22px 12px", boxShadow: "0 8px 30px rgba(0,0,0,0.35)" } : undefined}>
        {bloco.palavras.map((w, i) => {
          const dita = t >= w.inicio - 0.03;
          const agora = t >= w.inicio - 0.03 && t < w.fim + 0.08;
          return (
            <span key={i} style={{ color: agora ? COR.dourado : dita ? COR.papel : "rgba(239,230,210,0.55)", display: "inline-block", margin: "0 0.14em" }}>
              {w.t}
            </span>
          );
        })}
        </span>
      </div>
    </AbsoluteFill>
  );
};
