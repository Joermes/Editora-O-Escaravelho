import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Composition, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CARMIM, COR, Gravura, Grao, Papel, SEPIA, TEXTO, TINTA, TITULO } from "../carrossel/base";
import { Escrita } from "../documentario/papel";
import dados from "./listas.json";

// Reels "lista e segredo" (docs/PLANO_INSTAGRAM.md), versão 2 (03/12, depois do
// recado do Mestre sobre o 51): toda cena tem imagem em tela cheia (retrato do
// autor ou gravura da edição) com movimento de câmera; texto grande, legível no
// celular; no ranking, uma frase de por que aquele item dói/vale, ritmo que
// cresce, pausa antes do 1º com a música baixando e subindo. Sem narração.

const FPS = 30;
const W = 1080;
const H = 1920;
const CREME = "#F3EAD6";
const FILTRO_RETRATO = "grayscale(1) sepia(0.32) contrast(1.12) brightness(0.9)";

type Imagem = {
  modo: "retrato" | "ilustracao" | "duplo" | "escrita" | "assinaturas";
  arquivo?: string;
  de?: string;
  para?: string;
  zoom?: [number, number];
  azul?: number;
  ouro?: boolean;
};
type Item = { titulo: string; curto?: string; autor: string; retrato: string; foco: string; porque: string };
type Batida = { texto: string; sub: string; citacao?: boolean; imagem: Imagem };
type Lista = {
  id: string;
  tipo: "ranking" | "segredo";
  trilha: { arquivo: string; inicio: number };
  titulo: string[];
  titulo_b?: string[];
  pausa?: string;
  abertura?: Imagem;
  itens?: Item[];
  batidas?: Batida[];
  revelacao?: Batida;
  fecho: string[];
};
const LISTAS = (dados as unknown as { listas: Lista[] }).listas;

const ABERTURA = 2.4;
const PAUSA = 1.7;
const PRIMEIRO = 6.2;
const FECHO = 2.8;
const WIPE = 0.5;

type Cena = { t0: number; t1: number };
const plano = (l: Lista) => {
  const cenas: Cena[] = [];
  let t = ABERTURA;
  let pausa: Cena | null = null;
  if (l.tipo === "ranking") {
    const n = l.itens?.length ?? 0;
    for (let i = 0; i < n; i++) {
      if (i === n - 1) {
        pausa = { t0: t, t1: t + PAUSA };
        t += PAUSA;
      }
      const d = i === n - 1 ? PRIMEIRO : 4.2 + 0.2 * i;
      cenas.push({ t0: t, t1: t + d });
      t += d;
    }
  } else {
    const todas = [...(l.batidas ?? []), ...(l.revelacao ? [l.revelacao] : [])];
    todas.forEach((b, i) => {
      const letras = b.texto.length + (b.sub?.length ?? 0) * (b.citacao ? 1.1 : 0.7);
      const d = Math.max(3.0, 1.5 + letras * 0.042) + (i === todas.length - 1 ? 0.6 : 0);
      cenas.push({ t0: t, t1: t + d });
      t += d;
    });
  }
  return { cenas, pausa, fecho: t, total: t + FECHO };
};
export const quadrosLista = (id: string) => Math.round(plano(LISTAS.find((x) => x.id === id) as Lista).total * FPS);

const suave = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const entra = (t: number, t0: number, d = 0.4) => interpolate(t, [t0, t0 + d], [0, 1], { ...clamp, easing: suave });
const pos = (a: string, b: string, u: number) => {
  const [ax, ay] = a.split(" ").map(parseFloat);
  const [bx, by] = b.split(" ").map(parseFloat);
  return `${ax + (bx - ax) * u}% ${ay + (by - ay) * u}%`;
};

/** Texto que acende palavra a palavra. */
const Palavras: React.FC<{ texto: string; t: number; t0: number; dur: number; style?: React.CSSProperties }> = ({ texto, t, t0, dur, style }) => {
  const p = texto.split(" ");
  return (
    <div style={style}>
      {p.map((w, k) => {
        const e = entra(t, t0 + (k / p.length) * dur, 0.3);
        return (
          <span key={k} style={{ opacity: e, display: "inline-block", transform: `translateY(${(1 - e) * 14}px)`, marginRight: "0.26em" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** A imagem da cena, em tela cheia, com a câmera andando de `de` para `para`. */
const Fundo: React.FC<{ img: Imagem; u: number; t: number; t0: number; topo?: number }> = ({ img, u, t, t0, topo = 0 }) => {
  const z = img.zoom ? img.zoom[0] + (img.zoom[1] - img.zoom[0]) * u : 1;
  const p = pos(img.de ?? "50% 50%", img.para ?? img.de ?? "50% 50%", u);
  if (img.modo === "retrato" || img.modo === "duplo") {
    const foto = (estilo?: React.CSSProperties) => (
      <Img src={staticFile(img.arquivo as string)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: p, filter: FILTRO_RETRATO, transform: `scale(${z})`, transformOrigin: p, ...estilo }} />
    );
    if (img.modo === "duplo") {
      // o mesmo rosto duas vezes: o segundo sai de trás do primeiro
      const e = entra(t, t0 + 0.3, 0.9);
      return (
        <AbsoluteFill style={{ background: "#0B0A08" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2, height: H, overflow: "hidden" }}>{foto({ width: W, left: -W / 4 })}</div>
          <div style={{ position: "absolute", left: W / 2 - (1 - e) * (W / 2), top: 0, width: W / 2, height: H, overflow: "hidden", boxShadow: "-20px 0 40px rgba(0,0,0,0.6)" }}>{foto({ width: W, left: -W / 4 })}</div>
          <div style={{ position: "absolute", left: W / 2 - 1, top: 0, width: 2, height: H, background: COR.dourado, opacity: e }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.88) 74%)" }} />
        </AbsoluteFill>
      );
    }
    return (
      <AbsoluteFill style={{ background: "#0B0A08", overflow: "hidden" }}>
        {foto()}
        {img.ouro ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 35%, rgba(215,165,91,0.35), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} /> : null}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.9) 74%)" }} />
      </AbsoluteFill>
    );
  }
  if (img.modo === "ilustracao") {
    return (
      <AbsoluteFill>
        <Papel semente={11} tom="#ECE2CC" />
        <div style={{ position: "absolute", left: 0, right: 0, top: topo, bottom: 0, overflow: "hidden" }}>
          <Img src={staticFile(img.arquivo as string)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: p, transform: `scale(${z})`, transformOrigin: p, mixBlendMode: "multiply" }} />
          {img.azul ? (
            <>
              {/* a luz azul que passa pelo gelo: um brilho no meio, não um bloco de cor */}
              <AbsoluteFill style={{ background: "radial-gradient(ellipse 62% 48% at 50% 52%, rgba(120,185,255,1), rgba(70,140,230,0.75) 45%, rgba(60,120,210,0) 100%)", mixBlendMode: "multiply", opacity: img.azul }} />
              <AbsoluteFill style={{ background: "radial-gradient(ellipse 40% 30% at 50% 50%, rgba(190,225,255,0.55), rgba(190,225,255,0) 100%)", mixBlendMode: "screen", opacity: img.azul }} />
            </>
          ) : null}
          {/* a borda de cima da gravura se dissolve no papel */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 160, background: "linear-gradient(180deg, #ECE2CC, rgba(236,226,204,0))" }} />
        </div>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 80% at 50% 55%, rgba(0,0,0,0) 55%, rgba(40,25,5,0.35))" }} />
      </AbsoluteFill>
    );
  }
  if (img.modo === "assinaturas") {
    return (
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 65% at 50% 40%, ${COR.verdeMedio}, ${COR.verdeFundo} 80%)` }}>
        <Gravura nome="Capa_01_assinaturas" cor={COR.dourado} estilo={{ position: "absolute", left: 60, right: 60, top: 260, height: 760, transform: `scale(${1 + u * 0.12}) rotate(${-3 + u * 2}deg)` }} />
      </AbsoluteFill>
    );
  }
  // escrita: a folha onde a frase vai sendo escrita
  return (
    <AbsoluteFill style={{ transform: `scale(${1.04 + u * 0.06})` }}>
      <Papel semente={23} tom="#EAE0C8" />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 79px, rgba(80,110,140,0.14) 79px 81px)" }} />
    </AbsoluteFill>
  );
};

/** Uma cena: fundo, textos, e a cortina que entra por baixo sobre a anterior. */
const CenaSegredo: React.FC<{ b: Batida; t: number; c: Cena; ultima: boolean; fecho: number }> = ({ b, t, c, ultima, fecho }) => {
  const e = entra(t, c.t0, WIPE);
  if (t < c.t0) {
    return null;
  }
  const u = interpolate(t, [c.t0, c.t1 + (ultima ? FECHO : WIPE)], [0, 1], clamp);
  const escuro = b.imagem.modo === "retrato" || b.imagem.modo === "duplo" || b.imagem.modo === "assinaturas";
  const f0 = Math.round(c.t0 * FPS);
  const tTexto = entra(t, c.t0 + 0.2, 0.45);
  const some = interpolate(t, [fecho - 0.1, fecho + 0.3], [1, 0], clamp);
  const topo = b.citacao ? 820 : 560;
  return (
    <AbsoluteFill style={{ clipPath: `inset(${(1 - e) * 100}% 0 0 0)` }}>
      <Fundo img={b.imagem} u={u} t={t} t0={c.t0} topo={topo} />
      <AbsoluteFill style={{ opacity: some }}>
      {b.imagem.modo === "escrita" ? (
        <>
          <div style={{ position: "absolute", left: 80, right: 80, top: 420, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 80, lineHeight: 1.08, color: TINTA, opacity: tTexto }}>{b.texto}</div>
          <Escrita linhas={quebra(b.sub, 17)} inicio={f0 + 18} fim={f0 + Math.round((c.t1 - c.t0 - 1.0) * FPS)} corTinta="#2A2118" style={{ position: "absolute", left: 90, right: 90, top: 720, textAlign: "center", fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 116, lineHeight: 1.16 }} />
          <div style={{ position: "absolute", left: 80, right: 80, top: 1380, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 52, color: SEPIA, opacity: entra(t, c.t1 - 1.2, 0.4) }}>Bielínski, 1846</div>
        </>
      ) : escuro ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: b.citacao ? 1010 : 1130, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: b.texto.length > 40 ? 74 : 92, lineHeight: 1.06, color: CREME, opacity: tTexto, transform: `translateY(${(1 - tTexto) * 26}px)`, textShadow: "0 4px 24px rgba(0,0,0,0.7)" }}>{b.texto}</div>
          {b.sub ? (
            b.citacao ? (
              <Palavras texto={b.sub} t={t} t0={c.t0 + 0.8} dur={1.2} style={{ marginTop: 30, fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: b.sub.length > 44 ? 74 : 88, lineHeight: 1.12, color: COR.douradoClaro, textShadow: "0 4px 24px rgba(0,0,0,0.8)" }} />
            ) : (
              <div style={{ marginTop: 26, fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, lineHeight: 1.25, color: COR.douradoClaro, opacity: entra(t, c.t0 + 0.7, 0.45), textShadow: "0 3px 18px rgba(0,0,0,0.8)" }}>{b.sub}</div>
            )
          ) : null}
        </div>
      ) : (
        <>
          {/* sobre a gravura: faixa de papel em cima, para o texto respirar */}
          <div style={{ position: "absolute", left: 80, right: 80, top: 250, textAlign: "center" }}>
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: b.texto.length > 40 ? 70 : 92, lineHeight: 1.06, color: TINTA, opacity: tTexto, transform: `translateY(${(1 - tTexto) * 26}px)` }}>{b.texto}</div>
            {b.sub ? (
              b.citacao ? (
                <Palavras texto={b.sub} t={t} t0={c.t0 + 0.9} dur={1.6} style={{ marginTop: 30, fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 70, lineHeight: 1.12, color: "#6E3A12" }} />
              ) : (
                <div style={{ marginTop: 24, fontFamily: TEXTO, fontStyle: "italic", fontSize: 48, lineHeight: 1.25, color: "#4A3A28", opacity: entra(t, c.t0 + 0.7, 0.45) }}>{b.sub}</div>
              )
            ) : null}
          </div>
        </>
      )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const quebra = (s: string, n: number) => {
  const out: string[] = [];
  let linha = "";
  for (const w of s.split(" ")) {
    if ((linha + " " + w).trim().length > n && linha) {
      out.push(linha);
      linha = w;
    } else {
      linha = (linha + " " + w).trim();
    }
  }
  if (linha) out.push(linha);
  return out;
};

/** Um item do ranking: o retrato em tela cheia, o número, o título e o porquê. */
const CenaItem: React.FC<{ it: Item; n: number; t: number; c: Cena; primeiro: boolean; ultima: boolean; fecho: number }> = ({ it, n, t, c, primeiro, ultima, fecho }) => {
  const some = interpolate(t, [fecho - 0.1, fecho + 0.3], [1, 0], clamp);
  if (t < c.t0) {
    return null;
  }
  const e = entra(t, c.t0, primeiro ? 0.9 : WIPE);
  const u = interpolate(t, [c.t0, c.t1 + (ultima ? FECHO : WIPE)], [0, 1], clamp);
  const img: Imagem = { modo: "retrato", arquivo: `autores/hd/${it.retrato}.jpg`, de: it.foco, para: it.foco, zoom: primeiro ? [1.18, 1.0] : [1.0, 1.12] };
  const num = entra(t, c.t0 + 0.15, 0.5);
  const tit = entra(t, c.t0 + 0.35, 0.45);
  const titulo = it.curto ?? it.titulo;
  return (
    <AbsoluteFill style={primeiro ? { opacity: e } : { clipPath: `inset(${(1 - e) * 100}% 0 0 0)` }}>
      <Fundo img={img} u={u} t={t} t0={c.t0} />
      <AbsoluteFill style={{ opacity: some }}>
      <div style={{ position: "absolute", left: 60, top: 150, fontFamily: TITULO, fontWeight: 700, fontSize: primeiro ? 460 : 380, lineHeight: 0.8, color: COR.dourado, opacity: num, transform: `scale(${1.25 - 0.25 * num})`, transformOrigin: "0% 0%", textShadow: primeiro ? "0 0 60px rgba(215,165,91,0.75), 0 8px 30px rgba(0,0,0,0.6)" : "0 8px 30px rgba(0,0,0,0.6)" }}>
        {n}
        <span style={{ fontSize: "0.32em", verticalAlign: "top", marginLeft: 6 }}>º</span>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1040 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: titulo.length > 18 ? 88 : 112, lineHeight: 1.0, color: CREME, opacity: tit, transform: `translateY(${(1 - tit) * 30}px)`, textShadow: "0 4px 24px rgba(0,0,0,0.7)" }}>{titulo}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 48, color: COR.dourado, marginTop: 12, opacity: tit }}>{it.autor}</div>
        <Palavras texto={it.porque} t={t} t0={c.t0 + 0.9} dur={primeiro ? 2.0 : 1.4} style={{ marginTop: 34, fontFamily: TEXTO, fontSize: 52, lineHeight: 1.3, color: CREME, textShadow: "0 3px 18px rgba(0,0,0,0.9)" }} />
      </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Quadro 0 do ranking: faixas com o olhar de cada autor, e o título por cima. */
const AberturaRanking: React.FC<{ l: Lista; titulo: string[]; t: number }> = ({ l, titulo, t }) => {
  const itens = l.itens ?? [];
  const n = itens.length;
  const alt = H / n;
  const s = interpolate(t, [ABERTURA - 0.1, ABERTURA + WIPE], [1, 0], clamp);
  if (s <= 0) {
    return null;
  }
  return (
    <AbsoluteFill style={{ background: "#0B0A08", opacity: 1 }}>
      {itens.map((it, i) => {
        const dx = (i % 2 ? -1 : 1) * t * 22;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: i * alt, width: W, height: alt - 4, overflow: "hidden" }}>
            <Img src={staticFile(`autores/hd/${it.retrato}.jpg`)} style={{ position: "absolute", left: -60 + dx, top: -alt * 0.9, width: W + 120, height: alt * 3.2, objectFit: "cover", objectPosition: it.foco, filter: FILTRO_RETRATO }} />
          </div>
        );
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 95% 38% at 50% 50%, rgba(5,10,8,0.88), rgba(5,10,8,0.35) 100%)" }} />
      <Titulo titulo={titulo} />
    </AbsoluteFill>
  );
};

const Titulo: React.FC<{ titulo: string[]; topo?: number; escuro?: boolean }> = ({ titulo, topo, escuro = true }) => {
  const maior = Math.max(...titulo.map((x) => x.length));
  const tam = Math.min(132, 980 / (maior * 0.47));
  const altura = titulo.length * tam * 1.02;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: topo ?? (H - altura) / 2 - 40, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: tam, lineHeight: 1.02, color: escuro ? CREME : TINTA, textShadow: escuro ? "0 6px 30px rgba(0,0,0,0.8)" : undefined }}>
      {titulo.map((linha, i) => (
        <div key={i} style={i === titulo.length - 1 ? { color: escuro ? COR.dourado : CARMIM, fontStyle: "italic" } : undefined}>
          {linha}
        </div>
      ))}
    </div>
  );
};

export const ListaReel: React.FC<{ id: string; b?: boolean }> = ({ id, b }) => {
  const l = LISTAS.find((x) => x.id === id) as Lista;
  const f = useCurrentFrame();
  const t = f / FPS;
  const p = plano(l);
  const titulo = b && l.titulo_b ? l.titulo_b : l.titulo;
  const fechoE = entra(t, p.fecho, 0.5);
  const totalF = Math.round(p.total * FPS);
  const ab = l.abertura;
  const abEscura = ab && ab.modo !== "ilustracao";
  // a música: baixa na pausa antes do 1º e volta inteira com ele; some no fim
  const volume = (fr: number) => {
    const s = fr / FPS;
    let v = 0.85;
    if (p.pausa) {
      v = interpolate(s, [p.pausa.t0 - 0.3, p.pausa.t0 + 0.3, p.pausa.t1 - 0.1, p.pausa.t1 + 0.6], [0.85, 0.25, 0.25, 1], clamp);
    }
    return v * interpolate(fr, [totalF - 30, totalF - 2], [1, 0], clamp);
  };
  return (
    <AbsoluteFill style={{ background: "#0B0A08", fontVariantNumeric: "lining-nums" }}>
      {l.tipo === "ranking" ? (
        <>
          {(l.itens ?? []).map((it, i) => (
            <CenaItem key={i} it={it} n={(l.itens?.length ?? 0) - i} t={t} c={p.cenas[i]} primeiro={i === (l.itens?.length ?? 0) - 1} ultima={i === (l.itens?.length ?? 0) - 1} fecho={p.fecho} />
          ))}
          {/* a pausa antes do primeiro lugar */}
          {p.pausa && t >= p.pausa.t0 && t < p.pausa.t1 + 0.9 ? (
            <AbsoluteFill style={{ background: COR.verdeFundo, opacity: Math.min(entra(t, p.pausa.t0, 0.35), interpolate(t, [p.pausa.t1, p.pausa.t1 + 0.9], [1, 0], clamp)) }}>
              <div style={{ position: "absolute", left: 80, right: 80, top: 840, textAlign: "center", fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 92, lineHeight: 1.1, color: COR.douradoClaro, opacity: Math.min(entra(t, p.pausa.t0 + 0.25, 0.5), interpolate(t, [p.pausa.t1 - 0.25, p.pausa.t1 + 0.1], [1, 0], clamp)), transform: `scale(${1 + interpolate(t, [p.pausa.t0, p.pausa.t1], [0, 0.06], clamp)})` }}>{l.pausa}</div>
            </AbsoluteFill>
          ) : null}
          <AberturaRanking l={l} titulo={titulo} t={t} />
        </>
      ) : (
        <>
          {[...(l.batidas ?? []), ...(l.revelacao ? [l.revelacao] : [])].map((bt, i, arr) => (
            <CenaSegredo key={i} b={bt} t={t} c={p.cenas[i]} ultima={i === arr.length - 1} fecho={p.fecho} />
          ))}
          {ab && t < ABERTURA + WIPE ? (
            <AbsoluteFill style={{ clipPath: `inset(0 0 ${entra(t, ABERTURA, WIPE) * 100}% 0)` }}>
              <Fundo img={ab} u={interpolate(t, [0, ABERTURA + WIPE], [0, 1], clamp)} t={t} t0={0} topo={abEscura ? 0 : 760} />
              {abEscura ? <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.6) 60%)" }} /> : null}
              <Titulo titulo={titulo} escuro={!!abEscura} topo={abEscura ? 1060 : 230} />
            </AbsoluteFill>
          ) : null}
        </>
      )}
      {/* o fecho: a pergunta sobre a última imagem, que manda de volta para o começo */}
      {fechoE > 0 ? (
        <AbsoluteFill style={{ background: `rgba(4,21,15,${0.78 * fechoE})` }}>
          <div style={{ position: "absolute", left: 70, right: 70, top: 700, textAlign: "center", opacity: fechoE, transform: `translateY(${(1 - fechoE) * 30}px)` }}>
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 100, lineHeight: 1.04, color: CREME }}>
              {l.fecho[0]}
              <br />
              <i style={{ color: COR.dourado }}>{l.fecho[1]}</i>
            </div>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 44, color: COR.douradoClaro, marginTop: 36 }}>responde aqui embaixo</div>
          </div>
          <Img src={staticFile("marca/escaravelho_logo_dourado_transparente.svg")} style={{ position: "absolute", left: W / 2 - 100, top: 1330, width: 200, opacity: 0.85 * fechoE }} />
        </AbsoluteFill>
      ) : null}
      <Grao forca={0.08} />
      <Audio src={staticFile(l.trilha.arquivo)} trimBefore={Math.round(l.trilha.inicio * FPS)} volume={volume} />
    </AbsoluteFill>
  );
};

export const IDS_LISTA = LISTAS.map((l) => l.id);
export const ListasComposicoes: React.FC = () => (
  <>
    {IDS_LISTA.map((id) => (
      <React.Fragment key={id}>
        <Composition id={`Lista-${id}`} component={ListaReel} durationInFrames={quadrosLista(id)} fps={FPS} width={W} height={H} defaultProps={{ id, b: false }} />
        <Composition id={`Lista-${id}-b`} component={ListaReel} durationInFrames={quadrosLista(id)} fps={FPS} width={W} height={H} defaultProps={{ id, b: true }} />
      </React.Fragment>
    ))}
  </>
);
