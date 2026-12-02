import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Feixes, Poeira } from "../doc/efeitos";
import { Livro3D } from "../doc/Livro3D";
import { SFX } from "../doc/som";
import { COR, TEXTO, TITULO, capaLocal, clamp, type Livro } from "../doc/tema";
import type { PropsCena } from "./Documentario";
import { Escrita, Folha, Neve, PAPEL, prog, suave, tremida } from "./papel";
import { Som } from "./som";

// Episódio 5: como nasceu Cristal de Rocha (Stifter, 1845/1853). Dois mundos:
// o real (fotografias de Friedrich Simony no Dachstein, retrato de Stifter, cartas e revista em papel)
// e o do livro (as ilustrações da nossa edição: no papel de dia; à noite, só o traço, aceso em azul ou ouro).
// Nada de figura desenhada com formas simples: toda imagem é arte que já existe.
// Acabamento (skill 7b): conteúdo entre y=250 e y=1380, um movimento contínuo por imagem,
// cortes só entre imagens diferentes, nada nasce no meio do quadro.

const W = 1080;
const H = 1920;
const A = { noite: "#08121F", noite2: "#12233A", gelo: "#BFE6FF", azul: "#3D9BE9", azulFundo: "#0A2A4A", ouro: COR.dourado, papel: "#F1EDE0" } as const;
const sombra = "0 3px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)";

const S = {
  vento: "audio/sfx/doc/vento.ogg",
  ventoBaixo: "audio/sfx/doc/vento-cela.ogg",
  pena: "audio/sfx/doc/pena.ogg",
  estalo: (k: number) => `audio/sfx/doc/gelo-estala-${k}.ogg`,
  pano: "audio/sfx/papel/cloth1.ogg",
  sino: SFX.sino,
} as const;

// ilustrações da edição (arquivo, largura, altura)
const IL = {
  montanha: ["B01_montanha", 1672, 638],
  sapato: ["B02_sapato_sapateiro", 1525, 1031],
  irmaos: ["B03_irmaos_caminho", 889, 1117],
  cafe: ["B04_cafe_pao", 1277, 823],
  marco: ["B05_marco_neve", 879, 978],
  irmaosNeve: ["B06_irmaos_neve", 1510, 819],
  gelo: ["B07_gelo", 905, 1447],
  abrigo: ["B08_abrigo_rocha", 1536, 822],
  bandeira: ["B09_bandeira_resgate", 992, 987],
} as const;
type Il = keyof typeof IL;

// fotografias e retrato (public/historia/bergkristall, fontes em FONTES.md)
const FOTO = {
  cabana: ["historia/bergkristall/simony-karls-eisfeld-simonyhuette.jpg", 2030, 1230],
  ponta: ["historia/bergkristall/simony-1884-karls-eisfeld-auslauf.jpg", 1810, 2240],
  queda: ["historia/bergkristall/simony-1886-karls-eisfeld-abfall.jpg", 1823, 2295],
  stifter: ["historia/bergkristall/stifter-retrato-hein-1904.jpg", 760, 1100],
} as const;

const Entra: React.FC<{ em: number; children: React.ReactNode; dur?: number; style?: React.CSSProperties }> = ({ em, children, dur = 14, style }) => {
  const f = useCurrentFrame();
  const u = prog(f, em, em + dur);
  return <div style={{ opacity: u, transform: `translateY(${(1 - u) * 22}px)`, filter: `blur(${(1 - u) * 6}px)`, ...style }}>{children}</div>;
};

const Rotulo: React.FC<{ em?: number; texto: string; cor?: string; y?: number; fundo?: boolean }> = ({ em = 0, texto, cor = A.papel, y = 270, fundo = false }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 32, letterSpacing: "0.24em", color: cor, textAlign: "center", padding: fundo ? "8px 26px 10px" : "0 80px", background: fundo ? "rgba(8,18,31,0.8)" : undefined, textShadow: fundo ? undefined : sombra }}>{texto}</div>
    </Entra>
  </AbsoluteFill>
);

/** Movimento contínuo de 0 a 1 ao longo de `dur`, com a curva suave. */
const anda = (f: number, dur: number) => interpolate(f, [0, dur], [0, 1], { ...clamp, easing: suave });

/** Ilustração da edição impressa no papel (o branco do desenho some no papel), com câmera contínua. */
const NoPapel: React.FC<{ il: Il; dur: number; largura?: number; cy?: number; de?: number; ate?: number; dx?: number; dy?: number; noite?: number; children?: React.ReactNode }> = ({ il, dur, largura = 980, cy = 810, de = 1.0, ate = 1.16, dx = 0, dy = 0, noite = 0, children }) => {
  const f = useCurrentFrame();
  const [arq, w, h] = IL[il];
  const alt = (largura * h) / w;
  const u = anda(f, dur);
  return (
    <AbsoluteFill>
      <Folha style={{ inset: -40 }} cor={PAPEL.claro} borda={0.4} />
      <div style={{ position: "absolute", left: (W - largura) / 2 + dx * (u - 0.5), top: cy - alt / 2 + dy * (u - 0.5), width: largura, height: alt, transform: `scale(${de + (ate - de) * u})`, transformOrigin: "50% 50%", mixBlendMode: "multiply" }}>
        <Img src={staticFile(`ilustracoes/bunte-steine/Bergkristall_${arq}.jpg`)} style={{ width: "100%", height: "100%" }} />
      </div>
      {children}
      {noite > 0 ? <AbsoluteFill style={{ background: `linear-gradient(180deg, ${A.noite} 0%, ${A.noite2} 100%)`, mixBlendMode: "multiply", opacity: noite }} /> : null}
    </AbsoluteFill>
  );
};

/** Só o traço da ilustração, aceso numa cor sobre o escuro: o livro à noite.
 * Usa a máscara como <Img> (o Remotion espera ela carregar; com mask-image em CSS o 1º quadro de
 * cada aba saía sem o desenho, um quadro escuro) e pinta o traço por filtro. */
const TINTA_TRACO: Record<string, string> = {
  gelo: "brightness(0) invert(1) sepia(0.35) hue-rotate(175deg) saturate(2.2)",
  ouro: "brightness(0) invert(1) sepia(1) saturate(2.4) hue-rotate(-12deg) brightness(0.92)",
};
const Traco: React.FC<{ il: Il; dur: number; tinta?: keyof typeof TINTA_TRACO; cor?: string; largura?: number; cy?: number; de?: number; ate?: number; dx?: number; brilho?: number; opacidade?: number }> = ({ il, dur, tinta = "gelo", cor = A.gelo, largura = 980, cy = 810, de = 1.0, ate = 1.12, dx = 0, brilho = 18, opacidade = 1 }) => {
  const f = useCurrentFrame();
  const [arq, w, h] = IL[il];
  const alt = (largura * h) / w;
  const u = anda(f, dur);
  return (
    <div style={{ position: "absolute", left: (W - largura) / 2 + dx * (u - 0.5), top: cy - alt / 2, width: largura, height: alt, transform: `scale(${de + (ate - de) * u})`, transformOrigin: "50% 50%", filter: `drop-shadow(0 0 ${brilho}px ${cor})`, opacity: opacidade }}>
      <Img src={staticFile(`ilustracoes/mascaras/Bergkristall_${arq}.webp`)} style={{ width: "100%", height: "100%", filter: TINTA_TRACO[tinta] }} />
    </div>
  );
};

/** Fotografia de época cobrindo uma faixa do quadro, com pan contínuo. */
const Foto: React.FC<{ foto: keyof typeof FOTO; dur: number; largura?: number; cy?: number; de?: number; ate?: number; dy?: number; dx?: number; tinta?: number; azul?: number }> = ({ foto, dur, largura = 1180, cy = 820, de = 1.02, ate = 1.12, dy = 0, dx = 0, tinta = 0, azul = 0 }) => {
  const f = useCurrentFrame();
  const [arq, w, h] = FOTO[foto];
  const alt = (largura * h) / w;
  const u = anda(f, dur);
  return (
    <AbsoluteFill style={{ background: A.noite }}>
      <div style={{ position: "absolute", left: (W - largura) / 2 + dx * (u - 0.5), top: cy - alt / 2 + dy * (u - 0.5), width: largura, height: alt, transform: `scale(${de + (ate - de) * u})`, transformOrigin: "50% 50%" }}>
        <Img src={staticFile(arq)} style={{ width: "100%", height: "100%", filter: `sepia(${0.25 + tinta}) contrast(1.05)` }} />
        {azul > 0 ? <AbsoluteFill style={{ background: A.azul, mixBlendMode: "color", opacity: azul }} /> : null}
        {azul > 0 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 50% at 55% 45%, rgba(170,220,255,0.45), rgba(0,0,0,0) 70%)", mixBlendMode: "screen", opacity: azul }} /> : null}
      </div>
      {/* a foto se dissolve no escuro antes da faixa da legenda */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${A.noite} 0%, rgba(8,18,31,0) 13%, rgba(8,18,31,0) 66%, ${A.noite} 77%)` }} />
    </AbsoluteFill>
  );
};

/** A caverna azul: a gravura do gelo impressa como se o papel inteiro fosse azul, com luz atravessando. */
const GeloAzul: React.FC<{ dur: number; largura?: number; de?: number; ate?: number; forca?: number; luz?: number }> = ({ dur, largura = 860, de = 1.0, ate = 1.14, forca = 1, luz = 0.6 }) => (
  <AbsoluteFill>
    <NoPapel il="gelo" dur={dur} largura={largura} cy={820} de={de} ate={ate} />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #2B7FCB, #13508F)`, mixBlendMode: "multiply", opacity: 0.85 + 0.15 * forca }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 45% at 50% 40%, rgba(185,228,255,0.75), rgba(0,0,0,0) 70%)", mixBlendMode: "screen", opacity: luz * forca }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 45%, ${A.noite} 100%)` }} />
  </AbsoluteFill>
);

const Ceu: React.FC<{ semente: string; n?: number }> = ({ semente, n = 70 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: n }, (_, i) => {
        const x = random(`${semente}x${i}`) * W;
        const y = 120 + random(`${semente}y${i}`) * 820;
        const r = 1 + random(`${semente}r${i}`) * 2.2;
        const pisca = 0.55 + 0.45 * Math.sin(f / (9 + random(`${semente}p${i}`) * 14) + i);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: r, background: "#EAF4FF", opacity: pisca, boxShadow: `0 0 ${r * 4}px rgba(220,240,255,0.8)` }} />;
      })}
    </AbsoluteFill>
  );
};

const Citacao: React.FC<{ em: number; texto: string; autor?: string; cor?: string; y?: number; tamanho?: number }> = ({ em, texto, autor, cor = A.papel, y = 1090, tamanho = 62 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y, padding: `${y}px 80px 0` }}>
    <Entra em={em}>
      <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: tamanho, lineHeight: 1.2, color: cor, textAlign: "center", textShadow: sombra }}>{texto}</div>
    </Entra>
    {autor ? (
      <Entra em={em + 10}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.22em", color: A.ouro, marginTop: 18, textAlign: "center", textShadow: sombra }}>{autor}</div>
      </Entra>
    ) : null}
  </AbsoluteFill>
);

/** Trecho de uma cena: imagem diferente com o seu próprio relógio (cortes só entre imagens diferentes). */
const Trecho: React.FC<{ de: number; ate: number; children: React.ReactNode }> = ({ de, ate, children }) => (
  <Sequence from={de} durationInFrames={Math.max(1, ate - de)} layout="none">
    <AbsoluteFill>{children}</AbsoluteFill>
  </Sequence>
);

// ================================================================ 1. o passeio
const CenaPasseio: React.FC<PropsCena> = ({ dur, q }) => {
  const t1 = q("Adalbert") - 4;
  const t2 = q("Friedrich") - 4;
  return (
    <AbsoluteFill style={{ background: PAPEL.claro }}>
      <Trecho de={0} ate={t1}>
        <NoPapel il="montanha" dur={t1} largura={1500} cy={800} dx={-160} de={1.0} ate={1.06} />
        <Rotulo texto="ALPES DA ÁUSTRIA · HALLSTATT" cor={PAPEL.tinta} />
        <Neve n={30} semente="passeio" forca={0.4} cor="#FFFFFF" />
      </Trecho>
      <Trecho de={t1} ate={t2}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 55% at 50% 40%, ${COR.verdeMedio}, ${COR.verdeFundo} 75%)` }} />
        <RetratoStifter dur={t2 - t1} />
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 1140 }}>
          <Entra em={4}>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 84, color: A.papel, textShadow: sombra }}>Adalbert Stifter</div>
          </Entra>
        </AbsoluteFill>
      </Trecho>
      <Trecho de={t2} ate={dur}>
        <Foto foto="cabana" dur={dur - t2} largura={1700} cy={780} dx={-220} />
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 1150 }}>
          <Entra em={4}>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 78, color: A.papel, textShadow: sombra }}>Friedrich Simony</div>
          </Entra>
          <Entra em={q("geleiras") - t2 - 2}>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 28, letterSpacing: "0.26em", color: A.ouro, textShadow: sombra }}>AS GELEIRAS DO DACHSTEIN</div>
          </Entra>
        </AbsoluteFill>
      </Trecho>
      <Som arquivo={S.vento} em={0} volume={0.25} />
    </AbsoluteFill>
  );
};

const RetratoStifter: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const u = anda(f, dur);
  return (
    <div style={{ position: "absolute", left: 250, top: 300, width: 580, height: 800, transform: `scale(${1.0 + 0.08 * u})`, transformOrigin: "50% 40%", border: `8px solid ${COR.dourado}`, boxShadow: "0 0 0 3px #03100B, 0 30px 70px rgba(0,0,0,0.6)", overflow: "hidden", background: "#EDE2C8" }}>
      <Img src={staticFile(FOTO.stifter[0])} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%" }} />
    </div>
  );
};

// ================================================================ 2. as crianças na tempestade
const CenaCriancas: React.FC<PropsCena> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <NoPapel il="irmaos" dur={dur} largura={860} cy={820} de={1.06} ate={1.0} noite={0.45} />
      {/* chuva de tempestade, em diagonal */}
      <AbsoluteFill style={{ opacity: 0.55 }}>
        {Array.from({ length: 90 }, (_, i) => {
          const x = ((random(`cx${i}`) * (W + 400) + f * 26) % (W + 400)) - 200;
          const y = ((random(`cy${i}`) * H + f * 70) % (H + 200)) - 100;
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: 2, height: 46, background: "rgba(225,235,245,0.8)", transform: "rotate(18deg)" }} />;
        })}
      </AbsoluteFill>
      <Rotulo texto="UMA TEMPESTADE NA MONTANHA" em={2} fundo />
      <Som arquivo={S.vento} em={0} volume={0.45} />
    </AbsoluteFill>
  );
};

// ================================================================ 3. a primeira visita de inverno: 57 metros sob o gelo
const CenaInverno: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tDez = q("dezembro");
  const t57 = q("cinquenta");
  const tFim = q("deitado");
  const metros = Math.round(interpolate(f, [t57, tFim], [0, 57], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <AbsoluteFill>
      <Foto foto="ponta" dur={dur} largura={1150} cy={830} dy={-260} de={1.04} ate={1.14} />
      <Rotulo texto="KARLS-EISFELD · DACHSTEIN" em={2} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 860 }}>
        <Entra em={tDez - 2}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.2em", color: A.gelo, textShadow: sombra }}>8 DE DEZEMBRO DE 1842</div>
        </Entra>
      </AbsoluteFill>
      {f >= t57 - 4 ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 980, opacity: prog(f, t57 - 4, t57 + 6) }}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 210, lineHeight: 1, color: A.papel, textShadow: sombra, fontVariantNumeric: "tabular-nums" }}>{metros} m</div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.24em", color: A.gelo, textShadow: sombra, marginTop: 6 }}>POR BAIXO DO GELO</div>
        </AbsoluteFill>
      ) : null}
      <Som arquivo={S.ventoBaixo} em={0} volume={0.35} />
      <Som arquivo={S.estalo(2)} em={t57} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 4. a luz azul
const CenaAzul: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const azul = prog(f, 0, Math.max(20, q("azul") + 6));
  return (
    <AbsoluteFill>
      <Foto foto="queda" dur={dur} largura={1150} cy={800} dy={-120} de={1.1} ate={1.2} azul={azul * 0.85} />
      <Citacao em={q("luz") - 4} texto="“uma luz azul magnífica”" autor="F. SIMONY, DAS DACHSTEINGEBIET" cor={A.gelo} y={1110} />
      <Som arquivo={S.ventoBaixo} em={0} volume={0.3} />
    </AbsoluteFill>
  );
};

// ================================================================ 5. a carta: as crianças de ontem dentro do gelo azul
const CenaCarta: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tA = q("agora");
  return (
    <AbsoluteFill style={{ background: "#1E150C" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 42%, #5A3B1E, #1C1108 80%)" }} />
      <div style={{ position: "absolute", left: 100, right: 100, top: 330, height: 980, transform: `rotate(${-1.6 + 1.2 * anda(f, dur)}deg) scale(${0.98 + 0.12 * anda(f, dur)}) translateY(${30 - 60 * anda(f, dur)}px)` }}>
        <Folha style={{ inset: 0 }} cor="#EDE3C9">
          <div style={{ position: "absolute", inset: "60px 64px", color: PAPEL.tinta }}>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, textAlign: "right" }}>
              <Escrita linhas={["19 de agosto de 1871"]} inicio={2} fim={Math.max(30, tA - 30)} />
            </div>
            <div style={{ fontFamily: TITULO, fontSize: 28, letterSpacing: "0.2em", marginTop: 40, opacity: prog(f, Math.max(30, tA - 26), Math.max(44, tA - 10)) }}>STIFTER A SIMONY, NO DIA SEGUINTE</div>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 70, lineHeight: 1.3, marginTop: 50 }}>
              <Escrita linhas={["“Agora eu imaginei", "as crianças de ontem", "dentro dessa cúpula"]} inicio={tA} fim={q("cúpula") + 8} />
              <Escrita linhas={["azul de gelo.”"]} inicio={q("azul") - 2} fim={dur - 10} corTinta="#1F5F9E" />
            </div>
            <div style={{ position: "absolute", left: 0, bottom: 0, fontFamily: TITULO, fontSize: 22, letterSpacing: "0.18em", color: "#7A6440" }}>SIMONY A EMIL KUH · TRADUÇÃO NOSSA</div>
          </div>
        </Folha>
      </div>
      <Som arquivo={S.pena} em={tA} volume={0.45} />
    </AbsoluteFill>
  );
};

// ================================================================ 6. a revista de 1845 e o livro de 1853
const Cartao: React.FC<{ topo: string; data: string; titulo: string; traducao: string; cor?: string }> = ({ topo, data, titulo, traducao, cor = "#EFE6D2" }) => (
  <Folha style={{ inset: 0 }} cor={cor}>
    <div style={{ position: "absolute", inset: 34, border: `3px double ${PAPEL.tinta}` }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: PAPEL.tinta }}>
      <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 64, letterSpacing: "0.12em" }}>{topo}</div>
      <div style={{ fontFamily: TITULO, fontSize: 30, letterSpacing: "0.3em", marginTop: 10, color: "#7A6440" }}>{data}</div>
      <div style={{ width: 260, height: 3, background: PAPEL.tinta, margin: "34px 0" }} />
      <div style={{ fontFamily: TITULO, fontWeight: 700, fontStyle: "italic", fontSize: 96, lineHeight: 1.04 }}>{titulo}</div>
      <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 44, marginTop: 18, color: "#5E4B32" }}>{traducao}</div>
    </div>
  </Folha>
);
const CenaRevista: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t2 = q("Oito") - 4;
  const troca = prog(f, t2, t2 + 16, Easing.inOut(Easing.cubic));
  const u = anda(f, dur);
  return (
    <AbsoluteFill style={{ background: "#1E150C" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 42%, #5A3B1E, #1C1108 80%)" }} />
      <div style={{ position: "absolute", left: 130, right: 130, top: 380, height: 860, transform: `translateX(${-troca * 1300}px) translateY(${20 - 40 * u}px) rotate(${-3 + 2 * u - troca * 8}deg) scale(${0.98 + 0.1 * u})`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }}>
        <Cartao topo="DIE GEGENWART" data="DEZEMBRO DE 1845" titulo="Der heilige Abend" traducao="(A Noite Santa)" />
      </div>
      <div style={{ position: "absolute", left: 130, right: 130, top: 380, height: 860, transform: `translateX(${(1 - troca) * 1300}px) translateY(${20 - 40 * u}px) rotate(${2 - 1.5 * u + (1 - troca) * 8}deg) scale(${0.98 + 0.1 * u})`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }}>
        <Cartao topo="BUNTE STEINE" data="1853" titulo="Bergkristall" traducao="(Cristal de Rocha)" cor="#F3ECDA" />
      </div>
      <Som arquivo={SFX.pagina} em={2} volume={0.4} />
      <Som arquivo={SFX.sopro} em={t2} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 7. a pergunta (gancho de 1/3)
const CenaPergunta: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 48%, ${A.azulFundo}, ${A.noite} 78%)` }}>
      <AbsoluteFill style={{ opacity: 0.35 + 0.35 * prog(f, 0, 20) }}>
        <GeloAzul dur={dur} largura={700} de={0.96} ate={1.2} forca={0.6} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={0} dur={10}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 104, color: A.papel, textShadow: sombra }}>E a caverna azul?</div>
        </Entra>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1180 }}>
        <Entra em={q("Mas") - 2}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 54, color: A.gelo, textAlign: "center", padding: "0 80px", textShadow: sombra }}>não é o que Stifter imaginou</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.soproLongo} em={0} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 8. a história: Konrad e Sanna
const Nome: React.FC<{ em: number; texto: string; x: number; y: number }> = ({ em, texto, x, y }) => {
  const f = useCurrentFrame();
  const u = prog(f, em, em + 12);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, ${(1 - u) * 16}px)`, opacity: u, fontFamily: TITULO, fontWeight: 600, fontSize: 48, color: PAPEL.tinta, background: "rgba(241,237,224,0.85)", padding: "2px 18px 6px" }}>{texto}</div>;
};
const CenaHistoria: React.FC<PropsCena> = ({ dur, q }) => {
  const t1 = q("sapateiro") - 4;
  const t2 = q("atravessam") - 4;
  return (
    <AbsoluteFill style={{ background: PAPEL.claro }}>
      <Trecho de={0} ate={t1}>
        <NoPapel il="irmaos" dur={t1} largura={900} cy={800} de={1.0} ate={1.08} dy={-40} />
        <Nome em={q("Konrad") - 2} texto="Konrad" x={700} y={430} />
        <Nome em={q("Sanna") - 2} texto="Sanna" x={380} y={560} />
        <Rotulo texto="VÉSPERA DE NATAL" cor={PAPEL.tinta} />
      </Trecho>
      <Trecho de={t1} ate={t2}>
        <NoPapel il="sapato" dur={t2 - t1} largura={1000} cy={820} de={1.08} ate={1.0} />
        <Rotulo texto="GSCHAID" cor={PAPEL.tinta} />
      </Trecho>
      <Trecho de={t2} ate={dur}>
        <NoPapel il="montanha" dur={dur - t2} largura={1700} cy={820} dx={200} de={1.0} ate={1.08} />
        <Neve n={40} semente="historia" forca={0.5} cor="#FFFFFF" />
      </Trecho>
    </AbsoluteFill>
  );
};

// ================================================================ 9. o vidrinho de café
const CenaCafe: React.FC<PropsCena> = ({ dur }) => (
  <AbsoluteFill>
    <NoPapel il="cafe" dur={dur} largura={1050} cy={810} de={1.0} ate={1.12} dx={-40} />
    <Som arquivo={S.pano} em={4} volume={0.3} />
  </AbsoluteFill>
);

// ================================================================ 10. a neve apaga o caminho
const CenaNeve: React.FC<PropsCena> = ({ dur, q }) => {
  const t1 = q("apaga") - 4;
  const t2 = q("gelo") - 6;
  return (
    <AbsoluteFill style={{ background: PAPEL.claro }}>
      <Trecho de={0} ate={t1}>
        <NoPapel il="irmaosNeve" dur={t1} largura={1500} cy={820} dx={-120} />
        <Neve n={90} semente="neve1" forca={0.8} cor="#FFFFFF" />
      </Trecho>
      <Trecho de={t1} ate={t2}>
        <NoPapel il="marco" dur={t2 - t1} largura={900} cy={820} de={1.0} ate={1.1} noite={0.12} />
        <Neve n={170} semente="neve2" forca={1.2} vento={1.2} cor="#FFFFFF" />
      </Trecho>
      <Trecho de={t2} ate={dur}>
        <NoPapel il="gelo" dur={dur - t2} largura={720} cy={830} de={1.06} ate={1.0} dy={60} noite={0.15} />
        <Neve n={120} semente="neve3" forca={1} vento={1} cor="#FFFFFF" />
      </Trecho>
      <Som arquivo={S.vento} em={0} volume={0.5} />
    </AbsoluteFill>
  );
};

// ================================================================ 11. a caverna azul
const CenaCaverna: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 45%, #1C5C92, ${A.azulFundo} 55%, ${A.noite} 90%)` }}>
      <GeloAzul dur={dur} largura={900} de={1.0} ate={1.16} forca={0.8 + 0.2 * prog(f, 0, dur)} />
      <Feixes cor="rgba(160,215,255,0.5)" forca={0.3} angulo={8} x={50} />
      <Poeira n={50} semente="caverna" cor={A.gelo} forca={0.6} />
      <Citacao em={q("tão") - 4} texto="“tão azul como nada no mundo”" cor={A.gelo} y={1170} />
      <Som arquivo={S.ventoBaixo} em={0} volume={0.25} />
    </AbsoluteFill>
  );
};

// ================================================================ 12. o medo, e a noite de Natal começa (gancho de 2/3)
const CenaMedo: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t1 = q("saem") - 4;
  const t2 = q("noite") - 4;
  const demais = prog(f, q("azul") - 4, q("azul") + 16);
  return (
    <AbsoluteFill style={{ background: A.noite }}>
      <Trecho de={0} ate={t1}>
        <GeloAzul dur={t1} largura={1044} de={1.0} ate={1.12} forca={1} luz={0.6 + 0.4 * demais} />
        <AbsoluteFill style={{ background: "#1E7FE0", mixBlendMode: "color", opacity: 0.2 + 0.5 * demais }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 40% at 50% 45%, rgba(120,190,255,0.5), rgba(0,0,0,0) 70%)", mixBlendMode: "screen", opacity: demais }} />
      </Trecho>
      <Trecho de={t1} ate={t2}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${A.noite2}, ${A.noite})` }} />
        <Traco il="irmaosNeve" dur={t2 - t1} largura={1200} cy={840} cor="#DCEBFA" de={1.0} ate={1.06} dx={-120} brilho={10} />
        <Neve n={60} semente="medo" forca={0.6} />
      </Trecho>
      <Trecho de={t2} ate={dur}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, #050B14, ${A.noite2})` }} />
        <Ceu semente="medo" />
        <Traco il="montanha" dur={dur - t2} largura={1600} cy={1000} cor="#DCEBFA" de={1.0} ate={1.05} dx={160} brilho={8} opacidade={0.9} />
        <Rotulo texto="NOITE DE NATAL" em={4} cor={A.ouro} />
      </Trecho>
      <Som arquivo={S.ventoBaixo} em={t1} volume={0.35} />
    </AbsoluteFill>
  );
};

// ================================================================ 13. o abrigo debaixo das pedras
const CenaAbrigo: React.FC<PropsCena> = ({ dur, q }) => (
  <AbsoluteFill>
    <NoPapel il="abrigo" dur={dur} largura={1400} cy={800} de={1.0} ate={1.12} noite={0.8} />
    <AbsoluteFill style={{ background: "#1A3A66", mixBlendMode: "color", opacity: 0.65 }} />
    <Neve n={60} semente="abrigo" forca={0.5} />
    <Citacao em={q("na") - 2} texto="“na montanha, no frio, não se pode dormir”" cor={A.papel} y={1170} tamanho={52} />
    <Som arquivo={S.ventoBaixo} em={0} volume={0.4} />
  </AbsoluteFill>
);

// ================================================================ 14. o vidrinho da avó
const CenaVidrinho: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const acende = prog(f, q("vidrinho") - 8, q("vidrinho") + 10);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 45% at 45% 45%, #2A1C0C, ${A.noite} 80%)` }}>
      <Traco il="cafe" dur={dur} largura={1300} cy={820} tinta="ouro" cor={COR.douradoClaro} de={1.0} ate={1.22} dx={120} brilho={8 + 22 * acende} opacidade={0.45 + 0.55 * acende} />
      <Som arquivo={S.pano} em={q("abre") - 2} volume={0.35} />
    </AbsoluteFill>
  );
};

// ================================================================ 15. o gelo estala três vezes; a luz pálida
const CenaCeu: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t0 = q("estala") - 2;
  const estalos = [t0, t0 + 16, t0 + 32];
  let tr = { x: 0, y: 0 };
  estalos.forEach((t) => {
    const r = tremida(f, t, 10);
    tr = { x: tr.x + r.x, y: tr.y + r.y };
  });
  const luz = prog(f, q("luz") - 12, q("luz") + 40);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #040A12, ${A.noite2})`, transform: `translate(${tr.x}px, ${tr.y}px)` }}>
      <Ceu semente="ceu" n={90} />
      {/* a luz pálida entre as estrelas */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 22% at 55% 26%, rgba(215,240,230,0.55), rgba(0,0,0,0) 70%)", opacity: luz, transform: `scale(${0.9 + 0.2 * luz})` }} />
      <Traco il="montanha" dur={dur} largura={1600} cy={1020} cor="#DCEBFA" de={1.05} ate={1.0} dx={-140} brilho={8} opacidade={0.9} />
      {estalos.map((t, k) => (
        <Som key={k} arquivo={S.estalo(k + 1)} em={t} volume={0.9} />
      ))}
    </AbsoluteFill>
  );
};

// ================================================================ 16. as duas aldeias saem juntas
const CenaAldeias: React.FC<PropsCena> = ({ dur }) => (
  <AbsoluteFill>
    <NoPapel il="bandeira" dur={dur} largura={980} cy={810} de={1.0} ate={1.1} dy={60} noite={0.15} />
    <Neve n={40} semente="aldeias" forca={0.4} cor="#FFFFFF" />
    <Rotulo texto="GSCHAID E MILLSDORF" em={4} cor={PAPEL.tinta} />
  </AbsoluteFill>
);

// ================================================================ 17. o livro e 18. a chamada
const CenaLivroC: React.FC<PropsCena> = ({ livro, q }) => {
  const f = useCurrentFrame();
  if (!livro) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at ${50 + Math.sin(f / 40) * 6}% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.2} angulo={14} x={55} />
      <Poeira n={45} semente="livro-cristal" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Livro3D livro={livro as Livro} src={capaLocal(livro as Livro)} largura={520} inicio={0} angulo={32} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1250 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.2em", color: COR.dourado, opacity: prog(f, q("traduzimos") - 4, q("traduzimos") + 10), textAlign: "center" }}>TRADUÇÃO DIRETA DO ALEMÃO</div>
      </AbsoluteFill>
      <Som arquivo={SFX.livro} em={20} volume={0.5} />
    </AbsoluteFill>
  );
};

const CenaChamadaC: React.FC<PropsCena> = ({ b, livro, dur }) => {
  const f = useCurrentFrame();
  const sai = 1 - prog(f, dur - 16, dur - 8);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.18} angulo={14} x={55} />
      <Poeira n={45} semente="chamada-cristal" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560, transform: `scale(${1 + f * 0.0008})`, opacity: sai }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, letterSpacing: "0.3em", color: COR.papel, opacity: prog(f, 0, 10) }}>COMENTE</div>
        <div style={{ marginTop: 26, padding: "16px 44px 22px", border: `4px solid ${COR.dourado}`, boxShadow: `0 0 ${30 + 20 * Math.sin(f / 8)}px rgba(215,165,91,0.35)`, fontFamily: TITULO, fontWeight: 700, fontSize: 112, letterSpacing: "0.06em", color: COR.dourado, opacity: prog(f, 2, 12), transform: `scale(${1.2 - 0.2 * prog(f, 2, 14)})` }}>{String(b.palavra ?? "")}</div>
        <div style={{ fontFamily: TEXTO, fontSize: 44, color: "#DDD3BC", marginTop: 34, opacity: prog(f, 8, 18) }}>e receba o link da amostra grátis no direct</div>
        {livro ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 36, letterSpacing: "0.2em", color: COR.dourado, marginTop: 46, opacity: prog(f, 14, 24) }}>OU Nº {livro.numero} NO LINK DA BIO</div> : null}
      </AbsoluteFill>
      <Som arquivo={S.sino} em={0} volume={0.2} />
    </AbsoluteFill>
  );
};

export const CENAS_CRISTAL: Record<string, React.FC<PropsCena>> = {
  passeio: CenaPasseio,
  criancas: CenaCriancas,
  inverno: CenaInverno,
  azul: CenaAzul,
  carta: CenaCarta,
  revista: CenaRevista,
  pergunta: CenaPergunta,
  historia: CenaHistoria,
  cafe: CenaCafe,
  neve: CenaNeve,
  caverna: CenaCaverna,
  medo: CenaMedo,
  abrigo: CenaAbrigo,
  vidrinho: CenaVidrinho,
  ceu: CenaCeu,
  aldeias: CenaAldeias,
  livro: CenaLivroC,
  chamada: CenaChamadaC,
};
