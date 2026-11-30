import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { COR, clamp } from "../doc/tema";

// Teatro de papel dos documentários: planos recortados em camadas, cada um a
// uma profundidade; a câmera anda e cada plano acompanha uma fração do
// movimento (parallax 2.5D). Figuras em silhueta (estilo recorte de papel),
// neve, textura de fibra. Tudo determinístico.

export const PAPEL = { claro: "#EFE6D2", medio: "#E2D5B8", sombra: "#C9B894", tinta: "#1C222B", vermelho: "#8E2B1E", recorte: "#03100B", recorteMeio: "#0A2219", recorteLonge: "#123629" } as const;

export const mola = Easing.bezier(0.16, 1, 0.3, 1);
export const suave = Easing.inOut(Easing.sin);

/** Progresso 0→1 do quadro a até b (com easing). */
export const prog = (f: number, a: number, b: number, e: (t: number) => number = mola) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

// ---------------------------------------------------------------- câmera e planos
export type Camera = { x: number; y: number; zoom: number; giro?: number };
const CameraCtx = React.createContext<Camera>({ x: 0, y: 0, zoom: 1 });

/** Palco: define a câmera para os planos dentro dele. */
export const Palco: React.FC<{ camera: Camera; children: React.ReactNode; fundo?: string }> = ({ camera, children, fundo }) => (
  <AbsoluteFill style={{ background: fundo, overflow: "hidden" }}>
    <CameraCtx.Provider value={camera}>{children}</CameraCtx.Provider>
  </AbsoluteFill>
);

/**
 * Plano a uma profundidade z (1 = plano de referência; >1 longe, anda menos; <1 perto, anda mais).
 * `sombra` dá a separação de recorte de papel entre as camadas.
 */
export const Plano: React.FC<{ z?: number; children: React.ReactNode; sombra?: number; style?: React.CSSProperties }> = ({ z = 1, children, sombra = 0, style }) => {
  const c = React.useContext(CameraCtx);
  const k = 1 / z;
  const s = 1 + (c.zoom - 1) * k;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${-c.x * k}px, ${-c.y * k}px) scale(${s}) rotate(${(c.giro ?? 0) * k}deg)`,
        transformOrigin: "50% 55%",
        filter: sombra ? `drop-shadow(0 ${sombra}px ${sombra * 1.6}px rgba(0,0,0,0.55))` : undefined,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- textura
/** Fibra de papel parada (semente fixa, sem cintilar), por cima de tudo em multiply. */
export const Fibra: React.FC<{ forca?: number; id?: string }> = ({ forca = 0.35, id = "fibra" }) => (
  <AbsoluteFill style={{ mixBlendMode: "multiply", opacity: forca, pointerEvents: "none" }}>
    <svg width="100%" height="100%">
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves={3} seed={7} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.80  0 0 0 0 0.68  0 0 0 -1.3 1.25" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  </AbsoluteFill>
);

/** Folha de papel claro com bordas escurecidas e fibra. */
export const Folha: React.FC<{ cor?: string; children?: React.ReactNode; style?: React.CSSProperties; borda?: number }> = ({ cor = PAPEL.claro, children, style, borda = 0.35 }) => (
  <div style={{ position: "absolute", background: cor, overflow: "hidden", ...style }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(90,62,25,${borda}) 100%)` }} />
    <Fibra forca={0.5} id={`fibra-folha-${cor.slice(1)}`} />
    {children}
  </div>
);

// ---------------------------------------------------------------- céu e chão
export const CeuNoite: React.FC<{ claro?: number }> = ({ claro = 0 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, #020A07 0%, #062018 ${40 - claro * 10}%, ${claro > 0.5 ? "#3F4A3A" : "#16382B"} 78%, #24402F 100%)`,
    }}
  />
);

/** Céu de inverno, cinza-esverdeado claro, de manhã de geada. */
export const CeuGeada: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #5E6E66 0%, #93A097 45%, #C9C7B4 78%, #DCD3BC 100%)" }} />
);

/** Chão de neve em recorte, com borda irregular. */
export const ChaoNeve: React.FC<{ y: number; cor?: string; semente?: string; amp?: number }> = ({ y, cor = "#E9E4D6", semente = "chao", amp = 18 }) => {
  let d = `M-200,${y}`;
  for (let x = -200; x <= 1280; x += 40) d += ` L${x},${(y + Math.sin(x * 0.006 + random(semente) * 6) * amp + (random(`${semente}${x}`) - 0.5) * 6).toFixed(1)}`;
  d += " L1280,2400 L-200,2400 Z";
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={d} fill={cor} />
    </svg>
  );
};

/** Neve caindo com profundidade (determinística). */
export const Neve: React.FC<{ n?: number; semente?: string; vento?: number; forca?: number; cor?: string }> = ({ n = 140, semente = "neve", vento = 0.6, forca = 1, cor = "#F4F1E8" }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = f / 30;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const z = random(`${semente}z${i}`);
        const prof = 0.35 + z * 1.3;
        const x = ((random(`${semente}x${i}`) + t * vento * 0.03 * prof + Math.sin(t * 0.8 + i) * 0.004) % 1) * (width + 80) - 40;
        const y = ((random(`${semente}y${i}`) + t * 0.05 * prof) % 1) * (height + 80) - 40;
        const r = 1.4 + z * z * 7;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: cor,
              opacity: (0.35 + 0.55 * z) * forca,
              filter: z > 0.8 ? `blur(${(z - 0.8) * 12}px)` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- figuras
export type Pose = "pe" | "casaco" | "camisa" | "amarrado" | "soldado" | "padre";

/**
 * Figura humana em silhueta de recorte (pés em x,y; altura h).
 * - camisa: o longo camisão branco dos condenados (cor clara própria)
 * - amarrado: braços para trás, venda nos olhos (venda = 0..1)
 * - soldado: barretina e fuzil; mira 0 = ao ombro, 1 = apontado à direita (sentido = -1 aponta à esquerda)
 */
export const Figura: React.FC<{
  x: number;
  y: number;
  h: number;
  pose?: Pose;
  cor?: string;
  corCamisa?: string;
  venda?: number;
  mira?: number;
  sentido?: 1 | -1;
  inclina?: number;
  cruz?: number;
  balanco?: number;
  semente?: string;
}> = ({ x, y, h, pose = "pe", cor = PAPEL.recorte, corCamisa = "#ECE6D6", venda = 0, mira = 0, sentido = 1, inclina = 0, cruz = 0, balanco = 0, semente = "f" }) => {
  const f = useCurrentFrame();
  const s = h / 100; // desenho em unidades de 100 de altura
  const resp = Math.sin(f / 22 + random(semente) * 6) * 0.6 * balanco;
  const cabeca = <circle cx={0} cy={-88} r={6.6} fill={cor} />;
  const pescoco = <rect x={-2.2} y={-83} width={4.4} height={5} fill={cor} />;
  let corpo: React.ReactNode;
  if (pose === "camisa" || pose === "amarrado") {
    const c = pose === "amarrado" ? corCamisa : corCamisa;
    corpo = (
      <g>
        {/* camisão longo, quase até os pés */}
        <path d="M-9,-79 C-13,-70 -14,-40 -15,-8 L15,-8 C14,-40 13,-70 9,-79 Z" fill={c} />
        <path d="M-9,-79 C-13,-70 -14,-40 -15,-8 L15,-8 C14,-40 13,-70 9,-79 Z" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={0.8} />
        {pose === "camisa" ? (
          <>
            <path d="M-9,-77 C-14,-62 -16,-50 -15,-38" stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d="M9,-77 C14,-62 16,-50 15,-38" stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />
          </>
        ) : null}
        <rect x={-6} y={-8} width={4.5} height={8} fill={cor} />
        <rect x={1.5} y={-8} width={4.5} height={8} fill={cor} />
        {pose === "amarrado" ? (
          <>
            {/* cordas na cintura e no peito */}
            <rect x={-15} y={-58} width={30} height={2.2} fill="#5A4A33" />
            <rect x={-15} y={-34} width={30} height={2.2} fill="#5A4A33" />
            {/* venda */}
            <rect x={-7.4} y={-91.5} width={14.8 * venda} height={3.6} fill="#ECE6D6" opacity={venda > 0 ? 1 : 0} />
          </>
        ) : null}
      </g>
    );
  } else if (pose === "soldado") {
    const ang = interpolate(mira, [0, 1], [-82, -4]);
    corpo = (
      <g>
        {/* barretina */}
        <path d="M-6,-93 L-5.4,-104 L5.4,-104 L6,-93 Z" fill={cor} />
        <rect x={-7.5} y={-94} width={15} height={2} fill={cor} />
        {/* casaca com abas */}
        <path d="M-9,-80 L-10,-44 L-12,-30 L12,-30 L10,-44 L9,-80 Z" fill={cor} />
        <path d="M-5,-31 L-6,0 L-1.5,0 L0,-24 L1.5,0 L6,0 L5,-31 Z" fill={cor} />
        {/* braços e fuzil girando no ombro */}
        <g transform={`translate(${6 * sentido},-74) scale(${sentido},1) rotate(${ang})`}>
          <rect x={0} y={-2.2} width={20} height={4.4} rx={2} fill={cor} />
          <rect x={4} y={-1.3} width={62} height={2.6} fill={cor} />
          <rect x={63} y={-0.7} width={10} height={1.4} fill={cor} />
          <path d="M4,-1.3 L-6,-4 L-8,3 L4,1.3 Z" fill={cor} />
        </g>
      </g>
    );
  } else if (pose === "padre") {
    corpo = (
      <g>
        <path d="M-10,-80 C-15,-60 -18,-30 -19,0 L19,0 C18,-30 15,-60 10,-80 Z" fill={cor} />
        <rect x={-1} y={-80} width={2} height={20} fill="#3A3324" opacity={0.5} />
        {/* braço erguendo a cruz */}
        <g transform={`translate(8,-72) rotate(${interpolate(cruz, [0, 1], [30, -55])})`}>
          <rect x={0} y={-2.4} width={22} height={4.8} rx={2.4} fill={cor} />
          <g transform="translate(22,0)">
            <rect x={-1.2} y={-14} width={2.4} height={20} fill={COR.dourado} />
            <rect x={-6} y={-9} width={12} height={2.4} fill={COR.dourado} />
          </g>
        </g>
      </g>
    );
  } else {
    // em pé, de casaco comprido (pose "pe" ou "casaco")
    corpo = (
      <g>
        <path d="M-10,-80 C-13,-60 -14,-36 -15,-14 L15,-14 C14,-36 13,-60 10,-80 Z" fill={cor} />
        <path d="M-9,-78 C-13,-64 -14,-50 -13,-36" stroke={cor} strokeWidth={5.5} fill="none" strokeLinecap="round" />
        <path d="M9,-78 C13,-64 14,-50 13,-36" stroke={cor} strokeWidth={5.5} fill="none" strokeLinecap="round" />
        <rect x={-6.5} y={-15} width={5} height={15} fill={cor} />
        <rect x={1.5} y={-15} width={5} height={15} fill={cor} />
        {pose === "casaco" ? <path d="M-8,-95 L-7,-103 L7,-103 L8,-95 L11,-94 L-11,-94 Z" fill={cor} /> : null}
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${inclina + resp})`}>
      {pescoco}
      {cabeca}
      {corpo}
    </g>
  );
};

/** Poste de execução (madeira escura, recorte). */
export const Poste: React.FC<{ x: number; y: number; h: number; cor?: string }> = ({ x, y, h, cor = "#1B140C" }) => (
  <g>
    <rect x={x - h * 0.035} y={y - h} width={h * 0.07} height={h * 1.02} fill={cor} />
    <rect x={x - h * 0.05} y={y - h} width={h * 0.1} height={h * 0.03} fill={cor} />
  </g>
);

/** Fileira de cabeças e ombros (multidão em recorte). */
export const Multidao: React.FC<{ y: number; escala: number; cor: string; semente: string; densidade?: number }> = ({ y, escala, cor, semente, densidade = 1 }) => {
  const passo = 26 * escala / densidade;
  let d = `M-200,${y + 200 * escala}`;
  for (let x = -200; x <= 1300; x += passo) {
    const hh = (34 + random(`${semente}h${x}`) * 14) * escala;
    const r = (8 + random(`${semente}r${x}`) * 2) * escala;
    const dy = random(`${semente}d${x}`) * 10 * escala;
    d += ` L${x},${y - hh * 0.55 + dy} Q${x + passo * 0.15},${y - hh + dy} ${x + passo * 0.5},${y - hh - r * 0.2 + dy}`;
    d += ` A${r},${r} 0 1 1 ${x + passo * 0.5 + 0.1},${y - hh - r * 0.2 + dy}`;
    d += ` Q${x + passo * 0.85},${y - hh + dy} ${x + passo},${y - hh * 0.55 + dy}`;
  }
  d += ` L1300,${y + 400 * escala} L-200,${y + 400 * escala} Z`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <path d={d} fill={cor} />
    </svg>
  );
};

// ---------------------------------------------------------------- tipografia de documento
/** Texto que vai sendo escrito à pena (revela da esquerda para a direita, linha a linha). */
export const Escrita: React.FC<{ linhas: string[]; inicio: number; fim: number; style?: React.CSSProperties; corTinta?: string }> = ({ linhas, inicio, fim, style, corTinta = PAPEL.tinta }) => {
  const f = useCurrentFrame();
  const total = linhas.reduce((a, l) => a + l.length, 0);
  const u = interpolate(f, [inicio, fim], [0, total], clamp);
  let acc = 0;
  return (
    <div style={{ color: corTinta, ...style }}>
      {linhas.map((l, k) => {
        const vis = Math.max(0, Math.min(l.length, u - acc));
        acc += l.length;
        const frac = l.length ? vis / l.length : 0;
        return (
          <div key={k} style={{ position: "relative", whiteSpace: "pre", WebkitMaskImage: `linear-gradient(90deg, #000 ${frac * 100}%, rgba(0,0,0,0) ${frac * 100 + 2}%)`, maskImage: `linear-gradient(90deg, #000 ${frac * 100}%, rgba(0,0,0,0) ${frac * 100 + 2}%)` }}>
            {l}
          </div>
        );
      })}
    </div>
  );
};

/** Carimbo que bate: escala de 1,6 para 1 com tremida e tinta irregular. */
export const Carimbo: React.FC<{ texto: string; em: number; x: number; y: number; giro?: number; tamanho?: number; cor?: string }> = ({ texto, em, x, y, giro = -8, tamanho = 76, cor = PAPEL.vermelho }) => {
  const f = useCurrentFrame();
  if (f < em) return null;
  const u = prog(f, em, em + 6, Easing.in(Easing.cubic));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${giro}deg) scale(${1.6 - 0.6 * u})`,
        opacity: 0.35 + 0.6 * u,
        border: `${tamanho * 0.07}px solid ${cor}`,
        borderRadius: tamanho * 0.12,
        padding: `${tamanho * 0.12}px ${tamanho * 0.35}px`,
        color: cor,
        fontFamily: "'Cormorant Garamond', serif",
        fontWeight: 700,
        fontSize: tamanho,
        letterSpacing: "0.12em",
        mixBlendMode: "multiply",
        WebkitMaskImage: "radial-gradient(circle at 30% 40%, #000 55%, rgba(0,0,0,0.75) 70%, #000 85%)",
      }}
    >
      {texto}
    </div>
  );
};

/** Tremida de câmera curta a partir do quadro `em` (decai). */
export const tremida = (f: number, em: number, forca = 14) => {
  const d = f - em;
  if (d < 0 || d > 14) return { x: 0, y: 0 };
  const a = forca * Math.exp(-d / 4);
  return { x: Math.sin(d * 2.7) * a, y: Math.cos(d * 3.3) * a * 0.7 };
};
