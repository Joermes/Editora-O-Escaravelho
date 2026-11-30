import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dados from "../reels.json";
import { Feixes, Pelicula, Poeira } from "../doc/efeitos";
import { Livro3D } from "../doc/Livro3D";
import { Legenda, type Narracao } from "../doc/narracao";
import { VINHETA_CURTA_S, VinhetaCurta } from "../doc/pecas";
import { SFX, Som, Trilha } from "../doc/som";
import { COR, FPS, TEXTO, TITULO, capaLocal, clamp, livroPorNumero, slugAutor, type Livro } from "../doc/tema";
import { TituloFenda } from "../doc/tipografia";
import { NARRACOES } from "../narracao";

// Reels curtos de fato/curiosidade (15–35 s). O roteiro (src/reels.json) é uma
// lista de batidas; a narração é uma tomada só (scripts/gerar_voz.py) e cada
// corte cai no começo da fala da batida. Cenas genéricas, escolhidas pelo tipo.

type Batida = { id: string; tipo: string; fala: string } & Record<string, unknown>;
type Reel = { id: string; livro?: string; trilha?: string; roteiro: Batida[] };
const REELS = dados.reels as unknown as Reel[];
export const reelPorId = (id: string) => {
  const r = REELS.find((x) => x.id === id);
  if (!r) throw new Error(`Reel "${id}" não existe em reels.json`);
  return r;
};
export const IDS_REELS = REELS.map((r) => r.id);

const VINHETA = Math.round(VINHETA_CURTA_S * FPS);
export const planoReel = (r: Reel) => {
  const nar = NARRACOES[r.id] as Narracao;
  const ini = nar.batidas.map((b) => Math.round(b.inicio * FPS));
  ini[0] = 0;
  const fim = Math.round(nar.duracao * FPS) + 16;
  return { nar, cenas: r.roteiro.map((b, i) => ({ b, inicio: ini[i], dur: (ini[i + 1] ?? fim) - ini[i] })), fim, total: fim + VINHETA };
};

const mola = Easing.bezier(0.16, 1, 0.3, 1);
const s = (v: unknown, p = "") => (typeof v === "string" ? v : p);
const Rico: React.FC<{ t: string }> = ({ t }) => <>{t.split("*").map((x, i) => (i % 2 ? <i key={i} style={{ color: COR.dourado }}>{x}</i> : <React.Fragment key={i}>{x}</React.Fragment>))}</>;

type P = { b: Batida; livro?: Livro; nar?: Narracao; idx?: number; inicio?: number; reel?: Reel };

const Fundo: React.FC<{ tom?: string }> = ({ tom = COR.verdeMedio }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at ${50 + Math.sin(f / 40) * 8}% 38%, ${tom}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.2} angulo={14} x={55} />
      <Poeira n={45} semente={`fundo-${tom}`} />
    </AbsoluteFill>
  );
};

/** Água gravada em movimento (lago). */
const Agua: React.FC<{ y?: number; cor?: string }> = ({ y = 1300, cor = COR.douradoClaro }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 16 }).map((_, k) => {
        const yy = y + k * 34;
        let d = `M0,${yy}`;
        for (let x = 0; x <= 1080; x += 12) d += ` L${x},${(yy + Math.sin(x * (0.014 - k * 0.0004) + k * 1.3 + f * 0.06) * (6 + k * 0.8)).toFixed(1)}`;
        return <path key={k} d={d} fill="none" stroke={cor} strokeWidth={1.6} opacity={0.55 - k * 0.03} />;
      })}
    </svg>
  );
};

const CenaAbre: React.FC<P> = ({ b, livro }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo }}>
      {livro && !b.semRetrato ? (
        <AbsoluteFill style={{ opacity: 0.55 }}>
          <Img src={staticFile(`autores/${slugAutor(livro.autor)}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 15%", filter: "grayscale(1) contrast(1.2)", transform: `scale(${interpolate(f, [0, dur], [1.15, 1.02])})` }} />
          <AbsoluteFill style={{ background: COR.verde, mixBlendMode: "lighten" }} />
          <AbsoluteFill style={{ background: COR.dourado, mixBlendMode: "multiply" }} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,21,15,0.2) 20%, ${COR.verdeFundo} 75%)` }} />
      {b.semRetrato ? <Poeira n={120} semente="neve-abre" cor="#F4F7F8" /> : <Agua y={1380} />}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 820 }}>
        <TituloFenda texto={s(b.titulo)} inicio={4} tamanho={s(b.titulo).length > 14 ? 104 : s(b.titulo).length > 6 ? 150 : 300} cor={COR.dourado} passo={s(b.titulo).length > 6 ? 1.6 : 3} />
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 54, color: COR.papel, opacity: interpolate(f, [20, 34], [0, 1], clamp), marginTop: 10, textAlign: "center", padding: "0 80px" }}>{s(b.sub)}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Mapa do Ládoga: rota Konevets → Korela → Valaam sendo desenhada, barco seguindo. */
const CenaMapa: React.FC<P> = () => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const u = interpolate(f, [4, dur - 6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pts = [
    { x: 300, y: 1180, n: "Konevets" },
    { x: 600, y: 820, n: "Korela" },
    { x: 760, y: 520, n: "Valaam" },
  ];
  const caminho = `M${pts[0].x},${pts[0].y} C400,1040 500,900 ${pts[1].x},${pts[1].y} S720,600 ${pts[2].x},${pts[2].y}`;
  return (
    <AbsoluteFill style={{ background: "#E9DEC4" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #F3EAD5, #D8C8A6 90%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* contorno estilizado do lago (não é cartografia exata) */}
        <path d="M200,1500 C120,1200 180,900 330,700 C440,540 560,380 760,360 C930,350 990,520 950,720 C910,920 980,1120 900,1330 C820,1540 560,1620 380,1600 C290,1590 230,1560 200,1500 Z" fill="#9DB7C0" opacity={0.55} stroke="#2E4E5C" strokeWidth={3} />
        {Array.from({ length: 12 }).map((_, k) => (
          <path key={k} d={`M${260 + k * 8},${1440 - k * 70} q160,-30 ${420 - k * 6},${-10 - k * 4}`} fill="none" stroke="#2E4E5C" strokeWidth={1.2} opacity={0.35} />
        ))}
        <path d={caminho} fill="none" stroke="#9C2B1F" strokeWidth={6} strokeDasharray="3 16" strokeLinecap="round" pathLength={1} style={{ strokeDasharray: "0.012 0.018", strokeDashoffset: 0 }} opacity={0.25} />
        <path d={caminho} fill="none" stroke="#9C2B1F" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - u} />
        {pts.map((p, k) => {
          const vis = interpolate(u, [k * 0.45 - 0.05, k * 0.45 + 0.05], [0, 1], clamp);
          return (
            <g key={p.n} opacity={k === 0 ? 1 : vis}>
              <circle cx={p.x} cy={p.y} r={16} fill="#F3EAD5" stroke="#9C2B1F" strokeWidth={5} />
              <text x={p.x + (k === 2 ? -30 : 34)} y={p.y + 12} textAnchor={k === 2 ? "end" : "start"} fontFamily="'Cormorant Garamond', serif" fontWeight={600} fontSize={58} fill="#1E1B15">{p.n}</text>
            </g>
          );
        })}
        <text x={540} y={1760} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontWeight={600} fontSize={40} letterSpacing="10" fill="#2E4E5C">LAGO LÁDOGA</text>
      </svg>
    </AbsoluteFill>
  );
};

/** Gravura do livro sendo revelada (máscara que sobe), com o texto ao lado. */
const CenaGravura: React.FC<P> = ({ b }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const nome = s(b.gravura);
  const url = `url(${staticFile(`ilustracoes/mascaras/${nome}.webp`)})`;
  const revela = interpolate(f, [0, 22], [0, 100], { ...clamp, easing: mola });
  const linhas = s(b.texto).split("\n");
  return (
    <AbsoluteFill style={{ background: "#0B1822" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 40%, #1E3546, #0A141C 80%)" }} />
      <Img src={staticFile(`ilustracoes/mascaras/${nome}.webp`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 260, height: 820, background: COR.douradoClaro, WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "center", maskPosition: "center", clipPath: `inset(${100 - revela}% 0 0 0)`, transform: `scale(${interpolate(f, [0, dur], [1.0, 1.06])})`, filter: "drop-shadow(0 0 16px rgba(241,215,166,0.3))" }} />
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 90px", paddingBottom: 640 }}>
        {linhas.map((l, k) => {
          const u = interpolate(f, [8 + k * 10, 22 + k * 10], [0, 1], { ...clamp, easing: mola });
          return (
            <div key={k} style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 96, lineHeight: 1.04, color: "#F4F1E8", opacity: u, transform: `translateY(${(1 - u) * 30}px)`, textShadow: "0 3px 20px rgba(0,0,0,0.8)" }}>
              <Rico t={l} />
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CenaNumero: React.FC<P> = ({ b }) => {
  const f = useCurrentFrame();
  const de = Number(b.de);
  const para = Number(b.para);
  const n = Math.round(interpolate(f, [6, 26], [de, para], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <AbsoluteFill>
      <Fundo />
      <Agua y={1450} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 520 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 340, lineHeight: 1, color: COR.dourado, fontVariantNumeric: "lining-nums tabular-nums", transform: `scale(${interpolate(f, [24, 30, 38], [1, 1.06, 1], clamp)})` }}>{n}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 60, color: COR.papel, marginTop: 20, opacity: interpolate(f, [28, 40], [0, 1], clamp), textAlign: "center", padding: "0 90px" }}>{s(b.texto)}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CenaTexto: React.FC<P> = ({ b }) => {
  const f = useCurrentFrame();
  const linhas = s(b.texto).split("\n");
  return (
    <AbsoluteFill>
      <Fundo tom="#123E30" />
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px", paddingBottom: 300 }}>
        {linhas.map((l, k) => {
          const u = interpolate(f, [4 + k * 16, 20 + k * 16], [0, 1], { ...clamp, easing: mola });
          return (
            <div key={k} style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 124, lineHeight: 1.06, color: COR.papel, opacity: u, transform: `translateX(${(1 - u) * (k % 2 ? 120 : -120)}px)`, filter: `blur(${(1 - u) * 10}px)` }}>
              <Rico t={l} />
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CenaProfecia: React.FC<P> = ({ b }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0B141A" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #1F3A4A, #0A141A 75%)" }} />
      <div style={{ position: "absolute", left: -60, right: -60, top: 120, fontFamily: TITULO, fontStyle: "italic", fontSize: 76, lineHeight: 1.25, color: "rgba(191,211,218,0.06)", transform: `translateY(${-f * 0.8}px)` }}>
        {Array.from({ length: 40 }).map(() => "perecer ").join("")}
      </div>
      <Agua y={1350} />
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px", paddingBottom: 380 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 112, lineHeight: 1.02, color: "#F4EEDF", opacity: interpolate(f, [0, 10], [0, 1], clamp), transform: `scale(${interpolate(f, [0, dur], [1.04, 1])})` }}>
          <Rico t={s(b.texto)} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CenaLivro: React.FC<P> = ({ livro }) =>
  livro ? (
    <AbsoluteFill>
      <Fundo />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Livro3D livro={livro} src={capaLocal(livro)} largura={560} inicio={0} angulo={32} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1280 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado }}>Tradução direta do {livro.idioma_original}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  ) : null;

const CenaChamada: React.FC<P> = ({ b, livro }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Fundo />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.papel }}>Comente</div>
        <div style={{ marginTop: 26, padding: "16px 56px 22px", border: `4px solid ${COR.dourado}`, fontFamily: TITULO, fontWeight: 700, fontSize: 130, letterSpacing: "0.08em", color: COR.dourado, transform: `scale(${interpolate(f, [2, 14], [1.3, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })})`, opacity: interpolate(f, [2, 8], [0, 1], clamp) }}>{s(b.palavra)}</div>
        <div style={{ fontFamily: TEXTO, fontSize: 46, color: "#DDD3BC", marginTop: 34 }}>e receba o link no direct</div>
        {livro ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 36, letterSpacing: "0.22em", textTransform: "uppercase", color: COR.dourado, marginTop: 50 }}>ou nº {livro.numero} no link da bio</div> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Leitura do começo do livro: o trecho na tela, cada palavra acende quando é lida, sobre a gravura do livro. */
const CenaLeitura: React.FC<P> = ({ b, nar, idx = 0, inicio = 0, livro }) => {
  const f = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  if (!nar) return null;
  const bat = nar.batidas[idx];
  const palavras = nar.palavras.slice(bat.palavras[0], bat.palavras[1]);
  const t = (inicio + f) / FPS;
  const nome = s(b.gravura);
  const n = palavras.length;
  const tam = n > 17 ? 64 : n > 12 ? 72 : 84;
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 60% at 50% 35%, #123B2D, ${COR.verdeFundo} 75%)` }} />
      {nome ? (
        <>
          <Img src={staticFile(`ilustracoes/mascaras/${nome}.webp`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
          <div style={{ position: "absolute", left: 60, right: 60, top: 150, height: 760, background: COR.dourado, opacity: interpolate(f, [0, 14], [0, 0.32], clamp), WebkitMaskImage: `url(${staticFile(`ilustracoes/mascaras/${nome}.webp`)})`, maskImage: `url(${staticFile(`ilustracoes/mascaras/${nome}.webp`)})`, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "center", maskPosition: "center", transform: `scale(${interpolate(f, [0, dur], [1.0, 1.07])})` }} />
        </>
      ) : null}
      <Poeira n={40} semente={`leitura-${idx}`} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 210, fontFamily: TITULO, fontWeight: 600, fontSize: 28, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, textAlign: "center" }}>
        Começo do livro{livro ? ` · ${livro.titulo}` : ""}
      </div>
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px", paddingTop: 260 }}>
        <div style={{ fontFamily: TEXTO, fontSize: tam, lineHeight: 1.34, textAlign: "left" }}>
          {palavras.map((w, k) => {
            const lida = t >= w.inicio - 0.02;
            const agora = lida && t < w.fim + 0.1;
            return (
              <span key={k} style={{ color: agora ? COR.dourado : lida ? COR.papel : "rgba(239,230,210,0.28)", textShadow: agora ? "0 0 18px rgba(215,165,91,0.5)" : "0 2px 12px rgba(0,0,0,0.6)", transition: "none" }}>
                {w.t}{" "}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
      {livro ? <div style={{ position: "absolute", left: 90, right: 90, bottom: 250, fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: "#BFB49B", textAlign: "center" }}>{livro.autor} · tradução de {livro.tradutor}</div> : null}
    </AbsoluteFill>
  );
};

const CENAS: Record<string, React.FC<P>> = { leitura: CenaLeitura, abre: CenaAbre, gravura: CenaGravura, mapa: CenaMapa, numero: CenaNumero, texto: CenaTexto, profecia: CenaProfecia, livro: CenaLivro, chamada: CenaChamada };

export const ReelCurto: React.FC<{ reel: string }> = ({ reel }) => {
  const r = reelPorId(reel);
  const livro = r.livro ? livroPorNumero(r.livro) : undefined;
  const { nar, cenas, fim, total } = planoReel(r);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo, fontVariantNumeric: "lining-nums" }}>
      {cenas.map(({ b, inicio, dur }, k) => {
        const C = CENAS[b.tipo];
        return (
          <Sequence key={b.id} from={inicio} durationInFrames={dur} name={b.id}>
            {C ? <C b={b} livro={livro} nar={nar} idx={k} inicio={inicio} reel={r} /> : null}
            <ClaraoInicio />
          </Sequence>
        );
      })}
      <Sequence from={fim - 6} durationInFrames={VINHETA + 6}>
        <VinhetaCurta />
      </Sequence>
      <div style={{ position: "absolute", left: 60, top: 96, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, opacity: f < fim - 6 ? 0.85 : 0, mixBlendMode: "difference" }}>
        O Escaravelho{livro ? ` · nº ${livro.numero}` : ""}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${(f / total) * 100}%`, background: COR.dourado }} />
      <Legenda narracao={nar} ate={fim} ocultar={cenas.filter((c) => c.b.tipo === "leitura").map((c) => [c.inicio, c.inicio + c.dur] as [number, number])} />
      <Pelicula grao={0.1} vinheta={0.5} />
      <Trilha arquivo={r.trilha ?? "audio/musica/goldberg-aria.mp3"} falas={[{ inicio: 0, fim: Math.round(nar.duracao * FPS) }]} volume={0.55} sobVoz={0.3} />
      <Som arquivo={nar.arquivo} em={0} />
      {cenas.slice(1).map((c) => (
        <Som key={c.b.id} arquivo={SFX.sopro} em={c.inicio - 3} volume={0.16} />
      ))}
    </AbsoluteFill>
  );
};

/** Clarão curto no começo de cada cena (dentro da Sequence o quadro é relativo; só decai, nunca pisca). */
const ClaraoInicio: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 6], [0.22, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: "#FFE9C4", opacity: o, mixBlendMode: "screen", pointerEvents: "none" }} /> : null;
};
