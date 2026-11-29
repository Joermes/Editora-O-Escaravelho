import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Livro3D } from "../doc/Livro3D";
import { COR, TEXTO, TITULO, capaLocal, livroPorNumero, slugAutor, type Livro } from "../doc/tema";
import dados from "../carrosseis.json";

// Carrosséis do Instagram (4:5, 1080×1350). Cada carrossel é desenhado como
// um painel único de N slides lado a lado; scripts/fatiar_carrossel.py corta
// o painel em N imagens. Assim um fio dourado, uma pintura ou uma frase
// atravessam a divisa entre slides e convidam a deslizar.
//
// Categorias (cada uma com fundo, marca e etiqueta próprios, para o perfil
// ficar organizado à primeira vista):
//   livro  · O LIVRO     · verde profundo, livro 3D, gancho do enredo
//   autor  · O AUTOR     · papel envelhecido, retrato em sépia, datas
//   dentro · POR DENTRO  · verde com as gravuras da edição em dourado
//   selo   · O SELO      · verde com a marca, manifesto

export const L = 1080;
export const A = 1350;
const M = 84; // margem lateral; o recorte 3:4 da grade corta ~34 px de cada lado

type Cat = "livro" | "autor" | "dentro" | "selo";
type Slide = Record<string, unknown> & { tipo: string; largura?: number };
export type CarrosselDados = { id: string; categoria: Cat; livro?: string; palavra?: string; fundo?: string; slides: Slide[] };
export const CARROSSEIS = dados.carrosseis as unknown as CarrosselDados[];
export const numeroDeSlides = (c: CarrosselDados) => c.slides.reduce((n, s) => n + (s.largura ?? 1), 0);

const PAPEL = "#EEE4CF";
const PAPEL_ESCURO = "#D8C9A8";
const TINTA = "#1E1B15";
const SEPIA = "#6B4E2A";

const CATEGORIA: Record<Cat, { nome: string; claro: boolean; marca: string }> = {
  livro: { nome: "O Livro", claro: false, marca: "◆" },
  autor: { nome: "O Autor", claro: true, marca: "✒" },
  dentro: { nome: "Por Dentro", claro: false, marca: "❦" },
  selo: { nome: "O Selo", claro: false, marca: "✦" },
};

const s = (v: unknown, p = "") => (typeof v === "string" ? v : p);

/** *destaque* em itálico dourado (ou sépia no papel). */
const Rico: React.FC<{ texto: string; claro: boolean }> = ({ texto, claro }) => (
  <>
    {texto.split("*").map((t, i) =>
      i % 2 ? (
        <i key={i} style={{ color: claro ? SEPIA : COR.dourado, fontStyle: "italic" }}>
          {t}
        </i>
      ) : (
        <React.Fragment key={i}>{t}</React.Fragment>
      ),
    )}
  </>
);

// ---------------------------------------------------------------- fundos
const FundoVerde: React.FC<{ luz?: string }> = ({ luz = "50% 30%" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 60% at ${luz}, #134633 0%, ${COR.verde} 50%, ${COR.verdeFundo} 100%)` }} />
);
const FundoPapel: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 45% 35%, #F7F0DE, ${PAPEL} 55%, ${PAPEL_ESCURO} 100%)` }}>
    <AbsoluteFill style={{ opacity: 0.55, mixBlendMode: "multiply" }}>
      <svg width="100%" height="100%">
        <filter id="fibra-c">
          <feTurbulence type="fractalNoise" baseFrequency="0.01 0.35" numOctaves={3} seed={8} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.4  0 0 0 0 0.25  0 0 0 0.32 -0.06" />
        </filter>
        <rect width="100%" height="100%" filter="url(#fibra-c)" />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- peças
/** Gravura do miolo como máscara: o traço ganha a cor pedida. */
const Gravura: React.FC<{ nome: string; cor?: string; estilo?: React.CSSProperties }> = ({ nome, cor = COR.dourado, estilo }) => (
  <>
  <Img src={staticFile(`ilustracoes/mascaras/${nome}.webp`)} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
  <div
    style={{
      background: cor,
      WebkitMaskImage: `url(${staticFile(`ilustracoes/mascaras/${nome}.webp`)})`,
      maskImage: `url(${staticFile(`ilustracoes/mascaras/${nome}.webp`)})`,
      WebkitMaskSize: "contain",
      maskSize: "contain",
      WebkitMaskRepeat: "no-repeat",
      maskRepeat: "no-repeat",
      WebkitMaskPosition: "center",
      maskPosition: "center",
      ...estilo,
    }}
  />
  </>
);

/** Retrato em sépia (papel) ou duotom verde/dourado (fundo escuro), com moldura de passe-partout. */
const Retrato: React.FC<{ autor: string; claro: boolean; w: number; h: number; legenda?: string }> = ({ autor, claro, w, h, legenda }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ width: w, height: h, position: "relative", overflow: "hidden", boxShadow: claro ? "0 24px 60px rgba(60,40,15,0.35), 0 0 0 14px #F8F2E2, 0 0 0 15px rgba(107,78,42,0.35)" : "0 30px 80px rgba(0,0,0,0.6), 0 0 0 2px #D7A55B" }}>
      <Img src={staticFile(`autores/${slugAutor(autor)}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%", filter: claro ? "grayscale(1) sepia(0.55) contrast(1.08) brightness(1.03)" : "grayscale(1) contrast(1.2)" }} />
      {claro ? null : (
        <>
          <AbsoluteFill style={{ background: COR.verde, mixBlendMode: "lighten" }} />
          <AbsoluteFill style={{ background: COR.dourado, mixBlendMode: "multiply" }} />
        </>
      )}
    </div>
    {legenda ? <div style={{ marginTop: 34, fontFamily: TEXTO, fontStyle: "italic", fontSize: 24, color: claro ? SEPIA : COR.douradoClaro, maxWidth: w + 40, textAlign: "center", lineHeight: 1.35 }}>{legenda}</div> : null}
  </div>
);

/** Pintura em domínio público, com crédito. */
const Pintura: React.FC<{ arquivo: string; credito?: string; claro: boolean; posicao?: string; tom?: boolean }> = ({ arquivo, credito, posicao = "50% 50%", tom = true }) => (
  <AbsoluteFill>
    <Img src={staticFile(arquivo)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: posicao, filter: tom ? "saturate(0.75) contrast(1.05)" : undefined }} />
    {tom ? <AbsoluteFill style={{ background: COR.verde, mixBlendMode: "color", opacity: 0.25 }} /> : null}
    {credito ? <div style={{ position: "absolute", right: M, bottom: 120, fontFamily: TEXTO, fontStyle: "italic", fontSize: 20, color: "rgba(241,215,166,0.85)", textShadow: "0 1px 6px #000" }}>{credito}</div> : null}
  </AbsoluteFill>
);

const Etiqueta: React.FC<{ cat: Cat; numero?: string }> = ({ cat, numero }) => {
  const c = CATEGORIA[cat];
  const cor = c.claro ? SEPIA : COR.dourado;
  return (
    <div style={{ position: "absolute", left: M, right: M, top: 70, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.32em", textTransform: "uppercase", color: cor }}>
      <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ fontSize: 22, letterSpacing: 0 }}>{c.marca}</span>
        {c.nome}
      </span>
      {numero ? <span>nº {numero}</span> : null}
    </div>
  );
};

const Rodape: React.FC<{ claro: boolean; i: number; n: number; ultimo: boolean }> = ({ claro, i, n, ultimo }) => (
  <div style={{ position: "absolute", left: M, right: M, bottom: 58, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <Img src={staticFile(claro ? "marca/escaravelho_logo_verde_transparente.svg" : "marca/escaravelho_logo_dourado_transparente.svg")} style={{ height: 44, opacity: 0.9 }} />
    <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 22, letterSpacing: "0.24em", color: claro ? SEPIA : COR.dourado, opacity: 0.85 }}>
      {ultimo ? `${i}/${n}` : `${i}/${n}  ·  deslize →`}
    </span>
  </div>
);

/** Ficha de repartição datilografada (O Duplo); `carimbo` bate por cima. */
const Ficha: React.FC<{ nome: string; cargo: string; rotulo?: string; estilo?: React.CSSProperties; carimbo?: string }> = ({ nome, cargo, rotulo = "Nº 1", estilo, carimbo }) => {
  const campo: React.CSSProperties = { fontFamily: TITULO, fontWeight: 600, fontSize: 19, letterSpacing: "0.26em", textTransform: "uppercase", color: "rgba(30,27,21,0.6)" };
  const maquina: React.CSSProperties = { fontFamily: "'Courier New', Courier, monospace", fontWeight: 700, color: TINTA, borderBottom: "1px dotted rgba(30,27,21,0.5)", whiteSpace: "nowrap" };
  return (
    <div style={{ width: 760, padding: "36px 46px 30px", background: "linear-gradient(175deg, #F7F0DF, #E7DBC0)", boxShadow: "0 34px 80px rgba(0,0,0,0.6)", position: "relative", ...estilo }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `2px solid ${TINTA}`, paddingBottom: 12, ...campo }}>
        <span>Registro de pessoal</span>
        <span>{rotulo}</span>
      </div>
      <div style={{ ...campo, marginTop: 24 }}>Nome</div>
      <div style={{ ...maquina, fontSize: 38, height: 54 }}>{nome}</div>
      <div style={{ ...campo, marginTop: 18 }}>Cargo</div>
      <div style={{ ...maquina, fontSize: 33, height: 48 }}>{cargo}</div>
      <svg viewBox="0 0 400 100" width={330} height={80} style={{ marginTop: 10, marginLeft: 360 }}>
        <path d="M10,62 C40,15 60,88 85,50 C100,26 110,74 130,55 C150,36 150,80 175,54 C200,27 215,84 240,51 C260,27 270,70 300,46 C320,32 345,56 390,28" fill="none" stroke="#1c2b4a" strokeWidth={4} strokeLinecap="round" />
      </svg>
      {carimbo ? (
        <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%) rotate(-9deg)", padding: "8px 34px", border: "8px double #9C2B1F", borderRadius: 12, color: "#9C2B1F", fontFamily: TITULO, fontWeight: 700, fontSize: 92, letterSpacing: "0.12em", textTransform: "uppercase", mixBlendMode: "multiply", opacity: 0.88, background: "rgba(156,43,31,0.05)" }}>
          {carimbo}
        </div>
      ) : null}
    </div>
  );
};

const Visual: React.FC<{ v: string }> = ({ v }) => {
  if (v === "ficha") {
    return <Ficha nome="Iákov Petróvitch Golyádkin" cargo="Conselheiro titular" estilo={{ transform: "rotate(-3deg)" }} />;
  }
  if (v === "fichas") {
    return (
      <div style={{ position: "relative", width: 900, height: 520 }}>
        <Ficha nome="Iákov Petróvitch Golyádkin" cargo="Conselheiro titular" estilo={{ position: "absolute", left: 0, top: 0, transform: "rotate(-5deg) scale(0.86)", transformOrigin: "0 0" }} />
        <Ficha nome="Iákov Petróvitch Golyádkin" cargo="Conselheiro titular" rotulo="Nº 2" carimbo="Idêntico" estilo={{ position: "absolute", left: 150, top: 150, transform: "rotate(3deg) scale(0.86)", transformOrigin: "0 0" }} />
      </div>
    );
  }
  return null;
};

// ---------------------------------------------------------------- tipos de slide
type P = { sl: Slide; c: CarrosselDados; livro?: Livro; claro: boolean; w: number };

const SlideCapa: React.FC<P> = ({ sl, livro, claro, w }) => {
  const img = s(sl.imagem);
  return (
    <AbsoluteFill>
      {img === "livro" && livro ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 150 }}>
          <AbsoluteFill style={{ background: "linear-gradient(170deg, rgba(241,215,166,0.0) 30%, rgba(241,215,166,0.16) 45%, rgba(241,215,166,0) 60%)", mixBlendMode: "screen" }} />
          <Livro3D livro={livro} src={capaLocal(livro)} largura={420} inicio={-400} angulo={34} />
        </AbsoluteFill>
      ) : null}
      {img === "retrato" && livro ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 190 }}>
          <Retrato autor={livro.autor} claro={claro} w={420} h={520} />
        </AbsoluteFill>
      ) : null}
      {img.startsWith("gravura:") ? (
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
          <Gravura nome={img.slice(8)} cor={claro ? SEPIA : COR.dourado} estilo={{ width: w - 2 * M, height: 600 }} />
        </AbsoluteFill>
      ) : null}
      <div style={{ position: "absolute", left: M, right: M, top: img ? 830 : 330 }}>
        {s(sl.sobre) ? <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 40, color: claro ? SEPIA : COR.douradoClaro, marginBottom: 14 }}>{s(sl.sobre)}</div> : null}
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: Number(sl.tamanho ?? (img ? 76 : 104)), lineHeight: 1.04, color: claro ? TINTA : COR.papel, letterSpacing: "-0.005em", textWrap: "balance" }}>
          <Rico texto={s(sl.titulo)} claro={claro} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SlideTexto: React.FC<P> = ({ sl, claro, w }) => {
  const g = s(sl.gravura);
  return (
    <AbsoluteFill>
      {g ? <Gravura nome={g} cor={claro ? SEPIA : COR.dourado} estilo={{ position: "absolute", left: M, top: 170, width: w - 2 * M, height: 470, opacity: Number(sl.gravuraOpacidade ?? 1) }} /> : null}
      {s(sl.visual) ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center" }}>
          <Visual v={s(sl.visual)} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: M, right: M, top: g || s(sl.visual) ? Number(sl.topo ?? 720) : Number(sl.topo ?? 250) }}>
        {s(sl.rotulo) ? (
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.3em", textTransform: "uppercase", color: claro ? SEPIA : COR.dourado, marginBottom: 26, display: "flex", alignItems: "center", gap: 18 }}>
            {s(sl.rotulo)}
            <span style={{ width: 80, height: 1.5, background: claro ? SEPIA : COR.dourado, opacity: 0.6 }} />
          </div>
        ) : null}
        {s(sl.titulo) ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: Number(sl.tamanho ?? 66), lineHeight: 1.08, color: claro ? TINTA : COR.papel, marginBottom: 30, textWrap: "balance" }}><Rico texto={s(sl.titulo)} claro={claro} /></div> : null}
        {s(sl.texto) ? <div style={{ fontFamily: TEXTO, fontSize: Number(sl.tamanhoTexto ?? 40), lineHeight: 1.42, color: claro ? "#3A3226" : "#DDD3BC", textWrap: "pretty", whiteSpace: "pre-line" }}><Rico texto={s(sl.texto)} claro={claro} /></div> : null}
      </div>
    </AbsoluteFill>
  );
};

const SlideNumero: React.FC<P> = ({ sl, claro, livro }) => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    {sl.fundoRetrato && livro ? (
      <AbsoluteFill style={{ opacity: 0.2 }}>
        <Img src={staticFile(`autores/${slugAutor(livro.autor)}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 15%", filter: "grayscale(1) contrast(1.3)" }} />
        <AbsoluteFill style={{ background: claro ? PAPEL : COR.verdeFundo, mixBlendMode: "color" }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 30%, ${claro ? PAPEL : COR.verdeFundo} 85%)` }} />
      </AbsoluteFill>
    ) : null}
    <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: Number(sl.tamanho ?? 330), lineHeight: 0.9, color: claro ? SEPIA : COR.dourado, letterSpacing: "-0.02em" }}>{s(sl.numero)}</div>
    <div style={{ position: "absolute", top: 640, width: "100%", textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 54, color: claro ? TINTA : COR.papel }}>{s(sl.unidade)}</div>
    <div style={{ position: "absolute", left: M + 30, right: M + 30, top: 820, textAlign: "center", fontFamily: TEXTO, fontSize: 40, lineHeight: 1.4, color: claro ? "#3A3226" : "#DDD3BC", textWrap: "balance" }}>
      <Rico texto={s(sl.texto)} claro={claro} />
    </div>
    {/* marco na linha do tempo: o ano desce até o fio contínuo */}
    <div style={{ position: "absolute", left: L / 2 - 1, top: 1010, height: A - 132 - 1010, width: 2, background: `linear-gradient(${claro ? SEPIA : COR.dourado}00, ${claro ? SEPIA : COR.dourado})` }} />
    <div style={{ position: "absolute", left: L / 2 - 13, top: A - 132 - 13, width: 26, height: 26, borderRadius: "50%", border: `3px solid ${claro ? SEPIA : COR.dourado}`, background: claro ? PAPEL : COR.verdeFundo }} />
    <div style={{ position: "absolute", left: L / 2 - 6, top: A - 132 - 6, width: 12, height: 12, borderRadius: "50%", background: claro ? SEPIA : COR.dourado }} />
  </AbsoluteFill>
);

const SlideRetrato: React.FC<P> = ({ sl, livro, claro }) =>
  livro ? (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 160 }}>
        <Retrato autor={livro.autor} claro={claro} w={460} h={580} legenda={s(sl.legenda)} />
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 930, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: Number(sl.tamanho ?? 58), lineHeight: 1.1, color: claro ? TINTA : COR.papel, textWrap: "balance" }}>
        <Rico texto={s(sl.titulo)} claro={claro} />
      </div>
    </AbsoluteFill>
  ) : null;

/** Pintura de ponta a ponta (pode ocupar 2 slides), texto numa faixa embaixo. */
const SlidePintura: React.FC<P> = ({ sl, claro }) => (
  <AbsoluteFill>
    <Pintura arquivo={s(sl.arquivo)} credito={s(sl.credito)} claro={claro} posicao={s(sl.posicao, "50% 50%")} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,21,15,0.75) 0%, rgba(4,21,15,0) 22%, rgba(4,21,15,0) 50%, rgba(4,21,15,0.92) 80%)" }} />
    <div style={{ position: "absolute", left: M, right: M, bottom: 180, fontFamily: TITULO, fontWeight: 600, fontSize: Number(sl.tamanho ?? 70), lineHeight: 1.06, color: COR.papel, textShadow: "0 3px 24px rgba(0,0,0,0.8)", maxWidth: 900, textWrap: "balance" }}>
      <Rico texto={s(sl.titulo)} claro={false} />
    </div>
  </AbsoluteFill>
);

/** Ficha da edição: livro 3D + o que a edição tem. */
const SlideFicha: React.FC<P> = ({ sl, livro, claro }) =>
  livro ? (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 30, top: 230 }}>
        <Livro3D livro={livro} src={capaLocal(livro)} largura={360} inicio={-400} angulo={30} />
      </div>
      <div style={{ position: "absolute", left: 500, right: M, top: 250 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, marginBottom: 22 }}>A edição</div>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 64, lineHeight: 1.02, color: COR.papel }}>{livro.titulo}</div>
        {livro.subtitulo ? <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 34, color: COR.douradoClaro, marginTop: 8 }}>{livro.subtitulo}</div> : null}
        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 44 }}>
          {((sl.itens as string[]) ?? []).map((t, i) => (
            <div key={i} style={{ display: "flex", gap: 16, fontFamily: TEXTO, fontSize: 33, lineHeight: 1.3, color: "#E3D9C2" }}>
              <span style={{ color: COR.dourado }}>—</span>
              <span>{t}</span>
            </div>
          ))}
        </div>
      </div>
      {claro ? null : null}
    </AbsoluteFill>
  ) : null;

/** Fecho: palavra para comentar + número no link da bio. */
const SlideCTA: React.FC<P> = ({ sl, c, livro, claro }) => (
  <AbsoluteFill style={{ alignItems: "center" }}>
    {livro && !sl.semLivro ? (
      <div style={{ position: "absolute", top: 150, transform: "scale(0.78)", transformOrigin: "50% 0" }}>
        <Livro3D livro={livro} src={capaLocal(livro)} largura={300} inicio={-400} angulo={-26} />
      </div>
    ) : null}
    {s(sl.gravura) ? <Gravura nome={s(sl.gravura)} cor={claro ? SEPIA : COR.dourado} estilo={{ position: "absolute", left: M, right: M, top: 160, height: 420 }} /> : null}
    <div style={{ position: "absolute", top: (livro && !sl.semLivro) || s(sl.gravura) ? 640 : 330, width: "100%", textAlign: "center" }}>
      <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 44, color: claro ? SEPIA : COR.douradoClaro }}>{s(sl.sobre, "Quer o link?")}</div>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 36, letterSpacing: "0.3em", textTransform: "uppercase", color: claro ? TINTA : COR.papel, marginTop: 26 }}>Comente</div>
      <div style={{ display: "inline-block", marginTop: 18, padding: "14px 46px 18px", border: `3px solid ${COR.dourado}`, fontFamily: TITULO, fontWeight: 700, fontSize: 104, letterSpacing: "0.08em", color: COR.dourado, background: claro ? "rgba(8,39,29,0.92)" : "rgba(215,165,91,0.06)" }}>{c.palavra}</div>
      <div style={{ fontFamily: TEXTO, fontSize: 34, color: claro ? "#3A3226" : "#DDD3BC", marginTop: 28 }}>{s(sl.linha, "e eu te mando o link no direct")}</div>
      {livro || s(sl.rodape) ? (
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.22em", textTransform: "uppercase", color: claro ? SEPIA : COR.dourado, marginTop: 50 }}>
          {s(sl.rodape, `ou nº ${livro?.numero} no link da bio`)}
        </div>
      ) : null}
    </div>
  </AbsoluteFill>
);

const TIPOS: Record<string, React.FC<P>> = {
  capa: SlideCapa,
  texto: SlideTexto,
  numero: SlideNumero,
  retrato: SlideRetrato,
  pintura: SlidePintura,
  ficha: SlideFicha,
  cta: SlideCTA,
};

// ---------------------------------------------------------------- painel
export const Carrossel: React.FC<{ id: string }> = ({ id }) => {
  const c = CARROSSEIS.find((x) => x.id === id);
  if (!c) {
    throw new Error(`Carrossel "${id}" não existe em carrosseis.json`);
  }
  const livro = c.livro ? livroPorNumero(c.livro) : undefined;
  const n = numeroDeSlides(c);
  let x = 0;
  const pos = c.slides.map((sl) => {
    const p = { sl, x, w: (sl.largura ?? 1) * L, i: x / L + 1 };
    x += p.w;
    return p;
  });
  const claroCat = CATEGORIA[c.categoria].claro;
  return (
    <AbsoluteFill style={{ background: claroCat ? PAPEL : COR.verdeFundo, fontVariantNumeric: "lining-nums" }}>
      {c.fundo ? (
        <AbsoluteFill style={{ opacity: 0.5 }}>
          <Img src={staticFile(c.fundo)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(0.6) contrast(1.1) brightness(0.8)" }} />
          <AbsoluteFill style={{ background: COR.verde, mixBlendMode: "color" }} />
        </AbsoluteFill>
      ) : null}
      {pos.map(({ sl, x: px, w, i }, k) => {
        const claro = sl.claro === undefined ? claroCat : Boolean(sl.claro);
        const T = TIPOS[sl.tipo];
        return (
          <div key={k} style={{ position: "absolute", left: px, top: 0, width: w, height: A, overflow: "hidden" }}>
            {claro ? <FundoPapel /> : c.fundo ? <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 70% at 50% 40%, rgba(8,39,29,0.55), rgba(4,21,15,0.94) 80%)` }} /> : <FundoVerde luz={k % 2 ? "70% 25%" : "30% 25%"} />}
            {T ? <T sl={sl} c={c} livro={livro} claro={claro} w={w} /> : null}
            {/* etiqueta e rodapé repetem em cada slide (num slide duplo, nos dois) */}
            {Array.from({ length: sl.largura ?? 1 }).map((_, j) => (
              <div key={j} style={{ position: "absolute", left: j * L, top: 0, width: L, height: A }}>
                <Etiqueta cat={c.categoria} numero={livro?.numero} />
                <Rodape claro={claro} i={i + j} n={n} ultimo={i + j === n} />
              </div>
            ))}
          </div>
        );
      })}
      {/* fio contínuo: atravessa todas as divisas e termina no último slide */}
      <svg width={n * L} height={A} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <line x1={M} x2={n * L - M} y1={A - 132} y2={A - 132} stroke={COR.dourado} strokeWidth={2} opacity={0.55} />
        {Array.from({ length: n }).map((_, i) => (
          <circle key={i} cx={i * L + L - M} cy={A - 132} r={i === n - 1 ? 9 : 5} fill={COR.dourado} opacity={0.9} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
