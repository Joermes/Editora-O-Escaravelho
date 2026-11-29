import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Livro3D } from "../../doc/Livro3D";
import { capaLocal, livroPorNumero } from "../../doc/tema";
import { A, CARMIM, COR, Grao, L, M, Marca, Papel, Rotulo, Slide, TEXTO, TINTA, TITULO } from "../base";

// O Peregrino Encantado · "Diário de bordo". Papel de caderno de bordo, ondas
// gravadas correndo pela base de todos os slides, a rota real do livro
// (Konevets → escala em Korela → Valaam, no lago Ládoga; ver docs/fontes.md)
// e um barco que avança um pouco a cada slide. A profecia vira a noite.

export const DIARIO_SLIDES = 7;
const W = L * DIARIO_SLIDES;
const livro = livroPorNumero("02");
const AZUL = "#1F3A4A";
const ONDA_Y = 1010;

const Ondas: React.FC = () => (
  <svg width={W} height={A} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 14 }).map((_, k) => {
      const y = ONDA_Y + k * 20;
      const amp = 5 + k * 0.6;
      const f = 0.018 - k * 0.0006;
      let d = `M0,${y}`;
      for (let x = 0; x <= W; x += 12) {
        d += ` L${x},${(y + Math.sin(x * f + k * 1.3) * amp + Math.sin(x * f * 2.7 + k) * amp * 0.35).toFixed(1)}`;
      }
      return <path key={k} d={d} fill="none" stroke={AZUL} strokeWidth={1.6} opacity={0.75 - k * 0.035} />;
    })}
  </svg>
);

/** Vapor pequeno em silhueta de gravura. */
const Barco: React.FC<{ x: number; escala?: number }> = ({ x, escala = 1 }) => (
  <svg width={260 * escala} height={170 * escala} viewBox="0 0 260 170" style={{ position: "absolute", left: x, top: ONDA_Y - 128 * escala }}>
    <path d="M20,120 L240,120 L215,150 L45,150 Z" fill={TINTA} />
    <rect x={60} y={96} width={130} height={24} fill={TINTA} />
    <rect x={80} y={102} width={10} height={9} fill="#EEE4CF" />
    <rect x={100} y={102} width={10} height={9} fill="#EEE4CF" />
    <rect x={120} y={102} width={10} height={9} fill="#EEE4CF" />
    <rect x={140} y={62} width={18} height={36} fill={TINTA} />
    <line x1={200} y1={120} x2={200} y2={40} stroke={TINTA} strokeWidth={4} />
    <line x1={200} y1={58} x2={232} y2={92} stroke={TINTA} strokeWidth={2} />
    <path d="M150,58 C140,40 160,30 150,14 C170,22 178,6 196,10" fill="none" stroke={TINTA} strokeWidth={6} strokeLinecap="round" opacity={0.55} />
  </svg>
);

/** Rota pontilhada no alto, como num mapa de bordo, com as paradas. */
const Rota: React.FC = () => {
  const y = (x: number) => 150 + Math.sin(x / 900) * 26;
  const paradas = [
    { x: 160, nome: "Konevets", obs: "partida" },
    { x: 2 * L + 560, nome: "Korela", obs: "escala" },
    { x: 6 * L + 820, nome: "Valaam", obs: "destino" },
  ];
  let d = `M${paradas[0].x},${y(paradas[0].x)}`;
  for (let x = paradas[0].x; x <= paradas[2].x; x += 20) {
    d += ` L${x},${y(x).toFixed(1)}`;
  }
  return (
    <svg width={W} height={A} style={{ position: "absolute", inset: 0 }}>
      <path d={d} fill="none" stroke={CARMIM} strokeWidth={3} strokeDasharray="2 12" strokeLinecap="round" />
      {paradas.map((p) => (
        <g key={p.nome} transform={`translate(${p.x} ${y(p.x)})`}>
          <circle r={11} fill="none" stroke={CARMIM} strokeWidth={3} />
          <circle r={4} fill={CARMIM} />
          <text x={0} y={-30} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontWeight={600} fontSize={34} fill={TINTA} letterSpacing="2">
            {p.nome}
          </text>
          <text x={0} y={48} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={24} fill={CARMIM}>
            {p.obs}
          </text>
        </g>
      ))}
    </svg>
  );
};

const linhaCaderno: React.CSSProperties = {
  backgroundImage: "repeating-linear-gradient(180deg, rgba(31,58,74,0) 0 63px, rgba(31,58,74,0.18) 63px 65px)",
};

export const DiarioDeBordo: React.FC = () => {
  const N = DIARIO_SLIDES;
  const titulo = (tam: number, cor = TINTA): React.CSSProperties => ({ fontFamily: TITULO, fontWeight: 600, fontSize: tam, lineHeight: 1.02, color: cor });
  return (
    <AbsoluteFill style={{ background: "#EEE4CF", fontVariantNumeric: "lining-nums" }}>
      <Papel semente={12} tom="#EADDC2" />
      <AbsoluteFill style={linhaCaderno} />
      {/* margem vermelha do caderno, contínua */}
      <div style={{ position: "absolute", left: 0, top: 250, width: W, height: 2, background: CARMIM, opacity: 0.35 }} />
      <Rota />
      <Ondas />
      {/* o barco avança um pouco mais a cada slide (até a noite da profecia) */}
      {[0, 1, 2, 3, 4].map((k) => (
        <Barco key={k} x={k * L + 120 + k * 120} escala={1.05} />
      ))}

      {/* 1 · gancho */}
      <Slide i={0}>
        <div style={{ position: "absolute", left: M, right: M, top: 320 }}>
          <div style={titulo(104)}>Ele vai perecer muitas vezes.</div>
          <div style={{ ...titulo(104, CARMIM), fontStyle: "italic", marginTop: 16 }}>E nunca vai perecer.</div>
          <div style={{ marginTop: 40, fontFamily: TEXTO, fontStyle: "italic", fontSize: 34, color: AZUL }}>O Peregrino Encantado · Nikolai Leskov, 1873</div>
        </div>
      </Slide>

      {/* 2 · a bordo */}
      <Slide i={1}>
        <div style={{ position: "absolute", left: M, right: M, top: 330 }}>
          <Rotulo cor={AZUL}>Diário de bordo · Lago Ládoga</Rotulo>
          <div style={{ ...titulo(82), marginTop: 34 }}>Um barco a caminho de Valaam.</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 46, lineHeight: 1.36, color: "#3A3226", marginTop: 34 }}>Entre os passageiros, um homem enorme entra na conversa.</div>
        </div>
      </Slide>

      {/* 3 · o retrato falado */}
      <Slide i={2}>
        <div style={{ position: "absolute", left: M, right: M, top: 360, textAlign: "center" }}>
          <div style={titulo(96)}>Hábito de monge.</div>
          <div style={{ fontFamily: TITULO, fontSize: 90, color: CARMIM, margin: "10px 0" }}>+</div>
          <div style={titulo(96)}>Bigode de hussardo.</div>
        </div>
      </Slide>

      {/* 4 · daria mesmo */}
      <Slide i={3}>
        <div style={{ position: "absolute", left: M, right: M, top: 330 }}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 52, lineHeight: 1.3, color: "#3A3226" }}>Diz que a vida dele daria uma história.</div>
          <div style={{ ...titulo(190, CARMIM), marginTop: 30, letterSpacing: "-0.01em" }}>Daria mesmo.</div>
        </div>
      </Slide>

      {/* 5 · ficha do passageiro */}
      <Slide i={4}>
        <div style={{ position: "absolute", left: 70, right: 70, top: 300, padding: "36px 44px", background: "rgba(251,246,232,0.92)", border: `2px solid ${TINTA}`, boxShadow: "0 20px 50px rgba(60,40,15,0.25)" }}>
          <Rotulo cor={TINTA} estilo={{ borderBottom: `2px solid ${TINTA}`, paddingBottom: 12 }}>Ficha do passageiro</Rotulo>
          {[
            ["Nome", "Iván Severiánitch"],
            ["Nasceu", "servo"],
            ["Aos onze anos", "matou um monge, sem querer"],
            ["Depois", "o morto voltou em sonho para avisar"],
          ].map(([k, v], i) => (
            <div key={i} style={{ display: "flex", gap: 24, borderBottom: "1px dotted rgba(30,27,21,0.45)", padding: "18px 0" }}>
              <div style={{ flex: "0 0 230px", fontFamily: TITULO, fontWeight: 600, fontSize: 22, letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(30,27,21,0.6)", paddingTop: 10 }}>{k}</div>
              <div style={{ fontFamily: TEXTO, fontSize: 40, lineHeight: 1.2, color: i >= 2 ? CARMIM : TINTA }}>{v}</div>
            </div>
          ))}
        </div>
      </Slide>

      {/* 6 · a profecia: a página vira noite */}
      <Slide i={5} fundo="#0E1A22">
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 30%, #1F3A4A, #0B141A 75%)" }} />
        <svg width={L} height={A} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 14 }).map((_, k) => {
            const y = ONDA_Y + k * 20;
            let d = `M0,${y}`;
            for (let x = 0; x <= L; x += 12) {
              d += ` L${x},${(y + Math.sin((x + 5 * L) * (0.018 - k * 0.0006) + k * 1.3) * (5 + k * 0.6)).toFixed(1)}`;
            }
            return <path key={k} d={d} fill="none" stroke={COR.douradoClaro} strokeWidth={1.4} opacity={0.5 - k * 0.03} />;
          })}
        </svg>
        <div style={{ position: "absolute", left: M, right: M, top: 290 }}>
          <Rotulo cor={COR.douradoClaro}>O aviso do morto</Rotulo>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 104, lineHeight: 1.0, color: "#F4EEDF", marginTop: 34 }}>
            “Você vai perecer muitas vezes e <i style={{ color: COR.dourado }}>nunca vai perecer.</i>”
          </div>
          <div style={{ marginTop: 44, fontFamily: TEXTO, fontStyle: "italic", fontSize: 42, color: "#BFD3DA" }}>O aviso se cumpre à risca.</div>
        </div>
      </Slide>

      {/* 7 · Leskov e o livro */}
      <Slide i={6}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, height: 340, background: "linear-gradient(180deg, rgba(234,221,194,0), rgba(234,221,194,0.95) 18%, rgba(234,221,194,0.95) 85%, rgba(234,221,194,0))" }} />
        <div style={{ position: "absolute", left: M, top: 300, width: 330, height: 430, boxShadow: "0 20px 50px rgba(60,40,15,0.35), 0 0 0 12px #F8F2E2, 0 0 0 13px rgba(107,78,42,0.35)" }}>
          <Img src={staticFile("autores/leskov.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 15%", filter: "grayscale(1) sepia(0.5) contrast(1.1)" }} />
        </div>
        <div style={{ position: "absolute", left: M, top: 760, width: 330, fontFamily: TEXTO, fontStyle: "italic", fontSize: 22, color: "#6B4E2A" }}>Leskov em 1875, fotografia de François de Mezer</div>
        <div style={{ position: "absolute", left: 500, top: 260 }}>
          <Livro3D livro={livro} src={capaLocal(livro)} largura={360} inicio={-400} angulo={-28} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 32, letterSpacing: "0.3em", textTransform: "uppercase", color: TINTA }}>Embarque: comente</div>
          <div style={{ display: "inline-block", marginTop: 14, padding: "8px 40px 12px", border: `3px solid ${CARMIM}`, fontFamily: TITULO, fontWeight: 700, fontSize: 92, letterSpacing: "0.08em", color: CARMIM, background: "rgba(251,246,232,0.85)" }}>PEREGRINO</div>
          <div style={{ fontFamily: TEXTO, fontSize: 30, color: "#3A3226", marginTop: 16 }}>e eu te mando o link no direct · ou nº 02 no link da bio</div>
        </div>
      </Slide>

      {Array.from({ length: N }).map((_, k) => (
        <Marca key={k} n={k + 1} total={N} claro={k !== 5} cor={k === 5 ? COR.douradoClaro : undefined} />
      ))}
      <Grao forca={0.1} />
    </AbsoluteFill>
  );
};

export const DIARIO_DE_BORDO = { id: "peregrino-diario-de-bordo", slides: DIARIO_SLIDES, componente: DiarioDeBordo, largura: L, altura: A };
