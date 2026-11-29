import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { COR, TEXTO, TITULO, slugAutor } from "../doc/tema";

// Peças comuns dos carrosséis autorais (src/carrossel/posts/*). Cada post tem
// direção de arte própria; aqui fica só o que é marca (logo, contador) e
// material (papel, grão, gravura, ficha, retrato). O painel é desenhado inteiro
// (N slides lado a lado) e fatiado depois, para elementos cruzarem as divisas.

export const L = 1080;
export const A = 1350;
export const M = 84;
export const PAPEL = "#EEE4CF";
export const TINTA = "#1E1B15";
export const SEPIA = "#6B4E2A";
export const CARMIM = "#9C2B1F";
export { COR, TEXTO, TITULO };

export const fonteMaquina = "'Courier New', Courier, monospace";

/** *destaque* vira itálico na cor pedida. */
export const Rico: React.FC<{ t: string; cor?: string }> = ({ t, cor = COR.dourado }) => (
  <>
    {t.split("*").map((x, i) =>
      i % 2 ? (
        <i key={i} style={{ color: cor, fontStyle: "italic" }}>
          {x}
        </i>
      ) : (
        <React.Fragment key={i}>{x}</React.Fragment>
      ),
    )}
  </>
);

/** Posiciona um slide no painel. */
export const Slide: React.FC<{ i: number; children?: React.ReactNode; fundo?: string; largura?: number }> = ({ i, children, fundo, largura = 1 }) => (
  <div style={{ position: "absolute", left: i * L, top: 0, width: L * largura, height: A, overflow: "hidden", background: fundo }}>{children}</div>
);

/** Logo e contador, no rodapé de cada slide. */
export const Marca: React.FC<{ n: number; total: number; claro?: boolean; dica?: string; cor?: string }> = ({ n, total, claro = false, dica, cor }) => {
  const c = cor ?? (claro ? SEPIA : COR.dourado);
  return (
    <div style={{ position: "absolute", left: n * L - L + M, width: L - 2 * M, bottom: 54, display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 20 }}>
      <Img src={staticFile(claro ? "marca/escaravelho_logo_verde_transparente.svg" : "marca/escaravelho_logo_dourado_transparente.svg")} style={{ height: 42, opacity: 0.92 }} />
      <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 21, letterSpacing: "0.26em", color: c, opacity: 0.9 }}>
        {n}/{total}
        {dica ? `  ·  ${dica}` : n < total ? "  ·  deslize →" : ""}
      </span>
    </div>
  );
};

/** Papel com fibras (para posts claros). */
export const Papel: React.FC<{ tom?: string; semente?: number }> = ({ tom = PAPEL, semente = 8 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 45% 35%, #F8F1DF, ${tom} 55%, #D6C6A3 100%)` }}>
    <AbsoluteFill style={{ opacity: 0.55, mixBlendMode: "multiply" }}>
      <svg width="100%" height="100%">
        <filter id={`fibra-${semente}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.01 0.35" numOctaves={3} seed={semente} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.4  0 0 0 0 0.25  0 0 0 0.32 -0.06" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#fibra-${semente})`} />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Grão fino sobre o painel inteiro. */
export const Grao: React.FC<{ forca?: number }> = ({ forca = 0.13 }) => (
  <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: forca, pointerEvents: "none", zIndex: 30 }}>
    <svg width="100%" height="100%">
      <filter id="grao-painel">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} stitchTiles="stitch" />
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2 -0.5" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grao-painel)" />
    </svg>
  </AbsoluteFill>
);

/** Gravura do miolo como máscara (o traço ganha a cor pedida). */
export const Gravura: React.FC<{ nome: string; cor?: string; estilo?: React.CSSProperties }> = ({ nome, cor = COR.dourado, estilo }) => {
  const src = staticFile(`ilustracoes/mascaras/${nome}.webp`);
  const url = `url(${src})`;
  return (
    <>
      {/* a máscara CSS não segura o render; a <Img> invisível segura até a imagem carregar */}
      <Img src={src} style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />
      <div
      style={{
        background: cor,
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        ...estilo,
      }}
    />
    </>
  );
};

/** Foto do autor com tratamento. */
export const Foto: React.FC<{ autor: string; filtro?: string; posicao?: string; estilo?: React.CSSProperties; espelho?: boolean }> = ({ autor, filtro = "grayscale(1) contrast(1.2)", posicao = "50% 20%", estilo, espelho }) => (
  <Img
    src={staticFile(`autores/${slugAutor(autor)}.jpg`)}
    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: posicao, filter: filtro, transform: espelho ? "scaleX(-1)" : undefined, ...estilo }}
  />
);

/** Ficha de repartição datilografada (O Duplo). */
export const Ficha: React.FC<{ nome?: string; cargo?: string; rotulo?: string; estilo?: React.CSSProperties; carimbo?: string; escala?: number }> = ({
  nome = "Iákov Petróvitch Golyádkin",
  cargo = "Conselheiro titular",
  rotulo = "Nº 1",
  estilo,
  carimbo,
  escala = 1,
}) => {
  const k = escala;
  const campo: React.CSSProperties = { fontFamily: TITULO, fontWeight: 600, fontSize: 19 * k, letterSpacing: "0.26em", textTransform: "uppercase", color: "rgba(30,27,21,0.6)" };
  const maquina: React.CSSProperties = { fontFamily: fonteMaquina, fontWeight: 700, color: TINTA, borderBottom: "1px dotted rgba(30,27,21,0.5)", whiteSpace: "nowrap" };
  return (
    <div style={{ width: 760 * k, padding: `${36 * k}px ${46 * k}px ${30 * k}px`, background: "linear-gradient(175deg, #F7F0DF, #E7DBC0)", boxShadow: `0 ${34 * k}px ${80 * k}px rgba(0,0,0,0.6)`, position: "relative", ...estilo }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `${2 * k}px solid ${TINTA}`, paddingBottom: 12 * k, ...campo }}>
        <span>Registro de pessoal</span>
        <span>{rotulo}</span>
      </div>
      <div style={{ ...campo, marginTop: 24 * k }}>Nome</div>
      <div style={{ ...maquina, fontSize: 38 * k, height: 54 * k }}>{nome}</div>
      <div style={{ ...campo, marginTop: 18 * k }}>Cargo</div>
      <div style={{ ...maquina, fontSize: 33 * k, height: 48 * k }}>{cargo}</div>
      <svg viewBox="0 0 400 100" width={330 * k} height={80 * k} style={{ marginTop: 10 * k, marginLeft: 360 * k }}>
        <path d="M10,62 C40,15 60,88 85,50 C100,26 110,74 130,55 C150,36 150,80 175,54 C200,27 215,84 240,51 C260,27 270,70 300,46 C320,32 345,56 390,28" fill="none" stroke="#1c2b4a" strokeWidth={4} strokeLinecap="round" />
      </svg>
      {carimbo ? <Carimbo texto={carimbo} tamanho={92 * k} estilo={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%) rotate(-9deg)" }} /> : null}
    </div>
  );
};

export const Carimbo: React.FC<{ texto: string; tamanho?: number; cor?: string; estilo?: React.CSSProperties }> = ({ texto, tamanho = 92, cor = CARMIM, estilo }) => (
  <div
    style={{
      padding: `${tamanho * 0.08}px ${tamanho * 0.36}px`,
      border: `${Math.max(4, tamanho * 0.085)}px double ${cor}`,
      borderRadius: tamanho * 0.13,
      color: cor,
      fontFamily: TITULO,
      fontWeight: 700,
      fontSize: tamanho,
      lineHeight: 1.1,
      letterSpacing: "0.12em",
      textTransform: "uppercase",
      mixBlendMode: "multiply",
      opacity: 0.9,
      whiteSpace: "nowrap",
      ...estilo,
    }}
  >
    {texto}
  </div>
);

/** Rótulo pequeno em versaletes. */
export const Rotulo: React.FC<{ children: React.ReactNode; cor?: string; estilo?: React.CSSProperties }> = ({ children, cor = COR.dourado, estilo }) => (
  <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 25, letterSpacing: "0.32em", textTransform: "uppercase", color: cor, ...estilo }}>{children}</div>
);
