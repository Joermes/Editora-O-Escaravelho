import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { COR, clamp } from "./tema";

// Acabamento de película: grão vivo, cintilação de projetor, vinheta,
// feixes de luz, vazamentos de luz e poeira em suspensão com profundidade.
// Tudo determinístico (random com semente) para renders repetíveis.

/** Grão de filme que muda a cada quadro. */
export const Grao: React.FC<{ intensidade?: number }> = ({ intensidade = 0.16 }) => {
  const frame = useCurrentFrame();
  const semente = frame % 24;
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: intensidade, pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`grao-${semente}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={semente} stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.2 -0.6" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grao-${semente})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Cintilação sutil de projetor + linhas de arranhão ocasionais. */
export const Projetor: React.FC<{ forca?: number }> = ({ forca = 1 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const brilho = (random(`flick${frame}`) - 0.5) * 0.06 * forca;
  const temRisco = random(`risco${Math.floor(frame / 3)}`) > 0.82;
  const xRisco = random(`xrisco${Math.floor(frame / 3)}`) * width;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          backgroundColor: brilho > 0 ? "#fff" : "#000",
          opacity: Math.abs(brilho),
          mixBlendMode: brilho > 0 ? "soft-light" : "multiply",
        }}
      />
      {temRisco ? (
        <div
          style={{
            position: "absolute",
            left: xRisco,
            top: 0,
            width: 1.5,
            height,
            background: "linear-gradient(transparent, rgba(241,215,166,0.35) 30%, rgba(241,215,166,0.15) 70%, transparent)",
            opacity: 0.5 * forca,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

/** Escurece as bordas. */
export const Vinheta: React.FC<{ forca?: number }> = ({ forca = 0.65 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,${forca}) 100%)`,
    }}
  />
);

/** Feixes de luz volumétrica que entram por cima, oscilando devagar. */
export const Feixes: React.FC<{ cor?: string; forca?: number; angulo?: number; x?: number }> = ({
  cor = COR.douradoClaro,
  forca = 0.35,
  angulo = 18,
  x = 70,
}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const feixes = [0, 1, 2, 3, 4];
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none", overflow: "hidden" }}>
      {feixes.map((i) => {
        const largura = 90 + random(`fl${i}`) * 160;
        const pulso = 0.55 + 0.45 * Math.sin(t * (0.6 + random(`fp${i}`) * 0.7) + i * 1.7);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x - 30 + i * 13 + Math.sin(t * 0.25 + i) * 2}%`,
              top: "-25%",
              width: largura,
              height: "150%",
              transformOrigin: "50% 0%",
              rotate: `${angulo + (i - 2) * 3}deg`,
              background: `linear-gradient(180deg, ${cor} 0%, rgba(0,0,0,0) 85%)`,
              opacity: forca * pulso * (0.4 + random(`fo${i}`) * 0.6),
              filter: "blur(28px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Vazamento de luz: manchas quentes que atravessam o quadro. */
export const VazamentoDeLuz: React.FC<{ inicio?: number; duracao?: number; cor?: string; semente?: string }> = ({
  inicio = 0,
  duracao = 45,
  cor = "#E9A441",
  semente = "vz",
}) => {
  const frame = useCurrentFrame();
  const u = interpolate(frame, [inicio, inicio + duracao], [0, 1], clamp);
  if (u <= 0 || u >= 1) {
    return null;
  }
  const forca = Math.sin(Math.PI * u);
  const x = interpolate(u, [0, 1], [-30, 130]);
  const y = 30 + random(semente) * 40;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 45% 30% at ${x}% ${y}%, ${cor} 0%, rgba(0,0,0,0) 70%)`,
          opacity: 0.75 * forca,
          filter: "blur(30px)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 25% 60% at ${x - 18}% ${y + 10}%, #FFE2B0 0%, rgba(0,0,0,0) 70%)`,
          opacity: 0.45 * forca,
        }}
      />
    </AbsoluteFill>
  );
};

type Particula = { x: number; y: number; z: number; vx: number; vy: number; fase: number };
const criarParticulas = (n: number, semente: string): Particula[] =>
  Array.from({ length: n }, (_, i) => ({
    x: random(`${semente}x${i}`),
    y: random(`${semente}y${i}`),
    z: random(`${semente}z${i}`),
    vx: (random(`${semente}vx${i}`) - 0.5) * 0.012,
    vy: -0.004 - random(`${semente}vy${i}`) * 0.01,
    fase: random(`${semente}f${i}`) * Math.PI * 2,
  }));

/**
 * Poeira em suspensão com profundidade: partículas próximas são maiores,
 * mais rápidas e desfocadas; as distantes, pequenas e nítidas.
 * `deriva` desloca o campo inteiro em x (para acompanhar o parallax da câmera).
 */
export const Poeira: React.FC<{ n?: number; cor?: string; semente?: string; deriva?: number; forca?: number }> = ({
  n = 70,
  cor = COR.douradoClaro,
  semente = "poeira",
  deriva = 0,
  forca = 1,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / 30;
  const particulas = React.useMemo(() => criarParticulas(n, semente), [n, semente]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {particulas.map((p, i) => {
        const prof = 0.3 + p.z * 1.4;
        const x = (((p.x + p.vx * t * prof + deriva * prof * 0.001 + 10) % 1) * 1.1 - 0.05) * width;
        const y = (((p.y + p.vy * t * prof + 10) % 1) * 1.1 - 0.05) * height;
        const r = 1.2 + p.z * p.z * 7;
        const brilho = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.3 + p.fase));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(t * 0.7 + p.fase) * 12 * prof,
              top: y,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${cor} 0%, rgba(0,0,0,0) 70%)`,
              opacity: brilho * (0.25 + 0.6 * (1 - Math.abs(p.z - 0.45))) * forca,
              filter: p.z > 0.75 ? `blur(${(p.z - 0.75) * 14}px)` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Pacote padrão de acabamento, por cima de tudo. */
export const Pelicula: React.FC<{ grao?: number; vinheta?: number }> = ({ grao = 0.16, vinheta = 0.65 }) => (
  <>
    <Vinheta forca={vinheta} />
    <Projetor />
    <Grao intensidade={grao} />
  </>
);
