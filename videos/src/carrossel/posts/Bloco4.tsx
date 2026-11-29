import React from "react";
import { AbsoluteFill } from "remotion";
import { Livro3D } from "../../doc/Livro3D";
import { capaLocal, livroPorNumero } from "../../doc/tema";
import { A, CARMIM, COR, Gravura, Grao, L, M, Marca, Papel, Rotulo, SEPIA, TEXTO, TINTA, TITULO, fonteMaquina } from "../base";

// Bloco 4, extras: o dossiê do Senhor Rentista (Turmalin) e o retrato falado
// do gigante do barco (O Peregrino Encantado). Texto: sinopses do catálogo.

// ---------------------------------------------------------------- Turmalin: dossiê
export const TurmalinDossie: React.FC = () => (
  <AbsoluteFill style={{ background: "#14110E" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 40%, #2A231C, #0E0C0A 80%)" }} />
    {/* pasta de arquivo */}
    <div style={{ position: "absolute", left: 70, top: 120, width: 940, height: 900, background: "#C9B58E", borderRadius: "6px 30px 6px 6px", boxShadow: "0 40px 90px rgba(0,0,0,0.7)", transform: "rotate(-1.5deg)" }}>
      <div style={{ position: "absolute", left: 0, top: -50, width: 330, height: 60, background: "#C9B58E", borderRadius: "14px 14px 0 0" }} />
      <div style={{ position: "absolute", left: 30, top: -40, fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.26em", color: "#5A4730" }}>VIENA · Nº 05</div>
      {/* folha com fotos presas */}
      <div style={{ position: "absolute", left: 40, top: 40, right: 40, bottom: 40, background: "linear-gradient(175deg, #F6EFDD, #E6D9BC)", padding: "40px 46px" }}>
        <div style={{ fontFamily: fonteMaquina, fontWeight: 700, fontSize: 30, color: TINTA, borderBottom: `2px solid ${TINTA}`, paddingBottom: 10 }}>OBJETO: o “Senhor Rentista”</div>
        <div style={{ display: "flex", gap: 30, marginTop: 30 }}>
          <div style={{ width: 360, height: 420, background: "#EDE3CB", boxShadow: "0 10px 26px rgba(0,0,0,0.35)", transform: "rotate(-3deg)", position: "relative" }}>
            <Gravura nome="Turmalin_T02_retratos_escada" cor={TINTA} estilo={{ position: "absolute", inset: 22 }} />
            <div style={{ position: "absolute", left: 130, top: -18, width: 100, height: 34, background: "rgba(214,198,160,0.85)", transform: "rotate(4deg)" }} />
          </div>
          <div style={{ flex: 1, fontFamily: fonteMaquina, fontSize: 25, lineHeight: 1.65, color: "#2B261E" }}>
            — toca piano
            <br />— pinta a óleo
            <br />— vive num quarto coberto de retratos de homens célebres
            <br />— o prédio inteiro o chama de “Senhor Rentista”
          </div>
        </div>
        <div style={{ fontFamily: fonteMaquina, fontWeight: 700, fontSize: 28, color: CARMIM, marginTop: 34 }}>NOTA: um ator famoso começou a frequentar a casa.</div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 560, top: 820, padding: "6px 30px", border: `7px double ${CARMIM}`, borderRadius: 10, color: CARMIM, fontFamily: TITULO, fontWeight: 700, fontSize: 70, letterSpacing: "0.1em", transform: "rotate(-10deg)", mixBlendMode: "multiply", opacity: 0.9 }}>MUITO ESCURO</div>
    <div style={{ position: "absolute", left: M, right: M, top: 1080 }}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 52, lineHeight: 1.08, color: "#F2ECDD" }}>
        Turmalin, de Adalbert Stifter. <i style={{ color: COR.dourado }}>O que aconteceu naquela casa?</i>
      </div>
    </div>
    <Marca n={1} total={1} dica="" />
    <Grao forca={0.12} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- Peregrino: retrato falado
export const PeregrinoRetratoFalado: React.FC = () => (
  <AbsoluteFill>
    <Papel semente={61} tom="#EADDC2" />
    <div style={{ position: "absolute", left: M, top: 90 }}>
      <Rotulo cor={SEPIA}>Retrato falado · Lago Ládoga</Rotulo>
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 170, fontFamily: TITULO, fontWeight: 600, fontSize: 104, lineHeight: 1.0, color: TINTA }}>
      Hábito de monge
      <div style={{ color: CARMIM, fontSize: 90, margin: "6px 0" }}>+</div>
      bigode de hussardo
      <div style={{ color: CARMIM, fontSize: 90, margin: "6px 0" }}>=</div>
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 760, display: "flex", gap: 40, alignItems: "flex-start" }}>
      <div style={{ flex: "0 0 300px", height: 400, marginTop: -70 }}>
        <Livro3D livro={livroPorNumero("02")} src={capaLocal(livroPorNumero("02"))} largura={270} inicio={-400} angulo={28} />
      </div>
      <div>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 66, lineHeight: 1.0, color: TINTA }}>Iván Severiánitch.</div>
        <div style={{ fontFamily: TEXTO, fontSize: 32, lineHeight: 1.4, color: "#3A3226", marginTop: 18 }}>Nasceu servo. Aos onze anos, matou um monge sem querer. Diz que a vida dele daria uma história. Daria mesmo.</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 26, color: SEPIA, marginTop: 16 }}>O Peregrino Encantado · Nikolai Leskov, 1873</div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 470, top: 1130, fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.22em", textTransform: "uppercase", color: CARMIM }}>Comente PEREGRINO · nº 02 na bio</div>
    <Marca n={1} total={1} dica="" claro />
    <Grao forca={0.08} />
  </AbsoluteFill>
);

export const BLOCO4 = [
  { id: "turmalin-dossie", slides: 1, componente: TurmalinDossie, largura: L, altura: A },
  { id: "peregrino-retrato-falado", slides: 1, componente: PeregrinoRetratoFalado, largura: L, altura: A },
];
