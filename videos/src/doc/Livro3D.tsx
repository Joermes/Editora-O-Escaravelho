import React from "react";
import { Easing, Img, interpolate, useCurrentFrame } from "remotion";
import { COR, TITULO, clamp, type Livro } from "./tema";

// Livro em 3D (CSS 3D): capa na frente, lombada com título, bloco de páginas
// com as folhas aparentes, contracapa. Espessura proporcional às páginas
// (papel de ~0,057 mm por página num livro de 6×9 pol.). Entra girando,
// assenta num ângulo de três quartos e respira devagar; a luz varre a capa
// e o sombreamento de cada face acompanha o giro.

type Props = {
  livro: Livro;
  src?: string;
  /** Largura da capa em px. */
  largura?: number;
  /** Quadro (relativo à Sequence) em que o livro começa a entrar. */
  inicio?: number;
  /** Ângulo final (graus; positivo mostra a lombada, à esquerda). */
  angulo?: number;
};

export const Livro3D: React.FC<Props> = ({ livro, src, largura = 500, inicio = 0, angulo = 40 }) => {
  const f = useCurrentFrame() - inicio;
  const altura = largura * 1.5;
  const paginas = (livro as Livro & { paginas?: number }).paginas ?? 120;
  const espessura = Math.max(largura * 0.035, (largura * paginas * 0.0572) / 152.4);

  const mola = Easing.bezier(0.16, 1, 0.3, 1);
  const entra = interpolate(f, [0, 40], [0, 1], { ...clamp, easing: mola });
  const respira = Math.sin(f / 45) * 4;
  const giro = interpolate(entra, [0, 1], [angulo - 70, angulo]) + respira * entra;
  const inclina = interpolate(entra, [0, 1], [14, 6]) + Math.sin(f / 60 + 1) * 1.5;
  const sobe = (1 - entra) * 220 + Math.sin(f / 50) * 6;
  const varre = interpolate(f, [30, 80], [-40, 140], clamp);

  // luz vinda da direita: a capa clareia quando gira para ela, a lombada escurece
  const rad = (giro * Math.PI) / 180;
  const luzCapa = 0.1 + 0.2 * Math.max(0, Math.cos(rad));
  const luzLombada = 0.45 - 0.2 * Math.max(0, Math.sin(rad));

  const face: React.CSSProperties = { position: "absolute", left: 0, top: 0, backfaceVisibility: "hidden" };
  const meia = espessura / 2;

  return (
    <div style={{ position: "relative", width: largura, height: altura + 120, perspective: 1500, opacity: Math.min(1, entra * 1.6) }}>
      {/* sombra no chão */}
      <div
        style={{
          position: "absolute",
          left: largura * 0.05,
          top: altura + 40,
          width: largura * 0.95,
          height: 60,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,0,0,0.65), rgba(0,0,0,0) 70%)",
          filter: "blur(10px)",
          transform: `scaleX(${0.85 + 0.15 * Math.cos(rad)})`,
          opacity: entra,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: largura,
          height: altura,
          transformStyle: "preserve-3d",
          transform: `translateY(${sobe}px) rotateX(${inclina}deg) rotateY(${giro}deg)`,
        }}
      >
        {/* capa */}
        <div style={{ ...face, width: largura, height: altura, transform: `translateZ(${meia}px)`, overflow: "hidden", borderRadius: "2px 4px 4px 2px" }}>
          {src ? <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /> : <div style={{ width: "100%", height: "100%", background: COR.verdeMedio }} />}
          {/* vinco da dobra e sombreamento */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,0.35) 0%, rgba(255,255,255,0.18) 2.2%, rgba(0,0,0,0.12) 4%, rgba(0,0,0,0) 9%)" }} />
          <div style={{ position: "absolute", inset: 0, background: `rgba(255,248,230,${luzCapa})`, mixBlendMode: "soft-light" }} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(115deg, rgba(255,255,255,0) ${varre - 14}%, rgba(255,245,225,0.45) ${varre}%, rgba(255,255,255,0) ${varre + 14}%)`,
              mixBlendMode: "screen",
            }}
          />
        </div>
        {/* contracapa */}
        <div style={{ ...face, width: largura, height: altura, background: COR.verde, transform: `rotateY(180deg) translateZ(${meia}px)` }} />
        {/* lombada (esquerda) */}
        <div
          style={{
            ...face,
            width: espessura,
            height: altura,
            left: largura / 2 - meia,
            transform: `rotateY(-90deg) translateZ(${largura / 2}px)`,
            background: `linear-gradient(90deg, ${COR.verdeFundo}, ${COR.verde} 30%, ${COR.verde} 70%, ${COR.verdeFundo})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {espessura > 22 ? (
            <div
              style={{
                transform: "rotate(90deg)",
                whiteSpace: "nowrap",
                fontFamily: TITULO,
                fontWeight: 600,
                fontSize: Math.min(espessura * 0.5, 30),
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: COR.dourado,
              }}
            >
              {livro.titulo}
            </div>
          ) : null}
          <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${luzLombada})` }} />
        </div>
        {/* bloco de páginas (direita) */}
        <div
          style={{
            ...face,
            width: espessura - 6,
            height: altura - 8,
            top: 4,
            left: largura / 2 - meia + 3,
            transform: `rotateY(90deg) translateZ(${largura / 2 - 4}px)`,
            background: `repeating-linear-gradient(90deg, #EDE3CC 0 1.6px, #D9CCB0 1.6px 2.4px)`,
            boxShadow: "inset 0 0 12px rgba(0,0,0,0.35)",
          }}
        />
        {/* topo e pé das páginas */}
        {[-1, 1].map((lado) => (
          <div
            key={lado}
            style={{
              ...face,
              width: largura - 6,
              height: espessura - 6,
              left: 0,
              top: altura / 2 - meia + 3,
              transform: `rotateX(${lado * 90}deg) translateZ(${altura / 2 - 4}px)`,
              background: `repeating-linear-gradient(0deg, #EDE3CC 0 1.6px, #D9CCB0 1.6px 2.4px)`,
              boxShadow: "inset 0 0 10px rgba(0,0,0,0.3)",
            }}
          />
        ))}
      </div>
    </div>
  );
};
