import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Freeze, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import dados from "../documentarios.json";
import { Pelicula } from "../doc/efeitos";
import { Legenda, type Narracao, type Palavra } from "../doc/narracao";
import { VINHETA_CURTA_S, VinhetaCurta } from "../doc/pecas";
import { COR, FPS, TITULO, clamp, livroPorNumero, type Livro } from "../doc/tema";
import { NARRACOES } from "../narracao";
import { CENAS_DICKENS } from "./dickens";
import { CENAS_ROBO } from "./cenasRobo";
import { CENAS_PEREGRINO } from "./cenasPeregrino";
import { SemSom, Som } from "./som";
import { DURACAO_TRANSICAO, Entrada, type TipoTransicao } from "./transicao";
import { SFX } from "../doc/som";
import { CENAS_PELOTAO } from "./pelotao";

const CENAS_POR_DOC: Record<string, Record<string, React.FC<PropsCena>>> = { "doc-pelotao": CENAS_PELOTAO, "doc-dickens": CENAS_DICKENS, "doc-robo": CENAS_ROBO, "doc-peregrino": CENAS_PEREGRINO };

// Documentários do selo (src/documentarios.json). Mesma gramática dos Reels:
// narração numa tomada só, corte seco no começo da fala de cada batida, legenda
// palavra a palavra. Novidades: `pausa` (silêncio antes de uma revelação: o
// áudio é tocado em trechos, o arquivo fica intacto) e cenas próprias por
// episódio, que recebem `q(palavra)` para sincronizar gestos com a fala.

export type BatidaDoc = { id: string; tipo: string; fala: string; pausa?: number; tag?: string; transicao?: string } & Record<string, unknown>;
export type Trilha = { arquivo: string; de?: string; ate?: string; volume?: number };
export type Doc = { id: string; livro?: string; titulo?: string; trilha?: Trilha[]; roteiro: BatidaDoc[] };
const DOCS = dados.documentarios as unknown as Doc[];
export const docPorId = (id: string) => {
  const d = DOCS.find((x) => x.id === id);
  if (!d) throw new Error(`Documentário "${id}" não existe em documentarios.json`);
  return d;
};
export const IDS_DOCS = DOCS.map((d) => d.id);

export type PropsCena = {
  b: BatidaDoc;
  dur: number;
  /** quadro (relativo à cena) em que a palavra é dita, a partir do começo da batida */
  q: (palavra: string, ordem?: number) => number;
  nar: Narracao;
  livro?: Livro;
  inicio: number;
};

const VINHETA = Math.round(VINHETA_CURTA_S * FPS);

const limpa = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

export const planoDoc = (d: Doc) => {
  const bruta = NARRACOES[d.id] as Narracao;
  // deslocamento acumulado de cada batida (pausas inseridas antes dela)
  const desloc: number[] = [];
  let acc = 0;
  d.roteiro.forEach((b) => {
    acc += b.pausa ?? 0;
    desloc.push(acc);
  });
  // trechos de áudio: corta no meio do silêncio entre a batida anterior e a que tem pausa
  const trechos: { de: number; ate: number; em: number }[] = [];
  let de = 0;
  d.roteiro.forEach((b, i) => {
    if (i > 0 && b.pausa) {
      const corte = (bruta.batidas[i - 1].fim + bruta.batidas[i].inicio) / 2;
      trechos.push({ de, ate: corte, em: de + desloc[i - 1] });
      de = corte;
    }
  });
  trechos.push({ de, ate: bruta.duracao, em: de + desloc[desloc.length - 1] });
  // narração no tempo do vídeo
  const idxBatida = (k: number) => bruta.batidas.findIndex((b) => k >= b.palavras[0] && k < b.palavras[1]);
  const palavras: Palavra[] = bruta.palavras.map((w, k) => ({ ...w, t: w.t.normalize("NFC"), inicio: w.inicio + desloc[Math.max(0, idxBatida(k))], fim: w.fim + desloc[Math.max(0, idxBatida(k))] }));
  const batidas = bruta.batidas.map((b, i) => ({ ...b, inicio: b.inicio + desloc[i], fim: b.fim + desloc[i] }));
  const duracao = bruta.duracao + acc;
  const nar: Narracao = { ...bruta, palavras, batidas, duracao };
  const ini = batidas.map((b) => Math.round(b.inicio * FPS));
  ini[0] = 0;
  const fim = Math.round(duracao * FPS) + 36; // respiro para ler a chamada antes da vinheta
  const cenas = d.roteiro.map((b, i) => ({ b, inicio: ini[i], dur: (ini[i + 1] ?? fim) - ini[i], i }));
  return { nar, cenas, trechos, fim, total: fim + VINHETA };
};

/** Câmera leve por cima de cada cena: aproxima nas cenas pares, afasta nas ímpares (nunca um plano parado). */
const Empurrao: React.FC<{ dur: number; i: number; children: React.ReactNode }> = ({ dur, i, children }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, dur], [0, 1], clamp);
  const z = i % 2 ? 1.09 - 0.09 * u : 1 + 0.09 * u;
  const x = (i % 3 === 0 ? -1 : 1) * 22 * (u - 0.5);
  return <AbsoluteFill style={{ transform: `scale(${z}) translateX(${x}px)`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};

const EntraSuave: React.FC<{ quadros: number; children: React.ReactNode }> = ({ quadros, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, quadros], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

const Transicao: React.FC<{ tipo: TipoTransicao; children: React.ReactNode }> = ({ tipo, children }) => {
  const f = useCurrentFrame();
  return <Entrada tipo={tipo} u={(f + 1) / DURACAO_TRANSICAO[tipo]}>{children}</Entrada>;
};

export const Documentario: React.FC<{ doc: string }> = ({ doc }) => {
  const d = docPorId(doc);
  const livro = d.livro ? livroPorNumero(d.livro) : undefined;
  const { nar, cenas, trechos, fim, total } = planoDoc(d);
  const f = useCurrentFrame();
  const CENAS = CENAS_POR_DOC[d.id] ?? {};
  // trechos de trilha: de/ate = id de batida (ou "inicio"/"fim")
  const quadro = (ref: string, padrao: number) => (ref === "inicio" ? 0 : ref === "fim" ? total : cenas.find((c) => c.b.id === ref)?.inicio ?? padrao);
  const trilhas = (d.trilha ?? []).map((t) => ({ arquivo: t.arquivo, de: quadro(t.de ?? "inicio", 0), ate: quadro(t.ate ?? "fim", total), volume: t.volume ?? 1, saida: t.ate && t.ate !== "fim" ? 34 : 40 }));
  // trechos com fala (palavras a menos de 0,4 s viram um trecho só), para a trilha abaixar sob a voz
  const falas = React.useMemo(() => {
    const t: [number, number][] = [];
    nar.palavras.forEach((w) => {
      const a = Math.round(w.inicio * FPS);
      const b = Math.round(w.fim * FPS);
      if (t.length && a - t[t.length - 1][1] < 12) t[t.length - 1][1] = b;
      else t.push([a, b]);
    });
    return t;
  }, [nar]);
  // volume da trilha: 0,07 sob a voz, 0,18 nos respiros (a trilha está ~9 dB acima da voz)
  const duck = (fr: number) => {
    let v = 1;
    for (const [a, b] of falas) {
      const d = fr < a ? interpolate(fr, [a - 8, a], [1, 0], clamp) : interpolate(fr, [b, b + 14], [0, 1], clamp);
      v = Math.min(v, d);
    }
    return 0.07 + 0.11 * v;
  };
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo, fontVariantNumeric: "lining-nums" }}>
      {cenas.map(({ b, inicio, dur, i }) => {
        const C = CENAS[b.tipo];
        const bat = nar.batidas[i];
        const q = (palavra: string, ordem = 1) => {
          const alvo = limpa(palavra);
          const lista = nar.palavras.slice(bat.palavras[0], bat.palavras[1]).filter((w) => limpa(w.t).startsWith(alvo));
          const w = lista[ordem - 1] ?? lista[0];
          return Math.round((w ? w.inicio : bat.inicio) * FPS) - inicio;
        };
        return (
          <React.Fragment key={b.id}>
            <Sequence from={inicio} durationInFrames={dur} name={b.id}>
              <Empurrao dur={dur} i={i}>
                {C ? <C b={b} dur={dur} q={q} nar={nar} livro={livro} inicio={inicio} /> : <AbsoluteFill style={{ background: "#300" }} />}
              </Empurrao>
            </Sequence>
            {/* transição: a cena nova (congelada no 1º quadro) é revelada por cima do fim da anterior */}
            {b.transicao && inicio > 0 ? (
              <Sequence from={inicio - DURACAO_TRANSICAO[b.transicao as TipoTransicao]} durationInFrames={DURACAO_TRANSICAO[b.transicao as TipoTransicao]} name={`${b.id}-transicao`}>
                <Transicao tipo={b.transicao as TipoTransicao}>
                  <Freeze frame={0}>
                    <SemSom.Provider value={true}>
                    <Empurrao dur={dur} i={i}>
                      <C b={b} dur={dur} q={q} nar={nar} livro={livro} inicio={inicio} />
                    </Empurrao>
                    </SemSom.Provider>
                  </Freeze>
                </Transicao>
                <Som arquivo={b.transicao === "pagina" ? SFX.pagina : SFX.sopro} em={0} volume={b.transicao === "pagina" ? 0.15 : 0.08} />
              </Sequence>
            ) : null}
          </React.Fragment>
        );
      })}
      <Sequence from={fim - 10} durationInFrames={VINHETA + 10}>
        <EntraSuave quadros={10}>
          <VinhetaCurta />
        </EntraSuave>
      </Sequence>
      <div style={{ position: "absolute", left: 60, top: 96, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, opacity: f < fim - 6 ? 0.8 : 0, textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}>
        O Escaravelho · documentário
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${(f / total) * 100}%`, background: COR.dourado }} />
      <Legenda narracao={nar} ate={fim} y={1440} tarja />
      <Pelicula grao={0.08} vinheta={0.45} />
      {/* trilha: trechos de música presos a batidas (documentarios.json › trilha) */}
      {trilhas.map((t, k) => (
        <Sequence key={k} from={Math.max(0, t.de - 4)} durationInFrames={t.ate - Math.max(0, t.de - 4)} layout="none">
          <Audio
            src={staticFile(t.arquivo)}
            volume={(fr) => {
              const abs = fr + Math.max(0, t.de - 4);
              const dur = t.ate - Math.max(0, t.de - 4);
              return duck(abs) * t.volume * interpolate(fr, [0, t.de === 0 ? 12 : 40], [t.de === 0 ? 0 : 0.3, 1], clamp) * interpolate(fr, [dur - t.saida, dur - 2], [1, 0], clamp);
            }}
          />
        </Sequence>
      ))}
      {/* voz em trechos (as pausas ficam entre eles) */}
      {trechos.map((t, k) => (
        <Sequence key={k} from={Math.round(t.em * FPS)} durationInFrames={Math.round((t.ate - t.de) * FPS) + 1} layout="none">
          <Audio src={staticFile(nar.arquivo)} trimBefore={Math.round(t.de * FPS)} trimAfter={Math.round(t.ate * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
