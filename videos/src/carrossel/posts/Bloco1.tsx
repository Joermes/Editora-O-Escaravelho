import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Livro3D } from "../../doc/Livro3D";
import { LIVROS, capaLocal, livroPorNumero } from "../../doc/tema";
import { A, CARMIM, COR, Gravura, Grao, L, M, Marca, Papel, Rotulo, SEPIA, Slide, TEXTO, TINTA, TITULO } from "../base";

// Bloco 1 da fila: catálogo pelo número, "você sabia" do Dostoiévski aos 24,
// carrossel dos livros curtos (páginas em escala real) e a citação de Turmalin.

const AVENDA = LIVROS.filter((l) => l.status === "a_venda");

// ---------------------------------------------------------------- 01 · catálogo pelo número
export const Catalogo: React.FC = () => (
  <AbsoluteFill style={{ background: COR.verdeFundo }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 45%, #134633, ${COR.verdeFundo} 75%)` }} />
    <div style={{ position: "absolute", left: M, right: M, top: 84, textAlign: "center" }}>
      <Rotulo>Viu nos vídeos?</Rotulo>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 84, lineHeight: 1.0, color: COR.papel, marginTop: 18 }}>
        Procure pelo <i style={{ color: COR.dourado }}>número.</i>
      </div>
    </div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 270, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", rowGap: 10 }}>
      {AVENDA.map((l, k) => (
        <div key={l.numero} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ height: 330, transform: "scale(0.62)", transformOrigin: "50% 0" }}>
            <Livro3D livro={l} src={capaLocal(l)} largura={300} inicio={-400} angulo={k % 3 === 2 ? -26 : 26} />
          </div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, color: COR.dourado, marginTop: -10 }}>nº {l.numero}</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 24, color: "#CFC4AA" }}>{l.titulo}</div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1175, textAlign: "center", fontFamily: TEXTO, fontSize: 30, color: "#DDD3BC" }}>
      Todos com amostra grátis · link na bio · ou comente o número
    </div>
    <Marca n={1} total={1} dica="" />
    <Grao />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 02 · você sabia: 24 anos
export const Sabia24: React.FC = () => (
  <AbsoluteFill>
    <Papel semente={31} />
    <div style={{ position: "absolute", right: -40, top: 0, width: 640, height: 900, WebkitMaskImage: "linear-gradient(90deg, rgba(0,0,0,0), #000 30%)", maskImage: "linear-gradient(90deg, rgba(0,0,0,0), #000 30%)" }}>
      <Img src={staticFile("autores/dostoievski.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 15%", filter: "grayscale(1) sepia(0.6) contrast(1.1)", mixBlendMode: "multiply" }} />
    </div>
    <div style={{ position: "absolute", left: M, top: 90 }}>
      <Rotulo cor={SEPIA}>Você sabia?</Rotulo>
    </div>
    <div style={{ position: "absolute", left: 40, top: 150, fontFamily: TITULO, fontWeight: 600, fontSize: 560, lineHeight: 0.85, color: "#7A4E1C", letterSpacing: "-0.04em", textShadow: "0 2px 0 rgba(255,255,255,0.4)" }}>24</div>
    <div style={{ position: "absolute", left: M, right: M, top: 760, fontFamily: TITULO, fontWeight: 600, fontSize: 70, lineHeight: 1.06, color: TINTA }}>
      Era a idade de Dostoiévski quando <i style={{ color: "#7A4E1C" }}>O Duplo</i> foi publicado.
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 1010, fontFamily: TEXTO, fontSize: 33, lineHeight: 1.4, color: "#3A3226" }}>
      Revista <i>Otechestvennye Zapiski</i>, nº 2, 1º de fevereiro de 1846. Antes de Noites Brancas, antes da prisão, antes de Crime e Castigo.
    </div>
    <div style={{ position: "absolute", left: M, top: 1170, fontFamily: TEXTO, fontStyle: "italic", fontSize: 24, color: SEPIA }}>Retrato: desenho de K. Trutóvski, 1847 · O Duplo é o nº 01, com amostra grátis no link da bio</div>
    <Marca n={1} total={1} dica="" claro />
    <Grao forca={0.08} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 03 · carrossel: do mais curto ao mais longo
export const CURTOS_SLIDES = 8;
export const LivrosCurtos: React.FC = () => {
  const ordem = [...AVENDA].sort((a, b) => (a.paginas ?? 0) - (b.paginas ?? 0));
  const max = Math.max(...ordem.map((l) => l.paginas ?? 0));
  const N = CURTOS_SLIDES;
  return (
    <AbsoluteFill style={{ background: "#EEE4CF" }}>
      <Papel semente={33} />
      {/* 1 · a pilha: lombadas com espessura proporcional às páginas */}
      <Slide i={0}>
        <div style={{ position: "absolute", left: M, right: M, top: 110 }}>
          <Rotulo cor={SEPIA}>Por onde começar</Rotulo>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 96, lineHeight: 1.0, color: TINTA, marginTop: 22 }}>
            Seis clássicos, do mais <i style={{ color: "#7A4E1C" }}>curto</i> ao mais longo.
          </div>
        </div>
        <div style={{ position: "absolute", left: 150, right: 150, bottom: 190, display: "flex", flexDirection: "column-reverse", alignItems: "center" }}>
          {ordem.map((l, k) => {
            const h = (l.paginas ?? 50) * 0.82;
            return (
              <div key={l.numero} style={{ width: 640 - k * 18, height: h, marginTop: 4, background: k % 2 ? COR.verde : "#173D2F", borderRadius: 4, boxShadow: "0 4px 10px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px", transform: `rotate(${(k % 2 ? 1 : -1) * 1.2}deg)` }}>
                <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: Math.min(34, h * 0.55), letterSpacing: "0.14em", textTransform: "uppercase", color: COR.dourado }}>{l.titulo}</span>
                <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: Math.min(28, h * 0.5), color: COR.douradoClaro }}>nº {l.numero}</span>
              </div>
            );
          })}
        </div>
      </Slide>
      {/* 2–7 · um livro por slide, com a régua de páginas em escala */}
      {ordem.map((l, k) => {
        const i = k + 1;
        const p = l.paginas ?? 0;
        return (
          <Slide i={i} key={l.numero}>
            <div style={{ position: "absolute", left: M, top: 100, fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.3em", textTransform: "uppercase", color: SEPIA }}>{`${k + 1}º · nº ${l.numero}`}</div>
            <div style={{ position: "absolute", left: 60, top: 170 }}>
              <Livro3D livro={l} src={capaLocal(l)} largura={330} inicio={-400} angulo={30} />
            </div>
            <div style={{ position: "absolute", left: 470, right: M, top: 200 }}>
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 200, lineHeight: 0.85, color: "#7A4E1C" }}>{p}</div>
              <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 40, color: TINTA }}>páginas</div>
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 52, lineHeight: 1.05, color: TINTA, marginTop: 40 }}>{l.titulo}</div>
              {l.subtitulo ? <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: SEPIA }}>{l.subtitulo}</div> : null}
              <div style={{ fontFamily: TEXTO, fontSize: 28, color: "#4A3E2C", marginTop: 10 }}>{l.autor}</div>
            </div>
            {/* régua: todos os livros na mesma escala; o deste slide aceso */}
            <div style={{ position: "absolute", left: M, right: M, top: 860 }}>
              {ordem.map((o) => (
                <div key={o.numero} style={{ display: "flex", alignItems: "center", gap: 18, height: 34 }}>
                  <div style={{ width: 70, fontFamily: TITULO, fontWeight: 600, fontSize: 20, color: o.numero === l.numero ? TINTA : "rgba(30,27,21,0.4)" }}>nº {o.numero}</div>
                  <div style={{ height: o.numero === l.numero ? 18 : 8, width: `${((o.paginas ?? 0) / max) * 760}px`, background: o.numero === l.numero ? "#7A4E1C" : "rgba(107,78,42,0.3)", borderRadius: 4 }} />
                </div>
              ))}
            </div>
            <div style={{ position: "absolute", left: M, right: M, top: 1100, fontFamily: TEXTO, fontStyle: "italic", fontSize: 32, color: "#3A3226" }}>{l.chamada}</div>
          </Slide>
        );
      })}
      {/* 8 · chamada */}
      <Slide i={7}>
        <div style={{ position: "absolute", left: M, right: M, top: 260, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 84, lineHeight: 1.04, color: TINTA }}>Qual você lê primeiro?</div>
          <div style={{ fontFamily: TEXTO, fontSize: 40, color: "#3A3226", marginTop: 40, lineHeight: 1.4 }}>Comente o número</div>
          <div style={{ display: "inline-block", marginTop: 20, padding: "6px 44px 12px", border: `3px solid ${TINTA}`, fontFamily: TITULO, fontWeight: 700, fontSize: 110, color: TINTA }}>01 a 06</div>
          <div style={{ fontFamily: TEXTO, fontSize: 34, color: "#3A3226", marginTop: 30 }}>e eu te mando o link da amostra grátis no direct.</div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 28, letterSpacing: "0.24em", textTransform: "uppercase", color: SEPIA, marginTop: 50 }}>Salve para a sua lista</div>
        </div>
        <div style={{ position: "absolute", left: 20, right: 20, top: 820, display: "flex", justifyContent: "center" }}>
          {ordem.map((l, k) => (
            <div key={l.numero} style={{ width: 170, height: 300, display: "flex", justifyContent: "center" }}>
              <div style={{ transform: "scale(0.5)", transformOrigin: "50% 0" }}>
                <Livro3D livro={l} src={capaLocal(l)} largura={280} inicio={-400} angulo={k < 3 ? 24 : -24} />
              </div>
            </div>
          ))}
        </div>
      </Slide>
      {Array.from({ length: N }).map((_, k) => (
        <Marca key={k} n={k + 1} total={N} claro />
      ))}
      <Grao forca={0.08} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 04 · citação: Turmalin
export const CitacaoTurmalin: React.FC = () => {
  const l = livroPorNumero("05");
  return (
    <AbsoluteFill style={{ background: "#050807" }}>
      <Gravura nome="Turmalin_T08_aposento_subterraneo" cor="#2A3A33" estilo={{ position: "absolute", left: 60, right: 60, top: 140, height: 760 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 55%, rgba(5,8,7,0.2), #050807 85%)" }} />
      <div style={{ position: "absolute", left: M, top: 70, fontFamily: TITULO, fontSize: 340, lineHeight: 1, color: CARMIM, opacity: 0.85 }}>“</div>
      <div style={{ position: "absolute", left: M, right: M, top: 380, fontFamily: TITULO, fontWeight: 500, fontSize: 92, lineHeight: 1.08, color: "#F2ECDD" }}>
        A turmalina é escura, e o que aqui se conta é <i style={{ color: COR.dourado }}>muito escuro.</i>
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 860, display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ width: 90, height: 2, background: COR.dourado }} />
        <div style={{ fontFamily: TEXTO, fontSize: 32, color: "#CFC4AA", lineHeight: 1.35 }}>
          A primeira linha de <i>Turmalin</i>, de Adalbert Stifter
          <br />
          tradução de {l.tradutor}
        </div>
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 1060, fontFamily: TITULO, fontWeight: 600, fontSize: 28, letterSpacing: "0.22em", textTransform: "uppercase", color: COR.dourado }}>
        Comente TURMALINA · nº 05 na bio
      </div>
      <Marca n={1} total={1} dica="" />
      <Grao forca={0.12} />
    </AbsoluteFill>
  );
};

export const BLOCO1 = [
  { id: "catalogo-pelo-numero", slides: 1, componente: Catalogo, largura: L, altura: A },
  { id: "sabia-dostoievski-24", slides: 1, componente: Sabia24, largura: L, altura: A },
  { id: "livros-do-curto-ao-longo", slides: CURTOS_SLIDES, componente: LivrosCurtos, largura: L, altura: A },
  { id: "citacao-turmalin", slides: 1, componente: CitacaoTurmalin, largura: L, altura: A },
];
