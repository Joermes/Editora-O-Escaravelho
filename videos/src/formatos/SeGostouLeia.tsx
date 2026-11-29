import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming, type TransitionPresentation } from "@remotion/transitions";
import dados from "../pontes.json";
import { Feixes, Pelicula, Poeira, VazamentoDeLuz } from "../doc/efeitos";
import { Chamada, Retrato, VINHETA_CURTA_S, VinhetaCurta } from "../doc/pecas";
import { Livro3D } from "../doc/Livro3D";
import { Petersburgo } from "../doc/Petersburgo";
import { COR, FPS, TEXTO, TITULO, capaLocal, clamp, livroPorNumero, sobrenome, type Livro } from "../doc/tema";
import { Palavras, Rotulo, TituloFenda } from "../doc/tipografia";
import { clarao, fenda, tinta } from "../doc/transicoes";
import { NARRACOES } from "../narracao";
import { SFX, Som, Trilha } from "../doc/som";

// Formato 5 — Se você gostou de X, leia Y.
// Ponte entre um livro em alta (fora do catálogo) e um livro nosso.
// Os dados vêm de src/pontes.json (cada frase com fonte em docs/fontes.md).
// Cenas: gancho no mundo de X (noite branca) → linha do tempo dividida entre
// os dois mundos → ligações (autor/retrato, cidade, tema com efeito de duplo)
// → revelação do nosso livro → chamada com o número → vinheta curta.

type Ligacao = { rotulo: string; texto: string; retrato?: boolean; retrato_legenda?: string; duplo?: boolean; fonte: string };
type Ponte = {
  id: string;
  gancho: string;
  de: { titulo: string; autor: string; ano: string; subtitulo?: string; fonte: string };
  para: string;
  linha_do_tempo?: { texto: string; fonte: string };
  ligacoes: Ligacao[];
  selo: string;
};

const PONTES = dados.pontes as Ponte[];
export const pontePorId = (id: string): Ponte => {
  const p = PONTES.find((x) => x.id === id);
  if (!p) {
    throw new Error(`Ponte "${id}" não existe em pontes.json`);
  }
  return p;
};

export type SeGostouLeiaProps = { ponte: string; chamada?: string; rodape?: string; trilha?: string };

const D = { gancho: 150, tempo: 180, ligacao: 135, revela: 150, chamada: 138, transicao: 22 };

/** Quadro, dentro da cena, em que a fala começa (depois que a transição assenta). */
const VOZ_EM = 24;

/**
 * Linha do tempo: cada cena dura o mínimo do formato ou o tempo da fala, o que for maior.
 * Devolve o início absoluto de cada cena (já descontadas as transições) e os trechos de voz.
 */
export const planoSeGostou = (p: Ponte) => {
  const nar = NARRACOES[p.id] ?? {};
  const base: [string, number][] = [
    ["gancho", D.gancho],
    ...(p.linha_do_tempo ? ([["tempo", D.tempo]] as [string, number][]) : []),
    ...p.ligacoes.map((_, i) => [`ligacao${i}`, D.ligacao] as [string, number]),
    ["revela", D.revela],
    ["chamada", D.chamada],
    ["vinheta", Math.round(VINHETA_CURTA_S * FPS)],
  ];
  let inicio = 0;
  const cenas = base.map(([chave, minimo], i) => {
    const fala = nar[chave];
    const dur = fala ? Math.max(minimo, VOZ_EM + Math.ceil(fala.duracao * FPS) + 26) : minimo;
    const c = { chave, dur, inicio, fala };
    inicio += dur - (i < base.length - 1 ? D.transicao : 0);
    return c;
  });
  const falas = cenas.filter((c) => c.fala).map((c) => ({ arquivo: c.fala!.arquivo, inicio: c.inicio + VOZ_EM, fim: c.inicio + VOZ_EM + Math.ceil(c.fala!.duracao * FPS) }));
  const dur = Object.fromEntries(cenas.map((c) => [c.chave, c.dur]));
  return { cenas, dur, falas, total: inicio };
};

// ---------------------------------------------------------------- cenas
const Gancho: React.FC<{ p: Ponte }> = ({ p }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Petersburgo paleta="noiteBranca" zoom={[1.2, 1.04]} pan={[-80, 60]} tilt={[40, -20]} acesas={0.08} lampiaoPerto={false} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(240,230,210,0.0) 30%, rgba(30,43,40,0.55) 100%)" }} />
      <Poeira n={40} semente="branca" cor="#FFFFFF" forca={0.7} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 470 }}>
        <Palavras texto={p.gancho} inicio={6} passo={5} saida={dur - 20} tamanho={64} italico cor={COR.verde} sombra={false} alinhamento="center" />
        <div style={{ height: 30 }} />
        <TituloFenda texto={p.de.titulo} inicio={22} saida={dur - 18} tamanho={p.de.titulo.length > 12 ? 140 : 170} cor={COR.verde} />
        <div
          style={{
            marginTop: 20,
            fontFamily: TEXTO,
            fontStyle: "italic",
            fontSize: 38,
            color: "#24352F",
            opacity: interpolate(frame, [56, 76], [0, 1], clamp) * interpolate(frame, [dur - 20, dur - 8], [1, 0], clamp),
            textAlign: "center",
            lineHeight: 1.4,
          }}
        >
          {sobrenome(p.de.autor)} · {p.de.ano}
          {p.de.subtitulo ? (
            <>
              <br />
              <span style={{ fontSize: 32, opacity: 0.8 }}>“{p.de.subtitulo}”</span>
            </>
          ) : null}
        </div>
      </AbsoluteFill>
      <VazamentoDeLuz inicio={10} duracao={80} cor="#F6D9A0" semente="g" />
    </AbsoluteFill>
  );
};

/** Dois mundos empilhados: a noite branca de X em cima, a noite de Y embaixo, e a linha do tempo no meio. */
const LinhaDoTempo: React.FC<{ p: Ponte; livro: Livro }> = ({ p, livro }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const anoDe = Number(p.de.ano);
  const anoPara = Number(livro.ano_original);
  const mola = Easing.bezier(0.16, 1, 0.3, 1);
  const abre = interpolate(frame, [0, 30], [0, 1], { ...clamp, easing: mola });
  const traco = interpolate(frame, [34, 80], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ano = Math.round(interpolate(frame, [34, 80], [anoDe, anoPara], clamp));
  const xDe = 820;
  const xPara = 260;
  const xAtual = xDe + (xPara - xDe) * traco;
  const meio = 960;
  return (
    <AbsoluteFill>
      {/* metade de cima: mundo de X */}
      <AbsoluteFill>
        <Petersburgo paleta="noiteBranca" zoom={[1.1, 1.18]} pan={[0, -90]} tilt={[-430, -470]} acesas={0.08} lampiaoPerto={false} />
      </AbsoluteFill>
      {/* metade de baixo: mundo de Y, câmera indo para o lado oposto (parallax cruzado) */}
      <AbsoluteFill style={{ clipPath: `inset(${meio + (1 - abre) * 960}px 0 0 0)` }}>
        <Petersburgo paleta="noite" zoom={[1.1, 1.2]} pan={[0, 110]} tilt={[-160, -220]} acesas={0.45} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,21,15,0.2), rgba(4,21,15,0.7))" }} />
      </AbsoluteFill>
      {/* linha do tempo */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={0} x2={1080} y1={meio} y2={meio} stroke={COR.dourado} strokeWidth={2} opacity={0.35 * abre} />
        <line x1={xDe} x2={xAtual} y1={meio} y2={meio} stroke={COR.dourado} strokeWidth={5} style={{ filter: `drop-shadow(0 0 8px ${COR.dourado})` }} />
        <circle cx={xDe} cy={meio} r={14 * abre} fill={COR.dourado} />
        <circle cx={xPara} cy={meio} r={16 * interpolate(frame, [78, 92], [0, 1], { ...clamp, easing: Easing.out(Easing.back(3)) })} fill={COR.dourado} />
        <circle cx={xPara} cy={meio} r={16 + interpolate(frame, [80, 120], [0, 90], clamp)} fill="none" stroke={COR.dourado} strokeWidth={2} opacity={interpolate(frame, [80, 120], [0.9, 0], clamp)} />
      </svg>
      {/* rótulos dos dois livros */}
      <div style={{ position: "absolute", left: xDe - 300, width: 380, top: meio - 560, textAlign: "right", opacity: abre }}>
        <div style={{ fontFamily: TITULO, fontSize: 70, fontWeight: 600, color: COR.verde }}>{anoDe}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 38, color: "#24352F" }}>{p.de.titulo}</div>
      </div>
      <div style={{ position: "absolute", left: xPara - 80, width: 420, top: meio + 50, opacity: interpolate(frame, [84, 104], [0, 1], clamp) }}>
        <div style={{ fontFamily: TITULO, fontSize: 70, fontWeight: 600, color: COR.dourado }}>{anoPara}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 38, color: COR.douradoClaro }}>{livro.titulo}</div>
      </div>
      {/* contador correndo para trás no tempo */}
      <div
        style={{
          position: "absolute",
          left: xAtual - 90,
          width: 180,
          top: meio - 52,
          textAlign: "center",
          fontFamily: TITULO,
          fontSize: 34,
          fontWeight: 600,
          color: COR.papel,
          textShadow: "0 0 12px rgba(0,0,0,0.9)",
          opacity: interpolate(frame, [34, 40, 80, 88], [0, 1, 1, 0], clamp),
          transform: "translateY(-30px)",
        }}
      >
        {ano}
      </div>
      {p.linha_do_tempo ? (
        <AbsoluteFill style={{ padding: "0 90px", paddingTop: 1320 }}>
          <Palavras texto={p.linha_do_tempo.texto} inicio={96} passo={4} saida={dur - 22} tamanho={72} alinhamento="center" fonte="titulo" />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/** Texto com o próprio duplo: uma cópia fantasma se descola, treme e volta. */
const Duplicado: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const forca = interpolate(frame, [40, 70, 110, 125], [0, 1, 1, 0.3], clamp);
  const dx = Math.sin(frame / 9) * 22 * forca + Math.sin(frame * 1.7) * 2 * forca;
  const dy = Math.cos(frame / 13) * 8 * forca;
  return (
    <div style={{ position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px)`, opacity: 0.4 * forca, filter: "blur(1.5px) sepia(1) saturate(3) hue-rotate(-10deg)", mixBlendMode: "screen" }}>
        {children}
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${-dx * 0.5}px, ${-dy * 0.5}px)`, opacity: 0.18 * forca, filter: "blur(3px)", mixBlendMode: "screen" }}>
        {children}
      </div>
      {children}
    </div>
  );
};

const CenaLigacao: React.FC<{ l: Ligacao; i: number; livro: Livro }> = ({ l, i, livro }) => {
  const { durationInFrames } = useVideoConfig();
  const texto = <Palavras texto={l.texto} inicio={l.retrato ? 26 : 16} passo={3.5} saida={durationInFrames - 22} tamanho={l.retrato ? 62 : 70} alinhamento="center" fonte="titulo" />;
  // cada ligação com um movimento de câmera diferente
  const camera = [
    { zoom: [1.3, 1.4], pan: [120, 40], tilt: [-220, -260] },
    { zoom: [1.0, 1.25], pan: [-200, 180], tilt: [60, 0] },
    { zoom: [1.15, 1.25], pan: [40, -60], tilt: [-420, -520] },
  ][i % 3] as { zoom: [number, number]; pan: [number, number]; tilt: [number, number] };
  return (
    <AbsoluteFill>
      <Petersburgo paleta="noite" {...camera} acesas={0.4} lampiaoPerto={!l.retrato} />
      <AbsoluteFill style={{ background: l.retrato ? "rgba(4,21,15,0.72)" : "linear-gradient(180deg, rgba(4,21,15,0.1) 25%, rgba(4,21,15,0.82) 60%)" }} />
      <Feixes forca={0.2} angulo={-16} x={30} />
      <Poeira n={55} semente={`lig${i}`} />
      {l.retrato ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
          <Retrato autor={livro.autor} largura={470} legenda={l.retrato_legenda} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", padding: "0 80px", paddingTop: l.retrato ? 1130 : 1060 }}>
        <Rotulo texto={l.rotulo} inicio={4} saida={durationInFrames - 20} />
        <div style={{ height: 44 }} />
        {l.duplo ? <Duplicado>{texto}</Duplicado> : texto}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Revelacao: React.FC<{ p: Ponte; livro: Livro }> = ({ p, livro }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${COR.verdeMedio}, ${COR.verdeFundo} 70%)` }}>
      <Feixes forca={0.3} angulo={10} x={55} />
      <Poeira n={70} semente="revela" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 200 }}>
        <Palavras texto="leia" inicio={4} passo={4} tamanho={60} italico cor={COR.douradoClaro} alinhamento="center" />
        <TituloFenda texto={livro.titulo} inicio={14} tamanho={180} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 620 }}>
        <Livro3D livro={livro} src={capaLocal(livro)} largura={470} inicio={30} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 230 }}>
        <div
          style={{
            fontFamily: TITULO,
            fontWeight: 600,
            fontSize: 30,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: COR.dourado,
            opacity: interpolate(frame, [60, 80], [0, 1], clamp),
            marginRight: "-0.3em",
          }}
        >
          {p.selo}
        </div>
        <div style={{ marginTop: 14, fontFamily: TEXTO, fontStyle: "italic", fontSize: 34, color: COR.douradoClaro, opacity: interpolate(frame, [70, 90], [0, 1], clamp) }}>
          tradução de {livro.tradutor}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- composição
export const SeGostouLeia: React.FC<SeGostouLeiaProps> = ({ ponte, chamada = "Leia a amostra grátis", rodape = "no link da bio", trilha = "audio/musica/noturno.mp3" }) => {
  const p = pontePorId(ponte);
  const livro = livroPorNumero(p.para);
  const plano = planoSeGostou(p);
  const tr = <P extends Record<string, unknown>>(pr: TransitionPresentation<P>, key?: string) => (
    <TransitionSeries.Transition key={key} presentation={pr} timing={linearTiming({ durationInFrames: D.transicao, easing: Easing.inOut(Easing.cubic) })} />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: COR.verdeFundo, fontVariantNumeric: "lining-nums" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={plano.dur.gancho}>
          <Gancho p={p} />
        </TransitionSeries.Sequence>
        {p.linha_do_tempo ? tr(fenda()) : null}
        {p.linha_do_tempo ? (
          <TransitionSeries.Sequence durationInFrames={plano.dur.tempo}>
            <LinhaDoTempo p={p} livro={livro} />
          </TransitionSeries.Sequence>
        ) : null}
        {p.ligacoes.flatMap((l, i) => [
          i % 2 ? tr(fenda(), `t${i}`) : tr(tinta({ cx: 540, cy: 600 + i * 300, semente: i + 2 }), `t${i}`),
          <TransitionSeries.Sequence key={`l${i}`} durationInFrames={plano.dur[`ligacao${i}`]}>
            <CenaLigacao l={l} i={i} livro={livro} />
          </TransitionSeries.Sequence>,
        ])}
        {tr(clarao())}
        <TransitionSeries.Sequence durationInFrames={plano.dur.revela}>
          <Revelacao p={p} livro={livro} />
        </TransitionSeries.Sequence>
        {tr(fenda())}
        <TransitionSeries.Sequence durationInFrames={plano.dur.chamada}>
          <Chamada numero={livro.numero} linha1={chamada} linha2={rodape} />
        </TransitionSeries.Sequence>
        {tr(tinta({ cx: 540, cy: 900, semente: 9 }))}
        <TransitionSeries.Sequence durationInFrames={Math.round(VINHETA_CURTA_S * FPS)}>
          <VinhetaCurta />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <Pelicula />
      {/* som: trilha que abaixa sob a voz, falas e efeitos nas trocas de cena */}
      <Trilha arquivo={trilha} falas={plano.falas} />
      {plano.falas.map((f) => (
        <Som key={f.arquivo} arquivo={f.arquivo} em={f.inicio} />
      ))}
      {plano.cenas.slice(1, -1).map((c) => (
        <Som key={c.chave} arquivo={c.chave === "revela" ? SFX.soproLongo : SFX.sopro} em={c.inicio} volume={0.22} />
      ))}
      <Som arquivo={SFX.livro} em={plano.cenas.find((c) => c.chave === "revela")!.inicio + 46} volume={0.5} />
      <Som arquivo={SFX.sino} em={plano.cenas.find((c) => c.chave === "chamada")!.inicio + 18} volume={0.16} />
    </AbsoluteFill>
  );
};
