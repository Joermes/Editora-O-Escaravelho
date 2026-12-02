import React from "react";
import { AbsoluteFill, Img, Still, staticFile } from "remotion";
import { Gravura, Grao } from "../carrossel/base";
import { COR, LIVROS, TEXTO, TITULO, capaLocal, type Livro } from "../doc/tema";
import feed from "./feed.json";

// Stories do Instagram (PNG 1080×1920). O terço de baixo tem uma faixa livre
// (y 1240–1660) para a figurinha de link; o topo (até y 230) fica sem texto
// por causa da barra do Instagram. Renderizar: scripts/gerar_stories.py.

const W = 1080;
const H = 1920;
const FAIXA = { topo: 1240, base: 1660 };

// gravura de fundo e símbolo de destaque de cada livro (os dois russos não têm gravuras na edição)
const GRAVURA: Record<string, string> = {
  "03": "Granit_G08_criancas_floresta",
  "04": "Kalkstein_K08_paroco_criancas",
  "05": "Turmalin_T02_retratos_escada",
  "06": "Bergkristall_B01_montanha",
};
const SIMBOLO: Record<string, string> = {
  // os dois russos não têm gravuras no miolo: o símbolo vem da arte da capa (scripts/simbolos_das_capas.py)
  "01": "Capa_01_assinaturas",
  "02": "Capa_02_cavaleiro",
  "03": "Granit_G01_pedra",
  "04": "Kalkstein_K01_calcario",
  "05": "Turmalin_T03_piano_partitura",
  "06": "Bergkristall_B01_montanha",
};

const Fundo: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: COR.verdeFundo, fontVariantNumeric: "lining-nums" }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 46% at 50% 30%, ${COR.verdeMedio}, ${COR.verde} 55%, ${COR.verdeFundo} 100%)` }} />
    {children}
    <Grao forca={0.09} />
  </AbsoluteFill>
);

const Selo: React.FC<{ texto: string }> = ({ texto }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.32em", textTransform: "uppercase", color: COR.dourado }}>{texto}</div>
);

/** A chamada para a figurinha: fica logo acima da faixa livre e aponta para ela. */
const ChamadaLink: React.FC<{ texto: string }> = ({ texto }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: FAIXA.topo - 96, textAlign: "center" }}>
    <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 46, letterSpacing: "0.14em", textTransform: "uppercase", color: COR.douradoClaro }}>{texto}</span>
    <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 52, color: COR.dourado, marginLeft: 18 }}>↓</span>
  </div>
);

const Rodape: React.FC = () => (
  <Img src={staticFile("marca/escaravelho_logo_dourado_transparente.svg")} style={{ position: "absolute", left: W / 2 - 110, top: FAIXA.base + 50, width: 220, opacity: 0.9 }} />
);

// ---------------------------------------------------------------- 1 · um story por livro
export const StoryLivro: React.FC<{ numero: string }> = ({ numero }) => {
  const l = LIVROS.find((x) => x.numero === numero) as Livro;
  const gancho = l.chamada ?? "";
  const tam = gancho.length > 85 ? 50 : gancho.length > 60 ? 56 : 64;
  return (
    <Fundo>
      {GRAVURA[numero] ? <Gravura nome={GRAVURA[numero]} cor="rgba(215,165,91,0.16)" estilo={{ position: "absolute", left: -60, top: 300, width: 1200, height: 760 }} /> : null}
      <Selo texto={`O Escaravelho · nº ${numero}`} />
      {/* a capa, levemente girada, com sombra e brilho */}
      <div style={{ position: "absolute", left: W / 2 - 205, top: 320, width: 410, height: 615, transform: "perspective(1600px) rotateY(-12deg) rotateZ(-1.5deg)", boxShadow: "34px 40px 70px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,0,0,0.25)", borderRadius: "3px 6px 6px 3px", overflow: "hidden" }}>
        <Img src={capaLocal(l) as string} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(100deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.12) 5%, rgba(255,255,255,0) 14%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.1) 100%)" }} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 968, height: 170, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontStyle: "italic", fontSize: tam, lineHeight: 1.1, color: COR.papel }}>{gancho}</div>
      <ChamadaLink texto="Amostra grátis no link" />
      <Rodape />
    </Fundo>
  );
};

// ---------------------------------------------------------------- 2 · catálogo pelo número
export const StoryCatalogo: React.FC = () => {
  const livros = LIVROS.filter((l) => l.status === "a_venda");
  return (
    <Fundo>
      <Selo texto="O Escaravelho · catálogo" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 84, lineHeight: 1, color: COR.papel }}>
        Escolha pelo <i style={{ color: COR.dourado }}>número</i>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 420, display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 30, rowGap: 16 }}>
        {livros.map((l) => (
          <div key={l.numero} style={{ display: "flex", alignItems: "center", gap: 20, height: 210 }}>
            <Img src={capaLocal(l) as string} style={{ width: 138, height: 207, objectFit: "cover", boxShadow: "10px 14px 26px rgba(0,0,0,0.55)", borderRadius: 2, flex: "0 0 138px" }} />
            <div>
              <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 84, lineHeight: 0.9, color: COR.dourado }}>{l.numero}</div>
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontStyle: "italic", fontSize: l.titulo.length > 14 ? 34 : 40, lineHeight: 1.02, color: COR.papel, marginTop: 6 }}>{l.titulo}</div>
              <div style={{ fontFamily: TEXTO, fontSize: 25, color: "rgba(239,230,210,0.75)", marginTop: 4 }}>{l.autor.split(" ").slice(-1)[0]}</div>
            </div>
          </div>
        ))}
      </div>
      <ChamadaLink texto="Todos no link" />
      <Rodape />
    </Fundo>
  );
};

// ---------------------------------------------------------------- 3 · novo documentário no perfil (Dickens)
export const StoryDocDickens: React.FC = () => (
  <Fundo>
    <Selo texto="O Escaravelho · documentário" />
    <div style={{ position: "absolute", left: 0, right: 0, top: 304, textAlign: "center" }}>
      <span style={{ display: "inline-block", padding: "8px 30px 12px", border: `3px solid ${COR.dourado}`, fontFamily: TITULO, fontWeight: 700, fontSize: 40, letterSpacing: "0.2em", color: COR.douradoClaro }}>NOVO DOCUMENTÁRIO NO PERFIL</span>
    </div>
    {/* retrato de Dickens (Maclise, 1839) numa moldura, com a capa de 1843 encostada */}
    <div style={{ position: "absolute", left: 160, top: 404, width: 400, height: 510, padding: 14, background: "linear-gradient(135deg, #E3C27E, #8A6426 45%, #F0D595 55%, #7A5620)", boxShadow: "0 30px 60px rgba(0,0,0,0.6)", transform: "rotate(-2.5deg)" }}>
      <Img src={staticFile("historia/dickens-maclise-1839.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 18%", filter: "sepia(0.25) contrast(1.05)" }} />
    </div>
    <Img src={staticFile("historia/carol/capa-1843.jpg")} style={{ position: "absolute", left: 590, top: 500, width: 280, height: 442, objectFit: "cover", boxShadow: "20px 26px 50px rgba(0,0,0,0.6)", transform: "rotate(5deg)", borderRadius: 3 }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 966, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 50, lineHeight: 1.08, color: COR.papel }}>
      Em 1843, afundado em dívidas, Dickens escreveu <i style={{ color: COR.dourado }}>Um Conto de Natal</i> em seis semanas.
    </div>
    <ChamadaLink texto="Assista no perfil" />
    <Rodape />
  </Fundo>
);

// ---------------------------------------------------------------- 4 · capas de destaque
// tamanho do símbolo dentro do círculo de 600 px (largura, altura), por livro
const CAIXA: Record<string, [number, number]> = { "01": [500, 240], "02": [460, 460], "03": [480, 300], "04": [480, 300], "05": [420, 400], "06": [500, 300] };

export const Destaque: React.FC<{ id: string }> = ({ id }) => (
  <Fundo>
    {/* o Instagram recorta um círculo no centro: o símbolo cabe num círculo de 600 px */}
    <div style={{ position: "absolute", left: W / 2 - 300, top: H / 2 - 300, width: 600, height: 600, borderRadius: "50%", background: `radial-gradient(circle at 50% 40%, ${COR.verdeMedio}, ${COR.verde} 75%)`, boxShadow: `inset 0 0 0 5px ${COR.dourado}, inset 0 0 0 16px ${COR.verde}, inset 0 0 0 18px rgba(215,165,91,0.55)` }} />
    {id === "catalogo" ? (
      <Img src={staticFile("marca/escaravelho_logo_dourado_transparente.svg")} style={{ position: "absolute", left: W / 2 - 200, top: H / 2 - 150, width: 400 }} />
    ) : (
      <Gravura nome={SIMBOLO[id]} cor={COR.dourado} estilo={{ position: "absolute", left: W / 2 - CAIXA[id][0] / 2, top: H / 2 - 16 - CAIXA[id][1] / 2, width: CAIXA[id][0], height: CAIXA[id][1] }} />
    )}
    <div style={{ position: "absolute", left: 0, right: 0, top: H / 2 + 196, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 34, letterSpacing: "0.3em", color: COR.dourado }}>{id === "catalogo" ? "" : `Nº ${id}`}</div>
  </Fundo>
);

// ---------------------------------------------------------------- 5 · post novo no feed
// Um story por post da fila: o post (ou um quadro forte do Reels) num cartão, com a chamada curta.
// Imagem em public/_stories/feed-<n>.jpg, preparada por scripts/gerar_stories_feed.py.
const CHAMADAS = (feed as { posts: Record<string, string> }).posts;
export const IDS_FEED = Object.keys(CHAMADAS).map(Number).sort((a, b) => a - b);

export const StoryPost: React.FC<{ n: number; tipo: string }> = ({ n, tipo }) => {
  const reels = tipo === "reels" || tipo === "documentario";
  const carrossel = tipo === "carrossel";
  const rotulo = tipo === "documentario" ? "Documentário novo no perfil" : reels ? "Reels novo no perfil" : carrossel ? "Carrossel novo no feed" : "Post novo no feed";
  const chamada = CHAMADAS[String(n)];
  // cartão: 4:5 para posts, 9:16 para Reels; termina em y 1110, acima da chamada para a figurinha
  const ch = reels ? 640 : 620;
  const cw = reels ? Math.round((ch * 9) / 16) : Math.round((ch * 4) / 5);
  const topo = 1110 - ch;
  const src = staticFile(`_stories/feed-${n}.jpg`);
  return (
    <Fundo>
      <div style={{ position: "absolute", left: 0, right: 0, top: 246, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "8px 26px 10px", border: `2px solid ${COR.dourado}`, fontFamily: TITULO, fontWeight: 700, fontSize: 28, letterSpacing: "0.24em", textTransform: "uppercase", color: COR.douradoClaro }}>{rotulo}</span>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 312, height: topo - 312 - 14, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontStyle: "italic", fontSize: chamada.length > 44 ? 50 : 60, lineHeight: 1.08, color: COR.papel }}>{chamada}</div>
      {/* no carrossel, duas folhas atrás do cartão avisam que há mais slides */}
      {carrossel
        ? [2, 1].map((k) => <div key={k} style={{ position: "absolute", left: W / 2 - cw / 2 + k * 18, top: topo - k * 12, width: cw, height: ch, background: k === 2 ? "#C9BC9C" : "#DDD1B4", transform: `rotate(${k * 2.2}deg)`, boxShadow: "0 18px 36px rgba(0,0,0,0.45)" }} />)
        : null}
      <div style={{ position: "absolute", left: W / 2 - cw / 2, top: topo, width: cw, height: ch, boxShadow: "0 30px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(215,165,91,0.35)", overflow: "hidden", borderRadius: reels ? 14 : 3 }}>
        <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {reels ? (
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 120, height: 120, marginLeft: -60, marginTop: -60, borderRadius: "50%", background: "rgba(4,21,15,0.55)", border: `3px solid ${COR.douradoClaro}` }}>
            <div style={{ position: "absolute", left: 46, top: 34, width: 0, height: 0, borderTop: "26px solid transparent", borderBottom: "26px solid transparent", borderLeft: `40px solid ${COR.douradoClaro}` }} />
          </div>
        ) : null}
      </div>
      <ChamadaLink texto={reels ? "Assista agora" : carrossel ? "Veja no feed" : "Veja no feed"} />
      <Rodape />
    </Fundo>
  );
};

// ---------------------------------------------------------------- 6 · conversa com o leitor (enquete ou caixa de perguntas)
type Conversa = { pergunta: React.ReactNode; apoio: string; lados?: [{ rotulo: string; sub: string; gravura: string }, { rotulo: string; sub: string; gravura: string }]; gravura?: string; caixa?: [number, number] };
const CONVERSAS: Record<string, Conversa> = {
  "russo-ou-alemao": {
    pergunta: (
      <>
        Russo <i style={{ color: COR.dourado }}>ou</i> alemão?
      </>
    ),
    apoio: "Qual literatura clássica você lê mais?",
    lados: [
      { rotulo: "Russo", sub: "Dostoiévski, Leskov", gravura: "Capa_02_cavaleiro" },
      { rotulo: "Alemão", sub: "Stifter", gravura: "Bergkristall_B01_montanha" },
    ],
  },
  "um-ou-varios": {
    pergunta: (
      <>
        Um clássico por vez <i style={{ color: COR.dourado }}>ou vários ao mesmo tempo?</i>
      </>
    ),
    apoio: "Sem julgamento. Só curiosidade.",
    gravura: "Turmalin_T09_escritos",
    caixa: [520, 380],
  },
  "mesa-de-cabeceira": {
    pergunta: (
      <>
        Qual clássico está <i style={{ color: COR.dourado }}>na sua mesa de cabeceira</i> agora?
      </>
    ),
    apoio: "Conta pra gente na caixinha.",
    gravura: "Turmalin_T03_piano_partitura",
    caixa: [460, 380],
  },
  "curto-ou-calhamaco": {
    pergunta: (
      <>
        Livro curto <i style={{ color: COR.dourado }}>ou calhamaço?</i>
      </>
    ),
    apoio: "Setenta páginas numa tarde, ou oitocentas num inverno inteiro?",
    gravura: "Kalkstein_K02_instrumento_medicao",
    caixa: [520, 400],
  },
};
export const IDS_CONVERSA = Object.keys(CONVERSAS);

export const StoryConversa: React.FC<{ id: string }> = ({ id }) => {
  const c = CONVERSAS[id];
  return (
    <Fundo>
      <Selo texto="O Escaravelho · conversa" />
      <div style={{ position: "absolute", left: 70, right: 70, top: 320, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 92, lineHeight: 1.02, color: COR.papel }}>{c.pergunta}</div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 650, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 38, lineHeight: 1.3, color: "rgba(239,230,210,0.85)" }}>{c.apoio}</div>
      {c.lados ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: 770, height: 420, display: "flex", gap: 30 }}>
          {c.lados.map((l) => (
            <div key={l.rotulo} style={{ flex: 1, position: "relative", border: `2px solid rgba(215,165,91,0.55)`, background: "rgba(4,21,15,0.35)" }}>
              <Gravura nome={l.gravura} cor={COR.dourado} estilo={{ position: "absolute", left: 30, right: 30, top: 24, height: 250 }} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 64, color: COR.douradoClaro }}>{l.rotulo}</div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 362, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: "rgba(239,230,210,0.8)" }}>{l.sub}</div>
            </div>
          ))}
        </div>
      ) : c.gravura && c.caixa ? (
        <Gravura nome={c.gravura} cor={COR.dourado} estilo={{ position: "absolute", left: W / 2 - c.caixa[0] / 2, top: 1190 - c.caixa[1], width: c.caixa[0], height: c.caixa[1], opacity: 0.92 }} />
      ) : null}
      <Rodape />
    </Fundo>
  );
};

export const IDS_STORY_LIVRO = ["01", "02", "03", "04", "05", "06"];
export const IDS_DESTAQUE = [...IDS_STORY_LIVRO, "catalogo"];

export const StoriesStills: React.FC = () => (
  <>
    {IDS_STORY_LIVRO.map((n) => (
      <Still key={n} id={`Story-livro-${n}`} component={StoryLivro} width={W} height={H} defaultProps={{ numero: n }} />
    ))}
    <Still id="Story-catalogo" component={StoryCatalogo} width={W} height={H} />
    {IDS_FEED.map((n) => (
      <Still key={n} id={`Story-post-${n}`} component={StoryPost} width={W} height={H} defaultProps={{ n, tipo: "imagem" }} />
    ))}
    {IDS_CONVERSA.map((id) => (
      <Still key={id} id={`Story-conversa-${id}`} component={StoryConversa} width={W} height={H} defaultProps={{ id }} />
    ))}
    <Still id="Story-doc-dickens" component={StoryDocDickens} width={W} height={H} />
    {IDS_DESTAQUE.map((n) => (
      <Still key={n} id={`Destaque-${n}`} component={Destaque} width={W} height={H} defaultProps={{ id: n }} />
    ))}
  </>
);
