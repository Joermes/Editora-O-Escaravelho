import React from "react";
import { AbsoluteFill, Img, Still, staticFile } from "remotion";
import { Gravura, Grao } from "../carrossel/base";
import { COR, LIVROS, TEXTO, TITULO, capaLocal, type Livro } from "../doc/tema";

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
/** Busto de cartola: cheio (ele) ou só o contorno (o outro). */
const Cartola: React.FC<{ x: number; vazado?: boolean }> = ({ x, vazado }) => {
  const p = vazado ? { fill: COR.verde, stroke: COR.dourado, strokeWidth: 8 } : { fill: COR.dourado, stroke: COR.dourado, strokeWidth: 8 };
  return (
    <g transform={`translate(${x},0)`} strokeLinejoin="round">
      <path d="M-104,230 Q-100,120 0,112 Q100,120 104,230 Z" {...p} />
      <ellipse cx={0} cy={50} rx={52} ry={62} {...p} />
      <rect x={-56} y={-150} width={112} height={136} {...p} />
      <ellipse cx={0} cy={-14} rx={92} ry={14} {...p} />
    </g>
  );
};

const Barco: React.FC = () => (
  <g fill="none" stroke={COR.dourado} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-150,70 L150,70 Q130,140 80,146 L-90,146 Q-135,134 -150,70 Z" fill={COR.dourado} />
    <path d="M0,60 L0,-170" />
    <path d="M12,-160 L110,40 L12,46 Z" />
    <path d="M-12,-130 L-12,46 L-96,46 Z" />
    <path d="M-190,190 Q-140,160 -95,190 T0,190 T95,190 T190,190" />
  </g>
);

export const Destaque: React.FC<{ id: string }> = ({ id }) => (
  <Fundo>
    {/* o Instagram recorta um círculo no centro: o símbolo cabe num círculo de 600 px */}
    <div style={{ position: "absolute", left: W / 2 - 300, top: H / 2 - 300, width: 600, height: 600, borderRadius: "50%", background: `radial-gradient(circle at 50% 40%, ${COR.verdeMedio}, ${COR.verde} 75%)`, boxShadow: `inset 0 0 0 5px ${COR.dourado}, inset 0 0 0 16px ${COR.verde}, inset 0 0 0 18px rgba(215,165,91,0.55)` }} />
    {id === "catalogo" ? (
      <Img src={staticFile("marca/escaravelho_logo_dourado_transparente.svg")} style={{ position: "absolute", left: W / 2 - 200, top: H / 2 - 150, width: 400 }} />
    ) : SIMBOLO[id] ? (
      <Gravura nome={SIMBOLO[id]} cor={COR.dourado} estilo={{ position: "absolute", left: W / 2 - 235, top: H / 2 - 215, width: 470, height: 400 }} />
    ) : (
      <svg viewBox="-270 -270 540 540" width={540} height={540} style={{ position: "absolute", left: W / 2 - 270, top: H / 2 - 270 }}>
        {id === "01" ? (
          <g transform="translate(0,-28) scale(0.82)">
            <Cartola x={78} vazado />
            <Cartola x={-78} />
          </g>
        ) : (
          <g transform="translate(0,-6) scale(0.95)">
            <Barco />
          </g>
        )}
      </svg>
    )}
    <div style={{ position: "absolute", left: 0, right: 0, top: H / 2 + 196, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 34, letterSpacing: "0.3em", color: COR.dourado }}>{id === "catalogo" ? "" : `Nº ${id}`}</div>
  </Fundo>
);

export const IDS_STORY_LIVRO = ["01", "02", "03", "04", "05", "06"];
export const IDS_DESTAQUE = [...IDS_STORY_LIVRO, "catalogo"];

export const StoriesStills: React.FC = () => (
  <>
    {IDS_STORY_LIVRO.map((n) => (
      <Still key={n} id={`Story-livro-${n}`} component={StoryLivro} width={W} height={H} defaultProps={{ numero: n }} />
    ))}
    <Still id="Story-catalogo" component={StoryCatalogo} width={W} height={H} />
    <Still id="Story-doc-dickens" component={StoryDocDickens} width={W} height={H} />
    {IDS_DESTAQUE.map((n) => (
      <Still key={n} id={`Destaque-${n}`} component={Destaque} width={W} height={H} defaultProps={{ id: n }} />
    ))}
  </>
);
