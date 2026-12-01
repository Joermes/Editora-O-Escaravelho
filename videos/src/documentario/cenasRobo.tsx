import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Poeira } from "../doc/efeitos";
import { Livro3D } from "../doc/Livro3D";
import { SFX } from "../doc/som";
import { COR, TEXTO, TITULO, capaLocal, clamp, type Livro } from "../doc/tema";
import type { PropsCena } from "./Documentario";
import { Carimbo, Escrita, Figura, Folha, Multidao, PAPEL, prog, suave, tremida } from "./papel";
import { Som } from "./som";

// Episódio 3: quem inventou a palavra "robô" (R.U.R., 1920). A identidade vem da capa de
// Josef Čapek: café quase preto, rosa-pó, creme, blocos e ziguezagues. O ateliê é papel
// recortado; a capa de 1920 e as fotos de Nova York (1922) entram como documentos.
// Regras de acabamento (skill, 7b): só movimento contínuo sobre a mesma imagem; conteúdo
// entre y=250 e y=1380; nada nasce no meio do quadro; clarões começam em 0.

const W = 1080;
const H = 1920;
const C = { cafe: "#1B1210", cafe2: "#2A1C18", rosa: "#D8A99A", rosaClaro: "#EBCDC2", creme: "#EFE6D2", tinta: "#1C1512", vermelho: "#9E2F22" } as const;
const sombra = "0 3px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)";

const S = {
  pena: "audio/sfx/doc/pena.ogg",
  carimbo: "audio/sfx/doc/carimbo.ogg",
  vento: "audio/sfx/doc/vento-cela.ogg",
  passo: (k: number) => `audio/sfx/passos/footstep_wood_00${k % 3}.ogg`,
  pano: "audio/sfx/papel/cloth1.ogg",
  porta: "audio/sfx/madeira/doorOpen_1.ogg",
  rangido: "audio/sfx/madeira/creak2.ogg",
} as const;

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

const Entra: React.FC<{ em: number; children: React.ReactNode; dur?: number; style?: React.CSSProperties }> = ({ em, children, dur = 14, style }) => {
  const f = useCurrentFrame();
  const u = prog(f, em, em + dur);
  return <div style={{ opacity: u, transform: `translateY(${(1 - u) * 22}px)`, filter: `blur(${(1 - u) * 6}px)`, ...style }}>{children}</div>;
};

const Rotulo: React.FC<{ em?: number; texto: string; cor?: string; y?: number; tamanho?: number }> = ({ em = 0, texto, cor = C.rosaClaro, y = 280, tamanho = 34 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: tamanho, letterSpacing: "0.26em", color: cor, textAlign: "center", padding: "0 80px" }}>{texto}</div>
    </Entra>
  </AbsoluteFill>
);

/** Câmera contínua: aproxima (ou afasta) devagar, com deriva leve. Um movimento só por cena. */
const Cam: React.FC<{ dur: number; de?: number; ate?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ dur, de = 1.0, ate = 1.1, dx = 0, dy = 0, children }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: suave });
  return (
    <AbsoluteFill style={{ transform: `translate(${dx * (u - 0.5) + Math.sin(f / 31) * 6}px, ${dy * (u - 0.5) + Math.cos(f / 37) * 5}px) scale(${de + (ate - de) * u})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>
  );
};

/** Fundo café com o ziguezague da capa, bem discreto, deslizando devagar. */
const FundoCafe: React.FC<{ forca?: number }> = ({ forca = 0.12 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 42%, ${C.cafe2}, ${C.cafe} 78%)` }}>
      <Svg style={{ opacity: forca }}>
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M-200,${500 + k * 420 + (f * 0.6) % 420} l300,-200 l0,160 l300,-200 l0,160 l300,-200 l0,160 l300,-200 l0,160 l300,-200`} fill="none" stroke={C.rosa} strokeWidth={5} />
        ))}
      </Svg>
    </AbsoluteFill>
  );
};

/** Papel claro de fundo. */
const FundoPapel: React.FC<{ cor?: string }> = ({ cor = "#EDE3C9" }) => <Folha style={{ inset: -60 }} cor={cor} borda={0.3} />;

// ---------------------------------------------------------------- ateliê (papel recortado)
/** A tela no cavalete: blocos geométricos que vão sendo pintados (pintura 0..1). */
const Cavalete: React.FC<{ x: number; y: number; s?: number; pintura?: number }> = ({ x, y, s = 1, pintura = 1 }) => {
  const blocos: [number, number, number, number, string][] = [
    [0, 0, 150, 190, C.rosa],
    [150, 0, 130, 120, "#6B4A3E"],
    [150, 120, 130, 150, C.creme],
    [0, 190, 90, 150, "#3E5A52"],
    [90, 190, 190, 150, C.vermelho],
    [0, 340, 280, 60, "#C89A4E"],
  ];
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* pernas do cavalete */}
      <path d="M40,-20 L-40,620 M240,-20 L320,620 M140,-60 L140,640" stroke="#0E0907" strokeWidth={14} strokeLinecap="round" />
      <rect x={-10} y={410} width={300} height={16} fill="#0E0907" />
      <rect x={0} y={0} width={280} height={400} fill="#F4EDDC" stroke="#0E0907" strokeWidth={6} />
      {blocos.map(([bx, by, bw, bh, cor], i) => {
        const u = Math.max(0, Math.min(1, pintura * blocos.length - i));
        return <rect key={i} x={bx} y={by} width={bw} height={bh * u} fill={cor} />;
      })}
    </g>
  );
};

const Atelie: React.FC<{ children?: React.ReactNode; luz?: number }> = ({ children, luz = 1 }) => (
  <AbsoluteFill style={{ background: "#241814" }}>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgb(${58 + 50 * luz},${40 + 34 * luz},${32 + 28 * luz}) 0%, rgb(${42 + 40 * luz},${28 + 26 * luz},${24 + 20 * luz}) 62%, #1B1210 100%)` }} />
    <Svg>
      {/* janelão de ateliê, luz fria da manhã */}
      <rect x={110} y={520} width={400} height={480} fill={`rgba(206,222,226,${0.4 + 0.5 * luz})`} />
      {[1, 2].map((k) => (
        <rect key={k} x={110 + k * 133 - 5} y={520} width={10} height={480} fill="#1B1210" />
      ))}
      {[1, 2, 3].map((k) => (
        <rect key={k} x={110} y={520 + k * 120 - 5} width={400} height={10} fill="#1B1210" />
      ))}
      <rect x={100} y={510} width={420} height={500} fill="none" stroke="#1B1210" strokeWidth={14} />
      {/* assoalho */}
      <path d={`M-200,1330 L1300,1330 L1300,${H} L-200,${H} Z`} fill="#15100D" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${-100 + i * 160},1330 L${-260 + i * 200},${H}`} stroke="#241814" strokeWidth={4} />
      ))}
      {children}
    </Svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 50% at 30% 40%, rgba(210,225,230,${0.3 * luz}), rgba(0,0,0,0) 72%)`, mixBlendMode: "screen" }} />
    <Poeira n={45} semente="atelie" cor="#D9E2E4" forca={0.6 * luz} />
  </AbsoluteFill>
);

// ================================================================ 1. o escritor entra no ateliê do irmão
const CenaAtelie: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tEsc = q("escritor");
  const tAt = q("ateliê");
  // 1) o pintor trabalhando (plano geral)  2) o escritor à porta (outro plano)  3) os dois no ateliê
  if (f >= tEsc - 2 && f < tAt - 2) {
    const l = f - (tEsc - 2);
    const L = tAt - tEsc;
    return (
      <AbsoluteFill style={{ background: "#120C0A" }}>
        <Cam dur={L} de={1.04} ate={1.16} dx={40}>
          <Svg>
            {/* a porta aberta: um retângulo de luz, e o escritor na contraluz */}
            <path d={`M330,470 L750,470 L750,1380 L330,1380 Z`} fill="#D9C7A8" />
            <path d={`M330,470 L750,470 L750,1380 L330,1380 Z`} fill="url(#luzPorta)" />
            <defs>
              <linearGradient id="luzPorta" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#F4E6C8" stopOpacity="0.9" />
                <stop offset="1" stopColor="#B98474" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <path d="M330,1380 L750,1380 L1000,1920 L80,1920 Z" fill="#D9C7A8" opacity={0.18} />
            <g transform={`translate(0,${-Math.abs(Math.sin(l / 3.4)) * 6})`}>
              <Figura x={interpolate(l, [0, L], [600, 540])} y={1384} h={700} pose="casaco" cor="#0B0706" semente="karel" />
            </g>
          </Svg>
        </Cam>
        <Rotulo texto="PRAGA · 1920" />
        <Som arquivo={S.porta} em={tEsc - 2} volume={0.5} />
        <Som arquivo={S.passo(0)} em={tEsc + 8} volume={0.4} />
        <Som arquivo={S.passo(1)} em={tEsc + 20} volume={0.4} />
      </AbsoluteFill>
    );
  }
  const junto = f >= tAt - 2;
  const l = junto ? f - (tAt - 2) : f;
  const L = junto ? dur - (tAt - 2) : tEsc - 2;
  const entra = junto ? interpolate(l, [0, L - 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const passo = entra > 0 && entra < 1 ? Math.abs(Math.sin(f / 3.4)) * 6 : 0;
  return (
    <AbsoluteFill>
      <Cam dur={L} de={junto ? 1.18 : 1.0} ate={junto ? 1.3 : 1.1} dx={junto ? -60 : 40}>
        <Atelie>
          <Cavalete x={610} y={760} pintura={0.45 + 0.1 * (f / dur)} />
          <Figura x={520} y={1332} h={470} pose="pe" cor="#0B0706" semente="josef" balanco={0.8} />
          {junto ? (
            <g transform={`translate(0,${-passo})`}>
              <Figura x={interpolate(entra, [0, 1], [1160, 900])} y={1336} h={480} pose="casaco" cor="#0B0706" semente="karel" />
            </g>
          ) : null}
        </Atelie>
      </Cam>
      <Rotulo texto="PRAGA · 1920" />
      {junto ? <Som arquivo={S.passo(2)} em={tAt + 6} volume={0.4} /> : null}
    </AbsoluteFill>
  );
};

// ================================================================ 2. a ideia: operários artificiais, numa ilha
const CenaIdeia: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tFab = q("fabricados");
  if (f < tFab - 2) {
    // a esteira, de perto: operários idênticos passando
    return (
      <AbsoluteFill style={{ background: C.cafe }}>
        <Cam dur={tFab} de={1.0} ate={1.12} dy={-30}>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #4A3028 0%, #B98474 62%, #D8A99A 72%, #1B1210 72.2%, #1B1210 100%)" }} />
          <Svg>
            <rect x={-100} y={1380} width={1300} height={26} fill="#0B0706" />
            {Array.from({ length: 7 }, (_, i) => {
              const x = ((i * 250 + f * 4.2) % 1750) - 280;
              return <Figura key={i} x={x} y={1382} h={560} pose="pe" cor="#0B0706" semente="igual" />;
            })}
          </Svg>
        </Cam>
        <Rotulo texto="OPERÁRIOS ARTIFICIAIS" em={q("operários") - 4} cor={C.creme} />
        <Som arquivo={S.rangido} em={0} volume={0.3} />
      </AbsoluteFill>
    );
  }
  // a ilha da fábrica, ao longe: as chaminés soltam fumaça, a fila sai pelo cais
  const l = f - (tFab - 2);
  const L = dur - (tFab - 2);
  return (
    <AbsoluteFill style={{ background: "#D8A99A" }}>
      <Cam dur={L} de={1.3} ate={1.0} dx={-80} dy={40}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #EBCDC2 0%, #D8A99A 55%, #6B4A3E 55.2%, #3A2620 100%)" }} />
        <Svg>
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={700 + k * 26 + l * 0.5} cy={520 - k * 70 - l * 1.6} r={34 + k * 16 + l * 0.3} fill="#6B4A3E" opacity={0.5 - k * 0.12} />
          ))}
          <path d="M100,1060 C240,930 420,880 560,920 C720,870 880,950 990,1060 Z" fill="#120C0A" />
          <rect x={410} y={770} width={260} height={170} fill="#120C0A" />
          <path d="M410,770 l65,-56 l0,56 l65,-56 l0,56 l65,-56 l0,56 l65,-56 l0,56 Z" fill="#120C0A" />
          <rect x={684} y={600} width={40} height={340} fill="#120C0A" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={((i * 46 + l * 1.6) % 552) + 250} y={1022} width={14} height={34} fill="#120C0A" />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M-100,${1090 + i * 34} C200,${1080 + i * 34 + Math.sin(l / 9 + i) * 16} 700,${1100 + i * 34} 1200,${1086 + i * 34}`} stroke="#D8A99A" strokeWidth={2.5} fill="none" opacity={0.4 - i * 0.035} />
          ))}
        </Svg>
      </Cam>
      <Rotulo texto="NUMA ILHA" cor={C.cafe} />
      <Som arquivo={S.vento} em={tFab - 2} volume={0.3} />
    </AbsoluteFill>
  );
};

// ================================================================ 3. o laço: falta o nome
// só alfabetos que as fontes locais cobrem (latino e cirílico): inglês, russo, português, alemão, finlandês, lituano
const LINGUAS = ["ROBOT", "РОБОТ", "ROBÔ", "ROBOTER", "ROBOTTI", "ROBOTAS", "ROBOT", "РОБОТ", "ROBÔ", "ROBOTER", "ROBOTTI", "ROBOTAS"];
const CenaLaco: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tConv = q("dessa");
  const tSem = q("sem");
  if (f < tConv - 2) {
    return (
      <AbsoluteFill>
        <FundoCafe />
        <Cam dur={tConv} de={0.96} ate={1.08}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260 }}>
            <div style={{ display: "flex", gap: 22 }}>
              {[0, 1, 2, 3].map((k) => {
                const u = prog(f, 2 + k * 4, 16 + k * 4, Easing.out(Easing.cubic));
                return (
                  <div key={k} style={{ width: 190, height: 250, background: k % 2 ? C.rosa : C.creme, transform: `translateY(${(1 - u) * -900 + Math.sin(f / 16 + k * 1.3) * 10 * u}px) rotate(${(k - 1.5) * 3 * u + Math.sin(f / 21 + k) * 2 * u}deg)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 200, color: C.cafe, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
                    ?
                  </div>
                );
              })}
            </div>
          </AbsoluteFill>
        </Cam>
        <Rotulo texto="FALTA O NOME" em={2} />
        {[0, 1, 2, 3].map((k) => (
          <Som key={k} arquivo={SFX.livro} em={12 + k * 4} volume={0.35} />
        ))}
      </AbsoluteFill>
    );
  }
  // a palavra no mundo inteiro: colunas que sobem e descem, sem parar
  const l = f - (tConv - 2);
  return (
    <AbsoluteFill style={{ background: C.cafe, overflow: "hidden" }}>
      {[0, 1, 2].map((c) => (
        <div key={c} style={{ position: "absolute", left: 60 + c * 330, top: 0, width: 300, transform: `translateY(${c % 2 ? -600 + l * 3.2 : -200 - l * 3.2}px)` }}>
          {LINGUAS.map((w, k) => (
            <div key={k} style={{ height: 170, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITULO, fontWeight: 700, fontSize: w.length > 6 ? 54 : 72, color: (k + c) % 3 === 0 ? C.rosa : C.creme, opacity: (k + c) % 3 === 0 ? 0.95 : 0.4, letterSpacing: "0.04em" }}>
              {w}
            </div>
          ))}
        </div>
      ))}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.cafe} 10%, rgba(27,18,16,0) 26%, rgba(27,18,16,0) 62%, ${C.cafe} 78%)` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1180 }}>
        <Entra em={tSem - 2}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 60, color: C.rosaClaro, background: "rgba(27,18,16,0.92)", padding: "6px 36px 14px", borderRadius: 14, boxShadow: "0 0 40px 30px rgba(27,18,16,0.9)" }}>quem inventou?</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.soproLongo} em={tConv - 2} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 4. "labóri": soava a papel
const CenaLabori: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tLab = q("labóri");
  const tPapel = q("papel");
  const risca = prog(f, tPapel - 26, tPapel - 12);
  const amassa = prog(f, tPapel - 6, tPapel + 16, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: C.cafe }}>
      <FundoCafe forca={0.08} />
      <Cam dur={dur} de={0.94} ate={1.14} dx={50}>
        <div style={{ position: "absolute", left: 130, right: 130, top: 470, height: 620, transform: `scale(${1 - 0.72 * amassa}) rotate(${-3 + (f / dur) * 5 + amassa * 160}deg) translateY(${amassa * 900}px)`, borderRadius: `${amassa * 50}%`, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }}>
          <Folha style={{ inset: 0 }} cor="#EFE6D2">
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.tinta }}>
              <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 44, opacity: prog(f, 6, 18) }}>Karel Čapek pensou em</div>
              <div style={{ position: "relative", fontFamily: TITULO, fontWeight: 700, fontSize: 170, letterSpacing: "0.04em", marginTop: 10 }}>
                <Escrita linhas={["laboři"]} inicio={tLab - 6} fim={tLab + 14} />
                <div style={{ position: "absolute", left: -20, top: "56%", height: 12, width: `${risca * 108}%`, background: C.vermelho, transform: "rotate(-4deg)" }} />
              </div>
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.26em", marginTop: 14, opacity: prog(f, tLab + 16, tLab + 28) }}>DO LATIM LABOR</div>
            </div>
          </Folha>
        </div>
      </Cam>
      <Som arquivo={S.pena} em={tLab - 6} volume={0.4} />
      <Som arquivo={S.pano} em={tPapel - 6} volume={0.6} />
    </AbsoluteFill>
  );
};

// ================================================================ 5. o pintor, de pincel na boca
const CenaPincel: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const mao = Math.sin(f / 7) * 26;
  const pintura = interpolate(f, [0, dur], [0.5, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#241814" }}>
      <Cam dur={dur} de={1.04} ate={1.16} dx={30}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #6B4A3E, #3A2820 70%, #1B1210)" }} />
        <Svg>
          {/* a tela, de perto */}
          <Cavalete x={610} y={580} s={1.4} pintura={pintura} />
          {/* o pintor de perfil: cabeça, ombro, braço que pinta, pincel atravessado na boca */}
          <g transform="translate(300,800)">
            <path d="M-170,620 C-170,360 -110,250 0,230 C110,250 170,360 170,620 Z" fill="#0B0706" />
            <ellipse cx={10} cy={90} rx={118} ry={140} fill="#0B0706" />
            <path d="M118,70 L156,100 L120,124 Z" fill="#0B0706" />
            <path d="M-100,10 C-60,-70 80,-70 120,0 C60,-30 -40,-30 -100,10 Z" fill="#241814" />
            {/* pincel na boca */}
            <g transform={`translate(120,150) rotate(${-6 + Math.sin(f / 13) * 2})`}>
              <rect x={-10} y={-7} width={230} height={14} rx={7} fill="#C89A4E" />
              <rect x={220} y={-10} width={40} height={20} fill="#8A8A8A" />
              <path d="M260,-12 L330,0 L260,12 Z" fill={C.vermelho} />
            </g>
            {/* o braço que continua pintando */}
            <g transform={`translate(120,330) rotate(${-34 + mao * 0.16})`}>
              <rect x={0} y={-34} width={300} height={68} rx={34} fill="#0B0706" />
              <g transform="translate(300,0)">
                <rect x={0} y={-6} width={150} height={12} rx={6} fill="#C89A4E" />
                <path d="M150,-10 L200,0 L150,10 Z" fill={C.rosa} />
              </g>
            </g>
          </g>
        </Svg>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 40% at 70% 40%, rgba(200,215,220,0.16), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 280 }}>
        <Entra em={q("Josef") - 2}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 76, color: C.creme, textShadow: sombra }}>Josef Čapek</div>
        </Entra>
        <Entra em={q("Josef") + 10}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", color: C.rosa, textShadow: sombra }}>PINTOR</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={S.pano} em={10} volume={0.25} />
      <Som arquivo={S.pano} em={52} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 6. a palavra, pintada
const LETRAS = ["R", "O", "B", "O", "T", "I"];
const CenaPalavra: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t0 = 3;
  return (
    <AbsoluteFill style={{ background: C.cafe }}>
      <FundoCafe forca={0.1} />
      <Cam dur={dur} de={0.98} ate={1.1}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260 }}>
          <div style={{ display: "flex", gap: 10 }}>
            {LETRAS.map((l, k) => {
              const u = prog(f, t0 + k * 3, t0 + 10 + k * 3, Easing.out(Easing.cubic));
              return (
                <div key={k} style={{ width: 124, height: 176, background: k % 2 ? "#3A2620" : C.rosa, color: k % 2 ? C.rosa : C.cafe, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 140, clipPath: `inset(0 ${(1 - u) * 100}% 0 0)`, transform: `translateY(${(k % 2 ? 1 : -1) * 28}px)` }}>
                  {l}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1130 }}>
        <Entra em={t0 + 26}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 56, color: C.creme, textShadow: sombra }}>“Então chama de robôs.”</div>
        </Entra>
      </AbsoluteFill>
      {LETRAS.map((l, k) => (
        <Som key={k} arquivo={S.pano} em={t0 + k * 3} volume={0.3} />
      ))}
      <Som arquivo={SFX.sino} em={t0 + 20} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 7. robota: o trabalho forçado
const CenaRobota: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tAb = q("abolido");
  return (
    <AbsoluteFill style={{ background: "#EDE3C9" }}>
      <Cam dur={dur} de={1.0} ate={1.1} dx={-30}>
        <FundoPapel />
        <Svg>
          {/* campo arado, camponeses curvados */}
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M-100,${1010 + i * 42} C300,${990 + i * 42} 700,${1030 + i * 42} 1200,${1000 + i * 42}`} stroke="#8A7A58" strokeWidth={3} fill="none" opacity={0.5} />
          ))}
          {[220, 480, 760].map((x, i) => (
            <g key={i}>
              <Figura x={x} y={1100 + i * 30} h={330 - i * 20} pose="pe" cor={PAPEL.tinta} semente={`servo${i}`} inclina={15 + Math.sin(f / 12 + i * 2) * 4} />
              <line x1={x + 44} y1={1100 + i * 30 - 150} x2={x + 170} y2={1100 + i * 30 + 6 + Math.sin(f / 12 + i * 2) * 12} stroke={PAPEL.tinta} strokeWidth={7} strokeLinecap="round" />
            </g>
          ))}
          {/* a casa do senhor, no alto */}
          <path d="M700,760 L700,640 L820,570 L940,640 L940,760 Z" fill={PAPEL.tinta} opacity={0.85} />
        </Svg>
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 270 }}>
        <Entra em={q("robota") - 4}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 150, letterSpacing: "0.06em", color: PAPEL.tinta }}>robota</div>
        </Entra>
        <Entra em={q("trabalho") - 2}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 54, color: C.vermelho }}>trabalho forçado</div>
        </Entra>
      </AbsoluteFill>
      <Carimbo texto="ABOLIDA · 1848" em={tAb + 4} x={540} y={1250} giro={-6} tamanho={74} />
      <Som arquivo={S.carimbo} em={tAb + 4} volume={0.8} />
    </AbsoluteFill>
  );
};

// ================================================================ 8. a capa de Josef (1920)
const CenaCapa: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tRur = q("R.");
  if (f >= tRur - 2) {
    // a folha de rosto da mesma edição: o emblema RUR
    const l = f - (tRur - 2);
    const L = dur - (tRur - 2);
    return (
      <AbsoluteFill style={{ background: "#EFE6CF" }}>
        <div style={{ position: "absolute", left: 110, top: 240, width: 860, height: 1346, transform: `scale(${interpolate(l, [0, L], [1.0, 1.07], { ...clamp, easing: suave })}) rotate(${interpolate(l, [0, L], [-1.2, 0.4])}deg)`, transformOrigin: "50% 30%" }}>
          <Img src={staticFile("historia/rur/folha-de-rosto-1920.jpg")} style={{ width: "100%", height: "100%" }} />
        </div>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 40%, rgba(0,0,0,0) 55%, rgba(60,40,15,0.4) 100%)" }} />
        <Som arquivo={SFX.pagina} em={tRur - 2} volume={0.5} />
      </AbsoluteFill>
    );
  }
  const giro = interpolate(f, [0, tRur], [-18, 6], { ...clamp, easing: suave });
  const z = interpolate(f, [0, tRur], [0.94, 1.1], { ...clamp, easing: suave });
  return (
    <AbsoluteFill>
      <FundoCafe forca={0.06} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 330, perspective: 1700 }}>
        <div style={{ width: 540, height: 815, transform: `rotateY(${giro}deg) rotateX(4deg) scale(${z})`, boxShadow: "30px 40px 80px rgba(0,0,0,0.65)" }}>
          <Img src={staticFile("historia/rur/capa-josef-capek-1920.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <AbsoluteFill style={{ background: `linear-gradient(105deg, rgba(255,240,225,0) ${interpolate(f, [10, tRur], [-30, 130])}%, rgba(255,240,225,0.22) ${interpolate(f, [10, tRur], [-18, 142])}%, rgba(255,240,225,0) ${interpolate(f, [10, tRur], [-6, 154])}%)` }} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1335 }}>
        <Entra em={q("capa") - 2}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 34, color: C.rosaClaro, textShadow: sombra }}>capa de Josef Čapek, 1ª edição, 1920</div>
        </Entra>
      </AbsoluteFill>
      <Poeira n={40} semente="capa-rur" cor={C.rosaClaro} forca={0.5} />
      <Som arquivo={SFX.livro} em={6} volume={0.5} />
    </AbsoluteFill>
  );
};

// ================================================================ 9. estreia no Teatro Nacional (1921)
const CenaEstreia: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const abre = prog(f, 4, 44, Easing.inOut(Easing.cubic));
  const tFig = q("figurinos");
  return (
    <AbsoluteFill style={{ background: "#120A07" }}>
      <Cam dur={dur} de={1.0} ate={1.12}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 62% 42% at 50% 46%, #D8A99A, #6B4A3E 45%, #120A07 80%)" }} />
        <Svg>
          <rect x={-100} y={1180} width={1300} height={30} fill="#0B0706" />
          {/* os robôs em cena, de uniforme igual */}
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <Figura x={220 + i * 160} y={1182} h={400} pose="pe" cor="#0B0706" semente={`robo${i % 2}`} balanco={0.4} />
              <rect x={220 + i * 160 - 16} y={1182 - 300} width={32} height={22} fill={C.rosa} opacity={prog(f, tFig, tFig + 12)} />
            </g>
          ))}
          {/* cortinas que abrem */}
          {[0, 1].map((l) => (
            <g key={l} transform={l ? `translate(${W},0) scale(-1,1)` : undefined}>
              <path d={`M-80,200 L${540 - abre * 420},200 C${520 - abre * 420},700 ${560 - abre * 440},1000 ${530 - abre * 430},1260 L-80,1260 Z`} fill="#7A2A1C" />
              {[0, 1, 2, 3].map((k) => (
                <path key={k} d={`M${(540 - abre * 420) * (k + 1) / 5},200 C${(520 - abre * 420) * (k + 1) / 5},700 ${(560 - abre * 440) * (k + 1) / 5},1000 ${(530 - abre * 430) * (k + 1) / 5},1260`} stroke="#4A1810" strokeWidth={6} fill="none" opacity={0.6} />
              ))}
            </g>
          ))}
          <path d="M-80,150 L1160,150 L1160,260 Q540,330 -80,260 Z" fill="#5C1E14" />
          <path d="M-80,260 Q540,330 1160,260" stroke={COR.dourado} strokeWidth={8} fill="none" />
        </Svg>
        <Multidao y={1500} escala={1.9} cor="#060302" semente="plateia-rur" />
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={q("Teatro") - 6}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.22em", color: COR.douradoClaro, textShadow: sombra, textAlign: "center", lineHeight: 1.5 }}>
            TEATRO NACIONAL DE PRAGA
            <br />
            25 DE JANEIRO DE 1921
          </div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={S.pano} em={4} volume={0.6} />
    </AbsoluteFill>
  );
};

// ================================================================ 10. não eram de metal
const CenaMetal: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tEram = q("Eram");
  const risca = prog(f, q("metal") - 4, q("metal") + 10);
  if (f < tEram - 2) {
    return (
      <AbsoluteFill style={{ background: "#EDE3C9" }}>
        <Cam dur={tEram} de={1.0} ate={1.08}>
          <FundoPapel />
          <Svg>
            {/* o robô de lata que todo mundo imagina */}
            <g transform="translate(540,900)" fill="none" stroke={PAPEL.tinta} strokeWidth={10} strokeLinejoin="round">
              <rect x={-110} y={-330} width={220} height={170} rx={16} />
              <circle cx={-48} cy={-250} r={22} />
              <circle cx={48} cy={-250} r={22} />
              <path d="M-50,-196 L50,-196" />
              <path d="M0,-330 L0,-390" />
              <circle cx={0} cy={-404} r={14} />
              <rect x={-150} y={-140} width={300} height={300} rx={18} />
              <path d="M-150,-90 L-230,40 M150,-90 L230,40 M-70,160 L-70,330 M70,160 L70,330" />
              <rect x={-60} y={-70} width={120} height={80} />
            </g>
            <g stroke={C.vermelho} strokeWidth={22} strokeLinecap="round">
              <line x1={300} y1={540} x2={300 + 480 * risca} y2={540 + 720 * risca} />
              <line x1={780} y1={540} x2={780 - 480 * prog(f, q("metal") + 4, q("metal") + 16)} y2={540 + 720 * prog(f, q("metal") + 4, q("metal") + 16)} />
            </g>
          </Svg>
        </Cam>
        <Rotulo texto="NÃO ERAM DE METAL" cor={C.vermelho} em={q("metal") - 2} />
        <Som arquivo={S.pena} em={q("metal") - 4} volume={0.4} />
      </AbsoluteFill>
    );
  }
  // a foto de 1922: os robôs parecem gente (pan contínuo da esquerda para a direita)
  const l = f - (tEram - 2);
  const L = dur - (tEram - 2);
  const alt = 1240;
  const larg = (alt * 3270) / 2040;
  const x = interpolate(l, [0, L], [-(larg - W) * 0.18, -(larg - W) * 0.62], { ...clamp, easing: suave });
  return (
    <AbsoluteFill style={{ background: "#0E0907" }}>
      <div style={{ position: "absolute", left: x, top: 250, width: larg, height: alt, transform: `scale(${interpolate(l, [0, L], [1.0, 1.06])})`, transformOrigin: "50% 50%" }}>
        <Img src={staticFile("historia/rur/ny1922-ato1.jpg")} style={{ width: "100%", height: "100%", filter: "sepia(0.35) contrast(1.05)" }} />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0E0907 11%, rgba(14,9,7,0) 22%, rgba(14,9,7,0) 70%, #0E0907 82%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: C.rosaClaro, textShadow: sombra }}>os robôs em cena, Nova York, 1922 · foto de F. Bruguière</div>
    </AbsoluteFill>
  );
};

// ================================================================ 11. a revolta
const CenaRevolta: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tRev = q("revoltam");
  const tr = tremida(f, tRev, 10);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${tr.x}px, ${tr.y}px) scale(${interpolate(f, [0, dur], [1.0, 1.16], { ...clamp, easing: suave })})`, transformOrigin: "50% 52%" }}>
        <Img src={staticFile("historia/rur/ny1922-ato3.jpg")} style={{ position: "absolute", left: -160, top: -10, width: 1400, height: 1935, filter: `sepia(0.3) contrast(1.1) brightness(${interpolate(f, [0, tRev, tRev + 10], [0.6, 0.75, 1.05], clamp)})` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.7) 100%)" }} />
      <Som arquivo={S.vento} em={0} volume={0.3} />
      <Som arquivo={SFX.sino} em={tRev} volume={0.3} />
    </AbsoluteFill>
  );
};

// ================================================================ 12. Nova York: a palavra entra no inglês
const CenaNY: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tPal = q("palavra");
  const sobe = prog(f, tPal - 8, tPal + 12);
  return (
    <AbsoluteFill style={{ background: C.cafe }}>
      <FundoCafe forca={0.06} />
      <Cam dur={dur} de={1.0} ate={1.08}>
        <div style={{ position: "absolute", left: 90, right: 90, top: 400, height: 563, background: C.creme, padding: 14, boxSizing: "border-box", boxShadow: "0 30px 60px rgba(0,0,0,0.6)", transform: `rotate(${interpolate(f, [0, dur], [-2.5, -0.5])}deg)` }}>
          <Img src={staticFile("historia/rur/ny1922-ato2.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(0.35)" }} />
        </div>
        {/* recorte de jornal com a palavra nova */}
        <div style={{ position: "absolute", left: 200, right: 200, top: 1010, height: 250, transform: `translateY(${(1 - sobe) * 1100}px) rotate(${3 - sobe}deg)`, boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }}>
          <Folha style={{ inset: 0 }} cor="#E9E2D0">
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.tinta, fontFamily: TITULO }}>
              <div style={{ fontSize: 26, letterSpacing: "0.3em" }}>NEW YORK · OCTOBER 1922</div>
              <div style={{ fontSize: 130, fontWeight: 700, letterSpacing: "0.08em", lineHeight: 1.05 }}>ROBOT</div>
            </div>
          </Folha>
        </div>
      </Cam>
      <Rotulo texto="NOVA YORK · 1922" />
      <Som arquivo={SFX.pagina} em={tPal - 8} volume={0.5} />
    </AbsoluteFill>
  );
};

// ================================================================ 13. "robótica" é de Asimov (1941)
const CenaAsimov: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tA = q("Isaac");
  const junta = prog(f, 6, 26);
  return (
    <AbsoluteFill style={{ background: "#EDE3C9" }}>
      <Cam dur={dur} de={1.0} ate={1.08}>
        <FundoPapel />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 300 }}>
          <div style={{ display: "flex", alignItems: "baseline", fontFamily: TITULO, fontWeight: 700, fontSize: 150, color: PAPEL.tinta }}>
            <span>ROBÓ</span>
            <span style={{ color: C.vermelho, opacity: junta, transform: `translateX(${(1 - junta) * 60}px)`, display: "inline-block" }}>TICA</span>
          </div>
          <div style={{ height: 4, width: 520 * junta, background: PAPEL.tinta, marginTop: 10 }} />
          <Entra em={tA - 2} style={{ marginTop: 40 }}>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 56, color: PAPEL.tinta }}>Isaac Asimov, 1941</div>
          </Entra>
        </AbsoluteFill>
      </Cam>
      <Som arquivo={S.pena} em={6} volume={0.35} />
    </AbsoluteFill>
  );
};

// ================================================================ 14. Karel devolve o crédito (1933)
const CenaCredito: React.FC<PropsCena> = ({ dur, q }) => {
    const tIrmao = q("irmão");
  return (
    <AbsoluteFill style={{ background: "#2A1C18" }}>
      <Cam dur={dur} de={0.98} ate={1.1} dy={-30}>
        <Folha style={{ left: 90, right: 90, top: 300, height: 1040, transform: "rotate(-1deg)" }} cor="#E9E2D0">
          <div style={{ position: "absolute", inset: "50px 56px", color: C.tinta, fontFamily: TITULO }}>
            <div style={{ fontSize: 72, fontWeight: 700, textAlign: "center", letterSpacing: "0.04em", }}>LIDOVÉ NOVINY</div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, letterSpacing: "0.2em", borderTop: `4px double ${C.tinta}`, borderBottom: `2px solid ${C.tinta}`, padding: "8px 0", marginTop: 8 }}>
              <span>PRAGA</span>
              <span>1933</span>
            </div>
            <div style={{ fontSize: 84, fontWeight: 700, fontStyle: "italic", marginTop: 44 }}>
              <Escrita linhas={["O slově robot"]} inicio={8} fim={30} />
            </div>
            <div style={{ fontFamily: TEXTO, fontSize: 30, color: "#5E5340", marginTop: 6 }}>“Sobre a palavra robô”, por Karel Čapek</div>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 56, lineHeight: 1.3, marginTop: 60 }}>
              <Escrita linhas={["“…seja ela, com isto,", "atribuída ao seu", "verdadeiro autor.”"]} inicio={tIrmao - 30} fim={tIrmao + 6} corTinta={C.vermelho} />
            </div>
            <div style={{ position: "absolute", left: 0, bottom: 10, fontSize: 24, letterSpacing: "0.2em", color: "#7A6440" }}>TRADUÇÃO NOSSA</div>
          </div>
        </Folha>
      </Cam>
      <Som arquivo={SFX.pagina} em={0} volume={0.4} />
      <Som arquivo={S.pena} em={tIrmao - 30} volume={0.35} />
    </AbsoluteFill>
  );
};

// ================================================================ 15. o ateliê vazio
const CenaFim: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Cam dur={dur} de={1.3} ate={1.0} dx={60}>
        <Atelie luz={interpolate(f, [0, dur], [0.85, 0.2], clamp)}>
          <Cavalete x={610} y={760} pintura={1} />
          {/* o banco vazio e o pincel pousado */}
          <rect x={420} y={1210} width={150} height={16} fill="#0B0706" />
          <path d="M440,1226 L420,1332 M550,1226 L570,1332" stroke="#0B0706" strokeWidth={12} />
          <rect x={430} y={1196} width={120} height={8} rx={4} fill="#C89A4E" />
        </Atelie>
      </Cam>
      <AbsoluteFill style={{ background: "rgba(10,6,5,0.35)" }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 290 }}>
        <Entra em={q("Josef") - 2}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 76, color: C.creme, textShadow: sombra }}>Josef Čapek</div>
        </Entra>
        <Entra em={q("abril") - 4}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.3em", color: C.rosa, textShadow: sombra }}>1887 – 1945</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={S.vento} em={0} volume={0.3} />
    </AbsoluteFill>
  );
};

// ================================================================ 16. Krakatit, em breve
const CenaLivroK: React.FC<PropsCena> = ({ livro, q }) => {
  const f = useCurrentFrame();
  if (!livro) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at ${50 + Math.sin(f / 40) * 6}% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Poeira n={45} semente="krakatit" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Livro3D livro={livro as Livro} src={capaLocal(livro as Livro)} largura={520} inicio={0} angulo={32} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1250 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.16em", color: COR.dourado, opacity: prog(f, q("traduzindo") - 4, q("traduzindo") + 10), textAlign: "center" }}>EM BREVE · TRADUÇÃO DIRETA DO TCHECO</div>
      </AbsoluteFill>
      <Som arquivo={SFX.livro} em={20} volume={0.5} />
    </AbsoluteFill>
  );
};

// ================================================================ 17. a premissa: o explosivo
const CenaPremissaK: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tExp = q("explosivo");
  const u = prog(f, tExp - 4, dur, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 44%, rgba(241,215,166,${0.1 + 0.5 * u}), ${COR.verdeFundo} ${30 + 40 * u}%)` }} />
      <Svg>
        {/* o frasco na bancada e a onda que cresce (linhas contínuas, sem clarão) */}
        {Array.from({ length: 28 }, (_, i) => {
          const a = (i / 28) * Math.PI * 2 + random(`r${i}`) * 0.2;
          const r0 = 90 + u * 180;
          const r1 = r0 + (120 + random(`l${i}`) * 520) * u;
          return <line key={i} x1={540 + Math.cos(a) * r0} y1={850 + Math.sin(a) * r0} x2={540 + Math.cos(a) * r1} y2={850 + Math.sin(a) * r1} stroke={COR.douradoClaro} strokeWidth={5} strokeLinecap="round" opacity={0.8 * u} />;
        })}
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={540} cy={850} r={(90 + k * 150) * (0.3 + u)} fill="none" stroke={COR.dourado} strokeWidth={3} opacity={0.5 * u * (1 - k * 0.25)} />
        ))}
        <g transform="translate(540,850)">
          <path d="M-22,-90 L22,-90 L22,-40 L58,50 Q62,70 40,70 L-40,70 Q-62,70 -58,50 L-22,-40 Z" fill="#020B07" stroke={COR.dourado} strokeWidth={5} />
          <path d={`M-46,40 L46,40 L56,58 Q58,66 44,66 L-44,66 Q-58,66 -56,58 Z`} fill={COR.dourado} opacity={0.6 + 0.4 * Math.sin(f / 6)} />
        </g>
        <rect x={-100} y={920} width={1300} height={14} fill="#020B07" />
      </Svg>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 290 }}>
        <Entra em={2}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.34em", color: COR.douradoClaro, textShadow: sombra }}>KRAKATIT</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.soproLongo} em={tExp - 4} volume={0.35} />
    </AbsoluteFill>
  );
};

// ================================================================ 18. chamada (livro em breve)
const CenaChamadaK: React.FC<PropsCena> = ({ livro, dur }) => {
  const f = useCurrentFrame();
  const sai = 1 - prog(f, dur - 16, dur - 8);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Poeira n={45} semente="chamada-robo" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 600, transform: `scale(${1 + f * 0.0008})`, opacity: sai }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, letterSpacing: "0.3em", color: COR.papel, opacity: prog(f, 0, 10) }}>SIGA</div>
        <div style={{ marginTop: 26, padding: "16px 40px 22px", border: `4px solid ${COR.dourado}`, fontFamily: TITULO, fontWeight: 700, fontSize: 62, letterSpacing: "0.02em", color: COR.dourado, opacity: prog(f, 2, 12) }}>@editoraoescaravelho</div>
        <div style={{ fontFamily: TEXTO, fontSize: 44, color: "#DDD3BC", marginTop: 34, opacity: prog(f, 8, 18) }}>para saber quando Krakatit chegar</div>
        {livro ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.2em", color: COR.dourado, marginTop: 46, opacity: prog(f, 14, 24) }}>Nº {livro.numero} · EM BREVE</div> : null}
      </AbsoluteFill>
      <Som arquivo={SFX.sino} em={0} volume={0.2} />
    </AbsoluteFill>
  );
};

export const CENAS_ROBO: Record<string, React.FC<PropsCena>> = {
  atelie: CenaAtelie,
  ideia: CenaIdeia,
  laco: CenaLaco,
  labori: CenaLabori,
  pincel: CenaPincel,
  palavra: CenaPalavra,
  robota: CenaRobota,
  capa: CenaCapa,
  estreia: CenaEstreia,
  metal: CenaMetal,
  revolta: CenaRevolta,
  ny: CenaNY,
  asimov: CenaAsimov,
  credito: CenaCredito,
  fim: CenaFim,
  livro: CenaLivroK,
  premissa: CenaPremissaK,
  chamada: CenaChamadaK,
};
