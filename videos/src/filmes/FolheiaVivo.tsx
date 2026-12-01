import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Grao } from "../doc/efeitos";
import { Legenda, type Narracao } from "../doc/narracao";
import { VINHETA_CURTA_S, VinhetaCurta } from "../doc/pecas";
import { SFX, Som, Trilha } from "../doc/som";
import { COR, FPS, TEXTO, TITULO, clamp } from "../doc/tema";
import narracao from "../narracao/bergkristall-73.json";
import { type Chave, D, TOPO, W, naCurva, rampa } from "./LivroVivo";
import { Ambiente, Livro, texturaCapa } from "./cena3d";
import { madeira, paginaGravura, paginaTexto, useImagens } from "./papel";

// "Um conto de Natal em 73 páginas": o livro visto de cima, folheado do
// começo ao fim. As folhas viram com curvatura, as gravuras da edição passam
// e o contador de páginas corre até 73. Formato diferente do pop-up: aqui o
// livro é só livro. Sinopse: livros.json. Texto das páginas: o começo do conto.

const NAR = narracao as Narracao;
const FIM = Math.round(NAR.duracao * FPS) + 16;
export const FOLHEIA_QUADROS = FIM + Math.round(VINHETA_CURTA_S * FPS);

const TXT = [
  "Nossa Igreja celebra diversas festas que tocam o coração. Dificilmente se pode imaginar algo mais gracioso que o Pentecostes, e dificilmente algo mais sério e mais sagrado que a Páscoa. A tristeza e a melancolia da Semana Santa, e depois a solenidade do domingo, nos acompanham pela vida.",
  "Uma das mais belas festas a Igreja celebra quase no meio do inverno, quando as noites são quase as mais longas e os dias os mais curtos, quando o sol incide mais obliquamente sobre nossas paragens e a neve cobre todos os campos: a festa do Natal.",
];
// cada folha: [frente, verso]; "T" = página de texto, senão o nome da gravura
const FOLHAS: [string, string][] = [
  ["T", "B01_montanha"],
  ["B02_sapato_sapateiro", "T"],
  ["T", "B04_cafe_pao"],
  ["B03_irmaos_caminho", "T"],
  ["B05_marco_neve", "T"],
  ["T", "B06_irmaos_neve"],
  ["B07_gelo", "T"],
  ["T", "T"],
  ["T", "B08_abrigo_rocha"],
  ["B09_bandeira_resgate", "T"],
  ["T", "T"],
  ["T", "B10_arvore_natal"],
  ["T", "T"],
];
// quando cada folha começa a virar (s) e quanto dura
const VIRADAS: [number, number][] = [
  [0.5, 0.75],
  [1.3, 0.75],
  [2.2, 0.75],
  [7.15, 0.6],
  [7.55, 0.6],
  [7.95, 0.6],
  [10.75, 0.6],
  [11.1, 0.6],
  [11.45, 0.6],
  [14.1, 0.55],
  [14.4, 0.55],
  [14.7, 0.55],
];
const T = { fecha: 15.75, livro: 16.32, chamada: 18.8 };
const GRAV = [...new Set(FOLHAS.flat().filter((x) => x !== "T"))];
const arq = (g: string) => `ilustracoes/mascaras/Bergkristall_${g}.webp`;

const suave = Easing.bezier(0.16, 1, 0.3, 1);

/** Folha curva: a ponta atrasa em relação à lombada enquanto vira. */
const folha = (q: number, verso: boolean) => {
  const M = 16;
  const L = D - 0.008;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const teta = q * Math.PI;
  const curva = Math.sin(q * Math.PI) * 1.15;
  let y = 0;
  let z = 0;
  for (let i = 0; i <= M; i++) {
    const s = i / M;
    pos.push(-W / 2, y, z, W / 2, y, z);
    uv.push(0, verso ? s : 1 - s, 1, verso ? s : 1 - s);
    const fi = Math.max(0, Math.min(Math.PI, teta - curva * (s - 0.15)));
    z += (Math.cos(fi) * L) / M;
    y += (Math.sin(fi) * L) / M;
    if (i < M) {
      const a = 2 * i;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

export const Folha: React.FC<{ q: number; frente: THREE.Texture; verso: THREE.Texture }> = ({ q, frente, verso }) => {
  const gf = React.useMemo(() => folha(q, false), [q]);
  const gv = React.useMemo(() => folha(q, true), [q]);
  return (
    <group position={[0, TOPO + 0.002, 0]}>
      {/* sem sombra rente às páginas: ela piscaria no instante em que a folha pousa */}
      <mesh geometry={gf} castShadow={q > 0.12 && q < 0.88} receiveShadow>
        <meshStandardMaterial map={frente} roughness={0.95} side={THREE.FrontSide} />
      </mesh>
      <mesh geometry={gv} receiveShadow>
        <meshStandardMaterial map={verso} roughness={0.95} side={THREE.BackSide} />
      </mesh>
    </group>
  );
};

const CAM: Chave[] = [
  { t: 0, pos: [0.28, 1.15, 1.5], alvo: [0, 0, 0.12] },
  { t: 3.2, pos: [0.02, 1.27, 0.86], alvo: [0, 0, 0.02] },
  { t: 6.4, pos: [0.04, 1.08, 0.84], alvo: [0, 0, 0.08] },
  { t: 9.8, pos: [-0.04, 1.1, 0.8], alvo: [0, 0, 0.06] },
  { t: 13.2, pos: [0.03, 1.06, 0.84], alvo: [0, 0, 0.06] },
  { t: 15.8, pos: [0, 1.15, 1.2], alvo: [0, 0.05, 0.22] },
  { t: 18.0, pos: [0, 0.6, 1.95], alvo: [0, 0.5, 0.5] },
  { t: 28, pos: [0, 0.58, 1.92], alvo: [0, 0.5, 0.5] },
];

const Cena: React.FC<{ t: number; imgs: Record<string, HTMLImageElement> }> = ({ t, imgs }) => {
  const { camera } = useThree();
  const tx = React.useMemo(() => {
    // 26 páginas impressas, numeradas de 3 a 73
    let ordem = 0;
    const pagina = (c: string, k: string) => {
      const n = String(Math.round(3 + ordem * 2.8));
      ordem++;
      return c === "T" ? paginaTexto({ cabeca: ordem % 2 ? "Bergkristall" : "Adalbert Stifter", texto: `${TXT[ordem % 2]} ${TXT[(ordem + 1) % 2]}`, folio: n, semente: `f${k}` }) : paginaGravura(imgs[arq(c)], n, `g${k}`);
    };
    return {
      mesa: madeira(),
      capa: texturaCapa(imgs["capas/06-bergkristall.jpg"]),
      folhas: FOLHAS.map(([a, b], i) => [pagina(a, `${i}a`), pagina(b, `${i}b`)] as const),
      guarda: paginaTexto({ cabeca: "O Escaravelho", titulo: "Bergkristall", texto: "", folio: "", semente: "guarda" }),
    };
  }, [imgs]);

  const p = naCurva(CAM, t, "pos");
  const a = naCurva(CAM, t, "alvo");
  camera.position.set(p[0] + Math.sin(t * 0.5) * 0.006, p[1], p[2] + Math.sin(t * 0.7) * 0.004);
  camera.lookAt(a[0], a[1], a[2]);

  const q = VIRADAS.map(([t0, dur]) => rampa(t, t0, t0 + dur, Easing.inOut(Easing.sin)));
  const viradas = q.filter((x) => x >= 1).length; // folhas já pousadas do outro lado
  const emCurso = q.findIndex((x) => x < 1); // primeira folha ainda do lado de cá (ou virando)
  const proxima = emCurso < 0 ? FOLHAS.length - 1 : emCurso;
  // debaixo das folhas que estão no ar: a primeira folha ainda parada
  const parada = q.findIndex((x) => x <= 0);
  const baixo = tx.folhas[parada < 0 ? FOLHAS.length - 1 : parada][0];
  const fundo = viradas ? tx.folhas[viradas - 1][1] : tx.guarda;
  const fecha = rampa(t, T.fecha, T.fecha + 0.9);
  const dePe = rampa(t, T.fecha + 0.95, T.fecha + 2.2, Easing.out(Easing.back(1.1)));
  void proxima;

  return (
    <>
      <Ambiente t={t} mesa={tx.mesa} fecho={dePe} vela={[-0.4, 0, -0.25]} />
      <Livro tampa={-90 + fecha * 180} dePe={dePe} baixo={baixo} fundo={fundo} capa={tx.capa}>
        {fecha < 0.05
          ? q.map((x, i) => (x > 0 && x < 1 ? <Folha key={i} q={Math.round(x * 400) / 400} frente={tx.folhas[i][0]} verso={tx.folhas[i][1]} /> : null))
          : null}
      </Livro>
    </>
  );
};

export const FolheiaVivo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const { width, height } = useVideoConfig();
  const imgs = useImagens([...GRAV.map(arq), "capas/06-bergkristall.jpg"]);
  const pagina = Math.round(interpolate(t, [0.5, 3.0, 7.15, 8.6, 10.75, 12.1, 14.1, 15.4], [1, 14, 14, 36, 36, 58, 58, 73], clamp));
  const cta = interpolate(t, [T.chamada - 0.1, T.chamada + 0.5], [0, 1], { ...clamp, easing: suave });
  const abre = interpolate(t, [0.2, 0.8, 2.9, 3.4], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#0B0806", fontVariantNumeric: "lining-nums" }}>
      {imgs ? (
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40, near: 0.05, far: 30 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.32 }}>
          <Cena t={t} imgs={imgs} />
        </ThreeCanvas>
      ) : null}

      {/* abertura: o número */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 30% at 50% 17%, rgba(8,5,3,0.82), rgba(8,5,3,0) 75%)", opacity: abre }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", opacity: abre, transform: `scale(${0.92 + 0.08 * abre})` }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontStyle: "italic", fontSize: 76, color: "#F4EBD7", textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>Um conto de Natal em</div>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 330, lineHeight: 0.86, color: COR.douradoClaro, textShadow: "0 0 70px rgba(255,214,150,0.5), 0 8px 30px rgba(0,0,0,0.7)" }}>73</div>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, letterSpacing: "0.3em", color: "#F4EBD7", textShadow: "0 4px 30px rgba(0,0,0,0.9)" }}>PÁGINAS</div>
      </div>
      {/* contador de páginas: corre até 73 junto com o folhear */}
      <div style={{ position: "absolute", right: 60, top: 150, textAlign: "right", opacity: interpolate(t, [3.2, 3.7, T.fecha, T.fecha + 0.5], [0, 1, 1, 0], clamp) }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.3em", color: "#F4EBD7", opacity: 0.8 }}>PÁGINA</div>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 150, lineHeight: 0.95, color: COR.douradoClaro, textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>{pagina}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 40, color: "#F4EBD7", opacity: 0.85 }}>de 73</div>
        <div style={{ marginTop: 12, marginLeft: "auto", width: 230, height: 6, background: "rgba(244,235,215,0.25)" }}>
          <div style={{ width: `${(pagina / 73) * 100}%`, height: 6, background: COR.dourado }} />
        </div>
      </div>

      <div style={{ position: "absolute", left: 60, right: 60, top: 150, textAlign: "center", opacity: interpolate(t, [T.livro + 0.3, T.livro + 0.9, T.chamada - 0.2, T.chamada + 0.2], [0, 1, 1, 0], clamp) }}>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 124, lineHeight: 1, color: "#F4EBD7", textShadow: "0 6px 40px rgba(0,0,0,0.8)" }}>Bergkristall</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 46, color: COR.douradoClaro, marginTop: 16, textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>Adalbert Stifter · 73 páginas · direto do alemão</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", opacity: cta, transform: `translateY(${(1 - cta) * -50}px)` }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, letterSpacing: "0.22em", color: "#F4EBD7", textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>COMENTE</div>
        <div style={{ display: "inline-block", marginTop: 10, padding: "4px 54px 12px", background: "#0B2A4E", borderRadius: 14, transform: `scale(${1 + 0.03 * Math.sin((t - T.chamada) * 6)}) rotate(-2deg)`, boxShadow: "0 18px 50px rgba(0,0,0,0.6), inset 0 0 0 3px rgba(191,228,255,0.6)" }}>
          <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 164, lineHeight: 1, color: "#E6F5FF", letterSpacing: "0.04em" }}>CRISTAL</span>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 50, color: "#F4EBD7", marginTop: 34, opacity: interpolate(t, [T.chamada + 0.9, T.chamada + 1.4], [0, 1], clamp), textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>
          e receba a <b style={{ color: COR.douradoClaro }}>amostra grátis</b> · nº 06 na bio
        </div>
      </div>

      {f >= FIM - 6 || t > T.chamada - 0.3 ? null : <div style={{ position: "absolute", left: 60, top: 96, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, opacity: 0.85 }}>O Escaravelho · nº 06</div>}
      {f >= FIM - 6 ? null : <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${(f / FOLHEIA_QUADROS) * 100}%`, background: COR.dourado }} />}
      <Legenda narracao={NAR} y={1600} ate={FIM} ocultar={[[0, Math.round(3.4 * FPS)], [Math.round(T.livro * FPS), FIM]]} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 66% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))", pointerEvents: "none" }} />
      <Grao intensidade={0.06} />
      <Sequence from={FIM - 6}>
        <VinhetaCurta />
      </Sequence>

      <Trilha arquivo="audio/musica/goldberg-aria.mp3" falas={[{ inicio: 0, fim: Math.round(NAR.duracao * FPS) }]} volume={0.5} sobVoz={0.28} />
      <Som arquivo={NAR.arquivo} em={0} />
      {VIRADAS.map(([t0], i) => (
        <Som key={i} arquivo={`audio/sfx/papel/bookFlip${(i % 3) + 1}.ogg`} em={t0 * FPS} volume={0.3} />
      ))}
      <Som arquivo="audio/sfx/papel/bookClose.ogg" em={(T.fecha + 0.5) * FPS} volume={0.55} />
      <Som arquivo={SFX.livro} em={(T.fecha + 2.0) * FPS} volume={0.4} />
    </AbsoluteFill>
  );
};
