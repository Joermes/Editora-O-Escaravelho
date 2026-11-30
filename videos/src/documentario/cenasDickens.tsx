import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Feixes, Poeira } from "../doc/efeitos";
import { Livro3D } from "../doc/Livro3D";
import { SFX } from "../doc/som";
import { COR, TEXTO, TITULO, capaLocal, clamp, type Livro } from "../doc/tema";
import type { PropsCena } from "./Documentario";
import { GravuraViva } from "./gravura";
import { Carimbo, Escrita, Figura, Folha, Multidao, Neve, PAPEL, Palco, Plano, prog, suave, tremida } from "./papel";
import { Som } from "./som";

// Episódio 2: Dickens e o Natal (1843). Livro vitoriano à luz de vela: as
// gravuras de John Leech da 1ª edição ganham planos e câmera; Londres à noite em
// silhueta; papéis, contas e o cartão de Natal de 1843. Alterna noite azul-escura,
// interiores quentes de vela e papel claro.

const W = 1080;
const H = 1920;
const NOITE = { fundo: "#060B12", meio: "#0E1824", longe: "#1A2836", luz: "#F3C77A" } as const;
const SEPIA = "#3B2A17";
const sombraTexto = "0 3px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)";

const S = {
  pena: "audio/sfx/doc/pena.ogg",
  carimbo: "audio/sfx/doc/carimbo.ogg",
  relogio: "audio/sfx/doc/relogio.ogg",
  vento: "audio/sfx/doc/vento-cela.ogg",
  carruagem: "audio/sfx/doc/carruagem.ogg",
  passo: (k: number) => `audio/sfx/passos/footstep_concrete_00${k % 3}.ogg`,
  moeda: "audio/sfx/doc/corrente.ogg",
} as const;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

const Entra: React.FC<{ em: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number }> = ({ em, children, style, dur = 14 }) => {
  const f = useCurrentFrame();
  const u = prog(f, em, em + dur);
  return <div style={{ opacity: u, transform: `translateY(${(1 - u) * 26}px)`, filter: `blur(${(1 - u) * 8}px)`, ...style }}>{children}</div>;
};

const Rotulo: React.FC<{ em: number; texto: string; cor?: string; y?: number }> = ({ em, texto, cor = COR.douradoClaro, y = 300 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 36, letterSpacing: "0.3em", color: cor, textShadow: sombraTexto, textAlign: "center", padding: "0 60px" }}>{texto}</div>
    </Entra>
  </AbsoluteFill>
);

/** Câmera na mão: aproxima devagar com uma deriva orgânica (nunca um plano parado). */
const Mao: React.FC<{ dur: number; children: React.ReactNode; de?: number; ate?: number }> = ({ dur, children, de = 1.0, ate = 1.22 }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur], [de, ate], { ...clamp, easing: suave });
  const x = Math.sin(f / 23) * 18 + Math.sin(f / 9.7) * 5;
  const y = Math.cos(f / 29) * 14 + Math.sin(f / 11.3) * 4;
  const r = Math.sin(f / 37) * 1.2;
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${z})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};

/** Luz de vela: halo quente que respira devagar (sem cintilar por quadro). */
const Vela: React.FC<{ x?: string; y?: string; forca?: number }> = ({ x = "50%", y = "40%", forca = 1 }) => {
  const f = useCurrentFrame();
  const v = 0.85 + 0.1 * Math.sin(f / 9) + 0.05 * Math.sin(f / 4.3);
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 42% at ${x} ${y}, rgba(255,200,120,${0.28 * v * forca}), rgba(20,10,2,${0.55 * forca}) 90%)`, mixBlendMode: "multiply", pointerEvents: "none" }} />;
};

/** Mesa de madeira escura de fundo (interiores). */
const Mesa: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 40%, #5A3B1E, #1C1108 80%)" }}>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.25 }}>
      {Array.from({ length: 26 }, (_, i) => (
        <path key={i} d={`M-50,${i * 80 + 20} C300,${i * 80 + 40 + Math.sin(i) * 20} 700,${i * 80 - 10} 1130,${i * 80 + 25}`} stroke="#0D0804" strokeWidth={2} fill="none" />
      ))}
    </svg>
  </AbsoluteFill>
);

/** Retrato oval de Dickens (Maclise, 1839). */
const RetratoDickens: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ position: "absolute", borderRadius: "50%", overflow: "hidden", border: `8px solid ${COR.dourado}`, boxShadow: "0 0 0 3px #3A2A12, 0 30px 70px rgba(0,0,0,0.6)", ...style }}>
    <Img src={staticFile("historia/dickens-maclise-1839.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "45% 20%", filter: "sepia(0.35) contrast(1.05)" }} />
  </div>
);

const mascara = (nome: string): React.CSSProperties => {
  const url = `url(${staticFile(`ilustracoes/mascaras/${nome}.webp`)})`;
  return { WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "center", maskPosition: "center" };
};

// ---------------------------------------------------------------- Londres à noite (silhueta)
const fileira = (y: number, semente: string, alt: number, passo = 90) => {
  let d = `M-300,${y}`;
  for (let x = -300; x < 1500; x += passo) {
    const h = alt * (0.7 + random(`${semente}${x}`) * 0.6);
    const ch = random(`${semente}c${x}`) > 0.4;
    d += ` L${x},${y - h} L${x + passo * 0.7},${y - h}`;
    if (ch) d += ` L${x + passo * 0.7},${y - h - 26} L${x + passo * 0.82},${y - h - 26} L${x + passo * 0.82},${y - h}`;
    d += ` L${x + passo},${y - h}`;
  }
  return d + ` L1500,2400 L-300,2400 Z`;
};
const Lampiao: React.FC<{ x: number; y: number; h: number; acesa?: number }> = ({ x, y, h, acesa = 1 }) => (
  <g>
    <rect x={x - h * 0.012} y={y - h} width={h * 0.024} height={h} fill="#020407" />
    <path d={`M${x - h * 0.05},${y - h} L${x + h * 0.05},${y - h} L${x + h * 0.035},${y - h * 1.1} L${x - h * 0.035},${y - h * 1.1} Z`} fill="#020407" />
    <circle cx={x} cy={y - h * 1.05} r={h * 0.035} fill={NOITE.luz} opacity={acesa} />
  </g>
);
const Londres: React.FC<{ camera: { x: number; y: number; zoom: number }; andar?: number; figura?: boolean; neblina?: number }> = ({ camera, andar = 0, figura = true, neblina = 1 }) => {
  const f = useCurrentFrame();
  return (
    <Palco camera={camera} fundo={NOITE.fundo}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #03060B 0%, #0B1522 55%, #1B2A3A 100%)` }} />
      <Plano z={4}>
        <Svg>
          {/* a cúpula de São Paulo, ao longe */}
          <path d="M600,1050 L600,980 Q680,860 760,980 L760,1050 Z" fill={NOITE.longe} />
          <rect x={676} y={830} width={8} height={60} fill={NOITE.longe} />
          <path d={fileira(1100, "l1", 90, 70)} fill={NOITE.longe} />
        </Svg>
      </Plano>
      <Plano z={2.2}>
        <Svg>
          <path d={fileira(1250, "l2", 210, 120)} fill={NOITE.meio} />
          {Array.from({ length: 14 }, (_, i) => (random(`j${i}`) > 0.45 ? <rect key={i} x={-200 + i * 110 + random(`jx${i}`) * 40} y={1120 + random(`jy${i}`) * 60} width={18} height={26} fill={NOITE.luz} opacity={0.55} /> : null))}
        </Svg>
      </Plano>
      <Plano z={1.2}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 30% at 50% 72%, rgba(90,110,130,${0.35 * neblina}), rgba(0,0,0,0) 70%)` }} />
      </Plano>
      <Plano z={1} sombra={10}>
        <Svg>
          <path d="M-400,1500 L1500,1500 L1500,2400 L-400,2400 Z" fill="#05080D" />
          {[-200, 260, 720, 1180].map((x, i) => (
            <Lampiao key={i} x={x} y={1500} h={560} />
          ))}
          {figura ? (
            <g transform={`translate(${-andar},${-Math.abs(Math.sin(f / 4)) * 4})`}>
              <Figura x={540} y={1500} h={430} pose="casaco" cor="#020407" semente="dickens" />
            </g>
          ) : null}
        </Svg>
        {[-200, 260, 720, 1180].map((x, i) => (
          <AbsoluteFill key={i} style={{ background: `radial-gradient(circle at ${x}px 910px, rgba(243,199,122,0.4), rgba(0,0,0,0) 260px)`, mixBlendMode: "screen" }} />
        ))}
      </Plano>
      <Plano z={0.7}>
        <Poeira n={60} semente="neblina-londres" cor="#8FA3B5" forca={0.5 * neblina} deriva={f * 3} />
      </Plano>
    </Palco>
  );
};

// ================================================================ 1. Londres, 1843: famoso e endividado
const CenaNoite: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tDiv = q("dívidas");
  const cam = f < tDiv - 4
    ? { x: interpolate(f, [0, tDiv], [40, -20]), y: interpolate(f, [0, tDiv], [60, -40]), zoom: interpolate(f, [0, tDiv], [0.95, 1.2], { ...clamp, easing: suave }) }
    : { x: interpolate(f, [tDiv, dur], [-60, 40]), y: interpolate(f, [tDiv, dur], [380, 330]), zoom: interpolate(f, [tDiv, dur], [1.55, 1.75], { ...clamp, easing: suave }) };
  return (
    <AbsoluteFill>
      <Palco camera={cam} fundo="#120C06">
        <Plano z={1.6}>
          <Mesa />
        </Plano>
        <Plano z={1} sombra={16}>
          <RetratoDickens style={{ left: 250, top: 330, width: 580, height: 740 }} />
        </Plano>
        <Plano z={0.75} sombra={14}>
          {/* contas que caem sobre a mesa */}
          {Array.from({ length: 7 }, (_, i) => {
            const t0 = tDiv - 2 + i * 4;
            const u = prog(f, t0, t0 + 16, Easing.out(Easing.cubic));
            const x = 120 + random(`cx${i}`) * 640;
            const y = 900 + random(`cy${i}`) * 420;
            return (
              <div key={i} style={{ position: "absolute", left: x, top: y - (1 - u) * 900, width: 300, height: 190, transform: `rotate(${(random(`cr${i}`) - 0.5) * 40}deg)`, opacity: u > 0 ? 1 : 0 }}>
                <Folha style={{ inset: 0 }} cor="#EFE4C8">
                  <div style={{ position: "absolute", left: 18, top: 14, fontFamily: TITULO, fontWeight: 700, fontSize: 30, color: PAPEL.tinta }}>CONTA</div>
                  <div style={{ position: "absolute", right: 18, bottom: 14, fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: PAPEL.vermelho }}>a pagar</div>
                </Folha>
              </div>
            );
          })}
        </Plano>
        <Vela x="50%" y="35%" />
      </Palco>
      {f < tDiv + 2 ? <Rotulo em={0} texto="LONDRES · OUTUBRO DE 1843" /> : null}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1110, opacity: f < tDiv + 2 ? 1 : 0 }}>
        <Entra em={q("Charles")}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 84, color: COR.papel, textShadow: sombraTexto }}>Charles Dickens</div>
        </Entra>
      </AbsoluteFill>
      {f >= tDiv + 2 ? (
        <AbsoluteFill style={{ background: "#EFE4C8", transform: `scale(${interpolate(f, [tDiv, dur], [1.05, 1.18])}) rotate(${interpolate(f, [tDiv, dur], [-3, 1])}deg)` }}>
          <Folha style={{ inset: -40 }} cor="#EFE4C8" />
          <div style={{ position: "absolute", left: 120, right: 120, top: 560, fontFamily: TITULO, color: PAPEL.tinta }}>
            <div style={{ fontSize: 44, letterSpacing: "0.3em" }}>CONTA · 1843</div>
            <div style={{ height: 3, background: PAPEL.tinta, margin: "18px 0 30px" }} />
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 54, lineHeight: 1.6 }}>Sr. C. Dickens<br />a pagar</div>
          </div>
          <Carimbo texto="EM ATRASO" em={tDiv + 8} x={560} y={1060} giro={-8} tamanho={90} />
        </AbsoluteFill>
      ) : null}
      {Array.from({ length: 4 }, (_, i) => (
        <Som key={i} arquivo={SFX.pagina} em={tDiv + i * 4} volume={0.5} />
      ))}
      <Som arquivo={S.relogio} em={0} volume={0.3} />
      <Som arquivo={S.carimbo} em={tDiv + 8} volume={0.7} />
    </AbsoluteFill>
  );
};

// ================================================================ 2. caminhada noturna
const CenaCaminhada: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tChora = q("Chora");
  const perto = f >= tChora;
  const cam = !perto
    ? { x: interpolate(f, [0, tChora], [-260, 160]), y: 40, zoom: 1.02 }
    : { x: interpolate(f, [tChora, dur], [-40, 160]), y: interpolate(f, [tChora, dur], [-200, -260]), zoom: interpolate(f, [tChora, dur], [1.6, 2.0], { ...clamp, easing: suave }) };
  const andar = perto ? -60 : interpolate(f, [0, tChora], [-420, 160]);
  return (
    <AbsoluteFill>
      <Londres camera={cam} andar={-andar} neblina={perto ? 2 : 1} />
      {perto ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 40% at 50% 55%, rgba(243,199,122,0.22), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} /> : null}
      {perto ? (
        <AbsoluteFill style={{ background: "#2A1C0E" }}>
          <Folha style={{ left: 110, right: 110, top: 420, height: 720, transform: `rotate(${interpolate(f, [tChora, dur], [-3, 1])}deg) scale(${interpolate(f, [tChora, dur], [1.0, 1.1])})` }} cor="#EFE4C8">
            <div style={{ position: "absolute", inset: "70px 70px", fontFamily: TEXTO, fontStyle: "italic", color: PAPEL.tinta }}>
              <Escrita linhas={["“…como chorava", "e ria, e chorava", "de novo…”"]} inicio={tChora} fim={dur - 6} style={{ fontSize: 86, lineHeight: 1.25 }} />
              <div style={{ marginTop: 40, fontFamily: TITULO, fontStyle: "normal", fontWeight: 600, fontSize: 28, letterSpacing: "0.22em", color: "#7A6440" }}>JOHN FORSTER, AMIGO DE DICKENS</div>
            </div>
          </Folha>
          <Vela x="50%" y="45%" forca={0.6} />
        </AbsoluteFill>
      ) : null}
      {Array.from({ length: 12 }, (_, k) => (k * 11 < dur ? <Som key={k} arquivo={S.passo(k)} em={k * 11} volume={0.3} /> : null))}
      <Som arquivo={S.vento} em={0} volume={0.35} />
    </AbsoluteFill>
  );
};

// ================================================================ 3. o laço: o livro que vai mudar o Natal (e quase não dar dinheiro)
const CenaLaco: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tNada = q("nada");
  const tNatal = q("Natal");
  const perto = f >= tNatal - 2;
  const giro = perto ? interpolate(f, [tNatal, dur], [4, -6]) : interpolate(f, [0, tNatal], [-24, 6]);
  const zoomLivro = perto ? interpolate(f, [tNatal, dur], [1.32, 1.42]) : interpolate(f, [0, tNatal], [0.9, 1.05]);
  return (
    <AbsoluteFill>
      <Mesa />
      <Feixes forca={0.18} angulo={14} x={55} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260, perspective: 1600 }}>
        <div style={{ width: 520, height: 822, transform: `translateY(${perto ? -40 : 0}px) rotateY(${giro}deg) rotateX(6deg) scale(${zoomLivro})`, boxShadow: "30px 40px 80px rgba(0,0,0,0.6)", borderRadius: 6, overflow: "hidden" }}>
          <Img src={staticFile("historia/carol/capa-1843.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "35% 50%" }} />
          <AbsoluteFill style={{ background: `linear-gradient(105deg, rgba(255,240,210,0) ${interpolate(f, [0, dur], [-30, 120])}%, rgba(255,240,210,0.4) ${interpolate(f, [0, dur], [-20, 130])}%, rgba(255,240,210,0) ${interpolate(f, [0, dur], [-10, 140])}%)` }} />
        </div>
      </AbsoluteFill>
      <Vela x="50%" y="38%" forca={0.8} />
      <Poeira n={45} semente="laco" />
      {perto ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 45% 38% at 50% 47%, rgba(0,0,0,0) 40%, rgba(5,2,0,0.82) 100%)" }} /> : null}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 270 }}>
        <Entra em={tNada - 4}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 50, color: COR.douradoClaro, textShadow: sombraTexto, textAlign: "center", background: "rgba(20,10,4,0.72)", padding: "8px 30px 14px", borderRadius: 14 }}>
            e quase não vai ganhar <i>nada</i> com isso
          </div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.livro} em={4} volume={0.5} />
      <Som arquivo={SFX.sino} em={tNada} volume={0.2} />
    </AbsoluteFill>
  );
};

// ================================================================ 4. o Natal em declínio: as festas eram lembrança
const CenaLembranca: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tLem = q("lembrança");
  const some = prog(f, tLem - 10, dur, suave);
  const cam = { x: interpolate(f, [0, dur], [-40, 40]), y: interpolate(f, [0, dur], [30, -20]), zoom: interpolate(f, [0, dur], [1.0, 1.55], { ...clamp, easing: suave }) };
  return (
    <AbsoluteFill style={{ background: "#E9DEC4" }}>
      <AbsoluteFill style={{ filter: `sepia(${0.3 + some * 0.6}) saturate(${1 - some * 0.8}) blur(${some * 3}px)`, opacity: 1 - some * 0.45 }}>
        <GravuraViva id="fezziwig" camera={cam} largura={1000} y0={-80} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 45% at 50% 45%, rgba(0,0,0,0) ${60 - some * 30}%, #E9DEC4 100%)` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
        <Entra em={q("declínio")}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 58, lineHeight: 1.05, color: SEPIA, textAlign: "center", background: "rgba(239,230,210,0.9)", padding: "14px 44px 20px", boxShadow: "0 10px 30px rgba(60,40,15,0.25)" }}>
            o Natal inglês
            <br />
            <i style={{ color: PAPEL.vermelho }}>em declínio</i>
          </div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.soproLongo} em={tLem - 10} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 5. o relatório do Parlamento
const CenaRelatorio: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tCri = q("crianças");
  const sobe = prog(f, tCri - 12, tCri + 14);
  return (
    <AbsoluteFill style={{ background: "#16110A" }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, dur], [1.0, 1.1])})` }}>
        <Folha style={{ left: 110, right: 110, top: interpolate(sobe, [0, 1], [560, 230]), height: 640, transform: "rotate(-1.5deg)" }} cor="#EDE3C9">
          <div style={{ position: "absolute", inset: "60px 60px", textAlign: "center", color: PAPEL.tinta, fontFamily: TITULO }}>
            <div style={{ fontSize: 30, letterSpacing: "0.3em" }}>PARLAMENTO · 1843</div>
            <div style={{ height: 2, background: PAPEL.tinta, margin: "18px 80px 34px" }} />
            <Escrita linhas={["Segundo relatório da", "Comissão sobre o", "Trabalho Infantil"]} inicio={4} fim={Math.max(24, tCri - 6)} style={{ fontSize: 66, lineHeight: 1.2, fontWeight: 600 }} />
          </div>
        </Folha>
        <div style={{ position: "absolute", left: 170, right: 170, top: 820, height: 760, transform: `translateY(${(1 - sobe) * 300}px) rotate(1.5deg)`, opacity: sobe, boxShadow: "0 30px 60px rgba(0,0,0,0.6)", background: "#EFE6D2", padding: 18, boxSizing: "border-box" }}>
          <Img src={staticFile("historia/carol/leech-ignorancia-e-miseria.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "30% 60%", filter: "sepia(0.2)" }} />
        </div>
      </AbsoluteFill>
      <Vela x="50%" y="45%" forca={0.7} />
      <Som arquivo={SFX.pagina} em={2} volume={0.5} />
      <Som arquivo={SFX.pagina} em={tCri - 10} volume={0.4} />
    </AbsoluteFill>
  );
};

// ================================================================ 6. panfleto → história: a marreta
const CenaMarreta: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tHist = q("história");
  const tMar = q("marreta");
  const risca = prog(f, tHist - 8, tHist + 4);
  const golpe = prog(f, tMar - 10, tMar, Easing.in(Easing.cubic));
  const tr = tremida(f, tMar, 22);
  return (
    <Mao dur={dur}>
    <AbsoluteFill style={{ background: "#EDE3C9", transform: `translate(${tr.x}px,${tr.y}px)` }}>
      <Folha style={{ inset: -40 }} cor="#EDE3C9" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560 }}>
        <div style={{ position: "relative", fontFamily: TITULO, fontWeight: 700, fontSize: 120, letterSpacing: "0.08em", color: PAPEL.tinta, opacity: prog(f, 0, 10) }}>
          PANFLETO
          <div style={{ position: "absolute", left: -20, top: "52%", height: 12, width: `${risca * 110}%`, background: PAPEL.vermelho, transform: "rotate(-4deg)" }} />
        </div>
        <Entra em={tHist}>
          <div style={{ marginTop: 50, fontFamily: TITULO, fontWeight: 600, fontStyle: "italic", fontSize: 130, color: PAPEL.vermelho }}>uma história</div>
        </Entra>
        <div style={{ marginTop: 40, fontFamily: TITULO, fontWeight: 700, fontSize: 200, color: PAPEL.tinta, opacity: prog(f, tMar, tMar + 6), transform: `scale(${1.6 - 0.6 * prog(f, tMar, tMar + 8)})` }}>×20</div>
      </AbsoluteFill>
      {/* a marreta desce */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540,${interpolate(golpe, [0, 1], [-200, 1020])}) rotate(${interpolate(golpe, [0, 1], [-50, 0])})`} opacity={f > tMar + 3 ? 0 : 1}>
          <rect x={-14} y={-420} width={28} height={420} rx={10} fill="#4A3218" />
          <rect x={-90} y={-470} width={180} height={90} rx={10} fill="#2B2B2B" />
        </g>
      </svg>
      <AbsoluteFill style={{ background: "#FFF6E0", opacity: interpolate(f, [tMar, tMar + 8], [0.75, 0], clamp), pointerEvents: "none" }} />
      <Som arquivo={S.pena} em={tHist - 8} volume={0.4} />
      <Som arquivo={S.carimbo} em={tMar} volume={1} />
      <Som arquivo={SFX.sino} em={tMar} volume={0.25} />
    </AbsoluteFill>
    </Mao>
  );
};

// ================================================================ 7. seis semanas
const CenaSemanas: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tConto = q("Conto");
  const sem = Math.min(6, Math.floor(interpolate(f, [2, tConto - 6], [1, 6.99], clamp)));
  const rosto = prog(f, tConto - 6, tConto + 10);
  return (
    <Mao dur={dur}>
    <AbsoluteFill>
      <Mesa />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 480, opacity: 1 - rosto }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 300, lineHeight: 1, color: COR.dourado, textShadow: sombraTexto }}>{sem}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 60, color: COR.papel, textShadow: sombraTexto }}>{sem === 1 ? "semana" : "semanas"}</div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 160, top: 360, width: 760, height: 760, opacity: rosto, transform: `scale(${0.9 + 0.1 * rosto}) rotate(${(1 - rosto) * -4}deg)`, boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
        <Img src={staticFile("historia/carol/folha-de-rosto-1843.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <Vela x="50%" y="40%" forca={0.6} />
      <Poeira n={60} semente="semanas" forca={0.8} />
      <Som arquivo={S.pena} em={0} volume={0.45} />
      <Som arquivo={SFX.livro} em={tConto - 4} volume={0.5} />
    </AbsoluteFill>
    </Mao>
  );
};

// ================================================================ 8. a aposta: edição paga pelo autor, quatro gravuras
const PRANCHAS = ["fezziwig", "marley", "natal-presente", "ultimo-espirito"];
const CenaAposta: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tGrav = q("quatro");
  return (
    <Mao dur={dur}>
    <AbsoluteFill>
      <Mesa />
      <Folha style={{ left: 120, right: 120, top: 260, height: 420, transform: "rotate(-2deg)" }} cor="#EFE4C8">
        <div style={{ position: "absolute", inset: "50px 60px", fontFamily: TEXTO, fontStyle: "italic", color: PAPEL.tinta }}>
          <Escrita linhas={["Impressão, papel, gravuras:", "pagos pelo autor."]} inicio={4} fim={Math.max(30, tGrav - 10)} style={{ fontSize: 60, lineHeight: 1.4 }} />
        </div>
        <Carimbo texto="C. DICKENS" em={Math.max(30, tGrav - 10)} x={560} y={330} giro={-6} tamanho={54} />
      </Folha>
      {PRANCHAS.map((p, i) => {
        const u = prog(f, tGrav + i * 5, tGrav + 18 + i * 5, Easing.out(Easing.back(1.2)));
        const ang = (i - 1.5) * 9;
        return (
          <div key={p} style={{ position: "absolute", left: 340, top: 820, width: 400, height: 570, transform: `translateX(${(i - 1.5) * 150 * u}px) rotate(${ang * u}deg) translateY(${(1 - u) * 500}px)`, transformOrigin: "50% 120%", boxShadow: "0 20px 40px rgba(0,0,0,0.55)", background: "#EFE6D2", padding: 10, boxSizing: "border-box", opacity: u > 0 ? 1 : 0 }}>
            <Img src={staticFile(`historia/carol/leech-${p}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        );
      })}
      <Vela x="50%" y="45%" forca={0.6} />
      <Som arquivo={S.pena} em={4} volume={0.35} />
      {PRANCHAS.map((p, i) => (
        <Som key={p} arquivo={SFX.pagina} em={tGrav + i * 5} volume={0.35} />
      ))}
    </AbsoluteFill>
    </Mao>
  );
};

// ================================================================ 9. lançamento: seis mil, esgotado
const CenaLancamento: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tSeis = q("Seis");
  const tEsg = q("Esgotaram");
  const n = Math.round(interpolate(f, [tSeis - 4, tSeis + 20], [0, 6000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <Mao dur={dur}>
    <AbsoluteFill style={{ background: "#E9DEC4" }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, dur], [1.0, 1.08])})` }}>
        <Folha style={{ inset: -40 }} cor="#E9DEC4" />
        {/* pilha de exemplares vermelhos que cresce */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 18 }, (_, i) => {
            const u = prog(f, tSeis - 4 + i * 1.5, tSeis + 4 + i * 1.5);
            return <rect key={i} x={300 + (i % 2) * 8} y={1300 - i * 34 - (1 - u) * 300} width={480} height={30} rx={3} fill={i % 2 ? "#8E2B1E" : "#A23424"} stroke="#5C1E14" strokeWidth={2} opacity={u} />;
          })}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 360 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.3em", color: SEPIA, opacity: prog(f, 0, 10) }}>19 DE DEZEMBRO DE 1843</div>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 210, lineHeight: 1.05, color: PAPEL.tinta, fontVariantNumeric: "lining-nums tabular-nums", opacity: prog(f, tSeis - 4, tSeis + 4) }}>{n.toLocaleString("pt-BR")}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, color: SEPIA, opacity: prog(f, tSeis + 8, tSeis + 18) }}>exemplares</div>
      </AbsoluteFill>
      <Carimbo texto="ESGOTADO" em={tEsg + 4} x={540} y={1060} giro={-8} tamanho={110} />
      <Som arquivo={S.carimbo} em={tEsg + 4} volume={0.9} />
      <Som arquivo={SFX.livro} em={tSeis} volume={0.4} />
    </AbsoluteFill>
    </Mao>
  );
};

// ================================================================ 10. Scrooge e o fantasma de Marley
const CenaMarley: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tFant = q("fantasma");
  const cam = f < tFant
    ? { x: interpolate(f, [0, tFant], [-170, -130]), y: interpolate(f, [0, tFant], [-40, -20]), zoom: interpolate(f, [0, tFant], [1.9, 1.75]) }
    : { x: interpolate(f, [tFant, dur], [60, 30]), y: interpolate(f, [tFant, dur], [20, 0]), zoom: interpolate(f, [tFant, dur], [1.15, 1.3], { ...clamp, easing: suave }) };
  return (
    <AbsoluteFill style={{ background: "#120C06" }}>
      <GravuraViva id="marley" camera={cam} largura={1000} y0={-80} brilho={0.95} />
      <Vela x="56%" y="40%" forca={0.7} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={q("Scrooge")}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 80, color: COR.papel, textShadow: sombraTexto }}>Scrooge</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo="audio/sfx/doc/corrente.ogg" em={tFant} volume={0.6} />
      <Som arquivo="audio/sfx/doc/corrente.ogg" em={tFant + 10} volume={0.4} />
      <Som arquivo={SFX.soproLongo} em={tFant - 4} volume={0.2} />
    </AbsoluteFill>
  );
};

// ================================================================ 11. os três espíritos: o passado, o presente, o que virá
const CenaEspiritos: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tPer = q("perdeu");
  const tDes = q("despreza");
  const tEsp = q("espera");
  const parte = f < tPer - 6 ? 0 : f < tDes - 4 ? 1 : f < tEsp - 4 ? 2 : 3;
  const ini = [0, tPer - 6, tDes - 4, tEsp - 4][parte];
  const fim = [tPer - 6, tDes - 4, tEsp - 4, dur][parte];
  const l = f - ini;
  const L = Math.max(1, fim - ini);
  const rotulos = ["TRÊS ESPÍRITOS", "O NATAL PASSADO", "O NATAL PRESENTE", "O NATAL QUE VIRÁ"];
  return (
    <AbsoluteFill style={{ background: "#120C06" }}>
      {parte === 0 ? (
        <AbsoluteFill style={{ background: "#E9DEC4", alignItems: "center", justifyContent: "center", paddingBottom: 200 }}>
          <div style={{ width: 600, height: 740, transform: `scale(${interpolate(l, [0, L], [1.0, 1.12])})`, boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }}>
            <Img src={staticFile("historia/carol/leech-primeiro-espirito.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </AbsoluteFill>
      ) : null}
      {parte === 1 ? <GravuraViva id="fezziwig" camera={{ x: interpolate(l, [0, L], [-60, 40]), y: 0, zoom: interpolate(l, [0, L], [1.2, 1.35]) }} largura={1000} y0={-80} /> : null}
      {parte === 2 ? <GravuraViva id="natal-presente" camera={{ x: interpolate(l, [0, L], [40, -40]), y: interpolate(l, [0, L], [60, 0]), zoom: interpolate(l, [0, L], [1.25, 1.4]) }} largura={1000} y0={-80} /> : null}
      {parte === 3 ? <GravuraViva id="ultimo-espirito" camera={{ x: interpolate(l, [0, L], [-20, 30]), y: interpolate(l, [0, L], [0, 80]), zoom: interpolate(l, [0, L], [1.15, 1.45], { ...clamp, easing: suave }) }} largura={1000} y0={-80} brilho={0.9} /> : null}
      {parte > 0 ? <Vela x="50%" y="40%" forca={0.5} /> : null}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <div key={parte} style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 38, letterSpacing: "0.3em", color: parte === 0 ? SEPIA : COR.douradoClaro, background: parte === 0 ? undefined : "rgba(18,12,6,0.78)", padding: "10px 30px 12px", opacity: prog(l, 2, 12) }}>
          {rotulos[parte]}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#FFF3DA", opacity: parte > 0 ? interpolate(l, [0, 5], [0.3, 0], clamp) : 0, mixBlendMode: "screen" }} />
      <Som arquivo={SFX.sopro} em={tPer - 9} volume={0.25} />
      <Som arquivo={SFX.sopro} em={tDes - 7} volume={0.25} />
      <Som arquivo={SFX.sopro} em={tEsp - 7} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 12. o primeiro cartão de Natal (dezembro de 1843)
const CenaCartao: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tMil = q("mil");
  const tPrim = q("primeiro");
  const abre = prog(f, 2, 26, Easing.out(Easing.cubic));
  const pilha = prog(f, tMil - 4, tMil + 20);
  const perto = f >= tPrim - 2;
  return (
    <AbsoluteFill style={{ background: "#1B2A22", transform: perto ? `scale(${interpolate(f, [tPrim, dur], [1.12, 1.18])}) translateY(${interpolate(f, [tPrim, dur], [60, 50])}px)` : `scale(${interpolate(f, [0, tPrim], [0.95, 1.08])})`, transformOrigin: "50% 30%" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 40%, #2E4A3C, #0E1712 80%)" }} />
      {/* pilha de cartões ao fundo */}
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: 200 + random(`k${i}`) * 500, top: 1110 + random(`ky${i}`) * 140, width: 180, height: 122, background: "#F2E9D3", transform: `rotate(${(random(`kr${i}`) - 0.5) * 50}deg) translateY(${(1 - prog(pilha, i / 14, i / 14 + 0.3)) * 700}px)`, boxShadow: "0 8px 20px rgba(0,0,0,0.5)", border: `3px solid ${COR.dourado}` }} />
      ))}
      <div style={{ position: "absolute", left: 140, right: 140, top: 300, height: 600, transform: `perspective(1600px) rotateX(${(1 - abre) * 70}deg) scale(${interpolate(f, [0, dur], [0.96, 1.06])})`, transformOrigin: "50% 100%", boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
        <Folha style={{ inset: 0 }} cor="#F4ECD8">
          <div style={{ position: "absolute", inset: 22, border: `4px double ${COR.dourado}` }} />
          {/* ramos de azevinho desenhados nos cantos */}
          <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }} viewBox="0 0 800 600">
            {[[70, 70, 1], [730, 70, -1], [70, 530, 1], [730, 530, -1]].map(([x, y, s], k) => (
              <g key={k} transform={`translate(${x},${y}) scale(${s},1)`}>
                <path d="M0,0 C20,-14 44,-10 56,4 C40,0 30,8 26,20 C18,10 8,8 0,0 Z" fill="#2E5A3A" />
                <path d="M0,0 C14,20 12,44 -2,56 C2,40 -6,30 -18,26 C-8,18 -8,8 0,0 Z" fill="#3B6E48" />
                <circle cx={6} cy={6} r={7} fill="#A62A1F" />
                <circle cx={16} cy={2} r={6} fill="#B83224" />
              </g>
            ))}
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: TITULO, color: PAPEL.tinta }}>
            <div style={{ fontSize: 36, letterSpacing: "0.3em" }}>LONDRES · 1843</div>
            <div style={{ fontStyle: "italic", fontWeight: 600, fontSize: 72, lineHeight: 1.1, marginTop: 20, color: PAPEL.vermelho }}>Um Feliz Natal<br />e um Feliz Ano-Novo</div>
          </div>
        </Folha>
      </div>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 950 }}>
        <Entra em={tMil}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 64, color: COR.papel, textShadow: sombraTexto }}>1.000 cartões</div>
        </Entra>
        <Entra em={tPrim}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 28, letterSpacing: "0.16em", color: COR.dourado, textShadow: sombraTexto, marginTop: 12 }}>O PRIMEIRO CARTÃO DE NATAL À VENDA</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo="audio/sfx/papel/bookOpen.ogg" em={2} volume={0.5} />
      {Array.from({ length: 5 }, (_, i) => (
        <Som key={i} arquivo={SFX.pagina} em={tMil - 2 + i * 4} volume={0.25} />
      ))}
    </AbsoluteFill>
  );
};

// ================================================================ 13. as contas: esperava mil, ganhou 230
const CenaContas: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tMil = q("mil");
  const tGan = q("Ganhou");
  const risca = prog(f, tGan - 6, tGan + 4);
  const n = Math.round(interpolate(f, [tGan, tGan + 22], [0, 230], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <AbsoluteFill>
      <Mesa />
      <Folha style={{ left: 110, right: 110, top: 380, bottom: 520, transform: `rotate(${f < tGan - 2 ? -1 : 0.6}deg) scale(${interpolate(f, [0, dur], [0.94, 1.04])})`, transformOrigin: "50% 50%" }} cor="#EFE4C8">
        {/* linhas de livro-caixa */}
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 16 }, (_, i) => (
            <line key={i} x1="0" y1={100 + i * 62} x2="100%" y2={100 + i * 62} stroke="#B9A983" strokeWidth={1.5} opacity={0.6} />
          ))}
          <line x1="72%" y1="0" x2="72%" y2="100%" stroke="#A23424" strokeWidth={2} opacity={0.5} />
        </svg>
        <div style={{ position: "absolute", left: 60, right: 60, top: 70, fontFamily: TITULO, fontWeight: 700, fontSize: 40, letterSpacing: "0.3em", color: PAPEL.tinta }}>UM CONTO DE NATAL · CONTAS</div>
        <div style={{ position: "absolute", left: 60, right: 60, top: 260, fontFamily: TEXTO, fontStyle: "italic", fontSize: 58, color: PAPEL.tinta, opacity: prog(f, tMil - 6, tMil + 6) }}>
          esperado
          <span style={{ position: "absolute", right: 0, fontFamily: TITULO, fontStyle: "normal", fontWeight: 600 }}>
            £1.000
            <span style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 8, background: PAPEL.vermelho, transform: `scaleX(${risca}) rotate(-5deg)`, transformOrigin: "0 50%" }} />
          </span>
        </div>
        <div style={{ position: "absolute", left: 60, right: 60, top: 460, fontFamily: TEXTO, fontStyle: "italic", fontSize: 58, color: PAPEL.tinta, opacity: prog(f, tGan - 2, tGan + 8) }}>
          lucro
          <span style={{ position: "absolute", right: 0, fontFamily: TITULO, fontStyle: "normal", fontWeight: 700, fontSize: 110, top: -30, color: PAPEL.vermelho }}>£{n}</span>
        </div>
        <div style={{ position: "absolute", left: 60, right: 60, bottom: 50, fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: "#7A6440", opacity: prog(f, tGan + 20, tGan + 32) }}>carta de Dickens a John Forster, fevereiro de 1844</div>
      </Folha>
      <Vela x="50%" y="40%" forca={0.6} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 30% at 70% 45%, rgba(190,40,25,0.35), rgba(0,0,0,0) 70%)", opacity: interpolate(f, [tGan, tGan + 6, tGan + 30], [0, 1, 0.4], clamp), mixBlendMode: "screen" }} />
      <Som arquivo={S.pena} em={tGan - 6} volume={0.4} />
      <Som arquivo={SFX.sino} em={tGan} volume={0.2} />
    </AbsoluteFill>
  );
};

// ================================================================ 14. os piratas: o processo pago do bolso
const CenaPiratas: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tPir = q("piratas");
  const tPro = q("processo");
  return (
    <Mao dur={dur} ate={1.1}>
    <AbsoluteFill style={{ background: "#0E0A06" }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, dur], [1.02, 1.12])})` }}>
        {/* a cópia pirata: o mesmo livro, vagabundo, empilhado */}
        {Array.from({ length: 9 }, (_, i) => {
          const u = prog(f, tPir - 8 + i * 2, tPir + 6 + i * 2);
          return (
            <div key={i} style={{ position: "absolute", left: 120 + (i % 3) * 280, top: 880 + Math.floor(i / 3) * 170 - (1 - u) * 200, width: 250, height: 160, background: "#C9BFA4", transform: `rotate(${(random(`p${i}`) - 0.5) * 30}deg)`, opacity: u, boxShadow: "0 10px 20px rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 26, color: "#4A4030", textAlign: "center" }}>
              CÓPIA
              <br />
              NÃO AUTORIZADA
            </div>
          );
        })}
        <Folha style={{ left: 150, right: 150, top: 380, height: 440, transform: "rotate(1.5deg)" }} cor="#EDE3C9">
          <div style={{ position: "absolute", inset: "50px 50px", textAlign: "center", fontFamily: TITULO, color: PAPEL.tinta }}>
            <div style={{ fontSize: 34, letterSpacing: "0.3em" }}>LONDRES · 1844</div>
            <div style={{ fontSize: 96, fontWeight: 700, marginTop: 30 }}>PROCESSO</div>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 44, marginTop: 10 }}>Dickens contra os piratas</div>
          </div>
          <Carimbo texto="CUSTAS DO AUTOR" em={tPro + 14} x={390} y={370} giro={-6} tamanho={46} />
        </Folha>
      </AbsoluteFill>
      <Vela x="50%" y="30%" forca={0.6} />
      <Som arquivo={S.carimbo} em={tPro + 14} volume={0.8} />
      {Array.from({ length: 4 }, (_, i) => (
        <Som key={i} arquivo={SFX.livro} em={tPir - 6 + i * 4} volume={0.25} />
      ))}
    </AbsoluteFill>
    </Mao>
  );
};

// ================================================================ 15. as leituras públicas até 1870
const CenaLeituras: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tLeu = q("Leu");
  const tMorte = q("morte");
  const cam = f >= tMorte - 4
    ? { x: 0, y: -200, zoom: interpolate(f, [tMorte, dur], [2.0, 2.2]) }
    : f < tLeu
    ? { x: 0, y: interpolate(f, [0, tLeu], [-120, -80]), zoom: interpolate(f, [0, tLeu], [1.5, 1.4]) }
    : { x: interpolate(f, [tLeu, dur], [-30, 30]), y: -40, zoom: interpolate(f, [tLeu, dur], [1.35, 1.5], { ...clamp, easing: suave }) };
  if (f < tLeu - 2) {
    return (
      <AbsoluteFill style={{ background: "#1C1108" }}>
        <div style={{ position: "absolute", left: 170, top: 300, width: 740, height: 1060, transform: `rotate(${interpolate(f, [0, tLeu], [-4, 1.5])}deg) scale(${interpolate(f, [0, tLeu], [1.0, 1.1])})`, boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }}>
          <Folha style={{ inset: 0 }} cor="#EFE4C8">
            <div style={{ position: "absolute", inset: 30, border: `4px double ${PAPEL.tinta}` }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: PAPEL.tinta, fontFamily: TITULO }}>
              <div style={{ fontSize: 40, letterSpacing: "0.3em" }}>LEITURA PÚBLICA</div>
              <div style={{ width: 300, height: 3, background: PAPEL.tinta, margin: "26px 0" }} />
              <div style={{ fontSize: 50, fontStyle: "italic" }}>o sr. Charles Dickens lê</div>
              <div style={{ fontSize: 104, fontWeight: 700, lineHeight: 1.0, margin: "18px 0", color: PAPEL.vermelho }}>Um Conto<br />de Natal</div>
              <div style={{ width: 300, height: 3, background: PAPEL.tinta, margin: "26px 0" }} />
              <div style={{ fontSize: 34, letterSpacing: "0.2em" }}>ENTRADA PAGA</div>
            </div>
          </Folha>
        </div>
        <Vela x="50%" y="40%" forca={0.6} />
        <Poeira n={40} semente="leituras-capa" />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Palco camera={cam} fundo="#120A05">
        <Plano z={2}>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 45%, #6B3E1A, #140B05 75%)" }} />
          {/* cortina de fundo do salão */}
          <Svg>
            {Array.from({ length: 14 }, (_, i) => (
              <path key={i} d={`M${i * 85 - 40},300 C${i * 85},800 ${i * 85 - 20},1200 ${i * 85 - 10},1500`} stroke="#3A1A0C" strokeWidth={10} fill="none" opacity={0.6} />
            ))}
          </Svg>
        </Plano>
        <Plano z={1.2} sombra={10}>
          <Svg>
            {/* a mesa de leitura (veludo) e o leitor */}
            <rect x={430} y={1080} width={220} height={240} fill="#5C1E14" />
            <rect x={410} y={1060} width={260} height={30} fill="#3A120C" />
            <Figura x={540} y={1090} h={360} pose="casaco" cor="#0A0603" semente="leitor" balanco={0.8} />
            <rect x={500} y={1040} width={80} height={14} fill="#EFE6D2" />
          </Svg>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 260px 420px at ${540 + Math.sin(f / 18) * 60}px 900px, rgba(255,214,150,0.4), rgba(0,0,0,0) 100%)`, mixBlendMode: "screen" }} />
        </Plano>
        <Plano z={0.8} sombra={12}>
          <Multidao y={1640} escala={1.8} cor="#080503" semente="plateia" />
          <Multidao y={1820} escala={2.6} cor="#030201" semente="plateia2" />
        </Plano>
        <Poeira n={50} semente="salao" forca={0.7} />
      </Palco>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={tLeu}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.3em", color: COR.douradoClaro, textShadow: sombraTexto }}>LEITURAS PÚBLICAS</div>
        </Entra>
        <Entra em={q("morte") - 4}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 120, color: COR.dourado, textShadow: sombraTexto, lineHeight: 1.1 }}>até 1870</div>
        </Entra>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ================================================================ 16. Stifter: dois anos depois, outra véspera de Natal
const CenaStifter: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tVes = q("véspera");
  const linha = prog(f, 6, 40, Easing.inOut(Easing.cubic));
  const direita = prog(f, 30, 50);
  if (f >= tVes - 4) {
    const l = f - (tVes - 4);
    const revela = interpolate(l, [0, 24], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
    return (
      <AbsoluteFill style={{ background: "#0B1822" }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 42%, #1E3546, #0A141C 80%)" }} />
        <Img src={staticFile("ilustracoes/mascaras/Bergkristall_B01_montanha.webp")} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
        <div style={{ position: "absolute", left: -160, right: -160, top: 300, height: 1150, background: "#DCE8EE", ...mascara("Bergkristall_B01_montanha"), clipPath: `inset(${100 - revela}% 0 0 0)`, transform: `scale(${interpolate(l, [0, dur - tVes + 4], [1.05, 1.18])})`, filter: "drop-shadow(0 0 18px rgba(220,232,238,0.25))" }} />
        <Neve n={150} semente="stifter-montanha" vento={1.1} />
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 280 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.24em", color: COR.papel, textShadow: sombraTexto, opacity: prog(l, 4, 16) }}>VÉSPERA DE NATAL, NOS ALPES</div>
        </AbsoluteFill>
        <Som arquivo={S.vento} em={tVes - 4} volume={0.4} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#E9DEC4" }}>
      <Folha style={{ inset: -40 }} cor="#E9DEC4" />
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, tVes], [1.0, 1.08])})` }}>
        {/* à esquerda, Londres 1843 (Leech); à direita, 1845 (a montanha da nossa edição); entre eles, a linha do tempo */}
        <div style={{ position: "absolute", left: 70, top: 640, width: 400, height: 560, background: "#EFE6D2", padding: 12, boxSizing: "border-box", boxShadow: "0 20px 40px rgba(60,40,15,0.35)", transform: "rotate(-3deg)" }}>
          <Img src={staticFile("historia/carol/leech-scrooge-e-bob.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ position: "absolute", left: 610, top: 640, width: 400, height: 560, background: "#EEF2F3", boxShadow: "0 20px 40px rgba(60,40,15,0.35)", transform: `rotate(3deg) translateY(${(1 - direita) * 60}px)`, opacity: direita, overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 10, background: "#1E3546", ...mascara("Bergkristall_B01_montanha") }} />
        </div>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <line x1={270} y1={1290} x2={270 + 540 * linha} y2={1290} stroke={PAPEL.vermelho} strokeWidth={6} strokeLinecap="round" />
          <circle cx={270} cy={1290} r={14} fill={PAPEL.tinta} />
          <circle cx={810} cy={1290} r={14} fill={PAPEL.vermelho} opacity={direita} />
        </svg>
        <div style={{ position: "absolute", left: 120, width: 300, top: 1320, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 52, color: PAPEL.tinta }}>1843</div>
        <div style={{ position: "absolute", left: 660, width: 300, top: 1320, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 52, color: PAPEL.vermelho, opacity: direita }}>1845</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={q("Adalbert")}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 92, color: PAPEL.tinta }}>Adalbert Stifter</div>
        </Entra>
        <Entra em={q("Adalbert") + 10}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 44, color: "#4A4030" }}>do outro lado da Europa</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.pagina} em={30} volume={0.4} />
    </AbsoluteFill>
  );
};

// ================================================================ 17. o livro (Bergkristall, nº 06)
const CenaLivroB: React.FC<PropsCena> = ({ livro, q }) => {
  const f = useCurrentFrame();
  if (!livro) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at ${50 + Math.sin(f / 40) * 8}% 38%, #1E3546, #0A141C 72%)` }}>
      <Feixes forca={0.22} angulo={14} x={55} cor="#DCE8EE" />
      <Neve n={90} semente="livro-berg" vento={0.5} forca={0.7} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Livro3D livro={livro as Livro} src={capaLocal(livro as Livro)} largura={520} inicio={q("Bergkristall") - 10} angulo={32} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1250 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, opacity: prog(f, q("Escaravelho"), q("Escaravelho") + 14) }}>Tradução direta do alemão</div>
      </AbsoluteFill>
      <Som arquivo={SFX.sino} em={0} volume={0.22} />
      <Som arquivo={SFX.livro} em={q("Bergkristall")} volume={0.5} />
    </AbsoluteFill>
  );
};

// ================================================================ 18. a premissa: duas crianças na neve
const CenaPremissa: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tNeve = q("neve");
  const segunda = f >= tNeve - 4;
  const nome = segunda ? "Bergkristall_B06_irmaos_neve" : "Bergkristall_B03_irmaos_caminho";
  const l = segunda ? f - (tNeve - 4) : f;
  const revela = interpolate(l, [0, 22], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "#0B1822" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 40%, #1E3546, #0A141C 80%)" }} />
      <Img src={staticFile("ilustracoes/mascaras/Bergkristall_B03_irmaos_caminho.webp")} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
      <Img src={staticFile("ilustracoes/mascaras/Bergkristall_B06_irmaos_neve.webp")} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
      <div style={{ position: "absolute", left: segunda ? -60 : 80, right: segunda ? -60 : 80, top: segunda ? 260 : 330, height: segunda ? 1100 : 900, background: COR.douradoClaro, ...mascara(nome), clipPath: `inset(${100 - revela}% 0 0 0)`, transform: `scale(${interpolate(l, [0, dur], [1.0, 1.1])})`, filter: "drop-shadow(0 0 16px rgba(241,215,166,0.3))" }} />
      <Neve n={150} semente="premissa" vento={1.2} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
        <Entra em={2}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: COR.douradoClaro, textShadow: sombraTexto }}>SEM FANTASMAS</div>
        </Entra>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 300, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 28, color: "#9FB3BF" }}>gravura da nossa edição de Bergkristall</div>
      <Som arquivo={S.vento} em={0} volume={0.45} />
      <Som arquivo="audio/sfx/passos/footstep_snow_000.ogg" em={8} volume={0.4} />
      <Som arquivo="audio/sfx/passos/footstep_snow_001.ogg" em={20} volume={0.4} />
    </AbsoluteFill>
  );
};

// ================================================================ 19. chamada
const CenaChamadaB: React.FC<PropsCena> = ({ b, livro }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 38%, #1E3546, #0A141C 72%)" }}>
      <Feixes forca={0.2} angulo={14} x={55} cor="#DCE8EE" />
      <Neve n={80} semente="chamada-berg" vento={0.5} forca={0.6} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560, transform: `scale(${1 + f * 0.0008}) translateY(${-f * 0.3}px)` }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.papel }}>Comente</div>
        <div style={{ marginTop: 26, padding: "16px 56px 22px", border: `4px solid ${COR.dourado}`, boxShadow: `0 0 ${30 + 20 * Math.sin(f / 8)}px rgba(215,165,91,0.35)`, fontFamily: TITULO, fontWeight: 700, fontSize: 130, letterSpacing: "0.08em", color: COR.dourado, transform: `scale(${interpolate(f, [2, 14], [1.3, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })})`, opacity: interpolate(f, [2, 8], [0, 1], clamp) }}>{String(b.palavra ?? "")}</div>
        <div style={{ fontFamily: TEXTO, fontSize: 44, color: "#DDD3BC", marginTop: 34 }}>e receba o link da amostra grátis no direct</div>
        {livro ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 36, letterSpacing: "0.2em", textTransform: "uppercase", color: COR.dourado, marginTop: 50 }}>ou nº {livro.numero} no link da bio</div> : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #FFE9C4, rgba(215,165,91,0.4) 50%, rgba(0,0,0,0) 85%)", opacity: interpolate(f, [0, 12], [0.8, 0], clamp), mixBlendMode: "screen" }} />
      <Som arquivo={SFX.sino} em={0} volume={0.2} />
    </AbsoluteFill>
  );
};

export const CENAS_DICKENS_LISTA = {
  noite: CenaNoite,
  caminhada: CenaCaminhada,
  laco: CenaLaco,
  lembranca: CenaLembranca,
  relatorio: CenaRelatorio,
  marreta: CenaMarreta,
  semanas: CenaSemanas,
  aposta: CenaAposta,
  lancamento: CenaLancamento,
  marley: CenaMarley,
  espiritos: CenaEspiritos,
  cartao: CenaCartao,
  contas: CenaContas,
  piratas: CenaPiratas,
  leituras: CenaLeituras,
  stifter: CenaStifter,
  livro: CenaLivroB,
  premissa: CenaPremissa,
  chamada: CenaChamadaB,
};
