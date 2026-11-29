import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp } from "./tema";

// Cenário de época desenhado em código: uma margem de canal em Petersburgo,
// com cúpulas e uma agulha no horizonte, fachadas com janelas acesas, ponte
// com lampiões, água que reflete tudo e um lampião a gás em primeiro plano.
// Cada camada tem profundidade própria: a câmera faz dolly e pan e as camadas
// andam em velocidades diferentes (parallax). Não representa um lugar exato.

export type Paleta = "noite" | "noiteBranca";

const PALETAS = {
  noite: {
    ceu: ["#010806", "#04150F", "#0B2A20", "#3B3A20"],
    astro: "#F1D7A6",
    nuvem: "#0F3A2B",
    longe: "#0A2A20",
    meio: "#051710",
    perto: "#020B07",
    janela: "#E8B866",
    janelaApagada: "#0C2219",
    agua: ["#06231A", "#020B07"],
    lampiao: "#FFD58A",
    neblina: "#1B4A3A",
  },
  noiteBranca: {
    ceu: ["#8E97A0", "#B9B8B0", "#DCCFB6", "#F0D9A8"],
    astro: "#FFF1D0",
    nuvem: "#E8E0D0",
    longe: "#8C9A96",
    meio: "#4F615C",
    perto: "#1E2B28",
    janela: "#F4D9A2",
    janelaApagada: "#3C4D49",
    agua: ["#9AA6A4", "#3A4A47"],
    lampiao: "#FFE8B8",
    neblina: "#F2EBDD",
  },
} as const;

const HORIZONTE = 1180;
const CAIS = 1290;

// ---------------------------------------------------------------- geometria
const cebola = (cx: number, base: number, w: number, h: number) => {
  const m = w / 2;
  return `M${cx - m * 0.62},${base} C${cx - m * 0.62},${base - h * 0.25} ${cx - m * 1.15},${base - h * 0.42} ${cx - m},${base - h * 0.62}
    C${cx - m * 0.85},${base - h * 0.82} ${cx - m * 0.12},${base - h * 0.86} ${cx},${base - h}
    C${cx + m * 0.12},${base - h * 0.86} ${cx + m * 0.85},${base - h * 0.82} ${cx + m},${base - h * 0.62}
    C${cx + m * 1.15},${base - h * 0.42} ${cx + m * 0.62},${base - h * 0.25} ${cx + m * 0.62},${base} Z`;
};

const Igreja: React.FC<{ cx: number; base: number; s: number }> = ({ cx, base, s }) => (
  <g>
    <rect x={cx - 70 * s} y={base - 90 * s} width={140 * s} height={90 * s} />
    <rect x={cx - 28 * s} y={base - 150 * s} width={56 * s} height={62 * s} />
    <path d={cebola(cx, base - 148 * s, 74 * s, 92 * s)} />
    <rect x={cx - 2 * s} y={base - 290 * s} width={4 * s} height={52 * s} />
    <rect x={cx - 13 * s} y={base - 278 * s} width={26 * s} height={3.5 * s} />
    {[-1, 1].map((l) => (
      <g key={l}>
        <rect x={cx + l * 55 * s - 12 * s} y={base - 120 * s} width={24 * s} height={32 * s} />
        <path d={cebola(cx + l * 55 * s, base - 118 * s, 34 * s, 46 * s)} />
        <rect x={cx + l * 55 * s - 1.4 * s} y={base - 188 * s} width={2.8 * s} height={26 * s} />
      </g>
    ))}
  </g>
);

const Agulha: React.FC<{ cx: number; base: number; s: number }> = ({ cx, base, s }) => (
  <g>
    <rect x={cx - 60 * s} y={base - 70 * s} width={120 * s} height={70 * s} />
    <rect x={cx - 34 * s} y={base - 150 * s} width={68 * s} height={82 * s} />
    <rect x={cx - 22 * s} y={base - 200 * s} width={44 * s} height={52 * s} />
    <path d={`M${cx - 18 * s},${base - 198 * s} L${cx},${base - 480 * s} L${cx + 18 * s},${base - 198 * s} Z`} />
    <circle cx={cx} cy={base - 486 * s} r={4 * s} />
  </g>
);

type Predio = { x: number; w: number; h: number; frontao: boolean; andares: number; colunas: number; semente: string };
const PREDIOS: Predio[] = (() => {
  const lista: Predio[] = [];
  let x = -420;
  let i = 0;
  while (x < 1520) {
    const w = 130 + random(`pw${i}`) * 150;
    const andares = 3 + Math.floor(random(`pa${i}`) * 3);
    lista.push({
      x,
      w,
      h: andares * 62 + 40 + random(`ph${i}`) * 30,
      frontao: random(`pf${i}`) > 0.62,
      andares,
      colunas: Math.max(2, Math.floor(w / 44)),
      semente: `p${i}`,
    });
    x += w + 6;
    i++;
  }
  return lista;
})();

const Fachadas: React.FC<{ cor: string; janela: string; apagada: string; t: number; acesas: number }> = ({
  cor,
  janela,
  apagada,
  t,
  acesas,
}) => (
  <g>
    {PREDIOS.map((p) => {
      const topo = CAIS - p.h;
      return (
        <g key={p.semente}>
          <rect x={p.x} y={topo} width={p.w} height={p.h} fill={cor} />
          <rect x={p.x - 4} y={topo - 8} width={p.w + 8} height={10} fill={cor} />
          {p.frontao ? (
            <path d={`M${p.x + p.w * 0.2},${topo - 6} L${p.x + p.w / 2},${topo - 40} L${p.x + p.w * 0.8},${topo - 6} Z`} fill={cor} />
          ) : (
            <rect x={p.x + p.w * 0.7} y={topo - 34} width={14} height={28} fill={cor} />
          )}
          {Array.from({ length: p.andares }).map((_, a) =>
            Array.from({ length: p.colunas }).map((__, c) => {
              const id = `${p.semente}-${a}-${c}`;
              const acesa = random(`j${id}`) < acesas;
              // algumas janelas tremulam como chama de vela/lampião
              const tremor = acesa ? 0.75 + 0.25 * Math.sin(t * (2 + random(`jt${id}`) * 5) + random(`jf${id}`) * 9) : 1;
              const passo = p.w / p.colunas;
              return (
                <rect
                  key={id}
                  x={p.x + c * passo + passo * 0.3}
                  y={topo + 22 + a * 62}
                  width={passo * 0.4}
                  height={34}
                  fill={acesa ? janela : apagada}
                  opacity={acesa ? tremor : 0.9}
                />
              );
            }),
          )}
        </g>
      );
    })}
  </g>
);

const LAMPIOES_PONTE = [330, 520, 710];

const Ponte: React.FC<{ cor: string; luz: string }> = ({ cor, luz }) => (
  <g>
    {/* cais de granito */}
    <rect x={-500} y={CAIS} width={2100} height={22} fill={cor} />
    {/* tabuleiro e arco */}
    <path
      d={`M180,${CAIS - 40} L860,${CAIS - 40} L860,${CAIS + 30} L820,${CAIS + 30}
          C800,${CAIS - 10} 760,${CAIS - 18} 520,${CAIS - 18} C280,${CAIS - 18} 240,${CAIS - 10} 220,${CAIS + 30} L180,${CAIS + 30} Z`}
      fill={cor}
    />
    {/* balaustrada */}
    {Array.from({ length: 34 }).map((_, i) => (
      <rect key={i} x={186 + i * 20} y={CAIS - 62} width={4} height={22} fill={cor} />
    ))}
    <rect x={180} y={CAIS - 66} width={680} height={6} fill={cor} />
    {LAMPIOES_PONTE.map((x) => (
      <g key={x}>
        <rect x={x - 2.5} y={CAIS - 130} width={5} height={70} fill={cor} />
        <path d={`M${x - 9},${CAIS - 132} L${x + 9},${CAIS - 132} L${x + 6},${CAIS - 150} L${x - 6},${CAIS - 150} Z`} fill={luz} />
      </g>
    ))}
  </g>
);

const Halo: React.FC<{ x: number; y: number; r: number; cor: string; forca: number }> = ({ x, y, r, cor, forca }) => {
  const id = `halo-${cor.replace("#", "")}`;
  return (
    <>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={cor} stopOpacity={0.9} />
        <stop offset="22%" stopColor={cor} stopOpacity={0.35} />
        <stop offset="100%" stopColor={cor} stopOpacity={0} />
      </radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={forca} style={{ mixBlendMode: "screen" }} />
    </>
  );
};

// ---------------------------------------------------------------- cena
export type PetersburgoProps = {
  paleta?: Paleta;
  /** Dolly: zoom de câmera do início ao fim do trecho. */
  zoom?: [number, number];
  /** Pan horizontal em px do início ao fim do trecho. */
  pan?: [number, number];
  /** Deslocamento vertical da câmera (px) do início ao fim (tilt). */
  tilt?: [number, number];
  /** Fração de janelas acesas. */
  acesas?: number;
  lampiaoPerto?: boolean;
  /** Tamanho do quadro (padrão: o da composição). Útil nos carrosséis, onde a composição é um painel largo. */
  largura?: number;
  altura?: number;
};

export const Petersburgo: React.FC<PetersburgoProps> = ({
  paleta = "noite",
  zoom = [1.0, 1.12],
  pan = [0, -120],
  tilt = [0, 0],
  acesas = 0.35,
  lampiaoPerto = true,
  largura,
  altura,
}) => {
  const frame = useCurrentFrame();
  const cfg = useVideoConfig();
  const durationInFrames = cfg.durationInFrames;
  const width = largura ?? cfg.width;
  const height = altura ?? cfg.height;
  const t = frame / 30;
  const P = PALETAS[paleta];
  const u = interpolate(frame, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const z = interpolate(u, [0, 1], zoom);
  const px = interpolate(u, [0, 1], pan);
  const py = interpolate(u, [0, 1], tilt);

  // cada camada recebe uma fração do movimento da câmera conforme a profundidade
  const camada = (prof: number, children: React.ReactNode, extra?: React.CSSProperties) => (
    <AbsoluteFill
      style={{
        transform: `translate(${px * prof}px, ${py * prof}px) scale(${1 + (z - 1) * prof})`,
        transformOrigin: "50% 62%",
        ...extra,
      }}
    >
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} style={{ overflow: "visible" }}>
        {children}
      </svg>
    </AbsoluteFill>
  );

  const defs = (
    <defs>
      <linearGradient id={`ceu-${paleta}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={P.ceu[0]} />
        <stop offset="40%" stopColor={P.ceu[1]} />
        <stop offset="56%" stopColor={P.ceu[2]} />
        <stop offset="62%" stopColor={P.ceu[3]} />
      </linearGradient>
      <linearGradient id={`agua-${paleta}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={P.agua[0]} />
        <stop offset="100%" stopColor={P.agua[1]} />
      </linearGradient>
      <filter id="nuvens" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.0016 0.006" numOctaves={4} seed={11} />
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.6 -0.55" />
      </filter>
      <filter id="ondas" x="-5%" y="-5%" width="110%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.004 0.09" numOctaves={2} seed={3} result="ruido" />
        <feOffset in="ruido" dx={(t * 18) % 400} dy={0} result="ruidoMovel" />
        <feDisplacementMap in="SourceGraphic" in2="ruidoMovel" scale={26} xChannelSelector="R" yChannelSelector="G" />
        <feGaussianBlur stdDeviation="1.5 3" />
      </filter>
      <filter id="borrao-perto">
        <feGaussianBlur stdDeviation={5} />
      </filter>
      <filter id="borrao-longe">
        <feGaussianBlur stdDeviation={1.4} />
      </filter>
    </defs>
  );

  const reflexo = (
    <g filter="url(#ondas)" opacity={paleta === "noite" ? 0.55 : 0.45} transform={`translate(0 ${2 * CAIS + 22}) scale(1 -1)`}>
      <g fill={P.longe}>
        <Igreja cx={260} base={HORIZONTE} s={1.05} />
        <Agulha cx={760} base={HORIZONTE} s={1} />
      </g>
      <Fachadas cor={P.meio} janela={P.janela} apagada={P.janelaApagada} t={t} acesas={acesas} />
      <Ponte cor={P.perto} luz={P.lampiao} />
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: P.ceu[0], overflow: "hidden" }}>
      {/* céu, astro e nuvens: quase parados */}
      {camada(
        0.12,
        <>
          {defs}
          <rect x={-600} y={-400} width={2400} height={HORIZONTE + 500} fill={`url(#ceu-${paleta})`} />
          {paleta === "noite" ? (
            <>
              <Halo x={820} y={420} r={260} cor={P.astro} forca={0.35} />
              <circle cx={820} cy={420} r={44} fill={P.astro} opacity={0.92} />
            </>
          ) : (
            <Halo x={540} y={HORIZONTE - 20} r={700} cor={P.astro} forca={0.75} />
          )}
          <g transform={`translate(${-t * 6} 0)`} opacity={paleta === "noite" ? 0.55 : 0.5}>
            <rect x={-600} y={120} width={2600} height={760} fill={P.nuvem} filter="url(#nuvens)" />
          </g>
        </>,
      )}
      {/* horizonte: cúpulas e agulha */}
      {camada(
        0.3,
        <g fill={P.longe} filter="url(#borrao-longe)">
          <rect x={-600} y={HORIZONTE - 40} width={2400} height={300} />
          {Array.from({ length: 30 }).map((_, i) => (
            <rect key={i} x={-600 + i * 80} y={HORIZONTE - 40 - random(`hz${i}`) * 70} width={82} height={120} />
          ))}
          <Igreja cx={260} base={HORIZONTE} s={1.05} />
          <Agulha cx={760} base={HORIZONTE} s={1} />
        </g>,
      )}
      {/* neblina baixa entre horizonte e fachadas */}
      {camada(
        0.4,
        <g transform={`translate(${t * 10} 0)`} opacity={paleta === "noite" ? 0.35 : 0.55}>
          <rect x={-800} y={HORIZONTE - 160} width={2800} height={260} fill={P.neblina} filter="url(#nuvens)" />
        </g>,
      )}
      {/* fachadas */}
      {camada(0.55, <Fachadas cor={P.meio} janela={P.janela} apagada={P.janelaApagada} t={t} acesas={acesas} />)}
      {/* água com reflexo ondulante */}
      {camada(
        0.75,
        <>
          <rect x={-600} y={CAIS} width={2400} height={1200} fill={`url(#agua-${paleta})`} />
          {reflexo}
          {LAMPIOES_PONTE.map((x, i) => (
            <g key={x} style={{ mixBlendMode: "screen" }}>
              {Array.from({ length: 9 }).map((_, k) => (
                <rect
                  key={k}
                  x={x - 18 - Math.sin(t * 2.2 + k * 1.3 + i) * 10}
                  y={CAIS + 60 + k * 46}
                  width={36 + Math.sin(t * 1.7 + k) * 12}
                  height={4}
                  rx={2}
                  fill={P.lampiao}
                  opacity={0.55 * (1 - k / 10) * (0.6 + 0.4 * Math.sin(t * 3 + k * 2))}
                />
              ))}
            </g>
          ))}
        </>,
      )}
      {/* ponte e cais, com halos dos lampiões */}
      {camada(
        0.75,
        <>
          <Ponte cor={P.perto} luz={P.lampiao} />
          {LAMPIOES_PONTE.map((x, i) => (
            <Halo key={x} x={x} y={CAIS - 141} r={80} cor={P.lampiao} forca={0.75 + 0.15 * Math.sin(t * 4 + i * 2)} />
          ))}
        </>,
      )}
      {/* primeiro plano: lampião a gás desfocado, mais rápido que tudo */}
      {lampiaoPerto
        ? camada(
            1.6,
            <g>
              <g filter="url(#borrao-perto)" fill={P.perto}>
                <rect x={930} y={640} width={26} height={1400} />
                <rect x={910} y={1700} width={66} height={300} />
                <path d="M900,640 L986,640 L972,560 L914,560 Z" />
                <path d="M906,560 L980,560 L943,520 Z" />
                {/* grade de ferro */}
                <rect x={-200} y={1640} width={900} height={10} />
                {Array.from({ length: 18 }).map((_, i) => (
                  <rect key={i} x={-180 + i * 48} y={1640} width={8} height={400} />
                ))}
              </g>
              <path d="M914,628 L972,628 L962,572 L924,572 Z" fill={P.lampiao} opacity={0.95} filter="url(#borrao-perto)" />
              <Halo x={943} y={600} r={330} cor={P.lampiao} forca={0.55 + 0.08 * Math.sin(t * 5.3)} />
            </g>,
          )
        : null}
    </AbsoluteFill>
  );
};
