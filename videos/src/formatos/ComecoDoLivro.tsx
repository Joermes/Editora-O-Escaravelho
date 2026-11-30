import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Easing, Sequence, interpolate, useCurrentFrame } from "remotion";
import { TransitionSeries, linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { Pelicula, Poeira, VazamentoDeLuz } from "../doc/efeitos";
import { Chamada, Retrato, VINHETA_CURTA_S, VinhetaCurta, temRetrato } from "../doc/pecas";
import { Petersburgo, type Paleta } from "../doc/Petersburgo";
import { COR, FPS, TEXTO, capaLocal, clamp, livroPorNumero, sobrenome, type Livro } from "../doc/tema";
import { Palavras, Rotulo, TituloFenda, contarPalavras } from "../doc/tipografia";
import { clarao, fenda, tinta } from "../doc/transicoes";
import { SFX, Som, Trilha } from "../doc/som";

// Formato 1 — Começo do livro.
// O primeiro parágrafo da nossa tradução (livros.json › abertura) em tipografia
// cinética sobre cenário de época, sempre em português (quem vê o vídeo
// compra a tradução; o original não entra). Fecha com a chamada do número
// e a vinheta curta. Duração calculada pelo tamanho do texto (20–45 s).

export type ComecoDoLivroProps = {
  numero: string;
  /** Chamada final (linha de cima). */
  chamada?: string;
  /** Linha de baixo da chamada. */
  rodape?: string;
  paleta?: Paleta;
  trilha?: string;
};

const AMOSTRA =
  "Aqui entra o primeiro parágrafo da *nossa tradução,* frase a frase, no ritmo da leitura. Este texto é só um exemplo, para avaliar o movimento das palavras sobre o cenário.";

const T = {
  abertura: 4.2 * FPS,
  chamada: 4.6 * FPS,
  transicao: 22,
  passo: 3,
  leituraPorPalavra: 7.5,
};

/** Quebra o parágrafo em trechos de leitura (frases; frases longas viram duas). */
export const trechos = (texto: string): string[] => {
  const frases = texto.match(/[^.!?…]+[.!?…]+["»”]?|[^.!?…]+$/g) ?? [texto];
  const saida: string[] = [];
  for (const f of frases.map((x) => x.trim()).filter(Boolean)) {
    if (contarPalavras(f) <= 18) {
      saida.push(f);
      continue;
    }
    const partes = f.split(/(?<=[,;:—])\s+/);
    let atual = "";
    for (const p of partes) {
      if (atual && contarPalavras(atual + " " + p) > 16) {
        saida.push(atual);
        atual = p;
      } else {
        atual = atual ? `${atual} ${p}` : p;
      }
    }
    if (atual) {
      saida.push(atual);
    }
  }
  return saida;
};

const duracaoTrecho = (t: string) => {
  const n = contarPalavras(t);
  return Math.round(12 + n * T.passo + n * T.leituraPorPalavra + 26);
};

export const planoComeco = (livro: Livro) => {
  const texto = livro.abertura ?? AMOSTRA;
  const lista = trechos(texto);
  const duracoes = lista.map(duracaoTrecho);
  const texto_total = duracoes.reduce((a, b) => a + b, 0);
  const transicoes = 3 * T.transicao;
  const total = T.abertura + texto_total + T.chamada + Math.round(VINHETA_CURTA_S * FPS) - transicoes;
  return { amostra: !livro.abertura, lista, duracoes, texto_total, total };
};

export const metadataComeco: CalculateMetadataFunction<ComecoDoLivroProps> = ({ props }) => {
  const { total } = planoComeco(livroPorNumero(props.numero));
  return { durationInFrames: Math.min(45 * FPS, Math.max(20 * FPS, total)) };
};

// ---------------------------------------------------------------- cenas
const Abertura: React.FC<{ livro: Livro; paleta: Paleta }> = ({ livro, paleta }) => (
  <AbsoluteFill>
    <Petersburgo paleta={paleta} zoom={[1.18, 1.05]} pan={[60, -40]} tilt={[-60, 0]} acesas={0.25} lampiaoPerto={false} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,21,15,0.85), rgba(4,21,15,0.25) 45%, rgba(4,21,15,0.75))" }} />
    <Poeira n={45} semente="abre" />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: temRetrato(livro.autor) ? 250 : 520 }}>
      {temRetrato(livro.autor) ? (
        <div style={{ marginBottom: 60 }}>
          <Retrato autor={livro.autor} largura={330} />
        </div>
      ) : null}
      <Rotulo texto={`Começo do livro · nº ${livro.numero}`} inicio={4} saida={T.abertura - 18} />
      <div style={{ height: 70 }} />
      <TituloFenda texto={livro.titulo} inicio={16} saida={T.abertura - 16} tamanho={livro.titulo.length > 12 ? 130 : 170} />
      <Sub inicio={46} saida={T.abertura - 18}>
        {livro.autor}
        {livro.ano_original ? ` · ${livro.ano_original}` : ""}
      </Sub>
    </AbsoluteFill>
    <VazamentoDeLuz inicio={20} duracao={70} semente="abre" />
  </AbsoluteFill>
);

const Sub: React.FC<{ inicio: number; saida: number; children: React.ReactNode }> = ({ inicio, saida, children }) => {
  const frame = useCurrentFrame();
  const u = interpolate(frame, [inicio, inicio + 20], [0, 1], clamp);
  const s = interpolate(frame, [saida, saida + 12], [0, 1], clamp);
  return (
    <div
      style={{
        marginTop: 26,
        fontFamily: TEXTO, fontStyle: "italic",
        fontSize: 44,
        color: COR.douradoClaro,
        opacity: u * (1 - s),
        letterSpacing: `${0.02 + 0.04 * u}em`,
        filter: `blur(${(1 - u) * 6 + s * 6}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Leitura: React.FC<{ livro: Livro; lista: string[]; duracoes: number[]; total: number; amostra: boolean; paleta: Paleta }> = ({
  livro,
  lista,
  duracoes,
  total,
  amostra,
  paleta,
}) => {
  const frame = useCurrentFrame();
  const inicios = duracoes.map((_, i) => duracoes.slice(0, i).reduce((a, b) => a + b, 0));
  const progresso = interpolate(frame, [0, total], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Petersburgo paleta={paleta} zoom={[1.06, 1.3]} pan={[-160, 120]} tilt={[0, -90]} acesas={0.4} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,21,15,0.15) 20%, rgba(4,21,15,0.9) 62%, rgba(4,21,15,0.96))" }} />
      <Poeira n={60} semente="leitura" deriva={-frame * 2} />
      {/* fio de leitura: avança com o texto */}
      <div style={{ position: "absolute", left: 60, top: 1010, width: 2, height: 620, background: "rgba(215,165,91,0.18)" }}>
        <div style={{ width: 2, height: `${progresso * 100}%`, background: COR.dourado, boxShadow: `0 0 12px ${COR.dourado}` }} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 940, fontFamily: TEXTO, fontStyle: "italic", fontSize: 28, color: COR.dourado, opacity: interpolate(frame, [0, 20], [0, 0.85], clamp) }}>
        {sobrenome(livro.autor)}, <span style={{ fontStyle: "normal", fontFamily: TEXTO }}>{livro.titulo}</span> · trad. {livro.tradutor}
      </div>
      {lista.map((t, i) => (
        <Sequence key={i} from={inicios[i]} durationInFrames={duracoes[i]} layout="none">
          <AbsoluteFill style={{ padding: "0 90px", paddingTop: 1010 }}>
            <Palavras texto={t} inicio={12} passo={T.passo} saida={duracoes[i] - 22} tamanho={64} entrelinha={1.34} />
          </AbsoluteFill>
        </Sequence>
      ))}
      {amostra ? (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 90,
            padding: "10px 18px",
            border: `2px solid ${COR.dourado}`,
            color: COR.dourado,
            fontFamily: TEXTO,
            fontSize: 24,
            letterSpacing: "0.08em",
            background: "rgba(4,21,15,0.7)",
          }}
        >
          AMOSTRA · falta “abertura” do nº {livro.numero} em livros.json
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- composição
export const ComecoDoLivro: React.FC<ComecoDoLivroProps> = ({
  numero,
  chamada = "Leia a amostra grátis",
  rodape = "no link da bio",
  paleta = "noite",
  trilha = "audio/musica/goldberg-aria.mp3",
}) => {
  const livro = livroPorNumero(numero);
  const plano = planoComeco(livro);
  const tr = <P extends Record<string, unknown>>(p: TransitionPresentation<P>) => (
    <TransitionSeries.Transition presentation={p} timing={linearTiming({ durationInFrames: T.transicao, easing: Easing.inOut(Easing.cubic) })} />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: COR.verdeFundo, fontVariantNumeric: "lining-nums" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={T.abertura}>
          <Abertura livro={livro} paleta={paleta} />
        </TransitionSeries.Sequence>
        {tr(fenda())}
        <TransitionSeries.Sequence durationInFrames={plano.texto_total}>
          <Leitura livro={livro} lista={plano.lista} duracoes={plano.duracoes} total={plano.texto_total} amostra={plano.amostra} paleta={paleta} />
        </TransitionSeries.Sequence>
        {tr(clarao())}
        <TransitionSeries.Sequence durationInFrames={T.chamada}>
          <Chamada numero={livro.numero} linha1={chamada} linha2={rodape} livro={livro} capa={capaLocal(livro)} />
        </TransitionSeries.Sequence>
        {tr(tinta({ cx: 540, cy: 900, semente: 9 }))}
        <TransitionSeries.Sequence durationInFrames={Math.round(VINHETA_CURTA_S * FPS)}>
          <VinhetaCurta />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <Pelicula />
      <Trilha arquivo={trilha} />
      <Som arquivo={SFX.sopro} em={T.abertura - T.transicao} volume={0.22} />
      {plano.duracoes.slice(1).map((_, i) => (
        <Som key={i} arquivo={SFX.pagina} em={T.abertura - T.transicao + plano.duracoes.slice(0, i + 1).reduce((a, b) => a + b, 0)} volume={0.35} />
      ))}
      <Som arquivo={SFX.livro} em={T.abertura + plano.texto_total - 2 * T.transicao + 20} volume={0.5} />
      <Som arquivo={SFX.sino} em={T.abertura + plano.texto_total - 2 * T.transicao + 30} volume={0.16} />
    </AbsoluteFill>
  );
};
