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
/** Saída suave: começa sem tranco (a curva "mola" percorre ~25% no 1º quadro e parece um pulo). */
export const saida = Easing.bezier(0.33, 0, 0.2, 1);
export const prog = (f: number, a: number, b: number, e: (t: number) => number = saida) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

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
  // maior que o quadro: a câmera dos planos pode deslocar o céu sem descobrir a borda
  <div style={{ position: "absolute", left: -320, right: -320, top: -160, bottom: -160, background: "linear-gradient(180deg, #5E6E66 0%, #93A097 45%, #C9C7B4 78%, #DCD3BC 100%)" }} />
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

/** Lado claro de um recorte: a cor da figura um pouco mais clara (luz de recorte nas bordas). */
const clarear = (hex: string, k = 0.18) => {
  const m = hex.match(/^#([0-9a-f]{6})$/i);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k));
  return `rgb(${c.join(",")})`;
};

/**
 * Figura humana em silhueta de recorte (pés em x,y; altura h). Desenho em unidades de 100.
 * - camisa: o camisão branco comprido dos condenados
 * - amarrado: camisão, braços para trás, cordas, venda nos olhos (venda = 0..1)
 * - soldado: barretina com penacho, cinturões cruzados, fuzil com baioneta;
 *   mira 0 = arma ao ombro, 1 = apontada (sentido -1 aponta para a esquerda)
 * - padre: batina, barba, cruz erguida (cruz = 0..1)
 * balanco: respiração (o tronco sobe e desce, a cabeça acompanha).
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
  cabeca?: number;
}> = ({ x, y, h, pose = "pe", cor = PAPEL.recorte, corCamisa = "#ECE6D6", venda = 0, mira = 0, sentido = 1, inclina = 0, cruz = 0, balanco = 0, semente = "f", cabeca = 0 }) => {
  const f = useCurrentFrame();
  const s = h / 100;
  const fase = random(semente) * 6;
  const resp = Math.sin(f / 26 + fase) * balanco; // −1..1
  const sobe = resp * 0.5; // unidades
  const borda = clarear(cor, 0.12);
  const dobra = "rgba(60,50,35,0.28)";

  const pernas = (
    <g>
      <path d="M-7,-30 L-6.4,-3 L-8.6,0 L-1.4,0 L-1.6,-30 Z" fill={cor} />
      <path d="M1.6,-30 L1.4,0 L8.6,0 L6.4,-3 L7,-30 Z" fill={cor} />
    </g>
  );
  const cabecaG = (
    <g transform={`translate(0,${sobe * 1.2}) rotate(${cabeca})`}>
      <rect x={-2.4} y={-84.5} width={4.8} height={6} fill={cor} />
      <ellipse cx={0} cy={-90} rx={6} ry={7.2} fill={cor} />
      {/* cabelo e orelha: um recorte por cima, de leve */}
      <path d="M-6.2,-91 C-6.6,-97.5 -1,-99.6 3.5,-98.2 C6.6,-97 7,-93 6.1,-90.4 C4.5,-94 -1.5,-95.2 -6.2,-91 Z" fill={borda} opacity={0.55} />
      {venda > 0 ? (
        <g>
          <rect x={-6.6} y={-92.6} width={13.2 * Math.min(1, venda)} height={3.4} fill="#EEE8DA" />
          {venda > 0.9 ? <path d="M6.2,-91.5 L9.5,-89 L8.6,-87.4 L6,-90 Z" fill="#EEE8DA" /> : null}
        </g>
      ) : null}
    </g>
  );

  let corpo: React.ReactNode;
  if (pose === "camisa" || pose === "amarrado") {
    const amarrado = pose === "amarrado";
    corpo = (
      <g>
        {pernas}
        <g transform={`translate(0,${sobe})`}>
          {/* camisão: ombros arredondados, desce até abaixo do joelho */}
          <path d="M-5,-80.5 C-9,-80 -11.5,-78 -12,-74 C-12.6,-60 -14.2,-40 -15.4,-24 C-8,-21.5 8,-21.5 15.4,-24 C14.2,-40 12.6,-60 12,-74 C11.5,-78 9,-80 5,-80.5 Z" fill={corCamisa} />
          {/* dobras */}
          <path d="M-4,-66 C-5,-52 -6,-40 -7.5,-26" stroke={dobra} strokeWidth={0.9} fill="none" />
          <path d="M3.5,-62 C4.8,-50 5.2,-38 6.8,-26" stroke={dobra} strokeWidth={0.9} fill="none" />
          <path d="M-0.5,-72 C0,-58 -0.5,-44 0.5,-27" stroke={dobra} strokeWidth={0.6} fill="none" />
          <path d="M-5,-80.5 C-2,-77.5 2,-77.5 5,-80.5" stroke={dobra} strokeWidth={1} fill="none" />
          {amarrado ? (
            <>
              {/* braços para trás: só os ombros aparecem; cordas no peito e nos joelhos */}
              <path d="M-15,-60 C-6,-58.4 6,-58.4 15,-60" stroke="#5E4B32" strokeWidth={1.8} fill="none" />
              <path d="M-15.3,-40 C-6,-38.6 6,-38.6 15.3,-40" stroke="#5E4B32" strokeWidth={1.8} fill="none" />
            </>
          ) : (
            <>
              {/* mangas e mãos */}
              <path d="M-11.5,-76 C-15.5,-66 -16.5,-56 -16,-45 L-12.6,-44.6 C-12.6,-55 -11.6,-64 -9,-72 Z" fill={corCamisa} />
              <path d="M11.5,-76 C15.5,-66 16.5,-56 16,-45 L12.6,-44.6 C12.6,-55 11.6,-64 9,-72 Z" fill={corCamisa} />
              <ellipse cx={-14.4} cy={-42.6} rx={1.9} ry={2.6} fill={cor} />
              <ellipse cx={14.4} cy={-42.6} rx={1.9} ry={2.6} fill={cor} />
              <path d="M-16,-45 C-15,-55 -14.5,-62 -11.5,-70" stroke={dobra} strokeWidth={0.7} fill="none" />
            </>
          )}
        </g>
      </g>
    );
  } else if (pose === "soldado") {
    const ang = interpolate(mira, [0, 1], [-84, -3]);
    // braço de trás acompanha a arma (encosta no ombro quando aponta)
    corpo = (
      <g>
        {/* calças e botas */}
        <path d="M-6.5,-33 L-6,-6 L-8.8,0 L-1.4,0 L-1.6,-33 Z" fill={cor} />
        <path d="M1.6,-33 L1.4,0 L8.8,0 L6,-6 L6.5,-33 Z" fill={cor} />
        <g transform={`translate(0,${sobe * 0.6})`}>
          {/* casaca com abas */}
          <path d="M-5,-80.5 C-9.5,-80 -11.5,-78 -11.6,-74 L-11,-46 L-12.5,-31 L-4,-33 L0,-44 L4,-33 L12.5,-31 L11,-46 L11.6,-74 C11.5,-78 9.5,-80 5,-80.5 Z" fill={cor} />
          {/* cinturões cruzados e cinto */}
          <path d="M-9.5,-77 L8.5,-46" stroke={borda} strokeWidth={1.6} />
          <path d="M9.5,-77 L-8.5,-46" stroke={borda} strokeWidth={1.6} />
          <rect x={-11} y={-47.5} width={22} height={2.2} fill={borda} />
          {/* barretina com penacho */}
          <g transform={`translate(0,${sobe * 0.6})`}>
            <path d="M-5.8,-94 L-5,-106.5 L5,-106.5 L5.8,-94 Z" fill={cor} />
            <rect x={-7.4} y={-95.2} width={14.8} height={2.2} fill={cor} />
            <path d="M-1.2,-106.5 C-1.4,-111 -0.4,-114 1.4,-115 C1.6,-112 1.4,-109 1.2,-106.5 Z" fill={cor} />
            <circle cx={0} cy={-101} r={1.4} fill={borda} />
          </g>
          {/* fuzil e braços girando no ombro */}
          <g transform={`translate(${5 * sentido},-74) scale(${sentido},1) rotate(${ang})`}>
            <path d="M-2,-3 L20,-2.6 L20,2.6 L-2,3 Z" fill={cor} />
            <path d="M-6,-3.6 L4,-1.6 L66,-1.3 L66,1.3 L4,1.8 L-7,4.6 Z" fill={cor} />
            <path d="M66,-0.6 L80,0 L66,0.6 Z" fill={cor} />
            <ellipse cx={21} cy={0} rx={2.2} ry={2.6} fill={cor} />
            <path d="M8,1.6 L28,6 L30,3.6 L10,-0.6 Z" fill={cor} opacity={mira > 0.6 ? 1 : 0} />
          </g>
        </g>
      </g>
    );
  } else if (pose === "padre") {
    corpo = (
      <g transform={`translate(0,${sobe})`}>
        <path d="M-5,-80.5 C-10,-80 -12,-78 -12.5,-73 C-14,-55 -17,-28 -19.5,0 L19.5,0 C17,-28 14,-55 12.5,-73 C12,-78 10,-80 5,-80.5 Z" fill={cor} />
        {/* barba */}
        <path d="M-5,-86 C-6,-80 -3,-75 0,-74 C3,-75 6,-80 5,-86 C2,-84 -2,-84 -5,-86 Z" fill={cor} />
        <path d="M-12.5,-73 C-17,-60 -19,-50 -17,-40 L-12,-41 C-12.5,-52 -11.5,-62 -9,-70 Z" fill={cor} />
        <path d="M-6,-60 C-6.5,-40 -7.5,-20 -8.5,-2" stroke={borda} strokeWidth={0.7} fill="none" />
        <g transform={`translate(8,-72) rotate(${interpolate(cruz, [0, 1], [35, -58])})`}>
          <path d="M0,-3 L22,-2.4 L22,2.4 L0,3 Z" fill={cor} />
          <ellipse cx={23} cy={0} rx={2.4} ry={2.8} fill={cor} />
          <g transform="translate(24,0)">
            <rect x={-1.2} y={-16} width={2.4} height={22} fill={COR.dourado} />
            <rect x={-6.5} y={-10} width={13} height={2.4} fill={COR.dourado} />
            <circle cx={0} cy={-8.8} r={3.4} fill="none" stroke="#F6DFA6" strokeWidth={0.6} opacity={cruz} />
          </g>
        </g>
      </g>
    );
  } else {
    corpo = (
      <g>
        {pernas}
        <g transform={`translate(0,${sobe})`}>
          {/* sobretudo comprido com gola */}
          <path d="M-5,-80.5 C-9.5,-80 -11.6,-78 -12,-74 C-12.8,-58 -13.8,-38 -15,-18 L15,-18 C13.8,-38 12.8,-58 12,-74 C11.6,-78 9.5,-80 5,-80.5 Z" fill={cor} />
          <path d="M-5,-81 L-1,-70 L0,-80 L1,-70 L5,-81" stroke={borda} strokeWidth={0.9} fill="none" />
          <path d="M0.5,-70 L0.8,-19" stroke={borda} strokeWidth={0.6} fill="none" />
          <path d="M-11.6,-76 C-15.2,-65 -15.8,-54 -15,-42 L-11.8,-42 C-12,-53 -11.2,-63 -9,-71 Z" fill={cor} />
          <path d="M11.6,-76 C15.2,-65 15.8,-54 15,-42 L11.8,-42 C12,-53 11.2,-63 9,-71 Z" fill={cor} />
          <ellipse cx={-13.4} cy={-40} rx={1.9} ry={2.5} fill={cor} />
          <ellipse cx={13.4} cy={-40} rx={1.9} ry={2.5} fill={cor} />
          {pose === "casaco" ? (
            <g transform={`translate(0,${sobe * 0.2})`}>
              <path d="M-6.4,-95.5 L-5.6,-105 L5.6,-105 L6.4,-95.5 Z" fill={cor} />
              <path d="M-10.5,-95.6 C-6,-93.8 6,-93.8 10.5,-95.6 L10.5,-94 C6,-92.4 -6,-92.4 -10.5,-94 Z" fill={cor} />
            </g>
          ) : null}
        </g>
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${inclina})`}>
      {/* a barba do padre fica por cima do rosto; nos outros, a cabeça vem por último */}
      {pose === "padre" ? cabecaG : null}
      {corpo}
      {pose !== "padre" ? cabecaG : null}
    </g>
  );
};

/** Vapor da respiração no frio: baforadas que saem da boca e se desfazem (x,y = boca; h = altura da figura). */
export const Vapor: React.FC<{ x: number; y: number; h: number; semente?: string; sentido?: 1 | -1; forca?: number }> = ({ x, y, h, semente = "v", sentido = 1, forca = 1 }) => {
  const f = useCurrentFrame();
  const periodo = 70 + random(semente) * 30;
  const fase = random(`${semente}f`) * periodo;
  const s = h / 100;
  return (
    <g>
      {[0, 1].map((k) => {
        const t = ((f + fase + k * periodo * 0.5) % periodo) / periodo; // 0..1 dentro do ciclo
        if (t > 0.55) return null;
        const u = t / 0.55;
        return (
          <ellipse
            key={k}
            cx={x + sentido * (3 + u * 16) * s}
            cy={y - u * 6 * s}
            rx={(2 + u * 9) * s}
            ry={(1.4 + u * 5) * s}
            fill="#F4F1E8"
            opacity={0.5 * Math.sin(Math.PI * u) * forca}
            style={{ filter: `blur(${(1 + u * 4) * s}px)` }}
          />
        );
      })}
    </g>
  );
};

/** Poste de execução (madeira escura, recorte), com veio e corda enrolada. */
export const Poste: React.FC<{ x: number; y: number; h: number; cor?: string }> = ({ x, y, h, cor = "#1B140C" }) => (
  <g>
    <path d={`M${x - h * 0.036},${y + h * 0.02} L${x - h * 0.032},${y - h} L${x + h * 0.034},${y - h} L${x + h * 0.038},${y + h * 0.02} Z`} fill={cor} />
    <path d={`M${x - h * 0.01},${y - h * 0.95} L${x - h * 0.006},${y - h * 0.1}`} stroke="rgba(255,240,210,0.08)" strokeWidth={h * 0.006} />
    <rect x={x - h * 0.05} y={y - h * 1.01} width={h * 0.1} height={h * 0.028} fill={cor} />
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
  // letra a letra: cada letra já ocupa o seu lugar (o texto não pula) e só a tinta aparece,
  // com 2 letras de esmaecimento na ponta da pena; nada de máscara cortando letra ao meio
  const f = useCurrentFrame();
  const total = linhas.reduce((a, l) => a + l.length, 0);
  const u = interpolate(f, [inicio, fim], [0, total], clamp);
  let acc = 0;
  return (
    <div style={{ color: corTinta, ...style }}>
      {linhas.map((l, k) => {
        const base = acc;
        acc += l.length;
        return (
          <div key={k} style={{ whiteSpace: "pre" }}>
            {Array.from(l).map((c, n) => (
              <span key={n} style={{ opacity: Math.max(0, Math.min(1, (u - (base + n)) / 2)) }}>
                {c}
              </span>
            ))}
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
        whiteSpace: "nowrap",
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
