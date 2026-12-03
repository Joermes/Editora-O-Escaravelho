import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Composition, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CARMIM, COR, Foto, Gravura, Grao, Papel, SEPIA, TEXTO, TINTA, TITULO } from "../carrossel/base";
import dados from "./listas.json";

// Reels "lista e segredo" (docs/PLANO_INSTAGRAM.md): texto grande na tela desde
// o quadro 0, música desde o segundo 0, sem narração. Duas mecânicas: a
// contagem (ou lista) revelada item a item, e o segredo, contado em batidas
// curtas até a revelação. Termina numa pergunta que volta para o começo.

const FPS = 30;
const W = 1080;
const H = 1920;
const OURO_ESCURO = "#7A4E1C";

type Item = { titulo: string; autor: string; genero: string; gravura?: string; nota?: string };
type Batida = { texto: string; sub: string; gravura?: string; retrato?: boolean; simbolo?: string; luz?: number };
type Lista = {
  id: string;
  tipo: "contagem" | "lista" | "segredo";
  trilha: { arquivo: string; inicio: number };
  titulo: string[];
  /** a segunda abertura (Reels B) */
  titulo_b?: string[];
  sub?: string;
  itens?: Item[];
  batidas?: Batida[];
  revelacao?: Batida;
  fecho: string[];
};
const LISTAS = (dados as { listas: Lista[] }).listas;

// tempos (s)
const ABERTURA = 2.2; // o título inteiro, sozinho, já no quadro 0
const ITEM = 1.9;
const ITEM_LISTA = 2.6;
const PRIMEIRO = 2.8; // o primeiro lugar fica mais
const BATIDA = 3.0;
const REVELA = 3.6;
const FECHO = 2.6;

const plano = (l: Lista) => {
  if (l.tipo === "segredo") {
    const n = l.batidas?.length ?? 0;
    const batidas = Array.from({ length: n }).map((_, i) => ABERTURA + i * BATIDA);
    const revela = ABERTURA + n * BATIDA;
    return { inicios: batidas, revela, fecho: revela + REVELA, total: revela + REVELA + FECHO };
  }
  const n = l.itens?.length ?? 0;
  const passo = l.tipo === "contagem" ? ITEM : ITEM_LISTA;
  const inicios = Array.from({ length: n }).map((_, i) => ABERTURA + i * passo);
  const fim = ABERTURA + (n - 1) * passo + (l.tipo === "contagem" ? PRIMEIRO : passo);
  return { inicios, revela: fim, fecho: fim, total: fim + FECHO };
};
export const quadrosLista = (id: string) => Math.round(plano(LISTAS.find((x) => x.id === id) as Lista).total * FPS);

const suave = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const entra = (t: number, t0: number, d = 0.35) => interpolate(t, [t0, t0 + d], [0, 1], { ...clamp, easing: suave });

/** O título: no quadro 0 ocupa o meio da tela; depois sobe e vira cabeçalho. */
const Titulo: React.FC<{ l: Lista; t: number; escuro: boolean; b?: boolean }> = ({ l: l0, t, escuro, b }) => {
  const l = b && l0.titulo_b ? { ...l0, titulo: l0.titulo_b, sub: undefined } : l0;
  const u = interpolate(t, [ABERTURA - 0.35, ABERTURA + 0.1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const maior = Math.max(...l.titulo.map((x) => x.length));
  const tam0 = Math.min(128, 960 / (maior * 0.43));
  const tam = interpolate(u, [0, 1], [tam0, l.titulo.length > 3 ? 40 : 52]);
  const topo = interpolate(u, [0, 1], [560, 200]);
  const cor = escuro ? COR.papel : TINTA;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: topo, textAlign: "center", zIndex: 5 }}>
      <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: tam, lineHeight: 1.02, color: cor }}>
        {l.titulo.map((linha, i) => (
          <div key={i} style={i === l.titulo.length - 1 ? { color: escuro ? COR.dourado : CARMIM, fontStyle: "italic" } : undefined}>
            {linha}
          </div>
        ))}
      </div>
      {l.sub ? <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: interpolate(u, [0, 1], [44, 0.01]), opacity: 1 - u, color: escuro ? "rgba(239,230,210,0.8)" : SEPIA, marginTop: 22 }}>{l.sub}</div> : null}
    </div>
  );
};

/** Ficha de biblioteca de um item da lista. */
const Ficha: React.FC<{ item: Item; numero: number; t: number; t0: number; t1: number; destaque?: boolean }> = ({ item, numero, t, t0, t1, destaque }) => {
  const e = entra(t, t0, 0.32);
  const s = interpolate(t, [t1 - 0.22, t1], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (e <= 0 || s >= 1) {
    return null;
  }
  const x = (1 - e) * 700 - s * 900;
  const giro = (1 - e) * 6 - s * 4 + (numero % 2 ? -1.2 : 1.4);
  const titulo = item.titulo.length > 24 ? 74 : item.titulo.length > 14 ? 92 : 112;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: item.gravura ? 430 : 560, transform: `translateX(${x}px) rotate(${giro}deg)`, opacity: 1 - s }}>
      <div style={{ position: "relative", background: "linear-gradient(175deg, #FBF6E7, #EFE4C9)", boxShadow: "0 30px 60px rgba(40,25,5,0.4)", padding: "64px 56px 70px 56px", backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 63px, rgba(80,110,140,0.16) 63px 65px)" }}>
        <div style={{ position: "absolute", left: 40, top: 0, bottom: 0, width: 2, background: "rgba(156,43,31,0.3)" }} />
        <div style={{ display: "flex", alignItems: "flex-start", gap: 34 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: destaque ? 250 : 210, lineHeight: 0.8, color: CARMIM, minWidth: 150, textAlign: "center" }}>{numero}</div>
          <div style={{ flex: 1, paddingTop: 10 }}>
            {item.nota ? <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 32, color: OURO_ESCURO, marginBottom: 6 }}>{item.nota}</div> : null}
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: titulo, lineHeight: 1.0, color: TINTA }}>{item.titulo}</div>
            <div style={{ fontFamily: TEXTO, fontSize: 46, color: "#3A3226", marginTop: 18 }}>{item.autor}</div>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.26em", textTransform: "uppercase", color: SEPIA, marginTop: 10 }}>{item.genero}</div>
          </div>
        </div>
        {item.gravura ? <Gravura nome={item.gravura} cor={TINTA} estilo={{ width: "100%", height: 420, marginTop: 30 }} /> : null}
      </div>
    </div>
  );
};

/** O que já saiu da lista fica anotado a lápis embaixo da ficha. */
const Placar: React.FC<{ itens: Item[]; numero: (i: number) => number; t: number; inicios: number[]; contagem: boolean }> = ({ itens, numero, t, inicios, contagem }) => {
  const feitos = itens.map((it, i) => ({ it, i })).filter(({ i }) => i < itens.length - 1 && t >= inicios[i + 1]);
  const colunas = itens.length > 6 ? 2 : 1;
  return (
    <div style={{ position: "absolute", left: 110, right: 110, top: 1110, display: "grid", gridTemplateColumns: `repeat(${colunas}, 1fr)`, gridAutoFlow: "row", columnGap: 40, rowGap: 8 }}>
      {feitos.map(({ it, i }) => {
        const e = entra(t, inicios[i + 1], 0.4);
        return (
          <div key={i} style={{ fontFamily: TEXTO, fontSize: colunas === 2 ? 34 : 40, color: contagem ? "#5A4A36" : "#4A3E2E", opacity: 0.85 * e, transform: `translateY(${(1 - e) * 16}px)`, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            <b style={{ fontFamily: TITULO, color: CARMIM, fontWeight: 700 }}>{numero(i)}</b> {it.titulo}
          </div>
        );
      })}
    </div>
  );
};

/** Uma batida do segredo: texto grande e a imagem que vem com ele. */
const Cena: React.FC<{ b: Batida; t: number; t0: number; t1: number; revelacao?: boolean }> = ({ b, t, t0, t1, revelacao }) => {
  const e = entra(t, t0, 0.4);
  const s = t1 > 0 ? interpolate(t, [t1 - 0.25, t1], [0, 1], clamp) : 0;
  if (e <= 0 || s >= 1) {
    return null;
  }
  const vida = interpolate(t, [t0, t1 > 0 ? t1 : t0 + REVELA], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: Math.min(e, 1 - s) }}>
      <div style={{ position: "absolute", left: 70, right: 70, top: 410, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: revelacao ? 100 : b.texto.length > 46 ? 70 : 86, lineHeight: 1.05, color: COR.papel, transform: `translateY(${(1 - e) * 40}px)`, textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
        {b.texto}
      </div>
      {b.sub && !b.gravura && !b.simbolo && !b.retrato && !revelacao ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 760, textAlign: "center", fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: b.sub.length > 60 ? 72 : 84, lineHeight: 1.12, color: COR.douradoClaro, opacity: entra(t, t0 + 0.45, 0.45), transform: `translateY(${(1 - entra(t, t0 + 0.45, 0.45)) * 30}px) scale(${1 + vida * 0.03})` }}>{b.sub}</div>
      ) : b.sub ? <div style={{ position: "absolute", left: 90, right: 90, top: revelacao ? 680 : 640, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 44, lineHeight: 1.3, color: COR.douradoClaro, opacity: entra(t, t0 + 0.35, 0.4) }}>{b.sub}</div> : null}
      {b.gravura ? <Gravura nome={b.gravura} cor={COR.douradoClaro} estilo={{ position: "absolute", left: 140, right: 140, top: 820, height: 560, transform: `scale(${1 + vida * 0.06})`, opacity: 0.95 }} /> : null}
      {b.simbolo ? <Gravura nome={b.simbolo} cor={COR.dourado} estilo={{ position: "absolute", left: 120, right: 120, top: 860, height: 420, transform: `scale(${1 + vida * 0.05})` }} /> : null}
      {b.retrato ? (
        <div style={{ position: "absolute", left: 300, top: 820, width: 480, height: 620, padding: 16, background: "linear-gradient(135deg, #E3C27E, #8A6426 45%, #F0D595 55%, #7A5620)", boxShadow: "0 30px 60px rgba(0,0,0,0.6)", transform: `rotate(-1.5deg) scale(${1 + vida * 0.04})` }}>
          <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
            <Foto autor="dostoievski" filtro="sepia(0.35) contrast(1.08)" posicao="50% 30%" />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const ListaReel: React.FC<{ id: string; b?: boolean }> = ({ id, b }) => {
  const l = LISTAS.find((x) => x.id === id) as Lista;
  const f = useCurrentFrame();
  const t = f / FPS;
  const p = plano(l);
  const escuro = l.tipo === "segredo";
  const luz = escuro
    ? (l.batidas ?? []).reduce((acc, b, i) => (t >= p.inicios[i] ? (b.luz ?? 0) : acc), 0) * (t < p.revela ? 1 : 0.6)
    : 0;
  const fechoE = entra(t, p.fecho, 0.4);
  // a contagem anda de trás para a frente: o 10 entra primeiro
  const itens = l.itens ?? [];
  const numero = (i: number) => (l.tipo === "contagem" ? itens.length - i : i + 1);
  return (
    <AbsoluteFill style={{ background: escuro ? COR.verdeFundo : "#E9DDC4", fontVariantNumeric: "lining-nums" }}>
      {escuro ? (
        <>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 60% at 50% 55%, ${COR.verdeMedio}, ${COR.verdeFundo} 80%)` }} />
          {/* a luz azul do gelo, que acende nas batidas da caverna */}
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 62%, rgba(110,180,255,0.55), rgba(40,90,170,0.2) 45%, rgba(0,0,0,0) 75%)", opacity: interpolate(luz, [0, 1], [0, 1]) }} />
        </>
      ) : (
        <Papel semente={l.id.length * 7} tom="#E9DDC4" />
      )}
      <Titulo l={l} t={t} escuro={escuro} b={b} />
      {l.tipo !== "segredo"
        ? itens.map((it, i) => <Ficha key={i} item={it} numero={numero(i)} t={t} t0={p.inicios[i]} t1={i < itens.length - 1 ? p.inicios[i + 1] : p.fecho + 0.3} destaque={l.tipo === "contagem" && i === itens.length - 1} />)
        : (l.batidas ?? []).map((b, i) => <Cena key={i} b={b} t={t} t0={p.inicios[i]} t1={i < (l.batidas?.length ?? 0) - 1 ? p.inicios[i + 1] : p.revela} />)}
      {l.tipo === "segredo" && l.revelacao ? <Cena b={l.revelacao} t={t} t0={p.revela} t1={p.fecho} revelacao /> : null}
      {l.tipo !== "segredo" ? <Placar itens={itens} numero={numero} t={t} inicios={p.inicios} contagem={l.tipo === "contagem"} /> : null}
      {/* o fecho: a pergunta, que manda de volta para o começo */}
      {fechoE > 0 ? (
        <AbsoluteFill style={{ background: escuro ? `rgba(4,21,15,${0.85 * fechoE})` : `rgba(233,221,196,${0.9 * fechoE})` }}>
          <div style={{ position: "absolute", left: 70, right: 70, top: 760, textAlign: "center", opacity: fechoE, transform: `translateY(${(1 - fechoE) * 30}px)` }}>
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 96, lineHeight: 1.04, color: escuro ? COR.papel : TINTA }}>
              {l.fecho[0]}
              <br />
              <i style={{ color: escuro ? COR.dourado : CARMIM }}>{l.fecho[1]}</i>
            </div>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 42, color: escuro ? COR.douradoClaro : SEPIA, marginTop: 34 }}>responde aqui embaixo</div>
          </div>
        </AbsoluteFill>
      ) : null}
      <Img src={staticFile(escuro ? "marca/escaravelho_logo_dourado_transparente.svg" : "marca/escaravelho_logo_verde_transparente.svg")} style={{ position: "absolute", left: W / 2 - 90, top: H - 230, width: 180, opacity: 0.8 }} />
      <Grao forca={0.08} />
      <Audio src={staticFile(l.trilha.arquivo)} trimBefore={Math.round(l.trilha.inicio * FPS)} volume={(fr) => interpolate(fr, [Math.round(p.total * FPS) - 24, Math.round(p.total * FPS) - 2], [0.9, 0], clamp)} />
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
