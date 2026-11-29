import React from "react";
import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import { COR, TEXTO, TITULO, clamp } from "./tema";

// Tipografia cinética. Palavras entram do desfoque para o foco, subindo da
// linha de base; destaques (*assim*) acendem em dourado itálico; a saída é um
// sopro: as palavras sobem e se desfazem em sequência.

const molaSuave = Easing.bezier(0.16, 1, 0.3, 1);

type Token = { palavra: string; destaque: boolean; quebra: boolean };

const tokenizar = (texto: string): Token[] => {
  const tokens: Token[] = [];
  let destaque = false;
  for (const linha of texto.split("\n")) {
    for (const bruto of linha.split(/\s+/).filter(Boolean)) {
      let p = bruto;
      const abre = p.startsWith("*");
      if (abre) {
        destaque = true;
        p = p.slice(1);
      }
      const fecha = p.endsWith("*") || p.match(/\*[.,;:!?…»”]+$/);
      p = p.replace(/\*/g, "");
      tokens.push({ palavra: p, destaque, quebra: false });
      if (fecha) {
        destaque = false;
      }
    }
    if (tokens.length) {
      tokens[tokens.length - 1].quebra = true;
    }
  }
  if (tokens.length) {
    tokens[tokens.length - 1].quebra = false;
  }
  return tokens;
};

export const contarPalavras = (texto: string) => tokenizar(texto).length;

export type PalavrasProps = {
  texto: string;
  /** Quadro (relativo à Sequence) em que a primeira palavra começa a entrar. */
  inicio?: number;
  /** Quadros entre uma palavra e a próxima. */
  passo?: number;
  /** Quadro em que começa a saída; omitido = não sai. */
  saida?: number;
  tamanho?: number;
  cor?: string;
  corDestaque?: string;
  italico?: boolean;
  fonte?: "titulo" | "texto";
  alinhamento?: "left" | "center";
  entrelinha?: number;
  largura?: number | string;
  sombra?: boolean;
};

export const Palavras: React.FC<PalavrasProps> = ({
  texto,
  inicio = 0,
  passo = 4,
  saida,
  tamanho = 64,
  cor = COR.papel,
  corDestaque = COR.dourado,
  italico = false,
  fonte = "texto",
  alinhamento = "left",
  entrelinha = 1.32,
  largura = "100%",
  sombra = true,
}) => {
  const frame = useCurrentFrame();
  const tokens = React.useMemo(() => tokenizar(texto), [texto]);
  const familia = fonte === "titulo" ? TITULO : TEXTO;
  return (
    <div
      style={{
        width: largura,
        fontFamily: familia,
        fontStyle: italico ? "italic" : "normal",
        fontSize: tamanho,
        lineHeight: entrelinha,
        color: cor,
        textAlign: alinhamento,
        textShadow: sombra ? "0 2px 18px rgba(0,0,0,0.65), 0 0 2px rgba(0,0,0,0.5)" : undefined,
      }}
    >
      {tokens.map((tk, i) => {
        const t0 = inicio + i * passo;
        const entra = interpolate(frame, [t0, t0 + 16], [0, 1], { ...clamp, easing: molaSuave });
        const t1 = saida === undefined ? Infinity : saida + i * 1.2;
        const sai = saida === undefined ? 0 : interpolate(frame, [t1, t1 + 14], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
        const acende = tk.destaque ? interpolate(frame, [t0 + 6, t0 + 22], [0, 1], clamp) : 0;
        const deriva = (random(`d${i}${tk.palavra}`) - 0.5) * 30;
        return (
          <React.Fragment key={i}>
            <span
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                opacity: entra * (1 - sai),
                filter: `blur(${(1 - entra) * 14 + sai * 10}px)`,
                transform: `translate(${sai * deriva}px, ${(1 - entra) * tamanho * 0.45 - sai * tamanho * 0.6}px) scale(${0.96 + 0.04 * entra})`,
                fontStyle: tk.destaque ? "italic" : undefined,
                color: tk.destaque ? interpolateCor(cor, corDestaque, acende) : undefined,
                textShadow:
                  tk.destaque && acende > 0
                    ? `0 0 ${24 * acende}px rgba(215,165,91,${0.55 * acende}), 0 2px 18px rgba(0,0,0,0.6)`
                    : undefined,
              }}
            >
              {tk.palavra}
            </span>
            {tk.quebra ? <br /> : i < tokens.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const hex = (c: string) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
const interpolateCor = (a: string, b: string, u: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * u)).join(",")})`;
};

/** Rótulo em versaletes: espaçamento abre, fio dourado é traçado embaixo. */
export const Rotulo: React.FC<{
  texto: string;
  inicio?: number;
  saida?: number;
  cor?: string;
  tamanho?: number;
  alinhamento?: "left" | "center";
}> = ({ texto, inicio = 0, saida, cor = COR.dourado, tamanho = 30, alinhamento = "center" }) => {
  const frame = useCurrentFrame();
  const u = interpolate(frame, [inicio, inicio + 28], [0, 1], { ...clamp, easing: molaSuave });
  const s = saida === undefined ? 0 : interpolate(frame, [saida, saida + 12], [0, 1], clamp);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: alinhamento === "center" ? "center" : "flex-start",
        opacity: u * (1 - s),
        filter: `blur(${s * 8}px)`,
      }}
    >
      <div
        style={{
          fontFamily: TITULO,
          fontWeight: 600,
          fontSize: tamanho,
          textTransform: "uppercase",
          letterSpacing: `${0.12 + 0.28 * u}em`,
          color: cor,
          marginRight: alinhamento === "center" ? `-${0.12 + 0.28 * u}em` : 0,
        }}
      >
        {texto}
      </div>
      <div
        style={{
          marginTop: 14,
          height: 2,
          width: `${interpolate(frame, [inicio + 8, inicio + 38], [0, 220], { ...clamp, easing: molaSuave })}px`,
          background: `linear-gradient(90deg, rgba(215,165,91,0), ${cor}, rgba(215,165,91,0))`,
        }}
      />
    </div>
  );
};

/**
 * Título grande: cada letra sobe de dentro de uma fenda (máscara na linha de
 * base) com leve rotação; depois um brilho de luz varre o título.
 */
export const TituloFenda: React.FC<{
  texto: string;
  inicio?: number;
  saida?: number;
  tamanho?: number;
  cor?: string;
  italico?: boolean;
  passo?: number;
  brilho?: boolean;
}> = ({ texto, inicio = 0, saida, tamanho = 180, cor = COR.papel, italico = false, passo = 2.2, brilho = true }) => {
  const frame = useCurrentFrame();
  const letras = Array.from(texto);
  const fimEntrada = inicio + letras.length * passo + 22;
  const varre = interpolate(frame, [fimEntrada - 6, fimEntrada + 30], [-40, 140], clamp);
  const s = saida === undefined ? 0 : interpolate(frame, [saida, saida + 16], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div
      style={{
        position: "relative",
        fontFamily: TITULO,
        fontStyle: italico ? "italic" : "normal",
        fontWeight: italico ? 500 : 600,
        fontSize: tamanho,
        lineHeight: 1.05,
        color: cor,
        textAlign: "center",
        letterSpacing: "-0.01em",
        opacity: 1 - s,
        filter: `blur(${s * 18}px)`,
        transform: `scale(${1 + s * 0.08})`,
      }}
    >
      <div style={{ display: "inline-block", overflow: "hidden", paddingBottom: tamanho * 0.12, paddingTop: tamanho * 0.08 }}>
        {letras.map((l, i) => {
          const t0 = inicio + i * passo;
          const u = interpolate(frame, [t0, t0 + 22], [0, 1], { ...clamp, easing: molaSuave });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                transform: `translateY(${(1 - u) * 110}%) rotate(${(1 - u) * (i % 2 ? 8 : -8)}deg)`,
                opacity: interpolate(u, [0, 0.3], [0, 1], clamp),
              }}
            >
              {l}
            </span>
          );
        })}
      </div>
      {brilho && varre > -40 && varre < 140 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: tamanho * 0.08,
            color: "transparent",
            backgroundImage: `linear-gradient(105deg, rgba(255,240,210,0) ${varre - 10}%, rgba(255,240,210,0.95) ${varre}%, rgba(255,240,210,0) ${varre + 10}%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            pointerEvents: "none",
          }}
        >
          {texto}
        </div>
      ) : null}
    </div>
  );
};
