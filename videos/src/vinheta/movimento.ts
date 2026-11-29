// Movimento da vinheta animada: tudo é função pura do tempo (em segundos),
// para o Remotion poder renderizar qualquer quadro isoladamente.
import { Easing, interpolate } from "remotion";
import { JUNTAS, type Ponto } from "../marca/rig";

export const BOLA = { x: 966.75, y: 625.75, r: 107.75 };
export const CHAO_Y = 733;

// A bola dá duas voltas inteiras até parar: assim ela chega exatamente
// na orientação do "O" do logo. Distância = 2 voltas × perímetro.
export const DISTANCIA = 2 * 2 * Math.PI * BOLA.r;

// Caminhada: velocidade constante e depois desaceleração linear até parar.
// PRE = quanto da caminhada já aconteceu antes do quadro 0 (fora de quadro).
const PRE = 0.5;
const T_CRUZEIRO = 2.8;
const T_PARADA = 4.4;
const V0 = DISTANCIA / (T_CRUZEIRO + (T_PARADA - T_CRUZEIRO) / 2);
export const FIM_CAMINHADA = T_PARADA - PRE; // 3.9 s

const percorrido = (t: number) => {
  const tw = Math.min(Math.max(t + PRE, 0), T_PARADA);
  if (tw < T_CRUZEIRO) return V0 * tw;
  const u = tw - T_CRUZEIRO;
  const d = T_PARADA - T_CRUZEIRO;
  return V0 * T_CRUZEIRO + V0 * (u - (u * u) / (2 * d));
};

/** Deslocamento do besouro em relação à pose final (≤ 0). */
export const corpoX = (t: number) => percorrido(t) - DISTANCIA;

/** Velocidade normalizada (1 = cruzeiro, 0 = parado). */
export const velocidade = (t: number) => {
  const tw = t + PRE;
  if (tw < T_CRUZEIRO) return 1;
  return Math.max(0, 1 - (tw - T_CRUZEIRO) / (T_PARADA - T_CRUZEIRO));
};

/** Quanto o besouro "está andando" (0..1), para modular balanços. */
export const esforco = (t: number) => Math.min(1, velocidade(t) * 2.5);

// ---------- bola: empurrão final e assentamento ----------
// No fim o besouro dá um último empurrão: a bola se solta das patas, rola um
// pouco adiante, volta e bate nas patas duas vezes, cada vez mais fraco.
export const T_EMPURRAO = 3.55;
const QUIQUES = [
  { amplitude: 10, duracao: 0.36 },
  { amplitude: 3.4, duracao: 0.26 },
  { amplitude: 1.1, duracao: 0.18 },
];
export const IMPACTOS: number[] = [];
{
  let acc = T_EMPURRAO;
  for (const q of QUIQUES) {
    acc += q.duracao;
    IMPACTOS.push(acc);
  }
}
export const FIM_BOLA = IMPACTOS[IMPACTOS.length - 1];

export const folgaBola = (t: number) => {
  let inicio = T_EMPURRAO;
  for (const q of QUIQUES) {
    if (t >= inicio && t < inicio + q.duracao) {
      return q.amplitude * Math.sin((Math.PI * (t - inicio)) / q.duracao);
    }
    inicio += q.duracao;
  }
  return 0;
};

export const bolaX = (t: number) => corpoX(t) + folgaBola(t);
/** Rotação da bola em graus, coerente com o quanto ela rolou. */
export const bolaGiro = (t: number) => ((bolaX(t) + DISTANCIA) / BOLA.r) * (180 / Math.PI);

const pulso = (t: number, a: number, pico: number, b: number) =>
  interpolate(t, [a, pico, b], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: [Easing.out(Easing.cubic), Easing.inOut(Easing.cubic)],
  });

// ---------- corpo ----------
const PERIODO = 1 / 3; // um ciclo de passada, em segundos
const fase = (t: number) => (t + PRE) / PERIODO;

export const poseCorpo = (t: number) => {
  const e = esforco(t);
  const f = fase(t);
  const empurrao = pulso(t, T_EMPURRAO - 0.16, T_EMPURRAO, T_EMPURRAO + 0.32);
  const tranco = pulso(t, IMPACTOS[0] - 0.02, IMPACTOS[0] + 0.05, IMPACTOS[0] + 0.3) * 0.6 +
    pulso(t, IMPACTOS[1] - 0.02, IMPACTOS[1] + 0.04, IMPACTOS[1] + 0.2) * 0.25;
  // suspiro: os élitros levantam um pouco e assentam depois da parada
  const suspiro = pulso(t, 4.05, 4.3, 4.8);
  return {
    // o corpo afunda a cada apoio (duas vezes por ciclo) e arfa com o passo
    dy: e * 2.2 * (0.5 - 0.5 * Math.cos(4 * Math.PI * f)) + empurrao * 2.4 + tranco * 1.2,
    inclinacao: e * 0.55 * Math.sin(2 * Math.PI * f) + empurrao * 1.3 - tranco * 0.7,
    cabeca: e * 1.8 * Math.sin(4 * Math.PI * f + 1.1) + empurrao * 5.5 - tranco * 2.5 + suspiro * 1.2,
    elitros: e * 0.35 * Math.sin(4 * Math.PI * f + 2.4) + suspiro * 2.1 - empurrao * 0.6,
    // patas dianteiras "escalam" a bola que gira: sobem com a superfície e reposicionam
    braco: e * dente(f) * 2.4 - empurrao * 1.6 + tranco * 2.2,
    maoLonge: e * dente(f + 0.5) * 1.7 - empurrao * 1.2 + tranco * 1.5,
  };
};

// dente de serra suavizado em [-1, 1]: sobe devagar, volta rápido
function dente(f: number) {
  const p = f - Math.floor(f);
  if (p < 0.68) return 1 - 2 * (p / 0.68);
  const w = (p - 0.68) / 0.32;
  return -1 + 2 * (0.5 - 0.5 * Math.cos(Math.PI * w));
}

const girar = (p: Ponto, c: Ponto, graus: number): Ponto => {
  const a = (graus * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return { x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a) };
};

// ---------- pernas (cinemática inversa de dois ossos) ----------
type Perna = {
  quadril: Ponto;
  joelho: Ponto;
  tornozelo: Ponto;
  defasagem: number; // fase da passada (0..1)
  altura: number; // quanto o pé levanta no balanço
  comprimentoPe: number; // 0 = pé não inclina
};

export const PERNAS = {
  A: { quadril: JUNTAS.quadrilA, joelho: JUNTAS.joelhoA, tornozelo: JUNTAS.tornozeloA, defasagem: 0, altura: 11, comprimentoPe: 104 },
  B: { quadril: JUNTAS.quadrilB, joelho: JUNTAS.joelhoB, tornozelo: JUNTAS.tornozeloB, defasagem: 0.58, altura: 9, comprimentoPe: 56 },
  M: { quadril: JUNTAS.quadrilM, joelho: JUNTAS.joelhoM, tornozelo: JUNTAS.tornozeloM, defasagem: 0.5, altura: 8, comprimentoPe: 0 },
} as const satisfies Record<string, Perna>;

const APOIO = 0.6; // fração do ciclo com o pé no chão
const dist = (a: Ponto, b: Ponto) => Math.hypot(b.x - a.x, b.y - a.y);
const angulo = (a: Ponto, b: Ponto) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
const suave = Easing.inOut(Easing.quad);

/**
 * Posição do pé em relação ao repouso, no referencial do besouro.
 * No apoio o pé fica cravado no chão (anda para trás exatamente o que o corpo
 * anda para a frente); no balanço levanta e vai à frente. Como o passo é
 * medido pelo quanto o corpo vai andar, as passadas encurtam sozinhas quando
 * ele desacelera e todos os pés terminam na pose do logo.
 */
const passo = (perna: Perna, t: number) => {
  const c = fase(t) - perna.defasagem;
  const k = Math.floor(c);
  const p = c - k;
  const inicio = (k + perna.defasagem) * PERIODO - PRE;
  const fimApoio = inicio + APOIO * PERIODO;
  if (p < APOIO) {
    return { dx: corpoX(fimApoio) - corpoX(t), sobe: 0 };
  }
  const w = (p - APOIO) / (1 - APOIO);
  const proximo = corpoX(fimApoio + PERIODO) - corpoX(inicio + PERIODO);
  return { dx: suave(w) * proximo, sobe: Math.sin(Math.PI * w) * perna.altura * Math.min(1, proximo / 50) };
};

export type PosePerna = {
  quadril: Ponto;
  joelho: Ponto;
  tornozelo: Ponto;
  /** rotações (graus) de cada osso em relação ao repouso */
  rotCoxa: number;
  rotCanela: number;
  rotPe: number;
};

export const posePerna = (nome: keyof typeof PERNAS, t: number): PosePerna => {
  const perna: Perna = PERNAS[nome];
  const corpo = poseCorpo(t);
  // o quadril acompanha o balanço do corpo
  const q0 = girar(perna.quadril, JUNTAS.corpo, corpo.inclinacao);
  const quadril = { x: q0.x, y: q0.y + corpo.dy };
  const { dx, sobe } = passo(perna, t);
  let alvo = { x: perna.tornozelo.x + dx, y: perna.tornozelo.y - sobe };

  const l1 = dist(perna.quadril, perna.joelho);
  const l2 = dist(perna.joelho, perna.tornozelo);
  let d = dist(quadril, alvo);
  const max = (l1 + l2) * 0.9998;
  if (d > max) {
    alvo = { x: quadril.x + ((alvo.x - quadril.x) * max) / d, y: quadril.y + ((alvo.y - quadril.y) * max) / d };
    d = max;
  }
  // de que lado o joelho dobra: o mesmo da pose de repouso
  const cruz =
    (perna.tornozelo.x - perna.quadril.x) * (perna.joelho.y - perna.quadril.y) -
    (perna.tornozelo.y - perna.quadril.y) * (perna.joelho.x - perna.quadril.x);
  const cosA = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const a = Math.atan2(alvo.y - quadril.y, alvo.x - quadril.x) + Math.sign(cruz) * Math.acos(cosA);
  const joelho = { x: quadril.x + l1 * Math.cos(a), y: quadril.y + l1 * Math.sin(a) };

  return {
    quadril,
    joelho,
    tornozelo: alvo,
    rotCoxa: angulo(quadril, joelho) - angulo(perna.quadril, perna.joelho),
    rotCanela: angulo(joelho, alvo) - angulo(perna.joelho, perna.tornozelo),
    // no balanço o tarso arrasta: a ponta de trás fica no chão enquanto o tornozelo sobe
    rotPe: perna.comprimentoPe > 0 ? (-Math.asin(Math.min(0.5, sobe / perna.comprimentoPe)) * 180) / Math.PI : 0,
  };
};
