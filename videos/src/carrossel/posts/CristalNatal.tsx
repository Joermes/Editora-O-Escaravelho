import React from "react";
import { AbsoluteFill, random } from "remotion";
import { Livro3D } from "../../doc/Livro3D";
import { capaLocal, livroPorNumero } from "../../doc/tema";
import { A, COR, Gravura, Grao, L, M, Marca, Rico, Rotulo, Slide, TEXTO, TITULO } from "../base";

// Bergkristall · uma montanha só, desenhada de ponta a ponta nos 7 slides.
// O céu vai do fim de tarde (esquerda) à noite funda (direita), a neve engrossa,
// e as duas crianças avançam pela trilha a cada slide, do vilarejo ao colo.
// Sem contar o fim: o texto para em "entra para a história do lugar".

export const CRISTAL_SLIDES = 7;
const W = L * CRISTAL_SLIDES;
const livro = livroPorNumero("06");

const onda = (x: number, s: number, f: number[]) => f.reduce((a, k, i) => a + Math.sin(x * k + s * (i + 1) * 1.7) / (i + 1), 0);
/** Cume: mais alto no meio do painel (o colo entre as montanhas). */
const cume = (x: number, base: number, amp: number, s: number) => {
  const u = x / W;
  const relevo = Math.exp(-Math.pow((u - 0.52) / 0.3, 2));
  // picos alpinos (abs(sin)^3) + ondulação larga + um pouco de rocha
  // picos agudos: 1 - |sin| elevado dá vales largos e cumes em ponta
  const ponta = (f: number, fase: number, e: number) => Math.pow(1 - Math.abs(Math.sin(x * f + fase)), e);
  const picos = 300 * ponta(0.0021, s * 2.1, 3) + 120 * ponta(0.0049, s, 4);
  return base - amp * relevo - picos - 40 * onda(x, s, [0.0021, 0.0047]) - 8 * onda(x, s, [0.019, 0.037]);
};
const caminho = (fn: (x: number) => number, fundo = A) => {
  const pts: string[] = [];
  for (let x = -20; x <= W + 20; x += 24) {
    pts.push(`${x},${fn(x).toFixed(1)}`);
  }
  return `M-20,${fundo} L${pts.join(" L")} L${W + 20},${fundo} Z`;
};

/** Trilha das crianças: sobe do vilarejo até o colo (slide 4) e segue pela encosta. */
const trilhaY = (x: number) => {
  const u = x / W;
  return 1150 - 520 * Math.sin(Math.min(1, u / 0.58) * (Math.PI / 2)) + (u > 0.58 ? (u - 0.58) * 600 : 0) + 18 * Math.sin(x * 0.012);
};

/** As duas crianças de mãos dadas, em silhueta. */
const Criancas: React.FC<{ x: number; escala?: number }> = ({ x, escala = 1 }) => {
  const y = trilhaY(x);
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`} fill="#0B1A1F">
      {/* maior */}
      <circle cx={-14} cy={-58} r={8} />
      <path d="M-24,-48 L-4,-48 L-2,-20 L-8,-20 L-9,0 L-14,0 L-15,-20 L-19,-20 L-20,0 L-25,0 L-26,-20 Z" />
      {/* menor */}
      <circle cx={14} cy={-46} r={7} />
      <path d="M4,-38 L24,-38 L26,-14 L21,-14 L20,0 L16,0 L15,-14 L13,-14 L12,0 L8,0 L6,-14 L2,-14 Z" />
      {/* mãos dadas */}
      <rect x={-5} y={-34} width={10} height={3} />
    </g>
  );
};

export const CristalNatal: React.FC = () => {
  const N = CRISTAL_SLIDES;
  const flocos = React.useMemo(
    () =>
      Array.from({ length: 1700 }, (_, i) => {
        const x = random(`fx${i}`) * W;
        const densidade = 0.15 + 0.85 * Math.min(1, Math.max(0, (x / W - 0.25) / 0.45));
        return { x, y: random(`fy${i}`) * A, r: 1.2 + random(`fr${i}`) * 3.2, v: random(`fv${i}`) < densidade };
      }).filter((f) => f.v),
    [],
  );
  const estrelas = React.useMemo(() => Array.from({ length: 260 }, (_, i) => ({ x: W * 0.45 + random(`ex${i}`) * W * 0.55, y: random(`ey${i}`) * 520, r: 0.6 + random(`er${i}`) * 1.8 })), []);
  const textos: { i: number; rot?: string; t: React.ReactNode; tam?: number; sub?: string }[] = [
    { i: 0, rot: "Bergkristall · Adalbert Stifter, 1853", t: <>Véspera de Natal.</>, tam: 118, sub: "Duas crianças. Uma montanha." },
    { i: 1, rot: "Gschaid, nos Alpes", t: <>Ali, tudo permanece como sempre foi.</>, tam: 76 },
    { i: 2, rot: "A visita", t: <>Elas atravessam o colo até a casa dos avós.</>, tam: 76 },
    { i: 3, rot: "A volta", t: <>No caminho de casa, começa a <Rico t="*nevar.*" cor="#CFE3EA" /></>, tam: 80 },
    { i: 4, rot: "A noite", t: <>A neve. O escuro.<br /><Rico t="*O gelo.*" cor="#CFE3EA" /></>, tam: 92 },
    { i: 5, rot: "Na aldeia", t: <>O que acontece com elas entra para a <Rico t="*história do lugar.*" /></>, tam: 76 },
  ];
  return (
    <AbsoluteFill style={{ background: "#0A1820", fontVariantNumeric: "lining-nums" }}>
      <svg width={W} height={A} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="ceu-cristal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E7C99A" />
            <stop offset="12%" stopColor="#B9A6A0" />
            <stop offset="28%" stopColor="#56677A" />
            <stop offset="48%" stopColor="#1C2E3E" />
            <stop offset="75%" stopColor="#0B1722" />
            <stop offset="100%" stopColor="#08121A" />
          </linearGradient>
          <linearGradient id="neve-luz" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F6EEE2" />
            <stop offset="35%" stopColor="#C9D6DE" />
            <stop offset="100%" stopColor="#6F8796" />
          </linearGradient>
          <pattern id="hachura" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
            <line x1={0} y1={0} x2={0} y2={9} stroke="#0A141A" strokeWidth={2.2} />
          </pattern>
          <pattern id="hachura-fina" width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
            <line x1={0} y1={0} x2={0} y2={7} stroke="#2A3E4B" strokeWidth={1.4} />
          </pattern>
          <filter id="nevoa-c">
            <feGaussianBlur stdDeviation={6} />
          </filter>
        </defs>
        <rect width={W} height={A} fill="url(#ceu-cristal)" />
        {estrelas.map((e, k) => (
          <circle key={k} cx={e.x} cy={e.y} r={e.r} fill="#EAF2F5" opacity={0.25 + 0.6 * random(`eo${k}`)} />
        ))}
        {/* sol baixo no começo; lua sobre o colo */}
        <circle cx={420} cy={820} r={260} fill="#F4D9A6" opacity={0.25} filter="url(#nevoa-c)" />
        <circle cx={5 * L + 860} cy={470} r={46} fill="#F2F0E6" opacity={0.85} />
        <circle cx={5 * L + 860} cy={470} r={140} fill="#F2F0E6" opacity={0.1} />
        {/* montanhas: longe, meio, perto */}
        <path d={caminho((x) => cume(x, 880, 520, 1))} fill="url(#neve-luz)" opacity={0.5} />
        <path d={caminho((x) => cume(x, 880, 520, 1)).replace(/^M[^L]*L/, "M").replace(/ L[^ ]* Z$/, "")} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
        <path d={caminho((x) => cume(x, 1000, 470, 2) + 40)} fill="#3E5565" />
        <path d={caminho((x) => cume(x, 1000, 470, 2) + 40)} fill="url(#neve-luz)" opacity={0.45} />
        <path d={caminho((x) => cume(x, 1000, 470, 2) + 40 + 70)} fill="url(#hachura-fina)" opacity={0.55} />
        <path d={caminho((x) => cume(x, 1000, 470, 2) + 40).replace(/^M[^L]*L/, "M").replace(/ L[^ ]* Z$/, "")} fill="none" stroke="#F4F7F8" strokeWidth={4} opacity={0.75} />
        <path d={caminho((x) => cume(x, 1150, 330, 3) + 90)} fill="#1B2D38" />
        <path d={caminho((x) => cume(x, 1150, 330, 3) + 90 + 40)} fill="url(#hachura)" opacity={0.5} />
        <path d={caminho((x) => cume(x, 1150, 330, 3) + 90).replace(/^M[^L]*L/, "M").replace(/ L[^ ]* Z$/, "")} fill="none" stroke="#9FB4BF" strokeWidth={3} opacity={0.5} />
        {/* trilha */}
        <path d={`M0,${trilhaY(0)} ${Array.from({ length: 316 }, (_, k) => `L${k * 24},${trilhaY(k * 24).toFixed(1)}`).join(" ")}`} fill="none" stroke="#EADFC8" strokeWidth={4} strokeDasharray="14 12" opacity={0.75} />
        {/* vilarejo de Gschaid no começo */}
        <g transform="translate(60 1040)">
          {[0, 110, 190, 300].map((x, k) => (
            <g key={k} transform={`translate(${x} ${k % 2 ? 20 : 0})`}>
              <path d="M0,60 L0,20 L40,-8 L80,20 L80,60 Z" fill="#2A2420" />
              <rect x={30} y={30} width={14} height={16} fill="#F2C46A" />
            </g>
          ))}
          <g transform="translate(400 -40)">
            <rect x={0} y={20} width={44} height={100} fill="#2A2420" />
            <path d="M-4,22 L22,-60 L48,22 Z" fill="#2A2420" />
            <rect x={16} y={50} width={12} height={18} fill="#F2C46A" />
          </g>
        </g>
        {/* crianças: uma posição por slide */}
        {[1.5, 2.45, 3.45, 4.4].map((s, k) => (
          <Criancas key={k} x={s * L} escala={1.1 - k * 0.08} />
        ))}
        {/* neve */}
        {flocos.map((f, k) => (
          <circle key={k} cx={f.x} cy={f.y} r={f.r} fill="#F4F7F8" opacity={0.55} />
        ))}
      </svg>

      {/* o gelo, em dourado, no slide da noite */}
      <Gravura nome="Bergkristall_B07_gelo" cor={COR.douradoClaro} estilo={{ position: "absolute", left: 4 * L + 560, top: 760, width: 420, height: 420, opacity: 0.95, filter: "drop-shadow(0 0 18px rgba(241,215,166,0.35))" }} />

      {textos.map(({ i, rot, t, tam, sub }) => {
        const escuro = i <= 1;
        return (
          <Slide i={i} key={i}>
            <div style={{ position: "absolute", left: M, right: M, top: 120 }}>
              {rot ? <Rotulo cor={escuro ? "#3B3226" : COR.douradoClaro}>{rot}</Rotulo> : null}
              <div style={{ marginTop: 24, fontFamily: TITULO, fontWeight: 600, fontSize: tam, lineHeight: 1.04, color: escuro ? "#1E1B15" : "#F4F1E8", textShadow: escuro ? "0 1px 16px rgba(255,245,225,0.6)" : "0 3px 20px rgba(0,0,0,0.7)", maxWidth: 880 }}>{t}</div>
              {sub ? <div style={{ marginTop: 20, fontFamily: TEXTO, fontStyle: "italic", fontSize: 46, color: "#3B3226" }}>{sub}</div> : null}
            </div>
          </Slide>
        );
      })}

      {/* 7 · o livro na noite estrelada */}
      <Slide i={6}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,18,26,0) 50%, rgba(8,18,26,0.92) 64%, rgba(8,18,26,0.97) 100%)" }} />
        <div style={{ position: "absolute", left: 300, top: 120 }}>
          <Livro3D livro={livro} src={capaLocal(livro)} largura={400} inicio={-400} angulo={-30} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center" }}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 40, color: "#CFE3EA" }}>Um conto de Natal para ler de uma vez</div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.3em", textTransform: "uppercase", color: "#F4F1E8", marginTop: 26 }}>Comente</div>
          <div style={{ display: "inline-block", marginTop: 14, padding: "10px 44px 14px", border: `3px solid ${COR.dourado}`, fontFamily: TITULO, fontWeight: 700, fontSize: 96, letterSpacing: "0.1em", color: COR.dourado, background: "rgba(8,18,26,0.6)" }}>CRISTAL</div>
          <div style={{ fontFamily: TEXTO, fontSize: 32, color: "#DCE6EA", marginTop: 20 }}>e eu te mando o link no direct · ou nº 06 no link da bio</div>
        </div>
      </Slide>

      {Array.from({ length: N }).map((_, k) => (
        <Marca key={k} n={k + 1} total={N} claro={k <= 1} cor={k <= 1 ? "#3B3226" : COR.douradoClaro} />
      ))}
      <Grao forca={0.1} />
    </AbsoluteFill>
  );
};

export const CRISTAL_NATAL = { id: "cristal-natal", slides: CRISTAL_SLIDES, componente: CristalNatal, largura: L, altura: A };
