import React from "react";
import { Composition, Still } from "remotion";
import { ListasComposicoes } from "./listas/Lista";
import { StoriesStills } from "./stories/Stories";
import { Vinheta } from "./Vinheta";
import { VINHETA_ANIMADA_DURACAO_S, VinhetaAnimada } from "./VinhetaAnimada";
import { ComecoDoLivro, metadataComeco } from "./formatos/ComecoDoLivro";
import { POSTS } from "./carrossel/posts";
import { ComecoVivo, IDS_COMECO_VIVO, quadrosComecoVivo } from "./filmes/ComecoVivo";
import { DUPLO_VIVO_QUADROS, DuploVivo } from "./filmes/DuploVivo";
import { FolheiaGancho, IDS_FOLHEIA_GANCHO, quadrosFolheiaGancho } from "./filmes/FolheiaGancho";
import { FOLHEIA_QUADROS, FolheiaVivo } from "./filmes/FolheiaVivo";
import { MAR_VIVO_QUADROS, MarVivo } from "./filmes/MarVivo";
import { LIVRO_VIVO_QUADROS, LivroVivo } from "./filmes/LivroVivo";
import { IDS_REELS, ReelCurto, planoReel, reelPorId } from "./formatos/ReelCurto";
import { A as ALTURA_CARROSSEL, CARROSSEIS, Carrossel, L as LARGURA_SLIDE, numeroDeSlides } from "./carrossel/Carrossel";
import { SeGostouLeia, planoSeGostou, pontePorId } from "./formatos/SeGostouLeia";
import { Documentario, IDS_DOCS, docPorId, planoDoc } from "./documentario/Documentario";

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
      {/* Reels "lista e segredo": texto e música, sem narração (src/listas) */}
      <ListasComposicoes />
      {/* Stories e capas de destaque (PNG 1080×1920): scripts/gerar_stories.py */}
      <StoriesStills />
      {/* Filmes em 3D (src/filmes): o livro pop-up. Renderizar com --gl=swangle */}
      <Composition id="Filme-cristal" component={LivroVivo} durationInFrames={LIVRO_VIVO_QUADROS} fps={30} width={1080} height={1920} />
      {IDS_FOLHEIA_GANCHO.map((id) => (
        <Composition key={id} id={`Filme-${id}`} component={FolheiaGancho} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{ reel: id }} calculateMetadata={({ props }) => ({ durationInFrames: quadrosFolheiaGancho(props.reel) })} />
      ))}
      <Composition id="Filme-bergkristall-73" component={FolheiaVivo} durationInFrames={FOLHEIA_QUADROS} fps={30} width={1080} height={1920} />
      <Composition id="Filme-odisseia-peregrino" component={MarVivo} durationInFrames={MAR_VIVO_QUADROS} fps={30} width={1080} height={1920} />
      <Composition id="Filme-medico-duplo" component={DuploVivo} durationInFrames={DUPLO_VIVO_QUADROS} fps={30} width={1080} height={1920} />
      {IDS_COMECO_VIVO.map((id) => (
        <Composition key={id} id={`Filme-${id}`} component={ComecoVivo} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={{ reel: id }} calculateMetadata={({ props }) => ({ durationInFrames: quadrosComecoVivo(props.reel) })} />
      ))}
      {/* Reels curtos de fato (src/reels.json) */}
      {IDS_REELS.map((id) => (
        <Composition key={id} id={`Reel-${id}`} component={ReelCurto} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={{ reel: id }} calculateMetadata={({ props }) => ({ durationInFrames: planoReel(reelPorId(props.reel)).total })} />
      ))}
      {/* Documentários (src/documentarios.json) */}
      {IDS_DOCS.map((id) => (
        <Composition key={id} id={`Doc-${id}`} component={Documentario} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={{ doc: id }} calculateMetadata={({ props }) => ({ durationInFrames: planoDoc(docPorId(props.doc), props.abertura).total })} />
      ))}
      {/* cada abertura do documentário em composição própria (a recomendada também é a Doc-<id>) */}
      {IDS_DOCS.flatMap((id) =>
        (docPorId(id).aberturas ?? []).map((a) => (
          <Composition key={`${id}-${a.id}`} id={`Doc-${id}-abertura-${a.id}`} component={Documentario} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={{ doc: id, abertura: a.id }} calculateMetadata={({ props }) => ({ durationInFrames: planoDoc(docPorId(props.doc), props.abertura).total })} />
        )),
      )}
    </>
  );
};
