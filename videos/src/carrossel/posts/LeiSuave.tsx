import React from "react";
import { AbsoluteFill, random } from "remotion";
import { A, COR, Grao, L, M, Marca, Papel, Rotulo, SEPIA, Slide, TEXTO, TINTA, TITULO } from "../base";

// "A lei suave" (Stifter). Post para salvar. Um único desenho a traço, em
// sépia sobre papel, atravessa os 7 slides e se transforma conforme a frase do
// prefácio de Bunte Steine (1853): o ar, a água, o trigo, o mar, a terra, o
// céu, os astros. Tradução nossa do trecho (original em docs/fontes.md).

export const LEI_SLIDES = 8;
const W = L * LEI_SLIDES;
const H0 = 930; // linha do horizonte
const tinta = SEPIA;

const serie = (x0: number, x1: number, passo: number, f: (x: number) => number) => {
  let d = `M${x0},${f(x0).toFixed(1)}`;
  for (let x = x0 + passo; x <= x1; x += passo) {
    d += ` L${x},${f(x).toFixed(1)}`;
  }
  return d;
};

const Desenho: React.FC = () => {
  const s1 = L;
  const s2 = 2 * L;
  const s3 = 3 * L;
  const s4 = 4 * L;
  const s5 = 5 * L;
  const trigo = React.useMemo(() => Array.from({ length: 125 }, (_, k) => ({ x: s2 + 50 + k * 7.8 + random(`tx${k}`) * 6, h: 150 + random(`th${k}`) * 120, inc: (random(`ti${k}`) - 0.5) * 30 })), [s2]);
  const estrelas = React.useMemo(() => Array.from({ length: 70 }, (_, k) => ({ x: s5 + 40 + random(`sx${k}`) * 1000, y: 260 + random(`sy${k}`) * 520, r: 3 + random(`sr${k}`) * 9 })), [s5]);
  return (
    <svg width={W} height={A} style={{ position: "absolute", inset: 0 }}>
      {/* horizonte contínuo, que vira margem de rio, campo, mar, colina */}
      <path
        d={serie(0, W, 10, (x) => {
          if (x < s2) return H0 + 6 * Math.sin(x / 90);
          if (x < s3) return H0 - 30 * Math.sin(((x - s2) / L) * Math.PI);
          if (x < s4) return H0 + 10 * Math.sin(x / 40);
          return H0 - 120 * Math.exp(-Math.pow((x - s4 - 500) / 330, 2)) - 70 * Math.exp(-Math.pow((x - s4 - 1150) / 260, 2));
        })}
        fill="none"
        stroke={tinta}
        strokeWidth={3}
      />
      {/* 2 · o ar: espirais de vento */}
      {[0, 1, 2, 3, 4].map((k) => {
        const y = 420 + k * 70;
        const x0 = s1 - 260 + k * 40;
        return (
          <path
            key={k}
            d={`${serie(x0, x0 + 820, 8, (x) => y + 18 * Math.sin((x - x0) / 60 + k))} m0,0 c40,-10 60,-60 20,-70 c-30,-8 -46,24 -24,40`}
            fill="none"
            stroke={tinta}
            strokeWidth={2.4}
            strokeLinecap="round"
            opacity={0.85 - k * 0.1}
          />
        );
      })}
      {/* 2 · a água: um riacho que desce até o horizonte */}
      {[0, 1, 2, 3].map((k) => (
        <path key={k} d={serie(s1 + 40, s2 - 40, 8, (x) => H0 + 70 + k * 30 + 12 * Math.sin((x - s1) / (50 + k * 6) + k))} fill="none" stroke={COR.dourado} strokeWidth={2.6} opacity={0.9 - k * 0.15} />
      ))}
      {/* 3 · o trigo */}
      {trigo.map((t, k) => (
        <g key={k} transform={`translate(${t.x} ${H0 - 10}) rotate(${t.inc})`}>
          <path d={`M0,0 C4,${-t.h * 0.4} -3,${-t.h * 0.7} 0,${-t.h}`} fill="none" stroke={tinta} strokeWidth={2} />
          {Array.from({ length: 6 }).map((_, j) => (
            <path key={j} d={`M0,${-t.h + j * 11} l${j % 2 ? 9 : -9},-10`} stroke={COR.dourado} strokeWidth={3} strokeLinecap="round" />
          ))}
        </g>
      ))}
      {/* 3–4 · o mar */}
      {Array.from({ length: 9 }).map((_, k) => (
        <path key={k} d={serie(s3 + 30, s4 - 30, 8, (x) => H0 + 40 + k * 34 + (10 + k) * Math.sin(x / (34 + k * 2) + k * 0.8))} fill="none" stroke={tinta} strokeWidth={2} opacity={0.9 - k * 0.07} />
      ))}
      {/* 4–5 · a terra que verdeja: colinas com hachura */}
      {Array.from({ length: 40 }).map((_, k) => {
        const x = s4 + 230 + k * 22;
        const yTopo = H0 - 120 * Math.exp(-Math.pow((x - s4 - 500) / 330, 2)) - 70 * Math.exp(-Math.pow((x - s4 - 1150) / 260, 2));
        return <line key={k} x1={x} y1={yTopo + 10} x2={x - 30} y2={H0 + 160} stroke="#5E6B3A" strokeWidth={1.8} opacity={0.55} />;
      })}
      {/* 5 · o brilho do céu: raios sobre as colinas */}
      {Array.from({ length: 23 }).map((_, k) => {
        const a = Math.PI + (k / 22) * Math.PI;
        const cx = s4 + 540;
        const cy = H0 - 60;
        return <line key={k} x1={cx + Math.cos(a) * 260} y1={cy + Math.sin(a) * 260} x2={cx + Math.cos(a) * 470} y2={cy + Math.sin(a) * 470} stroke={COR.dourado} strokeWidth={2.4} opacity={0.75} />;
      })}
      {/* 6 · os astros */}
      {estrelas.map((e, k) => (
        <g key={k} transform={`translate(${e.x} ${e.y})`} stroke={k % 5 ? tinta : COR.dourado} strokeWidth={1.8} strokeLinecap="round">
          <line x1={-e.r} y1={0} x2={e.r} y2={0} />
          <line x1={0} y1={-e.r} x2={0} y2={e.r} />
          <line x1={-e.r * 0.6} y1={-e.r * 0.6} x2={e.r * 0.6} y2={e.r * 0.6} />
          <line x1={-e.r * 0.6} y1={e.r * 0.6} x2={e.r * 0.6} y2={-e.r * 0.6} />
        </g>
      ))}
    </svg>
  );
};

export const LeiSuave: React.FC = () => {
  const N = LEI_SLIDES;
  const frag: { i: number; t: string; topo?: number }[] = [
    { i: 1, t: "O soprar do ar,\no murmúrio da água," },
    { i: 2, t: "o crescer do trigo," },
    { i: 3, t: "o ondular do mar," },
    { i: 4, t: "o verdejar da terra,\no brilho do céu," },
    { i: 5, t: "o cintilar dos astros…", topo: 160 },
  ];
  return (
    <AbsoluteFill style={{ background: "#EEE4CF", fontVariantNumeric: "lining-nums" }}>
      <Papel semente={17} tom="#EFE5CF" />
      <Desenho />

      {/* 1 · pergunta */}
      <Slide i={0}>
        <div style={{ position: "absolute", left: M, right: M, top: 230 }}>
          <Rotulo cor={SEPIA}>Adalbert Stifter, 1853</Rotulo>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 124, lineHeight: 0.98, color: TINTA, marginTop: 34 }}>
            O que é <i style={{ color: "#8A5A16" }}>grande</i> para você?
          </div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 42, lineHeight: 1.35, color: "#4A3E2C", marginTop: 40, maxWidth: 800 }}>Um escritor respondeu no prefácio de um livro de contos. Deslize devagar.</div>
        </div>
      </Slide>

      {frag.map(({ i, t, topo }) => (
        <Slide i={i} key={i}>
          <div style={{ position: "absolute", left: M, right: M, top: topo ?? 150, fontFamily: TITULO, fontWeight: 500, fontStyle: "italic", fontSize: 92, lineHeight: 1.12, color: TINTA, whiteSpace: "pre-line" }}>{t}</div>
        </Slide>
      ))}

      {/* 7 · o fecho da frase */}
      <Slide i={6}>
        <div style={{ position: "absolute", left: M, right: M, top: 190 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 120, lineHeight: 1.0, color: TINTA }}>
            …isso eu considero <i style={{ color: "#8A5A16" }}>grande.</i>
          </div>
          <div style={{ width: 160, height: 2, background: SEPIA, margin: "56px 0 40px" }} />
          <div style={{ fontFamily: TEXTO, fontSize: 40, lineHeight: 1.45, color: "#3A3226", maxWidth: 860 }}>
            No prefácio de <i>Bunte Steine</i>, Stifter diz que quer enxergar a <b style={{ color: "#8A5A16", fontWeight: 500 }}>lei suave</b> que guia a humanidade.
          </div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 28, color: SEPIA, marginTop: 30 }}>Tradução nossa do prefácio original, em alemão.</div>
        </div>
      </Slide>

      {/* 8 · salvar e comentar */}
      <Slide i={7}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center" }}>
          <svg viewBox="0 0 60 80" width={90} height={120}>
            <path d="M8,4 L52,4 L52,76 L30,58 L8,76 Z" fill="none" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
          </svg>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 80, color: TINTA, marginTop: 20 }}>Salve para reler.</div>
          <div style={{ fontFamily: TEXTO, fontSize: 38, lineHeight: 1.4, color: "#3A3226", marginTop: 30 }}>
            Quer ler Stifter inteiro? Comente
          </div>
          <div style={{ display: "inline-block", marginTop: 20, padding: "8px 44px 12px", border: `3px solid ${TINTA}`, fontFamily: TITULO, fontWeight: 700, fontSize: 96, letterSpacing: "0.1em", color: TINTA }}>STIFTER</div>
          <div style={{ fontFamily: TEXTO, fontSize: 32, color: "#3A3226", marginTop: 24 }}>e eu te mando os links no direct</div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 28, letterSpacing: "0.24em", textTransform: "uppercase", color: SEPIA, marginTop: 30 }}>ou nº 03 a 06 no link da bio</div>
        </div>
      </Slide>

      {Array.from({ length: N }).map((_, k) => (
        <Marca key={k} n={k + 1} total={N} claro />
      ))}
      <Grao forca={0.08} />
    </AbsoluteFill>
  );
};

export const LEI_SUAVE = { id: "stifter-lei-suave", slides: LEI_SLIDES, componente: LeiSuave, largura: L, altura: A };
