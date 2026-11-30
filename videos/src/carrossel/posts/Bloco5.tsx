import React from "react";
import { AbsoluteFill } from "remotion";
import { A, CARMIM, COR, Gravura, Grao, L, M, Marca, Papel, Rotulo, SEPIA, TEXTO, TINTA, TITULO } from "../base";

// Bloco 5. Série "Bastidores da tradução": a ficha de dicionário do tradutor,
// com a palavra alemã, o que ela quer dizer, a nossa escolha e a nota da
// edição (docs/textos_traducao_stifter.md; acepções de dicionário em
// docs/fontes.md). E a primeira frase de Kalkstein com a pergunta do décimo.

export type Palavra = {
  alemao: string;
  /** trecho da palavra para destacar (ex.: "Zeit" em Zeitlose) */
  destaque?: string;
  sentidos: string[];
  escolha: string;
  nota: string;
  gravura: string;
  livro: string;
  rodape: string;
  /** rótulo do último parágrafo (padrão: "Nota da edição") */
  rotuloNota?: string;
};

/** Ficha de dicionário do tradutor (reaproveitada nos posts 30 e 31). */
export const FichaPalavra: React.FC<{ p: Palavra; i?: number; total?: number }> = ({ p, i = 1, total = 1 }) => {
  const partes = p.destaque ? p.alemao.split(p.destaque) : [p.alemao];
  return (
    <AbsoluteFill style={{ background: "#2A2018" }}>
      {/* mesa de madeira */}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(94deg, #2E2319 0 6px, #34281C 6px 26px, #2A1F16 26px 30px)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 45% at 50% 35%, rgba(255,220,160,0.25), rgba(0,0,0,0) 70%), linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.5))" }} />
      {/* ficha */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 70, height: 1110, background: "linear-gradient(175deg, #FBF6E7, #EFE4C9)", boxShadow: "0 40px 80px rgba(0,0,0,0.6)", transform: "rotate(-0.8deg)", overflow: "hidden" }}>
        {/* pautas da ficha */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 57px, rgba(80,110,140,0.18) 57px 59px)" }} />
        <div style={{ position: "absolute", left: 96, top: 0, bottom: 0, width: 2, background: "rgba(156,43,31,0.35)" }} />
        <div style={{ position: "absolute", left: 130, right: 50, top: 48, display: "flex", justifyContent: "space-between" }}>
          <Rotulo cor={SEPIA} estilo={{ fontSize: 20, letterSpacing: "0.16em", whiteSpace: "nowrap" }}>Bastidores da tradução</Rotulo>
          <Rotulo cor={SEPIA} estilo={{ fontSize: 20, letterSpacing: "0.16em", whiteSpace: "nowrap" }}>{p.livro}</Rotulo>
        </div>
        <div style={{ position: "absolute", left: 130, right: 50, top: 120 }}>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: SEPIA }}>no original, em alemão:</div>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: p.alemao.length > 10 ? 104 : p.alemao.length > 7 ? 126 : 150, lineHeight: 1, color: TINTA, letterSpacing: "0.01em" }}>
            {p.destaque ? (
              <>
                {partes[0]}
                <span style={{ color: CARMIM, textDecoration: "underline", textDecorationThickness: 5, textUnderlineOffset: 10 }}>{p.destaque}</span>
                {partes[1]}
              </>
            ) : (
              p.alemao
            )}
          </div>
          <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 6 }}>
            {p.sentidos.map((t, k) => (
              <div key={k} style={{ fontFamily: TEXTO, fontSize: 34, lineHeight: 1.36, color: "#3A3226" }}>
                <b style={{ color: CARMIM, fontWeight: 500 }}>{k + 1}.</b> {t}
              </div>
            ))}
          </div>
        </div>
        <Gravura nome={p.gravura} cor={SEPIA} estilo={{ position: "absolute", right: 30, top: 520, width: 380, height: 360, opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 130, right: 380, top: 560 }}>
          <div style={{ fontFamily: TITULO, fontSize: 80, color: "#7A4E1C", lineHeight: 1 }}>↓</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: SEPIA, marginTop: 6 }}>a nossa escolha:</div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontStyle: "italic", fontSize: p.escolha.length > 14 ? 84 : 110, lineHeight: 1.0, color: "#7A4E1C" }}>{p.escolha}</div>
        </div>
        <div style={{ position: "absolute", left: 130, right: 50, top: 900, fontFamily: TEXTO, fontSize: 31, lineHeight: 1.42, color: "#3A3226" }}>
          <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 22, letterSpacing: "0.24em", textTransform: "uppercase", color: SEPIA }}>{p.rotuloNota ?? "Nota da edição"} · </span>
          {p.nota}
        </div>
      </div>
      <div style={{ position: "absolute", left: M, right: M, top: 1200, fontFamily: TITULO, fontWeight: 600, fontSize: 25, letterSpacing: "0.2em", textTransform: "uppercase", color: COR.dourado }}>{p.rodape}</div>
      <Marca n={i} total={total} dica={total === 1 ? "" : undefined} />
      <Grao forca={0.08} />
    </AbsoluteFill>
  );
};

export const JOCH: Palavra = {
  alemao: "Joch",
  sentidos: ["a canga, a peça de madeira que une dois bois", "nas montanhas, a passagem baixa na crista, entre dois picos"],
  escolha: "colo",
  nota: "Colo designa aqui uma passagem ou depressão entre elevações da montanha.",
  gravura: "Bergkristall_B01_montanha",
  livro: "Bergkristall · nº 06",
  rodape: "Comente CRISTAL · amostra grátis no link da bio",
};

export const ZEITLOSE: Palavra = {
  alemao: "Zeitlose",
  destaque: "Zeit",
  sentidos: ["o nome alemão de uma flor que se abre no outono", "dentro dele está a palavra Zeit, “tempo”"],
  escolha: "açafrão-do-outono",
  nota: "O nome alemão contém Zeit, “tempo”, associação que o português não reproduz. Na fala da avó, a sequência das flores continua a representar as etapas da vida.",
  gravura: "Katzensilber_S04_avo_criancas",
  livro: "Katzensilber · nº 07",
  rodape: "Katzensilber, A Mica Prateada · nº 07 · em breve",
};

export const BastidorJoch: React.FC = () => <FichaPalavra p={JOCH} />;
export const BastidorZeitlose: React.FC = () => <FichaPalavra p={ZEITLOSE} />;

// ---------------------------------------------------------------- 25 · o décimo ouvinte
const Ouvinte: React.FC<{ ouro?: boolean }> = ({ ouro }) => (
  <svg viewBox="0 0 60 140" width={78} height={182}>
    <circle cx={30} cy={22} r={16} fill={ouro ? COR.dourado : "#6B5E4C"} />
    <path d="M8,140 L10,62 C10,48 20,42 30,42 C40,42 50,48 50,62 L52,140 Z" fill={ouro ? COR.dourado : "#6B5E4C"} />
  </svg>
);

export const KalksteinDecimo: React.FC = () => (
  <AbsoluteFill>
    <Papel semente={71} />
    <div style={{ position: "absolute", left: M, top: 90 }}>
      <Rotulo cor={SEPIA}>A primeira frase de Kalkstein</Rotulo>
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 160, fontFamily: TITULO, fontWeight: 500, fontSize: 70, lineHeight: 1.1, color: TINTA }}>
      “De dez ouvintes, nove vão censurar o homem que aparece na história; <i style={{ color: "#7A4E1C" }}>o décimo vai pensar nele com frequência.</i>”
    </div>
    <div style={{ position: "absolute", left: 50, right: 50, top: 650, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
      {Array.from({ length: 10 }).map((_, k) => (
        <div key={k} style={{ opacity: k === 9 ? 1 : 0.55, transform: k === 9 ? "scale(1.12)" : undefined, transformOrigin: "50% 100%", filter: k === 9 ? "drop-shadow(0 0 16px rgba(215,165,91,0.7))" : undefined }}>
          <Ouvinte ouro={k === 9} />
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 50, right: 50, top: 850, display: "flex", justifyContent: "space-between" }}>
      {Array.from({ length: 10 }).map((_, k) => (
        <div key={k} style={{ width: 78, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 22, color: k === 9 ? "#7A4E1C" : "rgba(30,27,21,0.45)" }}>{k + 1}</div>
      ))}
    </div>
    <div style={{ position: "absolute", left: M, right: M, top: 930, textAlign: "center" }}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 88, lineHeight: 1, color: TINTA }}>Você seria o <i style={{ color: "#7A4E1C" }}>décimo?</i></div>
      <div style={{ fontFamily: TEXTO, fontSize: 30, color: "#3A3226", marginTop: 22 }}>Kalkstein, A Pedra Calcária · Adalbert Stifter · tradução de Teodoro Schmidt</div>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 25, letterSpacing: "0.2em", textTransform: "uppercase", color: CARMIM, marginTop: 18 }}>Comente CALCÁRIA · nº 04 na bio</div>
    </div>
    <Marca n={1} total={1} dica="" claro />
    <Grao forca={0.08} />
  </AbsoluteFill>
);

export const BLOCO5 = [
  { id: "bastidor-joch-colo", slides: 1, componente: BastidorJoch, largura: L, altura: A },
  { id: "kalkstein-decimo", slides: 1, componente: KalksteinDecimo, largura: L, altura: A },
  { id: "bastidor-zeitlose", slides: 1, componente: BastidorZeitlose, largura: L, altura: A },
];
