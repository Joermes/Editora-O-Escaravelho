import React from "react";
import * as THREE from "three";
import { CAPA, D, GRAU, MIOLO, TOPO, W } from "./LivroVivo";

// Peças 3D comuns aos filmes do livro pop-up: a mesa à luz de vela e o livro
// (metade de baixo, metade de cima que gira na lombada, capa de verdade por fora).

/** Luzes, mesa e vela. `noite` esfria a luz; `fecho` reforça a luz no livro de pé. */
export const Ambiente: React.FC<{ t: number; mesa: THREE.Texture; noite?: number; fecho?: number; vela?: [number, number, number] }> = ({ t, mesa, noite = 0, fecho = 0, vela = [-0.37, 0, 0.2] }) => {
  const chama = 0.85 + 0.1 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23 + 1);
  const corChave = new THREE.Color("#FFE9CF").lerp(new THREE.Color("#6F93E8"), noite);
  const corCeu = new THREE.Color("#B8A894").lerp(new THREE.Color("#3D5BB0"), noite);
  return (
    <>
      <color attach="background" args={["#0B0806"]} />
      <fogExp2 attach="fog" args={["#0B0806", 0.42]} />
      <hemisphereLight args={[corCeu, "#2A1A10", 0.55 + noite * 0.25]} />
      <directionalLight position={[-1.3, 1.9, 1.3]} color={corChave} intensity={1.9 - noite * 0.9 + fecho * 1.3} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.004}>
        <orthographicCamera attach="shadow-camera" args={[-1.3, 1.3, 1.3, -1.3, 0.1, 6]} />
      </directionalLight>
      <group position={vela}>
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial map={mesa} roughness={0.62} metalness={0.05} />
      </mesh>
    </>
  );
};

/** Um livro fechado deitado na mesa (o "outro" livro das pontes), com capa tipográfica. */
export const LivroDeitado: React.FC<{ capa: THREE.Texture; pos: [number, number, number]; giro?: number; cor?: string }> = ({ capa, pos, giro = 0.16, cor = "#4A1815" }) => (
  <group position={pos} rotation={[0, giro, 0]}>
    <mesh position={[0, 0.026, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.3, 0.04, 0.44]} />
      <meshStandardMaterial color="#E9DFC8" roughness={0.9} />
    </mesh>
    <mesh position={[-0.005, 0.026, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.31, 0.052, 0.45]} />
      <meshStandardMaterial color={cor} roughness={0.75} />
    </mesh>
    <mesh position={[-0.005, 0.0525, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[0.31, 0.45]} />
      <meshStandardMaterial map={capa} roughness={0.6} metalness={0.15} />
    </mesh>
  </group>
);

/**
 * O livro do selo. `tampa`: ângulo da metade de cima (-90 deitada para trás,
 * -8 de pé como fundo do palco, 90 fechada). `dePe`: 0 deitado, 1 de pé
 * mostrando a capa. Os filhos (pop-ups) ficam sobre a página de baixo.
 */
export const Livro: React.FC<{ tampa: number; dePe?: number; baixo: THREE.Texture; fundo: THREE.Texture; capa: THREE.Texture; corCapa?: string; children?: React.ReactNode }> = ({ tampa, dePe = 0, baixo, fundo, capa, corCapa = "#C5CCD4", children }) => (
  <group position={[0, dePe * 0.02, D]} rotation={[dePe * 76 * GRAU, 0, 0]}>
    <group position={[0, 0, -D]}>
      <mesh position={[0, CAPA / 2, D / 2]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.012, CAPA, D + 0.01]} />
        <meshStandardMaterial color={corCapa} roughness={0.7} />
      </mesh>
      <mesh position={[0, CAPA + MIOLO / 2, D / 2]} castShadow receiveShadow>
        <boxGeometry args={[W, MIOLO, D - 0.008]} />
        <meshStandardMaterial color="#E9DFC8" roughness={0.95} />
      </mesh>
      <mesh position={[0, TOPO + 0.0004, D / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[W, D - 0.008]} />
        <meshStandardMaterial map={baixo} roughness={0.92} />
      </mesh>
      <group position={[0, TOPO, 0]} rotation={[tampa * GRAU, 0, 0]}>
        <mesh position={[0, D / 2, -MIOLO - CAPA / 2]} castShadow receiveShadow>
          <boxGeometry args={[W + 0.012, D + 0.01, CAPA]} />
          <meshStandardMaterial color={corCapa} roughness={0.7} />
        </mesh>
        <mesh position={[0, D / 2 - 0.004, -MIOLO / 2]} castShadow receiveShadow>
          <boxGeometry args={[W, D - 0.008, MIOLO]} />
          <meshStandardMaterial color="#E9DFC8" roughness={0.95} />
        </mesh>
        <mesh position={[0, D / 2 - 0.004, 0.0006]} receiveShadow>
          <planeGeometry args={[W, D - 0.008]} />
          <meshStandardMaterial map={fundo} roughness={0.95} />
        </mesh>
        <mesh position={[0, D / 2, -MIOLO - CAPA - 0.0006]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[W + 0.012, D + 0.01]} />
          <meshStandardMaterial map={capa} roughness={0.55} />
        </mesh>
      </group>
      {children}
    </group>
  </group>
);

/** Textura da capa real, já girada para ficar de pé quando o livro se levanta. */
export const texturaCapa = (img: HTMLImageElement) => {
  const capa = new THREE.Texture(img);
  capa.colorSpace = THREE.SRGBColorSpace;
  capa.center.set(0.5, 0.5);
  capa.rotation = Math.PI;
  capa.anisotropy = 8;
  capa.needsUpdate = true;
  return capa;
};
