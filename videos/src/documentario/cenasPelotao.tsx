import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Feixes, Poeira } from "../doc/efeitos";
import { Petersburgo } from "../doc/Petersburgo";
import { SFX } from "../doc/som";
import { Som } from "./som";
import { COR, TEXTO, TITULO, clamp } from "../doc/tema";
import { TituloFenda } from "../doc/tipografia";
import type { PropsCena } from "./Documentario";
import { CeuGeada, Carimbo, Escrita, Fibra, Figura, Folha, Multidao, Neve, PAPEL, Palco, Plano, mola, prog, suave, tremida } from "./papel";

// Cenas do piloto "Um minuto de vida" (22/12/1849). Mundo de papel recortado:
// silhuetas em camadas, documentos e retratos de época como papéis dentro dele.
// Alterna escuro (noite, praça, cela) e claro (carta, mapa, sentença).

const SOM = {
  relogio: "audio/sfx/doc/relogio.ogg",
  pena: "audio/sfx/doc/pena.ogg",
  porta: "audio/sfx/doc/porta-cela.ogg",
  carruagem: "audio/sfx/doc/carruagem.ogg",
  vento: "audio/sfx/doc/vento.ogg",
  ventoCela: "audio/sfx/doc/vento-cela.ogg",
  carimbo: "audio/sfx/doc/carimbo.ogg",
  espada: "audio/sfx/doc/espada.ogg",
  cao: "audio/sfx/doc/cao-da-arma.ogg",
  cao2: "audio/sfx/doc/cao-da-arma-2.ogg",
  coracao: "audio/sfx/doc/coracao.ogg",
  tambor: "audio/sfx/doc/tambor.ogg",
  corrente: "audio/sfx/doc/corrente.ogg",
} as const;

const Rico: React.FC<{ t: string; cor?: string }> = ({ t, cor = COR.dourado }) => (
  <>{t.split("*").map((x, i) => (i % 2 ? <i key={i} style={{ color: cor }}>{x}</i> : <React.Fragment key={i}>{x}</React.Fragment>))}</>
);

const sombraTexto = "0 3px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)";

/** Texto que entra do desfoque, subindo. */
const Entra: React.FC<{ em: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number }> = ({ em, children, style, dur = 14 }) => {
  const f = useCurrentFrame();
  const u = prog(f, em, em + dur);
  return <div style={{ opacity: u, transform: `translateY(${(1 - u) * 26}px)`, filter: `blur(${(1 - u) * 8}px)`, ...style }}>{children}</div>;
};

/** Retrato de Dostoiévski (Trutóvski, 1847) em duotom. */
const RetratoD: React.FC<{ style?: React.CSSProperties; duotom?: boolean }> = ({ style, duotom = true }) => (
  <div style={{ position: "absolute", overflow: "hidden", ...style }}>
    <Img src={staticFile("autores/dostoievski.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%", filter: "grayscale(1) contrast(1.2)" }} />
    {duotom ? (
      <>
        <AbsoluteFill style={{ background: COR.verde, mixBlendMode: "lighten" }} />
        <AbsoluteFill style={{ background: COR.dourado, mixBlendMode: "multiply" }} />
      </>
    ) : (
      <AbsoluteFill style={{ background: "#C9A877", mixBlendMode: "multiply", opacity: 0.55 }} />
    )}
  </div>
);

// ================================================================ 1. relógio
const ROMANOS = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
const Relogio: React.FC<{ seg: number; arco: number; r?: number }> = ({ seg, arco, r = 330 }) => {
  const a = (seg / 60) * 360;
  const arcoAng = arco * 360;
  const arc = (ang: number, rr: number) => {
    const rad = ((ang - 90) * Math.PI) / 180;
    return [rr * Math.cos(rad), rr * Math.sin(rad)];
  };
  const [ax, ay] = arc(arcoAng, r * 0.86);
  return (
    <svg width={r * 2 + 120} height={r * 2 + 200} viewBox={`${-r - 60} ${-r - 140} ${r * 2 + 120} ${r * 2 + 200}`} style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="caixa" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#F6DFA6" />
          <stop offset="45%" stopColor="#C8954A" />
          <stop offset="100%" stopColor="#5E3F16" />
        </radialGradient>
        <radialGradient id="mostrador" cx="45%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#F7F0DE" />
          <stop offset="100%" stopColor="#D9CBA8" />
        </radialGradient>
      </defs>
      {/* argola e coroa */}
      <circle cx={0} cy={-r - 78} r={34} fill="none" stroke="url(#caixa)" strokeWidth={12} />
      <rect x={-26} y={-r - 52} width={52} height={40} rx={8} fill="url(#caixa)" />
      <circle cx={0} cy={0} r={r + 28} fill="url(#caixa)" />
      <circle cx={0} cy={0} r={r + 8} fill="#3A2A12" opacity={0.5} />
      <circle cx={0} cy={0} r={r} fill="url(#mostrador)" />
      {/* minutos */}
      {Array.from({ length: 60 }, (_, i) => {
        const [x1, y1] = arc(i * 6, r * 0.93);
        const [x2, y2] = arc(i * 6, r * (i % 5 ? 0.89 : 0.84));
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={PAPEL.tinta} strokeWidth={i % 5 ? 2 : 5} />;
      })}
      {ROMANOS.map((n, i) => {
        const [x, y] = arc(i * 30, r * 0.7);
        return (
          <text key={n} x={x} y={y + 18} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontWeight={600} fontSize={56} fill={PAPEL.tinta}>
            {n}
          </text>
        );
      })}
      {/* o último minuto: arco dourado que se consome */}
      {arco > 0.001 ? (
        <path d={`M0,${-r * 0.86} A${r * 0.86},${r * 0.86} 0 ${arcoAng > 180 ? 1 : 0} 1 ${ax},${ay}`} fill="none" stroke={COR.dourado} strokeWidth={22} strokeLinecap="round" opacity={0.85} />
      ) : null}
      {/* ponteiros: quase oito horas */}
      <g transform="rotate(237)">
        <path d="M-9,10 L0,-170 L9,10 Z" fill={PAPEL.tinta} />
      </g>
      <g transform={`rotate(${354 + seg * 0.1})`}>
        <path d="M-6,14 L0,-260 L6,14 Z" fill={PAPEL.tinta} />
      </g>
      <g transform={`rotate(${a})`}>
        <line x1={0} y1={40} x2={0} y2={-290} stroke={PAPEL.vermelho} strokeWidth={4} />
        <circle cx={0} cy={0} r={13} fill={PAPEL.vermelho} />
      </g>
      <circle cx={0} cy={0} r={5} fill="#F6DFA6" />
    </svg>
  );
};

const CenaRelogio: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tMin = q("minuto");
  // ponteiro de segundos: um passo por segundo (tique), com recuo de mola
  const passo = Math.floor(f / 30);
  const fr = (f % 30) / 30;
  const seg = passo + interpolate(fr, [0, 0.12, 0.2], [0, 1.08, 1], clamp);
  const arco = interpolate(f, [tMin - 6, tMin + 16], [0, 1], { ...clamp, easing: mola }) * (1 - (f - tMin) / 1800);
  const tNome = q("Fiódor");
  // até o nome: o relógio inteiro, girando; no nome, corte para o mostrador de perto
  const perto = f >= tNome;
  const cam = perto
    ? { x: interpolate(f, [tNome, dur], [-40, 30]), y: interpolate(f, [tNome, dur], [-180, -240]), zoom: interpolate(f, [tNome, dur], [1.55, 1.85], { ...clamp, easing: suave }) }
    : { x: interpolate(f, [0, tNome], [60, -30]), y: interpolate(f, [0, tNome], [60, -40]), zoom: interpolate(f, [0, tNome], [0.82, 1.08], { ...clamp, easing: suave }) };
  return (
    <Palco camera={cam} fundo={COR.verdeFundo}>
      <Plano z={3}>
        <RetratoD style={{ left: 140, right: 140, top: 160, bottom: 560, opacity: 0.32, borderRadius: "50%" }} />
      </Plano>
      <Plano z={2}>
        <Poeira n={50} semente="relogio" />
      </Plano>
      <Plano z={1} sombra={22}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 0 }}>
          <div style={{ transform: `scale(0.9) rotate(${interpolate(f, [0, dur], [-14, 8])}deg)` }}>
            <Relogio seg={seg} arco={arco} />
          </div>
        </AbsoluteFill>
      </Plano>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 210 }}>
        <Entra em={0} dur={10}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.32em", color: COR.douradoClaro, textShadow: sombraTexto }}>22 DE DEZEMBRO</div>
        </Entra>
        <TituloFenda texto="1849" inicio={q("mil") - 4} tamanho={200} cor={COR.dourado} passo={3} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1250 }}>
        <Entra em={tNome}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 52, color: COR.papel, textShadow: sombraTexto, background: "rgba(4,21,15,0.7)", padding: "4px 26px 10px", borderRadius: 14 }}>Fiódor Dostoiévski, 28 anos</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SOM.relogio} em={0} volume={0.55} />
      <Som arquivo={SFX.sino} em={tMin} volume={0.18} />
    </Palco>
  );
};

// ================================================================ 2. carta
const CenaCarta: React.FC<PropsCena> = ({ dur }) => {
  const f = useCurrentFrame();
  const cam = { x: interpolate(f, [0, dur], [-60, 50]), y: interpolate(f, [0, dur], [40, -30]), zoom: interpolate(f, [0, dur], [0.98, 1.16]), giro: interpolate(f, [0, dur], [-3, 1]) };
  return (
    <Palco camera={cam} fundo="#2A1E10">
      <Plano z={1.6}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 70% 30%, #6B4A22, #1E150B 75%)" }} />
      </Plano>
      <Plano z={1} sombra={26}>
        <Folha style={{ left: 70, right: 70, top: 220, bottom: 560, transform: "rotate(-2deg)" }}>
          <div style={{ position: "absolute", left: 80, right: 70, top: 90, fontFamily: TEXTO, fontStyle: "italic" }}>
            <Escrita linhas={["Fortaleza de Pedro e Paulo,", "22 de dezembro."]} inicio={0} fim={30} style={{ fontSize: 46, lineHeight: 1.35, textAlign: "right" }} />
            <div style={{ height: 70 }} />
            <Escrita linhas={["Irmão, meu querido", "amigo! Tudo está", "decidido!"]} inicio={26} fim={Math.max(60, dur - 10)} style={{ fontSize: 92, lineHeight: 1.18 }} />
          </div>
          <div style={{ position: "absolute", left: 80, right: 70, bottom: 70, fontFamily: TITULO, fontWeight: 600, fontSize: 28, letterSpacing: "0.24em", textTransform: "uppercase", color: "#7A6440" }}>
            carta ao irmão Mikhail · tradução nossa
          </div>
        </Folha>
      </Plano>
      <Plano z={0.7}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 35% at 75% 25%, rgba(255,214,150,0.35), rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />
      </Plano>
      <Som arquivo={SOM.pena} em={0} volume={0.5} />
      <Som arquivo={SFX.pagina} em={0} volume={0.35} />
    </Palco>
  );
};

// ================================================================ 3. rebobina
const MESES = ["DEZ", "NOV", "OUT", "SET", "AGO", "JUL", "JUN", "MAI", "ABR"];
const CenaRebobina: React.FC<PropsCena> = ({ dur }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [2, dur - 12], [0, MESES.length - 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const k = Math.floor(u);
  const fr = u - k;
  const dia = Math.round(interpolate(u, [0, MESES.length - 1], [22, 23]));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${COR.verdeMedio}, ${COR.verdeFundo} 75%)` }}>
      <Poeira n={40} semente="rebobina" deriva={-f * 30} />
      {/* rastros de folhas de calendário voando para trás */}
      {MESES.slice(0, k + 1).map((m, i) => {
        const idade = u - i;
        return (
          <div key={m} style={{ position: "absolute", left: 540, top: 820, transform: `translate(-50%,-50%) translateX(${-idade * 260}px) rotate(${-idade * 12}deg) scale(${1 - idade * 0.08})`, opacity: Math.max(0, 0.35 - idade * 0.08), width: 520, height: 600, background: PAPEL.claro, borderRadius: 10 }} />
        );
      })}
      <div style={{ position: "absolute", left: 540, top: 820, transform: "translate(-50%,-50%)", width: 560, height: 640, background: PAPEL.claro, borderRadius: 12, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", overflow: "hidden" }}>
        <div style={{ height: 120, background: PAPEL.vermelho, color: PAPEL.claro, fontFamily: TITULO, fontWeight: 700, fontSize: 64, letterSpacing: "0.3em", display: "flex", alignItems: "center", justifyContent: "center" }}>1849</div>
        <div style={{ position: "relative", height: 520, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: `translateY(${-(k + fr) * 520}px)` }}>
            {MESES.map((m, i) => (
              <div key={m} style={{ height: 520, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: PAPEL.tinta }}>
                <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 280, lineHeight: 0.9, fontVariantNumeric: "lining-nums" }}>{i === MESES.length - 1 ? dia : 22}</div>
                <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 90, letterSpacing: "0.25em" }}>{m}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Som arquivo={SFX.soproLongo} em={0} volume={0.35} />
      {MESES.slice(1).map((m, i) => (
        <Som key={m} arquivo={SFX.pagina} em={2 + ((i + 0.5) / (MESES.length - 1)) * (dur - 14)} volume={0.18} />
      ))}
    </AbsoluteFill>
  );
};

// ================================================================ 4. preso
const CenaPreso: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tPreso = q("preso");
  const tr = tremida(f, tPreso + 4, 10);
  const entra = prog(f, 0, 18);
  return (
    <AbsoluteFill style={{ transform: `translate(${tr.x}px,${tr.y}px)` }}>
      <Petersburgo paleta="noite" zoom={[1.0, 1.32]} pan={[120, -160]} acesas={0.25} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,10,7,0.1), rgba(2,10,7,0.65))" }} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 560, height: 560, transform: `translateY(${(1 - entra) * 700}px) rotate(${-3 + entra * 1.5}deg)`, boxShadow: "0 30px 70px rgba(0,0,0,0.7)" }}>
        <Folha style={{ inset: 0 }} cor="#E8DDC3">
          <div style={{ position: "absolute", left: 60, right: 60, top: 54, fontFamily: "'Courier New', monospace", color: PAPEL.tinta, fontSize: 36, lineHeight: 1.6 }}>
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 40, letterSpacing: "0.3em", borderBottom: `2px solid ${PAPEL.tinta}`, paddingBottom: 10, marginBottom: 20 }}>FICHA</div>
            <Escrita linhas={["Fiódor M. Dostoiévski", "28 anos, escritor", "círculo de Petrachévski", "23 de abril de 1849"]} inicio={8} fim={Math.min(dur - 8, 90)} corTinta={PAPEL.tinta} />
          </div>
          <Carimbo texto="PRESO" em={tPreso + 4} x={330} y={420} giro={-10} tamanho={96} />
        </Folha>
      </div>
      <Som arquivo={SFX.sopro} em={0} volume={0.25} />
      <Som arquivo={SOM.carimbo} em={tPreso + 4} volume={0.9} />
    </AbsoluteFill>
  );
};

// ================================================================ 5. cela
const CenaCela: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const cam = { x: interpolate(f, [0, dur], [70, -60]), y: interpolate(f, [0, dur], [-40, 40]), zoom: interpolate(f, [0, dur], [1.32, 1.02], { ...clamp, easing: suave }) };
  const riscos = Math.floor(interpolate(f, [6, dur - 14], [0, 40], clamp));
  const tOito = q("Oito");
  return (
    <Palco camera={cam} fundo="#0B1210">
      <Plano z={1.4}>
        {/* parede de pedra */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 30 }, (_, r) =>
            Array.from({ length: 6 }, (_, c) => (
              <rect key={`${r}-${c}`} x={c * 200 - (r % 2) * 100 - 40} y={r * 70 - 40} width={196} height={66} rx={8} fill={`rgb(${22 + random(`p${r}${c}`) * 14},${30 + random(`q${r}${c}`) * 12},${27 + random(`s${r}${c}`) * 10})`} />
            )),
          )}
        </svg>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 62% 26%, rgba(170,200,205,0.22), rgba(0,0,0,0.75) 80%)" }} />
      </Plano>
      <Plano z={1.2}>
        {/* janela gradeada alta */}
        <div style={{ position: "absolute", left: 560, top: 300, width: 220, height: 200, background: "linear-gradient(180deg, #B9CBD0, #7E9AA0)", boxShadow: "0 0 80px rgba(185,203,208,0.5)" }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: "absolute", left: 30 + i * 52, top: 0, width: 12, height: 200, background: "#0B1210" }} />
          ))}
        </div>
        <Feixes cor="#BFD3D8" forca={0.28} angulo={-22} x={52} />
        <Poeira n={70} semente="cela" cor="#D8E4E6" forca={0.8} />
      </Plano>
      <Plano z={1}>
        {/* riscos na parede: dias contados */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: riscos }, (_, i) => {
            const g = Math.floor(i / 5);
            const j = i % 5;
            const x = 150 + (g % 4) * 120 + j * 18;
            const y = 900 + Math.floor(g / 4) * 120;
            return j === 4 ? (
              <line key={i} x1={x - 80} y1={y + 70} x2={x + 6} y2={y + 10} stroke="#B9AE93" strokeWidth={5} opacity={0.75} />
            ) : (
              <line key={i} x1={x} y1={y} x2={x - 4} y2={y + 80} stroke="#B9AE93" strokeWidth={5} opacity={0.75} />
            );
          })}
        </svg>
      </Plano>
      <Plano z={0.8} sombra={10}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* o preso sentado no catre, de costas para a parede */}
          <rect x={560} y={1330} width={420} height={40} fill="#020806" />
          <g transform="translate(760,1340)">
            <Figura x={0} y={0} h={300} pose="pe" cor="#020806" inclina={-4} balanco={1} semente="cela" />
          </g>
        </svg>
      </Plano>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560 }}>
        <Entra em={tOito}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 170, color: COR.dourado, textShadow: sombraTexto, lineHeight: 1 }}>8 meses</div>
        </Entra>
        <Entra em={q("sozinho")}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 54, color: COR.papel, textShadow: sombraTexto, marginTop: 10 }}>na solitária</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SOM.porta} em={0} volume={0.7} />
      <Som arquivo={SOM.ventoCela} em={0} volume={0.35} />
    </Palco>
  );
};

// ================================================================ 6. mapa
// rota da fortaleza à praça (três curvas de Bézier), amostrada por comprimento de arco
const SEGS: number[][] = [
  [470, 640, 480, 720, 560, 760, 600, 820],
  [600, 820, 650, 900, 560, 980, 590, 1080],
  [590, 1080, 615, 1170, 690, 1220, 680, 1330],
];
const ROTA = "M470,640 C480,720 560,760 600,820 C650,900 560,980 590,1080 C615,1170 690,1220 680,1330";
const bez = (s: number[], t: number) => {
  const m = 1 - t;
  return [m * m * m * s[0] + 3 * m * m * t * s[2] + 3 * m * t * t * s[4] + t * t * t * s[6], m * m * m * s[1] + 3 * m * m * t * s[3] + 3 * m * t * t * s[5] + t * t * t * s[7]];
};
const AMOSTRAS = (() => {
  const pts: number[][] = [];
  SEGS.forEach((sg) => {
    for (let i = 0; i <= 60; i++) pts.push(bez(sg, i / 60));
  });
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, acc, total: acc[acc.length - 1] };
})();
const pontoNaRota = (u: number) => {
  const alvo = u * AMOSTRAS.total;
  const i = Math.max(1, AMOSTRAS.acc.findIndex((a) => a >= alvo));
  const [a, b] = [AMOSTRAS.pts[i - 1], AMOSTRAS.pts[i] ?? AMOSTRAS.pts[i - 1]];
  const k = (alvo - AMOSTRAS.acc[i - 1]) / Math.max(1e-6, AMOSTRAS.acc[i] - AMOSTRAS.acc[i - 1]);
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k };
};
const CenaMapa: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [8, dur - 10], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pt = pontoNaRota(u);
  const cam = { x: (pt.x - 560) * 0.5, y: (pt.y - 980) * 0.6, zoom: interpolate(f, [0, dur], [1.25, 1.45], { ...clamp, easing: suave }) };
  const tPraca = q("praça");
  return (
    <Palco camera={cam} fundo={PAPEL.claro}>
      <Plano z={1}>
        <Folha style={{ inset: -300 }} cor="#ECE2C8" borda={0.2} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* quadras da cidade (traço estilizado, não é cartografia exata) */}
          {Array.from({ length: 22 }, (_, i) => (
            <line key={`h${i}`} x1={120} y1={880 + i * 40} x2={980} y2={860 + i * 40 + Math.sin(i) * 10} stroke="#B9A983" strokeWidth={1.5} opacity={0.6} />
          ))}
          {Array.from({ length: 18 }, (_, i) => (
            <line key={`v${i}`} x1={140 + i * 48} y1={860} x2={120 + i * 50} y2={1760} stroke="#B9A983" strokeWidth={1.5} opacity={0.5} />
          ))}
          {/* o Neva */}
          <path d="M-200,560 C100,600 260,520 420,560 C560,600 700,700 900,690 C1000,685 1100,640 1300,660 L1300,800 C1100,780 1000,820 900,830 C700,840 560,740 420,710 C260,680 100,760 -200,720 Z" fill="#A9BFC4" stroke="#3E5C66" strokeWidth={3} />
          {Array.from({ length: 8 }, (_, k) => (
            <path key={k} d={`M${-100 + k * 20},${620 + k * 12} C200,${640 + k * 10} 400,${600 + k * 14} 700,${730 + k * 6}`} fill="none" stroke="#3E5C66" strokeWidth={1.2} opacity={0.35} />
          ))}
          {/* ilha e fortaleza em estrela */}
          <ellipse cx={450} cy={600} rx={150} ry={60} fill="#D8CBA8" stroke="#3E5C66" strokeWidth={3} />
          <path d="M360,600 L392,566 L430,580 L462,550 L500,575 L540,568 L536,602 L512,630 L470,640 L430,628 L392,636 Z" fill="#8E7B55" stroke={PAPEL.tinta} strokeWidth={3} />
          {/* a praça Semiónovski: o grande campo de desfiles */}
          <rect x={590} y={1320} width={230} height={170} fill="#D9CDB0" stroke={PAPEL.tinta} strokeWidth={3} strokeDasharray="10 6" />
          {/* rota */}
                    <path d={ROTA} fill="none" stroke={PAPEL.vermelho} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - u} />
          <g transform={`translate(${pt.x},${pt.y})`}>
            <circle r={26} fill={PAPEL.vermelho} opacity={0.18} />
            {/* carruagem: caixa e rodas */}
            <rect x={-20} y={-18} width={40} height={24} rx={5} fill={PAPEL.tinta} />
            <circle cx={-12} cy={10} r={8} fill="none" stroke={PAPEL.tinta} strokeWidth={4} />
            <circle cx={12} cy={10} r={8} fill="none" stroke={PAPEL.tinta} strokeWidth={4} />
          </g>
          <text x={570} y={545} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontWeight={700} fontSize={34} fill={PAPEL.tinta}>Fortaleza de Pedro e Paulo</text>
          <text x={940} y={770} textAnchor="end" fontFamily="'Cormorant Garamond', serif" fontStyle="italic" fontSize={34} fill="#3E5C66">rio Neva</text>
          <g opacity={prog(f, tPraca - 4, tPraca + 10)}>
            <text x={705} y={1540} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontWeight={700} fontSize={42} fill={PAPEL.vermelho}>Praça Semiónovski</text>
          </g>
        </svg>
      </Plano>
      <Fibra forca={0.25} id="fibra-mapa" />
      <Som arquivo={SOM.carruagem} em={0} volume={0.55} />
    </Palco>
  );
};

// ================================================================ 7. multidão
const CenaMultidao: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const cam = { x: interpolate(f, [0, dur], [-110, 110], { ...clamp, easing: suave }), y: interpolate(f, [0, dur], [40, -20]), zoom: interpolate(f, [0, dur], [1.04, 1.16]) };
  const tTres = q("Três");
  const n = Math.round(interpolate(f, [tTres - 4, tTres + 22], [0, 3000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const tSil = q("silêncio");
  return (
    <Palco camera={cam}>
      <CeuGeada />
      <Plano z={4}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {/* silhueta da cidade ao fundo: cúpula e agulha */}
          <path d="M-200,1010 L1300,1010 L1300,1080 L-200,1080 Z" fill="#8F9C94" />
          <path d="M180,1010 L180,930 L240,930 L240,880 Q270,800 300,880 L300,930 L360,930 L360,1010 Z" fill="#8F9C94" />
          <rect x={268} y={760} width={6} height={50} fill="#8F9C94" />
          <path d="M760,1010 L760,900 L790,900 L800,700 L810,900 L840,900 L840,1010 Z" fill="#8F9C94" />
        </svg>
      </Plano>
      <Plano z={3}>
        <Multidao y={1060} escala={0.7} cor="#76857D" semente="m1" />
      </Plano>
      <Plano z={2}>
        <Multidao y={1170} escala={1.05} cor="#4A5A52" semente="m2" />
      </Plano>
      <Plano z={1.3} sombra={8}>
        <Multidao y={1330} escala={1.6} cor="#1C2A24" semente="m3" />
      </Plano>
      <Plano z={0.8} sombra={14}>
        <Multidao y={1640} escala={3.0} cor={PAPEL.recorte} semente="m4" densidade={0.9} />
      </Plano>
      <Neve n={120} semente="multidao" vento={0.8} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 380 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 210, lineHeight: 1, color: PAPEL.tinta, opacity: prog(f, tTres - 4, tTres + 6), fontVariantNumeric: "lining-nums tabular-nums" }}>
          {n.toLocaleString("pt-BR")}
        </div>
        <Entra em={tTres + 10}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 48, color: "#26332D" }}>pessoas, segundo a polícia</div>
        </Entra>
        <Entra em={tSil}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.4em", color: PAPEL.vermelho, marginTop: 30 }}>EM SILÊNCIO</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SOM.vento} em={0} volume={0.45} />
      <Som arquivo="audio/sfx/passos/footstep_snow_000.ogg" em={8} volume={0.15} />
    </Palco>
  );
};

export { CenaCarta, CenaCela, CenaMapa, CenaMultidao, CenaPreso, CenaRebobina, CenaRelogio, Relogio, Rico, RetratoD, SOM, Entra, sombraTexto };

