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
import { CENAS_CRISTAL } from "./cenasCristal";
import { SemSom, Som } from "./som";
import { DURACAO_TRANSICAO, Entrada, type TipoTransicao } from "./transicao";
import { SFX } from "../doc/som";
import { CENAS_PELOTAO } from "./pelotao";

const CENAS_POR_DOC: Record<string, Record<string, React.FC<PropsCena>>> = { "doc-pelotao": CENAS_PELOTAO, "doc-dickens": CENAS_DICKENS, "doc-robo": CENAS_ROBO, "doc-peregrino": CENAS_PEREGRINO, "doc-cristal": CENAS_CRISTAL };

// Documentários do selo (src/documentarios.json). Mesma gramática dos Reels:
// narração numa tomada só, corte seco no começo da fala de cada batida, legenda
// palavra a palavra. Novidades: `pausa` (silêncio antes de uma revelação: o
// áudio é tocado em trechos, o arquivo fica intacto) e cenas próprias por
// episódio, que recebem `q(palavra)` para sincronizar gestos com a fala.

export type BatidaDoc = { id: string; tipo: string; fala: string; pausa?: number; tag?: string; transicao?: string } & Record<string, unknown>;
export type Trilha = { arquivo: string; de?: string; ate?: string; volume?: number };
/** Gancho de abertura: frase gravada à parte (scripts/gerar_voz.py <id> --abertura <a>), tocada antes da narração.
 * planos = trechos de cenas do próprio episódio, vistos a partir de `quadro`; `palavra` = onde o plano entra. */
export type Abertura = { id: string; fala: string; recomendada?: boolean; volume?: number; texto?: "topo" | "base"; planos: { batida: string; quadro: number; palavra?: string; congelar?: boolean }[] };
export type Doc = { id: string; livro?: string; titulo?: string; trilha?: Trilha[]; roteiro: BatidaDoc[]; aberturas?: Abertura[] };
const DOCS = dados.documentarios as unknown as Doc[];
export const docPorId = (id: string) => {
  const d = DOCS.find((x) => x.id === id);
  if (!d) throw new Error(`Documentário "${id}" não existe em documentarios.json`);
  return d;
};
export const IDS_DOCS = DOCS.map((d) => d.id);
/** abertura pedida, ou a recomendada; "nenhuma" = o vídeo como era, sem gancho */
export const aberturaDe = (d: Doc, id?: string) => (id === "nenhuma" ? undefined : d.aberturas?.find((a) => a.id === id) ?? d.aberturas?.find((a) => a.recomendada));
const TIPO_GANCHO = "__gancho";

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

type TrechoVoz = { arquivo: string; de: number; ate: number; em: number; volume: number };

export const planoDoc = (d: Doc, aberturaId?: string) => {
  const bruta = NARRACOES[d.id] as Narracao;
  // deslocamento acumulado de cada batida (pausas inseridas antes dela)
  const desloc: number[] = [];
  let acc = 0;
  d.roteiro.forEach((b) => {
    acc += b.pausa ?? 0;
    desloc.push(acc);
  });
  // trechos de áudio: corta no meio do silêncio entre a batida anterior e a que tem pausa
  const trechos: TrechoVoz[] = [];
  let de = 0;
  d.roteiro.forEach((b, i) => {
    if (i > 0 && b.pausa) {
      // corte no silêncio real da forma de onda (scripts/cortes_pausa.py grava `cortes` na narração);
      // o meio do intervalo informado pelo ElevenLabs às vezes cai em cima da fala
      const cortes = (bruta as Narracao & { cortes?: Record<string, number> }).cortes;
      const corte = cortes?.[b.id] ?? (bruta.batidas[i - 1].fim + bruta.batidas[i].inicio) / 2;
      trechos.push({ arquivo: bruta.arquivo, de, ate: corte, em: de + desloc[i - 1], volume: 1 });
      de = corte;
    }
  });
  trechos.push({ arquivo: bruta.arquivo, de, ate: bruta.duracao, em: de + desloc[desloc.length - 1], volume: 1 });
  // narração no tempo do vídeo
  const idxBatida = (k: number) => bruta.batidas.findIndex((b) => k >= b.palavras[0] && k < b.palavras[1]);
  let palavras: Palavra[] = bruta.palavras.map((w, k) => ({ ...w, t: w.t.normalize("NFC"), inicio: w.inicio + desloc[Math.max(0, idxBatida(k))], fim: w.fim + desloc[Math.max(0, idxBatida(k))] }));
  let batidas = bruta.batidas.map((b, i) => ({ ...b, inicio: b.inicio + desloc[i], fim: b.fim + desloc[i] }));
  let duracao = bruta.duracao + acc;
  let roteiro: BatidaDoc[] = d.roteiro;
  // gancho de abertura: a frase forte vem primeiro, e todo o resto anda para frente
  const ab = aberturaDe(d, aberturaId);
  let gancho = 0;
  if (ab) {
    const g = NARRACOES[`${d.id}-abertura-${ab.id}`] as Narracao;
    const fimG = g.batidas[0].fim;
    gancho = Math.ceil((fimG + 0.35) * FPS) / FPS;
    const n = g.palavras.length;
    palavras = [...g.palavras.map((w) => ({ ...w, t: w.t.normalize("NFC") })), ...palavras.map((w) => ({ ...w, inicio: w.inicio + gancho, fim: w.fim + gancho }))];
    batidas = [{ ...g.batidas[0], id: "gancho", palavras: [0, n] }, ...batidas.map((b) => ({ ...b, inicio: b.inicio + gancho, fim: b.fim + gancho, palavras: [b.palavras[0] + n, b.palavras[1] + n] as [number, number] }))];
    trechos.forEach((t) => (t.em += gancho));
    trechos.unshift({ arquivo: g.arquivo, de: 0, ate: g.duracao, em: 0, volume: ab.volume ?? 1 });
    duracao += gancho;
    roteiro = [{ id: "gancho", tipo: TIPO_GANCHO, fala: ab.fala }, ...d.roteiro];
  }
  const nar: Narracao = { ...bruta, palavras, batidas, duracao };
  const ini = batidas.map((b) => Math.round(b.inicio * FPS));
  ini[0] = 0;
  if (ab) ini[1] = Math.round(gancho * FPS);
  const fim = Math.round(duracao * FPS) + 36; // respiro para ler a chamada antes da vinheta
  // i = índice da batida no roteiro original (a câmera de cada cena continua a mesma com ou sem gancho)
  const cenas = roteiro.map((b, k) => ({ b, inicio: ini[k], dur: (ini[k + 1] ?? fim) - ini[k], i: ab ? k - 1 : k, k }));
  return { nar, cenas, trechos, fim, total: fim + VINHETA, ab, gancho: Math.round(gancho * FPS) };
};

/** Câmera leve por cima de cada cena: aproxima nas cenas pares, afasta nas ímpares (nunca um plano parado). */
const Empurrao: React.FC<{ dur: number; i: number; children: React.ReactNode }> = ({ dur, i, children }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, dur], [0, 1], clamp);
  // base 1,03: o deslocamento lateral (±11 px) nunca descobre a borda do quadro
  const z = 1.03 + (i % 2 ? 0.09 - 0.09 * u : 0.09 * u);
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

type CenaPlano = { b: BatidaDoc; inicio: number; dur: number; i: number; k: number };

/** Gancho de abertura: o quadro 0 já é imagem forte com a frase inteira legível (vira a capa do Reel);
 * a palavra dita acende em dourado; os planos são trechos de cenas do próprio episódio, sem o som delas. */
const Gancho: React.FC<{
  ab: Abertura;
  dur: number;
  q: PropsCena["q"];
  cenas: CenaPlano[];
  qDe: (k: number) => PropsCena["q"];
  CENAS: Record<string, React.FC<PropsCena>>;
  nar: Narracao;
  livro?: Livro;
}> = ({ ab, dur, q, cenas, qDe, CENAS, nar, livro }) => {
  const f = useCurrentFrame();
  const entradas = ab.planos.map((p, j) => (j === 0 ? 0 : Math.max(1, q(p.palavra ?? "") - 2)));
  const bat = nar.batidas[0];
  const ws = nar.palavras.slice(bat.palavras[0], bat.palavras[1]);
  const topo = ab.texto === "topo";
  const agora = ws.findIndex((w, j) => f >= Math.round(w.inicio * FPS) - 1 && (j === ws.length - 1 || f < Math.round(ws[j + 1].inicio * FPS) - 1));
  return (
    <AbsoluteFill>
      {ab.planos.map((p, j) => {
        const de = entradas[j];
        const ate = entradas[j + 1] ?? dur;
        const c = cenas.find((x) => x.b.id === p.batida);
        const C = c ? CENAS[c.b.tipo] : undefined;
        if (!c || !C) return null;
        return (
          <Sequence key={j} from={de} durationInFrames={ate - de} name={`gancho-${p.batida}`}>
            <SemSom.Provider value={true}>
              <Empurrao dur={ate - de} i={j}>
                {/* congelar: a cena fica parada naquele quadro (só a câmera anda), para não trazer texto dela por baixo da frase */}
                {p.congelar ? (
                  <Freeze frame={p.quadro}>
                    <C b={c.b} dur={c.dur} q={qDe(c.k)} nar={nar} livro={livro} inicio={c.inicio} />
                  </Freeze>
                ) : (
                  <Sequence from={-p.quadro}>
                    <C b={c.b} dur={c.dur} q={qDe(c.k)} nar={nar} livro={livro} inicio={c.inicio} />
                  </Sequence>
                )}
              </Empurrao>
            </SemSom.Provider>
          </Sequence>
        );
      })}
      {/* a frase fica onde a imagem tem céu ou chão vazio: no topo ou na base (abertura › texto) */}
      <AbsoluteFill style={{ background: topo ? "linear-gradient(0deg, rgba(5,12,10,0) 56%, rgba(5,12,10,0.78) 70%, rgba(5,12,10,0.9) 86%, rgba(5,12,10,0.94) 100%)" : "linear-gradient(180deg, rgba(5,12,10,0) 42%, rgba(5,12,10,0.78) 58%, rgba(5,12,10,0.88) 76%, rgba(5,12,10,0.94) 100%)" }} />
      <div style={{ position: "absolute", left: 64, right: 64, ...(topo ? { top: 250 } : { bottom: 1920 - 1390 }), textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 86, lineHeight: 1.06, color: COR.papel, textShadow: "0 3px 18px rgba(0,0,0,0.9)" }}>
        {ws.map((w, j) => (
          <span key={j} style={{ color: j === agora ? COR.dourado : COR.papel }}>
            {w.t}
            {j < ws.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Documentario: React.FC<{ doc: string; abertura?: string }> = ({ doc, abertura }) => {
  const d = docPorId(doc);
  const livro = d.livro ? livroPorNumero(d.livro) : undefined;
  const { nar, cenas, trechos, fim, total, ab, gancho } = planoDoc(d, abertura);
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
  /** q() da cena k: quadro (relativo à cena) em que a palavra é dita */
  const qDe = (k: number) => (palavra: string, ordem = 1) => {
    const bat = nar.batidas[k];
    const alvo = limpa(palavra);
    const lista = nar.palavras.slice(bat.palavras[0], bat.palavras[1]).filter((w) => limpa(w.t).startsWith(alvo));
    const w = lista[ordem - 1] ?? lista[0];
    return Math.round((w ? w.inicio : bat.inicio) * FPS) - cenas[k].inicio;
  };
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo, fontVariantNumeric: "lining-nums" }}>
      {cenas.map(({ b, inicio, dur, i, k }) => {
        const C = CENAS[b.tipo];
        const q = qDe(k);
        if (b.tipo === TIPO_GANCHO && ab) {
          return (
            <Sequence key="gancho" from={0} durationInFrames={dur} name="gancho">
              <Gancho ab={ab} dur={dur} q={q} cenas={cenas} qDe={qDe} CENAS={CENAS} nar={nar} livro={livro} />
            </Sequence>
          );
        }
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
      <Legenda narracao={nar} ate={fim} y={1440} tarja ocultar={gancho ? [[0, gancho]] : []} />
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
          <Audio src={staticFile(t.arquivo)} volume={t.volume} trimBefore={Math.round(t.de * FPS)} trimAfter={Math.round(t.ate * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
