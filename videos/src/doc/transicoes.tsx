import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { clamp } from "./tema";

// Transições com máscara para TransitionSeries.
// - tinta: a cena nova se espalha como uma mancha de tinta de borda irregular.
// - fenda: uma fenda diagonal de luz dourada abre a cena nova.
// - clarão: a cena antiga queima em luz quente e a nova surge do desfoque.

type Vazio = Record<string, never>;

// ---------------------------------------------------------------- tinta
// borda irregular calculada em JS (clip-path síncrono, sem imagem para carregar)
const ruido = (theta: number, semente: number) =>
  Math.sin(theta * 3 + semente) * 0.5 +
  Math.sin(theta * 7 + semente * 2.3) * 0.28 +
  Math.sin(theta * 13 + semente * 0.7) * 0.15 +
  Math.sin(theta * 29 + semente * 1.9) * 0.07;

const mancha = (cx: number, cy: number, r: number, semente: number) => {
  if (r <= 0) {
    return "";
  }
  const n = 140;
  const pts = Array.from({ length: n }, (_, i) => {
    const th = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.22 * ruido(th, semente));
    return `${(cx + Math.cos(th) * rr).toFixed(1)},${(cy + Math.sin(th) * rr).toFixed(1)}`;
  });
  return `M${pts.join(" L")} Z`;
};

const mascaraTinta = (u: number, cx: number, cy: number, semente: number) => {
  const e = u * u * (3 - 2 * u);
  const r = e * 1900;
  if (r < 1) {
    // path vazio é ignorado pelo navegador e mostraria a cena inteira: recorta tudo
    return "inset(50% 50% 50% 50%)";
  }
  return `path('${mancha(cx, cy, r, semente)} ${mancha(cx + 260, cy - 420, r * 0.6 - 80, semente + 3)} ${mancha(cx - 280, cy + 460, r * 0.55 - 110, semente + 7)}')`;
};

type TintaProps = { cx?: number; cy?: number; semente?: number };
const Tinta: React.FC<TransitionPresentationComponentProps<TintaProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  if (presentationDirection === "exiting") {
    return <AbsoluteFill style={{ filter: `brightness(${1 - presentationProgress * 0.5})` }}>{children}</AbsoluteFill>;
  }
  const m = mascaraTinta(presentationProgress, passedProps.cx ?? 540, passedProps.cy ?? 960, passedProps.semente ?? 4);
  return (
    <AbsoluteFill style={{ clipPath: m }}>
      {children}
    </AbsoluteFill>
  );
};
export const tinta = (props: TintaProps = {}): TransitionPresentation<TintaProps> => ({ component: Tinta, props });

// ---------------------------------------------------------------- fenda
const Fenda: React.FC<TransitionPresentationComponentProps<Vazio>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const u = presentationProgress;
  if (presentationDirection === "exiting") {
    return (
      <AbsoluteFill style={{ transform: `scale(${1 + u * 0.06})`, filter: `blur(${u * 6}px) brightness(${1 - u * 0.35})` }}>
        {children}
      </AbsoluteFill>
    );
  }
  const pos = interpolate(u, [0, 1], [-25, 125]);
  const m = `linear-gradient(160deg, #000 ${pos - 8}%, rgba(0,0,0,0) ${pos + 2}%)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          WebkitMaskImage: m,
          maskImage: m,
          transform: `scale(${1.08 - u * 0.08})`,
        }}
      >
        {children}
      </AbsoluteFill>
      {/* a borda da fenda é uma lâmina de luz */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(160deg, rgba(0,0,0,0) ${pos - 3}%, rgba(255,226,170,0.55) ${pos - 0.6}%, rgba(255,246,225,0.8) ${pos}%, rgba(215,165,91,0.35) ${pos + 0.8}%, rgba(0,0,0,0) ${pos + 3.5}%)`,
          mixBlendMode: "screen",
          filter: "blur(4px)",
          opacity: 0.8 * Math.sin(Math.PI * u),
        }}
      />
    </AbsoluteFill>
  );
};
export const fenda = (): TransitionPresentation<Vazio> => ({ component: Fenda, props: {} });

// ---------------------------------------------------------------- clarão
const Clarao: React.FC<TransitionPresentationComponentProps<Vazio>> = ({
  children,
  presentationDirection,
  presentationProgress,
}) => {
  const u = presentationProgress;
  // curva de luz única para as duas cenas: sobe até o meio e desce, sem degrau
  const luz = Math.sin(Math.PI * u);
  if (presentationDirection === "exiting") {
    return (
      <AbsoluteFill style={{ filter: `brightness(${1 + luz * 1.4}) sepia(${luz * 0.5}) blur(${luz * 8}px)` }}>{children}</AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ opacity: interpolate(u, [0.25, 0.75], [0, 1], clamp) }}>
      <AbsoluteFill style={{ filter: `brightness(${1 + luz * 1.4}) blur(${luz * 8}px)` }}>{children}</AbsoluteFill>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 45%, rgba(255,238,205,1), rgba(233,164,65,0.6) 45%, rgba(0,0,0,0) 80%)",
          mixBlendMode: "screen",
          opacity: luz * 0.8,
        }}
      />
    </AbsoluteFill>
  );
};
export const clarao = (): TransitionPresentation<Vazio> => ({ component: Clarao, props: {} });
