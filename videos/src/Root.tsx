import React from "react";
import { Composition } from "remotion";
import { Vinheta } from "./Vinheta";
import { VINHETA_ANIMADA_DURACAO_S, VinhetaAnimada } from "./VinhetaAnimada";
import { ComecoDoLivro, metadataComeco } from "./formatos/ComecoDoLivro";
import { SeGostouLeia, planoSeGostou, pontePorId } from "./formatos/SeGostouLeia";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Reels / Stories (9:16) */}
      <Composition
        id="Vinheta"
        component={Vinheta}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Feed (4:5) */}
      <Composition
        id="VinhetaFeed"
        component={Vinheta}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1350}
      />
      {/* Vinheta animada (besouro articulado) — Reels / Stories (9:16) */}
      <Composition
        id="VinhetaAnimada"
        component={VinhetaAnimada}
        durationInFrames={VINHETA_ANIMADA_DURACAO_S * 30}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Vinheta animada — Feed (4:5) */}
      <Composition
        id="VinhetaAnimadaFeed"
        component={VinhetaAnimada}
        durationInFrames={VINHETA_ANIMADA_DURACAO_S * 30}
        fps={30}
        width={1080}
        height={1350}
      />
      {/* Formato 1 — Começo do livro (Reels 9:16) */}
      <Composition
        id="ComecoDoLivro"
        component={ComecoDoLivro}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ numero: "01" }}
        calculateMetadata={metadataComeco}
      />
      {/* Formato 5 — Se você gostou de X, leia Y (Reels 9:16) */}
      <Composition
        id="SeGostouLeia"
        component={SeGostouLeia}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ponte: "noites-brancas-o-duplo" }}
        calculateMetadata={({ props }) => ({ durationInFrames: planoSeGostou(pontePorId(props.ponte)).total })}
      />
    </>
  );
};
