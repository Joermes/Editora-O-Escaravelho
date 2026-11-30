import React from "react";
import { AbsoluteFill, Img, random } from "remotion";
import { LIVROS, capaLocal } from "../../doc/tema";
import { A, CARMIM, COR, Gravura, Grao, L, M, Marca, Papel, Rotulo, SEPIA, Slide, TEXTO, TINTA, TITULO } from "../base";

// Bloco 7 (dezembro). Bergkristall em seis cenas (só o que a sinopse conta, sem
// entregar o fim), a primeira frase do prefácio de Stifter, o quarto dos
// retratos de Turmalin e o cartão "mande para quem lê clássicos".
// Textos: livros.json (sinopses) e docs/textos_traducao_stifter.md (prefácio).

// ---------------------------------------------------------------- 34 · seis cenas
const CENAS = [
  { n: "I", gravura: "Bergkristall_B01_montanha", titulo: "A aldeia", texto: "Em Gschaid, entre as montanhas, tudo permanece como sempre foi." },
  { n: "II", gravura: "Bergkristall_B03_irmaos_caminho", titulo: "A véspera", texto: "Véspera de Natal. Duas crianças saem para voltar da casa dos avós." },
  { n: "III", gravura: "Bergkristall_B05_marco_neve", titulo: "O colo", texto: "O caminho atravessa o colo, a passagem entre as montanhas." },
  { n: "IV", gravura: "Bergkristall_B06_irmaos_neve", titulo: "A neve", texto: "A neve muda o que deveria ser uma caminhada." },
  { n: "V", gravura: "Bergkristall_B07_gelo", titulo: "O gelo", texto: "Depois da neve, a noite. Depois da noite, o gelo." },
  { n: "VI", gravura: "Bergkristall_B10_arvore_natal", titulo: "O Natal", texto: "E o que acontece com elas entra para a história do lugar." },
];
const N34 = CENAS.length + 2;
const NOITE = "#0C1B33";

export const SeisCenas: React.FC = () => {
  const W = L * N34;
  return (
    <AbsoluteFill style={{ background: NOITE }}>
      <AbsoluteFill style={{ background: `linear-gradient(90deg, #1A3358 0%, ${NOITE} 22%, #071224 62%, #10284A 86%, #2A4A78 100%)` }} />
      {/* a neve engrossa de slide em slide e afina no fim */}
      {Array.from({ length: 1100 }).map((_, i) => {
        const u = random(`sx${i}`);
        const x = Math.sin(u * Math.PI) ** 0.6 * 0 + u * W;
        const dens = Math.sin(Math.min(1, Math.max(0, (x / W - 0.1) / 0.75)) * Math.PI);
        if (random(`sk${i}`) > 0.15 + dens * 0.85) {
          return null;
        }
        const s = 3 + random(`ss${i}`) * 7;
        return <div key={i} style={{ position: "absolute", left: x, top: random(`sy${i}`) * A, width: s, height: s, borderRadius: s, background: "#FFF", opacity: 0.25 + random(`so${i}`) * 0.6 }} />;
      })}
      {/* a linha do caminho atravessa todos os slides */}
      <svg width={W} height={A} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${L * 0.5} 1010 ${Array.from({ length: N34 * 2 }).map((_, k) => `Q ${L * (0.75 + k * 0.5)} ${k % 2 ? 960 : 1060} ${L * (1 + k * 0.5)} 1010`).join(" ")}`} fill="none" stroke={COR.dourado} strokeWidth={3} strokeDasharray="4 16" strokeLinecap="round" opacity={0.7} />
      </svg>
      <Slide i={0}>
        <div style={{ position: "absolute", left: M, right: M, top: 200 }}>
          <Rotulo>Bergkristall · nº 06</Rotulo>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 138, lineHeight: 0.96, color: COR.papel, marginTop: 28 }}>
            Um conto de Natal <i style={{ color: COR.dourado }}>em seis cenas.</i>
          </div>
          <div style={{ fontFamily: TEXTO, fontSize: 42, lineHeight: 1.35, color: "rgba(239,230,210,0.85)", marginTop: 40 }}>Adalbert Stifter, com as gravuras da nossa edição. Sem contar o fim.</div>
        </div>
        <Marca n={1} total={N34} />
      </Slide>
      {CENAS.map((c, k) => (
        <Slide key={c.n} i={k + 1}>
          <div style={{ position: "absolute", left: M, top: 84, fontFamily: TITULO, fontWeight: 700, fontSize: 120, lineHeight: 1, color: COR.dourado }}>{c.n}</div>
          <div style={{ position: "absolute", right: M, top: 120, fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(239,230,210,0.8)" }}>{c.titulo}</div>
          <Gravura nome={c.gravura} cor="#F3ECDD" estilo={{ position: "absolute", left: 110, top: 250, width: 860, height: 640 }} />
          <div style={{ position: "absolute", left: M, right: M, top: 1070, fontFamily: TITULO, fontWeight: 500, fontSize: 54, lineHeight: 1.14, color: COR.papel }}>{c.texto}</div>
          <Marca n={k + 2} total={N34} />
        </Slide>
      ))}
      <Slide i={N34 - 1}>
        <div style={{ position: "absolute", left: M, right: M, top: 230 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 112, lineHeight: 1.0, color: COR.papel }}>
            O que aconteceu <i style={{ color: COR.dourado }}>naquela noite?</i>
          </div>
          <div style={{ fontFamily: TEXTO, fontSize: 42, lineHeight: 1.36, color: "rgba(239,230,210,0.88)", marginTop: 36 }}>73 páginas, tradução direta do alemão de Teodoro Schmidt. Dá para ler numa tarde de dezembro.</div>
          <div style={{ marginTop: 64, display: "inline-block", padding: "18px 34px", border: `3px solid ${COR.dourado}`, fontFamily: TITULO, fontWeight: 700, fontSize: 52, letterSpacing: "0.08em", color: COR.dourado }}>Comente CRISTAL</div>
          <div style={{ fontFamily: TEXTO, fontSize: 36, color: COR.papel, marginTop: 26 }}>e receba o link da amostra grátis. Ou nº 06 no link da bio.</div>
        </div>
        <Marca n={N34} total={N34} />
      </Slide>
      <Grao forca={0.1} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 36 · o menino das pedras
const ACHADOS = [
  { gravura: "Granit_G05_ramo_resina", rotulo: "ramos", giro: -3 },
  { gravura: "Granit_G01_pedra", rotulo: "pedras", giro: 2 },
  { gravura: "Kalkstein_K01_calcario", rotulo: "coisas da terra", giro: -1.5 },
];

export const MeninoDasPedras: React.FC = () => (
  <AbsoluteFill>
    <Papel semente={117} />
    <div style={{ position: "absolute", left: M, top: 76 }}>
      <Rotulo cor={SEPIA}>Assim começa o prefácio de Bunte Steine</Rotulo>
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 140, fontFamily: TITULO, fontWeight: 500, fontSize: 53, lineHeight: 1.13, color: TINTA }}>
      “Quando menino, eu trazia para casa, além de varas, ramos de arbusto e flores, que me deleitavam, também outras coisas que me alegravam quase mais ainda, porque não perdiam tão depressa a cor e a consistência como as plantas: <i style={{ color: "#7A4E1C" }}>a saber, toda sorte de pedras e coisas da terra.</i>”
    </div>
    {/* a mesa do menino: três achados etiquetados */}
    <div style={{ position: "absolute", left: 56, right: 56, top: 760, display: "flex", justifyContent: "space-between" }}>
      {ACHADOS.map((a) => (
        <div key={a.rotulo} style={{ width: 304, transform: `rotate(${a.giro}deg)` }}>
          <div style={{ height: 250, background: "linear-gradient(175deg, #FBF6E7, #F0E5CB)", boxShadow: "0 14px 30px rgba(60,40,10,0.28)", position: "relative" }}>
            <Gravura nome={a.gravura} cor={TINTA} estilo={{ position: "absolute", inset: 22 }} />
          </div>
          <div style={{ marginTop: 14, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 34, color: SEPIA }}>{a.rotulo}</div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 1100, textAlign: "center" }}>
      <div style={{ fontFamily: TEXTO, fontSize: 32, color: "#3A3226" }}>Adalbert Stifter · tradução de Teodoro Schmidt</div>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.2em", textTransform: "uppercase", color: CARMIM, marginTop: 16 }}>E você, o que trazia para casa? · Comente STIFTER</div>
    </div>
    <Marca n={1} total={1} dica="" claro />
    <Grao forca={0.08} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 38 · o quarto dos retratos
// cada moldura pequena mostra um dos retratos da gravura da edição, ampliado
const RECORTES = ["18% 12%", "62% 30%", "20% 74%"];

const MOLDURAS = [
  [60, 150, 190, 240], [270, 120, 150, 190], [440, 150, 200, 250], [660, 110, 170, 210], [850, 150, 170, 220],
  [50, 420, 160, 200], [850, 400, 180, 230],
  [70, 650, 170, 210], [840, 660, 170, 220],
];

export const QuartoDosRetratos: React.FC = () => (
  <AbsoluteFill style={{ background: "#3A1418" }}>
    <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, #40171B 0 54px, #371216 54px 108px)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 38%, rgba(255,210,150,0.22), rgba(0,0,0,0) 70%), linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.55))" }} />
    {MOLDURAS.map(([x, y, w, h], i) => (
      <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, padding: 12, background: "linear-gradient(135deg, #D9B36A, #8A6426 45%, #E3C27E 55%, #7A5620)", boxShadow: "0 14px 26px rgba(0,0,0,0.55)", transform: `rotate(${(random(`m${i}`) - 0.5) * 2.4}deg)` }}>
        <div style={{ width: "100%", height: "100%", boxShadow: "inset 0 0 14px rgba(0,0,0,0.7)", overflow: "hidden", background: "#E6DBC2", position: "relative" }}>
          <Gravura nome="Turmalin_T02_retratos_escada" cor={TINTA} estilo={{ position: "absolute", inset: 0, WebkitMaskSize: "330%", maskSize: "330%", WebkitMaskPosition: RECORTES[i % 3], maskPosition: RECORTES[i % 3] }} />
        </div>
      </div>
    ))}
    {/* a moldura do meio: a gravura da edição */}
    <div style={{ position: "absolute", left: 250, top: 420, width: 580, height: 480, padding: 20, background: "linear-gradient(135deg, #E3C27E, #8A6426 45%, #F0D595 55%, #7A5620)", boxShadow: "0 24px 50px rgba(0,0,0,0.65)" }}>
      <div style={{ width: "100%", height: "100%", background: "#EFE6D2", position: "relative", boxShadow: "inset 0 0 20px rgba(0,0,0,0.35)" }}>
        <Gravura nome="Turmalin_T02_retratos_escada" cor={TINTA} estilo={{ position: "absolute", inset: 18 }} />
      </div>
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 935 }}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 64, lineHeight: 1.04, color: "#F4EBD7" }}>
        Um quarto coberto de retratos de homens célebres. <i style={{ color: COR.dourado }}>Quem mora aqui?</i>
      </div>
      <div style={{ fontFamily: TEXTO, fontSize: 32, lineHeight: 1.3, color: "rgba(244,235,215,0.88)", marginTop: 12 }}>O prédio inteiro o chama de “Senhor Rentista”. Turmalin, de Adalbert Stifter.</div>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 25, letterSpacing: "0.2em", textTransform: "uppercase", color: COR.dourado, marginTop: 10 }}>Comente TURMALINA · nº 05 na bio</div>
    </div>
    <Marca n={1} total={1} dica="" />
    <Grao forca={0.12} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 39 · mande para quem lê clássicos
export const MandeParaQuemLe: React.FC = () => {
  const livros = LIVROS.filter((l) => capaLocal(l)).slice(0, 6);
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 62%, ${COR.verdeMedio}, ${COR.verdeFundo} 75%)` }} />
      <div style={{ position: "absolute", left: M, right: M, top: 96 }}>
        <Rotulo>Marque aqui embaixo</Rotulo>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 118, lineHeight: 0.98, color: COR.papel, marginTop: 22 }}>
          Mande para aquele amigo que <i style={{ color: COR.dourado }}>só lê clássico.</i>
        </div>
      </div>
      {/* as seis capas em leque */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, height: 430 }}>
        {livros.map((l, i) => {
          const u = i - (livros.length - 1) / 2;
          return <Img key={l.numero} src={capaLocal(l) as string} style={{ position: "absolute", left: 540 - 115 + u * 150, top: 40 + Math.abs(u) * 22, width: 230, height: 345, objectFit: "cover", transform: `rotate(${u * 6}deg)`, transformOrigin: "50% 120%", boxShadow: "0 22px 44px rgba(0,0,0,0.6)", borderRadius: 3 }} />;
        })}
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 1020, textAlign: "center" }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 50, lineHeight: 1.12, color: COR.papel }}>
          Seis clássicos em traduções novas, <i style={{ color: COR.dourado }}>direto da língua de origem.</i>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 34, color: "rgba(239,230,210,0.88)", marginTop: 16 }}>Do russo, Otávio Serra · do alemão, Teodoro Schmidt</div>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 25, letterSpacing: "0.2em", textTransform: "uppercase", color: COR.dourado, marginTop: 16 }}>Amostra grátis de todos no link da bio</div>
      </div>
      <Marca n={1} total={1} dica="" />
      <Grao forca={0.1} />
    </AbsoluteFill>
  );
};

export const BLOCO7 = [
  { id: "bergkristall-seis-cenas", slides: N34, componente: SeisCenas, largura: L, altura: A },
  { id: "menino-das-pedras", slides: 1, componente: MeninoDasPedras, largura: L, altura: A },
  { id: "quarto-dos-retratos", slides: 1, componente: QuartoDosRetratos, largura: L, altura: A },
  { id: "mande-para-quem-le", slides: 1, componente: MandeParaQuemLe, largura: L, altura: A },
];
