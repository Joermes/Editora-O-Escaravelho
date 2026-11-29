import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  getStaticFiles,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { VinhetaAnimada } from "../VinhetaAnimada";
import { Feixes, Poeira } from "./efeitos";
import { Livro3D } from "./Livro3D";
import { COR, TEXTO, clamp, slugAutor, type Livro } from "./tema";
import { Rotulo, TituloFenda } from "./tipografia";

// Peças reaproveitadas pelos formatos: vinheta curta de fecho, retrato do
// autor (ou o espaço reservado para ele), chamada final com o número do livro.

// ---------------------------------------------------------------- vinheta curta
/** Trecho final da VinhetaAnimada a partir de 4,0 s: besouro já assentado, raminho brotando e tipos caindo. */
export const VINHETA_CURTA_INICIO_S = 4.0;
export const VINHETA_CURTA_S = 2.4;

export const VinhetaCurta: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Sequence from={-Math.round(VINHETA_CURTA_INICIO_S * fps)} layout="none">
        <VinhetaAnimada />
      </Sequence>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- retrato
export const temRetrato = (autor: string) => {
  const alvo = `autores/${slugAutor(autor)}.jpg`;
  return getStaticFiles().some((f) => f.name === alvo);
};

/**
 * Retrato em moldura oval com Ken Burns e duotom verde/dourado.
 * Sem arquivo em public/autores/, desenha o espaço reservado com o nome esperado.
 */
export const Retrato: React.FC<{ autor: string; legenda?: string; largura?: number }> = ({ autor, legenda, largura = 560 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const altura = largura * 1.28;
  const existe = temRetrato(autor);
  const u = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
  const entra = interpolate(frame, [0, 26], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: entra, transform: `translateY(${(1 - entra) * 40}px)` }}>
      <div style={{ position: "relative", width: largura, height: altura }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            overflow: "hidden",
            background: COR.verdeFundo,
            boxShadow: "0 30px 80px rgba(0,0,0,0.6), inset 0 0 60px rgba(0,0,0,0.8)",
          }}
        >
          {existe ? (
            <>
              <Img
                src={staticFile(`autores/${slugAutor(autor)}.jpg`)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${1.08 + u * 0.12}) translate(${-u * 2}%, ${-u * 3}%)`,
                  filter: "grayscale(1) contrast(1.15) brightness(0.95)",
                }}
              />
              {/* duotom: sombras verdes, luzes douradas */}
              <AbsoluteFill style={{ background: COR.verde, mixBlendMode: "lighten" }} />
              <AbsoluteFill style={{ background: COR.dourado, mixBlendMode: "multiply" }} />
            </>
          ) : (
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                background: `repeating-linear-gradient(135deg, rgba(215,165,91,0.07) 0 2px, rgba(0,0,0,0) 2px 14px), ${COR.verdeFundo}`,
              }}
            >
              <div style={{ fontFamily: TEXTO, fontStyle: "italic", color: COR.dourado, fontSize: 30, textAlign: "center", opacity: 0.8, lineHeight: 1.4 }}>
                retrato
                <br />
                <span style={{ fontFamily: TEXTO, fontSize: 24, opacity: 0.8 }}>public/autores/{slugAutor(autor)}.jpg</span>
              </div>
            </AbsoluteFill>
          )}
        </div>
        {/* moldura dupla com fio dourado */}
        <svg viewBox={`0 0 ${largura} ${altura}`} style={{ position: "absolute", inset: -18, width: largura + 36, height: altura + 36, overflow: "visible" }}>
          <ellipse cx={largura / 2 + 18} cy={altura / 2 + 18} rx={largura / 2 + 8} ry={altura / 2 + 8} fill="none" stroke={COR.dourado} strokeWidth={3}
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={interpolate(frame, [4, 40], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) })} />
          <ellipse cx={largura / 2 + 18} cy={altura / 2 + 18} rx={largura / 2 + 18} ry={altura / 2 + 18} fill="none" stroke={COR.dourado} strokeWidth={1} opacity={0.6}
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={interpolate(frame, [10, 48], [-1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) })} />
        </svg>
      </div>
      {legenda ? (
        <div style={{ marginTop: 44, fontFamily: TEXTO, fontStyle: "italic", fontSize: 34, color: COR.douradoClaro, opacity: interpolate(frame, [20, 40], [0, 1], clamp) }}>
          {legenda}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- chamada final
/** Fundo verde profundo com luz, poeira e o número do livro grande. */
export const Chamada: React.FC<{
  numero: string;
  linha1: string;
  linha2?: string;
  livro?: Livro;
  capa?: string;
}> = ({ numero, linha1, linha2, livro, capa }) => {
  const frame = useCurrentFrame();
  const n = interpolate(frame, [18, 60], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, ${COR.verdeMedio}, ${COR.verdeFundo} 75%)` }}>
      <Feixes forca={0.22} angulo={14} x={60} />
      <Poeira n={50} semente="chamada" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
        {livro ? <Livro3D livro={livro} src={capa} largura={400} /> : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 250 }}>
        <Rotulo texto={linha1} inicio={10} tamanho={34} />
        <div style={{ height: 40 }} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 26, opacity: n, transform: `scale(${0.9 + 0.1 * n})` }}>
          <TituloFenda texto={`nº ${numero}`} inicio={20} tamanho={190} cor={COR.papel} passo={4} />
        </div>
        {linha2 ? (
          <div
            style={{
              marginTop: 10,
              fontFamily: TEXTO, fontStyle: "italic",
              fontSize: 42,
              color: COR.douradoClaro,
              opacity: interpolate(frame, [44, 64], [0, 1], clamp),
              transform: `translateY(${interpolate(frame, [44, 64], [20, 0], clamp)}px)`,
            }}
          >
            {linha2}
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
