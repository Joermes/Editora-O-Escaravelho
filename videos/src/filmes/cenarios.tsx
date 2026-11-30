import React from "react";
import { Easing, interpolate } from "remotion";
import * as THREE from "three";
import type { Narracao } from "../doc/narracao";
import { clamp } from "../doc/tema";
import { GRAU, PopUp, TOPO, rampa, type Rec } from "./LivroVivo";
import { barcoPapel, camaPapel, cavaloPapel, dorminhocoPapel, ilhaPapel, janelaPapel, ondaPapel, povoadoPapel, relogioPapel } from "./papel";

// Cenários de papel para os "Começos do livro" de livros sem gravuras na
// edição. Cada um desenha as próprias peças (papel.ts) e diz quando sobem,
// seguindo só o que o trecho lido conta (docs/textos_traducao_russos.md).

export type Contexto = { t: number; nar: Narracao; tFecha: number };
export type Cenario = {
  texturas: () => Record<string, Rec>;
  pecas: (c: Contexto, tx: Record<string, Rec>) => React.ReactNode;
  /** 0 = luz quente da vela, 1 = luz fria */
  noite?: (c: Contexto) => number;
  corCapa?: string;
};

const salto = Easing.out(Easing.back(1.4));
const ini = (nar: Narracao, id: string) => (nar.batidas.find((b) => b.id === id) as { inicio: number }).inicio;
const dita = (nar: Narracao, palavra: string) => (nar.palavras.find((w) => w.t.toLowerCase().startsWith(palavra)) ?? { inicio: 0 }).inicio;

// ---------------------------------------------------------------- O Duplo: o quarto de Goliádkin
const DUPLO: Cenario = {
  corCapa: "#2A2F3A",
  texturas: () => ({ janela: janelaPapel(), relogio: relogioPapel(), cama: camaPapel(), ele: dorminhocoPapel(), outro: dorminhocoPapel("#3B4252", "#E9DFC8") }),
  noite: ({ t, nar }) => interpolate(t, [0, 1.5, ini(nar, "l2"), ini(nar, "l2") + 2], [0.55, 0.55, 0.55, 0.8], clamp),
  pecas: ({ t, nar, tFecha }, tx) => {
    const some = 1 - rampa(t, tFecha - 0.25, tFecha + 0.3);
    const sobe = (q: number, d = 0.9) => rampa(t, q, q + d, salto) * some;
    const tAcorda = dita(nar, "despertou");
    const tDuvida = dita(nar, "seguro");
    const tSonho = ini(nar, "l2");
    const pendulo = Math.sin(t * Math.PI) * 0.32;
    const uRel = sobe(1.9);
    return (
      <>
        <PopUp rec={tx.janela} x={-0.09} z={0.05} h={0.25} u={sobe(1.2)} />
        <PopUp rec={tx.relogio} x={0.135} z={0.07} h={0.2} u={uRel} y={0.03} />
        {/* o pêndulo balança de verdade: um segundo para ir, um para voltar */}
        {uRel > 0.95 ? (
          <group position={[0.135, TOPO + 0.102, 0.074]} rotation={[0, 0, pendulo]}>
            <mesh position={[0, -0.03, 0]}>
              <boxGeometry args={[0.003, 0.06, 0.001]} />
              <meshStandardMaterial color="#C9A24F" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.062, 0]} rotation={[0, 0, 0]}>
              <circleGeometry args={[0.011, 24]} />
              <meshStandardMaterial color="#D9B36A" metalness={0.6} roughness={0.4} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ) : null}
        {/* ele se senta na cama quando desperta */}
        <PopUp rec={tx.ele} x={-0.085} z={0.3} h={0.15} u={sobe(tAcorda, 1.1)} y={0.045} />
        {/* o outro: aparece ao lado quando ele já não sabe se acordou ou se dorme */}
        <PopUp rec={tx.outro} x={interpolate(rampa(t, tSonho, tSonho + 3), [0, 1], [0.1, 0.035])} z={0.285} h={0.15} u={sobe(tDuvida + 0.4, 1.4)} y={0.045} giro={Math.PI} />
        <PopUp rec={tx.cama} x={0.01} z={0.33} h={0.16} u={sobe(2.8)} />
      </>
    );
  },
};

// ---------------------------------------------------------------- O Peregrino: o Ládoga, Korela, e de volta ao lago
const PEREGRINO: Cenario = {
  corCapa: "#2B2620",
  texturas: () => ({
    konevets: ilhaPapel("kon", false),
    valaam: ilhaPapel("val", true),
    barco: barcoPapel(),
    povoado: povoadoPapel(),
    cavalo: cavaloPapel(),
    cavalo2: cavaloPapel("#3A2A1C"),
    o0: ondaPapel("p0", "#285A96"),
    o1: ondaPapel("p1", "#3974B2"),
    o2: ondaPapel("p2", "#538EC6"),
    o3: ondaPapel("p3", "#75A8D5"),
  }),
  noite: () => 0.12,
  pecas: ({ t, nar, tFecha }, tx) => {
    const some = 1 - rampa(t, tFecha - 0.25, tFecha + 0.3);
    const sobe = (q: number, d = 0.9) => rampa(t, q, q + d, salto) * some;
    const tKorela = dita(nar, "aportamos");
    const tTerra = ini(nar, "l1");
    const tVolta = ini(nar, "l2");
    // o barco vem, encosta em Korela, e segue viagem
    const xBarco = interpolate(t, [1.2, tKorela + 1.4, tVolta + 0.6, tFecha], [-0.17, 0.02, 0.02, 0.19], { ...clamp, easing: Easing.inOut(Easing.sin) });
    const balanco = Math.sin(t * 1.6);
    const emTerra = rampa(t, tTerra + 0.2, tTerra + 1.2, salto) * (1 - rampa(t, tVolta - 0.2, tVolta + 0.5)) * some;
    const trote = Math.abs(Math.sin(t * 5));
    return (
      <>
        <PopUp rec={tx.konevets} x={-0.14} z={0.05} h={0.09} u={sobe(1.0)} />
        <PopUp rec={tx.valaam} x={0.13} z={0.07} h={0.12} u={sobe(1.5)} />
        {/* Korela: o povoado e os cavalinhos só existem enquanto o texto está em terra */}
        <PopUp rec={tx.povoado} x={0.03} z={0.13} h={0.105} u={emTerra} />
        <PopUp rec={tx.cavalo} x={interpolate(t, [tTerra + 1, tVolta], [-0.12, 0.02], clamp)} z={0.2} h={0.05} u={emTerra} y={trote * 0.004} />
        <PopUp rec={tx.cavalo2} x={interpolate(t, [tTerra + 1, tVolta], [-0.18, -0.05], clamp)} z={0.215} h={0.046} u={emTerra} y={(1 - trote) * 0.004} />
        {/* o lago: quatro fileiras de ondas, cada uma no seu compasso */}
        {(["o0", "o1", "o2", "o3"] as const).map((k, i) => (
          <PopUp key={k} rec={tx[k]} x={Math.sin(t * (0.9 + i * 0.13) + i * 1.4) * 0.03} z={0.27 + i * 0.075} h={0.05 + i * 0.004} u={sobe(0.9 + i * 0.12)} y={Math.sin(t * 1.3 + i) * 0.003} />
        ))}
        {uBarco(tx.barco, xBarco, balanco, sobe(1.3))}
      </>
    );
  },
};

/** O barco entre a segunda e a terceira fileira de ondas, balançando. */
const uBarco = (rec: Rec, x: number, balanco: number, u: number) =>
  u <= 0.1 ? null : (
    <group position={[x, TOPO + 0.012 + balanco * 0.003, 0.385]} rotation={[0, 0, balanco * 3.5 * GRAU]} scale={[Math.min(1, u), Math.min(1, u), 1]}>
      <mesh position={[0, 0.045, 0]} castShadow>
        <planeGeometry args={[0.09 * rec.aspecto, 0.09]} />
        <meshStandardMaterial map={rec.tex} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.95} />
      </mesh>
    </group>
  );

export const CENARIOS: Record<string, Cenario> = { "comeco-duplo": DUPLO, "comeco-peregrino": PEREGRINO };
