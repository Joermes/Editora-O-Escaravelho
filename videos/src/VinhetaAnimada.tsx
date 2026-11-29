import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BOLA_O, CHAO, DOURADO, LETRAS, VERDE } from "./marca/camadas";
import { JUNTAS, PARTES, type Ponto } from "./marca/rig";
import {
  BOLA,
  CHAO_Y,
  FIM_BOLA,
  IMPACTOS,
  T_EMPURRAO,
  bolaGiro,
  bolaX,
  corpoX,
  esforco,
  poseCorpo,
  posePerna,
  velocidade,
} from "./vinheta/movimento";

// Vinheta animada do selo O Escaravelho.
// A pena risca o chão; o besouro entra andando (pernas com cinemática inversa,
// pés cravados no chão) e empurra a bola, que rola o quanto anda; um último
// empurrão, a bola assenta e vira o "O"; o raminho brota no rastro; as letras
// são assentadas como tipos móveis; o logo fica parado no fecho.
// Coordenadas no viewBox original do logo (1254 × 1254).

export const VINHETA_ANIMADA_DURACAO_S = 6.5;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Coloca uma peça na articulação `atual`, girada `graus` em torno do ponto `repouso`. */
const encaixe = (atual: Ponto, graus: number, repouso: Ponto) =>
  `translate(${atual.x} ${atual.y}) rotate(${graus}) translate(${-repouso.x} ${-repouso.y})`;
const emTorno = (p: Ponto, graus: number) => `rotate(${graus} ${p.x} ${p.y})`;

const useTempo = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

// ---------------------------------------------------------------- chão
const Chao: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ponta = interpolate(frame, [0, 0.85 * fps], [104, 1160], {
    ...clamp,
    easing: Easing.bezier(0.45, 0, 0.2, 1),
  });
  return (
    <>
      <defs>
        <clipPath id="risco-chao">
          <rect x={90} y={720} width={ponta - 90} height={30} />
        </clipPath>
      </defs>
      <path d={CHAO} clipPath="url(#risco-chao)" />
      {/* gota de tinta na ponta da pena */}
      <circle
        cx={ponta}
        cy={735.9}
        r={interpolate(frame, [0, 0.12 * fps, 0.7 * fps, 0.9 * fps], [0, 5.5, 4.2, 0], clamp)}
      />
    </>
  );
};

// ---------------------------------------------------------------- raminho
const HASTES = [
  // [caminho do traço, início (s), duração (s)]
  ["M296,734 C279,722 264,708 257.5,685 C252,664 252.5,650 253,633", 3.55, 0.6],
  ["M293,733 L235.5,710.5", 3.7, 0.4],
  ["M274,716 C270,700 272.5,688 277,676", 3.85, 0.3],
  ["M258,688 L246,677.5", 3.95, 0.2],
] as const;

const FOLHAS_RIG = [
  { parte: "folhaBaixa", junta: JUNTAS.folhaBaixa, inicio: 4.0, de: 55, vento: 1.0 },
  { parte: "folhaDir", junta: JUNTAS.folhaDir, inicio: 4.12, de: -60, vento: -1.3 },
  { parte: "folhaEsq", junta: JUNTAS.folhaEsq, inicio: 4.22, de: 60, vento: 1.2 },
  { parte: "folhaTopo", junta: JUNTAS.folhaTopo, inicio: 4.34, de: -40, vento: 1.6 },
] as const;

const Folha: React.FC<(typeof FOLHAS_RIG)[number]> = ({ parte, junta, inicio, de, vento }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // vento: balanço amortecido que zera antes do fecho
  const balanco =
    vento *
    3.2 *
    Math.sin((t - inicio) * 7.5) *
    interpolate(t, [inicio, inicio + 0.3, 5.3], [0, 1, 0], { ...clamp, easing: [Easing.linear, Easing.out(Easing.quad)] });
  const desdobra = interpolate(frame, [inicio * fps, (inicio + 0.75) * fps], [de, 0], {
    ...clamp,
    easing: Easing.spring({ damping: 13 }),
  });
  return (
    <path
      d={PARTES[parte]}
      style={{
        transformBox: "view-box",
        transformOrigin: `${junta.x}px ${junta.y}px`,
        scale: interpolate(frame, [inicio * fps, (inicio + 0.7) * fps], [0, 1], {
          ...clamp,
          easing: Easing.spring({ damping: 14 }),
        }),
        rotate: `${desdobra + balanco}deg`,
      }}
    />
  );
};

const Raminho: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // o raminho inteiro verga de leve com o vento, a partir da base
  const verga =
    1.1 * Math.sin((t - 3.6) * 5.2) * interpolate(t, [3.8, 4.3, 5.3], [0, 1, 0], { ...clamp, easing: [Easing.linear, Easing.out(Easing.quad)] });
  return (
    <g style={{ transformBox: "view-box", transformOrigin: "290px 733px", rotate: `${verga}deg` }}>
      <defs>
        {/* a haste aparece por uma máscara que segue o traço, como tinta de pena */}
        <mask id="risco-haste" maskUnits="userSpaceOnUse" x={150} y={540} width={200} height={200}>
          {HASTES.map(([d, inicio, duracao], i) => (
            <path
              key={i}
              d={d}
              pathLength={1}
              fill="none"
              stroke="#fff"
              strokeWidth={17}
              strokeLinecap="round"
              strokeDasharray="1 1"
              strokeDashoffset={interpolate(frame, [inicio * fps, (inicio + duracao) * fps], [1, 0], {
                ...clamp,
                easing: Easing.inOut(Easing.quad),
              })}
              opacity={frame >= inicio * fps ? 1 : 0}
            />
          ))}
        </mask>
      </defs>
      <path d={PARTES.haste} mask="url(#risco-haste)" />
      {FOLHAS_RIG.map((f) => (
        <Folha key={f.parte} {...f} />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- besouro
const Perna: React.FC<{
  nome: "A" | "B" | "M";
  coxa?: string;
  canela: string;
  pe: string;
  contorno: number;
}> = ({ nome, coxa, canela, pe, contorno }) => {
  const t = useTempo();
  const pose = posePerna(nome, t);
  const j = {
    A: [JUNTAS.quadrilA, JUNTAS.joelhoA, JUNTAS.tornozeloA],
    B: [JUNTAS.quadrilB, JUNTAS.joelhoB, JUNTAS.tornozeloB],
    M: [JUNTAS.quadrilM, JUNTAS.joelhoM, JUNTAS.tornozeloM],
  }[nome];
  const tinta = { stroke: VERDE, strokeWidth: contorno, paintOrder: "stroke" as const };
  return (
    <g {...tinta}>
      {coxa ? <path d={coxa} transform={encaixe(pose.quadril, pose.rotCoxa, j[0])} /> : null}
      <path d={canela} transform={encaixe(pose.joelho, pose.rotCanela, j[1])} />
      <path d={pe} transform={encaixe(pose.tornozelo, pose.rotPe, j[2])} />
    </g>
  );
};

const Besouro: React.FC = () => {
  const t = useTempo();
  const corpo = poseCorpo(t);
  // enquanto anda, cada peça ganha um fio da cor do fundo para as sobreposições
  // continuarem legíveis como estêncil; parado, o fio some (logo exato)
  const contorno = 2.6 * Math.min(1, esforco(t) * 1.5);
  const tinta = { stroke: VERDE, strokeWidth: contorno, paintOrder: "stroke" as const };
  return (
    <g>
      {/* perna do lado de lá: a coxa é um osso curto invisível, escondido atrás do corpo */}
      <Perna nome="B" canela={PARTES.tibiaB} pe={PARTES.peB} contorno={contorno} />
      <g transform={`translate(0 ${corpo.dy}) ${emTorno(JUNTAS.corpo, corpo.inclinacao)}`} {...tinta}>
        <path d={PARTES.maoLonge} transform={emTorno(JUNTAS.maoLonge, corpo.maoLonge)} />
        <path d={PARTES.corpo} />
        <path d={PARTES.elitros} transform={emTorno(JUNTAS.dobradica, corpo.elitros)} />
        <path d={PARTES.cabeca} transform={emTorno(JUNTAS.pescoco, corpo.cabeca)} />
        <path d={PARTES.braco} transform={emTorno(JUNTAS.cotovelo, corpo.braco)} />
      </g>
      <Perna nome="M" coxa={PARTES.tibiaM} canela={PARTES.tarsoM} pe={PARTES.peM} contorno={contorno} />
      <Perna nome="A" coxa={PARTES.femurA} canela={PARTES.tibiaA} pe={PARTES.peA} contorno={contorno} />
    </g>
  );
};

const Bola: React.FC = () => {
  const t = useTempo();
  return (
    <path
      d={BOLA_O}
      transform={`translate(${bolaX(t)} 0) rotate(${bolaGiro(t)} ${BOLA.x} ${BOLA.y})`}
    />
  );
};

const Sombras: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <g
      fill="#000"
      filter="url(#borrao-sombra)"
      opacity={interpolate(frame, [0.2 * fps, 0.6 * fps, 4.4 * fps, 5.2 * fps], [0, 0.3, 0.3, 0], clamp)}
    >
      <ellipse cx={BOLA.x + bolaX(t)} cy={742} rx={92} ry={5} />
      <ellipse cx={600 + corpoX(t)} cy={742} rx={300} ry={5} />
    </g>
  );
};

// ---------------------------------------------------------------- poeira
type Grao = { nasce: number; x: number; vx: number; vy: number; r: number; vida: number; forca: number };
const GRAOS: Grao[] = [];
{
  // rastro: grãos levantados onde a bola toca o chão enquanto rola
  for (let i = 0; i < 46; i++) {
    const nasce = 0.35 + i * 0.07 + random(`n${i}`) * 0.04;
    if (nasce > T_EMPURRAO) break;
    GRAOS.push({
      nasce,
      x: BOLA.x + bolaX(nasce) - 6 - random(`x${i}`) * 26,
      vx: -(14 + random(`vx${i}`) * 34),
      vy: 16 + random(`vy${i}`) * 38,
      r: 1.5 + random(`r${i}`) * 2.2,
      vida: 0.45 + random(`l${i}`) * 0.35,
      forca: 0.35 + 0.5 * velocidade(nasce),
    });
  }
  // sopros: no empurrão final (pés traseiros cravando) e quando a bola volta e bate
  const sopro = (nasce: number, x: number, n: number, abre: number, forca: number, semente: string) => {
    for (let i = 0; i < n; i++) {
      const lado = random(`${semente}s${i}`) * 2 - 1;
      GRAOS.push({
        nasce: nasce + random(`${semente}n${i}`) * 0.05,
        x: x + lado * 14,
        vx: lado * abre * (0.4 + random(`${semente}vx${i}`)),
        vy: 22 + random(`${semente}vy${i}`) * 52,
        r: 1.6 + random(`${semente}r${i}`) * 2.6,
        vida: 0.5 + random(`${semente}l${i}`) * 0.45,
        forca,
      });
    }
  };
  sopro(T_EMPURRAO - 0.04, 330 + corpoX(T_EMPURRAO), 9, 40, 0.85, "pe");
  sopro(T_EMPURRAO + 0.02, BOLA.x + bolaX(T_EMPURRAO) - 20, 8, 42, 0.8, "bola");
  sopro(IMPACTOS[0], BOLA.x - 30, 7, 30, 0.6, "volta");
  sopro(FIM_BOLA, BOLA.x, 5, 26, 0.45, "assenta");
}

const Poeira: React.FC = () => {
  const t = useTempo();
  return (
    <g>
      {GRAOS.map((g, i) => {
        const idade = t - g.nasce;
        if (idade < 0 || idade > g.vida) return null;
        const u = idade / g.vida;
        // sobe freando e cai um pouco: balística com arrasto simples
        const sobe = g.vy * idade - 55 * idade * idade;
        return (
          <circle
            key={i}
            cx={g.x + g.vx * idade * (1 - 0.4 * u)}
            cy={CHAO_Y - 1 - Math.max(0, sobe)}
            r={g.r * (1 - 0.5 * u)}
            opacity={g.forca * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.12)) * 0.9}
          />
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- letras
const Letra: React.FC<{ d: string; indice: number }> = ({ d, indice }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // tipos móveis: cada letra desce inclinada, bate na linha, afunda e assenta
  const inicio = (4.1 + indice * 0.062) * fps;
  const mola = Easing.spring({ damping: 11, stiffness: 140, mass: 0.9 });
  return (
    <path
      d={d}
      style={{
        transformBox: "fill-box",
        transformOrigin: "50% 100%",
        opacity: interpolate(frame, [inicio, inicio + 0.1 * fps], [0, 1], clamp),
        translate: interpolate(frame, [inicio, inicio + 0.6 * fps], ["0px -24px", "0px 0px"], {
          ...clamp,
          easing: mola,
        }),
        rotate: interpolate(frame, [inicio, inicio + 0.6 * fps], [`${indice % 2 ? 7 : -7}deg`, "0deg"], {
          ...clamp,
          easing: mola,
        }),
        scale: interpolate(frame, [inicio, inicio + 0.16 * fps, inicio + 0.26 * fps, inicio + 0.5 * fps], ["1 1.1", "1 1.06", "1.05 0.9", "1 1"], {
          ...clamp,
          easing: [Easing.linear, Easing.out(Easing.quad), Easing.out(Easing.cubic)],
        }),
      }}
    />
  );
};

// ---------------------------------------------------------------- acabamento
const Papel: React.FC = () => (
  <>
    {/* grão de papel, fixo */}
    <AbsoluteFill style={{ mixBlendMode: "soft-light", opacity: 0.22 }}>
      <svg width="100%" height="100%">
        <filter id="grao">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={7} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grao)" />
      </svg>
    </AbsoluteFill>
    {/* vinheta escura nas bordas */}
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse 75% 62% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)",
      }}
    />
  </>
);

export const VinhetaAnimada: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: VERDE }}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <svg viewBox="80 360 1094 520" style={{ width: "92%", overflow: "visible" }}>
          <defs>
            <filter id="borrao-sombra" x="-20%" y="-300%" width="140%" height="700%">
              <feGaussianBlur stdDeviation="7 2.4" />
            </filter>
          </defs>
          <Sombras />
          <g fill={DOURADO}>
            <Chao />
            <Raminho />
            <Poeira />
            <g>
              <Andando>
                <Besouro />
              </Andando>
              {/* a bola por cima: as patas encostam nela sem o fio de contorno abrir vão */}
              <Bola />
            </g>
            {LETRAS.map((d, i) => (
              <Letra key={i} d={d} indice={i} />
            ))}
          </g>
        </svg>
      </AbsoluteFill>
      <Papel />
    </AbsoluteFill>
  );
};

const Andando: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const t = useTempo();
  return <g transform={`translate(${corpoX(t)} 0)`}>{children}</g>;
};
