import React from "react";
import { Easing, interpolate } from "remotion";
import * as THREE from "three";
import type { Narracao } from "../doc/narracao";
import { clamp } from "../doc/tema";
import { GRAU, PopUp, TOPO, rampa, type Rec } from "./LivroVivo";
import { barcoPapel, camaPapel, cavaloPapel, dorminhocoPapel, etiquetaPapel, funcionarioPapel, ilhaPapel, janelaPapel, meninoNaPalhaPapel, ondaPapel, povoadoPapel, relogioPapel, vultoMongePapel } from "./papel";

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
  /** título corrente da página de pé (padrão: "Começo do livro · título") */
  cabeca?: string;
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

// ---------------------------------------------------------------- O Duplo, cap. V: o desconhecido na cama dele
const DUPLO_TRECHO: Cenario = {
  corCapa: "#2A2F3A",
  cabeca: "O Duplo · capítulo V",
  texturas: () => ({ janela: janelaPapel(), cama: camaPapel(), homem: funcionarioPapel(), etiqueta: etiquetaPapel("Goliádkin") }),
  noite: ({ t, nar }) => interpolate(t, [0, ini(nar, "l3"), ini(nar, "l3") + 2.5], [0.85, 0.85, 0.5], clamp),
  pecas: ({ t, nar, tFecha }, tx) => {
    const some = 1 - rampa(t, tFecha - 0.25, tFecha + 0.3);
    const sobe = (q: number, d = 0.9) => rampa(t, q, q + d, salto) * some;
    const tGrito = ini(nar, "l1");
    const tReconhece = ini(nar, "l2");
    const tDuplo = dita(nar, "duplo");
    const treme = interpolate(t, [tGrito, tGrito + 0.4, tReconhece, tReconhece + 0.6], [0, 1, 1, 0], clamp);
    const aceno = Math.sin(t * 2.2) * 0.035; // ele acena com a cabeça, amigavelmente
    // Goliádkin entra pela esquerda e para no limiar; depois recua meio passo
    const xEle = interpolate(t, [0.9, 2.4, tReconhece, tReconhece + 1.2], [-0.24, -0.135, -0.135, -0.155], { ...clamp, easing: Easing.inOut(Easing.sin) });
    return (
      <>
        <PopUp rec={tx.janela} x={0.1} z={0.05} h={0.25} u={sobe(0.5)} />
        {/* o desconhecido, sentado na cama: de capote e de chapéu */}
        <PopUp rec={tx.homem} x={0.06} z={0.3} h={0.21} u={sobe(0.9, 1.1)} y={0.012} giro={Math.PI + aceno} />
        <PopUp rec={tx.cama} x={0.035} z={0.33} h={0.14} u={sobe(0.6)} />
        {/* Goliádkin, no limiar do quarto */}
        <PopUp rec={tx.homem} x={xEle + Math.sin(t * 38) * 0.0018 * treme} z={0.44} h={0.21} u={sobe(1.0)} giro={Math.sin(t * 31) * 0.02 * treme} />
        {/* o mesmo nome nos dois */}
        <PopUp rec={tx.etiqueta} x={-0.13} z={0.535} h={0.026} u={sobe(tDuplo - 0.3, 0.6)} />
        <PopUp rec={tx.etiqueta} x={0.075} z={0.535} h={0.026} u={sobe(tDuplo, 0.6)} />
      </>
    );
  },
};

// ---------------------------------------------------------------- O Peregrino, cap. II: o monge morto e o sinal
const PEREGRINO_TRECHO: Cenario = {
  corCapa: "#2B2620",
  cabeca: "O Peregrino Encantado · capítulo II",
  texturas: () => ({ menino: meninoNaPalhaPapel(), monge: vultoMongePapel(), o0: ondaPapel("t0", "#1B2338"), o1: ondaPapel("t1", "#262F4A"), o2: ondaPapel("t2", "#323D5E") }),
  noite: ({ t, nar }) => interpolate(t, [0, ini(nar, "l3"), ini(nar, "l3") + 3], [0.9, 0.9, 0.3], clamp),
  pecas: ({ t, nar, tFecha }, tx) => {
    const some = 1 - rampa(t, tFecha - 0.25, tFecha + 0.3);
    const sobe = (q: number, d = 0.9) => rampa(t, q, q + d, salto) * some;
    const tSome = ini(nar, "l3");
    const tPerdicoes = dita(nar, "perdições");
    // o monge sobe devagar atrás do menino, inclina-se ao falar, e desaparece
    const uMonge = rampa(t, 1.2, 3.4, Easing.out(Easing.cubic)) * (1 - rampa(t, tSome, tSome + 0.9)) * some;
    return (
      <>
        <PopUp rec={tx.monge} x={0.07} z={0.2} h={0.27} u={uMonge} giro={-0.25} y={0.012 + Math.sin(t * 1.1) * 0.005} />
        <PopUp rec={tx.menino} x={-0.05} z={0.38} h={0.095} u={sobe(0.5)} />
        {/* as perdições, uma atrás da outra */}
        {(["o0", "o1", "o2"] as const).map((k, i) => (
          <PopUp key={k} rec={tx[k]} x={Math.sin(t * 0.8 + i * 2) * 0.02} z={0.12 + i * 0.07} h={0.2 - i * 0.045} u={sobe(tPerdicoes + i * 0.55, 0.8)} />
        ))}
      </>
    );
  },
};

// ---------------------------------------------------------------- O Peregrino, o sinal (regras do gancho): tudo já em cena no quadro 0
const PEREGRINO_SINAL: Cenario = {
  corCapa: "#2B2620",
  cabeca: "O Peregrino Encantado · capítulo II",
  texturas: () => ({ menino: meninoNaPalhaPapel(), monge: vultoMongePapel(), o0: ondaPapel("t0", "#1B2338"), o1: ondaPapel("t1", "#262F4A"), o2: ondaPapel("t2", "#323D5E") }),
  noite: ({ t, nar }) => {
    const tVira = Math.max(2.2, Math.min(3.6, dita(nar, "naquela") || dita(nar, "você")));
    return interpolate(t, [tVira, tVira + 0.5, ini(nar, "l2"), ini(nar, "l2") + 2.5], [0.1, 0.7, 0.7, 0.15], clamp);
  },
  pecas: ({ t, nar, tFecha }, tx) => {
    const some = 1 - rampa(t, tFecha - 0.25, tFecha + 0.3);
    const tSome = ini(nar, "l2");
    const tPerdicoes = dita(nar, "perdições");
    const uMonge = (1 - rampa(t, tSome, tSome + 0.9)) * some;
    // "naquela noite" (A) ou "você vai perecer" (B): o vulto cresce e chega perto
    const tVira = Math.max(2.2, Math.min(3.6, dita(nar, "naquela") || dita(nar, "você")));
    const perto = rampa(t, tVira, tVira + 0.45, salto);
    return (
      <>
        {/* o vulto já está de pé no quadro 0; avança um passo quando dá o sinal */}
        <PopUp rec={tx.monge} x={0.1 - perto * 0.03} z={0.18 + perto * 0.08} h={0.25 + perto * 0.045} u={uMonge} giro={-0.25 + perto * 0.12} y={0.012 + Math.sin(t * 1.1) * 0.005} />
        <PopUp rec={tx.menino} x={-0.05} z={0.38} h={0.095} u={some} />
        {(["o0", "o1", "o2"] as const).map((k, i) => (
          <PopUp key={k} rec={tx[k]} x={Math.sin(t * 0.8 + i * 2) * 0.02} z={0.12 + i * 0.07} h={0.2 - i * 0.045} u={rampa(t, tPerdicoes + i * 0.5, tPerdicoes + i * 0.5 + 0.7, salto) * some} />
        ))}
      </>
    );
  },
};

export const CENARIOS: Record<string, Cenario> = { "comeco-duplo": DUPLO, "comeco-peregrino": PEREGRINO, "trecho-duplo": DUPLO_TRECHO, "trecho-peregrino": PEREGRINO_TRECHO, "peregrino-sinal-a": PEREGRINO_SINAL, "peregrino-sinal-b": PEREGRINO_SINAL };
