import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Grao } from "../doc/efeitos";
import type { Narracao } from "../doc/narracao";
import { VINHETA_CURTA_S, VinhetaCurta } from "../doc/pecas";
import { SFX, Som, Trilha } from "../doc/som";
import { COR, FPS, TEXTO, TITULO, clamp } from "../doc/tema";
import narracao from "../narracao/medico-duplo.json";
import { type Chave, PopUp, naCurva, rampa } from "./LivroVivo";
import { Ambiente, Livro, LivroDeitado, texturaCapa } from "./cena3d";
import { Ano, Frase } from "./letreiros";
import { capaAntiga, cidadePapel, etiquetaPapel, funcionarioPapel, madeira, paginaLeitura, paginaTexto, useImagens } from "./papel";

// "Quarenta anos antes": a ponte O Médico e o Monstro → O Duplo, no livro
// pop-up em 3D. Um velho Stevenson de 1886 na mesa; o ano volta a 1846; o
// nosso livro se abre, Petersburgo se levanta em papel, e um funcionário de
// cartola encontra outro igual a ele, até no nome. Fatos: docs/fontes.md.
// Texto da página: docs/textos_traducao_russos.md (só até antes do [confira]).

const NAR = narracao as Narracao;
const FIM = Math.round(NAR.duracao * FPS) + 16;
export const DUPLO_VIVO_QUADROS = FIM + Math.round(VINHETA_CURTA_S * FPS);

const T = { anos: 3.56, abre: 4.4, sem: 8.67, um: 9.5, outro: 10.7, nome: 12.0, ninguem: 13.08, fecha: 14.5, livro: 14.95, chamada: 17.84 };
const TEXTO_PAGINA = "Faltava pouco para as oito da manhã quando o conselheiro titular Iákov Petróvitch Goliádkin despertou de um sono longo, bocejou, espreguiçou-se e abriu enfim de todo os olhos seus. Uns dois minutos, aliás, ficou ele imóvel na cama, como homem ainda não de todo seguro se acordou ou se dorme ainda, se é real e verdadeiro tudo o que agora se passa em volta dele, ou se é continuação de seus devaneios desordenados de sono.";

const suave = Easing.bezier(0.16, 1, 0.3, 1);
const salto = Easing.out(Easing.back(1.4));

const CAM: Chave[] = [
  { t: 0, pos: [-0.95, 0.66, 1.52], alvo: [-0.6, 0.07, 0.5] },
  { t: 3.3, pos: [-0.82, 0.54, 1.38], alvo: [-0.58, 0.08, 0.5] },
  { t: 5.6, pos: [-0.06, 1.3, 1.25], alvo: [0, 0.05, 0.15] },
  { t: 8.2, pos: [0.03, 0.54, 1.62], alvo: [0, 0.26, 0.1] },
  { t: 12.6, pos: [0.08, 0.34, 1.2], alvo: [0, 0.2, 0.2] },
  { t: 14.6, pos: [-0.05, 0.5, 1.5], alvo: [0, 0.26, 0.15] },
  { t: 16.6, pos: [0, 0.6, 1.95], alvo: [0, 0.5, 0.5] },
  { t: 26, pos: [0, 0.58, 1.92], alvo: [0, 0.5, 0.5] },
];

const Cena: React.FC<{ t: number; imgs: Record<string, HTMLImageElement> }> = ({ t, imgs }) => {
  const { camera } = useThree();
  const tx = React.useMemo(() => {
    const fundo = paginaLeitura("Fiódor Dostoiévski · O Duplo", "duplo-f");
    fundo.desenhar([], 0);
    return {
      mesa: madeira(),
      capa: texturaCapa(imgs["capas/01-o-duplo.jpg"]),
      antiga: capaAntiga({ autor: "R. L. Stevenson", titulo: ["O Médico", "e o Monstro"], local: "Londres", ano: "1886", cor: "#1F3A2C" }),
      fundo: fundo.tex,
      baixo: paginaTexto({ cabeca: "O Duplo", texto: TEXTO_PAGINA, folio: "9", semente: "duplo-b" }),
      cidadeLonge: cidadePapel("c1", "#8D99AC", 0.22),
      cidadePerto: cidadePapel("c2", "#6F7C92", 0.34),
      homem: funcionarioPapel(),
      gente: funcionarioPapel("#4A5263"),
      etiqueta: etiquetaPapel("Goliádkin"),
    };
  }, [imgs]);

  const p = naCurva(CAM, t, "pos");
  const a = naCurva(CAM, t, "alvo");
  camera.position.set(p[0] + Math.sin(t * 0.5) * 0.006, p[1] + Math.sin(t * 0.7) * 0.004, p[2]);
  camera.lookAt(a[0], a[1], a[2]);

  const fecha = rampa(t, T.fecha, T.fecha + 0.9);
  const tampa = interpolate(rampa(t, T.abre, T.abre + 2.0, suave), [0, 1], [-90, -8]) + fecha * 98;
  const dePe = rampa(t, T.fecha + 0.9, T.fecha + 2.1, Easing.out(Easing.back(1.1)));
  const some = 1 - rampa(t, T.fecha - 0.2, T.fecha + 0.35);
  const sobe = (quando: number, dur = 0.9) => rampa(t, quando, quando + dur, salto) * some;
  const noite = interpolate(t, [T.abre + 1.5, T.sem, T.fecha, T.fecha + 0.9], [0, 0.75, 0.75, 0], clamp);
  // o duplo chega deslizando até ficar frente a frente
  const xDuplo = interpolate(rampa(t, T.outro, T.outro + 1.1, suave), [0, 1], [0.17, 0.075]);

  return (
    <>
      <Ambiente t={t} mesa={tx.mesa} noite={noite} fecho={dePe} />
      <LivroDeitado capa={tx.antiga} pos={[-0.66, 0, 0.6]} cor="#16291F" />
      <Livro tampa={tampa} dePe={dePe} baixo={tx.baixo} fundo={tx.fundo} capa={tx.capa} corCapa="#2A2F3A">
        <PopUp rec={tx.cidadeLonge} x={0.02} z={0.05} h={0.2} u={sobe(T.abre + 1.3)} />
        <PopUp rec={tx.cidadePerto} x={-0.03} z={0.12} h={0.15} u={sobe(T.abre + 1.6)} />
        {/* a gente que passa e não estranha */}
        {[-0.16, -0.1, 0.11, 0.17].map((x, i) => (
          <PopUp key={x} rec={tx.gente} x={x} z={0.2 + (i % 2) * 0.025} h={0.1 + (i % 3) * 0.008} u={sobe(T.ninguem + i * 0.12, 0.6)} giro={i % 2 ? Math.PI : 0} />
        ))}
        {/* o funcionário e o outro, igual a ele */}
        <PopUp rec={tx.homem} x={-0.075} z={0.36} h={0.2} u={sobe(T.um)} />
        <PopUp rec={tx.homem} x={xDuplo} z={0.36} h={0.2} u={sobe(T.outro)} giro={Math.PI} />
        <PopUp rec={tx.etiqueta} x={-0.075} z={0.47} h={0.026} u={sobe(T.nome, 0.6)} />
        <PopUp rec={tx.etiqueta} x={0.075} z={0.47} h={0.026} u={sobe(T.nome + 0.25, 0.6)} />
      </Livro>
    </>
  );
};

export const DuploVivo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const { width, height } = useVideoConfig();
  const imgs = useImagens(["capas/01-o-duplo.jpg"]);
  const cta = interpolate(t, [T.chamada - 0.1, T.chamada + 0.5], [0, 1], { ...clamp, easing: suave });
  const tinta = "#1C222B";
  return (
    <AbsoluteFill style={{ background: "#0B0806", fontVariantNumeric: "lining-nums" }}>
      {imgs ? (
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40, near: 0.05, far: 30 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.32 }}>
          <Cena t={t} imgs={imgs} />
        </ThreeCanvas>
      ) : null}

      <Frase t={t} de={0.0} ate={3.4} y={250} tam={64} cor={COR.douradoClaro}>
        SE VOCÊ GOSTOU DE…
      </Frase>
      <Ano t={t} de={1886} ate={1846} t0={3.7} t1={5.0} entra={3.45} sai={6.3} y={230} cor={COR.douradoClaro} rotulo={(a) => (a > 1846 ? "Londres" : "Petersburgo · quarenta anos antes")} />
      <Frase t={t} de={6.5} ate={8.5} y={230} tam={112} italico cor={tinta} contorno="claro">
        {"Dostoiévski já tinha\nescrito o seu duplo."}
      </Frase>
      <Frase t={t} de={8.67} ate={9.55} y={250} tam={150} cor="#EDE6D6">
        Sem poção.
      </Frase>
      <Frase t={t} de={9.6} ate={10.75} y={250} tam={112} italico cor="#EDE6D6">
        Um funcionário
      </Frase>
      <Frase t={t} de={10.8} ate={12.0} y={220} tam={112} italico cor="#EDE6D6">
        {"encontra outro\nigual a ele,"}
      </Frase>
      <Frase t={t} de={12.04} ate={13.0} y={250} tam={130} cor={COR.douradoClaro}>
        até no nome.
      </Frase>
      <Frase t={t} de={13.08} ate={14.6} y={220} tam={112} cor="#EDE6D6">
        {"E ninguém acha\nisso estranho."}
      </Frase>

      <div style={{ position: "absolute", left: 60, right: 60, top: 150, textAlign: "center", opacity: interpolate(t, [T.livro + 0.4, T.livro + 1.0, T.chamada - 0.2, T.chamada + 0.2], [0, 1, 1, 0], clamp) }}>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 150, lineHeight: 1, color: "#F4EBD7", textShadow: "0 6px 40px rgba(0,0,0,0.8)" }}>O Duplo</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 46, color: COR.douradoClaro, marginTop: 16, textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>Fiódor Dostoiévski · nova tradução direta do russo</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", opacity: cta, transform: `translateY(${(1 - cta) * -50}px)` }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, letterSpacing: "0.22em", color: "#F4EBD7", textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>COMENTE</div>
        <div style={{ display: "inline-block", marginTop: 10, padding: "4px 54px 12px", background: "#1A1D26", borderRadius: 14, transform: `scale(${1 + 0.03 * Math.sin((t - T.chamada) * 6)}) rotate(-2deg)`, boxShadow: `0 18px 50px rgba(0,0,0,0.6), inset 0 0 0 3px ${COR.dourado}` }}>
          <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 170, lineHeight: 1, color: COR.douradoClaro, letterSpacing: "0.04em" }}>DUPLO</span>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 50, color: "#F4EBD7", marginTop: 34, opacity: interpolate(t, [T.chamada + 0.9, T.chamada + 1.4], [0, 1], clamp), textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>
          e receba a <b style={{ color: COR.douradoClaro }}>amostra grátis</b> · nº 01 na bio
        </div>
      </div>

      {f >= FIM - 6 || t > T.chamada - 0.3 ? null : <div style={{ position: "absolute", left: 60, top: 96, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, opacity: 0.85 }}>O Escaravelho · nº 01</div>}
      {f >= FIM - 6 ? null : <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${(f / DUPLO_VIVO_QUADROS) * 100}%`, background: COR.dourado }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 66% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))", pointerEvents: "none" }} />
      <Grao intensidade={0.06} />
      <Sequence from={FIM - 6}>
        <VinhetaCurta />
      </Sequence>

      <Trilha arquivo="audio/musica/chopin-noturno-b49.mp3" falas={[{ inicio: 0, fim: Math.round(NAR.duracao * FPS) }]} volume={0.5} sobVoz={0.28} />
      <Som arquivo={NAR.arquivo} em={0} />
      <Som arquivo={SFX.soproLongo} em={3.3 * FPS} volume={0.2} />
      <Som arquivo="audio/sfx/papel/bookOpen.ogg" em={T.abre * FPS} volume={0.5} />
      <Som arquivo={SFX.pagina} em={T.um * FPS} volume={0.3} />
      <Som arquivo={SFX.pagina} em={T.outro * FPS} volume={0.3} />
      <Som arquivo={SFX.sino} em={(T.nome + 0.05) * FPS} volume={0.16} />
      <Som arquivo="audio/sfx/papel/bookClose.ogg" em={(T.fecha + 0.6) * FPS} volume={0.55} />
      <Som arquivo={SFX.livro} em={(T.fecha + 1.9) * FPS} volume={0.4} />
    </AbsoluteFill>
  );
};
