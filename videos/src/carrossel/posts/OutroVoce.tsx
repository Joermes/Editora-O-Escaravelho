import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Livro3D } from "../../doc/Livro3D";
import { capaLocal, livroPorNumero } from "../../doc/tema";
import { A, CARMIM, COR, Carimbo, Ficha, Grao, L, M, Marca, Papel, Rico, Rotulo, Slide, TEXTO, TINTA, TITULO, fonteMaquina } from "../base";

// O Duplo · "Outro você". Direção: frio, simétrico, inquietante.
// Gancho: um rosto que é metade o original e metade o espelho dele (simetria
// perfeita incomoda). Depois a parede de fichas idênticas atravessa dois
// slides, o documento carimbado, a checklist em tinta vermelha, "terror"
// riscado, o livro refletido no chão e o requerimento carimbado como chamada.

export const OUTRO_VOCE_SLIDES = 8;
const livro = livroPorNumero("01");
const ESC = "#020906";
const FRIO = "#0B1D19";

/** Rosto simétrico: a metade esquerda do retrato espelhada para a direita. */
const RostoDuplo: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const src = staticFile("autores/dostoievski.jpg");
  const metade = (lado: "e" | "d"): React.CSSProperties => ({
    position: "absolute",
    top: 0,
    left: lado === "e" ? 0 : w / 2,
    width: w / 2,
    height: h,
    overflow: "hidden",
  });
  // o rosto está centrado em ~52% da largura da imagem; deslocamos para o eixo cair no meio
  const img = (espelho: boolean): React.CSSProperties => ({
    position: "absolute",
    top: 0,
    left: espelho ? -w / 2 : 0,
    width: w * 1.0,
    height: h,
    objectFit: "cover",
    objectPosition: "54% 22%",
    transform: espelho ? "scaleX(-1)" : undefined,
    transformOrigin: espelho ? `${w / 2}px 50%` : undefined,
  });
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={metade("e")}>
        <Img src={src} style={{ ...img(false), filter: "grayscale(1) contrast(1.25) brightness(1.05) sepia(0.45)" }} />
      </div>
      <div style={metade("d")}>
        <Img src={src} style={{ ...img(true), filter: "grayscale(1) contrast(1.35) brightness(0.85) hue-rotate(150deg) saturate(0.4)" }} />
        <AbsoluteFill style={{ background: "rgba(20,70,70,0.35)", mixBlendMode: "color" }} />
      </div>
      {/* costura de luz no eixo */}
      <div style={{ position: "absolute", left: w / 2 - 2, top: 0, width: 4, height: h, background: `linear-gradient(${COR.douradoClaro}00, ${COR.douradoClaro}, ${COR.douradoClaro}00)`, boxShadow: `0 0 26px 6px rgba(241,215,166,0.55)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 40%, rgba(0,0,0,0) 45%, ${ESC} 100%)` }} />
    </div>
  );
};

export const OutroVoce: React.FC = () => {
  const N = OUTRO_VOCE_SLIDES;
  return (
    <AbsoluteFill style={{ background: ESC, fontVariantNumeric: "lining-nums" }}>
      {/* 1 · gancho */}
      <Slide i={0} fundo={ESC}>
        <div style={{ position: "absolute", left: 90, top: 70 }}>
          <RostoDuplo w={900} h={860} />
        </div>
        <div style={{ position: "absolute", left: M, top: 70, display: "flex", justifyContent: "space-between", width: L - 2 * M }}>
          <Rotulo cor={COR.douradoClaro}>Original</Rotulo>
          <Rotulo cor="#7FB3AA">Cópia</Rotulo>
        </div>
        <div style={{ position: "absolute", left: M, right: M, top: 880, fontFamily: TITULO, fontWeight: 600, fontSize: 86, lineHeight: 1.02, color: COR.papel, textWrap: "balance" }}>
          E se amanhã chegasse ao seu trabalho <Rico t="*outro você?*" />
        </div>
        <div style={{ position: "absolute", left: M, top: 1138, fontFamily: TEXTO, fontStyle: "italic", fontSize: 32, color: "#9FC3BC" }}>Dostoiévski escreveu isso em 1846.</div>
      </Slide>

      {/* 2–3 · a parede de fichas idênticas, atravessando dois slides */}
      <Slide i={1} largura={2} fundo={FRIO}>
        <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 26, padding: "40px 30px", transform: "rotate(-4deg) scale(1.15)", transformOrigin: "50% 50%" }}>
          {Array.from({ length: 64 }).map((_, k) => {
            const ouro = k === 45;
            return (
              <div key={k} style={{ position: "relative", height: 150, outline: ouro ? `4px solid ${COR.dourado}` : undefined, boxShadow: ouro ? "0 0 50px rgba(215,165,91,0.8)" : undefined, opacity: ouro ? 1 : 0.55 }}>
                <Ficha escala={0.31} rotulo={`Nº ${k + 1}`} estilo={{ position: "absolute", left: 0, top: 0, boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }} />
              </div>
            );
          })}
        </div>
        <AbsoluteFill style={{ background: `linear-gradient(90deg, ${FRIO}F2 0%, ${FRIO}C0 30%, ${FRIO}30 50%, ${FRIO}C0 70%, ${FRIO}F2 100%)` }} />
        <div style={{ position: "absolute", left: M, top: 300, width: L - 2 * M }}>
          {["O mesmo rosto.", "O mesmo nome.", "A mesma mesa."].map((t, k) => (
            <div key={k} style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 88 + k * 14, lineHeight: 1.12, color: k === 2 ? COR.dourado : COR.papel }}>
              {t}
            </div>
          ))}
          <div style={{ marginTop: 50, fontFamily: TEXTO, fontSize: 38, color: "#9FC3BC", maxWidth: 760 }}>Um colega novo, idêntico em tudo.</div>
        </div>
        <div style={{ position: "absolute", left: L + M, top: 760, width: L - 2 * M, textAlign: "right" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 96, lineHeight: 1.02, color: COR.papel }}>
            E ninguém acha isso <Rico t="*estranho.*" />
          </div>
        </div>
      </Slide>

      {/* 4 · o documento */}
      <Slide i={3}>
        <Papel semente={4} />
        <div style={{ position: "absolute", left: M, top: 92 }}>
          <Rotulo cor={TINTA}>Petersburgo, 1846</Rotulo>
        </div>
        <div style={{ position: "absolute", left: 40, top: 230, transform: "rotate(-3deg)" }}>
          <Ficha escala={1.3} />
        </div>
        <Carimbo texto="Idêntico" tamanho={130} estilo={{ position: "absolute", left: 250, top: 560, transform: "rotate(-11deg)" }} />
        <div style={{ position: "absolute", left: M, right: M, top: 880, fontFamily: TITULO, fontWeight: 600, fontSize: 70, lineHeight: 1.06, color: TINTA }}>
          Ele se chama Golyádkin. É conselheiro titular. <span style={{ color: CARMIM, fontStyle: "italic" }}>E agora são dois.</span>
        </div>
      </Slide>

      {/* 5 · checklist */}
      <Slide i={4} fundo={ESC}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 30% 20%, #10332A, ${ESC} 70%)` }} />
        <div style={{ position: "absolute", left: M, right: M, top: 150 }}>
          <Rotulo>Este livro é para você se</Rotulo>
          <div style={{ marginTop: 70, display: "flex", flexDirection: "column", gap: 64 }}>
            {["já se sentiu substituível no trabalho", "já passou vergonha na frente dos colegas", "já se perguntou se alguém notaria a sua falta"].map((t, k) => (
              <div key={k} style={{ display: "flex", gap: 34, alignItems: "flex-start" }}>
                <div style={{ position: "relative", flex: "0 0 74px", height: 74, border: `3px solid ${COR.papel}` }}>
                  <svg viewBox="0 0 80 80" width={110} height={110} style={{ position: "absolute", left: -8, top: -30 }}>
                    <path d={["M10,44 L32,66 L76,8", "M8,40 L30,68 L78,12", "M12,46 L33,64 L74,6"][k]} fill="none" stroke={CARMIM} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, lineHeight: 1.08, color: COR.papel }}>{t}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 90, fontFamily: TEXTO, fontStyle: "italic", fontSize: 40, color: COR.dourado }}>Golyádkin também. Em 1846.</div>
        </div>
      </Slide>

      {/* 6 · não é terror */}
      <Slide i={5}>
        <Papel semente={6} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 270, textAlign: "center" }}>
          <div style={{ position: "relative", display: "inline-block", fontFamily: TITULO, fontWeight: 700, fontSize: 170, letterSpacing: "0.06em", color: "rgba(30,27,21,0.32)" }}>
            TERROR
            <svg viewBox="0 0 600 120" preserveAspectRatio="none" style={{ position: "absolute", left: -20, top: 40, width: "110%", height: 120 }}>
              <path d="M10,70 C150,40 300,90 590,48" stroke={CARMIM} strokeWidth={14} fill="none" strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ fontFamily: fonteMaquina, fontWeight: 700, fontSize: 104, color: TINTA, marginTop: 20, letterSpacing: "0.02em" }}>escritório.</div>
        </div>
        <div style={{ position: "absolute", left: M + 20, right: M + 20, top: 780, textAlign: "center", fontFamily: TEXTO, fontSize: 42, lineHeight: 1.45, color: "#3A3226" }}>
          Nada de fantasmas. Requerimentos, cartas protocolares e humilhação diante dos colegas. O pesadelo de ser <i style={{ color: CARMIM }}>substituído por si mesmo.</i>
        </div>
      </Slide>

      {/* 7 · o livro refletido */}
      <Slide i={6} fundo={ESC}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 50% 38%, #164A39, ${ESC} 72%)` }} />
        <AbsoluteFill style={{ background: "linear-gradient(172deg, rgba(241,215,166,0) 35%, rgba(241,215,166,0.14) 46%, rgba(241,215,166,0) 58%)", mixBlendMode: "screen" }} />
        <div style={{ position: "absolute", left: 330, top: 90 }}>
          <Livro3D livro={livro} src={capaLocal(livro)} largura={420} inicio={-400} angulo={30} />
        </div>
        {/* reflexo no chão escuro: o duplo do livro */}
        <div style={{ position: "absolute", left: 330, top: 90 + 630 * 2 - 40, transform: "scaleY(-1)", transformOrigin: "50% 0", opacity: 0.28, filter: "blur(2px)", WebkitMaskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0) 40%)", maskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,0) 40%)" }}>
          <Livro3D livro={livro} src={capaLocal(livro)} largura={420} inicio={-400} angulo={30} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1040, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado }}>Nova tradução direta do russo</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 32, color: "#BFD3CC", marginTop: 12 }}>de Otávio Serra · com nota do tradutor</div>
        </div>
      </Slide>

      {/* 8 · requerimento */}
      <Slide i={7}>
        <Papel semente={9} />
        <div style={{ position: "absolute", left: 64, right: 64, top: 100, height: 1030, padding: "50px 56px", background: "linear-gradient(175deg, #FBF6E8, #EFE5CC)", boxShadow: "0 30px 70px rgba(60,40,15,0.35)", transform: "rotate(1.2deg)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `3px solid ${TINTA}`, paddingBottom: 14 }}>
            <Rotulo cor={TINTA}>Requerimento</Rotulo>
            <Rotulo cor={TINTA}>nº 01</Rotulo>
          </div>
          <div style={{ fontFamily: TEXTO, fontSize: 38, color: "#3A3226", marginTop: 40, lineHeight: 1.4 }}>O abaixo assinado solicita um exemplar de <i>O Duplo</i>. Para isso, escreve nos comentários a palavra:</div>
          <div style={{ fontFamily: fonteMaquina, fontWeight: 700, fontSize: 168, color: TINTA, marginTop: 24, borderBottom: "2px dotted rgba(30,27,21,0.5)", letterSpacing: "0.04em", lineHeight: 1.15 }}>DUPLO</div>
          <div style={{ fontFamily: TEXTO, fontSize: 38, color: "#3A3226", marginTop: 30 }}>e recebe o link no direct.</div>
          {/* duas assinaturas idênticas */}
          <div style={{ position: "absolute", left: 56, right: 56, bottom: 60, display: "flex", gap: 40 }}>
            {[0, 1].map((k) => (
              <div key={k} style={{ flex: 1 }}>
                <svg viewBox="0 0 400 110" width="100%" height={110}>
                  <path d="M12,74 C30,20 52,96 74,58 C88,34 96,88 118,64 C134,46 138,90 162,60 C188,26 196,94 222,58 C244,30 256,82 286,52 C306,34 330,66 388,30" fill="none" stroke="#1c2b4a" strokeWidth={4.5} strokeLinecap="round" />
                </svg>
                <div style={{ borderTop: `2px solid ${TINTA}`, paddingTop: 8, fontFamily: TITULO, fontWeight: 600, fontSize: 19, letterSpacing: "0.24em", textTransform: "uppercase", color: "rgba(30,27,21,0.65)" }}>{k ? "assinatura (o outro)" : "assinatura"}</div>
              </div>
            ))}
          </div>
          <Carimbo texto="Deferido" tamanho={104} estilo={{ position: "absolute", right: 120, bottom: 150, transform: "rotate(-12deg)" }} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 28, letterSpacing: "0.24em", textTransform: "uppercase", color: TINTA }}>ou nº 01 no link da bio</div>
      </Slide>

      {/* marca em cada slide */}
      {Array.from({ length: N }).map((_, k) => (
        <Marca key={k} n={k + 1} total={N} claro={[3, 5, 7].includes(k)} dica={k === 7 ? "" : undefined} />
      ))}
      <Grao />
    </AbsoluteFill>
  );
};

export const OUTRO_VOCE = { id: "duplo-outro-voce", slides: OUTRO_VOCE_SLIDES, componente: OutroVoce, largura: L, altura: A };
