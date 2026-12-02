import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Poeira } from "../doc/efeitos";
import { SFX } from "../doc/som";
import { COR, TEXTO, TITULO, clamp } from "../doc/tema";
import { TituloFenda } from "../doc/tipografia";
import type { PropsCena } from "./Documentario";
import { Entra, RetratoD, SOM, sombraTexto } from "./cenasPelotao";
import { FundoPraca, Svg } from "./cenasPelotao2";
import { Carimbo, Figura, Folha, Neve, PAPEL, Palco, Plano, Poste, Vapor, prog, suave } from "./papel";
import { Som } from "./som";

// A praça Semiónovski montada: postes, condenados, pelotão. Usada na abertura
// (in medias res), na conta do sexto, no segredo, nos postes e na revelação da encenação.

export const XPOSTE = [190, 330, 470];
const YCHAO = 1390;

/** Pelotão de perfil, apontando para a esquerda; cada soldado ergue a arma um pouco depois do outro, com tranco. */
export const Pelotao: React.FC<{ mira: number; y?: number; h?: number; x0?: number; cor?: string; n?: number }> = ({ mira, y = 1640, h = 400, x0 = 640, cor = PAPEL.recorte, n = 5 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const m = interpolate(mira, [i * 0.08, 0.55 + i * 0.08], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1.25) });
      return <Figura key={i} x={x0 + i * 112} y={y + (i % 2) * 16} h={h} pose="soldado" sentido={-1} mira={m} cor={cor} semente={`s${i}`} balanco={0.6} />;
    })}
  </>
);

/** Chão da praça (neve pisada, com sulcos). */
const Chao: React.FC<{ y?: number; cor?: string }> = ({ y = YCHAO, cor = "#E3DFD1" }) => (
  <>
    <path d={`M-400,${y - 10} C200,${y - 30} 700,${y + 10} 1500,${y - 20} L1500,2400 L-400,2400 Z`} fill={cor} />
    {Array.from({ length: 7 }, (_, k) => (
      <path key={k} d={`M${-200 + k * 40},${y + 60 + k * 70} C300,${y + 40 + k * 72} 700,${y + 80 + k * 70} 1400,${y + 50 + k * 74}`} stroke="rgba(120,125,115,0.18)" strokeWidth={3} fill="none" />
    ))}
  </>
);

/** Os três nos postes (vendados) com o vapor da respiração. */
const TresNosPostes: React.FC<{ venda?: number; cor?: string; opacidade?: number }> = ({ venda = 1, cor = "#2A3631", opacidade = 1 }) => (
  <g opacity={opacidade}>
    {XPOSTE.map((x, i) => (
      <g key={i}>
        <Poste x={x} y={YCHAO} h={430} />
        <Figura x={x} y={YCHAO + 2} h={300} pose="amarrado" venda={venda} cor={cor} semente={`p${i}`} balanco={1.4} />
        <Vapor x={x + 18} y={YCHAO - 265} h={300} semente={`vp${i}`} />
      </g>
    ))}
  </g>
);

/** A fila dos que esperam: 4, 5 e 6 (o sexto pode acender). */
const Espera: React.FC<{ x0?: number; y?: number; h?: number; acende?: number; cor?: string }> = ({ x0 = 640, y = 1300, h = 200, acende = 0, cor = "#55635C" }) => (
  <>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <Figura x={x0 + i * 78} y={y} h={h} pose="camisa" cor={i === 2 ? "#1A2420" : cor} corCamisa={i === 2 ? `rgb(${236 + 19 * acende},${230 + 16 * acende},${214 + 12 * acende})` : "#D9D3C3"} semente={`e${i}`} balanco={1.2} />
        <Vapor x={x0 + i * 78 + 12} y={y - h * 0.88} h={h} semente={`ve${i}`} forca={0.8} />
      </g>
    ))}
  </>
);

// ================================================================ abertura: in medias res
export const CenaAbertura: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tPel = q("pelotão");
  const tAtras = q("Atrás");
  // 1) perto dos rostos vendados → 2) recua e mostra o pelotão → 3) corre para os três que esperam
  let cam;
  if (f < tPel) cam = { x: interpolate(f, [0, tPel], [-250, -200]), y: interpolate(f, [0, tPel], [-60, -20]), zoom: interpolate(f, [0, tPel], [2.1, 1.85], { ...clamp, easing: suave }) };
  else if (f < tAtras) cam = { x: interpolate(f, [tPel, tAtras], [80, 140], { ...clamp, easing: suave }), y: interpolate(f, [tPel, tAtras], [120, 100]), zoom: interpolate(f, [tPel, tAtras], [1.05, 1.12]) };
  else cam = { x: interpolate(f, [tAtras, dur], [150, 250], { ...clamp, easing: suave }), y: interpolate(f, [tAtras, dur], [-60, -90]), zoom: interpolate(f, [tAtras, dur], [1.75, 2.0], { ...clamp, easing: suave }) };
  const acende = prog(f, tAtras + 8, tAtras + 30);
  return (
    <Palco camera={cam}>
      <FundoPraca escuro={0.25} />
      <Plano z={1.3} sombra={8}>
        <Svg>
          <Chao />
          <TresNosPostes />
          <Espera acende={acende} />
        </Svg>
      </Plano>
      <Plano z={0.9} sombra={14}>
        <Svg>
          <Pelotao mira={prog(f, 0, dur, suave) * 0.35} y={1680} h={440} x0={600} />
        </Svg>
      </Plano>
      <Neve n={120} semente="abertura" vento={0.9} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={0} dur={10}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 32, letterSpacing: "0.22em", color: COR.papel, textShadow: sombraTexto }}>PETERSBURGO · DEZEMBRO DE 1849</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SOM.vento} em={0} volume={0.5} />
      <Som arquivo={SOM.coracao} em={10} volume={0.5} />
      <Som arquivo={SOM.coracao} em={52} volume={0.5} />
      <Som arquivo="audio/sfx/passos/footstep_snow_000.ogg" em={tPel + 4} volume={0.4} />
      <Som arquivo="audio/sfx/passos/footstep_snow_001.ogg" em={tPel + 14} volume={0.35} />
    </Palco>
  );
};

// ================================================================ a conta do sexto
export const CenaConta: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tTres = q("três");
  const tSexto = q("sexto");
  const tMin = q("minuto");
  const nums = [1, 2, 3, 4, 5, 6];
  const xs = [-250, -60, 130, 400, 590, 780];
  const cam = { x: interpolate(f, [0, tSexto, dur], [-120, 120, 300], { ...clamp, easing: suave }), y: 0, zoom: interpolate(f, [0, dur], [0.86, 1.12], { ...clamp, easing: suave }) };
  const seis = prog(f, tSexto - 2, tSexto + 12);
  const minuto = prog(f, tMin - 4, tMin + 10);
  return (
    <AbsoluteFill>
      <Palco camera={cam} fundo="#0A1511">
        <Plano z={2}>
          {/* maior que o quadro: com o zoom abaixo de 1, o céu do tamanho do quadro descobria a borda */}
          <div style={{ position: "absolute", left: -400, right: -400, top: -300, bottom: -300, background: "linear-gradient(180deg, #2B3A34 0%, #4E5D55 60%, #8E9A90 100%)" }} />
        </Plano>
        <Plano z={1} sombra={10}>
          <Svg>
            <path d="M-700,1500 C0,1480 700,1520 1800,1490 L1800,2300 L-700,2300 Z" fill="#CFCBBD" />
            {nums.map((n, i) => {
              const ele = n === 6;
              const aparece = prog(f, (n <= 3 ? tTres - 6 : tSexto - 18) + (n - 1) % 3 * 5, (n <= 3 ? tTres + 6 : tSexto - 6) + (n - 1) % 3 * 5);
              return (
                <g key={n}>
                  {n <= 3 ? <Poste x={xs[i]} y={1500} h={460} /> : null}
                  <Figura x={xs[i]} y={1500} h={340} pose={n <= 3 ? "amarrado" : "camisa"} venda={n <= 3 ? 1 : 0} cor={ele ? "#1A2420" : "#3B4943"} corCamisa={ele ? `rgb(255,${246 - 6 * seis},${226 - 10 * seis})` : "#D9D3C3"} semente={`n${n}`} balanco={1.3} />
                  <Vapor x={xs[i] + 20} y={1200} h={340} semente={`vc${n}`} />
                  <text x={xs[i]} y={1060 - (ele ? seis * 20 : 0)} textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontWeight={700} fontSize={ele ? 70 + 40 * seis : 64} fill={ele && seis > 0 ? COR.dourado : "#C8CEC6"} opacity={aparece}>
                    {n}
                  </text>
                </g>
              );
            })}
            {/* chaves: primeira vez, segunda vez */}
            {[0, 1].map((g) => {
              const u = prog(f, g ? tSexto - 4 : tTres, g ? tSexto + 10 : tTres + 14);
              const a = xs[g * 3] - 60;
              const b = xs[g * 3 + 2] + 60;
              return <path key={g} d={`M${a},990 Q${a},960 ${a + 40},960 L${b - 40},960 Q${b},960 ${b},990`} fill="none" stroke={g ? COR.dourado : "#C8CEC6"} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - u} />;
            })}
          </Svg>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 170px 440px at ${xs[5]}px 1320px, rgba(255,226,170,${0.45 * seis}), rgba(0,0,0,0) 100%)`, mixBlendMode: "screen" }} />
        </Plano>
        <Neve n={70} semente="conta" vento={0.6} forca={0.7} />
      </Palco>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={tTres}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 54, color: COR.papel, textShadow: sombraTexto }}>de três em três</div>
        </Entra>
        <div style={{ marginTop: 20, fontFamily: TITULO, fontWeight: 600, fontSize: 150, lineHeight: 1, color: COR.dourado, textShadow: sombraTexto, opacity: minuto, transform: `scale(${1.25 - 0.25 * minuto})` }}>1 minuto</div>
      </AbsoluteFill>
      <Som arquivo={SOM.relogio} em={tMin - 8} volume={0.55} />
      <Som arquivo={SFX.sino} em={tMin} volume={0.2} />
      {[0, 30, 60, 88, 114, 140, 166].map((t, k) => (t < dur ? <Som key={k} arquivo={SOM.coracao} em={t} volume={0.55} /> : null))}
    </AbsoluteFill>
  );
};

// ================================================================ o nome
export const CenaNome: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tNome = q("Fiódor");
  const t28 = q("Vinte");
  const entra = prog(f, 0, 22);
  return (
    <AbsoluteFill style={{ background: PAPEL.medio }}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, dur], [1.0, 1.14])}) translateY(${interpolate(f, [0, dur], [30, -30])}px)` }}>
        <Folha style={{ inset: -60 }} cor="#E4D8BC" borda={0.45} />
        <div style={{ position: "absolute", left: 230, top: 330, width: 620, height: 800, transform: `translateY(${(1 - entra) * 120}px) rotate(${interpolate(f, [0, dur], [-3, 1.5])}deg)`, opacity: entra, background: PAPEL.claro, padding: 22, boxSizing: "border-box", boxShadow: "0 30px 60px rgba(60,40,15,0.45)" }}>
          <RetratoD style={{ inset: 22 }} duotom={false} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 28, color: "#6B5E44" }}>desenho de K. Trutóvski, 1847</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1200 }}>
        <TituloFenda texto="Fiódor Dostoiévski" inicio={tNome - 4} tamanho={96} cor={PAPEL.tinta} passo={1.2} brilho={false} />
        <Entra em={t28}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.3em", color: PAPEL.vermelho }}>28 ANOS</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.pagina} em={0} volume={0.6} />
    </AbsoluteFill>
  );
};

// ================================================================ o segredo (laço aberto)
const Segredo: React.FC<{ f: number; dur: number; luz: number; cortina: number }> = ({ f, dur, luz, cortina }) => {
  const cam = { x: interpolate(f, [0, dur], [80, 160], { ...clamp, easing: suave }), y: interpolate(f, [0, dur], [-40, -80]), zoom: interpolate(f, [0, dur], [1.35, 1.6], { ...clamp, easing: suave }) };
  return (
    <Palco camera={cam}>
      <FundoPraca escuro={0.72} />
      <Plano z={1.3} sombra={8}>
        <Svg>
          <Chao cor="#9A9C92" />
          <TresNosPostes cor="#1A2420" opacidade={0.55} />
          <g opacity={0.5}>
            <Espera cor="#2A3631" />
          </g>
          {/* um, na fila de trás, já sabia */}
          <Figura x={900} y={1290} h={200} pose="camisa" cor="#1A2420" corCamisa={`rgb(${150 + 105 * luz},${150 + 96 * luz},${140 + 86 * luz})`} semente="kachkin" balanco={1} />
        </Svg>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 90px 190px at 900px 1200px, rgba(255,226,170,${0.6 * luz}), rgba(0,0,0,0) 100%)`, mixBlendMode: "screen" }} />
      </Plano>
      <Plano z={0.9}>
        <Svg>
          <Pelotao mira={0.3} y={1680} h={440} x0={600} cor="#020806" />
        </Svg>
      </Plano>
      {/* a borda de uma cortina vermelha espia pelos lados: prenúncio do palco */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[0, 1].map((l) => (
          <path key={l} transform={l ? "translate(1080,0) scale(-1,1)" : undefined} d={`M-40,-40 C${30 + cortina * 60},500 ${10 + cortina * 70},1300 ${30 + cortina * 70},1960 L-40,1960 Z`} fill="#6E2418" opacity={0.95} />
        ))}
      </svg>
      <Neve n={70} semente="segredo" vento={0.6} forca={0.6} />
    </Palco>
  );
};

export const CenaSegredo: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const luz = prog(f, q("alguém") - 4, q("alguém") + 14);
  return (
    <AbsoluteFill>
      <Segredo f={f} dur={dur} luz={luz} cortina={prog(f, q("terminar") - 10, dur, suave)} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 330 }}>
        <Entra em={q("sabia")}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 56, color: COR.douradoClaro, textShadow: sombraTexto }}>alguém já sabia o final</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.sino} em={q("alguém")} volume={0.25} />
      <Som arquivo={SOM.vento} em={0} volume={0.35} />
    </AbsoluteFill>
  );
};

// ================================================================ os três vão para os postes; os soldados apontam
export const CenaPostes: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tSold = q("soldados");
  const anda = prog(f, 0, Math.max(20, tSold - 18), Easing.inOut(Easing.cubic));
  const venda = prog(f, tSold - 18, tSold - 4);
  const mira = prog(f, tSold, Math.min(dur - 2, tSold + 34));
  const soldados = f >= tSold;
  const cam = !soldados
    ? { x: interpolate(f, [0, tSold], [40, -120], { ...clamp, easing: suave }), y: interpolate(f, [0, tSold], [40, 0]), zoom: interpolate(f, [0, tSold], [1.1, 1.3], { ...clamp, easing: suave }) }
    : { x: interpolate(f, [tSold, dur], [160, 120]), y: 140, zoom: interpolate(f, [tSold, dur], [1.55, 1.7]) };
  // os três saem da fila (direita) e caminham até os postes
  const passo = (i: number) => Math.sin((f + i * 7) / 3.2) * 4 * (anda > 0 && anda < 1 ? 1 : 0);
  return (
    <Palco camera={cam}>
      <FundoPraca escuro={soldados ? 0.6 : 0.2} />
      <Plano z={1.3} sombra={8}>
        <Svg>
          <Chao />
          {XPOSTE.map((x, i) => {
            const xx = interpolate(anda, [0, 1], [700 + i * 80, x]);
            const chegou = anda > 0.98;
            return (
              <g key={i}>
                <Poste x={x} y={YCHAO} h={430} />
                <g transform={`translate(0,${-Math.abs(passo(i))})`}>
                  <Figura x={xx} y={YCHAO + 2} h={300} pose={chegou ? "amarrado" : "camisa"} venda={chegou ? venda : 0} cor="#2A3631" semente={`p${i}`} balanco={1.4} />
                </g>
                <Vapor x={xx + 18} y={YCHAO - 265} h={300} semente={`vp${i}`} />
              </g>
            );
          })}
          <Espera x0={900} />
        </Svg>
      </Plano>
      <Plano z={0.9} sombra={14}>
        <Svg>
          <g opacity={soldados ? 1 : 0.0}>
            <Pelotao mira={mira} y={1680} h={460} x0={600} />
          </g>
        </Svg>
      </Plano>
      <Neve n={110} semente="postes" vento={0.9} />
      {soldados ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)" }} /> : null}
      <Som arquivo={SOM.vento} em={0} volume={0.35} />
      {[4, 13, 22, 31, 40].map((t, k) => (t < tSold ? <Som key={k} arquivo={`audio/sfx/passos/footstep_snow_00${k % 3}.ogg`} em={t} volume={0.35} /> : null))}
      <Som arquivo="audio/sfx/papel/cloth1.ogg" em={tSold - 16} volume={0.4} />
      <Som arquivo={SOM.cao} em={tSold + 4} volume={0.45} />
      <Som arquivo={SOM.cao2} em={tSold + 12} volume={0.4} />
      <Som arquivo={SOM.cao} em={tSold + 19} volume={0.35} />
    </Palco>
  );
};

// ================================================================ a farsa: quem sabia, o perdão já decidido, o palco, o cochicho
export const CenaFarsa: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tPerdao = q("perdão");
  const tEra = q("Era");
  const tChefe = q("chefe");
  const tEnc = q("encenação");
  const parte = f < tPerdao ? 0 : f < tEra ? 1 : f < tChefe ? 2 : 3;
  if (parte === 0) {
    // "Lembra de quem já sabia o final?" — volta a imagem do segredo
    return (
      <AbsoluteFill>
        <Segredo f={f + 40} dur={tPerdao + 80} luz={1} cortina={0.6} />
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 330 }}>
          <Entra em={4}>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 56, color: COR.douradoClaro, textShadow: sombraTexto }}>lembra?</div>
          </Entra>
        </AbsoluteFill>
        <Som arquivo={SFX.sino} em={2} volume={0.25} />
      </AbsoluteFill>
    );
  }
  if (parte === 1) {
    // o perdão já estava decidido: o papel do czar, carimbado antes da cerimônia
    const l = f - tPerdao;
    return (
      <AbsoluteFill style={{ background: PAPEL.medio }}>
        <AbsoluteFill style={{ transform: `scale(${interpolate(l, [0, tEra - tPerdao], [1.02, 1.12])})` }}>
          <Folha style={{ inset: -60 }} cor="#E4D8BC" borda={0.45} />
          <div style={{ position: "absolute", left: 300, top: 320, width: 480, height: 620, borderRadius: "50%", overflow: "hidden", border: `8px solid ${COR.dourado}` }}>
            <Img src={staticFile("historia/nicolau-i-kruger-1852.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", filter: "sepia(0.3)" }} />
          </div>
          <Folha style={{ left: 140, right: 140, top: 1000, height: 220 }} cor="#F2E9D3">
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 58, color: PAPEL.tinta }}>o perdão</div>
          </Folha>
          <Carimbo texto="JÁ DECIDIDO" em={tPerdao + 6} x={540} y={1110} giro={-8} tamanho={70} />
        </AbsoluteFill>
        <Som arquivo={SOM.carimbo} em={tPerdao + 6} volume={0.7} />
      </AbsoluteFill>
    );
  }
  if (parte === 2) {
    // "Era tudo encenação": a câmera recua e a praça é um palco de papel
    const l = f - tEra;
    const lim = tChefe - tEra;
    const recua = prog(l, 0, Math.min(lim, 40), Easing.inOut(Easing.cubic));
    const escala = interpolate(recua, [0, 1], [1.3, 0.62]);
    return (
      <AbsoluteFill style={{ background: "#120B07" }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at 50% 45%, #3A2614, #0B0604 80%)" }} />
        <AbsoluteFill style={{ transform: `scale(${escala})`, transformOrigin: "50% 48%" }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden" }}>
            <Palco camera={{ x: 0, y: 0, zoom: 1 }}>
              <FundoPraca />
              <Plano z={1.3} sombra={8}>
                <Svg>
                  <Chao />
                  <TresNosPostes />
                  <Espera />
                </Svg>
              </Plano>
              <Plano z={0.95} sombra={12}>
                <Svg>
                  <Pelotao mira={1} y={1660} h={420} x0={620} />
                </Svg>
              </Plano>
            </Palco>
          </div>
          <Proscenio />
        </AbsoluteFill>
        <Carimbo texto="ENCENAÇÃO" em={tEnc + 2} x={540} y={760} giro={-6} tamanho={84} cor="#F1D7A6" />
        <Som arquivo={SOM.carimbo} em={tEnc + 2} volume={0.7} />
        <Som arquivo="audio/sfx/papel/cloth1.ogg" em={tEra} volume={0.4} />
      </AbsoluteFill>
    );
  }
  // "só um dos presos sabia: um chefe de polícia tinha cochichado para ele"
  const l = f - tChefe;
  const lim = dur - tChefe;
  const chega = prog(l, 0, 24, suave);
  return (
    <AbsoluteFill>
      <Palco camera={{ x: interpolate(l, [0, lim], [-20, 20]), y: 0, zoom: interpolate(l, [0, lim], [1.15, 1.35]) }} fundo="#0A1511">
        <Plano z={2}>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, #1E2B26, #46524B 70%, #8E9A90 100%)" }} />
        </Plano>
        <Plano z={1} sombra={12}>
          <Svg>
            <path d="M-300,1560 C200,1540 800,1580 1400,1550 L1400,2200 L-300,2200 Z" fill="#B9B6AA" />
            <Figura x={620} y={1560} h={540} pose="camisa" cor="#1A2420" corCamisa="#FFF3DA" semente="kachkin" balanco={1} cabeca={-6 * chega} />
            {/* o chefe de polícia se inclina e cochicha */}
            <Figura x={interpolate(chega, [0, 1], [180, 380])} y={1560} h={600} pose="casaco" cor="#020806" inclina={14 * chega} cabeca={10 * chega} semente="galakhov" />
          </Svg>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 260px 520px at 620px 1250px, rgba(255,226,170,0.35), rgba(0,0,0,0) 100%)", mixBlendMode: "screen" }} />
        </Plano>
        <Plano z={0.8}>
          <Poeira n={40} semente="cochicho" forca={0.5} />
        </Plano>
      </Palco>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 330 }}>
        <Entra em={tChefe + 6}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, color: COR.papel, textShadow: sombraTexto }}>“todos serão perdoados”</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.sopro} em={tChefe + 4} volume={0.25} />
    </AbsoluteFill>
  );
};

/** Proscênio de papel: arco, cortinas abertas e ribalta acesa. */
const Proscenio: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <path d="M-700,-700 L1780,-700 L1780,2620 L-700,2620 Z M0,0 L0,1920 L1080,1920 L1080,0 Z" fill="#5C1E14" fillRule="evenodd" />
    <path d="M-40,-40 Q540,140 1120,-40 L1120,90 Q540,260 -40,90 Z" fill="#7A2A1C" />
    <path d="M-40,-40 Q540,140 1120,-40" fill="none" stroke={COR.dourado} strokeWidth={10} />
    {[0, 1].map((lado) => (
      <g key={lado} transform={lado ? "translate(1080,0) scale(-1,1)" : undefined}>
        <path d="M-60,-40 C120,300 60,1200 100,1960 L-60,1960 Z" fill="#8E2B1E" />
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M${-20 + k * 30},-40 C${110 + k * 20},300 ${50 + k * 18},1200 ${80 + k * 16},1960`} fill="none" stroke="#5C1E14" strokeWidth={6} opacity={0.6} />
        ))}
      </g>
    ))}
    <rect x={-60} y={1890} width={1200} height={70} fill="#2A160C" />
    {Array.from({ length: 9 }, (_, i) => (
      <ellipse key={i} cx={60 + i * 120} cy={1890} rx={30} ry={10} fill="#FFE2A8" opacity={0.85} />
    ))}
  </svg>
);
