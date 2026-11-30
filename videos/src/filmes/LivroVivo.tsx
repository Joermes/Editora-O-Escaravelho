import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Grao } from "../doc/efeitos";
import { Legenda, type Narracao } from "../doc/narracao";
import { VINHETA_CURTA_S, VinhetaCurta } from "../doc/pecas";
import { SFX, Som, Trilha } from "../doc/som";
import { COR, FPS, TEXTO, TITULO, clamp } from "../doc/tema";
import narracao from "../narracao/dickens-bergkristall.json";
import { Ano, Frase } from "./letreiros";
import { PAPEL, capaAntiga, madeira, paginaCenario, paginaTexto, paginaTitulo, pinheiroPapel, recorteGravura, serraPapel, useImagens } from "./papel";

// "O livro vivo": a ponte Dickens → Bergkristall filmada em 3D de verdade.
// Numa mesa à luz de vela, a câmera sai de um velho Conto de Natal de 1843,
// chega ao nosso livro aberto, e as gravuras da própria edição se levantam
// das páginas como um pop-up de papel. A página vira para o gelo, os cristais
// crescem, o livro se fecha e fica de pé mostrando a capa. Um plano só.
// Fatos: docs/fontes.md. Texto das páginas: docs/textos_traducao_stifter.md.

const NAR = narracao as Narracao;
const FIM = Math.round(NAR.duracao * FPS) + 16;
export const LIVRO_VIVO_QUADROS = FIM + Math.round(VINHETA_CURTA_S * FPS);

const T = { abre: 5.0, criancas: 8.9, noite: 13.7, vira: 16.0, gelo: 17.3, titulo: 20.9, fecha: 22.3, livro: 22.67, chamada: 25.76 };

// medidas do livro (metros): a capa tem proporção 2:3
export const W = 0.42;
export const D = 0.63;
export const MIOLO = 0.02;
export const CAPA = 0.012;
export const TOPO = MIOLO + CAPA;
export const GRAU = Math.PI / 180;

const B = (n: string) => [`ilustracoes/mascaras/Bergkristall_${n}.webp`, `ilustracoes/silhuetas/Bergkristall_${n}.webp`];
const GRAVURAS = ["B01_montanha", "B03_irmaos_caminho", "B05_marco_neve", "B06_irmaos_neve", "B07_gelo", "B08_abrigo_rocha"];
const ARQUIVOS = [...GRAVURAS.flatMap(B), "capas/06-bergkristall.jpg"];

const TEXTO_1 = "Nossa Igreja celebra diversas festas que tocam o coração. Dificilmente se pode imaginar algo mais gracioso que o Pentecostes, e dificilmente algo mais sério e mais sagrado que a Páscoa. A tristeza e a melancolia da Semana Santa, e depois a solenidade do domingo, nos acompanham pela vida.";
const TEXTO_2 = "Uma das mais belas festas a Igreja celebra quase no meio do inverno, quando as noites são quase as mais longas e os dias os mais curtos, quando o sol incide mais obliquamente sobre nossas paragens e a neve cobre todos os campos: a festa do Natal.";

const suave = Easing.bezier(0.16, 1, 0.3, 1);
const vaivem = Easing.inOut(Easing.cubic);
export const rampa = (t: number, a: number, b: number, e: (x: number) => number = vaivem) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });
const r = (s: string, i: number) => random(`${s}-${i}`);

// ---------------------------------------------------------------- câmera
export type V3 = [number, number, number];
export type Chave = { t: number; pos: V3; alvo: V3 };
const CAMERA: Chave[] = [
  { t: 0, pos: [-0.95, 0.66, 1.52], alvo: [-0.6, 0.07, 0.5] },
  { t: 3.2, pos: [-0.82, 0.54, 1.38], alvo: [-0.58, 0.08, 0.5] },
  { t: 5.7, pos: [-0.04, 1.55, 0.95], alvo: [0, 0.02, 0.06] },
  { t: 8.7, pos: [0.02, 0.54, 1.66], alvo: [0, 0.25, 0.1] },
  { t: 13.4, pos: [0.1, 0.3, 1.14], alvo: [0, 0.18, 0.15] },
  { t: 16.6, pos: [-0.16, 0.6, 1.72], alvo: [0, 0.27, 0.1] },
  { t: 21.6, pos: [0.08, 0.38, 1.3], alvo: [0, 0.25, 0.1] },
  { t: 23.9, pos: [0, 0.6, 1.95], alvo: [0, 0.5, 0.5] },
  { t: 32, pos: [0, 0.56, 1.8], alvo: [0, 0.5, 0.5] },
];

/** Spline de Catmull-Rom no tempo: a câmera passa pelos pontos sem parar em nenhum. */
export const naCurva = (K: Chave[], t: number, campo: "pos" | "alvo"): V3 => {
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1].t) {
    i++;
  }
  const a = K[i];
  const b = K[i + 1];
  const u = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
  const tang = (k: number, e: number) => {
    const p = K[Math.max(0, k - 1)];
    const n = K[Math.min(K.length - 1, k + 1)];
    return ((n[campo][e] - p[campo][e]) / (n.t - p.t)) * (b.t - a.t);
  };
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1;
  const h10 = u ** 3 - 2 * u ** 2 + u;
  const h01 = -2 * u ** 3 + 3 * u ** 2;
  const h11 = u ** 3 - u ** 2;
  return [0, 1, 2].map((e) => h00 * a[campo][e] + h10 * tang(i, e) + h01 * b[campo][e] + h11 * tang(i + 1, e)) as V3;
};

// ---------------------------------------------------------------- peças
export type Rec = { tex: THREE.Texture; aspecto: number };

/** Recorte de papel em pé sobre a página; `u` = 0 deitado (livro fechando), 1 de pé. */
export const PopUp: React.FC<{ rec: Rec; x: number; z: number; h: number; u: number; giro?: number; y?: number }> = ({ rec, x, z, h, u, giro = 0, y = 0 }) => {
  if (u <= 0.1) {
    return null;
  }
  const w = h * rec.aspecto;
  return (
    <group position={[x, TOPO + 0.002 + y, z]} rotation={[(1 - Math.min(1, u)) * 72 * GRAU, giro, 0]} scale={[1, Math.max(0.04, Math.min(1, u * 1.15)), 1]}>
      <mesh position={[0, h / 2, 0]} castShadow={u > 0.45}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={rec.tex} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.95} />
      </mesh>
    </group>
  );
};

const Cristal: React.FC<{ x: number; z: number; h: number; raio: number; incl: [number, number]; cresce: number; brilho: number; cor: string }> = ({ x, z, h, raio, incl, cresce, brilho, cor }) => {
  if (cresce <= 0.001) {
    return null;
  }
  const mat = <meshPhysicalMaterial color={cor} roughness={0.12} metalness={0.05} clearcoat={1} clearcoatRoughness={0.1} flatShading transparent opacity={0.9} emissive="#2B78D8" emissiveIntensity={brilho} />;
  return (
    <group position={[x, TOPO, z]} rotation={[incl[0], 0, incl[1]]} scale={[cresce, cresce, cresce]}>
      <mesh position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[raio, raio * 1.08, h, 6]} />
        {mat}
      </mesh>
      <mesh position={[0, h + raio * 0.75, 0]} castShadow>
        <coneGeometry args={[raio, raio * 1.5, 6]} />
        {mat}
      </mesh>
    </group>
  );
};

const CRISTAIS = Array.from({ length: 32 }).map((_, i) => {
  const lado = i % 2 ? 1 : -1;
  return {
    x: lado * (0.085 + r("kx", i) * 0.115),
    z: 0.1 + r("kz", i) * 0.46,
    h: 0.07 + r("kh", i) * 0.17,
    raio: 0.011 + r("kr", i) * 0.014,
    incl: [(r("ka", i) - 0.5) * 0.7, -lado * (0.1 + r("kb", i) * 0.45)] as [number, number],
    atraso: r("kd", i) * 1.6,
    cor: i % 4 === 0 ? "#D9CCFF" : "#BFE6FF",
  };
});

const Neve: React.FC<{ t: number; forca: number }> = ({ t, forca }) => {
  const n = 900;
  const pos = React.useMemo(() => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = 0.1 + r("nv", i) * 0.16;
      a[i * 3] = (r("nx", i) - 0.5) * 1.5 + Math.sin(t * 0.9 + i) * 0.02;
      a[i * 3 + 1] = 1.2 - ((r("ny", i) * 1.2 + t * v) % 1.2);
      a[i * 3 + 2] = -0.3 + r("nz", i) * 1.6;
    }
    return a;
  }, [t]);
  if (forca <= 0) {
    return null;
  }
  return (
    <points key={t}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.009} color="#FFFFFF" transparent opacity={0.9 * forca} sizeAttenuation depthWrite={false} />
    </points>
  );
};

// ---------------------------------------------------------------- a cena
const Cena: React.FC<{ t: number; imgs: Record<string, HTMLImageElement> }> = ({ t, imgs }) => {
  const { camera } = useThree();
  const tx = React.useMemo(() => {
    const g = (n: string) => recorteGravura(imgs[B(n)[0]], imgs[B(n)[1]]);
    const capa = new THREE.Texture(imgs["capas/06-bergkristall.jpg"]);
    capa.colorSpace = THREE.SRGBColorSpace;
    capa.center.set(0.5, 0.5);
    capa.rotation = Math.PI;
    capa.anisotropy = 8;
    capa.needsUpdate = true;
    return {
      montanha: g("B01_montanha"),
      irmaos: g("B03_irmaos_caminho"),
      marco: g("B05_marco_neve"),
      gelo: g("B07_gelo"),
      abrigo: g("B08_abrigo_rocha"),
      capa,
      antiga: capaAntiga(),
      mesa: madeira(),
      pag1: paginaTitulo("p1"),
      pag2: paginaTexto({ cabeca: "Bergkristall", texto: TEXTO_1 + " " + TEXTO_2, folio: "7", semente: "p2" }),
      geloFundo: paginaCenario({ topo: "#10294E", base: "#6C9FD0", semente: "g1", estrelas: true }),
      geloChao: paginaCenario({ topo: "#9CCBF2", base: "#E9F4FC", semente: "g2", chao: true }),
      serraLonge: serraPapel("sl", "#B9C6D2"),
      serraPerto: serraPapel("sp", "#8FA3B4"),
      pinheiros: [0, 1, 2].map((i) => pinheiroPapel(`pin${i}`)),
    };
  }, [imgs]);

  // câmera: curva contínua + respiração de câmera na mão, bem leve
  const p = naCurva(CAMERA, t, "pos");
  const a = naCurva(CAMERA, t, "alvo");
  camera.position.set(p[0] + Math.sin(t * 0.5) * 0.006, p[1] + Math.sin(t * 0.7) * 0.004, p[2]);
  camera.lookAt(a[0], a[1], a[2]);

  // ---- estados no tempo
  const fecha = rampa(t, T.fecha, T.fecha + 1.0);
  const anguloTampa = interpolate(rampa(t, T.abre, T.abre + 2.4, suave), [0, 1], [-90, -8]) + fecha * 98;
  const sobe1 = (atraso: number) => rampa(t, T.abre + 1.3 + atraso, T.abre + 2.6 + atraso, Easing.out(Easing.back(1.4))) * (1 - rampa(t, T.vira - 0.5, T.vira + 0.25));
  const vira = rampa(t, T.vira, T.vira + 1.25);
  const sobe2 = (atraso: number) => rampa(t, T.gelo - 0.2 + atraso, T.gelo + 1.2 + atraso, Easing.out(Easing.back(1.3))) * (1 - rampa(t, T.fecha - 0.15, T.fecha + 0.45));
  const dePe = rampa(t, T.fecha + 1.0, T.fecha + 2.3, Easing.out(Easing.back(1.1)));
  const noite = interpolate(t, [T.noite - 0.4, T.noite + 1.2, T.fecha, T.fecha + 1.0], [0, 1, 1, 0], clamp);
  const geloLuz = interpolate(t, [T.gelo - 0.3, T.gelo + 1.5, T.fecha, T.fecha + 0.8], [0, 1, 1, 0], clamp);
  const chama = 0.85 + 0.1 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23 + 1);
  const passo = Math.sin(t * 6.2);
  const zCriancas = interpolate(t, [T.criancas - 0.6, T.vira], [0.55, 0.3], clamp);

  const corChave = new THREE.Color("#FFE9CF").lerp(new THREE.Color("#6F93E8"), noite);
  const corCeu = new THREE.Color("#B8A894").lerp(new THREE.Color("#3D5BB0"), noite);

  return (
    <>
      <color attach="background" args={["#0B0806"]} />
      <fogExp2 attach="fog" args={["#0B0806", 0.42]} />
      <hemisphereLight args={[corCeu, "#2A1A10", 0.55 + noite * 0.25]} />
      <directionalLight position={[-1.3, 1.9, 1.3]} color={corChave} intensity={1.9 - noite * 0.9 + dePe * 1.3} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.004}>
        <orthographicCamera attach="shadow-camera" args={[-1.3, 1.3, 1.3, -1.3, 0.1, 6]} />
      </directionalLight>
      {/* a vela */}
      <group position={[-0.37, 0, 0.2]}>
        <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.055, 0.062, 0.016, 32]} />
          <meshStandardMaterial color="#B08A3E" metalness={0.85} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.1, 0]} castShadow>
          <cylinderGeometry args={[0.017, 0.019, 0.17, 24]} />
          <meshStandardMaterial color="#F1E6CC" roughness={0.6} emissive="#FFB060" emissiveIntensity={0.18 * chama} />
        </mesh>
        <mesh position={[0, 0.205, 0]} scale={[1, 1.9 + 0.2 * Math.sin(t * 13), 1]}>
          <sphereGeometry args={[0.011, 16, 16]} />
          <meshBasicMaterial color="#FFD9A0" />
        </mesh>
        <pointLight position={[0, 0.22, 0]} color="#FFB45E" intensity={(0.55 - noite * 0.25) * chama} distance={3} decay={2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
      </group>
      {/* luz azul que sai do gelo */}
      <pointLight position={[0, 0.2, 0.3]} color="#58B0FF" intensity={geloLuz * 0.5} distance={2} decay={2} />

      {/* mesa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial map={tx.mesa} roughness={0.62} metalness={0.05} />
      </mesh>

      {/* o velho Conto de Natal, 1843 */}
      <group position={[-0.66, 0, 0.6]} rotation={[0, 0.16, 0]}>
        <mesh position={[0, 0.026, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.04, 0.44]} />
          <meshStandardMaterial color={PAPEL} roughness={0.9} />
        </mesh>
        <mesh position={[-0.005, 0.026, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.31, 0.052, 0.45]} />
          <meshStandardMaterial color="#4A1815" roughness={0.75} />
        </mesh>
        <mesh position={[-0.005, 0.0525, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.31, 0.45]} />
          <meshStandardMaterial map={tx.antiga} roughness={0.6} metalness={0.15} />
        </mesh>
      </group>

      {/* o nosso livro: fica de pé no fim, girando em torno da borda de baixo */}
      <group position={[0, dePe * 0.02, D]} rotation={[dePe * 76 * GRAU, 0, 0]}>
        <group position={[0, 0, -D]}>
          {/* metade de baixo: capa e miolo */}
          <mesh position={[0, CAPA / 2, D / 2]} castShadow receiveShadow>
            <boxGeometry args={[W + 0.012, CAPA, D + 0.01]} />
            <meshStandardMaterial color="#C5CCD4" roughness={0.7} />
          </mesh>
          <mesh position={[0, CAPA + MIOLO / 2, D / 2]} castShadow receiveShadow>
            <boxGeometry args={[W, MIOLO, D - 0.008]} />
            <meshStandardMaterial color="#E9DFC8" roughness={0.95} />
          </mesh>
          {/* página de baixo: texto (antes da virada) e gelo (depois) */}
          <mesh position={[0, TOPO + 0.0004, D / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[W, D - 0.008]} />
            <meshStandardMaterial map={tx.geloChao} roughness={0.9} />
          </mesh>

          {/* a folha que vira: texto em cima, céu de gelo embaixo */}
          <group position={[0, TOPO + 0.0012, 0]} rotation={[-vira * 97.6 * (1 - fecha) * GRAU, 0, 0]}>
            <mesh position={[0, 0.0003 + Math.sin(vira * Math.PI) * 0.012, D / 2 - 0.004]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
              <planeGeometry args={[W, D - 0.008]} />
              <meshStandardMaterial map={tx.pag2} roughness={0.95} side={THREE.FrontSide} />
            </mesh>
            <mesh position={[0, -0.0003 + Math.sin(vira * Math.PI) * 0.012, D / 2 - 0.004]} rotation={[Math.PI / 2, 0, Math.PI]} receiveShadow>
              <planeGeometry args={[W, D - 0.008]} />
              <meshStandardMaterial map={tx.geloFundo} roughness={0.9} side={THREE.FrontSide} />
            </mesh>
          </group>

          {/* metade de cima: gira na lombada (deitada → de pé → fechada) */}
          <group position={[0, TOPO, 0]} rotation={[anguloTampa * GRAU, 0, 0]}>
            <mesh position={[0, D / 2, -MIOLO - CAPA / 2]} castShadow receiveShadow>
              <boxGeometry args={[W + 0.012, D + 0.01, CAPA]} />
              <meshStandardMaterial color="#C5CCD4" roughness={0.7} />
            </mesh>
            <mesh position={[0, D / 2 - 0.004, -MIOLO / 2]} castShadow receiveShadow>
              <boxGeometry args={[W, D - 0.008, MIOLO]} />
              <meshStandardMaterial color="#E9DFC8" roughness={0.95} />
            </mesh>
            <mesh position={[0, D / 2 - 0.004, 0.0006]} receiveShadow>
              <planeGeometry args={[W, D - 0.008]} />
              <meshStandardMaterial map={tx.pag1} roughness={0.95} />
            </mesh>
            {/* a capa de verdade, do lado de fora */}
            <mesh position={[0, D / 2, -MIOLO - CAPA - 0.0006]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[W + 0.012, D + 0.01]} />
              <meshStandardMaterial map={tx.capa} roughness={0.55} />
            </mesh>
          </group>

          {/* ---------- pop-up 1: a montanha, o caminho, as crianças ---------- */}
          <PopUp rec={tx.serraLonge} x={0} z={0.04} h={0.2} u={sobe1(0)} />
          <PopUp rec={tx.montanha} x={0.01} z={0.085} h={0.17} u={sobe1(0.12)} />
          <PopUp rec={tx.serraPerto} x={-0.02} z={0.14} h={0.1} u={sobe1(0.24)} />
          {[-0.17, -0.11, 0.12, 0.18].map((x, i) => (
            <PopUp key={x} rec={tx.pinheiros[i % 3]} x={x} z={0.2 + (i % 2) * 0.03} h={0.15 + r("ph", i) * 0.05} u={sobe1(0.34 + i * 0.05)} />
          ))}
          <PopUp rec={tx.marco} x={-0.125} z={0.33} h={0.11} u={sobe1(0.6)} />
          {[-0.175, 0.17].map((x, i) => (
            <PopUp key={x} rec={tx.pinheiros[(i + 1) % 3]} x={x} z={0.43} h={0.25 - i * 0.03} u={sobe1(0.7 + i * 0.08)} />
          ))}
          {/* as duas crianças caminham para dentro da página */}
          <PopUp rec={tx.irmaos} x={0.02 + Math.sin(t * 0.7) * 0.004} z={zCriancas} h={0.17} u={sobe1(0.75) * rampa(t, T.criancas - 0.9, T.criancas - 0.1)} giro={passo * 0.02} y={Math.abs(passo) * 0.0025} />

          {/* ---------- pop-up 2: o gelo ---------- */}
          <PopUp rec={tx.gelo} x={0} z={0.07} h={0.46} u={sobe2(0)} />
          <PopUp rec={tx.abrigo} x={-0.03} z={0.24} h={0.15} u={sobe2(0.25)} />
          {CRISTAIS.map((c, i) => (
            <Cristal key={i} {...c} cresce={rampa(t, T.gelo + 0.2 + c.atraso, T.gelo + 1.3 + c.atraso, Easing.out(Easing.back(1.6))) * (1 - rampa(t, T.fecha - 0.1, T.fecha + 0.4))} brilho={0.35 + 0.25 * Math.sin(t * 2.6 + i)} />
          ))}
        </group>
      </group>

      <Neve t={t} forca={interpolate(t, [T.abre + 1.6, T.abre + 3, T.vira + 0.4, T.gelo + 0.4], [0, 1, 1, 0], clamp)} />
    </>
  );
};

// ---------------------------------------------------------------- o filme
export const LivroVivo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const { width, height } = useVideoConfig();
  const imgs = useImagens(ARQUIVOS);
  const cta = interpolate(t, [T.chamada - 0.1, T.chamada + 0.5], [0, 1], { ...clamp, easing: suave });
  const fimFilme = f >= FIM - 6;
  return (
    <AbsoluteFill style={{ background: "#0B0806", fontVariantNumeric: "lining-nums" }}>
      {imgs ? (
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40, near: 0.05, far: 30 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}>
          <Cena t={t} imgs={imgs} />
        </ThreeCanvas>
      ) : null}

      <Frase t={t} de={0.0} ate={3.2} y={250} tam={64} cor={COR.douradoClaro}>
        SE VOCÊ AMA…
      </Frase>
      <Ano t={t} de={1843} ate={1845} t0={3.5} t1={4.5} entra={3.25} sai={5.5} y={230} cor={COR.douradoClaro} rotulo={(a) => (a < 1845 ? "Londres" : "dois anos depois")} />
      <Frase t={t} de={5.6} ate={6.75} y={250} tam={52} cor="#1C222B" contorno="claro">
        ADALBERT STIFTER PUBLICA
      </Frase>
      <Frase t={t} de={6.8} ate={8.75} y={220} tam={124} italico cor="#1C222B" contorno="claro">
        {"a sua história\nde Natal"}
      </Frase>
      <Frase t={t} de={8.9} ate={10.1} y={250} tam={124} cor="#1C222B" contorno="claro">
        Sem fantasmas.
      </Frase>
      <Frase t={t} de={10.15} ate={11.15} y={250} tam={124} italico cor="#1C222B" contorno="claro">
        Duas crianças,
      </Frase>
      <Frase t={t} de={11.2} ate={12.1} y={250} tam={124} italico cor="#1C222B" contorno="claro">
        uma montanha
      </Frase>
      <Frase t={t} de={12.15} ate={13.7} y={210} tam={124} cor="#7A4E1C" contorno="claro">
        {"e a véspera\nde Natal."}
      </Frase>
      <Frase t={t} de={13.9} ate={14.62} y={230} tam={180} italico>
        A noite,
      </Frase>
      <Frase t={t} de={14.66} ate={15.2} y={230} tam={180} italico>
        a neve
      </Frase>
      <Frase t={t} de={15.24} ate={15.95} y={230} tam={180} cor="#BFE4FF" italico>
        e o gelo
      </Frase>
      <Frase t={t} de={16.0} ate={17.1} y={230} tam={104} cor={COR.douradoClaro}>
        {"mudam\no caminho."}
      </Frase>
      <Ano t={t} de={1845} ate={1853} t0={17.6} t1={19.3} entra={17.45} sai={20.5} y={210} cor="#E6F5FF" rotulo={(a) => (a < 1853 ? "o conto de 1845" : "ele reescreve o conto")} />
      <Frase t={t} de={T.titulo - 0.3} ate={T.fecha + 0.2} y={200} tam={46} cor="#DDF1FF">
        E O CHAMOU DE
      </Frase>
      <Frase t={t} de={T.titulo - 0.1} ate={T.fecha + 0.2} y={262} tam={160} cor="#E9F6FF" italico>
        Bergkristall
      </Frase>

      {/* fecho: título em português e chamada, sobre o livro de pé */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 150, textAlign: "center", opacity: interpolate(t, [T.fecha + 1.1, T.fecha + 1.7, T.chamada - 0.2, T.chamada + 0.2], [0, 1, 1, 0], clamp) }}>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 112, lineHeight: 1, color: "#F4EBD7", textShadow: "0 6px 40px rgba(0,0,0,0.8)" }}>O Cristal de Rocha</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 46, color: COR.douradoClaro, marginTop: 16, textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>Adalbert Stifter · tradução direta do alemão</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", opacity: cta, transform: `translateY(${(1 - cta) * -50}px)` }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, letterSpacing: "0.22em", color: "#F4EBD7", textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>COMENTE</div>
        <div style={{ display: "inline-block", marginTop: 10, padding: "4px 54px 12px", background: "#0B2A4E", borderRadius: 14, transform: `scale(${1 + 0.03 * Math.sin((t - T.chamada) * 6)}) rotate(-2deg)`, boxShadow: "0 18px 50px rgba(0,0,0,0.6), inset 0 0 0 3px rgba(191,228,255,0.6)" }}>
          <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 164, lineHeight: 1, color: "#E6F5FF", letterSpacing: "0.04em", textShadow: "0 0 30px rgba(140,210,255,0.9)" }}>CRISTAL</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 452, textAlign: "center", fontFamily: TEXTO, fontSize: 50, color: "#F4EBD7", opacity: interpolate(t, [26.8, 27.3], [0, 1], clamp), textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>
        e receba a <b style={{ color: COR.douradoClaro }}>amostra grátis</b> · nº 06 na bio
      </div>

      {fimFilme ? null : (
        <>
          <div style={{ position: "absolute", left: 60, top: 96, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, opacity: 0.85 }}>O Escaravelho · nº 06</div>
          <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${(f / LIVRO_VIVO_QUADROS) * 100}%`, background: COR.dourado }} />
        </>
      )}
      {/* a legenda falada só entra onde não há frase na tela dizendo o mesmo */}
      <Legenda narracao={NAR} y={1620} ate={FIM} ocultar={[[Math.round(6.7 * FPS), Math.round(17.2 * FPS)], [Math.round(20.6 * FPS), FIM]]} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 66% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))", pointerEvents: "none" }} />
      <Grao intensidade={0.06} />
      <Sequence from={FIM - 6}>
        <VinhetaCurta />
      </Sequence>

      <Trilha arquivo="audio/musica/goldberg-var25.mp3" falas={[{ inicio: 0, fim: Math.round(NAR.duracao * FPS) }]} volume={0.6} sobVoz={0.3} />
      <Som arquivo={NAR.arquivo} em={0} />
      <Som arquivo={SFX.soproLongo} em={3.1 * FPS} volume={0.22} />
      <Som arquivo="audio/sfx/papel/bookOpen.ogg" em={T.abre * FPS} volume={0.5} />
      <Som arquivo={SFX.pagina} em={(T.abre + 0.9) * FPS} volume={0.35} />
      <Som arquivo={SFX.soproLongo} em={T.noite * FPS} volume={0.3} />
      <Som arquivo="audio/sfx/papel/bookFlip1.ogg" em={T.vira * FPS} volume={0.55} />
      <Som arquivo={SFX.sino} em={(T.gelo + 0.4) * FPS} volume={0.2} />
      <Som arquivo="audio/sfx/papel/bookClose.ogg" em={(T.fecha + 0.7) * FPS} volume={0.6} />
      <Som arquivo={SFX.livro} em={(T.fecha + 2.1) * FPS} volume={0.4} />
    </AbsoluteFill>
  );
};
