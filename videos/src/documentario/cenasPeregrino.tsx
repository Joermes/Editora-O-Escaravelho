import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Feixes, Poeira } from "../doc/efeitos";
import { Livro3D } from "../doc/Livro3D";
import { SFX } from "../doc/som";
import { COR, TEXTO, TITULO, capaLocal, clamp, type Livro } from "../doc/tema";
import { Palavras, TituloFenda } from "../doc/tipografia";
import type { PropsCena } from "./Documentario";
import { Carimbo, Escrita, Figura, Folha, PAPEL, prog, suave, tremida } from "./papel";
import { Som } from "./som";

// Episódio 4: como nasceu O Peregrino Encantado (Leskov, 1872–1873). O mundo é o lago:
// luz fria do norte, água em linhas de gravura, o vapor em papel recortado, as litografias
// de Valaam de 1864 e 1889 como documentos. Papel claro para cartas e jornal.
// Acabamento (skill 7b): conteúdo entre y=250 e y=1380, um movimento contínuo por imagem,
// cortes só entre imagens diferentes, nada nasce no meio do quadro.

const W = 1080;
const H = 1920;
const L = { ceu: "#C9D3D2", ceu2: "#E6E2D2", agua: "#5E7C86", agua2: "#2F4A54", fundo: "#14242B", tinta: "#16242A", ouro: COR.dourado } as const;
const sombra = "0 3px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)";

const S = {
  pena: "audio/sfx/doc/pena.ogg",
  carimbo: "audio/sfx/doc/carimbo.ogg",
  vento: "audio/sfx/doc/vento.ogg",
  ventoBaixo: "audio/sfx/doc/vento-cela.ogg",
  pano: "audio/sfx/papel/cloth1.ogg",
  madeira: "audio/sfx/madeira/creak1.ogg",
  casco: (k: number) => `audio/sfx/passos/footstep_concrete_00${k % 3}.ogg`,
  moeda: "audio/sfx/doc/corrente.ogg",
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

const Rotulo: React.FC<{ em?: number; texto: string; cor?: string; y?: number; fundo?: boolean }> = ({ em = 0, texto, cor = "#F1EDE0", y = 270, fundo = false }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 32, letterSpacing: "0.24em", color: cor, textAlign: "center", padding: fundo ? "8px 26px 10px" : "0 80px", background: fundo ? "rgba(20,36,43,0.82)" : undefined, textShadow: fundo ? undefined : sombra }}>{texto}</div>
    </Entra>
  </AbsoluteFill>
);

/** Câmera contínua: um movimento só por imagem, com deriva leve. */
const Cam: React.FC<{ dur: number; de?: number; ate?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ dur, de = 1.0, ate = 1.12, dx = 0, dy = 0, children }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: suave });
  return <AbsoluteFill style={{ transform: `translate(${dx * (u - 0.5) + Math.sin(f / 31) * 6}px, ${dy * (u - 0.5) + Math.cos(f / 37) * 5}px) scale(${de + (ate - de) * u})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};

/** Água em linhas de gravura, sempre em movimento. */
const Agua: React.FC<{ y: number; linhas?: number; cor?: string; passo?: number; amp?: number }> = ({ y, linhas = 16, cor = "#DCE6E6", passo = 38, amp = 8 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: linhas }, (_, k) => {
        const yy = y + k * passo;
        let d = `M-100,${yy}`;
        for (let x = -100; x <= 1180; x += 20) d += ` L${x},${(yy + Math.sin(x * (0.013 - k * 0.0003) + k * 1.3 + f * 0.07) * (amp + k * 0.7)).toFixed(1)}`;
        return <path key={k} d={d} fill="none" stroke={cor} strokeWidth={2} opacity={0.6 - k * 0.028} />;
      })}
    </g>
  );
};

/** Céu do norte: claro, frio, com um sol baixo e pálido. */
const CeuLago: React.FC<{ escuro?: number }> = ({ escuro = 0 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${L.ceu} 0%, ${L.ceu2} 46%, ${L.agua} 46.2%, ${L.agua2} 100%)` }}>
    <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 34%, rgba(255,246,220,0.75), rgba(255,246,220,0) 22%)" }} />
    {escuro > 0 ? <AbsoluteFill style={{ background: L.fundo, opacity: escuro }} /> : null}
  </AbsoluteFill>
);

/** O vapor de rodas, em papel recortado (centro do casco em x,y; s = escala). A fumaça sobe e deriva. */
const Vapor: React.FC<{ x: number; y: number; s?: number; cor?: string }> = ({ x, y, s = 1, cor = L.tinta }) => {
  const f = useCurrentFrame();
  const balanco = Math.sin(f / 18) * 1.6;
  return (
    <g transform={`translate(${x},${y + Math.sin(f / 22) * 5}) scale(${s}) rotate(${balanco})`}>
      {[0, 1, 2, 3].map((k) => {
        const u = ((f / 50 + k / 4) % 1);
        return <circle key={k} cx={-10 - u * 170} cy={-190 - u * 150} r={22 + u * 46} fill="#3A4A50" opacity={0.5 * (1 - u)} />;
      })}
      <path d="M-260,0 L260,0 L220,54 L-230,54 Z" fill={cor} />
      <rect x={-200} y={-50} width={380} height={52} fill={cor} />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={-180 + i * 40} y={-36} width={18} height={20} fill="#E9DDBE" opacity={0.85} />
      ))}
      <rect x={-34} y={-190} width={40} height={142} fill={cor} />
      <rect x={-40} y={-196} width={52} height={14} fill="#8E2B1E" />
      <line x1={150} y1={-50} x2={150} y2={-230} stroke={cor} strokeWidth={8} />
      <path d={`M150,-228 l64,${14 + Math.sin(f / 9) * 4} l-64,22 Z`} fill="#8E2B1E" />
      {/* a roda de pás */}
      <g transform={`translate(-60,30) rotate(${f * 4})`}>
        <circle r={62} fill="none" stroke="#E9DDBE" strokeWidth={6} opacity={0.9} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
          <line key={k} x1={0} y1={0} x2={Math.cos((k * Math.PI) / 4) * 62} y2={Math.sin((k * Math.PI) / 4) * 62} stroke="#E9DDBE" strokeWidth={5} opacity={0.9} />
        ))}
      </g>
      <path d="M-128,30 A68,68 0 0 1 8,30 Z" fill={cor} />
      {/* os peregrinos no convés */}
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <circle cx={-170 + i * 30 + (i % 2) * 6} cy={-66 - (i % 3) * 4} r={8} fill={cor} />
          <rect x={-177 + i * 30 + (i % 2) * 6} y={-60 - (i % 3) * 4} width={14} height={14} fill={cor} />
        </g>
      ))}
    </g>
  );
};

/** Gravura de época em faixa alta, com um pan contínuo (de→ate: 0 = borda esquerda, 1 = borda direita). */
const Estampa: React.FC<{ arquivo: string; prop: number; dur: number; de?: number; ate?: number; topo?: number; alt?: number; zoom?: [number, number]; legenda?: string }> = ({ arquivo, prop, dur, de = 0.15, ate = 0.7, topo = 250, alt = 1130, zoom = [1.0, 1.06], legenda }) => {
  const f = useCurrentFrame();
  const larg = alt * prop;
  const u = interpolate(f, [0, dur], [de, ate], { ...clamp, easing: suave });
  return (
    <AbsoluteFill style={{ background: "#E9DDBE" }}>
      <div style={{ position: "absolute", left: -(larg - W) * u, top: topo, width: larg, height: alt, transform: `scale(${interpolate(f, [0, dur], zoom, clamp)})`, transformOrigin: `${u * 100}% 50%` }}>
        <Img src={staticFile(arquivo)} style={{ width: "100%", height: "100%" }} />
      </div>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #14242B 0%, #14242B ${(topo / H) * 100 - 1}%, rgba(20,36,43,0) ${(topo / H) * 100 + 5}%, rgba(20,36,43,0) ${((topo + alt) / H) * 100 - 8}%, #14242B ${((topo + alt) / H) * 100}%)` }} />
      {legenda ? <div style={{ position: "absolute", left: 0, right: 0, top: topo + alt - 70, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: "#E9DDBE", textShadow: sombra }}>{legenda}</div> : null}
    </AbsoluteFill>
  );
};

/** Cavalo em silhueta, de perfil (cascos em x,y; h = altura até a cernelha). Parado: só a cauda e um respiro. */
const CAVALO = {"longe_tras": "M150,140 C152,166 156,186 154,202 C152,214 148,222 146,230 L146,272 C148,280 152,288 152,300 L132,300 C132,290 134,282 134,272 L128,232 C124,216 124,204 126,192 C124,172 120,156 118,140 Z", "longe_frente": "M262,140 L258,196 C259,206 256,214 255,224 L254,270 C256,278 260,286 260,300 L240,300 C240,290 242,282 244,272 L242,226 C239,214 238,204 238,194 L234,150 Z", "cauda": "M100,60 C76,70 66,110 64,160 C62,190 54,212 58,224 C70,216 80,182 84,150 C86,120 90,96 102,80 Z", "corpo": "M318,-42 L323,-64 L333,-44 C346,-30 360,-4 374,18 C378,26 374,35 366,35 C356,35 348,28 340,18 C334,10 328,5 320,3 C316,30 306,60 292,86 C293,104 288,120 282,134 L278,196 C279,206 276,214 275,224 L274,270 C276,278 280,286 280,300 L260,300 C260,290 262,282 264,272 L262,226 C259,214 258,204 258,194 L252,156 C232,166 180,168 150,152 C144,164 140,184 136,200 C132,212 128,220 126,228 L126,270 C128,280 132,288 132,300 L112,300 C112,290 114,282 114,272 L106,234 C100,222 100,206 102,192 C100,170 92,150 88,128 C84,108 86,82 98,64 C112,48 170,58 200,56 C220,56 236,48 246,38 C264,10 288,-24 318,-42 Z"} as const;
const Cavalo: React.FC<{ x: number; y: number; h: number; cor?: string; fase?: number; sentido?: 1 | -1 }> = ({ x, y, h, cor = L.tinta, fase = 0, sentido = 1 }) => {
  const f = useCurrentFrame();
  const s = h / 260;
  return (
    <g transform={`translate(${x},${y}) scale(${s * sentido},${s}) translate(-190,-300)`} fill={cor}>
      <path d={CAVALO.longe_tras} transform="translate(18,0)" />
      <path d={CAVALO.longe_frente} transform="translate(-22,0)" />
      <path d={CAVALO.cauda} transform={`rotate(${Math.sin(f / 14 + fase) * 7},100,62)`} />
      <path d={CAVALO.corpo} transform={`translate(0,${Math.sin(f / 26 + fase) * 1.2})`} />
    </g>
  );
};

/** O gigante de hábito, com o capuz alto dos monges e o véu caindo nos ombros (pés em x,y; h = altura). */
const Gigante: React.FC<{ x: number; y: number; h: number; cor?: string; contorno?: string; desenho?: number }> = ({ x, y, h, cor = L.tinta, contorno, desenho = 1 }) => {
  const s = h / 100;
  const corpo = "M-9,-108 L9,-108 L9.5,-96 C15,-90 19,-80 20,-70 C24,-48 26,-22 27,0 L-27,0 C-26,-22 -24,-48 -20,-70 C-19,-80 -15,-90 -9.5,-96 Z";
  if (contorno) {
    return (
      <g transform={`translate(${x},${y}) scale(${s})`} fill="none" stroke={contorno} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round">
        <path d={corpo} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - desenho} />
        <path d="M-6,-94 C-7,-84 -4,-76 0,-72 C4,-76 7,-84 6,-94 M-20,-46 L20,-46" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - desenho} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d={corpo} fill={cor} />
      {/* o rosto e a barba, só uma nota de luz */}
      <path d="M-5.5,-95 L5.5,-95 L5.5,-88 C5.5,-84 -5.5,-84 -5.5,-88 Z" fill="#B9A988" opacity={0.85} />
      <path d="M-5.5,-88 C-6,-78 -3,-72 0,-69 C3,-72 6,-78 5.5,-88 C3,-86 -3,-86 -5.5,-88 Z" fill="#8E8876" opacity={0.9} />
      <rect x={-22} y={-47} width={44} height={2.6} fill="#6B5836" />
    </g>
  );
};

/** Convés do vapor visto de perto: amurada, água atrás. */
const Conves: React.FC<{ children?: React.ReactNode; escuro?: number }> = ({ children, escuro = 0 }) => (
  <AbsoluteFill>
    <CeuLago escuro={escuro} />
    <Svg>
      <Agua y={920} linhas={10} passo={40} />
      {children}
      {/* amurada e tábuas */}
      <rect x={-100} y={1150} width={1300} height={16} fill="#0E191E" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={-60 + i * 104} y={1166} width={10} height={130} fill="#0E191E" />
      ))}
      <path d={`M-100,1296 L1200,1296 L1200,${H} L-100,${H} Z`} fill="#0E191E" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M${-80 + i * 170},1296 L${-240 + i * 210},${H}`} stroke="#1B2B32" strokeWidth={4} />
      ))}
    </Svg>
  </AbsoluteFill>
);

// ================================================================ 1. o lago e o vapor
const CenaLago: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tVap = q("vapor");
  if (f < tVap - 4) {
    return (
      <AbsoluteFill>
        <Estampa arquivo="historia/ladoga/valaam-1889-horizonte.jpg" prop={1444 / 880} dur={tVap} de={0.1} ate={0.55} zoom={[1.0, 1.08]} />
        <Rotulo texto="LAGO LÁDOGA · JUNHO DE 1872" />
        <Som arquivo={S.vento} em={0} volume={0.4} />
      </AbsoluteFill>
    );
  }
  const l = f - (tVap - 4);
  const Lq = dur - (tVap - 4);
  return (
    <AbsoluteFill>
      <Cam dur={Lq} de={1.0} ate={1.14} dy={-30}>
        <CeuLago />
        <Svg>
          <path d="M-100,884 C200,860 420,870 640,880 C820,860 980,872 1200,884 L1200,890 L-100,890 Z" fill="#7C8F92" />
          <Agua y={900} linhas={18} />
          <Vapor x={interpolate(l, [0, Lq], [1260, 420])} y={1010} s={1.25} />
        </Svg>
      </Cam>
      <Rotulo texto="LAGO LÁDOGA · JUNHO DE 1872" cor={L.tinta} />
      <Som arquivo={S.madeira} em={tVap} volume={0.35} />
    </AbsoluteFill>
  );
};

// ================================================================ 2. Leskov a bordo: dentro do próximo livro
const CenaLeskov: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tEle = q("Ele");
  if (f < tEle - 4) {
    return (
      <AbsoluteFill style={{ background: L.fundo }}>
        <Cam dur={tEle} de={1.0} ate={1.12}>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 50% 40%, #2F4A54, ${L.fundo} 78%)` }} />
          <div style={{ position: "absolute", left: 260, top: 330, width: 560, height: 720, borderRadius: "50%", overflow: "hidden", border: `8px solid ${COR.dourado}`, boxShadow: "0 0 0 3px #0E191E, 0 30px 70px rgba(0,0,0,0.6)" }}>
            <Img src={staticFile("autores/leskov.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%", filter: "sepia(0.35) contrast(1.05)" }} />
          </div>
        </Cam>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 1090 }}>
          <Entra em={q("Nikolai") - 2}>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 84, color: "#F1EDE0", textShadow: sombra }}>Nikolai Leskov</div>
          </Entra>
          <Entra em={q("Nikolai") + 8}>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 32, letterSpacing: "0.3em", color: COR.dourado, textShadow: sombra }}>41 ANOS</div>
          </Entra>
        </AbsoluteFill>
        <Poeira n={40} semente="leskov" cor="#DCE6E6" forca={0.5} />
      </AbsoluteFill>
    );
  }
  // no convés; um livro aberto se desenha em volta dele
  const l = f - (tEle - 4);
  const Lq = dur - (tEle - 4);
  const livro = prog(l, 20, Lq - 10, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Cam dur={Lq} de={1.12} ate={1.0}>
        <Conves>
          <Figura x={540} y={1296} h={520} pose="casaco" cor="#0E191E" semente="leskov" balanco={0.8} />
          {/* o livro aberto, em fio dourado, em volta da cena */}
          <path d="M540,520 C420,470 240,470 130,520 L130,1390 C240,1340 420,1340 540,1390 C660,1340 840,1340 950,1390 L950,520 C840,470 660,470 540,520 Z M540,520 L540,1390" fill="none" stroke={COR.dourado} strokeWidth={7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - livro} strokeLinejoin="round" />
        </Conves>
      </Cam>
      <Som arquivo={S.madeira} em={tEle} volume={0.3} />
      <Som arquivo={S.pena} em={tEle + 20} volume={0.3} />
    </AbsoluteFill>
  );
};

// ================================================================ 3. o laço: recusado, "material cru"
const CenaLaco: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tCru = q("material");
  return (
    <AbsoluteFill style={{ background: "#20140C" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 42%, #5A3B1E, #1C1108 80%)" }} />
      <Cam dur={dur} de={0.96} ate={1.12}>
        {/* o maço do manuscrito cai na mesa, folha por folha */}
        {Array.from({ length: 7 }, (_, i) => {
          const u = prog(f, 2 + i * 4, 18 + i * 4, Easing.out(Easing.cubic));
          return (
            <div key={i} style={{ position: "absolute", left: 220, top: 470, width: 640, height: 820, transform: `translateY(${(1 - u) * -1500}px) rotate(${(random(`m${i}`) - 0.5) * 12}deg)`, boxShadow: "0 16px 30px rgba(0,0,0,0.5)" }}>
              <Folha style={{ inset: 0 }} cor="#EFE6D2">
                <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
                  {Array.from({ length: 13 }, (_, k) => (
                    <line key={k} x1="12%" y1={130 + k * 46} x2={`${70 + random(`w${i}${k}`) * 18}%`} y2={130 + k * 46} stroke={PAPEL.tinta} strokeWidth={5} opacity={0.3} />
                  ))}
                </svg>
              </Folha>
            </div>
          );
        })}
      </Cam>
      <Carimbo texto="RECUSADO" em={q("recusar") + 2} x={540} y={760} giro={-10} tamanho={104} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1160 }}>
        <Entra em={tCru - 2}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 64, color: "#F1EDE0", textShadow: sombra }}>“material cru”</div>
        </Entra>
      </AbsoluteFill>
      {[0, 1, 2, 3].map((k) => (
        <Som key={k} arquivo={SFX.pagina} em={14 + k * 6} volume={0.35} />
      ))}
      <Som arquivo={S.carimbo} em={q("recusar") + 2} volume={0.9} />
    </AbsoluteFill>
  );
};

// ================================================================ 4. os cavalos de Konevets e o gigante imaginado
const CenaCavalos: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tImag = q("imagina");
  if (f < tImag - 4) {
    return (
      <AbsoluteFill>
        <Cam dur={tImag} de={1.0} ate={1.12} dx={-50}>
          <CeuLago />
          <Svg>
            <Agua y={900} linhas={5} passo={30} />
            {/* a ilha: prado, pinheiros, uma cúpula */}
            <path d="M-100,1040 C200,980 500,1000 760,990 C940,984 1060,1010 1200,1030 L1200,1920 L-100,1920 Z" fill="#B9C2A6" />
            <path d="M-100,1200 C300,1160 700,1190 1200,1170 L1200,1920 L-100,1920 Z" fill="#8FA07E" />
            {[120, 220, 880, 980].map((x, i) => (
              <path key={i} d={`M${x},1010 l-34,0 l34,-170 l34,170 Z`} fill="#2E4A40" />
            ))}
            <g transform="translate(560,1000)" fill="#F1EDE0">
              <rect x={-46} y={-70} width={92} height={70} />
              <path d="M-26,-70 C-26,-104 26,-104 26,-70 Z" fill="#3E5C66" />
              <rect x={-2} y={-124} width={4} height={24} fill="#3E5C66" />
            </g>
            {[
              { x: 150, y: 1250, h: 150, d: 1 },
              { x: 420, y: 1230, h: 130, d: -1 },
              { x: 700, y: 1262, h: 160, d: 1 },
              { x: 960, y: 1240, h: 136, d: -1 },
              { x: 300, y: 1372, h: 200, d: 1 },
              { x: 800, y: 1380, h: 214, d: -1 },
            ].map((c, i) => (
              <Cavalo key={i} x={c.x} y={c.y} h={c.h} fase={i * 1.3} sentido={c.d as 1 | -1} cor="#16242A" />
            ))}
          </Svg>
        </Cam>
        <Rotulo texto="ILHA DE KONEVETS" cor={L.tinta} />
        {Array.from({ length: 10 }, (_, k) => (k * 9 < tImag ? <Som key={k} arquivo={S.casco(k)} em={k * 9} volume={0.25} /> : null))}
      </AbsoluteFill>
    );
  }
  // o gigante de capuz negro, montado: desenhado em fio dourado (é imaginação)
  const l = f - (tImag - 4);
  const Lq = dur - (tImag - 4);
  const des = prog(l, 6, 46, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: L.fundo }}>
      <Cam dur={Lq} de={1.0} ate={1.14}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 50% 46%, #3E5C66, ${L.fundo} 78%)` }} />
        <Svg>
          <Gigante x={508} y={1000} h={500} contorno={COR.douradoClaro} desenho={des} />
          <Cavalo x={540} y={1262} h={420} cor="#0B1418" fase={0.4} />
          <path d="M-100,1264 L1200,1264" stroke="#DCE6E6" strokeWidth={3} opacity={0.4} />
        </Svg>
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 280 }}>
        <Entra em={tImag + 10}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, color: COR.douradoClaro, textShadow: sombra, textAlign: "center", lineHeight: 1.25 }}>“um gigante de capuz negro”</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={S.pena} em={tImag + 2} volume={0.35} />
    </AbsoluteFill>
  );
};

// ================================================================ 5. Valaam
const CenaValaam: React.FC<PropsCena> = ({ dur }) => (
  <AbsoluteFill>
    <Estampa arquivo="historia/ladoga/valaam-1864-sul.jpg" prop={1390 / 880} dur={dur} de={0.05} ate={0.6} zoom={[1.0, 1.08]} legenda="Valaam, litografia de 1864" />
    <Rotulo texto="MOSTEIRO DE VALAAM" />
    <Som arquivo={SFX.sino} em={8} volume={0.3} />
    <Som arquivo={S.ventoBaixo} em={0} volume={0.3} />
  </AbsoluteFill>
);

// ================================================================ 6. ele escreve: um homem conta a vida num barco
const CenaEscreve: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tHomem = q("homem");
  if (f < tHomem - 4) {
    return (
      <AbsoluteFill style={{ background: "#20140C" }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 42%, #5A3B1E, #1C1108 80%)" }} />
        <Cam dur={tHomem} de={1.0} ate={1.12} dx={40}>
          <Folha style={{ left: 110, right: 110, top: 380, height: 760, transform: "rotate(-1.5deg)" }} cor="#EFE6D2">
            <div style={{ position: "absolute", inset: "70px 64px", fontFamily: TEXTO, fontStyle: "italic", color: PAPEL.tinta }}>
              <Escrita linhas={["Navegávamos pelo", "lago Ládoga, da ilha", "de Konevets rumo", "a Valaam…"]} inicio={4} fim={tHomem - 10} style={{ fontSize: 76, lineHeight: 1.3 }} />
              <div style={{ position: "absolute", left: 0, bottom: 0, fontFamily: TITULO, fontStyle: "normal", fontWeight: 600, fontSize: 24, letterSpacing: "0.2em", color: "#7A6440" }}>A PRIMEIRA FRASE · NOSSA TRADUÇÃO</div>
            </div>
          </Folha>
        </Cam>
        <Som arquivo={S.pena} em={4} volume={0.45} />
      </AbsoluteFill>
    );
  }
  const Lq = dur - (tHomem - 4);
  return (
    <AbsoluteFill>
      <Cam dur={Lq} de={1.14} ate={1.0} dx={-40}>
        <Conves>
          {/* os passageiros sentados, e o gigante de pé, contando */}
          {[150, 280, 800, 930].map((x, i) => (
            <Figura key={i} x={x} y={1296} h={300} pose="casaco" cor="#0E191E" semente={`pass${i}`} balanco={0.6} cabeca={x < 540 ? 10 : -10} />
          ))}
          <Gigante x={540} y={1296} h={600} cor="#0B1418" />
        </Conves>
      </Cam>
      <Som arquivo={S.madeira} em={tHomem - 4} volume={0.3} />
    </AbsoluteFill>
  );
};

// ================================================================ 7. o primeiro título, enviado à revista
const CenaTitulo: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tManda = q("manda");
  const vai = prog(f, Math.max(tManda, dur - 16), dur + 6, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: "#20140C" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 42%, #5A3B1E, #1C1108 80%)" }} />
      <Cam dur={dur} de={1.0} ate={1.1}>
        <div style={{ position: "absolute", left: 150, right: 150, top: 400, height: 760, transform: `translateX(${vai * 1300}px) rotate(${-2 + vai * 10}deg)`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }}>
          <Folha style={{ inset: 0 }} cor="#EFE6D2">
            <div style={{ position: "absolute", inset: 40, border: `3px double ${PAPEL.tinta}` }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: PAPEL.tinta, fontFamily: TITULO }}>
              <div style={{ fontSize: 30, letterSpacing: "0.3em" }}>N. LESKOV</div>
              <div style={{ width: 220, height: 3, background: PAPEL.tinta, margin: "26px 0" }} />
              <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.05, fontStyle: "italic" }}>
                <Escrita linhas={["Telêmaco", "da Terra", "Negra"]} inicio={4} fim={Math.max(30, tManda - 10)} />
              </div>
              <div style={{ width: 220, height: 3, background: PAPEL.tinta, margin: "26px 0" }} />
              <div style={{ fontSize: 28, letterSpacing: "0.26em" }}>MANUSCRITO</div>
            </div>
          </Folha>
        </div>
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1210 }}>
        <Entra em={q("revista") - 2}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.22em", color: "#F1EDE0", textShadow: sombra }}>→ REVISTA O MENSAGEIRO RUSSO</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={S.pena} em={4} volume={0.4} />
      <Som arquivo={SFX.sopro} em={tManda} volume={0.3} />
    </AbsoluteFill>
  );
};

// ================================================================ 8. a recusa (carta de 8 de maio de 1873)
const CenaRecusa: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tInc = q("inconveniente");
  const tCru = q("cru");
  const tr = tremida(f, tInc + 4, 12);
  return (
    <AbsoluteFill style={{ background: "#16110A", transform: `translate(${tr.x}px, ${tr.y}px)` }}>
      <Cam dur={dur} de={0.98} ate={1.1} dy={-30}>
        <Folha style={{ left: 100, right: 100, top: 330, height: 980, transform: "rotate(1deg)" }} cor="#EDE3C9">
          <div style={{ position: "absolute", inset: "56px 60px", color: PAPEL.tinta, fontFamily: TEXTO }}>
            <div style={{ fontFamily: TITULO, fontSize: 30, letterSpacing: "0.22em", textAlign: "right" }}>MOSCOU, 8 DE MAIO DE 1873</div>
            <div style={{ fontStyle: "italic", fontSize: 44, marginTop: 40 }}>Prezado Nikolai Semiónovitch,</div>
            <div style={{ fontStyle: "italic", fontSize: 54, lineHeight: 1.34, marginTop: 34 }}>
              <Escrita linhas={["…chegou-se à conclusão", "de que publicar esta obra", "seria inconveniente."]} inicio={6} fim={tInc + 6} />
            </div>
            <div style={{ fontStyle: "italic", fontSize: 54, lineHeight: 1.34, marginTop: 34, color: PAPEL.vermelho }}>
              <Escrita linhas={["…material cru, para figuras", "por ora muito nebulosas."]} inicio={tCru - 16} fim={dur - 8} corTinta={PAPEL.vermelho} />
            </div>
            <div style={{ position: "absolute", left: 0, bottom: 0, fontFamily: TITULO, fontSize: 24, letterSpacing: "0.2em", color: "#7A6440" }}>CARTA DA REDAÇÃO · TRADUÇÃO NOSSA</div>
          </div>
        </Folha>
      </Cam>
      <Carimbo texto="RECUSADO" em={tInc + 4} x={760} y={480} giro={10} tamanho={64} />
      <Som arquivo={SFX.pagina} em={0} volume={0.45} />
      <Som arquivo={S.carimbo} em={tInc + 4} volume={0.9} />
    </AbsoluteFill>
  );
};

// ================================================================ 9. nem um tostão
const CenaPobre: React.FC<PropsCena> = ({ dur }) => {
  const f = useCurrentFrame();
  const vela = 0.85 + 0.1 * Math.sin(f / 9) + 0.05 * Math.sin(f / 4.3);
  const cai = prog(f, 4, 24, Easing.in(Easing.quad));
  return (
    <AbsoluteFill style={{ background: "#0E0A06" }}>
      <Cam dur={dur} de={1.04} ate={1.16}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 36% at 50% 44%, rgba(255,200,120,${0.4 * vela}), #0E0A06 78%)` }} />
        <Svg>
          <rect x={-100} y={1100} width={1300} height={20} fill="#050302" />
          {/* a vela */}
          <rect x={520} y={860} width={40} height={240} fill="#E9DDBE" />
          <path d={`M540,${760 - vela * 10} C${520 - vela * 4},810 524,846 540,860 C556,846 ${560 + vela * 4},810 540,${760 - vela * 10} Z`} fill="#FFD58A" />
          {/* o pires vazio; a última moeda rola para fora do quadro */}
          <ellipse cx={300} cy={1096} rx={110} ry={16} fill="none" stroke="#C9B894" strokeWidth={6} />
          <g transform={`translate(${760 + cai * 500},${1070}) rotate(${cai * 540})`}>
            <circle r={26} fill="none" stroke={COR.dourado} strokeWidth={7} />
            <line x1={-12} y1={0} x2={12} y2={0} stroke={COR.dourado} strokeWidth={5} />
          </g>
        </Svg>
      </Cam>
      <Rotulo texto="NEM UM TOSTÃO" cor={COR.douradoClaro} y={300} em={2} />
      <Som arquivo={S.moeda} em={6} volume={0.5} />
    </AbsoluteFill>
  );
};

// ================================================================ 10. o jornal, em pedaços; o novo nome
const CenaJornal: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tNome = q("outro");
  if (f < tNome - 4) {
    return (
      <AbsoluteFill style={{ background: "#2A2118" }}>
        <Cam dur={tNome} de={1.0} ate={1.1}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 64, letterSpacing: "0.1em", color: "#F1EDE0" }}>JORNAL RÚSSKI MIR</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 384, textAlign: "center", fontFamily: TITULO, fontSize: 30, letterSpacing: "0.3em", color: COR.dourado }}>OUTUBRO — NOVEMBRO DE 1873</div>
          {/* dezessete pedaços: tiras de jornal que vão chegando */}
          {Array.from({ length: 17 }, (_, i) => {
            const u = prog(f, 6 + i * 3.4, 20 + i * 3.4, Easing.out(Easing.cubic));
            const col = i % 6;
            const lin = Math.floor(i / 6);
            return (
              <div key={i} style={{ position: "absolute", left: 96 + col * 150, top: 500 + lin * 290, width: 132, height: 260, transform: `translateY(${(1 - u) * 1500}px) rotate(${(random(`j${i}`) - 0.5) * 6}deg)`, boxShadow: "0 8px 18px rgba(0,0,0,0.5)" }}>
                <Folha style={{ inset: 0 }} cor="#E9E2D0" borda={0.2}>
                  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
                    {Array.from({ length: 13 }, (_, k) => (
                      <line key={k} x1="10%" y1={50 + k * 15} x2={`${72 + random(`t${i}${k}`) * 18}%`} y2={50 + k * 15} stroke={PAPEL.tinta} strokeWidth={3} opacity={0.35} />
                    ))}
                  </svg>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 8, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 26, color: PAPEL.vermelho }}>{i + 1}</div>
                </Folha>
              </div>
            );
          })}
        </Cam>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Som key={k} arquivo={SFX.pagina} em={10 + k * 10} volume={0.25} />
        ))}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 40%, #3E5C66, ${L.fundo} 78%)` }}>
      <Svg>
        <Agua y={1150} linhas={8} passo={34} />
      </Svg>
      <Poeira n={50} semente="titulo-peregrino" cor="#DCE6E6" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 420 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 32, letterSpacing: "0.3em", color: COR.douradoClaro, marginBottom: 14, opacity: prog(f, tNome, tNome + 12) }}>O NOVO NOME</div>
        <TituloFenda texto="O Peregrino" inicio={tNome - 2} tamanho={150} cor={COR.dourado} italico passo={1.6} />
        <TituloFenda texto="Encantado" inicio={tNome + 12} tamanho={150} cor={COR.dourado} italico passo={1.6} />
      </AbsoluteFill>
      <Som arquivo={SFX.sino} em={tNome} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 11. contas enfiadas num fio
const NOMES_CONTAS = ["o servo", "o cavalo", "a estepe", "a fuga", "a cigana", "a guerra", "o mosteiro"];
const Fio: React.FC<{ f: number; dur: number; nomes?: string[]; destaque?: number }> = ({ f, dur, nomes = NOMES_CONTAS, destaque = -1 }) => {
  const fio = "M-100,900 C200,760 420,1040 640,880 C820,760 960,900 1200,820";
  return (
    <Svg>
      <path d={fio} fill="none" stroke={L.tinta} strokeWidth={5} />
      {nomes.map((n, i) => {
        // cada conta desliza pelo fio, sem parar
        const u = ((i / nomes.length + f / (dur * 2.2)) % 1);
        const x = -60 + u * 1200;
        const y = 900 - 80 * Math.sin((x / 1080) * Math.PI * 2.2) * 0.9 + (x / 1080) * -40;
        const r = i === destaque ? 74 : 60;
        return (
          <g key={n} transform={`translate(${x},${y})`}>
            <circle r={r} fill={i % 2 ? "#8E2B1E" : "#3E5C66"} stroke={L.tinta} strokeWidth={5} />
            <circle r={r - 14} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
            <text y={r + 44} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={34} fill={L.tinta}>{n}</text>
          </g>
        );
      })}
    </Svg>
  );
};
const CenaContas: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#EDE3C9" }}>
      <Folha style={{ inset: -60 }} cor="#EDE3C9" borda={0.3} />
      <Cam dur={dur} de={1.0} ate={1.1}>
        <Fio f={f} dur={dur} />
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={q("contas") - 4}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 60, color: PAPEL.tinta, textAlign: "center", lineHeight: 1.2 }}>“contas enfiadas<br />num fio”</div>
        </Entra>
        <Entra em={q("contas") + 10}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.24em", color: "#7A6440", marginTop: 16 }}>N. MIKHAILÓVSKI, CRÍTICO</div>
        </Entra>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ================================================================ 12. a defesa: três nomes
const TRES = ["Dom Quixote", "Telêmaco", "Tchítchikov"];
const CenaDefesa: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tempos = [q("Quixote") - 6, q("Telêmaco") - 4, q("Tchítchikov") - 4];
  return (
    <AbsoluteFill style={{ background: L.fundo }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at 50% 44%, #2F4A54, ${L.fundo} 80%)` }} />
      <Cam dur={dur} de={1.0} ate={1.1}>
        {TRES.map((n, i) => {
          const u = prog(f, tempos[i], tempos[i] + 14, Easing.out(Easing.cubic));
          return (
            <div key={n} style={{ position: "absolute", left: 150, right: 150, top: 520 + i * 250, height: 200, transform: `translateX(${(1 - u) * (i % 2 ? 1300 : -1300)}px) rotate(${(i - 1) * 2}deg)`, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
              <Folha style={{ inset: 0 }} cor="#EFE6D2">
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITULO, fontWeight: 700, fontStyle: "italic", fontSize: 92, color: PAPEL.tinta }}>
                  E {n}?
                </div>
              </Folha>
            </div>
          );
        })}
      </Cam>
      <Rotulo texto="LESKOV RESPONDE · CARTA DE 1874" em={2} />
      {tempos.map((t, k) => (
        <Som key={k} arquivo={SFX.pagina} em={t} volume={0.4} />
      ))}
    </AbsoluteFill>
  );
};

// ================================================================ 13. o herói e o morto
const CenaHeroi: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tMorto = q("morto");
  const fant = prog(f, tMorto - 6, tMorto + 20);
  return (
    <AbsoluteFill>
      <Cam dur={dur} de={1.0} ate={1.14} dx={40}>
        <Conves escuro={0.55}>
          <Gigante x={430} y={1296} h={640} cor="#070E11" />
          {/* o morto, em sonho: um monge em fio claro */}
          <g opacity={fant} transform={`translate(${760 + Math.sin(f / 20) * 8},${1200 + Math.cos(f / 17) * 10})`}>
            <Gigante x={0} y={0} h={420} contorno="#DCE6E6" desenho={fant} />
          </g>
        </Conves>
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 280 }}>
        <Entra em={q("Iván") - 2}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 72, color: "#F1EDE0", textShadow: sombra }}>Iván Severiánitch</div>
        </Entra>
        <Entra em={q("servo") - 2}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", color: COR.douradoClaro, background: "rgba(20,36,43,0.82)", padding: "6px 22px 8px", marginTop: 8 }}>NASCEU SERVO</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={S.ventoBaixo} em={0} volume={0.35} />
      <Som arquivo={SFX.soproLongo} em={tMorto - 6} volume={0.2} />
    </AbsoluteFill>
  );
};

// ================================================================ 14. a profecia
const CenaProfecia: React.FC<PropsCena> = ({ dur }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: suave });
  return (
    <AbsoluteFill style={{ background: L.fundo }}>
      {/* continua do quadro final da cena anterior (escala 1.14) e segue até o morto */}
      <AbsoluteFill style={{ transform: `translate(${20 - u * 110}px, ${u * 90}px) scale(${1.14 + u * 0.08})`, transformOrigin: "50% 45%" }}>
        <Conves escuro={0.55 + 0.25 * prog(f, 0, 30)}>
          <Gigante x={430} y={1296} h={640} cor="#070E11" />
          <g transform={`translate(${760 + Math.sin(f / 20) * 8},${1200 + Math.cos(f / 17) * 10})`}>
            <Gigante x={0} y={0} h={420} contorno="#DCE6E6" />
          </g>
        </Conves>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,36,43,0.9) 0%, rgba(20,36,43,0.75) 34%, rgba(20,36,43,0) 52%)", opacity: prog(f, 0, 24) }} />
      <AbsoluteFill style={{ padding: "290px 70px 0" }}>
        <Palavras texto={"“Você vai perecer\nmuitas vezes e\n*nunca vai perecer.*”"} inicio={2} passo={6} tamanho={92} fonte="titulo" cor="#F1EDE0" corDestaque={COR.dourado} alinhamento="center" entrelinha={1.12} />
      </AbsoluteFill>
      <Som arquivo={S.ventoBaixo} em={0} volume={0.3} />
    </AbsoluteFill>
  );
};

// ================================================================ 15. hoje: o ponto mais alto
const CenaHoje: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const sobe = prog(f, q("arte") - 10, q("arte") + 10);
  return (
    <AbsoluteFill>
      <Estampa arquivo="historia/ladoga/valaam-1889-sul.jpg" prop={1436 / 882} dur={dur} de={0.75} ate={0.3} zoom={[1.0, 1.08]} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 940, height: 330, transform: `translateX(${(1 - sobe) * 1200}px) rotate(-1deg)`, boxShadow: "0 24px 50px rgba(0,0,0,0.55)" }}>
        <Folha style={{ inset: 0 }} cor="#EFE6D2">
          <div style={{ position: "absolute", inset: "30px 44px", display: "flex", flexDirection: "column", justifyContent: "center", color: PAPEL.tinta }}>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, lineHeight: 1.24 }}>“Aqui a sua arte de narrar chega ao ponto mais alto.”</div>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.18em", color: "#7A6440", marginTop: 16 }}>D. S. MIRSKY, HISTÓRIA DA LITERATURA RUSSA</div>
          </div>
        </Folha>
      </div>
      <Som arquivo={SFX.pagina} em={q("arte") - 10} volume={0.4} />
    </AbsoluteFill>
  );
};

// ================================================================ 16. o livro e 17. a chamada
const CenaLivroP: React.FC<PropsCena> = ({ livro, q }) => {
  const f = useCurrentFrame();
  if (!livro) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at ${50 + Math.sin(f / 40) * 6}% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.2} angulo={14} x={55} />
      <Poeira n={45} semente="livro-peregrino" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Livro3D livro={livro as Livro} src={capaLocal(livro as Livro)} largura={520} inicio={0} angulo={32} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1250 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.2em", color: COR.dourado, opacity: prog(f, q("traduzimos") - 4, q("traduzimos") + 10), textAlign: "center" }}>TRADUÇÃO DIRETA DO RUSSO · TEXTO DE 1873</div>
      </AbsoluteFill>
      <Som arquivo={SFX.livro} em={20} volume={0.5} />
    </AbsoluteFill>
  );
};

const CenaChamadaP: React.FC<PropsCena> = ({ b, livro, dur }) => {
  const f = useCurrentFrame();
  const sai = 1 - prog(f, dur - 16, dur - 8);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.18} angulo={14} x={55} />
      <Poeira n={45} semente="chamada-peregrino" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560, transform: `scale(${1 + f * 0.0008})`, opacity: sai }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, letterSpacing: "0.3em", color: COR.papel, opacity: prog(f, 0, 10) }}>COMENTE</div>
        <div style={{ marginTop: 26, padding: "16px 44px 22px", border: `4px solid ${COR.dourado}`, boxShadow: `0 0 ${30 + 20 * Math.sin(f / 8)}px rgba(215,165,91,0.35)`, fontFamily: TITULO, fontWeight: 700, fontSize: 104, letterSpacing: "0.06em", color: COR.dourado, opacity: prog(f, 2, 12), transform: `scale(${1.2 - 0.2 * prog(f, 2, 14)})` }}>{String(b.palavra ?? "")}</div>
        <div style={{ fontFamily: TEXTO, fontSize: 44, color: "#DDD3BC", marginTop: 34, opacity: prog(f, 8, 18) }}>e receba o link da amostra grátis no direct</div>
        {livro ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 36, letterSpacing: "0.2em", color: COR.dourado, marginTop: 46, opacity: prog(f, 14, 24) }}>OU Nº {livro.numero} NO LINK DA BIO</div> : null}
      </AbsoluteFill>
      <Som arquivo={SFX.sino} em={0} volume={0.2} />
    </AbsoluteFill>
  );
};

export const CENAS_PEREGRINO: Record<string, React.FC<PropsCena>> = {
  lago: CenaLago,
  leskov: CenaLeskov,
  laco: CenaLaco,
  cavalos: CenaCavalos,
  valaam: CenaValaam,
  escreve: CenaEscreve,
  titulo: CenaTitulo,
  recusa: CenaRecusa,
  pobre: CenaPobre,
  jornal: CenaJornal,
  contas: CenaContas,
  defesa: CenaDefesa,
  heroi: CenaHeroi,
  profecia: CenaProfecia,
  hoje: CenaHoje,
  livro: CenaLivroP,
  chamada: CenaChamadaP,
};
