import React from "react";
import { AbsoluteFill, random } from "remotion";
import { A, COR, Gravura, Grao, L, M, Marca, Rotulo, Slide, TEXTO, TINTA, TITULO } from "../base";

// "Qual pedra de Stifter é você?" Quiz em cartas de colecionador, sobre feltro
// verde. Cada carta tem o mineral desenhado à mão em SVG, o nome em alemão e
// em português, o número do livro e um traço de personalidade tirado da
// própria história (sinopse do catálogo). Fecha pedindo para comentar a pedra.

export const PEDRA_SLIDES = 7;
const W = L * PEDRA_SLIDES;
const FELTRO = "#0C2A20";

type Pedra = { de: string; pt: string; n: string; traco: string; historia: string; gravura: string; mineral: React.FC<{ s: number }> };

// ---------------------------------------------------------------- minerais
const Granito: React.FC<{ s: number }> = ({ s }) => {
  const pts = React.useMemo(() => Array.from({ length: 420 }, (_, i) => ({ x: 40 + random(`gx${i}`) * 320, y: 70 + random(`gy${i}`) * 200, r: 1.5 + random(`gr${i}`) * 5, c: ["#2B2B2B", "#C9A9A0", "#8E8E8E", "#F2EDE6", "#5A5555"][Math.floor(random(`gc${i}`) * 5)] })), []);
  return (
    <svg viewBox="0 0 400 340" width={400 * s} height={340 * s}>
      <defs>
        <clipPath id="bloco-g">
          <path d="M40,120 C60,70 140,58 220,62 C300,66 360,90 365,150 C370,220 330,280 230,288 C130,296 50,270 38,210 Z" />
        </clipPath>
        <linearGradient id="g-sombra" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.25} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.35} />
        </linearGradient>
      </defs>
      <ellipse cx={205} cy={300} rx={170} ry={16} fill="#000" opacity={0.25} />
      <g clipPath="url(#bloco-g)">
        <rect width={400} height={340} fill="#A69C95" />
        {pts.map((p, k) => (
          <circle key={k} cx={p.x} cy={p.y} r={p.r} fill={p.c} />
        ))}
        <rect width={400} height={340} fill="url(#g-sombra)" />
      </g>
      <path d="M40,120 C60,70 140,58 220,62 C300,66 360,90 365,150 C370,220 330,280 230,288 C130,296 50,270 38,210 Z" fill="none" stroke={TINTA} strokeWidth={3} />
    </svg>
  );
};

const Calcario: React.FC<{ s: number }> = ({ s }) => (
  <svg viewBox="0 0 400 340" width={400 * s} height={340 * s}>
    <ellipse cx={200} cy={292} rx={175} ry={14} fill="#000" opacity={0.22} />
    <path d="M30,250 L60,120 L340,100 L375,235 Z" fill="#E4DCC9" stroke={TINTA} strokeWidth={3} />
    <path d="M30,250 L375,235 L370,280 L35,290 Z" fill="#C9BEA6" stroke={TINTA} strokeWidth={3} />
    {[0, 1, 2, 3, 4, 5].map((k) => (
      <path key={k} d={`M${44 + k * 3},${140 + k * 20} C150,${130 + k * 20} 250,${125 + k * 19} ${345 + k * 4},${118 + k * 19}`} fill="none" stroke="#9A8D72" strokeWidth={2} opacity={0.8} />
    ))}
    {/* um fóssil em espiral */}
    <path d="M220,178 m0,0 a6,6 0 1,1 6,6 a12,12 0 1,1 -12,-12 a20,20 0 1,1 20,20 a28,28 0 1,1 -28,-28" fill="none" stroke="#7A6B50" strokeWidth={2.5} />
  </svg>
);

const Turmalina: React.FC<{ s: number }> = ({ s }) => (
  <svg viewBox="0 0 400 340" width={400 * s} height={340 * s}>
    <defs>
      <linearGradient id="turm" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#0E1512" />
        <stop offset="35%" stopColor="#1E3B30" />
        <stop offset="50%" stopColor="#355C4A" />
        <stop offset="65%" stopColor="#1A2E26" />
        <stop offset="100%" stopColor="#070B09" />
      </linearGradient>
      <linearGradient id="turm-ponta" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#B3446A" />
        <stop offset="100%" stopColor="#1E3B30" />
      </linearGradient>
    </defs>
    <ellipse cx={200} cy={312} rx={110} ry={12} fill="#000" opacity={0.25} />
    <g transform="rotate(-14 200 180)">
      <path d="M160,300 L160,90 L200,50 L240,90 L240,300 Z" fill="url(#turm)" stroke={TINTA} strokeWidth={3} />
      <path d="M160,90 L200,50 L240,90 L200,110 Z" fill="url(#turm-ponta)" stroke={TINTA} strokeWidth={2} />
      {Array.from({ length: 9 }).map((_, k) => (
        <line key={k} x1={168 + k * 8.5} y1={112} x2={168 + k * 8.5} y2={296} stroke="#000" strokeWidth={1.3} opacity={0.45} />
      ))}
      <line x1={186} y1={100} x2={186} y2={296} stroke="#9FD1BE" strokeWidth={3} opacity={0.35} />
    </g>
  </svg>
);

const Cristal: React.FC<{ s: number }> = ({ s }) => {
  const prisma = (x: number, y: number, w: number, h: number, rot: number) => (
    <g transform={`rotate(${rot} ${x} ${y + h})`}>
      <path d={`M${x - w / 2},${y + h} L${x - w / 2},${y + w * 0.6} L${x},${y} L${x + w / 2},${y + w * 0.6} L${x + w / 2},${y + h} Z`} fill="rgba(225,240,248,0.55)" stroke={TINTA} strokeWidth={2.5} />
      <path d={`M${x},${y} L${x},${y + h}`} stroke="#fff" strokeWidth={2} opacity={0.7} />
      <path d={`M${x - w / 2},${y + w * 0.6} L${x},${y + w * 0.9} L${x + w / 2},${y + w * 0.6}`} fill="none" stroke={TINTA} strokeWidth={1.5} opacity={0.6} />
      <path d={`M${x - w / 4},${y + w * 0.8} L${x - w / 4},${y + h - 10}`} stroke="#fff" strokeWidth={4} opacity={0.5} />
    </g>
  );
  return (
    <svg viewBox="0 0 400 340" width={400 * s} height={340 * s}>
      <ellipse cx={200} cy={300} rx={160} ry={14} fill="#000" opacity={0.22} />
      <path d="M60,300 C80,260 320,255 345,300 Z" fill="#8A8178" stroke={TINTA} strokeWidth={2.5} />
      {prisma(150, 120, 60, 170, -22)}
      {prisma(255, 110, 56, 180, 18)}
      {prisma(205, 40, 74, 250, 0)}
      {prisma(120, 190, 40, 100, -38)}
      {prisma(290, 190, 40, 100, 34)}
    </svg>
  );
};

const PEDRAS: Pedra[] = [
  { de: "Granit", pt: "O Granito", n: "03", traco: "Você guarda as histórias da família.", historia: "O avô que leva o neto para caminhar e conta como foi a peste.", gravura: "Granit_G04_avo_menino", mineral: Granito },
  { de: "Kalkstein", pt: "A Pedra Calcária", n: "04", traco: "Você dá aos outros o que não guarda para si.", historia: "O pároco mais pobre do lugar, que espera as crianças na beira do riacho.", gravura: "Kalkstein_K07_passarela", mineral: Calcario },
  { de: "Turmalin", pt: "A Turmalina", n: "05", traco: "Você tem um lado escuro que ninguém conhece.", historia: "A primeira linha já avisa: o que se conta aqui é muito escuro.", gravura: "Turmalin_T08_aposento_subterraneo", mineral: Turmalina },
  { de: "Bergkristall", pt: "O Cristal de Rocha", n: "06", traco: "Você atravessa a montanha, mesmo com neve.", historia: "Duas crianças, a véspera de Natal e o colo entre as montanhas.", gravura: "Bergkristall_B05_marco_neve", mineral: Cristal },
];

/** Carta de colecionador. */
const Carta: React.FC<{ p?: Pedra; w: number; fechada?: boolean; titulo?: string; numero?: string; estilo?: React.CSSProperties }> = ({ p, w, fechada, titulo, numero, estilo }) => {
  const k = w / 620;
  const h = 900 * k;
  if (fechada) {
    return (
      <div style={{ width: w, height: h, borderRadius: 26 * k, background: `repeating-linear-gradient(45deg, #0F3A2B 0 ${14 * k}px, #0B2E22 ${14 * k}px ${28 * k}px)`, border: `${6 * k}px solid ${COR.dourado}`, boxShadow: `0 ${30 * k}px ${70 * k}px rgba(0,0,0,0.6)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 * k, ...estilo }}>
        <div style={{ width: 200 * k, height: 200 * k, borderRadius: "50%", border: `${3 * k}px solid ${COR.dourado}`, display: "grid", placeItems: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 90 * k, color: COR.dourado }}>?</div>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40 * k, color: COR.douradoClaro, textAlign: "center", padding: `0 ${40 * k}px` }}>{titulo}</div>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 24 * k, letterSpacing: "0.3em", color: COR.dourado }}>{numero}</div>
      </div>
    );
  }
  if (!p) {
    return null;
  }
  const M2 = p.mineral;
  return (
    <div style={{ width: w, height: h, borderRadius: 26 * k, background: "linear-gradient(170deg, #FBF5E6, #EADFC6)", boxShadow: `0 ${30 * k}px ${70 * k}px rgba(0,0,0,0.6)`, position: "relative", overflow: "hidden", ...estilo }}>
      <div style={{ position: "absolute", inset: 16 * k, border: `${3 * k}px solid ${COR.dourado}`, borderRadius: 16 * k }} />
      <div style={{ position: "absolute", inset: 26 * k, border: `${1 * k}px solid ${COR.dourado}`, borderRadius: 12 * k }} />
      <div style={{ position: "absolute", left: 46 * k, right: 46 * k, top: 46 * k, display: "flex", justifyContent: "space-between", fontFamily: TITULO, fontWeight: 600, fontSize: 22 * k, letterSpacing: "0.26em", textTransform: "uppercase", color: "#7A5A22" }}>
        <span>Bunte Steine</span>
        <span>Nº {p.n}</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110 * k, display: "flex", justifyContent: "center" }}>
        <M2 s={1.25 * k} />
      </div>
      <div style={{ position: "absolute", left: 40 * k, right: 40 * k, top: 560 * k, textAlign: "center" }}>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 64 * k, letterSpacing: "0.08em", textTransform: "uppercase", color: TINTA, lineHeight: 1 }}>{p.de}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 34 * k, color: "#7A5A22", marginTop: 8 * k }}>{p.pt}</div>
        <div style={{ width: 120 * k, height: 2 * k, background: COR.dourado, margin: `${22 * k}px auto` }} />
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 38 * k, lineHeight: 1.12, color: TINTA }}>{p.traco}</div>
      </div>
    </div>
  );
};

export const QualPedra: React.FC = () => {
  const N = PEDRA_SLIDES;
  return (
    <AbsoluteFill style={{ background: FELTRO, fontVariantNumeric: "lining-nums" }}>
      {/* feltro: textura e luz de mesa */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 40% 60% at 15% 40%, #17503C, rgba(0,0,0,0) 70%), radial-gradient(ellipse 40% 60% at 85% 40%, #154A38, rgba(0,0,0,0) 70%), ${FELTRO}`, width: W }} />
      <svg width={W} height={A} style={{ position: "absolute", inset: 0, opacity: 0.35, mixBlendMode: "overlay" }}>
        <filter id="feltro">
          <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves={2} seed={21} />
        </filter>
        <rect width={W} height={A} filter="url(#feltro)" />
      </svg>

      {/* 1 · leque de cartas */}
      <Slide i={0}>
        <div style={{ position: "absolute", left: M, right: M, top: 110 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 104, lineHeight: 1.0, color: COR.papel }}>
            Qual pedra de Stifter é <i style={{ color: COR.dourado }}>você?</i>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, height: 600 }}>
          {[...PEDRAS, null, null].map((p, k) => {
            const ang = -32 + k * 12.8;
            return (
              <div key={k} style={{ position: "absolute", left: 540 - 170, top: -40, transform: `rotate(${ang}deg)`, transformOrigin: "50% 150%" }}>
                {p ? <Carta p={p} w={340} /> : <Carta fechada w={340} titulo="em breve" numero={k === 4 ? "Nº 07" : "Nº 08"} />}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 36, color: COR.douradoClaro }}>Deslize, escolha a sua e conte nos comentários.</div>
      </Slide>

      {/* 2–5 · uma carta por slide */}
      {PEDRAS.map((p, k) => {
        const i = k + 1;
        const lado = k % 2 ? -1 : 1;
        return (
          <Slide i={i} key={p.de}>
            <Gravura nome={p.gravura} cor={COR.dourado} estilo={{ position: "absolute", left: lado > 0 ? 560 : 30, top: 640, width: 500, height: 500, opacity: 0.16 }} />
            <div style={{ position: "absolute", left: lado > 0 ? 70 : 410, top: 110, transform: `rotate(${lado * -4}deg)` }}>
              <Carta p={p} w={600} />
            </div>
            <div style={{ position: "absolute", left: lado > 0 ? 690 : M, width: 310, top: lado > 0 ? 170 : 170 }}>
              <Rotulo estilo={{ fontSize: 21 }}>{`Pedra ${k + 1} de 6`}</Rotulo>
            </div>
            <div style={{ position: "absolute", left: M, right: M, top: 1030, fontFamily: TEXTO, fontStyle: "italic", fontSize: 38, lineHeight: 1.35, color: "#D9E2DA", textAlign: lado > 0 ? "left" : "right" }}>{p.historia}</div>
          </Slide>
        );
      })}

      {/* 6 · as cartas fechadas */}
      <Slide i={5}>
        <div style={{ position: "absolute", left: 90, top: 150, transform: "rotate(-6deg)" }}>
          <Carta fechada w={430} titulo="Katzensilber · A Mica Prateada" numero="Nº 07" />
        </div>
        <div style={{ position: "absolute", left: 560, top: 230, transform: "rotate(5deg)" }}>
          <Carta fechada w={430} titulo="Bergmilch · O Leite de Montanha" numero="Nº 08" />
        </div>
        <div style={{ position: "absolute", left: M, right: M, top: 960, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 70, color: COR.papel }}>Duas cartas ainda fechadas.</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 38, color: COR.douradoClaro, marginTop: 14 }}>As últimas pedras chegam em breve.</div>
        </div>
      </Slide>

      {/* 7 · chamada */}
      <Slide i={6}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", gap: 18 }}>
          {PEDRAS.map((p, k) => (
            <div key={p.de} style={{ transform: `rotate(${(k - 1.5) * 5}deg) translateY(${Math.abs(k - 1.5) * 18}px)` }}>
              <Carta p={p} w={215} />
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 84, color: COR.papel, lineHeight: 1.05 }}>Comente a sua pedra.</div>
          <div style={{ fontFamily: TEXTO, fontSize: 38, color: "#D9E2DA", marginTop: 26, lineHeight: 1.4 }}>
            Eu te mando o link do livro dela no direct.
          </div>
          <div style={{ marginTop: 40, fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.24em", textTransform: "uppercase", color: COR.dourado }}>ou nº 03 a 06 no link da bio</div>
          <div style={{ marginTop: 16, fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: COR.douradoClaro }}>Bunte Steine · Adalbert Stifter, 1853 · tradução direta do alemão</div>
        </div>
      </Slide>

      {Array.from({ length: N }).map((_, k) => (
        <Marca key={k} n={k + 1} total={N} />
      ))}
      <Grao forca={0.1} />
    </AbsoluteFill>
  );
};

export const QUAL_PEDRA = { id: "qual-pedra-voce-e", slides: PEDRA_SLIDES, componente: QualPedra, largura: L, altura: A };
