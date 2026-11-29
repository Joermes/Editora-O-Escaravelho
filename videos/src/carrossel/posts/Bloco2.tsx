import React from "react";
import { AbsoluteFill } from "remotion";
import { Livro3D } from "../../doc/Livro3D";
import { capaLocal, livroPorNumero } from "../../doc/tema";
import { A, CARMIM, COR, Gravura, Grao, L, M, Marca, Papel, Rotulo, SEPIA, Slide, TEXTO, TINTA, TITULO } from "../base";

// Bloco 2 da fila: Stifter pintor (quadro na parede), linha do tempo em escala
// real 1845–1873 atravessando o carrossel, citação do Peregrino e o díptico de
// Kalkstein (batina remendada × linho fino). Datas: docs/fontes.md.

// ---------------------------------------------------------------- 06 · Stifter pintor
export const StifterPintor: React.FC = () => (
  <AbsoluteFill style={{ background: "#3B2F25" }}>
    {/* parede com papel de parede listrado e luz de galeria */}
    <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, #4A3A2C 0 38px, #433427 38px 76px)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 40% at 50% 30%, rgba(255,226,170,0.38), rgba(0,0,0,0) 70%), linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55))" }} />
    {/* moldura dourada */}
    <div style={{ position: "absolute", left: 150, top: 150, width: 780, height: 600, padding: 34, background: "linear-gradient(135deg, #8A6327, #E7C27A 30%, #8A6327 55%, #D9AE5F 80%, #6E4C1C)", boxShadow: "0 40px 80px rgba(0,0,0,0.65), inset 0 0 0 6px rgba(60,40,10,0.45)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", background: "#EDE3CB", boxShadow: "inset 0 0 40px rgba(60,40,15,0.45)" }}>
        <Gravura nome="Bergkristall_B01_montanha" cor="#4A3A26" estilo={{ position: "absolute", inset: 30 }} />
      </div>
    </div>
    {/* plaquinha de museu */}
    <div style={{ position: "absolute", left: 360, top: 800, width: 360, padding: "16px 20px", background: "#E9DFC7", boxShadow: "0 8px 20px rgba(0,0,0,0.5)", textAlign: "center" }}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 22, letterSpacing: "0.22em", textTransform: "uppercase", color: TINTA }}>Adalbert Stifter</div>
      <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 20, color: SEPIA }}>escritor e pintor · 1805–1868</div>
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 930 }}>
      <Rotulo cor={COR.douradoClaro}>Você sabia?</Rotulo>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 70, lineHeight: 1.04, color: "#F4EEDF", marginTop: 14 }}>
        O autor de Bergkristall também <i style={{ color: COR.dourado }}>pintava.</i>
      </div>
      <div style={{ fontFamily: TEXTO, fontSize: 32, color: "#DCCFB4", marginTop: 16 }}>Paisagens. As primeiras telas importantes são de 1839.</div>
    </div>
    <div style={{ position: "absolute", left: M, top: 92, fontFamily: TEXTO, fontStyle: "italic", fontSize: 22, color: "#CDBB98" }}>Na moldura: gravura da nossa edição de Bunte Steine</div>
    <Marca n={1} total={1} dica="" />
    <Grao />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 07 · linha do tempo em escala
export const LINHA_SLIDES = 8;
type Evento = { ano: number; titulo: string; texto: string; cor?: string; livro?: string; gravura?: string; cima?: boolean };
const EVENTOS: Evento[] = [
  { ano: 1845, titulo: "Der heilige Abend", texto: "Stifter publica a primeira versão de Bergkristall.", gravura: "Bergkristall_B10_arvore_natal", cima: false },
  { ano: 1846, titulo: "O Duplo", texto: "Dostoiévski, aos 24 anos.", livro: "01", cima: true },
  { ano: 1847, titulo: "Der arme Wohlthäter", texto: "A primeira versão de Kalkstein.", gravura: "Kalkstein_K03_paroco", cima: false },
  { ano: 1848, titulo: "Die Pechbrenner", texto: "A primeira versão de Granit.", gravura: "Granit_G07_fumaca", cima: true },
  { ano: 1849, titulo: "A prisão", texto: "Dostoiévski é preso em Petersburgo.", cor: CARMIM, cima: false },
  { ano: 1851, titulo: "Der Pförtner im Herrenhause", texto: "A primeira versão de Turmalin.", gravura: "Turmalin_T01_portao", cima: true },
  { ano: 1853, titulo: "Bunte Steine", texto: "As seis Pedras Coloridas, em dois volumes.", gravura: "Granit_G01_pedra", cima: false },
  { ano: 1872, titulo: "O lago Ládoga", texto: "Leskov viaja até Valaam.", cima: true },
  { ano: 1873, titulo: "O Peregrino Encantado", texto: "Publicado no jornal Russkii Mir.", livro: "02", cima: false },
];
export const LinhaDoTempo: React.FC = () => {
  const N = LINHA_SLIDES;
  const W = L * N;
    // cada marco fica inteiro dentro de um slide (dois por slide no máximo), na ordem dos anos
  const POS: Record<number, number> = { 1845: 1.27, 1846: 1.73, 1847: 2.27, 1848: 2.73, 1849: 3.5, 1851: 4.5, 1853: 5.5, 1872: 6.27, 1873: 6.73 };
  const xDe = (ano: number) => (POS[ano] ?? 1 + (ano - 1845) / 8) * L;
  const Y = 690;
  return (
    <AbsoluteFill style={{ background: "#EEE4CF" }}>
      <Papel semente={41} />
      <Slide i={0}>
        <div style={{ position: "absolute", left: M, right: 120, top: 150 }}>
          <Rotulo cor={SEPIA}>1845 → 1873</Rotulo>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 104, lineHeight: 1.0, color: TINTA, marginTop: 20 }}>
            Os nossos livros, <i style={{ color: "#7A4E1C" }}>na ordem em que nasceram.</i>
          </div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 38, color: "#4A3E2C", marginTop: 34 }}>Deslize pela linha: de 1845 a 1873.</div>
        </div>
      </Slide>
      <svg width={W} height={A} style={{ position: "absolute", inset: 0 }}>
        <line x1={L * 0.75} y1={Y} x2={L * 5.9} y2={Y} stroke={TINTA} strokeWidth={4} />
        <line x1={L * 6.1} y1={Y} x2={L * 7.3} y2={Y} stroke={TINTA} strokeWidth={4} />
        <text x={L * 6.0} y={Y + 14} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontSize={56} fill={SEPIA}>···</text>
        <text x={L * 6.0} y={Y + 60} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={24} fill={SEPIA}>19 anos depois</text>
      </svg>
      {EVENTOS.map((e) => {
        const x = xDe(e.ano);
        const cor = e.cor ?? TINTA;
        const livro = e.livro ? livroPorNumero(e.livro) : undefined;
        return (
          <React.Fragment key={e.ano}>
            <div style={{ position: "absolute", left: x - 16, top: Y - 16, width: 32, height: 32, borderRadius: "50%", background: e.cor ? e.cor : "#7A4E1C", border: "5px solid #EEE4CF", boxShadow: `0 0 0 2px ${cor}` }} />
            <div style={{ position: "absolute", left: x - 1, top: e.cima ? Y - 120 : Y + 16, width: 2, height: 104, background: cor, opacity: 0.6 }} />
            <div style={{ position: "absolute", left: x - 215, width: 430, top: e.cima ? 120 : Y + 130, textAlign: "center" }}>
              {e.cima ? null : <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 92, color: e.cor ?? "#7A4E1C", lineHeight: 1 }}>{e.ano}</div>}
              {e.gravura ? <Gravura nome={e.gravura} cor={SEPIA} estilo={{ width: 300, height: 190, margin: "8px auto" }} /> : null}
              {livro ? (
                <div style={{ height: 240, display: "flex", justifyContent: "center" }}>
                  <div style={{ transform: "scale(0.4)", transformOrigin: "50% 0" }}>
                    <Livro3D livro={livro} src={capaLocal(livro)} largura={300} inicio={-400} angulo={26} />
                  </div>
                </div>
              ) : null}
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, lineHeight: 1.05, color: cor }}>{e.titulo}</div>
              <div style={{ fontFamily: TEXTO, fontSize: 28, lineHeight: 1.3, color: "#3A3226", marginTop: 6 }}>{e.texto}</div>
              {e.cima ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 92, color: e.cor ?? "#7A4E1C", lineHeight: 1, marginTop: 6 }}>{e.ano}</div> : null}
            </div>
          </React.Fragment>
        );
      })}
      <Slide i={7}>
        <div style={{ position: "absolute", left: M, right: M, top: 330, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 84, lineHeight: 1.04, color: TINTA }}>28 anos, três autores, <i style={{ color: "#7A4E1C" }}>seis livros.</i></div>
        </div>
        <div style={{ position: "absolute", left: M, right: M, top: 1010, textAlign: "center" }}>
          <div style={{ fontFamily: TEXTO, fontSize: 34, color: "#3A3226", lineHeight: 1.4 }}>Comente o número do livro e receba o link da amostra grátis.</div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.22em", textTransform: "uppercase", color: SEPIA, marginTop: 14 }}>nº 01 a 06 no link da bio</div>
        </div>
      </Slide>
      {Array.from({ length: N }).map((_, k) => (
        <Marca key={k} n={k + 1} total={N} claro />
      ))}
      <Grao forca={0.08} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 08 · citação: a profecia
export const CitacaoPeregrino: React.FC = () => {
  const l = livroPorNumero("02");
  return (
    <AbsoluteFill style={{ background: "#0C1820" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 35%, #1F3A4A, #0A141A 75%)" }} />
      {/* a palavra repetida, como água ao fundo */}
      <div style={{ position: "absolute", left: -40, right: -40, top: 60, fontFamily: TITULO, fontStyle: "italic", fontSize: 64, lineHeight: 1.25, color: "rgba(191,211,218,0.07)", wordBreak: "break-all" }}>
        {Array.from({ length: 22 }).map(() => "perecer ").join("")}
      </div>
      <svg width={L} height={A} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 10 }).map((_, k) => {
          const y = 1010 + k * 22;
          let d = `M0,${y}`;
          for (let x = 0; x <= L; x += 10) d += ` L${x},${(y + Math.sin(x * (0.017 - k * 0.0006) + k) * (5 + k * 0.6)).toFixed(1)}`;
          return <path key={k} d={d} fill="none" stroke={COR.douradoClaro} strokeWidth={1.4} opacity={0.5 - k * 0.04} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: M, right: M, top: 260 }}>
        <Rotulo cor="#9FC0CC">O aviso que o morto trouxe em sonho</Rotulo>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 106, lineHeight: 1.0, color: "#F4EEDF", marginTop: 34 }}>
          “Você vai perecer muitas vezes e <i style={{ color: COR.dourado }}>nunca vai perecer.</i>”
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 32, color: "#BFD3DA", marginTop: 46, lineHeight: 1.4 }}>
          <i>O Peregrino Encantado</i>, de Nikolai Leskov
          <br />
          tradução de {l.tradutor}
        </div>
      </div>
      <div style={{ position: "absolute", left: M, top: 1170, fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.22em", textTransform: "uppercase", color: COR.dourado }}>Comente PEREGRINO · nº 02 na bio</div>
      <Marca n={1} total={1} dica="" />
      <Grao forca={0.1} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10 · Kalkstein: díptico
export const KalksteinDiptico: React.FC = () => (
  <AbsoluteFill style={{ background: "#EEE4CF" }}>
    <Papel semente={44} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 80, textAlign: "center" }}>
      <Rotulo cor={SEPIA}>Kalkstein · A Pedra Calcária · nº 04</Rotulo>
    </div>
    {[
      { g: "Kalkstein_K03_paroco", t: "Batina remendada.", x: 0 },
      { g: "Kalkstein_K09_lencois", t: "Linho fino.", x: 540 },
    ].map((p) => (
      <div key={p.g} style={{ position: "absolute", left: p.x, top: 160, width: 540, height: 760, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Gravura nome={p.g} cor={TINTA} estilo={{ width: 460, height: 560, marginTop: 20 }} />
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, color: TINTA, marginTop: 30 }}>{p.t}</div>
      </div>
    ))}
    <div style={{ position: "absolute", left: 539, top: 200, width: 2, height: 700, background: SEPIA, opacity: 0.5 }} />
    <div style={{ position: "absolute", left: M, right: M, top: 960, textAlign: "center" }}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 64, lineHeight: 1.06, color: TINTA }}>
        O homem mais pobre que ele já viu. <i style={{ color: CARMIM }}>Por que guarda linho fino?</i>
      </div>
      <div style={{ fontFamily: TEXTO, fontSize: 30, color: "#3A3226", marginTop: 18 }}>Adalbert Stifter · tradução direta do alemão · comente CALCÁRIA</div>
    </div>
    <Marca n={1} total={1} dica="" claro />
    <Grao forca={0.08} />
  </AbsoluteFill>
);

export const BLOCO2 = [
  { id: "sabia-stifter-pintor", slides: 1, componente: StifterPintor, largura: L, altura: A },
  { id: "linha-do-tempo-1845-1873", slides: LINHA_SLIDES, componente: LinhaDoTempo, largura: L, altura: A },
  { id: "citacao-peregrino", slides: 1, componente: CitacaoPeregrino, largura: L, altura: A },
  { id: "kalkstein-diptico", slides: 1, componente: KalksteinDiptico, largura: L, altura: A },
];
