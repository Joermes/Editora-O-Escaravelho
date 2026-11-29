import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Petersburgo } from "../../doc/Petersburgo";
import { A, COR, Grao, L, M, Marca, Rico, Rotulo, Slide, TEXTO, TITULO } from "../base";

// "Dois Dostoiévskis": Noites Brancas (1848) em cima, na luz da noite branca;
// O Duplo (1846) embaixo, na noite. A divisa é uma linha dourada que desce de
// leve e atravessa o carrossel inteiro. Fecha com "time Noite ou time Duplo?"
// (comentário) e o link para quem comentar DUPLO.

export const DOIS_SLIDES = 7;
const TOTAL = L * DOIS_SLIDES;
/** Altura da divisa em x (desce 140 px ao longo do painel). */
const divisa = (x: number) => 610 + (x / TOTAL) * 140;
const VERDE_TINTA = "#14302A";

/** Uma metade de slide: cenário de Petersburgo recortado pela divisa. */
const Metade: React.FC<{ i: number; lado: "cima" | "baixo"; children?: React.ReactNode }> = ({ i, lado, children }) => {
  const x0 = i * L;
  const y0 = divisa(x0);
  const y1 = divisa(x0 + L);
  const clip = lado === "cima" ? `polygon(0 0, 100% 0, 100% ${y1}px, 0 ${y0}px)` : `polygon(0 ${y0}px, 100% ${y1}px, 100% 100%, 0 100%)`;
  const meio = (y0 + y1) / 2;
  return (
    <AbsoluteFill style={{ clipPath: clip }}>
      {lado === "cima" ? (
        <div style={{ position: "absolute", left: 0, top: meio - 1200, width: 1080, height: 1920 }}>
          <Petersburgo paleta="noiteBranca" largura={1080} altura={1920} zoom={[1.05, 1.05]} pan={[(i % 3) * -140, (i % 3) * -140]} tilt={[0, 0]} acesas={0.06} lampiaoPerto={false} />
        </div>
      ) : (
        <div style={{ position: "absolute", left: 0, top: meio - 1150, width: 1080, height: 1920 }}>
          <Petersburgo paleta="noite" largura={1080} altura={1920} zoom={[1.08, 1.08]} pan={[(i % 3) * 120, (i % 3) * 120]} tilt={[0, 0]} acesas={0.5} lampiaoPerto={i % 2 === 0} />
        </div>
      )}
      <AbsoluteFill
        style={{
          background:
            lado === "cima"
              ? "linear-gradient(180deg, rgba(240,232,214,0.72) 0%, rgba(240,232,214,0.35) 60%, rgba(240,232,214,0) 100%)"
              : "linear-gradient(180deg, rgba(2,10,7,0.35) 0%, rgba(2,10,7,0.7) 25%, rgba(2,10,7,0.82) 70%, rgba(2,10,7,0.95) 100%)",
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

type Par = { cima: React.ReactNode; baixo: React.ReactNode; rotCima?: string; rotBaixo?: string };

const textoCima = (tam: number): React.CSSProperties => ({ fontFamily: TITULO, fontWeight: 600, fontSize: tam, lineHeight: 1.02, color: VERDE_TINTA, textShadow: "0 1px 18px rgba(255,250,235,0.85)" });
const textoBaixo = (tam: number): React.CSSProperties => ({ fontFamily: TITULO, fontWeight: 600, fontSize: tam, lineHeight: 1.02, color: COR.papel, textShadow: "0 3px 24px rgba(0,0,0,0.9)" });

const SlidePar: React.FC<{ i: number; par: Par; tam?: number }> = ({ i, par, tam = 96 }) => {
  const y0 = divisa(i * L);
  return (
    <Slide i={i}>
      <Metade i={i} lado="cima">
        <div style={{ position: "absolute", left: M, right: M, top: 150 }}>
          {par.rotCima ? <Rotulo cor={VERDE_TINTA} estilo={{ marginBottom: 22 }}>{par.rotCima}</Rotulo> : null}
          <div style={textoCima(tam)}>{par.cima}</div>
        </div>
      </Metade>
      <Metade i={i} lado="baixo">
        <div style={{ position: "absolute", left: M, right: M, top: y0 + 120 }}>
          {par.rotBaixo ? <Rotulo estilo={{ marginBottom: 22 }}>{par.rotBaixo}</Rotulo> : null}
          <div style={textoBaixo(tam)}>{par.baixo}</div>
        </div>
      </Metade>
    </Slide>
  );
};

export const DoisDostoievskis: React.FC = () => {
  const N = DOIS_SLIDES;
  const pares: Par[] = [
    {
      rotCima: "Noites Brancas · 1848",
      cima: <>Você amou <Rico t="*Noites Brancas.*" cor="#7A5A22" /></>,
      rotBaixo: "O Duplo · 1846",
      baixo: <>Agora conheça o <Rico t="*pesadelo*" /> que veio antes.</>,
    },
    { rotCima: "Noites Brancas", cima: <span style={{ fontSize: 230 }}>1848</span>, rotBaixo: "O Duplo", baixo: <span style={{ fontSize: 230, color: COR.dourado }}>1846</span> },
    {
      rotCima: "Das memórias de um sonhador",
      cima: <>Um <Rico t="*sonhador*" cor="#7A5A22" /> sozinho nas noites claras.</>,
      rotBaixo: "Conselheiro titular",
      baixo: <>Um <Rico t="*funcionário*" /> que encontra outro igual a ele.</>,
    },
    {
      rotCima: "Noites Brancas",
      cima: <>A cidade iluminada a noite inteira.</>,
      rotBaixo: "O Duplo",
      baixo: <>A repartição, os requerimentos, os colegas olhando.</>,
    },
  ];
  return (
    <AbsoluteFill style={{ background: "#020906", fontVariantNumeric: "lining-nums" }}>
      {pares.map((p, i) => (
        <SlidePar key={i} i={i} par={p} tam={i === 3 ? 74 : 88} />
      ))}

      {/* 5 · o mesmo autor: o retrato atravessa a divisa, quente em cima e frio embaixo */}
      <Slide i={4}>
        <Metade i={4} lado="cima" />
        <Metade i={4} lado="baixo" />
        {(() => {
          const y0 = divisa(4 * L + 540);
          const w = 520;
          const h = 660;
          const topo = y0 - h / 2;
          const quadro: React.CSSProperties = { position: "absolute", left: 540 - w / 2, top: topo, width: w, height: h };
          return (
            <>
              <div style={{ ...quadro, clipPath: `inset(0 0 ${h / 2}px 0)`, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
                <Img src={staticFile("autores/dostoievski.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%", filter: "grayscale(1) sepia(0.55) contrast(1.1) brightness(1.08)" }} />
              </div>
              <div style={{ ...quadro, clipPath: `inset(${h / 2}px 0 0 0)` }}>
                <Img src={staticFile("autores/dostoievski.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%", filter: "grayscale(1) contrast(1.3) brightness(0.75)" }} />
                <AbsoluteFill style={{ background: "rgba(10,60,50,0.45)", mixBlendMode: "color" }} />
              </div>
              <div style={{ ...quadro, border: `2px solid ${COR.dourado}` }} />
              <div style={{ position: "absolute", left: 40, width: 200, top: topo + 120, textAlign: "center", ...textoCima(110) }}>27<div style={{ fontSize: 30, fontStyle: "italic", fontFamily: TEXTO, marginTop: 6 }}>anos em<br />Noites Brancas</div></div>
              <div style={{ position: "absolute", right: 40, width: 200, top: topo + h / 2 + 80, textAlign: "center", ...textoBaixo(110), color: COR.dourado }}>24<div style={{ fontSize: 30, fontStyle: "italic", fontFamily: TEXTO, marginTop: 6, color: COR.papel }}>anos em<br />O Duplo</div></div>
              <div style={{ position: "absolute", left: M, right: M, top: topo + h + 40, textAlign: "center", ...textoBaixo(54) }}>O mesmo Dostoiévski. A mesma Petersburgo.</div>
            </>
          );
        })()}
      </Slide>

      {/* 6 · o lado escuro: o livro */}
      <SlidePar
        i={5}
        tam={70}
        par={{
          rotCima: "Se você chorou com",
          cima: <>o sonhador de Noites Brancas,</>,
          rotBaixo: "vai perder o sono com",
          baixo: <>o funcionário de <Rico t="*O Duplo.*" /></>,
        }}
      />

      {/* 7 · enquete nos comentários */}
      <Slide i={6}>
        <Metade i={6} lado="cima">
          <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", ...textoCima(150) }}>Time Noite?</div>
        </Metade>
        <Metade i={6} lado="baixo">
          <div style={{ position: "absolute", left: 0, right: 0, top: divisa(6 * L) + 90, textAlign: "center", ...textoBaixo(150), color: COR.dourado }}>Time Duplo?</div>
          <div style={{ position: "absolute", left: M, right: M, top: divisa(6 * L) + 300, textAlign: "center", fontFamily: TEXTO, fontSize: 38, lineHeight: 1.4, color: COR.papel, textShadow: "0 2px 14px #000" }}>
            Responda nos comentários.
            <br />
            Quem comentar <b style={{ color: COR.dourado, letterSpacing: "0.06em" }}>DUPLO</b> recebe o link no direct.
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.24em", textTransform: "uppercase", color: COR.dourado }}>ou nº 01 no link da bio</div>
        </Metade>
      </Slide>

      {/* a divisa: uma linha só atravessando o painel */}
      <svg width={TOTAL} height={A} style={{ position: "absolute", inset: 0, zIndex: 10 }}>
        <line x1={0} y1={divisa(0)} x2={TOTAL} y2={divisa(TOTAL)} stroke={COR.douradoClaro} strokeWidth={4} style={{ filter: `drop-shadow(0 0 12px ${COR.dourado})` }} />
      </svg>
      {Array.from({ length: N }).map((_, k) => (
        <Marca key={k} n={k + 1} total={N} />
      ))}
      <Grao forca={0.1} />
    </AbsoluteFill>
  );
};

export const DOIS_DOSTOIEVSKIS = { id: "dois-dostoievskis", slides: DOIS_SLIDES, componente: DoisDostoievskis, largura: L, altura: A };
