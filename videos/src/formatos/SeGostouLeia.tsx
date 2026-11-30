import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dados from "../pontes.json";
import { Feixes, Pelicula, Poeira, VazamentoDeLuz } from "../doc/efeitos";
import { Livro3D } from "../doc/Livro3D";
import { Legenda, quadroDaPalavra, type Narracao } from "../doc/narracao";
import { VINHETA_CURTA_S, VinhetaCurta, temRetrato } from "../doc/pecas";
import { Petersburgo } from "../doc/Petersburgo";
import { SFX, Som, Trilha } from "../doc/som";
import { COR, FPS, TEXTO, TITULO, capaLocal, clamp, livroPorNumero, slugAutor, sobrenome, type Livro } from "../doc/tema";
import { Rotulo, TituloFenda } from "../doc/tipografia";
import { NARRACOES } from "../narracao";

// Formato 5 — Se você gostou de X, leia Y. Versão documental.
// O roteiro (src/pontes.json › roteiro) é uma lista de batidas; cada batida
// tem uma fala e um tipo de cena. A narração é uma tomada só e cada corte cai
// no início da fala da batida (tempos em src/narracao/<id>.json). Corte seco
// entre cenas, legenda sincronizada por cima, cenas claras (papel) e escuras
// alternadas para o ritmo.

type BatidaRoteiro = { id: string; tipo: string; fala: string; fonte?: string } & Record<string, unknown>;
type Ponte = {
  id: string;
  de: { titulo: string; autor: string; ano: string; subtitulo?: string };
  para: string;
  selo: string;
  roteiro: BatidaRoteiro[];
};
const PONTES = dados.pontes as unknown as Ponte[];
export const pontePorId = (id: string): Ponte => {
  const p = PONTES.find((x) => x.id === id);
  if (!p) {
    throw new Error(`Ponte "${id}" não existe em pontes.json`);
  }
  return p;
};

export type SeGostouLeiaProps = { ponte: string; chamada?: string; rodape?: string; trilha?: string };

const PAPEL = "#EFE6D2";
const TINTA = "#1B1A16";
const CARIMBO = "#9C2B1F";
const mola = Easing.bezier(0.16, 1, 0.3, 1);
const VINHETA = Math.round(VINHETA_CURTA_S * FPS);
const RESPIRO_FINAL = 18;

export const planoSeGostou = (p: Ponte) => {
  const nar = NARRACOES[p.id] as Narracao;
  const inicios = nar.batidas.map((b) => Math.round(b.inicio * FPS));
  inicios[0] = 0;
  const fimDaVoz = Math.round(nar.duracao * FPS) + RESPIRO_FINAL;
  const cenas = p.roteiro.map((b, i) => ({ b, inicio: inicios[i], dur: (inicios[i + 1] ?? fimDaVoz) - inicios[i] }));
  return { nar, cenas, fimDaVoz, total: fimDaVoz + VINHETA };
};

// ---------------------------------------------------------------- utilitários de cena
type CenaProps = { b: BatidaRoteiro; p: Ponte; livro: Livro; nar: Narracao; inicio: number };
const str = (v: unknown, padrao = "") => (typeof v === "string" ? v : padrao);

/** Tremida de impacto: decai em ~10 quadros a partir de t0. */
const tremida = (frame: number, t0: number, forca = 14) => {
  const d = frame - t0;
  if (d < 0 || d > 12) {
    return "";
  }
  const k = forca * Math.exp(-d / 3);
  return `translate(${Math.sin(d * 2.9) * k}px, ${Math.cos(d * 3.7) * k}px)`;
};

/** Clarão curto, só depois do corte (decai, nunca pisca). */
const Clarao: React.FC<{ forca?: number; cor?: string }> = ({ forca = 0.35, cor = "#FFE9C4" }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 7], [forca, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: cor, opacity: o, mixBlendMode: "screen", pointerEvents: "none" }} /> : null;
};

/** Papel com fibra, para as cenas claras. */
const FundoPapel: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 50% 40%, #F6EFDE, ${PAPEL} 60%, #D9CCAE 100%)` }}>
      <AbsoluteFill style={{ opacity: 0.5, mixBlendMode: "multiply" }}>
        <svg width="100%" height="100%">
          <filter id="fibra">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.4" numOctaves={3} seed={5} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.35 -0.08" />
          </filter>
          <rect width="100%" height="100%" filter="url(#fibra)" />
        </svg>
      </AbsoluteFill>
      {/* sombra de janela atravessando o papel, devagar */}
      <AbsoluteFill style={{ background: `linear-gradient(${100 + frame * 0.08}deg, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.12) 100%)` }} />
      {children}
    </AbsoluteFill>
  );
};

/** Retrato em duotom (verde nas sombras, dourado nas luzes), retangular, com zoom lento. */
const Foto: React.FC<{ autor: string; zoom?: [number, number]; desvio?: [number, number]; estilo?: React.CSSProperties; cinza?: number }> = ({
  autor,
  zoom = [1.05, 1.18],
  desvio = [0, -2],
  estilo,
  cinza = 0,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const u = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
  if (!temRetrato(autor)) {
    return <AbsoluteFill style={{ background: COR.verdeMedio, ...estilo }} />;
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: COR.verdeFundo, ...estilo }}>
      <Img
        src={staticFile(`autores/${slugAutor(autor)}.jpg`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 22%",
          transform: `scale(${interpolate(u, [0, 1], zoom)}) translate(${u * desvio[0]}%, ${u * desvio[1]}%)`,
          filter: "grayscale(1) contrast(1.2) brightness(1.02)",
        }}
      />
      <AbsoluteFill style={{ background: COR.verde, mixBlendMode: "lighten" }} />
      <AbsoluteFill style={{ background: COR.dourado, mixBlendMode: "multiply", opacity: 1 - cinza * 0.75 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cenas
/** 1. Gancho: o mundo de X, câmera avançando rápido, título do livro em alta. */
const CenaGancho: React.FC<CenaProps> = ({ p }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Petersburgo paleta="noiteBranca" zoom={[1.45, 1.05]} pan={[-160, 40]} tilt={[120, -30]} acesas={0.08} lampiaoPerto={false} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(240,230,210,0.25), rgba(30,43,40,0.25) 100%)" }} />
      <Poeira n={50} semente="branca" cor="#FFFFFF" forca={0.8} deriva={frame * 6} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 400 }}>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 62, color: COR.verde, opacity: interpolate(frame, [0, 8], [0, 1], clamp), letterSpacing: `${interpolate(frame, [0, dur], [0, 0.06])}em` }}>
          Se você amou
        </div>
        <div style={{ height: 18 }} />
        <TituloFenda texto={p.de.titulo} inicio={8} tamanho={p.de.titulo.length > 12 ? 142 : 172} cor={COR.verde} passo={1.3} />
        <div style={{ marginTop: 10, fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", textTransform: "uppercase", color: "#24352F", opacity: interpolate(frame, [30, 42], [0, 1], clamp) }}>
          {sobrenome(p.de.autor)} · {p.de.ano}
        </div>
      </AbsoluteFill>
      <VazamentoDeLuz inicio={0} duracao={50} cor="#F6D9A0" semente="g" />
    </AbsoluteFill>
  );
};

/** 2. O outro: o retrato se descola em dois; um deles escurece. */
const CenaOutro: React.FC<CenaProps> = ({ b, livro }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const abre = interpolate(frame, [6, 34], [0, 1], { ...clamp, easing: mola });
  const dx = abre * 205;
  const quadro = (lado: number): React.CSSProperties => ({
    position: "absolute",
    left: 540 - 230 + lado * dx,
    top: 520,
    width: 460,
    height: 600,
    boxShadow: "0 30px 80px rgba(0,0,0,0.8)",
    border: `2px solid rgba(215,165,91,${0.9 - (lado > 0 ? 0.5 * abre : 0)})`,
    transform: `rotate(${lado * abre * 2.5}deg) ${lado > 0 ? "scaleX(-1)" : ""}`,
    filter: lado > 0 ? `brightness(${1 - 0.55 * abre}) contrast(1.1)` : undefined,
  });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${COR.verdeMedio}, ${COR.verdeFundo} 70%)`, transform: tremida(frame, 0, 10) }}>
      <Feixes forca={0.22} angulo={-14} x={34} />
      <Poeira n={45} semente="outro" />
      <div style={quadro(1)}>
        <Foto autor={livro.autor} zoom={[1.1, 1.2]} />
      </div>
      <div style={quadro(-1)}>
        <Foto autor={livro.autor} zoom={[1.1, 1.2]} />
      </div>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 150, lineHeight: 1, color: COR.dourado, opacity: interpolate(frame, [4, 16], [0, 1], clamp), transform: `translateX(${interpolate(frame, [4, dur], [-40, 20])}px)`, textShadow: "0 0 40px rgba(215,165,91,0.45)" }}>
          {str(b.titulo, "o outro")}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1160 }}>
        <TituloFenda texto={str(b.nome, sobrenome(livro.autor))} inicio={26} tamanho={132} passo={1.4} />
      </AbsoluteFill>
      <Clarao />
    </AbsoluteFill>
  );
};

/** 3. Anos: papel claro, numerais gigantes; o último dígito rola de um ano ao outro. Na palavra final, a tinta toma a tela. */
const CenaAnos: React.FC<CenaProps> = ({ b, nar, inicio }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const de = Number(b.de);
  const para = Number(b.para);
  const passos = Math.abs(de - para);
  const t0 = 14;
  const t1 = t0 + 14 * passos;
  const rola = interpolate(frame, [t0, t1], [0, passos], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const prefixo = String(de).slice(0, 3);
  const digitos = Array.from({ length: passos + 1 }, (_, i) => String(de - i * Math.sign(de - para)).slice(3));
  const tam = 380;
  // "pesadelo": última palavra da fala
  const ultima = b.fala.trim().split(/\s+/).pop() ?? "";
  const tNoite = quadroDaPalavra(nar, ultima, inicio / FPS) - inicio;
  const noite = interpolate(frame, [tNoite - 2, tNoite + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const chegou = frame >= t1;
  return (
    <AbsoluteFill>
      <FundoPapel>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 430, transform: `scale(${interpolate(frame, [0, dur], [1.0, 1.08])})` }}>
          <Rotulo texto={chegou ? str(b.rotulo_para) : str(b.rotulo_de)} inicio={chegou ? t1 : 0} cor={TINTA} tamanho={34} />
          <div style={{ display: "flex", fontFamily: TITULO, fontWeight: 600, fontSize: tam, lineHeight: 1, color: TINTA, height: tam, overflow: "hidden", marginTop: 60, letterSpacing: "-0.02em" }}>
            <span>{prefixo}</span>
            <span style={{ display: "block", transform: `translateY(${-rola * tam}px)`, filter: `blur(${Math.abs(Math.sin(rola * Math.PI)) * 7}px)`, color: chegou ? "#8A5A16" : TINTA }}>
              {digitos.map((d, i) => (
                <span key={i} style={{ display: "block", height: tam }}>
                  {d}
                </span>
              ))}
            </span>
          </div>
          {/* régua do tempo: marcas de ano sob os numerais */}
          <svg width={900} height={90} style={{ marginTop: 50 }}>
            <line x1={40} x2={860} y1={30} y2={30} stroke={TINTA} strokeWidth={2} opacity={0.5} />
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={i} x1={40 + i * 102.5} x2={40 + i * 102.5} y1={i % 4 === 0 ? 10 : 20} y2={40} stroke={TINTA} strokeWidth={2} opacity={0.6} />
            ))}
            <circle cx={interpolate(rola, [0, passos], [655, 245])} cy={30} r={13} fill="#8A5A16" />
          </svg>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 58, color: TINTA, marginTop: 20, opacity: interpolate(frame, [t0, t0 + 12], [0, 1], clamp) }}>
            {passos === 2 ? "dois" : passos} anos antes
          </div>
        </AbsoluteFill>
      </FundoPapel>
      {/* a tinta toma a tela na palavra final */}
      <AbsoluteFill style={{ background: COR.verdeFundo, clipPath: `circle(${noite * 150}% at 50% 62%)` }}>
        <Poeira n={30} semente="pesadelo" />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `${tremida(frame, tNoite, 12)} scale(${interpolate(frame, [tNoite, dur], [1.25, 1.0], { ...clamp, easing: Easing.out(Easing.cubic) })})` }}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 190, color: COR.papel, textShadow: `${8 * noite}px 0 0 rgba(215,165,91,0.45), ${-8 * noite}px 0 0 rgba(120,180,160,0.3)` }}>
            {ultima.replace(/[.,!?…]/g, "")}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 4. Lugar: a câmera desce do céu ao canal; nome da cidade em versaletes largos e o ano. */
const CenaLugar: React.FC<CenaProps> = ({ b }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const l1 = str(b.linha1);
  return (
    <AbsoluteFill>
      <Petersburgo paleta="noite" zoom={[1.5, 1.12]} pan={[160, -80]} tilt={[420, -40]} acesas={0.45} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,21,15,0.35), rgba(4,21,15,0) 40%, rgba(4,21,15,0.6))" }} />
      <Poeira n={60} semente="lugar" deriva={-frame * 5} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 420 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 104, textTransform: "uppercase", color: COR.papel, letterSpacing: `${interpolate(frame, [0, dur], [0.5, 0.14], { ...clamp, easing: Easing.out(Easing.cubic) })}em`, marginRight: "-0.14em", whiteSpace: "nowrap", textShadow: "0 4px 30px rgba(0,0,0,0.8)" }}>
          {l1.split("").map((c, i) => (
            <span key={i} style={{ opacity: frame >= i * 1.6 ? 1 : 0 }}>
              {c}
            </span>
          ))}
        </div>
        <div style={{ width: interpolate(frame, [14, 40], [0, 520], { ...clamp, easing: mola }), height: 2, background: COR.dourado, margin: "26px 0" }} />
        <TituloFenda texto={str(b.linha2)} inicio={Math.round(l1.length * 1.6 + 4)} tamanho={210} cor={COR.dourado} passo={2.4} />
      </AbsoluteFill>
      <Clarao forca={0.25} />
    </AbsoluteFill>
  );
};

/** Ficha de repartição: papel timbrado com campos datilografados e assinatura traçada. */
const Ficha: React.FC<{ nome: string; cargo: string; inicioTexto: number; rotulo?: string; estilo?: React.CSSProperties; destaque?: number }> = ({
  nome,
  cargo,
  inicioTexto,
  rotulo = "Nº 1",
  estilo,
  destaque = 0,
}) => {
  const frame = useCurrentFrame();
  const letras = Math.max(0, Math.floor((frame - inicioTexto) * 1.15));
  const digitado = nome.slice(0, letras);
  const cursor = letras < nome.length && frame >= inicioTexto && Math.floor(frame / 4) % 2 === 0;
  const assina = interpolate(frame, [inicioTexto + nome.length / 1.15 + 4, inicioTexto + nome.length / 1.15 + 26], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const campo: React.CSSProperties = { fontFamily: TITULO, fontWeight: 600, fontSize: 22, letterSpacing: "0.26em", textTransform: "uppercase", color: "rgba(27,26,22,0.6)" };
  return (
    <div
      style={{
        width: 820,
        padding: "44px 54px 40px",
        background: "linear-gradient(175deg, #F7F0DF, #EADFC6)",
        boxShadow: "0 40px 90px rgba(0,0,0,0.65), 0 2px 0 rgba(255,255,255,0.4) inset",
        color: TINTA,
        position: "relative",
        ...estilo,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `2px solid ${TINTA}`, paddingBottom: 14, ...campo }}>
        <span>Registro de pessoal</span>
        <span>{rotulo}</span>
      </div>
      <div style={{ ...campo, marginTop: 30 }}>Nome</div>
      <div style={{ fontFamily: "'Courier New', Courier, monospace", fontWeight: 700, fontSize: 43, height: 62, borderBottom: "1px dotted rgba(27,26,22,0.5)", whiteSpace: "nowrap", background: `linear-gradient(transparent 62%, rgba(215,165,91,${0.65 * destaque}) 62%)` }}>
        {digitado}
        {cursor ? "▌" : ""}
      </div>
      <div style={{ ...campo, marginTop: 24 }}>Cargo</div>
      <div style={{ fontFamily: "'Courier New', Courier, monospace", fontWeight: 700, fontSize: 38, height: 56, borderBottom: "1px dotted rgba(27,26,22,0.5)", opacity: frame >= inicioTexto + nome.length / 1.15 ? 1 : 0 }}>{cargo}</div>
      <svg viewBox="0 0 400 110" width={400} height={110} style={{ marginTop: 16, marginLeft: 330 }}>
        <path
          d="M10,70 C40,20 60,95 85,55 C100,30 110,80 130,60 C150,40 150,85 175,58 C200,30 215,90 240,55 C260,30 270,75 300,50 C320,35 345,60 390,30"
          fill="none"
          stroke="#1c2b4a"
          strokeWidth={4}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={assina}
        />
      </svg>
    </div>
  );
};

/** 5. Ficha: a mesa da repartição; a ficha é datilografada e, no fim da fala, outra desliza por baixo. */
const CenaFicha: React.FC<CenaProps> = ({ b, nar, inicio }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const tNovo = quadroDaPalavra(nar, "colega", inicio / FPS) - inicio;
  const sai = interpolate(frame, [tNovo, tNovo + 22], [0, 1], { ...clamp, easing: mola });
  const cam = interpolate(frame, [0, dur], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #2a1d12, #120c07 80%)", perspective: 1600 }}>
      {/* veio da madeira */}
      <AbsoluteFill style={{ opacity: 0.35, background: "repeating-linear-gradient(92deg, rgba(0,0,0,0.5) 0 3px, rgba(120,80,40,0.25) 3px 22px, rgba(0,0,0,0.3) 22px 26px)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 40% at 62% 30%, rgba(255,200,120,0.35), rgba(0,0,0,0) 70%)", mixBlendMode: "screen", opacity: 0.7 + 0.15 * Math.sin(frame / 3.1) * Math.sin(frame / 7.3) }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 520, transformStyle: "preserve-3d", transform: `rotateX(${22 - cam * 12}deg) rotateZ(${-5 + cam * 3}deg) scale(${1.12 + cam * 0.14})` }}>
        <div style={{ position: "absolute", top: 520, transform: `translate(${sai * 90}px, ${sai * 330}px) rotate(${sai * 5}deg)` }}>
          <Ficha nome={str(b.nome)} cargo={str(b.cargo)} inicioTexto={tNovo + 10} rotulo="Nº 2" />
        </div>
        <Ficha nome={str(b.nome)} cargo={str(b.cargo)} inicioTexto={8} />
      </AbsoluteFill>
      <Poeira n={30} semente="mesa" forca={0.6} />
      <Clarao forca={0.2} />
    </AbsoluteFill>
  );
};

/** 6. Idêntico: as duas fichas frente a frente; o carimbo bate; os nomes acendem. */
const CenaIdentico: React.FC<CenaProps> = ({ b, nar, inicio }) => {
  const frame = useCurrentFrame();
  const tNome = quadroDaPalavra(nar, "nome", inicio / FPS) - inicio;
  const bate = 5;
  const u = interpolate(frame, [bate - 5, bate], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const destaque = interpolate(frame, [tNome - 4, tNome + 6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #2a1d12, #120c07 80%)", transform: tremida(frame, bate, 22) }}>
      <AbsoluteFill style={{ opacity: 0.35, background: "repeating-linear-gradient(92deg, rgba(0,0,0,0.5) 0 3px, rgba(120,80,40,0.25) 3px 22px, rgba(0,0,0,0.3) 22px 26px)" }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300, gap: 60, transform: `scale(${interpolate(frame, [0, 80], [1.13, 1.2])})` }}>
        <Ficha nome={str(b.nomeFicha, "Iákov Petróvitch Golyádkin")} cargo={str(b.cargoFicha, "Conselheiro titular")} inicioTexto={-200} estilo={{ transform: "rotate(-2deg)" }} destaque={destaque} />
        <Ficha nome={str(b.nomeFicha, "Iákov Petróvitch Golyádkin")} cargo={str(b.cargoFicha, "Conselheiro titular")} inicioTexto={-200} rotulo="Nº 2" estilo={{ transform: "rotate(1.5deg)" }} destaque={destaque} />
      </AbsoluteFill>
      {/* carimbo */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            marginTop: -230,
            padding: "14px 44px",
            border: `9px double ${CARIMBO}`,
            borderRadius: 14,
            color: CARIMBO,
            fontFamily: TITULO,
            fontWeight: 700,
            fontSize: 124,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            opacity: u * 0.92,
            transform: `rotate(-9deg) scale(${interpolate(u, [0, 1], [3.2, 1])})`,
            mixBlendMode: "multiply",
            background: "rgba(156,43,31,0.06)",
            filter: "url(#tinta-carimbo)",
          }}
        >
          {str(b.carimbo, "Idêntico")}
        </div>
        <svg width={0} height={0}>
          <filter id="tinta-carimbo">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={9} result="r" />
            <feComposite in="SourceGraphic" in2="r" operator="in" />
            <feComponentTransfer>
              <feFuncA type="linear" slope={2.4} intercept={-0.25} />
            </feComponentTransfer>
          </filter>
        </svg>
      </AbsoluteFill>
      <Clarao forca={0.2} />
    </AbsoluteFill>
  );
};

/** 7. Linha: silêncio visual. Fileiras de janelas idênticas; uma frase só. */
const CenaLinha: React.FC<CenaProps> = ({ b }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const partes = str(b.texto, b.fala).split("*");
  return (
    <AbsoluteFill style={{ background: "#020806" }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, dur], [1.12, 1.0])})` }}>
        {Array.from({ length: 13 }).map((_, l) =>
          Array.from({ length: 8 }).map((__, c) => {
            const centro = l === 6 && (c === 3 || c === 4);
            return (
              <div
                key={`${l}-${c}`}
                style={{
                  position: "absolute",
                  left: 70 + c * 122,
                  top: 150 + l * 128,
                  width: 54,
                  height: 82,
                  background: centro ? COR.dourado : "#0F2A20",
                  opacity: centro ? interpolate(frame, [6, 18], [0.2, 1], clamp) : 0.9,
                  boxShadow: centro ? "0 0 40px rgba(215,165,91,0.7)" : undefined,
                }}
              />
            );
          }),
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 30% at 50% 36%, rgba(2,8,6,0.96) 45%, rgba(2,8,6,0) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560, padding: "560px 70px 0" }}>
        <div style={{ fontFamily: TITULO, fontWeight: 500, fontSize: 88, lineHeight: 1.1, textAlign: "center", color: COR.papel, opacity: interpolate(frame, [0, 6], [0, 1], clamp) }}>
          {partes.map((t, i) => (i % 2 ? <i key={i} style={{ color: COR.dourado }}>{t}</i> : <span key={i}>{t}</span>))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 8. Autor: o retrato enche a tela; o número conta até a idade. */
const CenaAutor: React.FC<CenaProps> = ({ b, livro }) => {
  const frame = useCurrentFrame();
  const alvo = Number(b.numero);
  const n = Math.round(interpolate(frame, [4, 30], [0, alvo], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo }}>
      <Foto autor={livro.autor} zoom={[1.0, 1.14]} desvio={[1.5, -2]} estilo={{ top: 0, height: 1250 }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,21,15,0) 38%, ${COR.verdeFundo} 64%)` }} />
      <Feixes forca={0.25} angulo={16} x={60} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 950 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
          <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 330, lineHeight: 0.9, color: COR.dourado, fontVariantNumeric: "lining-nums tabular-nums", textShadow: "0 0 60px rgba(215,165,91,0.4)" }}>{n}</span>
          <span style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 92, color: COR.papel, opacity: interpolate(frame, [20, 32], [0, 1], clamp) }}>{str(b.unidade, "anos")}</span>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 60, top: 150, fontFamily: TEXTO, fontStyle: "italic", fontSize: 28, color: COR.douradoClaro, opacity: 0.85, textShadow: "0 2px 10px #000" }}>{str(b.legenda)}</div>
      <Clarao />
    </AbsoluteFill>
  );
};

/** 9. Preso: o mesmo retrato, agora frio; as grades caem uma a uma. */
const CenaPreso: React.FC<CenaProps> = ({ b, livro }) => {
  const frame = useCurrentFrame();
  const barras = 6;
  const ultimo = 4 + (barras - 1) * 3 + 7;
  return (
    <AbsoluteFill style={{ background: "#020806" }}>
      <AbsoluteFill style={{ transform: `${tremida(frame, 11, 9)} ${tremida(frame, ultimo, 16)}` }}>
        <Foto autor={livro.autor} zoom={[1.14, 1.3]} desvio={[-1, -3]} cinza={interpolate(frame, [0, 20], [0, 1], clamp)} estilo={{ filter: `brightness(${interpolate(frame, [0, 30], [1, 0.62], clamp)})` }} />
        {Array.from({ length: barras }).map((_, i) => {
          const t0 = 4 + i * 3;
          const y = interpolate(frame, [t0, t0 + 7], [-1960, 0], { ...clamp, easing: Easing.in(Easing.quad) });
          return (
            <div key={i} style={{ position: "absolute", left: 105 + i * 168, top: y, width: 34, height: 1960, background: "linear-gradient(90deg, #000 0%, #1c2420 45%, #050807 100%)", boxShadow: "22px 0 34px rgba(0,0,0,0.75)" }} />
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 800 }}>
        <TituloFenda texto={str(b.ano)} inicio={ultimo - 6} tamanho={260} cor={COR.papel} passo={2} />
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 64, letterSpacing: "0.5em", marginRight: "-0.5em", textTransform: "uppercase", color: COR.dourado, textShadow: "0 0 30px #000, 0 0 8px #000", opacity: interpolate(frame, [ultimo + 6, ultimo + 16], [0, 1], clamp) }}>{str(b.texto)}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 10. Cidade: os dois mundos na mesma tela; uma lâmina de luz os separa e cada frase entra no seu. */
const CenaCidade: React.FC<CenaProps> = ({ b, nar, inicio }) => {
  const frame = useCurrentFrame();
  const linhas = (b.linhas as string[]) ?? [];
  const t2 = quadroDaPalavra(nar, "solidao", inicio / FPS) - inicio - 12;
  const corte = interpolate(frame, [0, 16], [0, 1], { ...clamp, easing: mola });
  const linha = (texto: string, t0: number, y: number, cor: string) => {
    const u = interpolate(frame, [t0, t0 + 14], [0, 1], { ...clamp, easing: mola });
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 112, color: cor, opacity: u, transform: `translateX(${(1 - u) * (y < 900 ? -120 : 120)}px)`, filter: `blur(${(1 - u) * 10}px)`, textShadow: y < 900 ? "0 2px 20px rgba(255,255,255,0.5)" : "0 4px 30px rgba(0,0,0,0.9)" }}>
        {texto}
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill>
        <Petersburgo paleta="noiteBranca" zoom={[1.1, 1.22]} pan={[40, -100]} tilt={[-430, -470]} acesas={0.08} lampiaoPerto={false} />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `polygon(0 ${1040 + (1 - corte) * 900}px, 100% ${880 + (1 - corte) * 900}px, 100% 100%, 0 100%)` }}>
        <Petersburgo paleta="noite" zoom={[1.1, 1.24]} pan={[-40, 120]} tilt={[-160, -220]} acesas={0.5} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,21,15,0.15), rgba(4,21,15,0.6))" }} />
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={0} y1={1040 + (1 - corte) * 900} x2={1080} y2={880 + (1 - corte) * 900} stroke={COR.douradoClaro} strokeWidth={5} style={{ filter: `drop-shadow(0 0 14px ${COR.dourado})` }} />
      </svg>
      {linhas[0] ? linha(linhas[0], 6, 560, COR.verde) : null}
      {linhas[1] ? linha(linhas[1], Math.max(20, t2), 1120, COR.papel) : null}
    </AbsoluteFill>
  );
};

/** 11. Rosto: a frase e o retrato se refletem na água; o reflexo é o duplo. */
const CenaRosto: React.FC<CenaProps> = ({ b, livro }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const partes = str(b.texto, b.fala).split("*");
  const u = interpolate(frame, [0, 16], [0, 1], { ...clamp, easing: mola });
  const bloco = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: 380, height: 470, position: "relative", border: `2px solid ${COR.dourado}`, boxShadow: "0 0 80px rgba(215,165,91,0.25)" }}>
        <Foto autor={livro.autor} zoom={[1.08, 1.16]} />
      </div>
      <div style={{ marginTop: 34, fontFamily: TITULO, fontWeight: 500, fontSize: 84, lineHeight: 1.08, textAlign: "center", color: COR.papel, width: 900 }}>
        {partes.map((t, i) => (i % 2 ? <i key={i} style={{ color: COR.dourado }}>{t}</i> : <span key={i}>{t}</span>))}
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${COR.verde} 0%, ${COR.verdeFundo} 50%, #010504 100%)` }}>
      <Poeira n={40} semente="rosto" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170, opacity: u, transform: `scale(${interpolate(frame, [0, dur], [1.04, 1.0])})` }}>{bloco}</AbsoluteFill>
      {/* linha d'água */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 985, height: 2, background: `linear-gradient(90deg, rgba(0,0,0,0), ${COR.dourado}, rgba(0,0,0,0))`, opacity: 0.7 }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170, opacity: u * 0.42, transform: `translateY(${985 * 2 - 1920}px) scaleY(-1) scale(${interpolate(frame, [0, dur], [1.04, 1.0])})`, filter: "url(#agua-rosto) blur(1.5px)", maskImage: "linear-gradient(0deg, #000 30%, rgba(0,0,0,0) 85%)" }}>{bloco}</AbsoluteFill>
      <svg width={0} height={0}>
        <filter id="agua-rosto" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.08" numOctaves={2} seed={4} result="r" />
          <feOffset in="r" dx={(frame * 2.4) % 300} result="m" />
          <feDisplacementMap in="SourceGraphic" in2="m" scale={34} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <Clarao forca={0.2} />
    </AbsoluteFill>
  );
};

/** 12. Livro: o objeto entra girando sob os feixes; título e selo da tradução. */
const CenaLivro: React.FC<CenaProps> = ({ p, livro }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 46%, ${COR.verdeMedio}, ${COR.verdeFundo} 70%)` }}>
      <Feixes forca={0.38} angulo={10} x={55} />
      <Poeira n={90} semente="livro" forca={1.2} deriva={frame * 3} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 150 }}>
        <TituloFenda texto={livro.titulo} inicio={2} tamanho={190} passo={1.6} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 440, transform: `scale(${interpolate(frame, [0, dur], [1.0, 1.07])})` }}>
        <Livro3D livro={livro} src={capaLocal(livro)} largura={520} inicio={0} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1300 }}>
        <Rotulo texto={p.selo} inicio={30} tamanho={32} />
      </AbsoluteFill>
      <Clarao forca={0.45} />
    </AbsoluteFill>
  );
};

/** 13. Chamada: o número do livro, grande. */
const CenaChamada: React.FC<CenaProps & { chamada: string; rodape: string }> = ({ livro, chamada, rodape, nar, inicio }) => {
  const frame = useCurrentFrame();
  const tNum = quadroDaPalavra(nar, "numero", inicio / FPS) - inicio;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${COR.verdeMedio}, ${COR.verdeFundo} 75%)` }}>
      <Feixes forca={0.22} angulo={14} x={60} />
      <Poeira n={50} semente="chamada" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
        <Livro3D livro={livro} src={capaLocal(livro)} largura={300} inicio={-40} angulo={28} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 880 }}>
        <Rotulo texto={chamada} inicio={0} tamanho={38} />
        <div style={{ height: 30 }} />
        <div style={{ transform: tremida(frame, tNum + 4, 8) }}>
          <TituloFenda texto={`nº ${livro.numero}`} inicio={Math.max(8, tNum - 4)} tamanho={230} passo={2.2} />
        </div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, color: COR.douradoClaro, opacity: interpolate(frame, [tNum + 22, tNum + 34], [0, 1], clamp) }}>{rodape}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CENAS: Record<string, React.FC<CenaProps>> = {
  gancho: CenaGancho,
  outro: CenaOutro,
  anos: CenaAnos,
  lugar: CenaLugar,
  ficha: CenaFicha,
  identico: CenaIdentico,
  linha: CenaLinha,
  autor: CenaAutor,
  preso: CenaPreso,
  cidade: CenaCidade,
  rosto: CenaRosto,
  livro: CenaLivro,
};

// ---------------------------------------------------------------- composição
export const SeGostouLeia: React.FC<SeGostouLeiaProps> = ({ ponte, chamada = "Leia a amostra grátis", rodape = "no link da bio", trilha = "audio/musica/chopin-noturno-op27-1.mp3" }) => {
  const p = pontePorId(ponte);
  const livro = livroPorNumero(p.para);
  const { nar, cenas, fimDaVoz, total } = planoSeGostou(p);
  const frame = useCurrentFrame();
  const em = (id: string) => cenas.find((c) => c.b.id === id)?.inicio ?? 0;
  return (
    <AbsoluteFill style={{ backgroundColor: COR.verdeFundo, fontVariantNumeric: "lining-nums" }}>
      {cenas.map(({ b, inicio, dur }) => {
        const Cena = CENAS[b.tipo];
        const props = { b, p, livro, nar, inicio };
        return (
          <Sequence key={b.id} from={inicio} durationInFrames={dur} name={b.id}>
            {b.tipo === "chamada" ? <CenaChamada {...props} chamada={chamada} rodape={rodape} /> : Cena ? <Cena {...props} /> : null}
          </Sequence>
        );
      })}
      {/* vinheta de fecho: entra por um círculo que se abre */}
      <Sequence from={fimDaVoz - 8} durationInFrames={VINHETA + 8} name="vinheta">
        <AbsoluteFill style={{ clipPath: `circle(${interpolate(frame - (fimDaVoz - 8), [0, 10], [0, 150], { ...clamp, easing: Easing.inOut(Easing.cubic) })}% at 50% 50%)` }}>
          <Sequence from={8} layout="none">
            <VinhetaCurta />
          </Sequence>
          <Sequence durationInFrames={8} layout="none">
            <AbsoluteFill style={{ background: COR.verde }} />
          </Sequence>
        </AbsoluteFill>
      </Sequence>
      {/* marca d'água do selo e fio de progresso */}
      <div style={{ position: "absolute", left: 60, top: 96, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, opacity: frame < fimDaVoz - 8 ? 0.85 : 0, mixBlendMode: "difference" }}>
        O Escaravelho · nº {livro.numero}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${(frame / total) * 100}%`, background: COR.dourado, opacity: 0.9 }} />
      <Legenda narracao={nar} ate={fimDaVoz} />
      <Pelicula grao={0.1} vinheta={0.5} />
      {/* som */}
      <Trilha arquivo={trilha} falas={[{ inicio: 0, fim: Math.round(nar.duracao * FPS) }]} volume={0.55} sobVoz={0.3} />
      <Som arquivo={nar.arquivo} em={0} />
      {["outro", "lugar", "autor", "livro"].map((id) => (
        <Som key={id} arquivo={SFX.sopro} em={em(id) - 3} volume={0.2} />
      ))}
      <Som arquivo={SFX.pagina} em={em("ficha") + 2} volume={0.4} />
      <Som arquivo={SFX.livro} em={em("identico") + 4} volume={0.9} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Som key={i} arquivo={SFX.trinco} em={em("preso") + 9 + i * 3} volume={0.3} />
      ))}
      <Som arquivo={SFX.livro} em={em("livro") + 30} volume={0.45} />
      <Som arquivo={SFX.sino} em={em("chamada") + 30} volume={0.14} />
    </AbsoluteFill>
  );
};
