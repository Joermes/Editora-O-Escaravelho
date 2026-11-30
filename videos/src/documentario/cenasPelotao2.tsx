import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Feixes, Poeira } from "../doc/efeitos";
import { Livro3D } from "../doc/Livro3D";
import { SFX } from "../doc/som";
import { Som } from "./som";
import { COR, TEXTO, TITULO, capaLocal, clamp } from "../doc/tema";
import { Palavras, TituloFenda } from "../doc/tipografia";
import type { PropsCena } from "./Documentario";
import { Entra, Relogio, RetratoD, Rico, SOM, sombraTexto } from "./cenasPelotao";
import { CeuGeada, ChaoNeve, Carimbo, Escrita, Fibra, Figura, Folha, Neve, PAPEL, Palco, Plano, Poste, prog, suave, tremida } from "./papel";

// Cenas da praça em diante: sentença, ritual, postes, pelotão, perdão, a carta e o fecho.

const W = 1080;
const H = 1920;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/** Fundo da praça: céu de geada, cidade longe, chão de neve. */
const FundoPraca: React.FC<{ escuro?: number }> = ({ escuro = 0 }) => (
  <>
    <CeuGeada />
    <Plano z={4}>
      <Svg>
        <path d="M-300,1080 L1400,1080 L1400,1200 L-300,1200 Z" fill="#8F9C94" />
        <path d="M100,1080 L100,980 L170,980 L170,930 Q205,840 240,930 L240,980 L310,980 L310,1080 Z" fill="#8F9C94" />
        <rect x={202} y={800} width={6} height={50} fill="#8F9C94" />
        <path d="M700,1080 L700,1000 L1000,1000 L1000,1080 Z" fill="#8F9C94" />
      </Svg>
    </Plano>
    <Plano z={2.4}>
      <ChaoNeve y={1150} cor="#D9D6C8" semente="praca-longe" />
    </Plano>
    {escuro > 0 ? <AbsoluteFill style={{ background: "#0A1410", opacity: escuro }} /> : null}
  </>
);

// ================================================================ 8. frio
const CenaFrio: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const temp = interpolate(f, [0, q("graus") + 8], [-5, -21], { ...clamp, easing: Easing.out(Easing.cubic) });
  const tCas = q("casacos");
  const cai = prog(f, tCas - 2, tCas + 18, Easing.in(Easing.quad));
  const cam = { x: 0, y: interpolate(f, [0, dur], [-20, 20]), zoom: interpolate(f, [0, dur], [1.0, 1.1]) };
  const yTubo = (t: number) => 1250 - ((t + 30) / 40) * 700; // escala de +10 a −30
  return (
    <Palco camera={cam}>
      <FundoPraca />
      <Plano z={1.2} sombra={10}>
        <Svg>
          <ChaoNevePath />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <Figura x={560 + i * 170} y={1560} h={420} pose="pe" cor="#33413A" semente={`frio${i}`} balanco={1} />
              {/* o casaco cai */}
              <g transform={`translate(${560 + i * 170},${1560 + cai * 160}) scale(${420 / 100}) rotate(${cai * (i % 2 ? 14 : -10)})`} opacity={1 - cai * 0.9}>
                <path d="M-11,-80 C-14,-60 -15,-36 -16,-14 L16,-14 C15,-36 14,-60 11,-80 Z" fill={PAPEL.recorte} />
                <path d="M-10,-79 C-14,-64 -15,-50 -14,-36" stroke={PAPEL.recorte} strokeWidth={6} fill="none" strokeLinecap="round" />
                <path d="M10,-79 C14,-64 15,-50 14,-36" stroke={PAPEL.recorte} strokeWidth={6} fill="none" strokeLinecap="round" />
              </g>
            </g>
          ))}
        </Svg>
      </Plano>
      <Plano z={0.9} sombra={14}>
        {/* termômetro */}
        <Svg>
          <rect x={150} y={500} width={120} height={860} rx={60} fill={PAPEL.claro} stroke="#5E5340" strokeWidth={4} />
          <rect x={196} y={540} width={28} height={760} rx={14} fill="#CFC6B0" />
          <circle cx={210} cy={1300} r={44} fill={PAPEL.vermelho} />
          <rect x={198} y={yTubo(temp)} width={24} height={1300 - yTubo(temp)} fill={PAPEL.vermelho} />
          {[10, 0, -10, -20, -30].map((t) => (
            <g key={t}>
              <line x1={232} y1={yTubo(t)} x2={256} y2={yTubo(t)} stroke="#5E5340" strokeWidth={3} />
              <text x={182} y={yTubo(t) + 10} textAnchor="end" fontFamily="'Cormorant Garamond', serif" fontWeight={600} fontSize={30} fill="#3A3324">{t > 0 ? `+${t}` : t}</text>
            </g>
          ))}
        </Svg>
      </Plano>
      <Neve n={150} semente="frio" vento={1.4} />
      <AbsoluteFill style={{ alignItems: "flex-end", paddingTop: 420, paddingRight: 90 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 200, lineHeight: 1, color: PAPEL.tinta, fontVariantNumeric: "lining-nums tabular-nums" }}>{Math.round(temp)}°</div>
      </AbsoluteFill>
      <Som arquivo={SOM.vento} em={0} volume={0.6} />
      <Som arquivo="audio/sfx/papel/cloth1.ogg" em={tCas} volume={0.6} />
      <Som arquivo="audio/sfx/papel/cloth2.ogg" em={tCas + 6} volume={0.5} />
    </Palco>
  );
};
const ChaoNevePath: React.FC = () => <path d="M-200,1520 C200,1500 600,1540 1300,1510 L1300,2100 L-200,2100 Z" fill="#E6E2D4" />;

// ================================================================ 9. sentença
const CenaSentenca: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tFuz = q("fuzilamento");
  const tr = tremida(f, tFuz + 2, 16);
  const cam = { x: tr.x, y: tr.y + interpolate(f, [0, dur], [40, -20]), zoom: interpolate(f, [0, dur], [1.0, 1.1]) };
  return (
    <Palco camera={cam} fundo="#15100A">
      <Plano z={1.5}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 40%, #3B2C18, #0E0A05 80%)" }} />
      </Plano>
      <Plano z={1} sombra={24}>
        <Folha style={{ left: 90, right: 90, top: 260, bottom: 540 }} cor="#EDE3C9">
          <div style={{ position: "absolute", left: 70, right: 70, top: 70, textAlign: "center", color: PAPEL.tinta }}>
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 64, letterSpacing: "0.3em" }}>SENTENÇA</div>
            <div style={{ height: 3, background: PAPEL.tinta, margin: "18px 120px 40px" }} />
            <Escrita linhas={["Os réus do processo", "de Petrachévski", "são condenados à", "pena de morte"]} inicio={4} fim={Math.max(30, tFuz - 4)} style={{ fontFamily: TEXTO, fontSize: 60, lineHeight: 1.4 }} />
          </div>
          <Carimbo texto="FUZILAMENTO" em={tFuz + 2} x={450} y={760} giro={-7} tamanho={86} />
        </Folha>
      </Plano>
      <Som arquivo={SFX.pagina} em={0} volume={0.4} />
      <Som arquivo={SOM.carimbo} em={tFuz + 2} volume={1} />
      <Som arquivo={SFX.sino} em={tFuz + 2} volume={0.22} />
    </Palco>
  );
};

// ================================================================ 10. ritual
const CenaRitual: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tEsp = q("Espadas");
  const tCam = q("Camisas");
  const parte = f < tEsp ? 0 : f < tCam ? 1 : 2;
  const local = parte === 0 ? f : parte === 1 ? f - tEsp : f - tCam;
  const fimParte = parte === 0 ? tEsp : parte === 1 ? tCam - tEsp : dur - tCam;
  const cam = { x: interpolate(local, [0, fimParte], [-30, 30]), y: 0, zoom: interpolate(local, [0, fimParte], [1.08, 1.16]) };
  const flash = interpolate(local, [0, 5], [0.35, 0], clamp);
  return (
    <AbsoluteFill>
      <Palco camera={cam}>
        <FundoPraca escuro={parte === 1 ? 0.6 : 0.15} />
        {parte === 0 ? (
          <Plano z={1} sombra={10}>
            <Svg>
              <ChaoNevePath />
              {[0, 1, 2, 3].map((i) => (
                <Figura key={i} x={170 + i * 120} y={1560} h={380} pose="pe" cor="#33413A" semente={`r${i}`} balanco={1} />
              ))}
              <Figura x={790} y={1580} h={460} pose="padre" cor={PAPEL.recorte} cruz={prog(local, 4, 30)} />
            </Svg>
            <AbsoluteFill style={{ background: `radial-gradient(circle at 870px 1180px, rgba(255,214,140,${0.35 * prog(local, 10, 30)}), rgba(0,0,0,0) 260px)`, mixBlendMode: "screen" }} />
          </Plano>
        ) : null}
        {parte === 1 ? (
          <Plano z={1} sombra={12}>
            <Svg>
              {/* close: a espada quebrada sobre a cabeça */}
              <g transform="translate(540,1700)">
                <circle cx={0} cy={-520} r={90} fill={PAPEL.recorte} />
                <path d="M-150,-420 C-170,-200 -190,0 -200,200 L200,200 C190,0 170,-200 150,-420 Z" fill={PAPEL.recorte} />
              </g>
              {(() => {
                const quebra = prog(local, 8, 12, Easing.in(Easing.quad));
                const voa = prog(local, 12, 34);
                const desce = interpolate(local, [0, 10], [-200, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
                return (
                  <g transform={`translate(540,${1000 + desce})`}>
                    <g transform={`translate(${-voa * 260},${voa * 340}) rotate(${-voa * 70})`}>
                      <rect x={-330} y={-8} width={330} height={16} fill="#C9C2B0" />
                      <rect x={-380} y={-22} width={20} height={44} fill={COR.dourado} />
                      <rect x={-360} y={-12} width={40} height={24} fill="#3A2A12" />
                    </g>
                    <g transform={`translate(${voa * 240},${voa * 380}) rotate(${voa * 85})`}>
                      <path d="M0,-8 L300,-8 L340,0 L300,8 L0,8 Z" fill="#C9C2B0" />
                    </g>
                    {quebra > 0 && voa < 0.5 ? <circle cx={0} cy={0} r={30 + voa * 160} fill="#FFF6E0" opacity={0.7 * (1 - voa * 2)} /> : null}
                  </g>
                );
              })()}
            </Svg>
          </Plano>
        ) : null}
        {parte === 2 ? (
          <Plano z={1} sombra={10}>
            <Svg>
              <ChaoNevePath />
              {[0, 1, 2, 3, 4].map((i) => {
                const cai = prog(local, 2 + i * 4, 16 + i * 4, Easing.out(Easing.cubic));
                return (
                  <g key={i}>
                    <Figura x={150 + i * 195} y={1560} h={400} pose="pe" cor="#33413A" semente={`c${i}`} />
                    <g transform={`translate(0,${(1 - cai) * -900})`} opacity={cai}>
                      <Figura x={150 + i * 195} y={1560} h={400} pose="camisa" cor="#33413A" semente={`c${i}`} />
                    </g>
                  </g>
                );
              })}
            </Svg>
          </Plano>
        ) : null}
        <Neve n={90} semente={`ritual${parte}`} vento={0.8} />
      </Palco>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 330 }}>
        <div key={parte} style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 46, letterSpacing: "0.34em", color: parte === 1 ? COR.douradoClaro : PAPEL.tinta, opacity: prog(local, 2, 12) }}>
          {["A CRUZ", "A ESPADA", "A CAMISA"][parte]}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#FFF3DA", opacity: parte > 0 ? flash : 0, mixBlendMode: "screen" }} />
      <Som arquivo={SOM.vento} em={0} volume={0.3} />
      <Som arquivo={SOM.espada} em={tEsp + 9} volume={0.45} />
      <Som arquivo={SFX.sopro} em={tEsp - 3} volume={0.25} />
      <Som arquivo="audio/sfx/papel/cloth2.ogg" em={tCam + 2} volume={0.6} />
      <Som arquivo={SFX.sopro} em={tCam - 3} volume={0.2} />
    </AbsoluteFill>
  );
};

// ================================================================ praça montada (postes, pelotão)
const XPOSTE = [200, 340, 480];
const Pelotao: React.FC<{ mira: number; y?: number; h?: number; x0?: number; cor?: string }> = ({ mira, y = 1640, h = 400, x0 = 640, cor = PAPEL.recorte }) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => (
      <Figura key={i} x={x0 + i * 110} y={y + (i % 2) * 14} h={h} pose="soldado" sentido={-1} mira={interpolate(mira, [i * 0.08, 0.6 + i * 0.08], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })} cor={cor} semente={`s${i}`} />
    ))}
  </>
);

const CenaPostes: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tVenda = q("vendados");
  const venda = prog(f, tVenda - 2, tVenda + 14);
  const amarra = prog(f, q("amarrados") - 4, q("amarrados") + 14);
  const tPrim = q("primeiros");
  const cam = f < tPrim
    ? { x: interpolate(f, [0, tPrim], [120, 40]), y: interpolate(f, [0, tPrim], [60, 30]), zoom: interpolate(f, [0, tPrim], [0.95, 1.08]) }
    : { x: interpolate(f, [tPrim, dur], [-200, -260]), y: interpolate(f, [tPrim, dur], [180, 140]), zoom: interpolate(f, [tPrim, dur], [1.6, 1.85], { ...clamp, easing: suave }) };
  return (
    <Palco camera={cam}>
      <FundoPraca />
      <Plano z={1.4} sombra={8}>
        <Svg>
          <path d="M-200,1380 C300,1360 700,1400 1300,1370 L1300,2100 L-200,2100 Z" fill="#E3DFD1" />
          {XPOSTE.map((x, i) => (
            <g key={i}>
              <Poste x={x} y={1390} h={420} />
              <g opacity={0.25 + 0.75 * amarra}>
                <Figura x={x} y={1392} h={300} pose={amarra > 0.5 ? "amarrado" : "camisa"} venda={venda} cor="#2A3631" semente={`p${i}`} />
              </g>
            </g>
          ))}
          {/* os outros esperam ao fundo, de três em três */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Figura key={i} x={620 + i * 66 + Math.floor(i / 3) * 40} y={1300} h={190} pose="camisa" cor="#55635C" semente={`e${i}`} balanco={1} />
          ))}
        </Svg>
        <AbsoluteFill>
          {XPOSTE.map((x, i) => (
            <div key={i} style={{ position: "absolute", left: x - 30, top: 900, width: 60, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 52, color: PAPEL.vermelho, opacity: prog(f, 4 + i * 6, 16 + i * 6) }}>
              {i + 1}
            </div>
          ))}
        </AbsoluteFill>
      </Plano>
      <Neve n={110} semente="postes" vento={0.9} />
      <Som arquivo={SOM.vento} em={0} volume={0.35} />
      <Som arquivo="audio/sfx/passos/footstep_snow_001.ogg" em={6} volume={0.3} />
      <Som arquivo="audio/sfx/passos/footstep_snow_002.ogg" em={16} volume={0.3} />
      <Som arquivo="audio/sfx/papel/cloth1.ogg" em={tVenda} volume={0.5} />
    </Palco>
  );
};

// ================================================================ 12. mira
const CenaMira: React.FC<PropsCena> = ({ dur }) => {
  const f = useCurrentFrame();
  const mira = prog(f, 0, Math.min(dur - 4, 40), Easing.inOut(Easing.cubic));
  const cam = { x: interpolate(f, [0, dur], [120, 40]), y: 120, zoom: interpolate(f, [0, dur], [1.5, 1.62]) };
  return (
    <Palco camera={cam}>
      <FundoPraca escuro={0.62} />
      <Plano z={1.3}>
        <Svg>
          <path d="M-200,1390 C300,1370 700,1410 1300,1380 L1300,2100 L-200,2100 Z" fill="#C9C6B8" />
          {XPOSTE.map((x, i) => (
            <g key={i}>
              <Poste x={x} y={1390} h={420} />
              <Figura x={x} y={1392} h={300} pose="amarrado" venda={1} cor="#2A3631" semente={`p${i}`} />
            </g>
          ))}
        </Svg>
      </Plano>
      <Plano z={0.9} sombra={14}>
        <Svg>
          <Pelotao mira={mira} y={1660} h={460} x0={600} />
        </Svg>
      </Plano>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)" }} />
      <Som arquivo={SOM.cao} em={2} volume={0.45} />
      <Som arquivo={SOM.cao2} em={11} volume={0.4} />
      <Som arquivo={SOM.cao} em={17} volume={0.35} />
      <Som arquivo={SOM.coracao} em={2} volume={0.45} />
      <Som arquivo={SOM.coracao} em={30} volume={0.6} />
    </Palco>
  );
};

// ================================================================ 13. o sexto
const CenaSexto: React.FC<PropsCena> = ({ b, dur, q }) => {
  const f = useCurrentFrame();
  const tCit = q("restava");
  const foco = prog(f, 0, 50, suave);
  const cam = { x: interpolate(foco, [0, 1], [-260, 300]), y: 0, zoom: interpolate(f, [0, dur], [1.0, 1.25], { ...clamp, easing: suave }) };
  const destaque = prog(f, q("sexto") - 2, q("sexto") + 10);
  return (
    <AbsoluteFill>
      <Palco camera={cam} fundo="#0A1511">
        <Plano z={2}>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #2B3A34 0%, #4E5D55 60%, #8E9A90 100%)" }} />
        </Plano>
        <Plano z={1} sombra={10}>
          <Svg>
            <path d="M-600,1500 C0,1480 700,1520 1700,1490 L1700,2200 L-600,2200 Z" fill="#CFCBBD" />
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => {
              const x = -340 + i * 190 + (n > 3 ? 40 : 0) + (n > 6 ? 40 : 0);
              const ele = n === 6;
              return (
                <g key={n}>
                  <Figura x={x} y={1500} h={360} pose={n <= 3 ? "amarrado" : "camisa"} venda={n <= 3 ? 1 : 0} cor={ele ? "#1A2420" : "#3B4943"} corCamisa={ele ? "#FFF6E2" : "#D9D3C3"} semente={`n${n}`} balanco={1} />
                  <text x={x} y={1040} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontWeight={700} fontSize={ele ? 80 : 54} fill={ele ? COR.dourado : "#8E9A90"} opacity={ele ? 0.4 + 0.6 * destaque : 0.8}>
                    {n}
                  </text>
                </g>
              );
            })}
          </Svg>
          {/* luz sobre o sexto */}
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 160px 420px at ${-340 + 5 * 190 + 40}px 1330px, rgba(255,226,170,${0.4 * destaque}), rgba(0,0,0,0) 100%)`, mixBlendMode: "screen" }} />
        </Plano>
        <Neve n={70} semente="sexto" vento={0.6} forca={0.7} />
      </Palco>
      <AbsoluteFill style={{ justifyContent: "flex-start", padding: "330px 80px 0" }}>
        <Entra em={tCit - 4} dur={18}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 88, lineHeight: 1.05, color: COR.papel, textShadow: sombraTexto, textAlign: "center" }}>
            <Rico t={String(b.citacao ?? "")} />
          </div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SOM.relogio} em={tCit - 6} volume={0.5} />
      {[0, 26, 50, 72, 92, 110, 128, 146].map((t, k) => (t < dur ? <Som key={k} arquivo={SOM.coracao} em={t} volume={0.75} /> : null))}
    </AbsoluteFill>
  );
};

// ================================================================ 14. abraço (com a pausa antes do tambor)
const CenaAbraco: React.FC<PropsCena> = ({ dur }) => {
  const f = useCurrentFrame();
  const junta = prog(f, 4, 40, suave);
  const cam = { x: 0, y: interpolate(f, [0, dur], [0, -40]), zoom: interpolate(f, [0, dur], [1.1, 1.35], { ...clamp, easing: suave }) };
  return (
    <AbsoluteFill>
      <Palco camera={cam} fundo="#0A1511">
        <Plano z={2}>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #24332D, #59665E 70%, #A3AA9F 100%)" }} />
        </Plano>
        <Plano z={1} sombra={12}>
          <Svg>
            <path d="M-300,1560 C200,1540 800,1580 1400,1550 L1400,2200 L-300,2200 Z" fill="#CFCBBD" />
            <Figura x={300 + junta * 70} y={1560} h={520} pose="camisa" cor="#3B4943" inclina={junta * 9} semente="a1" />
            <Figura x={540} y={1560} h={520} pose="camisa" cor="#1A2420" corCamisa="#FFF6E2" semente="a2" />
            <Figura x={780 - junta * 70} y={1560} h={520} pose="camisa" cor="#3B4943" inclina={-junta * 9} semente="a3" />
          </Svg>
        </Plano>
        <Neve n={60} semente="abraco" vento={0.4} forca={0.6} />
      </Palco>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1160 }}>
        <Entra em={14}>
          <div style={{ display: "flex", gap: 260, fontFamily: TEXTO, fontStyle: "italic", fontSize: 40, color: COR.papel, textShadow: sombraTexto }}>
            <span>Pleschéiev</span>
            <span>Dúrov</span>
          </div>
        </Entra>
      </AbsoluteFill>
      {[0, 30, 58, 84, 108].map((t, k) => (t < dur ? <Som key={k} arquivo={SOM.coracao} em={t} volume={0.85} /> : null))}
    </AbsoluteFill>
  );
};

// ================================================================ 15. tambor
const CenaTambor: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tT = q("tambores") - 4;
  const rufar = f >= tT;
  const bat = rufar ? Math.sin((f - tT) * 2.6) : 0;
  const luz = prog(f, tT, tT + 30);
  const cam = { x: 0, y: 0, zoom: interpolate(f, [0, dur], [1.0, 1.12]) + (rufar ? Math.abs(bat) * 0.004 : 0) };
  return (
    <AbsoluteFill>
      <Palco camera={cam} fundo="#08100D">
        <Plano z={1.6}>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 50% 45%, rgba(241,215,166,${0.1 + 0.5 * luz}), rgba(8,16,13,1) 75%)` }} />
        </Plano>
        <Plano z={1} sombra={18}>
          <Svg>
            <g transform="translate(540,1060)">
              {/* caixa do tambor */}
              <ellipse cx={0} cy={-170} rx={300} ry={80} fill="#E8DFC8" />
              <path d="M-300,-170 L-300,170 A300,80 0 0 0 300,170 L300,-170 A300,80 0 0 1 -300,-170 Z" fill={PAPEL.vermelho} />
              {Array.from({ length: 9 }, (_, i) => (
                <line key={i} x1={-280 + i * 70} y1={-120 + Math.abs(i - 4) * 4} x2={-245 + i * 70} y2={200 - Math.abs(i - 4) * 4} stroke={COR.dourado} strokeWidth={6} />
              ))}
              <ellipse cx={0} cy={-170} rx={300} ry={80} fill="none" stroke={COR.dourado} strokeWidth={14} />
              {/* baquetas */}
              <g transform={`translate(-120,-200) rotate(${-30 + bat * 14})`}>
                <rect x={-8} y={-300} width={16} height={300} rx={8} fill="#2A1C0E" />
              </g>
              <g transform={`translate(120,-200) rotate(${30 - bat * 14})`}>
                <rect x={-8} y={-300} width={16} height={300} rx={8} fill="#2A1C0E" />
              </g>
            </g>
          </Svg>
        </Plano>
        <Poeira n={60} semente="tambor" forca={0.4 + luz} />
      </Palco>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={q("retirada") - 2}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 64, letterSpacing: "0.4em", color: COR.douradoClaro, textShadow: sombraTexto }}>RETIRADA</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SOM.tambor} em={tT} volume={0.55} />
    </AbsoluteFill>
  );
};

// ================================================================ 16. o czar
const CenaCzar: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const cam = { x: interpolate(f, [0, dur], [-50, 40]), y: interpolate(f, [0, dur], [50, -30]), zoom: interpolate(f, [0, dur], [0.98, 1.16], { ...clamp, easing: suave }) };
  const tVida = q("vida");
  return (
    <AbsoluteFill>
      <Palco camera={cam} fundo={PAPEL.medio}>
        <Plano z={1.6}>
          <Folha style={{ inset: -100 }} cor="#E4D8BC" borda={0.4} />
        </Plano>
        <Plano z={1} sombra={22}>
          <div style={{ position: "absolute", left: 265, top: 230, width: 550, height: 710, borderRadius: "50%", overflow: "hidden", border: `10px solid ${COR.dourado}`, boxShadow: "0 0 0 4px #5E3F16" }}>
            <Img src={staticFile("historia/nicolau-i-kruger-1852.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", transform: `scale(${interpolate(f, [0, dur], [1.12, 1.24])})`, filter: "sepia(0.25) contrast(1.05)" }} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 965, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: "#5E5340" }}>Nicolau I, retrato de Franz Krüger (1852)</div>
        </Plano>
        <Plano z={0.85} sombra={16}>
          <Folha style={{ left: 120, right: 120, top: 1040, height: 250, transform: `translateY(${(1 - prog(f, 6, 26)) * 500}px) rotate(1.5deg)` }} cor="#F2E9D3">
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 50px", fontFamily: TITULO, fontWeight: 600, fontSize: 56, lineHeight: 1.1, color: PAPEL.tinta }}>
              <div>
                Sua Majestade Imperial
                <br />
                <span style={{ fontStyle: "italic", color: PAPEL.vermelho, opacity: prog(f, tVida - 6, tVida + 6) }}>concede-lhes a vida.</span>
              </div>
            </div>
          </Folha>
        </Plano>
      </Palco>
      <Som arquivo={SFX.pagina} em={6} volume={0.5} />
    </AbsoluteFill>
  );
};

// ================================================================ 17. farsa: o palco de papel se revela
const CenaFarsa: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tEnc = q("encenação");
  const tSo = q("só");
  const recua = prog(f, 0, tEnc + 6, Easing.inOut(Easing.cubic));
  const escala = interpolate(recua, [0, 1], [1.35, 0.62]);
  const so = prog(f, tSo - 2, tSo + 12);
  const cortina = interpolate(f, [dur - 26, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "#120B07" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at 50% 45%, #3A2614, #0B0604 80%)" }} />
      <AbsoluteFill style={{ transform: `scale(${escala}) translateY(${(1 - recua) * -60}px)`, transformOrigin: "50% 48%" }}>
        {/* o "palco": a praça inteira dentro de uma caixa de papel */}
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "hidden" }}>
          <Palco camera={{ x: 0, y: 0, zoom: 1 }}>
            <FundoPraca />
            <Plano z={1.3} sombra={8}>
              <Svg>
                <path d="M-200,1390 C300,1370 700,1410 1300,1380 L1300,2100 L-200,2100 Z" fill="#E3DFD1" />
                {XPOSTE.map((x, i) => (
                  <g key={i} opacity={1 - so * 0.6}>
                    <Poste x={x} y={1390} h={420} />
                    <Figura x={x} y={1392} h={300} pose="amarrado" venda={1} cor="#2A3631" semente={`p${i}`} />
                  </g>
                ))}
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <g key={i} opacity={i === 4 ? 1 : 1 - so * 0.65}>
                    <Figura x={620 + i * 66 + Math.floor(i / 3) * 40} y={1300} h={190} pose="camisa" cor={i === 4 ? "#1A2420" : "#55635C"} corCamisa={i === 4 ? "#FFF6E2" : "#D9D3C3"} semente={`e${i}`} />
                  </g>
                ))}
              </Svg>
              <AbsoluteFill style={{ background: `radial-gradient(ellipse 70px 160px at ${620 + 4 * 66 + 40}px 1220px, rgba(255,226,170,${0.6 * so}), rgba(0,0,0,0) 100%)`, mixBlendMode: "screen" }} />
            </Plano>
            <Plano z={0.95} sombra={12}>
              <Svg>
                <Pelotao mira={1} y={1660} h={420} x0={620} cor={`rgba(3,16,11,${1 - so * 0.5})`} />
              </Svg>
            </Plano>
          </Palco>
        </div>
        {/* proscênio de papel: arco, cortinas e ribalta */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={`M-700,-700 L1780,-700 L1780,2620 L-700,2620 Z M0,0 L0,${H} L${W},${H} L${W},0 Z`} fill="#5C1E14" fillRule="evenodd" />
          <path d={`M-40,-40 Q540,140 1120,-40 L1120,90 Q540,260 -40,90 Z`} fill="#7A2A1C" />
          <path d={`M-40,-40 Q540,140 1120,-40`} fill="none" stroke={COR.dourado} strokeWidth={10} />
          {[0, 1].map((lado) => (
            <g key={lado} transform={lado ? `translate(${W},0) scale(-1,1)` : undefined}>
              <path d={`M-60,-40 C${120 + cortina * 420},300 ${60 + cortina * 440},1200 ${100 + cortina * 450},${H + 40} L-60,${H + 40} Z`} fill="#8E2B1E" />
              {[0, 1, 2, 3].map((k) => (
                <path key={k} d={`M${-20 + k * 30},-40 C${110 + k * 20 + cortina * 400},300 ${50 + k * 18 + cortina * 420},1200 ${80 + k * 16 + cortina * 440},${H + 40}`} fill="none" stroke="#5C1E14" strokeWidth={6} opacity={0.6} />
              ))}
            </g>
          ))}
          <rect x={-60} y={H - 30} width={W + 120} height={70} fill="#2A160C" />
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={i} cx={60 + i * 120} cy={H - 30} rx={30} ry={10} fill="#FFE2A8" opacity={0.85} />
          ))}
        </svg>
      </AbsoluteFill>
      <Carimbo texto="ENCENAÇÃO" em={tEnc + 2} x={540} y={760} giro={-6} tamanho={84} cor="#F1D7A6" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 560 }}>
        <Entra em={tSo}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 52, color: COR.douradoClaro, textShadow: sombraTexto }}>só um deles sabia</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SOM.carimbo} em={tEnc + 2} volume={0.8} />
      <Som arquivo="audio/sfx/papel/cloth1.ogg" em={dur - 26} volume={0.5} />
    </AbsoluteFill>
  );
};

// ================================================================ 18. loucura
const CenaLoucura: React.FC<PropsCena> = ({ dur }) => {
  const f = useCurrentFrame();
  const u = prog(f, 0, dur, suave);
  const cam = { x: 0, y: 0, zoom: interpolate(f, [0, dur], [1.2, 1.45]) };
  return (
    <AbsoluteFill>
      <Palco camera={cam} fundo="#0B1210">
        <Plano z={2}>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #3B4943, #0A110E 75%)" }} />
        </Plano>
        {[0, 1, 2, 3].map((k) => (
          <Plano key={k} z={1}>
            <Svg>
              <g opacity={k === 0 ? 1 : 0.28 * u} transform={`translate(${Math.sin(f / 7 + k * 2) * 30 * u * k},${Math.cos(f / 9 + k) * 12 * u * k}) rotate(${Math.sin(f / 11 + k) * 6 * u * k},540,1500)`}>
                <Figura x={540} y={1560} h={620} pose="camisa" cor="#1A2420" corCamisa="#D9D3C3" semente="louco" />
              </g>
            </Svg>
          </Plano>
        ))}
      </Palco>
      <AbsoluteFill style={{ backdropFilter: `blur(${u * 3}px)` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 420 }}>
        <Entra em={6}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, color: COR.papel, textShadow: sombraTexto }}>Nikolai Grigóriev</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.soproLongo} em={0} volume={0.12} />
    </AbsoluteFill>
  );
};

// ================================================================ 19. Sibéria
const CenaSiberia: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const u = prog(f, 6, dur - 10, Easing.inOut(Easing.cubic));
  const zoom = interpolate(f, [0, dur * 0.5], [2.2, 1.0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const tQuatro = q("quatro");
  // Petersburgo (esq., em cima) → Omsk (dir., embaixo), contorno estilizado
  const P = { x: 230, y: 760 };
  const O = { x: 820, y: 1110 };
  return (
    <AbsoluteFill style={{ background: PAPEL.claro }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${P.x}px ${P.y}px` }}>
        <Folha style={{ inset: 0 }} cor="#ECE2C8" borda={0.25} />
        <Svg>
          <path d="M120,700 C200,620 330,600 460,640 C620,560 820,600 980,560 L1000,1240 C860,1300 700,1260 560,1300 C420,1330 260,1260 160,1220 C100,1080 90,880 120,700 Z" fill="#DCCFAE" stroke="#8A7A58" strokeWidth={3} />
          <path d="M520,660 C540,800 500,980 540,1300" fill="none" stroke="#8A7A58" strokeWidth={2} strokeDasharray="8 8" />
          <text x={560} y={1360} fontFamily="'Cormorant Garamond', serif" fontStyle="italic" fontSize={30} fill="#8A7A58">montes Urais</text>
          <path d={`M${P.x},${P.y} C450,820 640,980 ${O.x},${O.y}`} fill="none" stroke={PAPEL.vermelho} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - u} />
          <circle cx={P.x} cy={P.y} r={12} fill={PAPEL.tinta} />
          <text x={P.x} y={P.y - 26} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontWeight={700} fontSize={34} fill={PAPEL.tinta}>Petersburgo</text>
          <g opacity={prog(f, dur * 0.55, dur * 0.7)}>
            <circle cx={O.x} cy={O.y} r={14} fill={PAPEL.vermelho} />
            <text x={O.x} y={O.y - 28} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontWeight={700} fontSize={40} fill={PAPEL.vermelho}>Omsk</text>
          </g>
          <text x={760} y={680} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontWeight={600} fontSize={36} letterSpacing="10" fill="#8A7A58">SIBÉRIA</text>
        </Svg>
      </AbsoluteFill>
      <Fibra forca={0.25} id="fibra-siberia" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 330 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 150, lineHeight: 1, color: PAPEL.tinta, opacity: prog(f, tQuatro - 4, tQuatro + 8) }}>4 anos</div>
        <Entra em={tQuatro + 10}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 48, color: "#4A4030" }}>de trabalhos forçados</div>
        </Entra>
      </AbsoluteFill>
      <Neve n={60} semente="siberia" vento={1} cor="#FFFFFF" forca={0.6} />
      <Som arquivo={SOM.corrente} em={tQuatro} volume={0.8} />
      <Som arquivo={SOM.corrente} em={tQuatro + 14} volume={0.6} />
      <Som arquivo={SOM.vento} em={0} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 20. citação (carta, à luz de vela)
const CenaCitacao: React.FC<PropsCena> = ({ b, dur, q }) => {
  const f = useCurrentFrame();
  const vela = 0.85 + 0.1 * Math.sin(f / 9) + 0.05 * Math.sin(f / 4.3);
  const cam = { x: interpolate(f, [0, dur], [-40, 40]), y: interpolate(f, [0, dur], [60, -60]), zoom: interpolate(f, [0, dur], [1.0, 1.18]) };
  const tCit = q("cada");
  return (
    <AbsoluteFill>
      <Palco camera={cam} fundo="#1A1208">
        <Plano z={1.4}>
          <Folha style={{ inset: -60 }} cor="#E9DDC2" borda={0.55} />
        </Plano>
        <Plano z={0.6}>
          <Poeira n={60} semente="vela" cor="#8A5A22" forca={0.9} />
        </Plano>
        <Plano z={0.8}>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 65% 45% at ${interpolate(f, [0, dur], [30, 68])}% ${interpolate(f, [0, dur], [40, 52])}%, rgba(255,214,150,${0.32 * vela}), rgba(40,24,8,0.6) 85%)`, mixBlendMode: "multiply" }} />
        </Plano>
      </Palco>
      <div style={{ position: "absolute", left: 540, top: 330, transform: `translate(-50%,-50%) scale(${interpolate(f, [0, dur], [0.36, 0.42])}) rotate(${interpolate(f, [0, dur], [-10, 6])}deg)`, opacity: prog(f, 0, 12), filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }}>
        <Relogio seg={Math.floor(f / 30) + interpolate((f % 30) / 30, [0, 0.12, 0.2], [0, 1.08, 1], clamp)} arco={0} />
      </div>
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px", paddingBottom: 160 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.3em", color: "#7A6440", textAlign: "center", marginBottom: 40, opacity: prog(f, 2, 14) }}>22 DE DEZEMBRO, NA CELA</div>
        <Palavras texto={String(b.citacao ?? "")} inicio={tCit} passo={5} tamanho={96} fonte="titulo" cor={PAPEL.tinta} corDestaque={PAPEL.vermelho} alinhamento="center" sombra={false} entrelinha={1.1} />
      </AbsoluteFill>
      <Som arquivo={SOM.pena} em={tCit} volume={0.35} />
      <Som arquivo={SOM.relogio} em={0} volume={0.3} />
    </AbsoluteFill>
  );
};

// ================================================================ 21. O Idiota
const CenaIdiota: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tId = q("Idiota");
  const titulo = f >= tId - 6;
  return (
    <AbsoluteFill style={{ background: titulo ? COR.verdeFundo : PAPEL.claro }}>
      {!titulo ? (
        <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, tId], [1.0, 1.14])}) rotate(${interpolate(f, [0, tId], [-2, 1])}deg) translateY(${interpolate(f, [0, tId], [40, -40])}px)` }}>
          <Folha style={{ inset: -80 }} cor="#EDE3C9" />
          <div style={{ position: "absolute", left: 100, right: 100, top: 520, fontFamily: TEXTO, fontStyle: "italic", fontSize: 54, lineHeight: 1.6, color: PAPEL.tinta, opacity: 0.85 }}>
            <Escrita linhas={["“…esses cinco minutos", "lhe pareciam um prazo", "infinito, uma riqueza", "imensa…”"]} inicio={0} fim={tId - 8} style={{}} />
          </div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 420, fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.2em", color: "#7A6440" }}>O IDIOTA · PARTE I, CAP. 5 · TRADUÇÃO NOSSA</div>
        </AbsoluteFill>
      ) : (
        <>
          <Feixes forca={0.25} angulo={12} x={55} />
          <Poeira n={50} semente="idiota" />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 200 }}>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.34em", color: COR.douradoClaro, marginBottom: 20, opacity: prog(f, tId, tId + 14) }}>ROMANCE DE DOSTOIÉVSKI</div>
            <TituloFenda texto="O Idiota" inicio={tId - 6} tamanho={190} cor={COR.dourado} italico passo={2.4} />
          </AbsoluteFill>
        </>
      )}
      <Som arquivo={SOM.pena} em={0} volume={0.4} />
      <Som arquivo={SFX.sino} em={tId - 6} volume={0.2} />
    </AbsoluteFill>
  );
};

// ================================================================ 22. partir-se em dois
const CenaPartido: React.FC<PropsCena> = ({ b, dur, q }) => {
  const f = useCurrentFrame();
  const tDois = q("partir");
  const abre = prog(f, tDois, tDois + 26, Easing.out(Easing.cubic));
  const corte = "50% 0%, 46% 8%, 53% 17%, 47% 28%, 54% 39%, 46% 50%, 52% 61%, 45% 72%, 53% 83%, 48% 92%, 51% 100%";
  const esq = `polygon(0% 0%, ${corte}, 0% 100%)`;
  const dir = `polygon(100% 0%, ${corte}, 100% 100%)`;
  const caixa: React.CSSProperties = { left: 240, top: 380, width: 600, height: 800 };
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${COR.verdeMedio}, ${COR.verdeFundo} 75%)`, transform: `scale(${interpolate(f, [0, dur], [1.12, 0.96])})` }}>
      <Poeira n={60} semente="partido" />
      {[esq, dir].map((clip, k) => (
        <div key={k} style={{ position: "absolute", inset: 0, clipPath: undefined, transform: `translateX(${(k ? 1 : -1) * abre * 70}px) rotate(${(k ? 1 : -1) * abre * 3}deg)`, filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.6))" }}>
          <div style={{ position: "absolute", ...caixa, clipPath: clip, background: PAPEL.claro, padding: 24, boxSizing: "border-box" }}>
            <RetratoD style={{ inset: 24 }} duotom={false} />
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1210, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: "#BFB49B" }}>Dostoiévski em 1847, desenho de K. Trutóvski</div>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 200 }}>
        <Entra em={tDois - 6}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 92, color: COR.papel, textShadow: sombraTexto }}>
            <Rico t={String(b.citacao ?? "")} />
          </div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.pagina} em={tDois} volume={0.7} />
      <Som arquivo="audio/sfx/papel/bookFlip3.ogg" em={tDois + 3} volume={0.5} />
    </AbsoluteFill>
  );
};

// ================================================================ 23. O Duplo: dois homens iguais
const CenaDuplo: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t24 = q("vinte");
  const tHomem = q("homem");
  const separa = prog(f, tHomem - 4, tHomem + 24, Easing.inOut(Easing.cubic));
  const cam = f < tHomem - 4
    ? { x: interpolate(f, [0, tHomem], [150, 110]), y: interpolate(f, [0, tHomem], [-40, -90]), zoom: interpolate(f, [0, tHomem], [1.35, 1.6]) }
    : { x: interpolate(f, [tHomem, dur], [60, 0]), y: interpolate(f, [tHomem, dur], [60, 0]), zoom: interpolate(f, [tHomem, dur], [0.92, 1.12], { ...clamp, easing: suave }) };
  const chama = 0.85 + 0.15 * Math.sin(f / 5) * Math.sin(f / 13);
  return (
    <Palco camera={cam} fundo={COR.verdeFundo}>
      <Plano z={2}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 40%, #123B2D, ${COR.verdeFundo} 75%)` }} />
        <Feixes forca={0.2} angulo={14} x={55} />
      </Plano>
      <Plano z={1} sombra={14}>
        <Svg>
          <path d="M-200,1500 C300,1490 700,1510 1300,1495 L1300,2100 L-200,2100 Z" fill="#020B07" />
          {/* lampião de Petersburgo */}
          <rect x={530} y={760} width={20} height={740} fill="#020B07" />
          <path d="M505,760 L575,760 L560,690 L520,690 Z" fill="#020B07" />
          <circle cx={540} cy={730} r={24} fill="#FFD58A" opacity={0.9 * chama} />
          <g opacity={0.35 + 0.65 * separa}>
            <Figura x={720 - separa * 380} y={1500} h={520} pose="casaco" cor="#020B07" semente="d1" />
          </g>
          <Figura x={720} y={1500} h={520} pose="casaco" cor="#020B07" semente="d1" />
        </Svg>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 540px 730px, rgba(255,213,138,${0.4 * chama}), rgba(0,0,0,0) 460px)`, mixBlendMode: "screen" }} />
      </Plano>
      <Plano z={0.7}>
        <Poeira n={70} semente="neblina-duplo" cor="#9DB3A8" forca={0.7} deriva={f * 2} />
      </Plano>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={t24}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 150, lineHeight: 1, color: COR.dourado, textShadow: sombraTexto }}>1846</div>
        </Entra>
        <Entra em={t24 + 10}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, color: COR.papel, textShadow: sombraTexto }}>aos 24 anos</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo="audio/sfx/passos/footstep_concrete_000.ogg" em={tHomem} volume={0.4} />
      <Som arquivo="audio/sfx/passos/footstep_concrete_001.ogg" em={tHomem + 12} volume={0.4} />
    </Palco>
  );
};

// ================================================================ 24. livro e 25. chamada
const CenaLivro: React.FC<PropsCena> = ({ livro }) => {
  const f = useCurrentFrame();
  if (!livro) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at ${50 + Math.sin(f / 40) * 8}% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.22} angulo={14} x={55} />
      <Poeira n={45} semente="livro-doc" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Livro3D livro={livro} src={capaLocal(livro)} largura={540} inicio={0} angulo={32} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1250 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, opacity: prog(f, 10, 24) }}>Nova tradução direta do russo</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #FFE9C4, rgba(215,165,91,0.4) 50%, rgba(0,0,0,0) 85%)", opacity: interpolate(f, [0, 12], [0.85, 0], clamp), mixBlendMode: "screen" }} />
      <Som arquivo={SFX.livro} em={8} volume={0.6} />
      <Som arquivo={SFX.sino} em={0} volume={0.25} />
    </AbsoluteFill>
  );
};

const CenaChamada: React.FC<PropsCena> = ({ b, livro }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.2} angulo={14} x={55} />
      <Poeira n={45} semente="chamada-doc" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 520, transform: `scale(${1 + f * 0.0018}) translateY(${-f * 0.6}px)` }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.papel }}>Comente</div>
        <div style={{ marginTop: 26, padding: "16px 56px 22px", border: `4px solid ${COR.dourado}`, boxShadow: `0 0 ${30 + 20 * Math.sin(f / 8)}px rgba(215,165,91,0.35)`, fontFamily: TITULO, fontWeight: 700, fontSize: 130, letterSpacing: "0.08em", color: COR.dourado, transform: `scale(${interpolate(f, [2, 14], [1.3, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })})`, opacity: interpolate(f, [2, 8], [0, 1], clamp) }}>{String(b.palavra ?? "")}</div>
        <div style={{ fontFamily: TEXTO, fontSize: 46, color: "#DDD3BC", marginTop: 34 }}>e receba o link da amostra grátis no direct</div>
        {livro ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 38, letterSpacing: "0.22em", textTransform: "uppercase", color: COR.dourado, marginTop: 50 }}>ou nº {livro.numero} no link da bio</div> : null}
      </AbsoluteFill>
      <Som arquivo={SOM.relogio} em={0} volume={0.35} />
    </AbsoluteFill>
  );
};

export { CenaAbraco, CenaChamada, CenaCitacao, CenaCzar, CenaDuplo, CenaFarsa, CenaFrio, CenaIdiota, CenaLivro, CenaLoucura, CenaMira, CenaPartido, CenaPostes, CenaRitual, CenaSentenca, CenaSexto, CenaSiberia, CenaTambor };
