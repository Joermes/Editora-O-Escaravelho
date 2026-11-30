import React from "react";
import { Composition, Still } from "remotion";
import { Vinheta } from "./Vinheta";
import { VINHETA_ANIMADA_DURACAO_S, VinhetaAnimada } from "./VinhetaAnimada";
import { ComecoDoLivro, metadataComeco } from "./formatos/ComecoDoLivro";
import { POSTS } from "./carrossel/posts";
import { CRISTAL_FILME_QUADROS, CristalFilme } from "./filmes/CristalFilme";
import { IDS_REELS, ReelCurto, planoReel, reelPorId } from "./formatos/ReelCurto";
import { A as ALTURA_CARROSSEL, CARROSSEIS, Carrossel, L as LARGURA_SLIDE, numeroDeSlides } from "./carrossel/Carrossel";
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
      {/* Carrosséis do Instagram (4:5): um painel por carrossel, fatiado por scripts/fatiar_carrossel.py */}
      {CARROSSEIS.map((c) => (
        <Still key={c.id} id={`Carrossel-${c.id}`} component={Carrossel} width={LARGURA_SLIDE * numeroDeSlides(c)} height={ALTURA_CARROSSEL} defaultProps={{ id: c.id }} />
      ))}
      {POSTS.map((p) => (
        <Still key={p.id} id={`Post-${p.id}`} component={p.componente} width={p.largura * p.slides} height={p.altura} />
      ))}
      {/* Filmes: mundo em profundidade, câmera contínua (src/filmes) */}
      <Composition id="Filme-cristal" component={CristalFilme} durationInFrames={CRISTAL_FILME_QUADROS} fps={30} width={1080} height={1920} />
      {/* Reels curtos de fato (src/reels.json) */}
      {IDS_REELS.map((id) => (
        <Composition key={id} id={`Reel-${id}`} component={ReelCurto} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={{ reel: id }} calculateMetadata={({ props }) => ({ durationInFrames: planoReel(reelPorId(props.reel)).total })} />
      ))}
    </>
  );
};
