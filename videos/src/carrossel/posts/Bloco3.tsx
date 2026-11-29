import React from "react";
import { AbsoluteFill, random } from "remotion";
import { Livro3D } from "../../doc/Livro3D";
import { LIVROS, capaLocal, livroPorNumero } from "../../doc/tema";
import { A, CARMIM, COR, Gravura, Grao, L, M, Marca, Papel, Rotulo, SEPIA, Slide, TEXTO, TINTA, TITULO } from "../base";

// Blocos 3 e 4 da fila. Datas e títulos antigos: docs/fontes.md (Bunte Steine,
// versões anteriores; Dostoiévski, 1849). Traduções dos títulos antigos: nossas.

// ---------------------------------------------------------------- 11 · Bergkristall nasceu com outro nome
export const SabiaBergkristall: React.FC = () => {
  const flocos = Array.from({ length: 260 }, (_, i) => ({ x: random(`bx${i}`) * L, y: random(`by${i}`) * A, r: 1 + random(`br${i}`) * 3.4 }));
  return (
    <AbsoluteFill style={{ background: "#0B1822" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 40%, #1E3546, #0A141C 80%)" }} />
      <Gravura nome="Bergkristall_B01_montanha" cor="#C9D9E2" estilo={{ position: "absolute", left: 30, right: 30, top: 640, height: 420, opacity: 0.5 }} />
      <svg width={L} height={A} style={{ position: "absolute", inset: 0 }}>
        {flocos.map((f, k) => (
          <circle key={k} cx={f.x} cy={f.y} r={f.r} fill="#F2F6F8" opacity={0.6} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: M, right: M, top: 110 }}>
        <Rotulo cor="#B9CCD6">Você sabia?</Rotulo>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 76, lineHeight: 1.04, color: "#F4F1E8", marginTop: 18 }}>
          Bergkristall nasceu com <i style={{ color: COR.dourado }}>outro nome.</i>
        </div>
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 400 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
          <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 70, color: "#9FB6C3" }}>1845</span>
          <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 64, color: "#DCE6EA", textDecoration: "line-through", textDecorationColor: CARMIM, textDecorationThickness: 5 }}>Der heilige Abend</span>
        </div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 34, color: "#9FB6C3", marginLeft: 196 }}>“A Véspera de Natal”</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 26, marginTop: 26 }}>
          <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 70, color: COR.dourado }}>1853</span>
          <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 92, color: COR.dourado, letterSpacing: "0.04em" }}>Bergkristall</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 1060, fontFamily: TEXTO, fontSize: 32, lineHeight: 1.4, color: "#DCE6EA" }}>
        Stifter reescreveu o conto e deu a ele nome de pedra em <i>Bunte Steine</i>. Na nossa tradução: <i>O Cristal de Rocha</i>, nº 06.
      </div>
      <Marca n={1} total={1} dica="" cor="#B9CCD6" />
      <Grao forca={0.1} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 12 · carrossel: antes de virar pedra
export const ANTES_SLIDES = 8;
const VERSOES = [
  { pedra: "Bergmilch", pt: "O Leite de Montanha", antigo: "Wirkungen eines weißen Mantels", trad: "Efeitos de um manto branco", ano: "1843", n: "08", g: "Bergmilch_M04_viajante_manto", breve: true },
  { pedra: "Bergkristall", pt: "O Cristal de Rocha", antigo: "Der heilige Abend", trad: "A véspera de Natal", ano: "1845", n: "06", g: "Bergkristall_B05_marco_neve" },
  { pedra: "Kalkstein", pt: "A Pedra Calcária", antigo: "Der arme Wohlthäter", trad: "O benfeitor pobre", ano: "1847", n: "04", g: "Kalkstein_K03_paroco" },
  { pedra: "Granit", pt: "O Granito", antigo: "Die Pechbrenner", trad: "Os queimadores de piche", ano: "1848", n: "03", g: "Granit_G07_fumaca" },
  { pedra: "Turmalin", pt: "A Turmalina", antigo: "Der Pförtner im Herrenhause", trad: "O porteiro da casa senhorial", ano: "1851", n: "05", g: "Turmalin_T01_portao" },
  { pedra: "Katzensilber", pt: "A Mica Prateada", antigo: "", trad: "", ano: "1853", n: "07", g: "Katzensilber_S02_aveleira", breve: true },
];
export const AntesDaPedra: React.FC = () => {
  const N = ANTES_SLIDES;
  return (
    <AbsoluteFill style={{ background: "#EEE4CF" }}>
      <Papel semente={51} />
      <Slide i={0}>
        <div style={{ position: "absolute", left: M, right: M, top: 140 }}>
          <Rotulo cor={SEPIA}>Bunte Steine · 1853</Rotulo>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 108, lineHeight: 0.98, color: TINTA, marginTop: 22 }}>
            Antes de virarem <i style={{ color: "#7A4E1C" }}>pedras,</i> estes contos tinham outros nomes.
          </div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 40, color: "#4A3E2C", marginTop: 40, maxWidth: 820 }}>Stifter reescreveu cada um antes de reuni-los. Deslize para ver os nomes de antes.</div>
        </div>
        <Gravura nome="Granit_G01_pedra" cor={SEPIA} estilo={{ position: "absolute", left: 120, right: 120, top: 860, height: 280, opacity: 0.85 }} />
      </Slide>
      {VERSOES.map((v, k) => (
        <Slide i={k + 1} key={v.pedra}>
          <div style={{ position: "absolute", left: M, top: 100, fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.3em", textTransform: "uppercase", color: SEPIA }}>{v.breve ? `nº ${v.n} · em breve` : `nº ${v.n}`}</div>
          <Gravura nome={v.g} cor={TINTA} estilo={{ position: "absolute", left: 300, right: 300, top: 160, height: 380 }} />
          <div style={{ position: "absolute", left: M, right: M, top: 600, textAlign: "center" }}>
            {v.antigo ? (
              <>
                <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.26em", color: SEPIA }}>ANTES · {v.ano}</div>
                <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: v.antigo.length > 22 ? 52 : 64, color: "rgba(30,27,21,0.62)", marginTop: 8, textDecoration: "line-through", textDecorationColor: CARMIM, textDecorationThickness: 4 }}>{v.antigo}</div>
                <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 32, color: SEPIA }}>“{v.trad}”</div>
                <div style={{ fontFamily: TITULO, fontSize: 70, color: "#7A4E1C", margin: "14px 0 0" }}>↓</div>
              </>
            ) : (
              <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 40, color: SEPIA, lineHeight: 1.35, marginBottom: 20 }}>A única das seis que nasceu já com nome de pedra, direto em Bunte Steine.</div>
            )}
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.26em", color: "#7A4E1C" }}>DEPOIS · 1853</div>
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 110, letterSpacing: "0.03em", color: TINTA, lineHeight: 1.05 }}>{v.pedra}</div>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 38, color: "#4A3E2C" }}>{v.pt}</div>
          </div>
        </Slide>
      ))}
      <Slide i={7}>
        <div style={{ position: "absolute", left: M, right: M, top: 220, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 84, lineHeight: 1.04, color: TINTA }}>Quatro pedras já saíram em português.</div>
          <div style={{ fontFamily: TEXTO, fontSize: 38, color: "#3A3226", marginTop: 30, lineHeight: 1.4 }}>Granit, Kalkstein, Turmalin e Bergkristall, em tradução direta do alemão.</div>
          <div style={{ fontFamily: TEXTO, fontSize: 38, color: "#3A3226", marginTop: 40 }}>Comente o nome da pedra</div>
          <div style={{ fontFamily: TEXTO, fontSize: 34, color: "#3A3226" }}>e receba o link da amostra grátis.</div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 28, letterSpacing: "0.24em", textTransform: "uppercase", color: SEPIA, marginTop: 40 }}>nº 03 a 06 no link da bio</div>
        </div>
        <div style={{ position: "absolute", left: 60, right: 60, top: 860, display: "flex", justifyContent: "center", gap: 10 }}>
          {["03", "04", "05", "06"].map((n, k) => {
            const l = livroPorNumero(n);
            return (
              <div key={n} style={{ width: 230, height: 330, display: "flex", justifyContent: "center" }}>
                <div style={{ transform: "scale(0.62)", transformOrigin: "50% 0" }}>
                  <Livro3D livro={l} src={capaLocal(l)} largura={300} inicio={-400} angulo={k < 2 ? 24 : -24} />
                </div>
              </div>
            );
          })}
        </div>
      </Slide>
      {Array.from({ length: N }).map((_, k) => (
        <Marca key={k} n={k + 1} total={N} claro />
      ))}
      <Grao forca={0.08} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 13 · selo: os tradutores
export const SeloTradutores: React.FC = () => {
  const tradutores: { nome: string; lingua: string; livros: string; breve?: boolean }[] = [
    { nome: "Otávio Serra", lingua: "russo", livros: "O Duplo · O Peregrino Encantado" },
    { nome: "Teodoro Schmidt", lingua: "alemão", livros: "Granit · Kalkstein · Turmalin · Bergkristall" },
    { nome: "Tomás Novák", lingua: "tcheco", livros: "Krakatit · em breve", breve: true },
  ];
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 20%, #134633, ${COR.verdeFundo} 75%)` }} />
      <div style={{ position: "absolute", left: M, right: M, top: 110 }}>
        <Rotulo>O selo</Rotulo>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 92, lineHeight: 1.0, color: COR.papel, marginTop: 18 }}>
          Cada língua tem o seu <i style={{ color: COR.dourado }}>tradutor.</i>
        </div>
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 420, display: "flex", flexDirection: "column", gap: 36 }}>
        {tradutores.map((t) => (
          <div key={t.nome} style={{ display: "flex", gap: 34, alignItems: "center", opacity: t.breve ? 0.7 : 1 }}>
            <div style={{ flex: "0 0 150px", height: 150, borderRadius: "50%", border: `3px solid ${COR.dourado}`, display: "grid", placeItems: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 64, color: COR.dourado, letterSpacing: "0.04em" }}>
              {t.nome
                .split(" ")
                .map((p) => p[0])
                .join("")}
            </div>
            <div>
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 58, color: COR.papel, lineHeight: 1.05 }}>{t.nome}</div>
              <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 36, color: COR.douradoClaro }}>traduz do {t.lingua}</div>
              <div style={{ fontFamily: TEXTO, fontSize: 28, color: "#B9AE95", marginTop: 4 }}>{t.livros}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 1080, fontFamily: TEXTO, fontSize: 32, lineHeight: 1.4, color: "#DDD3BC" }}>
        Direto da língua em que o livro foi escrito, sem passar por outra. E com nota do tradutor em todas as edições.
      </div>
      <Marca n={1} total={1} dica="" />
      <Grao />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 15 · Granit: a caminhada
export const GranitCaminhada: React.FC = () => (
  <AbsoluteFill style={{ background: "#0E2219" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 35%, #1D4434, #0A1A13 80%)" }} />
    {/* floresta: pinheiros em fila, em dourado escuro */}
    {Array.from({ length: 7 }).map((_, k) => (
      <Gravura key={k} nome="Granit_G06_pinheiro_triplo" cor="#3E5A3A" estilo={{ position: "absolute", left: -60 + k * 170, top: 300 + (k % 2) * 40, width: 260, height: 560, opacity: 0.8 }} />
    ))}
    <Gravura nome="Granit_G04_avo_menino" cor={COR.dourado} estilo={{ position: "absolute", left: 300, right: 300, top: 460, height: 520, filter: "drop-shadow(0 0 20px rgba(215,165,91,0.35))" }} />
    <div style={{ position: "absolute", left: M, right: M, top: 100 }}>
      <Rotulo>Granit · O Granito · nº 03</Rotulo>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 80, lineHeight: 1.02, color: COR.papel, marginTop: 18 }}>
        Uma caminhada. <i style={{ color: COR.dourado }}>Uma história de peste.</i>
      </div>
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 1020, fontFamily: TEXTO, fontSize: 36, lineHeight: 1.4, color: "#DDD3BC" }}>
      O avô leva o neto para caminhar e conta como foi a peste naquela região. 52 páginas de Adalbert Stifter.
    </div>
    <div style={{ position: "absolute", left: M, top: 1180, fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.22em", textTransform: "uppercase", color: COR.dourado }}>Comente GRANITO · nº 03 na bio</div>
    <Marca n={1} total={1} dica="" />
    <Grao />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 16 · 22 de dezembro de 1849
export const Dezembro1849: React.FC = () => (
  <AbsoluteFill style={{ background: "#1A1512" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 50% 40%, #3A2C22, #120E0B 80%)" }} />
    {/* folha de calendário */}
    <div style={{ position: "absolute", left: 230, top: 120, width: 620, height: 700, background: "linear-gradient(175deg, #F8F2E2, #E9DEC5)", boxShadow: "0 40px 90px rgba(0,0,0,0.7)", transform: "rotate(-3deg)" }}>
      <div style={{ height: 140, background: CARMIM, display: "grid", placeItems: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 60, letterSpacing: "0.18em", textTransform: "uppercase", color: "#F8F2E2" }}>Dezembro</div>
      <div style={{ textAlign: "center", fontFamily: TITULO, fontWeight: 700, fontSize: 330, lineHeight: 1.05, color: TINTA }}>22</div>
      <div style={{ textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 64, letterSpacing: "0.2em", color: SEPIA }}>1849</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: -14, display: "flex", justifyContent: "space-around" }}>
        {[0, 1].map((k) => (
          <div key={k} style={{ width: 26, height: 44, borderRadius: 13, background: "#6B5A48", boxShadow: "inset 0 -6px 8px rgba(0,0,0,0.4)" }} />
        ))}
      </div>
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 880 }}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, lineHeight: 1.06, color: "#F4EEDF" }}>
        Praça Semiónovski, Petersburgo. Dostoiévski ouve a leitura da sua <i style={{ color: "#E07A5F" }}>sentença de morte.</i>
      </div>
      <div style={{ fontFamily: TEXTO, fontSize: 32, color: "#CDBEA6", marginTop: 20 }}>Em 1846, aos 24 anos, tinha publicado <i>O Duplo</i>. Comente DUPLO · nº 01 na bio.</div>
    </div>
    <Marca n={1} total={1} dica="" />
    <Grao />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 17 · carrossel: leia este se você…
export const LEIA_SLIDES = 8;
const RECOMENDA = [
  { se: "gosta de suspense psicológico", n: "01", porque: "Um funcionário encontra outro igual a ele. E ninguém acha estranho." },
  { se: "quer uma aventura de uma vida inteira", n: "02", porque: "Um homem que vai perecer muitas vezes, e nunca perecer." },
  { se: "tem só uma tarde livre", n: "03", porque: "52 páginas: um avô, um neto e a memória da peste." },
  { se: "acredita que a bondade é discreta", n: "04", porque: "O pároco mais pobre do lugar espera as crianças na beira do riacho." },
  { se: "gosta de histórias sombrias", n: "05", porque: "A primeira linha avisa: o que se conta aqui é muito escuro." },
  { se: "quer um conto de Natal", n: "06", porque: "Véspera de Natal, duas crianças e uma montanha coberta de neve." },
];
export const LeiaEsteSe: React.FC = () => {
  const N = LEIA_SLIDES;
  const tons = ["#0E2A22", "#1C2E3A", "#24311F", "#3A2F22", "#151515", "#1B2C3A"];
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo }}>
      <Slide i={0} fundo={COR.verdeFundo}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 40%, #134633, ${COR.verdeFundo} 75%)` }} />
        <div style={{ position: "absolute", left: M, right: M, top: 230 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 118, lineHeight: 0.98, color: COR.papel }}>
            Leia este <i style={{ color: COR.dourado }}>se você…</i>
          </div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 44, color: COR.douradoClaro, marginTop: 40 }}>Seis perfis de leitor, seis clássicos. Ache o seu.</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 8 }}>
          {LIVROS.filter((l) => l.status === "a_venda").map((l, k) => (
            <div key={l.numero} style={{ width: 160, height: 300, display: "flex", justifyContent: "center" }}>
              <div style={{ transform: "scale(0.5)", transformOrigin: "50% 0" }}>
                <Livro3D livro={l} src={capaLocal(l)} largura={300} inicio={-400} angulo={k < 3 ? 22 : -22} />
              </div>
            </div>
          ))}
        </div>
      </Slide>
      {RECOMENDA.map((r, k) => {
        const l = livroPorNumero(r.n);
        return (
          <Slide i={k + 1} key={r.n} fundo={tons[k]}>
            <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 70% 40%, rgba(255,255,255,0.07), rgba(0,0,0,0.35) 80%)` }} />
            <div style={{ position: "absolute", left: M, right: M, top: 120 }}>
              <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 46, color: COR.douradoClaro }}>Se você…</div>
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 84, lineHeight: 1.02, color: COR.papel, marginTop: 8 }}>{r.se}</div>
            </div>
            <div style={{ position: "absolute", left: 80, top: 470 }}>
              <Livro3D livro={l} src={capaLocal(l)} largura={330} inicio={-400} angulo={28} />
            </div>
            <div style={{ position: "absolute", left: 500, right: M, top: 520 }}>
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado }}>→ leia nº {l.numero}</div>
              <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 60, lineHeight: 1.02, color: COR.papel, marginTop: 14 }}>{l.titulo}</div>
              <div style={{ fontFamily: TEXTO, fontSize: 30, color: "#C9BFA6", marginTop: 6 }}>{l.autor}</div>
              <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 34, lineHeight: 1.36, color: "#E2D8C0", marginTop: 30 }}>{r.porque}</div>
            </div>
          </Slide>
        );
      })}
      <Slide i={7} fundo={COR.verdeFundo}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 40%, #134633, ${COR.verdeFundo} 75%)` }} />
        <div style={{ position: "absolute", left: M, right: M, top: 330, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 90, lineHeight: 1.02, color: COR.papel }}>Qual é o seu?</div>
          <div style={{ fontFamily: TEXTO, fontSize: 40, color: "#DDD3BC", marginTop: 40, lineHeight: 1.4 }}>Comente o número e eu te mando o link da amostra grátis no direct.</div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.24em", textTransform: "uppercase", color: COR.dourado, marginTop: 50 }}>Mande para quem precisa de um livro novo</div>
        </div>
      </Slide>
      {Array.from({ length: N }).map((_, k) => (
        <Marca key={k} n={k + 1} total={N} />
      ))}
      <Grao />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 19 · as seis pedras
export const SeisPedras: React.FC = () => {
  const pedras = [
    { de: "Granit", g: "Granit_G01_pedra", n: "03" },
    { de: "Kalkstein", g: "Kalkstein_K01_calcario", n: "04" },
    { de: "Turmalin", g: "Turmalin_T03_piano_partitura", n: "05" },
    { de: "Bergkristall", g: "Bergkristall_B07_gelo", n: "06" },
    { de: "Katzensilber", g: "Katzensilber_S03_raiz_aveleira", n: "07", breve: true },
    { de: "Bergmilch", g: "Bergmilch_M01_castelo_fosso", n: "08", breve: true },
  ];
  return (
    <AbsoluteFill style={{ background: COR.verdeFundo }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 45%, #134633, ${COR.verdeFundo} 78%)` }} />
      <div style={{ position: "absolute", left: M, right: M, top: 90, textAlign: "center" }}>
        <Rotulo>Bunte Steine · Adalbert Stifter · 1853</Rotulo>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 80, lineHeight: 1, color: COR.papel, marginTop: 14 }}>
          Seis contos, <i style={{ color: COR.dourado }}>seis pedras.</i>
        </div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 300, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
        {pedras.map((p) => (
          <div key={p.de} style={{ height: 380, border: `2px solid ${p.breve ? "rgba(215,165,91,0.35)" : COR.dourado}`, borderRadius: 10, display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 10px", background: "rgba(4,21,15,0.4)" }}>
            <Gravura nome={p.g} cor={p.breve ? "rgba(215,165,91,0.45)" : COR.dourado} estilo={{ width: "100%", height: 230 }} />
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 36, letterSpacing: "0.06em", color: p.breve ? "#9E9479" : COR.papel, marginTop: 14 }}>{p.de}</div>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 22, letterSpacing: "0.24em", color: COR.dourado, marginTop: 4 }}>{p.breve ? `Nº ${p.n} · EM BREVE` : `Nº ${p.n}`}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 1130, textAlign: "center", fontFamily: TEXTO, fontSize: 32, color: "#DDD3BC" }}>Quatro já em português, direto do alemão. Comente o nome da pedra.</div>
      <Marca n={1} total={1} dica="" />
      <Grao />
    </AbsoluteFill>
  );
};

export const BLOCO3 = [
  { id: "sabia-bergkristall-outro-nome", slides: 1, componente: SabiaBergkristall, largura: L, altura: A },
  { id: "antes-de-virar-pedra", slides: ANTES_SLIDES, componente: AntesDaPedra, largura: L, altura: A },
  { id: "selo-tradutores", slides: 1, componente: SeloTradutores, largura: L, altura: A },
  { id: "granit-caminhada", slides: 1, componente: GranitCaminhada, largura: L, altura: A },
  { id: "dezembro-1849", slides: 1, componente: Dezembro1849, largura: L, altura: A },
  { id: "leia-este-se-voce", slides: LEIA_SLIDES, componente: LeiaEsteSe, largura: L, altura: A },
  { id: "seis-pedras", slides: 1, componente: SeisPedras, largura: L, altura: A },
];
