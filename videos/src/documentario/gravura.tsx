import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

// Gravura viva: uma gravura de época separada em planos por máscaras traçadas à
// mão (polígonos em frações da imagem). A câmera anda e cada plano acompanha
// uma fração do movimento (parallax 2.5D); os recortes ganham uma sombra leve,
// como papel sobre papel. O fundo é a gravura inteira, um pouco desfocada sob
// os recortes para o deslocamento não revelar a duplicata.

export type Recorte = { pontos: number[][]; z: number; nome?: string };
export type Gravura = { arquivo: string; largura: number; altura: number; recortes: Recorte[] };

export const GRAVURAS: Record<string, Gravura> = {
  marley: {
    arquivo: "historia/carol/leech-marley.jpg",
    largura: 1360,
    altura: 1940,
    recortes: [
      { nome: "scrooge", z: 0.8, pontos: [[0.15, 0.81], [0.15, 0.62], [0.19, 0.5], [0.26, 0.42], [0.31, 0.45], [0.37, 0.51], [0.42, 0.6], [0.43, 0.79], [0.38, 0.82]] },
      { nome: "marley", z: 0.72, pontos: [[0.67, 0.87], [0.66, 0.62], [0.68, 0.5], [0.71, 0.43], [0.77, 0.42], [0.81, 0.47], [0.85, 0.56], [0.88, 0.72], [0.86, 0.85], [0.78, 0.88]] },
    ],
  },
  "natal-presente": {
    arquivo: "historia/carol/leech-natal-presente.jpg",
    largura: 1360,
    altura: 1940,
    recortes: [
      { nome: "espirito", z: 0.82, pontos: [[0.19, 0.2], [0.23, 0.01], [0.31, 0.01], [0.31, 0.18], [0.37, 0.2], [0.49, 0.22], [0.63, 0.35], [0.67, 0.42], [0.61, 0.48], [0.67, 0.66], [0.58, 0.73], [0.3, 0.73], [0.19, 0.62], [0.17, 0.4]] },
      { nome: "scrooge", z: 0.78, pontos: [[0.77, 0.79], [0.76, 0.5], [0.79, 0.41], [0.83, 0.34], [0.87, 0.39], [0.91, 0.52], [0.93, 0.77], [0.86, 0.81]] },
      { nome: "mesa", z: 0.62, pontos: [[0.03, 0.93], [0.05, 0.73], [0.3, 0.69], [0.55, 0.71], [0.83, 0.77], [0.85, 0.93]] },
    ],
  },
  fezziwig: {
    arquivo: "historia/carol/leech-fezziwig.jpg",
    largura: 1360,
    altura: 1940,
    recortes: [
      { nome: "danca", z: 0.75, pontos: [[0.15, 0.77], [0.17, 0.55], [0.24, 0.44], [0.33, 0.42], [0.41, 0.46], [0.5, 0.51], [0.56, 0.43], [0.65, 0.42], [0.73, 0.49], [0.79, 0.55], [0.73, 0.63], [0.69, 0.79], [0.58, 0.79], [0.5, 0.73], [0.47, 0.79]] },
    ],
  },
  "ultimo-espirito": {
    arquivo: "historia/carol/leech-ultimo-espirito.jpg",
    largura: 1360,
    altura: 1940,
    recortes: [
      { nome: "espirito", z: 0.8, pontos: [[0.19, 0.91], [0.19, 0.4], [0.23, 0.27], [0.3, 0.24], [0.37, 0.29], [0.41, 0.45], [0.43, 0.89]] },
      { nome: "scrooge", z: 0.7, pontos: [[0.57, 0.83], [0.59, 0.65], [0.63, 0.57], [0.7, 0.55], [0.77, 0.61], [0.81, 0.81]] },
    ],
  },
};

const poly = (pts: number[][]) => `polygon(${pts.map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(", ")})`;

/**
 * Desenha a gravura centrada no quadro, com câmera (x, y em px da gravura exibida; zoom).
 * `largura` = largura exibida da gravura em px; `tom` aplica um leve envelhecimento.
 */
export const GravuraViva: React.FC<{ id: string; camera: { x: number; y: number; zoom: number }; largura?: number; y0?: number; brilho?: number }> = ({ id, camera, largura = 1000, y0 = 0, brilho = 1 }) => {
  const g = GRAVURAS[id];
  const altura = (largura * g.altura) / g.largura;
  const src = staticFile(g.arquivo);
  const plano = (z: number, children: React.ReactNode, key?: string) => {
    const k = 1 / z;
    const s = 1 + (camera.zoom - 1) * k;
    return (
      <AbsoluteFill key={key} style={{ transform: `translate(${-camera.x * k}px, ${-camera.y * k}px) scale(${s})`, transformOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", left: (1080 - largura) / 2, top: (1920 - altura) / 2 + y0, width: largura, height: altura }}>{children}</div>
      </AbsoluteFill>
    );
  };
  const img: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", filter: `brightness(${brilho}) contrast(1.05) saturate(0.95)` };
  return (
    <AbsoluteFill>
      {plano(
        1.25,
        <>
          <Img src={src} style={img} />
          {/* sob os recortes, o fundo fica desfocado: o deslocamento não mostra a figura duplicada */}
          {g.recortes.map((r, i) => (
            <Img key={i} src={src} style={{ ...img, clipPath: poly(r.pontos), filter: `${img.filter} blur(6px) brightness(0.92)` }} />
          ))}
        </>,
        "fundo",
      )}
      {[...g.recortes]
        .sort((a, b) => b.z - a.z)
        .map((r) =>
          plano(
            r.z,
            <div style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 10px 14px rgba(40,25,8,0.45))" }}>
              <Img src={src} style={{ ...img, clipPath: poly(r.pontos) }} />
            </div>,
            r.nome,
          ),
        )}
    </AbsoluteFill>
  );
};
