import React from "react";
import { AbsoluteFill } from "remotion";
import { A, CARMIM, COR, Gravura, Grao, L, M, Marca, Papel, Rotulo, SEPIA, Slide, TEXTO, TINTA, TITULO } from "../base";
import { FichaPalavra, type Palavra } from "./Bloco5";

// Bloco 6. "Palavras que a gente não traduziu" (carrossel), Fadensommer
// (bastidores) e o quiz dos começos. Notas da edição e começos:
// docs/textos_traducao_stifter.md. Fadensommer: docs/fontes.md.

// ---------------------------------------------------------------- 30 · palavras que ficaram
const FICARAM = [
  { palavra: "Katzensilber", som: "literalmente, “prata de gato”", nota: "É o nome popular alemão empregado no texto para as lâminas brilhantes de mica.", livro: "Katzensilber · nº 07 · em breve", gravura: "Katzensilber_S05_menina_morena" },
  { palavra: "Bergmilch", som: "“leite de montanha”", nota: "É a denominação de uma formação mineral esbranquiçada. A expressão dá título ao conto, mas não ocorre no corpo da narrativa.", livro: "Bergmilch · nº 08 · em breve", gravura: "Bergmilch_M01_castelo_fosso" },
  { palavra: "Weihnacht", som: "a noite, não o dia", nota: "Designa a noite de Natal. O conto distingue essa noite do dia festivo que a segue.", livro: "Bergkristall · nº 06", gravura: "Bergkristall_B10_arvore_natal" },
  { palavra: "firn", som: "a neve que não derrete", nota: "É a neve antiga, compactada, que permanece na montanha e participa da formação do gelo glaciar.", livro: "Bergkristall · nº 06", gravura: "Bergkristall_B01_montanha" },
];
const N6 = FICARAM.length + 2;

export const PalavrasQueFicaram: React.FC = () => (
  <AbsoluteFill style={{ background: COR.verdeFundo }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 30% 70% at 8% 40%, ${COR.verdeMedio}, ${COR.verdeFundo} 70%)` }} />
    {/* um fio dourado atravessa todos os slides, de palavra em palavra */}
    <div style={{ position: "absolute", left: L * 0.5, width: L * (N6 - 1), top: 1108, height: 2, background: `linear-gradient(90deg, rgba(215,165,91,0), ${COR.dourado} 6%, ${COR.dourado} 94%, rgba(215,165,91,0))`, opacity: 0.55 }} />
    <Slide i={0}>
      <div style={{ position: "absolute", left: M, right: M, top: 210 }}>
        <Rotulo>Bastidores da tradução</Rotulo>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 132, lineHeight: 0.98, color: COR.papel, marginTop: 30 }}>
          Quatro palavras que a gente <i style={{ color: COR.dourado }}>não traduziu.</i>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 42, lineHeight: 1.35, color: "rgba(239,230,210,0.85)", marginTop: 44 }}>Em Bunte Steine, de Adalbert Stifter, algumas palavras ficaram em alemão. De propósito.</div>
      </div>
      <Marca n={1} total={N6} />
    </Slide>
    {FICARAM.map((f, k) => (
      <Slide key={f.palavra} i={k + 1}>
        <div style={{ position: "absolute", right: M, top: 84, fontFamily: TITULO, fontWeight: 700, fontSize: 300, lineHeight: 0.8, color: "rgba(215,165,91,0.13)" }}>{k + 1}</div>
        <Gravura nome={f.gravura} cor="rgba(215,165,91,0.5)" estilo={{ position: "absolute", left: 300, top: 120, width: 480, height: 400 }} />
        <div style={{ position: "absolute", left: M, right: M, top: 560 }}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 34, color: "rgba(239,230,210,0.75)" }}>{f.som}</div>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontStyle: "italic", fontSize: f.palavra.length > 9 ? 138 : 176, lineHeight: 1.05, color: COR.dourado }}>{f.palavra}</div>
          <div style={{ fontFamily: TEXTO, fontSize: 42, lineHeight: 1.36, color: COR.papel, marginTop: 26 }}>{f.nota}</div>
        </div>
        <div style={{ position: "absolute", left: M, top: 1130, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(215,165,91,0.9)" }}>Nota da edição · {f.livro}</div>
        <Marca n={k + 2} total={N6} />
      </Slide>
    ))}
    <Slide i={N6 - 1}>
      <div style={{ position: "absolute", left: M, right: M, top: 250 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 104, lineHeight: 1.02, color: COR.papel }}>
          Traduzir também é saber <i style={{ color: COR.dourado }}>o que deixar como está.</i>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 40, lineHeight: 1.4, color: "rgba(239,230,210,0.85)", marginTop: 40 }}>As notas da edição explicam cada termo no ponto em que ele aparece. Tradução direta do alemão, de Teodoro Schmidt.</div>
        <div style={{ marginTop: 70, display: "inline-block", padding: "18px 34px", border: `3px solid ${COR.dourado}`, fontFamily: TITULO, fontWeight: 700, fontSize: 50, letterSpacing: "0.08em", color: COR.dourado }}>Comente CRISTAL</div>
        <div style={{ fontFamily: TEXTO, fontSize: 36, color: COR.papel, marginTop: 26 }}>e receba o link da amostra grátis. Ou nº 06 no link da bio.</div>
      </div>
      <Marca n={N6} total={N6} />
    </Slide>
    <Grao forca={0.1} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 31 · Fadensommer
const FADENSOMMER: Palavra = {
  alemao: "Fadensommer",
  destaque: "Faden",
  sentidos: ["Faden, “fio” + Sommer, “verão”", "palavra austríaca antiga para os dias quentes do outono, quando os fios de teia voam no ar"],
  escolha: "veranico dos fios",
  nota: "O português tem o veranico, mas sem os fios. A tradução guarda as duas metades da palavra de Stifter.",
  rotuloNota: "A escolha",
  gravura: "Granit_G06_pinheiro_triplo",
  livro: "Bunte Steine",
  rodape: "Bunte Steine · amostra grátis no link da bio",
};
export const BastidorFadensommer: React.FC = () => <FichaPalavra p={FADENSOMMER} />;

// ---------------------------------------------------------------- 33 · quiz dos começos
const COMECOS = [
  { letra: "A", texto: "Conto aqui uma história que uma vez nos contou um amigo, na qual nada de extraordinário acontece, e que mesmo assim eu não consegui esquecer.", giro: -1.6 },
  { letra: "B", texto: "Diante da casa onde nasci, a casa paterna, bem junto à porta de entrada, há uma pedra grande e octogonal.", giro: 1.2 },
  { letra: "C", texto: "Nossa Igreja celebra diversas festas que tocam o coração.", giro: -0.8 },
];

export const QuizComecos: React.FC = () => (
  <AbsoluteFill>
    <Papel semente={93} tom="#E9DDC4" />
    <div style={{ position: "absolute", left: M, right: M, top: 70 }}>
      <Rotulo cor={SEPIA}>Quiz · três começos de Stifter</Rotulo>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 92, lineHeight: 1, color: TINTA, marginTop: 14 }}>
        Qual livro <i style={{ color: "#7A4E1C" }}>começa assim?</i>
      </div>
    </div>
    {COMECOS.map((c, k) => (
      <div key={c.letra} style={{ position: "absolute", left: k % 2 ? 110 : 64, right: k % 2 ? 64 : 110, top: 290 + k * 252, minHeight: 214, background: "linear-gradient(175deg, #FBF6E7, #F1E7CF)", boxShadow: "0 16px 34px rgba(60,40,10,0.28)", transform: `rotate(${c.giro}deg)`, padding: "26px 36px 26px 150px" }}>
        <div style={{ position: "absolute", left: 30, top: 14, fontFamily: TITULO, fontWeight: 700, fontStyle: "italic", fontSize: 150, lineHeight: 1, color: CARMIM }}>{c.letra}</div>
        <div style={{ fontFamily: TEXTO, fontSize: c.texto.length > 120 ? 33 : c.texto.length > 80 ? 37 : 44, lineHeight: 1.3, color: "#2B261E" }}>“{c.texto}”</div>
      </div>
    ))}
    <div style={{ position: "absolute", left: M, right: M, top: 1068, display: "flex", justifyContent: "space-between" }}>
      {["Bergkristall", "Granit", "Kalkstein"].map((t, k) => (
        <div key={t} style={{ width: 286, textAlign: "center", padding: "14px 0 18px", border: `3px solid ${TINTA}`, borderRadius: 6 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 22, letterSpacing: "0.24em", color: SEPIA }}>{k + 1}</div>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontStyle: "italic", fontSize: 46, lineHeight: 1, color: TINTA }}>{t}</div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 1206, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.18em", textTransform: "uppercase", color: CARMIM }}>Comente a sua combinação · A? B? C?</div>
    <Marca n={1} total={1} dica="" claro />
    <Grao forca={0.08} />
  </AbsoluteFill>
);

export const BLOCO6 = [
  { id: "palavras-que-ficaram", slides: N6, componente: PalavrasQueFicaram, largura: L, altura: A },
  { id: "bastidor-fadensommer", slides: 1, componente: BastidorFadensommer, largura: L, altura: A },
  { id: "quiz-comecos", slides: 1, componente: QuizComecos, largura: L, altura: A },
];
