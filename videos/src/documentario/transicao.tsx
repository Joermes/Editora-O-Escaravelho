import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { clamp } from "../doc/tema";

// Transições entre cenas dos documentários. A cena nova é desenhada por cima dos
// últimos quadros da anterior (que continua andando por baixo), revelada por uma
// máscara: tinta que se espalha, fenda de luz diagonal, clarão quente ou página
// que vira. Só nas trocas de mundo; o padrão continua sendo o corte seco.

export type TipoTransicao = "tinta" | "fenda" | "clarao" | "pagina" | "dissolve";
export const DURACAO_TRANSICAO: Record<TipoTransicao, number> = { tinta: 14, fenda: 12, clarao: 12, pagina: 14, dissolve: 24 };

const ruido = (th: number, s: number) => Math.sin(th * 3 + s) * 0.5 + Math.sin(th * 7 + s * 2.3) * 0.28 + Math.sin(th * 13 + s * 0.7) * 0.15 + Math.sin(th * 29 + s * 1.9) * 0.07;
const mancha = (cx: number, cy: number, r: number, s: number) => {
  if (r <= 0) return "";
  const n = 120;
  const pts = Array.from({ length: n }, (_, i) => {
    const th = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.2 * ruido(th, s));
    return `${(cx + Math.cos(th) * rr).toFixed(1)},${(cy + Math.sin(th) * rr).toFixed(1)}`;
  });
  return `M${pts.join(" L")} Z`;
};

/** Envolve a cena nova durante a entrada (u = 0 → 1). Por baixo, escurece de leve a cena que sai. */
export const Entrada: React.FC<{ tipo: TipoTransicao; u: number; children: React.ReactNode; semente?: number }> = ({ tipo, u, children, semente = 3 }) => {
  const e = Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, u)));
  const sob = <AbsoluteFill style={{ background: "#000", opacity: 0.35 * Math.sin(Math.PI * Math.min(1, u)) }} />;
  if (tipo === "dissolve") {
    // dissolução lenta, para as passagens de tom grave
    return <AbsoluteFill style={{ opacity: e }}>{children}</AbsoluteFill>;
  }
  if (tipo === "tinta") {
    const r = e * 1900;
    const clip = r < 1 ? "inset(50% 50% 50% 50%)" : `path('${mancha(540, 900, r, semente)} ${mancha(820, 420, r * 0.6 - 90, semente + 3)} ${mancha(260, 1420, r * 0.55 - 120, semente + 7)}')`;
    return (
      <>
        {sob}
        <AbsoluteFill style={{ clipPath: clip }}>{children}</AbsoluteFill>
      </>
    );
  }
  if (tipo === "fenda") {
    const pos = interpolate(e, [0, 1], [-20, 125]);
    const m = `linear-gradient(160deg, #000 ${pos - 8}%, rgba(0,0,0,0) ${pos + 2}%)`;
    return (
      <>
        {sob}
        <AbsoluteFill style={{ WebkitMaskImage: m, maskImage: m, transform: `scale(${1.06 - 0.06 * e})` }}>{children}</AbsoluteFill>
        <AbsoluteFill
          style={{
            background: `linear-gradient(160deg, rgba(0,0,0,0) ${pos - 4}%, rgba(255,226,170,0.3) ${pos - 1}%, rgba(255,246,225,0.45) ${pos}%, rgba(215,165,91,0.2) ${pos + 1}%, rgba(0,0,0,0) ${pos + 4}%)`,
            mixBlendMode: "screen",
            filter: "blur(10px)",
            opacity: Math.sin(Math.PI * e) ** 1.5,
          }}
        />
      </>
    );
  }
  if (tipo === "clarao") {
    const luz = Math.sin(Math.PI * e);
    return (
      <>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,238,205,1), rgba(233,164,65,0.55) 45%, rgba(0,0,0,0) 80%)", mixBlendMode: "screen", opacity: luz * 0.8 }} />
        <AbsoluteFill style={{ opacity: interpolate(e, [0.3, 0.75], [0, 1], clamp), filter: `brightness(${1 + luz * 0.8}) blur(${luz * 6}px)` }}>{children}</AbsoluteFill>
      </>
    );
  }
  // página que vira: a cena nova entra da direita como uma folha, com sombra na dobra
  const x = interpolate(e, [0, 1], [1080, 0]);
  return (
    <>
      {sob}
      <AbsoluteFill style={{ transform: `translateX(${x}px) rotateY(${(1 - e) * -12}deg)`, transformOrigin: "0% 50%", boxShadow: "-40px 0 60px rgba(0,0,0,0.5)" }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ left: x - 60, width: 60, background: "linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,0.35))", opacity: 1 - e }} />
    </>
  );
};
