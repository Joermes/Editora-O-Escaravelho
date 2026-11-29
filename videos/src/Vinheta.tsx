import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BESOURO,
  BOLA_O,
  CHAO,
  DOURADO,
  FOLHAS,
  LETRAS,
  VERDE,
} from "./marca/camadas";

// Vinheta do selo: o chão se desenha, as folhas brotam, o besouro entra
// empurrando a bola (que rola até virar o "O") e as letras sobem uma a uma.
// Coordenadas no viewBox original do logo (1254 x 1254).

const BOLA_CENTRO = { x: 966.75, y: 625.75 };
const BOLA_RAIO = 108;
const DISTANCIA_ENTRADA = 520; // quanto besouro e bola andam até parar

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Chao: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <path
      d={CHAO}
      style={{
        transformBox: "view-box",
        transformOrigin: "110px 736px",
        scale: `${interpolate(frame, [0, 0.8 * fps], [0, 1], { ...clamp, easing: ease })} 1`,
      }}
    />
  );
};

const Folhas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <path
      d={FOLHAS}
      style={{
        transformBox: "view-box",
        transformOrigin: "284px 733px",
        scale: interpolate(frame, [0.5 * fps, 1.2 * fps], [0, 1], {
          ...clamp,
          easing: Easing.spring({ damping: 12 }),
        }),
      }}
    />
  );
};

const BesouroEBola: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inicio = 0.6 * fps;
  const fim = 2.2 * fps;
  const andou = interpolate(frame, [inicio, fim], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const deslocamento = (1 - andou) * -DISTANCIA_ENTRADA;
  // a bola gira o quanto rolou: ângulo = distância / raio
  const giro = ((deslocamento / BOLA_RAIO) * 180) / Math.PI;
  // passadas do besouro enquanto empurra
  const passo = andou < 1 ? Math.abs(Math.sin(frame * 0.6)) * 4 : 0;
  const visivel = interpolate(frame, [inicio, inicio + 0.3 * fps], [0, 1], clamp);

  return (
    <g style={{ translate: `${deslocamento}px 0px`, opacity: visivel }}>
      <path d={BESOURO} style={{ translate: `0px ${-passo}px` }} />
      <path
        d={BOLA_O}
        style={{
          transformBox: "view-box",
          transformOrigin: `${BOLA_CENTRO.x}px ${BOLA_CENTRO.y}px`,
          rotate: `${giro}deg`,
        }}
      />
    </g>
  );
};

const Letra: React.FC<{ d: string; indice: number }> = ({ d, indice }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inicio = 2.1 * fps + indice * 0.06 * fps;
  return (
    <path
      d={d}
      style={{
        opacity: interpolate(frame, [inicio, inicio + 0.4 * fps], [0, 1], clamp),
        translate: `0px ${interpolate(frame, [inicio, inicio + 0.5 * fps], [24, 0], { ...clamp, easing: ease })}px`,
      }}
    />
  );
};

export const Vinheta: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: VERDE, justifyContent: "center", alignItems: "center" }}>
      <svg viewBox="80 360 1094 520" style={{ width: "92%" }}>
        <g fill={DOURADO}>
          <Chao />
          <Folhas />
          <BesouroEBola />
          {LETRAS.map((d, i) => (
            <Letra key={i} d={d} indice={i} />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
