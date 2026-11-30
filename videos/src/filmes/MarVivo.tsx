import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Grao } from "../doc/efeitos";
import type { Narracao } from "../doc/narracao";
import { VINHETA_CURTA_S, VinhetaCurta } from "../doc/pecas";
import { SFX, Som, Trilha } from "../doc/som";
import { COR, FPS, TEXTO, TITULO, clamp } from "../doc/tema";
import narracao from "../narracao/odisseia-peregrino.json";
import { type Chave, naCurva, rampa } from "./LivroVivo";
import { Livro, texturaCapa } from "./cena3d";
import { Frase } from "./letreiros";
import { barcoPapel, faixaPapel, ilhaPapel, mongePapel, ondaPapel, paginaCenario, useImagens } from "./papel";

// "Telêmaco da Terra Negra": a ponte Odisseia → O Peregrino Encantado num
// teatrinho de papel. Fileiras de ondas recortadas balançam, um barco cruza o
// Ládoga de Konevets a Valaam, o primeiro nome do livro sobe numa faixa, o
// gigante de hábito e bigode se ergue atrás do mar, e no fim o livro sai das
// ondas. Formato diferente do pop-up: não há mesa nem livro aberto.
// Fatos: docs/fontes.md (seções Leskov e "O Peregrino Encantado e a Odisseia").

const NAR = narracao as Narracao;
const FIM = Math.round(NAR.duracao * FPS) + 16;
export const MAR_VIVO_QUADROS = FIM + Math.round(VINHETA_CURTA_S * FPS);

const T = { antes: 2.0, nome: 6.0, filho: 8.08, heroi: 10.64, morto: 12.4, voce: 13.88, nunca: 16.12, livro: 17.99, chamada: 21.36 };
const suave = Easing.bezier(0.16, 1, 0.3, 1);
const salto = Easing.out(Easing.back(1.4));
const r = (s: string, i: number) => random(`${s}-${i}`);

const CAM: Chave[] = [
  { t: 0, pos: [0.22, 0.5, 1.7], alvo: [0, 0.22, 0.1] },
  { t: 5.5, pos: [0.02, 0.36, 1.42], alvo: [0, 0.24, 0.1] },
  { t: 10.5, pos: [-0.1, 0.34, 1.36], alvo: [-0.04, 0.26, 0.1] },
  { t: 16.8, pos: [0.04, 0.4, 1.3], alvo: [0, 0.28, 0.1] },
  { t: 19.2, pos: [0, 0.6, 1.95], alvo: [0, 0.5, 0.5] },
  { t: 30, pos: [0, 0.58, 1.92], alvo: [0, 0.5, 0.5] },
];

const ONDAS = Array.from({ length: 13 }).map((_, i) => ({ z: -0.12 + i * 0.085, h: 0.11 + i * 0.006, i }));

type Rec = { tex: THREE.Texture; aspecto: number };
/** Peça de papel em pé (sem dobradiça): sobe de baixo do mar. */
const Peca: React.FC<{ rec: Rec; x: number; z: number; h: number; sobe: number; y?: number; giro?: number }> = ({ rec, x, z, h, sobe, y = 0, giro = 0 }) =>
  sobe <= 0.01 ? null : (
    <mesh position={[x, y + h / 2 - (1 - sobe) * (h + 0.15), z]} rotation={[0, 0, giro]} castShadow>
      <planeGeometry args={[h * rec.aspecto, h]} />
      <meshStandardMaterial map={rec.tex} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.95} />
    </mesh>
  );

const Cena: React.FC<{ t: number; imgs: Record<string, HTMLImageElement> }> = ({ t, imgs }) => {
  const { camera } = useThree();
  const tx = React.useMemo(
    () => ({
      ceu: paginaCenario({ topo: "#07132B", base: "#2C5890", semente: "ceu", estrelas: true }),
      ondas: ONDAS.map((o) => ondaPapel(`o${o.i}`, ["#16365F", "#1B4273", "#214E86", "#285A96", "#3067A5", "#3974B2", "#4581BD", "#538EC6", "#639BCE", "#75A8D5", "#82B1DA", "#8FBADF", "#9CC3E4"][o.i])),
      barco: barcoPapel(),
      konevets: ilhaPapel("kon", false),
      valaam: ilhaPapel("val", true),
      monge: mongePapel(),
      faixa: faixaPapel("Telêmaco", "da Terra Negra"),
      capa: texturaCapa(imgs["capas/02-o-peregrino-encantado.jpg"]),
    }),
    [imgs],
  );
  const p = naCurva(CAM, t, "pos");
  const a = naCurva(CAM, t, "alvo");
  camera.position.set(p[0] + Math.sin(t * 0.5) * 0.008, p[1] + Math.sin(t * 0.7) * 0.005, p[2]);
  camera.lookAt(a[0], a[1], a[2]);

  const fim = rampa(t, T.livro - 0.5, T.livro + 0.5); // o mar baixa, o livro sobe
  const livroSobe = rampa(t, T.livro - 0.2, T.livro + 1.1, Easing.out(Easing.back(1.05)));
  const xBarco = interpolate(t, [0, T.livro], [-0.34, 0.2], clamp);
  const balanco = Math.sin(t * 1.5);

  return (
    <>
      <color attach="background" args={["#050A16"]} />
      <fogExp2 attach="fog" args={["#050A16", 0.3]} />
      <hemisphereLight args={["#6F8FD6", "#0A1020", 0.75]} />
      <directionalLight position={[0.9, 1.6, 1.4]} color="#C9DAFF" intensity={1.6 + fim * 1.2} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005} shadow-normalBias={0.004}>
        <orthographicCamera attach="shadow-camera" args={[-1.3, 1.3, 1.3, -1.3, 0.1, 6]} />
      </directionalLight>
      {/* a lanterna do barco */}
      <pointLight position={[xBarco + 0.08, 0.22, 0.3]} color="#FFB45E" intensity={0.3 * (1 - fim) * (0.9 + 0.1 * Math.sin(t * 9))} distance={1.5} decay={2} />

      {/* fundo: céu de papel, lua e estrelas penduradas por um fio */}
      <mesh position={[0, 0.55, -0.32]} receiveShadow>
        <planeGeometry args={[2.2, 1.5]} />
        <meshStandardMaterial map={tx.ceu} roughness={1} />
      </mesh>
      <group position={[0.24, 1.3 + fim * 1.2, -0.24]} rotation={[0, 0, Math.sin(t * 0.6) * 0.03]}>
        <mesh position={[0, -0.3, 0]}>
          <boxGeometry args={[0.002, 0.6, 0.002]} />
          <meshBasicMaterial color="#C9B58E" />
        </mesh>
        <mesh position={[0, -0.64, 0]} castShadow>
          <circleGeometry args={[0.075, 48]} />
          <meshStandardMaterial color="#FBF3DC" emissive="#FFF2C8" emissiveIntensity={0.55} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {Array.from({ length: 9 }).map((_, i) => {
        const comp = 0.18 + r("fio", i) * 0.3;
        return (
          <group key={i} position={[-0.44 + i * 0.105 + (r("ex", i) - 0.5) * 0.04, 1.3 + fim * 1.2, -0.2 + r("ez", i) * 0.1]} rotation={[0, 0, Math.sin(t * (0.5 + r("ef", i) * 0.5) + i) * 0.05]}>
            <mesh position={[0, -comp / 2, 0]}>
              <boxGeometry args={[0.0015, comp, 0.0015]} />
              <meshBasicMaterial color="#C9B58E" />
            </mesh>
            <mesh position={[0, -comp, 0]} rotation={[0, 0, Math.PI / 4 + t * 0.2]}>
              <planeGeometry args={[0.022, 0.022]} />
              <meshStandardMaterial color="#E9C877" emissive="#F6D98A" emissiveIntensity={0.7} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}

      {/* as ilhas: Konevets à esquerda, Valaam (o mosteiro) à direita */}
      <Peca rec={tx.konevets} x={-0.34} z={-0.2} h={0.2} sobe={rampa(t, 0.6, 1.8, salto) * (1 - fim)} y={0.06} />
      <Peca rec={tx.valaam} x={0.3} z={-0.17} h={0.26} sobe={rampa(t, 1.2, 2.4, salto) * (1 - fim)} y={0.06} />

      {/* o gigante de hábito e bigode */}
      <Peca rec={tx.monge} x={-0.17} z={-0.02} h={0.5} sobe={rampa(t, T.heroi, T.heroi + 1.3, suave) * (1 - fim)} y={0.02} giro={Math.sin(t * 0.8) * 0.012} />

      {/* a faixa com o primeiro nome do livro */}
      <Peca rec={tx.faixa} x={0.02} z={0.14} h={0.17} sobe={rampa(t, T.nome - 0.5, T.nome + 0.4, salto) * (1 - rampa(t, T.heroi - 0.5, T.heroi + 0.2))} y={0.2} giro={Math.sin(t * 1.1) * 0.02} />

      {/* o barco, entre duas fileiras de ondas */}
      <mesh position={[xBarco, 0.16 + balanco * 0.012 - fim * 0.5, 0.265]} rotation={[0, 0, balanco * 0.06]} castShadow>
        <planeGeometry args={[0.2, 0.2 / tx.barco.aspecto]} />
        <meshStandardMaterial map={tx.barco.tex} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.95} />
      </mesh>

      {/* o mar: fileiras de papel que vão e vêm, cada uma no seu compasso */}
      {ONDAS.map((o) => (
        <mesh key={o.i} position={[Math.sin(t * (0.8 + (o.i % 3) * 0.15) + o.i * 1.3) * 0.06, o.h / 2 + Math.sin(t * 1.2 + o.i * 0.9) * 0.012 - fim * (0.3 + o.i * 0.01), o.z]} castShadow receiveShadow>
          <planeGeometry args={[o.h * tx.ondas[o.i].aspecto, o.h]} />
          <meshStandardMaterial map={tx.ondas[o.i].tex} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      ))}
      {/* fundo do mar */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial color="#0C1B33" roughness={0.9} />
      </mesh>

      {/* o livro sai do mar */}
      {livroSobe > 0.01 ? (
        <group position={[0, -(1 - livroSobe) * 0.8, 0]} rotation={[0, (1 - livroSobe) * 0.5, 0]}>
          <Livro tampa={90} dePe={1} baixo={tx.ceu} fundo={tx.ceu} capa={tx.capa} corCapa="#2B2620" />
        </group>
      ) : null}
    </>
  );
};

export const MarVivo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const { width, height } = useVideoConfig();
  const imgs = useImagens(["capas/02-o-peregrino-encantado.jpg"]);
  const cta = interpolate(t, [T.chamada - 0.1, T.chamada + 0.5], [0, 1], { ...clamp, easing: suave });
  return (
    <AbsoluteFill style={{ background: "#050A16", fontVariantNumeric: "lining-nums" }}>
      {imgs ? (
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40, near: 0.05, far: 30 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.35 }}>
          <Cena t={t} imgs={imgs} />
        </ThreeCanvas>
      ) : null}

      <Frase t={t} de={0.0} ate={1.9} y={240} tam={66} cor={COR.douradoClaro}>
        SE VOCÊ GOSTOU DA
      </Frase>
      <Frase t={t} de={0.7} ate={1.9} y={320} tam={190} italico>
        Odisseia…
      </Frase>
      <Frase t={t} de={2.0} ate={4.5} y={250} tam={104} italico>
        {"Antes de publicar\neste livro,"}
      </Frase>
      <Frase t={t} de={4.55} ate={7.9} y={250} tam={104}>
        {"Leskov deu a ele\noutro nome:"}
      </Frase>
      <Frase t={t} de={8.08} ate={10.4} y={250} tam={120} cor={COR.douradoClaro}>
        {"Telêmaco, o filho\nde Ulisses."}
      </Frase>
      <Frase t={t} de={10.64} ate={12.35} y={250} tam={112} italico>
        {"O herói dele\nnasceu servo,"}
      </Frase>
      <Frase t={t} de={12.4} ate={13.8} y={280} tam={104}>
        e ouviu de um morto:
      </Frase>
      <Frase t={t} de={13.88} ate={16.05} y={230} tam={124} italico cor={COR.douradoClaro}>
        {"“Você vai perecer\nmuitas vezes…"}
      </Frase>
      <Frase t={t} de={16.12} ate={17.75} y={230} tam={124} italico cor={COR.douradoClaro}>
        {"…e nunca\nvai perecer.”"}
      </Frase>

      <div style={{ position: "absolute", left: 60, right: 60, top: 150, textAlign: "center", opacity: interpolate(t, [T.livro + 0.5, T.livro + 1.1, T.chamada - 0.2, T.chamada + 0.2], [0, 1, 1, 0], clamp) }}>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 104, lineHeight: 1, color: "#F4EBD7", textShadow: "0 6px 40px rgba(0,0,0,0.8)" }}>O Peregrino Encantado</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 46, color: COR.douradoClaro, marginTop: 16, textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>Nikolai Leskov · tradução direta do russo</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", opacity: cta, transform: `translateY(${(1 - cta) * -50}px)` }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, letterSpacing: "0.22em", color: "#F4EBD7", textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>COMENTE</div>
        <div style={{ display: "inline-block", marginTop: 10, padding: "4px 46px 12px", background: "#13294A", borderRadius: 14, transform: `scale(${1 + 0.03 * Math.sin((t - T.chamada) * 6)}) rotate(-2deg)`, boxShadow: `0 18px 50px rgba(0,0,0,0.6), inset 0 0 0 3px ${COR.dourado}` }}>
          <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 120, lineHeight: 1.1, color: COR.douradoClaro, letterSpacing: "0.04em" }}>PEREGRINO</span>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 50, color: "#F4EBD7", marginTop: 34, opacity: interpolate(t, [T.chamada + 0.9, T.chamada + 1.4], [0, 1], clamp), textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>
          e receba a <b style={{ color: COR.douradoClaro }}>amostra grátis</b> · nº 02 na bio
        </div>
      </div>

      {f >= FIM - 6 || t > T.chamada - 0.3 ? null : <div style={{ position: "absolute", left: 60, top: 96, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, opacity: 0.85 }}>O Escaravelho · nº 02</div>}
      {f >= FIM - 6 ? null : <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${(f / MAR_VIVO_QUADROS) * 100}%`, background: COR.dourado }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 66% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))", pointerEvents: "none" }} />
      <Grao intensidade={0.06} />
      <Sequence from={FIM - 6}>
        <VinhetaCurta />
      </Sequence>

      <Trilha arquivo="audio/musica/chopin-mazurca-op17-4.mp3" falas={[{ inicio: 0, fim: Math.round(NAR.duracao * FPS) }]} volume={0.5} sobVoz={0.28} />
      <Som arquivo={NAR.arquivo} em={0} />
      <Som arquivo={SFX.soproLongo} em={0.2 * FPS} volume={0.22} />
      <Som arquivo={SFX.pagina} em={(T.nome - 0.5) * FPS} volume={0.3} />
      <Som arquivo={SFX.sino} em={T.heroi * FPS} volume={0.2} />
      <Som arquivo={SFX.soproLongo} em={(T.livro - 0.5) * FPS} volume={0.3} />
      <Som arquivo={SFX.livro} em={(T.livro + 1.0) * FPS} volume={0.4} />
    </AbsoluteFill>
  );
};
