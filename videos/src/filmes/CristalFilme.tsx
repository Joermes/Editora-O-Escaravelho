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
import { ALT, CHAO, CamCtx, LARG, Lasca, Neve, No, Nuvem, Recorte, trilho, type Cam } from "./mundo";

// "De Londres ao cristal": a ponte Dickens → Bergkristall num plano só.
// A câmera sai de uma rua de Londres em 1843, sobe pelas nuvens, desce nos
// Alpes de Stifter, segue as duas crianças pela neve, atravessa a nevasca,
// entra no gelo e sai no amanhecer com o livro. Fatos: docs/fontes.md.

const NAR = narracao as Narracao;
const FIM = Math.round(NAR.duracao * FPS) + 16;
export const CRISTAL_FILME_QUADROS = FIM + Math.round(VINHETA_CURTA_S * FPS);

// velocidade da câmera (unidades por segundo): nunca para
const T_V = [0, 2.3, 3.4, 4.0, 5.0, 8.8, 13.4, 14.6, 16.6, 17.4, 22.0, 22.5, 23.4, 32];
const V = [360, 420, 3300, 3300, 340, 380, 430, 820, 760, 300, 300, 1100, 150, 110];
const Z = trilho(T_V, V, CRISTAL_FILME_QUADROS + 2, FPS);
const zEm = (t: number) => Z[Math.max(0, Math.min(Z.length - 1, Math.round(t * FPS)))];
/** z de um objeto que está a `d` da câmera no instante `t`. */
const em = (t: number, d: number) => zEm(t) + d;

const yCam = (t: number) => interpolate(t, [0, 2.2, 3.4, 4.2, 5.2, 8.8, 32], [170, 150, -1000, -1500, -900, 180, 180], { ...clamp, easing: Easing.inOut(Easing.sin) });
const tiltCam = (t: number) => interpolate(t, [2.2, 3.4, 4.3, 5.6, 8.8], [0, 380, 40, -220, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });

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
      <div style={{ position: "absolute", left: 720, top: 250 + tilt * 0.5, width: 150, height: 150, borderRadius: "50%", background: "radial-gradient(circle at 40% 40%, #FFFDF2, #E6E2C8)", boxShadow: "0 0 90px 40px rgba(255,250,220,0.28)", opacity: interpolate(t, [0, 3.0, 3.6, 14.2, 15.2, 17], [1, 1, 0, 0, 0, 0], clamp) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: h, bottom: 0, background: `linear-gradient(180deg, ${chao1}, ${chao2})` }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- frases
/**
 * Frase presa à câmera: entra quando é dita, respira (aproxima devagar) e sai
 * antes da próxima. Fica sempre dentro da área segura: nenhuma letra é cortada.
 */
const Frase: React.FC<{ t: number; de: number; ate: number; y?: number; x?: number; children: React.ReactNode; tam?: number; cor?: string; italico?: boolean; contorno?: "claro" | "escuro" }> = ({ t, de, ate, y = 620, x = 0, children, tam = 110, cor = "#FFFFFF", italico, contorno = "escuro" }) => {
  if (t < de - 0.05 || t > ate + 0.05) {
    return null;
  }
  const entra = interpolate(t, [de, de + 0.45], [0, 1], { ...clamp, easing: suave });
  const sai = interpolate(t, [ate - 0.3, ate], [1, 0], clamp);
  const vida = interpolate(t, [de, ate], [0, 1], clamp);
  const sombra = contorno === "claro" ? "0 0 34px rgba(255,255,255,0.95), 0 0 10px rgba(255,255,255,0.9)" : "0 6px 44px rgba(0,0,0,0.7), 0 0 14px rgba(0,0,0,0.55)";
  return (
    <div style={{ position: "absolute", left: 70 + x, right: 70 - x, top: y, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontStyle: italico ? "italic" : "normal", fontSize: tam, lineHeight: 1.08, color: cor, whiteSpace: "pre-line", textShadow: sombra, opacity: entra * sai, transform: `translateY(${(1 - entra) * 46}px) scale(${0.94 + vida * 0.07})`, filter: entra < 1 ? `blur(${(1 - entra) * 10}px)` : undefined, letterSpacing: `${(1 - entra) * 0.06}em` }}>
      {children}
    </div>
  );
};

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
// tamanho (px) de cada recorte de public/cenario, para manter a proporção
const PECAS = {
  londres_fileira_a: [2752, 1008],
  londres_fileira_b: [2674, 1126],
  londres_horizonte: [2752, 528],
  poste_gas: [276, 1386],
  pinheiro_a: [556, 1336],
  pinheiros_grupo: [2302, 1388],
  aldeia: [2500, 1146],
  serra_a: [2752, 680],
  serra_b: [2752, 530],
  cristal_unico: [436, 1350],
  cristais: [1302, 1420],
  rochedo_neve: [2446, 552],
} as const;
type NomePeca = keyof typeof PECAS;

/** Um recorte de gravura no mundo: `larg` em unidades do mundo, altura pela proporção. Não some: só sai pela borda. */
const Peca: React.FC<{ nome: NomePeca; x: number; z: number; larg: number; y?: number; o?: number } & Omit<React.ComponentProps<typeof Recorte>, "nome">> = ({ nome, x, z, larg, y = CHAO, o = 1, ...resto }) => {
  const h = (larg * PECAS[nome][1]) / PECAS[nome][0];
  return (
    <No x={x} y={y} z={z} w={larg} h={h} perto={[2, 3]} opacidade={o}>
      <Recorte nome={nome} {...resto} />
    </No>
  );
};

const NOITE = "#33457F";
const AR_LONDRES = "#3B4877";
const AR_ALPES = "#DCE6F0";

const ARVORES = Array.from({ length: 30 }).map((_, i) => ({ z: em(4.7, 900) + i * 235, lado: i % 2 ? 1 : -1, x: 1330 + r("ax", i) * 1100, larg: 1250 + r("al", i) * 500, i }));
const SOLTAS = Array.from({ length: 22 }).map((_, i) => ({ z: em(4.7, 700) + i * 320 + r("sz", i) * 120, lado: i % 2 ? -1 : 1, x: 640 + r("sx", i) * 420, larg: 250 + r("sl", i) * 130, i }));
const ROCHAS = Array.from({ length: 12 }).map((_, i) => ({ z: em(5.2, 1200) + i * 590, lado: i % 2 ? 1 : -1, x: 1010 + r("rx", i) * 380, i }));
const CRISTAIS = Array.from({ length: 46 }).map((_, i) => {
  const ang = (i * 2.399963) % (Math.PI * 2); // ângulo áureo: espalha em volta do eixo sem repetir
  const alt = 820 + r("ch", i) * 420;
  const raio = 330 + r("cr", i) * 200 + alt / 2;
  return { z: em(T.caverna, 520) + i * 50, x: Math.cos(ang) * raio, y: 180 + Math.sin(ang) * raio * 1.45, alt, giro: (ang * 180) / Math.PI - 90, i };
});

const Mundo: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const zKid = cam.z + interpolate(t, [8.4, 10.4, 15.4, 17.0], [2100, 800, 800, 2400], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const passo = Math.sin(t * 6.4);
  const dentro = interpolate(t, [T.caverna - 0.35, T.caverna + 0.15, T.explode - 0.05, T.explode + 0.2], [0, 1, 1, 0], clamp);
  const fora = (t > 3.3 && t < T.caverna + 0.2) || t > T.explode ? 1 : 0;
  const pisca = (i: number) => 0.9 + 0.1 * Math.sin(t * 2.1 + i * 1.7);
  return (
    <>
      {/* ---------- Londres, 1843 ---------- */}
      <Peca nome="londres_horizonte" x={0} z={5400} larg={11000} tom={NOITE} bruma={AR_LONDRES} brumaForca={0.62} />
      <Peca nome="londres_fileira_a" x={-200} z={3500} larg={4200} tom={NOITE} bruma={AR_LONDRES} brumaForca={0.4} luz={pisca(9)} />
      {[950, 1750, 2550].map((z, i) => (
        <React.Fragment key={z}>
          <Peca nome={i % 2 ? "londres_fileira_b" : "londres_fileira_a"} x={-1600} z={z} larg={2500} tom={NOITE} bruma={AR_LONDRES} brumaForca={i * 0.14} luz={pisca(i)} espelho={i === 2} />
          <Peca nome={i % 2 ? "londres_fileira_a" : "londres_fileira_b"} x={1600} z={z + 170} larg={2500} tom={NOITE} bruma={AR_LONDRES} brumaForca={i * 0.14 + 0.05} luz={pisca(i + 4)} espelho={i !== 1} />
        </React.Fragment>
      ))}
      {[700, 1420, 2150].map((z, i) => {
        const lado = i % 2 ? 1 : -1;
        return (
          <React.Fragment key={z}>
            <No x={lado * 300} y={CHAO - 520} z={z + 2} w={900} h={900} ancora="centro" perto={[2, 3]}>
              <div style={{ width: 900, height: 900, background: "radial-gradient(circle, rgba(255,206,120,0.5), rgba(255,190,90,0.14) 32%, rgba(255,190,90,0) 62%)", opacity: 0.9 + 0.1 * Math.sin(t * 7 + i * 2) }} />
            </No>
            <Peca nome="poste_gas" x={lado * 300} z={z} larg={128} tom="#5A5F86" luz={1} corLuz="#FFD27A" />
            {/* reflexo do lampião no calçamento molhado */}
            <No x={lado * 300} y={CHAO + 46} z={z} w={520} h={90} perto={[2, 3]}>
              <div style={{ width: 520, height: 90, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,200,110,0.55), rgba(255,190,90,0) 68%)" }} />
            </No>
          </React.Fragment>
        );
      })}
      {/* bruma baixa da rua */}
      {[1000, 1800, 2700, 3900].map((z, i) => (
        <No key={z} x={(i % 2 ? 1 : -1) * 260} y={CHAO + 160} z={z} w={4200} h={760} perto={[160, 520]} opacidade={0.3}>
          <Nuvem semente={`br${i}`} w={4200} h={760} cor="150,165,215" />
        </No>
      ))}

      {/* ---------- nuvens entre os dois mundos ---------- */}
      {Array.from({ length: 16 }).map((_, i) => (
        <No key={i} x={(r("cx", i) - 0.5) * 3600} y={-1000 - r("cy", i) * 1400} z={2700 + i * 190} w={2600} h={1500} ancora="centro" perto={[90, 600]} longe={[800, 1400]}>
          <Nuvem semente={`nu${i}`} w={2600} h={1500} />
        </No>
      ))}

      {/* ---------- os Alpes de Stifter ---------- */}
      <Peca nome="serra_a" x={-9000} z={34000} larg={30000} bruma={AR_ALPES} brumaForca={0.62} o={fora} />
      <Peca nome="serra_a" x={20500} z={34000} larg={30000} bruma={AR_ALPES} brumaForca={0.62} espelho o={fora} />
      {/* a montanha do livro (gravura da edição) */}
      <No x={300} y={CHAO} z={25500} w={15000} h={5720} perto={[2, 3]} opacidade={fora}>
        <GravuraCheia nome="Bergkristall_B01_montanha" traco="#22344C" corpo="#EEF3F8" />
      </No>
      <Peca nome="serra_b" x={-5450} z={22000} larg={11000} bruma={AR_ALPES} brumaForca={0.5} o={fora} />
      <Peca nome="serra_b" x={5500} z={22000} larg={11000} bruma={AR_ALPES} brumaForca={0.5} espelho o={fora} />
      <Peca nome="serra_b" x={-16400} z={22000} larg={11000} bruma={AR_ALPES} brumaForca={0.5} espelho o={fora} />
      <Peca nome="serra_b" x={16450} z={22000} larg={11000} bruma={AR_ALPES} brumaForca={0.5} o={fora} />
      <Peca nome="aldeia" x={2050} z={em(8.6, 3000)} larg={2500} luz={1} bruma={AR_ALPES} brumaForca={0.08} o={fora} />
      {ARVORES.map((a) => (
        <Peca key={a.i} nome="pinheiros_grupo" x={a.lado * a.x} z={a.z} larg={a.larg} espelho={a.i % 3 === 0} o={fora} />
      ))}
      {SOLTAS.map((a) => (
        <Peca key={a.i} nome="pinheiro_a" x={a.lado * a.x} z={a.z} larg={a.larg} espelho={a.i % 2 === 0} o={fora} />
      ))}
      {ROCHAS.map((a) => (
        <Peca key={a.i} nome="rochedo_neve" x={a.lado * a.x} z={a.z} larg={900} y={CHAO + 30} espelho={a.i % 2 === 0} o={fora} />
      ))}
      {/* ondulações da neve: dão chão e paralaxe rente */}
      {Array.from({ length: 56 }).map((_, i) => (
        <No key={i} x={(r("dx", i) - 0.5) * 3000} y={CHAO + 60} z={em(4.7, 300) + i * 175} w={1700} h={150} perto={[150, 420]} opacidade={fora * 0.9}>
          <div style={{ width: 1700, height: 150, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 15%, rgba(255,255,255,0.95), rgba(206,220,234,0.75) 50%, rgba(200,214,230,0) 72%)" }} />
        </No>
      ))}
      {/* as duas crianças (gravura da edição) */}
      <No x={Math.sin(t * 0.6) * 18} y={CHAO + 8} z={zKid} w={540} h={678} perto={[2, 3]} opacidade={interpolate(t, [8.3, 8.9, 16.8, 17.0], [0, 1, 1, 0], clamp)}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", transform: `translateY(${-Math.abs(passo) * 6}px) rotate(${passo * 0.9}deg)` }}>
          <GravuraCheia nome="Bergkristall_B03_irmaos_caminho" traco="#16222F" corpo="#F3ECDD" />
        </div>
      </No>
      {/* o marco na neve */}
      <No x={-640} y={CHAO + 10} z={em(15.2, 760)} w={420} h={468} perto={[2, 3]} opacidade={fora}>
        <GravuraCheia nome="Bergkristall_B05_marco_neve" traco="#16222F" corpo="#F3ECDD" />
      </No>

      {/* ---------- dentro do gelo ---------- */}
      <No x={cam.x} y={cam.y} z={cam.z + 5200} w={6800} h={11600} ancora="centro" perto={[2, 3]} opacidade={dentro}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 50% 42% at 50% 50%, #7CC6F8, #1D5FA6 38%, #0A2247 68%, #040F24)" }} />
        <Gravura nome="Bergkristall_B07_gelo" cor="rgba(215,240,255,0.42)" estilo={{ position: "absolute", left: 1700, top: 3100, width: 3400, height: 5400, transform: `scale(${1 + (t - T.caverna) * 0.025})` }} />
      </No>
      {CRISTAIS.map((c) => {
        const lado = c.alt * 1.1;
        return (
          <No key={c.i} x={c.x} y={c.y} z={c.z} w={lado} h={lado} ancora="centro" perto={[2, 3]} opacidade={dentro}>
            <div style={{ position: "absolute", left: (lado - c.alt * 0.323) / 2, top: (lado - c.alt) / 2, width: c.alt * 0.323, height: c.alt, transform: `rotate(${c.giro}deg)` }}>
              <Recorte nome="cristal_unico" tom={c.i % 3 ? "#9FD2FF" : "#C7BBFF"} bruma="#FFFFFF" brumaForca={0.1 + 0.12 * (0.5 + 0.5 * Math.sin(t * 2.4 + c.i * 1.3))} />
            </div>
          </No>
        );
      })}
      {[-1, 1].map((lado) => (
        <Peca key={lado} nome="cristais" x={lado * 760} y={180 + 1500} z={em(21.2, 900)} larg={900} tom="#9FD2FF" bruma="#FFFFFF" brumaForca={0.14} espelho={lado > 0} o={dentro} />
      ))}
    </>
  );
};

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

// ---------------------------------------------------------------- as frases do filme
const Frases: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Frase t={t} de={0.0} ate={0.85} y={500} tam={54} cor={COR.douradoClaro}>
      SE VOCÊ AMA
    </Frase>
    <Frase t={t} de={0.8} ate={3.05} y={470} tam={156} italico>
      {"Um Conto\nde Natal"}
    </Frase>
    <Frase t={t} de={2.0} ate={3.05} y={850} tam={46} cor={COR.douradoClaro}>
      CHARLES DICKENS · LONDRES
    </Frase>

    <Frase t={t} de={5.5} ate={6.75} y={520} tam={50} cor="#16222F" contorno="claro">
      ADALBERT STIFTER PUBLICA
    </Frase>
    <Frase t={t} de={6.8} ate={8.75} y={480} tam={132} cor="#16222F" italico contorno="claro">
      {"a sua história\nde Natal"}
    </Frase>

    <Frase t={t} de={8.9} ate={10.1} y={470} tam={128} cor="#16222F" contorno="claro">
      Sem fantasmas.
    </Frase>
    <Frase t={t} de={10.15} ate={11.15} y={470} tam={128} cor="#16222F" italico contorno="claro">
      Duas crianças,
    </Frase>
    <Frase t={t} de={11.2} ate={12.1} y={470} tam={128} cor="#16222F" italico contorno="claro">
      uma montanha
    </Frase>
    <Frase t={t} de={12.15} ate={13.7} y={420} tam={128} cor="#8A5A14" contorno="claro">
      {"e a véspera\nde Natal."}
    </Frase>

    <Frase t={t} de={13.9} ate={14.62} y={430} tam={190} italico>
      A noite,
    </Frase>
    <Frase t={t} de={14.66} ate={15.2} y={430} tam={190} italico>
      a neve
    </Frase>
    <Frase t={t} de={15.24} ate={15.95} y={430} tam={190} cor="#BFE4FF" italico>
      e o gelo
    </Frase>
    <Frase t={t} de={16.0} ate={17.0} y={470} tam={104} cor={COR.douradoClaro}>
      {"mudam\no caminho."}
    </Frase>

    {/* o nome do conto, dentro do cristal */}
    {t > T.titulo - 0.4 && t < T.explode + 0.1 ? (
      <div style={{ position: "absolute", left: 60, right: 60, top: 760, textAlign: "center", opacity: interpolate(t, [T.titulo - 0.4, T.titulo + 0.3, T.explode - 0.1, T.explode + 0.1], [0, 1, 1, 0], clamp), transform: `scale(${interpolate(t, [T.titulo - 0.4, T.explode], [0.9, 1.06], clamp)})` }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, letterSpacing: "0.3em", color: "#DDF1FF", textShadow: "0 0 24px rgba(120,200,255,0.9)" }}>E O CHAMOU DE</div>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontStyle: "italic", fontSize: 168, lineHeight: 1.15, backgroundImage: `linear-gradient(105deg, #FFFFFF ${(t - T.titulo) * 80 - 60}%, #CFE9FF ${(t - T.titulo) * 80 - 30}%, #FFFFFF ${(t - T.titulo) * 80}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 28px rgba(120,200,255,0.9))" }}>Bergkristall</div>
      </div>
    ) : null}
  </>
);

// ---------------------------------------------------------------- o filme
export const CristalFilme: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const nevasca = interpolate(t, [13.6, 14.6, 16.6, 17.1], [0, 1, 1, 0], clamp);
  const cam: Cam = {
    // deriva lenta de câmera na mão: sem tranco, sem rolar o horizonte
    x: Math.sin(t * 0.45) * 26 + Math.sin(t * 1.1) * 6,
    y: yCam(t) + Math.sin(t * 0.8) * 6,
    z: Z[Math.min(Z.length - 1, f)],
    tilt: tiltCam(t),
  };
  const vel = interpolate(t, T_V, V, clamp);
  const zoom = 1.02 + interpolate(t, [T.explode - 0.4, T.explode, T.explode + 0.7], [0, 0.1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  // correção de cor por multiplicação: escurece para a noite, esquenta no amanhecer
  const grade = interpolateColors(t, [0, 13.4, 14.8, 16.9, 17.3, 22.4, 23.2], ["#FFFFFF", "#FFFFFF", "#44568C", "#3A4C84", "#FFFFFF", "#FFFFFF", "#FFE3BC"]);
  const branco = interpolate(t, [3.15, 3.75, 4.15, 5.1], [0, 0.96, 0.96, 0], { ...clamp, easing: Easing.inOut(Easing.sin) }) + interpolate(t, [T.explode - 0.18, T.explode, T.explode + 0.15, T.explode + 1.0], [0, 1, 1, 0], clamp);
  const azul = interpolate(t, [T.caverna - 0.55, T.caverna - 0.1, T.caverna + 0.5], [0, 0.92, 0], clamp);
  const horizonte = ALT / 2 + cam.tilt;
  const corBruma = interpolateColors(t, [0, 3.3, 4.6, 13.4, 15, 22.4, 23.4], ["#56629A", "#56629A", "#FFFFFF", "#FFFFFF", "#5E74AE", "#5E74AE", "#FFE6C4"]);
  const fimFilme = f >= FIM - 6;
  return (
    <AbsoluteFill style={{ background: "#03060F", fontVariantNumeric: "lining-nums" }}>
      <CamCtx.Provider value={cam}>
        <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
          <Ceu t={t} tilt={cam.tilt} />
          <AbsoluteFill style={{ overflow: "hidden" }}>
            <Mundo t={t} cam={cam} />
            {/* névoa no horizonte: funde o pé das montanhas com o chão */}
            <div style={{ position: "absolute", left: 0, right: 0, top: horizonte - 190, height: 420, background: `linear-gradient(180deg, transparent, ${corBruma} 46%, transparent)`, opacity: interpolate(t, [T.caverna - 0.3, T.caverna, T.explode, T.explode + 0.3], [0.7, 0, 0, 0.6], clamp), zIndex: 191000 }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: grade, mixBlendMode: "multiply" }} />
          {/* luz quente do gás, de baixo, em Londres */}
          <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 38% at 50% 100%, rgba(255,176,84,0.16), rgba(255,180,90,0) 70%)", mixBlendMode: "screen", opacity: interpolate(t, [0, 2.6, 3.3], [1, 1, 0], clamp) }} />
          <AbsoluteFill style={{ overflow: "hidden" }}>
            <Neve t={t} n={200} vento={50 + nevasca * 820} queda={230 + nevasca * 240} velocidade={vel} forca={interpolate(t, [0, 3.1, 3.5, 4.9, 5.6, 16.7, 17.1], [0.85, 0.85, 0, 0, 0.9, 1, 0], clamp)} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "#DCE8F4", opacity: nevasca * 0.14 }} />
          <AbsoluteFill style={{ background: "#F3F7FB", opacity: Math.min(1, branco) }} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #BFE4FF, #2E78C8 70%)", opacity: azul }} />
        </AbsoluteFill>
      </CamCtx.Provider>

      <Ano t={t} de={1843} ate={1845} t0={3.5} t1={4.5} entra={3.1} sai={5.4} y={330} cor={t < 3.4 ? COR.douradoClaro : "#16222F"} rotulo={(a) => (a < 1845 ? "Londres" : "dois anos depois")} />
      <Ano t={t} de={1845} ate={1853} t0={17.6} t1={19.3} entra={17.45} sai={20.4} y={330} cor="#E6F5FF" rotulo={(a) => (a < 1853 ? "o conto de 1845" : "ele reescreve o conto")} />
      <Frases t={t} />

      <Fecho t={t} />

      {fimFilme ? null : (
        <>
          <div style={{ position: "absolute", left: 60, top: 96, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", textTransform: "uppercase", color: t > 4.2 && t < 13.8 ? "#16222F" : COR.dourado, opacity: 0.85 }}>O Escaravelho · nº 06</div>
          <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${(f / CRISTAL_FILME_QUADROS) * 100}%`, background: COR.dourado }} />
        </>
      )}
      {/* a legenda falada só entra onde não há frase na tela dizendo o mesmo */}
      <Legenda narracao={NAR} y={1560} ate={FIM} ocultar={[[0, Math.round(3.2 * FPS)], [Math.round(6.7 * FPS), Math.round(17.2 * FPS)], [Math.round(20.6 * FPS), FIM]]} />
      {/* vinheta nas bordas e grão */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 64% at 50% 48%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42))", pointerEvents: "none" }} />
      <Grao intensidade={0.06} />
      <Sequence from={FIM - 6}>
        <VinhetaCurta />
      </Sequence>

      <Trilha arquivo="audio/musica/pastoral.mp3" falas={[{ inicio: 0, fim: Math.round(NAR.duracao * FPS) }]} volume={0.6} sobVoz={0.3} />
      <Som arquivo={NAR.arquivo} em={0} />
      <Som arquivo={SFX.soproLongo} em={3.0 * FPS} volume={0.32} />
      <Som arquivo={SFX.sino} em={4.5 * FPS} volume={0.18} />
      {[9.2, 9.82, 10.44, 11.06, 11.68, 12.3, 12.92].map((s, i) => (
        <Som key={s} arquivo={`audio/sfx/passos/footstep_snow_00${i % 3}.ogg`} em={s * FPS} volume={0.22} />
      ))}
      <Som arquivo={SFX.soproLongo} em={13.7 * FPS} volume={0.38} />
      <Som arquivo={SFX.sopro} em={16.6 * FPS} volume={0.28} />
      <Som arquivo={SFX.sino} em={(T.explode - 0.05) * FPS} volume={0.34} />
      <Som arquivo={SFX.livro} em={(T.livro + 0.5) * FPS} volume={0.45} />
    </AbsoluteFill>
  );
};
