import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, interpolateColors, random, staticFile, useCurrentFrame } from "remotion";
import { Gravura } from "../carrossel/base";
import { Livro3D } from "../doc/Livro3D";
import { Grao } from "../doc/efeitos";
import { Legenda, type Narracao } from "../doc/narracao";
import { VINHETA_CURTA_S, VinhetaCurta } from "../doc/pecas";
import { SFX, Som, Trilha } from "../doc/som";
import { COR, FPS, TEXTO, TITULO, capaLocal, clamp, livroPorNumero } from "../doc/tema";
import narracao from "../narracao/dickens-bergkristall.json";
import { ALT, Aldeia, CHAO, CamCtx, Casario, LARG, Lasca, Neve, No, Nuvem, Pinheiros, Serra, trilho, type Cam } from "./mundo";

// "De Londres ao cristal": a ponte Dickens → Bergkristall num plano só.
// A câmera sai de uma rua de Londres em 1843, sobe pelas nuvens, desce nos
// Alpes de Stifter, segue as duas crianças pela neve, atravessa a nevasca,
// entra no gelo e sai no amanhecer com o livro. Fatos: docs/fontes.md.

const NAR = narracao as Narracao;
const FIM = Math.round(NAR.duracao * FPS) + 16;
export const CRISTAL_FILME_QUADROS = FIM + Math.round(VINHETA_CURTA_S * FPS);

// velocidade da câmera (unidades por segundo): nunca para
const T_V = [0, 2.7, 3.3, 4.0, 4.6, 8.8, 13.6, 14.4, 16.8, 17.5, 22.0, 22.5, 23.2, 32];
const V = [380, 450, 3800, 3800, 330, 380, 430, 950, 800, 190, 190, 1600, 160, 110];
const Z = trilho(T_V, V, CRISTAL_FILME_QUADROS + 2, FPS);
const zEm = (t: number) => Z[Math.max(0, Math.min(Z.length - 1, Math.round(t * FPS)))];
/** z de um objeto que está a `d` da câmera no instante `t`. */
const em = (t: number, d: number) => zEm(t) + d;

const yCam = (t: number) => interpolate(t, [0, 2.5, 3.4, 4.2, 5.0, 8.8, 32], [150, 110, -900, -1500, -950, 180, 180], { ...clamp, easing: Easing.inOut(Easing.sin) });
const tiltCam = (t: number) => interpolate(t, [2.5, 3.4, 4.3, 5.4, 8.6], [0, 420, 60, -260, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });

/** Gravura com corpo: a silhueta preenchida (public/ilustracoes/silhuetas) fica atrás do traço, para o fundo não atravessar a figura. */
const GravuraCheia: React.FC<{ nome: string; traco: string; corpo: string }> = ({ nome, traco, corpo }) => {
  const sil = staticFile(`ilustracoes/silhuetas/${nome}.webp`);
  return (
    <>
      <Img src={sil} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
      <div style={{ position: "absolute", inset: 0, background: corpo, WebkitMaskImage: `url(${sil})`, maskImage: `url(${sil})`, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "center", maskPosition: "center" }} />
      <Gravura nome={nome} cor={traco} estilo={{ position: "absolute", inset: 0 }} />
    </>
  );
};

const suave = Easing.bezier(0.16, 1, 0.3, 1);
const r = (s: string, i: number) => random(`${s}-${i}`);

// tempos (s) em que a narração diz cada coisa
const T = { ano: 3.44, criancas: 8.88, neve: 13.9, caverna: 17.1, cristal: 17.36, titulo: 20.9, explode: 22.45, livro: 22.67, chamada: 25.76 };

// ---------------------------------------------------------------- céu e chão (na tela)
const Ceu: React.FC<{ t: number; tilt: number }> = ({ t, tilt }) => {
  const k = [0, 3.3, 4.6, 13.4, 15, 17, 22.3, 23.4];
  const topo = interpolateColors(t, k, ["#060A19", "#0B1230", "#8FA9C4", "#8FA9C4", "#050A1C", "#030B1E", "#030B1E", "#25386A"]);
  const base = interpolateColors(t, k, ["#2A3152", "#3A4674", "#EEF2F5", "#EEF2F5", "#1C2D55", "#0C2F58", "#0C2F58", "#F6B669"]);
  const chao1 = interpolateColors(t, k, ["#1A1F36", "#1A1F36", "#F4F7FA", "#F4F7FA", "#5C6F9E", "#274A7A", "#274A7A", "#FBEADB"]);
  const chao2 = interpolateColors(t, k, ["#07090F", "#07090F", "#C4D2E0", "#C4D2E0", "#1A2748", "#0B1C3A", "#0B1C3A", "#E0BFAA"]);
  const h = ALT / 2 + tilt;
  const noite = interpolate(t, [0, 3.2, 4.2, 13.6, 15, 22.3, 23.2], [1, 1, 0, 0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: Math.max(0, h + 2), background: `linear-gradient(180deg, ${topo}, ${base})` }} />
      {noite > 0
        ? Array.from({ length: 90 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: r("ex", i) * LARG, top: r("ey", i) * (h - 40) + tilt * 0.15, width: 2 + r("et", i) * 3, height: 2 + r("et", i) * 3, borderRadius: 9, background: "#FFF", opacity: noite * (0.35 + 0.65 * Math.abs(Math.sin(t * (1 + r("ef", i) * 2) + i))) }} />
          ))
        : null}
      {/* lua */}
      <div style={{ position: "absolute", left: 720, top: 250 + tilt * 0.5, width: 150, height: 150, borderRadius: "50%", background: "radial-gradient(circle at 40% 40%, #FFFDF2, #E6E2C8)", boxShadow: "0 0 90px 40px rgba(255,250,220,0.28)", opacity: interpolate(t, [0, 3.0, 3.6, 14.2, 15.2, 17], [1, 1, 0, 0, 0.9, 0], clamp) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: h, bottom: 0, background: `linear-gradient(180deg, ${chao1}, ${chao2})` }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- texto no espaço
/** Frase que mora no mundo: nasce ao longe quando é dita, cresce e atravessa a câmera. */
const Texto: React.FC<{ quando: number; x?: number; dy?: number; children: React.ReactNode; tam?: number; cor?: string; italico?: boolean; linhas?: number; d?: number }> = ({ quando, x = 0, dy = -260, children, tam = 110, cor = "#FFFFFF", italico, linhas = 1, d = 900 }) => (
  <No x={x} y={yCam(quando + 0.7) + dy} z={em(quando, d)} w={1200} h={tam * 1.12 * linhas} ancora="centro" perto={[430, 640]} longe={[d + 40, d + 260]}>
    <div style={{ width: 1200, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontStyle: italico ? "italic" : "normal", fontSize: tam, lineHeight: 1.12, color: cor, whiteSpace: "pre-line", textShadow: cor === "#16222F" || cor === "#8A5A14" ? "0 0 30px rgba(255,255,255,0.9), 0 0 8px rgba(255,255,255,0.8)" : "0 6px 40px rgba(0,0,0,0.6), 0 0 12px rgba(0,0,0,0.4)" }}>{children}</div>
  </No>
);

// ---------------------------------------------------------------- contador de anos
const Ano: React.FC<{ t: number; de: number; ate: number; t0: number; t1: number; entra: number; sai: number; y: number; rotulo: (ano: number) => string; cor?: string }> = ({ t, de, ate, t0, t1, entra, sai, y, rotulo, cor = COR.douradoClaro }) => {
  const o = interpolate(t, [entra, entra + 0.3, sai - 0.35, sai], [0, 1, 1, 0], clamp);
  if (o <= 0) {
    return null;
  }
  const v = interpolate(t, [t0, t1], [de, ate], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ano = Math.round(v);
  const fr = Math.abs(v - ano); // 0 no número cheio, 0.5 na virada
  const sc = 1 + (0.5 - fr) * 0.12 * (v > de && v < ate ? 1 : 0) + interpolate(t, [entra, entra + 0.45], [0.5, 0], { ...clamp, easing: suave });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: o, zIndex: 5 }}>
      <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 330, lineHeight: 0.9, color: cor, fontVariantNumeric: "lining-nums", transform: `scale(${sc})`, filter: `blur(${fr * 7}px)`, textShadow: "0 0 70px rgba(255,214,150,0.55), 0 8px 30px rgba(0,0,0,0.5)" }}>{ano}</div>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.26em", textTransform: "uppercase", color: cor, marginTop: 26 }}>{rotulo(ano)}</div>
    </div>
  );
};

// ---------------------------------------------------------------- o mundo
const POSTES = [460, 1150, 1900];
const RUA = [700, 1020, 1360, 1750, 2200];
const FILEIRAS = Array.from({ length: 26 }).map((_, i) => ({ z: em(4.8, 500) + i * 190, lado: i % 2 ? 1 : -1, i }));
const LASCAS = Array.from({ length: 26 }).map((_, i) => {
  const ang = r("la", i) * Math.PI * 2;
  const raio = 560 + r("lr", i) * 380;
  return { z: em(T.caverna, 260) + i * 60, x: Math.cos(ang) * raio, y: 180 + Math.sin(ang) * raio * 1.5, w: 240 + r("lw", i) * 320, h: 700 + r("lh", i) * 900, giro: (ang * 180) / Math.PI + 90, i };
});

const Mundo: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const zKid = cam.z + interpolate(t, [8.4, 10.2, 15.2, 17.0], [1900, 760, 760, 2600], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const passo = Math.sin(t * 7.2);
  return (
    <>
      {/* ---------- Londres, 1843 ---------- */}
      <No x={0} y={CHAO} z={3300} w={5200} h={900} perto={[500, 1100]}>
        <Casario semente="fundo" w={5200} h={900} cor="#39446E" acesas={0.22} />
      </No>
      {/* cúpula ao longe */}
      <No x={-500} y={CHAO - 380} z={3600} w={900} h={1100} perto={[500, 1100]}>
        <svg width={900} height={1100} viewBox="0 0 900 1100">
          <path d="M150,1100 L150,620 C150,330 330,210 450,200 C570,210 750,330 750,620 L750,1100 Z" fill="#46527F" />
          <rect x={415} y={60} width={70} height={150} fill="#46527F" />
          <path d="M405,70 L450,0 L495,70 Z" fill="#46527F" />
        </svg>
      </No>
      {RUA.map((z, i) => (
        <React.Fragment key={z}>
          <No x={-1750} y={CHAO} z={z} w={2700} h={820} perto={[150, 420]}>
            <Casario semente={`e${i}`} w={2700} h={820} cor={["#0A0D1C", "#101530", "#171E40", "#1F2850", "#28325E"][i]} acesas={0.34} />
          </No>
          <No x={1750} y={CHAO} z={z + 90} w={2700} h={820} perto={[150, 420]}>
            <Casario semente={`d${i}`} w={2700} h={820} cor={["#0A0D1C", "#101530", "#171E40", "#1F2850", "#28325E"][i]} acesas={0.34} />
          </No>
        </React.Fragment>
      ))}
      {POSTES.map((z, i) => (
        <No key={z} x={i % 2 ? 330 : -330} y={CHAO} z={z} w={300} h={640} perto={[110, 300]}>
          <div style={{ position: "absolute", left: 143, top: 150, width: 14, height: 490, background: "#05070E" }} />
          <div style={{ position: "absolute", left: 120, top: 90, width: 60, height: 70, background: "#FFD489", clipPath: "polygon(20% 0, 80% 0, 100% 100%, 0 100%)", opacity: 0.85 + 0.15 * Math.sin(t * 9 + i) }} />
          <div style={{ position: "absolute", left: -150, top: -180, width: 600, height: 600, background: "radial-gradient(circle, rgba(255,206,120,0.6), rgba(255,190,90,0.16) 35%, rgba(255,190,90,0) 65%)" }} />
        </No>
      ))}
      {/* bruma da rua */}
      {[900, 1500, 2100, 2700].map((z, i) => (
        <No key={z} x={(i % 2 ? 1 : -1) * 200} y={CHAO + 120} z={z} w={3600} h={900} perto={[120, 500]} opacidade={0.28}>
          <Nuvem semente={`br${i}`} w={3600} h={900} cor="150,165,215" />
        </No>
      ))}

      {/* ---------- nuvens entre os dois mundos ---------- */}
      {Array.from({ length: 16 }).map((_, i) => (
        <No key={i} x={(r("cx", i) - 0.5) * 3600} y={-900 - r("cy", i) * 1400} z={2500 + i * 190} w={2600} h={1500} ancora="centro" perto={[90, 600]} longe={[1500, 2400]}>
          <Nuvem semente={`nu${i}`} w={2600} h={1500} />
        </No>
      ))}

      {/* ---------- os Alpes de Stifter ---------- */}
      <No x={1500} y={CHAO} z={32000} w={52000} h={9500} longe={[26000, 29500]}>
        <div style={{ transform: "scale(10)", transformOrigin: "0 0" }}><Serra semente="s1" w={5200} h={950} cor="#AFC0D2" neve="#F7FAFC" pontas={7} /></div>
      </No>
      <No x={-2500} y={CHAO} z={27000} w={44000} h={6200} longe={[21500, 24500]}>
        <div style={{ transform: "scale(10)", transformOrigin: "0 0" }}><Serra semente="s2" w={4400} h={620} cor="#8FA5BC" neve="#F2F6FA" pontas={9} /></div>
      </No>
      {/* a montanha do livro (gravura da edição) */}
      <No x={200} y={CHAO} z={23500} w={13000} h={4960} longe={[18000, 21000]}>
        <Gravura nome="Bergkristall_B01_montanha" cor="#1F3147" estilo={{ position: "absolute", inset: 0 }} />
      </No>
      <No x={3000} y={CHAO} z={21500} w={30000} h={2600} longe={[15500, 17500]}>
        <div style={{ transform: "scale(10)", transformOrigin: "0 0" }}><Serra semente="s3" w={3000} h={260} cor="#6F8AA6" neve="#E8EFF5" pontas={11} /></div>
      </No>
      <No x={-1500} y={CHAO} z={19500} w={24000} h={1500} longe={[13000, 15000]}>
        <div style={{ transform: "scale(10)", transformOrigin: "0 0" }}><Serra semente="s4" w={2400} h={150} cor="#4F6C88" neve="#DCE7F0" pontas={13} /></div>
      </No>
      {/* aldeia */}
      <No x={1750} y={CHAO} z={em(8.6, 2600)} w={1900} h={900} perto={[600, 1100]} longe={[4200, 5200]}>
        <Aldeia semente="al" w={1900} h={900} />
      </No>
      {FILEIRAS.map(({ z, lado, i }) => (
        <No key={i} x={lado * (1180 + r("fx", i) * 700)} y={CHAO} z={z} w={1300} h={560 + r("fh", i) * 300} perto={[130, 380]} longe={[5200, 6400]}>
          <Pinheiros semente={`p${i}`} w={1300} h={560 + r("fh", i) * 300} n={4} cor={i % 3 ? "#17322F" : "#1E3D3A"} />
        </No>
      ))}
      {/* dunas de neve: dão chão e paralaxe rente */}
      {Array.from({ length: 30 }).map((_, i) => (
        <No key={i} x={(r("dx", i) - 0.5) * 2600} y={CHAO + 40} z={em(4.8, 300) + i * 180} w={1500} h={150} perto={[90, 260]} longe={[3600, 4600]}>
          <div style={{ width: 1500, height: 150, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 20%, #FFFFFF, rgba(214,226,238,0.9) 55%, rgba(200,214,230,0) 72%)" }} />
        </No>
      ))}
      {Array.from({ length: 14 }).map((_, i) => (
        <No key={`a${i}`} x={(r("ax", i) - 0.5) * 3000} y={CHAO + 40} z={em(T.explode, 500) + i * 170} w={1700} h={170} perto={[90, 260]} opacidade={t > T.explode ? 1 : 0}>
          <div style={{ width: 1700, height: 170, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 20%, #FFFFFF, rgba(236,226,226,0.9) 55%, rgba(230,214,214,0) 72%)" }} />
        </No>
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <No key={`b${i}`} x={(i % 2 ? 1 : -1) * (1300 + r("bx", i) * 600)} y={CHAO} z={em(T.explode, 900) + i * 260} w={1300} h={700} perto={[130, 380]} opacidade={t > T.explode ? 1 : 0}>
          <Pinheiros semente={`q${i}`} w={1300} h={700} n={4} />
        </No>
      ))}
      {/* as duas crianças (gravura da edição) */}
      <No x={Math.sin(t * 0.8) * 30} y={CHAO + 8} z={zKid} w={540} h={678} perto={[200, 420]} longe={[1500, 2300]} opacidade={interpolate(t, [8.3, 9.0, 16.0, 17.0], [0, 1, 1, 0], clamp)}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", transform: `translateY(${-Math.abs(passo) * 9}px) rotate(${passo * 1.6}deg)` }}>
          <GravuraCheia nome="Bergkristall_B03_irmaos_caminho" traco="#16222F" corpo="#F3ECDD" />
        </div>
      </No>
      {/* o marco na neve */}
      <No x={-470} y={CHAO + 10} z={em(15.0, 620)} w={420} h={468} perto={[170, 380]} longe={[2400, 3200]}>
        <GravuraCheia nome="Bergkristall_B05_marco_neve" traco="#16222F" corpo="#F3ECDD" />
      </No>

      {/* ---------- a boca do gelo ---------- */}
      <No x={0} y={180} z={em(T.caverna, 240)} w={7000} h={9000} ancora="centro" perto={[60, 200]} longe={[2600, 3400]}>
        <svg width={7000} height={9000} viewBox="0 0 7000 9000">
          <path fillRule="evenodd" d="M0,0 H7000 V9000 H0 Z M3500,3820 L3780,3990 L3960,4330 L3900,4760 L3700,5150 L3460,5230 L3200,5080 L3040,4700 L3020,4300 L3200,3980 Z" fill="#0A1930" />
          <path d="M3500,3820 L3780,3990 L3960,4330 L3900,4760 L3700,5150 L3460,5230 L3200,5080 L3040,4700 L3020,4300 L3200,3980 Z" fill="none" stroke="#BFE4FF" strokeOpacity={0.7} strokeWidth={10} />
        </svg>
      </No>
      {/* fundo do gelo: acompanha a câmera */}
      <No x={cam.x} y={cam.y} z={cam.z + 2500} w={3200} h={5400} ancora="centro" opacidade={interpolate(t, [T.caverna - 0.5, T.caverna + 0.1, T.explode - 0.05, T.explode + 0.25], [0, 1, 1, 0], clamp)}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 55% 45% at 50% 50%, #5FB6F2, #154C8C 45%, #061730 80%)" }} />
        <Gravura nome="Bergkristall_B07_gelo" cor="rgba(210,238,255,0.5)" estilo={{ position: "absolute", left: 700, top: 1300, width: 1800, height: 2800, transform: `scale(${1 + (t - T.caverna) * 0.03})` }} />
      </No>
      {LASCAS.map((l) => (
        <No key={l.i} x={l.x} y={l.y} z={l.z} w={l.w} h={l.h} ancora="centro" perto={[70, 300]} longe={[1900, 2500]} opacidade={interpolate(t, [T.explode, T.explode + 0.3], [1, 0], clamp)}>
          <div style={{ width: l.w, height: l.h, transform: `rotate(${l.giro + Math.sin(t * 0.9 + l.i) * 4}deg)`, filter: `brightness(${1 + 0.35 * Math.sin(t * 3 + l.i * 1.7)})` }}>
            <Lasca semente={`k${l.i}`} w={l.w} h={l.h} tom={l.i % 3 ? "#8FD0FF" : "#C9B8FF"} />
          </div>
        </No>
      ))}
    </>
  );
};

/** Os textos moram no mesmo espaço, mas acima da correção de cor. */
const Textos: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => (
  <>
    <Texto quando={-0.6} dy={-430} tam={50} cor={COR.douradoClaro}>
      SE VOCÊ AMA
    </Texto>
    <Texto quando={0.3} dy={-330} tam={150} italico linhas={2}>
      {"Um Conto\nde Natal"}
    </Texto>
    <Texto quando={2.0} dy={-120} tam={46} cor={COR.douradoClaro}>
      CHARLES DICKENS · LONDRES
    </Texto>

    <Texto quando={5.75} dy={-300} tam={44} cor="#16222F">
      ADALBERT STIFTER PUBLICA
    </Texto>
    <Texto quando={6.6} dy={-360} tam={120} cor="#16222F" italico linhas={2}>
      {"a sua história\nde Natal"}
    </Texto>

    <Texto quando={8.7} dy={-440} tam={112} cor="#16222F">
      Sem fantasmas.
    </Texto>
    <Texto quando={10.0} x={-60} dy={-450} tam={112} cor="#16222F" italico>
      Duas crianças,
    </Texto>
    <Texto quando={11.05} x={60} dy={-460} tam={118} cor="#16222F" italico>
      uma montanha
    </Texto>
    <Texto quando={12.1} dy={-500} tam={112} cor="#8A5A14" linhas={2}>
      {"e a véspera\nde Natal."}
    </Texto>

    <Texto quando={13.75} x={-120} dy={-520} tam={170} italico d={1100}>
      A noite,
    </Texto>
    <Texto quando={14.55} x={140} dy={-380} tam={170} italico d={1150}>
      a neve
    </Texto>
    <Texto quando={15.2} x={-80} dy={-240} tam={170} cor="#BFE4FF" italico d={1150}>
      e o gelo
    </Texto>
    <Texto quando={15.95} dy={300} tam={70} cor={COR.douradoClaro} d={1150}>
      MUDAM O CAMINHO
    </Texto>

    {/* o nome do conto, dentro do cristal */}
    <No x={0} y={cam.y - 40} z={em(21.9, 760)} w={1200} h={260} ancora="centro" perto={[200, 420]} opacidade={interpolate(t, [T.titulo - 0.5, T.titulo + 0.2, T.explode, T.explode + 0.2], [0, 1, 1, 0], clamp)}>
      <div style={{ width: 1200, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.3em", color: "#DDF1FF", textShadow: "0 0 24px rgba(120,200,255,0.9)" }}>E O CHAMOU DE</div>
      <div style={{ width: 1200, textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontStyle: "italic", fontSize: 132, lineHeight: 1.05, backgroundImage: `linear-gradient(105deg, #FFFFFF 0%, #BFE4FF ${(t - T.titulo) * 70 - 20}%, #FFFFFF ${(t - T.titulo) * 70}%, #9CCBFF ${(t - T.titulo) * 70 + 25}%, #FFFFFF 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 30px rgba(120,200,255,0.85))" }}>Bergkristall</div>
    </No>
  </>
);

// ---------------------------------------------------------------- fecho: livro e chamada
const Fecho: React.FC<{ t: number }> = ({ t }) => {
  const livro = livroPorNumero("06");
  const tl = t - T.livro;
  const entra = interpolate(tl, [0, 0.9], [0, 1], { ...clamp, easing: suave });
  const cta = interpolate(t, [T.chamada - 0.1, T.chamada + 0.5], [0, 1], { ...clamp, easing: suave });
  if (tl < -0.2) {
    return null;
  }
  return (
    <AbsoluteFill>
      {/* sol nascendo atrás do livro */}
      <div style={{ position: "absolute", left: 540 - 900, top: 760 - 900 - cta * 120, width: 1800, height: 1800, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,236,190,0.95), rgba(255,196,110,0.5) 22%, rgba(255,170,80,0.12) 45%, rgba(255,170,80,0) 62%)", opacity: entra }} />
      <div style={{ position: "absolute", left: 540 - 1300, top: 760 - 1300 - cta * 120, width: 2600, height: 2600, background: "repeating-conic-gradient(from 0deg, rgba(255,226,170,0.16) 0deg 5deg, rgba(255,226,170,0) 5deg 15deg)", WebkitMaskImage: "radial-gradient(circle, #000 12%, transparent 62%)", maskImage: "radial-gradient(circle, #000 12%, transparent 62%)", transform: `rotate(${t * 7}deg)`, opacity: entra * 0.9 }} />
      {/* estilhaços do cristal */}
      {Array.from({ length: 26 }).map((_, i) => {
        const a = r("ea", i) * Math.PI * 2;
        const d = interpolate(tl, [-0.2, 1.6], [0, 500 + r("ed", i) * 1300], { ...clamp, easing: Easing.out(Easing.cubic) });
        const tam = 40 + r("es", i) * 110;
        return (
          <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * d - tam / 2, top: 800 + Math.sin(a) * d * 1.4 - tam, width: tam, height: tam * 2.4, opacity: interpolate(tl, [-0.2, 0, 1.2, 1.9], [0, 1, 0.7, 0], clamp), transform: `rotate(${(a * 180) / Math.PI + 90 + tl * 120 * (r("eg", i) - 0.5)}deg)` }}>
            <Lasca semente={`x${i}`} w={tam} h={tam * 2.4} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330 - cta * 150, display: "flex", justifyContent: "center", transform: `scale(${1 - cta * 0.16})`, transformOrigin: "50% 30%" }}>
        <Sequence from={Math.round(T.livro * FPS)} layout="none">
          <Livro3D livro={livro} src={capaLocal(livro)} largura={520} angulo={26} />
        </Sequence>
      </div>
      {/* título em português */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1190 - cta * 190, textAlign: "center", opacity: interpolate(tl, [0.3, 0.9], [0, 1], clamp) }}>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 104, lineHeight: 1, color: "#1B2233", transform: `translateY(${(1 - interpolate(tl, [0.3, 1.0], [0, 1], { ...clamp, easing: suave })) * 50}px)` }}>O Cristal de Rocha</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 46, color: "#3B3340", marginTop: 14, opacity: interpolate(t, [24.0, 24.5], [0, 1], clamp) }}>Adalbert Stifter · tradução direta do alemão</div>
      </div>
      {/* chamada */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1250, textAlign: "center", opacity: cta, transform: `translateY(${(1 - cta) * 80}px)` }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 62, letterSpacing: "0.2em", color: "#1B2233" }}>COMENTE</div>
        <div style={{ display: "inline-block", marginTop: 12, padding: "6px 54px 14px", background: "#0B2A4E", borderRadius: 14, transform: `scale(${1 + 0.035 * Math.sin((t - T.chamada) * 6)}) rotate(-2deg)`, boxShadow: "0 18px 50px rgba(11,42,78,0.55), inset 0 0 0 3px rgba(191,228,255,0.6)" }}>
          <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 170, lineHeight: 1, color: "#E6F5FF", letterSpacing: "0.04em", textShadow: "0 0 30px rgba(140,210,255,0.9)" }}>CRISTAL</span>
        </div>
        <div style={{ fontFamily: TEXTO, fontSize: 50, color: "#1B2233", marginTop: 30, opacity: interpolate(t, [26.8, 27.3], [0, 1], clamp) }}>
          e receba a <b>amostra grátis</b> · nº 06 na bio
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- o filme
export const CristalFilme: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cam: Cam = {
    x: Math.sin(t * 0.7) * 40 + Math.sin(t * 1.9) * 10 + interpolate(t, [13.9, 15, 17], [0, 1, 0], clamp) * Math.sin(t * 11) * 14,
    y: yCam(t) + Math.sin(t * 1.3) * 10,
    z: Z[Math.min(Z.length - 1, f)],
    tilt: tiltCam(t),
  };
  const vel = interpolate(t, T_V, V, clamp);
  const nevasca = interpolate(t, [13.6, 14.6, 16.6, 17.1], [0, 1, 1, 0], clamp);
  const rolo = Math.sin(t * 0.9) * 0.5 + interpolate(t, [3.2, 3.7, 4.4], [0, -3, 0], clamp) + nevasca * Math.sin(t * 5) * 0.8;
  const zoom = 1.03 + interpolate(t, [T.explode - 0.3, T.explode, T.explode + 0.6], [0, 0.18, 0], clamp);
  // correção de cor por multiplicação: escurece para a noite, esquenta no amanhecer
  const grade = interpolateColors(t, [0, 13.4, 14.8, 16.9, 17.3, 22.4, 23.2], ["#FFFFFF", "#FFFFFF", "#44568C", "#3A4C84", "#FFFFFF", "#FFFFFF", "#FFE3BC"]);
  const branco = interpolate(t, [3.25, 3.75, 4.15, 5.0], [0, 0.94, 0.94, 0], clamp) + interpolate(t, [T.explode - 0.15, T.explode, T.explode + 0.15, T.explode + 0.9], [0, 1, 1, 0], clamp);
  const fimFilme = f >= FIM - 6;
  return (
    <AbsoluteFill style={{ background: "#03060F", fontVariantNumeric: "lining-nums" }}>
      <CamCtx.Provider value={cam}>
        <AbsoluteFill style={{ transform: `scale(${zoom}) rotate(${rolo}deg)` }}>
          <Ceu t={t} tilt={cam.tilt} />
          <AbsoluteFill style={{ overflow: "hidden" }}>
            <Mundo t={t} cam={cam} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: grade, mixBlendMode: "multiply" }} />
          {/* luz quente de baixo em Londres, frio no gelo */}
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 40% at 50% 100%, rgba(255,180,90,0.35), rgba(255,180,90,0) 70%)", mixBlendMode: "screen", opacity: interpolate(t, [0, 2.8, 3.4], [1, 1, 0], clamp) }} />
          <AbsoluteFill style={{ overflow: "hidden" }}>
            <Neve t={t} n={190} vento={60 + nevasca * 900} queda={240 + nevasca * 260} velocidade={vel} forca={interpolate(t, [0, 3.2, 3.6, 4.8, 5.4, 16.9, 17.2], [0.8, 0.8, 0, 0, 0.9, 1, 0], clamp)} />
            <Textos t={t} cam={cam} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "#F3F7FB", opacity: Math.min(1, branco) }} />
          <AbsoluteFill style={{ background: "#DCE8F4", opacity: nevasca * 0.16 }} />
        </AbsoluteFill>
      </CamCtx.Provider>

      <Ano t={t} de={1843} ate={1845} t0={3.5} t1={4.5} entra={3.0} sai={5.3} y={360} cor={t < 3.9 ? COR.douradoClaro : "#16222F"} rotulo={(a) => (a < 1845 ? "Londres" : "dois anos depois")} />
      <Ano t={t} de={1845} ate={1853} t0={17.5} t1={19.2} entra={17.3} sai={20.5} y={300} cor="#E6F5FF" rotulo={(a) => (a < 1853 ? "o conto de 1845" : "ele reescreve o conto")} />

      <Fecho t={t} />

      {fimFilme ? null : (
        <>
          <div style={{ position: "absolute", left: 60, top: 96, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", textTransform: "uppercase", color: t > 4.2 && t < 13.8 ? "#16222F" : COR.dourado, opacity: 0.85 }}>O Escaravelho · nº 06</div>
          <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${(f / CRISTAL_FILME_QUADROS) * 100}%`, background: COR.dourado }} />
        </>
      )}
      <Legenda narracao={NAR} y={1560} ate={FIM} ocultar={[[Math.round(T.livro * FPS), FIM]]} />
      {/* vinheta nas bordas e grão */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 62% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))", pointerEvents: "none" }} />
      <Grao intensidade={0.07} />
      <Sequence from={FIM - 6}>
        <VinhetaCurta />
      </Sequence>

      <Trilha arquivo="audio/musica/pastoral.mp3" falas={[{ inicio: 0, fim: Math.round(NAR.duracao * FPS) }]} volume={0.6} sobVoz={0.3} />
      <Som arquivo={NAR.arquivo} em={0} />
      <Som arquivo={SFX.soproLongo} em={3.1 * FPS} volume={0.4} />
      <Som arquivo={SFX.sino} em={4.5 * FPS} volume={0.22} />
      {[9.2, 9.75, 10.3, 10.85, 11.4, 11.95, 12.5, 13.05].map((s, i) => (
        <Som key={s} arquivo={`audio/sfx/passos/footstep_snow_00${i % 3}.ogg`} em={s * FPS} volume={0.3} />
      ))}
      <Som arquivo={SFX.soproLongo} em={13.8 * FPS} volume={0.45} />
      <Som arquivo={SFX.sopro} em={16.7 * FPS} volume={0.35} />
      <Som arquivo={SFX.sino} em={(T.explode - 0.05) * FPS} volume={0.4} />
      <Som arquivo={SFX.livro} em={(T.livro + 0.5) * FPS} volume={0.5} />
    </AbsoluteFill>
  );
};
