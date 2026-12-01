import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Grao } from "../doc/efeitos";
import type { Narracao } from "../doc/narracao";
import { SFX, Som, Trilha } from "../doc/som";
import { COR, FPS, TEXTO, TITULO, clamp } from "../doc/tema";
import { NARRACOES } from "../narracao";
import reels from "../reels.json";
import { Folha } from "./FolheiaVivo";
import { type Chave, naCurva, rampa } from "./LivroVivo";
import { Ambiente, Livro, texturaCapa } from "./cena3d";
import { madeira, paginaGravura, paginaTexto, useImagens } from "./papel";

// "Um conto de Natal em 73 páginas", refeito pelas regras do gancho
// (docs/PLANO_INSTAGRAM.md): no quadro 0 o livro já está aberto, claro, com as
// gravuras à vista e a frase inteira na tela; a voz começa no segundo 0; uma
// página vira aos 2,3 s e três a cada fala; acaba no livro de pé, sem vinheta.
// Duas aberturas: bergkristall-73-a (o conflito) e bergkristall-73-b (a promessa).

type Reel = { id: string; trilha?: string };
const REELS = (reels as { reels?: Reel[] }).reels ?? (reels as unknown as Reel[]);
export const IDS_FOLHEIA_GANCHO = ["bergkristall-73-a", "bergkristall-73-b"];

const TXT = [
  "Nossa Igreja celebra diversas festas que tocam o coração. Dificilmente se pode imaginar algo mais gracioso que o Pentecostes, e dificilmente algo mais sério e mais sagrado que a Páscoa. A tristeza e a melancolia da Semana Santa, e depois a solenidade do domingo, nos acompanham pela vida.",
  "Uma das mais belas festas a Igreja celebra quase no meio do inverno, quando as noites são quase as mais longas e os dias os mais curtos, quando o sol incide mais obliquamente sobre nossas paragens e a neve cobre todos os campos: a festa do Natal.",
];
// cada folha: [frente, verso]. No quadro 0: montanha na página de cima, as crianças na de baixo.
const GUARDA = "B01_montanha";
const FOLHAS: [string, string][] = [
  ["B03_irmaos_caminho", "B04_cafe_pao"],
  ["B05_marco_neve", "T"],
  ["T", "T"],
  ["T", "B06_irmaos_neve"],
  ["B07_gelo", "T"],
  ["T", "T"],
  ["T", "B08_abrigo_rocha"],
  ["B09_bandeira_resgate", "T"],
];
const GRAV = [...new Set([GUARDA, ...FOLHAS.flat()].filter((x) => x !== "T"))];
const arq = (g: string) => `ilustracoes/mascaras/Bergkristall_${g}.webp`;
const suave = Easing.bezier(0.16, 1, 0.3, 1);

const plano = (id: string) => {
  const nar = NARRACOES[id] as Narracao;
  const ini = (b: string) => (nar.batidas.find((x) => x.id === b) as { inicio: number }).inicio;
  const grupo = (t0: number): [number, number][] => [0, 0.2, 0.4].map((d) => [t0 + d, 0.5]);
  // uma virada sozinha aos 2,3 s (mudança visual cedo) e três a cada fala nova
  const viradas: [number, number][] = [[2.3, 0.6], ...grupo(ini("l1") - 0.15), ...grupo(ini("l2") - 0.15)];
  const fim = Math.round(nar.duracao * FPS) + 40;
  return { nar, viradas, tFecha: ini("livro") - 0.45, tLivro: ini("livro"), tChamada: ini("chamada"), fim };
};
export const quadrosFolheiaGancho = (id: string) => plano(id).fim;

const Cena: React.FC<{ t: number; id: string; imgs: Record<string, HTMLImageElement> }> = ({ t, id, imgs }) => {
  const { camera } = useThree();
  const { viradas, tFecha } = plano(id);
  const tx = React.useMemo(() => {
    let ordem = 0;
    const pagina = (c: string, k: string) => {
      const n = String(Math.round(5 + ordem * 4.2));
      ordem++;
      return c === "T" ? paginaTexto({ cabeca: ordem % 2 ? "Bergkristall" : "Adalbert Stifter", texto: `${TXT[ordem % 2]} ${TXT[(ordem + 1) % 2]}`, folio: n, semente: `f${k}` }) : paginaGravura(imgs[arq(c)], n, `g${k}`);
    };
    return {
      mesa: madeira(),
      capa: texturaCapa(imgs["capas/06-bergkristall.jpg"]),
      guarda: paginaGravura(imgs[arq(GUARDA)], "3", "guarda"),
      folhas: FOLHAS.map(([a, b], i) => [pagina(a, `${i}a`), pagina(b, `${i}b`)] as const),
    };
  }, [imgs]);

  const CAM: Chave[] = [
    { t: 0, pos: [0.05, 1.08, 0.9], alvo: [0, 0, 0.06] },
    { t: tFecha * 0.5, pos: [-0.04, 1.14, 0.8], alvo: [0, 0, 0.04] },
    { t: tFecha, pos: [0.02, 1.1, 0.95], alvo: [0, 0.02, 0.12] },
    { t: tFecha + 1.9, pos: [0, 0.6, 1.95], alvo: [0, 0.5, 0.5] },
    { t: tFecha + 12, pos: [0, 0.58, 1.92], alvo: [0, 0.5, 0.5] },
  ];
  const p = naCurva(CAM, t, "pos");
  const a = naCurva(CAM, t, "alvo");
  camera.position.set(p[0] + Math.sin(t * 0.5) * 0.006, p[1], p[2] + Math.sin(t * 0.7) * 0.004);
  camera.lookAt(a[0], a[1], a[2]);

  const q = viradas.map(([t0, dur]) => rampa(t, t0, t0 + dur, Easing.inOut(Easing.sin)));
  const pousadas = q.filter((x) => x >= 1).length;
  const parada = q.findIndex((x) => x <= 0);
  const baixo = tx.folhas[parada < 0 ? FOLHAS.length - 1 : parada][0];
  const fundo = pousadas ? tx.folhas[pousadas - 1][1] : tx.guarda;
  const fecha = rampa(t, tFecha, tFecha + 0.8);
  const dePe = rampa(t, tFecha + 0.8, tFecha + 1.9, Easing.out(Easing.back(1.1)));
  return (
    <>
      <Ambiente t={t} mesa={tx.mesa} fecho={dePe} vela={[-0.4, 0, -0.25]} />
      <Livro tampa={-90 + fecha * 180} dePe={dePe} baixo={baixo} fundo={fundo} capa={tx.capa}>
        {fecha < 0.05 ? q.map((x, i) => (x > 0 && x < 1 ? <Folha key={i} q={Math.round(x * 400) / 400} frente={tx.folhas[i][0]} verso={tx.folhas[i][1]} /> : null)) : null}
      </Livro>
    </>
  );
};

/** A fala do momento, grande, com a palavra dita em dourado. No quadro 0 já está inteira na tela. */
const Fala: React.FC<{ t: number; nar: Narracao; ate: number }> = ({ t, nar, ate }) => {
  if (t >= ate) {
    return null;
  }
  const k = Math.max(0, nar.batidas.findIndex((b, i) => t < (nar.batidas[i + 1]?.inicio ?? 1e9)));
  const b = nar.batidas[k];
  const palavras = nar.palavras.slice(b.palavras[0], b.palavras[1]);
  const n = palavras.length;
  const entra = k === 0 ? 1 : interpolate(t, [b.inicio - 0.04, b.inicio + 0.12], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 64, right: 64, top: 250, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: n > 13 ? 92 : n > 9 ? 104 : 120, lineHeight: 1.04, color: "#FFFFFF", opacity: entra, transform: `translateY(${(1 - entra) * 16}px)`, textShadow: "0 4px 30px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,0.9), 0 0 3px #000" }}>
      {palavras.map((w, i) => (
        <span key={i} style={{ color: t >= w.inicio - 0.03 && t < w.fim + 0.08 ? COR.dourado : "#FFFFFF", display: "inline-block", margin: "0 0.12em" }}>
          {w.t}
        </span>
      ))}
    </div>
  );
};

export const FolheiaGancho: React.FC<{ reel: string }> = ({ reel: id }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const { width, height } = useVideoConfig();
  const { nar, viradas, tFecha, tLivro, tChamada } = plano(id);
  const reel = REELS.find((x) => x.id === id) as Reel;
  const imgs = useImagens([...GRAV.map(arq), "capas/06-bergkristall.jpg"]);
  const pagina = Math.round(interpolate(t, [0, tFecha], [1, 73], clamp));
  const cta = interpolate(t, [tChamada - 0.1, tChamada + 0.4], [0, 1], { ...clamp, easing: suave });
  return (
    <AbsoluteFill style={{ background: "#0B0806", fontVariantNumeric: "lining-nums" }}>
      {imgs ? (
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40, near: 0.05, far: 30 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.6 }}>
          <Cena t={t} id={id} imgs={imgs} />
        </ThreeCanvas>
      ) : null}

      {/* sombra atrás da fala, para o texto branco ler bem sobre a página clara */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,5,3,0.86) 0%, rgba(8,5,3,0.74) 30%, rgba(8,5,3,0) 44%)", opacity: interpolate(t, [tFecha, tFecha + 0.5], [1, 0], clamp) }} />
      <Fala t={t} nar={nar} ate={tLivro} />
      {/* contador de páginas: corre até 73 junto com o folhear */}
      <div style={{ position: "absolute", left: 60, top: 1500, opacity: interpolate(t, [tFecha - 0.2, tFecha + 0.3], [1, 0], clamp), textShadow: "0 3px 18px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.9)" }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.3em", color: "#F4EBD7" }}>PÁGINA</div>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 150, lineHeight: 0.95, color: COR.douradoClaro }}>{pagina}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 40, color: "#F4EBD7" }}>de 73</div>
      </div>

      <div style={{ position: "absolute", left: 60, right: 60, top: 150, textAlign: "center", opacity: interpolate(t, [tLivro + 0.2, tLivro + 0.7, tChamada - 0.15, tChamada + 0.1], [0, 1, 1, 0], clamp) }}>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 124, lineHeight: 1, color: "#F4EBD7", textShadow: "0 6px 40px rgba(0,0,0,0.8)" }}>Bergkristall</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 46, color: COR.douradoClaro, marginTop: 16, textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>Adalbert Stifter · 73 páginas · direto do alemão</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", opacity: cta, transform: `translateY(${(1 - cta) * -40}px)` }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, letterSpacing: "0.22em", color: "#F4EBD7", textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>COMENTE</div>
        <div style={{ display: "inline-block", marginTop: 10, padding: "4px 54px 12px", background: "#0B2A4E", borderRadius: 14, transform: `scale(${1 + 0.03 * Math.sin((t - tChamada) * 6)}) rotate(-2deg)`, boxShadow: "0 18px 50px rgba(0,0,0,0.6), inset 0 0 0 3px rgba(191,228,255,0.6)" }}>
          <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 164, lineHeight: 1, color: "#E6F5FF", letterSpacing: "0.04em" }}>CRISTAL</span>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 50, color: "#F4EBD7", marginTop: 30, opacity: interpolate(t, [tChamada + 0.5, tChamada + 0.9], [0, 1], clamp), textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>
          e receba a <b style={{ color: COR.douradoClaro }}>amostra grátis</b> · nº 06 na bio
        </div>
        <Img src={staticFile("marca/escaravelho_logo_dourado_transparente.svg")} style={{ width: 170, marginTop: 26, opacity: 0.9 }} />
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.4))", pointerEvents: "none" }} />
      <Grao intensidade={0.05} />

      <Trilha arquivo={reel.trilha ?? "audio/musica/goldberg-aria.mp3"} falas={[{ inicio: 0, fim: Math.round(nar.duracao * FPS) }]} volume={0.5} sobVoz={0.28} />
      <Som arquivo={nar.arquivo} em={0} />
      {viradas.map(([t0], i) => (
        <Som key={i} arquivo={`audio/sfx/papel/bookFlip${(i % 3) + 1}.ogg`} em={t0 * FPS} volume={0.3} />
      ))}
      <Som arquivo="audio/sfx/papel/bookClose.ogg" em={(tFecha + 0.4) * FPS} volume={0.55} />
      <Som arquivo={SFX.livro} em={(tFecha + 1.7) * FPS} volume={0.4} />
    </AbsoluteFill>
  );
};
